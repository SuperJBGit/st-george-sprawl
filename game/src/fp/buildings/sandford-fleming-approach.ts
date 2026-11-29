import { shoulderLine, shoulderStair, shoulderStoneOffset } from '../sandfordShoulderStair';
import { facadeInscription } from '../kit/facadeInscription';
import { Vector3 } from 'three';
import { drawFacadeBays } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

const BRICK = 'brick:#ba9f72,#ac9b82';
const STONE = 'ashlar:#d7cfc0';
const BASE = 'ashlar:#c4b9a7';
const PLINTH = 'rubble:#8a8275';
const SASH = 'paint:#ded7c9';
const GLASS = 'glass:#586370';
const TIMBER = 'paint:#614332';
const PANEL = 'paint:#75533b';
const COLUMN = 'paint:#d2c8b7';
const VOLUTE = 'paint:#b8ad9b';
const UP = new Vector3(0, 1, 0);

const CENTER: V2 = [850.72, 1310.69];
const WALL_RADIUS = 10.94;
const ARC_END = 84;
const BAY_ANGLES = [-36, 0, 36];
const COLUMN_ANGLES = [-72, -61, -21.5, -13.6, 13.6, 21.5, 61, 72];
const SOUTH = shoulderLine;
const NORTH: [V2, V2] = [[851.71, 1300.18], [851.58, 1289.4]];
// The tall return is set in from the low pavilion. Keep its end between the
// City shoulder edge and the outboard stone skin joined below.
const NORTH_TOP: V2 = [851.12, 1287.38];
const UPPER_RETURN: [V2, V2] = [[849.72, 1287.8], [845.2, 1287.91]];
const PAVILION_PORCH: [V2, V2] = [[852.84, 1273.50], [852.84, 1269.13]];
const PAVILION_SOUTHEAST: V2 = [852.15, 1346.92];
const PAVILION_EAST: [V2, V2] = [PAVILION_SOUTHEAST, [852.104, 1334.00]];
const PAVILION_SOUTH: [V2, V2] = [PAVILION_SOUTHEAST, [841.4, 1346.88]];
const PHOTO_DIR = '../map-pipeline/reference/photos/sandford-fleming-building/';

function arcFacades(label: string, points: V2[], photos: number) {
  return points.slice(1).map((b, i) => ({ label: 'King’s College Road rotunda, ' + label, a: points[i], b, photos }));
}

export const approachFacades: NonNullable<BuildingModel['facades']> = [
  ...arcFacades('north arc', [[851.71, 1300.18], [855.68, 1301.36], [858.78, 1303.91]], 2),
  ...arcFacades('centre arc', [[858.78, 1303.91], [860.73, 1307.56], [861.2, 1310.64], [860.79, 1313.72], [859.4, 1316.71]], 2),
  ...arcFacades('south arc', [[859.4, 1316.71], [855.7, 1320.04], [850, 1321.18]], 1),
  { label: 'King’s College Road north shoulder', a: NORTH[0], b: NORTH[1], photos: 2 },
  { label: 'King’s College Road south shoulder', a: SOUTH[0], b: SOUTH[1], photos: 1 },
  { label: 'King’s College Road north upper return', a: UPPER_RETURN[0], b: UPPER_RETURN[1], photos: 1 },
  { label: 'King’s College Road northeast pavilion porch', a: PAVILION_PORCH[0], b: PAVILION_PORCH[1], photos: 1 },
  { label: 'King’s College Road southeast pavilion, exposed east front', a: PAVILION_EAST[0], b: PAVILION_EAST[1], photos: 2 },
  { label: 'Southeast pavilion, exposed south lane return', a: PAVILION_SOUTH[0], b: PAVILION_SOUTH[1], photos: 2 },
];

