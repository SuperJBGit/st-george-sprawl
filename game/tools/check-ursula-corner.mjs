import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {localUrl,withCapturePage} from './capture-page.mjs';
const out='map-pipeline/reference/ursula-st-george/';
const views=[
  ['registered-2019',[703.597,2.5,1218.817],[691.799,6.027,1234.966],88.18,702,680],
  ['walking-north-landing',[701.1,1.60,1228.7],[696.35,.19,1224.73],57,800,534],
  ['curb-return',[697.2,.48,1232.4],[694.8,.14,1229.65],55,800,534],
  ['ursula-landing',[691.2,1.29,1236.7],[691.22,.15,1230.2],55,800,534]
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
function contact(){
  const {THREE,grade}=window.cornerReview,roads=__fp.scene.getObjectByName('Roads');
  const ray=new THREE.Raycaster(),surfaces=['Ursula Franklin NW gutter','Ursula Franklin NW curb and landings'].map(n=>roads.getObjectByName(n));
  let count=0,max=0;
  for(let x=686.81;x<699.3;x+=.17)for(let z=1217.81;z<1233.8;z+=.21){
    ray.set(new THREE.Vector3(x,2,z),new THREE.Vector3(0,-1,0));
    const hit=ray.intersectObjects(surfaces,false)[0];if(hit){max=Math.max(max,Math.abs(hit.point.y-grade(x,z)));count++;}
  }
  const section=(a,b)=>Array.from({length:81},(_,i)=>{const u=i/80;const x=a[0]*(1-u)+b[0]*u,z=a[1]*(1-u)+b[1]*u;return [x,z,grade(x,z)]});
  return {count,max,acrossStGeorge:section([695.2,1224.81],[699.29,1224.81]),acrossUrsula:section([691.22,1230.0],[691.22,1233.79])};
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
  const report={before:[],after:[]};
  const run=(fn,arg)=>evaluate('('+fn.toString()+')('+JSON.stringify(arg??null)+')',180000);
  await page('Emulation.setDeviceMetricsOverride',{width:800,height:534,deviceScaleFactor:1,mobile:false},120000);
  for(const state of ['before','after']){
    await navigate(localUrl(52951,'fp.html?mode=city&place=bahen'+(state==='before'?'&previous':'')).href);
    await waitFor("window.cornerReview && document.documentElement.dataset.phase==='playing'",'City corner '+state,240000);
    for(const view of views){const res=await run(capture,view);await writeFile(out+res.id+'-'+state+'.jpg',Buffer.from(res.jpg,'base64'));delete res.jpg;report[state].push(res);}
    if(state==='after'){
      report.contact=await run(contact);
      report.walks=[];for(const axis of [[[695.8,1224.81],[701.5,1224.81]],[[691.22,1236],[691.22,1230.6]]])report.walks.push(await run(walk,axis));
    }
    await writeFile(out+'qa.json',JSON.stringify(report));
  }
  console.log(JSON.stringify({count:report.contact.count,max:report.contact.max,walks:report.walks.map(w=>w.error)}));
  assert.ok(report.contact.count>500 && report.contact.max<.003);assert.ok(report.walks.every(w=>w.error<.6));
});
