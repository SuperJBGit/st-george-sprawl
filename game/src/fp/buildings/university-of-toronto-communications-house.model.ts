import type { Frame, Kit } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const northwest: [number, number] = [909.06, 1457.93];
const northeast: [number, number] = [921.84, 1457.59];
const southeast: [number, number] = [922.11, 1497.26];

const brick = 'brick:#845044,#a18a79';
const concrete = 'concrete:#aea796';
const aluminum = 'paint:#d3cabc';
const sash = 'paint:#c4beae';
const glass = 'paint:#3d4748';
const facing = 0.225;

interface Opening { t: number; y: number; width: number; height: number }

function loop(k: Kit, f: Frame, r: Opening, d: number) {
  return [[r.t, r.y], [r.t + r.width, r.y], [r.t + r.width, r.y + r.height],
    [r.t, r.y + r.height]].map(([t, y]) => k.at(f, t, y, d));
}

function panel(k: Kit, f: Frame, r: Opening, d: number, mat: string, holes: Opening[] = []) {
  k.face(loop(k, f, r, d), mat, f.n, holes.map(h => loop(k, f, h, d)));
}

function reveal(k: Kit, f: Frame, r: Opening, back: number, front: number, mat: string) {
  const a = loop(k, f, r, back), b = loop(k, f, r, front);
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    k.quad(a[i], a[next], b[next], b[i], mat);
  }
}

function windowUnit(k: Kit, f: Frame, r: Opening, front: number, lights: number,
                    style: 'punched' | 'ribbon' | 'basement') {
  const rim = style === 'basement' ? .053 : .098;
  const inner = { t: r.t + rim, y: r.y + rim, width: r.width - 2 * rim, height: r.height - 2 * rim };
  reveal(k, f, r, front - .083, front, style === 'basement' ? concrete : brick);
  panel(k, f, r, front - .082, aluminum, [inner]);
  panel(k, f, inner, front - .103, glass);
  const pitch = inner.width / lights;
  if (style === 'ribbon' || style === 'basement') {
    const colours = ['paint:#4a5353','paint:#586362','paint:#404b4d','paint:#505855'];
    for (let j = 0; j < lights; j++) {
      panel(k,f,{t:inner.t+j*pitch+.024,y:inner.y+.027,width:pitch-.048,height:inner.height-.054},
        front-.093,colours[j%colours.length]);
    }
  }
  for (let j = 1; j < lights; j++) {
    panel(k, f, {t: inner.t + pitch * j - .032, y: inner.y, width: .064, height: inner.height}, front - .056, sash);
  }
  if (style !== 'basement') {
    const h = style === 'punched' ? .40 : .49;
    panel(k, f, {t: inner.t, y: inner.y + h, width: inner.width, height: .045}, front - .039, sash);
    if (style === 'punched') {
      panel(k,f,{t:inner.t,y:inner.y,width:inner.width,height:.17},front-.064,'paint:#828b88');
    }
    if (style !== 'ribbon' || r.y > 5) {
      k.boxF(f, r.t - .045, r.y - .065, r.width + .09, .065, front + .005, front + .075, concrete);
    }
  }
}

function occupiedFloors(k: Kit, f: Frame, stations: number[], street: boolean) {
  const windows: Opening[] = [];
  for (const t of stations) {
    for (const y of [2.53, 5.98]) windows.push({t: t - .89, y, width: 1.78, height: 1.78});
  }
  if (street) {
    for (const y of [2.60, 5.97]) windows.push({t: 10.74, y, width: 19.17, height: 1.78});
  }
  // Both pockets lie under the same lower ribbon, visible in the Amos oblique.
  // Split the wall into two height bands so neither the pockets nor sill holes
  // share a contour edge with an earcut boundary.
  const bank = windows.filter(w => w.width > 10);
  const end = windows.filter(w => w.width < 10);
  if (street) {
    for (const [a, b] of [[0, 10.74], [29.91, f.len]]) {
      panel(k, f, {t:a, y:.99, width:b-a, height:7.08}, facing, brick,
        end.filter(w => w.t >= a && w.t < b));
    }
    panel(k, f, {t:10.74,y:4.38,width:19.17,height:1.59},facing,brick);
    panel(k, f, {t:10.74,y:7.75,width:19.17,height:.32},facing,brick);
    for (const w of bank) windowUnit(k, f, w, facing, 13, 'ribbon');
  } else {
    panel(k, f, {t:0,y:.99,width:f.len,height:7.08}, facing, brick, end);
  }
  for (const w of end) windowUnit(k, f, w, facing, 1, 'punched');
}