export const approachViews: View[] = [
  { label: 'King’s College Road rotunda and shoulders (Farley, 2011)', ref: PHOTO_DIR + 'sf-farley-2011.jpg',
    imageSize: [960, 637], cam: [896.37, 2.02, 1313.49], look: [866.42, 6.54, 1311.84], fov: 54.84 },
  { label: 'Northeast shoulder and return (Mutovkin, 2001)', ref: PHOTO_DIR + 'sf-mutovkin-2001.jpg',
    imageSize: [1024, 768], cam: [865.94, 1.2, 1256.53], look: [854.45, 6.57, 1284.24], fov: 62.83 },
  { label: 'Rotunda paired columns and cornice (Jphillips23)', ref: PHOTO_DIR + 'sf-jphillips23.jpg',
    imageSize: [740, 493], cam: [877.15, 1.9, 1308.71], look: [847.23, 22.47, 1310.97], fov: 51.36 },
];

export const southPavilionView: View = {
  label: 'Southeast pavilion and lane return (Bob Krawczyk / ACO Toronto)',
  ref: 'https://www.acotoronto.ca/images/buildings/Large/1xllbQ0DwI.jpg', imageSize: [900,562],
  cam: [884.07,6.79,1365.42], look: [858.55,9.93,1334.78], fov: 57.09,
};

function onArc(angle: number, radius: number): V2 {
  const radians = angle * Math.PI / 180;
  return [CENTER[0] + radius * Math.cos(radians), CENTER[1] + radius * Math.sin(radians)];
}

function arcPoint(angle: number, y: number, radius: number) {
  const [x, z] = onArc(angle, radius);
  return new Vector3(x, y, z);
}

function radial(angle: number) {
  return arcPoint(angle, 0, 1).sub(arcPoint(angle, 0, 0));
}

function arcSections() {
  const angles = [-ARC_END, ...BAY_ANGLES.flatMap(a => [a - 10, a + 10]), ARC_END];
  return angles.slice(0, -1).flatMap((start, i) => {
    const end = angles[i + 1];
    const count = i % 2 === 1 ? 1 : Math.ceil((end - start) / 4);
    return Array.from({ length: count }, (_, j) => [start + (end - start) * j / count,
      start + (end - start) * (j + 1) / count] as V2);
  });
}

/** Sweep a section through the exposed arc, including downward-facing ledges. */
function arcMoulding(k: Kit, sections: V2[], profile: V2[], mat: string) {
  for (const [a, b] of sections) {
    for (let i = 1; i < profile.length; i++) {
      const [y0, r0] = profile[i - 1], [y1, r1] = profile[i];
      const hint = y0 === y1 ? UP.clone().multiplyScalar(Math.sign(r0 - r1)) : radial((a + b) / 2);
      k.quad(arcPoint(a, y0, r0), arcPoint(b, y0, r0), arcPoint(b, y1, r1), arcPoint(a, y1, r1), mat, hint);
    }
  }
}

interface Opening {
  center: number;
  sill: number;
  width: number;
  height: number;
  trim: number;
  kind?: 'door' | 'tall' | 'shoulderDoor' | 'signedDoor' | 'basementLight';
}

function smallShoulderDoor(k: Kit, f: Frame, { center, sill, width, height, trim }: Opening) {
  const left = center - width / 2;
  // Keep the cap control fixed. The timber sits in a shallow stone projection
  // ahead of the shoulder plane and behind the front of the surround.
  k.window(f,left,sill,width,height,{ shape:'segmental', surround:STONE, sw:trim,
    sill:'', glass:'paint:#333831', z:0.27, proj:0.24 });
  for (const t of [left-trim,left+width+trim-0.095]) {
    k.boxF(f,t,sill,0.095,height-0.39,0.013,0.265,BASE);
  }
  const leafHeight = 2.23;
  k.boxF(f,left+0.02,sill+0.018,width-0.04,leafHeight-0.018,0.324,0.354,TIMBER);
  k.boxF(f,center-0.022,sill+0.036,0.044,leafHeight-0.07,0.359,0.387,PANEL);
  for (const side of [-1,1]) {
    for (const y of [0.24,0.94,1.63]) {
      const inset = width*0.16;
      k.boxF(f,center+side*width/4-inset,sill+y,2*inset,0.43,0.359,0.383,PANEL);
    }
  }
  k.boxF(f,left+0.012,sill+leafHeight,width-0.024,0.086,0.336,0.38,STONE);
  k.boxF(f,left-trim-0.12,5.18,width+2*trim+0.24,0.30,0.022,0.31,BASE);
  k.boxF(f,left-0.43,-0.05,width+0.86,0.27,-0.09,1.02,STONE);
  k.boxF(f,left-0.37,0.225,width+0.74,sill-0.225,-0.085,0.72,STONE);
}

