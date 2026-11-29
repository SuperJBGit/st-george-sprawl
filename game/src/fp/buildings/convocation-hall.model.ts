import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// Rotunda and north stair bay, 31 King's College Circle. Registration and sources
// are documented in reference/models/convocation-hall.md.
const CX = 828.05, CZ = 1235.70, DEG = Math.PI / 180;
const LIMESTONE = 'concrete:#d7cbb5', TRIM = 'concrete:#e0d6c2', BASE = 'ashlar:#c4bba7';
const BRICK = 'brick:#c7b58b,#b5a784', RECESS = 'paint:#746b5b', WOOD = 'paint:#51392b';
const PANEL = 'paint:#332b25', SASH = 'paint:#ddd5c4', GLASS = 'glass:#394b50';
const infillDoor = { label: 'North infill wing · doorway beside Simcoe', a: [811.44, 1211.773] as V2, b: [808.78, 1211.822] as V2, photos: 3 };

function polar(cx: number, cz: number, r: number, y: number, angle: number) {
  return new Vector3(cx + r * Math.cos(angle), y, cz + r * Math.sin(angle));
}

/** Sweep a radius/height moulding section. Partial solid sweeps also have end returns. */
function sweep(k: Kit, cx: number, cz: number, from: number, to: number, section: V2[], mat: string, divisions: number, solid = false, offset?: (angle: number) => number) {
  const ring = (angle: number) => {
    const clearance = offset?.(angle) ?? 0;
    return section.map(([r, y]) => polar(cx, cz, r + clearance, y, angle));
  };
  let previous = ring(from * DEG);
  if (solid) k.face(previous, mat, new Vector3(Math.sin(from * DEG), 0, -Math.cos(from * DEG)));
  for (let i = 1; i <= divisions; i++) {
    const next = ring((from + (to - from) * i / divisions) * DEG);
    for (let j = 0; j < (solid ? section.length : section.length - 1); j++) {
      const end = (j + 1) % section.length;
      k.quad(previous[j], previous[end], next[end], next[j], mat);
    }
    previous = next;
  }
  if (solid) k.face(previous, mat, new Vector3(-Math.sin(to * DEG), 0, Math.cos(to * DEG)));
}

// A tangent frame centred at t=0, looking at the building from outside.
function frame(k: Kit, cx: number, cz: number, radius: number, degrees: number): Frame {
  const a = degrees * DEG, x = cx + radius * Math.cos(a), z = cz + radius * Math.sin(a);
  return k.edge(x, z, x + Math.sin(a), z - Math.cos(a), [Math.cos(a), Math.sin(a)]);
}

function scroll(k: Kit, F: Frame, t: number) {
  const y = 12.49, r = 0.245;
  const disc = (depth: number) => Array.from({ length: 16 }, (_, i) => {
    const a = i * Math.PI / 8;
    return k.at(F, t + r * Math.cos(a), y + r * Math.sin(a), depth);
  });
  const front = disc(0.62), back = disc(-0.62);
  k.face(front, LIMESTONE, F.n);
  k.face(back, LIMESTONE, F.n.clone().negate());
  for (let i = 0; i < front.length; i++) {
    const j = (i + 1) % front.length;
    k.quad(back[i], back[j], front[j], front[i], LIMESTONE);
  }
  // The rolled end of the bolster is readable from both the street and the entrance walk.
  for (const side of [-1, 1]) {
    const path = (i: number, width: number) => {
      const a = i * Math.PI / 8, radius = 0.192 - 0.0061 * i + width;
      return k.at(F, t + Math.sign(t) * radius * Math.cos(a), y + radius * Math.sin(a), side * 0.63);
    };
    for (let i = 0; i < 25; i++) k.quad(path(i, 0), path(i, 0.037), path(i + 1, 0.037), path(i + 1, 0), RECESS, F.n.clone().multiplyScalar(side));
  }
}

