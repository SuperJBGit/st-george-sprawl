import { drawFacadeBays } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const FIN = 'paint:#deddd6';
const BAND = 'paint:#ebebe5';
const PANEL = 'brick:#eedbb9,#f0dfc3';
const GLASS = 'glass:#596973';
const SCREEN = 'paint:#8196a2';
const SCREEN_JOINT = 'paint:#4c6069';
const GROUND = 'glass:#485855';
const WARM_GLASS = 'glass:#877a63';
const COL = 'paint:#8b9296';
const MULL = 'paint:#434b4f';
const SOFFIT = 'paint:#515656';
const PLINTH = 'paint:#c9c9c4';
const BED = 'paint:#4a5e34';
const WOOD = 'paint:#b78350';
const PALE_BRICK = 'longBrick:#deccb0,#cbbca4';
const PHOTO_DIR = '../map-pipeline/reference/photos/myhal-centre/';
const ARCH = 'https://www.montgomerysisam.com/wp-content/uploads/';
const TOP = 39.10;

type Wall = { label: string; a: V2; b: V2; out: V2; photos: number };

// City 1906 controls the 39 m main block, and City 1905 the lower projection.
// The east and north spans stop where the independently photographed fabric ends.
const WEST: Wall = { label: 'Myhal, St George (west) face', a: [721.6, 1188.7], b: [721.6, 1232.8], out: [-1, 0], photos: 3 };
const SOUTH: Wall = { label: 'Myhal, south passage upper face', a: [721.81, 1232.85], b: [766.29, 1232.73], out: [0, 1], photos: 2 };
const SOUTH_BASE: Wall = { label: 'Myhal, south passage colonnade and glazing', a: [721.83, 1235.97], b: [766.30, 1235.85], out: [0, 1], photos: 2 };
const NORTH: Wall = { label: 'Myhal, northwest upper return', a: [721.60, 1188.69], b: [732.60, 1188.6603], out: [0, -1], photos: 1 };
const EAST: Wall = { label: 'Myhal, northeast upper panels', a: [766.08, 1188.57], b: [766.15, 1203.20], out: [1, 0], photos: 1 };
const EAST_RECESS: Wall = { label: 'Myhal, east recessed glazing behind fins', a: EAST.b, b: [766.18, 1209.94], out: [1, 0], photos: 1 };
const TERRACE: Wall = { label: 'Myhal, east terrace continuation', a: EAST_RECESS.b, b: [766.23,1219.25], out: [1,0], photos: 2 };
const EAST_END: Wall = { label: 'Myhal, southeast upper masonry', a: TERRACE.b, b: SOUTH.b, out: [1,0], photos: 1 };
const EAST_BASE: Wall = { label: 'Myhal, east passage street glazing', a: [766.07,1187.06], b: [766.26,1227], out: [1,0], photos: 1 };
const NORTH_DOOR: Wall = { label: 'Myhal, north-facing entrance by Simcoe link', a: [756.66,1187.09], b: EAST_BASE.a, out: [0,-1], photos: 1 };
const NORTH_TOP: Wall = { label: 'Myhal, north upper band', a: NORTH.b, b: EAST.a, out: [0,-1], photos: 1 };
const WEST_LEVELS = [4.36, 8.73, 18.64, 22.94, 27.24, 31.54, TOP];
const SIDE_LEVELS = [4.90, 8.73, 18.64, 22.94, 27.24, 31.54, TOP];
const HIGH_LEVELS = [18.80, 23.74, 28.15, 32.80, TOP];

function frame(k: Kit, wall: Pick<Wall, 'a' | 'b' | 'out'>, relief: number): Frame {
  const f = k.edge(...wall.a, ...wall.b, wall.out);
  return { ...f, o: k.at(f, 0, 0, relief) };
}

function join(k: Kit, a: Frame, at: number, b: Frame, bt: number, y: number, top: number, mat: string) {
  const loA = k.at(a, at, y), loB = k.at(b, bt, y);
  k.quad(loA, loB, loB.clone().setY(top), loA.clone().setY(top), mat, a.n.clone().add(b.n));
}

