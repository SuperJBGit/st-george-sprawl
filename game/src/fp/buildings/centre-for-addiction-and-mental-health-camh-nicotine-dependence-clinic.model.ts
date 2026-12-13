import {Vector3 as V} from 'three';
import type {V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"Centre for Addiction and Mental Health (CAMH) Nicotine Dependence Clinic",
 views:[
  {
    "label": "College Street 2018 report",
    "ref": "https://www.toronto.ca/legdocs/mmis/2018/te/bgrd/backgroundfile-113309.pdf#page=10",
    "cam": [
      884,
      1.61,
      1443
    ],
    "look": [
      887,
      4,
      1463
    ],
    "fov": 60,
    "imageSize": [
      1000,
      805
    ]
  },
  {
    "label": "City archival elevation",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/cc/bgrd/backgroundfile-152559.pdf#page=64",
    "cam": [
      880,
      1.65,
      1445
    ],
    "look": [
      887,
      4,
      1463
    ],
    "fov": 63,
    "imageSize": [
      960,
      648
    ]
  },
  {
    "label": "ACO frontage",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/6d9ed797.jpg",
    "cam": [
      888,
      1.61,
      1446
    ],
    "look": [
      887,
      4,
      1463
    ],
    "fov": 59,
    "imageSize": [
      990,
      660
    ]
  },
  {
    "label": "Ramp and threshold",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/6d9ed797.jpg",
    "cam": [
      886,
      1.61,
      1455
    ],
    "look": [
      882,
      2,
      1462
    ],
    "fov": 68,
    "imageSize": [
      960,
      650
    ]
  }
],
 facades:[
  {
    "label": "College eleven bay grid",
    "a": [
      894.21,
      1462.79
    ],
    "b": [
      879.73,
      1462.87
    ],
    "photos": 3
  },
  {
    "label": "College stair and switchback",
    "a": [
      894.21,
      1462.79
    ],
    "b": [
      879.73,
      1462.87
    ],
    "photos": 3
  }
],
 build(k){
 const pale='brick:#e1ded4,#aca99f',stone='concrete:#c9c4b7',concrete='concrete:#988f84',iron='paint:#28292c',frame='paint:#b2b6ae',glass='glass:#2d4346',opaque='paint:#466160',cap='paint:#58585a';
 const poly:V2[]=[[894.4,1483.2],[879.89,1483.3],[879.73,1462.87],[894.21,1462.79]];
 const f=k.edge(...poly[3],...poly[2],[0,-1]),w=f.len;
 const box=(t:number,y:number,width:number,h:number,d:number,e:number,m:string)=>k.boxF(f,t,y,width,h,d,e,m);
 const up=new V(0,1,0);
 k.prism(poly,0,8.59,pale,cap);
 box(0,8.58,w,.13,.004,.127,cap);
 box(.01,.009,w-.02,.617,.004,.065,concrete);
 const start=1.39,pitch=.915;
 for(let i=0;i<11;i++){
   const x=start+pitch*i;
   box(x,.63,pitch-.012,7.87,.016,.088,glass);
   for(const y of [2.18,4.13,6.05,7.68])box(x+.037,y,pitch-.074,.052,.091,.151,frame);
   if(i%3===0)box(x+.045,2.24,pitch-.089,1.87,.09,.098,opaque);
   if(i%4===1)box(x+.045,6.109,pitch-.089,1.564,.09,.098,opaque);
 }
 for(let i=0;i<=11;i++){
   const t=start+i*pitch;
   box(t-.106,.614,.212,8.047,.104,.451,stone);
   box(t-.116,8.53,.232,.151,.096,.49,stone);
 }
 box(1.226,8.69,10.395,.29,.007,.53,stone);
 box(1.211,8.984,10.423,.064,.009,.548,cap);
 box(1.237,.553,10.369,.133,.08,.499,stone);
 box(12.05,1.564,1.971,2.276,.012,.068,glass);
 for(const x of [12.05,12.97,13.93])box(x,1.587,.074,2.197,.072,.156,frame);
 for(const y of [1.58,2.55,3.68])box(12.047,y,1.971,.068,.158,.194,frame);
 for(const x of [11.898,14.03])box(x,1.535,.135,2.42,.015,.379,stone);
 box(11.878,3.961,2.31,.157,.006,.49,stone);
 box(13.149,2.395,.051,.458,.213,.318,frame);
 box(12.122,4.287,1.879,1.719,.033,.107,'paint:#ddd9d5');
 box(12.165,4.309,.138,1.668,.11,.127,'paint:#6c4a76');
 const at=(x:number,y:number,d:number)=>k.at(f,x,y,d);
 function run(x:number,X:number,y:number,Y:number,d:number,D:number){
   const p=(t:number,h:number,b:number)=>at(x+(X-x)*t,y+(Y-y)*t+h,b);
   k.quad(p(0,0,d),p(0,0,D),p(1,0,D),p(1,0,d),concrete,up);
   for(const b of [d,D]){
     k.quad(at(x,.007,b),at(X,.007,b),p(1,0,b),p(0,0,b),concrete,f.n.clone().multiplyScalar(b===d?-1:1));
     for(const h of [.88,1.031]){
       k.quad(p(0,h,b),p(1,h,b),p(1,h+.041,b),p(0,h+.041,b),iron,f.n);
       k.quad(p(0,h+.041,b),p(1,h+.041,b),p(1,h+.041,b+.04),p(0,h+.041,b+.04),iron,up);
     }
     const count=Math.ceil(Math.abs(X-x)/.171);
     for(let i=0;i<=count;i++){
       const t=i/count;
       box(x+t*(X-x),y+t*(Y-y),.023,1.024,b+.005,b+.035,iron);
     }
   }
 }
 run(11.58,2.01,.03,.756,2.137,3.448);
 run(2.01,11.84,.756,1.555,.655,2.016);
 box(.29,.009,1.723,.746,.643,3.463,concrete);
 box(11.842,.007,2.598,1.548,.001,2.094,concrete);
 for(const [x,X,d] of [[.28,1.988,3.452],[.29,1.985,.648],[11.899,12.397,2.019]]){
   box(x,2.1-(x<2?.42:0),X-x,.057,d,d+.046,iron);
   for(let t=x;t<X;t+=.161)box(t,x<2?.761:1.558,.024,x<2?.916:.54,d+.006,d+.035,iron);
 }
  // The common turning landing is guarded along its outer edge.
 for(let i=0;i<18;i++)box(.287,.76,.046,.929,.65+i*.164,.679+i*.164,iron);
 box(.28,1.694,.054,.051,.64,3.476,iron);
 for(let i=0;i<8;i++){
   const h=1.555*(8-i)/8,d=2.101+i*.276;
   box(12.448,.012,1.873,h-.013,d,d+.273,concrete);
   box(12.443,h-.041,1.888,.045,d+.274,d+.299,stone);
 }
 for(const x of [12.48,14.26]){
   for(const i of [0,3,7])box(x,1.555*(8-i)/8,.046,.948,2.13+i*.276,2.18+i*.276,iron);
   const a=at(x,2.51,2.15),b=at(x,1.149,4.082);
   k.quad(a,b,b.clone().addScaledVector(up,.052),a.clone().addScaledVector(up,.052),iron,f.u);
 }
 }
};
export default model;
