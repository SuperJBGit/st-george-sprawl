import type {SegmentGrid} from '../world/SegmentGrid';
import type {MassingPart} from './massing';
import type {V2} from './kit/kit';

export const porches = [
  {a:[1117.63,695.59] as V2,b:[1127.38,700.89] as V2,depth:4.12,eave:9.35,ridge:12.20},
  {a:[1085.10,708.44] as V2,b:[1085.09,696.49] as V2,depth:6.44,eave:8.95,ridge:11.52}
];
export type Porch = typeof porches[number];
export const columnStations=[.055,.346,.654,.945];
export function porchPoint(p:Porch,fraction:number,offset:number):V2{
  const dx=p.b[0]-p.a[0], dz=p.b[1]-p.a[1], len=Math.hypot(dx,dz);
  return [p.a[0]+fraction*dx+offset*dz/len,p.a[1]+fraction*dz-offset*dx/len];
}
export function flavelleFloor(x:number,z:number){
  for(const p of porches){
    const dx=p.b[0]-p.a[0],dz=p.b[1]-p.a[1],len=Math.hypot(dx,dz);
    const along=((x-p.a[0])*dx+(z-p.a[1])*dz)/len;
    const out=((x-p.a[0])*dz-(z-p.a[1])*dx)/len;
    if(along>=-.14&&along<=len+.14&&out>=-p.depth&&out<=.79)return out>.41?.085:.17;
  }
  return undefined;
}
export function addFlavelleWalls(grid:SegmentGrid,part:MassingPart){
  if(part.n!=='Flavelle House'||part.h!==17.4||part.r[0][0]!==1118.97)return false;
  const ring=part.r[0];
  // The source has the portico roofs projected to grade. Use the actual rear walls
  // and the four front supports at each porch. Both duplicate source rings agree.
  for(let i=0;i<ring.length/2;i++){
    if((i>=5&&i<=9)||(i>=29&&i<=31))continue;
    const j=(2*i+2)%ring.length;
    grid.add(ring[2*i],ring[2*i+1],ring[j],ring[j+1]);
  }
  for(const [i,p] of porches.entries()){
    const a=porchPoint(p,0,-p.depth),b=porchPoint(p,1,-p.depth);
    grid.add(...a,...b);
    const ends:V2[]=i===0?[[1115.92,698.71],[1124.96,705.33]]:[[1093.03,708.36],[1091.53,696.50]];
    grid.add(...ends[0],...a);grid.add(...ends[1],...b);
    for(const t of columnStations){
      const [x,z]=porchPoint(p,t,-.30);
      grid.addPolyline([x-.43,z-.43,x+.43,z-.43,x+.43,z+.43,x-.43,z+.43],true);
    }
  }
  return true;
}
