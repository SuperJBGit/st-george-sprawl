import { drawFacadeBays, type FacadeRun } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

const west: FacadeRun = {
  label: 'St. George Street · entrance front',
  a: [720.49, 1246.39], b: [720.46, 1261.90], out: [-1, 0],
  bays: 3, firstCenter: 4.12, pitch: 3.61, sills: [2.29, 6.36, 10.22],
  omit: [{ row: 0, bays: [1] }],
};
const north: FacadeRun = {
  label: 'Myhal passage · north elevation',
  a: [721.69, 1244.39], b: [747.80, 1244.50], out: [0, -1],
  bays: 6, firstCenter: 3.50, pitch: 3.84, sills: west.sills,
};
const south: FacadeRun = {
  label: 'Galbraith Road · south elevation',
  a: [721.75, 1263.60], b: [747.23, 1263.71], out: [0, 1],
  bays: 6, firstCenter: 3.47, pitch: 3.98, sills: west.sills,
};
const east: FacadeRun = {
  label: 'East elevation · documented upper masonry',
  a: [747.41, 1262.06], b: [747.92, 1245.72], out: [1, 0],
  bays: 5, firstCenter: 2.10, pitch: 3.24, sills: west.sills,
};
// The City ring has short end offsets behind the main east wall. Its visible
// historic masonry extends south of the main east face to the photographed corner.
const eastMasonry: FacadeRun = { ...east, a: [747.36, 1263.64] };
const returns = [
  { label: 'St. George north · projecting front cheek', a: west.a, b: [721.68, 1246.40] as V2, out: [0, -1] as V2 },
  { label: 'St. George north · recessed side return', a: [721.68, 1246.40] as V2, b: north.a, out: [-1, 0] as V2 },
  { label: 'St. George south · projecting front cheek', a: west.b, b: [721.75, 1261.90] as V2, out: [0, 1] as V2 },
  { label: 'St. George south · recessed side return', a: [721.75, 1261.90] as V2, b: south.a, out: [-1, 0] as V2 },
];

const packet = 'map-pipeline/reference/photos/physical-geography-building/';
const views: View[] = [
  {
    label: 'Richard Eriksson · St. George entrance, 2020',
    cam: [698.657, 1.973, 1256.359], look: [718.060, 6.626, 1254.985], fov: 72.848,
    ref: packet + 'eriksson-st-george.jpg', imageSize: [960, 720],
  },
  {
    label: 'SimonP · south and east elevations, 2007',
    cam: [762.735, 3.648, 1274.303], look: [747.052, 6.404, 1262.202], fov: 62.049,
    ref: packet + 'simonp-southeast.jpg', imageSize: [960, 763],
  },
  {
    label: 'Maksim Sokolov · north face from the Myhal passage, 2022',
    cam: [765.983, 3.022, 1238.938], look: [746.151, 5.587, 1238.581], fov: 46.815,
    ref: packet + 'sokolov-myhal-passage.jpg', imageSize: [960, 640],
  },
];

const BRICK = 'brick:#805a4c,#9c897a';
const STONE = 'ashlar:#c8baa1';
const LIMESTONE = 'paint:#c4b699';
const SHADE = 'paint:#8e8370';
const PIER = 'paint:#b4a68a';
const COPPER = 'copper:#46685b';
const GLASS = 'glass:#2a3d43';
const SASH = 'paint:#939589';
const DOOR = 'paint:#24433d';
const DOOR_PANEL = 'paint:#34534a';
const IRON = 'metal:#3d4039';
const FACE = .52;
const EAVE = 13.44;
const heights = [2.72, 2.66, 2.32];
type Limits = (depth: number) => [number, number];

function rect(x: number, y: number, w: number, h: number): V2[] {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}

function face(k: Kit, f: Frame, poly: V2[], depth: number, material: string, holes: V2[][] = []) {
  const points = (ring: V2[]) => ring.map(([x, y]) => k.at(f, x, y, depth));
  k.face(points(poly), material, f.n, holes.map(points));
}

