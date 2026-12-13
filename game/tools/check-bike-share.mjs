import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {withCapturePage,localUrl} from './capture-page.mjs';

const dir=resolve('map-pipeline/reference/bike-share');
const feed=JSON.parse(await readFile('game/src/fp/bikeShareStations.json','utf8'));
const matched=JSON.parse(await readFile(join(dir,'camera-7078.json'),'utf8'));
await mkdir(dir,{recursive:true});
await withCapturePage(async({page,navigate,waitFor,evaluate})=>{
  await page('Emulation.setDeviceMetricsOverride',{width:800,height:600,deviceScaleFactor:1,mobile:false});
  await navigate(localUrl(process.argv[2] || 5184,'fp.html?mode=city').href);
  await waitFor("!!window.__fp?.scene.getObjectByName('Bike Share Toronto')",'Bike Share Toronto City layer',240000);
  const details=await evaluate(`(()=>{const f=__fp,g=f.scene.getObjectByName('Bike Share Toronto');
    const gl=f.renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
    const tally={};for(const s of g.children)for(const m of s.levels[0].object.children)tally[m.name]=(tally[m.name]||0)+m.count;
    return {layers:f.scene.getObjectsByProperty('name','Bike Share Toronto').length,ids:g.children.map(s=>s.name.slice(11)),tally,
      dimensions:[f.world.w,f.world.h],gpu:dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}})()`);
  if(details.layers!==1||new Set(details.ids).size!==feed.stations.length||details.tally['Wheel locks']!==feed.stations.reduce((n,s)=>n+s.capacity,0))throw Error('Unexpected live station counts');
  if (!feed.stations.every(s=>details.ids.includes(s.id))) throw Error('Live operator ID mismatch');
  const samples=[];
  for(const id of ['7078','7358','7864','7913','7007']){
    const s=feed.stations.find(s=>s.id===id),c=Math.cos(s.heading),v=Math.sin(s.heading);
    const cam=id==='7078'?matched.cam:[s.x-c*4.5-v*5.3,1.65,s.z-v*4.5+c*5.3];
    const look=id==='7078'?matched.look:[s.x,1.04,s.z];
    const pose={cam,look,fov:id==='7078'?matched.fov:70};
    const res=await evaluate(`(async()=>{const f=__fp,{cam,look,fov}=${JSON.stringify(pose)},r=f.renderer;
      Object.assign(f.player,{x:cam[0],y:cam[2],vx:0,vy:0});
      for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
      f.camera.position.fromArray(cam);f.camera.lookAt(...look);
      r.setPixelRatio(1);r.setSize(800,600);f.camera.aspect=4/3;
      f.camera.fov=2*Math.atan(Math.tan(fov*Math.PI/360)*.75)*180/Math.PI;f.camera.updateProjectionMatrix();
      r.render(f.scene,f.camera);
      const image=r.domElement.toDataURL('image/jpeg',.93);
      const g=f.scene.getObjectByName('Bike Share Toronto'),gl=r.getContext(),pixel=new Uint8Array(4);
      const timings=[];
      if(${id==='7078'}){
        for(let i=0;i<13;i++)for(const visible of (i%2?[true,false]:[false,true])){
          g.visible=visible;
          const start=performance.now();r.render(f.scene,f.camera);
          gl.readPixels(400,300,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          timings.push({visible,ms:performance.now()-start,calls:r.info.render.calls,triangles:r.info.render.triangles});
        }
        g.visible=true;
      }
      return {image,timings,viewport:[r.domElement.width,r.domElement.height],shadows:r.shadowMap.enabled};
    })()`,180000);
    await writeFile(join(dir,'city-'+id+'.jpg'),Buffer.from(res.image.split(',')[1],'base64'));
    delete res.image;samples.push({id,name:s.name,pose,...res});
  }
  await writeFile(join(dir,'city-check.json'),JSON.stringify({asOf:feed.asOf,...details,samples},null,2)+'\n');
  console.log(JSON.stringify({gpu:details.gpu,tally:details.tally,samples:samples.length}));
});
