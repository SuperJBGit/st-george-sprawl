import type { SegmentGrid } from '../world/SegmentGrid';
import type { MassingPart } from './massing';

export const keystoneStair = { bottomX:677.65, run:.30, rise:.16, count:8, north:227.88, south:230.69, deck:1.30 };
export const keystoneRecess: [number,number][] = [
  [677.44,225.66],[675.89,225.66],[675.89,227.60],[672.28,227.60],
  [670.95,228.93],[669.62,228.93],[669.62,231.05],
];
export function keystoneWalkHeight(x:number,z:number) {
  const s=keystoneStair;
  if(z<s.north || z>s.south || x>s.bottomX || x<669.63)return;
  const offset=s.bottomX-x;
  return offset<s.count*s.run ? .02+(1+Math.floor(offset/s.run))*s.rise : s.deck;
}
export function addKeystonePorchWalls(g:SegmentGrid,p:MassingPart) {
  if(p.n!=='Keystone School'||p.h!==8.05||p.r[0].length!==28||p.r[0][0]!==649.0)return false;
  const r=p.r[0];
  g.addPolyline([...r.slice(0,18),...keystoneRecess.flat(),...r.slice(20)],true);
  g.add(655.45,216.63,670.43,216.63);
  g.addPolyline([678.87,221.47,679.09,221.26,679.31,221.49,679.08,221.72],true);
  g.add(671.8,229.55,671.8,231.02);
  g.addPolyline([677.49,230.88,669.78,230.88],false);
  return true;
}
