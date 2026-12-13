import type {Frame,Kit} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const brick='longBrick:#9a6351,#986558', cream='paint:#d4cfb6', slate='paint:#454244', glass='glass:#374149', concrete='concrete:#a99e91';
function build(k:Kit){
 function box(f:Frame,x:number,y:number,w:number,h:number,z:number,d:number,m:string){k.boxF(f,x,y,w,h,z,d,m)}
 function window(f:Frame,x:number,y:number,w:number,h:number,d:number,dark=false){
  const m=dark?slate:cream;
  box(f,x,y,w,h,d-.04,d,glass);
  for(const a of [0,w*(dark?.5:.69),w-.075])box(f,x+a,y,.075,h,d+.003,d+.073,m);
  for(const a of [0,h-.064])box(f,x,y+a,w,.064,d+.003,d+.081,m);
  box(f,x-.05,y-.096,w+.1,.092,d+.01,d+.304,concrete);
 }
 function row(f:Frame,y:number,n:number,pitch:number,w:number,h:number,dark=false){
  const s=(pitch-w)/2;
  box(f,0,y-1.01,n*pitch,3.32,-.075,.149,brick);
  for(let i=0;i<n;i++){
   const x=pitch*i;
   box(f,x+.003,y-1,pitch-.006,.99,.14,.417,brick);
   box(f,x+.003,y+h,pitch-.006,2.3-h,.14,.417,brick);
   for(const a of [x,x+s+w])box(f,a+.003,y,s-.006,h,.14,.417,brick);
   window(f,x+s,y,w,h,.205,dark);
  }
 }
 const low=k.edge(1358.03,1026.55,1387.41,1026.1,[0,1]);
 box(low,0,-.12,low.len,9.69,-.05,.23,brick);
 for(let i=0;i<6;i++){
  const x=i*low.len/6;
  box(low,x,.29,low.len/6-.57,8.84,.22,.58,brick);
  box(low,x+low.len/6-.54,.36,.48,8.69,.23,.26,concrete);
 }
 box(low,0,-.12,low.len,.53,.23,.64,concrete);
 box(low,-.08,9.18,low.len+.16,.4,-.2,.79,cream);
 const east=k.edge(1387.6,1026.1,1387.6,1017.7,[1,0]);
 box(east,0,0,8.4,9.55,-.29,.16,concrete);
 box(east,0,9.14,8.4,.47,.17,.33,slate);
 box(east,3.23,5.42,.109,2.65,.162,.28,slate);
 box(east,2.58,7.23,1.43,.101,.164,.29,slate);
 const west=k.edge(1357.9,1017.9,1357.9,1026.54,[-1,0]);
 box(west,0,-.1,8.65,9.62,-.21,.23,brick);
 box(west,0,9.13,8.65,.46,.22,.51,cream);
 box(west,5.66,5.51,1.28,1.48,.23,.26,slate);
 for(let i=0;i<8;i++)box(west,5.67,5.55+i*.18,1.26,.052,.27,.36,concrete);
 window(west,1.65,.2,1.32,2.59,.29,true);
 const high=k.edge(1352.4,1017.91,1410.06,1017.47,[0,1]);
 row(high,11.28,17,3.38,2.18,1.39);
 box(high,0,13.55,57.56,.21,-.12,.54,slate);
 box(high,-.04,13.43,57.63,.21,-12.6,.01,slate);
 box(high,0,9.76,57.55,3.65,-12.57,-.12,brick);
 box(high,0,9.73,57.55,.12,-12.59,.03,concrete);
 const end=k.edge(1352.4,1005.44,1352.4,1017.91,[-1,0]);
 row(end,11.28,4,3.12,2.13,1.4);
 const front=k.edge(1387.71,1017.7,1410.06,1017.47,[0,1]);
 for(const y of [4.564,7.92])row(front,y,6,3.354,2.143,1.602);
 box(front,0,0,22.35,3.56,-.03,.16,concrete);
 box(front,6.34,.01,15.98,3.54,.155,.335,concrete);
 for(let i=0;i<4;i++){
  const x=6.58+i*3.13;
  window(front,x,1.01,2.89,2.16,.367);
  box(front,x-.1,.17,.13,3.36,.32,.52,cream);
  box(front,x,2.72,2.89,.08,.45,.49,cream);
 }
 for(const x of [10.42,16.77])box(front,x,4.62,.61,.47,.27,.73,concrete);
 // Glazed lobby, recessed under the flat plate and its screen.
 for(let i=0;i<4;i++){
  window(front,.24+i*1.18,.16,1.14,3.16,.21,true);
  box(front,.25+i*1.18,2.63,1.12,.095,.27,.35,slate);
  box(front,1.24+i*1.18,1.02,.043,.66,.33,.42,cream);
 }
 box(front,0,3.57,6.71,.39,.21,7.28,slate);
 box(front,-.08,3.93,6.91,.21,.19,7.34,cream);
 box(front,-.08,4.13,6.91,.42,.22,7.29,slate);
 for(const x of [1.6,5.87])box(front,x,0,.14,3.59,6.29,6.43,cream);
 for(let i=0;i<9;i++)box(front,5.82,.02,.19,3.54,.49+i*.55,.67+i*.55,concrete);
 box(front,.04,-.07,6.52,.21,.22,7.02,concrete);
 // Recessed 90 numerals on fascia.
 for(const x of [2.99,3.21]){
  for(const y of [3.955,4.098])box(front,x,y,.121,.019,7.341,7.355,slate);
  box(front,x+.104,3.96,.018,.14,7.341,7.355,slate);
  box(front,x,x===2.99?4.025:3.96,.018,x===2.99?.08:.14,7.341,7.355,slate);
 }
 box(front,2.99,4.025,.11,.017,7.342,7.356,slate);
 const yard=k.edge(1382.42,975,1382.42,985.8,[-1,0]);
 for(const y of [1.08,4.45,7.82])row(yard,y,3,3.51,2.29,1.55,true);
 box(yard,0,10.14,10.55,.24,-.12,.51,cream);
 const back=k.edge(1382.29,1005.16,1371.6,1005.34,[0,-1]);
 for(const y of [4.46,7.81])row(back,y,3,3.51,2.18,1.56);
}

