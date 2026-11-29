import type { V2 } from './kit/kit';
import type { SegmentGrid } from '../world/SegmentGrid';

export const mowatSteps={x:728.57,north:1102.78,south:1104.62,run:.31,count:8,base:.045,rise:.164,top:1.357};
export const mowatLanding:V2[]=[[731.05,1101.87],[735.74,1101.85],[735.74,1102.91],[734.02,1104.62],[731.05,1104.62]];

export function mowatWalkHeight(x:number,z:number) {
  const s=mowatSteps;
  if(x>=s.x && x<731.05 && z>=s.north && z<=s.south)
    return s.base+s.rise*(1+Math.floor((x-s.x)/s.run));
  if(x>=731.05 && x<=735.74 && z>=1101.85 && z<=Math.min(1104.62,1104.62-(x-734.02)*1.71/1.72))
    return s.top;
}
export function addMowatGardenWalls(grid:SegmentGrid) {
  grid.addPolyline([724.10,1099.53,724.16,1103.29,728.57,1103.22,728.52,1099.48],false);
  grid.addPolyline([728.58,1104.62,734.02,1104.62,735.74,1102.91,739.65,1102.87],false);
  grid.add(728.58,1102.78,731.05,1102.78);
}
