import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { approachFacades, approachViews, drawApproach, drawPavilionPorch, southPavilionView } from './sandford-fleming-approach';
import { drawFacadeBays } from '../kit/facadeBays';

/*
 * Sandford Fleming Building (10 King's College Rd). This file holds the original Galbraith Road
 * and northeast pavilion pass. See sandford-fleming-approach for the rounded frontage and wings.
 *
 * Sources: Street View Galbraith Rd, Oct 2020 (h164 p25 front-on, h74 p20 oblique); King's College Circle, May 2021
 * (h307 p20 corner of the E end) and Aug 2024 (h256 p25, mostly tree). Scaled with the 38.2 m N edge.
 * Eight bays at 4.6 m pitch in the model (estimated from centres 4.6-4.8 m apart in the h164 photo).
 *
 * N face: three storeys of buff brick. Each glazed opening has three lights and one transom under a segmental arch.
 * The second ground bay from the east has the roll-up door. The stone string course spans 6.4-7.1 m.
 * Two rows of shorter windows sit between pilasters with stone capitals. Above are the architrave, brick frieze,
 * dentils, corona, brick parapet and coping (model top 18.1 m; massing averages 19.5 m).
 * Wing at the NE: its two north faces (lower block with stone base, pilasters, cornice) as seen in the oblique photo.
 * E end: ashlar base with the doorway, steps and blue plaque, buff brick above with wide pilasters, small square
 * windows high up under a dentilled cornice (May 2021 / Aug 2024).
 * The canopy at the junction with Galbraith and the hidden courtyard retain their existing treatment.
 */
const BRICK = 'brick:#d3ba82,#c2b18e', BRICK_P = 'brick:#c9b179,#bba98a', ARCH = 'brick:#dcc794,#c4b393';
const STONE = 'ashlar:#dcd4be', STONE_C = 'ashlar:#cfc4a6', STONE_D = 'ashlar:#c9c2ae', LINE = 'paint:#a39d8b';
const FRAME = 'paint:#e9e7e0', GLASS = 'glass:#566577', DARK = 'paint:#3a2f25', ROLL = 'paint:#c3c0b6';

const NB = 8, PITCH = 4.6, T0 = 3.0;   // N face: window centres t = 3.0 + 4.6 i from the E end (measured: 829.8, 825.2, 820.6, 816.0, 811.7)
// The unnamed City strip 857 sits in front of the parent shell 855 here.
const SOUTH_LANE = { label: 'Sandford Fleming, south lane two bays',
  a: [809.0, 1341.235] as V2, b: [818.4, 1341.153] as V2, photos: 2 };

// Upper three rows visible beyond the Annex portal on the Faculty history spread.
const SOUTH_THIRD = { label: 'Sandford Fleming, south lane third upper stack',
  a: [804.2, 1341.277] as V2, b: SOUTH_LANE.a, photos: 1 };

/** cornice stack: architrave, brick frieze, dentils, corona, fascia (top = y0 + 2.15). y0 = underside of the architrave. */
function cornice(k: Kit, F: Frame, y0: number, dent: number) {
  const L = F.len;
  k.boxF(F, 0, y0, L, 0.45, 0, 0.12, STONE);                     // architrave
  const yd = y0 + 1.0;
  k.boxF(F, 0, yd, L, 0.2, 0, 0.22, STONE);                       // dentil bed
  for (let t = 0.15; t < L - 0.3; t += dent) k.boxF(F, t, yd + 0.2, dent * 0.55, 0.3, 0, 0.3, STONE);
  k.boxF(F, 0, yd + 0.5, L, 0.35, 0, 0.55, STONE);                // corona
  k.boxF(F, 0, yd + 0.85, L, 0.3, 0, 0.62, STONE);                // fascia
}

