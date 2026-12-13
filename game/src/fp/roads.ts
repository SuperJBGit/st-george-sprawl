import {portalCuts,buildPortal,portalY} from './spadinaPortal';
import {gateRoad,gateRoadCut,inGateRoad} from './gateRoad';
import { buildUrsulaEastLanding } from './ursulaEastLanding';
import { buildUrsulaSouthLanding } from './ursulaSouthLanding';
import { southTiles, southEnd, southWalk } from './glenMorrisSouth';
import { cornerTiles, cornerEnd, eastWalk } from './spadinaEastWalk';
import { sussexEastLanding } from './sussexEastLanding';
import { buildSussexWestLandings } from './sussexWestLandings';
import { buildUrsulaCorner } from './ursulaStGeorgeCorner';
import { gateCycleCut, buildGateCycleway } from './collegeGateCycleway';
import { buildParkGrounds } from './queensParkGrounds';
import { pavingProfile } from './collegePavingProfile';
import { buildCollegeRoadApproaches, approachCuts } from './collegeRoadApproaches';
import { buildCollegeRoadPaving, collegeRoadCuts } from './kingsCollegeRoad';
import * as THREE from 'three';
import { motorLaneMesh } from './motorLaneMesh';
import { wellesleyOverpass } from './wellesleyOverpass';
import { bridgeHeight } from './wellesleyGrade';
import { campusParkingRamps } from './parkingLocations';
import { walkContact } from './walkTerrain';
import { buildParkingRamps, parkingFootprints, parkingHeightAt } from './parkingRamps';
import {buildSpadinaHarbord,harbordCut,inHarbord} from './spadinaHarbord';
import {buildCollegeSpadinaJunction,insideJunction,junctionCut} from './collegeSpadinaJunction';
import { cutParkingGround } from './cutParkingGround';

/** road-mesh.json v2. Coordinates are absolute game metres, including in partial edge tiles. */
export interface RoadMeshData {
  v: 2;
  tileSize: number;
  tiles: {
    x0: number; z0: number; w: number; h: number;
    xyz: number[]; indices: number[];
    /** Directed x,z pairs along the gutter, with asphalt on the right in the map view. */
    curbs: number[][];
  }[];
}

function asphaltGrain() {
  const size = 64, pixels = new Uint8Array(size * size);
  let seed = 21441;
  for (let i = 0; i < pixels.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    pixels[i] = seed >>> 24;
  }
  const texture = new THREE.DataTexture(pixels, size, size, THREE.RedFormat);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function asphalt(map: THREE.Texture, grain: THREE.Texture) {
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.94 });
  material.onBeforeCompile = shader => {
    shader.uniforms.roadGrain = { value: grain };
    shader.vertexShader = 'varying vec2 roadMetres;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nroadMetres = position.xz;');
    shader.fragmentShader = 'uniform sampler2D roadGrain;\nvarying vec2 roadMetres;\n' + shader.fragmentShader.replace(
      '#include <map_fragment>', `
        #include <map_fragment>
        float dark = 1.0 - smoothstep(0.18, 0.50, max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b));
        diffuseColor.rgb *= 1.0 + dark * 0.10 * (texture2D(roadGrain, roadMetres / 0.96).r - 0.5);
      `);
  };
  return material;
}

function indexedGeometry(xyz: number[], indices: number[]) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  return geo;
}

