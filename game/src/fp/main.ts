import {sameLevel,type Surroundings} from './trainContact';
import {makeTraffic} from './traffic';
import { burwashGateCuts } from './buildings/burwash-hall.model';
import {campusData,currentQuality,paintStep,stage} from './launchProgress';
import { masseyWalls } from './masseyCourt';
import { lawsonGroundRing, lawsonWalkingHeight } from './lawsonSite';
import { addKeystonePorchWalls, keystoneWalkHeight } from './keystoneEntry';
import { addCawthraEntryWalls, cawthraStepHeight } from './cawthraEntry';
import { addMowatGardenWalls, mowatWalkHeight } from './mowatEntry';
import { addShoulderStairWalls, shoulderWalkingHeight } from './sandfordShoulderStair';
import { addUrbanStudiesWalls } from './urbanStudiesEntry';
import { addFlavelleWalls, flavelleFloor } from './flavellePorches';
import { addFieldsWalls, fieldsWalkHeight } from './fieldsEntry';
import { addGraduateWalkWalls, graduateWalkHeight } from './graduateCourt';
import { addJackmanEntryWalls } from './jackmanEntry';
import { addBaileyEntryWalls, baileyEntryHeight } from './baileyHouseEntry';
import { addRotmanForecourtWalls } from './rotmanForecourt';
import { towerPassage } from './towerPassage';
import { addTrinityWalls, isTrinityGatewayPart } from './trinityGateway';
import { campusVisits } from './campusVisits';
import { campusParkingRamps } from './parkingLocations';
import { addParkingWalls } from './parkingRamps';
import { sidneySmithWalkingHeight } from './sidneySmithStairs';
import { addRobartsStairWalls, robartsStairCarBarrier, robartsStairHeight } from './robartsHarbordStair';
import { hartCircleWalkingHeight, hartHouseQuad, isHartQuadPart } from './hartHouseQuad';
import { addGalbraithEdge, galbraithWalkingHeight, isGalbraithWestEdge } from "./galbraithCourt";
import { addWilsonPassageWalls, isWilsonPassagePart, makeWilsonCarBarrier, wilsonWalkingHeight } from './wilsonPassage';
import * as THREE from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TilesRenderer } from '3d-tiles-renderer';
import { GLTFExtensionsPlugin, GoogleCloudAuthPlugin, ReorientationPlugin, TileCompressionPlugin, UnloadTilesPlugin } from '3d-tiles-renderer/plugins';
import { OV_PPM } from '../constants';
import { Car, type DriveInput } from '../entities/Car';
import { carExit, nearbyCar } from '../entities/vehicleAccess';
import { cameraBelowDeck, overpassWalls } from './wellesleyOverpass';
import { Player } from '../entities/Player';
import { carVsCar, carVsWalls, playerVsCar, playerVsWalls } from '../entities/physics';
import { MapPainter } from '../world/MapPainter';
import { makeStyles } from '../world/palette';
import { addMusicBridgeRails } from './musicBridge';
import { SegmentGrid } from '../world/SegmentGrid';
import { type World } from '../world/types';
import { createNearbyBuildingLookup } from '../world/nearbyBuilding';
import { buildBlocks } from './blocks';
import { AdaptivePixelRatio } from './adaptivePixelRatio';
import { CarAudio } from './audio';
import { Fleet } from './fleet';
import { makeStreetcars } from './streetcars';
import { buildSpadinaApproach } from './spadinaApproach';
import type { BikeRental } from './bikeRental';
import { buildStreetscape, type Street } from './streetscape';
import { buildMcLennanCourtyard } from './mclennanCourtyard';
import { buildMcLennanCourtRail } from './mclennanCourtRail';
import { MaterialLib } from './kit/materials';
import { buildModels, replacedNames } from './kit/models';
import { aimSun, setupGraphics, upgradeMaterials } from './graphics';
import { buildMassing, romGroundProfile, type Massing } from './massing';
import { bancroftContact, addBancroftFixtures } from './bancroftContact';
import { buildGroundWithCrossings } from './collegeCrossings';
import { buildRoads, type RoadMeshData } from './roads';
import { installNearGround } from './nearGround';

/*
 * First-person / chase-cam 3D version. Game coordinates match the 2D game: X = gx (m), Z = gy (m),
 * Y = up. Physics stays 2D on the ground plane (same Car/Player code); height comes from the ground.
 * Visuals: Google Photorealistic 3D Tiles (needs a key) or extruded OSM blocks.
 */

const STEP = 1 / 120;
const EYE = 1.7;
const KEY_STORE = 'sgs.googleKey';
const $ = (id: string) => document.getElementById(id)!;

stage(1,'Loading the campus map…');
const world=await campusData<World>('world.json','the campus map');
await paintStep(2,'Preparing graphics and walkable boundaries…');
const styles = makeStyles(world);

// ---------- collision + lookup (same as 2D) ----------
let walls = new SegmentGrid(8);
let musicBridgeCarBarrier: SegmentGrid | undefined;
let wilsonCarBarrier:ReturnType<typeof makeWilsonCarBarrier>|undefined;
for (const b of world.buildings) if (b.s !== 0) for (const r of b.r) walls.addPolyline(r, true);
walls.addPolyline([0, 0, world.w, 0, world.w, world.h, 0, world.h], true);
walls.finalize();
let extraAttribution = '';
let camWalls = walls;   // buildings only (the camera may pass trees and poles)
const roadNames = new SegmentGrid(16);
world.roads.forEach((r, i) => { if (r.n) roadNames.addPolyline(r.p, false, i); });
roadNames.finalize();
const nearbyBuilding = createNearbyBuildingLookup(world.buildings);

