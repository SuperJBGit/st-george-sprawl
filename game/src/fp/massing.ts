import { isTrinityGatewayPart, trinityGatewayWall } from './trinityGateway';
import chadwickRoofPieces from './bahen-chadwick-roofs.data.json';
import * as THREE from 'three';
import sidneySmithRoofProfiles from './sidney-smith-roofs.data.json';
import simcoeRoofProfiles from './simcoe-roofs.data.json';
import baileyHouseRoofProfiles from './bailey-house-roofs.data.json';
import { graduateGroundTile } from './graduateCourt';
import morrisonPortalRoofs from './morrison-portal-roofs.data.json';
import zetaPsiRoofProfiles from './zeta-psi-roofs.data.json';
import keystoneRoofProfiles from './keystone-roof.data.json';
import cawthraRoofProfiles from './cawthra-roof.data.json';
import graduateHouseRoofProfiles from './graduate-house-roofs.data.json';
import krugerRoofProfiles from './kruger-roofs.data.json';
import rosebrughRoofProfiles from './rosebrugh-roofs.data.json';
import jackmanRoofProfiles from './jackman-roofs.data.json';
import harrisHouseRoofProfiles from './transitional-year-programme-roofs.data.json';
import rotmanRoofProfiles from './rotman-roofs.data.json';
import { ceiling, galbraithCut, isGalbraithWestEdge } from "./galbraithCourt";
import { clippedWallQuads, isWilsonPassagePart, wilsonWallQuads } from './wilsonPassage';
import knoxRoofProfiles from './knox-roofs.data.json';
import gersteinRoofProfiles from './gerstein-roofs.data.json';
import { stGeorgeSidewalks } from './stGeorgeSidewalks';
import { campusSidewalks } from './campusSidewalks';
import { sidewalkGroundPaint, sidewalkPathRuns } from './campusSidewalkPaint';
import { campusParcels, paintCampusParcel, makeGroundGrain, campusGroundMaterial } from './campusGround';
import { MapPainter } from '../world/MapPainter';
import { paintCollegeCycleways } from './collegeCycleways';
import { GRANITE_METRES, graniteTile } from '../world/kingsCollegeGranite';
import { parkWalkColours, parkWalkTile, parkWalkTileMetres } from '../world/parkWalkMaterial';
import type { ParkWalkSurface } from '../world/types';
import { makeStyles } from '../world/palette';
import type { World } from '../world/types';
import { makeCustomFacade, makeFacades, makeRoofTextures, type CustomSpec, type Facade, type FacadeStyle } from './facades';
import { paintCrossings, type Street } from './streetscape';

/** public/massing.json from map-pipeline/bake_massing.py (City of Toronto 3D Massing). */
export interface MassingPart { r: number[][]; h: number; hx?: number; t: number[]; f: FacadeStyle | `custom:${string}`; n?: string; wc?: number }
export interface Massing { v: number; attribution: string; custom?: Record<string, CustomSpec>; parts: MassingPart[] }

interface Buf { pos: number[]; nrm: number[]; uv: number[]; col: number[] }
const newBuf = (): Buf => ({ pos: [], nrm: [], uv: [], col: [] });

// The photographed street walls sit in front of the City extrusion. Keep the
// extrusion opaque at recesses and oblique joins without painting windows on it.
// Coordinates are the three outer street lines of Wallberg City parts 865–867.
function behindWallbergFront(ax: number, az: number, bx: number, bz: number) {
  // Include edges terminating at the frontage: the render-time mitre at an
  // internal City part boundary can project past the adjoining lower plinth.
  return Math.max(az, bz) >= 1423 ||
    (Math.max(ax, bx) < 725 && Math.min(az, bz) >= 1390) ||
    (Math.min(ax, bx) > 869.8 && Math.min(az, bz) >= 1403.7);
}

function plainWallStrip(buf: Buf, ax: number, az: number, bx: number, bz: number,
  nx: number, nz: number, bottom: number, top: number, colour: THREE.Color, tint: number) {
  if (top <= bottom) return;
  for (const [x, y, z] of [[ax,bottom,az], [bx,top,bz], [bx,bottom,bz],
    [ax,bottom,az], [ax,top,az], [bx,top,bz]]) {
    buf.pos.push(x, y, z); buf.nrm.push(nx, 0, nz); buf.uv.push(0, 0);
    buf.col.push(colour.r * tint, colour.g * tint, colour.b * tint);
  }
}

