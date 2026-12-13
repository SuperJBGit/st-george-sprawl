import type { MassingPart } from './massing';
import type { SegmentGrid } from '../world/SegmentGrid';
import type { V2 } from './kit/kit';

export const gateNorth = 775.80, gateSouth = 778.80, gateHead = 3.12;
export function points(flat: number[]): V2[] {
  return Array.from({length:flat.length/2}, (_, i) => [flat[2*i],flat[2*i+1]]);
}
// At ground level the plan places the campanile in the pond. The City roof
// ring joins it to the west residence across open water and the west gate.
export function courtOutline(flat:number[]): V2[] {
  const ring=points(flat);
  return [...ring.slice(0,51),[782.98,780.99],...ring.slice(57)];
}
export function pieces(a:V2,b:V2): {a:V2;b:V2;opening:boolean}[] {
  const dz=b[1]-a[1];
  const ts=[0,1];
  if(Math.abs(dz)>0.01)for(const z of [gateNorth,gateSouth,780.03,...(a[0]>812 && b[0]>812?[769.76,774.78]:[])]){
    const t=(z-a[1])/dz;
    if(t>0 && t<1)ts.push(t);
  }
  ts.sort((x,y)=>x-y);
  const at=(t:number):V2=>[a[0]+(b[0]-a[0])*t,a[1]+dz*t];
  return ts.slice(1).map((t,i)=>{
    const [x,z]=at((t+ts[i])/2);
    return {a:at(ts[i]),b:at(t),opening:z>gateNorth && z<gateSouth && (x<784||x>806)};
  });
}
export function masseyWalls(grid:SegmentGrid,p:MassingPart){
  if(p.r.length!==2)return; // The two rooftop monitors have no grade walls.
  for(const ring of [points(p.r[0]),courtOutline(p.r[1])]){
    ring.forEach((a,i)=>{for(const s of pieces(a,ring[(i+1)%ring.length]))if(!s.opening)
      grid.add(...s.a,...s.b);});
  }
  for(const z of [gateNorth,gateSouth]){
    grid.add(774.62,z,782.96,z);
    grid.add(807.40,z,815.60,z);
  }
  grid.addPolyline([787.85,770.05,791.51,769.98,791.67,775.48,787.98,775.54],true);
}
