import type { BuildingModel, View } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { drawFacadeBays, type FacadeRun } from '../kit/facadeBays';

const STONE = 'ashlar:#d3c3a9';
const TRIM = 'ashlar:#d4c6ad';
const BASE = 'ashlar:#b0a391';
const BRICK = 'brick:#857761,#a19680';
const ARCH = 'brick:#938067,#aa9981';
const HISTORIC_STONE = 'ashlar:#bcaa85';
const COPING = 'paint:#4a5550';
const METAL = 'paint:#454747';
const GLASS = 'glass:#354147';
const DARK = 'paint:#454b4b';
const OLD_GLASS = 'paint:#51584f';
const OLD_SASH = 'paint:#77776a';
const DOOR_METAL = 'paint:#777b73';
const PORTAL_BASE = 'ashlar:#b8a286';
const PORTAL_REVEAL = 'ashlar:#9c886c';
const PORTAL_DOOR = 'paint:#3c3832';

type Wall = { label: string; a: V2; b: V2; out: V2; photos: number };

// X/Z game metres. Modern wing follows City 886 and 892. The old hall
// follows 880, with the gable projection separately tied to world 895.
const west: Wall = { label: 'King’s College Road north ribbon and entrance', a: [902.1, 1324.91], b: [902.39, 1357.96], out: [-1, 0], photos: 3 };
const corner: Wall = { label: 'King’s College Road northwest corner pier', a: [902.91, 1320.85], b: [902.95, 1324.9], out: [-1, 0], photos: 1 };
const clock: Wall = { label: 'King’s College Road clock tower', a: [900.31, 1358.09], b: [900.38, 1365.77], out: [-1, 0], photos: 2 };
const clockNorth: Wall = { label: 'Clock tower north return above the ribbon', a: [900.31, 1358.09], b: [904.1, 1358.08], out: [0, -1], photos: 1 };
const clockSouth: Wall = { label: 'Clock tower south return above the ribbon', a: [900.38, 1365.77], b: [905.5, 1366.09], out: [0, 1], photos: 1 };
const westSouth: Wall = { label: 'King’s College Road south ribbon', a: [902.82, 1366.06], b: [902.96, 1381.72], out: [-1, 0], photos: 2 };
const north: Wall = { label: 'Discovery Lane modern stone return', a: [902.91, 1320.85], b: [922.02, 1320.71], out: [0, -1], photos: 1 };
const service: Wall = { label: 'Haultain alley service entrance', a: [902.96, 1381.72], b: [914.00, 1381.6407], out: [0, 1], photos: 2 };
const gable: Wall = { label: 'Discovery Lane Thermodynamics stone portal', a: [929.70, 1316.70], b: [938.30, 1316.60], out: [0, -1], photos: 1 };
const gableReturn: Wall = { label: 'Discovery Lane Thermodynamics portal west return', a: [929.70, 1319.70], b: [929.70, 1316.70], out: [-1, 0], photos: 1 };
const westOfPortal: Wall = { label: 'Discovery Lane Thermodynamics west of portal', a: [922.90, 1319.80], b: [929.70, 1319.70], out: [0, -1], photos: 1 };
const hall: Wall = { label: 'Discovery Lane Thermodynamics arched laboratory', a: [938.5, 1318.3677], b: [972.30, 1318.1364], out: [0, -1], photos: 1 };

function frame(k: Kit, wall: Wall, depth: number): Frame {
  const F = k.edge(...wall.a, ...wall.b, wall.out);
  return { ...F, o: k.at(F, 0, 0, depth) };
}

function face(k: Kit, F: Frame, outline: V2[], mat: string, holes: V2[][] = [], depth = 0) {
  const points = (loop: V2[]) => loop.map(([t, y]) => k.at(F, t, y, depth));
  // The limestone has large slab courses. Stretch the same procedural surface on the wall faces.
  const slabUV = mat === STONE || mat === BASE
    ? (point: ReturnType<Kit['at']>): V2 => [point.dot(F.u) / 5.0, point.y / 5.7]
    : undefined;
  k.face(points(outline), mat, F.n, holes.map(points), slabUV);
}

function glassBand(k: Kit, F: Frame, t: number, y: number, w: number, h: number, panes: number,
  holes: V2[][], glass = GLASS) {
  const opening = k.outline(t, y, w, h);
  holes.push(opening);
  const sash = { ...F, o: k.at(F, 0, 0, -0.10) };
  const historic = glass === OLD_GLASS;
  k.window(sash, t, y, w, h, { glass, frame: historic ? OLD_SASH : METAL, panes: [panes, historic ? 2 : 1] });
  k.boxF(F, t - 0.05, y - 0.09, w + 0.10, 0.09, -0.05, 0.11, COPING);
  // The side and head reveals connect the recessed sash to the stone plane.
  for (const [i, a] of opening.entries()) {
    const b = opening[(i + 1) % opening.length];
    if (i === 0) continue;
    const inward = F.u.clone().multiplyScalar(a[1] - b[1]).setY(b[0] - a[0]);
    k.quad(k.at(F, ...a), k.at(F, ...a, -0.05),
      k.at(F, ...b, -0.05), k.at(F, ...b), BASE, inward);
  }
}