/**
 * City massing extruded with procedural facades: one merged mesh per facade style and per roof
 * type, wall UVs in "tiles" (metres / tile size) so windows sit at real floor heights and run
 * continuously around corners. Game coords: X = gx, Z = gy, Y = up.
 */
export function buildMassing(m: Massing, maxAniso: number, exclude?: Set<string>): THREE.Group {
  const group = new THREE.Group();
  const facades: Record<string, Facade> = makeFacades(maxAniso);
  Object.entries(m.custom ?? {}).forEach(([name, sp], i) => { facades['custom:' + name] = makeCustomFacade(sp, maxAniso, 500 + i); });
  const roofs = makeRoofTextures(maxAniso);
  const walls = new Map<string, Buf>();
  const roofBufs = { gravel: newBuf(), shingle: newBuf(), plain: newBuf() };
  const col = new THREE.Color();
  const wallbergBrick = new THREE.Color('#795951'), wallbergRoofEdge = new THREE.Color('#86847c');
  const wallbergParapet = 15.18;
  // domes (e.g. Convocation Hall): one per building, on its biggest part
  const domes = new Map<string, { x: number; z: number; r: number; h: number; color: string; size: number }>();
  const ROOF_TILE = 10;
  // Preserve the source index (and tint) for every unrelated building. The collision
  // system continues to use the original City footprints, including the west wing.
  const parts = m.parts.slice();
  for (const patch of [...gersteinRoofProfiles, ...knoxRoofProfiles, ...simcoeRoofProfiles, ...sidneySmithRoofProfiles, ...rotmanRoofProfiles, ...baileyHouseRoofProfiles, ...harrisHouseRoofProfiles, ...jackmanRoofProfiles, ...krugerRoofProfiles, ...rosebrughRoofProfiles, ...graduateHouseRoofProfiles, ...keystoneRoofProfiles, ...cawthraRoofProfiles, ...zetaPsiRoofProfiles, ...morrisonPortalRoofs.filter(p=>p.name===null)]) {
    const index = m.parts.findIndex(p => (p.n ?? null) === patch.name &&
      p.h === patch.h && p.r[0].length === patch.points &&
      p.r[0][0] === patch.start[0] && p.r[0][1] === patch.start[1]);
    if (index < 0) continue;
    const pieces = patch.pieces.map(piece => ({...m.parts[index], ...piece}));
    parts[index] = pieces[0];
    parts.push(...pieces.slice(1));
  }
  // Chadwick's pitched street roof replaces the flat City lid only in Bahen's detailed scene.
  if (exclude?.has('Bahen Centre for Information Technology')) {
    const house = parts.findIndex(p => !p.n && p.h === 14.10 && p.r[0].length === 50 &&
      p.r[0][0] === 679.01 && p.r[0][1] === 1267.97);
    if (house >= 0) {
      const source = parts[house];
      parts[house] = {...source, ...chadwickRoofPieces[0]};
      parts.push({...source, ...chadwickRoofPieces[1]});
    }
  }
  const epsOf = assignOffsets(parts);

  for (let pi = 0; pi < parts.length; pi++) {
    const p = parts[pi];
    // The unlabelled east stair mass projects through the registered Ramsay Wright end wall.
    if (exclude?.has('Ramsay Wright Building') && !p.n && p.h === 23.73 &&
        p.r[0].length === 16 && p.r[0][0] === 678.04 && p.r[0][1] === 913.46) continue;
    if (exclude && p.n && exclude.has(p.n)) continue;   // replaced by a hand-built model
    const style = facades[p.f] ? p.f : 'apartment_brick';
    const F = facades[style];
    let b = walls.get(style);
    if (!b) { b = newBuf(); walls.set(style, b); }
    const tint = 0.86 + ((Math.sin(pi * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.2;
    // Anti z-fighting: parts whose walls/roofs line up with a neighbour's would share a plane and flicker.
    // Each part's outline is pushed out by an offset that differs from every touching part's
    // (assignOffsets), and every roof gets its own tiny height step.
    const h = p.h + (pi % 7) * 0.006;
    const eps = epsOf[pi];
    const isWallberg = p.n === 'Wallberg Building';
    const wallbergStreetBlock = isWallberg && p.r[0].some((coordinate, i) => i % 2 === 1 && coordinate >= 1423);
    // These high blocks are visible above the parapet in the College approach.
    const wallbergUpperBacking = wallbergStreetBlock || (isWallberg && p.h > 20);
    const wilson = isWilsonPassagePart(p);
    const trinity = isTrinityGatewayPart(p);
    const rp = roofBufs[F.roof];
    for (const ring of p.r) {
      const off = offsetRing(ring, eps);
      const n = ring.length;
      let acc = 0;
      for (let k = 0; k < n; k += 2) {
        const ax = off[k], az = off[k + 1], bx = off[(k + 2) % n], bz = off[(k + 3) % n];
        const dx = ring[(k + 2) % n] - ring[k], dz = ring[(k + 3) % n] - ring[k + 1], L = Math.hypot(dx, dz);
        if (L < 0.05) continue;
        const nx = dz / L, nz = -dx / L;               // outward (rings are CCW in the bake's math sense)
        const u0 = acc / F.tileW, u1 = (acc + L) / F.tileW;
        acc += L;
        const streetBacking = wallbergStreetBlock &&
          behindWallbergFront(ring[k], ring[k + 1], ring[(k + 2) % n], ring[(k + 3) % n]);
        const masonryTop = wallbergUpperBacking ? Math.min(h, wallbergParapet) : h;
        if (streetBacking) {
          plainWallStrip(roofBufs.plain, ax, az, bx, bz, nx, nz, 0, masonryTop, wallbergBrick, tint);
        } else {
          const v1 = masonryTop / F.tileH;
          const cut = trinity ? trinityGatewayWall(ax,az,bx,bz,u0,u1,h,v1) : wilson ? wilsonWallQuads(ax,az,bx,bz,u0,u1,h,v1) :
            isGalbraithWestEdge(p,ring,k) ? clippedWallQuads(ax,az,bx,bz,u0,u1,h,v1,galbraithCut(ax,az,bx,bz),ceiling) : undefined;
          const quad = cut ?? [[ax, 0, az, u0, 0], [bx, masonryTop, bz, u1, v1], [bx, 0, bz, u1, 0], [ax, 0, az, u0, 0], [ax, masonryTop, az, u0, v1], [bx, masonryTop, bz, u1, v1]];
          for (const [x, y, z, u, v] of quad) {
            const shade = tint * (y === 0 ? .72 : .72 + .28 * y / h);
            b.pos.push(x, y, z); b.nrm.push(nx, 0, nz); b.uv.push(u, v); b.col.push(shade, shade, shade);
          }
        }
        if (masonryTop < h) {
          plainWallStrip(roofBufs.plain, ax, az, bx, bz, nx, nz, masonryTop, h, wallbergRoofEdge, tint);
        }
        // close the thin strip between the roof edge and the pushed-out wall top
        const ex = ring[k], ez = ring[k + 1], fx = ring[(k + 2) % n], fz = ring[(k + 3) % n];
        for (const [x, z] of [[ex, ez], [ax, az], [bx, bz], [ex, ez], [bx, bz], [fx, fz]]) { rp.pos.push(x, h, z); rp.nrm.push(0, 1, 0); rp.uv.push(x / ROOF_TILE, z / ROOF_TILE); rp.col.push(tint, tint, tint); }
      }
    }
    const spec = p.f.startsWith('custom:') ? m.custom?.[p.f.slice(7)] : undefined;
    const rb = spec?.roof ? roofBufs.plain : roofBufs[F.roof];
    if (spec?.roof) col.set(spec.roof); else col.setRGB(tint, tint, tint);
    if (spec?.dome) {
      const ring = p.r[0], nv = ring.length / 2;
      let cx = 0, cz = 0;
      for (let k = 0; k < ring.length; k += 2) { cx += ring[k]; cz += ring[k + 1]; }
      cx /= nv; cz /= nv;
      let rad = 0;
      for (let k = 0; k < ring.length; k += 2) rad += Math.hypot(ring[k] - cx, ring[k + 1] - cz);
      rad /= nv;
      const key = p.n ?? p.f, prev = domes.get(key);
      if (!prev || rad > prev.size) domes.set(key, { x: cx, z: cz, r: rad * 0.72, h, color: spec.dome, size: rad });
    }
    const t = p.t;
    for (let k = 0; k < t.length; k += 6) {
      // make every roof triangle face up
      let x1 = t[k], z1 = t[k + 1], x2 = t[k + 2], z2 = t[k + 3];
      const x3 = t[k + 4], z3 = t[k + 5];
      if ((x2 - x1) * (z3 - z1) - (z2 - z1) * (x3 - x1) > 0) { [x1, x2] = [x2, x1]; [z1, z2] = [z2, z1]; }
      for (const [x, z] of [[x1, z1], [x2, z2], [x3, z3]]) { rb.pos.push(x, h, z); rb.nrm.push(0, 1, 0); rb.uv.push(x / ROOF_TILE, z / ROOF_TILE); rb.col.push(col.r, col.g, col.b); }
    }
  }

  const mesh = (b: Buf, map: THREE.Texture | null) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    g.computeBoundingSphere();
    const me = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: map ?? undefined, vertexColors: true }));
    me.castShadow = true; me.receiveShadow = true;
    return me;
  };
  for (const [s, b] of walls) if (b.pos.length) {
    const wall = mesh(b, facades[s].tex);
    wall.name = 'City walls · ' + s;
    group.add(wall);
  }
  for (const k of ['gravel', 'shingle'] as const) if (roofBufs[k].pos.length) group.add(mesh(roofBufs[k], roofs[k]));
  if (roofBufs.plain.pos.length) group.add(mesh(roofBufs.plain, null));
  for (const d of domes.values()) {
    const dm = new THREE.Mesh(new THREE.SphereGeometry(d.r, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: d.color }));
    dm.scale.y = 0.75; dm.position.set(d.x, d.h - 0.2, d.z); dm.castShadow = true;
    group.add(dm);
  }
  return group;
}