// Join directed runs before offsetting them. Both sides of a tile cut then share a single
// brow vertex and tangent. A genuine crossing gap ends the strip and gets an end face.
function* curbChains(runs: number[][]) {
  const key = (line: number[], i: number) => line[i] + ',' + line[i + 1];
  const starts = new Map<string, number[] | null>(), ends = new Map<string, number[] | null>();
  for (const run of runs) {
    const a = key(run, 0), b = key(run, run.length - 2);
    starts.set(a, starts.has(a) ? null : run);
    ends.set(b, ends.has(b) ? null : run);
  }
  const visited = new Set<number[]>();
  function chain(first: number[]) {
    const line: number[] = [];
    let run = first;
    while (!visited.has(run)) {
      visited.add(run);
      // Endpoints repeat at joins; millimetre rounding can also collapse adjacent samples.
      for (let i = 0; i < run.length; i += 2) {
        if (run[i] !== line.at(-2) || run[i + 1] !== line.at(-1)) line.push(run[i], run[i + 1]);
      }
      const end = key(run, run.length - 2), next = starts.get(end);
      if (!next || ends.get(end) !== run) break;
      run = next;
    }
    return line;
  }
  for (const run of runs) {
    const start = key(run, 0);
    if (!visited.has(run) && (!ends.get(start) || starts.get(start) !== run)) yield chain(run);
  }
  for (const run of runs) if (!visited.has(run)) yield chain(run); // closed loops
}

/** Distance measured along a whole run keeps the concrete joints and crossing transitions
 * continuous across tile boundaries. Insert the ramp shoulders even on very long segments. */
function curbStations(line: number[]) {
  const distances = [0];
  for (let i = 2; i < line.length; i += 2) {
    distances.push(distances.at(-1)! + Math.hypot(line[i] - line[i-2], line[i+1] - line[i-1]));
  }
  const total = distances.at(-1)!;
  const closed = line[0] === line.at(-2) && line[1] === line.at(-1);
  const shoulder = Math.min(1.5, total / 2);
  const cuts = closed ? [] : [...new Set([shoulder, total - shoulder])];
  const pts = [{ x: line[0], z: line[1], s: 0 }];
  for (let i = 1; i < distances.length; i++) {
    const a = distances[i-1], b = distances[i];
    for (const cut of cuts) {
      if (cut <= a + 0.001 || cut >= b - 0.001) continue;
      const t = (cut - a) / (b - a);
      pts.push({ x: line[2*i-2] + t*(line[2*i] - line[2*i-2]),
        z: line[2*i-1] + t*(line[2*i+1] - line[2*i-1]), s: cut });
    }
    pts.push({ x: line[2*i], z: line[2*i+1], s: b });
  }
  return { pts, total, closed };
}

function curbMaterial() {
  const width = 384, height = 48, pixels = new Uint8Array(width * height * 4);
  let seed = 537;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const grain = ((seed >>> 24) - 128) / 12;
    const joint = x === 0 ? 33 : x === 1 ? 14 : 0;
    const i = 4 * (y * width + x);
    pixels[i] = 183 + grain - joint; pixels[i+1] = 180 + grain - joint;
    pixels[i+2] = 170 + grain - joint; pixels[i+3] = 255;
  }
  const map = new THREE.DataTexture(pixels, width, height);
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace;
  map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter; map.anisotropy = 4; map.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.97, flatShading: true });
}

// The road bake closes four Spadina median ends across both running tracks.
// Split only those chords, before joining the remaining sides. This gives the
// original side curbs their usual open-end tapers in both mesh and heightAt.
function openRailCrossings(run: number[]): number[][] {
  if (run.length < 4) return [];
  const parts: number[][] = [];
  let start = 0;
  for (let i = 2; i < run.length; i += 2) {
    const x = run[i - 2], z = run[i - 1], u = run[i], v = run[i + 1];
    if (Math.abs(z - v) > .15 || Math.abs(x - u) < 8) continue;
    const mid = (z + v) / 2;
    const sussex = Math.min(x,u) > 380 && Math.min(x,u) < 381 &&
      Math.max(x,u) > 389 && Math.max(x,u) < 390 &&
      (Math.abs(mid - 656.72) < .05 || Math.abs(mid - 664.32) < .05);
    const south = Math.min(x,u) > 382 && Math.min(x,u) < 384 &&
      Math.max(x,u) > 392 && Math.max(x,u) < 395 &&
      (Math.abs(mid - 1669.05) < .05 || Math.abs(mid - 1676.63) < .05);
    if (!sussex && !south) continue;
    if (i - start >= 4) parts.push(run.slice(start, i));
    start = i;
  }
  if (!start) return [run];
  if (run.length - start >= 4) parts.push(run.slice(start));
  return parts;
}


