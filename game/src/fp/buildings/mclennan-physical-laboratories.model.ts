import { drawFacadeBays } from '../kit/facadeBays';
import { facadeInscription } from '../kit/facadeInscription';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { buildMcLennanHuron, huronFacades, huronViews } from './mclennan-huron';
import { buildMcLennanWingExtension, extensionFacades, extensionLabBaseGlass, extensionViews } from './mclennan-wing-extension';

const PIER = 'concrete:#c9bda4', PANEL = 'concrete:#b5a88c', SPANDREL = 'concrete:#64594e';
const GLASS = 'glass:#778992', FRAME = 'paint:#bfc1b5', BASE = 'glass:#404b4a';
const TOP = 56.09, FIRST = 4.1;
const AGGREGATE = 'brick:#635d50,#6f6759';
const ROOF_SCREEN = 'paint:#475454', ENTRY_GLASS = 'glass:#61787b';
const PHOTO_DIR = '../map-pipeline/reference/photos/mclennan-physical-laboratories/';
const EAST_TOWER = { label: 'Burton Tower, east over the St. George entrance', a: [596.39, 1210.11] as V2, b: [596.34, 1183.81] as V2, photos: 2 };
const NORTH_TOWER = { label: 'Burton Tower, north upper return', a: [596.34, 1183.81] as V2, b: [570.62, 1183.71] as V2, photos: 1 };
const ENTRY = { label: 'St. George forecourt entrance glazing', a: [612.35, 1185.71] as V2, b: [612.51, 1170.78] as V2, photos: 2 };
const VESTIBULE = { label: 'St. George forecourt vestibule', a: [615.36, 1185.42] as V2, b: [615.35, 1175.58] as V2, photos: 2 };
const LAB = { label: 'St. George laboratory wing, four ribbon bays', a: [620.76, 1170.64] as V2, b: [620.61, 1139.44] as V2, photos: 2 };
const LAB_NORTH = { label: 'Courtyard laboratory wing, north ribbon bays', a: LAB.b, b: [620.5, 1114.73] as V2, photos: 1 };
const LAB_RETURN = { label: 'St. George laboratory wing, south corner return', a: [612.52, 1170.67] as V2, b: [620.76, 1170.64] as V2, photos: 1 };
const LOW_CORNER = { label: 'St. George forecourt, low south block', a: [625.24, 1204.29] as V2, b: [625.27, 1189.87] as V2, photos: 2 };
const LOW_NORTH = { label: 'St. George forecourt, south brick return', a: [615.36, 1185.42] as V2, b: [622.16, 1185.47] as V2, photos: 2 };
const LOW_GLAZED_CORNER = { label: 'St. George forecourt, glazed corner of the south block', a: [622.15, 1186.52] as V2, b: [624.14, 1186.53] as V2, photos: 1 };
const LOW_GLAZED_EAST = { label: 'St. George forecourt, east glazing of the south block', a: [624.14, 1186.53] as V2, b: [624.14, 1189.06] as V2, photos: 1 };
const SOUTH_LOBBY = { label: 'Ursula Franklin recessed lobby', a: [596.41, 1203.03] as V2, b: [603.99, 1203.06] as V2, photos: 2 };
const PODIUM_WEST = { label: 'Ursula Franklin entrance court, glazed podium return', a: [603.99, 1203.06] as V2, b: [603.95, 1224.05] as V2, photos: 1 };
const PODIUM_SOUTH = { label: 'Ursula Franklin podium, glazed stair corner', a: [603.95, 1224.05] as V2, b: [605.59, 1224.05] as V2, photos: 1 };
const PODIUM_BRICK = { label: 'Ursula Franklin podium, brick beside the stair', a: [605.58, 1224.79] as V2, b: [612.2, 1224.8175] as V2, photos: 1 };

/** A pair of window lights between deep continuous concrete piers. The dark aggregate
 * panel and the warm concrete upstand occupy different parts of the floor band. */
