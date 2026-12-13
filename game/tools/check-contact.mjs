import {createServer} from 'vite';
import fs from 'node:fs';
const world=JSON.parse(fs.readFileSync('public/world.json'));
const v=await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true}});
try{
const load=n=>v.ssrLoadModule('/src/'+n+'.ts');
const {Car}=await load('entities/Car'),{makeTraffic}=await load('fp/traffic'),{makeStreetcars}=await load('fp/streetcars'),{carVsCar}=await load('entities/physics');
const {trainContact,resolveTrain,sameLevel}=await load('fp/trainContact');
const {Player}=await load('entities/Player');
const assert=(ok,label)=>{if(!ok)throw Error(label)};
const dt=1/120;
const throttle={throttle:0,brake:0,steer:0,handbrake:false};
function advance(hz,secs,step){
 let n=0;
 for(let f=1;f<=hz*secs;f++)while(n<Math.floor(120*f/hz)){step(n);n++}
}
const pose={position:{x:0,y:0,z:0},rotation:{y:Math.PI/2}};
for(const hz of [15,24,30,60,90,120,144]){
 for(const [name,x,y,h,speed] of [['head-on',11,0,Math.PI,35],['sideswipe',-10,2.08,-.04,24],['rear-end',-10,0,0,22],['stopped queue',-9,0,0,11]]){
  const a=new Car(x,y,h,1),b=new Car(0,0,0,2),c=new Car(4.72,0,0,3);
  a.vx=Math.cos(h)*speed;a.vy=Math.sin(h)*speed;
  if(name==='rear-end')b.vx=3;
  let hit=0;
  advance(hz,1,()=>{a.step(dt,throttle);b.step(dt,null);c.step(dt,null);hit=Math.max(hit,carVsCar(a,b));if(name==='stopped queue')carVsCar(b,c)});
  assert(hit>0&&(name!=='stopped queue'||c.x>4.73),name);
 }
 for(let k=0;k<5;k++){
  const c=new Car(0,6,-Math.PI/2,1);c.vy=-30;let hit=0;
  advance(hz,1,()=>{c.step(dt,throttle);hit=Math.max(hit,trainContact(pose,k,6,c,c.h,c.halfLength,c.halfWidth))});
  assert(hit>20&&c.y>=3.54,'tram section '+k);
 }
 for(const mounted of [true,false]){
  const walker=new Player(3.65,0),bike={heading:0,mounted,speed:5};
  advance(hz,1,()=>resolveTrain({children:[pose]},6,{cars:[],heights:[],ground:0,walker,bike,impact:0}));
  assert(walker.vx>=6&&walker.stun>0&&(!mounted||!bike.speed),'rider');
 }
 const tram=makeStreetcars(world,()=>0),lead=tram.group.children[0].children[0],p=lead.position;
 const obstacle=new Car(p.x+25,p.z,0,1),env={cars:[obstacle],heights:[0],ground:0,impact:0};
 advance(hz,7,()=>tram.update(dt,env));
 assert(obstacle.x-p.x>7&&obstacle.x-p.x<11&&!obstacle.awake,'obstructed intersection '+(obstacle.x-p.x));
 const hold=p.x;obstacle.y+=12;advance(hz,4,()=>tram.update(dt,env));assert(p.x>hold+6,'rail restart');
 const traffic=makeTraffic(world,[]),agent=traffic.agents[0];
 agent.car.y+=2;agent.car.w=.6;let max=0;
 advance(hz,6,()=>{const c=agent.car,x=c.x,y=c.y;traffic.step(dt,tram,{x:-99,y:-99},new Float32Array(16),0);max=Math.max(max,Math.hypot(c.x-x,c.y-y))});
 const goal=agent.path.at(agent.s);assert(Math.hypot(goal.x-agent.car.x,goal.y-agent.car.y)<.4&&max<.11,'steered recovery');
 console.log(hz,'Hz passed');
}
const tram=makeStreetcars(world,()=>0);
let portal=false;
for(let j=0;j<3000;j++){
 tram.update(.1);
 const train=tram.group.children[2],p=train.children[0].position;
 if(p.y> -4.5)continue;
 const c=new Car(p.x,p.z,0,0);
 resolveTrain(train,5,{cars:[c],heights:[0],ground:0,impact:0});
 assert(!c.awake&&sameLevel(0,.25)&&!sameLevel(0,4),'portal/grade');
 portal=true;break;
}
assert(portal,'missing portal');console.log('portal passed')
}finally{await v.close()}
