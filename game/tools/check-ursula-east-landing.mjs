import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {localUrl,withCapturePage} from './capture-page.mjs';
const out='map-pipeline/reference/ursula-north-east-landing/';
const views=[
 ['architect-oblique',[685.38,1.5,1240.48],[720.71,2.57,1221.75],85.95,920,670],
 ['from-northwest',[697.06,1.60,1226.22],[707.74,.70,1225.97],54,800,534],
 ['gutter-profile',[703.89,.49,1229.00],[706.95,.17,1225.70],58,800,534],
 ['toward-northwest',[710.5,1.65,1226.36],[696.90,.45,1224.92],56,800,534]
];
async function capture([id,eye,target,fov,width,height]){
  const f=window.__fp,r=f.renderer,c=f.camera.clone();
  Object.assign(f.player,{x:eye[0],y:eye[2],vx:0,vy:0});
  for(let i=0;i<8;i++)await new Promise(requestAnimationFrame);
  r.setPixelRatio(1);r.setSize(width,height);c.position.fromArray(eye);c.lookAt(...target);
  c.fov=fov;c.aspect=width/height;c.updateProjectionMatrix();
  const gl=r.getContext(),pixel=new Uint8Array(4),samples=[];
  for(let i=-3;i<12;i++){
    const t=performance.now();r.render(f.scene,c);gl.readPixels(15,15,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    if(i>=0)samples.push(performance.now()-t);
  }
  return {id,eye,target,fov,width,height,samples,calls:r.info.render.calls,triangles:r.info.render.triangles,
    gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
    jpg:r.domElement.toDataURL('image/jpeg',.94).split(',')[1]};
}
function contact(after) {
  const {THREE,grade} = window.cornerReview;
  const roads=__fp.scene.getObjectByName('Roads');
  const ray=new THREE.Raycaster(), down=new THREE.Vector3(0,-1,0);
  const slab=roads.getObjectByName('Ursula Franklin east crossing landing');
  let count=0,max=0;
  if(after){
    for(let z=1222.81;z<1227.602;z+=.071)for(let x=705.69;x<710.63;x+=.066){
      ray.set(new THREE.Vector3(x,2,z),down);
      const hit=ray.intersectObject(slab,false)[0];
      if(hit){max=Math.max(max,Math.abs(hit.point.y-grade(x,z)));count++;}
    }
  }
  const section=(from,to,z)=>Array.from({length:301},(_,i)=>{
    const x=from+(to-from)*i/300;return [x,z,grade(x,z)];
  });
  return {count,max,ramp:section(705.30,710.85,1226.18),polePad:section(705.30,710.85,1224.50),
    northwest:section(695.2,699.28,1224.81),drivingLane:[1219,1222.8,1225.3,1227.6,1231].map(z=>[703.1,z,grade(703.1,z)])};
}
async function ride() {
  const f=__fp,p=f.player,r=f.bikes,frame=()=>new Promise(requestAnimationFrame);
  const dock=r.docks.filter(d=>d.bike!==null).sort((a,b)=>Math.hypot(a.x-700,a.z-1225)-Math.hypot(b.x-700,b.z-1225))[0];
  Object.assign(p,{x:dock.x,y:dock.z,vx:0,vy:0});await frame();
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));await frame();await frame();
  window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));await frame();
  if(!r.mounted) throw Error('Could not check out bike');
  // Bounded test starts on the released approach with a normally checked-out bike.
  Object.assign(p,{x:695.0,y:1225.68,vx:0,vy:0});r.heading=Math.atan2(.66,16);r.speed=0;
  const samples=[],t=performance.now();
  try {while(p.x<711.0 && performance.now()-t<24000){
    const target=Math.atan2(1226.34-p.y,711.1-p.x),d=Math.atan2(Math.sin(target-r.heading),Math.cos(target-r.heading));
    f.keys.clear();if(Math.abs(d)>.045) f.keys.add(d>0?'KeyD':'KeyA');
    if(r.speed<3.4) f.keys.add('KeyW');await frame();
    samples.push([p.x,p.y,window.cornerReview.grade(p.x,p.y)]);
  }}finally{f.keys.clear();}
  return {station:dock.station,mounted:r.mounted,end:[p.x,p.y],samples};
}
async function walk([from,to]){
  const f=__fp,p=f.player;Object.assign(p,{x:from[0],y:from[1],vx:0,vy:0});f.look(Math.atan2(to[1]-from[1],to[0]-from[0]),-.1);
  const distance=Math.hypot(to[0]-from[0],to[1]-from[1]);const samples=[];
  try{f.keys.add('KeyW');for(let n=0;n<650&&Math.hypot(p.x-from[0],p.y-from[1])<distance;n++){
    await new Promise(requestAnimationFrame);samples.push([p.x,p.y,window.cornerReview.grade(p.x,p.y)]);
  }}finally{f.keys.clear();}
  return {from,to,end:[p.x,p.y],error:Math.hypot(to[0]-p.x,to[1]-p.y),samples};
}
await withCapturePage(async({navigate,evaluate,waitFor,page})=>{
  const resume=process.argv.includes('--resume');
  const shot=process.argv.indexOf('--shot');
  const report=resume||shot>=0?JSON.parse(await readFile(out+'qa.json','utf8')):{before:[],after:[]};
  const run=(fn,arg)=>evaluate('('+fn.toString()+')('+JSON.stringify(arg??null)+')',180000);
  const save=()=>writeFile(out+'qa.json',JSON.stringify(report));
  await page('Emulation.setDeviceMetricsOverride',{width:800,height:534,deviceScaleFactor:1,mobile:false},120000);
  for(const state of shot>=0?[process.argv[shot+1]]:resume?['after']:['before','after']){
    if(shot<0) report[state]=[];
    await navigate(localUrl(52953,'fp.html?mode=city&place=bahen'+(state==='before'?'&previous':'')).href);
    await waitFor("window.cornerReview && document.documentElement.dataset.phase==='playing'",'City landing '+state,240000);
    for(const view of views){
      if(shot>=0 && view[0]!==process.argv[shot+2])continue;
      console.log(state,view[0]);
      const res=await run(capture,view);
      await writeFile(out+res.id+'-'+state+'.jpg',Buffer.from(res.jpg,'base64'));delete res.jpg;
      if(shot>=0)report[state][report[state].findIndex(v=>v.id===res.id)]=res;
      else report[state].push(res);
    }
    if(shot>=0){await save();return;}
    report[state+'Ground']=await run(contact,state==='after');await save();
  }
  report.walks=[];
  for(const axis of [[[695.0,1225.68],[711.1,1226.34]],[[711.1,1226.34],[695.0,1225.68]],[[710.4,1221.3],[710.4,1229.1]]]){
    report.walks.push(await run(walk,axis));await save();
  }
  report.bike=await run(ride);await save();
  const a=report.afterGround,b=report.beforeGround;
  console.log(JSON.stringify({count:a.count,max:a.max,walks:report.walks.map(w=>w.error),bike:report.bike.end}));
  assert.ok(a.count>2000 && a.max<.001);
  assert.deepEqual(a.northwest,b.northwest);assert.deepEqual(a.drivingLane,b.drivingLane);
  assert.ok(report.walks.every(w=>w.error<.6));
  assert.ok(report.bike.mounted && report.bike.end[0]>=711 && Math.abs(report.bike.end[1]-1226.34)<.55);
});