function joinCorner(k: Kit, a: Frame, ta: number, b: Frame, tb: number, lo: number, hi: number, mat: string) {
  const p0 = k.at(a, ta, lo), p1 = k.at(b, tb, lo);
  k.quad(p0, p1, p1.clone().setY(hi), p0.clone().setY(hi), mat, a.n.clone().add(b.n));
}

function coping(k: Kit, F: Frame, top: number) {
  k.boxF(F, 0, top - 0.32, F.len, 0.17, -0.18, 0.10, TRIM);
  k.boxF(F, 0, top - 0.12, F.len, 0.12, -0.22, 0.22, COPING);
}

function depthReturn(k: Kit, F: Frame, contour: V2[], front: number, back: number, material: string, outside = false) {
  for (const [i, a] of contour.entries()) {
    const b = contour[(i + 1) % contour.length];
    const normal = F.u.clone().multiplyScalar(a[1] - b[1]).setY(b[0] - a[0]);
    if (outside) normal.negate();
    k.quad(k.at(F, ...a, front), k.at(F, ...b, front),
      k.at(F, ...b, back), k.at(F, ...a, back), material, normal);
  }
}

function entrance(k: Kit, F: Frame, center: number) {
  const left = center - 2.58;
  const right = center + 2.58;
  const back = -0.54;
  const front = 1.24;
  const head = 3.21;
  const doorWidth = 3.30;
  const threshold = 0.08;
  k.boxF(F, left - 0.20, 0.015, right - left + 0.4, threshold - 0.015, back, front + 0.24, BASE);
  k.boxF(F, left - 0.77, head, right - left + 1.23, 0.18, back, front + 0.30, TRIM);
  k.boxF(F, left - 0.82, head + 0.18, right - left + 1.33, 0.09, back - 0.03, front + 0.36, COPING);
  for (const t of [left, right - 0.44]) {
    k.boxF(F, t, threshold, 0.44, 0.56, front - 0.47, front, BASE);
    k.boxF(F, t + 0.035, 0.641, 0.37, head - 0.641, front - 0.42, front - 0.035, TRIM);
  }
  const recess = { ...F, o: k.at(F, 0, 0, back) };
  const t = center - doorWidth / 2;
  k.boxF(recess, left, threshold, t - left, head - threshold, 0, 0.04, BASE);
  k.boxF(recess, t + doorWidth, threshold, right - t - doorWidth, head - threshold, 0, 0.04, BASE);
  k.boxF(recess, t, 2.89, doorWidth, head - 2.89, 0, 0.04, BASE);
  k.window(recess, t, 2.26, doorWidth, 0.63, { glass: GLASS, frame: DOOR_METAL, panes: [4, 1] });
  k.window(recess, t, threshold, doorWidth, 2.12, { glass: GLASS, frame: DOOR_METAL, panes: [4, 1] });
  k.boxF(recess, t, 2.20, doorWidth, 0.06, 0.03, 0.12, DOOR_METAL);
  k.boxF(recess, t, threshold + 0.065, doorWidth, 0.19, 0.055, 0.10, DOOR_METAL);
  for (const y of [0.62, 0.91, 1.21, 1.69]) {
    k.boxF(recess, t, y, doorWidth, 0.033, 0.092, 0.116, DOOR_METAL);
  }
  for (const hand of [-0.11, 0.07]) k.boxF(recess, center + hand, 0.84, 0.035, 0.45, 0.09, 0.15, TRIM);
  for (const t of [left, right]) {
    k.quad(k.at(F, t, threshold, back), k.at(F, t, head, back),
      k.at(F, t, head, front - 0.48), k.at(F, t, threshold, front - 0.48),
      BASE, F.u.clone().multiplyScalar(t === left ? 1 : -1));
  }
  const cap = k.outline(left - 0.82, head + 0.18, right - left + 1.33, 0.09);
  face(k, F, cap, COPING, [], back - 0.03);
  // Thin ribs and two small lights are below the solid canopy soffit.
  for (let i = 1; i < 7; i++) {
    k.boxF(F, left + (right - left) * i / 7, head - 0.022, 0.022, 0.020, back + 0.04, front + 0.19, METAL);
  }
  for (const t of [center - 1.30, center + 0.99]) {
    k.boxF(F, t, head - 0.055, 0.25, 0.028, 0.22, 0.41, TRIM);
  }
}

