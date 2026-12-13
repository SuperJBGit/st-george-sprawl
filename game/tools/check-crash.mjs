import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const vite=await createServer({root:fileURLToPath(new URL('../',import.meta.url)),optimizeDeps:{noDiscovery:true},configFile:false,server:{middlewareMode:true,ws:false,watch:null}});
try {
const load=name=>vite.ssrLoadModule('/src/'+name+'.ts');
const {Car}=await load('entities/Car'),{SegmentGrid}=await load('world/SegmentGrid'),{carVsCar,carVsWalls}=await load('entities/physics');
const grid=(...lines)=>{const g=new SegmentGrid(8); for(const l of lines)g.add(...l);g.finalize();return g};
const wall=[0,-50,0,50],side=[-50,0,50,0],post=[0,0,0,.01];
const input={throttle:0,brake:0,steer:0,handbrake:false};
function run(kind,fps){
 const angle=kind==='glance'?.12:kind==='corner'?Math.PI/4:0;
 const c=new Car(kind==='glance'?-12:-6,kind==='glance'?-1.8:kind==='corner'?-6:0,angle,0);
 const speed=kind==='fast'?36:20;
 c.driven=true;c.vx=speed*Math.cos(angle);c.vy=speed*Math.sin(angle);
 const g=kind==='corner'?grid(wall,side):kind==='glance'?grid(side):kind==='fast'?grid(post):grid(wall);
 let acc=0,peak=0,hit=0,far=-1e6,maxSpin=0,rebound=0,n=0;
 for(let frame=0;frame<fps*2;frame++){
 acc+=1/fps;
 while(acc+1e-10>=1/120){
 acc-=1/120;
 c.step(1/120,{...input,throttle:kind==='corner'&&n<90?1:0,brake:n>=90&&kind==='corner'?1:0});
 const impulse=carVsWalls(c,g);peak=Math.max(peak,impulse);
 if(impulse&&!hit)hit=c.speed;
 maxSpin=Math.max(maxSpin,Math.abs(c.w));far=Math.max(far,c.x);rebound=Math.max(rebound,-c.vx);n++;
 }}
 return [c.x,c.y,c.speed,hit,peak,maxSpin,far,rebound].map(x=>+x.toFixed(3));
}
for(const k of ['head','glance','fast','corner']){
 const r=run(k,30);for(const hz of [15,60,90,144])assert.deepEqual(run(k,hz),r);
 console.log(k,JSON.stringify(r));
}
const c=new Car(-2.29,0,0,0);c.vx=20;c.vy=0;carVsWalls(c,grid(wall));console.log('head rebound',c.vx);
const skim=new Car(0,-.949,0,0);skim.vx=20;skim.vy=.01;carVsWalls(skim,grid(side));console.log('scrape',skim.vx,skim.w);
const parked=new Car(0,0,0,0),other=new Car(-4.55,0,0,0);other.vx=20;carVsCar(other,parked);console.log('parked',other.vx,parked.vx);
assert.ok(Math.abs(c.vx)<1.6 && c.vx<=0);
assert.ok(skim.vx>19.99);
assert.ok(parked.awake && parked.vx>other.vx && Math.abs(other.vx+parked.vx-20)<1e-6);
assert.ok(run('glance',60)[2]>12);
assert.ok(run('fast',60)[6]<=-2.29);
const corner=run('corner',60);
assert.ok(corner[0]<-4 && corner[1]<-4 && corner[5]<=1.61);
// Sweep narrow posts across the full bumper at the game speed cap, including
// between the old circle centres. A glancing hit can deflect, but cannot miss.
for(const speed of [9,20,36])for(const offset of [-.93,-.61,0,.61,.93]){
 const p=grid([0,offset-.01,0,offset+.01]);
 const actor=new Car(-6,0,0,0);actor.driven=true;actor.vx=speed;
 let first=0;
 for(let i=0;i<90 && !first;i++){
  actor.step(1/120,input);
  first=carVsWalls(actor,p);
 }
 assert.ok(first>0 && actor.x<=-2.299,'missed post '+offset);
}
for(const speed of [6,20,36]){
 const a=new Car(-8,0,0,0),b=new Car(0,0,0,0);
 a.driven=true;a.vx=speed;
 let hit=0;
 for(let i=0;i<160;i++){
  a.step(1/120,input);if(b.awake)b.step(1/120,null);
  hit=Math.max(hit,carVsCar(a,b));
  assert.ok(b.x-a.x>4.599,'passed through parked body');
 }
 assert.ok(hit>0 && b.x>0);
}
console.log('15 post strikes and three parked car replays passed');

// Bumper corner and side between the original circles. Detect overlap
// even when the centre ray misses a narrow post.
for(const [x,y] of [[2.24,.88],[.675,.92],[-2.24,.88]]){
 const actor=new Car(0,0,0,0);
 carVsWalls(actor,grid([x,y,x,y+.02]));
 assert.ok(Math.hypot(actor.x,actor.y)>0,'post inside body');
}
const flank=new Car(0,0,0,0),nose=new Car(4.55,1.78,0,0);
flank.vx=8;assert.ok(carVsCar(flank,nose)>0);
const {towerPassage}=await load('fp/towerPassage');
const {isTrinityGatewayPart,addTrinityWalls}=await load('fp/trinityGateway');
const data=JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../public/massing.json',import.meta.url)));
const {burwashGateCuts}=await load('fp/buildings/burwash-hall.model');
const all=new SegmentGrid(8),original=new SegmentGrid(8);
let towers=0;
for(const p of data.parts)if(p.h>2){
 original.addPolyline(p.r[0],true);
 const cuts=burwashGateCuts(p);
 if(cuts)for(const r of cuts)all.addPolyline(r,true);
 else if(towerPassage(all,p))towers++;
 else if(isTrinityGatewayPart(p))addTrinityWalls(all,p);
 else all.addPolyline(p.r[0],true);
}
all.finalize();original.finalize();assert.equal(towers,1);
function drive(label,walls,x,y,h,distance,pass,width=1.95){
 const car=new Car(x,y,h,0);car.driven=true;car.halfWidth=width/2;car.halfLength=2.375;
 let travel=0,hit=0;
 for(let i=0;i<1800 && travel<distance;i++){
  car.step(1/120,{...input,throttle:car.speed<4?1:0});
  hit=Math.max(hit,carVsWalls(car,walls));
  travel=(car.x-x)*Math.cos(h)+(car.y-y)*Math.sin(h);
  if(hit>0)break;
 }
 console.log(label,travel.toFixed(2),hit.toFixed(2));
 assert.equal(travel>=distance && !hit,pass,label);
 if(!pass)assert.ok(hit>0);
}
drive('Tower before',original,931.04,957,-Math.PI/2,20,false);
drive('Tower north',all,931.04,957,-Math.PI/2,20,true);
drive('Tower south',all,931.04,937,Math.PI/2,20,true);
for(const x of [928,934])drive('Tower pier '+x,all,x,957,-Math.PI/2,12,false);
const slide=new Car(931.04,946,-Math.PI/2,0);
slide.halfWidth=.975;slide.halfLength=2.375;slide.driven=true;
let contact=0;
for(let i=0;i<60 && !contact;i++){
 slide.vx=4;slide.step(1/120,input);contact=carVsWalls(slide,all);
}
console.log('Tower reveal',slide.x-931.04,contact);
assert.ok(contact>0 && slide.x>931.54 && slide.x<=931.646);
drive('Burwash east',all,1347,681.23,0,29,true);
drive('Burwash west',all,1376,681.23,Math.PI,29,true);
drive('Burwash flank',all,1377,678.6,Math.PI,20,false);
drive('Trinity in',all,986,724.895,Math.PI,22,true);
drive('Trinity out',all,963,724.895,0,22,true);
drive('Trinity offset',all,986,725.6,Math.PI,22,false);
drive('narrow posts',grid([0,-1,0,-.9],[0,.9,0,1]),-6,0,0,12,false);
drive('wide posts',grid([0,-1.5,0,-1.3],[0,1.3,0,1.5]),-6,0,0,12,true);

}finally{await vite.close()}
