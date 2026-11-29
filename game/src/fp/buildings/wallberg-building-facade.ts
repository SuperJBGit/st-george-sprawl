import type { Frame, Kit, V2 } from '../kit/kit';

export const BRICK = 'brick:#795951,#988477';
export const STONE = 'ashlar:#c2b59d';
export const DRESSED = 'paint:#bcb093';
export const TRIM = 'paint:#aca189';
export const SILL = 'paint:#82796a';
export const FACE = .52;
export const EAVE = 15.3;

const GLASS = 'paint:#34484a';
const METAL = 'paint:#292f2d';

export function rect(x: number, y: number, w: number, h: number): V2[] {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}

export function plane(k: Kit, f: Frame, poly: V2[], depth: number, mat: string, holes: V2[][] = []) {
  const points = (ring: V2[]) => ring.map(([x, y]) => k.at(f, x, y, depth));
  k.face(points(poly), mat, f.n, holes.map(points));
}

// The kit's facade box omits its wall-facing side. Exposed trim is visible from both sides.
export function closedTrim(k: Kit, f: Frame, x: number, y: number, w: number, h: number,
  back: number, front: number, mat: string) {
  k.boxF(f, x, y, w, h, back, front, mat);
  k.face(rect(x, y, w, h).map(([t, v]) => k.at(f, t, v, back)), mat, f.n.clone().negate());
}

export function closeReveal(k: Kit, f: Frame, outer: V2[], inner: V2[], front: number,
  back: number, wall: string, head = wall, edge: 'recess' | 'landing' | 'trim' = 'recess') {
  const up = k.at(f, 0, 1).sub(f.o);
  const directions = [up, f.u.clone().negate(), up.clone().negate(), f.u];
  for (let i = edge === 'landing' ? 1 : 0; i < directions.length; i++) {
    const j = (i + 1) % directions.length;
    const normal = edge === 'trim' ? directions[i].clone().negate() : directions[i];
    k.quad(k.at(f, ...outer[i], front), k.at(f, ...outer[j], front),
      k.at(f, ...inner[j], back), k.at(f, ...inner[i], back), i === 2 ? head : wall, normal);
  }
}

export function glazing(k: Kit, f: Frame, c: number, y: number, w: number, h: number, depth: number,
  material = GLASS, surround?: string) {
  k.window(f, c - w / 2, y, w, h, {
    z: depth, surround, sw: .13, proj: .17,
    glass: material, frame: METAL, panes: [2, 2],
  });
  const edge = .073;
  const frame = depth + .097;
  const x = c - w / 2;
  for (const at of [x, x + w - edge]) {
    plane(k, f, rect(at, y, edge, h), frame, METAL);
  }
  plane(k, f, rect(x + edge, y + h - edge, w - 2 * edge, edge), frame, METAL);
}

export function wallbergPlinth(k: Kit, f: Frame, centres: number[], start = 0, end = f.len) {
  const height = 1.10;
  const vents = centres.map(c => rect(c - .94, .12, 1.88, .81));
  plane(k, f, rect(start, .035, end - start, height - .035), .572, STONE, vents);
  for (const [i, c] of centres.entries()) {
    // The limestone reveal surrounds a narrower sash. Its recessed frame
    // closes the space behind the sash without bringing City windows forward.
    plane(k, f, vents[i], .338, METAL);
    glazing(k, f, c, .14, 1.79, .77, .339);
    k.boxF(f, c - .96, .067, 1.92, .045, .34, .605, SILL);
    closeReveal(k, f, vents[i], vents[i], .572, .382, SILL);
  }
  k.boxF(f, start, height, end - start, .075, .38, .63, TRIM);
}