function modernFront(k: Kit) {
  const F = frame(k, west, 0.78);
  const holes: V2[][] = [];
  const y = [5.55, 9.43, 13.29];
  drawFacadeBays(k, [{ ...west, bays: 2, firstCenter: 13.48, pitch: 16.64, sills: y }],
    (_, center, sill, column) => {
      const width = column === 0 ? 26.44 : 2.90;
      glassBand(k, F, center - width / 2, sill, width, 1.64, column === 0 ? 21 : 3, holes);
    });
  face(k, F, k.outline(0, 3.37, F.len, 17.30 - 3.37), STONE, holes);
  coping(k, F, 17.42);
  // Recessed ground-floor lights repeat under the long upper ribbon.
  const lower = frame(k, west, 0.30);
  const baseHoles: V2[][] = [];
  const center = 30.30;
  const groundRuns = [
    { ...west, bays: 3, firstCenter: 2.60, pitch: 3.66, sills: [0.87] },
    ...[11.84, 19.54, 25.22].map(firstCenter => ({ ...west, bays: 1, firstCenter, sills: [0.87] })),
  ];
  drawFacadeBays(k, groundRuns,
    (_, c, sill) => {
      const width = 1.72, x = c - width / 2, h = 1.81;
      if (c < 11.8) {
        // Northwest approach, Mersivity p.25. Dark set-back sash, separate
        // stone piers and a low cross rail under the continuous stone soffit.
        glassBand(k,lower,x,sill,width,h,2,baseHoles,'paint:#424943');
        k.boxF(lower,x+.04,sill+.41,width-.08,.06,-.04,.015,METAL);
        k.boxF(lower,x+width+.39,.10,.43,3.07,.015,.39,TRIM);
        return;
      }
      glassBand(k, lower, x, sill, width, h, 2, baseHoles);
      k.boxF(lower, x + 0.05, sill + 0.03, width - 0.10, 0.38, -0.049, 0.007, DARK);
      k.boxF(lower, x + 0.04, sill + 0.67, width - 0.08, 0.045, -0.045, 0.015, METAL);
    });
  // Open-ended wall contour keeps the entry clear down to the threshold.
  face(k, lower, [[0, 0], [center - 2.58, 0], [center - 2.58, 3.37], [0, 3.37]], BASE, baseHoles);
  face(k, lower, k.outline(center + 2.58, 0, lower.len - center - 2.58, 3.37), STONE);
  k.boxF(F, 0, 3.23, center - 2.83, 0.14, -0.52, -0.016, TRIM);
  k.boxF(F, 0, 3.197, center - 3.68, 0.016, -0.49, -0.015, METAL);
  for(const t of [1.1,4.76,8.42]){
    // Small divisions underneath the fascia follow the ground bay stations.
    k.boxF(F,t,3.17,.044,.025,-.45,-.03,BASE);
  }
  entrance(k, F, center);

  const C = frame(k, corner, 0.44);
  // Close the stone step just ahead of the City's offset corner.
  C.len -= 0.24;
  face(k, C, k.outline(0, 0, C.len, 17.31), STONE);
  coping(k, C, 17.43);
  const N = frame(k, north, 0.40);
  const shortWing = frame(k, north, 0.83);
  const step = 14.24;
  const northHoles: V2[][] = [];
  const shortHoles: V2[][] = [];
  drawFacadeBays(k, [{ ...north, bays: 2, firstCenter: 9.35, pitch: 7.63, sills: y }],
    (_, c, sill, column) => {
      const w = column === 0 ? 9.0 : 2.15;
      const F = column === 0 ? N : shortWing;
      glassBand(k, F, c - w / 2, sill, w, 1.64, column === 0 ? 8 : 2,
        column === 0 ? northHoles : shortHoles);
    });
  glassBand(k, N, 5.5, 0.79, 1.18, 1.74, 2, northHoles);
  face(k, N, k.outline(0, 0, step, 17.30), STONE, northHoles);
  glassBand(k,shortWing,15.90,.84,2.12,1.66,2,shortHoles,'paint:#535b54');
  face(k, shortWing, k.outline(step, 0, shortWing.len - step, 17.30), STONE, shortHoles);
  const longCap = { ...N, len: step };
  const shortCap = { ...shortWing, o: k.at(shortWing, step, 0), len: shortWing.len - step };
  coping(k, longCap, 17.42);
  coping(k, shortCap, 17.42);
  const stepFoot = k.at(shortWing, step, 0);
  const stepBack = k.at(N, step, 0);
  const towardWest = N.u.clone().negate();
  k.quad(stepFoot, stepBack, stepBack.clone().setY(17.42), stepFoot.clone().setY(17.42), STONE, towardWest);
  k.quad(k.at(shortWing, step, 17.419, 0.22), k.at(N, step, 17.419, 0.22),
    k.at(N, step - 0.13, 17.419, 0.22), k.at(shortWing, step - 0.13, 17.419, 0.22), COPING);
  k.quad(k.at(shortWing, step, 17.30, 0.22), k.at(N, step, 17.30, 0.22),
    k.at(N, step - 0.13, 17.30, 0.22), k.at(shortWing, step - 0.13, 17.30, 0.22), COPING,
    N.o.clone().set(0, -1, 0));
  // Close the sliver between the stone end and the recessed historic wing.
  const stoneEnd = k.at(shortWing, shortWing.len, 0);
  const backEnd = k.at(shortWing, shortWing.len, 0, -1.71);
  k.quad(stoneEnd, backEnd, backEnd.clone().setY(17.30), stoneEnd.clone().setY(17.30), STONE, N.u);
  joinCorner(k, N, 0, C, 0, 0, 17.30, STONE);
  face(k, F, k.outline(-0.24, 3.37, 0.24, 17.30 - 3.37), STONE);
  face(k, lower, k.outline(-0.24, 0, 0.24, 3.37), BASE);
  joinCorner(k, C, C.len, F, -0.24, 3.37, 17.30, STONE);
  joinCorner(k, C, C.len, lower, -0.24, 0, 3.37, BASE);

  const S = frame(k, westSouth, 0.43);
  const southHoles: V2[][] = [];
  glassBand(k, S, 1.26, 13.29, S.len - 1.85, 1.64, 12, southHoles);
  face(k, S, k.outline(0, 0, S.len, 17.30), STONE, southHoles);
  // Exposed toe of the blank lower lecture-wing field behind the rail.
  face(k,S,k.outline(.18,.12,S.len-.36,.40),BASE,[],.023);
  k.boxF(S,.18,.52,S.len-.36,.065,.025,.074,TRIM);
  coping(k, S, 17.42);
  joinCorner(k, S, S.len, frame(k, service, 0.37), 0, 0, 17.30, STONE);
}

