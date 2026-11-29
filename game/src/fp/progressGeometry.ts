import type { Road } from '../world/types';

export type Point = [number, number];
export interface FaceEvidence { building: string; label: string; a?: Point; b?: Point; note: string; view?: number }
export interface StreetEvidence {
  name: string; a: Point; b: Point; stage: 'detailed' | 'checked'; note: string;
  from?: string; to?: string; work?: string; date?: string;
  camera?: { cam: [number, number, number]; look: [number, number, number]; fov: number };
}
export interface Site { name: string; x: number; z: number; note: string }
export interface Evidence { facades: FaceEvidence[]; uncertainFacades?: FaceEvidence[]; streets: StreetEvidence[]; sites: Site[] }

export function projection(p: Point, a: Point, b: Point) {
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const raw = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1);
  const t = Math.max(0, Math.min(1, raw));
  const point: Point = [a[0] + t * dx, a[1] + t * dz];
  return { t, raw, point, distance: Math.hypot(p[0] - point[0], p[1] - point[1]) };
}

/** Parameter interval of a reviewed stretch on a registered wall, allowing rounded endpoints. */
export function faceInterval(a: Point, b: Point, evidence: FaceEvidence): [number, number] | undefined {
  if (!evidence.a && !evidence.b) return [0, 1];
  if (!evidence.a || !evidence.b) return;
  const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
  if (!length) return;
  const offset = (p: Point) => Math.abs((p[0] - a[0]) * dz - (p[1] - a[1]) * dx) / length;
  if (offset(evidence.a) > 0.45 || offset(evidence.b) > 0.45) return;
  const t = [projection(evidence.a, a, b).t, projection(evidence.b, a, b).t].sort((x, y) => x - y);
  if ((t[1] - t[0]) * length > 0.02) return [t[0], t[1]];
}

/** Snap both limits to the named street, split those edges and follow the shortest connected centreline.
 * A common name alone cannot bridge a gap between disconnected ways. */
export function streetRoute(roads: Road[], evidence: StreetEvidence): Point[] | undefined {
  const edges: { a: Point; b: Point; width: number }[] = [];
  for (const road of roads) {
    if (road.n !== evidence.name) continue;
    for (let i = 2; i < road.p.length; i += 2) {
      edges.push({ a: [road.p[i-2], road.p[i-1]], b: [road.p[i], road.p[i+1]], width: road.w });
    }
  }
  function snap(p: Point) {
    let best: { index: number; point: Point; t: number; distance: number } | undefined;
    edges.forEach(({ a, b, width }, index) => {
      const hit = projection(p, a, b);
      if (hit.distance <= Math.max(5, width / 2 + 3) && (!best || hit.distance < best.distance)) {
        best = { ...hit, index };
      }
    });
    return best;
  }
  const start = snap(evidence.a), end = snap(evidence.b);
  if (!start || !end) return;
  const key = (p: Point) => p[0].toFixed(3) + ',' + p[1].toFixed(3);
  const graph = new Map<string, { p: Point; neighbours: Map<string, number> }>();
  const node = (p: Point) => {
    const id = key(p);
    if (!graph.has(id)) graph.set(id, { p, neighbours: new Map() });
    return graph.get(id)!;
  };
  edges.forEach(({ a, b }, index) => {
    const cuts = [{ point: a, t: 0 }, { point: b, t: 1 }];
    for (const limit of [start, end]) if (limit.index === index) cuts.push(limit);
    cuts.sort((x, y) => x.t - y.t);
    for (let i = 1; i < cuts.length; i++) {
      const u = cuts[i-1].point, v = cuts[i].point, length = Math.hypot(u[0]-v[0], u[1]-v[1]);
      node(u).neighbours.set(key(v), length); node(v).neighbours.set(key(u), length);
    }
  });
  const from = key(start.point), to = key(end.point);
  const distances = new Map([[from, 0]]), previous = new Map<string, string>(), open = new Set([from]);
  while (open.size) {
    let current = '';
    for (const id of open) if (!current || distances.get(id)! < distances.get(current)!) current = id;
    if (current === to) {
      const route: Point[] = [];
      for (let id: string | undefined = to; id !== undefined; id = previous.get(id)) route.push(graph.get(id)!.p);
      return route.length > 1 ? route.reverse() : undefined;
    }
    open.delete(current);
    for (const [id, length] of graph.get(current)!.neighbours) {
      const distance = distances.get(current)! + length;
      if (distance < (distances.get(id) ?? Infinity)) {
        distances.set(id, distance); previous.set(id, current); open.add(id);
      }
    }
  }
}
