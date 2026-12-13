import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {withCapturePage,localUrl} from './capture-page.mjs';
import {compare} from './check-college-road-paving.mjs';
const out='map-pipeline/reference/kings-college-road-approaches/';
const views=[
 ['fleming-low-west',[879.52,.235,1314.4],[877.72,.158,1312.7],52],
 ['fleming-low-east',[883.2,.235,1320.75],[885.18,.12,1317.28],51],
 ['discovery-flush',[884.45,.24,1310.25],[886.45,.12,1311.1],52],
 ['north-sash-approach',[875.16,1.66,1291.24],[857.84,1.10,1288.65],63],
 ['pratt-west-curb',[885.6756,1.65,1407.1569],[874.3259,5.5116,1393.1861],47.70],
 ['mechanical-east-curb',[865,2.25,1397.53],[879.77,4.81,1384.29],42.36],
 ['gate-oblique',[893.60,1.62,1437.01],[883.94,3.18,1419.49],72.8],
 ['west-gate',[869.75,1.62,1435.45],[877.5,.65,1428.15],62],
 ['east-gate',[894.3,1.62,1434.9],[887.0,.46,1431.3],65],
 ['college-entry',[882.6,1.62,1441.6],[882.45,.96,1417.6],50],
 ['lamp-and-walk',[878.23,1.62,1425.15],[879.72,2.12,1419.94],60],
 ['fleming-cross-path',[878.25,1.62,1331.58],[861.72,.55,1330.8],57],
 ['north-transition',[882.33,1.62,1275.5],[879.8,.65,1258.6],57],
 ['driver-long',[883.05,1.25,1410.4],[882.2,.72,1367.4],55]
];
async function trip(mode){
 const f=window.__fp,drive=mode==='drive',actor=drive?f.cars[0]:f.player;
 const startZ=drive?1420.4:1436.9,goalZ=drive?1439.0:1417.4;
 if(drive){Object.assign(actor,{x:883.75,y:startZ,h:Math.PI/2,vx:0,vy:0,w:0});Object.assign(f.player,{x:actor.x+1.35,y:startZ,vx:0,vy:0});f.toggleCar();if(f.driving!==actor)throw Error('car entry');}
 else {Object.assign(actor,{x:877.47,y:startZ,vx:0,vy:0});f.look(-Math.PI/2,-.16);}
 const passed=()=>drive?actor.y>=goalZ:actor.y<=goalZ,points=[];
 try{for(let i=0;i<800&&!passed();i++){f.keys.clear();if(!drive||actor.speed<5)f.keys.add('KeyW');await new Promise(requestAnimationFrame);if(!points.length||Math.abs(actor.y-points.at(-1)[1])>.5)points.push([actor.x,actor.y,f.camera.position.y,window.pavingReview.grade(actor.x,actor.y)]);}}
 finally{f.keys.clear();if(drive)f.toggleCar();}
 return {mode,startZ,goalZ,points,end:actor.y,pass:passed()};
}
async function curbWalk(z){
 const f=window.__fp,p=f.player;
 Object.assign(p,{x:z===1320.7?882.20:877.05,y:z,vx:0,vy:0});f.look(0,-.16);
 f.keys.clear();f.keys.add('KeyW');const points=[];
 try{for(let i=0;i<450&&p.x<886.48;i++){await new Promise(requestAnimationFrame);
   if(!points.length||p.x-points.at(-1)[0]>.08)points.push([p.x,p.y,f.camera.position.y,window.pavingReview.grade(p.x,p.y)]);
 }}finally{f.keys.clear();}
 return {mode:'cross-walk',station:z,points,pass:p.x>=886.48,end:[p.x,p.y]};
}
async function bicycle(){
 const f=window.__fp,r=f.bikes,p=f.player;
 const frame=()=>new Promise(requestAnimationFrame),key=async()=>{window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE'}));await frame();await frame();window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyE'}));};
 const dock=r.docks.filter(d=>d.station==='7358'&&d.bike!==null).sort((a,b)=>b.x-a.x)[0];
 Object.assign(p,{x:dock.x,y:dock.z,vx:0,vy:0});await frame();await key();if(!r.mounted)throw Error('Galbraith bike checkout');
 const route=[[dock.x,1268.1],[836.4,1266],[846,1261.1],[854,1254.1],[864.9,1248.95],[872.8,1249.2],[878.1,1250.8],[880.8,1254],[882.30,1267],[882.9,1288],[883.15,1324],[883.48,1373],[883.65,1421],[883.25,1434.6],[882.5,1438.65],[870.2,1438.65]],points=[];
 for(const [x,z] of route){
  for(let n=0;n<1550;n++){
   const len=Math.hypot(x-p.x,z-p.y);if(len<1.18)break;f.keys.clear();
   const target=Math.atan2(z-p.y,x-p.x),err=Math.atan2(Math.sin(target-r.heading),Math.cos(target-r.heading));
   if(Math.abs(err)>.04)f.keys.add(err>0?'KeyD':'KeyA');
   const speed=Math.min(5,Math.max(.7,len*.75));if(Math.abs(err)<.7 && r.speed<speed)f.keys.add('KeyW');
   if(Math.abs(err)>.85||r.speed>speed+.15)f.keys.add('KeyS');
   await frame();if(!points.length||Math.hypot(p.x-points.at(-1)[0],p.y-points.at(-1)[1])>.65)points.push([p.x,p.y,r.speed,window.pavingReview.grade(p.x,p.y)]);
  }
  if(Math.hypot(x-p.x,z-p.y)>1.25){f.keys.clear();return {mode:'bike',points,end:[p.x,p.y],target:[x,z],pass:false};}
 }
 f.keys.clear();f.keys.add('Space');for(let i=0;i<100 && r.speed>.05;i++)await frame();f.keys.clear();await key();
 return {mode:'bike',station:dock.station,dock:dock.index,points,end:[p.x,p.y],pass:!r.mounted};
}
function sections(){
 const qa=window.pavingReview;
 function visibleY(x,z){
   let highest=0;
   for(const mesh of qa.meshes){
     const g=mesh.geometry,p=g.attributes.position,ix=g.index;
     for(let i=0;i<ix.count;i+=3){
       const a=ix.getX(i),b=ix.getX(i+1),c=ix.getX(i+2),ax=p.getX(a),az=p.getZ(a);
       const bx=p.getX(b)-ax,bz=p.getZ(b)-az,cx=p.getX(c)-ax,cz=p.getZ(c)-az,det=bx*cz-bz*cx;
       if(Math.abs(det)<1e-9)continue;
       const u=((x-ax)*cz-(z-az)*cx)/det,v=(bx*(z-az)-bz*(x-ax))/det;
       if(u>=-1e-9&&v>=-1e-9&&u+v<=1+1e-9)highest=Math.max(highest,p.getY(a)+u*(p.getY(b)-p.getY(a))+v*(p.getY(c)-p.getY(a)));
     }
   }return highest;
 }
 const rows=[];let maxError=0;
 for(const z of [1275,1306.4,1310.2,1314.4,1320.7,1330.8,1349.8,1368,1383.4,1395.3,1421,1426,1428.4,1434.6,1438.7]){
   const centre=z<1310?881.49+(z-1310)*.009:z<=1322.2?881.49+(z-1310)*.005:881.551+(z-1322.2)*.0093;
   const pts=[];
   for(const u of [-4.58,-4.25,-3.75,-3.46,-3.35,-3.30,-3.22,-2,-1,0,1,2,3.21,3.29,3.34,3.5,4.25]){
     const x=centre+u,physical=qa.grade(x,z),mesh=visibleY(x,z);maxError=Math.max(maxError,Math.abs(mesh-physical));
     pts.push([u,x,physical,mesh]);
   }rows.push({z,centre,pts});
 }
 const joins=[];
 for(const z of [1267.3,1294.93,1304.4,1322.2,1428.04,1437.58,1439.9])
   for(const x of [879.04,880,881.5,883.75,884.65]){
     joins.push([x,z,qa.grade(x,z-.015),qa.grade(x,z+.015)]);
   }
 return {rows,joins,maxError};
}
await withCapturePage(async({page,evaluate,navigate,waitFor})=>{
 await page('Emulation.setDeviceMetricsOverride',{width:800,height:534,deviceScaleFactor:1,mobile:false},120000);
 await navigate(localUrl(52948,'fp.html?mode=city').href);
 await waitFor("!!window.approachFixtures && !!window.__fp?.bikes",'city approaches',200000);
 const run=(fn,arg)=>evaluate('('+fn.toString()+')('+JSON.stringify(arg)+')',180000);
 const contacts=process.argv.includes('--contacts');
 const report=contacts?JSON.parse(await readFile(out+'arc.json','utf8')):{views:[],trips:[]},flush=()=>writeFile(out+'arc.json',JSON.stringify(report));
 if(!contacts)for(const view of views){
  const v=await run(compare,view);for(const [s,bytes] of Object.entries(v.images))await writeFile(out+v.id+'-'+s+'.jpg',Buffer.from(bytes,'base64'));
  delete v.images;report.views.push(v);await flush();
 }
 if(!contacts)for(const mode of ['walk','drive']){report.trips.push(await run(trip,mode));await flush();}
 if(contacts){report.obstructions=[...(report.obstructions??[]),...report.trips.filter(t=>!t.pass)];report.trips=report.trips.filter(t=>t.mode!=='cross-walk');}
 for(const z of [1314.4,1320.7]){report.trips.push(await run(curbWalk,z));await flush();}
 report.profiles=await run(sections,null);await flush();
 if(!contacts||!report.trips.some(t=>t.mode==='bike'&&t.pass))report.trips.push(await run(bicycle,null));await flush();
 console.log(report.trips.map(({mode,pass,end,target})=>({mode,pass,end,target})));assert.ok(report.trips.every(t=>t.pass));assert.ok(report.profiles.maxError<.001);
 const heights=z=>Object.fromEntries(report.profiles.rows.find(s=>s.z===z).pts.map(([u,,y])=>[u,y]));
 for(const z of [1320.7,1368]){const h=heights(z);assert.ok(h[-3.35]-h[-3.3]>.060 && h[3.34]-h[3.29]>.040 && h[3.29]-h[0]>.025);}
 const h=heights(1310.2);assert.ok(h[-3.35]-h[-3.3]>.060 && h[3.34]-h[3.29]<.003);
 assert.ok(report.profiles.joins.every(([, ,a,b])=>Math.abs(a-b)<.01));

});