function column(k: Kit, angle: number) {
  const F = frame(k, CX, CZ, 28.55, angle), { x, z } = F.o;
  k.boxF(F, -0.87, 0.54, 1.74, 0.49, -0.87, 0.87, BASE);
  sweep(k, x, z, 0, 360, [
    [0.84, 1.03], [0.84, 1.12], [0.78, 1.19], [0.72, 1.22], [0.75, 1.32], [0.70, 1.39],
    [0.70, 2.45], [0.72, 4.0], [0.70, 6.4], [0.67, 9.0], [0.61, 11.93],
    [0.65, 11.97], [0.65, 12.07], [0.60, 12.10], [0.67, 12.20], [0.74, 12.31], [0.74, 12.55],
  ], LIMESTONE, 24);
  scroll(k, F, -0.65); scroll(k, F, 0.65);
  // Folded leaf at the centre of the Ionic capital, visible in the upward-looking reference.
  for (const side of [-1, 1]) for (const t of [-0.27, 0, 0.27]) {
    const foot = k.at(F, t * 0.7, 12.23, side * 0.63);
    const tip = k.at(F, t * 1.3, t ? 12.52 : 12.65, side * 0.69);
    const ridge = k.at(F, t, 12.45, side * 0.74);
    k.face([foot, k.at(F, t - 0.10, 12.46, side * 0.66), tip, ridge], TRIM, F.n.clone().multiplyScalar(side));
    k.face([foot, ridge, tip, k.at(F, t + 0.10, 12.46, side * 0.66)], LIMESTONE, F.n.clone().multiplyScalar(side));
  }
  k.boxF(F, -0.86, 12.55, 1.72, 0.19, -0.74, 0.74, TRIM);
  k.boxF(F, -0.91, 12.74, 1.82, 0.16, -0.80, 0.80, LIMESTONE);
}

function window(k: Kit, F: Frame, y: number, w: number, h: number, cols: number, rows: number) {
  k.window(F, -w / 2, y, w, h, { glass: GLASS, frame: SASH, panes: [cols, rows], surround: TRIM, sw: 0.105, proj: 0.17, sill: LIMESTONE });
  k.boxF(F, -w / 2 - 0.20, y + h + 0.105, w + 0.40, 0.14, 0, 0.23, LIMESTONE);
}

function doorway(k: Kit, F: Frame) {
  const w = 2.12, top = 4.22;
  k.window(F, -w / 2, 0.54, w, top - 0.54, { glass: WOOD, surround: LIMESTONE, sw: 0.18, proj: 0.23, sill: '' });
  for (const t of [-0.51, 0.51]) {
    k.boxF(F, t - 0.37, 0.90, 0.74, 0.88, 0.05, 0.085, PANEL);
    k.boxF(F, t - 0.37, 1.99, 0.74, 1.56, 0.05, 0.085, GLASS);
    k.boxF(F, t + (t < 0 ? 0.32 : -0.36), 1.60, 0.04, 0.38, 0.09, 0.15, 'metal:#a3936b');
  }
  k.boxF(F, -1.32, top + 0.18, 2.64, 0.18, 0, 0.35, TRIM);
  // Segmental stone pediment over the square door head.
  const arc = (i: number, w: number, h: number, depth: number) => {
    const a = Math.PI * i / 16;
    return k.at(F, -w * Math.cos(a), top + 0.36 + h * Math.sin(a), depth);
  };
  k.face(Array.from({ length: 17 }, (_, i) => arc(i, 1.23, 0.65, 0.18)), LIMESTONE, F.n);
  for (let i = 0; i < 16; i++) {
    k.quad(arc(i, 1.23, 0.65, 0.34), arc(i + 1, 1.23, 0.65, 0.34), arc(i + 1, 1.37, 0.81, 0.34), arc(i, 1.37, 0.81, 0.34), TRIM, F.n);
    k.quad(arc(i, 1.37, 0.81, 0.34), arc(i + 1, 1.37, 0.81, 0.34), arc(i + 1, 1.37, 0.81, 0), arc(i, 1.37, 0.81, 0), TRIM);
  }
}

function endDoor(k: Kit, angle: number) {
  const F = frame(k, CX, CZ, angle < -70 ? 26.88 : 26.79, angle);
  k.window(F, -0.64, 0.54, 1.28, 3.63, {
    glass: RECESS, surround: BASE, sw: 0.18, proj: 0.20, sill: '',
  });
  k.boxF(F, -0.52, 0.60, 1.04, 3.34, 0.045, 0.073, WOOD);
  k.boxF(F, -0.29, 3.13, 0.58, 0.36, 0.073, 0.093, PANEL);
  k.boxF(F, -0.32, 0.84, 0.64, 1.74, 0.071, 0.091, PANEL);
  k.boxF(F, 0.34, 1.48, 0.05, 0.18, 0.073, 0.14, 'metal:#a3936b');
  k.boxF(F, -0.87, 4.25, 1.74, 0.15, 0, 0.26, LIMESTONE);
}