/**
 * Wall offsets per part: taller parts further out, and never within 6 mm of any part whose bounding
 * box touches it (6 mm is far beyond what the logarithmic depth buffer needs to keep them apart).
 */
function assignOffsets(parts: MassingPart[]): number[] {
  const bb = parts.map((p) => {
    const r = p.r[0];
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); z0 = Math.min(z0, r[i + 1]); z1 = Math.max(z1, r[i + 1]); }
    return [x0 - 1, z0 - 1, x1 + 1, z1 + 1];
  });
  const CELL = 50, grid = new Map<number, number[]>();
  bb.forEach((b, i) => {
    for (let gx = Math.floor(b[0] / CELL); gx <= Math.floor(b[2] / CELL); gx++)
      for (let gz = Math.floor(b[1] / CELL); gz <= Math.floor(b[3] / CELL); gz++) {
        const k = gx * 10007 + gz; let a = grid.get(k); if (!a) grid.set(k, (a = [])); a.push(i);
      }
  });
  const eps = new Array<number>(parts.length).fill(NaN);
  const order = parts.map((_, i) => i).sort((a, b) => parts[a].h - parts[b].h);
  for (const i of order) {
    const b = bb[i], taken: number[] = [];
    const seen = new Set<number>();
    for (let gx = Math.floor(b[0] / CELL); gx <= Math.floor(b[2] / CELL); gx++)
      for (let gz = Math.floor(b[1] / CELL); gz <= Math.floor(b[3] / CELL); gz++)
        for (const j of grid.get(gx * 10007 + gz) ?? []) {
          if (j === i || seen.has(j) || isNaN(eps[j])) continue;
          seen.add(j);
          const o = bb[j];
          if (o[0] <= b[2] && o[2] >= b[0] && o[1] <= b[3] && o[3] >= b[1]) taken.push(eps[j]);
        }
    let e = 0.02 + parts[i].h * 0.004;
    for (let guard = 0; guard < 200 && taken.some((t) => Math.abs(t - e) < 0.006); guard++) e += 0.006;
    eps[i] = e;
  }
  return eps;
}