/** The north photo shows three vertical lights and a single transom in each arched opening. */
function northWindow(k: Kit, F: Frame, center: number, y: number, w: number, h: number, transom: number, archWidth: number, glass: string, setback = 0) {
  const t = center - w / 2;
  k.window(F, t, y, w, h, { shape: 'segmental', glass, surround: ARCH, sw: archWidth, z: -setback, proj: 0.2 + setback, sill: STONE });

  // Follow the arched head with a continuous sash. Leave a reveal between the sash and the brick arch.
  const rim = 0.09, depth = 0.14 - setback, pane = 0.05 - setback;
  const outer = k.outline(t, y, w, h, 'segmental');
  const inner = k.outline(t, y, w, h, 'segmental', -rim);
  k.face(outer.map(([x, z]) => k.at(F, x, z, depth)), FRAME, F.n, [inner.map(([x, z]) => k.at(F, x, z, depth))]);
  for (let i = 0; i < inner.length; i++) {
    const [ax, ay] = inner[i], [bx, by] = inner[(i + 1) % inner.length];
    k.quad(k.at(F, ax, ay, depth), k.at(F, bx, by, depth), k.at(F, bx, by, pane), k.at(F, ax, ay, pane), FRAME);
  }

  const innerW = w - 2 * rim, bar = 0.14;
  for (let i = 1; i <= 2; i++) {
    const f = i / 3;
    const head = y + h - rim - 0.15 * innerW * (1 - Math.sin(Math.PI * f));
    k.boxF(F, t + rim + innerW * f - bar / 2, y + rim, bar, head - y - rim, pane, depth - 0.01, FRAME);
  }
  for (let i = 0; i < 3; i++) {
    const left = t + rim + innerW * i / 3 + (i === 0 ? 0 : bar / 2);
    const right = t + rim + innerW * (i + 1) / 3 - (i === 2 ? 0 : bar / 2);
    k.boxF(F, left, y + transom * h - bar / 2, right - left, bar, pane, depth - 0.01, FRAME);
  }
  return k.outline(t, y, w, h, 'segmental', archWidth);
}

function northFace(k: Kit) {
  // massing N wall z = 1280.36 (x 837.8) .. 1280.74 (x 799.4); facade 0.5 m in front of it
  const F = k.edge(837.4, 1279.87, 799.4, 1280.24, [0, -1]);
  const L = F.len, TOP = 17.9;
  const openings: V2[][] = [];
  const rollCenter = T0 + PITCH, rollHalfWidth = 1.7, rollArch = 0.3;
  const rollLeft = rollCenter - rollHalfWidth - rollArch, rollRight = rollCenter + rollHalfWidth + rollArch;
  k.boxF(F, -0.02, TOP, L + 0.04, 0.2, -0.1, 0.12, STONE);        // coping
  k.boxF(F, 0, -0.05, rollLeft, 0.9, 0, 0.1, STONE_D);
  k.boxF(F, rollRight, -0.05, L - rollRight, 0.9, 0, 0.1, STONE_D);

  // Tall ground-floor windows reflect the lane. The transom is close to mid-height.
  for (let b = 0; b < NB; b++) {
    const c = T0 + PITCH * b;
    if (b === 1) {                                                  // arched opening with a roll-up door
      const t = c - rollHalfWidth, w = 2 * rollHalfWidth;
      openings.push(k.outline(t, 0.4, w, 4.9, 'segmental', rollArch));
      k.window(F, t, 0.4, w, 4.9, { shape: 'segmental', glass: DARK, surround: ARCH, sw: rollArch, proj: 0.1, sill: '' });
      k.boxF(F, c - 1.35, -0.05, 2.7, 2.95, 0.08, 0.2, ROLL);
      for (let y = 0.3; y < 2.9; y += 0.3) k.boxF(F, c - 1.35, y, 2.7, 0.03, 0.2, 0.23, LINE);
      continue;
    }
    openings.push(northWindow(k, F, c, 0.95, 3.1, 4.35, 0.54, 0.28, 'glass:#3c4444'));
  }
  // Each outline starts with its left and right jamb feet. Fit the interior piers between them.
  const bounds = [0.45, ...Array.from({ length: NB - 1 }, (_, i) => T0 + PITCH * (i + 0.5)), L - 0.45];
  bounds.forEach((c, i) => {
    const end = i === 0 || i === NB, w = end ? 0.9 : 1.0, t = c - w / 2;
    const left = end ? t : openings[i - 1][1][0];
    const right = end ? t + w : openings[i][0][0];
    k.boxF(F, left, 0.85, right - left, 6.4 - 0.85, 0, 0.1, BRICK_P);
    k.boxF(F, t, 7.1, w, 14.5 - 7.1, 0, 0.22, BRICK_P);
    k.boxF(F, t - 0.07, 14.5, w + 0.14, 0.5, 0, 0.3, STONE);
  });
  // heavy stone string course over the ground floor
  k.boxF(F, 0, 6.55, L, 0.55, 0, 0.2, STONE_C);
  k.boxF(F, 0, 6.4, L, 0.15, 0, 0.1, STONE_C);
  // The upper transom leaves a short band of glass beneath the arch.
  for (const y0 of [7.3, 11.75]) {
    for (let b = 0; b < NB; b++) {
      const c = T0 + PITCH * b;
      openings.push(northWindow(k, F, c, y0, 2.8, 2.7, 0.72, 0.22, GLASS));
    }
  }
  // Match the brickwork to the outer edge of every arch. Keep the slab's original end returns.
  const perimeter = k.outline(0, 0, L, TOP);
  const onWall = (loop: V2[]) => loop.map(([t, y]) => k.at(F, t, y));
  k.face(onWall(perimeter), BRICK, F.n, openings.map(onWall));
  for (let i = 0; i < perimeter.length; i++) {
    const [a, b] = perimeter[i], [c, d] = perimeter[(i + 1) % perimeter.length];
    k.quad(k.at(F, a, b), k.at(F, a, b, -0.1), k.at(F, c, d, -0.1), k.at(F, c, d), BRICK);
  }
  cornice(k, F, 15.0, 0.36);
}