function portico(k: Kit, side: number) {
  const from = side < 0 ? -74 : 14, to = side < 0 ? -14 : 74;
  const moulding = (section: V2[], mat: string) => sweep(
    k, CX, CZ, side < 0 ? -84 : from, to, section, mat, side < 0 ? 35 : 30, true,
  );
  // The cornice turns back into the rounded stair bay on each side. Continue the same
  // section around that return so its lip and shadow line reach the central pavilion.
  const cornice = (section: V2[], mat: string) => {
    moulding(section, mat);
    const corner = section.map(([r, y]) => polar(CX, CZ, r, y, side * 14 * DEG));
    const end = section.map(([r, y]) => new Vector3(854.85 + r - 29.37, y, CZ + side * 4.55));
    for (let i = 0; i < section.length; i++) {
      const j = (i + 1) % section.length;
      if (side > 0) k.quad(end[i], end[j], corner[j], corner[i], mat);
      else k.quad(corner[i], corner[j], end[j], end[i], mat);
    }
  };
  moulding([[26.2, 0.01], [30.15, 0.01], [30.15, 0.18], [29.85, 0.18], [29.85, 0.36], [29.55, 0.36], [29.55, 0.54], [26.2, 0.54]], BASE);
  moulding([[26.25, 0.54], [26.61, 0.54], [26.61, 3.38], [26.7, 3.38], [26.7, 3.56], [26.25, 3.56]], BASE);
  const backing: V2[] = [[26.25, 3.56], [26.53, 3.56], [26.53, 12.90], [26.25, 12.90]];
  if (side < 0) {
    sweep(k, CX, CZ, -84, to, backing, BRICK, 35, true,
      angle => 0.32 * Math.min(1, Math.max(0, (-angle / DEG - 65) / 9)));
  } else moulding(backing, BRICK);
  for (const angle of [17.75, 29.31, 40.88, 52.44, 64]) column(k, side * angle);
  if (side < 0) {
    column(k, -80.88);
    endDoor(k, -81.65);
    endDoor(k, -19.05);
  }
  for (const angle of [25.8, 39.6, 53.4]) doorway(k, frame(k, CX, CZ, 26.76, angle * side));
  for (const angle of [25.8, 39.6, 53.4, 66.8]) window(k, frame(k, CX, CZ, 26.57, angle * side), 6.55, 1.22, 2.05, 2, 3);
  cornice([[25.6, 12.90], [29.37, 12.90], [29.37, 13.11], [29.46, 13.18], [29.46, 13.35], [25.6, 13.35]], LIMESTONE);
  cornice([[25.6, 13.35], [29.32, 13.35], [29.32, 14.09], [25.6, 14.09]], BRICK);
  cornice([[25.6, 14.09], [29.43, 14.09], [29.49, 14.21], [29.68, 14.33], [29.68, 14.57], [29.74, 14.64], [29.74, 14.76], [25.6, 14.76]], TRIM);

  // The frontal photograph shows a band of small arched lights on the upper drum.
  // Limit this treatment to the two sectors above the documented porticos.
  // The existing dome is centred on the vertex mean of the largest City part. Its NE
  // rim projects through the surveyed drum line. Wrap the visible drum facing around
  // that rim where necessary; keep the roof itself and the rest of the building.
  const clearance = (a: number) => {
    const dx = 836.75 - CX, dz = 1230.71 - CZ;
    const along = dx * Math.cos(a) + dz * Math.sin(a), across = dz * Math.cos(a) - dx * Math.sin(a);
    const edge = along + Math.sqrt(16.57 ** 2 - across ** 2);
    return Math.max(0, edge + 0.22 - 21.23);
  };
  const drum = (section: V2[], mat: string) => sweep(k, CX, CZ, from, to, section, mat, 30, true, clearance);
  drum([[20.75, 15.17], [21.23, 15.17], [21.23, 18.94], [20.75, 18.94]], BRICK);
  drum([[20.75, 18.94], [21.34, 18.94], [21.40, 19.12], [21.56, 19.20], [21.56, 19.53], [21.62, 19.61], [21.62, 19.73], [20.75, 19.73]], LIMESTONE);
  for (const angle of [25, 39, 53, 67]) {
    const a = side * angle * DEG;
    const point = (rad: number) => polar(CX, CZ, 21.30 + clearance(rad), 0, rad);
    const p = point(a), u = point(a - 0.01).sub(point(a + 0.01)).normalize();
    const F = k.edge(p.x, p.z, p.x + u.x, p.z + u.z, [Math.cos(a), Math.sin(a)]);
    k.window(F, -0.47, 16.47, 0.94, 1.56, { shape: 'round', glass: GLASS, frame: SASH, panes: [2, 2], surround: TRIM, sw: 0.17, proj: 0.16 });
  }
}

