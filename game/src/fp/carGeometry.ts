import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type XYZ = [number, number, number];

export function box(w: number, h: number, d: number, x = 0, y = 0, z = 0) {
  return new THREE.BoxGeometry(w, h, d).translate(x, y, z);
}

/** Rectangular section along the segment. Local Y follows the segment. */
export function bar(a: XYZ, b: XYZ, width: number, depth: number) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const delta = end.clone().sub(start);
  const g = box(width, delta.length(), depth);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize()));
  return g.translate((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2);
}

/** A single skin, explicitly wound toward the outside of the car. */
export function panel(a: XYZ, b: XYZ, c: XYZ, d: XYZ, outward: XYZ) {
  const ab = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const ac = new THREE.Vector3(...c).sub(new THREE.Vector3(...a));
  const points = ab.cross(ac).dot(new THREE.Vector3(...outward)) >= 0 ? [a,b,c,a,c,d] : [a,d,c,a,c,b];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  g.computeVertexNormals();
  return g;
}

export function tint(g: THREE.BufferGeometry, hex: number) {
  const c = new THREE.Color(hex), n = g.getAttribute('position').count;
  const colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(colors, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

/** Exterior and upholstered meshes use solid materials. Drop their unused UVs. */
export function merge(list: THREE.BufferGeometry[]) {
  const colored = list.some(g => g.hasAttribute('color'));
  return mergeGeometries(list.map(input => {
    const g = input.index ? input.toNonIndexed() : input;
    g.deleteAttribute('uv');
    if (colored && !g.hasAttribute('color')) tint(g, 0xffffff);
    return g;
  }), false)!;
}