function towerFace(k: Kit, frame: Frame, lastCoveredRow = -1) {
  const F = { ...frame, o: frame.o.clone().addScaledVector(frame.n, 0.32) };
  const wall = (t: number, y: number, w: number, h: number, depth: number, mat: string) =>
    k.quad(k.at(F,t,y,depth), k.at(F,t+w,y,depth), k.at(F,t+w,y+h,depth), k.at(F,t,y+h,depth), mat, F.n);
  const bays = 4, bay = F.len / bays, pier = 0.92, height = (TOP - FIRST - 0.22) / 15;
  const level = lastCoveredRow < 0 ? 0 : FIRST + (lastCoveredRow + 1) * height;
  wall(0, level, F.len, TOP - level, 0.02, PANEL);
  for (let b = 0; b <= bays; b++) {
    const start = Math.max(0, b * bay - pier / 2), end = Math.min(F.len, b * bay + pier / 2);
    k.boxF(F, start, level, end - start, TOP - level, 0.04, 0.62, PIER);
    if (b === bays) continue;
    const left = b * bay + pier / 2, width = bay - pier;
    if (lastCoveredRow < 0) {
      wall(left, 0.22, width, FIRST - 0.22, 0.04, BASE);
      for (let col = 1; col < 5; col++) wall(left + width * col / 5 - 0.035, 0.62, 0.07, 3.42, 0.09, FRAME);
      wall(left, 0.62, width, 0.09, 0.08, PANEL);
      wall(left, 2.67, width, 0.063, 0.10, FRAME);
      k.boxF(F, left, FIRST - 0.11, width, 0.09, 0.09, 0.37, SPANDREL);
    }
    for (let row = lastCoveredRow + 1; row < 15; row++) {
      const y = FIRST + row * height, sill = y + height * 0.40, glassH = height * 0.43;
      for (let light = 0; light < 2; light++) {
        const t = left + light * width / 2 + 0.07, w = width / 2 - 0.14;
        k.boxF(F, t, y, w, height * 0.40 - 0.025, 0.05, 0.14, SPANDREL);
        wall(t, sill, w, glassH, 0.07, GLASS);
        const divisions = lastCoveredRow < 0 || row < 7 ? 3 : 1;
        for (let j = 0; j <= divisions; j++) wall(t, sill + j * (glassH - 0.035) / divisions, w, 0.035, 0.105, FRAME);
        if (lastCoveredRow < 0 || row < 7) wall(t + w * 0.50 - 0.02, sill + 0.01, 0.04, glassH - 0.02, 0.12, FRAME);
      }
    }
    const divider = Math.max(FIRST, level);
    k.boxF(F, left + width / 2 - 0.06, divider, 0.12, TOP - divider - 0.22, 0.05, 0.24, PIER);
  }
  k.boxF(F, 0, TOP, F.len, 0.09, 0.02, 0.65, PIER);
}

function wallFrame(k: Kit, { a, b }: { a: V2; b: V2 }, out: V2) {
  const f = k.edge(...a, ...b, out);
  return { ...f, o: f.o.clone().addScaledVector(f.n, 0.46) };
}

