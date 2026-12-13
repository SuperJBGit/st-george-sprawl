import { mkdir,writeFile,readFile } from 'node:fs/promises';
import { resolve,join } from 'node:path';
import { withCapturePage,localUrl } from './capture-page.mjs';

const out=resolve('map-pipeline/reference/spadina-approach');
await mkdir(out,{recursive:true});
const lanes=JSON.parse(await readFile('game/src/world/motorLanePaint.data.json','utf8'));
const segment=lanes.ways.find(w=>w.wayId===28823580);
const dashes=segment.features.filter(f=>f.kind==='divider').flatMap(f=>f.runs)
  .filter(p=>p.length>=4 && p[1]>1297 && p[1]<1420)
  .map(p=>[(p[0]+p.at(-2))/2,(p[1]+p.at(-1))/2]);
const cases=[
  ['college-long',[386.3,1.65,1434.0],[386.4,1.09,1345]],
  ['median-near',[388.3,1.65,1366.2],[386.6,1.28,1320.5]],
  ['drivers-lane',[395.1,1.25,1418.4],[394.4,1.02,1335.0]],
];

function prepare() {
  const f=window.__fp,r=f.renderer,gl=r.getContext(),layer=f.scene.getObjectByName('Spadina College to Crescent');
  const dbg=gl.getExtension('WEBGL_debug_renderer_info');
  let strength;
  f.scene.traverse(o=>{if(o.userData.spadinaIntermediateStrength)strength=o.userData.spadinaIntermediateStrength;});
  if(!strength)throw Error('Missing intermediate ground');
  const lane=f.scene.getObjectByName('Motor lane paint').material.userData.spadinaVisibility;
  const samples=[],pixel=new Uint8Array(4);
  window.measureStreet=(camera,pass,id,save)=>{
    const images={};
    for(const enabled of (pass%2===0?[false,true]:[true,false])){
      layer.visible=enabled;strength.value=lane.value=+enabled;
      const now=performance.now();r.render(f.scene,camera);
      gl.readPixels(450,260,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      const ms=performance.now()-now;
      if(pass>=0)samples.push({id,pass,enabled,ms,calls:r.info.render.calls,tri:r.info.render.triangles});
      if(save)images[enabled?'after':'before']=r.domElement.toDataURL('image/png').split(',')[1];
    }
    layer.visible=true;strength.value=lane.value=1;
    if(r.info.programs.some(p=>p.diagnostics?.runnable===false))throw Error('Shader compile failure');
    return images;
  };
  window.streetSamples=samples;
  return {gpu:gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),layers:layer.children.map(m=>[m.name,m.count??1]),cap:f.camera.far,fog:f.scene.fog?.far};
}
async function stationary(id,p,t,dashes){
  const f=window.__fp,r=f.renderer;
  Object.assign(f.player,{x:p[0],y:p[2],vx:0,vy:0});
  for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
  r.setPixelRatio(1);r.setSize(900,520);
  const c=f.camera.clone();c.position.fromArray(p);c.lookAt(...t);c.aspect=900/520;c.fov=52;c.updateProjectionMatrix();c.updateMatrixWorld();
  window.measureStreet(c,-1,id,false);
  const images=window.measureStreet(c,0,id,true);
  for(let i=1;i<=12;i++)window.measureStreet(c,i,id,false);
  // Project both gauge faces and adjoining slab into the lossless inspection image.
  // The source rail data here are the same northbound main route used by the streetcars.
  const rails=f.world.rails,points=[...rails[16],...rails[1]];
  function axis(z){
    for(let i=2;i<points.length;i+=2){
      const [a,b,x,d]=points.slice(i-2,i+2);
      if(b>=z&&d<=z&&d!==b)return a+(x-a)*(z-b)/(d-b);
    }
  }
  const controls=[];
  for(let z=1404;z>=1298;z-=2){
    if(z>=p[2]-3)continue;
    const x=axis(z);
    const project=(xx)=>{const v=c.position.clone().set(xx,.008,z).project(c);return [(v.x+1)*450,(1-v.y)*260]};
    controls.push({z,d:Math.hypot(z-p[2],x-p[0]),pixels:[-.7475,.7475].map((u)=>[-.30,-.06,0,.06,.30].map(dx=>project(x+u+dx)))});
  }
  const witnesses=[];
  if(id==='college-long'||id==='drivers-lane'){
    if(!r.info.programs.some(p=>p.cacheKey.includes(':spadina')))throw Error('Intermediate ground shader missing');
    const gl=r.getContext(),layer=f.scene.getObjectByName('Spadina College to Crescent'),street=layer.parent.getObjectByName('TTC surface fixtures').parent;
    // Find the existing lamp instance batch at its surveyed base, including the upper arm.
    const lamp=street.children.find(m=>m.isInstancedMesh && Array.from({length:m.count},(_,i)=>i).some(i=>{
      const a=m.instanceMatrix.array;return Math.hypot(a[i*16+12]-371.4,a[i*16+14]-1315.3)<.025;
    }));
    const probes=[
      ['College crossing','Pedestrian crossing paint',395.08,1420.63,0,5,1.8,.15],
      ['lane paint','Motor lane paint',394.85,1357.5,.09,1.8,9,.2],
      ['curb','Curbs',398.9,1337,.1,1.1,6,.26],
      ['north shelter','TTC surface fixtures',390.22,1370.58,1.6,1.1,2.5,1.7],
      ['west lamp',lamp,371.4,1315.3,3.8,3.2,.8,4.1]];
    for(const [label,name,x,z,y,halfW,halfL,halfH] of probes){
      const obj=typeof name==='string'?f.scene.getObjectByName(name):name;
      if(!obj)throw Error('Missing '+label);
      const coords=[];
      for(const xx of [x-halfW,x+halfW])for(const yy of [y-halfH,y+halfH])for(const zz of [z-halfL,z+halfL]){
        const v=c.position.clone().set(xx,yy,zz).project(c);coords.push([(v.x+1)*450,(v.y+1)*260]);
      }
      const lo=k=>Math.floor(Math.max(0,Math.min(...coords.map(v=>v[k]))));
      const hi=(k,max)=>Math.ceil(Math.min(max,Math.max(...coords.map(v=>v[k]))));
      const u=lo(0),v=lo(1),w=hi(0,900)-u,h=hi(1,520)-v;
      if(w<=0||h<=0)continue;
      const grab=()=>{r.render(f.scene,c);const b=new Uint8Array(w*h*4);gl.readPixels(u,v,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);return b};
      const on=grab();obj.visible=false;const off=grab();obj.visible=true;
      let pixels=0;
      for(let i=0;i<on.length;i+=4)if(Math.max(...[0,1,2].map(k=>Math.abs(on[i+k]-off[i+k])))>=8)pixels++;
      witnesses.push({label,x,z,distance:Math.hypot(x-p[0],z-p[2]),pixels,area:w*h});
    }
  }
  const dashProbes=dashes.filter(([x,z])=>z<p[2]-4).map(([x,z])=>{
    const samples=[-.32,-.07,0,.07,.32].map(dx=>{
      const v=c.position.clone().set(x+dx,.096,z).project(c);
      return [(v.x+1)*450,(1-v.y)*260];
    });
    return {x,z,d:Math.hypot(x-p[0],z-p[2]),samples};
  });
  return {images,controls,witnesses,dashProbes};
}

