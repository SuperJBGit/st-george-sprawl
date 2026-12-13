import type {Car} from '../entities/Car';
import type {Player} from '../entities/Player';
import type {Object3D} from 'three';

type Body={x:number;y:number;vx:number;vy:number};
type Bike={mounted:boolean;heading:number;speed:number};
export type Surroundings={cars:Car[];heights:Float32Array;walker?:Player;ground:number;bike?:Bike;driver:Car|null;impact:number};
export const sameLevel=(a:number,b:number)=>Math.abs(a-b)<1.65;

// Each module has its own track tangent. The rail constrains lateral motion,
// so all separation and the normal impulse go to the free body.
export function trainContact(mesh:Object3D,index:number,speed:number,body:Body,heading:number,length:number,width:number){
  const p=mesh.position,dx=body.x-p.x,dz=body.y-p.z;
  if(Math.abs(dx)>8||Math.abs(dz)>8)return -1;
  const x=Math.sin(mesh.rotation.y),z=Math.cos(mesh.rotation.y);
  const u=Math.cos(heading),v=Math.sin(heading);
  const offset=index===0?.42:index===4?-.42:0;
  const half=3.04+Math.abs(offset);
  let depth=Infinity,nx=0,nz=0;
  function axis(a:number,b:number){
    const proj=(dx-offset*x)*a+(dz-offset*z)*b;
    const overlap=half*Math.abs(a*x+b*z)+1.25*Math.abs(b*x-a*z)
      +length*Math.abs(a*u+b*v)+width*Math.abs(b*u-a*v)-Math.abs(proj);
    if(overlap<=0)return false;
    if(overlap<depth){
      depth=overlap;const s=proj<0?-1:1;
      nx=a*s;nz=b*s;
    }
    return true;
  }
  if(!axis(-z,x)||!axis(x,z)||!axis(u,v)||!axis(-v,u))return -1;
  body.x+=nx*(depth+.0001);body.y+=nz*(depth+.0001);
  const hit=Math.max(0,(speed*x-body.vx)*nx+(speed*z-body.vy)*nz);
  body.vx+=nx*hit*1.04;body.vy+=nz*hit*1.04;
  return hit;
}

export function resolveTrain(train:Object3D,speed:number,env:Surroundings){
  let hardest=0;
  for(let i=0;i<train.children.length;i++){
    const mesh=train.children[i],p=mesh.position;
    for(let j=0;j<env.cars.length;j++){
      const c=env.cars[j];
      if(Math.abs(c.x-p.x)>8||Math.abs(c.y-p.z)>8||!sameLevel(p.y,env.heights[j]))continue;
      const hit=trainContact(mesh,i,speed,c,c.h,c.halfLength,c.halfWidth);
      if(hit<0)continue;
      c.awake=true;hardest=Math.max(hardest,hit);
      if(c===env.driver)env.impact=Math.max(env.impact,hit);
    }
    const w=env.walker,b=env.bike;
    if(w&&sameLevel(p.y,env.ground)){
      const mounted=b?.mounted;
      const hit=trainContact(mesh,i,speed,w,mounted?b.heading:0,mounted?.97:.36,.36);
      if(hit>=0){
        if(mounted)b.speed=0;
        if(hit>3)w.stun=.75;
        hardest=Math.max(hardest,hit);
      }
    }
  }
  return hardest;
}