// ---------- three.js ----------
const canvas = $('view') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, logarithmicDepthBuffer: true });
const displayRatio=()=>currentQuality()==='performance'?Math.min(.85,devicePixelRatio):devicePixelRatio;
const resolution = new AdaptivePixelRatio(displayRatio());
resolution.setDisplayRatio(displayRatio());
renderer.setDrawingBufferSize(innerWidth, innerHeight, resolution.ratio);
renderer.shadowMap.enabled = currentQuality()==='balanced';
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fb6cc);
scene.fog = new THREE.Fog(0x9fb6cc, 350, 2200);
const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.25, 8000);
const hemi = new THREE.HemisphereLight(0xdfe9f5, 0x6b6355, 1.4);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(-300, 500, -600);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 10, far: 1200 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.4;
scene.add(sun, sun.target);
// soft reflections for car paint and glass only (not the ground or buildings)
const gfx = setupGraphics(renderer, scene, hemi);
const envMap = gfx.env;   // sky reflections on paint and glass
const shadowRight = new THREE.Vector3().crossVectors(sun.shadow.camera.up, gfx.sunDir).normalize();
const shadowUp = new THREE.Vector3().crossVectors(gfx.sunDir, shadowRight);
const shadowTarget = new THREE.Vector3();
const shadowTexel = (sun.shadow.camera.right - sun.shadow.camera.left) / sun.shadow.mapSize.x;
void RoomEnvironment;
addEventListener('resize', () => {
  resolution.setDisplayRatio(displayRatio());
  resolution.resetTiming();
  renderer.setDrawingBufferSize(innerWidth, innerHeight, resolution.ratio);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});

// ---------- entities ----------
// Named City-mode starts are on mapped public walks. The normal start is beside the car.
const places = new Map(campusVisits.map(visit => [visit.place, visit]));
const params = new URLSearchParams(location.search);
const visit = params.get('mode') === 'city' ? places.get(params.get('place') ?? '') : undefined;
const startPoint = visit ?? world.spawn;
const player = new Player(startPoint.x, startPoint.y);
const cars = world.cars.map((c) => new Car(c.x, c.y, c.h, c.c));
const traffic=params.get("mode")==="city"?makeTraffic(world,cars):undefined;
if (visit?.car) {
  const [x, z, heading] = visit.car;
  cars.push(new Car(x, z, heading, 3));
}
const carY = new Float32Array(cars.length);
const fleet = new Fleet(cars);
fleet.setEnvMap(envMap, 0.5);
scene.add(fleet.group);
const audio = new CarAudio();
let driving: Car | null = null;
let exitBlockedUntil = 0;
let yaw = visit?.heading ?? -Math.PI / 2, pitch = visit?.pitch ?? -0.05;      // look direction (game heading convention)
let camMode: 'cockpit' | 'chase' = 'chase';
let groundY = 0;                            // ground height under the player / driven car
let roadHeight: ((x: number, z: number, near?: number) => number) | undefined;
let updateNearGround: ReturnType<typeof installNearGround> | undefined;
let camYawOff = 0, camPitchOff = 0, lastMouse = 0, shake = 0;

// ---------- visuals: Google tiles or OSM blocks ----------
let tiles: TilesRenderer | null = null;
const geoRoot = new THREE.Group();
let groundOffset: number | null = null;     // tiles are ellipsoid-relative; shift so street level ~ 0
scene.add(geoRoot);
const ray = new THREE.Raycaster();
const DOWN = new THREE.Vector3(0, -1, 0);

function startGoogle(key: string) {
  const g = world.geo;
  // tiles frame after reorientation: X west, Y up, Z north. Map into game X/Z.
  const c = Math.cos(g.theta), s = Math.sin(g.theta);
  geoRoot.matrixAutoUpdate = false;
  const setRoot = (off: number) => {
    geoRoot.matrix.set(-c, 0, -s, -g.x0, 0, 1, 0, -off, s, 0, -c, -g.y0, 0, 0, 0, 1);
    geoRoot.matrixWorldNeedsUpdate = true;
  };
  setRoot(0);
  tiles = new TilesRenderer();
  tiles.registerPlugin(new GoogleCloudAuthPlugin({ apiToken: key, autoRefreshToken: true }));
  tiles.registerPlugin(new GLTFExtensionsPlugin({ dracoLoader: new DRACOLoader().setDecoderPath('draco/') }));
  tiles.registerPlugin(new TileCompressionPlugin());
  tiles.registerPlugin(new UnloadTilesPlugin());
  tiles.registerPlugin(new ReorientationPlugin({ lat: g.lat0 * THREE.MathUtils.DEG2RAD, lon: g.lon0 * THREE.MathUtils.DEG2RAD, height: 0, recenter: true }));
  tiles.errorTarget = 12; // sharper than the default; street level needs detail
  tiles.setCamera(camera);
  tiles.setResolutionFromRenderer(camera, renderer);
  geoRoot.add(tiles.group);
  (tiles as unknown as { addEventListener(t: string, f: (e: { error?: Error }) => void): void }).addEventListener('load-error', (e) => {
    $('attrib').textContent = `Google tiles failed to load: ${e.error?.message ?? 'check the key has Map Tiles API enabled'}`;
  });
  (window as unknown as { __setRoot: typeof setRoot }).__setRoot = setRoot;
  geoRootSetter = setRoot;
}
let geoRootSetter: ((off: number) => void) | null = null;

