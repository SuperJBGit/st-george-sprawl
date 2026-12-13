// npm build + build-college-road-review.mjs, serve the comparison build on port 52948.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { withCapturePage, localUrl } from './capture-page.mjs';
const out='map-pipeline/reference/kings-college-road/';
const views=[
 ['architect-north',[880.08,1.92,1321.7],[882.23,1.33,1300.2],26.5],
 ['walking-drain',[880.47,1.66,1319.7],[881.74,.07,1314.5],64],
 ['east-apron',[889.1,1.65,1314.0],[883.6,.07,1316.8],61],
 ['driver-south',[883.15,1.22,1304.7],[882.8,.64,1320.7],58],
 ['distant',[881.94,1.65,1338],[881.6,.34,1309],43]
];
export async function compare(view) {
 const [id,p,t,fov]=view,f=window.__fp, r=f.renderer,gl=r.getContext(),c=f.camera.clone();
 Object.assign(f.player,{x:p[0],y:p[2],vx:0,vy:0});
 for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
 r.setPixelRatio(1);r.setSize(800,534);
 c.position.fromArray(p);c.lookAt(...t);c.aspect=800/534;c.fov=fov;c.updateProjectionMatrix();
 const pairs=[], images={}, pixel=new Uint8Array(4);
 const fleetVisible=f.fleet.group.visible;
 for(let i=-3;i<16;i++)for(const on of i%2?[true,false]:[false,true]){
  f.fleet.group.visible=i===-1 && (id==='architect-north' || id==='walking-drain') ? false : fleetVisible;
  window.pavingReview.toggle(on);const start=performance.now();r.render(f.scene,c);
  gl.readPixels(400,267,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  if(i>=0)pairs.push({i,on,ms:performance.now()-start,calls:r.info.render.calls,tri:r.info.render.triangles});
  if(i===-1)images[on?'after':'before']=r.domElement.toDataURL('image/jpeg',.95).split(',')[1];
 }
 window.pavingReview.toggle(true);
 return {id,p,t,fov,pairs,images,gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)};
}
async function traverse(mode) {
 const f=window.__fp,drive=mode==='drive',entity=drive?f.cars[0]:f.player;
 if(drive){Object.assign(entity,{x:882.65,y:1321.7,h:-Math.PI/2,vx:0,vy:0,w:0});Object.assign(f.player,{x:entity.x+1.35,y:entity.y,vx:0,vy:0});f.toggleCar();if(f.driving!==entity)throw Error('Car entry failed');}
 else {Object.assign(entity,{x:886.2,y:1321.7,vx:0,vy:0});f.look(-Math.PI/2,-.18);}
 const points=[];try {
  for(let i=0;i<1200&&entity.y>1304.6;i++){
   f.keys.clear();if(!drive||entity.speed<5)f.keys.add('KeyW');await new Promise(requestAnimationFrame);
   if(!points.length||points.at(-1)[1]-entity.y>.48)points.push([entity.x,entity.y,f.camera.position.y]);
  }
 }finally{f.keys.clear();if(drive)f.toggleCar();}
 return {mode,points,finish:entity.y,pass:entity.y<=1304.6};
}
if(process.argv[1]?.endsWith("check-college-road-paving.mjs")) await withCapturePage(async({page,evaluate,navigate,waitFor})=>{
 await page('Emulation.setDeviceMetricsOverride',{width:800,height:534,deviceScaleFactor:1,mobile:false},120000);
 await navigate(localUrl(52948,'fp.html?mode=city').href);
 await waitFor("!!window.pavingReview && !!window.__fp?.scene.getObjectByName('King’s College Road · Fleming paving')",'ordinary City paving',240000);
 const run=(fn,arg)=>evaluate('('+fn.toString()+')('+JSON.stringify(arg)+')',180000);
 const report={views:[],trips:[]};
 for(const view of views){const v=await run(compare,view);for(const [state,bytes] of Object.entries(v.images))await writeFile(out+v.id+'-'+state+'.jpg',Buffer.from(bytes,'base64'));delete v.images;report.views.push(v);}
 for(const mode of ['walk','drive'])report.trips.push(await run(traverse,mode));
 await writeFile(out+'arc.json',JSON.stringify(report));
 console.log(report.views[0].gpu,report.trips.map(({mode,finish,pass})=>({mode,finish,pass})));
 assert.ok(report.trips.every(t=>t.pass));
});