function upperScreen(k: Kit, wall: Wall, bays: number, levels: number[]) {
  const F = frame(k, wall, 0.39);
  const width = F.len / bays;
  const first = levels[0];
  drawFacadeBays(k, [{ ...wall, bays, sills: levels.slice(0, -1) }], (_, center, y, bay, row) => {
    const left = center - width / 2;
    const tall = levels[row + 1] - y;
    const openGroup = wall === WEST && bay >= 10 && bay < 14 && y >= 18.64;
    const solid = width * (openGroup ? 0.17 : wall === SOUTH ? 0.52 : 0.38);
    const glass = left + solid;
    const clear = width - solid;
    k.boxF(F, left, y, solid, tall, -0.09, 0, PANEL);
    k.boxF(F, glass, y, clear, tall, -0.12, -0.045, GLASS);
    k.boxF(F, glass + 0.028, y + 0.08, 0.045, tall - 0.16, -0.045, 0.015, MULL);
    k.boxF(F, glass + clear * 0.68, y + 0.08, 0.048, tall - 0.16, -0.045, 0.015, MULL);
    k.boxF(F, glass + 0.06, y + (tall > 8.0 ? tall * 0.52 : 0.39), clear - 0.10, 0.055, -0.045, 0.015, MULL);
    if (openGroup) k.boxF(F, glass + clear * 0.43, y + 0.15, 0.09, tall - 0.30, 0.02, 0.36, FIN);
  });
  for (let bay = 0; bay <= bays; bay++) {
    const at = Math.max(0, bay * width - 0.085);
    const end = Math.min(F.len, bay * width + 0.085);
    k.boxF(F, at, first + 0.16, end - at, TOP - first - 0.28, 0.025, wall === SOUTH ? 0.61 : 0.49, FIN);
  }
  for (const level of levels) {
    k.boxF(F, -0.018, level - 0.10, F.len + 0.036, 0.19, -0.065, wall === SOUTH ? 0.64 : 0.58, BAND);
  }
  return F;
}

function streetBase(k: Kit, west: Frame) {
  const F = frame(k, WEST, 0.33);
  const bays = 22, pitch = F.len / bays, eave = WEST_LEVELS[0] - 0.13;
  for (let bay = 0; bay < bays; bay++) {
    const t = bay * pitch;
    k.boxF(F, t, 0.12, pitch, eave - 0.12, -0.046, 0, bay >= 3 && bay <= 17 ? WARM_GLASS : GROUND);
    k.boxF(F, t + pitch - 0.027, 0.13, 0.053, eave - 0.15, 0.012, 0.060, MULL);
    if (bay % 3 === 0) k.boxF(F, t + 0.04, 0.12, 0.49, eave - 0.12, 0.072, 0.25, COL);
  }
  k.boxF(F, 0, eave * 0.75, F.len, 0.055, 0.012, 0.075, MULL);
  k.boxF(F, 0, eave, F.len, 0.17, -0.22, 0.78, BAND);
  k.boxF(F, -0.20, 0.012, F.len + 0.40, 0.22, -0.07, 0.86, PLINTH);
  k.boxF(west, 0.40, 0.016, F.len - 0.90, 0.33, 0.90, 1.56, PLINTH);
  k.boxF(west, 0.50, 0.015, F.len - 1.10, 0.20, 1.57, 3.72, BED);
  // City 1902 and 1904 share these short west-facing ends with the podium.
  // Continue the glazed shopfront finish across the joins at pedestrian height.
  for (const edge of [
    { a: [721.60, 1187.18], b: [721.60, 1188.69], out: [-1, 0] },
    { a: [721.81, 1232.79], b: [721.83, 1235.97], out: [-1, 0] },
  ] satisfies Pick<Wall, 'a' | 'b' | 'out'>[]) {
    const end = frame(k, edge, 0.34);
    if (edge.a[1] < 1188) {
      // North end of the short St George return only.
      k.boxF(end,0,.004,end.len,.096,-.36,.008,MULL);
      k.boxF(end,0,.10,.075,4.25,-.36,-.07,MULL);
      k.boxF(end,0,4.35,.075,1.74,-.36,-.07,COL);
    }
    k.boxF(end, 0, 0.10, end.len, 4.25, -0.07, 0, GROUND);
    k.boxF(end, 0, 4.36, end.len, 1.73, -0.07, 0.015, COL);
    k.boxF(end, 0, 4.35, end.len, 0.12, 0.022, 0.14, BAND);
    k.boxF(end, 0.10, 0.10, 0.064, 4.24, 0.012, 0.060, MULL);
  }
}