function laboratory(k: Kit) {
  const run = { ...LAB, b: LAB_NORTH.b };
  const f = wallFrame(k, run, [1, 0]), corner = wallFrame(k, LAB_RETURN, [0, 1]);
  const height = 13.19, bays = 7, pitch = f.len / bays;
  // The pale frame stands forward of the low glazing, leaving a visible soffit.
  const low = { ...f, o: k.at(f, 0, 0, -0.22) };
  k.boxF(low, 0, 0, low.len, 3.12, -0.025, 0, AGGREGATE);
  k.boxF(f, 0, 3.12, f.len, height - 3.12, -0.23, 0, AGGREGATE);
  for (const [y, h] of [[3.12, 0.91], [7.10, 0.91], [11.22, 1.97]]) {
    k.boxF(f, 0, y, f.len, h, 0.012, 0.16, PANEL);
  }
  for (let i = 0; i <= bays; i++) {
    const x = Math.max(0, i * pitch - 0.34), end = Math.min(f.len, i * pitch + 0.34);
    k.boxF(f, x, 0, end - x, 13.16, -0.23, 0.36, PIER);
  }
  drawFacadeBays(k, [{ ...run, out: [1, 0], bays, sills: [1.94, 5.88, 10.10] }],
    (_, center, sill, column, row) => {
      const width = pitch - 0.78, left = center - width / 2;
      const wall = row === 0 ? low : f;
      k.window(wall, left, sill, width, row === 0 ? 1.15 : 1.08,
        { glass: row === 0 ? (column < 4 ? extensionLabBaseGlass : BASE) : GLASS, frame: FRAME, panes: [7, 3], sill: '' });
      if (row === 1 && (column === 2 || column === 4)) {
        const grille = left + width * 3 / 7;
        k.boxF(wall, grille, sill, width / 7, 1.07, 0.10, 0.145, ROOF_SCREEN);
        for (let bar = 1; bar < 7; bar++)
          k.boxF(wall, grille + 0.035, sill + bar * 0.145, width / 7 - 0.07, 0.03, 0.145, 0.164, FRAME);
      }
    });
  k.boxF(f, 0, height, f.len, 0.12, -0.53, 0.39, PIER);

  const lowCorner = { ...corner, o: k.at(corner, 0, 0, -0.20) };
  k.boxF(lowCorner, 0, 0, lowCorner.len, 3.12, -0.025, 0, AGGREGATE);
  k.boxF(corner, 0, 3.12, corner.len, height - 3.12, -0.21, 0, AGGREGATE);
  for (const [y, h] of [[3.12, 0.91], [7.10, 0.91], [11.22, 1.97]])
    k.boxF(corner, 0, y, corner.len, h, 0.012, 0.16, PANEL);
  for (const [wall, y, h] of [[lowCorner, 1.94, 1.15], [corner, 5.88, 1.08], [corner, 10.10, 1.08]] as const)
    k.window(wall, 0.12, y, wall.len - 0.47, h, { glass: wall === lowCorner ? extensionLabBaseGlass : GLASS, frame: FRAME, panes: [7, 3], sill: '' });
  k.boxF(corner, corner.len - 0.33, 0, 0.33, 13.16, -0.21, 0.29, PIER);
  const cornerEnd = k.at(corner, corner.len, 0);
  const ribbonStart = k.at(f, 0, 0, 0.01);
  k.quad(cornerEnd, ribbonStart, ribbonStart.clone().setY(height), cornerEnd.clone().setY(height),
    PIER, f.n.clone().add(corner.n));

  // The dated frontal source shows a dark screen set behind the south end of the coping.
  const screen = { ...f, o: k.at(f, 0, 0, -1.22) };
  k.boxF(screen, 0.58, 13.19, 28.15, 1.87, -0.25, 0.02, ROOF_SCREEN);
  for (let t = 1.6; t < 28.7; t += 1.75)
    k.boxF(screen, t, 13.20, 0.035, 1.84, 0.024, 0.042, FRAME);
}