function startBlocks() {
  geoRoot.add(buildBlocks(world));
  groundOffset = 0;
}

/** Free mode: City of Toronto 3D Massing with procedural facades; its footprints become the walls. */
let bikeRental: BikeRental | undefined;
let syncSignals: ((time:number)=>void)|undefined;
let movingStreetcars: ReturnType<typeof makeStreetcars> | undefined;
async function startCity() {
  let complete=0;
  async function layer<T>(file:string,label:string) {
    const data=await campusData<T>(file,label);
    complete++;
    stage(3+complete/4,'Loaded '+complete+' of 3 City data files');
    return data;
  }
  await paintStep(3,'Loading buildings, streets and road heights…');
  const [m,st,roadData]=await Promise.all([
    layer<Massing>('massing.json','building massing'),layer<Street>('street.json','street fixtures'),
    layer<RoadMeshData>('road-mesh.json','road heights'),
  ]);
  await paintStep(4,'Building terrain and roads…');
  const terrain = buildGroundWithCrossings(world, st.crossings, roadData);
  const roads = buildRoads(roadData, terrain);
  roadHeight = roads.heightAt;
  geoRoot.add(terrain, roads.group);
  movingStreetcars=makeStreetcars(world,roads.heightAt);
  geoRoot.add(movingStreetcars.group);
  cars.forEach((car, i) => { carY[i] = roads.heightAt(car.x, car.y); });
  groundY = roads.heightAt(player.x, player.y);
  await paintStep(5,'Placing campus buildings…');
  geoRoot.add(buildMassing(m, renderer.capabilities.getMaxAnisotropy(), replacedNames()));
  geoRoot.add(buildModels(world, m, new MaterialLib(renderer.capabilities.getMaxAnisotropy(), envMap)));
  const g = new SegmentGrid(8);
  addParkingWalls(g,campusParkingRamps);
  addRobartsStairWalls(g);
  const arcade = replacedNames().has("Soldiers' Tower west arcade") ? m.parts[177] : undefined;
  const arcadeWalls = (walls:SegmentGrid) => {
  for (const ring of [[916.56,961.66,916.41,949.63,918.87,948.31,921.62,948.31,921.62,949.1,918.69,949.1,918.69,960.7,920.9,960.7,920.9,961.3,919.6,961.3,919.6,962.2,918.56,962.2,918.56,961.66],
    [923.88,948.3,926.5,948.3,926.5,949.1,923.88,949.1],[918.56,965.5,919.6,965.5,919.6,966.3,918.56,966.3]]) walls.addPolyline(ring,true);
  for (const z of [952.95,956.75]) walls.addPolyline([920.4,z-.24,920.94,z-.24,920.94,z+.24,920.4,z+.24],true);
  };
  addMowatGardenWalls(g);
  addShoulderStairWalls(g);
  if (replacedNames().has('Edward Johnson Building')) musicBridgeCarBarrier = addMusicBridgeRails(g);
  const detailedBancroft = replacedNames().has('Bancroft Hall');
  const contactParts = m.parts.map(p => romGroundProfile(detailedBancroft ? bancroftContact(p) : p));
  if (detailedBancroft) addBancroftFixtures(g);
  for (const p of contactParts) if (p.h > 2) {
    if (p.n === 'School of Continuing Studies' && p.r[0][0] === 642.69 && p.h === 12.48) {
      g.addPolyline([642.69,508.63,642.67,499.60,682.64,499.59,682.64,507.51,
        679.91,507.51,679.91,510.25,681.18,510.25,681.18,510.64,671.29,510.64,671.27,508.62],true);
      continue;
    }
    if (p === arcade && !p.n && p.h === 8.75 && p.r[0][0] === 916.56 && p.r[0][1] === 961.66) { arcadeWalls(g); continue; }
    // Walk under the UTS auditorium up to the recessed library glazing.
    if (p.n === 'University of Toronto Schools' && p.h === 20.2 && p.r[0][0] === 493.31 && p.r[0][16] === 518.63) {
      g.addPolyline([...p.r[0].slice(0,18),514.55,488.97,514.55,510.66,501.66,510.66,501.66,515.75,493.31,515.75],true);
      continue;
    }
    if (p.n === 'Oak House') {
      if (p.r[0][0] === 358.28) g.addPolyline([331.1,610.5,364.3,610.6,364.3,638.8,
        360.18,638.8,360.18,645,364.6,645,364.6,652.7,348.6,652.7,348.6,655.7,331,655.7],true);
      continue;
    }
    if (isHartQuadPart(p)) g.addPolyline(hartHouseQuad,true);
    if (addKeystonePorchWalls(g,p)) continue;
    if (addCawthraEntryWalls(g,p)) continue;
    if (addGraduateWalkWalls(g,p)) continue;
    if (addUrbanStudiesWalls(g,p)) continue;
    if (addFlavelleWalls(g,p)) continue;
    if (addFieldsWalls(g,p)) continue;
    if (addJackmanEntryWalls(g,p)) continue;
    if (addBaileyEntryWalls(g,p)) continue;
    if (addRotmanForecourtWalls(g,p)) continue;
    const gateCuts=burwashGateCuts(p);
    if (gateCuts) {
      for (const r of gateCuts) for(let i=0;i<r.length;i+=2){
        const j=(i+2)%r.length;
        g.add(r[i],r[i+1],r[j],r[j+1]);
      }
      if (p.h===19.61) for(const x of [1351.56,1357.16]) for(const z of [677.22,683.34]){
        const a=x+.69,b=z+1.86;
        g.add(x,z,a,z);g.add(a,z,a,b);g.add(a,b,x,b);g.add(x,b,x,z);
      }
      continue;
    }
    if (p.n === 'Massey College') masseyWalls(g,p);
    else if (towerPassage(g,p)) continue;
    else if (isTrinityGatewayPart(p)) addTrinityWalls(g,p);
    else if (isWilsonPassagePart(p)) addWilsonPassageWalls(g,p);
    else if (p.n === 'Galbraith Building') {
      const r=p.r[0];
      for(let i=0;i<r.length;i+=2){
        const j=(i+2)%r.length;
        if(isGalbraithWestEdge(p,r,i)) addGalbraithEdge(g,r,i);
        else g.add(r[i],r[i+1],r[j],r[j+1]);
      }
    }
    else g.addPolyline(p.r[0], true);
  }
  wilsonCarBarrier=makeWilsonCarBarrier(m.parts);
  const cw = new SegmentGrid(8);
  addParkingWalls(cw,campusParkingRamps);
  for (const p of contactParts) if (p.h > 4) {
    if (p === arcade && !p.n && p.h === 8.75 && p.r[0][0] === 916.56 && p.r[0][1] === 961.66) { arcadeWalls(cw); continue; }
    if (addFieldsWalls(cw,p)) continue;
    const cuts=burwashGateCuts(p);
    if (cuts) {
      for(const ring of cuts)cw.addPolyline(ring,true);
      continue;
    }
    if (isHartQuadPart(p)) cw.addPolyline(hartHouseQuad,true);
    if (p.n === 'Massey College') masseyWalls(cw,p);
    else if (towerPassage(cw,p)) continue;
    else if (isTrinityGatewayPart(p)) addTrinityWalls(cw,p);
    else cw.addPolyline(p.r[0],true);
  }
  cw.addPolyline(lawsonGroundRing,true);
  cw.finalize();
  camWalls = cw;
  await paintStep(6,'Placing trees, lights and transit…');
  const fixtures = buildStreetscape(st, g, terrain, rental => { bikeRental=rental; geoRoot.add(rental.mesh); });
  syncSignals=fixtures.userData.syncSignals;
  geoRoot.add(fixtures, buildSpadinaApproach(world, st, fixtures, roads.heightAt));   // trees, lamps, signals... (solid ones join the walls)
  geoRoot.add(buildMcLennanCourtyard(world), buildMcLennanCourtRail(g));
  await paintStep(7,'Preparing street materials…');
  upgradeMaterials(geoRoot);
  updateNearGround = installNearGround(terrain, roads.group, renderer, world);
  g.addPolyline(lawsonGroundRing,true);
  g.addPolyline([0, 0, world.w, 0, world.w, world.h, 0, world.h], true);
  g.finalize();
  walls = g;
  extraAttribution = m.attribution;
  groundOffset = 0;
}

