import { Vector3 } from 'three';
import type { Frame, Kit } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

const concrete = 'paint:#d6cfbc', coping = 'paint:#c4c0b4';
const brick = 'brick:#b3a99b,#c5bcac', metal = 'metal:#504e4a';
const glass = 'glass:#27363a', tinted = 'glass:#344148', spandrel = 'paint:#686960';
const up = new Vector3(0, 1, 0);

// Distances are measured from the City shell. Pane backs clear its existing trim.
function slab(k: Kit, f: Frame, left: number, right: number, bottom: number, top: number,
              back: number, front: number, material: string) {
  k.boxF(f, left, bottom, right - left, top - bottom, back, front, material);
}

function storefront(k: Kit, f: Frame, a: number, b: number, sill: number, head: number, count: number, ribbon=false, pane=glass) {
  const pitch = (b - a) / count;
  slab(k, f, a, b, sill, head, .27, .33, pane);
  for (let i = 0; i <= count; i++) {
    const t = a + i * pitch;
    slab(k, f, t - .026, t + .026, sill, head, .336, .408, metal);
  }
  if (ribbon) {
    for (let i=1;i<count;i+=2) {
      const left=a+i*pitch+.027,right=left+pitch-.054;
      slab(k,f,left,right,sill+.42,sill+.49,.40,.47,coping);
      slab(k,f,left,right,sill+.085,sill+.135,.39,.49,metal);
    }
  } else {
    slab(k, f, a, b, head - .50, head - .445, .411, .446, metal);
  }
}

function south(k: Kit, f: Frame) {
  // Major pier positions from the frontal aerial, reading from the east end.
  const centers = [0, 160, 319, 478, 693, 853, 1014, 1177].map(x => x * f.len / 1177);
  const lights = [6, 6, 6, 8, 6, 6, 6];
  for (let i = 0; i < lights.length; i++) {
    const a = centers[i] + .29, b = centers[i + 1] - .29;
    const pitch = (b - a) / lights[i];
    storefront(k, f, a, b, .17, 3.16, i === 0 ? 4 : 5, false, i===0?'paint:#393333':'glass:#202a2c');
    for (let j = 0; j < lights[i]; j++) {
      const left = a + j * pitch, right = left + pitch;
      slab(k, f, left, right, 3.34, 11.42, .265, .36, j % 4 === 1 ? tinted : glass);
      slab(k, f, left, right, 5.12, 5.63, .365, .419, spandrel);
      slab(k, f, left, right, 7.56, 8.06, .365, .419, spandrel);
      for (const y of [4.46, 7.05, 10.34]) slab(k, f, left, right, y, y+.052, .422, .46, metal);
      if (j) slab(k, f, left-.119, left+.119, 3.33, 11.48, .43, .94, concrete);
    }
  }
  for (const [i, c] of centers.entries()) {
    const a = i === 0 ? -.30 : c-.27, b = i === centers.length-1 ? f.len+.30 : c+.27;
    slab(k, f, a, b, .04, 3.13, .25, 1.35, coping);
    slab(k, f, a, b, 3.34, 11.48, .37, 1.04, concrete);
  }
  slab(k, f, -.31, f.len+.31, 3.13, 3.34, .22, 1.40, concrete);
  slab(k, f, -.31, f.len+.31, 11.48, 11.89, .18, 1.06, coping);
  // Powered vestibule at the southeast. The rails follow the side approach.
  for (const t of [.36,1.70,3.10,4.48]) slab(k,f,t-.044,t+.044,.26,2.63,.447,.48,'paint:#473e38');
  for (const t of [1.60,1.81]) slab(k, f, t-.023, t+.023, .95, 1.32, .45, .54, coping);
  const rampStart=.48, landing=3.20, end=8.65, near=.36, far=2.05;
  for (const [a,b,y,h] of [[rampStart,landing,.30,.30],[landing,end,.30,.045]]) {
    k.quad(k.at(f,a,y,near),k.at(f,b,h,near),k.at(f,b,h,far),k.at(f,a,y,far),coping,up);
    k.quad(k.at(f,a,.015,far),k.at(f,b,.015,far),k.at(f,b,h,far),k.at(f,a,y,far),coping,f.n);
    for (const lift of [.51,.91]) {
      const p=k.at(f,a,y+lift,far-.09), q=k.at(f,b,h+lift,far-.09);
      k.quad(p,q,q.clone().addScaledVector(up,.045),p.clone().addScaledVector(up,.045),metal,f.n);
      k.quad(p,q,q.clone().addScaledVector(f.n,.047),p.clone().addScaledVector(f.n,.047),metal,up);
    }
  }
  for (const t of [.53,2.05,3.20,5.02,6.83,8.58]) {
    const y=.30-Math.max(0,t-landing)*.255/(end-landing);
    slab(k,f,t-.023,t+.023,y,y+.94,far-.11,far-.067,metal);
  }
}

