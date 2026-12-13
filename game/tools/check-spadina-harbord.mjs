// Run against the disposable City bundle from build-harbord-review.mjs.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {withCapturePage,localUrl} from './capture-page.mjs';
const out='map-pipeline/reference/spadina-harbord';
const survey=JSON.parse(await readFile('game/src/fp/spadinaHarbord.data.json','utf8'));
const views=[
 ['plan',[384,104,842],[384,0,841.99]],
 ['north-landing',[399.8,1.65,832.4],[377,.13,834]],
 ['south-landing',[370.1,1.65,855.2],[388,.11,851.9]],
 ['east-walk',[401.0,1.65,854],[399.6,.12,835]],
 ['west-walk',[367.6,1.65,831.5],[369.1,.10,853]],
 ['refuges',[380.2,1.65,855.4],[387.5,1.0,828.5]],
 ['previous-shelter',[381.5,1.65,817.5],[389,1.5,805.5]]
];
async function capture(id,p,t){
 const f=window.__fp;
 Object.assign(f.player,{x:p[0],y:p[2],vx:0,vy:0});
 for(let n=0;n<5;n++)await new Promise(requestAnimationFrame);
 const r=f.renderer,c=f.camera.clone(),qa=window.junctionReview,result={};
 r.setPixelRatio(1);r.setSize(800,500);
 c.position.fromArray(p);c.lookAt(...t);c.fov=id==='plan'?23:57;
 c.aspect=1.6;c.updateProjectionMatrix();c.updateMatrixWorld();
 for(const on of [false,true]){qa.switch(on);r.render(f.scene,c);result[on?'after':'before']=r.domElement.toDataURL('image/jpeg',.94).split(',')[1];}
 return result;
}
async function performancePairs(){
 const f=window.__fp,r=f.renderer,gl=r.getContext(),c=f.camera.clone(),qa=window.junctionReview;
 Object.assign(f.player,{x:393.4,y:857,vx:0,vy:0});for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
 r.setPixelRatio(1);r.setSize(800,500);c.position.set(393.4,1.3,857);c.lookAt(393.3,.85,827);c.aspect=1.6;c.fov=57;c.updateProjectionMatrix();
 const samples=[],pixel=new Uint8Array(4),dbg=gl.getExtension('WEBGL_debug_renderer_info');
 for(let i=-2;i<24;i++)for(const on of i%2?[true,false]:[false,true]){
  qa.switch(on);const start=performance.now();r.render(f.scene,c);gl.readPixels(400,250,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  if(i>=0)samples.push({i,on,ms:performance.now()-start,calls:r.info.render.calls,triangles:r.info.render.triangles});
 }
 qa.switch(true);return {gpu:gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),camera:[393.4,1.3,857],size:[800,500],samples};
}
async function walk(side,w){
 const f=window.__fp,[a,b]=w.mouths,dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
 const setback=side==='south'?1.35:2;
 Object.assign(f.player,{x:a[0]-setback*ux,y:a[1]-setback*uz,vx:0,vy:0});f.look(Math.atan2(dz,dx),-.12);
 let reached=-setback,last=-setback,stuck=0;const points=[];
 f.keys.clear();f.keys.add('KeyW');
 for(let n=0;n<1000&&reached<len+1.9;n++){
  await new Promise(requestAnimationFrame);
  const {x,y:z}=f.player;reached=(x-a[0])*ux+(z-a[1])*uz;
  if(reached>last+.18){points.push([x,z,window.junctionReview.grade(x,z)]);last=reached;stuck=0;}else if(++stuck>100)break;
 }
 f.keys.clear();return {side,setback,len,reached,pass:reached>=len+1.9,points,toes:[a,b].map((p,i)=>{
  const sign=i?1:-1,grade=d=>window.junctionReview.grade(p[0]+sign*ux*d,p[1]+sign*uz*d);
  return {p,street:grade(-.025),toe:grade(.025),landing:grade(2)};
 })};
}
async function drive(){
 const f=window.__fp,c=f.cars[0];
 Object.assign(c,{x:393.4,y:865,h:-Math.PI/2,vx:0,vy:0,w:0});Object.assign(f.player,{x:c.x+1.35,y:c.y,vx:0,vy:0});
 f.toggleCar();if(f.driving!==c)throw Error('Car entry');const points=[];
 for(let n=0;n<1200&&c.y>823;n++){
  f.keys.clear();if(c.speed<6)f.keys.add('KeyW');await new Promise(requestAnimationFrame);
  if(!points.length||points.at(-1)[1]-c.y>1)points.push([c.x,c.y,window.junctionReview.grade(c.x,c.y),c.speed]);
 }
 f.keys.clear();const end=c.y;f.toggleCar();return {points,end,pass:end<=823};
}
async function bike(){
 const f=window.__fp,r=f.bikes,p=f.player;
 const frame=()=>new Promise(requestAnimationFrame);
 async function press(code){window.dispatchEvent(new KeyboardEvent('keydown',{code}));await frame();await frame();window.dispatchEvent(new KeyboardEvent('keyup',{code}));await frame();}
 const dock=r.docks.find(d=>d.station==='7285'&&d.bike!==null&&d.z>864 && d.z<870);
 Object.assign(p,{x:dock.x,y:dock.z,vx:0,vy:0});await frame();await press('KeyE');
 if(!r.mounted)throw Error('Could not check out Harbord bike at '+dock.index);
 const start=[p.x,p.y],points=[],route=[[396.7,start[1]],[395,855],[394,849],[393.3,839],[393.3,827]];
 for(const [x,z] of route){
  for(let n=0;n<670;n++){
   f.keys.clear();const len=Math.hypot(x-p.x,z-p.y);
   if(len<1.15)break;
   const heading=Math.atan2(z-p.y,x-p.x),err=Math.atan2(Math.sin(heading-r.heading),Math.cos(heading-r.heading));
   if(Math.abs(err)>.04)f.keys.add(err>0?'KeyD':'KeyA');
   const wanted=Math.min(5,Math.max(.7,.8*len));
   if(Math.abs(err)<.7&&r.speed<wanted)f.keys.add('KeyW');
   if(Math.abs(err)>.85||r.speed>wanted+.15)f.keys.add('KeyS');await frame();
   if(!points.length||Math.hypot(p.x-points.at(-1)[0],p.y-points.at(-1)[1])>.65)points.push([p.x,p.y,window.junctionReview.grade(p.x,p.y),r.speed]);
  }
  if(Math.hypot(x-p.x,z-p.y)>1.2){f.keys.clear();return {start,points,pass:false,end:[p.x,p.y],target:[x,z]};}
 }
 f.keys.clear();f.keys.add('Space');while(r.speed>.05)await frame();f.keys.clear();await press('KeyE');
 return {start,points,pass:!r.mounted,end:[p.x,p.y],station:dock.station,dock:dock.index};
}
function tram(){
 const fleet=window.junctionFleet,grade=window.junctionReview.grade,report={};
 for(let i=0;i<4800;i++){fleet.update(.10);
  for(const car of fleet.group.children){const p=car.children[2].position;
   if(p.x<370||p.x>399||p.z<828||p.z>857)continue;
   const row=report[car.name]??={frames:0,minZ:p.z,maxZ:p.z,minWheelGap:1,maxWheelGap:0};
   row.frames++;row.minZ=Math.min(row.minZ,p.z);row.maxZ=Math.max(row.maxZ,p.z);
   for(const section of car.children){section.updateMatrixWorld(true);
    for(const x of [-1.04,1.04])for(const z of [-1.55,1.55]){
     const q=p.clone().set(x,.02,z).applyMatrix4(section.matrixWorld);if(q.z<828||q.z>857)continue;
     const gap=q.y-grade(q.x,q.z);row.minWheelGap=Math.min(row.minWheelGap,gap);row.maxWheelGap=Math.max(row.maxWheelGap,gap);
    }
   }
  }
 }
 return report;
}
await withCapturePage(async({page,navigate,waitFor,evaluate})=>{
 console.log('Harbord renderer acquired');
 await page('Emulation.setDeviceMetricsOverride',{width:800,height:500,deviceScaleFactor:1,mobile:false},120000);
 await navigate(localUrl(52947,'fp.html?mode=city&place=college-spadina').href);
 await waitFor("!!window.junctionReview && !!window.__fp?.bikes && !!window.__fp.scene.getObjectByName('Spadina-Harbord crossing surfaces')",'ordinary City',240000);
 const run=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(v=>JSON.stringify(v)).join(',')+')',200000);
 if(process.argv.includes('--performance')){await writeFile(out+'/performance.json',JSON.stringify(await run(performancePairs)));return;}
 const southOnly=process.argv.includes('--south-return');
 const report=southOnly?JSON.parse(await readFile(out+'/review.json','utf8')):{views,walks:[]};
 const flush=()=>writeFile(out+'/review.json',JSON.stringify(report));
 if(!southOnly){
  for(const view of views){const frames=await run(capture,...view);for(const [k,v] of Object.entries(frames))await writeFile(out+'/'+view[0]+'-'+k+'.jpg',Buffer.from(v,'base64'));}
  report.streetcars=await run(tram);await flush();
 }
 for(const [side,w] of Object.entries(survey.crossings)){
  if(southOnly && side!=='south')continue;
  // The southeast dock row limits the straight exit. Start on its accessible
  // sidewalk landing and traverse the centre of the south leg to the southwest.
  const lane=side==='south'?{...w,mouths:[...w.mouths].reverse()}:w;
  const result=await run(walk,side,lane);
  if(southOnly)report.walks=report.walks.filter(w=>w.side!==side);
  report.walks.push(result);await flush();console.log(side,result.pass);
 }
 if(!southOnly){report.drive=await run(drive);await flush();report.bike=await run(bike);await flush();}
 assert.ok(report.walks.every(w=>w.pass)&&report.drive.pass&&report.bike.pass,JSON.stringify([report.drive.end,report.bike.end,report.bike.target]));
 assert.equal(Object.keys(report.streetcars).length,2);
 for(const r of Object.values(report.streetcars))assert.ok(r.minWheelGap>0&&r.maxZ-r.minZ>27);
 console.log('Walk, ride, drive and both Spadina tracks verified',report.bike.end,report.streetcars);
});
