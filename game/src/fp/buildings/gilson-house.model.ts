import type {Kit,Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const red='brick:#984e3d,#964c39',rock='rubble:#8b7a67',light='paint:#e2d5b9',dark='paint:#393330',roof='slate:#494346',glass='glass:#2b393f',wood='paint:#674637';
function build(k:Kit){
 const ground=k.edge(1408.53,826.2,1408.53,835.19,[1,0]);
 const b=(f:Frame,x:number,y:number,w:number,h:number,a:number,d:number,m:string)=>k.boxF(f,x,y,w,h,a,d,m);
 const B=(x:number,y:number,w:number,h:number,a:number,d:number,m:string)=>b(ground,x,y,w,h,a,d,m);
 function panel(f:Frame,openings:[number,number,number,number,boolean?][],base=.78,top=8.51){
  const rect=(x:number,y:number,w:number,h:number,d:number)=>k.outline(x,y,w,h).map(([t,v])=>k.at(f,t,v,d));
  k.face(rect(0,base,f.len,top-base,.52),red,f.n,openings.map(([x,y,w,h])=>rect(x,y,w,h,.52)));
  for(const [x,y,w,h,door] of openings){
   const d=door?.127:.281,a=rect(x,y,w,h,d),c=rect(x,y,w,h,.52);
   for(let j=0;j<4;j++)k.quad(a[j],a[(j+1)%4],c[(j+1)%4],c[j],rock);
   k.face(a,glass,f.n);
   const colour=door?wood:light;
   for(const u of [x,x+w-.067])b(f,u,y,.067,h,d+.005,d+.079,colour);
   for(const v of [0,h-.073,h*(door?.84:.55)])b(f,x,y+v,w,.073,d+.012,d+.081,colour);
   if(door){
    b(f,x+.39,y+.015,1,2.12,d+.032,d+.124,wood);
    b(f,x+.49,y+.95,.79,1.06,d+.133,d+.159,glass);
    for(const u of [.315,1.39])b(f,x+u,y+.015,.073,2.14,d+.04,d+.115,light);
    b(f,x+1.23,y+.67,.045,.25,d+.132,d+.191,light);
   }else{
    b(f,x-.074,y-.113,w+.148,.102,.478,.672,light);
    b(f,x-.083,y+h+.01,w+.166,.126,.496,.569,rock);
   }
  }
 }
 panel(ground,[[.21,1.68,.69,2.03],[.26,5.21,.68,2.09],[6.17,1.08,1.78,2.59,true]]);
 B(0,-.12,8.97,.9,-.06,.53,rock);
 // Splayed two-level window bank, outer edge returning toward the alley.
 const bay:V2[]=[[1409.04,827.25],[1410.28,828.25],[1410.28,830.48],[1409.04,831.49]];
 k.prism(bay,0,.81,rock);
 for(let i=0;i<3;i++){
  const f=k.edge(...bay[i],...bay[i+1]);
  const w=i===1?1.64:.79,x=(f.len-w)/2;
  panel(f,[[x,1.76,w,1.91],[x,5.15,w,2.04]],.78,8.59);
  b(f,-.023,8.39,f.len+.046,.23,-.02,.713,dark);
 }
 for(let i=0;i<2;i++){
  const f=k.edge(...bay[i],...bay[i+1]),g=k.edge(...bay[i+1],...bay[i+2]);
  const v=(h:number)=>k.at(f,f.len,h,.52),u=(h:number)=>k.at(g,0,h,.52);
  k.quad(v(.77),u(.77),u(8.56),v(8.56),red);
 }
 for(const i of [0,2]){
  const f=k.edge(...bay[i],...bay[i+1]),x=i===0?0:f.len;
  const p=(y:number,z:number)=>k.at(f,x,y,z);
  k.quad(p(.78,0),p(.78,.52),p(8.56,.52),p(8.56,0),red);
 }
 k.gable({cx:1405.67,cz:829.64,w:7.11,d:6.75},8.49,11.73,roof,red,.13);
 k.gable({cx:1401.59,cz:830.88,w:8.36,d:13.39,rot:Math.PI/2},8.48,11.78,roof,red,.085);
 const cap:V2[]=[[1408.68,826.74],[1410.89,827.91],[1410.9,830.72],[1408.7,831.99]];
 k.prism(cap,8.58,8.72,dark,roof);
 B(2.62,8.91,1.44,.89,.72,.79,light);
 B(2.73,8.99,1.22,.71,.798,.824,glass);
 B(3.31,8.99,.06,.71,.825,.86,light);
 B(.01,8.27,8.96,.21,.44,.713,dark);
 B(5.08,8.48,3.88,.16,.01,.69,red);
 const side=k.edge(1408.49,826.21,1406.35,826.24,[0,-1]);
 b(side,0,.75,2.14,7.7,-.02,.108,red);
 b(side,-.42,8.3,2.58,.21,-.03,.24,dark);
 // Polygonal entry with a closed soffit. Keep all roof corners north of z835.20.
 const foot:V2[]=[[1408.99,830.93],[1411.27,830.42],[1412.55,831.48],[1412.58,834.16],[1411.24,835.12],[1408.99,835.12]];
 k.prism(foot,-.09,.96,red,wood);
 k.prism(foot,.96,1.07,rock,wood);
 k.prism(foot,4.16,4.4,dark,roof);
 const v=foot.map(([x,z])=>k.at(ground,z-826.2,4.408,x-1408.53));
 k.face(v.map(p=>p.clone().setY(4.158)),dark);
 const tip=k.at(ground,6.57,5.45,2.18);
 for(let i=0;i<v.length;i++)k.face([v[i],v[(i+1)%v.length],tip],roof);
 for(const x of [5.29,7.84]){
  B(x-.235,1.07,.47,3.1,3.33,3.86,rock);
  for(const y of [1.08,3.96])B(x-.31,y,.62,.19,3.27,3.93,rock);
 }
 for(let i=0;i<6;i++)B(5.59,-.04,1.93,1.093-i*.178,4.01+i*.29,4.30+i*.29,'concrete:#a9a193');
 for(const x of [5.55,7.58]){
  for(let i=0;i<3;i++)B(x,1-i*.44,.061,1.01,4.08+i*.71,4.14+i*.71,wood);
  const p=(t:number,h:number)=>k.at(ground,x,h,t);
  k.quad(p(3.88,2),p(5.68,.9),p(5.68,1.01),p(3.88,2.11),wood);
 }
 for(const x of [4.85,8.29]){
  B(x,1.87,.067,.093,.72,3.43,wood);
  for(let i=0;i<12;i++)B(x,1.084,.042,.81,.78+i*.211,.824+i*.211,wood);
 }
}

const refs=["https://tobuilt.acontario.ca/images/buildings/Large/yoK0cJJaVK.jpg","https://live.staticflickr.com/5480/14555573041_23938513c9_b.jpg","https://stmikes.utoronto.ca/wp-content/uploads/2022/09/20229-Find-Your-Residence.pdf#page=3"];
const model:BuildingModel={name:"Gilson House",overlay:true,build,facades:[
  {
    "label": "Gilson porch and stair",
    "a": [
      1412.55,
      831.48
    ],
    "b": [
      1412.58,
      834.16
    ],
    "photos": 3
  },
  {
    "label": "Gilson red gable and sash bank",
    "a": [
      1408.46,
      826.21
    ],
    "b": [
      1408.53,
      831.49
    ],
    "photos": 2
  },
  {
    "label": "North porch turn",
    "a": [
      1412.61,
      832.17
    ],
    "b": [
      1408.53,
      829.11
    ],
    "photos": 2
  }
],views:[
  {
    "label": "Winter pair",
    "cam": [
      1422,
      1.65,
      838.8
    ],
    "look": [
      1409,
      5.76,
      834.5
    ],
    "fov": 80,
    "imageSize": [
      900,
      591
    ],
    "ref": refs[0]
  },
  {
    "label": "Prior cube panel",
    "cam": [
      1421,
      1.65,
      833.1
    ],
    "look": [
      1409,
      5.4,
      831.5
    ],
    "fov": 78,
    "imageSize": [
      990,
      700
    ],
    "ref": refs[1]
  },
  {
    "label": "Residence walk",
    "cam": [
      1425,
      1.65,
      833
    ],
    "look": [
      1411,
      3.55,
      833
    ],
    "fov": 34,
    "imageSize": [
      610,
      825
    ],
    "ref": refs[2]
  }
]};
export default model;
