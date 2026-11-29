import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SegmentGrid } from '../world/SegmentGrid';
import { leafTexture } from './graphics';
import { bridgeHeight } from './wellesleyGrade';
import { headClearance, lensX, mastHeight, painted, pedestrianLamp, roadwayLamp, signalHead, signalOptics } from './light-fixtures';

/** public/street.json from map-pipeline/bake_street.py. Angles are game headings (radians). */
export interface Street {
  trees: [number, number, number, number, number][];   // x, y, size, conifer, variant
  lamps: [x: number, z: number, armHeading: number, kind?: 'pedestrian' | 'road'][];
  signals: [x: number, z: number, armHeading: number, reach: number, faceHeading?: number, hasRoadLight?: boolean][];
  benches: [number, number, number][];
  hydrants: [number, number][];
  shelters: [number, number, number][];
  stops: [number, number, number][];
  racks: [number, number, number][];
  bins: [number, number][];
  postboxes: [number, number, number][];
  crossings: [number, number, number, number][];      // x, y, road heading, road width
}

const clean = (g: THREE.BufferGeometry) => {
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((g.attributes.position.count) * 2), 2));
  return g.index ? g.toNonIndexed() : g;
};
const merge = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map(clean), false)!;
const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => g.translate(x, y, z);

function blob(r: number, x: number, y: number, z: number, seed: number) {
  const g = new THREE.IcosahedronGeometry(r, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const k = 1 + Math.sin(i * 12.9898 + seed * 78.233) * 0.16;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.85, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return at(g, x, y, z);
}

/** Builds every street object as InstancedMeshes and returns the group. Adds solid ones to `walls`. */
export function buildStreetscape(st: Street, walls: SegmentGrid): THREE.Group {
  const group = new THREE.Group();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const Y = new THREE.Vector3(0, 1, 0);
  const lam = (color: number, extra: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial({ color, ...extra });

  /** one InstancedMesh; `place` returns [x, y(up), z, heading, scale] per instance */
  function inst<T>(geo: THREE.BufferGeometry, mat: THREE.Material, items: T[], place: (it: T, i: number) => [number, number, number, number, number] | [number, number, number, number, number, number, number, number], opts: { shadow?: boolean; colors?: (it: T, i: number) => number } = {}) {
    if (!items.length) return;
    const mesh = new THREE.InstancedMesh(geo, mat, items.length);
    items.forEach((it, i) => {
      const p = place(it, i);
      q.setFromAxisAngle(Y, -p[3]);
      if (p.length === 8) sc.set(p[5], p[6], p[7]); else sc.setScalar(p[4]);
      m4.compose(v.set(p[0], p[1] + bridgeHeight(p[0], p[2], 0, 0), p[2]), q, sc);
      mesh.setMatrixAt(i, m4);
      if (opts.colors) mesh.setColorAt(i, new THREE.Color(opts.colors(it, i)));
    });
    mesh.castShadow = !!opts.shadow;
    mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
    return mesh;
  }
  const post = (x: number, y: number, r: number) => {   // small octagon collider
    const pts: number[] = [];
    for (let k = 0; k < 8; k++) pts.push(x + Math.cos((k / 8) * Math.PI * 2) * r, y + Math.sin((k / 8) * Math.PI * 2) * r);
    walls.addPolyline(pts, true);
  };

  // ---- trees ----
  const decid = st.trees.filter((t) => !t[3]), conif = st.trees.filter((t) => t[3]);
  const trunkGeo = at(new THREE.CylinderGeometry(0.16, 0.27, 3.4, 7), 0, 1.7, 0);
  const crownGeo = leafCrown();
  void blob;
  const coneGeo = merge([at(new THREE.ConeGeometry(2.2, 4.2, 8), 0, 4.2, 0), at(new THREE.ConeGeometry(1.6, 3.4, 8), 0, 6.4, 0), at(new THREE.ConeGeometry(1.0, 2.6, 8), 0, 8.2, 0)]);
  const bark = lam(0x5a4636);
  const GREENS = [0xe1e2c8, 0xe4e6d9, 0xc7d1b3, 0xe5ddbc];
  const leafMap = leafTexture();
  // Each card is a spray of leaves. A normal map from its alpha edges makes it look embossed.
  const leaves = new THREE.MeshStandardMaterial({ map: leafMap, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 });
  const leafDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafMap, alphaTest: 0.4 });
  const allTrees = [...decid, ...conif];
  inst(trunkGeo, bark, allTrees, (t) => [t[0], 0, t[1], t[0] * 7.1, t[2]], { shadow: true });
  const crownMesh = inst(crownGeo, leaves, decid, (t) => [t[0], 0, t[1], t[0] * 3.3 + t[1], t[2]], { shadow: true, colors: (t) => GREENS[t[4] % 4] });
  if (crownMesh) crownMesh.customDepthMaterial = leafDepth;
  inst(coneGeo, lam(0xffffff), conif, (t) => [t[0], 0, t[1], t[0], t[2]], { shadow: true, colors: (t) => [0x4e6550, 0x526953, 0x526b60, 0x5a6e57][t[4] % 4] });
  for (const t of allTrees) post(t[0], t[1], 0.3 * t[2]);

  // ---- street lighting, day scene ----
  const metal = lam(0x4c5257);
  const fixture = lam(0xffffff, { vertexColors: true });
  type Pose = [number, number, number, number, number];
  const polePose = ([x, z, heading]: readonly [number, number, number, ...unknown[]]): Pose => [x, 0, z, heading, 1];
  // Untyped legacy records retain the roadway template.
  inst(roadwayLamp(), fixture, st.lamps.filter(l => l[3] !== 'pedestrian'), polePose, { shadow: true });
  inst(pedestrianLamp(), fixture, st.lamps.filter(l => l[3] === 'pedestrian'), polePose, { shadow: true });
  for (const l of st.lamps) post(l[0], l[1], 0.15);

  // ---- traffic signals ----
  const poleTop = mastHeight + 0.17;
  const galvanised = lam(0x8c9293);
  inst(at(new THREE.CylinderGeometry(0.083, 0.15, poleTop, 8), 0, poleTop / 2, 0), galvanised, st.signals, polePose, { shadow: true });
  inst(roadwayLamp(poleTop), fixture, st.signals.filter(s => s[5]), polePose, { shadow: true });
  const mast = at(new THREE.CylinderGeometry(0.048, 0.095, 1, 8).rotateZ(-Math.PI / 2), 0.5, mastHeight, 0);
  inst(mast, galvanised, st.signals.filter(s => s[3] > 0), s => [s[0], 0, s[1], s[2], 1, s[3], 1, 1], { shadow: true });
  const heads: Pose[] = st.signals.map(([x, z, arm, reach, face]) => [
    x + Math.cos(arm) * reach, headClearance, z + Math.sin(arm) * reach,
    face ?? arm + Math.PI / 2, 1, // old four-corner bake: look across the junction from the far pole
  ]);
  inst(signalHead(), fixture, heads, p => p, { shadow: true });
  type Lens = { pose: Pose; color: number };
  const lit: Lens[] = [], unlit: Lens[] = [];
  for (const [x, y, z, face] of heads) {
    const dx = Math.cos(face), dz = Math.sin(face);
    const active = Math.abs(dx) >= Math.abs(dz) ? 2 : 0; // static daylight phase, opposing directions agree
    signalOptics.forEach((optic, i) => {
      const pose: Pose = [x + dx * lensX, y + optic.y, z + dz * lensX, face, optic.radius];
      if (i === active) lit.push({ pose, color: optic.on });
      else unlit.push({ pose, color: optic.off });
    });
  }
  const disc = new THREE.CircleGeometry(1, 16).rotateY(Math.PI / 2);
  const lensColor = (lens: Lens) => lens.color;
  inst(disc, lam(0xffffff), unlit, lens => lens.pose, { colors: lensColor });
  inst(disc, new THREE.MeshBasicMaterial(), lit, lens => lens.pose, { colors: lensColor });
  for (const s of st.signals) post(s[0], s[1], 0.2);

  // ---- small furniture ----
  const wood = lam(0x7a5236), red = lam(0xb3241c), dark = lam(0x2f3a33);
  const benchGeo = merge([at(new THREE.BoxGeometry(1.7, 0.07, 0.45), 0, 0.45, 0), at(new THREE.BoxGeometry(1.7, 0.36, 0.06), 0, 0.78, -0.22)]);
  const benchLegs = merge([at(new THREE.BoxGeometry(0.06, 0.45, 0.45), -0.75, 0.22, 0), at(new THREE.BoxGeometry(0.06, 0.45, 0.45), 0.75, 0.22, 0)]);
  // Both seats and shelters open on local +Z. The baked heading denotes the desired front.
  const frontPose = ([x, z, heading]: [number, number, number]): Pose => [x, 0, z, heading - Math.PI / 2, 1];
  inst(benchGeo, wood, st.benches, frontPose);
  inst(benchLegs, metal, st.benches, frontPose);
  const hydrantGeo = merge([at(new THREE.CylinderGeometry(0.13, 0.16, 0.62, 10), 0, 0.31, 0), at(new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.62, 0), at(new THREE.BoxGeometry(0.46, 0.1, 0.1), 0, 0.42, 0)]);
  inst(hydrantGeo, red, st.hydrants, (h) => [h[0], 0, h[1], h[0], 1], { shadow: true });
  for (const h of st.hydrants) post(h[0], h[1], 0.2);
  inst(at(new THREE.CylinderGeometry(0.28, 0.25, 0.9, 10), 0, 0.45, 0), dark, st.bins, (b) => [b[0], 0, b[1], 0, 1]);
  for (const b of st.bins) post(b[0], b[1], 0.3);
  inst(at(new THREE.BoxGeometry(0.5, 1.15, 0.5), 0, 0.58, 0), red, st.postboxes, (p) => [p[0], 0, p[1], p[2], 1], { shadow: true });
  for (const p of st.postboxes) post(p[0], p[1], 0.35);
  const rackGeo = merge([at(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 6), 0, 0.47, 0), at(new THREE.TorusGeometry(0.24, 0.025, 6, 16), 0, 0.85, 0)]);
  inst(rackGeo, metal, st.racks, frontPose); // local XY ring plane runs along the curb
  // TTC stop: pole with a red-and-white sign
  inst(at(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 6), 0, 1.4, 0), metal, st.stops, (s) => [s[0], 0, s[1], s[2], 1]);
  const flag = painted([
    [at(new THREE.BoxGeometry(0.04, 0.20, 0.34), 0, 2.69, 0), 0xc3342c],
    [at(new THREE.BoxGeometry(0.04, 0.34, 0.34), 0, 2.42, 0), 0xe5e4dc],
  ]);
  inst(flag, fixture, st.stops, frontPose); // broad faces visible up and down the street
  // bus shelters: glass box with a dark roof, open toward the road
  const glass = new THREE.MeshLambertMaterial({ color: 0xa9c4d4, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
  const shelterGlass = merge([at(new THREE.BoxGeometry(3.6, 2.2, 0.04), 0, 1.25, -0.7), at(new THREE.BoxGeometry(0.04, 2.2, 1.4), -1.8, 1.25, 0), at(new THREE.BoxGeometry(0.04, 2.2, 1.4), 1.8, 1.25, 0)]);
  const shelterFrame = merge([at(new THREE.BoxGeometry(3.8, 0.1, 1.6), 0, 2.4, 0), ...[-1.8, 1.8].flatMap((x) => [-0.7, 0.7].map((z) => at(new THREE.BoxGeometry(0.07, 2.4, 0.07), x, 1.2, z)))]);
  inst(shelterGlass, glass, st.shelters, frontPose);
  inst(shelterFrame, metal, st.shelters, frontPose, { shadow: true });
  for (const s of st.shelters) {
    const a = frontPose(s)[3], cx = Math.cos(a), cy = Math.sin(a);
    const pts: number[] = [];
    for (const [lx, lz] of [[-1.85, 0.75], [-1.85, -0.75], [1.85, -0.75], [1.85, 0.75]]) pts.push(s[0] + cx * lx - cy * lz, s[1] + cy * lx + cx * lz);
    walls.addPolyline(pts, false);
  }
  return group;
}

/** Paint rectangles in metres, with the local X axis along the registered road heading. */
export function crossingStripes(roadWidth: number, rect: (x: number, z: number, w: number, h: number) => void) {
  const half = roadWidth / 2 - 0.3;
  for (let offset = -half; offset < half; offset += 1.1) rect(-1.6, offset, 3.2, 0.55);
  rect(-1.9, -half, 0.15, half * 2);
  rect(1.75, -half, 0.15, half * 2);
}

/** Zebra crossings painted onto a ground tile's canvas (call after the map painter). */
export function paintCrossings(ctx: CanvasRenderingContext2D, crossings: Street['crossings'], x0: number, y0: number, w: number, h: number, ppm: number) {
  ctx.save();
  for (const [x, y, ang, rw] of crossings) {
    if (x < x0 - 20 || x > x0 + w + 20 || y < y0 - 20 || y > y0 + h + 20) continue;
    ctx.setTransform(ppm, 0, 0, ppm, -x0 * ppm, -y0 * ppm);
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(236,236,230,0.92)';
    crossingStripes(rw, (left, top, width, height) => ctx.fillRect(left, top, width, height));
  }
  ctx.restore();
}

/** Crown of ~18 crossed leaf cards inside an ellipsoid (reads as foliage, casts dappled shadows). */
function leafCrown() {
  const cards: THREE.BufferGeometry[] = [];
  let seed = 11;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 18; i++) {
    const g = new THREE.PlaneGeometry(3.0 + r() * 1.2, 3.0 + r() * 1.2);
    g.rotateY(r() * Math.PI); g.rotateX((r() - 0.5) * 0.9);
    const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 1.9;
    g.translate(Math.cos(a) * rad, 5.4 + (r() - 0.5) * 2.6, Math.sin(a) * rad);
    cards.push(g);
  }
  return merge(cards);
}