// Baker and the ECP detail show a glazed oak pair below a signed transom.
function signedDoor(k:Kit,f:Frame,o:Opening) {
  const c=o.center, left=c-o.width/2, sill=o.sill;
  k.window(f,left,sill,o.width,o.height,{shape:'segmental',surround:STONE,sw:.38,
    z:.06,proj:.31,sill:'',glass:'paint:#423f35'});
  for(const t of [left-.38,left+o.width+.04])
    k.boxF(f,t,sill,.34,4.58,-.02,.40,BASE);
  const oak='paint:#925829', leaf=o.width/2;
  for(let i=0;i<2;i++){
    const t=left+i*leaf;
    k.boxF(f,t,sill+.015,leaf-.012,2.26,.125,.18,oak);
    k.boxF(f,t+.10,sill+.34,leaf-.22,1.78,.19,.218,'paint:#45473c');
    k.boxF(f,t+(i===0?leaf-.15:.09),sill+.86,.038,.39,.23,.28,TIMBER);
  }
  k.boxF(f,left,sill+2.28,o.width,.105,.12,.23,oak);
  const gold='paint:#d9b46c';
  // Small outline shield and two lines of lettering in the transom.
  const shield:V2[]=[[c-.16,4.57],[c+.16,4.57],[c+.14,4.39],[c,4.28],[c-.14,4.39]];
  k.face(shield.map(([t,y])=>k.at(f,t,y,.14)),gold,f.n);
  k.face(shield.map(([t,y])=>k.at(f,c+(t-c)*.70,4.44+(y-4.44)*.70,.154)),TIMBER,f.n);
  facadeInscription(k,f,'SANDFORD FLEMING',c,4.05,.10,.16,gold);
  facadeInscription(k,f,'BUILDING',c,3.88,.10,.16,gold);
  for(const [y,h,d] of [[5.73,.20,.43],[5.94,.18,.57]])
    k.boxF(f,left-.58,y,o.width+1.16,h,0,d,STONE);
  // Seven separate treads and the raised landing. Sloping side stones follow
  // the ECP stair profile; no rise or projection was surveyed.
  const stair=shoulderStair;
  for(let i=0;i<stair.count;i++){
    const front=stair.front-i*stair.going, back=i===stair.count-1?0:front-stair.going;
    const top=(i+1)*sill/stair.count;
    k.boxF(f,c-stair.halfWidth,-.03,2*stair.halfWidth,top+.03,back,front,BASE);
    k.quad(k.at(f,c-stair.halfWidth,top-.037,front+.007),k.at(f,c+stair.halfWidth,top-.037,front+.007),
      k.at(f,c+stair.halfWidth,top,front+.007),k.at(f,c-stair.halfWidth,top,front+.007),'paint:#696258',f.n);
  }
  const profile:V2[]=[[0,.02],[2.9,.02],[2.9,.49],[2.49,.49],[.69,1.54],[0,1.54]];
  for(const t of [c-1.40,c+1.10]){
    for(const side of [t,t+.30])
      k.face(profile.map(([d,y])=>k.at(f,side,y,d)),BASE,side===t?f.u.clone().negate():f.u);
    for(let j=1;j<profile.length;j++){
      const [d,y]=profile[j-1],[e,h]=profile[j];
      k.quad(k.at(f,t,y,d),k.at(f,t+.30,y,d),k.at(f,t+.30,h,e),k.at(f,t,h,e),
        j===1||j===2?BASE:STONE,j===2?f.n:UP);
    }
  }
}

