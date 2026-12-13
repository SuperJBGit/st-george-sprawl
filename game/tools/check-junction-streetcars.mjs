// Fixed-step fleet replay against the authored triangle surface at all four approaches.
import {readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'vite';
import {BufferAttribute,BufferGeometry,Vector3} from 'three';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const read=async name=>JSON.parse(await readFile(name,'utf8'));
const [world,data]=await Promise.all([read('game/public/world.json'),read('game/src/fp/collegeSpadina.data.json')]);
const vite=await createServer({root:resolve('game'),configFile:false,server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true},
 plugins:[{name:'export-road-query-for-replay',enforce:'pre',transform(code,id){if(id.endsWith('/fp/roads.ts'))return code.replace('function heightQuery(', 'export function heightQuery(');}}]});
try{
 const {heightQuery}=await vite.ssrLoadModule('/src/fp/roads.ts');
 const {makeStreetcars}=await vite.ssrLoadModule('/src/fp/streetcars.ts');
 const surface=new BufferGeometry();surface.setAttribute('position',new BufferAttribute(Float32Array.from(data.vertices),3));surface.setIndex(data.indices);surface.computeBoundingBox();
 const grade=heightQuery([surface]),fleet=makeStreetcars(world,grade),result={};
 const [w,n,e,s]=data.bounds;
 const checks=p=>p.x>w+4&&p.x<e-4&&p.z>n+4&&p.z<s-4;
 for(let i=0;i<6000;i++){fleet.update(.1);
  for(const car of fleet.group.children){
   const mid=car.children[2];if(!checks(mid.position))continue;
   const row=result[car.name]??={frames:0,minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity,maxWheelDelta:0};
   row.frames++;row.minX=Math.min(row.minX,mid.position.x);row.maxX=Math.max(row.maxX,mid.position.x);
   row.minZ=Math.min(row.minZ,mid.position.z);row.maxZ=Math.max(row.maxZ,mid.position.z);
   for(const mesh of car.children){
    mesh.updateMatrixWorld(true);
    for(const x of [-1.04,1.04])for(const z of [-1.55,1.55]){
     const p=new Vector3(x,.020,z).applyMatrix4(mesh.matrixWorld);if(!checks(p))continue;
     row.maxWheelDelta=Math.max(row.maxWheelDelta,Math.abs(p.y-grade(p.x,p.z)-.035));
    }
   }
  }
 }
 assert.equal(Object.keys(result).length,4);
 for(const [k,r] of Object.entries(result)){
  assert.ok(Math.max(r.maxX-r.minX,r.maxZ-r.minZ)>39,k+' missed crossing');
  assert.ok(r.maxWheelDelta<.012,k+' centre wheel clearance');
 }
 await writeFile('map-pipeline/reference/college-spadina-intersection/transit-control.json',JSON.stringify(result,null,2));
 // Replay through the same baked footprint barriers and octagonal street-post colliders.
 const {Player}=await vite.ssrLoadModule('/src/entities/Player.ts');
 const {Car}=await vite.ssrLoadModule('/src/entities/Car.ts');
 const {playerVsWalls,carVsWalls}=await vite.ssrLoadModule('/src/entities/physics.ts');
 const {SegmentGrid}=await vite.ssrLoadModule('/src/world/SegmentGrid.ts');
 const [st,mass]=await Promise.all([read('game/public/street.json'),read('game/public/massing.json')]);
 const walls=new SegmentGrid(8);
 for(const m of mass.parts)if(m.h>2)walls.addPolyline(m.r[0],true);
 for(const [key,r] of Object.entries({trees:.3,lamps:.15,signals:.2,hydrants:.2,bins:.3,postboxes:.35})){
  for(const point of st[key]){
   const [x,z]=point;if(x<w-5||x>e+5||z<n-5||z>s+5)continue;
   const radius=r*(key==='trees'?point[2]:1),poly=[];
   for(let j=0;j<8;j++)poly.push(x+radius*Math.cos(j*Math.PI/4),z+radius*Math.sin(j*Math.PI/4));
   walls.addPolyline(poly,true);
  }
 }
 walls.finalize();
 const walks=[];
 for(const [side,{mouths:[a,b]}] of Object.entries(data.crossings)){
  const len=Math.hypot(a[0]-b[0],a[1]-b[1]),ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;
  const walker=new Player(a[0]-2.4*ux,a[1]-2.4*uz);
  let advance=-2.4,maxGradeStep=0,previous=grade(walker.x,walker.y);
  for(let i=0;i<1800&&advance<len+2.35;i++){
   walker.step(1/120,ux,uz,false);playerVsWalls(walker,walls);
   advance=(walker.x-a[0])*ux+(walker.y-a[1])*uz;
   const y=grade(walker.x,walker.y);maxGradeStep=Math.max(maxGradeStep,Math.abs(y-previous));previous=y;
  }
  assert.ok(advance>=len+2.35,side+' collision');
  assert.ok(maxGradeStep<.012,side+' curb bump');
  const approaches=[a,b].map((p,i)=>{
   const sign=i?1:-1,at=d=>grade(p[0]+sign*ux*d,p[1]+sign*uz*d);
   return {toe:p,lipMM:1000*(at(.025)-at(-.025)),backRise:at(2.35)-at(-.025)};
  });
  walks.push({side,len,advance,maxGradeStep,approaches});
 }
 const driver=new Car(395.2,1463,-Math.PI/2,0xffffff);driver.driven=true;driver.awake=true;
 for(let i=0;i<2200&&driver.y>1402;i++){
  driver.step(1/120,{throttle:driver.speed<7?1:0,brake:0,steer:0,handbrake:false});carVsWalls(driver,walls);
 }
 assert.ok(driver.y<=1402,'driver hit obstacle');
 await writeFile('map-pipeline/reference/college-spadina-intersection/ground-control.json',JSON.stringify({walks,driveEnd:[driver.x,driver.y]},null,2));
 console.log(walks,driver.x,driver.y);
}finally{await vite.close();}
