import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Give a shared fixture template different finishes in a single instanced draw. */
export function painted(parts: [THREE.BufferGeometry, number][]) {
  return mergeGeometries(parts.map(([geometry, hex]) => {
    const color = new THREE.Color(hex);
    const n = geometry.getAttribute('position').count;
    const colors = new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3);
    for (let i = 0; i < n; i++) colors.setXYZ(i, color.r, color.g, color.b);
    geometry.setAttribute('color', colors);
    return geometry;
  }))!;
}

function profile(points: number[][], sides = 8) {
  return new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), sides);
}

function arm(x0: number, y0: number, x1: number, y1: number, r0: number, r1: number) {
  const dx = x1 - x0, dy = y1 - y0;
  return new THREE.CylinderGeometry(r1, r0, Math.hypot(dx, dy), 8)
    .rotateZ(-Math.atan2(dx, dy)).translate((x0 + x1) / 2, (y0 + y1) / 2, 0);
}

export function roadwayLamp(baseY = 0) {
  // Toronto's 25-foot cobra-head pole family. Bracket reach and housing profile are estimates.
  const metal = 0x93999a;
  return painted([
    [new THREE.CylinderGeometry(0.071, baseY ? 0.083 : 0.14, 7.62 - baseY, 8)
      .translate(0, (7.62 + baseY) / 2, 0), metal],
    [arm(0, 7.07, 1.02, 7.59, 0.062, 0.047), metal],
    [arm(1.02, 7.59, 2.18, 7.72, 0.047, 0.037), metal],
    [new THREE.SphereGeometry(1, 12, 4, 0, 2 * Math.PI, 0, Math.PI / 2)
      .scale(0.46, 0.14, 0.205).translate(2.48, 7.69, 0), 0x727b7d],
    [new THREE.CylinderGeometry(1, 0.92, 0.045, 12).scale(0.46, 1, 0.205).translate(2.48, 7.668, 0), 0x62696b],
    [new THREE.CircleGeometry(1, 12).rotateX(Math.PI / 2).scale(0.29, 1, 0.145)
      .translate(2.55, 7.643, 0), 0xc8ceca],
  ]);
}

export function pedestrianLamp() {
  // Toronto Streetscape Manual L-7: steel post, 500 mm frosted globe, 4370 mm overall.
  return painted([
    [profile([[0.23, 0], [0.23, 0.11], [0.17, 0.16], [0.13, 0.45], [0.094, 0.5],
      [0.065, 3.63], [0.11, 3.66], [0.115, 3.76], [0.145, 3.84], [0.14, 3.92]]), 0x36443e],
    [new THREE.SphereGeometry(0.25, 12, 8).translate(0, 4.12, 0), 0xcbd1cd],
  ]);
}

// Heights above the backboard bottom. Toronto TS 808.210 highway head, red/amber/green.
export const signalOptics = [
  { y: 0.845, radius: 0.15, off: 0x542c2c, on: 0xff3520 },
  { y: 0.52, radius: 0.10, off: 0x594631, on: 0xffb729 },
  { y: 0.25, radius: 0.10, off: 0x264a40, on: 0x2ee29a },
];
export const lensX = 0.116;
export const headClearance = 4.9;
export const mastHeight = headClearance + 1.43;

/** Local +X is the viewing direction. Each open-bottom cowl has a yellow shell and black lining. */
export function signalHead() {
  const yellow = 0xe8ad36;
  const parts: [THREE.BufferGeometry, number][] = [
    [new THREE.BoxGeometry(0.022, 1.15, 0.60).translate(-0.084, 0.575, 0), yellow],
    [new THREE.CylinderGeometry(0.032, 0.032, 0.41, 8).translate(0, 1.23, 0), 0x646969],
  ];
  for (const { y, radius } of signalOptics) {
    const size = radius > 0.1 ? 0.38 : 0.27;
    parts.push([new THREE.BoxGeometry(0.22, size, size).translate(0, y, 0), yellow]);
    const r = radius + 0.014, depth = r * 1.35;
    const cowl = (points: THREE.Vector2[]) => new THREE.LatheGeometry(points, 12, -Math.PI * 1.15, Math.PI * 1.3)
      .rotateZ(-Math.PI / 2).translate(0.11, y, 0);
    parts.push([cowl([new THREE.Vector2(r, 0), new THREE.Vector2(r, depth)]), yellow]);
    parts.push([cowl([new THREE.Vector2(r, depth), new THREE.Vector2(r - 0.003, depth),
      new THREE.Vector2(r - 0.003, 0)]), 0x272827]);
  }
  return painted(parts);
}