const refs=["map-pipeline/reference/photos/faculty-of-music-south/kartaview-179412573-wellesley.jpg","map-pipeline/reference/photos/faculty-of-music-south/sutherland-2011-west-junction.jpg","map-pipeline/reference/photos/faculty-of-music-south/simonp-2009-music-door.jpg","https://cdn-s3.thevarsity.ca/2025/01/NEWS-Jazz_Building-SELIA-SANCHEZTHEVARSITY-5-web.jpg","https://images.squarespace-cdn.com/content/v1/5b4e55ffc3c16a79bdda5ffe/1534969806841-0X5R4R6JNTPW2Q5X8HB2/1052-001.jpg","https://www.baycloverhill.com/uploads/1/3/5/2/135278941/marshall-mcluhan-house-st-basils-lane_orig.jpg","https://thetorontoschool.ca/wp-content/uploads/2015/06/gallery-11.jpg"];
const model:BuildingModel={name:"Faculty of Music (South)",overlay:true,build,facades:[
  {
    "label": "Chapel panels and setback",
    "a": [
      1358.03,
      1026.55
    ],
    "b": [
      1387.41,
      1026.1
    ],
    "photos": 3
  },
  {
    "label": "Chapel cross return",
    "a": [
      1387.6,
      1026.1
    ],
    "b": [
      1387.6,
      1017.7
    ],
    "photos": 1
  },
  {
    "label": "No. 90 canopy and entry",
    "a": [
      1387.71,
      1024.8
    ],
    "b": [
      1394.31,
      1024.8
    ],
    "photos": 2
  },
  {
    "label": "Wellesley window groups",
    "a": [
      1394.31,
      1017.65
    ],
    "b": [
      1407.8,
      1017.49
    ],
    "photos": 2
  },
  {
    "label": "Regis end grille",
    "a": [
      1357.9,
      1017.9
    ],
    "b": [
      1357.9,
      1026.54
    ],
    "photos": 2
  },
  {
    "label": "Coach yard west lights",
    "a": [
      1382.42,
      975
    ],
    "b": [
      1382.42,
      985.53
    ],
    "photos": 2
  },
  {
    "label": "Coach yard south bar",
    "a": [
      1382.29,
      1005.16
    ],
    "b": [
      1371.76,
      1005.34
    ],
    "photos": 2
  }
],views:[
  {
    "label": "Wellesley approach",
    "cam": [
      1347,
      2.45,
      1037
    ],
    "look": [
      1392,
      4.4,
      1032
    ],
    "fov": 79,
    "imageSize": [
      1360,
      765
    ],
    "ref": refs[0]
  },
  {
    "label": "West junction",
    "cam": [
      1342,
      1.65,
      1037
    ],
    "look": [
      1355,
      6,
      1020
    ],
    "fov": 68,
    "imageSize": [
      1024,
      765
    ],
    "ref": refs[1]
  },
  {
    "label": "Chapel cross",
    "cam": [
      1401,
      1.58,
      1031
    ],
    "look": [
      1390,
      5.35,
      1020
    ],
    "fov": 53,
    "imageSize": [
      780,
      1040
    ],
    "ref": refs[2]
  },
  {
    "label": "Post renovation",
    "cam": [
      1397,
      1.6,
      1033
    ],
    "look": [
      1397,
      4.2,
      1018
    ],
    "fov": 65,
    "imageSize": [
      1080,
      720
    ],
    "ref": refs[3]
  },
  {
    "label": "Regis seam",
    "cam": [
      1349,
      1.6,
      1038
    ],
    "look": [
      1349,
      5.8,
      1019
    ],
    "fov": 59,
    "imageSize": [
      950,
      856
    ],
    "ref": refs[4]
  },
  {
    "label": "Lane oblique",
    "cam": [
      1366,
      1.65,
      969
    ],
    "look": [
      1377,
      4.4,
      986
    ],
    "fov": 73,
    "imageSize": [
      1066,
      800
    ],
    "ref": refs[5]
  },
  {
    "label": "Coach reverse",
    "cam": [
      1369,
      1.65,
      970
    ],
    "look": [
      1376,
      4.15,
      986
    ],
    "fov": 74,
    "imageSize": [
      1080,
      810
    ],
    "ref": refs[6]
  }
]};
export default model;