/** Ring (flat [x,z,...], CCW outer / CW holes) pushed outward by d, mitred at corners (clamped at spikes). */
function offsetRing(r: number[], d: number): number[] {
  const n = r.length / 2, out: number[] = [];
  const nrm = (i: number) => {
    const a = i % n, b = (i + 1) % n;
    const dx = r[2 * b] - r[2 * a], dz = r[2 * b + 1] - r[2 * a + 1], L = Math.hypot(dx, dz) || 1;
    return [dz / L, -dx / L];
  };
  for (let i = 0; i < n; i++) {
    const [ax, az] = nrm(i - 1 + n), [bx, bz] = nrm(i);
    const k = d / Math.max(0.35, 1 + ax * bx + az * bz);
    out.push(r[2 * i] + (ax + bx) * k, r[2 * i + 1] + (az + bz) * k);
  }
  return out;
}

/** One mesh across ground-tile boundaries. ShapeGeometry supplies absolute metre UVs. */
function pavingMesh(polygons: number[][][], pixels: HTMLCanvasElement, repeatMetres: number, name: string) {
  const shapes = polygons.map(rings => {
    const shape = new THREE.Shape();
    for (const [i, r] of rings.entries()) {
      const path = i === 0 ? shape : new THREE.Path();
      path.moveTo(r[0], -r[1]);
      for (let j = 2; j < r.length; j += 2) path.lineTo(r[j], -r[j + 1]);
      path.closePath();
      if (i > 0) shape.holes.push(path);
    }
    return shape;
  });
  const map = new THREE.CanvasTexture(pixels);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.setScalar(1 / repeatMetres);
  map.anisotropy = 4;
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shapes), new THREE.MeshStandardMaterial({ map, roughness: 0.92 }));
  mesh.name = name;
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.012; // separate from the base map, below the adjoining road gutter
  mesh.receiveShadow = true;
  return mesh;
}

