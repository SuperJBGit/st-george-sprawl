import { drawFacadeBays, type FacadeRun } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';
import { buildWallbergEast, wallbergEastFacades, wallbergEastViews } from './wallberg-building-east';
import { BRICK, DRESSED, EAVE, FACE, SILL, STONE, TRIM, closeReveal, closedTrim, glazing, plane, rect, wallbergPlinth } from './wallberg-building-facade';

const westWall: FacadeRun = {
  label: 'St. George Street · west elevation',
  a: [724.71, 1390.22], b: [724.78, 1423.84], out: [-1, 0],
  bays: 6, firstCenter: 6.1, pitch: 4.8, sills: [2.25, 6.42, 10.83],
};
const collegeWest: FacadeRun = {
  label: 'College Street · west recessed range',
  a: westWall.b, b: [752.9, 1423.84], out: [0, 1],
  bays: 1, firstCenter: 3.4, sills: [2.25, 6.42, 10.83],
};
const collegeReturn: FacadeRun = {
  label: 'College Street · 200 pavilion west return',
  a: collegeWest.b, b: [752.9, 1425.22], out: [-1, 0],
  bays: 1, sills: [0],
};
const entrance: FacadeRun = {
  label: 'College Street · 200 entrance pavilion',
  a: collegeReturn.b, b: [771.21, 1425.22], out: [0, 1],
  bays: 3, pitch: 4.92, sills: [1.42],
};
const collegeMiddle: FacadeRun = {
  label: 'College Street · range between 200 and 184',
  a: [771.21, 1423.38], b: [819.36, 1423.37], out: [0, 1],
  bays: 10, firstCenter: 3.18, pitch: 4.63, sills: [0],
};
const eastPavilionReturn: FacadeRun = {
  label: 'College Street · 184 pavilion west return',
  a: [819.36, 1423.37], b: [819.36, 1424.99], out: [-1, 0],
  bays: 1, sills: [0],
};
const evidence: [FacadeRun, number][] = [
  [westWall, 2], [collegeWest, 2], [collegeReturn, 2], [entrance, 1],
  [collegeMiddle, 3], [eastPavilionReturn, 2],
];
export const wallbergCollegeFacades: NonNullable<BuildingModel['facades']> =
  [...evidence.map(([{ label, a, b }, photos]) => ({ label, a, b, photos })), ...wallbergEastFacades];

export const wallbergCollegeViews: View[] = [
  {
    label: 'Can Pac Swire · College and St. George oblique, 2020',
    cam: [682.809, 1.373, 1451.936], look: [701.385, 3.676, 1444.891], fov: 39.438,
    imageSize: [1024, 683], ref: 'https://live.staticflickr.com/65535/49814564668_3950fa0b42_b.jpg',
  },
  {
    label: 'Canmenwalker · St. George elevation, 2022',
    cam: [715.675, 3.301, 1440.419], look: [711.431, 2.969, 1420.877], fov: 79.621,
    imageSize: [960, 640], ref: 'map-pipeline/reference/photos/wallberg-building/canmenwalker-st-george.jpg',
  },
  {
    label: 'Dillan Payne · west College range and canopy underside, 2026',
    cam: [706.696, 3.459, 1433.025], look: [726.203, 4.993, 1437.165], fov: 65.438,
    imageSize: [960, 640], ref: 'map-pipeline/reference/photos/wallberg-building/payne-college.jpg',
  },
  ...wallbergEastViews,
];

const METAL = 'paint:#292f2d';
const GLASS = 'paint:#34484a';
const ENTRY = 'paint:#283332';
const CLADDING = 'paint:#98978e';
const CLADDING_SEAM = 'paint:#74766f';
const ROOF_GLASS = 'glass:#263640';
const SOFFIT = 'paint:#777970';

function wallFrame(k: Kit, run: FacadeRun) {
  return k.edge(...run.a, ...run.b, run.out);
}

function roofPanels(k: Kit, f: Frame, start: number, width: number, sill: number, top: number) {
  closedTrim(k, f, start, sill, width, .66, .19, .415, ROOF_GLASS);
  // Separate the glass head and metal underside. The solid depth ends before the open canopy.
  closedTrim(k, f, start, sill + .66, width, top - sill - .66, .20, .52, CLADDING);
  for (let y = sill + .78; y < top - .04; y += .15) {
    plane(k, f, rect(start, y, width, .035), .525, CLADDING_SEAM);
  }
}

