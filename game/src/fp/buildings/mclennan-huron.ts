import type { Frame, Kit } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

const photos = '../map-pipeline/reference/photos/mclennan-physical-laboratories/huron/';
export const huronViews: View[] = [
  { label: 'West colonnade from Huron and Willcocks (KartaView, 2017)',
    cam: [554.6296, 1.8820, 1033.9116], look: [576, 7.1, 1137.5],
    fov: 10.55, imageSize: [620, 500], ref: photos + 'kartaview-1278.jpg' },
  { label: 'Southern Huron ribbon bays from the southwest (SimonP, 2009)',
    cam: [531.5707, 1.5022, 1259.3621], look: [576.09, 7.4, 1170.77],
    fov: 7.1, imageSize: [380, 450], ref: photos + 'simonp-2009.jpg' },
];

export const huronFacades: NonNullable<BuildingModel['facades']> = [
  { label: 'Huron lab, lower beam and colonnade', a: [576.78, 1114.85], b: [577.04, 1170.77], photos: 1 },
  { label: 'Huron lab, two southern ribbon tiers', a: [576.89, 1138.8157], b: [577.04, 1170.77], photos: 2 },
];

const concrete = 'concrete:#c4b8a9';
const edgeStone = 'concrete:#cfc5b8';
const masonry = 'brick:#68594f,#71635b';
const sash = 'paint:#b0b5b3';
const glass = 'glass:#3a4b50';
const recessedWall = 'concrete:#96897b';
const shadeGlass = 'paint:#333a38';

function ribbon(k: Kit, f: Frame, start: number, width: number, sill: number, head: number) {
  // Slender metal rails across a recessed light. Glazing and rail faces are at
  // different depths so the transoms remain legible at the oblique street view.
  const front = (t: number, y: number, w: number, h: number, d: number, mat: string) =>
    k.quad(k.at(f, t, y, d), k.at(f, t + w, y, d), k.at(f, t + w, y + h, d),
      k.at(f, t, y + h, d), mat, f.n);
  front(start, sill, width, head - sill, 0.76, glass);
  const lights = 6;
  for (let j = 0; j <= lights; j++) {
    const t = start + (width - 0.045) * j / lights;
    front(t, sill, 0.045, head - sill, 0.835, sash);
  }
  for (const fraction of [0, 0.37, 0.71, 1]) {
    front(start, sill + (head - sill - 0.044) * fraction, width, 0.044, 0.85, sash);
  }
}

export function buildMcLennanHuron(k: Kit): void {
  // City 993 edge 0, reversed to measure from its northern end.
  const f = k.edge(576.78, 1114.85, 577.04, 1170.77, [-1, 0]);
  const pitch = f.len / 7;
  // The slab extends beyond the ground wall. Its bottom face is visible between
  // the detached supports. The 2007 existing plan places six supports outboard.
  k.boxF(f, 0, 3.12, f.len, 0.98, -0.06, 0.99, concrete);
  for (let i = 1; i < 7; i++) {
    k.boxF(f, i * pitch - 0.24, 0.025, 0.48, 3.094, 0.73, 1.065, edgeStone);
  }
  // The northward and southward ends of the backing are visible on either side
  // of the large tree. At grade each readable bay ends in a dark inset light.
  // The railing cuts across their feet and the tree obscures bay 2 completely.
  for (const [first, count] of [[0, 2], [3, 4]]) {
    k.boxF(f, first * pitch + 0.01, 0.045, count * pitch - 0.025, 3.04, 0.035, 0.095, recessedWall);
  }
  for (const [bay, lightWidth, bottom] of [
    [0, 1.85, 1.02], [1, 2.24, 0.89], [3, 2.14, 0.88],
    [4, 2.16, 0.91], [5, 2.26, 1.08], [6, 1.77, 1.20],
  ]) {
    const end = (bay + 1) * pitch - 0.16, t = end - lightWidth, head = 3.025;
    k.boxF(f, t, bottom, lightWidth, head - bottom, 0.105, 0.133, shadeGlass);
    k.boxF(f, t - 0.11, bottom - 0.025, 0.11, head - bottom + 0.035, 0.109, 0.36, recessedWall);
    k.boxF(f, end, bottom - 0.025, 0.12, head - bottom + 0.035, 0.109, 0.32, recessedWall);
    if (bay === 1 || bay === 3) {
      k.boxF(f, t + lightWidth * 0.41, bottom, 0.045, head - bottom, 0.145, 0.172, 'paint:#565852');
    }
  }
  k.boxF(f, 0.04, 4.11, f.len - 0.08, 1.73, 0.04, 0.87, masonry);

  // The trunk and canopy conceal the two upper window rows in the northern
  // three bays. The following four bays are observed along the same west wall.
  const start = 3 * pitch;
  for (const [y, h, depth, mat] of [
    [6.94, 1.00, 0.98, concrete], [7.95, 1.64, 0.87, masonry],
    [10.79, 2.26, 0.98, concrete], [13.052, 0.095, 1.005, edgeStone],
  ] as const) k.boxF(f, start, y, f.len - start, h, -0.045, depth, mat);

  for (let i = 3; i < 7; i++) {
    const t = i * pitch;
    const opening = t + 0.28, width = pitch - 0.56;
    k.boxF(f, t - 0.22, 4.101, 0.44, 8.94, 0.64, 1.12, edgeStone);
    ribbon(k, f, opening, width, 5.86, 6.925);
    ribbon(k, f, opening, width, 9.61, 10.775);
  }
  k.boxF(f, f.len - 0.23, 4.103, 0.23, 8.932, 0.63, 1.115, concrete);
}