function clockTower(k: Kit) {
  const F = frame(k, clock, 0.37);
  face(k, F, k.outline(0, 0, F.len, 19.52), STONE);
  coping(k, F, 19.64);
  for (const wall of [clockNorth, clockSouth]) {
    const side = frame(k, { ...wall, b: wall === clockNorth ? [906.00, 1357.87] : [906.02, 1366.10] }, 0.33);
    face(k, side, k.outline(0, 0, side.len, 19.52), STONE);
    coping(k, side, 19.64);
    joinCorner(k, F, wall === clockNorth ? 0 : F.len, side, 0, 0, 19.52, STONE);
  }
  const center = 2.49, height = 16.72;
  function marker(angle: number, start: number, end: number, width: number, depth: number) {
    const dx = Math.sin(angle), dy = Math.cos(angle);
    const p = (r: number, w: number): V2 => [center + dx * r + dy * w, height + dy * r - dx * w];
    face(k, F, [p(start, -width / 2), p(end, -width / 2), p(end, width / 2), p(start, width / 2)], METAL, [], depth);
  }
  for (let i = 0; i < 12; i++) marker(i * Math.PI / 6, 0.74, 1.03, 0.065, 0.064);
  marker(1.27 * Math.PI / 3, -0.10, 0.67, 0.10, 0.076);
  marker(4.07 * Math.PI / 3, -0.12, 0.96, 0.07, 0.087);

  const t = F.len - 1.42, bottom = 3.15, top = 15.46;
  for (const edge of [t, t + 1.17]) k.boxF(F, edge, bottom, 0.19, top - bottom, 0.02, 0.62, TRIM);
  k.boxF(F, t + 0.19, bottom, 0.98, top - bottom, 0.22, 0.27, GLASS);
  for (let y = bottom + 1.65; y < top; y += 1.68) {
    k.boxF(F, t + 0.19, y, 0.98, 0.055, 0.28, 0.32, METAL);
  }
  k.boxF(F,t-.045,bottom-.11,1.44,.11,.02,.66,BASE);
  face(k,F,k.outline(t+.195,bottom+.022,.97,3.30),'paint:#393d39',[],.275);
  k.boxF(F,t+.65,bottom+.04,.045,3.24,.283,.327,METAL);
  k.boxF(F, t - 0.09, top, 1.55, 0.13, 0.017, 0.89, COPING);
}