function cornerLimits(k: Kit, f: Frame, start?: Frame, end?: Frame): Limits {
  const intersection = (other: Frame, depth: number) =>
    k.at(other, 0, 0, depth).sub(k.at(f, 0, 0, depth)).dot(other.n) / f.u.dot(other.n);
  return depth => [start ? intersection(start, depth) : .027, end ? intersection(end, depth) : f.len - .026];
}

function course(k: Kit, f: Frame, limits: Limits, y: number, h: number, d0: number, d1: number, material: string) {
  const [a, b] = limits(d0), [c, d] = limits(d1);
  const inside0 = k.at(f, a, y, d0), inside1 = k.at(f, b, y, d0);
  const outside0 = k.at(f, c, y, d1), outside1 = k.at(f, d, y, d1);
  const top = (p: ReturnType<Kit['at']>) => p.clone().setY(y + h);
  k.quad(outside0, outside1, top(outside1), top(outside0), material, f.n);
  k.quad(top(inside0), top(outside0), top(outside1), top(inside1), material);
  k.quad(inside0, inside1, outside1, outside0, material);
}

function sash(k: Kit, f: Frame, c: number, y: number, w: number, h: number, surround = true) {
  k.window(f, c - w / 2, y, w, h, {
    z: .28, glass: GLASS, frame: SASH, panes: [2, 4],
    surround: surround ? LIMESTONE : undefined, sw: .13, proj: .30, sill: SHADE,
  });
  k.boxF(f, c - w / 2, y + h * .51, w, .063, .374, .413, SASH);
}

function opening(k: Kit, f: Frame, c: number, y: number, w: number, h: number, panel: boolean) {
  const edge = c - w / 2 - .13;
  const base = panel ? 1.48 : y - .13;
  if (panel) {
    k.boxF(f, edge + .05, base, w + .16, y - base - .14, .34, .46, STONE);
    for (const x of [edge, edge + w + .19]) {
      k.boxF(f, x, base, .07, y - base - .14, .41, .56, LIMESTONE);
    }
  }
  sash(k, f, c, y, w, h);
  return rect(edge, base, w + .26, y + h + .13 - base);
}

function quoin(k: Kit, f: Frame, depthLimits: Limits, isEnd: boolean, width: number, bottom: number) {
  const [a, b] = depthLimits(.595);
  for (let i = 0; i < 32; i++) {
    const y = 1.37 + i * .377;
    if (y < bottom || y > 13.1) continue;
    const w = Math.min(width, i % 2 === 0 ? .78 : .51);
    const t = isEnd ? b - w - .015 : a + .015;
    k.boxF(f, t, y, w, .346, .49, .597, LIMESTONE);
  }
}

function cornice(k: Kit, f: Frame, limits: Limits, relief = true) {
  course(k, f, limits, EAVE - .11, .12, .30, .67, SHADE);
  course(k, f, limits, EAVE + .15, .085, .31, .77, LIMESTONE);
  course(k, f, limits, EAVE + .37, .18, .32, 1.03, PIER);
  course(k, f, limits, EAVE + .55, .082, .34, 1.08, COPPER);
  if (!relief) return;
  for (let t = .17; t < f.len - .15; t += .275) {
    k.boxF(f, t, EAVE + .022, .119, .118, .61, .738, LIMESTONE);
  }
  for (let t = .18; t < f.len - .22; t += .59) {
    k.boxF(f, t, EAVE + .235, .18, .134, .66, .977, PIER);
  }
}

function parapet(k: Kit, f: Frame, limits: Limits, centres: number[]) {
  const bottom = 14.10, top = 15.60;
  const [a, b] = limits(FACE);
  const openings = centres.map(c => rect(c - .95, 14.38, 1.90, 1.03));
  face(k, f, rect(a, bottom, b - a, top - bottom), FACE, BRICK, openings);
  course(k, f, limits, bottom, .10, .34, .62, STONE);
  course(k, f, limits, top, .087, .33, .63, COPPER);
  for (const c of centres) {
    face(k, f, rect(c - .95, 14.38, 1.9, .72), .34, 'paint:#55574b');
    for (let i = 0; i < 7; i++) {
      const t = c - .80 + i * .267;
      face(k, f, [
        [t - .095, 14.38], [t - .072, 14.50], [t - .046, 14.66], [t - .079, 14.87],
        [t - .050, 15.12], [t - .076, 15.36], [t + .076, 15.36], [t + .050, 15.12],
        [t + .079, 14.87], [t + .046, 14.66], [t + .072, 14.50], [t + .095, 14.38],
      ], .545, STONE);
    }
    k.boxF(f, c - .94, 15.36, 1.88, .048, .468, .59, LIMESTONE);
  }
}

