import {createServer} from 'vite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>JSON.parse(fs.readFileSync(root+'public/'+name+'.json'));
const world=read('world'),seconds=Number(process.argv[2]||520);
const v=await createServer({root,configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true}});
try{
const load=n=>v.ssrLoadModule('/src/'+n+'.ts');
const {Car}=await load('entities/Car'),{makeTraffic}=await load('fp/traffic'),{makeStreetcars}=await load('fp/streetcars');
const {carVsCar,carVsWalls}=await load('entities/physics'),{SegmentGrid}=await load('world/SegmentGrid');
const {makeCampusLanes}=await load('fp/campusTraffic');
const {cabinDimensions}=await load('fp/carModel');
const cars=world.cars.map(c=>new Car(c.x,c.y,c.h,c.c)),t=makeTraffic(world,cars),tram=makeStreetcars(world,()=>0),h=new Float32Array(cars.length);
for(const [k,c] of cars.entries()){
 const b=((k*2654435761)>>>0)%100,d=cabinDimensions(b<46?'sedan':b<70?'hatch':b<92?'suv':'taxi');
 c.halfWidth=d.width/2;c.halfLength=d.length/2;
}
const walls=new SegmentGrid(8),fixtures=new SegmentGrid(8);
for(const p of read('massing').parts)if(p.h>2)for(const r of p.r)walls.addPolyline(r,true);
const st=read('street');
for(const [key,r] of Object.entries({trees:0,lamps:.15,signals:.2,hydrants:.2,bins:.3,postboxes:.35})){
 for(const [x,z,s] of st[key]){
  const radius=r||.3*s;
  fixtures.addPolyline(Array.from({length:8},(_,i)=>[x+radius*Math.cos(i*Math.PI/4),z+radius*Math.sin(i*Math.PI/4)]).flat(),true);
 }
}
walls.finalize();fixtures.finalize();
const {lanes}=makeCampusLanes(world);
const seen=new Set(),all=new Set();
for(const l of lanes)for(const p of l.choices){
 all.add(p.junction.name);
 assert.ok(p.next.length>0);
 if(!p.exitsMap)for(const next of p.next){
   const a=p.at(p.length),b=next.at(0);
   assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<.001);
 }
}
const focus={x:-100,y:-100},sample=new Car(0,0,0,0);
let hit=0,worst=0,where=[],log=[],tramHits=0,halt=Infinity;
const defects=new Map(),stats=t.agents.map(()=>({idle:0,max:0,peak:0,dist:0}));
const pilot=t.agents[0],at=pilot.path.at(85);
const round=p=>[+p.x.toFixed(2),+p.y.toFixed(2)];
console.time('drive');
for(let i=0;i<120*seconds;i++){
 if(i<120*9){Object.assign(focus,at);halt=Math.min(halt,Math.hypot(focus.x-pilot.car.x,focus.y-pilot.car.y));}else focus.x=-100;
 t.step(1/120,tram,focus,h,0);const env={cars,heights:h,ground:0,impact:0};tram.update(1/120,env);
 for(let j=0;j<t.agents.length;j++){
  const a=t.agents[j],{car:c,path,s}=a,stat=stats[j];
  if(i%12===0){
   const p=path.at(s),err=Math.hypot(c.x-p.x,c.y-p.y);
   stat.dist+=c.speed/10;stat.peak=Math.max(stat.peak,err);
   stat.idle=c.speed<.1?stat.idle+.1:0;stat.max=Math.max(stat.idle,stat.max);
   if(err>worst){worst=err;where=[i/120,j,path.junction?.name,...round(c),...round(p),+c.speed.toFixed(2)]}
   if(path.junction&&s>path.entry&&s<path.clear)seen.add(path.junction.name);
   if(path.junction)for(const grid of [walls,fixtures]){
    Object.assign(sample,c);carVsWalls(sample,grid);
    if(Math.hypot(sample.x-c.x,sample.y-c.y)>.001){
     const kind=grid===walls?'wall':'post';
     defects.set([kind,Math.round(c.x/10),Math.round(c.y/10)].join(','),[kind,j,...round(c)]);
    }
   }
   for(const train of tram.group.children)for(const section of train.children){
    const p=section.position;if(Math.abs(p.x-c.x)>8||Math.abs(p.z-c.y)>8||p.y< -2)continue;
    const x=c.x-p.x,z=c.y-p.z,a=section.rotation.y;
    const lateral=Math.abs(x*Math.cos(a)-z*Math.sin(a)),along=Math.abs(x*Math.sin(a)+z*Math.cos(a));
    if(along<5.25&&lateral<2.18){tramHits++;if(log.length<5)log.push(['tram',i/120,j,...round(c),p.x,p.z]);}
   }
  }
  for(const b of cars)if(b!==c&&Math.abs(b.x-c.x)<6&&Math.abs(b.y-c.y)<6){
    if(carVsCar(b,c)>.001){hit++;if(log.length<6)log.push([i/120,j,...round(c),cars.indexOf(b),...round(b)]);}
  }
 }
}
console.timeEnd('drive');
const problems=t.agents.flatMap(({car:c,path,s,index,goal},i)=>{
 const r=stats[i];
 return r.idle>65||r.peak>1.4||r.max>95?[[i,index,...round(c),path.junction?.name,path.junction?.owner,Math.round(path.entry-s),+goal.toFixed(1),Math.round(r.idle),Math.round(r.max),+r.peak.toFixed(1),Math.round(r.dist)]]:[];
});
console.log({seconds,drivers:t.agents.length,parked:cars.length-t.agents.length,halt,hit,log,worst,where,tramHits,
  blocks:t.agents.reduce((n,a)=>n+a.blocks,0),turns:t.agents.reduce((n,a)=>n+a.turns,0),seen:seen.size,total:all.size,
  left:[...all].filter(k=>!seen.has(k)),maxWait:Math.round(Math.max(...stats.map(s=>s.max))),minTravel:Math.round(Math.min(...stats.map(s=>s.dist)))});
console.log('Wall/fixture checks',JSON.stringify([...defects.values()].slice(0,15)));
console.log('Long stops / errors',JSON.stringify(problems.slice(0,14)));
assert.equal(t.agents.length,64);
assert.equal(t.moving.size,t.agents.length);
assert.ok(!t.moving.has(cars[0]),'default player car in traffic');
assert.ok(halt>4,'pedestrian clearance');
assert.equal(hit+tramHits,0,'unprovoked contacts');
assert.equal(defects.size,0,'solid object in lane');
assert.ok(worst<1.4,'lane tracking');
if(seconds>=520){
 assert.equal(seen.size,all.size,'untested intersection');
 assert.ok(stats.every(s=>s.dist>seconds*2),'insufficient travel');
 assert.ok(stats.every(s=>s.max<100),'blocked queue');
 assert.ok(t.agents.filter(a=>a.turns>0).length>=35,'too few cars turned');
 assert.ok(t.agents.slice(0,16).every(a=>a.wraps>0),'lost through traffic');
}
}finally{await v.close()}