function thirdSouthStack(k: Kit) {
  const [x, z] = SOUTH_THIRD.a;
  const [bx, bz] = SOUTH_THIRD.b;
  const f = k.edge(x, z + 0.26, bx, bz + 0.26, [0, 1]);
  const station = 806.54 - x;
  const openings = [
    northWindow(k, f, station, 3.49, 2.88, 3.33, 0.74, 0.20, 'glass:#3e4a4e', 0.16),
    northWindow(k, f, station, 8.08, 2.94, 2.98, 0.74, 0.23, GLASS, 0.16),
    northWindow(k, f, station, 12.65, 3.04, 3.10, 0.74, 0.23, GLASS, 0.16),
  ];
  const onWall = (loop: V2[]) => loop.map(([t, y]) => k.at(f, t, y));
  // The foreground Annex cuts off the lowest storey in this photograph.
  k.face(onWall(k.outline(0, 3.18, f.len, 19.49 - 3.18)), BRICK, f.n, openings.map(onWall));
  k.boxF(f, 0, 7.58, f.len, 0.24, -0.08, 0.21, STONE_C);
  k.boxF(f, 0, 16.34, f.len, 0.34, -0.08, 0.17, STONE_C);
  cornice(k, f, 16.71, 0.40);
  k.boxF(f, 0, 19.49, f.len, 0.14, -0.12, 0.15, STONE_C);
  k.boxF(f, 0, 7.83, 0.45, 8.45, 0.02, 0.15, BRICK_P);
}

/** Two clear axes at the end of the passage between the Annex and Pratt. */
function southLane(k: Kit) {
  const a: V2 = [SOUTH_LANE.a[0], SOUTH_LANE.a[1] + 0.26];
  const b: V2 = [SOUTH_LANE.b[0], SOUTH_LANE.b[1] + 0.26];
  const out: V2 = [0, 1];
  const f = k.edge(...a, ...b, out);
  const openings: V2[][] = [];
  const heights = [2.57, 3.33, 2.98, 3.10];
  const widths = [2.75, 2.88, 2.94, 3.04];
  drawFacadeBays(k, [{ label: SOUTH_LANE.label, a, b, out, bays: 2,
    firstCenter: 2.28, pitch: 4.74, sills: [0.29, 3.49, 8.08, 12.65] }],
    (frame, center, sill, _bay, row) => {
      openings.push(northWindow(k, frame, center, sill, widths[row], heights[row],
        row === 0 ? 0.86 : 0.74, row < 2 ? 0.20 : 0.23, row < 2 ? 'glass:#3e4a4e' : GLASS));
    });
  const onWall = (loop: V2[]) => loop.map(([t, y]) => k.at(f, t, y));
  k.face(onWall(k.outline(0, 0, f.len, 19.49)), BRICK, f.n, openings.map(onWall));
  k.boxF(f, 0, -0.04, f.len, 0.10, -0.06, 0.10, STONE_D);
  k.boxF(f, 0, 7.58, f.len, 0.24, -0.08, 0.21, STONE_C);
  k.boxF(f, 0, 16.34, f.len, 0.34, -0.08, 0.17, STONE_C);
  cornice(k, f, 16.71, 0.40);
  k.boxF(f, 0, 19.49, f.len, 0.14, -0.12, 0.15, STONE_C);
  for (const t of [0.20, 4.35, 8.93]) {
    k.boxF(f, t, 7.83, 0.48, 8.45, 0.02, 0.15, BRICK_P);
  }
}