function entrance(k: Kit, f: Frame, holes: V2[][]) {
  const centre = f.len / 2, width = 1.90, left = centre - width / 2;
  const threshold = 1.44;
  holes.push(rect(left, threshold, width, 3.57));
  face(k, f, rect(left, threshold, width, 2.72), .315, DOOR);
  sash(k, f, centre, 4.19, width, .80, false);
  k.boxF(f, left, 4.145, width, .073, .29, .50, DOOR_PANEL);
  k.boxF(f, centre - .035, threshold, .07, 2.71, .33, .45, DOOR_PANEL);
  for (const t of [left, left + width + .03]) {
    const x = t === left ? t - .36 : t;
    k.boxF(f, x, threshold + .16, .34, 3.48, .37, .86, LIMESTONE);
    k.boxF(f, x - .09, threshold, .52, .21, .42, .89, STONE);
    for (let n = 0; n < 5; n++) {
      k.boxF(f, x + .044 + n * .055, 1.72, .021, 3.19, .857, .881, PIER);
    }
  }
  for (const c of [centre - .48, centre + .48]) {
    for (const [y, height] of [[1.71, .48], [2.32, .82], [3.30, .55]]) {
      k.boxF(f, c - .30, y, .60, height, .327, .367, DOOR_PANEL);
    }
    k.boxF(f, c + Math.sign(centre - c) * .22, 2.61, .052, .19, .37, .48, IRON);
  }
  k.boxF(f, centre - 1.42, 5.03, 2.84, .19, .37, .92, STONE);
  k.boxF(f, centre - 1.57, 5.22, 3.14, .16, .36, 1.09, LIMESTONE);
  const pediment: V2[] = [[centre - 1.62, 5.38], [centre + 1.62, 5.38], [centre, 6.18]];
  face(k, f, pediment, .86, STONE);
  for (const direction of [-1, 1]) {
    const foot = centre + direction * 1.66;
    k.quad(k.at(f, foot, 5.39, 1.07), k.at(f, centre, 6.23, 1.07),
      k.at(f, centre, 6.23, .39), k.at(f, foot, 5.39, .39), COPPER);
    face(k, f, [[foot, 5.38], [centre, 6.16], [centre, 6.23], [foot, 5.47]], 1.071, LIMESTONE);
  }

  const from = centre - 4.0, to = centre + 4.0;
  k.boxF(f, from, .04, to - from, threshold - .04, .31, 2.80, STONE);
  k.boxF(f, from + .035, 1.28, to - from - .07, .15, 2.81, 2.93, LIMESTONE);
  k.boxF(f, from + .12, 2.24, to - from - .24, .057, 2.81, 2.87, IRON);
  for (let t = from + .15; t < to - .10; t += .26) {
    k.boxF(f, t, 1.44, .032, .80, 2.82, 2.86, IRON);
  }
  for (const side of [-1, 1]) {
    const edge = side < 0 ? from : to;
    for (let i = 0; i < 8; i++) {
      const t = edge + side * .28 * (i + .5) - .14;
      const y = threshold * (8 - i) / 9;
      k.boxF(f, t, .035, .28, y - .035, .65, 2.80, STONE);
      if (i % 2 === 0) k.boxF(f, t + .13, y, .031, .82, 2.81, 2.86, IRON);
    }
    const end = edge + side * 2.24;
    face(k, f, [[edge, 2.25], [end, .85], [end, .80], [edge, 2.20]], 2.845, IRON);
  }
}

