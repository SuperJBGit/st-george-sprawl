import * as THREE from 'three';
import type { World } from '../world/types';
import { MaterialLib } from './kit/materials';
import { buildModels, geoTools, MODELS, replacedNames, viewPose } from './kit/models';
import { buildMassing, type Massing } from './massing';
import { buildGroundWithCrossings } from './collegeCrossings';
import { buildRoads, type RoadMeshData } from './roads';
import { aimSun, setupGraphics, upgradeMaterials } from './graphics';
import type { Street } from './streetscape';
import { buildMcLennanCourtyard } from './mclennanCourtyard';
import { buildMcLennanCourtRail } from './mclennanCourtRail';

/*
 * coverage.html - top-down map of the campus: which facades are hand-modelled (coloured lines) and where
 * the reference cameras sit (arrows, or rings for vertical views). URL: ?x0=&z0=&x1=&z1=&px=<pixels per metre, default 2>&save=name.png
 * Default bounds: the models' footprints (facades + views) plus 150 m.
 * walk-log.json (public/) is [lat, lon, heading] for every Street View photo in map-pipeline/reference/walk/log.jsonl.
 */
const q = new URLSearchParams(location.search);
const [world, massing, street, roadData]: [World, Massing, Street, RoadMeshData] = await Promise.all([
  fetch('world.json').then(r => r.json()), fetch('massing.json').then(r => r.json()),
  fetch('street.json').then(r => r.json()), fetch('road-mesh.json').then(r => r.json()),
]);
const geo = geoTools(world);

// ---------- collect annotations ----------
type Marker = { x: number; z: number; dir?: [number, number]; kind: 'sv' | 'earth' | 'web' | 'walk'; model?: string };
const markers: Marker[] = [];
const verticalSlope = Math.tan(THREE.MathUtils.degToRad(1));
for (const m of MODELS) for (const v of m.views ?? []) {
  const pose = viewPose(v, geo);
  if (!pose) continue;
  const { pos, look } = pose;
  const dx = look.x - pos.x, dz = look.z - pos.z, horizontal = Math.hypot(dx, dz);
  // Keep the true camera footprint even for the 0.5° Bahen roof view. A ring conveys no plan bearing.
  const dir: Marker['dir'] = horizontal > Math.abs(look.y - pos.y) * verticalSlope ? [dx / horizontal, dz / horizontal] : undefined;
  markers.push({ x: pos.x, z: pos.z, dir, kind: v.earth ? 'earth' : v.cam && v.look ? 'web' : 'sv', model: m.name });
}
try {
  const log: [number, number, number][] = await (await fetch('walk-log.json')).json();
  for (const [lat, lon, h] of log) { const [x, z] = geo.toGame(lat, lon); markers.push({ x, z, dir: geo.dir(h), kind: 'walk' }); }
} catch { /* log unavailable */ }

// ---------- bounds ----------
let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity;
const grow = (x: number, z: number) => { bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); bz0 = Math.min(bz0, z); bz1 = Math.max(bz1, z); };
for (const m of MODELS) for (const f of m.facades ?? []) { grow(...f.a); grow(...f.b); }
for (const marker of markers) if (marker.model) grow(marker.x, marker.z);
if (!isFinite(bx0)) { bx0 = 600; bx1 = 700; bz0 = 1250; bz1 = 1350; }
const M = 150;
const X0 = +(q.get('x0') ?? bx0 - M), Z0 = +(q.get('z0') ?? bz0 - M), X1 = +(q.get('x1') ?? bx1 + M), Z1 = +(q.get('z1') ?? bz1 + M);
const PX = +(q.get('px') ?? 2);          // pixels per metre (default 2 = 0.5 m per pixel)
const W = Math.round((X1 - X0) * PX), H = Math.round((Z1 - Z0) * PX);

// ---------- scene (as harness.ts) ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fb6cc);
const hemi = new THREE.HemisphereLight(0xdfe9f5, 0x6b6355, 1.4);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
const half = Math.max(X1 - X0, Z1 - Z0) / 2 + 50;
Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 10, far: 1200 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.4;
scene.add(sun, sun.target);
const gfx = setupGraphics(renderer, scene, hemi);
const lib = new MaterialLib(renderer.capabilities.getMaxAnisotropy(), gfx.env);
const terrain = buildGroundWithCrossings(world, street.crossings, roadData);
scene.add(terrain, buildRoads(roadData, terrain).group);
scene.add(buildMassing(massing, renderer.capabilities.getMaxAnisotropy(), replacedNames()));
scene.add(buildModels(world, massing, lib));
scene.add(buildMcLennanCourtyard(world), buildMcLennanCourtRail());
upgradeMaterials(scene);

const cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
// camera looks down; up = -Z so screen-right = +x and screen-down = +z (matches the 2D overlay)
const cam = new THREE.OrthographicCamera(-(X1 - X0) / 2, (X1 - X0) / 2, (Z1 - Z0) / 2, -(Z1 - Z0) / 2, 1, 2000);
cam.up.set(0, 0, -1);
cam.position.set(cx, 800, cz); cam.lookAt(cx, 0, cz); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
aimSun(sun, gfx.sunDir, new THREE.Vector3(cx, 0, cz), 500);
renderer.render(scene, cam);