function serviceEnd(k: Kit) {
  const F = frame(k, service, 0.37);
  const holes: V2[][] = [];
  glassBand(k, F, 0.45, 13.29, 5.8, 1.64, 5, holes);
  for (const [t, w, h] of [[1.10, 1.03, 2.13], [5.42, 0.94, 2.09]]) {
    holes.push(k.outline(t, 0.12, w, h));
    k.boxF(F, t, 0.12, w, h, -0.10, -0.04, DARK);
    k.boxF(F, t + 0.12, 1.02, 0.085, 0.13, -0.04, 0.025, METAL);
    k.boxF(F, t - 0.11, 0.037, w + 0.22, 0.082, -0.10, 0.24, BASE);
  }
  glassBand(k, F, 3.66, 0.93, 0.43, 0.81, 1, holes, 'paint:#252a28');
  k.boxF(F, 0.88, 0.008, 6.20, 0.098, 0.04, 0.37, TRIM);
  const previousEnd=(913.20-service.a[0])/F.u.x;
  face(k,F,k.outline(0,0,previousEnd,17.30),STONE,holes);
  face(k,F,k.outline(previousEnd,.025,F.len-previousEnd,2.995),STONE);
  // Only the small fitting and the lower plain wall appear at the sunlit end.
  k.boxF(F,F.len-.35,2.63,.12,.17,.024,.12,METAL);
  coping(k,{...F,len:previousEnd},17.42);
}

function thermodynamicsHall(k: Kit) {
  const F = frame(k, hall, 0.39);
  const holes: V2[][] = [];
  const run: FacadeRun = { ...hall, bays: 7, sills: [0.8, 10.57] };
  drawFacadeBays(k, [run], (_, c, sill, column, row) => {
    if (row === 0) {
      const t = c - 1.38;
      const opening = k.outline(t, sill, 2.76, 8.78, 'round', 0.43);
      holes.push(opening);
      const centralArch = column >= 1 && column <= 5;
      k.window(F, t, sill, 2.76, 8.78, {
        shape: 'round', surround: ARCH, sw: 0.43, glass: OLD_GLASS,
        frame: OLD_SASH, panes: centralArch ? [6, 1] : [4, 4], sill: '', proj: 0.20,
      });
      if (centralArch) {
        // The 2017 close view resolves the common sash pattern. The two
        // grilles cannot be assigned to a particular bay.
        for (const division of [1, 2]) {
          const x = t + division * 0.92;
          k.boxF(F, x - 0.05, sill, 0.10, 8.78 - 1.38 + Math.sqrt(1.38 ** 2 - (x - c) ** 2), 0.094, 0.14, OLD_SASH);
        }
        for (const y of [2.2, 4.15, 6.0, 7.72]) {
          k.boxF(F, t + 0.02, y, 2.72, 0.12, 0.145, 0.18, OLD_SASH);
        }
      }
      if (column === 0) {
        // Lower fixed lights and heavier horizontal divisions visible at
        // the left edge of the A-Frame plate beside the portal.
        for(const y of [2.37,4.03,5.85])
          k.boxF(F,t+.035,y,2.69,.095,.105,.151,OLD_SASH);
      }
      const [a, b] = opening;
      k.quad(k.at(F, ...a), k.at(F, ...b), k.at(F, ...b, 0.20), k.at(F, ...a, 0.20), ARCH,
        F.o.clone().set(0, -1, 0));
    } else {
      glassBand(k, F, c - 0.72, sill, 1.44, 1.86, 2, holes, OLD_GLASS);
      const p = column * F.len / run.bays + 0.12;
      k.boxF(F, p, 0, 0.47, 14.60, -0.04, 0.40, BRICK);
      k.boxF(F, p - 0.035, 14.60, 0.54, 0.24, -0.06, 0.36, HISTORIC_STONE);
    }
  });
  face(k, F, k.outline(0, 0, F.len, 14.55), BRICK, holes);
  k.boxF(F, 0, 13.82, F.len, 0.21, -0.04, 0.14, ARCH);
  k.boxF(F, 0, 14.42, F.len, 0.15, -0.16, 0.16, COPING);
}