/** Highest ground hit at (x,z) no more than `maxStep` above `near`; null if nothing loaded there yet. */
function groundAt(x: number, z: number, near: number, maxStep = 1.2): number | null {
  if (!tiles) return roadHeight?.(x, z, near) ?? 0;
  ray.set(new THREE.Vector3(x, near + 80, z), DOWN);
  ray.far = 400;
  const hits = ray.intersectObject(geoRoot, true);
  let best: number | null = null;
  for (const h of hits) {
    const y = h.point.y;
    if (y <= near + maxStep && (best === null || y > best)) best = y;
  }
  if (best === null && hits.length) best = hits[hits.length - 1].point.y; // fall back to the lowest surface
  return best;
}

// ---------- input ----------
const keys = new Set<string>();
const pressed = new Set<string>();
function releaseControls() { keys.clear(); pressed.clear(); resolution.resetTiming(); }
window.addEventListener('campus-settings-open',releaseControls);
document.addEventListener('visibilitychange', releaseControls);
addEventListener('blur', releaseControls);
addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || ($('settings') as HTMLDialogElement).open || $('start').style.display !== 'none') return;
  audio.unlock();
  if (!e.repeat && !keys.has(e.code)) pressed.add(e.code);
  keys.add(e.code);
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', (e) => keys.delete(e.code));
canvas.addEventListener('click', () => {
  audio.unlock();
  if (document.pointerLockElement !== canvas) {
    try { Promise.resolve(canvas.requestPointerLock() as unknown).catch(() => {}); } catch { /* not allowed in this frame */ }
  }
});
addEventListener('mousemove', (e) => {
  if (document.pointerLockElement !== canvas) return;
  if (driving || bikeRental?.mounted) {   // look around the car; eases back behind it when you stop moving the mouse
    camYawOff = THREE.MathUtils.clamp(camYawOff + e.movementX * 0.003, -Math.PI, Math.PI);
    camPitchOff = THREE.MathUtils.clamp(camPitchOff - e.movementY * 0.002, -0.3, 0.6);
    lastMouse = performance.now();
    return;
  }
  yaw += e.movementX * 0.0022;
  pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.0022, -1.4, 1.4);
});
const down = (...c: string[]) => c.some((k) => keys.has(k));
const hit = (c: string) => pressed.has(c);

