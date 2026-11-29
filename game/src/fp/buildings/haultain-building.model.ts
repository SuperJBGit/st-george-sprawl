import { drawFacadeBays, type FacadeRun } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

type Wall = Pick<FacadeRun, 'label' | 'a' | 'b' | 'out'>;
const sw: Wall = { label: 'South court · west range', a: [929.65, 1381.90], b: [939.43, 1381.77], out: [0, 1] };
const se: Wall = { label: 'South court · east range', a: [944.82, 1381.65], b: [954.38, 1381.51], out: [0, 1] };
const west: Wall = { label: 'West alley · service entrance and upper bays', a: sw.a, b: [929.38, 1350.99], out: [-1, 0] };
const east: Wall = { label: 'East alley · service elevation', a: se.b, b: [954.12, 1351.61], out: [1, 0] };
const tower: Wall = { label: 'South court · projecting stair tower', a: [939.43, 1382.59], b: [944.84, 1382.55], out: [0, 1] };
const towerWest: Wall = { label: 'South tower · west cheek', a: tower.a, b: sw.b, out: [-1, 0] };
const towerEast: Wall = { label: 'South tower · east cheek', a: tower.b, b: se.a, out: [1, 0] };
const upperWest: Wall = { ...towerWest, b: [939.50, 1375.89] };
const upperEast: Wall = { ...towerEast, b: [944.68, 1375.98] };

const views: View[] = [
  {
    label: 'SimonP · south court, 2007',
    ref: 'map-pipeline/reference/photos/haultain-building/simonp-courtyard.jpg', imageSize: [960, 1280],
    cam: [924.921, 4.339, 1399.284], look: [938.988, 8.055, 1385.561], fov: 45.641,
  },
  {
    label: 'Colleen McDonald · west alley entrance, 2018',
    ref: 'https://exhibits.library.utoronto.ca/files/fullsize/cac8ddf7d1a5cc75e63a728f6c1cbe6c.jpg', imageSize: [800, 636],
    cam: [926.082, 3.968, 1390.845], look: [938.705, 7.037, 1375.637], fov: 82.682,
  },
  {
    label: 'Bob Krawczyk · east alley',
    ref: 'https://www.acotoronto.ca/images/buildings/Large/HaultainBldg5.jpg', imageSize: [900, 796],
    cam: [964.864, 1.668, 1389.660], look: [953.355, 6.949, 1374.180], fov: 50.091,
  },
  {
    label: 'Bob Krawczyk · elevated west alley and south court',
    ref: 'https://www.acotoronto.ca/images/buildings/Large/HaultainBldg2.jpg', imageSize: [960, 720],
    cam: [922.163, 12.502, 1396.486], look: [934.482, 9.698, 1380.981], fov: 64.606,
  },
  {
    label: 'Bob Krawczyk · close west entrance',
    ref: 'https://www.acotoronto.ca/images/buildings/Large/HaultainBldg3.jpg', imageSize: [1000, 639],
    cam: [924.663, 1.844, 1386.199], look: [935.755, 4.276, 1369.736], fov: 63.268,
  },
];

const BRICK = 'brick:#81594f,#9d8372';
const BASE = 'brick:#785c54,#a18d79';
const DARK_BRICK = 'brick:#704b43,#886f62';
const CAP = 'copper:#54796c';
const DARK_CAP = 'paint:#2d413a';
const STONE = 'paint:#b6a78b';
const RUSTICATION = 'ashlar:#706254';
const CREAM = 'paint:#d4c7a9';
const GLASS = 'glass:#354246';
const LOUVRE = 'paint:#393630';
const BLUE = 'paint:#233e5c';
const FACE = .45;
const EAVE = 16.14;
const TOWER_TOP = 20.20;

function rect(t: number, y: number, w: number, h: number): V2[] {
  return [[t, y], [t + w, y], [t + w, y + h], [t, y + h]];
}
function face(k: Kit, f: Frame, poly: V2[], d: number, material: string, holes: V2[][] = []) {
  const inWorld = (ring: V2[]) => ring.map(([t, y]) => k.at(f, t, y, d));
  k.face(inWorld(poly), material, f.n, holes.map(inWorld));
}
function side(k: Kit, wall: Wall) {
  return k.edge(...wall.a, ...wall.b, wall.out);
}