async function drive(timingOnly){
  const f=window.__fp,r=f.renderer,car=f.cars[0],start=[395.1,1436.7];
  Object.assign(car,{x:start[0],y:start[1],h:-Math.PI/2,vx:0,vy:0});
  Object.assign(f.player,{x:car.x+1.35,y:car.y,vx:0,vy:0}); f.toggleCar();
  if(f.driving!==car)throw Error('Could not enter test vehicle');
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyC'}));
  window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyC'}));
  const route=[[395.1,1410],[395.1,1380],[394.6,1344],[394.5,1326],[395.3,1315.2],[398.2,1307.2],[403.1,1300.9],[409.7,1296.4]];
  const checkpoints=[],frames=[];
  let segment=0,nextZ=1434,previous=performance.now(),pass=0;
  for(let i=0;i<3000;i++){
    await new Promise(requestAnimationFrame);
    const t=performance.now();frames.push(t-previous);previous=t;
    const [x,z]=route[segment];
    const err=Math.atan2(Math.sin(Math.atan2(z-car.y,x-car.x)-car.h),Math.cos(Math.atan2(z-car.y,x-car.x)-car.h));
    f.keys.clear();if(Math.abs(err)>.018)f.keys.add(err>0?'KeyD':'KeyA');
    if(car.speed<(segment<4?9:4.0))f.keys.add('KeyW');
    if(car.y<=nextZ) {
      r.setPixelRatio(1);r.setSize(900,520);f.camera.aspect=900/520;f.camera.updateProjectionMatrix();
      let images={};
      if(timingOnly){
        window.measureStreet(f.camera,-1,'warm',false);
        for(let trial=0;trial<6;trial++)window.measureStreet(f.camera,pass*6+trial,'drive',false);
      } else images=window.measureStreet(f.camera,pass,'drive',true);
      checkpoints.push({x:car.x,z:car.y,h:car.h,speed:car.speed,eye:f.camera.position.y,images});
      nextZ-=8;pass++;
    }
    if(Math.hypot(car.x-x,car.y-z)<1.35){segment++;if(segment===route.length)break}
  }
  f.keys.clear(); if(segment!==route.length)throw Error('Drive stopped at '+[segment,car.x,car.y,car.h,car.speed]);
  return {start,end:[car.x,car.y],checkpoints,frames};
}

