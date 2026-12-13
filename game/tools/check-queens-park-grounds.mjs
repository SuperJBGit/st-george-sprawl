import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {withCapturePage,localUrl} from './capture-page.mjs';
const out='map-pipeline/reference/queens-park-grounds/';
const parkMeshes=['Edward VII stepped island','Edward VII bronze, plinth and plaques','Library north ramp and steps','Library ramp parapets and rails','East precinct pedestrian walk','Southwest forecourt fan','Wellesley park gateway rim','Library court aprons'];
const views=[
 ['south-walk',[1145,1.61,1203],[1139,.4,1186],62],
 ['east-cycle',[1244.95,1.46,1183],[1244.7,1.05,1145],62],
 ['east-crescent',[1280.1,1.61,1141.6],[1241.3,2.15,1138],60],
 ['library-front',[1174.1,1.65,1041.1],[1174.2,3.1,1064],66],
 ['library-ramp',[1152,1.55,1051.3],[1171,1.1,1058],55],
 ['wellesley-gateway',[1278.2,1.54,1034.8],[1268,.57,1020],60],
 ['edward-winter-axis',[1174.11,1.62,891.84],[1174.11,4.988,911],49.194],
 ['edward-oblique',[1157.0,1.64,900.7],[1174.35,2.68,911],57],
 ['plaza-seats',[1183.2,1.52,902.3],[1183,.67,890],58]
];
async function view([id,eye,target,fov,names,compare]){
 const f=window.__fp,r=f.renderer,c=f.camera.clone(),gl=r.getContext(),pixel=new Uint8Array(4);
 Object.assign(f.player,{x:eye[0],y:eye[2],vx:0,vy:0});for(let n=0;n<8;n++)await new Promise(requestAnimationFrame);
 c.position.fromArray(eye);c.lookAt(...target);const height=id==='edward-winter-axis'?600:534;c.aspect=800/height;c.fov=fov;c.updateProjectionMatrix();r.setPixelRatio(1);r.setSize(800,height);
 const meshes=compare?names.map(name=>f.scene.getObjectByName(name)):[];
 if(meshes.some(m=>!m))throw Error('Missing park site geometry');
 const samples=[];
 for(let i=-2;i<10;i++)for(const enabled of compare?(i%2?[false,true]:[true,false]):[true]){
  meshes.forEach(m=>{m.visible=enabled;});const start=performance.now();
  r.render(f.scene,c);gl.readPixels(400,267,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  if(i>=0)samples.push({i,enabled,ms:performance.now()-start,calls:r.info.render.calls});
 }
 meshes.forEach(m=>{m.visible=true;});r.render(f.scene,c);
 return {id,eye,target,fov,samples,gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
  image:r.domElement.toDataURL('image/jpeg',.93).split(',')[1]};
}
function heights(names){
 const f=__fp,{THREE,grade}=parkReview,ray=new THREE.Raycaster();
 const results=[];
 for(const name of names.filter(n=>!n.includes('bronze')&&!n.includes('rails'))){
  const mesh=f.scene.getObjectByName(name),g=mesh.geometry,p=g.attributes.position,idx=g.index;let count=0,worst=0;
  for(let j=0;j<idx.count;j+=3){
   const ids=[idx.getX(j),idx.getX(j+1),idx.getX(j+2)],x=ids.reduce((a,k)=>a+p.getX(k),0)/3,z=ids.reduce((a,k)=>a+p.getZ(k),0)/3;
   const [a,b,c]=ids;
   const area=(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a))-(p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a));
   if(area<1e-7)continue;
   ray.set(new THREE.Vector3(x,10,z),new THREE.Vector3(0,-1,0));const hit=ray.intersectObject(mesh,false)[0];if(!hit)continue;
   worst=Math.max(worst,Math.abs(grade(x,z)-hit.point.y));count++;
  }
  results.push({name,count,worst});
 }
 return results;
}
async function trip(mode){
 const f=__fp,p=f.player,r=f.bikes,frame=()=>new Promise(requestAnimationFrame),pts=[],start=performance.now();
 window.parkRoute={mode,passed:0,position:[p.x,p.y]};
 const bike=mode==='bike';const toggle=async()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));await frame();await frame();window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));};
 let station;
 if(bike){
  const docks=r.docks.filter(d=>d.bike!==null&&Math.hypot(d.x-1153.47,d.z-1038.18)<14).sort((a,b)=>b.x-a.x);
  const dock=docks[0];if(!dock)throw Error('No bike at Wellesley station');station=dock.station;
  Object.assign(p,{x:dock.x,y:dock.z,vx:0,vy:0});await frame();await toggle();if(!r.mounted)throw Error('Bike checkout failed');
 }else{Object.assign(p,{x:1177.82,y:1240,vx:0,vy:0});await frame();}
 const route=bike?[[p.x,1041.1],[1164.1,1041.1],[1164.1,1034.4],[1170,1034.4],[1198,1034.1],[1228.3,1034],[1244.5,1028.9],[1252.8,1025.8]]:
 [[1176.7,1188.5],[1245.4,1187],[1244.9,1156.2],[1248.8,1156.1],[1258.6,1142.4],[1255.4,1133.8],[1244.4,1127.1],[1245.6,1112.6],[1248.1,1098.2],[1253.7,1081.1],[1265.8,1055.5],[1278.7,1052.8],[1279.5,1035.5],[1273.5,1034],[1270.4,1029.8],[1268,1028],[1266.8,1021.1],[1262.1,1016.9],[1213.6,969.2],[1196.1,946.4],[1187.3,931.1],[1181.3,926.4]];
 let passed=0,stall='';
 try{
  for(const [x,z] of route){
   let last=performance.now(),anchor=[p.x,p.y],avoid=0;let distance=Math.hypot(x-p.x,z-p.y);
   while(distance>(bike?1.05:.72)){
    f.keys.clear();const target=Math.atan2(z-p.y,x-p.x);
    if(bike){
     const err=Math.atan2(Math.sin(target-r.heading),Math.cos(target-r.heading));
     if(Math.abs(err)>.045)f.keys.add(err>0?'KeyD':'KeyA');
     const speed=Math.min(4.5,Math.max(.85,distance*.68));if(Math.abs(err)<.9&&r.speed<speed)f.keys.add('KeyW');
     if(Math.abs(err)>.95||r.speed>speed+.25)f.keys.add('KeyS');
    }else{f.look(target+(avoid?Math.sign(avoid)*.94:0),-.08);f.keys.add('KeyW');if(distance>4)f.keys.add('ShiftLeft');if(avoid)avoid-=Math.sign(avoid);}
    await frame();window.parkRoute.position=[p.x,p.y];distance=Math.hypot(x-p.x,z-p.y);
    if(!pts.length||Math.hypot(p.x-pts.at(-1)[0],p.y-pts.at(-1)[1])>.65)pts.push([p.x,p.y,parkReview.grade(p.x,p.y)]);
    if(Math.hypot(p.x-anchor[0],p.y-anchor[1])>1){anchor=[p.x,p.y];last=performance.now();}
    if(!bike&&performance.now()-last>1700&&!avoid)avoid=12;
    if(performance.now()-last>6500||performance.now()-start>250000){stall='toward '+[x,z];break;}
   }
   if(stall)break;passed++;window.parkRoute.passed=passed;
  }
 }finally{f.keys.clear();}
 const renderer=f.renderer;
 for(let i=0;i<4;i++)renderer.render(f.scene,f.camera);
 const screenshot=renderer.domElement.toDataURL('image/jpeg',.91).split(',')[1];
 return {mode,station,route,passed,stall,pts,end:[p.x,p.y],mounted:r.mounted,screenshot};
}
await withCapturePage(async({page,navigate,evaluate,waitFor})=>{
 const resume=process.argv.includes('--resume');
 const report=resume?JSON.parse(await readFile(out+'qa.json','utf8')):{before:[],after:[],trips:[]};const flush=()=>writeFile(out+'qa.json',JSON.stringify(report));
 const run=(fn,arg,timeout=120000)=>evaluate('('+fn.toString()+')('+JSON.stringify(arg)+')',timeout);
 await page('Emulation.setDeviceMetricsOverride',{width:800,height:534,deviceScaleFactor:1,mobile:false},120000);
 for(const state of (resume?['after']:['before','after'])){
  await navigate(localUrl(52952,'fp.html?mode=city&place=queens-park'+(state==='before'?'&previous':'')).href);
  await waitFor("window.parkReview && document.documentElement.dataset.phase==='playing'",'ordinary City grounds '+state,240000);
  const selected=resume?views.filter(v=>v[0].startsWith('edward')||v[0]==='plaza-seats'):views;
  for(const v of selected){const result=await run(view,[...v,parkMeshes,state==='after']);await writeFile(out+result.id+'-'+state+'.jpg',Buffer.from(result.image,'base64'));delete result.image;report[state]=report[state].filter(row=>row.id!==result.id);report[state].push(result);}
  await flush();
 }
 report.heights=await run(heights,parkMeshes);await flush();
 // Keep normal fixed-step movement, steering and collision running. Gallery and
 // GPU timers above render every frame. During the long traversals draw every
 // fourth game frame to avoid holding a busy laptop GPU for several minutes.
 await evaluate("(()=>{const r=__fp.renderer,old=r.render.bind(r);let n=0;r.render=(...args)=>{if(++n%4===0)old(...args)};return true})()");
 for(const mode of ['walk','bike']){
   if(resume && report.trips.some(t=>t.mode===mode && !t.stall))continue;
   await evaluate('window.parkResult=null;('+trip.toString()+')('+JSON.stringify(mode)+').then(r=>window.parkResult=r).catch(e=>window.parkResult={error:String(e)});true');
   for(let i=0;i<56;i++){
     if(await evaluate('!!window.parkResult'))break;
     await new Promise(resolve=>setTimeout(resolve,5000));
     if(i%6===1)console.log(mode,await evaluate('window.parkRoute'));
   }
   await waitFor("!!window.parkResult",mode+' traversal',60000);
   const result=await evaluate('window.parkResult');if(result.error)throw Error(result.error);
   await writeFile(out+mode+'-gameplay.jpg',Buffer.from(result.screenshot,'base64'));delete result.screenshot;
   report.trips=report.trips.filter(t=>t.mode!==mode);report.trips.push(result);await flush();
 }
 await navigate(localUrl(52952,'coverage.html').href);
 await waitFor("document.getElementById('legend')?.children.length>0",'site markers',120000);
 const pins=JSON.parse(await readFile(out+'coverage-sites.json','utf8'));
 report.pins=await evaluate('('+((sites)=>sites.filter(s=>Array.from(document.querySelectorAll('#qa-sites circle[data-id]')).some(c=>
   Number(c.getAttribute('cx'))===s.x && Number(c.getAttribute('cy'))===s.z)).map(s=>s.name)).toString()+')('+JSON.stringify(pins)+')');
 await flush();console.log(JSON.stringify({heights:report.heights,trips:report.trips.map(t=>[t.mode,t.passed,t.stall,t.end]),pins:report.pins.length}));
 assert.ok(report.heights.every(h=>h.count>0 && h.worst<.003));assert.ok(report.trips.every(t=>!t.stall));assert.ok(report.pins.length>=pins.length);
});