function wall(k: Kit, f: Frame, bottom: number, top: number, mat: string, openings: Opening[] = []) {
  const onWall = (loop: V2[]) => loop.map(([x, y]) => k.at(f, x, y));
  const holes = openings.map(({ center, sill, width, height, kind }) =>
    k.outline(center - width / 2, sill, width, height, (kind === 'shoulderDoor' || kind === 'signedDoor') ? 'segmental' : 'rect'));
  k.face(onWall(k.outline(0, bottom, f.len, top - bottom)), mat, f.n, holes.map(onWall));
  for (const opening of openings) {
    const { center, sill, width, height, trim, kind } = opening;
    if(kind==='signedDoor'){ signedDoor(k,f,opening); continue; }
    if (kind === 'shoulderDoor') {
      smallShoulderDoor(k,f,opening);
      continue;
    }
    const left = center - width / 2;
    const door = kind === 'door';
    const tall = kind === 'tall';
    k.window(f, left, sill, width, height, {
      z: -0.12, surround: STONE, sw: trim, proj: door ? 0.3 : 0.2,
      sill: door ? '' : STONE, glass: door ? TIMBER : kind==='basementLight' ? 'paint:#474c47' : GLASS,
      frame: door || tall ? undefined : SASH,
      panes: kind==='basementLight' ? [3,2] : [2, 3],
    });
    if (door) {
      k.boxF(f, center - 0.025, sill + 0.06, 0.05, height - 0.12, -0.065, -0.024, PANEL);
      for (const side of [-1, 1]) {
        for (const y of [0.22, 1.05, 1.88]) {
          k.boxF(f, center + side * width / 4 - width * 0.17, sill + y, width * 0.34, 0.62, -0.064, -0.025, PANEL);
        }
      }
      k.boxF(f, left - trim - 0.04, sill + height + trim + 0.025, width + 2 * trim + 0.08, 0.19, -0.01, 0.24, STONE);
      k.boxF(f, left - 0.39, -0.05, width + 0.78, sill + 0.05, -0.1, 0.58, STONE);
    } else if (tall) {
      const head = sill + height + trim;
      k.boxF(f, left - trim - 0.12, head + 0.025, width + 2 * trim + 0.24, 0.16, 0, 0.33, STONE);
      k.boxF(f, left - trim + 0.045, head + 0.19, width + 2 * trim - 0.09, 0.41, 0, 0.12, BASE);
      const frameDepth = -0.013;
      for (const x of [left, center - 0.035, left + width - 0.065]) {
        k.boxF(f, x, sill, 0.065, height, -0.064, frameDepth, SASH);
      }
      for (const x of [left + 0.067, center + 0.033]) {
        const lightWidth = width / 2 - 0.1;
        for (const frac of [0.04, 0.25, 0.47, 0.69, 0.78, 0.88, 0.99]) {
          k.boxF(f, x, sill + frac * height - 0.02, lightWidth, frac === 0.78 ? 0.085 : 0.038, -0.064, frameDepth, SASH);
        }
      }
    }
  }
}

function column(k: Kit, angle: number) {
  const [x, z] = onArc(angle, 11.38);
  const profiles: [y: number, radius: number][] = [
    [6.52, 0.49], [6.72, 0.49], [6.85, 0.43], [7.0, 0.45], [7.18, 0.37],
    [10.5, 0.35], [15.68, 0.29], [15.81, 0.33], [15.94, 0.33], [16.13, 0.43],
  ];
  for (let j = 0; j < 24; j++) {
    const a = j * Math.PI / 12, b = (j + 1) * Math.PI / 12;
    const point = (theta: number, y: number, r: number) => new Vector3(x + r * Math.cos(theta), y, z + r * Math.sin(theta));
    for (let i = 1; i < profiles.length; i++) {
      const [y0, r0] = profiles[i - 1], [y1, r1] = profiles[i];
      k.quad(point(a, y0, r0), point(b, y0, r0), point(b, y1, r1), point(a, y1, r1), COLUMN,
        new Vector3(Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)));
    }
  }
  const [ax, az] = onArc(angle - 3, 11.38), [bx, bz] = onArc(angle + 3, 11.38);
  const n = radial(angle);
  const f = k.edge(ax, az, bx, bz, [n.x, n.z]);
  k.boxF(f, f.len / 2 - 0.53, 16.14, 1.06, 0.13, -0.45, 0.49, COLUMN);
  for (const side of [-1, 1]) {
    const t = f.len / 2 + side * 0.36;
    const y = 16.015, depth = 0.48;
    k.boxF(f, t - 0.12, y - 0.105, 0.24, 0.27, 0.13, depth - 0.016, COLUMN);
    const circle = Array.from({ length: 16 }, (_, i) => {
      const a = i * Math.PI / 8;
      return k.at(f, t + 0.155 * Math.cos(a), y + 0.155 * Math.sin(a), depth);
    });
    k.face(circle, COLUMN, f.n);
    const spiral = (i: number, halfWidth: number) => {
      const a = side * i * Math.PI / 10;
      const r = 0.129 - i * 0.0055 + halfWidth;
      return k.at(f, t + r * Math.cos(a), y + r * Math.sin(a), depth + 0.003);
    };
    for (let i = 0; i < 19; i++) {
      k.quad(spiral(i, -0.008), spiral(i + 1, -0.008), spiral(i + 1, 0.008), spiral(i, 0.008), VOLUTE, f.n);
    }
  }
}