function southPassage(k: Kit) {
  const F = frame(k, SOUTH_BASE, 0.26);
  const eave = 4.90, entrance = 28.22, glazedBays = 14;
  const module = F.len / 22;
  for (let bay = 0; bay < 22; bay++) {
    const t = bay * module;
    k.boxF(F, t, 0.12, module, eave - 0.24, -0.056, 0, bay < glazedBays ? GROUND : PANEL);
    if (bay >= glazedBays) continue;
    k.boxF(F, t + 0.04, 0.12, 0.052, eave - 0.25, 0.012, 0.075, MULL);
    if (bay % 4 === 0) k.boxF(F, t + 0.14, 0.12, 0.32, eave - 0.24, 0.076, 0.20, COL);
  }
  k.boxF(F, 0.08, 2.83, glazedBays * module - 0.08, 0.055, 0.015, 0.077, MULL);
  k.boxF(F, 0, 0.016, F.len, 0.14, -0.09, 0.34, PLINTH);
  k.boxF(F,.15,.17,entrance-.31,.30,.01,.43,PLINTH);
  for (let t=.4;t<F.len-.35;t+=1.98)
    k.boxF(F,t,eave-.226,.023,.014,.12,1.58,MULL);
  // The photographed canopy has a pale edge and a continuous dark soffit.
  k.boxF(F, -0.11, eave - 0.21, F.len + 0.22, 0.17, -3.46, 1.63, SOFFIT);
  k.boxF(F, -0.12, eave - 0.03, F.len + 0.24, 0.20, -3.50, 1.67, BAND);
  k.boxF(F, 0, eave + 0.17, F.len, 6.09 - eave - 0.17, -0.055, 0.018, COL);
  for (let t = 3.1; t < F.len - 1.5; t += 5.4) {
    k.boxF(F, t, eave - 0.24, 0.18, 0.025, 0.56, 0.74, FIN);
  }

  // The dark vestibule ends in a narrow east-facing timber door bank.
  const p = k.at(F, entrance, 0, -0.29), q = k.at(F, entrance, 0, 1.68);
  const front = k.edge(p.x, p.z, q.x, q.z, [1, 0]);
  k.boxF(front, 0, 0.065, front.len, 3.79, -0.115, 0, MULL);
  k.window(front, 0.085, 2.68, front.len - 0.17, 1.01, { glass: GROUND, frame: MULL, panes: [1, 2], sill: '' });
  for (let leaf = 0; leaf < 2; leaf++) {
    const pane = (front.len - 0.21) / 2, t = 0.09 + leaf * (pane + 0.03);
    k.boxF(front, t, 0.12, pane, 2.52, 0.015, 0.06, WOOD);
    k.boxF(front, t + pane * 0.60, 0.33, pane * 0.17, 2.12, 0.062, 0.075, GROUND);
    k.boxF(front, t + pane * 0.27, 1.01, 0.064, 0.54, 0.067, 0.109, MULL);
  }
  const jamb = frame(k, { a: [p.x - 1.05, q.z], b: [q.x, q.z], out: [0, 1] }, 0.006);
  k.boxF(jamb, 0, 0.10, jamb.len, 3.75, -0.10, 0, GROUND);
  k.boxF(jamb, jamb.len - 0.09, 0.10, 0.09, 3.75, 0.005, 0.10, MULL);
  k.boxF(front, 0, 0.016, front.len, 0.105, -0.45, 0.20, PLINTH);
}

