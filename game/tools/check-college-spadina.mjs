import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {withCapturePage,localUrl} from './capture-page.mjs';
const out='map-pipeline/reference/college-spadina-intersection';
const data=JSON.parse(await readFile('game/src/fp/collegeSpadina.data.json','utf8'));
const cameras=[
 ['college-long',[386.3,1.65,1434],[386.4,1.09,1345]],
 ['drivers-lane',[395.1,1.25,1418.4],[394.4,1.02,1335]],
 ['median-near',[388.3,1.65,1366.2],[386.6,1.28,1320.5]],
 ['overhead',[385,149,1430],[385,0,1430.01]],
 ['ne-landing',[403.3,1.65,1422.5],[400.4,.04,1424.3]],
 ['north',[395.2,1.7,1406],[382,.2,1419]],
 ['east',[406.2,1.65,1449.5],[401.2,.15,1425]],
 ['south',[370,1.65,1444],[398,.14,1449]],
 ['west',[365.7,1.65,1414.9],[369.5,.14,1436]],
];
function setup(){
 const f=window.__fp,r=f.renderer,gl=r.getContext(),qa=window.junctionReview;
 const dbg=gl.getExtension('WEBGL_debug_renderer_info'),sample=new Uint8Array(4);
 window.pairs=[];
 window.measure=(c,name,k,save=false)=>{
  const images={};
  for(const enabled of (k%2===0?[false,true]:[true,false])){
   qa.switch(enabled);
   const t=performance.now();r.render(f.scene,c);gl.readPixels(450,260,1,1,gl.RGBA,gl.UNSIGNED_BYTE,sample);
   const ms=performance.now()-t;
   if(k>=0)window.pairs.push({name,k,enabled,ms,calls:r.info.render.calls,tri:r.info.render.triangles});
   if(save)images[enabled?'after':'before']=r.domElement.toDataURL('image/png').split(',')[1];
  }
  qa.switch(true);return images;
 };
 return gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL);
}
async function shot(name,p,t){
 const f=window.__fp,r=f.renderer;Object.assign(f.player,{x:p[0],y:p[2],vx:0,vy:0});
 for(let i=0;i<5;i++)await new Promise(requestAnimationFrame);
 r.setPixelRatio(1);r.setSize(900,520);const c=f.camera.clone();c.position.fromArray(p);c.lookAt(...t);
 c.aspect=900/520;c.fov=name==='overhead'?24:52;c.updateProjectionMatrix();c.updateMatrixWorld();
 window.measure(c,name,-1);
 const images=window.measure(c,name,-2,true);
 for(let k=0;k<8;k++)window.measure(c,name,k);
 return images;
}
async function walk(a,b,side){
 const f=window.__fp,dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
 Object.assign(f.player,{x:a[0]-2.6*ux,y:a[1]-2.6*uz,vx:0,vy:0});
 f.look(Math.atan2(dz,dx),-.11);f.keys.clear();
 const points=[];let travel=-3,frames=0;
 while(travel<len+2.4 && frames++<1300){
  f.keys.add('KeyW');await new Promise(requestAnimationFrame);
  const {x,y:z}=f.player;travel=(x-a[0])*ux+(z-a[1])*uz;
  if(!points.length||travel-points.at(-1).travel>.18)points.push({travel,x,z,grade:window.junctionReview.grade(x,z),eye:f.camera.position.y});
  if(frames>200&&points.at(-1).travel-travel>.4)break;
 }
 f.keys.clear();
 const toes=[a,b].map((p,i)=>{
   const sign=i?1:-1,grade=d=>window.junctionReview.grade(p[0]+d*sign*ux,p[1]+d*sign*uz);
   return {p,street:grade(-.025),toe:grade(.025),back:grade(2.4)};
 });
 return {side,len,end:travel,frames,complete:travel>=len+2.4,points,toes};
}
async function drive(){
 const f=window.__fp,c=f.cars[0];Object.assign(c,{x:395.2,y:1463,h:-Math.PI/2,vx:0,vy:0});
 Object.assign(f.player,{x:c.x+1.35,y:c.y,vx:0,vy:0});f.toggleCar();if(f.driving!==c)throw Error('driver');
 window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyC'}));window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyC'}));
 const points=[];let next=1462;let frame;
 for(let i=0;i<1800&&c.y>1402;i++){f.keys.clear();if(c.speed<7)f.keys.add('KeyW');await new Promise(requestAnimationFrame);
  if(c.y<=next){points.push({x:c.x,z:c.y,grade:window.junctionReview.grade(c.x,c.y),eye:f.camera.position.y,speed:c.speed});
   if(next===1434)frame=window.measure(f.camera,'drive',-2,true);
   for(let k=0;k<4;k++)window.measure(f.camera,'drive-'+Math.floor(next),k);next-=4;}
 }
 f.keys.clear();const end=[c.x,c.y];f.toggleCar();return {points,end,complete:end[1]<=1402,frame};
}
function transit(){
 const f=window.junctionFleet,result={},qa=window.junctionReview;
 for(let n=0;n<5000;n++){f.update(.10);
  for(const car of f.group.children){const mid=car.children[2],p=mid.position;
   if(p.x<359||p.x>411||p.z<1408||p.z>1454)continue;
   const row=result[car.name]??={frames:0,maxWheelError:0,first:[p.x,p.z],last:[]};row.frames++;row.last=[p.x,p.z];
   for(const mesh of car.children){
    mesh.updateMatrixWorld(true);
    for(const x of [-1.04,1.04])for(const z of [-1.55,1.55]){
     const q=mesh.position.clone().set(x,.02,z).applyMatrix4(mesh.matrixWorld);
     if(q.x<359||q.x>411||q.z<1408||q.z>1454)continue;
     row.maxWheelError=Math.max(row.maxWheelError,Math.abs(q.y-qa.grade(q.x,q.z)-.035));
    }
   }
  }
 }
 return result;
}
async function range(south){
 const f=window.__fp,r=f.renderer,qa=window.junctionReview,gl=r.getContext();
 const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const [a,b,c,d]=south.quad,mid=t=>lerp(lerp(a,b,t),lerp(d,c,t),.5);
 const results=[];const axis=mid(.68);
 for(const dist of [8,16,24,32,40,48,56,64,72,80]){
  Object.assign(f.player,{x:axis[0],y:axis[1]+dist,vx:0,vy:0});for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);
  const cam=f.camera.clone();cam.position.set(axis[0],1.25,axis[1]+dist);cam.lookAt(axis[0],1.0,axis[1]-40);cam.aspect=900/520;cam.fov=52;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const values={};
  for(const enabled of [false,true]){qa.switch(enabled);r.render(f.scene,cam);
   function lum(t){const [x,z]=mid(t),pt=cam.position.clone().set(x,.041,z).project(cam),buf=new Uint8Array(4);
    gl.readPixels(Math.floor((pt.x+1)*450),Math.floor((pt.y+1)*260),1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);return .2126*buf[0]+.7152*buf[1]+.0722*buf[2];}
   values[enabled?'after':'before']=Array.from({length:5},(_,j)=>lum((j+13+.42)/south.count)-lum((j+13+.92)/south.count));
  }results.push({dist,...values});
 }
 qa.switch(true);return results;
}
await withCapturePage(async({navigate,evaluate,page,waitFor})=>{
 console.log('Shared slot acquired, attached to ordinary City browser');
 await page('Emulation.setDeviceMetricsOverride',{width:900,height:520,deviceScaleFactor:1,mobile:false},120000);
 await navigate(localUrl(52944,'fp.html?mode=city&place=college-spadina').href);
 console.log('Loaded preview, waiting for ordinary City');
 try {await waitFor("!!window.junctionReview && !!window.__fp?.scene.getObjectByName('College-Spadina surveyed intersection')",'instrumented city',240000);} catch(error){console.log(await evaluate('({title:document.title,status:document.body.innerText.slice(-600),fp:!!window.__fp,roads:!!window.junctionReview})'));throw error;}
 const run=(fn,...args)=>evaluate('('+fn.toString()+')('+args.map(x=>JSON.stringify(x)).join(',')+')',240000);
 const resume=process.argv.includes('--resume-drive');
 const gpu=await run(setup);
 const report=resume?JSON.parse(await readFile(join(out,'review.json'),'utf8')):{gpu,cameras,walks:[]};
 if(resume)await evaluate('window.pairs='+JSON.stringify(report.pairs.filter(p=>!p.name.startsWith("drive-"))));

 async function flush(){report.pairs=await evaluate('window.pairs');await writeFile(join(out,'review.json'),JSON.stringify(report));}
 if(!resume){
 for(const [name,p,t] of cameras){const images=await run(shot,name,p,t);for(const [k,v] of Object.entries(images))await writeFile(join(out,name+'-'+k+'.png'),Buffer.from(v,'base64'));console.log(name);}
 report.range=await run(range,data.crossings.south);await flush();
 for(const [side,w] of Object.entries(data.crossings)){report.walks.push(await run(walk,...w.mouths,side));console.log(side,report.walks.at(-1).complete);await flush();}
 }
 report.drive=await run(drive);
 for(const [mode,v] of Object.entries(report.drive.frame??{}))await writeFile(join(out,'moving-drive-'+mode+'.png'),Buffer.from(v,'base64'));
 delete report.drive.frame;
 report.streetcars=await run(transit);await flush();console.log(report.gpu,report.drive.complete,report.streetcars);
});