function rotunda(k: Kit) {
  const sections = arcSections();
  for (const [a, b] of sections) {
    const n = radial((a + b) / 2);
    const f = k.edge(...onArc(a, WALL_RADIUS), ...onArc(b, WALL_RADIUS), [n.x, n.z]);
    const bay = BAY_ANGLES.includes((a + b) / 2);
    const center = f.len / 2;
    if (bay) {
      // Split the stone plinth at the jambs so the recessed doors reach the steps.
      const left = center - 0.97, right = center + 0.97;
      k.boxF(f, 0, -0.05, left, 1.73, -0.02, 0.055, PLINTH);
      k.boxF(f, right, -0.05, f.len - right, 1.73, -0.02, 0.055, PLINTH);
    } else {
      k.boxF(f, 0, -0.05, f.len, 1.73, -0.02, 0.055, PLINTH);
    }
    wall(k, f, -0.05, 6.32, BASE,
      bay ? [{ center, sill: 0.22, width: 1.64, height: 3.29, trim: 0.48, kind: 'door' }] : []);
    wall(k, f, 6.32, 16.38, BRICK,
      bay ? [{ center, sill: 9.92, width: 1.94, height: 3.81, trim: 0.31, kind: 'tall' }] : []);
    for (const y of [1.75, 2.61, 3.53, 4.46, 5.39]) {
      const left = bay && y < 4.4 ? center - 1.34 : f.len;
      k.boxF(f, 0, y, left, 0.024, 0, 0.034, PLINTH);
      if (left < f.len) k.boxF(f, f.len - left, y, left, 0.024, 0, 0.034, PLINTH);
    }
  }
  arcMoulding(k, sections, [[6.17, WALL_RADIUS], [6.17, 11.81], [6.38, 11.81], [6.55, 11.72], [6.55, WALL_RADIUS]], STONE);
  for (const angle of COLUMN_ANGLES) column(k, angle);
  arcMoulding(k, sections, [
    [16.27, WALL_RADIUS], [16.27, 12.04], [16.48, 12.04], [16.48, 11.96], [17.04, 11.96],
    [17.04, 12.16], [17.41, 12.16], [17.41, 12.43], [17.73, 12.43],
    [17.9, 12.25], [17.9, WALL_RADIUS],
  ], STONE);
  for (let angle = -81; angle <= 81; angle += 3) {
    const n = radial(angle);
    const f = k.edge(...onArc(angle - 0.6, 12.16), ...onArc(angle + 0.6, 12.16), [n.x, n.z]);
    k.boxF(f, 0, 17.23, f.len, 0.15, 0.012, 0.18, STONE);
  }
  arcMoulding(k, sections, [[17.9, WALL_RADIUS], [17.9, 11.19], [19.63, 11.19]], BRICK);
  arcMoulding(k, sections, [[19.63, WALL_RADIUS], [19.63, 11.27], [19.77, 11.27], [19.77, 10.51]], STONE);
}