function elevation(k: Kit, run: FacadeRun, startJoin: FacadeRun, endJoin: FacadeRun) {
  const f = k.edge(...run.a, ...run.b, run.out);
  const limits = cornerLimits(k, f, k.edge(...startJoin.a, ...startJoin.b, startJoin.out),
    k.edge(...endJoin.a, ...endJoin.b, endJoin.out));
  const isWest = run === west, isEast = run === eastMasonry;
  const bottom = isEast ? 1.91 : .035;
  const openings: V2[][] = [];
  const centres: number[] = [];
  drawFacadeBays(k, [run], (_f, c, y, col, row) => {
    const width = isWest ? 1.56 : isEast ? 1.62 : 1.76;
    openings.push(opening(k, f, c, y, width, heights[row], row === 0 && !isWest && !isEast));
    if (row === 2) centres.push(c);
    if (run === north && row < 2 && col >= 1 && col <= 4) {
      k.boxF(f, c + .06, y + heights[row] * .45, .61, .38, .38, .91, 'metal:#aaa9a0');
      k.boxF(f, c + .105, y + heights[row] * .45 + .047, .51, .285, .91, .932, 'paint:#515653');
    }
  });
  if (isWest) entrance(k, f, openings);
  const [start, end] = limits(FACE);
  face(k, f, rect(start, bottom, end - start, EAVE - bottom), FACE, BRICK, openings);
  if (!isEast) {
    course(k, f, limits, .83, .52, .39, .63, STONE);
    course(k, f, limits, 1.343, .121, .41, .67, LIMESTONE);
  }
  course(k, f, limits, 10.12, .125, .39, .61, LIMESTONE);
  quoin(k, f, limits, false, .78, bottom);
  quoin(k, f, limits, true, .78, bottom);
  cornice(k, f, limits);
  const parapetCentres = isEast ? [.175, .50, .825].map(t => t * f.len) : centres;
  parapet(k, f, limits, parapetCentres);
}

function cheek(k: Kit, run: typeof returns[number],
  startJoin: Pick<FacadeRun, 'a' | 'b' | 'out'>, endJoin: Pick<FacadeRun, 'a' | 'b' | 'out'>) {
  const f = k.edge(...run.a, ...run.b, run.out);
  const limits = cornerLimits(k, f, k.edge(...startJoin.a, ...startJoin.b, startJoin.out),
    k.edge(...endJoin.a, ...endJoin.b, endJoin.out));
  const [start, end] = limits(FACE);
  face(k, f, rect(start, .035, end - start, 15.565), FACE, BRICK);
  course(k, f, limits, .83, .52, .39, .63, STONE);
  course(k, f, limits, 10.12, .125, .39, .61, LIMESTONE);
  quoin(k, f, limits, false, .56, .035);
  cornice(k, f, limits, false);
  course(k, f, limits, 15.60, .087, .33, .63, COPPER);
}

const model: BuildingModel = {
  name: 'Physical Geography Building',
  overlay: true,
  views,
  facades: [
    { label: west.label, a: west.a, b: west.b, photos: 2 },
    { label: north.label, a: north.a, b: north.b, photos: 2 },
    { label: south.label, a: south.a, b: south.b, photos: 2 },
    { label: east.label, a: east.a, b: east.b, photos: 1 },
    ...returns.map(({ label, a, b }) => ({ label, a, b, photos: 1 })),
  ],
  build(k) {
    const [northCheek, northReturn, southCheek, southReturn] = returns;
    const edges = (run: typeof returns[number]): FacadeRun => ({ ...run, bays: 1, sills: [0] });
    elevation(k, west, edges(northCheek), edges(southCheek));
    elevation(k, north, edges(northReturn), eastMasonry);
    elevation(k, south, edges(southReturn), eastMasonry);
    elevation(k, eastMasonry, south, north);
    cheek(k, northCheek, west, northReturn);
    cheek(k, northReturn, northCheek, north);
    cheek(k, southCheek, west, southReturn);
    cheek(k, southReturn, southCheek, south);
  },
};

export default model;