function historicDoor(k: Kit, F: Frame, center: number) {
  const t = center - 1, width = 2.0, sill = 0.042, height = 2.82;
  const opening = k.outline(t, sill, width, height, 'segmental');
  const surround = k.outline(t, sill, width, height, 'segmental', 0.29)
    .map(([x, y]): V2 => [x, Math.max(-0.16, y)]);
  const holes = [surround];
  for (const offset of [-2.70, 2.68]) {
    const window = k.outline(center + offset - 0.34, 0.62, 0.68, 1.88);
    holes.push(window);
    depthReturn(k, F, window, 0, -0.20, PORTAL_REVEAL);
    face(k, F, window, OLD_GLASS, [], -0.20);
    k.boxF(F, center + offset - 0.37, 0.56, 0.74, 0.075, -0.20, 0.13, HISTORIC_STONE);
    k.boxF(F, center + offset - 0.32, 1.49, 0.64, 0.045, -0.19, -0.13, OLD_SASH);
  }
  face(k, F, k.outline(0, -0.34, F.len, 3.96), PORTAL_BASE, holes);
  for (const [x, end] of [[0, center - 1.30], [center + 1.30, F.len]]) {
    k.boxF(F, x, 0.46, end - x, 0.10, -0.04, 0.085, PORTAL_REVEAL);
  }
  face(k, F, surround, HISTORIC_STONE, [opening], 0.19);
  depthReturn(k, F, surround, 0.19, 0, PORTAL_REVEAL, true);
  depthReturn(k, F, opening, 0.19, -0.19, PORTAL_REVEAL);

  const door = { ...F, o: k.at(F, 0, 0, -0.19) };
  const lights = [-0.84, 0.15].map(offset => k.outline(center + offset, 1.04, 0.69, 1.17));
  face(k, door, opening, PORTAL_DOOR, lights);
  for (const offset of [-0.84, 0.15]) {
    const sash = { ...door, o: k.at(door, 0, 0, -0.047) };
    k.window(sash, center + offset, 1.04, 0.69, 1.17, { glass: OLD_GLASS, frame: PORTAL_DOOR, panes: [3, 4] });
  }
  k.boxF(door, center - 0.029, sill, 0.058, height - 0.03, 0.003, 0.034, PORTAL_DOOR);
  k.boxF(door, center + 0.012, 1.06, 0.045, 0.35, 0.025, 0.08, DOOR_METAL);
  k.boxF(F, t - 0.03, -0.017, width + 0.06, sill + 0.017, -0.19, 0.21, PORTAL_REVEAL);

  // Hood above the north doors, with the two slanted stones and raised key.
  const lower = [[center - 1.82, 3.29], [center - 1.37, 3.34], [center - 0.80, 3.56],
    [center, 3.68], [center + 0.80, 3.56], [center + 1.37, 3.34], [center + 1.82, 3.29]] as V2[];
  const crown = lower.map(([x, y]): V2 => [x, y + 0.17]);
  const hood = [...lower, ...crown.slice().reverse()];
  face(k, F, hood, HISTORIC_STONE, [], 0.46);
  depthReturn(k, F, hood, 0.46, 0.135, HISTORIC_STONE, true);
  const cap = [...crown, ...crown.map(([x, y]): V2 => [x, y + 0.045]).reverse()];
  face(k, F, cap, COPING, [], 0.482);
  depthReturn(k, F, cap, 0.482, 0.459, COPING, true);
  for (const sign of [-1, 0, 1]) {
    const x = center + sign * 0.87, flare = sign * 0.19;
    const key: V2[] = [[x - 0.15, 2.85 - Math.abs(sign) * 0.12], [x + 0.15, 2.85 - Math.abs(sign) * 0.12],
      [x + flare + 0.20, 3.57 - Math.abs(sign) * 0.15], [x + flare - 0.20, 3.57 - Math.abs(sign) * 0.15]];
    face(k, F, key, HISTORIC_STONE, [], 0.37);
    depthReturn(k, F, key, 0.37, 0.19, HISTORIC_STONE, true);
  }
}