function shoulder(k: Kit, ends: [V2, V2], isNorth: boolean) {
  const a: V2 = [ends[0][0] + shoulderStoneOffset, ends[0][1]];
  const b: V2 = [ends[1][0] + shoulderStoneOffset, ends[1][1]];
  const f = k.edge(...a, ...b, [1, 0]);
  const front = isNorth ? k.edge(...a, ...NORTH_TOP, [1, 0]) : f;
  const upper: Opening[] = [], lower: Opening[] = [], base: Opening[] = [];
  drawFacadeBays(k, [{ label: isNorth ? 'north shoulder' : 'south shoulder', a, b, out: [1, 0],
    bays: 3, sills: [7.25] }], (_f, center, sill) => {
    lower.push({ center, sill, width: 1.42, height: 2.9, trim: 0.18 });
  });
  drawFacadeBays(k, [{ label: isNorth ? 'north shoulder upper' : 'south shoulder upper', a,
    b: isNorth ? NORTH_TOP : b, out: [1, 0], bays: 3, sills: [12.01] }], (_f, center, sill) => {
    upper.push({ center, sill, width: 1.42, height: 2.9, trim: 0.18 });
  });
  if (isNorth) {
    const capCenter = f.len - 3.08;
    base.push({ center:capCenter-0.55, sill:0.30, width:2.08, height:4.56, trim:0.28, kind:'shoulderDoor' });
    k.boxF(f, capCenter - 1.07, 5.65, 2.14, 1.01, 0.05, 0.31, BASE);
    k.boxF(f, capCenter - 1.18, 6.66, 2.36, 0.16, 0.31, 0.51, STONE);
    k.boxF(f, capCenter - 1.24, 6.82, 2.48, 0.16, 0.32, 0.65, STONE);
  } else {
    drawFacadeBays(k, [{ label: 'south shoulder stone base', a, b, out: [1, 0], bays: 3, sills: [0.32, 2.33], omit:[{row:0,bays:[1]},{row:1,bays:[1]}] }],
      (_f, center, sill, _column, row) => {
        base.push({ center, sill, width: row === 0 ? 0.93 : 1.34, height: row === 0 ? 0.94 : 2.25, trim: 0.13 });
      });
  }
  if(!isNorth) base.push({center:(shoulderStair.z-a[1])/f.u.z,sill:shoulderStair.height,width:1.69,height:3.92,trim:.38,kind:'signedDoor'});
  wall(k, f, -0.05, 6.32, BASE, base);
  if (isNorth) {
    // The low City pavilion covers the join at this height in the oblique.
    // The upper face runs straight from the rotunda to its photographed corner.
    const join = 10.37;
    wall(k, f, 6.32, join, BRICK, lower);
    wall(k, front, join, 17.75, BRICK, upper);
    const insetAtLowEnd = k.at(front, (NORTH[1][1] - a[1]) / front.u.z, join);
    k.face([k.at(f, 0, join), k.at(f, f.len, join), insetAtLowEnd], BRICK, UP);
    const turn = k.edge(...NORTH_TOP, UPPER_RETURN[1][0], UPPER_RETURN[1][1] - 0.42, [0, -1]);
    wall(k, turn, join, 17.75, BRICK);
    shoulderCornice(k, front, turn);
  } else {
    wall(k, f, 6.32, 17.75, BRICK, [...lower, ...upper]);
    shoulderCornice(k, f);
  }
  k.boxF(f, 0, 6.17, f.len, 0.35, -0.15, 0.39, STONE);
  for (const y of [1.68, 2.23, 2.83, 3.42, 4.03, 4.64, 5.25, 5.86]) {
    // Leave a little clearance from the surrounds and let the stone courses die into the jambs.
    const visible = base.filter(o => y > o.sill - o.trim - 0.17 && y < o.sill + o.height + o.trim + 0.24)
      .map(o => [o.center - o.width / 2 - o.trim - 0.12, o.center + o.width / 2 + o.trim + 0.12]).sort((a,b)=>a[0]-b[0]);
    let t = 0;
    for (const [left, right] of [...visible, [f.len, f.len]]) {
      if (left > t) k.boxF(f, t, y, left - t, 0.022, 0, 0.025, PLINTH);
      t = right;
    }
  }
  const toRotunda = k.edge(...(isNorth ? a : b), ...onArc(isNorth ? -ARC_END : ARC_END, WALL_RADIUS), [isNorth ? 0 : 1, isNorth ? -1 : 1]);
  wall(k, toRotunda, -0.05, 6.32, BASE);
  wall(k, toRotunda, 6.32, 19.57, BRICK);
}