function northStairBay(k: Kit) {
  // The Street View massing and both licensed views distinguish this small convex
  // bay from the larger projection at the centre of the east frontage.
  const x = 828.37, z = 1210.97;
  // Clear the rounded City facets, including their render-time wall offsets.
  const curve = (section: V2[], mat: string) => sweep(
    k, x, z, -155, -9, section.map(([r, y]) => [r + 0.30, y]), mat, 24, true,
  );
  curve([[3.15, 0.03], [3.63, 0.03], [3.63, 0.66], [3.53, 0.75], [3.53, 1.10],
    [3.45, 1.19], [3.45, 3.61], [3.57, 3.70], [3.57, 4.08], [3.15, 4.08]], BASE);
  curve([[3.15, 4.08], [3.43, 4.08], [3.43, 12.08], [3.15, 12.08]], BRICK);
  for (const y of [1.53, 2.18, 2.83, 3.49]) {
    curve([[3.45, y], [3.48, y], [3.48, y + 0.055], [3.45, y + 0.055]], LIMESTONE);
  }
  curve([[3.15, 12.08], [3.59, 12.08], [3.59, 12.26], [3.66, 12.34], [3.15, 12.34]], LIMESTONE);
  curve([[3.15, 12.34], [3.50, 12.34], [3.50, 13.36], [3.15, 13.36]], BRICK);
  curve([[3.15, 13.36], [3.67, 13.36], [3.67, 13.63], [3.88, 13.78], [3.94, 14.07],
    [3.94, 14.20], [3.15, 14.20]], TRIM);
  const F = frame(k, x, z, 3.77, -95);
  window(k, F, 3.85, 1.44, 3.30, 3, 6);
  window(k, F, 8.63, 1.44, 1.76, 3, 3);
}

function northWingBays(k: Kit) {
  // The ERA elevation shows three full sash pairs east of the door bay.
  const F = k.edge(821.55, 1211.58, 808.52, 1211.83, [0, -1]);
  const seam = k.at(F, F.len, 0, 0);
  const joint = k.edge(seam.x, seam.z, 807.30, 1211.63, [0, -1]);
  for (const wall of [F, joint]) {
    k.boxF(wall, 0, 0.04, wall.len, 0.60, -0.38, 0.08, 'ashlar:#b7ad95');
    k.boxF(wall, 0, 0.64, wall.len, 0.13, -0.30, 0.11, 'concrete:#b3a58f');
    k.boxF(wall, 0, 0.77, wall.len, 11.63, -0.38, 0.08, 'brick:#a69b79,#c4b99e');
  }
  const cap = k.at(F, F.len, 0, 0.08);
  const capEnd = k.at(joint, 0, 0, 0.08);
  k.quad(cap, capEnd, capEnd.clone().setY(12.40), cap.clone().setY(12.40),
    'brick:#a69b79,#c4b99e', F.n.clone().add(joint.n));
  for (const x of [820.53, 817.06, 813.57, 810.11]) {
    const t = (821.55 - x) / -F.u.x;
    const bay = { ...F, o: k.at(F, t, 0, 0.10) };
    window(k, bay, 6.40, 1.21, 2.13, 2, 3);
    if (x > 811) window(k, bay, 2.08, 1.32, 2.64, 3, 5);
  }

  const door = { ...F, o: k.at(F, (821.55 - 810.11) / -F.u.x, 0, 0.13) };
  const doorPaint = 'paint:#273735', panels = 'paint:#1c2727';
  const w = 1.66, threshold = 0.12, head = 2.86;
  k.window(door, -w / 2, threshold, w, head - threshold, {
    glass: doorPaint, surround: LIMESTONE, sw: 0.24, proj: 0.23, sill: '',
  });
  k.boxF(door, -0.035, threshold + 0.05, 0.07, head - threshold - 0.07, 0.051, 0.09, SASH);
  for (const t of [-0.71, 0.13]) {
    for (const [y, h] of [[0.35, 0.72], [1.22, 0.39], [1.76, 0.86]])
      k.boxF(door, t, y, 0.58, h, 0.052, 0.081, panels);
  }
  k.boxF(door, -1.15, 0.01, 2.30, threshold - 0.01, -0.09, 0.33, BASE);
  k.boxF(door, -1.17, 3.02, 2.34, 0.19, -0.01, 0.34, LIMESTONE);
  k.boxF(door, -1.28, 3.21, 2.56, 0.12, -0.01, 0.39, TRIM);
  k.window(door, -0.52, 3.54, 1.04, 1.38, {
    glass: GLASS, frame: SASH, panes: [3, 3], surround: LIMESTONE, sw: 0.14, proj: 0.18, sill: '',
  });
  k.boxF(door, -0.72, 4.92, 1.44, 0.15, 0, 0.23, LIMESTONE);
  for (const t of [-1.11, 1.11]) {
    const relief = [[t - 0.12, 3.33], [t + 0.12, 3.33], [t + 0.06, 3.58], [t, 3.71], [t - 0.07, 3.58]];
    k.face(relief.map(([x, y]) => k.at(door, x, y, 0.19)), LIMESTONE, door.n);
  }
}

