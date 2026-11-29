import type { SegmentGrid } from '../world/SegmentGrid';

// City 855 east shoulder line. Stations increase north and depth increases east.
export const shoulderLine: [[number,number],[number,number]] = [[850.20,1332.00],[850.00,1321.18]];
export const shoulderStoneOffset = .47;
export const shoulderStair = { z:1326.4, height:1.12, count:7, going:.32, front:2.80, halfWidth:1.10 };
const dx=shoulderLine[1][0]-shoulderLine[0][0], dz=shoulderLine[1][1]-shoulderLine[0][1];
const length=Math.hypot(dx,dz), ux=dx/length, uz=dz/length;
const cx=shoulderLine[0][0]+dx*(shoulderStair.z-shoulderLine[0][1])/dz+shoulderStoneOffset;
const cz=shoulderStair.z;

export function shoulderWalkingHeight(x:number,z:number) {
  const s=shoulderStair, depth=-(x-cx)*uz+(z-cz)*ux;
  if(depth<0 || depth>s.front || Math.abs((x-cx)*ux+(z-cz)*uz)>s.halfWidth) return;
  return s.height/s.count*Math.min(s.count,1+Math.floor((s.front-depth)/s.going));
}
export function addShoulderStairWalls(grid:SegmentGrid) {
  const pt=(t:number,d:number):[number,number]=>[cx+t*ux-d*uz,cz+t*uz+d*ux];
  const w=shoulderStair.halfWidth;
  for(const left of [-w-.30,w])
    grid.addPolyline([...pt(left,0),...pt(left,2.90),...pt(left+.30,2.90),...pt(left+.30,0)],true);
  grid.add(...pt(-w,.18),...pt(w,.18));
}