function shoulderCornice(k: Kit, f: Frame, turn?: Frame) {
  const courses: [y: number, height: number, back: number, nose: number, mat: string][] = [
    [16.33, 0.54, -0.14, 0.24, STONE], [16.89, 0.65, -0.2, 0.55, STONE],
    [17.56, 0.2, -0.22, 0.68, STONE], [17.76, 1.81, -0.29, 0.13, BRICK],
    [19.59, 0.15, -0.31, 0.21, STONE],
  ];
  for (const [y, height, back, nose, mat] of courses) {
    if (!turn) {
      k.boxF(f, 0, y, f.len, height, back, nose, mat);
      continue;
    }
    const bisector = f.n.clone().add(turn.n).multiplyScalar(1 / (1 + f.n.dot(turn.n)));
    const corner = (level: number, depth: number) => k.at(turn, 0, level).addScaledVector(bisector, depth);
    const path = (level: number, depth: number) =>
      [k.at(f, 0, level, depth), corner(level, depth), k.at(turn, turn.len, level, depth)];
    const outside = path(y, nose), top = path(y + height, nose);
    const inner = path(y, back), innerTop = path(y + height, back);
    for (let i = 0; i < 2; i++) {
      const j = i + 1;
      k.quad(outside[i], outside[j], top[j], top[i], mat, i === 0 ? f.n : turn.n);
      k.quad(innerTop[i], top[i], top[j], innerTop[j], mat, UP);
      k.quad(inner[i], inner[j], outside[j], outside[i], mat, UP.clone().negate());
    }
    k.quad(inner[0], outside[0], top[0], innerTop[0], mat, f.u.clone().negate());
    k.quad(inner[2], innerTop[2], top[2], outside[2], mat, turn.u);
  }
}

/** Projecting pavilion porch seen at the right of the Mutovkin oblique. */
export function drawPavilionPorch(k: Kit) {
  const f = k.edge(...PAVILION_PORCH[0], ...PAVILION_PORCH[1], [1, 0]);
  const center = 2.72, sill = 0.68, width = 1.63, height = 3.43;
  const left = center - width / 2;
  const depth = -2.75;
  const onFace = (outline: V2[]) => outline.map(([x, y]) => k.at(f, x, y));
  const door = k.outline(left, sill, width, height, 'segmental');
  k.face(onFace(k.outline(0, -0.05, f.len, 5.17)), BASE, f.n, [onFace(door)]);
  k.window(f, left, sill, width, height, {
    shape: 'segmental', surround: STONE, sw: 0.33, proj: 0.39, z: -0.23, sill: '',
    glass: 'paint:#333935', frame: TIMBER, panes: [2, 1],
  });
  for (const side of [-1, 1]) {
    const leaf = center + side * 0.40 - 0.37;
    k.boxF(f, leaf, sill + 0.03, 0.74, 1.94, -0.138, -0.107, TIMBER);
    k.boxF(f, leaf + 0.11, sill + 0.27, 0.52, 0.60, -0.105, -0.083, PANEL);
    k.boxF(f, leaf + 0.11, sill + 1.06, 0.52, 0.63, -0.105, -0.083, 'paint:#414641');
  }
  for (const t of [0, f.len]) {
    const a = k.at(f, t, -0.05), b = k.at(f, t, -0.05, depth);
    const face = k.edge(a.x, a.z, b.x, b.z, [0, t === 0 ? 1 : -1]);
    k.boxF(face, 0, -0.05, face.len, 5.17, -0.08, 0, BASE);
    for (const y of [0.76, 1.4, 2.04, 2.68, 3.32, 3.96, 4.6]) {
      k.boxF(face, 0.015, y, face.len - 0.03, 0.034, 0, 0.04, PLINTH);
    }
  }
  k.boxF(f, -0.19, 5.12, f.len + 0.38, 0.19, depth - 0.1, 0.26, STONE);
  k.boxF(f, -0.24, 5.32, f.len + 0.48, 0.15, depth - 0.12, 0.31, STONE);
  for (let i = 0; i < 4; i++) {
    k.boxF(f, center - 1.35, -0.055 + i * 0.18375, 2.7, 0.18375, -0.16, 1.54 - i * 0.34, STONE);
  }
}

