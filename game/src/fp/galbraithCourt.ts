import type { MassingPart } from './massing';
import type { SegmentGrid } from '../world/SegmentGrid';

// West elevation, City 854. Stations increase south, offsets increase west.
const length = Math.hypot(0.70, 60.03);
const ux = 0.70 / length, uz = 60.03 / length;
export const bay = (length - 0.57) / 13;
export const first = 0.285 + 4 * bay;
export const pierLine = 0.85, rear = pierLine - 6.60, ceiling = 5.78;
export const northCheek = first + 0.285, southCheek = first + 4 * bay - 0.285;
export function courtPoint(s: number, d: number): [number,number] {
  return [726.43 + s*ux - d*uz, 1284.20 + s*uz + d*ux];
}
function station(x: number, z: number) { return (x-726.43)*ux + (z-1284.20)*uz; }

// Relative levels inferred from the plan breaks and the two completion angles.
// Rows run from the pier line towards the public walk.
export const levels = [
  [5,5,5,5], [4,4,5,5], [4,4,4,4], [4,3,4,3],
  [4,2,4,2], [4,2,2,1], [2,1,2,1], [2,0,0,0],
];
export const tread = 14.2 / levels.length;
export const courtHeight = (level: number) => 0.065 + level * 0.16;
export function galbraithWalkingHeight(x: number,z: number) {
  const s = station(x,z)-first, d = -(x-726.43)*uz + (z-1284.2)*ux;
  if (s < 0 || s >= 4*bay || d < rear || d >= pierLine+14.2) return;
  return courtHeight(d < pierLine ? 5 : levels[Math.floor((d-pierLine)/tread)][Math.floor(s/bay)]);
}

// Check the named survey edge before applying its small renderer offset.
export function isGalbraithWestEdge(p: MassingPart,r: number[],i: number) {
  const j = (i+2)%r.length;
  return p.n === 'Galbraith Building' && p.h === 19.52 && r[i] === 727.11 && r[i+1] === 1342.8 &&
    r[j] === 726.43 && r[j+1] === 1284.2;
}
export function galbraithCut(ax:number,az:number,bx:number,bz:number) {
  const a = station(ax,az), delta = station(bx,bz)-a;
  return [(southCheek-a)/delta,(northCheek-a)/delta];
}
export function addGalbraithEdge(g:SegmentGrid, r:number[], i:number) {
  const j=(i+2)%r.length, ax=r[i], az=r[i+1], bx=r[j], bz=r[j+1];
  const [lo,hi]=galbraithCut(ax,az,bx,bz);
  g.add(ax,az,ax+lo*(bx-ax),az+lo*(bz-az));
  g.add(ax+hi*(bx-ax),az+hi*(bz-az),bx,bz);
  const line=(s:number,d:number,t:number,e:number)=>g.add(...courtPoint(s,d),...courtPoint(t,e));
  line(northCheek,1.48,northCheek,rear);
  line(southCheek,1.48,southCheek,rear);
  line(northCheek,rear,southCheek,rear);
  for(let i=0;i<=4;i++){
    const c=first+i*bay;
    g.addPolyline([ ...courtPoint(c-.285,.22), ...courtPoint(c+.285,.22),
      ...courtPoint(c+.285,1.48), ...courtPoint(c-.285,1.48)],true);
  }
}