function eastEntrance(k: Kit) {
  const f = wallFrame(k, ENTRY, [1, 0]), bays = 5, pitch = f.len / bays;
  k.boxF(f, 0, 0, f.len, 11.0, -0.08, 0, SPANDREL);
  for (const [y, h] of [[0.03, 0.53], [4.18, 0.52], [5.12, 0.88], [9.62, 1.38]]) {
    k.boxF(f, 0, y, f.len, h, 0.015, 0.17, PANEL);
  }
  for (let i = 0; i <= bays; i++) {
    const x = Math.max(0, i * pitch - 0.16), end = Math.min(f.len, i * pitch + 0.16);
    k.boxF(f, x, 0.56, end - x, 10.39, 0.18, 0.46, PIER);
    if (i === bays) continue;
    const left = i * pitch + 0.19, width = pitch - 0.38;
    for (const [y, h, rows] of [[0.59, 3.52, 5], [4.75, 0.32, 1], [6.07, 3.48, 7]])
      k.window(f, left, y, width, h, { glass: y < 6 ? BASE : ENTRY_GLASS, frame: FRAME, panes: [2, rows], sill: '' });
  }
  // City 992 is the actual projecting vestibule. It hides the central ground
  // bays of the older wall behind it and determines the doorway plane.
  const vestibule = wallFrame(k, VESTIBULE, [1, 0]);
  const start = 4.29, width = 5.38;
  const landing = 0.56;
  k.boxF(vestibule, 0, 0, vestibule.len, 3.18, -0.08, 0, SPANDREL);
  k.boxF(vestibule, 0, 0.04, vestibule.len, 0.50, 0.013, 0.18, PANEL);
  k.boxF(vestibule, 0, 2.91, vestibule.len, 0.26, 0.012, 0.20, PANEL);
  for (const left of [0.19, 1.66, 3.13]) {
    k.window(vestibule, left, 0.59, 1.38, 2.27, { glass: ENTRY_GLASS, frame: FRAME, panes: [2, 3] });
  }
  const leaf = .99, jamb = .05, sidelight = (width-2*jamb-4*leaf)/3;
  for (let i = 0; i < 4; i++) {
    const left = start+jamb+i*(leaf+sidelight);
    // MP137 shows four aluminium leaves with deep side stiles, a broad bottom rail
    // and two panes per leaf. The pull is set toward the meeting stile.
    const trim = 'paint:#b9bab3', stile = .105, clear = leaf-2*stile;
    k.boxF(vestibule,left,.57,leaf,2.28,.04,.13,'glass:#242d2a');
    for (const x of [left,left+leaf-stile]) k.boxF(vestibule,x,.57,stile,2.28,.14,.215,trim);
    for (const [y,h] of [[.57,.205],[1.43,.11],[2.69,.16]]) {
      k.boxF(vestibule,left+stile,y,clear,h,.14,.215,trim);
    }
    const handle=left+(i%2===0 ? leaf-.21 : .18);
    for (const y of [1.37,1.62]) k.boxF(vestibule,handle,y,.031,.03,.22,.288,FRAME);
    k.boxF(vestibule,handle,1.37,.031,.28,.288,.324,FRAME);
    if (i<3) {
      const fixed=left+leaf;
      k.boxF(vestibule,fixed,.57,sidelight,2.28,.04,.093,'glass:#515855');
      for (const t of [fixed+.012,fixed+sidelight-.045])
        k.boxF(vestibule,t,.57,.035,2.28,.10,.16,trim);
      for (const y of [.65,1.32,2.78])
        k.boxF(vestibule,fixed+.047,y,sidelight-.092,.045,.10,.158,FRAME);
    }
  }
  k.boxF(vestibule, 0, 3.19, vestibule.len, 0.15, -3.35, 0.25, PANEL);
  k.boxF(vestibule, start - 0.22, 2.92, width + 0.44, .43, 0.26, 0.92, 'paint:#45433d');
  facadeInscription(k,vestibule,'MCLENNAN PHYSICAL LABORATORIES',start+width/2,3.055,.14,.934,
    'paint:#e1dfcf',.176);
  k.boxF(vestibule, start - 0.14, 2.875, width + 0.28, 0.045, 0.22, 0.85, PANEL);
  const southSide = k.edge(612.36, 1185.81, 615.82, 1185.52, [0, 1]);
  const northSide = k.edge(612.39, 1175.53, 615.81, 1175.47, [0, -1]);
  for (const side of [northSide, southSide]) {
    k.boxF(side, 0, 0, side.len, landing, -0.08, 0.025, PANEL);
    k.boxF(side, 0, landing, side.len, 2.61, -0.05, 0.06, SPANDREL);
    k.window(side, 0.16, 0.66, side.len - 0.32, 2.34,
      { glass: ENTRY_GLASS, frame: FRAME, panes: [4, 3], z: 0.07, sill: '' });
  }

  // Building apron, threshold and stair at the end of the public approach.
  k.boxF(vestibule, -3.15, -0.07, 18.30, landing + 0.07, -3.29, 1.21, PANEL);
  const stairStart = start - 0.49, stairWidth = width + 0.98;
  for (let i = 0; i < 3; i++) {
    const y = i * landing / 3;
    k.boxF(vestibule, stairStart, y, stairWidth, landing / 3,
      1.21, 2.47 - i * 0.42, PIER);
  }
  for (const t of [stairStart - 0.05, stairStart + stairWidth - 0.01]) {
    for (const d of [1.24, 2.34]) k.boxF(vestibule, t, 0.18, 0.06, 1.0, d, d + 0.055, FRAME);
    k.quad(k.at(vestibule, t, 1.38, 1.23), k.at(vestibule, t, 1.06, 2.40),
      k.at(vestibule, t + 0.06, 1.06, 2.40), k.at(vestibule, t + 0.06, 1.38, 1.23), FRAME);
  }
}