function roofEdge(k: Kit, f: Frame, sill: number, top: number, start = .05, end = f.len - .05) {
  const width = end - start;
  k.boxF(f, start, EAVE - .12, width, .12, .32, .72, SILL);
  k.boxF(f, start, EAVE, width, .075, .35, .65, TRIM);
  closedTrim(k, f, start, EAVE + .075, width, sill - EAVE - .075, .19, .45, SOFFIT);
  roofPanels(k, f, start, width, sill, top);
  // Long edge rails and joists leave the narrow canopy open when viewed from below.
  closedTrim(k, f, start, sill + .66, width, .105, 1.075, 1.14, CLADDING);
  closedTrim(k, f, start, sill + .675, width, .061, .53, .586, CLADDING);
  for (let t = start + .37; t < end - .17; t += .77) {
    k.boxF(f, t, sill + .015, .06, .62, .409, .46, METAL);
    closedTrim(k, f, t - .018, sill + .673, .096, .061, .583, 1.079, SOFFIT);
  }
}

// The front rail sits farther out than the roof skin. Close the two pieces
// of a square outside corner at the actual rail depth, including its underside.
function railCorner(k: Kit, f: Frame, sill: number, faceEnd: number, nextStart: number) {
  for (const [inner, outer, y, height] of [[.53, .586, sill + .675, .061],
    [1.075, 1.14, sill + .66, .105]]) {
    closedTrim(k, f, faceEnd, y, f.len + outer - faceEnd, height, inner, outer, CLADDING);
    closedTrim(k, f, f.len + inner, y, outer - inner, height, nextStart, inner, CLADDING);
  }
}

function regularRange(k: Kit, run: FacadeRun) {
  const f = wallFrame(k, run);
  const alongWest = run === westWall;
  const openings: V2[][] = [];
  const patterns = alongWest ? [run] : [run, { ...run, bays: 5, firstCenter: 9.08, pitch: 4.02 }];
  const basement: number[] = [];
  drawFacadeBays(k, patterns, (_f, c, y, col, row) => {
    const tallPanel = alongWest ? col === 5 : c < 5;
    const w = tallPanel ? 2.32 : 2.36;
    const h = row === 0 ? 2.83 : 2.64;
    if (row === 0 && (!alongWest || col >= 3)) basement.push(c);
    if (!tallPanel || row === 2) {
      openings.push(rect(c - w / 2 - .13, y - .13, w + .26, h + .26));
      glazing(k, f, c, y, w, h, FACE - .14, GLASS, TRIM);
      return;
    }
    if (row === 0) {
      const bottom = 1.20;
      const panelTop = run.sills[1] + 2.83;
      const left = c - w / 2 - .16;
      openings.push(rect(left, bottom, w + .32, panelTop - bottom));
      k.boxF(f, left + .04, bottom, w + .24, panelTop - bottom, .36, .444, DRESSED);
      for (const x of [left, left + w + .23]) {
        k.boxF(f, x, bottom, .09, panelTop - bottom, .43, .59, TRIM);
      }
      k.boxF(f, left + .10, panelTop - .095, w + .12, .095, .45, .58, SILL);
    }
    glazing(k, f, c, y, w, h, .423);
  });

  const start = run === collegeWest ? -.49 : .025;
  const end = f.len + (alongWest ? .49 : -.025);
  plane(k, f, rect(start, 1.10, end - start, EAVE - 1.22), FACE, BRICK, openings);
  wallbergPlinth(k, f, basement, start + .055, end - .055);
  if (alongWest) {
    const roofStart = 25.75;
    k.boxF(f, .24, EAVE - .12, roofStart - .24, .12, .32, .72, SILL);
    const corner = k.at(f, roofStart, 0);
    const end = k.edge(corner.x, corner.z, ...run.b, run.out);
    roofEdge(k, end, 15.92, 17.87, .03, end.len + FACE);
    railCorner(k, end, 15.92, end.len + FACE, .51);
  } else roofEdge(k, f, 15.92, 17.87, -.51, f.len - .50);
}

function middleRange(k: Kit) {
  const f = wallFrame(k, collegeMiddle);
  const openings: V2[][] = [];
  const basement: number[] = [];
  const head = 14.03;
  drawFacadeBays(k, [collegeMiddle], (_f, c) => {
    const bottom = 1.48;
    basement.push(c);
    const outer = rect(c - 1.59, bottom, 3.18, head - bottom);
    const inner = rect(c - 1.39, bottom + .08, 2.78, head - bottom - .27);
    openings.push(outer);
    plane(k, f, inner, .30, DRESSED);
    closeReveal(k, f, outer, inner, FACE, .30, TRIM, SOFFIT);
    const windows = [[2.27, 2.86], [6.52, 2.74], [10.90, 2.70]];
    for (const [y, h] of windows) {
      glazing(k, f, c, y, 2.44, h, .29);
    }
    k.boxF(f, c - 1.62, head + .018, 3.24, .075, .49, .67, SILL);
  });
  plane(k, f, rect(-.04, 1.10, f.len + .065, EAVE - 1.22), FACE, BRICK, openings);
  wallbergPlinth(k, f, basement);
  const roof = k.edge(...collegeMiddle.a, 804.9, 1423.37, collegeMiddle.out);
  roofEdge(k, roof, 16.06, 18.07);
  k.boxF(f, roof.len - .04, EAVE - .12, f.len - roof.len - .025, .12, .31, .69, SILL);
}

