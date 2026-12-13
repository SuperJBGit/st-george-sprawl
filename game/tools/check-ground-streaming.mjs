import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {Group,Mesh,MeshStandardMaterial,PlaneGeometry,Texture,Vector3} from 'three';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const vite=await createServer({root,configFile:false,server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try{
 const {installNearGround}=await vite.ssrLoadModule('/src/fp/nearGround.ts');
 const {Fleet}=await vite.ssrLoadModule('/src/fp/fleet.ts');
 const {Car}=await vite.ssrLoadModule('/src/entities/Car.ts');
 const ctx=new Proxy({},{get(){return ()=>{}}});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 let queue=[],paints=0,uploads=0;
 globalThis.requestIdleCallback=f=>queue.push(f);
 const terrain=new Group(),roads=new Group(),mat=new MeshStandardMaterial({map:new Texture()});
 terrain.add(new Mesh(new PlaneGeometry(4,4),mat));
 terrain.userData.paintGroundTile=()=>{paints++};
 const update=installNearGround(terrain,roads,{initTexture(){uploads++}});
 const shader={uniforms:{},vertexShader:'',fragmentShader:''};
 mat.onBeforeCompile(shader,{});
 const cells=()=>shader.uniforms.detailCells.value.map(v=>v.toArray().join(',')).sort();
 const frame=(x,z)=>update(new Vector3(x,1,z));
 frame(24,24);assert.equal(uploads,4);assert.deepEqual(cells(),['0,0','0,1','1,0','1,1']);
 const base=paints;
 frame(39,24);assert.equal(paints,base);queue.shift()();
 assert.equal(paints,base+1);assert.deepEqual(cells(),['0,0','0,1','1,0','1,1']);
 frame(40,24);queue.shift()();assert.deepEqual(cells(),['1,0','1,1','2,0','2,1']);
 frame(30,24);queue.shift()();assert.equal(paints,base+2);
 frame(40,40);while(queue.length){queue.shift()();frame(40,40)}
 assert.deepEqual(cells(),['1,1','1,2','2,1','2,2']);
 frame(41,63);frame(25,25);while(queue.length){queue.shift()();frame(25,25)}
 assert.deepEqual(cells(),['0,0','0,1','1,0','1,1']);
 frame(1200,1200);assert.deepEqual(cells(),['49,49','49,50','50,49','50,50']);
 console.log('Cold load, idle paint budget, atomic swap, reverse reuse, diagonal, cancellation, teleport passed');
 const middle=()=>shader.uniforms.middleCells.value.map(v=>v.toArray().join(',')).sort();
 const drain=(x,z)=>{
   for(let i=0;i<12;i++){frame(x,z);if(!queue.length)return;const count=uploads;queue.shift()();assert.ok(uploads-count<=1);}
   assert.fail('Road texture queue failed to settle');
 };
 drain(1200,1200);
 assert.deepEqual(middle(),['19,19','19,20','20,19','20,20']);
 assert.deepEqual(shader.uniforms.middleWindow.value.toArray(),[1140,1140]);
 assert.deepEqual(shader.uniforms.detailWindow.value.toArray(),[1176,1176]);
 const old=middle(),previous=terrain.userData.detailStats.middleUploads;
 frame(1232,1200);queue.shift()();
 assert.deepEqual(middle(),old);
 drain(1232,1200);
 assert.equal(terrain.userData.detailStats.middleUploads-previous,2);
 assert.deepEqual(middle(),['20,19','20,20','21,19','21,20']);
 drain(1200,1200);assert.deepEqual(middle(),old);
 assert.equal(terrain.userData.detailStats.middleUploads-previous,2);
 update(new Vector3(1200,100,1200));
 assert.equal(shader.uniforms.middleWindow.value.x,-10000);
 frame(1200,1200);assert.equal(shader.uniforms.middleWindow.value.x,1140);
 console.log('120 m middle layer, 48 m near layer, atomic swap, reverse reuse, per-frame budget and overview passed');
 // Exercise the real dispatch order and cancellation without a browser or GPU.
 let painter;
 globalThis.OffscreenCanvas=class {};
 globalThis.Worker=class {
   jobs=[];
   constructor(){painter=this;}
   postMessage(job){if(!job.world)this.jobs.push(job);}
   finish(){const j=this.jobs.shift();assert.ok(j);this.onmessage({data:{x:j.x,z:j.z,image:{}}});return j;}
 };
 queue=[];
 const t2=new Group();
 const m2=new MeshStandardMaterial({map:new Texture()});
 t2.add(new Mesh(new PlaneGeometry(4,4),m2));t2.userData.paintGroundTile=()=>{};
 let sent=0;
 const advance=installNearGround(t2,new Group(),{initTexture(){sent++;}},{});
 const s2={uniforms:{},vertexShader:'',fragmentShader:''};m2.onBeforeCompile(s2,{});
 const at=(x,z)=>advance(new Vector3(x,1,z));
 const settle=(x,z)=>{
   for(let k=0;k<40;k++){
     const before=sent;
     at(x,z);
     if(queue.length)queue.shift()();
     assert.ok(sent-before<=1,'at most one upload per callback');
     if(painter.jobs.length){assert.equal(painter.jobs.length,1);painter.finish();}
     else if(before===sent && queue.length===0)return;
   }
   assert.fail('worker did not settle');
 };
 at(24,24);assert.equal(sent,4);
 at(24,24);assert.equal(painter.jobs[0].size,60);
 // The 60 m result can be stale even when its cell index matches a near tile.
 at(40,24);painter.finish();at(40,24);queue.shift()();
 assert.equal(painter.jobs[0].size,24);assert.equal(sent,4);
 painter.finish();settle(40,24);
 assert.equal(t2.userData.detailStats.nearUploads,6);
 assert.equal(t2.userData.detailStats.middleUploads,4);
 assert.equal(t2.userData.detailStats.fallback,0);
 assert.deepEqual(s2.uniforms.middleWindow.value.toArray(),[0,-60]);
 settle(64,49);settle(82,70);settle(99,94);
 assert.equal(t2.userData.detailStats.fallback,0);
 assert.deepEqual(s2.uniforms.middleWindow.value.toArray(),[60,60]);
 console.log('Worker priority, stale reply, independent windows and upload cap passed');
 function suspension(rate){
   const car=new Car(0,0,0,0);car.accel=9;car.yawRate=.46;car.vx=14;
   const fleet=new Fleet([car]);fleet.setHero(car,new Group());
   for(let i=0;i<rate/10;i++)fleet.updateHero(1/rate,0,false,true);
   return [fleet.pitch,fleet.roll];
 }
 const c=new Car(0,0,0,0), f=new Fleet([c]);f.setHero(c,new Group());
 f.updateHero(1/60,0,false,true,()=>0);
 f.updateHero(1/60,0,false,true,()=>.12);
 assert.ok(f.heroBody.position.y>0 && f.heroBody.position.y<.05);
 for(let i=0;i<60;i++)f.updateHero(1/60,.12,false,true,()=>.12);
 assert.ok(Math.abs(f.heroBody.position.y)<1e-6);
 const basePose=suspension(120);
 for(const hz of [10,20,30,60])suspension(hz).forEach((v,i)=>assert.ok(Math.abs(v-basePose[i])<1e-7));
 console.log('Body pose at 100 ms matches 120 Hz baseline for 10, 20, 30 and 60 Hz');
}finally{await vite.close()}