function thermodynamicsPortal(k: Kit) {
  const F = frame(k, gable, 0.15);
  // Clear the offset west edge of City 880 where it protrudes into the visible return.
  const R = frame(k, gableReturn, 0.62);
  const center = F.len / 2, eave = 15.26, peak = 18.71;
  const cheekEave = 14.53;
  face(k, R, k.outline(0, 0, R.len, cheekEave), BRICK);
  k.boxF(R, 0, cheekEave - 0.29, R.len, 0.20, -0.05, 0.13, HISTORIC_STONE);
  k.boxF(R, 0, cheekEave - 0.09, R.len, 0.09, -0.10, 0.19, COPING);
  const holes: V2[][] = [];
  historicDoor(k, F, center);
  for (const y of [4.23, 8.48]) {
    glassBand(k, F, center - 0.99, y, 1.98, 3.60, 2, holes, OLD_GLASS);
    for (const t of [center - 1.28, center + 1.02]) k.boxF(F, t, y - 0.08, 0.26, 3.70, -0.02, 0.10, HISTORIC_STONE);
  }
  for(const offset of [-2.69,2.66]){
    for(const sill of [4.33,9.24]){
      const t=center+offset-.36;
      glassBand(k,F,t,sill,.72,2.03,1,holes,OLD_GLASS);
      k.boxF(F,t-.06,sill+2.05,.84,.12,.021,.15,ARCH);
    }
  }
  face(k, F, [[0, 3.62], [F.len, 3.62], [F.len, eave], [center, peak], [0, eave]], BRICK, holes);
  for (const t of [0.11, F.len - 0.63]) {
    for (let i = 0; i < 16; i++) {
      const w = i % 2 === 0 ? 0.52 : 0.39;
      k.boxF(F, t, i * 0.90, w, 0.89, -0.035, 0.115, HISTORIC_STONE);
    }
    const cap = t < center ? 16.19 : 15.24;
    k.boxF(F, t - 0.04, 14.42, 0.60, cap - 14.42, -0.25, 0.12, HISTORIC_STONE);
    k.boxF(F, t - 0.09, cap + 0.01, 0.70, 0.18, -0.28, 0.22, COPING);
  }
  k.boxF(F, center - 1.66, 12.36, 3.32, 0.34, -0.04, 0.16, HISTORIC_STONE);
  k.boxF(F, 0, 14.37, F.len, 0.16, -0.04, 0.15, COPING);
  const ring = (r: number) => Array.from({ length: 24 }, (_, i): V2 => {
    const angle = i * Math.PI / 12;
    return [center - 0.26 + Math.cos(angle) * r, 15.40 + Math.sin(angle) * r];
  });
  face(k, F, ring(0.62), HISTORIC_STONE, [ring(0.43)], 0.11);
  face(k, F, ring(0.43), DARK, [], 0.045);
  joinCorner(k, F, 0, R, R.len, 0, cheekEave, BRICK);
  const frontShoulder = k.at(F, 0, eave);
  const cheekShoulder = k.at(R, R.len, cheekEave);
  k.face([frontShoulder, cheekShoulder, k.at(F, 0, cheekEave)], BRICK, F.n.clone().add(R.n));
  const up = k.at(F, 0, 1).sub(F.o);
  const eastCheek = frame(k, hall, 0.39);
  joinCorner(k, F, F.len, eastCheek, 0, 0, 14.55, BRICK);
  k.face([k.at(F, F.len, 14.55), k.at(F, F.len, eave), k.at(eastCheek, 0, 14.55)], BRICK, F.u);
  // Span the full width of the cheek, including the visible roof overhang.
  const ridge = k.at(F, center, peak);
  const ridgeBack = k.at(F, center, peak, -3.20);
  k.quad(k.at(R, R.len, cheekEave, 0.19), ridge, ridgeBack,
    k.at(R, -0.19, cheekEave, 0.19), 'slate:#625d55', up);
  k.quad(ridge, k.at(F, F.len, eave), k.at(F, F.len, eave, -3.20),
    ridgeBack, 'slate:#625d55', up);
  for (const end of [0, F.len]) {
    k.quad(k.at(F, end, eave), ridge, k.at(F, center, peak, 0.15),
      k.at(F, end, eave, 0.15), COPING, up);
  }

  // The same oblique resolves an adjacent historic brick wall above the temporary site trailer.
  const westFace = { ...westOfPortal, a: [922.14, 1319.808] as V2, b: [929.08, 1319.709] as V2 };
  const W = frame(k, westFace, 0.18);
  const start = -0.52;
  const westHoles: V2[][] = [];
  drawFacadeBays(k, [{ ...westFace, bays: 3, firstCenter: 0.81, pitch: 2.06, sills: [5.29, 9.15] }],
    (_,t,y,column,row)=>{
      if(column===2 && row===0) return;
      glassBand(k,W,t-.66,y,1.32,row===0?1.68:2.63,2,westHoles,OLD_GLASS);
    });

  // A-Frame clears the former trailer at the first west bay. Its sill,
  // jambs, two low lights and shallow soldier-course head are visible.
  const lowHoles: V2[][]=[];
  const near=(927.87-westFace.a[0])/W.u.x;
  glassBand(k,W,near-.56,.87,1.12,1.41,2,lowHoles,OLD_GLASS);
  k.boxF(W,near-.65,2.29,1.30,.17,-.015,.115,ARCH);
  k.boxF(W,near-.65,.72,1.30,.12,-.025,.21,HISTORIC_STONE);
  glassBand(k,W,near-.60,3.75,1.20,2.62,2,westHoles,OLD_GLASS);
  k.boxF(W,near-.70,6.40,1.40,.15,-.015,.12,ARCH);
  face(k,W,k.outline(start,0,W.len-start,13.49),BRICK,[...westHoles,...lowHoles]);
  k.boxF(W, start, 8.29, W.len - start, 0.19, -0.04, 0.16, ARCH);
  coping(k, { ...W, o: k.at(W, start, 0), len: W.len - start }, 13.61);
  joinCorner(k, W, W.len, R, 0.12, 0, 13.49, BRICK);
  k.boxF(R, 0.21, 3.94, 0.075, cheekEave - 3.94, 0.045, 0.13, 'copper:#537369');
}