// ---------- 2D overlay ----------
const out = document.createElement('canvas'); out.width = W; out.height = H;
const g = out.getContext('2d')!;
g.drawImage(renderer.domElement, 0, 0);
const sx = (x: number) => (x - X0) * PX, sz = (z: number) => (z - Z0) * PX;
const PALETTE = ['#e6194b', '#f58231', '#ffe119', '#3cb44b', '#42d4f4', '#4363d8', '#911eb4', '#f032e6', '#9a6324'];
const colour = new Map<string, string>(); MODELS.forEach((m, i) => colour.set(m.name, PALETTE[i % PALETTE.length]));
const SV = '#00e5ff', EARTH = '#ffd400', WEB = '#ff5cf0', WALK = 'rgba(70,70,70,0.75)';
const text = (s: string, x: number, y: number, size = 13, col = '#fff') => {
  g.font = `bold ${size}px system-ui, sans-serif`; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y);
};
const verticalRing = (x: number, y: number, col: string) => {
  g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2);
  g.strokeStyle = '#222'; g.lineWidth = 4; g.stroke();
  g.strokeStyle = col; g.lineWidth = 2; g.stroke();
};
const drawMarker = (a: Marker, col: string, len: number, wd: number) => {
  const x = sx(a.x), y = sz(a.z);
  if (!a.dir) { verticalRing(x, y, col); return; }
  const [dx, dz] = a.dir, ex = x + dx * len, ey = y + dz * len, nx = -dz, nz = dx;
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = wd;
  g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke();
  g.beginPath(); g.moveTo(ex + dx * wd * 2.5, ey + dz * wd * 2.5); g.lineTo(ex + nx * wd * 1.6, ey + nz * wd * 1.6); g.lineTo(ex - nx * wd * 1.6, ey - nz * wd * 1.6); g.fill();
  g.beginPath(); g.arc(x, y, wd * 1.2, 0, 7); g.fill();
};
for (const a of markers) if (a.kind === 'walk') drawMarker(a, WALK, 14, 1.5);
for (const a of markers) if (a.model) drawMarker(a, a.kind === 'sv' ? SV : a.kind === 'earth' ? EARTH : WEB, 26, 2.5);
g.lineCap = 'round';
for (const m of MODELS) {
  const col = colour.get(m.name)!;
  let mx = 0, minZ = Infinity, n = 0;
  const labels = new Map<string, [number, number]>();
  for (const f of m.facades ?? []) {
    g.strokeStyle = 'rgba(0,0,0,0.8)'; g.lineWidth = 9; g.beginPath(); g.moveTo(sx(f.a[0]), sz(f.a[1])); g.lineTo(sx(f.b[0]), sz(f.b[1])); g.stroke();
    g.strokeStyle = col; g.lineWidth = 5; g.stroke();
    mx += f.a[0] + f.b[0]; minZ = Math.min(minZ, f.a[1], f.b[1]); n += 2;
    // A stepped facade can have several wall segments sharing one label and photo count.
    const caption = `${f.label} (${f.photos})`;
    if (!labels.has(caption)) labels.set(caption, [sx((f.a[0] + f.b[0]) / 2) + 6, sz((f.a[1] + f.b[1]) / 2) - 6]);
  }
  for (const [caption, [x, y]] of labels) text(caption, x, y, 11);
  if (n) { const nm = m.name.replace(/ for .*$/, ''); text(nm, sx(mx / n) - nm.length * 4.5, sz(minZ) - 40, 18, col); }
}
// legend
const lines: [string, string][] = [['Modelled facade (one colour per building)', '#e6194b'], ['Street View photo used by a model', SV], ['Google Earth view', EARTH], ['Photo with estimated camera', WEB], ['Street View photo walked (all)', '#555']];
g.fillStyle = 'rgba(20,20,20,0.85)'; g.fillRect(10, 10, 330, 28 + (lines.length + 1) * 22);
text('Coverage legend', 20, 30, 14);
lines.forEach(([t, c], i) => { g.fillStyle = c; g.fillRect(20, 42 + i * 22, 22, 8); text(t, 50, 51 + i * 22, 12); });
verticalRing(31, 46 + lines.length * 22, '#fff');
text('Camera within 1° of vertical', 50, 51 + lines.length * 22, 12);

document.body.appendChild(out);
if (import.meta.env.DEV) {
  const name = q.get('save') ?? 'coverage_map.png';
  const blob: Blob = await new Promise((r) => out.toBlob((b) => r(b!), 'image/png'));
  const res = await fetch(`/__save?name=${encodeURIComponent(name)}`, { method: 'POST', body: blob });
  (window as unknown as { __saved: string }).__saved = (await res.json()).saved;
}