function curbGeometry(tiles: RoadMeshData['tiles']) {
  const xyz: number[] = [], indices: number[] = [], uv: number[] = [];
  const quad = (a: number, b: number, c: number, d: number) => indices.push(a, b, c, a, c, d);
  const upArea = (a: number, b: number, c: number) =>
    (xyz[3 * b + 2] - xyz[3 * a + 2]) * (xyz[3 * c] - xyz[3 * a]) -
    (xyz[3 * b] - xyz[3 * a]) * (xyz[3 * c + 2] - xyz[3 * a + 2]);
  for (const line of curbChains(tiles.flatMap(t => t.curbs).flatMap(openRailCrossings))) {
    const { pts, total, closed } = curbStations(line);
    const count = pts.length, first = xyz.length / 3;
    if (count < 2) continue;
    for (let i = 0; i < count; i++) {
      const { x, z, s } = pts[i];
      const prev = pts[i ? i-1 : closed ? count-2 : 0];
      const next = pts[i < count-1 ? i+1 : closed ? 1 : i];
      const ax = x - prev.x, az = z - prev.z, bx = next.x - x, bz = next.z - z;
      const la = Math.hypot(ax, az), lb = Math.hypot(bx, bz);
      const nx = lb ? bz / lb : az / la, nz = lb ? -bx / lb : -ax / la;
      let ox = nx, oz = nz, miter = 0.20;
      if (la && lb) {
        const sx = az / la + nx, sz = -ax / la + nz, length = Math.hypot(sx, sz);
        if (length > 1e-12) {
          ox = sx / length; oz = sz / length;
          miter = Math.min(0.40, 2 * 0.20 / length);
        }
      }
      // Limit a sharp miter to twice the curb width and keep its ends ordered on very short segments.
      const along = lb ? Math.abs((ox * bx + oz * bz) / lb) : 0;
      const width = la && lb && along ? Math.min(miter, 0.45 * Math.min(la, lb) / along) : miter;
      const reveal = closed || cornerEnd(x,z) || southEnd(x,z) ? 0.15 : 0.004 + 0.146 * Math.min(1, s / 1.5, (total-s) / 1.5);
      const top = 0.025 + reveal;
      // Toe, battered face, eased upper arris, back of the cap, then the ground tie-in.
      const side = (fraction: number, y: number, v: number) => {
        xyz.push(x + ox*width*fraction, y, z + oz*width*fraction);
        uv.push(s / 3.6, v);
      };
      side(0, 0.025, 0); side(0.12, top - Math.min(0.018, reveal * 0.45), 0.35);
      side(0.23, top, 0.42); side(1, top - 0.002, 0.84); side(1.04, 0, 1.2);
    }
    for (let i = 0; i < count - 1; i++) {
      const a = first + 5 * i, b = a + 5;
      for (let j = 0; j < 3; j++) {
        if (upArea(a+j, b+j+1, a+j+1) > 0) quad(a+j,b+j,b+j+1,a+j+1);
        else quad(b+j,b+j+1,a+j+1,a+j);
      }
      quad(a + 3, b + 3, b + 4, a + 4);
    }
    if (!closed) {
      const end = first + 5 * (count - 1);
      for (let j = 1; j < 4; j++) indices.push(first, first+j, first+j+1, end, end+j+1, end+j);
    }
  }
  if (!indices.length) return null;
  const geo = indexedGeometry(xyz, indices);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return geo;
}