function eastRecess(k: Kit, wall: Wall, bays: number) {
  const F = frame(k, wall, 0.34), pitch = F.len / bays;
  k.boxF(F, 0, 18.80, F.len, 15.55, -0.075, 0, GLASS);
  k.boxF(F, 0, 34.35, F.len, 1.31, -0.075, 0, SOFFIT);
  k.boxF(F, 0, 35.66, F.len, 3.44, -0.075, 0, SOFFIT);
  // The Level 8 guard and overhead blades sit inside the continuous outer frame.
  k.boxF(F,.018,34.45,F.len-.036,.96,.092,.116,'glass:#738484');
  k.boxF(F,.025,35.42,F.len-.05,.04,.093,.122,COL);
  k.boxF(F,.01,36.78,F.len-.02,.19,.008,.29,BAND);
  for (const y of [18.80, 23.74, 28.15, 32.80, 34.35])
    k.boxF(F, 0, y, F.len, 0.07, 0.01, 0.068, MULL);
  for (let i = 0; i < bays; i++) {
    const t = i * pitch;
    k.boxF(F, t + 0.05, 18.80, 0.13, 20.25, 0.025, 0.49, FIN);
    k.boxF(F, t + pitch * 0.70, 18.86, 0.035, 15.44, 0.011, 0.062, MULL);
    k.boxF(F,t+.048,38.54,.15,.37,-.013,1.16,BAND);
  }
  k.boxF(F, -0.008, TOP - 0.10, F.len + 0.016, 0.18, 0.010, 0.51, BAND);
}

