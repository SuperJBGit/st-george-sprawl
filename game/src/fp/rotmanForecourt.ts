import type { SegmentGrid } from '../world/SegmentGrid';
import type { MassingPart } from './massing';
import profiles from './rotman-roofs.data.json';

export const foyerWest = [719.37,742.34,719.63,760.10] as const;
export const foyerSouth = [719.63,760.10,732.20,759.95] as const;
export const support = {cx:728.55, cz:768.08, w:1.45, d:2.02, rot:-.011};
export const house = {cx:722.22, cz:726.36, w:11.37, d:10.69, rot:-.006};
export const houseLink = {cx:729.64, cz:734.35, w:4.68, d:5.61, rot:-.012};

function outline(r: typeof support) {
  const c=Math.cos(r.rot), s=Math.sin(r.rot);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([u,v])=>{
    const x=u*r.w/2, z=v*r.d/2;
    return [r.cx+c*x-s*z,r.cz+s*x+c*z];
  });
}

// Use the same surveyed polygons as rendering. The two open cuts remove
// false perimeter walls through the Event Hall passage and Downey House.
const cuts=profiles.filter(p=>p.pieces.some(piece=>piece.h<0));
export function addRotmanForecourtWalls(grid:SegmentGrid, part:MassingPart) {
  const ring=part.r[0];
  const cut=cuts.find(p=>part.h===p.h && (part.n??null)===p.name &&
    ring.length===p.points && ring[0]===p.start[0] && ring[1]===p.start[1]);
  if (!cut) return false;
  for (const piece of cut.pieces) if (piece.h>2) {
    for (const boundary of piece.r) grid.addPolyline(boundary,true);
  }
  // The hall footprint occurs once. Add the actual ground obstacles once.
  if (ring[0]===732.07 && ring[1]===742.03) {
    grid.addPolyline([719.37,742.34,716.95,742.72,716.99,744.53,719.40,744.50],false);
    grid.add(...foyerWest);
    grid.add(...foyerSouth);
    grid.add(732.28,735.55,732.73,771.32);
    for (const r of [support,house,houseLink]) grid.addPolyline(outline(r),true);
  }
  return true;
}
