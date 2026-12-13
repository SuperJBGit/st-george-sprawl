import type {MassingPart} from './massing';
import type {SegmentGrid} from '../world/SegmentGrid';

export const cornerShop={west:2.22,south:2.33};
export function addUrbanStudiesWalls(grid:SegmentGrid,part:MassingPart){
  if(part.n!=='Centre for Urban and Community Studies'||part.r[0][0]!==406.52)return false;
  const pts=part.r[0],last=pts.length-2;
  const cut=(x:number,z:number,d:number)=>{
    const dx=x-pts[0],dz=z-pts[1],len=Math.hypot(dx,dz);
    return [pts[0]+dx*d/len,pts[1]+dz*d/len];
  };
  const a=cut(pts[2],pts[3],cornerShop.west),b=cut(pts[last],pts[last+1],cornerShop.south);
  grid.addPolyline([...a,...pts.slice(2),...b],true);
  grid.addPolyline([406.6525,1423.1425,406.8875,1423.1425,406.8875,1423.3775,406.6525,1423.3775],true);
  return true;
}