function eastEntrance(k: Kit) {
  const F = frame(k,EAST_BASE,.38);
  const bays = 17, pitch = F.len/bays;
  k.boxF(F,0,.22,F.len,4.28,-.09,0,GROUND);
  for (let i=0;i<=bays;i++)
    k.boxF(F,Math.min(i*pitch,F.len-.065),.24,.065,4.23,.014,.083,MULL);
  k.boxF(F,0,3.87,F.len,.086,.087,.11,MULL);
  k.boxF(F,0,.09,F.len,.37,-.05,.48,PLINTH);
  k.boxF(F,0,.46,F.len,.13,-.02,.52,BAND);
  k.boxF(F,0,4.53,F.len,.15,-.09,.87,SOFFIT);
  k.boxF(F,0,4.69,F.len,.18,-.12,.90,BAND);
  const door = frame(k,NORTH_DOOR,.29), glassStart = door.len-5.24;
  // DSC5659: return the offset skin into 1906, leaving the recessed walk open.
  k.boxF(door,0,.10,.08,4.48,-.35,-.04,PALE_BRICK);
  k.boxF(door,0,.004,glassStart,.096,-.32,.004,PLINTH);
  // Narrow dark inset separated from the glass by a buff pier (NAK DSC5659).
  const inset = glassStart-1.47;
  k.boxF(door,0,.10,inset,4.48,-.04,0,PALE_BRICK);
  k.boxF(door,inset+.91,.10,.56,4.48,-.04,0,PALE_BRICK);
  k.boxF(door,inset,.10,.91,4.48,-.18,-.12,MULL);
  for (const t of [inset,inset+.87])
    k.boxF(door,t,.10,.04,4.48,-.12,-.002,PALE_BRICK);
  k.boxF(door,inset+.04,4.51,.83,.07,-.12,-.002,SOFFIT);
  k.boxF(door,glassStart,.004,5.24,.086,-.31,.015,MULL);
  k.boxF(F,0,.004,pitch,.086,-.39,.45,PLINTH);
  k.boxF(door,glassStart,.09,5.24,4.48,-.06,0,GROUND);
  const start = glassStart+1.98, width=1.94;
  for (const t of [glassStart, start-.075, start+width, door.len-.08])
    k.boxF(door,t,.09,.075,4.48,.01,.063,MULL);
  for (let i=0;i<2;i++) {
    const t=start+i*(width/2);
    k.boxF(door,t,.095,width/2-.02,2.57,.017,.073,WOOD);
    for (const dx of [.22,.65])
      k.boxF(door,t+dx,.30,.115,2.13,.078,.088,GROUND);
    k.boxF(door,t+(i===0?.82:.10),1.01,.032,.48,.091,.137,MULL);
  }
  k.boxF(door,start-.045,2.69,width+.09,.105,.015,.085,MULL);
  k.boxF(door,glassStart,3.91,5.24,.08,.086,.11,MULL);
  k.boxF(door,0,4.58,door.len,.10,-.13,.93,SOFFIT);
  k.boxF(door,0,4.689,door.len,.17,-.15,.96,BAND);
  for (const t of [2.3,5.7,8.25])
    k.boxF(door,t,4.557,.14,.018,.42,.56,BAND);
  // Small surface-applied street number on the first east glazing bay.
  for (const t of [.69,.84]) {
    for (const y of [3.22,3.32,3.42]) k.boxF(F,t,y,.097,.019,.09,.096,BAND);
    k.boxF(F,t,3.34,.019,.078,.09,.096,BAND);
    k.boxF(F,t+.078,3.24,.019,.077,.09,.096,BAND);
  }
  // Fold the base and canopy around the glazed corner, sharing the end
  // profiles of the two boxes. No overlapping end caps or walkway fill.
  join(k,F,0,door,door.len,.004,4.58,MULL);
  k.boxF(F,0,4.50,pitch,.03,-.09,0,MULL);
  k.boxF(door,glassStart,4.57,5.24,.01,-.06,0,MULL);
  const corner = (y: number, top: number, n: number, e: number, mat: string) => {
    const a = k.at(door,door.len,y,n), b = k.at(F,0,y,e);
    const c = k.at(door,door.len,y,-.29);
    const up = F.n.clone().set(0,1,0);
    k.face([a,b,c],mat,up.clone().negate());
    k.face([a,b,c].map(p=>p.clone().setY(top)),mat,up);
    k.quad(a,b,b.clone().setY(top),a.clone().setY(top),mat,door.n.clone().add(F.n));
  };
  corner(4.53,4.68,.93,.87,SOFFIT);
  corner(4.689,4.859,.96,.90,BAND);
}

function upperContinuation(k: Kit) {
  const F = frame(k,EAST_END,.39), pitch = F.len/4;
  // South of the terrace the opening photograph shows broad buff shafts,
  // interrupted by a single tall, narrow window stack.
  for (let i=0;i<4;i++) {
    const t=i*pitch;
    k.boxF(F,t,18.81,pitch,20.27,-.092,0,PALE_BRICK);
    if (i===2) {
      k.boxF(F,t+.13,18.85,pitch*.68,20.18,.015,.041,GLASS);
      for (const y of HIGH_LEVELS.slice(1,-1))
        k.boxF(F,t+.14,y,pitch*.67,.12,.046,.11,BAND);
    }
    k.boxF(F,t+.03,18.83,.16,20.19,.05,.49,FIN);
  }
  k.boxF(F,.025,39.005,F.len-.025,.18,.014,.51,BAND);
  const N = frame(k,NORTH_TOP,.39), step=N.len/10;
  for (let i=0;i<10;i++) {
    const t=i*step, bottom=i>=6?19.96:32.81;
    k.boxF(N,t+.012,bottom,step-.018,TOP-bottom,-.09,0,PALE_BRICK);
    k.boxF(N,t+.35,bottom+.05,step*.59,TOP-bottom-.1,.012,.052,GLASS);
    k.boxF(N,t+.14,bottom+.05,.16,TOP-bottom-.14,.062,.48,FIN);
    for (const y of HIGH_LEVELS.slice(1))
      if (y>=bottom-.02) k.boxF(N,t+.021,y-.10,step-.034,.16,.017,.53,BAND);
  }
}

