import type { Frame, Kit } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const northwest: [number, number] = [909.06, 1457.93];
const northeast: [number, number] = [921.84, 1457.59];
const southeast: [number, number] = [922.11, 1497.26];

const brick = 'brick:#845044,#a18a79';
const concrete = 'concrete:#aea796';
const aluminum = 'paint:#ece4d5';
const sash = 'paint:#c4beae';
const glass = 'paint:#424a4b';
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
  reveal(k,f,inner,front-.104,front-.081,aluminum);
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
      k.boxF(f, r.t - .045, r.y - .065, r.width + .09, .065, front + .002, front + .075, concrete);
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
  panel(k, f, {t:a,y:-.05,width:b-a,height:1.024},facing+.016,concrete,[band]);
  windowUnit(k,f,band,facing+.016,lights,'basement');
  k.boxF(f,a,.97,b-a,.115,facing-.004,facing+.15,concrete);
}

function entranceBank(k: Kit, f: Frame) {
  const left = 10.74, right = 29.91, pocket = 2.16;
  const front = .54, back = .105;
  const baseA = left + pocket, baseB = right - pocket;
  const slit: Opening[] = [];
  for (let j = 0; j < 8; j++) slit.push({t:baseA+.63+j*1.87,y:.39,width:.52,height:.67});
  panel(k,f,{t:baseA,y:-.05,width:baseB-baseA,height:2.595},front,concrete,slit);
  for (const w of slit) windowUnit(k,f,w,front,1,'basement');
  k.boxF(f,left,2.54,right-left,.036,back+.014,front+.06,concrete);
  panel(k,f,{t:left,y:2.573,width:right-left,height:.027},facing-.015,concrete);
  for (const t of [left,baseB]) {
    const r = {t,y:-.04,width:pocket,height:2.585};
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
  k.boxF(f,0,8.064,f.len,2.338,facing-.23,facing+.067,'paint:#414047');
  panel(k,f,{t:0,y:8.117,width:f.len,height:2.275},facing-.238,'paint:#49494a');
  k.boxF(f,-.01,10.401,f.len+.02,.065,facing-.26,facing+.084,'metal:#44474a');
}

// The shelter obscures the lower lot wall. Neutral backing only below the confirmed windows.
function lot(k:Kit,n:Frame) {
  const w=k.edge(908.36,1459.13,908.59,1493.68,[-1,0]);
  const a=k.at(n,n.len,0,facing+.017),b=k.at(w,0,0,facing);
  const cheek=k.edge(a.x,a.z,908.793,1458.9,[-1,0]);
  const step=k.edge(908.793,1458.9,b.x,b.z,[0,-1]);
  for(const f of [cheek,step]){
    panel(k,f,{t:0,y:-.04,width:f.len,height:1.13},0,concrete);
    panel(k,f,{t:0,y:1.09,width:f.len,height:7.015},0,brick);
  }
  const cuts:Opening[]=[];
  for(const t of [.84,3.82,6.91])for(const y of [2.53,5.98])
    cuts.push({t:t-.77,y,width:1.54,height:1.78});
  for(const [t,width] of [[9.28,8.68],[18.65,9.31]])for(const y of [2.60,5.97])
    cuts.push({t,y,width,height:1.78});
  const end=28.32;
  panel(k,w,{t:0,y:-.05,width:end,height:1.13},.148,concrete);
  for(const [t,d0,d1] of [[0,.148,facing],[end,-.013,.148]]){
    k.quad(k.at(w,t,-.05,d0),k.at(w,t,-.05,d1),k.at(w,t,1.08,d1),k.at(w,t,1.08,d0),concrete);
  }
  panel(k,w,{t:0,y:1.08,width:end,height:7.012},facing,brick,cuts);
  for(const r of cuts)windowUnit(k,w,r,facing,r.width>2?6:1,r.width>2?'ribbon':'punched');
  k.boxF(w,0,8.083,end,.085,-.042,.292,'metal:#504c49');
  // Short transverse closures back to the baked contour.
  for(const [t,lo,hi] of [[end,1.08,8.09]]){
    k.quad(k.at(w,t,lo,-.025),k.at(w,t,lo,facing),k.at(w,t,hi,facing),k.at(w,t,hi,-.025),brick);
  }
  k.quad(k.at(w,0,1.08,facing),k.at(w,end,1.08,facing),k.at(w,end,1.08,-.02),k.at(w,0,1.08,-.02),concrete);
}

const model: BuildingModel = {
  name: 'University of Toronto Communications House',
  overlay: true,
  facades: [
    {label:'College Street north wall',a:northwest,b:northeast,photos:2},
    {label:'McCaul Street east wall and stair recesses',a:northeast,b:southeast,photos:2},
    {label:'West lot upper openings',a:[908.36,1459.13],b:[908.549,1487.45],photos:1}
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
      942,
      1.56,
      1446
    ],
    "look": [
      921,
      4.8,
      1466
    ],
    "fov": 39,
    "imageSize": [
      880,
      587
    ],
    "ref": "https://www.toronto.ca/legdocs/mmis/2018/pb/bgrd/backgroundfile-113148.pdf#page=7",
    "label": "McCaul corner | City detail"
  },
  {
    "label": "City study | northwest",
    "cam": [
      898,
      1.6,
      1437
    ],
    "look": [
      910.4,
      3.95,
      1459
    ],
    "fov": 44,
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/cc/bgrd/backgroundfile-152559.pdf#page=64",
    "imageSize": [
      876,
      660
    ]
  },
  {
    "label": "West near shoulder",
    "cam": [
      903,
      1.38,
      1452
    ],
    "look": [
      908.6,
      3.99,
      1464
    ],
    "fov": 63,
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/cc/bgrd/backgroundfile-152559.pdf#page=64",
    "imageSize": [
      876,
      660
    ]
  },
  {
    "label": "Lot ribbon looking south",
    "cam": [
      904,
      1.42,
      1462
    ],
    "look": [
      908,
      5.25,
      1473
    ],
    "fov": 55,
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/cc/bgrd/backgroundfile-152559.pdf#page=64",
    "imageSize": [
      876,
      660
    ]
  },
  {
    "label": "East north approach",
    "cam": [
      925.6,
      1.28,
      1465
    ],
    "look": [
      922,
      1.81,
      1470
    ],
    "fov": 61,
    "ref": "https://www.toronto.ca/legdocs/mmis/2018/pb/bgrd/backgroundfile-113148.pdf#page=7",
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "East south approach",
    "cam": [
      925.7,
      1.28,
      1491.8
    ],
    "look": [
      922,
      1.77,
      1486
    ],
    "fov": 59,
    "ref": "https://www.toronto.ca/legdocs/mmis/2018/pb/bgrd/backgroundfile-113148.pdf#page=7",
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Recess soffit",
    "cam": [
      923.44,
      1.13,
      1468.51
    ],
    "look": [
      922,
      2.58,
      1469.23
    ],
    "fov": 74,
    "ref": "https://www.toronto.ca/legdocs/mmis/2018/pb/bgrd/backgroundfile-113148.pdf#page=7",
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "College low west",
    "cam": [
      907,
      1.35,
      1452.3
    ],
    "look": [
      913,
      2,
      1457.7
    ],
    "fov": 64,
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/cc/bgrd/backgroundfile-152559.pdf#page=64",
    "imageSize": [
      876,
      660
    ]
  },
  {
    "label": "West reverse check",
    "cam": [
      904,
      1.39,
      1489
    ],
    "look": [
      908.5,
      4.75,
      1477
    ],
    "fov": 57,
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/cc/bgrd/backgroundfile-152559.pdf#page=64",
    "imageSize": [
      876,
      660
    ]
  }
],
  build(k) {
    const north = k.edge(...northeast,...northwest,[0,-1]);
    const east = k.edge(...northeast,...southeast,[1,0]);
    lot(k,north);
    // 2018 corner directory panels, cladding seams and ribbon lamps.
    for(const [f,t] of [[north,1.96],[east,2.46]] as const){
      k.boxF(f,t-.39,1.245,.78,1.135,.227,.273,'paint:#687783');
      for(const y of [1.36,2.12])k.boxF(f,t-.385,y,.77,.033,.272,.286,'paint:#292d35');
    }
    for(const f of [north,east]){
      for(let t=.44;t<f.len;t+=1.34)k.boxF(f,t,8.128,.013,2.26,.29,.303,'metal:#464649');
      const x=f.len;
      if(f===east)k.quad(k.at(f,x,-.04,-.02),k.at(f,x,-.04,.241),k.at(f,x,8.067,.241),k.at(f,x,8.067,-.02),brick);
    }
    for(const t of [11.5,17,22.6,28.4]){
      k.boxF(east,t-.026,4.93,.052,.046,.212,.47,'metal:#312d28');
      k.boxF(east,t-.076,4.84,.152,.095,.413,.554,'metal:#373533');
    }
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
    panel(k,join,{t:0,y:-.05,width:join.len,height:1.136},0,concrete);
    panel(k,join,{t:0,y:1.086,width:join.len,height:7.03},0,brick);
    const capA = k.at(north,0,8.116,facing+.067), capB = k.at(east,0,8.116,facing+.067);
    const corner = k.edge(capA.x,capA.z,capB.x,capB.z,[1,-1]);
    panel(k,corner,{t:0,y:8.06,width:corner.len,height:2.405},0,'paint:#414047');
  }
};

export default model;