await withCapturePage(async({navigate,waitFor,evaluate,page})=>{
  await page('Emulation.setDeviceMetricsOverride',{width:900,height:520,deviceScaleFactor:1,mobile:false});
  await navigate(localUrl(process.argv[2]||52943,'fp.html?mode=city&place=college-spadina').href);
  await waitFor("!!window.__fp?.scene.getObjectByName('Spadina College to Crescent')",'City corridor',240000);
  const result={...await evaluate('('+prepare.toString()+')()'),views:[]};
  async function saveImages(prefix,images){
    for(const [mode,data] of Object.entries(images))await writeFile(join(out,prefix+'-'+mode+'.png'),Buffer.from(data,'base64'));
  }
  const timingOnly=process.argv.includes('--timing-only');
  if(timingOnly) {
    result.drive=await evaluate('('+drive.toString()+')(true)',240000);
    result.samples=await evaluate('streetSamples');
    await writeFile(join(out,'drive-timing.json'),JSON.stringify(result));
    console.log('Timing-only drive',result.samples.length,result.drive.end);
    return;
  }
  for(const [id,p,t] of cases){
    const {images,controls,witnesses,dashProbes}=await evaluate('('+stationary.toString()+')('+[id,p,t,dashes].map(a=>JSON.stringify(a)).join(',')+')',180000);
    await saveImages(id,images); result.views.push({id,p,t,controls,witnesses,dashProbes});
    console.log(id);
  }
  result.samples=await evaluate('streetSamples');
  await writeFile(join(out,'city-check.json'),JSON.stringify(result));
  const moving=await evaluate('('+drive.toString()+')()',240000);
  for(const [i,c] of moving.checkpoints.entries()){
    await saveImages('drive-'+String(i).padStart(2,'0'),c.images);delete c.images;
  }
  result.drive=moving;result.samples=await evaluate('streetSamples');
  await writeFile(join(out,'city-check.json'),JSON.stringify(result));
  console.log(result.gpu,'drive',moving.end);
});