function roofScreen(k: Kit) {
  const edges: Pick<Wall, 'a' | 'b' | 'out'>[] = [
    { a: [725.69, 1192.22], b: [725.86, 1229.01], out: [-1, 0] },
    { a: [725.86, 1229.01], b: [762.34, 1228.91], out: [0, 1] },
    { a: [762.34, 1228.91], b: [762.17, 1192.12], out: [1, 0] },
    { a: [725.69, 1192.22], b: [738.25, 1192.19], out: [0, -1] },
    { a: [749.62,1192.16], b: [762.17,1192.12], out: [0,-1] },
  ];
  const frames = edges.map(edge => frame(k, edge, 0.32));
  for (const F of frames) {
    k.boxF(F, 0, 39.02, F.len, 6.39, -0.07, 0.045, SCREEN);
    k.boxF(F, 0, 40.30, F.len, 0.028, 0.05, 0.069, SCREEN_JOINT);
    for (let t = 1.65; t < F.len; t += 1.65)
      k.boxF(F, t, 39.05, 0.026, 6.32, 0.05, 0.069, SCREEN_JOINT);
  }
  const [west, south, east, north] = frames;
  join(k, west, 0, north, 0, 39.05, 45.41, SCREEN);
  join(k, west, west.len, south, 0, 39.05, 45.41, SCREEN);
  join(k, south, south.len, east, 0, 39.05, 45.41, SCREEN);
  join(k,east,east.len,frames[4],frames[4].len,39.05,45.41,SCREEN);
}

