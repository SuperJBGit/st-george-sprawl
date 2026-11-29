import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { World } from '../world/types';
import { SegmentGrid } from '../world/SegmentGrid';
import { MaterialLib } from './kit/materials';
import { buildModels, geoTools, MODELS, replacedNames, viewPose, type View } from './kit/models';
import { buildMassing, type Massing } from './massing';
import { buildGroundWithCrossings } from './collegeCrossings';
import { buildRoads, type RoadMeshData } from './roads';
import { installNearGround } from './nearGround';
import { buildStreetscape, type Street } from './streetscape';
import { buildMcLennanCourtyard } from './mclennanCourtyard';
import { buildMcLennanCourtRail } from './mclennanCourtRail';
import { findZFights } from './kit/zfight';
import { aimSun, setupGraphics, upgradeMaterials } from './graphics';

/*
 * model.html - render the city (with hand-built models) from a reference photo's exact viewpoint.
 *   ?b=University%20College&v=0          use view 0 defined in that building's model file
 *   ?lat=..&lon=..&heading=..&pitch=..&fov=..&eye=..    Street View style camera
 *   ?cam=x,y,z&look=x,y,z&fov=..          game-coordinate camera
 *   &w=800&h=775                          canvas size (match the reference screenshot)
 *   &save=name.png                        POST the render to /__save (written to game/.renders/)
 * window.__harness.view(viewObject) / .save(name) for scripted use.
 */
const q = new URLSearchParams(location.search);
const W = +(q.get('w') ?? innerWidth), H = +(q.get('h') ?? innerHeight);
const label = document.getElementById('label')!;

const [world, massing, street, roadData]: [World, Massing, Street, RoadMeshData] = await Promise.all([
  fetch('world.json').then(r => r.json()), fetch('massing.json').then(r => r.json()),
  fetch('street.json').then(r => r.json()), fetch('road-mesh.json').then(r => r.json()),
]);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fb6cc);
scene.fog = new THREE.Fog(0x9fb6cc, 350, 2200);
const hemi = new THREE.HemisphereLight(0xdfe9f5, 0x6b6355, 1.4);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -220, right: 220, top: 220, bottom: -220, near: 10, far: 1200 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.4;
scene.add(sun, sun.target);
const gfx = setupGraphics(renderer, scene, hemi);
const env = gfx.env;
void RoomEnvironment;

const lib = new MaterialLib(renderer.capabilities.getMaxAnisotropy(), env);
const only = q.get('only') ?? undefined;
const terrain = buildGroundWithCrossings(world, street.crossings, roadData);
const roads = buildRoads(roadData, terrain);
scene.add(terrain, roads.group);
scene.add(buildMassing(massing, renderer.capabilities.getMaxAnisotropy(), replacedNames()));
scene.add(buildStreetscape(street, new SegmentGrid(8)));
scene.add(buildMcLennanCourtyard(world), buildMcLennanCourtRail());
scene.add(buildModels(world, massing, lib, only));
upgradeMaterials(scene);
const updateNearGround = installNearGround(terrain, roads.group);

const camera = new THREE.PerspectiveCamera(60, W / H, 0.2, 6000);
const geo = geoTools(world);

function view(v: View, width?: number, height?: number) {
  const fitted = width === undefined && height === undefined && !q.has('w') && !q.has('h') && v.imageSize;
  if (fitted) {
    const scale = Math.min(W / fitted[0], H / fitted[1]);
    width = Math.max(1, Math.round(fitted[0] * scale)); height = Math.max(1, Math.round(fitted[1] * scale));
  }
  width ??= W; height ??= H;
  renderer.domElement.style.margin = fitted ? 'auto' : '0';
  document.body.style.display = fitted ? 'grid' : 'block';
  const pose = viewPose(v, geo);
  if (!pose) return;
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) {
    throw new RangeError('Review image dimensions must be positive integers.');
  }
  if (renderer.domElement.width !== width || renderer.domElement.height !== height) {
    renderer.setSize(width, height);
    camera.aspect = width / height;
  }
  const { pos, look } = pose;
  if (v.earth) {
    camera.fov = v.earth.fov * 0.74;   // calibrated on Bahen: Earth "35y" ~ 26 deg vertical here
  } else {
    const hfov = ((v.fov ?? 75) * Math.PI) / 180;
    camera.fov = (2 * Math.atan(Math.tan(hfov / 2) / camera.aspect) * 180) / Math.PI;   // horizontal -> vertical
  }
  camera.updateProjectionMatrix();
  camera.position.copy(pos); camera.lookAt(look); camera.updateMatrixWorld();
  updateNearGround(camera.position, true);
  aimSun(sun, gfx.sunDir, look, 500);
  label.textContent = v.label;
  renderer.render(scene, camera);
}

