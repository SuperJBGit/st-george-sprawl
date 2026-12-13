import { concrete } from './trackConcrete';
import { burwashGateCuts } from './buildings/burwash-hall.model';
import { isTrinityGatewayPart, trinityGatewayWall } from './trinityGateway';
import chadwickRoofPieces from './bahen-chadwick-roofs.data.json';
import * as THREE from 'three';
import sidneySmithRoofProfiles from './sidney-smith-roofs.data.json';
import simcoeRoofProfiles from './simcoe-roofs.data.json';
import baileyHouseRoofProfiles from './bailey-house-roofs.data.json';
import { walkTile, paintWalk } from './walkTerrain';
import { graduateGroundTile } from './graduateCourt';
import { fieldsDetailPart } from './fieldsEntry';
import { isHartQuadPart, openHartQuad } from './hartHouseQuad';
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
import fitzgeraldCourtRoofs from './fitzgerald-court-roofs.data.json';
import bancroftHallShell from './bancroft-hall-shell.data.json';
import bancroftWestReturn from './bancroft-west-return.data.json';
import burwashDiningShell from './burwash-dining-shell.data.json';
import cruxRearShell from './crux-rear-shell.data.json';
import galleryRoof from './canadiana-gallery-roofs.data.json';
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
import { ASPHALT, makeStyles } from '../world/palette';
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
// City records the eastern Crystal overhang on three coincident outlines.
// Fit the heel behind the projecting point (Bloor views 2, 4, 5, 19).
// The inset is provisional. Keep render triangles, foot and car barriers and
// chase-camera contact on a common line without changing the source dataset.
export function romGroundProfile(p: MassingPart): MassingPart {
  if (p.n !== 'Royal Ontario Museum' || !p.r[0]?.includes(1116.47)) return p;
  function inset(coords: number[]) {
    const result = coords.slice();
    for (let j = 0; j < result.length; j += 2) {
      if (result[j] === 1116.47 && result[j+1] === 432.05) {
        result[j] = 1124.2;
        result[j+1] = 438.7;
      }
    }
    return result;
  }
  return {...p, r: p.r.map(inset), t: inset(p.t)};
}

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
  const parts = m.parts.map(part => isHartQuadPart(part) ? openHartQuad(part) : romGroundProfile(part));
  // CAMH, 250 College. City parts 1127 and 1128 combine the entry roof and the
  // lower annex with taller backing. Only the visible street end is reduced.
  // Source footprints, the rear wing and the collision dataset stay intact.
  const entry250 = parts[1127], annex250 = parts[1128];
  let lowCollegeReturn: MassingPart | undefined;
  if (entry250 && !entry250.n && entry250.h === 16.02 && entry250.r.length === 1 &&
      entry250.r[0].length === 16 && entry250.r[0][0] === 474.61 && entry250.r[0][1] === 1417.04 &&
      entry250.r[0][14] === 486.5 && entry250.r[0][15] === 1417.22) {
    // The authored glass returns and marquee cover this entire plinth.
    parts[1127] = { ...entry250, h: 1.04 };
  }
  if (annex250 && !annex250.n && annex250.h === 10.31 && annex250.r.length === 1 &&
      annex250.r[0].join(',') === '452.11,1409.85,452.5,1379.13,464.68,1379.31,464.59,1380.59,463.36,1380.66,463.11,1402.93,464.58,1402.99,464.44,1404.12,464.36,1410.02') {
    // The cut is inside the setback seen in the west oblique. Preserve the
    // unmapped service side instead of flattening the full 31 m deep part.
    const ring = annex250.r[0], cut = 1404.76;
    const atCut = (i: number) => ring[i] + (ring[i+2] - ring[i]) *
      (cut - ring[i+1]) / (ring[i+3] - ring[i+1]);
    const west = atCut(0), east = atCut(14);
    const section = (r: number[], h: number): MassingPart => {
      const contour = Array.from({length:r.length/2}, (_, i) => new THREE.Vector2(r[2*i], r[2*i+1]));
      const t = THREE.ShapeUtils.triangulateShape(contour, []).flatMap(face => face.flatMap(i => [r[2*i],r[2*i+1]]));
      return {...annex250, r:[r], t, h};
    };
    parts[1128] = section([west,cut,...ring.slice(2,16),east,cut], annex250.h);
    lowCollegeReturn = section([ring[0],ring[1],west,cut,east,cut,...ring.slice(16)], 4.61);
    parts.push(lowCollegeReturn);
  }
  // Retain the court spine. The overlay builds the lower pavilion at its original jog.
  const rmh = parts[3006];
  if (rmh?.n === 'Ronald McDonald House' && rmh.r[0][24] === 863.19) {
    const ring=[...rmh.r[0].slice(0,20),...rmh.r[0].slice(32)];
    const contour=Array.from({length:ring.length/2},(_,i)=>new THREE.Vector2(ring[2*i],ring[2*i+1]));
    const t=THREE.ShapeUtils.triangulateShape(contour,[]).flatMap(face=>face.flatMap(i=>[ring[2*i],ring[2*i+1]]));
    parts[3006]={...rmh,r:[ring],t};
  }
  // Phelan House: one-storey sunporch is built in the overlay.
  const phelan = parts[52];
  if (phelan?.n === 'Phelan House' && phelan.r[0].length === 16 && phelan.r[0][0] === 1443.32) {
    const r = phelan.r[0].slice(0,8);
    parts[52] = {...phelan,r:[r],t:[...r.slice(0,6),...r.slice(4,8),...r.slice(0,2)]};
  }
  // Falconer Hall: low solarium rebuilt on the 1925 outline by the overlay.
  const falconer = parts[69];
  if (falconer?.n === 'Falconer Hall' && falconer.r[0][35] === 656.5) {
    const ring = [...falconer.r[0].slice(0,6),1127.13,651.49,...falconer.r[0].slice(58)];
    const contour = Array.from({length:ring.length/2},(_,i)=>new THREE.Vector2(ring[2*i],ring[2*i+1]));
    const triangles = THREE.ShapeUtils.triangulateShape(contour,[]);
    const t = triangles.flatMap(face=>face.flatMap(i=>[ring[2*i],ring[2*i+1]]));
    parts[69] = {...falconer,r:[ring],t};
  }
  // Regis College overlay replaces only the carriage passage and low solarium.
  const mansion = parts[1451];
  if (mansion?.n === 'Regis College' && mansion.r[0][0] === 1307.97 && mansion.r[0][33] === 1027.38) {
    const r = mansion.r[0];
    const t: number[] = [];
    for (let i = 0; i < mansion.t.length; i += 6) {
      const tri = mansion.t.slice(i, i + 6);
      if (tri.every((v,j) => j % 2 ? v < 1027 : v > 1310)) t.push(...tri);
    }
    parts[1451] = {...mansion, r: [[...r.slice(4,32), ...r.slice(38)]], t};
  }
  const link = parts[1458];
  if (link && !link.n && link.h === 9.8 && link.r[0][24] === 1358 && link.r[0][25] === 1023.2) {
    const r = link.r[0];
    const t: number[] = [];
    for (let i = 0; i < link.t.length; i += 6) {
      const tri = link.t.slice(i, i + 6);
      if (tri.every((v,j) => j % 2 === 0 || v < 1023)) t.push(...tri);
    }
    parts[1458] = {...link, r: [[...r.slice(0,22), ...r.slice(30)]], t};
  }
  // Muzzo: the low western annex already has its own 5.42 m shell (1444).
  const alumni = parts[1446];
  if (alumni?.n === 'Muzzo Family Alumni Hall' && alumni.r[0][6] === 1350.34 && alumni.r[0][24] === 1350.71) {
    const t: number[] = [];
    for (let i = 0; i < alumni.t.length; i += 6) {
      const tri = alumni.t.slice(i, i + 6);
      if (tri.every((v,j) => j % 2 === 1 || v >= 1350.34)) t.push(...tri);
    }
    parts[1446] = {...alumni, r: [alumni.r[0].slice(6,26)], t};
  }
  for (const patch of [...(exclude?.has('Burwash Dining Hall') ? burwashDiningShell : []), ...galleryRoof, ...cruxRearShell, ...gersteinRoofProfiles, ...fitzgeraldCourtRoofs, ...knoxRoofProfiles, ...simcoeRoofProfiles, ...sidneySmithRoofProfiles, ...rotmanRoofProfiles, ...baileyHouseRoofProfiles, ...harrisHouseRoofProfiles, ...jackmanRoofProfiles, ...krugerRoofProfiles, ...rosebrughRoofProfiles, ...graduateHouseRoofProfiles, ...keystoneRoofProfiles, ...cawthraRoofProfiles, ...zetaPsiRoofProfiles, ...morrisonPortalRoofs.filter(p=>p.name===null)]) {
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
  // Sacred Heart House, No. 43. Split the clipped garden room at its root.
  // Retain the City styles, plan, roof triangles and original collision footprint.
  const house43 = parts[41];
  if (house43?.n === 'Multicultural History Society of Ontario' &&
      house43.h === 10.68 && house43.r[0].length === 32 && house43.r[0][6] === 1326.19 &&
      house43.r[0][16] === 1319.65 && house43.t.length === 84) {
    const ring = house43.r[0], low: number[] = [], high: number[] = [];
    for (let i=0; i<house43.t.length; i+=6) {
      const tri = house43.t.slice(i,i+6);
      (Math.max(tri[1],tri[3],tri[5]) > 950 ? low : high).push(...tri);
    }
    if (low.length === 24) {
      parts[41] = {...house43, r:[[...ring.slice(0,8),...ring.slice(16)]], t:high};
      parts.push({...house43, r:[ring.slice(6,18)], h:4.85, t:low});
    }
  }

  // Expose only the photographed No. 90 recess. Keep original indices and collision rings.
  const musicMain = parts.findIndex(p => p.n === 'Faculty of Music (South)' && p.h === 9.8 && p.r[0][0] === 1382.4 && p.r[0][1] === 1004.2);
  const musicCanopy = parts.findIndex(p => p.n === 'Faculty of Music (South)' && p.h === 7.07 && p.r[0][0] === 1387.55 && p.r[0][1] === 1024.73);
  if (musicMain >= 0 && musicCanopy >= 0) {
    const source = parts[musicMain], ring = source.r[0].slice();
    if (ring.slice(30,38).join(',') === '1387.79,1019.6,1394.2,1019.6,1394.17,1024.79,1387.55,1024.73') {
      ring.splice(30,8,1387.44,1017.7);
      const points = Array.from({length:ring.length/2},(_,i)=>new THREE.Vector2(ring[2*i],ring[2*i+1]));
      const t = THREE.ShapeUtils.triangulateShape(points,[]).flatMap(tri=>tri.flatMap(i=>[ring[2*i],ring[2*i+1]]));
      parts[musicMain] = {...source,r:[ring],t};
    }
  }
  // Return only Gilson's rounded City proxy to the porch back plane.
  const gilson = parts.findIndex(p => p.n === 'Gilson House' && p.h === 8.46 &&
    p.r[0].length === 42 && p.r[0][0] === 1394.8 && p.r[0][28] === 1412.61);
  if (gilson >= 0) {
    const source = parts[gilson], ring = source.r[0].slice(0,10).concat(1408.53,835.20, ...source.r[0].slice(38));
    const points = Array.from({length:ring.length/2},(_,i)=>new THREE.Vector2(ring[i*2],ring[i*2+1]));
    const t = THREE.ShapeUtils.triangulateShape(points,[]).flatMap(tri=>tri.flatMap(i=>[ring[2*i],ring[2*i+1]]));
    parts[gilson] = {...source,r:[ring],t};
  }
  // Cardinal Flahiff. Keep the 1959 two-storey end below the original wing.
  // Split on existing City roof triangles; the source collision plan stays unchanged.
  const flahiff = parts[1465], newman = parts[51];
  if (flahiff?.n === 'Cardinal Flahiff Building' && flahiff.h === 11.73 &&
      flahiff.r[0][22] === 1528.47 && flahiff.r[0][28] === 1514.32) {
    const low: number[] = [], annex: number[] = [], high: number[] = [], r = flahiff.r[0];
    for (let i=0; i<flahiff.t.length; i+=6) {
      const tri = flahiff.t.slice(i,i+6);
      (tri.some((x,j)=>j%2===0 && x>1514 && tri[j+1]>932.4) ? low : tri.some((x,j)=>j%2===0 && x>1480 && x<1500 && tri[j+1]>942.2) ? annex : high).push(...tri);
    }
    if (low.length===12 && annex.length===48) {
      parts[1465] = {...flahiff, r:[[...r.slice(0,24), ...r.slice(28,40), ...r.slice(56)]], t:high};
      parts.push({...flahiff, r:[r.slice(38,58)], t:annex, h:7.19});
      parts.push({...flahiff, r:[r.slice(22,30)], t:low, h:7.48});
    }
  }
  if (newman?.n === 'Cardinal Flahiff Building' && newman.h === 7.48 &&
      newman.r[0][0] === 1480.5) parts[51] = {...newman,h:4.42};
  // Keep unrelated part indices stable while opening the Gate House.
  for (let i=0, count=parts.length; i<count; i++) {
    const p=parts[i], cuts=burwashGateCuts(p);
    if (!cuts) continue;
    const pieces=cuts.map(ring=>{
      const points=Array.from({length:ring.length/2},(_,j)=>new THREE.Vector2(ring[2*j],ring[2*j+1]));
      const t=THREE.ShapeUtils.triangulateShape(points,[]).flatMap(tri=>tri.flatMap(j=>[ring[2*j],ring[2*j+1]]));
      return {...p,r:[ring],t};
    });
    parts[i]=pieces[0];
    parts.push(pieces[1]);
  }
  const epsOf = assignOffsets(parts);
  const detailedBancroft = exclude?.has('Bancroft Hall');

  for (let pi = 0; pi < parts.length; pi++) {
    let p = parts[pi];
    if (pi === musicCanopy && musicMain >= 0 && parts[musicMain] !== m.parts[musicMain]) continue;
    const bancroft = detailedBancroft && p.n === 'Bancroft Hall';
    // City 1095 and 1096 are the authored house and tower. Keep the other original City surfaces.
    const authoredBancroftPart = bancroft && (
      (p.h === 14.1 && p.r[0].length === 8 &&
      p.r[0][0] === 512.04 && p.r[0][1] === 1136.05) ||
      (p.h === 19.1 && p.r[0].length === 8 &&
      p.r[0][0] === 507.01 && p.r[0][1] === 1126.66));
    const keepBancroftShell = bancroft && !authoredBancroftPart;
    // Part 1086 needs clearance behind the recessed street glazing and open porch.
    if (keepBancroftShell && p.h === 15.9 && p.r[0].length === 20 &&
      p.r[0][0] === 512.01 && p.r[0][1] === 1126.66) {
      p = { ...p, ...bancroftHallShell };
    }
    // Both City solids reach across the photographed west lights. Only trim the
    // second return when the detailed academic wing provides its replacement.
    if (keepBancroftShell && p.h === 17.6 && p.r[0].length === 8 &&
        p.r[0][0] === 485.93 && p.r[0][1] === 1136.05 && p.r[0][2] === 485.89) {
      p = { ...p, ...bancroftWestReturn };
    }
    // This unlabelled sliver duplicates the west range and crosses the Croft gable door.
    if (exclude?.has('University College') && !p.n && p.f==='house_siding' && p.h===8.5 &&
        p.r[0].length===10 && p.r[0][0]===831.73 && p.r[0][1]===1021.29 && p.r[0][7]===1029.16) continue;
    if (exclude?.has('Fields Institute for Research in Math Science') && fieldsDetailPart(p)) continue;
    // August 2026 facade retention at 197-199 College. The pre-demolition shell fills the open gables.
    if (exclude?.has('199 College Street') && pi === 2990 && !p.n && p.h === 8.4 &&
        p.r[0][0] === 785.14 && p.r[0][1] === 1469.89) continue;
    // Adjacent 193-195 retention. Leave the lane and the neighbouring building independent.
    if (exclude?.has('195 College Street') && pi === 2966 && !p.n && p.h === 9.14 &&
        p.r[0][0] === 798 && p.r[0][1] === 1469.81) continue;
    // Henry corner retention. Leave the lane and the neighbouring building independent.
    if (exclude?.has('College and Henry southwest corner') && pi === 2991 && !p.n && p.h === 9.12 &&
        p.r[0][0] === 810.44 && p.r[0][1] === 1469.68) continue;
    // 177–179 College replaces only the matching shell. Its old upper floor cut through the rear stair and shop recess.
    if (exclude?.has('College west neighbour of 175') && pi === 2754 && !p.n && p.h === 9.06 &&
        p.r[0][0] === 877.98 && p.r[0][1] === 1469.38) continue;
    // The unlabelled east stair mass projects through the registered Ramsay Wright end wall.
    if (exclude?.has('Ramsay Wright Building') && !p.n && p.h === 23.73 &&
        p.r[0].length === 16 && p.r[0][0] === 678.04 && p.r[0][1] === 913.46) continue;
    // City 1799 is the unnamed west strip of the tapered Schwartz Reisman shell.
    if (exclude?.has('Schwartz Reisman Innovation Campus') && !p.n && p.h === 53.95 &&
        p.r[0].length === 12 && p.r[0][0] === 1262.73 && p.r[0][1] === 1400.46) continue;
    if (exclude?.has("Soldiers' Tower west arcade") && pi === 177 && !p.n && p.h === 8.75 && p.r[0][0] === 916.56 && p.r[0][1] === 961.66) continue;
    const keepMasseyNorth = p.n === 'Massey College' && p.r.length === 2 && exclude?.has(p.n);
    const keepIntactShell = p.n === 'Intact Centre' && exclude?.has(p.n);
    // Two City pieces of the freestanding Queen's Park entrance otherwise carry a residential atlas.
    if (exclude?.has('Intact Centre') && !p.n && p.h === 2.06 &&
      ((p.r[0][0] === 1122.68 && p.r[0][1] === 1459.10) ||
       (p.r[0][0] === 1124.13 && p.r[0][1] === 1464.85))) continue;
    // Keep the two original low Forum shells at their shared Flavelle and library boundaries.
    const keepLawForum = p.n === 'Jackman Law Building' &&
      ((pi === 778 && p.h === 11.73) || (pi === 779 && p.h === 8));
    // North Borden's open porch replaces City 568. Keep the historic backing and the unphotographed low wing.
    const keepNorthBorden = p.n === 'North Borden Building' && (pi === 567 || pi === 1102);
    // Retain west low parts. Oak House now supplies the east podium and 698.
    if (p.n === 'Oak House' && (pi === 661 || pi === 663) && p.r[0].includes(365.37)) continue;
    if (exclude && p.n && exclude.has(p.n) && !keepBancroftShell && !keepMasseyNorth && !keepIntactShell && !keepLawForum && !keepNorthBorden) continue;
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
        // SCS replaces only the projecting street bay, not the blind rear.
        if (pi === 705 && p.n === 'School of Continuing Studies' && ring[0] === 642.69 &&
            ring === p.r[0] && k >= 4 && k <= 12) continue;
        // UTS library and soffit replace only the auditorium's two parkette elevations.
        if (pi === 1793 && p.n === 'University of Toronto Schools' && p.h === 20.2 &&
            ring === p.r[0] && ring[16] === 518.63 && (k === 16 || k === 18 || k === 20)) continue;
        if (keepMasseyNorth && (ring !== p.r[0] || !(k <= 6 || k >= ring.length-6))) continue;
        // Keep the roof, Orde/service walls and inner City block behind the photographed Intact frontage.
        if (keepIntactShell && p.h === 84.4 && ring[0] === 1081.66 && ring[1] === 1516.58 &&
          ring === p.r[0] && k >= 10 && k <= 84) continue;
        // The short return beside 250 has pale panels in the winter view.
        // Keep the unphotographed back of the wing on its existing material.
        if (p === lowCollegeReturn && (k === 4 || k === 6)) {
          plainWallStrip(roofBufs.plain, ax, az, bx, bz, nx, nz, 0, h, new THREE.Color('#d8ceba'), 1);
          continue;
        }
        const streetBacking = wallbergStreetBlock &&
          behindWallbergFront(ring[k], ring[k + 1], ring[(k + 2) % n], ring[(k + 3) % n]);
        const masonryTop = wallbergUpperBacking ? Math.min(h, wallbergParapet) : h;
        if (streetBacking) {
          plainWallStrip(roofBufs.plain, ax, az, bx, bz, nx, nz, 0, masonryTop, wallbergBrick, tint);
        } else {
          const v1 = masonryTop / F.tileH;
          // Two faces of the PIMS slype, north of the Teefy joint.
          const slype = pi === 559 && p.n === 'Pontifical Institute of Medieval Studies' &&
            ring === p.r[0] && (k === 8 || k === 16);
          const cut = slype ? clippedWallQuads(ax,az,bx,bz,u0,u1,h,v1,
            [(833.02-az)/(bz-az),(835.86-az)/(bz-az)].sort((a,b)=>a-b),5.05) :
            trinity ? trinityGatewayWall(ax,az,bx,bz,u0,u1,h,v1) : wilson ? wilsonWallQuads(ax,az,bx,bz,u0,u1,h,v1) :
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
    if (keepMasseyNorth) continue;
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
    // SCS owns the stepped roof back to the retained west end.
    if (pi === 705 && p.n === 'School of Continuing Studies' && p.r[0][0] === 642.69) continue;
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

// Only the paint closure is needed off-thread. Geometry stays in the main scene.
export function createGroundPainter(world:World,crossings:Street['crossings']=[]) {
  const painter = new MapPainter(world, makeStyles(world), true);
  const parcels = campusParcels(world);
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
    // The original square gutter still colours the deck's filtered edge.
    // Extend asphalt under the two Glen Morris infills before painting crossings.
    if (x0 < 408.5 && x0+w > 397 && y0 < 762.5 && y0+h > 740) {
      ctx.save();
      ctx.setTransform(ppm,0,0,ppm,-x0*ppm,-y0*ppm);
      ctx.fillStyle = ASPHALT;
      ctx.beginPath();
      ctx.moveTo(397.12,739.98);
      ctx.lineTo(397.55,739.98);
      ctx.quadraticCurveTo(397.6,746.7,404.38,746.74);
      ctx.lineTo(404.38,747.2);
      ctx.lineTo(397.12,747.2);
      ctx.closePath();
      ctx.moveTo(397.12,762.5);
      ctx.lineTo(397.55,762.5);
      ctx.quadraticCurveTo(397.65,755.1,404.49,755.12);
      ctx.lineTo(408.5,754.53);
      ctx.lineTo(408.5,754.08);
      ctx.lineTo(397.12,754.03);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    // Keep the original square gutter colour out of the filtered Sussex infill.
    if (x0 < 401.45 && x0+w > 397 && y0 < 672.2 && y0+h > 664) {
      ctx.save();
      ctx.setTransform(ppm,0,0,ppm,-x0*ppm,-y0*ppm);
      ctx.fillStyle = ASPHALT;
      ctx.beginPath();
      ctx.moveTo(396.98,672.18);
      ctx.lineTo(397.34,672.18);
      ctx.quadraticCurveTo(397.55,665.30,401.45,664.47);
      ctx.lineTo(401.45,664.12);
      ctx.lineTo(397.05,664.12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    paintWalk(ctx,x0,y0,w,h,ppm);
    paintCollegeCycleways(ctx, x0, y0, w, h, ppm);
    concrete(ctx,world.rails,x0,y0,w,h,ppm);
    paintCrossings(ctx, crossings, x0, y0, w, h, ppm);
    return visible.length;
  };
  return {paintTile,motorLanes:painter.motorLanes,hasGroundParcels:parcels.length>0};
}

/** Ground: the 2D map painter (roads, markings, grass, paths) without building footprints, in tiles. */
export function buildGround(world: World, crossings: Street['crossings'] = [], ppm = 3, tile = 425): THREE.Group {
  const group = new THREE.Group();
  const {paintTile,motorLanes,hasGroundParcels}=createGroundPainter(world,crossings);
  group.userData.motorLanes=motorLanes;
  const grain=hasGroundParcels ? makeGroundGrain() : null;
  group.userData.paintGroundTile = paintTile;
  for (let y0 = 0; y0 < world.h; y0 += tile) for (let x0 = 0; x0 < world.w; x0 += tile) {
    const w = Math.min(tile, world.w - x0), h = Math.min(tile, world.h - y0);
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w * ppm); cv.height = Math.ceil(h * ppm);
    const hasParcels = paintTile(cv.getContext('2d')!, x0, y0, w, h, ppm) > 0;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16;
    const material = grain && hasParcels ? campusGroundMaterial(tex, grain) : new THREE.MeshLambertMaterial({ map: tex });
    const mesh = new THREE.Mesh(walkTile(x0,y0,w,h) ?? graduateGroundTile(x0,y0,w,h), material);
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