/** Ground: the 2D map painter (roads, markings, grass, paths) without building footprints, in tiles. */
export function buildGround(world: World, crossings: Street['crossings'] = [], ppm = 3, tile = 425): THREE.Group {
  const group = new THREE.Group();
  const painter = new MapPainter(world, makeStyles(world), true);
  group.userData.motorLanes = painter.motorLanes;
  const parcels = campusParcels(world);
  const grain = parcels.length ? makeGroundGrain() : null;
  const paintTile = (ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, ppm: number) => {
    const visible = parcels.filter(({ bounds: [west, north, east, south] }) =>
      east > x0 && west < x0 + w && south > y0 && north < y0 + h);
    const sidewalk = sidewalkGroundPaint(x0, y0, w, h);
    painter.paint(ctx, x0, y0, w, h, ppm, true, {
      buildings: false, shadows: false, texturePaving: false,
      curbClip: sidewalk.curbClip, pathRuns: sidewalkPathRuns,
      beforePaths: c => {
        visible.forEach(parcel => paintCampusParcel(c, parcel));
        c.fillStyle = '#c1baaf';
        c.fill(sidewalk.overview, 'evenodd');
      },
    });
    paintCollegeCycleways(ctx, x0, y0, w, h, ppm);
    paintCrossings(ctx, crossings, x0, y0, w, h, ppm);
    return visible.length;
  };
  group.userData.paintGroundTile = paintTile;
  for (let y0 = 0; y0 < world.h; y0 += tile) for (let x0 = 0; x0 < world.w; x0 += tile) {
    const w = Math.min(tile, world.w - x0), h = Math.min(tile, world.h - y0);
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w * ppm); cv.height = Math.ceil(h * ppm);
    const hasParcels = paintTile(cv.getContext('2d')!, x0, y0, w, h, ppm) > 0;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
    const material = grain && hasParcels ? campusGroundMaterial(tex, grain) : new THREE.MeshLambertMaterial({ map: tex });
    const mesh = new THREE.Mesh(graduateGroundTile(x0,y0,w,h), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x0 + w / 2, 0, y0 + h / 2);
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  group.add(stGeorgeSidewalks());
  group.add(campusSidewalks());
  if (world.circlePaving?.length) {
    group.add(pavingMesh(world.circlePaving, graniteTile(), GRANITE_METRES, "King's College Circle granite"));
  }
  for (const surface of Object.keys(parkWalkColours) as ParkWalkSurface[]) {
    const patches = world.queensParkWalks?.filter(p => p.surface === surface);
    if (patches?.length) group.add(pavingMesh(patches.map(p => p.r), parkWalkTile(surface),
      parkWalkTileMetres, 'Queen’s Park walks · ' + surface));
  }
  return group;
}