function nearestCar(): Car | null {
  const barrier = roadHeight && overpassWalls(player.x,player.y,groundY);
  const reachable = barrier ? cars.filter((_,i) => Math.abs(carY[i]-groundY)<2) : cars;
  return nearbyCar(player, traffic?reachable.filter(c=>!traffic.moving.has(c)):reachable, walls, 2.4, barrier);
}

function bikeBarrier() { return roadHeight ? overpassWalls(player.x,player.y,groundY) : undefined; }

function interact() {
  if (!driving && bikeRental?.interact(player,walls,bikeBarrier())) {
    yaw=bikeRental.heading; pitch=-.11; camYawOff=camPitchOff=0; return;
  }
  toggleCar();
}

function toggleCar() {
  if (bikeRental?.mounted) return;
  if (!driving) {
    const car = nearestCar();
    if (!car) return;
    driving = car; car.driven = true; car.awake = true;
    player.vx = player.vy = player.stun = 0;
    exitBlockedUntil = 0;
    yaw = car.h; pitch = -0.05; camYawOff = camPitchOff = 0;
    fleet.setHero(car, scene);
    camPos.set(car.x - Math.cos(car.h) * 7, groundY + 2.6, car.y - Math.sin(car.h) * 7);
    return;
  }
  const car = driving;
  const barrier = roadHeight && overpassWalls(car.x,car.y,groundY);
  const level = barrier ? cars.filter((_,i) => Math.abs(carY[i]-groundY)<2) : cars;
  const spot = carExit(car, level, walls, barrier);
  if (!spot) { exitBlockedUntil = performance.now() + 1800; return; }
  [player.x, player.y] = spot;
  if (car.speed > 6) { player.vx = car.vx * 0.6; player.vy = car.vy * 0.6; player.stun = 0.9; }
  yaw = car.h;
  car.driven = false; driving = null;
  fleet.setHero(null, scene);
}

// ---------- HUD ----------
const overview = document.createElement('canvas');
overview.width = Math.ceil(world.w * OV_PPM); overview.height = Math.ceil(world.h * OV_PPM);
new MapPainter(world, styles).paint(overview.getContext('2d')!, 0, 0, world.w, world.h, OV_PPM, false);
const mini = ($('mini') as HTMLCanvasElement).getContext('2d')!;
let helpUntil = performance.now() + 15000;

function hud(frame: number) {
  const f = driving ?? player;
  const riding=bikeRental?.mounted;
  const heading = driving ? driving.h : riding ? bikeRental!.heading : yaw;
  $('speed').textContent = driving ? `${Math.round(Math.abs(driving.forward) * 3.6)}` : riding ? String(Math.round(bikeRental!.speed*3.6)) : '';
  $('unit').style.display = driving || riding ? '' : 'none';
  const pr = driving && performance.now() < exitBlockedUntil ? 'Move the car to get out'
    : driving ? (driving.speed > 6 ? 'E  Bail out' : 'E  Get out') : bikeRental?.prompt(player,walls,bikeBarrier()) || (nearestCar() ? 'E  Get in' : '');
  $('prompt').textContent = pr; $('prompt').style.display = pr ? '' : 'none';
  $('help').style.display = performance.now() < helpUntil ? '' : 'none';
  $('cross').style.display = driving ? 'none' : '';
  if (frame % 10 === 0) {
    const building = nearbyBuilding(f.x, f.y);
    const ri = roadNames.nearestTag(f.x, f.y, 30);
    const street = ri >= 0 ? world.roads[ri].n ?? '' : '';
    $('loc').textContent = building || street;
    $('street').textContent = building ? street : '';
    if (tiles) {
      const parts = tiles.getAttributions().filter((a) => a.type === 'string').map((a) => String(a.value));
      $('attrib').textContent = ['Google', ...parts, world.attribution].join(' · ');
    } else $('attrib').textContent = [world.attribution, extraAttribution].filter(Boolean).join(' · ');
  }
  // minimap, rotated so "up" is where you're facing
  const S = 190, span = (driving ? 500 : 300) * OV_PPM;
  mini.save();
  mini.fillStyle = '#2a2c31'; mini.fillRect(0, 0, S, S);
  mini.translate(S / 2, S / 2);
  mini.rotate(-heading - Math.PI / 2);
  const k = S / span;
  mini.scale(k, k);
  mini.drawImage(overview, -f.x * OV_PPM, -f.y * OV_PPM);
  mini.restore();
  mini.beginPath(); mini.moveTo(S / 2, S / 2 - 9); mini.lineTo(S / 2 + 6, S / 2 + 6); mini.lineTo(S / 2, S / 2 + 2); mini.lineTo(S / 2 - 6, S / 2 + 6); mini.closePath();
  mini.fillStyle = '#ffd23f'; mini.fill(); mini.strokeStyle = '#1a1a1a'; mini.lineWidth = 2; mini.stroke();
}