function north(k: Kit, f: Frame) {
  const bays = [0,6.18,12.35,18.54,26.74,32.91,39.06,f.len];
  slab(k,f,-.30,f.len+.30,3.05,4.17,.20,.60,brick);
  slab(k,f,-.30,f.len+.30,6.15,7.70,.20,.60,brick);
  slab(k,f,-.30,f.len+.30,9.76,11.66,.20,.60,brick);
  slab(k,f,-.32,f.len+.32,11.66,11.87,.18,.66,coping);
  for (let i=0;i<bays.length-1;i++) {
    const a=bays[i]+.24,b=bays[i+1]-.24,lights=i===3?8:6;
    for (const [sill,head] of [[4.17,6.15],[7.70,9.76]]) {
      storefront(k,f,a,b,sill,head,lights,true);
      slab(k,f,a,b,sill,sill+.075,.42,.67,coping);
      slab(k,f,a,b,head-.06,head,.41,.59,metal);
    }
    if (i===6) {
      slab(k,f,a,b,.03,3.05,.21,.50,'concrete:#b6ad9d');
      slab(k,f,b-1.99,b-.82,.03,2.58,.51,.54,'paint:#4e4942');
      slab(k,f,b-1.93,b-.88,2.12,2.51,.55,.57,glass);
    }
    if (i===5) storefront(k,f,a,b,.04,3.05,5);
  }
  for (const t of bays) slab(k,f,t-.24,t+.24,t>=32.9?.023:3.035,11.64,.26,.74,concrete);
}

function ends(k: Kit, west: Frame, east: Frame) {
  const len=west.len;
  storefront(k,west,.26,len-.26,.68,3.03,16);
  slab(k,west,-.29,len+.29,3.03,3.30,.17,1.04,coping);
  slab(k,west,-.29,len+.29,3.30,8.78,.19,.53,brick);
  slab(k,west,-.29,len+.29,9.48,11.65,.19,.53,brick);
  slab(k,west,-.29,3.4,8.78,9.48,.19,.53,brick);
  slab(k,west,len-3.4,len+.29,8.78,9.48,.19,.53,brick);
  storefront(k,west,3.4,len-3.4,8.78,9.48,12);
  // A low-detail bronze relief marks the photographed masonry field.
  const crest = [[5.2,7.2],[6.05,7.41],[6.82,7.18],[6.67,6.31],[6.03,5.81],[5.37,6.30]];
  k.face(crest.map(([t,y])=>k.at(west,t,y,.65)),'paint:#686e5d',west.n);
  for(let i=0;i<crest.length;i++) {
    const [t,y]=crest[i],[u,h]=crest[(i+1)%crest.length];
    k.quad(k.at(west,t,y,.53),k.at(west,u,h,.53),k.at(west,u,h,.65),k.at(west,t,y,.65),
      'metal:#615f51',west.u.clone().multiplyScalar(y-h).addScaledVector(up,u-t));
  }
  for(const t of [0,len*.33,len*.67,len]) slab(k,west,t-.20,t+.20,3.312,11.636,.35,.65,coping);
  slab(k,west,-.31,len+.31,11.65,11.87,.21,.69,coping);
  for(let i=0;i<4;i++) {
    const near=.25+(i===0?0:1.3+(i-1)*.32),far=i===0?1.55:near+.32;
    slab(k,west,2.0,18.6,.015,.68-i*.162,near,far,coping);
  }
  // The 2026 east gate hides the base. The remaining upper end reads as masonry.
  const slitStart=east.len-4.85, slitEnd=east.len-3.7;
  slab(k,east,-.29,east.len+.29,3.08,9.33,.19,.54,brick);
  slab(k,east,-.29,slitStart,9.33,10.03,.19,.54,brick);
  slab(k,east,slitEnd,east.len+.29,9.33,10.03,.19,.54,brick);
  slab(k,east,slitStart,slitEnd,9.33,10.03,.24,.31,glass);
  slab(k,east,-.29,east.len+.29,10.03,11.65,.19,.54,brick);
  slab(k,east,-.32,east.len+.32,11.65,11.87,.18,.69,coping);
}

function solar(k:Kit,f:Frame) {
  // Low racks tilt south. Separate module faces expose the bright aluminium seams.
  for(let row=0;row<5;row++) {
    const d=-2.6-row*4.0;
    for(let col=0;col<18;col++) {
      const a=2.8+col*2.18,b=a+2.13;
      const p=k.at(f,a,12.08,d),q=k.at(f,b,12.08,d);
      const r=k.at(f,b,12.68,d-2.73),s=k.at(f,a,12.68,d-2.73);
      k.quad(p,q,r,s,'glass:#283542',up);
      const half=(a+b)/2;
      k.quad(k.at(f,half-.019,12.09,d),k.at(f,half+.019,12.09,d),
        k.at(f,half+.019,12.69,d-2.73),k.at(f,half-.019,12.69,d-2.73),coping,up);
      k.quad(k.at(f,a,12.386,d-1.357),k.at(f,b,12.386,d-1.357),
        k.at(f,b,12.396,d-1.40),k.at(f,a,12.396,d-1.40),coping,up);
      k.quad(q,r,r.clone().addScaledVector(f.u,.033),q.clone().addScaledVector(f.u,.033),coping,up);
    }
    slab(k,f,2.7,42.10,12.53,12.61,d-2.74,d-2.69,metal);
    for(const t of [3.2,13,23,33,41.5]) slab(k,f,t,t+.09,11.82,12.53,d-2.74,d-2.61,metal);
  }
}