/** north face of the lower NE wing (stone base, brick, pilasters, cornice) - no windows are visible in the photo */
function wingNorth(k: Kit, xE: number, xW: number, z: number, top: number) {
  const F = k.edge(xE, z - 0.5, xW, z - 0.5, [0, -1]);
  const L = F.len, TOP = top - 0.4;
  k.boxF(F, 0, 0, L, TOP, -0.1, 0, BRICK);
  k.boxF(F, -0.02, TOP, L + 0.04, 0.2, -0.1, 0.12, STONE);
  k.boxF(F, 0, -0.05, L, 4.0 + 0.05, 0, 0.05, STONE_D);            // ashlar lower storey
  for (let y = 0.9; y < 4.0; y += 0.85) k.boxF(F, 0, y, L, 0.05, 0.05, 0.08, LINE);
  k.boxF(F, 0, 4.0, L, 0.4, 0, 0.16, STONE_C);
  const n = Math.max(1, Math.round(L / 3.3)), pw = 0.9;
  const corniceBase = TOP - 2.15;
  for (let i = 0; i <= n; i++) {
    const t0 = i === 0 ? 0 : i === n ? L - pw : (i * L) / n - pw / 2;
    k.boxF(F, t0, 4.4, pw, corniceBase - 4.4, 0, 0.2, BRICK_P);
  }
  cornice(k, F, corniceBase, 0.36);
}

function eastEnd(k: Kit) {
  // massing E wall x = 852.31 (z 1289.4) .. 852.1 (z 1271.46); facade 0.5 m in front of it
  const F = k.edge(852.81, 1289.39, 852.6, 1271.02, [1, 0]);
  const L = F.len, corniceBase = 8.35;
  k.boxF(F, 0, 0, L, corniceBase + 2.15, -0.1, 0, BRICK);          // the top fascia caps this end
  // ashlar base up to the brick
  k.boxF(F, 0, -0.05, L, 4.2 + 0.05, 0, 0.06, STONE_D);
  for (const y of [0.9, 1.8, 2.7, 3.6]) k.boxF(F, 0, y, L, 0.06, 0.06, 0.1, LINE);
  k.boxF(F, 0, 4.2, L, 0.35, 0, 0.16, STONE_C);                    // string course on top of the base
  // light stone pilasters between small square windows: 8 bays of 2.24 m (measured from the Aug 2024 photo)
  const n = 8, pw = 0.8;
  for (let i = 0; i <= n; i++) {
    const t0 = i === 0 ? 0 : i === n ? L - pw : (i * L) / n - pw / 2;
    k.boxF(F, t0, 4.55, pw, 8.0 - 4.55, 0, 0.2, STONE);
    k.boxF(F, t0 - 0.07, 8.0, pw + 0.14, 0.35, 0, 0.28, STONE);
  }
  for (let i = 0; i < n; i++) {
    const c = ((i + 0.5) * L) / n;
    k.window(F, c - 0.45, 6.9, 0.9, 0.85, { glass: GLASS, frame: FRAME, panes: [2, 1], surround: STONE, sw: 0.1, proj: 0.08, sill: STONE });
  }
  cornice(k, F, corniceBase, 0.36);
  // Narrow lower lights between the shoulder entrance and the projecting corner porch.
  for (const t of [3.45, 5.9, 8.35]) {
    k.window(F, t, 2.0, 0.42, 1.42, { glass: GLASS, frame: FRAME, panes: [1, 3], surround: STONE, sw: 0.09, z: 0.075 });
  }
  for (const t of [3.4, 6.0, 8.6]) {
    k.window(F, t, 0.22, 0.72, 0.84, { glass: GLASS, frame: FRAME, panes: [2, 1], surround: STONE_D, sw: 0.08, z: 0.075 });
  }
}