/** Compact cell offsets and triangle references; positions and indices stay in their render buffers. */
function heightQuery(geometries: THREE.BufferGeometry[]) {
  if (!geometries.length) return () => 0;
  const cell = 16, bounds = new THREE.Box3();
  for (const geo of geometries) bounds.union(geo.boundingBox!);
  const x0 = Math.floor(bounds.min.x / cell), z0 = Math.floor(bounds.min.z / cell);
  const cols = Math.floor(bounds.max.x / cell) - x0 + 1, rows = Math.floor(bounds.max.z / cell) - z0 + 1;
  const offsets = new Uint32Array(rows * cols + 1);
  const surfaces = geometries.map(g => ({ xyz: g.getAttribute('position').array, idx: g.index!.array }));

  function visitCells(visit: (bin: number, ref: number) => void) {
    surfaces.forEach(({ xyz, idx }, surface) => {
      for (let i = 0; i < idx.length; i += 3) {
        const a = 3 * idx[i], b = 3 * idx[i + 1], c = 3 * idx[i + 2];
        const ax = xyz[a], az = xyz[a + 2], bx = xyz[b], bz = xyz[b + 2], cx = xyz[c], cz = xyz[c + 2];
        if ((bz - az) * (cx - ax) <= (bx - ax) * (cz - az)) continue; // vertical or downward face
        const left = Math.floor(Math.min(ax, bx, cx) / cell) - x0, right = Math.floor(Math.max(ax, bx, cx) / cell) - x0;
        const top = Math.floor(Math.min(az, bz, cz) / cell) - z0, bottom = Math.floor(Math.max(az, bz, cz) / cell) - z0;
        const ref = (i / 3) * surfaces.length + surface;
        for (let z = top; z <= bottom; z++) for (let x = left; x <= right; x++) visit(z * cols + x, ref);
      }
    });
  }
  visitCells(bin => offsets[bin + 1]++);
  for (let i = 1; i < offsets.length; i++) offsets[i] += offsets[i - 1];
  const refs = new Uint32Array(offsets[offsets.length - 1]), write = offsets.slice(0, -1);
  visitCells((bin, ref) => { refs[write[bin]++] = ref; });

  return (x: number, z: number): number => {
    const col = Math.floor(x / cell) - x0, row = Math.floor(z / cell) - z0;
    if (col < 0 || col >= cols || row < 0 || row >= rows) return 0;
    const bin = row * cols + col;
    let height = 0;
    for (let j = offsets[bin]; j < offsets[bin + 1]; j++) {
      const ref = refs[j], { xyz, idx } = surfaces[ref % surfaces.length];
      const i = Math.floor(ref / surfaces.length) * 3, a = 3 * idx[i], b = 3 * idx[i + 1], c = 3 * idx[i + 2];
      const bx = xyz[b] - xyz[a], bz = xyz[b + 2] - xyz[a + 2], cx = xyz[c] - xyz[a], cz = xyz[c + 2] - xyz[a + 2];
      const dx = x - xyz[a], dz = z - xyz[a + 2], det = bz * cx - bx * cz;
      const u = (dz * cx - dx * cz) / det, v = (bz * dx - bx * dz) / det;
      if (u >= -1e-9 && v >= -1e-9 && u + v <= 1 + 1e-9) {
        height = Math.max(height, xyz[a + 1] + u * (xyz[b + 1] - xyz[a + 1]) + v * (xyz[c + 1] - xyz[a + 1]));
      }
    }
    return height;
  };
}

