import type { SegmentGrid } from '../world/SegmentGrid';
import type { MassingPart } from './massing';

export const cawthraSteps={x:716.93,run:.315,count:6,north:97.71,south:99.19,top:.966};
const landing={west:cawthraSteps.x+cawthraSteps.run*cawthraSteps.count,east:720.46,north:97.63,south:101.04};

export function cawthraStepHeight(x:number,z:number) {
  if(x>=landing.west && x<=landing.east && z>=landing.north && z<=landing.south)return cawthraSteps.top;
  const s=cawthraSteps;
  if(x<s.x || x>=landing.west || z<s.north || z>s.south)return;
  return .03+.156*(1+Math.floor((x-s.x)/s.run));
}

export function addCawthraEntryWalls(g:SegmentGrid,p:MassingPart){
  if(p.n!=='Phi Kappa Epsilon'||p.h!==9.86||p.r[0][0]!==711.95||p.r[0].length!==46)return false;
  // The City west ring follows the projecting upper tower. At grade the stair
  // climbs beside a rectangular brick footing and ends against the recessed door.
  const r=p.r[0],s=cawthraSteps;
  g.addPolyline([...r.slice(0,20),725.55,98.86,723.93,98.88,723.93,101.10,720.46,101.10,
    720.46,97.63,713.43,97.63,713.39,92.75,711.89,92.72,711.95,89.88],false);
  g.addPolyline([s.x,s.south,landing.west,s.south,landing.west,landing.south,landing.east,landing.south],false);
  return true;
}
