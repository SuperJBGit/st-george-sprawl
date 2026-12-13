import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {withCapturePage,localUrl} from './capture-page.mjs';

const out=resolve('map-pipeline/reference/campus-landscape');
await mkdir(out,{recursive:true});
const views=[
  ['spadina-tram', [375.33694,3.215,1560.46499], [387.42580,1.715,1579.40858]], ['spadina-walk',[381.5,1.65,817.5],[389,1.50,805.5]],
  ['front-walk',[861,1.62,1083],[875,.80,1099]], ['front-drive',[870,1.25,1062],[870,.3,1084]],
  ['back-walk',[838,1.62,831],[850,.5,836]], ['back-drive',[839,1.25,821],[839,.32,840]],
];
await withCapturePage(async({page,navigate,waitFor,evaluate})=>{
  await page('Emulation.setDeviceMetricsOverride',{width:900,height:520,deviceScaleFactor:1,mobile:false});
  await navigate(localUrl(process.argv[2]||52942,'fp.html?mode=city&place=college-spadina').href);
  await waitFor("!!window.__fp?.scene.getObjectByName('Natural lawn blades') && !!__fp.scene.getObjectByName('Moving streetcars')",'City landscape',240000);
  const checks=await evaluate(`(async()=>{
    const f=__fp, parent=f.scene.getObjectByName('TTC surface fixtures').parent;
    const [trunk,leaf]=parent.children;
    const changed=parent.children.filter(m=>/^Campus (limbs|leaf sprays) /.test(m.name));
    const lawn=parent.getObjectByName('Natural lawn blades');
    const pools=[trunk,leaf], trees=(await(await fetch('street.json')).json()).trees;
    const scoped=trees.filter(([x,z,,c])=>!c&&((x>335&&x<435)||(x>770&&x<971&&z>815&&z<1215)));
    const matrix=f.camera.matrix.clone(), obj=f.camera.clone(), colors=[0xe1e2c8,0xe4e6d9,0xc7d1b3,0xe5ddbc];
    const roots=new Map();
    for(const m of changed.filter(m=>m.name.includes('limbs')))for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,matrix);const e=matrix.elements;roots.set(e[12].toFixed(2)+','+e[14].toFixed(2),e[13]);
    }
    const restored=pools.map((m,k)=>{
      const clone=new m.constructor(m.geometry,m.material,m.count+scoped.length);
      clone.name='QA original '+k; clone.castShadow=true; clone.receiveShadow=true;
      clone.customDepthMaterial=m.customDepthMaterial;
      const color=m.material.color.clone();
      for(let i=0;i<m.count;i++){m.getMatrixAt(i,matrix);clone.setMatrixAt(i,matrix);if(k){m.getColorAt(i,color);clone.setColorAt(i,color)}}
      for(const [i,[x,z,size,,variant]] of scoped.entries()){
        const y=roots.get(x.toFixed(2)+','+z.toFixed(2)); if(y===undefined)throw Error('Lost trunk at '+[x,z]);
        obj.position.set(x,y,z);obj.rotation.set(0,k?-(x*3.3+z):-x*7.1,0);obj.scale.setScalar(size);obj.updateMatrix();
        clone.setMatrixAt(m.count+i,obj.matrix);
        if(k)clone.setColorAt(m.count+i,color.setHex(colors[variant%4]));
      }
      clone.computeBoundingSphere();parent.add(clone);clone.visible=false;return clone;
    });
    const gl=f.renderer.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info');
    const masks=lawn.children.map(l=>{const m=l.levels[0].object.material,t=m.uniforms.lawn.value.image;
      const [x,z,w,h]=m.uniforms.bounds.value.toArray();
      const at=(u,v)=>t.data[Math.floor((v-z)*t.height/h)*t.width+Math.floor((u-x)*t.width/w)];
      const probes=z>1000?[[861,1083,255],[815,1064,0]]:[[839,830,255],[825,888,0],[884,888,0],[854,888,0]];
      for(const [u,v,want] of probes)if(at(u,v)!==want)throw Error('Mask test '+[u,v,want,at(u,v)]);
      return {bounds:[x,z,w,h],w:t.width,h:t.height,eligible:t.data.reduce((n,b)=>n+(b>0),0),probes}});
    if(masks.some(m=>!m.eligible))throw Error('No eligible lawn: '+JSON.stringify(masks));
    const blades=lawn.children[0].levels[0].object.geometry, attr=blades.attributes.cell;
    const cells=Array.from({length:attr.count},(_,i)=>[attr.getX(i),attr.getY(i)]).sort((a,b)=>Math.hypot(...a)-Math.hypot(...b));
    cells.forEach((p,i)=>attr.setXY(i,...p)); attr.needsUpdate=true;
    window.studyMode=mode=>{
      for(const m of [...pools,...changed])m.visible=mode!=='original';
      for(const m of restored)m.visible=mode==='original';
      lawn.visible=mode==='short'||mode==='full';
      const radius=mode==='short'?5:7.5; blades.instanceCount=cells.filter(p=>Math.hypot(...p)*.24<=radius+.24).length;
      for(const l of lawn.children)l.levels[0].object.material.uniforms.range.value=radius;
    };
    const tram=f.scene.getObjectByName('Moving streetcars').children[2].children[2];
    const p=tram.getWorldPosition(obj.position),a=tram.rotation.y;
    return {masks,count:scoped.length,heights:roots.size,gpu:gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),
      tramCam:[p.x+12*Math.cos(a)+24*Math.sin(a),p.y+3.2,p.z-12*Math.sin(a)+24*Math.cos(a)],
      tramLook:[p.x+5*Math.sin(a),p.y+1.7,p.z+5*Math.cos(a)]};
  })()`,120000);
  const rows=[];
  for(const [id,cam0,look0] of views){
    const cam=cam0||checks.tramCam,look=look0||checks.tramLook;
    const {shots,times}=await evaluate(`(async()=>{
      const f=__fp,r=f.renderer,scene=f.scene; Object.assign(f.player,{x:${cam[0]},y:${cam[2]},vx:0,vy:0});
      for(let n=0;n<6;n++)await new Promise(requestAnimationFrame);
      const c=f.camera.clone();c.position.set(${cam});c.lookAt(${look});c.fov=${id==='spadina-tram'?61:54};c.aspect=900/520;c.updateProjectionMatrix();
      r.setPixelRatio(1);r.setSize(900,520);const gl=r.getContext(), px=new Uint8Array(4);
      const modes=${JSON.stringify(id.startsWith('spadina')?['original','full']:['original','trees','short','full'])};
      const shots={},times=[];for(let n=0;n<12;n++){
        const order=n%2?[...modes].reverse():modes;
        for(const mode of order){studyMode(mode);const start=performance.now();
          r.render(scene,c);gl.readPixels(450,260,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
          if(n>1)times.push({pair:n,mode,ms:performance.now()-start,calls:r.info.render.calls,tri:r.info.render.triangles});
          if(n===1)shots[mode]=r.domElement.toDataURL('image/jpeg',.93).split(',')[1];
        }
      }
      if(r.info.programs.some(p=>p.diagnostics?.runnable===false))throw Error('Shader compile failure');
      studyMode('full');return {shots,times};
    })()`,240000);
    for(const [mode,data] of Object.entries(shots))await writeFile(join(out,id+'-'+mode+'.jpg'),Buffer.from(data,'base64'));
    rows.push({id,cam,look,times});
    await writeFile(join(out,'city-check.json'),JSON.stringify({checks,rows},null,2));
    console.log(id,checks.gpu);
  }
});