function build(k:Kit) {
  const s=k.edge(886.91,695.58,841.77,695.66,[0,1]);
  const n=k.edge(841.68,670.03,886.82,670.12,[0,-1]);
  south(k,s);north(k,n);
  ends(k,k.edge(841.77,695.66,841.68,670.03,[-1,0]),k.edge(886.82,670.12,886.91,695.58,[1,0]));
  solar(k,s);
}

const views:View[]=[
  {
    "label": "Doublespace, south fins and photovoltaic roof",
    "ref": "https://www.trinity.utoronto.ca/app/uploads/2026/09/20-TrinityCollege-LawsonCentreforSustainability-LR-Doublespace.jpg",
    "cam": [
      861,
      48,
      767
    ],
    "look": [
      864,
      7.8,
      686
    ],
    "fov": 48,
    "imageSize": [
      1200,
      800
    ]
  },
  {
    "label": "Adam Joseph Brown, Buttery approach under the blossom",
    "ref": "https://upload.wikimedia.org/wikipedia/commons/5/55/Gerald_Larkin_Buidling_Exterior.jpg",
    "cam": [
      887.8,
      1.64,
      704.6
    ],
    "look": [
      878.5,
      4.16,
      695.8
    ],
    "fov": 76,
    "imageSize": [
      433,
      244
    ]
  },
  {
    "label": "Mecanoo and RDHA, Devonshire west elevation control",
    "ref": "https://images.adsttc.com/media/images/6aad/ed93/d8c8/8201/89ac/d6fe/large_jpg/elevation-west-south-2.jpg?1789783486",
    "cam": [
      817,
      5.9,
      682.7
    ],
    "look": [
      841.7,
      5.91,
      682.7
    ],
    "fov": 65,
    "imageSize": [
      1100,
      680
    ]
  },
  {
    "label": "Doublespace, historic north ribbons behind the new entrance",
    "ref": "https://images.adsttc.com/media/images/6aad/ee70/8d91/7901/8920/593d/large_jpg/trinity-college-lawson-centre-for-sustainability-mecanoo-plus-rdha_1.jpg?1789783703",
    "cam": [
      830,
      4.2,
      655.2
    ],
    "look": [
      854,
      7.4,
      670
    ],
    "fov": 68,
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "Doublespace, two courtyard bays at the maple",
    "ref": "https://images.adsttc.com/media/images/6aad/ee6f/8d91/7941/9dd8/c0fb/large_jpg/trinity-college-lawson-centre-for-sustainability-mecanoo-plus-rdha_11.jpg?1789783705",
    "cam": [
      880.69,
      2.7,
      656.1
    ],
    "look": [
      880.7,
      3.25,
      670.1
    ],
    "fov": 64,
    "imageSize": [
      750,
      1000
    ]
  },
  {
    "label": "Doublespace, east masonry beside the new gate",
    "ref": "https://images.adsttc.com/media/images/6aad/ee6f/d8c8/8201/89ac/d707/large_jpg/trinity-college-lawson-centre-for-sustainability-mecanoo-plus-rdha_6.jpg?1789783696",
    "cam": [
      899,
      2.2,
      700.3
    ],
    "look": [
      887,
      5.8,
      686.4
    ],
    "fov": 59,
    "imageSize": [
      750,
      1000
    ]
  },
  {
    "label": "Trinity College, pre-Lawson east and north walls",
    "ref": "https://i.ytimg.com/vi/mzNqlKsvr4E/hq2.jpg",
    "cam": [
      936,
      46,
      627
    ],
    "look": [
      871,
      7.1,
      681
    ],
    "fov": 47,
    "imageSize": [
      640,
      480
    ]
  }
];
export default {name:"Gerald Larkin Building",overlay:true,views,facades:[
  {
    "label": "South concrete fins and colonnade",
    "a": [
      841.77,
      695.66
    ],
    "b": [
      886.91,
      695.58
    ],
    "photos": 2
  },
  {
    "label": "Southeast Buttery doors and rail",
    "a": [
      880.76,
      695.591
    ],
    "b": [
      886.91,
      695.58
    ],
    "photos": 1
  },
  {
    "label": "Devonshire masonry end and landing",
    "a": [
      841.77,
      695.66
    ],
    "b": [
      841.68,
      670.03
    ],
    "photos": 1
  },
  {
    "label": "Trinity Lane upper masonry end",
    "a": [
      886.82,
      670.12
    ],
    "b": [
      886.91,
      695.58
    ],
    "photos": 2
  },
  {
    "label": "Academic Courtyard upper ribbon windows",
    "a": [
      841.68,
      670.03
    ],
    "b": [
      886.82,
      670.12
    ],
    "photos": 2
  },
  {
    "label": "Academic Courtyard two lower bays",
    "a": [
      874.59,
      670.136
    ],
    "b": [
      886.82,
      670.12
    ],
    "photos": 1
  }
],build} satisfies BuildingModel;