// Intersect offset planes so that the shells and projecting bands meet at each corner.
function limits(k: Kit, f: Frame, d: number, start?: Wall, end?: Wall): V2 {
  const meet = (wall: Wall) => {
    const other = side(k, wall);
    return k.at(other, 0, 0, d).sub(k.at(f, 0, 0, d)).dot(other.n) / f.u.dot(other.n);
  };
  return [start ? meet(start) : -.02, end ? meet(end) : f.len + .02];
}
function course(k: Kit, f: Frame, y: number, h: number, d0: number, d1: number, material: string, start?: Wall, end?: Wall) {
  const [a, b] = limits(k, f, d0, start, end), [c, d] = limits(k, f, d1, start, end);
  const point = (t: number, z: number, lift = 0) => k.at(f, t, y + lift, z);
  k.quad(point(c, d1), point(d, d1), point(d, d1, h), point(c, d1, h), material, f.n);
  k.quad(point(a, d0, h), point(c, d1, h), point(d, d1, h), point(b, d0, h), material);
  k.quad(point(a, d0), point(b, d0), point(d, d1), point(c, d1), material);

}
function sash(k: Kit, f: Frame, t: number, y: number, w: number, h: number, arched = false) {
  k.window(f, t, y, w, h, {
    z: .16, shape: arched ? 'round' : 'rect', proj: .32,
    glass: GLASS, frame: CREAM, surround: CREAM, sw: .10, sill: STONE, panes: [2, 4],
  });
  const bar = arched ? y + h - w / 2 : y + h * .50;
  k.boxF(f, t + .013, bar - .037, w - .026, .074, .251, .289, STONE);
}
function jackArch(k: Kit, f: Frame, t: number, head: number, w: number) {
  const rise = .33;
  for (let i = 0; i < 9; i++) {
    const a = i / 9, b = (i + .83) / 9;
    face(k, f, [[t + w * a, head], [t + w * b, head],
      [t - .23 + (w + .46) * b, head + rise], [t - .23 + (w + .46) * a, head + rise]],
    .486, i % 3 === 0 ? 'paint:#684b40' : 'paint:#9a7665');
  }
}
function opening(k: Kit, f: Frame, holes: V2[][], c: number, y: number, w: number, h: number, jack = true) {
  const t = c - w / 2;
  holes.push(rect(t - .085, y - .08, w + .17, h + .16));
  sash(k, f, t, y, w, h);
  if (jack) jackArch(k, f, t - .08, y + h + .10, w + .16);
}
function door(k: Kit, f: Frame, holes: V2[][], c: number, y: number, hood: 'west' | 'court' | 'none') {
  const w = 1.10, h = 2.36, t = c - w / 2;
  const surround = hood === 'court' ? 'paint:#ad8472' : STONE;
  holes.push(rect(t - .12, y, w + .24, h + .16));
  const doorPaint = hood === 'court' ? 'paint:#594842' : BLUE;
  face(k, f, rect(t, y, w, h), .18, doorPaint);
  if (hood === 'west') {
    for (const [bottom, height] of [[y + .25, .72], [y + 1.17, .93]]) {
      k.boxF(f, t + .16, bottom, w - .32, height, .184, .198, 'paint:#26394e');
      k.boxF(f, t + .18, bottom + .026, w - .36, height - .052, .201, .212, doorPaint);
    }
  }
  for (const x of [t - .12, t + w]) {
    k.boxF(f, x, y, .12, h, .19, .505, surround);
  }
  k.boxF(f, t - .16, y + h, w + .32, .17, .18, .54, surround);
  k.boxF(f, t + .12, y + 1.02, .055, .13, .18, .24, 'metal:#858176');
  for (let i = 0; i < 3; i++) {
    k.boxF(f, t - .23, y - .45, w + .46, .15 * (3 - i), .24 + .31 * i, .55 + .31 * i, RUSTICATION);
  }
  if (hood === 'west') {
    const left = c - .91, right = c + .91, base = y + h + .21;
    face(k, f, [[left, base], [right, base], [c, base + .36]], .94, DARK_CAP);
    for (const t0 of [left, right]) {
      k.quad(k.at(f, t0, base, .94), k.at(f, c, base + .36, .94),
        k.at(f, c, base + .36, .45), k.at(f, t0, base, .45), DARK_CAP);
    }
    k.boxF(f, left, base - .078, right - left, .065, .45, .94, DARK_CAP);
  }
  if (hood === 'court') {
    k.boxF(f, t - .28, y + h + .18, w + .56, .24, .42, .91, surround);
  }
}
function basement(k: Kit, f: Frame, wall: Wall, start: number, end: number,
  centres: number[], startJoin?: Wall, endJoin?: Wall) {
  const holes: V2[][] = [];
  if (wall === west) door(k, f, holes, centres[0], .51, 'west');
  if (wall === east) door(k, f, holes, centres[0], .46, 'none');
  if (wall === se) door(k, f, holes, centres[0] - .47, .48, 'court');

  const slots = wall === sw ? [centres[0], centres[2]] :
    wall === se ? centres.slice(1) : wall === west ? centres.slice(1, 5) : centres.slice(1, 10);
  for (const [i, c] of slots.entries()) {
    if ((wall === sw && i === 1) || (wall === west && i > 0)) {
      const t = c - .47;
      holes.push(rect(t - .08, 1.53, 1.10, 1.37));
      k.window(f, t, 1.61, .94, 1.21, { z: .16, glass: LOUVRE, surround: STONE, sw: .085, proj: .32 });
      for (let y = 1.72; y < 2.75; y += .17) k.boxF(f, t + .036, y, .868, .056, .22, .30, CREAM);
    } else {
      const shallow = wall === sw || wall === west;
      opening(k, f, holes, c, shallow ? 1.19 : .87, shallow ? .89 : .98, shallow ? 1.52 : 2.02, false);
    }
  }
  face(k, f, rect(start, .04, end - start, 3.28), FACE, BASE, holes);
  if (wall === sw || wall === west) {
    const [corner] = limits(k, f, .568, startJoin);
    for (let row = 0; row < 6; row++) {
      const width = row % 2 === 0 ? .78 : .51;
      k.boxF(f, corner + .018, .08 + row * .54, width, .506, .448, .568, RUSTICATION);
    }
  }
  if (endJoin) {
    course(k, f, 3.32, .225, .37, .57, RUSTICATION, startJoin, endJoin);
  } else {
    const [toe] = limits(k, f, .57, startJoin);
    k.boxF(f, toe, 3.32, end - toe, .225, .38, .57, RUSTICATION);
  }
}
function mainWall(k: Kit, wall: Wall, centres: number[], start?: Wall, end?: Wall) {
  const f = side(k, wall);
  const holes: V2[][] = [];
  const south = wall === sw || wall === se;
  const rows = [4.33, 8.69, 12.68];
  for (const [i, center] of centres.entries()) {
    const omitGround = (wall === sw && i === 1) || (wall === west && i > 6);
    const omit = omitGround ? [{ row: 0, bays: [0] }] : [];
    drawFacadeBays(k, [{ ...wall, bays: 1, firstCenter: center, sills: rows, omit }], (_f, t, y, _col, row) => {
      const width = wall === east ? 1.13 : row === 2 ? 1.47 : 1.41;
      opening(k, f, holes, t, y, width, [2.45, 2.65, 2.74][row], row !== 2);
    });
  }
  const [a, b] = limits(k, f, FACE, start, end);
  const baseEnd = south ? b : wall === west ? 13 : 24.64;
  basement(k, f, wall, a, baseEnd, centres, start, end);
  face(k, f, rect(a, 3.32, b - a, 17.02 - 3.32), FACE, BRICK, holes);
  if (wall === west) {
    k.boxF(f, centres[0] - .83, 6.86, 1.66, .092, .40, .68, CAP);
    for (let y = 3.63; y < 16; y += .57) {
      k.boxF(f, a + .012, y, .57, .44, .44, .544, BRICK);
    }
  }
  course(k, f, 12.42, .11, .36, .54, DARK_BRICK, start, end);
  cornice(k, f, start, end);
  course(k, f, 17.02, .095, .37, .53, CAP, start, end);
}
function cornice(k: Kit, f: Frame, start?: Wall, end?: Wall, relief = true) {
  course(k, f, EAVE - .18, .16, .35, .58, DARK_BRICK, start, end);
  course(k, f, EAVE, .17, .36, .78, DARK_CAP, start, end);
  course(k, f, EAVE + .17, .09, .37, .83, CAP, start, end);
  if (!relief) return;
  for (let t = .21; t < f.len - .17; t += .37) {
    k.boxF(f, t, EAVE - .15, .14, .12, .54, .67, DARK_CAP);
  }
}
function arch(t: number, y: number, w: number, h: number): V2[] {
  const spring = y + h - w / 2;
  const curve: V2[] = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * i / 12;
    return [t + w / 2 + Math.cos(a) * w / 2, spring + Math.sin(a) * w / 2];
  });
  return [[t, y], [t + w, y], ...curve];
}
function circle(c: number, y: number, r: number): V2[] {
  return Array.from({ length: 24 }, (_, i) => {
    const a = Math.PI * 2 * i / 24;
    return [c + r * Math.cos(a), y + r * Math.sin(a)];
  });
}
function stairTower(k: Kit) {
  const f = side(k, tower), holes: V2[][] = [];
  const [a, b] = limits(k, f, FACE, upperWest, upperEast);
  for (const [i, c] of [1.62, 3.74].entries()) {
    const t = c - .61;
    holes.push(arch(t - .06, 9.37, 1.34, 4.65));
    if (i === 0) {
      sash(k, f, t, 9.46, 1.22, 4.43, true);
    } else {
      face(k, f, arch(t - .055, 9.38, 1.33, 4.63), .27, BASE);
    }
    const inner = arch(t, 9.46, 1.22, 4.43);
    const outer = arch(t - .19, 9.46, 1.60, 4.62);
    for (let n = 2; n < inner.length - 1; n++) {
      face(k, f, [outer[n], outer[n + 1], inner[n + 1], inner[n]], .484, 'paint:#9b7461');
    }
    const r = .65, cy = 18.49;
    holes.push(circle(c, cy, r));
    face(k, f, circle(c, cy, r - .065), .26, i === 0 ? GLASS : LOUVRE);
    face(k, f, circle(c, cy, r + .11), .49, STONE, [circle(c, cy, r - .07)]);
    if (i === 0) {
      k.boxF(f, c - .029, cy - .56, .058, 1.12, .27, .32, CREAM);
      k.boxF(f, c - .54, cy - .028, 1.08, .056, .325, .37, CREAM);
    } else {
      for (let y = -.39; y <= .40; y += .16) {
        const w = 2 * Math.sqrt(.56 ** 2 - y ** 2) - .05;
        k.boxF(f, c - w / 2, cy + y, w, .052, .29, .37, STONE);
      }
    }
  }
  const baseHoles: V2[][] = [];
  door(k, f, baseHoles, 3.16, .46, 'none');
  const baseLight = circle(1.28, 1.63, .48);
  baseHoles.push(baseLight);
  face(k, f, circle(1.28, 1.63, .44), .23, GLASS);
  face(k, f, circle(1.28, 1.63, .56), .49, STONE, [circle(1.28, 1.63, .435)]);
  k.boxF(f, 1.25, 1.22, .055, .82, .235, .30, CREAM);
  face(k, f, rect(a, .04, b - a, 3.27), FACE, BASE, baseHoles);

  opening(k, f, holes, 1.62, 4.29, 1.22, 2.26, false);
  opening(k, f, holes, 1.62, 7.24, 1.14, .81);
  const blocked = rect(3.19, 7.18, 1.10, .94);
  face(k, f, blocked, .462, BASE);
  jackArch(k, f, 3.19, 8.14, 1.10);
  const vent = rect(3.18, 14.39, 1.12, .94);
  holes.push(vent);
  face(k, f, vent, .23, LOUVRE);
  for (let y = 14.47; y < 15.27; y += .135) k.boxF(f, 3.205, y, 1.07, .044, .255, .34, STONE);
  face(k, f, rect(a, 3.31, b - a, TOWER_TOP - 3.31), FACE, BRICK, holes);
  for (const [t, w] of [[a + .04, .68], [b - .72, .68]]) {
    for (const [start, end] of [[3.57, EAVE - .184], [EAVE + .266, TOWER_TOP - .19]]) {
      for (let y = start; y + .07 < end; y += .55) {
        k.boxF(f, t, y, w, Math.min(.45, end - y), .44, .552, BRICK);
      }
    }
  }
  cornice(k, f, upperWest, upperEast);
  course(k, f, TOWER_TOP, .13, .35, .59, CAP, upperWest, upperEast);
  for (const [wall, main] of [[upperWest, sw], [upperEast, se]]) {
    const g = side(k, wall);
    const [start, end] = limits(k, g, FACE, tower, main);
    face(k, g, rect(start, .04, end - start, 17.02 - .04), FACE, BRICK);
    cornice(k, g, tower, main, false);
    const [upperStart, upperEnd] = limits(k, g, FACE, tower);
    const holes: V2[][] = [];
    if (wall === upperEast) opening(k, g, holes, 3.76, 17.83, 1.03, 1.26, false);
    face(k, g, rect(upperStart, 17.02, upperEnd - upperStart, TOWER_TOP - 17.02), FACE, BRICK, holes);
    course(k, g, TOWER_TOP, .13, .35, .59, CAP, tower);
  }
}

const model: BuildingModel = {
  name: 'Haultain Building',
  overlay: true,
  views,
  facades: [sw, se, tower, towerWest, west, east].map(({ label, a, b }) => ({ label, a, b, photos: 2 })),
  build(k) {
    mainWall(k, sw, [2.39, 5.20, 8.03], west, upperWest);
    mainWall(k, se, [1.65, 4.69, 7.70], upperEast, east);
    mainWall(k, west, [1.83, 4.49, 7.04, 9.47, 11.94, 14.25, 17.21, 19.72, 22.22, 24.47, 27.08], sw);
    mainWall(k, east, [2.60, 6.80, 8.45, 11.25, 12.94, 15.80, 17.50, 20.55, 22.23, 23.92, 25.59, 27.96], se);
    stairTower(k);
  },
};
export default model;