function lowCorner(k: Kit) {
  const f = wallFrame(k, LOW_CORNER, [1, 0]);
  const north = wallFrame(k, LOW_NORTH, [0, -1]);
  k.boxF(f, 0, 0, f.len, 10.03, -0.10, 0, AGGREGATE);
  k.boxF(f, 0, 0.02, f.len, 0.58, 0.015, 0.13, PANEL);
  k.boxF(f, 0, 10.03, f.len, 0.11, -0.30, 0.12, ROOF_SCREEN);
  k.boxF(north, 0, 0, north.len, 11.03, -0.08, 0.02, AGGREGATE);
  k.boxF(north, 0, 0.02, north.len, 0.64, 0.03, 0.10, PANEL);
  k.boxF(north, 0, 11.03, north.len, 0.11, -0.09, 0.18, PIER);
  const screen = wallFrame(k, { a: [608.15, 1189.57], b: [624.14, 1189.39] }, [0, -1]);
  k.boxF(screen, 0, 11.14, screen.len, 2.52, -0.30, -0.13, ROOF_SCREEN);
  for (let t = 0.22; t < screen.len; t += 1.05)
    k.boxF(screen, t, 11.15, 0.048, 2.48, -0.125, -0.085, ROOF_SCREEN);

  // The narrow glazed corner separates the two brick planes.
  const glazed = wallFrame(k, LOW_GLAZED_CORNER, [0, -1]);
  const easternGlass = wallFrame(k, LOW_GLAZED_EAST, [1, 0]);
  for (const corner of [glazed, easternGlass]) {
    k.boxF(corner, 0, 0, corner.len, 11.03, -0.12, 0.045, PANEL);
    for (const [y, h, rows] of [[0.66, 3.83, 5], [5.14, 0.54, 1], [6.41, 3.21, 6]])
      k.window(corner, 0.10, y, corner.len - 0.20, h, { glass: ENTRY_GLASS, frame: FRAME, panes: [1, rows], sill: '' });
  }
  const join = k.at(north, north.len, 0);
  const cheekFront = join.clone().addScaledVector(north.u, 0.32);
  const cheekBack = glazed.o.clone().addScaledVector(north.u, 0.32);
  k.quad(join, cheekFront, cheekFront.clone().setY(11.03), join.clone().setY(11.03), AGGREGATE, north.n);
  k.quad(cheekFront, cheekBack, cheekBack.clone().setY(11.03), cheekFront.clone().setY(11.03), AGGREGATE, north.u);
  k.quad(cheekBack, glazed.o, glazed.o.clone().setY(11.03), cheekBack.clone().setY(11.03), AGGREGATE, north.n);
  const glassEnd = k.at(glazed, glazed.len, 0);
  k.quad(glassEnd, easternGlass.o, easternGlass.o.clone().setY(11.03), glassEnd.clone().setY(11.03),
    PANEL, glazed.n.clone().add(easternGlass.n));
  // Short masonry step between the glazed corner and the blank 987 flank.
  const eastEnd = k.at(easternGlass, easternGlass.len, 0);
  const flankStart = k.at(f, f.len, 0);
  k.quad(eastEnd, flankStart, flankStart.clone().setY(10.03), eastEnd.clone().setY(10.03), AGGREGATE, north.n);
}

