import type { MassingPart } from './massing';
import type { SegmentGrid } from '../world/SegmentGrid';

// Only the three City blocks that formerly filled the south forecourt. The
// render shells are cut further back to leave room for the recessed glass.
export function bancroftContact(p: MassingPart): MassingPart {
  if (p.n !== 'Bancroft Hall') return p;
  const r = p.r[0];
  const cut = (ring: number[]) => ({ ...p, r: [ring] });
  if (p.h === 15.9 && r.length === 20 && r[0] === 512.01 && r[1] === 1126.66)
    return cut([r[0],r[1],512.03,1130.45,485.91,1130.45,...r.slice(6)]);
  if (p.h === 17.6 && r.length === 8 && r[0] === 485.93 && r[1] === 1136.05 && r[2] === 485.89)
    return cut([485.91,1130.14,...r.slice(2,6),490.895,1130.14]);
  if (p.h === 19.1 && r.length === 8 && r[0] === 507.01 && r[1] === 1126.66)
    return cut([507.01,1126.66,512.01,1126.66,512.03,1130.98,507.01,1130.98]);
  return p;
}

// Match planting() in bancroft-hall.model.ts. Keep the camera free of low furniture.
export function addBancroftFixtures(grid: SegmentGrid) {
  const footprint = (u: number, v: number, width: number, depth: number) => {
    const x=485.93+u, z=1130.14+v;
    grid.addPolyline([x,z,x+width,z,x+width,z+depth,x,z+depth],true);
  };
  for (const [x,w,z] of [[.43,.79,1.28],[4.51,.71,1.43],[7.03,3.42,1.84],[10.74,5.02,1.76],
      [15.92,5.38,1.77],[24.48,1.032,4.21],[24.96,.88,5.36]]) footprint(x,z,w,.715);
  for (const [x,z] of [[1.263,3.74],[12.31,3.402],[22.74,5.75]]) footprint(x,z,.089,.091);
  for (const [x,z,w] of [[6.54,2.97,1.38],[24.91,6.66,1.21]]) footprint(x,z,w,.056);
  footprint(9.432,3.043,1.879,.47);
}