const views: View[] = [
  { label: 'King’s College Road entry and clock (SimonP)', cam: [876.46, 1.86, 1365.62], look: [895, 7.22, 1360.38], fov: 38.96, imageSize: [1600, 2133],
    ref: 'https://commons.wikimedia.org/wiki/File:Mechanical_Engineering_Building.JPG' },
  { label: 'King’s College Road southwest oblique (bksutherland)', cam: [865, 2.25, 1397.53], look: [879.77, 4.81, 1384.29], fov: 42.36, imageSize: [960, 717],
    ref: 'https://commons.wikimedia.org/wiki/File:Mechanical_Engineering_Building_(5770369936).jpg' },
  { label: 'Discovery Lane northwest corner (Krawczyk / ACO Toronto)', cam: [864.00, 2.82, 1293.55], look: [877.84, 5.85, 1307.66], fov: 45.46, imageSize: [900, 547],
    ref: 'https://www.acotoronto.ca/images/buildings/Large/06107509.jpg' },
  { label: 'Discovery Lane Thermodynamics hall and portal (Krawczyk / ACO Toronto)', cam: [908.00, 2.18, 1304.05], look: [924.66, 6.96, 1313.59], fov: 36.87, imageSize: [983, 1000],
    ref: 'https://www.acotoronto.ca/images/buildings/Large/MechEngBldg.jpg' },
  { label: 'Haultain alley from King’s College Road (U of T Engineering Science)', cam: [895.61, 1.04, 1384.37], look: [914.96, 1.16, 1389.44], fov: 77.11, imageSize: [1648, 870],
    ref: 'https://orientation.engsci.utoronto.ca/wp-content/uploads/2024/08/ha_alley.png' },
  { label: 'No. 5 recessed doorway from the walk (ClassFind MC102)', cam: [889.7, 1.63, 1355.20], look: [901.62, 1.48, 1355.20], fov: 97, imageSize: [1920, 1280],
    ref: 'https://www.classfind.com/toronto/1080/mc1.jpg' },
  { label: 'Historic north doors at grade (Muskan Sethi / U of T Archives, 2018)', cam: [933.582, 1.572, 1308.179], look: [934.925, 3.357, 1328.054], fov: 52.884, imageSize: [800, 533],
    ref: 'https://exhibits.library.utoronto.ca/files/fullsize/406a564ce5b7bb0c4cb3d95339d5d75b.jpg' },
  { label: 'No. 5 ground-floor bays and oblique recess (EngSci Orientation)', cam: [894.388, 1.00, 1359.323], look: [908.033, 4.391, 1345.099], fov: 70.592, imageSize: [1920, 2125],
    ref: 'https://orientation.engsci.utoronto.ca/wp-content/uploads/2025/05/mcparrot-scaled-e1747859116653.jpg' },
  { label: 'Mersivity, northwest ribbon and Discovery Lane return', imageSize: [929, 475],
    cam: [874.3812, 1.4872, 1297.1925], look: [883.4403, 3.4954, 1315.0232], fov: 82.4387,
    ref: 'https://wearcam.org/MersivitySymposium2023.pdf#page=25' },
  { label: 'Mersivity, No. 5 and lower clock stair', imageSize: [929, 525],
    cam: [880.6584, 1.0954, 1353.7295], look: [895.5401, 0.9288, 1367.0912], fov: 95.474,
    ref: 'https://wearcam.org/MersivitySymposium2023.pdf#page=25' },
  { label: 'Mersivity, reverse toward No. 5 and south wing', imageSize: [929, 525],
    cam: [878.908, 1.2348, 1384.9027], look: [889.0201, 0.6243, 1367.6474], fov: 100.4532,
    ref: 'https://wearcam.org/MersivitySymposium2023.pdf#page=26' },
  { label: 'A-Frame, Thermodynamics portal and adjoining lower bays', imageSize: [1213, 1820],
    cam: [935.0016, 1.65, 1303.0174], look: [933.9967, 3.3213, 1322.9921], fov: 52.3876,
    ref: 'https://monocle.com/wp-content/uploads/2026/02/08-5_CROP.jpg' },
];

const model: BuildingModel = {
  name: 'Mechanical Engineering Building',
  overlay: true,
  facades: [west, corner, clock, clockNorth, clockSouth, westSouth, north, service, gable, gableReturn, westOfPortal, hall]
    .map(({ label, a, b, photos }) => ({ label, a, b, photos })),
  views,
  build(k) {
    modernFront(k);
    clockTower(k);
    serviceEnd(k);
    thermodynamicsHall(k);
    thermodynamicsPortal(k);
  },
};

export default model;