function basement(k: Kit, f: Frame, a: number, b: number, lights: number) {
  const band = {t:a+.10,y:.19,width:b-a-.20,height:.60};
  panel(k, f, {t:a,y:.055,width:b-a,height:.915},facing+.016,concrete,[band]);
  windowUnit(k,f,band,facing+.016,lights,'basement');
  k.boxF(f,a,.97,b-a,.115,facing+.02,facing+.15,concrete);
}

function entranceBank(k: Kit, f: Frame) {
  const left = 10.74, right = 29.91, pocket = 2.16;
  const front = .54, back = .105;
  const baseA = left + pocket, baseB = right - pocket;
  const slit: Opening[] = [];
  for (let j = 0; j < 8; j++) slit.push({t:baseA+.63+j*1.87,y:.39,width:.52,height:.67});
  panel(k,f,{t:baseA,y:.055,width:baseB-baseA,height:2.49},front,concrete,slit);
  for (const w of slit) windowUnit(k,f,w,front,1,'basement');
  k.boxF(f,left,2.54,right-left,.036,back+.014,front+.06,concrete);
  for (const t of [left,baseB]) {
    const r = {t,y:.055,width:pocket,height:2.462};
    reveal(k,f,r,back,front,'concrete:#77766e');
    panel(k,f,r,back,'paint:#353936');
    const jamb = {t:t+.32,y:.17,width:1.38,height:2.15};
    panel(k,f,jamb,back+.022,'paint:#756f62');
    panel(k,f,{t:jamb.t+.065,y:.24,width:1.25,height:1.99},back+.038,'paint:#494842');
    panel(k,f,{t:jamb.t+.18,y:1.15,width:1.02,height:.89},back+.053,'glass:#3d4746');
    // Only the exterior landing and threshold are exposed. The plan places
    // the split stair farther inside the building, behind the street plane.
    k.boxF(f,t+.13,.059,pocket-.26,.104,back+.06,front-.048,concrete);
  }
}

function parapet(k: Kit, f: Frame) {
  k.boxF(f,0,8.116,f.len,2.279,facing-.23,facing+.067,'paint:#343438');
  panel(k,f,{t:0,y:8.117,width:f.len,height:2.275},facing-.238,'paint:#49494a');
  k.boxF(f,-.01,10.401,f.len+.02,.065,facing-.26,facing+.084,'metal:#44474a');
}

const model: BuildingModel = {
  name: 'University of Toronto Communications House',
  overlay: true,
  facades: [
    {label:'College Street north wall',a:northwest,b:northeast,photos:2},
    {label:'McCaul Street east wall and stair recesses',a:northeast,b:southeast,photos:2}
  ],
  views: [
  {
    "cam": [
      949.275,
      1.605,
      1431.5
    ],
    "look": [
      936.291,
      3.823,
      1446.549
    ],
    "fov": 38.671,
    "imageSize": [
      880,
      541
    ],
    "ref": "https://www.toronto.ca/legdocs/mmis/2018/pb/bgrd/backgroundfile-113148.pdf#page=7",
    "label": "College and McCaul from northeast, City heritage report 2018"
  },
  {
    "cam": [
      939.307,
      1.642,
      1433.689
    ],
    "look": [
      926.785,
      3.333,
      1449.192
    ],
    "fov": 44.809,
    "imageSize": [
      880,
      587
    ],
    "ref": "https://www.acotoronto.ca/images/buildings/Large/Xae5xW2BTp.jpg",
    "label": "Entrance pockets from northeast, Isabel Amos"
  }
],
  build(k) {
    const north = k.edge(...northeast,...northwest,[0,-1]);
    const east = k.edge(...northeast,...southeast,[1,0]);
    occupiedFloors(k,north,[2.00,5.00,7.96,10.85],false);
    occupiedFloors(k,east,[2.46,5.62,8.55,31.16,34.11,37.22],true);
    basement(k,north,0,north.len,11);
    basement(k,east,0,10.74,10);
    basement(k,east,29.91,east.len,8);
    entranceBank(k,east);
    parapet(k,north);
    parapet(k,east);
    // Close the small exposed brick mitre between the two outward-facing skins.
    const a = k.at(north,0,1.086,facing), b = k.at(east,0,1.086,facing);
    const join = k.edge(a.x,a.z,b.x,b.z,[1,-1]);
    panel(k,join,{t:0,y:.055,width:join.len,height:1.031},0,concrete);
    panel(k,join,{t:0,y:1.086,width:join.len,height:7.03},0,brick);
    const capA = k.at(north,0,8.116,facing+.067), capB = k.at(east,0,8.116,facing+.067);
    const corner = k.edge(capA.x,capA.z,capB.x,capB.z,[1,-1]);
    panel(k,corner,{t:0,y:8.116,width:corner.len,height:2.279},0,'paint:#343438');
  }
};

export default model;