const model: BuildingModel = {
  name: 'Sandford Fleming Building',
  overlay: true,
  facades: [
    { label: 'Sandford Fleming, N face (Galbraith Rd)', a: [837.4, 1280.37], b: [799.4, 1280.74], photos: 2 },
    { label: 'Sandford Fleming, NE wing north faces', a: [852.1, 1271.46], b: [837.74, 1275.0], photos: 1 },
    { label: 'Sandford Fleming, E end (King\'s College Circle)', a: [852.31, 1289.39], b: [852.1, 1271.46], photos: 3 },
    ...approachFacades,
    SOUTH_LANE,
    SOUTH_THIRD,
  ],
  views: [
    { label: 'SV Galbraith Rd Oct 2020, h164 p25 front-on', lat: 43.660489, lon: -79.3954075, heading: 164, pitch: 25, fov: 75, eye: 2.5, imageSize: [800, 729], ref: '../map-pipeline/reference/photos/sandford-fleming-building/st_2020-10_h164_p25_1.jpg' },
    { label: 'SV Galbraith Rd Oct 2020, h74 p20 oblique', lat: 43.6603741, lon: -79.3958836, heading: 74, pitch: 20, fov: 75, eye: 2.5, imageSize: [800, 729], ref: '../map-pipeline/reference/photos/sandford-fleming-building/st_2020-10_h74_p20_2.jpg' },
    { label: 'SV King\'s College Circle May 2021, h307 p20 E end', lat: 43.6604595, lon: -79.3949744, heading: 307, pitch: 20, fov: 75, eye: 2.5, imageSize: [800, 729], ref: '../map-pipeline/reference/photos/sandford-fleming-building/st_2021-05_h307_p20_1.jpg' },
    { label: 'SV King\'s College Circle Aug 2024, h256 p25 E end (tree)', lat: 43.660402, lon: -79.3946948, heading: 256, pitch: 25, fov: 75, eye: 2.5, imageSize: [800, 729], ref: '../map-pipeline/reference/photos/sandford-fleming-building/st_2024-08_h256_p25_2.jpg' },
    ...approachViews,
    { label: 'South lane toward Sandford Fleming (Aug 2024)', imageSize: [800, 729],
      lat: 43.6596264, lon: -79.3951614, heading: 344, pitch: 20.84, fov: 82.35, eye: 2.5,
      ref: '../map-pipeline/reference/photos/sandford-fleming-building/st_2024-08_h344_p22_1.jpg' },
    southPavilionView,
    { label:'Baker, winter signed shoulder entrance (local door fit)', imageSize:[1140,760],
      cam:[876,1.7,1326.4], look:[851,3.65,1324.08], fov:53.13,
      ref:'https://orientation.engsci.utoronto.ca/wp-content/uploads/2021/07/sf.jpg' },
    { label: 'Ehrenworth, south stack behind the signed Annex entrance (reprojected detail)',
      cam: [816.6226, 2.3068, 1357.5644], look: [803.3614, 13.081, 1347.1692], fov: 45.0665, imageSize: [780, 820],
      ref: 'https://www.engineering.utoronto.ca/wp-content/uploads/sites/28/2024/12/18013-UofT-Engineering_Final-Book-LowRes-3.pdf#page=67' },
  ],
  build(k) {
    northFace(k);
    wingNorth(k, 847.44, 837.8, 1274.95, 10.26);      // z 1274.95 face
    wingNorth(k, 852.6, 847.44, 1271.5, 10.26);       // north face meets the east skin at the outer corner
    eastEnd(k);
    drawPavilionPorch(k);
    drawApproach(k);
    southLane(k);
    thirdSouthStack(k);
  },
};
export default model;
