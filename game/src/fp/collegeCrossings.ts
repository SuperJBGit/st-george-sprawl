import * as THREE from 'three';
import markings from './crossing-markings.data.json';
import type { World } from '../world/types';
import { buildGround } from './massing';
import type { RoadMeshData } from './roads';
import type { Street } from './streetscape';

// Clip in crossing-local coordinates, interpolating the original triangle's deck height.
function clip(polygon: THREE.Vector3[], axis: 'x' | 'z', edge: number, sign: number) {
  const result: THREE.Vector3[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[(i + polygon.length - 1) % polygon.length], b = polygon[i];
    const aInside = sign * (a[axis] - edge) >= 0, bInside = sign * (b[axis] - edge) >= 0;
    if (aInside !== bInside) result.push(a.clone().lerp(b, (edge - a[axis]) / (b[axis] - a[axis])));
    if (bInside) result.push(b);
  }
  return result;
}

type Pattern = 'ladder' | 'zebra' | 'lines' | 'marked' | 'dots' | 'unmarked' | 'surface' | 'unspecified';
type Rect = [number, number, number, number];
const byNode = new Map((markings as [number, number, number, Pattern][]).map(([x, z, , pattern]) => [x + ',' + z, pattern]));

// Local X follows the road. Dimensions are representative and the OSM node fixes the position.
function rectangles(pattern: Pattern, roadWidth: number): Rect[] {
  const half = roadWidth / 2 - 0.3;
  if (half <= 0) return [];
  const strips: Rect[] = [];
  if (pattern === 'ladder' || pattern === 'zebra') {
    for (let v = -half; v < half; v += 1.1) {
      strips.push([-1.6, v, 1.6, Math.min(v + 0.55, half)]);
    }
  }
  if (pattern === 'ladder' || pattern === 'lines' || pattern === 'marked') {
    strips.push([-1.9, -half, -1.75, half], [1.75, -half, 1.9, half]);
  }
  if (pattern === 'dots') {
    for (let v = -half; v < half; v += 0.8) {
      const end = Math.min(v + 0.4, half);
      strips.push([-1.9, v, -1.5, end], [1.5, v, 1.9, end]);
    }
  }
  return strips;
}

function projectCrossing([x, z, heading, width]: Street['crossings'][number], deck: RoadMeshData, stripes: Rect[], positions: number[]) {
  const cos = Math.cos(heading), sin = Math.sin(heading);
  const radius = Math.hypot(1.9, width / 2);
  const start = positions.length;
  for (const tile of deck.tiles) {
    if (x + radius < tile.x0 || x - radius > tile.x0 + tile.w ||
        z + radius < tile.z0 || z - radius > tile.z0 + tile.h) continue;
    const { xyz, indices } = tile;
    const local = (i: number) => {
      const dx = xyz[i] - x, dz = xyz[i + 2] - z;
      return new THREE.Vector3(dx * cos + dz * sin, xyz[i + 1], dz * cos - dx * sin);
    };
    for (let i = 0; i < indices.length; i += 3) {
      const a = 3 * indices[i], b = 3 * indices[i + 1], c = 3 * indices[i + 2];
      if (Math.min(xyz[a], xyz[b], xyz[c]) > x + radius || Math.max(xyz[a], xyz[b], xyz[c]) < x - radius ||
          Math.min(xyz[a+2], xyz[b+2], xyz[c+2]) > z + radius || Math.max(xyz[a+2], xyz[b+2], xyz[c+2]) < z - radius) continue;
      const triangle = [local(a), local(b), local(c)];
      for (const [left, top, right, bottom] of stripes) {
        let polygon = clip(triangle, 'x', left, 1);
        polygon = clip(polygon, 'x', right, -1);
        polygon = clip(polygon, 'z', top, 1);
        polygon = clip(polygon, 'z', bottom, -1);
        for (let j = 2; j < polygon.length; j++) {
          const p = polygon[0], q = polygon[j - 1], r = polygon[j];
          if ((q.z - p.z) * (r.x - p.x) - (q.x - p.x) * (r.z - p.z) <= 1e-8) continue;
          for (const v of [p, q, r]) positions.push(x + v.x * cos - v.z * sin, v.y + 0.002, z + v.x * sin + v.z * cos);
        }
      }
    }
  }
  return positions.length > start;
}

/** Each white stripe lies on the road triangles, including crown and tile seams.
 * Unmarked crossings, unsupported patterns and controls without paint evidence add no stripes. */
export function buildCrossingPaint(crossings: Street['crossings'], deck: RoadMeshData) {
  const positions: number[] = [];
  const drawn: Partial<Record<Pattern, number>> = {};
  for (const crossing of crossings) {
    const pattern = byNode.get(crossing[0] + ',' + crossing[1]) ?? 'unspecified';
    const strips = rectangles(pattern, crossing[3]);
    if (strips.length && projectCrossing(crossing, deck, strips, positions)) drawn[pattern] = (drawn[pattern] ?? 0) + 1;
  }
  if (positions.length) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xddddd7, roughness: 0.94 }));
    mesh.name = 'Pedestrian crossing paint';
    mesh.userData.drawn = drawn;
    mesh.receiveShadow = true;
    return mesh;
  }
}

export function buildGroundWithCrossings(world: World, crossings: Street['crossings'], deck: RoadMeshData) {
  const ground = buildGround(world);
  if (crossings.some(([x,z])=>Math.abs(x-395.08)<.15 && Math.abs(z-1420.63)<.15)) ground.userData.collegeSpadinaRails=world.rails;
  if(crossings.some(([x,z])=>Math.abs(x-393.08)<.12 && Math.abs(z-833.36)<.12)) ground.userData.harbordRails=world.rails;
  const paint = buildCrossingPaint(crossings, deck);
  if (paint) ground.add(paint);
  return ground;
}
