import type { SegmentGrid } from '../world/SegmentGrid';
import type { MassingPart } from './massing';

export const baileySteps={frontX:716.26,northZ:518.55,width:2.01,run:.322,rise:.161,steps:7,outer:2.38,backX:718.05};

export function baileyEntryHeight(x:number,z:number) {
  const p=baileySteps, edge=p.frontX-p.outer;
  if (z<p.northZ || z>p.northZ+p.width || x<edge || x>p.backX) return;
  return x<edge+p.run*p.steps ? .045+p.rise*(1+Math.floor((x-edge)/p.run)) : 1.19;
}

export function addBaileyEntryWalls(grid:SegmentGrid,p:MassingPart) {
  if(p.n!=='Centre for Industrial Relations and Human Resources' || p.h!==8.85) return false;
  const r=p.r[0],s=baileySteps;
  if(r.length!==54 || r[0]!==716.42 || r[1]!==526.47 || r[2]!==716.42 || r[3]!==518.42) return false;
  const a=s.northZ,b=a+s.width,edge=s.frontX-s.outer;
  grid.add(r[0],r[1],r[0],b);
  grid.add(r[0],a,r[2],r[3]);
  grid.addPolyline([...r.slice(2),r[0],r[1]],false);
  grid.addPolyline([edge,a,s.backX,a,s.backX,b,edge,b],false);
  grid.add(706.75,515.55,706.75,518.28);
  grid.add(706.75,520.76,706.75,536.29);
  return true;
}
