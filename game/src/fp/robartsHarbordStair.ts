import { Vector3 } from 'three';
import type { Kit, V2 } from './kit/kit';
import { SegmentGrid } from '../world/SegmentGrid';

// Concrete stair on OSM way 395458834 and its upper walk, way 395459003.
// Width and rise are fitted to Lunchcase's January 2026 Harbord photograph.
const left = 634.20, right = 638.55, toe = 818.80, crest = 805.00;
const grade = .075, rise = 5.05, count = 30, rest = 1.75;
const tread = (toe - crest - rest) / count;
const stone = 'concrete:#aba79c', riser = 'concrete:#908b80', rail = 'metal:#8b8b84';
const up = new Vector3(0,1,0), south = new Vector3(0,0,1);
const doorLine = [[631.36,785.87],[646.71,794.06]] as const;
const dx = doorLine[1][0]-doorLine[0][0], dz = doorLine[1][1]-doorLine[0][1];
const length = Math.hypot(dx,dz);
function threshold(t:number):V2 {
  return [doorLine[0][0]+(dx*t-dz*.48)/length,doorLine[0][1]+(dz*t+dx*.48)/length];
}
const landing:V2[] = [[left,crest],[right,crest],threshold(10.75),threshold(5.25)];
const point = (p:V2,y:number) => new Vector3(p[0],y,p[1]);
function stepDepth(i:number) { return toe-i*tread-(i>=count/2 ? rest : 0); }
function stepHeight(i:number) { return grade+rise*i/count; }

export function robartsStairHeight(x:number,z:number):number|undefined {
  if (z>toe || z<landing[3][1] || x<left || x>landing[2][0]) return;
  if (z>=crest) {
    if (x>right) return;
    const dist=toe-z;
    const firstRun=tread*count/2;
    if(dist>=firstRun && dist<firstRun+rest) return stepHeight(count/2);
    const climbing=dist<firstRun ? dist : dist-rest;
    return stepHeight(Math.min(count,Math.floor(climbing/tread+1e-8)+1));
  }
  for (let i=0;i<landing.length;i++) {
    const a=landing[i], b=landing[(i+1)%landing.length];
    if ((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])>.00001) return;
  }
  return stepHeight(count);
}

export function addRobartsStairWalls(walls:SegmentGrid) {
  const [l,r,doorR,doorL]=landing;
  walls.addPolyline([left,toe,...l,...doorL,...doorR,...r,right,toe],false);
}
const carBarrier = new SegmentGrid(8);
carBarrier.add(left,toe,right,toe);
carBarrier.finalize();
export function robartsStairCarBarrier(x:number,z:number) {
  return x>=left-5 && x<=right+5 && Math.abs(z-toe)<=5 ? carBarrier : null;
}

export const robartsEntranceFacade = {
  label:'Harbord entrance below Fisher link', a:threshold(1.2), b:threshold(11.6), photos:1,
};

export function buildRobartsHarbordStair(k:Kit) {
  const p=(x:number,y:number,z:number)=>new Vector3(x,y,z);
  const wallSide = (a:V2,b:V2,h:number,n:Vector3) =>
    k.quad(point(a,grade),point(b,grade),point(b,h),point(a,h),riser,n);
  for(let i=0;i<count;i++){
    const z=stepDepth(i), next=stepDepth(i+1), h=stepHeight(i+1);
    k.quad(p(left,stepHeight(i),z),p(right,stepHeight(i),z),p(right,h,z),p(left,h,z),riser,south);
    k.quad(p(left,h,z),p(right,h,z),p(right,h,next),p(left,h,next),stone,up);
    wallSide([left,z],[left,next],h,p(-1,0,0));
    wallSide([right,z],[right,next],h,p(1,0,0));
  }
  const top=stepHeight(count);
  k.face(landing.map(v=>point(v,top)),stone,up);
  wallSide(landing[0],landing[3],top,p(-1,0,0));
  wallSide(landing[1],landing[2],top,p(1,0,0));

  // Square-section handrails with a level rail over the intermediate landing.
  for(const x of [left+.12,(left+right)/2,right-.12]) {
    const start=toe-.08, mid=toe-count/2*tread;
    const spans=[[start,mid,stepHeight(1)+.90,stepHeight(count/2)+.90],
      [mid,mid-rest,stepHeight(count/2)+.90,stepHeight(count/2)+.90],
      [mid-rest,crest,stepHeight(count/2)+.90,top+.90]];
    for(const [a,b,ya,yb] of spans) {
      const f=k.edge(x,a,x,b,[1,0]), w=.027;
      for(const side of [-1,1]) {
        k.quad(k.at(f,0,ya-w,side*w),k.at(f,f.len,yb-w,side*w),
          k.at(f,f.len,yb+w,side*w),k.at(f,0,ya+w,side*w),rail,p(side,0,0));
      }
      for(const side of [-1,1]) {
        k.quad(k.at(f,0,ya+side*w,-w),k.at(f,f.len,yb+side*w,-w),
          k.at(f,f.len,yb+side*w,w),k.at(f,0,ya+side*w,w),rail,p(0,side,0));
      }
    }
    for(const i of [0,7,14,15,22,29]){
      const z=stepDepth(i)-.1, y=stepHeight(i+1);
      const [a,b,ya,yb]=spans.find(([a,b])=>z<=a && z>=b)!;
      const railY=ya+(yb-ya)*(z-a)/(b-a);
      k.box({cx:x,cz:z,w:.042,d:.042},y,railY,rail);
    }
  }

  // Glazed entrance behind the landing. The connector begins above this wall.
  const f=k.edge(...doorLine[0],...doorLine[1],[-dz,dx]);
  const x0=1.2, end=11.6, bay=(end-x0)/5;
  const frame='metal:#635e53', inner='glass:#39423e', transom='glass:#57635d';
  const pane=(x:number,y:number,w:number,h:number,d:number,mat:string)=>
    k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
  pane(x0,.08,end-x0,top-.08,.39,riser);
  pane(x0,top,end-x0,13.68-top,.39,inner);
  pane(x0,top+2.51,end-x0,13.59-top-2.51,.42,transom);
  for(let i=0;i<=5;i++) k.boxF(f,x0+i*bay-.04,top,.08,13.67-top,.45,.61,frame);
  for(const y of [top+2.45,top+5.45]) k.boxF(f,x0,y,end-x0,.09,.43,.57,frame);
  for(const x of [x0+bay*2,x0+bay*3]) {
    k.boxF(f,x+.04,top+.04,bay-.08,.13,.41,.49,frame);
    k.boxF(f,x+bay/2-.021,top+.14,.042,2.30,.43,.54,frame);
    for (const ofs of [-.12,.12]) k.boxF(f,x+bay/2+ofs,top+.91,.037,.39,.54,.63,rail);
  }
  k.boxF(f,x0,13.68,end-x0,.40,.36,.68,riser);
}