const model: BuildingModel = {
  name: 'Myhal Centre for Engineering Innovation and Entrepreneurship',
  overlay: true,
  facades: [WEST, SOUTH, SOUTH_BASE, NORTH, EAST, EAST_RECESS, TERRACE, EAST_END, EAST_BASE, NORTH_DOOR, NORTH_TOP].map(({ label, a, b, photos }) => ({ label, a, b, photos })),
  views: [
    { label: 'SV 49 St George St, May 2019, h55 p25 fov90', lat: 43.6605996, lon: -79.3969912, heading: 55, pitch: 25, fov: 90, eye: 2.5,
      imageSize: [800,775], ref: PHOTO_DIR + 'st_May-2019_h55_p25_015.jpg' },
    { label: 'SV 49 St George St, May 2019, h20 p30 fov90', lat: 43.6605996, lon: -79.3969912, heading: 20, pitch: 30, fov: 90, eye: 2.5,
      imageSize: [800,775], ref: PHOTO_DIR + 'st_May-2019_h20_p30_017.jpg' },
    { label: 'St. George and south passage southwest oblique (architects’ gallery)', cam: [685.38, 1.50, 1240.48], look: [720.71, 17.4, 1221.75], fov: 85.95,
      imageSize: [2048,1491], ref: ARCH + '2018/12/010A8376.jpg' },
    { label: 'South passage and timber doors (Maksim Sokolov, 2022)', cam: [765.98, 3.02, 1241.75], look: [746.15, 4.17, 1241.39], fov: 46.815,
      imageSize: [960,640], ref: '../map-pipeline/reference/photos/physical-geography-building/sokolov-myhal-passage.jpg' },
    { label: 'East panels seen from King’s College Road (architects’ gallery)', cam: [838, 21.61, 1188.9], look: [766, 21.61, 1188.88], fov: 33,
      imageSize: [2048,2707], ref: ARCH + '2018/12/010A9423.jpg' },
    { label: 'Upper northwest corner (architects’ gallery)', cam: [696.85, 35.36, 1149.47], look: [714.93, 33.88, 1185.12], fov: 31.78,
      imageSize: [1000,1500], ref: ARCH + '2019/01/UL-UOFTBUILDINGS40170_v3.jpg' },
    { label: 'St. George frontal architectural elevation (architects’ gallery)', cam: [684.2, 15.1, 1207.2], look: [721.6, 15.1, 1207.2], fov: 76.6,
      imageSize: [2048,1365], ref: ARCH + '2018/12/010A8370.jpg' },
    { label: 'Simcoe passage, northeast doors (NAK DSC5659)', cam: [772.54,1.64,1175.83], look: [764.78,1.78,1194.26], fov: 62.08,
      imageSize: [1200,675], ref: 'https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg' },
    { label: 'Front Campus opening photograph, east terrace and north crown', cam: [912,10,1108], look: [895.03,12.15,1118.49], fov: 24.2,
      imageSize: [1140,760], ref: 'https://www.utoronto.ca/sites/default/files/2018-04-27-CIE_0.jpg' },
    {"label":"NW from St George","cam":[716,1.2,1183],"look":[729,2,1187],"fov":80,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"West step","cam":[736,1.2,1184.3],"look":[731.7,2,1187.7],"fov":87,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"North frontal","cam":[744.55,1.2,1177],"look":[744.55,2,1188.5],"fov":99,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"North eastward","cam":[730,1.2,1185],"look":[757,2,1188],"fov":78,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"North westward","cam":[758,1.2,1185],"look":[730,2,1188],"fov":76,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"Low west return","cam":[734,0.45,1185.9],"look":[731,1.4,1187.87],"fov":93,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"Low east return","cam":[754,0.45,1185.7],"look":[758,1.4,1187.9],"fov":94,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"East step","cam":[751,1.2,1183],"look":[758,2.12,1187.6],"fov":86,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"Door from link","cam":[769,1.2,1185],"look":[760,2.06,1187],"fov":85,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"Link reverse","cam":[769,0.45,1194],"look":[766,2,1187],"fov":88,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"West front","cam":[727,1.2,1180.6],"look":[727,2.2,1187],"fov":88,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"East front","cam":[761,1.2,1180],"look":[761,2,1187],"fov":86,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"West brick termination","cam":[755.46,0.45,1186.95],"look":[757.7,0.46,1186.89],"fov":86,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"North threshold","cam":[762.68,0.45,1185.4],"look":[762.9,0.08,1186.9],"fov":86,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"Northeast seam","cam":[767.27,0.45,1186.02],"look":[766.19,0.17,1186.87],"fov":86,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"Looking up at junction","cam":[766.66,1.2,1186.03],"look":[766.35,4.53,1186.69],"fov":86,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"Low looking west","cam":[765.7,0.45,1186.38],"look":[758.5,0.06,1186.85],"fov":86,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
    {"label":"West glazing junction","cam":[720,0.45,1185.93],"look":[721.45,0.19,1187.22],"fov":86,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"Low west end","cam":[721.04,1.2,1186.17],"look":[721.47,4.42,1187.22],"fov":86,"imageSize":[880,560],"ref":"https://www.montgomerysisam.com/wp-content/uploads/2019/01/UL-UOFTBUILDINGS40170_v3.jpg"},
    {"label":"East jamb looking back","cam":[767.39,1.2,1187.7],"look":[766.25,1.5,1186.88],"fov":86,"imageSize":[880,560],"ref":"https://www.nakdesignstrategies.com/cms/wp-content/uploads/2019/01/DSC5659-1200x675.jpg"},
  ],
  build(k) {
    const west = upperScreen(k, WEST, 15, WEST_LEVELS);
    const south = upperScreen(k, SOUTH, 15, SIDE_LEVELS);
    const north = upperScreen(k, NORTH, 3, HIGH_LEVELS);
    upperScreen(k, EAST, 4, HIGH_LEVELS);
    eastRecess(k,EAST_RECESS,5);
    eastRecess(k,TERRACE,5);
    eastEntrance(k);
    upperContinuation(k);
    join(k, west, west.len, south, 0, 4.90, TOP, FIN);
    join(k, west, 0, north, 0, HIGH_LEVELS[0], TOP, FIN);
    streetBase(k, west);
    southPassage(k);
    roofScreen(k);
  },
};
export default model;