async function save(name: string) {
  if (!import.meta.env.DEV) throw new Error('Saving renders requires the Vite dev server.');
  renderer.render(scene, camera);
  const blob: Blob = await new Promise((r) => renderer.domElement.toBlob((b) => r(b!), 'image/png'));
  const res = await fetch(`/__save?name=${encodeURIComponent(name)}`, { method: 'POST', body: blob });
  return (await res.json()).saved as string;
}

// initial view from the URL
const b = q.get('b');
let v: View | undefined;
if (b) v = MODELS.find((m) => m.name === b)?.views?.[+(q.get('v') ?? 0)];
if (!v) {
  if (q.get('cam')) v = { label: 'custom', cam: q.get('cam')!.split(',').map(Number) as [number, number, number], look: q.get('look')!.split(',').map(Number) as [number, number, number], fov: +(q.get('fov') ?? 60) };
  else if (q.get('lat')) v = { label: 'custom', lat: +q.get('lat')!, lon: +q.get('lon')!, heading: +(q.get('heading') ?? 0), pitch: +(q.get('pitch') ?? 0), fov: +(q.get('fov') ?? 75), eye: +(q.get('eye') ?? 2.5) };
}
view(v ?? { label: 'default', cam: [880, 30, 1150], look: [880, 10, 1040], fov: 60 });
const saveName = q.get('save');
if (saveName) {
  if (import.meta.env.DEV) {
    save(saveName).then((p) => { label.textContent += ` · saved ${p}`; (window as unknown as { __saved: string }).__saved = p; });
  } else {
    label.textContent += ' · Saving renders requires the Vite dev server.';
  }
}
function zfight(box?: [number, number, number, number, number, number], minArea = 0.02) {
  const b = box ? new THREE.Box3(new THREE.Vector3(box[0], box[1], box[2]), new THREE.Vector3(box[3], box[4], box[5])) : undefined;
  return findZFights(scene, { box: b, minArea }).slice(0, 40).map((z) => ({ ...z, area: +z.area.toFixed(2), at: z.at.map((v) => +v.toFixed(1)) }));
}
/** Four ordinary city views from true compass diagonals. Frame the City shell as
 * well as the authored mesh: an overlay can consist of just one wall. */
function overviewViews(name: string): View[] {
  const model=MODELS.find(m=>m.name===name), mesh=scene.getObjectByName(name);
  if (!model || !mesh) throw Error('Missing building for overview: '+name);
  const box=new THREE.Box3().setFromObject(mesh);
  const names=new Set([name,...(model.replaces??[])]);
  const point=new THREE.Vector3();
  function include(ring: number[], height: number) {
    for(let i=0;i<ring.length;i+=2) {
      box.expandByPoint(point.set(ring[i],0,ring[i+1]));
      box.expandByPoint(point.set(ring[i],height,ring[i+1]));
    }
  }
  for(const p of massing.parts) if(p.n && names.has(p.n)) include(p.r[0],p.h);
  for(const p of world.buildings) if(p.n && names.has(p.n)) include(p.r[0],0);
  if(box.isEmpty()) throw Error('Building has no geometry: '+name);
  const target=box.getCenter(new THREE.Vector3()), size: [number,number]=[840,580], hfov=48;
  const tanH=Math.tan(THREE.MathUtils.degToRad(hfov/2)), tanV=tanH*size[1]/size[0];
  const tilt=THREE.MathUtils.degToRad(28), corners: THREE.Vector3[]=[];
  for(const x of [box.min.x,box.max.x]) for(const y of [box.min.y,box.max.y]) {
    for(const z of [box.min.z,box.max.z]) corners.push(new THREE.Vector3(x,y,z).sub(target));
  }
  return ['NE','SE','SW','NW'].map((side,i)=>{
    const [dx,dz]=geo.dir(45+90*i);
    const back=new THREE.Vector3(dx*Math.cos(tilt),Math.sin(tilt),dz*Math.cos(tilt));
    const right=new THREE.Vector3(dz,0,-dx), up=new THREE.Vector3().crossVectors(back,right);
    const distance=Math.max(...corners.map(c=>c.dot(back)+1.07*Math.max(
      Math.abs(c.dot(right))/tanH,Math.abs(c.dot(up))/tanV)));
    return {label:'From '+side, cam:[target.x+dx*distance*Math.cos(tilt),target.y+distance*Math.sin(tilt),
      target.z+dz*distance*Math.cos(tilt)],look:target.toArray(),fov:hfov,imageSize:size};
  });
}
(window as unknown as { __harness: unknown }).__harness = { view, save, zfight, overviewViews, scene, camera, models: MODELS.map((m) => ({ name: m.name, views: m.views, facadeLabels: m.facades?.map(f => f.label) ?? [] })) };
