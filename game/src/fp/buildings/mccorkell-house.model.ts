import type {Kit,Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const red='longBrick:#914c3e,#864339', stone='ashlar:#ae9580', slate='slate:#353641', trim='paint:#393331', timber='paint:#482e22', glass='glass:#34424a';
function build(k:Kit){
 const box=(f:Frame,x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
 type Hole=[number,number,number,number,boolean?];
 function masonry(f:Frame,y:number,open:Hole[]){
  const path=(loop:V2[],z:number)=>loop.map(([x,h])=>k.at(f,x,h,z));
  const rect=(x:number,b:number,w:number,h:number)=>k.outline(x,b,w,h);
  const holes=open.map(([x,b,w,h])=>rect(x,b,w,h));
  k.face(path(rect(0,y,f.len,9.36-y),.59),red,f.n,holes.map(h=>path(h,.59)));
  open.forEach(([x,b,w,h,door],i)=>{
   const d=door?.185:.34;
   const a=path(holes[i],d),c=path(holes[i],.59);
   for(let j=0;j<4;j++)k.quad(a[j],a[(j+1)%4],c[(j+1)%4],c[j],stone);
   k.face(a,glass,f.n);
   for(const u of [0,w-.067])box(f,x+u,b,.067,h,d+.005,d+.074,trim);
   for(const t of [0,h*.68,h-.065])box(f,x,b+t,w,.065,d+.009,d+.08,trim);
   if(!door){
    box(f,x-.075,b-.113,w+.15,.105,.48,.74,stone);
    box(f,x-.051,b+h+.01,w+.102,.14,.54,.65,red);
   }else{
    box(f,x+.65,b+.014,1.01,2.247,d+.014,d+.096,timber);
    box(f,x+.76,b+1.65,.8,.48,d+.097,d+.114,glass);
    for(let j=0;j<4;j++)box(f,x+.744,b+.11+j*.37,.84,.29,d+.103,d+.15,trim);
    box(f,x+.55,b+.021,.096,h-.042,d+.035,d+.128,timber);
    box(f,x+.012,b+2.27,w-.024,.125,d+.048,d+.124,timber);
    for(let j=0;j<5;j++){
     const cx=x+.18+j*.336;
     for(let n=0;n<12;n++){
      const p=(i:number,r:number)=>k.at(f,cx+r*Math.cos(i*Math.PI/12),b+2.72+r*Math.sin(i*Math.PI/12),d+.118);
      k.quad(p(n,.15),p(n+1,.15),p(n+1,.17),p(n,.17),timber,f.n);
     }
     for(const u of [-.16,.16])box(f,cx+u-.009,b+2.4,.018,.32,d+.092,d+.118,timber);
    }
    box(f,x+.72,b+1.02,.05,.25,d+.15,d+.202,stone);
   }
  });
  box(f,0,y-.16,f.len,.16,.04,.64,stone);
  box(f,-.04,9.16,f.len+.08,.23,.03,.83,trim);
 }
 const east=k.edge(1410.89,860.3,1410.95,869.22,[1,0]);
 masonry(east,.69,[[2.96,1,1.74,3.04,true],[5.56,1.49,1.19,2.21],[3.15,5.85,1.05,1.84],[5.67,5.85,1.07,1.84]]);
 box(east,0,-.08,east.len,.64,.09,.55,stone);
 // Shaded porch, stair and exposed underside.
 const B=(x:number,y:number,w:number,h:number,z:number,d:number,m:string)=>box(east,x,y,w,h,z,d,m);
 B(.24,0,7.36,.99,.58,3.08,red);
 B(.13,.91,7.59,.09,.54,3.15,stone);
 for(let i=0;i<6;i++)B(2.55,-.04,2.62,1-i*.16,3.14+i*.285,3.425+i*.285,stone);
 for(const x of [.58,2.22,5.38,7.19]){
  B(x,1,.32,.93,2.57,2.91,red);
  B(x-.045,1.93,.41,.127,2.53,2.96,stone);
  B(x+.046,2.05,.225,2.21,2.59,2.87,trim);
  B(x-.033,4.12,.38,.146,2.55,2.92,timber);
 }
 B(.04,4.25,7.77,.32,.51,3.42,trim);
 for(let j=0;j<11;j++)B(.12+j*.747,4.18,.067,.08,.62,3.31,timber);
 const p=(x:number,y:number,z:number)=>k.at(east,x,y,z);
 k.quad(p(0,4.54,3.47),p(7.9,4.54,3.47),p(7.9,5.37,.54),p(0,5.37,.54),slate);
 for(const x of [0,7.9])k.face([p(x,4.54,3.47),p(x,5.37,.54),p(x,4.54,.54)],trim);
 const tip=k.edge(1414.26,855.34,1414.29,860.29,[1,0]);
 masonry(tip,.98,[[1.62,1.83,1.14,2.22],[1.62,5.86,1.14,1.94]]);
 const north=k.edge(1406.74,852.17,1412.08,852.15,[0,-1]);
 masonry(north,1.31,[[2.89,2.06,1.12,2.02],[1.02,6.45,.45,.92],[3.36,6.45,.44,.92]]);
 const alley=k.edge(1395.32,855.73,1406.77,855.69,[0,-1]);
 masonry(alley,3.84,[[2.19,5.58,.98,2.03],[6.83,5.59,1.05,2.02]]);
 const cheek=k.edge(1412.08,852.15,1412.1,855.35,[1,0]);
 masonry(cheek,1.31,[[1.07,2.06,1.04,2.02]]);
 const turn=k.edge(1412.1,855.35,1414.26,855.34,[0,-1]);
 masonry(turn,1.31,[]);
 k.gable({cx:1409.41,cz:856.58,w:9.88,d:6.37,rot:Math.PI/2},9.36,13.02,slate,stone,.21);
 k.gable({cx:1401.04,cz:859.05,w:7.71,d:11.53,rot:Math.PI/2},9.34,13.74,slate,red,.17);
 k.gable({cx:1406.48,cz:863.34,w:11.72,d:10.09,rot:Math.PI/2},9.32,14.24,slate,red,.18);
 k.gable({cx:1411.48,cz:857.8,w:6.84,d:6.19,rot:0},9.38,12.22,slate,red,.11);
 // Continue the visible pale base around the projecting corner only.
 for(const [wall,h] of [[tip,.825],[cheek,1.145],[turn,1.152],[north,1.148]] as [Frame,number][]){
  box(wall,-.035,-.08,wall.len+.07,h+.064,-.04,.598,stone);
 }
 box(turn,2.14,-.08,.625,1.21,-.025,.582,stone);
 box(cheek,-.596,-.08,.594,1.215,-.03,.592,stone);
 box(north,-.12,-.06,.16,1.186,-.01,.576,stone);
 box(alley,0,3.59,alley.len,.1,-.09,.635,trim);
 const recess=k.edge(1410.89,860.3,1414.29,860.29,[0,1]);
 masonry(recess,.9,[]);
 box(recess,0,-.03,3.98,.8,.07,.6,stone);
 box(recess,3.39,.76,.608,8.57,-.18,.613,red);
 box(turn,2.15,1.31,.63,8.02,-.05,.589,red);
 box(cheek,-.591,1.31,.61,8.02,-.1,.583,red);
 box(north,-.2,1.31,.22,8.02,-.06,.575,red);
 box(east,8.88,.56,.08,8.82,-.06,.583,red);
 box(east,7.26,.1,.135,.93,.59,3.08,red);
 for(let i=-6;i<=6;i++)box(north,2.62+i*.412,9.41,.081,3.5-Math.abs(i)*.48,.81,.91,trim);
 box(north,-.53,9.37,6.46,.15,.81,.96,timber);
}

const refs=["https://live.staticflickr.com/5480/14555573041_23938513c9_b.jpg","https://www.ats.edu/files/ats/schools/images/university-of-st-michaels-college-faculty-of-theology.jpg","https://stmikes.utoronto.ca/wp-content/uploads/2026/03/HH2-Entrance-2-683x1024.jpg"];
const model:BuildingModel={name:"McCorkell House",overlay:true,build,facades:[
  {
    "label": "Elmsley shaded porch",
    "a": [
      1410.89,
      860.3
    ],
    "b": [
      1410.95,
      867.98
    ],
    "photos": 2
  },
  {
    "label": "North gable and alley",
    "a": [
      1395.32,
      855.73
    ],
    "b": [
      1406.77,
      855.69
    ],
    "photos": 1
  },
  {
    "label": "North timber gable",
    "a": [
      1406.74,
      852.17
    ],
    "b": [
      1412.08,
      852.15
    ],
    "photos": 1
  }
],views:[
  {
    "label": "Prior north panel",
    "cam": [
      1423,
      1.67,
      841
    ],
    "look": [
      1407,
      5.46,
      856
    ],
    "fov": 58,
    "imageSize": [
      820,
      730
    ],
    "ref": refs[0]
  },
  {
    "label": "St Joseph gates",
    "cam": [
      1425,
      1.65,
      884
    ],
    "look": [
      1422,
      4.93,
      861
    ],
    "fov": 86,
    "imageSize": [
      1120,
      660
    ],
    "ref": refs[1]
  },
  {
    "label": "Porch exterior detail",
    "cam": [
      1421,
      1.6,
      865
    ],
    "look": [
      1411,
      2.76,
      864
    ],
    "fov": 47,
    "imageSize": [
      680,
      890
    ],
    "ref": refs[2]
  }
]};
export default model;
