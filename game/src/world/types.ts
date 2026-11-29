/** Shape of public/world.json, produced by map-pipeline/bake_world.py. Coordinates are metres. */
export interface Building {
  k: 'uoft' | 'school' | 'worship' | 'house' | 'residential' | 'commercial' | 'civic' | 'other';
  /** rings as flat [x,y,x,y,...]; first is the outline (CCW), the rest are courtyards (CW) */
  r: number[][];
  /** height in metres */
  ht: number;
  /** roof triangles, flat [x1,y1,x2,y2,x3,y3,...] */
  t: number[];
  /** parapet inset triangles (flat roofs) */
  it?: number[];
  /** rooftop units [cx,cy,w,h,...] */
  ru?: number[];
  /** gable ridge [x1,y1,x2,y2] (houses) */
  rg?: number[];
  /** 0 = not solid (pedestrian bridges etc.) */
  s?: number;
  n?: string;
  wc?: number;
  rc?: number;
  lb?: number;
}
export interface Road { k: string; w: number; p: number[]; n?: string; o?: number; l?: number }
export interface Path { w: number; p: number[]; circlePaving?: boolean }
export interface Green { k: 'park' | 'pitch'; r: number[][]; wayId?: number; parkLawn?: boolean }
export type ParkWalkSurface = 'asphalt' | 'concrete' | 'fine_gravel' | 'paving_stones';
export interface ParkWalk { surface: ParkWalkSurface; ways: number[]; r: number[][] }
export interface Label { n: string; x: number; y: number; h: number }
export interface CarSpot { x: number; y: number; h: number; c: number }
export interface World {
  v: number;
  w: number;
  h: number;
  rot: number;
  /** game (gx,gy) -> metres (east, south) of (lat0,lon0): rotate (gx+x0, gy+y0) by +theta */
  geo: { lat0: number; lon0: number; theta: number; x0: number; y0: number; mx: number; my: number };
  attribution: string;
  spawn: { x: number; y: number };
  buildings: Building[];
  roads: Road[];
  paths: Path[];
  greens: Green[];
  /** Clipped polygons of granite paving around King's College Circle, each with outer ring and holes. */
  circlePaving?: number[][][];
  queensParkWalks?: ParkWalk[];
  rails: number[][];
  stations: { n: string; x: number; y: number }[];
  labels: Label[];
  cars: CarSpot[];
}

export type BBox = [number, number, number, number];

export function bboxOf(flat: number[], pad = 0): BBox {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < flat.length; i += 2) {
    const x = flat[i], y = flat[i + 1];
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
}

export function pointInRing(ring: number[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