// ---------- loop ----------
let acc = 0, frame = 0, last = performance.now();
const camPos = new THREE.Vector3(player.x, EYE, player.y);
const lookTmp = new THREE.Vector3();

function tick(now: number) {
  if (!document.hidden && document.hasFocus()) {
    // Moving between displays can change DPR even when the CSS viewport keeps its size.
    resolution.setDisplayRatio(displayRatio());
    const ratio = resolution.sample(now);
    if (ratio !== renderer.getPixelRatio()) renderer.setPixelRatio(ratio);
  }
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now; frame++;

  if (hit('KeyE')) interact();
  if (hit('KeyC')) camMode = camMode === 'chase' ? 'cockpit' : 'chase';
  if (hit('KeyH')) helpUntil = performance.now() < helpUntil ? 0 : Infinity;
  if (hit('KeyM')) audio.toggleMute();
  if (hit('KeyR')) {
    bikeRental?.reset();
    if (driving) { driving.driven = false; driving = null; fleet.setHero(null, scene); }
    player.x = startPoint.x; player.y = startPoint.y; player.vx = player.vy = player.stun = 0;
    if (visit) { yaw = visit.heading; pitch = visit.pitch; }
    if (visit?.car) {
      const demo = cars[cars.length - 1];
      const [x, z, heading] = visit.car;
      Object.assign(demo, new Car(x, z, heading, demo.color), {halfLength:demo.halfLength,halfWidth:demo.halfWidth});
      carY[cars.length - 1] = roadHeight?.(x, z, 0) ?? 0;
      fleet.update(carY, false);
    }
  }
  pressed.clear();

  // tiles: settle the ground offset once street-level geometry has loaded under the spawn
  if (tiles && groundOffset === null && frame % 15 === 0) {
    const y = groundAt(player.x, player.y, 400, 1000);
    if (y !== null) { groundOffset = y; geoRootSetter!(y); geoRoot.updateMatrixWorld(true); groundY = 0; }
  }
  const ready = groundOffset !== null;

  const up = down('KeyW', 'ArrowUp'), back = down('KeyS', 'ArrowDown');
  const left = down('KeyA', 'ArrowLeft'), right = down('KeyD', 'ArrowRight');
  const input: DriveInput = { throttle: up ? 1 : 0, brake: back ? 1 : 0, steer: (right ? 1 : 0) - (left ? 1 : 0), handbrake: down('Space') };

  acc += dt;
  let steps = 0, impact = 0;
  while (ready && acc >= STEP && steps < 12) {
    acc -= STEP; steps++;
    if (movingStreetcars) {
      traffic?.step(STEP,movingStreetcars,driving??player,carY,groundY);

    }
    for (const car of cars) { if (traffic?.moving.has(car)) continue; if (car === driving) car.step(STEP, input); else if (car.awake) car.step(STEP, null); }
    for (let i = 0; i < cars.length; i++) {
      const a = cars[i];
      if (!a.awake && a !== driving) continue;
      const barrier = roadHeight && overpassWalls(a.x,a.y,carY[i]);
      const stairBarrier = roadHeight && robartsStairCarBarrier(a.x,a.y);
      const residenceBarrier = wilsonCarBarrier?.(a.x,a.y);
      // Only through traffic can cross the invisible world perimeter.
      const leaving=traffic?.moving.has(a)&&Math.min(a.x,a.y,world.w-a.x,world.h-a.y)<4;
      let wi = Math.max(leaving?0:carVsWalls(a, walls), barrier ? carVsWalls(a,barrier) : 0,
        stairBarrier ? carVsWalls(a,stairBarrier) : 0,
        musicBridgeCarBarrier && Math.abs(a.x-1031.32)<6 && Math.abs(a.y-647.5)<6 ? carVsWalls(a,musicBridgeCarBarrier) : 0,
        residenceBarrier ? carVsWalls(a,residenceBarrier) : 0);
      // Keep the original City barrier for cars at the pedestrian entrance.
      if (roadHeight && a.x>720 && a.x<734 && a.y>1299 && a.y<1325)
        wi = Math.max(wi, carVsWalls(a, camWalls));
      if (roadHeight && a.x>712 && a.x<720 && a.y>517 && a.y<522)
        wi = Math.max(wi, carVsWalls(a, camWalls));
      if (a === driving) impact = Math.max(impact, wi);
      for (let j = 0; j < cars.length; j++) if (j !== i && !(cars[j].awake && j < i)) {
        // Same broad phase as carVsCar, before height and contact checks.
        if (Math.abs(a.x-cars[j].x)>5.5 || Math.abs(a.y-cars[j].y)>5.5 || !sameLevel(carY[i],carY[j])) continue;
        const ci = carVsCar(a, cars[j]);
        if (a === driving || cars[j] === driving) impact = Math.max(impact, ci);
      }
    }
    if (!driving) {
      const f = (up ? 1 : 0) - (back ? 1 : 0), s = (right ? 1 : 0) - (left ? 1 : 0);
      const cx = Math.cos(yaw), cy = Math.sin(yaw);
      if (bikeRental?.mounted) {
        bikeRental.step(player,STEP,up,back || down('Space'),s);
        bikeRental.resolveWheels(player,walls,bikeBarrier());
        yaw=bikeRental.heading;
      } else player.step(STEP, f * cx - s * cy, f * cy + s * cx, down('ShiftLeft', 'ShiftRight'));
      playerVsWalls(player, walls);
      const barrier = roadHeight && overpassWalls(player.x,player.y,groundY);
      if (barrier) playerVsWalls(player,barrier);
      for (let i=0;i<cars.length;i++) if (sameLevel(carY[i],groundY)) {
        if (bikeRental?.mounted) bikeRental.contactCar(player,cars[i]);
        else playerVsCar(player,cars[i]);
      }
    }
    if(movingStreetcars){
      const env:Surroundings={cars,heights:carY,ground:groundY,walker:driving?undefined:player,
        driver:driving,bike:bikeRental??undefined,impact:0};
      movingStreetcars.update(STEP,env);
      impact=Math.max(impact,env.impact);
    }
  }
  if (!ready) acc = 0;
  if (impact > 2.5) { audio.crash(impact); shake = Math.min(1, shake + impact / 18); }
  shake *= Math.exp(-dt * 6);

  // ground following for whatever we control, and parked cars near us
  const focus = driving ?? player;
  if (ready) {
    const stair = roadHeight && !driving ?
      flavelleFloor(focus.x,focus.y) ?? fieldsWalkHeight(focus.x,focus.y) ?? robartsStairHeight(focus.x,focus.y) ?? lawsonWalkingHeight(focus.x,focus.y) ?? shoulderWalkingHeight(focus.x,focus.y) ?? keystoneWalkHeight(focus.x,focus.y) ?? cawthraStepHeight(focus.x,focus.y) ?? mowatWalkHeight(focus.x,focus.y) ?? graduateWalkHeight(focus.x,focus.y) ?? hartCircleWalkingHeight(focus.x,focus.y) ?? galbraithWalkingHeight(focus.x,focus.y) ?? baileyEntryHeight(focus.x,focus.y) ?? wilsonWalkingHeight(focus.x,focus.y) ?? sidneySmithWalkingHeight(focus.x,focus.y) : undefined;
    const g = stair ?? groundAt(focus.x, focus.y, groundY);
    if (g !== null) groundY += (g - groundY) * (1 - Math.exp(-dt * 12));
    // Stagger parked-car height probes instead of resampling a whole neighbourhood at once.
    for (let i=frame%20;i<cars.length;i+=20) {
      const c=cars[i];
      if (c === driving || Math.abs(c.x - focus.x) > 250 || Math.abs(c.y - focus.y) > 250) continue;
      const y = groundAt(c.x, c.y, roadHeight ? carY[i] : carY[i] || groundY, 3); if (y !== null) carY[i] = y;
    }
  }
  if (driving) carY[cars.indexOf(driving)] = groundY;
  bikeRental?.sync(player,groundY,camMode==='chase');
  if(traffic && roadHeight) for(const {car,index} of traffic.agents) carY[index]=roadHeight(car.x,car.y,carY[index]);
  if(movingStreetcars) syncSignals?.(movingStreetcars.time);
  fleet.update(carY, frame > 2);
  const braking = !!driving && ((input.brake > 0 && driving.forward > 0.5) || input.handbrake);
  fleet.updateHero(dt, groundY, braking, true, roadHeight && ((x,z) => roadHeight!(x,z,groundY)));
  audio.update(driving ? Math.abs(driving.forward) : 0, input.throttle, driving ? Math.min(1, Math.max(0, driving.slip - 2) / 6) : 0, !!driving);

  // camera
  if (driving) {
    const fx = Math.cos(driving.h), fy = Math.sin(driving.h);
    const sp = driving.speed;
    if (camMode === 'cockpit') {
      camPos.set(driving.x + fx * 0.05 + fy * 0.38, groundY + 1.18, driving.y + fy * 0.05 - fx * 0.38);
      camera.position.copy(camPos);
      const a = driving.h + camYawOff;
      lookTmp.set(camPos.x + Math.cos(a) * 20, groundY + 1.05 + camPitchOff * 20, camPos.z + Math.sin(a) * 20);
    } else {
      // look along a blend of heading and travel direction, so drifts swing the car sideways in view
      let dx = fx, dz = fy;
      if (sp > 4) { dx = fx * 0.65 + (driving.vx / sp) * 0.35; dz = fy * 0.65 + (driving.vy / sp) * 0.35; }
      const a = Math.atan2(dz, dx) + camYawOff;
      const dist = 6.6 + Math.min(sp, 35) * 0.075, hgt = 2.3 + Math.min(sp, 35) * 0.02 + camPitchOff * 6;
      lookTmp.set(driving.x - Math.cos(a) * dist, groundY + hgt, driving.y - Math.sin(a) * dist);
      camPos.lerp(lookTmp, 1 - Math.exp(-dt * 7));
      // never let the camera end up inside a building: pull it in front of the first wall behind the car
      const barrier = roadHeight && overpassWalls(driving.x,driving.y,groundY);
      const t = Math.min(camWalls.raycast(driving.x, driving.y, camPos.x, camPos.z),
        barrier?.raycast(driving.x,driving.y,camPos.x,camPos.z) ?? 1);
      if (t < 1) {
        const k = Math.max(0.05, t - 0.6 / Math.max(0.1, Math.hypot(camPos.x - driving.x, camPos.z - driving.y)));
        camPos.x = driving.x + (camPos.x - driving.x) * k;
        camPos.z = driving.y + (camPos.z - driving.y) * k;
        camPos.y = Math.max(camPos.y, groundY + 2.2);
      }
      if (roadHeight) camPos.y = cameraBelowDeck(camPos.x,camPos.z,camPos.y,groundY);
      camera.position.copy(camPos);
      lookTmp.set(driving.x + Math.cos(a) * 4, groundY + 1.1, driving.y + Math.sin(a) * 4);
    }
    if (performance.now() - lastMouse > 1500) { camYawOff *= Math.exp(-dt * 3); camPitchOff *= Math.exp(-dt * 3); }
    const fov = 70 + Math.min(sp, 40) * 0.45;
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
    if (shake > 0.01) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shake * 0.5, (Math.random() - 0.5) * shake * 0.3, (Math.random() - 0.5) * shake * 0.5));
    camera.lookAt(lookTmp);
  } else if (bikeRental?.mounted) {
    if (camera.fov !== 72) { camera.fov=72;camera.updateProjectionMatrix(); }
    const angle=bikeRental.heading+camYawOff, dx=Math.cos(angle),dz=Math.sin(angle);
    if(camMode==='chase'){
      const behind=3.4, barrier=bikeBarrier();
      const bx=player.x-behind*dx,bz=player.y-behind*dz;
      const t=Math.min(camWalls.raycast(player.x,player.y,bx,bz),barrier?.raycast(player.x,player.y,bx,bz)??1);
      const reach=Math.max(0,behind*t-.15);
      camera.position.set(player.x-dx*reach,groundY+1.95+camPitchOff*2,player.y-dz*reach);
      lookTmp.set(player.x+dx*2,groundY+.97,player.y+dz*2);
    } else {
      camera.position.set(player.x-.24*dx,groundY+1.55,player.y-.24*dz);
      lookTmp.set(player.x+dx*4,groundY+1.04+camPitchOff*4,player.y+dz*4);
    }
    camera.lookAt(lookTmp);
    if(performance.now()-lastMouse>1500){camYawOff*=Math.exp(-dt*3);camPitchOff*=Math.exp(-dt*3);}
  } else {
    if (camera.fov !== 72) { camera.fov = 72; camera.updateProjectionMatrix(); }
    camPos.set(player.x, groundY + EYE, player.y);
    camera.position.copy(camPos);
    lookTmp.set(player.x + Math.cos(yaw) * Math.cos(pitch), groundY + EYE + Math.sin(pitch), player.y + Math.sin(yaw) * Math.cos(pitch));
    camera.lookAt(lookTmp);
  }
  camera.updateMatrixWorld();
  // Keep the square shadow map on a fixed grid perpendicular to the sun as its target follows play.
  shadowTarget.set(focus.x, groundY, focus.y);
  const sx = shadowTarget.dot(shadowRight), sy = shadowTarget.dot(shadowUp);
  shadowTarget.addScaledVector(shadowRight, Math.round(sx / shadowTexel) * shadowTexel - sx);
  shadowTarget.addScaledVector(shadowUp, Math.round(sy / shadowTexel) * shadowTexel - sy);
  aimSun(sun, gfx.sunDir, shadowTarget, 500);

  if (tiles) { tiles.setResolutionFromRenderer(camera, renderer); tiles.update(); }
  updateNearGround?.(camera.position);
  renderer.render(scene, camera);
  hud(frame);
  requestAnimationFrame(tick);
}