function southApproach(k: Kit) {
  const lobby = wallFrame(k, SOUTH_LOBBY, [0, 1]);
  const returnWall = wallFrame(k, PODIUM_WEST, [-1, 0]);
  // The photo resolves the near faces separately from the setback in City parts 989/995.
  const outer = k.edge(603.74, 1226.42, 605.54, 1226.42, [0, 1]);
  const brick = k.edge(605.54, 1226.42, 612.2, 1226.45, [0, 1]);
  const top = 11.04, deck = 1.40, stairTop = 1.55, lobbyTop = 13.04;
  k.boxF(lobby, 0, 0, lobby.len, lobbyTop, -0.12, 0, SPANDREL);
  k.boxF(lobby, 0, 11.65, lobby.len, lobbyTop - 11.65, 0.01, 0.14, PANEL);
  k.boxF(lobby, 0, 6.96, lobby.len, 1.04, 0.01, 0.14, PANEL);
  k.window(lobby, 0.13, 8.05, lobby.len - 0.26, 0.90,
    { glass: BASE, frame: FRAME, panes: [5, 2], sill: '' });
  k.window(lobby, 0.13, 9.03, lobby.len - 0.26, 2.57,
    { glass: ENTRY_GLASS, frame: FRAME, panes: [5, 3], sill: '' });
  k.window(lobby, 0.13, deck, lobby.len - 0.26, 5.51,
    { glass: BASE, frame: FRAME, panes: [5, 4], sill: '' });
  const doors = (lobby.len - 4.1) / 2;
  for (let i = 0; i < 4; i++) {
    const t = doors + i * 1.025;
    k.window(lobby, t + 0.06, deck + 0.032, 0.905, 2.31,
      { glass: BASE, surround: FRAME, sw: 0.047, proj: 0.14, z: 0.072, sill: '' });
    k.boxF(lobby, t + 0.065, deck + 0.93, 0.895, 0.33, 0.147, 0.18, PANEL);
    k.boxF(lobby, t + (i % 2 ? 0.12 : 0.76), deck + 0.97, 0.17, 0.045, 0.184, 0.232, FRAME);
  }
  k.boxF(lobby, doors - 0.12, deck + 2.40, 4.34, 0.095, 0.11, 0.26, FRAME);
  for (let i = 0; i < 3; i++)
    k.boxF(lobby, doors + 0.035 + i * 1.36, deck + 2.52, 1.29, 0.31, 0.12, 0.15, 'paint:#284879');
  // The ClassFind approach shows a dark inboard cheek behind the tower pier.
  // Cover the exposed stock panel on this short lower cheek only.
  const cheek = k.edge(596.91, 1203.44, 596.87, 1210.39, [1, 0]);
  k.boxF(cheek, 0, 0, cheek.len, 6.68, -0.48, 0.02, SPANDREL);
  k.boxF(cheek, 0, 6.68, cheek.len, 7.76, -0.48, 0.005, PANEL);
  const cheekNose = k.edge(596.39, 1210.79, 596.87, 1210.39, [0, 1]);
  k.boxF(cheekNose, 0, 0.03, cheekNose.len, 18.22, -0.10, 0.012, PIER);

  k.boxF(returnWall, 0, 0, returnWall.len, top, -0.10, 0, PANEL);
  const pitch = returnWall.len / 6;
  for (let i = 0; i < 6; i++) {
    const t = i * pitch;
    k.boxF(returnWall, t, deck, 0.22, top - deck, 0.015, 0.29, PIER);
    for (const [y, h, rows] of [[deck + 0.10, 3.10, 4], [5.14, 0.54, 1], [6.64, 3.58, 6]])
      k.window(returnWall, t + 0.40, y, pitch - 0.72, h,
        { glass: y < 5 ? BASE : ENTRY_GLASS, frame: FRAME, panes: [2, rows], sill: '' });
  }
  // Project the actual glazed end in front of the stepped City outlines. The
  // opaque return behind the sash also closes the narrow stock-window seam.
  const westCorner = k.at(returnWall, returnWall.len, 0);
  const noseReturn = k.edge(westCorner.x, westCorner.z, outer.o.x, outer.o.z, [-1, 0]);
  k.boxF(noseReturn, 0, 0.78, noseReturn.len, top - 0.78, -0.11, 0, PANEL);
  for (const [y, h, rows] of [[1.74, 3.03, 4], [5.49, 0.54, 1], [6.77, 3.49, 6]] as const) {
    k.window(noseReturn, 0.17, y, noseReturn.len - 0.34, h,
      { glass: y < 5 ? BASE : ENTRY_GLASS, frame: FRAME, panes: [1, rows], sill: '' });
    k.window(outer, 0.31, y, outer.len - 0.84, h,
      { glass: y < 5 ? BASE : ENTRY_GLASS, frame: FRAME, panes: [1, rows], sill: '' });
  }
  for (const face of [noseReturn, outer]) {
    for (const [y, h] of [[4.97, 0.24], [6.11, 0.44], [10.33, 0.57]])
      k.boxF(face, 0.025, y, face.len - 0.05, h, 0.018, 0.20, PANEL);
  }
  k.boxF(outer, 0, 1.56, outer.len, top - 1.56, -0.15, 0, PANEL);
  k.boxF(outer, -0.018, 1.62, 0.278, top - 1.64, -0.04, 0.055, PIER);
  k.boxF(outer, outer.len - 0.44, 1.62, 0.458, top - 1.64, -0.10, 0.069, PIER);
  k.boxF(brick, 0, 1.56, brick.len, top - 1.56, -0.16, 0, AGGREGATE);
  const brickEnd = k.edge(612.2, 1226.45, 612.2, 1224.70, [1, 0]);
  k.boxF(brickEnd, 0, 1.56, brickEnd.len, top - 1.56, -0.065, 0, AGGREGATE);
  for (const face of [outer, brick]) {
    k.boxF(face, 0, 0.89, face.len, 0.67, -0.60, 0.03, PANEL);
    k.boxF(face, 0, 0.015, face.len, 0.84, -1.34, -0.70, SPANDREL);
  }

  // The west and south slabs wrap the tower and meet the landing at the recessed lobby.
  const head = 1224.55, foot = 1227.56, left = 598.82;
  const levelChange = 1221.45;
  const patio: V2[] = [[567.83, 1186.0], [570.57, 1186.0], [570.57, 1210.02],
    [596.41, 1210.12], [596.41, levelChange], [left, levelChange], [left, head], [567.83, 1221.49]];
  const patioBase: V2[] = [[568.43, 1186.0], [570.57, 1186.0], [570.57, 1210.02],
    [596.41, 1210.12], [596.41, levelChange], [left, levelChange], [left, head - 0.61], [568.43, 1220.94]];
  k.prism(patioBase, 0.01, 0.77, SPANDREL);
  k.prism(patio, 0.77, stairTop, PANEL, PIER);
  const apron = k.edge(596.48, 1203.48, 603.48, 1203.50, [0, 1]);
  k.face(patio.map(([x, z]) => apron.o.clone().set(x, 0.77, z)), SPANDREL, apron.o.clone().set(0, -1, 0));
  const basement = k.edge(586.85, 1222.86, 596.25, 1223.76, [0, 1]);
  k.window(basement, 0.05, 0.10, basement.len - 0.10, 0.48,
    { glass: 'glass:#293737', frame: FRAME, panes: [5, 1], sill: '' });
  const landingDepth = levelChange - 1203.48, landingLip = head - 1203.48;
  k.boxF(apron, 0, 0.012, apron.len, deck - 0.012, 0.01, landingDepth, PANEL);
  const landingLeft = left - 596.48;
  k.boxF(apron, landingLeft, 0.013, apron.len - landingLeft, deck - 0.013, landingDepth, landingLip, PANEL);
  for (const [a, b, start, end, lower, upper] of [
    [0, apron.len, 0.02, landingDepth, deck + 0.002, stairTop - 0.016],
    [landingLeft, apron.len, landingDepth, landingLip, stairTop - 0.016, stairTop],
  ]) {
    k.quad(k.at(apron, a, lower, start), k.at(apron, a, upper, end),
      k.at(apron, b, upper, end), k.at(apron, b, lower, start), PANEL);
  }
  const steps = 9, rise = stairTop / steps, run = (foot - head) / steps;
  const east = (z: number) => 603.49 + 0.43 * (z - head) / (foot - head);
  const stair = k.edge(left, head, left + 1, head, [0, 1]);
  for (let i = 0; i < steps; i++) {
    const z = foot - i * run;
    const tread: V2[] = [[left, head], [east(head), head], [east(z), z], [left, z]];
    k.prism(tread, rise * i, rise * (i + 1), PANEL, PIER);
  }
  const rail = (a: V2, b: V2, out: V2) => {
    const r = k.edge(...a, ...b, out);
    k.boxF(r, 0, stairTop + 0.99, r.len, 0.075, 0, 0.065, ROOF_SCREEN);
    for (let t = 0.07; t < r.len; t += 0.34)
      k.boxF(r, t, stairTop + 0.01, 0.038, 0.98, 0.015, 0.048, ROOF_SCREEN);
  };
  rail([567.87, 1186.1], [567.87, 1221.43], [-1, 0]);
  rail([567.90, 1221.44], [left + 0.08, head - 0.035], [0, 1]);
  for (const [start, end] of [[left + 0.15, left + 0.24], [601.32, 601.39], [603.37, 603.66]]) {
    const x = (d: number) => start + (end - start) * d / (foot - head) - left;
    const endDepth = foot - head - 0.11;
    for (let i = 0; i < steps; i++) {
      const d = i * run + 0.12, y = stairTop - i * rise;
      k.boxF(stair, x(d) - 0.02, y - 0.045, 0.048, 0.99, d, d + 0.045, ROOF_SCREEN);
    }
    const headRail = stairTop + 1.01, footRail = rise + 0.91;
    const a = k.at(stair, x(0) - 0.037, headRail, 0),
      b = k.at(stair, x(endDepth) - 0.037, footRail, endDepth);
    const c = k.at(stair, x(endDepth) + 0.046, footRail, endDepth),
      d = k.at(stair, x(0) + 0.046, headRail, 0);
    k.quad(a, d, c, b, ROOF_SCREEN);
    k.quad(a, b, b.clone().setY(footRail - 0.10), a.clone().setY(headRail - 0.10), ROOF_SCREEN);
    k.quad(c, d, d.clone().setY(headRail - 0.10), c.clone().setY(footRail - 0.10), ROOF_SCREEN);
  }
}

