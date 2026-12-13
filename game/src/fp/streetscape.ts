import { crescentPoles } from './streetcarOverhead';
import {portalEdges} from './spadinaPortal';
import { fieldFences } from './backCampusFences';
import { bank } from './walkTerrain';
import { walkEntrances } from './walkEntrances';
import {phase} from './signalClock';
import { buildAlumniGates } from './alumniGates';
import { parkGroundBarriers } from './queensParkGrounds';
import { collegeRoadLampSite, collegeRoadLantern, flemingSeats, flemingRacks, flemingForecourtFixtures } from './collegeRoadFixtures';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SegmentGrid } from '../world/SegmentGrid';
import { studyTree, canopyScale, crownTemplate } from './campusCanopy';
import { buildCampusLawn } from './campusLawn';
import { leafTexture } from './graphics';
import { bridgeHeight } from './wellesleyGrade';
import { queensFences } from './queensParkFences';
import { buildTransitFixtures } from './transitFixtures';
import type {BikeRental} from './bikeRental';
import { buildBikeShareStations } from './bikeShare';
import { headClearance, lensX, mastHeight, pedestrianLamp, roadwayLamp, signalHead, signalOptics } from './light-fixtures';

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
export function buildStreetscape(st: Street, walls: SegmentGrid, terrain: THREE.Group, onBikes?:(bikes:BikeRental)=>void): THREE.Group {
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
      m4.compose(v.set(p[0], p[1] + bank(p[0],p[2]) + bridgeHeight(p[0], p[2], 0, 0), p[2]), q, sc);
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

  parkGroundBarriers(walls);
  crescentPoles(walls);
  portalEdges(walls);
  group.add(fieldFences(walls,()=>0));
  group.add(walkEntrances(walls));

  // ---- trees ----
  // The former tree centre falls on the raised Law stair landing.
  // Move both trunk and collider to the adjacent bank, away from the handrail.
  const treesOnWalk=st.trees.map((t):Street['trees'][number] =>
    // Two surveyed centres land in the Clark terrace and guard. Use the west lawn
    // visible in the Laidlaw court photo. These positions are approximate.
    t[0]===897.02&&t[1]===986.46?[882.1,989.45,t[2],t[3],t[4]]:
    t[0]===897.15&&t[1]===996.31?[882.65,995.95,t[2],t[3],t[4]]:
    t[0]===1049.25&&t[1]===706.06?[1044.7,697.1,t[2],t[3],t[4]]:t);
  const decid = treesOnWalk.filter(t => !t[3] && !studyTree(t)), conif = treesOnWalk.filter((t) => t[3]);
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
  const scoped = treesOnWalk.filter(studyTree);
  // Robarts St George entrance, fall.jpg (v16, v24). The small deciduous
  // tree stands between the doors and the blue sign, inside the sidewalk
  // row. The photo sets its relative size. Keep the summer foliage palette.
  const robartsSapling: Street['trees'][number] = [678.85,748.30,.63,0,3];
  if (!treesOnWalk.some(t => Math.hypot(t[0]-678.85,t[1]-748.30)<1.3)) {
    scoped.push(robartsSapling);
    treesOnWalk.push(robartsSapling); // the same trunk position for collision and lawn
  }
  // Low foliage above the existing narrow planted border. Reuse the limb
  // and leaf batches without additional draw calls or shrub colliders.
  const robartsBorder = new Set<Street['trees'][number]>();
  for(let j=0;j<13;j++){
    const plant: Street['trees'][number]=[678.22+.13*Math.sin(5*j),748.20-.29*j,.057+.011*Math.cos(2*j),0,j%3];
    robartsBorder.add(plant);
    scoped.push(plant);
  }
  for (let form = 0; form < 3; form++) {
    const trees = scoped.filter(([x,z]) => Math.abs(Math.round(x*13 + z*37)) % 3 === form);
    const parts = crownTemplate(form);
    const pose = (t: Street['trees'][number]): [number,number,number,number,number,number,number,number] => {
      if (t===robartsSapling) return [t[0],0,t[1],.72,1,.36,t[2],.36];
      if (robartsBorder.has(t)) return [t[0],.02,t[1],t[1]*5,1,.106,t[2],.102];
      const { height, width } = canopyScale(t);
      return [t[0], 0, t[1], t[0]*3.3+t[1], 1, width,height,width];
    };
    const wood = inst(parts.wood, bark, trees, pose, { shadow: true });
    const crown = inst(parts.leaves, leaves, trees, pose, { shadow: true, colors: t => GREENS[t[4] % 4] });
    if (wood) wood.name = 'Campus limbs ' + form;
    if (crown) { crown.name = 'Campus leaf sprays ' + form; crown.customDepthMaterial = leafDepth; }
  }
  group.add(buildCampusLawn(terrain, treesOnWalk));
  for (const t of treesOnWalk) post(t[0], t[1], 0.3 * t[2]);

  // ---- street lighting, day scene ----
  const metal = lam(0x4c5257);
  const fixture = lam(0xffffff, { vertexColors: true });
  type Pose = [number, number, number, number, number];
  const polePose = ([x, z, heading]: readonly [number, number, number, ...unknown[]]): Pose => [x, 0, z, heading, 1];
  // Untyped legacy records retain the roadway template.
  const clearLamps = st.lamps.filter(l => l[0] !== 1225.23 || l[1] !== 546.26 || l[3] !== "pedestrian");
  inst(roadwayLamp(), fixture, clearLamps.filter(l => l[3] !== 'pedestrian'), polePose, { shadow: true });
  inst(pedestrianLamp(), fixture, clearLamps.filter(l => l[3] === 'pedestrian' && !collegeRoadLampSite(l)), polePose, { shadow: true });
  inst(collegeRoadLantern(), fixture, clearLamps.filter(collegeRoadLampSite), polePose, { shadow: true });
  group.add(buildAlumniGates(walls),flemingForecourtFixtures());
  group.add(queensFences(walls,()=>0));
  for(const [x,a,b] of flemingSeats)walls.addPolyline([x-.29,a,x+.29,a,x+.29,b,x-.29,b],true);
  for(const [x,z] of flemingRacks)walls.add(x,z-.285,x,z+.285);
  for (const l of clearLamps) post(l[0], l[1], 0.15);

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
  const lenses=heads.flatMap(([x,y,z,face])=>signalOptics.map((optic,i)=>({
    pose:[x+Math.cos(face)*lensX,y+optic.y,z+Math.sin(face)*lensX,face,optic.radius] as Pose,
    ew:Math.abs(Math.cos(face))>=Math.abs(Math.sin(face)),optic,i
  })));
  const lights=inst(new THREE.CircleGeometry(1,16).rotateY(Math.PI/2),new THREE.MeshBasicMaterial(),
    lenses,l=>l.pose,{colors:l=>l.optic.off});
  let last=-1;
  group.userData.syncSignals=(time:number)=>{
    const key=phase(time,true)*3+phase(time,false);
    if(!lights||key===last)return;
    last=key;
    lenses.forEach(({ew,i,optic},j)=>lights.setColorAt(j,new THREE.Color(i===phase(time,ew)?optic.on:optic.off)));
    lights.instanceColor!.needsUpdate=true;
  };
  group.userData.syncSignals(0);
  for (const s of st.signals) post(s[0], s[1], 0.2);

  // ---- small furniture ----
  const wood = lam(0x7a5236), red = lam(0xb3241c), dark = lam(0x2f3a33);
  const benchGeo = merge([at(new THREE.BoxGeometry(1.7, 0.07, 0.45), 0, 0.45, 0), at(new THREE.BoxGeometry(1.7, 0.36, 0.06), 0, 0.78, -0.22)]);
  const benchLegs = merge([at(new THREE.BoxGeometry(0.06, 0.45, 0.45), -0.75, 0.22, 0), at(new THREE.BoxGeometry(0.06, 0.45, 0.45), 0.75, 0.22, 0)]);
  // Both seats and shelters open on local +Z. The baked heading denotes the desired front.
  const frontPose = ([x, z, heading]: [number, number, number]): Pose => [x, 0, z, heading - Math.PI / 2, 1];
  // The eastern Croft bench crosses the double doors after the terrace setback.
  const clearBenches=st.benches.filter(([x,z])=>!(x===824.83 && z===1027.66));
  inst(benchGeo, wood, clearBenches, frontPose);
  inst(benchLegs, metal, clearBenches, frontPose);
  const hydrantGeo = merge([at(new THREE.CylinderGeometry(0.13, 0.16, 0.62, 10), 0, 0.31, 0), at(new THREE.SphereGeometry(0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.62, 0), at(new THREE.BoxGeometry(0.46, 0.1, 0.1), 0, 0.42, 0)]);
  inst(hydrantGeo, red, st.hydrants, (h) => [h[0], 0, h[1], h[0], 1], { shadow: true });
  for (const h of st.hydrants) post(h[0], h[1], 0.2);
  // The baked College bin at the NE corner of Spadina sits in the
  // westbound cycle track. Omit its mesh and post until a base is verified.
  const clearBins = st.bins.filter(([x,z]) => x !== 417.18 || z !== 1426.1);
  inst(at(new THREE.CylinderGeometry(0.28, 0.25, 0.9, 10), 0, 0.45, 0), dark, clearBins, (b) => [b[0], 0, b[1], 0, 1]);
  for (const b of clearBins) post(b[0], b[1], 0.3);
  inst(at(new THREE.BoxGeometry(0.5, 1.15, 0.5), 0, 0.58, 0), red, st.postboxes, (p) => [p[0], 0, p[1], p[2], 1], { shadow: true });
  for (const p of st.postboxes) post(p[0], p[1], 0.35);
  const rackGeo = merge([at(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 6), 0, 0.47, 0), at(new THREE.TorusGeometry(0.24, 0.025, 6, 16), 0, 0.85, 0)]);
  inst(rackGeo, metal, st.racks, frontPose); // local XY ring plane runs along the curb
  group.add(buildBikeShareStations(walls,onBikes));
  group.add(buildTransitFixtures(walls));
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
