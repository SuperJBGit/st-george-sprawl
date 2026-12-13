import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {withCapturePage,localUrl} from './capture-page.mjs';

const mode=process.argv[2];
if (!['before','after'].includes(mode)) throw Error('Supply before or after, then an optional port');
const dir=resolve('map-pipeline/reference/ttc');
await mkdir(dir,{recursive:true});
const expected=JSON.parse(await readFile(resolve("game/src/fp/ttcFixtures.json"),"utf8"));
const views=[
  ['harbord-island',[381.5,1.65,817.5],[389.0,1.5,805.5]],
  ['beverley',[676.5,1.65,1447.5],[683.2,1.3,1453.5]],
  ['hoskin',[928,1.65,810.7],[938,1.95,805]],
];
await withCapturePage(async({page,navigate,waitFor,evaluate})=>{
  await page('Emulation.setDeviceMetricsOverride',{width:800,height:600,deviceScaleFactor:1,mobile:false});
  await navigate(localUrl(process.argv[3]||5184,'fp.html?mode=city').href);
  await waitFor("!!window.__fp?.scene.getObjectByName('Bike Share Toronto') || !!window.__fp?.scene.getObjectByName('TTC surface fixtures')",'City streetscape',240000);
  if(mode==='after'){
    const matrices=await evaluate(`(()=>{const g=__fp.scene.getObjectByName('TTC surface fixtures');return ['TTC stop flags','TTC shelter rails'].map(name=>{const m=g.getObjectByName(name),a=m.instanceMatrix.array;return Array.from({length:m.count},(_,i)=>[a[i*16+12],a[i*16+14]])})})()`);
    for(const [k,rows] of [expected.poles,expected.shelters].entries()) {
      if(matrices[k].length!==rows.length||rows.some((s,i)=>Math.hypot(s.x-matrices[k][i][0],s.z-matrices[k][i][1])>.002)) throw Error('Rendered pose differs from baked '+k);
    }
  }
  const samples=[];
  for (const [id,cam,look] of views) {
    const data=await evaluate(`(async()=>{
      const f=__fp,r=f.renderer,cam=${JSON.stringify(cam)},look=${JSON.stringify(look)};
      Object.assign(f.player,{x:cam[0],y:cam[2],vx:0,vy:0});
      for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
      f.camera.position.fromArray(cam);f.camera.lookAt(...look);
      r.setPixelRatio(1);r.setSize(800,600);f.camera.aspect=4/3;f.camera.fov=51;f.camera.updateProjectionMatrix();
      const layer=f.scene.getObjectByName('TTC surface fixtures'),bike=f.scene.getObjectByName('Bike Share Toronto');
      if(!!layer!==${mode==='after'}) throw Error('Wrong transit revision');
      const meshes=layer?layer.children:bike.parent.children.slice(-4);
      if (!meshes.every(m=>m.isInstancedMesh)) throw Error('Unexpected fixture batch');
      r.render(f.scene,f.camera);
      const image=r.domElement.toDataURL('image/jpeg',.92).split(',')[1];
      const gl=r.getContext(),pixel=new Uint8Array(4),times=[];
      if (${id==='harbord-island'}) for(let pair=0;pair<11;pair++){
        for(const on of (pair%2?[true,false]:[false,true])){
          for(const m of meshes)m.visible=on;
          const start=performance.now();r.render(f.scene,f.camera);
          gl.readPixels(400,300,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          times.push({on,ms:performance.now()-start,calls:r.info.render.calls,tri:r.info.render.triangles});
        }
      }
      for(const m of meshes)m.visible=true;
      const dbg=gl.getExtension('WEBGL_debug_renderer_info');
      return {image,times,gpu:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),batches:meshes.map(m=>[m.name,m.count])};
    })()`,180000);
    await writeFile(join(dir,mode+'-'+id+'.jpg'),Buffer.from(data.image,'base64'));
    delete data.image;samples.push({id,cam,look,...data});
  }
  await writeFile(join(dir,mode+'-check.json'),JSON.stringify(samples,null,2)+'\n');
  console.log(mode,samples[0].gpu,samples[0].batches);
});