function westEntrance(k: Kit) {
  const f = wallFrame(k, entrance);
  const openings: V2[][] = [];
  const landing = 1.43;
  const openingW = 3.58;
  const head = 14.30;
  const front = .61;
  const back = .27;
  drawFacadeBays(k, [entrance], (_f, c, _sill, col) => {
    const x = c - openingW / 2;
    const outer = rect(x, landing, openingW, head - landing);
    const inner = rect(x + .28, landing, openingW - .56, head - landing - .24);
    openings.push(outer);
    plane(k, f, inner, back, DRESSED);
    closeReveal(k, f, outer, inner, front, back, TRIM, SOFFIT, 'landing');
    for (const [y, h] of [[7.15, 2.71], [10.78, 2.86]]) {
      glazing(k, f, c, y, 2.44, h, back + .008);
    }
    if (col === 1) {
      glazing(k, f, c, landing, 2.78, 4.56, back + .008, ENTRY);
      closedTrim(k, f, c - 1.43, 5.988, 2.86, .095, back + .002, .464, SOFFIT);
    } else {
      glazing(k, f, c, 3.10, 2.44, 2.82, back + .008);
      k.boxF(f, x + .03, 1.66, openingW - .06, .23, .39, .77, STONE);
      k.boxF(f, x + .05, 2.91, openingW - .10, .12, .42, .80, TRIM);
      for (let i = 0; i < 8; i++) {
        k.boxF(f, x + .22 + .43 * i, 1.88, .16, 1.04, .55, .73, STONE);
      }
    }
    k.boxF(f, x - .045, head + .019, openingW + .09, .10, .49, .66, SILL);
  });
  plane(k, f, rect(-.49, 1.34, f.len + .52, EAVE - .12 - 1.34), front, BRICK, openings);
  const landingDepth = 2.66;
  k.boxF(f, -.42, .031, f.len + .37, landing - .031, .22, landingDepth, STONE);
  // Page & Steele's first-floor plan shows the broad stair between the landing cheeks.
  const stairs = 12.85;
  for (let i = 1; i <= 8; i++) {
    k.boxF(f, (f.len - stairs) / 2, .035, stairs, landing * (1 - i / 9) - .035,
      landingDepth + .33 * (i - 1), landingDepth + .33 * i, STONE);
  }
  roofEdge(k, f, 15.94, 17.95, -.50);
}

export function buildWallbergCollege(k: Kit) {
  for (const run of [westWall, collegeWest]) regularRange(k, run);
  westEntrance(k);
  middleRange(k);

  const at200 = wallFrame(k, collegeReturn);
  k.boxF(at200, -.05, .035, at200.len + .60, 1.055, .18, .565, STONE);
  plane(k, at200, rect(-.48, 1.10, at200.len + 1.07, EAVE - 1.22), FACE, BRICK);
  k.boxF(at200, -.28, EAVE - .12, at200.len + .56, .12, .32, .69, SILL);
  // Both College ranges project in front of their City edges. Join the roofs
  // at the finished glass, metal and rail faces around the 1.38 m return.
  const sill = 15.94;
  closedTrim(k, at200, .31, EAVE + .075, at200.len + .14, sill - EAVE - .075, .19, .45, SOFFIT);
  roofPanels(k, at200, .415, at200.len + FACE - .415, sill, 17.95);
  closedTrim(k, at200, .586, sill + .675, at200.len + FACE - .586, .061, .53, .586, CLADDING);
  closedTrim(k, at200, 1.14, sill + .66, at200.len + FACE - 1.14, .105, 1.075, 1.14, CLADDING);
  railCorner(k, at200, sill, at200.len + FACE, .50);
  for (const t of [.71, 1.48]) {
    k.boxF(at200, t, sill + .015, .06, .62, .409, .46, METAL);
    closedTrim(k, at200, t - .018, sill + .673, .096, .061, .583, 1.079, SOFFIT);
  }

  const at184 = wallFrame(k, eastPavilionReturn);
  // The checked 184 face closes the outer edge, so this skin stops just behind it.
  const westReturnEnd = at184.len + .435;
  plane(k, at184, rect(.045, 1.10, westReturnEnd - .045, 14.08), .33, BRICK);
  const outer184 = k.at(at184, westReturnEnd, 1.10, .33);
  const checked184 = k.at(at184, at184.len + .48, 1.10);
  k.quad(outer184, checked184, checked184.clone().setY(15.18), outer184.clone().setY(15.18), BRICK);
  k.boxF(at184, .055, .04, at184.len + .365, 1.05, .15, .37, STONE);
  buildWallbergEast(k);
}