// ---------- start screen ----------
window.addEventListener('campus-quality-change',()=>{
  const shadows=currentQuality()==='balanced';
  if(renderer.shadowMap.enabled!==shadows){
    renderer.shadowMap.enabled=shadows;
    const materials=new Set<THREE.Material>();
    scene.traverse(object=>{
      const m=(object as THREE.Mesh).material;
      if(m)for(const material of Array.isArray(m)?m:[m])materials.add(material);
    });
    for(const material of materials)material.needsUpdate=true;
  }
  resolution.setDisplayRatio(displayRatio());resolution.resetTiming();
  renderer.setDrawingBufferSize(innerWidth,innerHeight,resolution.ratio);
});
export async function begin(mode:'google'|'osm'|'city'){
  if(mode==='google'){
    const k=($('key') as HTMLInputElement).value.trim();
    try{localStorage.setItem(KEY_STORE,k);}catch{ /* session only */ }
    startGoogle(k);
  }else if(mode==='city')await startCity();
  else startBlocks();
  await paintStep(8,'Drawing the first campus view…');
  await new Promise<void>((resolve,reject)=>requestAnimationFrame(t=>{
    try{last=t;tick(t);stage(9,'Campus ready');resolve();}catch(error){reject(error);}
  }));
}

(window as unknown as { __fp: unknown }).__fp = { world, player, cars, traffic, camera, scene, get driving() { return driving; }, get bikes() { return bikeRental; }, toggleCar, keys, fleet, audio, renderer, look(y: number, p: number) { yaw = y; pitch = p; }, get tiles() { return tiles; } };