const model: BuildingModel = {
  name: 'McLennan Physical Laboratories',
  overlay: true,
  facades: [
    { label: 'Burton Tower, south toward Ursula Franklin', a: [570.57,1210.01], b: [596.39,1210.11], photos: 1 },
    { label: 'Burton Tower, Huron Street return', a: [570.62,1183.71], b: [570.57,1210.01], photos: 1 },
    EAST_TOWER, NORTH_TOWER, ENTRY, VESTIBULE, LAB, LAB_NORTH, LAB_RETURN, LOW_CORNER, LOW_NORTH,
    LOW_GLAZED_CORNER, LOW_GLAZED_EAST,
    SOUTH_LOBBY, PODIUM_WEST, PODIUM_SOUTH, PODIUM_BRICK,
    ...huronFacades,
    ...extensionFacades,
  ],
  views: [
    { label: 'Burton Tower from the Huron and Ursula Franklin approach', cam: [554.5,2.1,1239], look: [581,25,1201], fov: 76 },
    { label: 'McLennan tower and lab wings', cam: [531,57,1267], look: [595,21,1175], fov: 65 },
    { label: 'St. George forecourt, near-frontal (Mutovkin, 2001)', imageSize: [1024,768],
      cam: [721.79,2.78,1180.37], look: [691.93,7.93,1177.48], fov: 40.80, ref: PHOTO_DIR + 'source-50945701457.jpg' },
    { label: 'St. George forecourt, north oblique (Mutovkin, 2001)', imageSize: [1024,768],
      cam: [706.76,2.69,1154.20], look: [678.66,7.20,1164.70], fov: 45.64, ref: PHOTO_DIR + 'source-50944903288.jpg' },
    { label: 'Huron and Ursula Franklin corner (Sutherland, 2011)', imageSize: [765,1024],
      cam: [530.70,3.20,1253.23], look: [550.97,12.25,1231.11], fov: 42.25, ref: PHOTO_DIR + 'source-5770247756.jpg' },
    { label: 'St. George vestibule and facing returns (ClassFind MP137)', imageSize: [1080,720],
      cam: [646.4,1.65,1178.7], look: [612.66,3.45,1178.65], fov: 60.2, ref: 'https://www.classfind.com/toronto/720/mp11.jpg' },
    { label: 'Ursula Franklin steps and recessed lobby (ClassFind MP102)', imageSize: [1920,1280],
      cam: [600.0,1.65,1237.7], look: [600.7,3.35,1202.9], fov: 78.3, ref: 'https://www.classfind.com/toronto/1080/mp1.jpg' },
    { label: 'Courtyard laboratory ribbons (Sheela Manek, Physics gallery)', imageSize: [2016,1512],
      cam: [638.64,1.67,1167.28], look: [622.25,3.61,1130.84], fov: 72.64, ref: 'https://www.physics.utoronto.ca/media/images/Sheela_Manek_MP_UG_Wing_2.original.jpg' },
    ...huronViews,
    ...extensionViews,
  ],
  build(k) {
    towerFace(k, k.edge(570.57,1210.01,596.39,1210.11,[0,1]));
    towerFace(k, k.edge(570.62,1183.71,570.57,1210.01,[-1,0]));
    towerFace(k, k.edge(...EAST_TOWER.a, ...EAST_TOWER.b, [1,0]), 2);
    towerFace(k, k.edge(...NORTH_TOWER.a, ...NORTH_TOWER.b, [0,-1]), 2);
    eastEntrance(k);
    laboratory(k);
    lowCorner(k);
    southApproach(k);
    buildMcLennanHuron(k);
    buildMcLennanWingExtension(k);
  },
};
export default model;