export function buildRoads(data: RoadMeshData, groundGroup: THREE.Group) {
  if (data.v !== 2) throw new Error('Expected road-mesh.json v2');
  const group = new THREE.Group(), geometries: THREE.BufferGeometry[] = [];
  group.name = 'Roads';
  const grain = asphaltGrain();
  function add(geo: THREE.BufferGeometry, material: THREE.Material, name: string) {
    const mesh = new THREE.Mesh(geo, material);
    mesh.name = name;
    mesh.receiveShadow = true;
    group.add(mesh);
    geometries.push(geo);
  }
  for (const tile of data.tiles) {
    if (!tile.indices.length) continue;
    const ground = groundGroup.children.find(o =>
      Math.floor(o.position.x / data.tileSize) * data.tileSize === tile.x0 &&
      Math.floor(o.position.z / data.tileSize) * data.tileSize === tile.z0) as THREE.Mesh | undefined;
    const map = (ground?.material as THREE.MeshStandardMaterial | undefined)?.map;
    if (!map) throw new Error(`Missing mapped ground tile at ${tile.x0}, ${tile.z0}`);
    const geo = indexedGeometry(tile.xyz, tile.indices);
    const uv = new Float32Array(tile.xyz.length / 3 * 2);
    for (let i = 0, j = 0; i < tile.xyz.length; i += 3) {
      uv[j++] = (tile.xyz[i] - tile.x0) / tile.w;
      uv[j++] = 1 - (tile.xyz[i + 2] - tile.z0) / tile.h;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    add(geo, asphalt(map, grain), `Road deck ${tile.x0}, ${tile.z0}`);
  }
  const curbs = curbGeometry(southTiles(cornerTiles(data.tiles)));
  add(southWalk(), new THREE.MeshStandardMaterial({vertexColors:true, roughness:.94}), 'Glen Morris south return');
  add(eastWalk(), new THREE.MeshStandardMaterial({vertexColors:true, roughness:.94}), 'Glen Morris north return');
  if (curbs) add(curbs, curbMaterial(), 'Curbs');
  const paint = motorLaneMesh(data, groundGroup.userData.motorLanes ?? [], grain);
  if (paint) group.add(paint);
  geometries.push(...buildUrsulaCorner(group, groundGroup, data));
  geometries.push(...buildUrsulaEastLanding(group, data));
  geometries.push(...buildUrsulaSouthLanding(group, data));
  add(sussexEastLanding(), new THREE.MeshStandardMaterial({vertexColors:true, roughness:.94}), 'Sussex southeast landing');
  geometries.push(...buildSussexWestLandings(group, groundGroup, data));
  geometries.push(...buildParkGrounds(group));
  const groundAt = heightQuery(geometries);
  const junctionRails: number[][] | undefined = groundGroup.userData.collegeSpadinaRails;
  const junction = junctionRails && buildCollegeSpadinaJunction(groundGroup,junctionRails,groundAt);
  const junctionHeight = junction && heightQuery([junction.geometry]);
  const harbordRails:number[][]|undefined=groundGroup.userData.harbordRails;
  const harbord=harbordRails && buildSpadinaHarbord(groundGroup,harbordRails,groundAt);
  const harbordHeight=harbord && heightQuery([harbord.geometry]);
  const profile=pavingProfile([...collegeRoadCuts,...approachCuts,gateCycleCut],groundAt);
  const fleming=buildCollegeRoadPaving(profile), approaches=buildCollegeRoadApproaches(profile);
  const gateCycle=buildGateCycleway(profile);
  for(const mesh of [fleming,approaches,gateCycle])mesh.geometry.computeBoundingBox();
  const pavingHeight=heightQuery([fleming.geometry,approaches.geometry,gateCycle.geometry]);
  const apron=junctionRails && gateRoad(groundGroup,junctionRails,groundAt);
  const apronHeight=apron && heightQuery([apron.geometry]);
  const openings = [...portalCuts,...(apron?[gateRoadCut]:[]),gateCycleCut, ...approachCuts, ...collegeRoadCuts, ...parkingFootprints(campusParkingRamps), ...(junction ? [junctionCut] : []), ...(harbord ? [harbordCut] : [])];
  cutParkingGround(groundGroup, openings);
  cutParkingGround(group, openings);
  group.add(buildPortal(),fleming,approaches,gateCycle);
  if(apron)group.add(apron);
  if(harbord) group.add(harbord);
  if(junction) group.add(junction);
  group.add(wellesleyOverpass(groundGroup.userData.motorLanes ?? [], grain), buildParkingRamps(campusParkingRamps));
  return { group, heightAt: (x: number, z: number, near = 0) =>
    portalY(x,z,near) ?? walkContact(x,z) ?? (profile.contains(x,z) ? pavingHeight(x,z) : apronHeight && inGateRoad(x,z) ? apronHeight(x,z) : parkingHeightAt(campusParkingRamps, x, z, bridgeHeight(x, z, near, harbordHeight && inHarbord(x,z) ? harbordHeight(x,z) : junctionHeight && insideJunction(x,z) ? junctionHeight(x,z) : groundAt(x,z)))) };
}