function eastBay(k: Kit) {
  // The baked semicircular eastern lobe reaches x=857.01, centred on z=1235.65.
  const x = 853.30, z = 1235.65;
  const half = (section: V2[], mat: string) => sweep(k, x, z, -90, 90, section, mat, 32, true);
  const courses: V2[] = [[4.72, 0.01], [5.11, 0.01], [5.11, 1.15], [5.19, 1.22], [5.19, 1.39], [5.02, 1.43]];
  for (const y of [2.11, 2.80, 3.49, 4.18]) courses.push([5.02, y], [4.97, y + 0.02], [4.97, y + 0.052], [5.02, y + 0.065]);
  half([...courses, [5.02, 4.91], [5.13, 4.98], [5.13, 5.18], [4.72, 5.18]], LIMESTONE);
  half([[4.72, 5.18], [4.98, 5.18], [4.98, 14.92], [4.72, 14.92]], BRICK);
  half([[4.72, 14.92], [5.02, 14.92], [5.08, 15.10], [5.23, 15.22], [5.23, 15.46], [5.43, 15.56], [5.43, 15.85], [4.72, 15.85]], TRIM);
  half([[4.48, 15.85], [4.74, 15.85], [4.74, 16.82], [4.48, 16.82]], BRICK);
  half([[4.48, 16.82], [4.85, 16.82], [4.90, 16.92], [4.90, 17.04], [4.48, 17.04]], LIMESTONE);
  k.face(Array.from({ length: 33 }, (_, i) => polar(x, z, 4.48, 17.04, -Math.PI / 2 + i * Math.PI / 32)), LIMESTONE, new Vector3(0, 1, 0));
  const F = frame(k, x, z, 5.01, 0);
  window(k, F, 5.48, 2.22, 3.62, 4, 4);
  window(k, F, 11.22, 2.22, 1.66, 4, 3);
  for (const y of [5.48, 11.22]) {
    const h = y < 6 ? 3.62 : 1.66;
    k.boxF(F, -0.053, y, 0.106, h, 0.092, 0.14, SASH);
    for (const t of [-1.51, 1.24]) k.boxF(F, t, y - 0.16, 0.27, h + 0.56, -0.16, 0.25, LIMESTONE);
    k.boxF(F, -1.60, y + h + 0.40, 3.20, 0.17, -0.16, 0.34, TRIM);
  }
  const P = frame(k, CX, CZ, 26.03, 0);
  const width = 13.25;
  // Shoulders beside the round bay and the taller rectilinear pavilion behind it.
  for (const t of [-width / 2, 4.86]) {
    k.boxF(P, t, 0.02, width / 2 - 4.86, 4.97, -0.42, 0.19, BASE);
    k.boxF(P, t, 4.99, width / 2 - 4.86, 8.89, -0.42, 0.12, BRICK);
    for (let i = 0; i < 10; i++) k.boxF(P, t + 0.08, 5.03 + i * 0.83, width / 2 - 5.02, 0.73, 0.12, 0.22, BRICK);
  }
  k.boxF(P, -width / 2, 13.88, width, 0.55, -0.45, 0.26, LIMESTONE);
  k.boxF(P, -width / 2, 14.43, width, 6.89, -1.38, 0.05, BRICK);
  k.boxF(P, -width / 2 - 0.17, 21.32, width + 0.34, 0.30, -1.38, 0.30, LIMESTONE);
  k.boxF(P, -width / 2 - 0.30, 21.62, width + 0.60, 0.26, -1.38, 0.48, TRIM);
  for (const t of [-4.81, 4.81]) {
    k.boxF(P, t - 0.58, 19.06, 1.16, 2.06, 0.05, 0.18, LIMESTONE);
    k.boxF(P, t - 0.32, 19.28, 0.64, 1.62, 0.18, 0.27, TRIM);
  }
}