export function drawApproach(k: Kit) {
  rotunda(k);
  shoulder(k, NORTH, true);
  shoulder(k, SOUTH, false);
  drawSouthPavilion(k);
}

function drawSouthPavilion(k: Kit) {
  const shown = [
    { ends:PAVILION_EAST, out:[1,0] as V2, lowerCenters:[2.38,6.52,11.92], upperCenters:[2.38,6.52,11.92] },
    { ends:PAVILION_SOUTH, out:[0,1] as V2, lowerCenters:[2.55,6.55], upperCenters:[2.55,6.55,9.70] },
  ];
  for (const {ends,out,lowerCenters,upperCenters} of shown) {
    const f = k.edge(...ends[0],...ends[1],out);
    const offset = 0.43;
    f.o.addScaledVector(f.n,offset).addScaledVector(f.u,-offset);
    f.len+=offset;
    const lower: Opening[] = lowerCenters.map(t=>({ center:t+offset, sill:3.31, width:1.30, height:3.04, trim:0.19 }));
    const upper: Opening[] = upperCenters.map(t=>({ center:t+offset, sill:8.54, width:1.45, height:3.00, trim:0.20 }));
    const basement:Opening[]=out[0]===1?lowerCenters.map(t=>({
      center:t+offset,sill:.49,width:1.26,height:1.72,trim:.10,kind:'basementLight'
    })):[];
    wall(k,f,-0.05,2.68,PLINTH,basement);
    if(out[0]===1){
      // Only the central upper sash has the shallow arched hood.
      const c=upper[1].center, spring=11.89;
      const pt=(i:number,outer:boolean)=>k.at(f,c+Math.cos(i*Math.PI/20)*(outer?1.09:.98),
        spring+Math.sin(i*Math.PI/20)*(outer?.43:.29),outer?.245:.23);
      for(let i=0;i<20;i++)
        k.quad(pt(i,false),pt(i,true),pt(i+1,true),pt(i+1,false),STONE,f.n);
    }
    wall(k,f,2.68,7.74,BASE,lower);
    wall(k,f,7.74,13.44,BRICK,upper);
    for (const y of [3.18,3.79,4.40,5.02,5.62,6.25,6.87,7.48]) {
      const occupied = lower.filter(opening=>y>=opening.sill-opening.trim-0.2 &&
        y<=opening.sill+opening.height+opening.trim+0.15);
      let start = 0;
      for (const { center,width,trim } of occupied) {
        const stop = center-width/2-trim-0.12;
        if (stop>start) k.boxF(f,start,y,stop-start,0.025,0.004,0.033,PLINTH);
        start = center+width/2+trim+0.12;
      }
      if (start<f.len) k.boxF(f,start,y,f.len-start,0.025,0.004,0.033,PLINTH);
    }
    const courses: [number,number,number,string][] = [
      [2.54,0.13,0.19,STONE], [7.51,0.19,0.25,STONE], [7.71,0.15,0.16,STONE],
      [12.92,0.15,0.23,STONE], [13.10,0.23,0.38,STONE], [13.35,0.21,0.55,STONE],
      [13.59,0.94,0.095,BRICK], [14.55,0.14,0.20,STONE],
    ];
    for (const [y,h,depth,mat] of courses) k.boxF(f,0,y,f.len,h,-0.11,depth,mat);
    for (const [start,count,mat] of [[2.72,8,STONE],[7.94,7,BASE]] as const) {
      for (let i=0; i<count; i++) {
        k.boxF(f,0.02,start+i*0.61,0.68+(i%2)*0.11,0.56,0.045,0.11,mat);
      }
    }
  }
}