const model: BuildingModel = {
  name: 'Convocation Hall', overlay: true,
  facades: [
    { label: 'East portico · southeast arc', a: [835.2, 1260.6], b: [853.2, 1242.0], photos: 1 },
    { label: 'East stair bay and pavilion', a: [853.2, 1242.0], b: [853.2, 1229.7], photos: 1 },
    { label: 'East portico · northeast arc', a: [853.2, 1229.7], b: [835.0, 1211.5], photos: 1 },
    { label: 'Northeast portico · east-end timber door', a: [853.654, 1227.769], b: [853.092, 1226.143], photos: 1 },
    { label: 'Northeast portico · north end bay', a: [836.35, 1206.74], b: [831.16, 1206.12], photos: 2 },
    { label: 'Northeast portico · north-end timber door', a: [832.804, 1209.230], b: [831.103, 1208.980], photos: 1 },
    { label: 'North stair bay · exposed convex return', a: [832.05, 1210.39], b: [825.00, 1209.40], photos: 2 },
    { label: 'North wing · three sash bays east of the Simcoe junction', a: [821.55, 1211.58], b: [808.95, 1211.82], photos: 2 },
    infillDoor,
  ],
  views: [{
    label: 'East approach · inside the foreground trees', cam: [884.0, 1.8, 1236.0], look: [852.0, 8.9, 1235.6], fov: 77,
  }, {
    label: 'East entrance · Groskopf 2011, fitted frontal view', cam: [909.05, 2.1, 1235.3], look: [853.3, 10.18, 1235.25],
    fov: 47.5, ref: '../map-pipeline/reference/photos/convocation-hall/east-entrance-groskopf.jpg',
  }, {
    label: 'Northeast arcade and north return · Pavia 2011',
    cam: [869.90, 1.71, 1180.42], look: [846.07, 9.94, 1211.48], fov: 69.97, imageSize: [960, 638],
    ref: '../map-pipeline/reference/photos/convocation-hall/northeast-pavia.jpg',
  }, {
    label: 'North arcade oblique · Bahga 2018',
    cam: [899.88, 1.71, 1194.40], look: [864.91, 4.66, 1213.59], fov: 53.23, imageSize: [960, 686],
    ref: '../map-pipeline/reference/photos/convocation-hall/north-bahga.jpg',
  }, {
    label: 'North wing and stair bay · Sm 108, 2006',
    cam: [878.25, 1.70, 1123.00], look: [858.59, 7.07, 1168.66], fov: 35.65, imageSize: [960, 720],
    ref: '../map-pipeline/reference/photos/convocation-hall/north-lawn-sm108.jpg',
  }, {
    label: 'North infill doorway · ERA Architects 2025',
    cam: [808.31, 1.65, 1182.81], look: [809.40, 5.16, 1206.52], fov: 61.57, imageSize: [658, 405],
    ref: 'https://www.toronto.ca/legdocs/mmis/2026/pb/bgrd/backgroundfile-289429.pdf#page=99',
  }],
  build(k) {
    portico(k, -1); eastBay(k); portico(k, 1);
    northStairBay(k); northWingBays(k);
  },
};
export default model;
