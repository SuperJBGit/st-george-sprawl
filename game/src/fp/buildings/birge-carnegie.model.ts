import {Vector3 as V} from 'three';
import type {Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"Birge Carnegie",
 views:[
  {
    "label": "SimonP Charles portal",
    "ref": "https://commons.wikimedia.org/wiki/File:Birge-Carnegie_Library.JPG",
    "cam": [
      1230,
      1.62,
      587
    ],
    "look": [
      1221,
      7,
      607
    ],
    "fov": 63,
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "Winter Charles",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=2093",
    "cam": [
      1247,
      1.68,
      584
    ],
    "look": [
      1226,
      6,
      609
    ],
    "fov": 72,
    "imageSize": [
      990,
      736
    ]
  },
  {
    "label": "North reading range",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=2493",
    "cam": [
      1213,
      1.7,
      585
    ],
    "look": [
      1210,
      6,
      610
    ],
    "fov": 82,
    "imageSize": [
      990,
      713
    ]
  },
  {
    "label": "West gable",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=12553",
    "cam": [
      1179,
      1.67,
      611
    ],
    "look": [
      1204,
      6,
      618
    ],
    "fov": 70,
    "imageSize": [
      990,
      750
    ]
  },
  {
    "label": "Southwest reading room",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=12555",
    "cam": [
      1198,
      1.7,
      637
    ],
    "look": [
      1210,
      5.1,
      624
    ],
    "fov": 87,
    "imageSize": [
      990,
      790
    ]
  },
  {
    "label": "West portal detail",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=12554",
    "cam": [
      1199,
      1.61,
      633
    ],
    "look": [
      1212,
      6.9,
      636
    ],
    "fov": 47,
    "imageSize": [
      755,
      985
    ]
  },
  {
    "label": "Quad return",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=12551",
    "cam": [
      1250,
      1.7,
      642
    ],
    "look": [
      1230,
      5,
      622
    ],
    "fov": 78,
    "imageSize": [
      990,
      665
    ]
  },
  {
    "label": "Winter east entrance",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=12552",
    "cam": [
      1246,
      1.65,
      630
    ],
    "look": [
      1229,
      5,
      631
    ],
    "fov": 84,
    "imageSize": [
      990,
      724
    ]
  },
  {
    "label": "Pavilion end",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=10492",
    "cam": [
      1249,
      1.6,
      626
    ],
    "look": [
      1237,
      4.22,
      621
    ],
    "fov": 81,
    "imageSize": [
      980,
      830
    ]
  },
  {
    "label": "Queen\u2019s Park diagonal",
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/?r=12550",
    "cam": [
      1190,
      1.71,
      631
    ],
    "look": [
      1206,
      6,
      622
    ],
    "fov": 89,
    "imageSize": [
      980,
      709
    ]
  }
],
 facades:[
  {
    "label": "Charles portal and tracery",
    "a": [
      1217.94,
      605.21
    ],
    "b": [
      1225.44,
      605.31
    ],
    "photos": 3
  },
  {
    "label": "Reading room north bank",
    "a": [
      1199.08,
      611.32
    ],
    "b": [
      1217.86,
      611.57
    ],
    "photos": 3
  },
  {
    "label": "Reading room south bank",
    "a": [
      1198.97,
      620.71
    ],
    "b": [
      1213.81,
      620.81
    ],
    "photos": 2
  },
  {
    "label": "Queen\u2019s Park entrance",
    "a": [
      1213.81,
      620.81
    ],
    "b": [
      1211.7,
      637.31
    ],
    "photos": 2
  },
  {
    "label": "East pavilion",
    "a": [
      1232.39,
      620.69
    ],
    "b": [
      1242.48,
      620.82
    ],
    "photos": 3
  },
  {
    "label": "Victoria quad entrance",
    "a": [
      1229.49,
      624.7
    ],
    "b": [
      1229.32,
      639.06
    ],
    "photos": 3
  }
],
 build(k){
 const stone='rubble:#9e8974',trim='ashlar:#e3d7bf',sill='ashlar:#cbbda6',roof='slate:#63605e',dark='paint:#403d39',glass='glass:#3c4951',wood='paint:#594638';
 const up=new V(0,1,0);
 const box=(f:Frame,t:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,t,y,w,h,a,b,m);
 const n=(a:number,b:number,z:number)=>k.edge(a,z,b,z,[0,-1]);
 const west=(x:number,a:number,b:number)=>k.edge(x,a,x,b,[-1,0]);
 function group(f:Frame,c:number,y:number,h:number,num:number,w:number){
   const l=c-w/2;
   box(f,l,y,w,h,.01,.052,glass);
   for(let i=0;i<=num;i++)box(f,l+i*w/num-.046,y,.092,h,.056,.246,trim);
   for(const Y of [y-.129,y+h+.003])box(f,l-.104,Y,w+.208,.123,.006,.283,sill);
   for(const q of [.27,.61])box(f,l+.005,y+h*q,w-.01,.047,.066,.105,dark);
 }
 // The two halves meet at a point. Carry each ring back through its soffit.
 function arch(f:Frame,c:number,y:number,r:number,h:number,d:number,door=false){
   const spring=y+h,peak=1.32*r;
   const at=(i:number,b:number,z:number)=>{
     const t=(i-12)/12;
     return k.at(f,c+(r+b)*t,spring+(peak+b)*Math.sqrt(Math.max(0,1-Math.abs(t))),z);
   };
   const material=door?wood:glass;
   box(f,c-r,y,2*r,h,.004,.031,material);
   for(let i=0;i<24;i++){
     k.face([k.at(f,c,spring,.031),at(i,0,.031),at(i+1,0,.031)],material,f.n);
     k.quad(at(i,0,.035),at(i+1,0,.035),at(i+1,0,d),at(i,0,d),sill,k.at(f,c,spring).sub(at(i,0,0)));
     for(let j=0;j<(door?3:1);j++){
       const b=j*.112,z=d+j*.043;
       k.quad(at(i,b,z),at(i+1,b,z),at(i+1,b+.109,z),at(i,b+.109,z),trim,f.n);
       k.quad(at(i,b+.109,.003),at(i+1,b+.109,.003),at(i+1,b+.109,z),at(i,b+.109,z),sill,up);
     }
   }
   for(const s of [-1,1])for(let j=0;j<(door?3:1);j++)box(f,c+s*(r+.056+.112*j)-.054,y,.108,h,.008,d+j*.043,trim);
   if(door){
     box(f,c-.032,y,.064,h,.039,.094,dark);
     for(const s of [-1,1]){
       box(f,c+s*r*.5-r*.36,y+.42,r*.72,h*.65,.053,.089,glass);
       box(f,c+s*.15,y+.68,.035,.48,.095,.178,sill);
     }
   }else{
     box(f,c-r-.13,y-.148,2*r+.26,.142,.005,d+.094,trim);
     for(let i=-1;i<=1;i++){
       const t=i*r*.5;
       box(f,c+t-.042,y,.084,h+peak*Math.sqrt(1-Math.abs(i)*.5)-.045,.045,.193,trim);
     }
     for(const sign of [-1,1]){
       for(let i=0;i<14;i++){
         const pt=(j:number,R:number)=>k.at(f,c+sign*.48*r+R*Math.cos(j*Math.PI/7),spring+.409*r+R*Math.sin(j*Math.PI/7),.239);
         k.quad(pt(i,.18*r),pt(i+1,.18*r),pt(i+1,.217*r),pt(i,.217*r),trim,f.n);
       }
     }
     for(let i=1;i<8;i++)box(f,c-r+.012,y+i*h/8,r*2-.024,.023,.048,.077,dark);
     for(let i=0;i<4;i++){
       const l=c-r+i*.5*r;
       for(const s of [-1,1]){
         const a=k.at(f,l+(s===1?0:.5*r),spring-.39,.21),b=k.at(f,l+.25*r,spring+.087,.21);
         k.quad(a,b,b.clone().addScaledVector(up,.087),a.clone().addScaledVector(up,.087),trim,f.n);
       }
     }
   }
 }
 function pier(f:Frame,x:number,h:number,d:number){
   box(f,x-.297,0,.594,h,.01,d,stone);
   box(f,x-.33,h-.038,.66,.133,.006,d+.038,trim);
   const p=(t:number,z:number)=>k.at(f,t,h+.104+(d-z)*.75,z);
   k.quad(p(x-.33,0),p(x+.33,0),p(x+.33,d),p(x-.33,d),sill,up);
 }
 function portal(f:Frame,t:number,r:number){
   arch(f,t,.44,r,2.29,.89,true);
   for(let i=0;i<3;i++)box(f,t-r-.39,.006,2*r+.78,.143*(3-i),.094+i*.378,.466+i*.378,sill);
   arch(f,t,5.06,r*1.09,2.69,.329);
   for(const s of [-1,1]){
     const x=t+s*(r+.926);
     pier(f,x,10.96,.967);
     box(f,x-.294,4.52,.588,6.02,.974,1.053,trim);
     box(f,x-.063,5.1,.126,4.85,1.056,1.091,sill);
   }
   box(f,t-r-1.27,11.19,2*r+2.54,1.52,.01,.719,trim);
   for(let i=-3;i<=3;i++)box(f,t+i*.676-.053,11.36,.106,1.29,.725,.805,sill);
   box(f,t-r-1.32,12.72,2*r+2.64,.132,.002,.83,trim);
 }
 const main:V2[]=[[1213.81,620.81],[1211.21,620.88],[1198.97,620.71],[1199.08,611.32],[1217.86,611.57],[1217.94,605.21],[1225.44,605.31],[1225.42,607.07],[1231,607.14],[1230.98,610.52],[1232.36,610.54],[1232.39,620.69],[1232,620.68],[1231.98,624.61],[1229.49,624.7],[1229.32,639.06],[1213.49,639.01],[1212.05,638.89],[1211.8,637.31],[1211.64,633.73],[1213.49,633.75]];
 k.prism(main,0,11.96,stone,roof);
 k.gable({cx:1210.28,cz:616.04,w:22.55,d:9.39},11.99,14.78,roof,stone,.14);
 k.gable({cx:1221.6,cz:625.23,w:27.38,d:15.12,rot:Math.PI/2},12.01,16.6,roof,stone,.035);
 k.gable({cx:1221.69,cz:609.66,w:8.74,d:7.49,rot:Math.PI/2},11.98,15.46,roof,stone,.07);
 k.chimney(1225.81,608.78,.88,.91,11.75,15.42,stone,trim);
 const front=k.edge(...main[5],...main[6],[0,-1]);
 portal(front,3.73,1.392);
 for(let i=0;i<16;i++){
   const at=(j:number,r:number)=>k.at(front,3.73+r*Math.cos(j*Math.PI/8),13.64+r*Math.sin(j*Math.PI/8),.127);
   k.quad(at(i,.28),at(i+1,.28),at(i+1,.377),at(i,.377),trim,front.n);
   k.face([k.at(front,3.73,13.64,.113),at(i,.28),at(i+1,.28)],dark,front.n);
 }
 const shoulder=k.edge(...main[7],...main[8],[0,-1]);
 for(const y of [2.18,6.43])group(shoulder,2.81,y,2.36,5,3.58);
 group(shoulder,2.83,.33,1.13,3,2.7);
 const reading=(f:Frame,num:number)=>{
   const step=(f.len-.77)/num;
   for(let i=0;i<num;i++){
     const t=.385+step*(i+.5);
     arch(f,t,3.11,1.31,4.06,.32);
     group(f,t,.48,1.15,2,2.18);
   }
   for(let i=0;i<=num;i++)pier(f,.385+i*step,10.41,.76);
   box(f,0,11.66,f.len,.27,.005,.169,trim);
 };
 reading(k.edge(...main[2],...main[0],[0,1]),3);
 reading(k.edge(...main[3],...main[4],[0,-1]),4);
 const gable=k.edge(...main[3],...main[2],[-1,0]);
 arch(gable,4.67,3.28,1.92,4.21,.361);
 for(const t of [.73,8.54])pier(gable,t,11.04,.81);
 const stem=k.edge(...main[0],...main[20],[-1,0]);
 for(const t of [1.7,5.11,8.32]){
   for(const y of [2.07,6.12])group(stem,t,y,2.47,2,1.86);
   group(stem,t,.279,1.13,2,1.54);
 }
 const door=west(1211.59,631.82,638.85);
 box(door,0,.01,7.02,11.94,-2.03,0,stone);
 portal(door,3.01,1.19);
 box(door,2.51,9.69,1,1.45,.012,.236,trim);
 box(door,2.664,9.81,.692,1.14,.239,.273,dark);
 const quad=k.edge(...main[14],...main[15],[1,0]);
 arch(quad,4.81,.225,.876,2.03,.591,true);
 box(quad,3.55,.012,2.52,.201,.076,.869,sill);
 for(const t of [1.69,7.99,11.62]){
   group(quad,t,1.47,2.53,3,2.39);group(quad,t,6.11,2.61,3,2.39);
 }
 group(quad,4.79,6.11,2.61,2,1.39);
 const wing:V2[]=[[1232.39,620.69],[1232.36,610.54],[1242.6,610.7],[1242.48,620.82]];
 k.prism(wing,0,6.17,stone,roof);
 k.gable({cx:1237.48,cz:615.68,w:10.12,d:10.06},6.18,8.47,roof,stone,.11);
 for(const f of [k.edge(...wing[0],...wing[3],[0,1]),k.edge(...wing[1],...wing[2],[0,-1])]){
   for(let i=0;i<7;i++)group(f,.963+i*1.36,.56,4.74,1,.764);
   box(f,0,5.87,f.len,.16,.009,.161,trim);
 }
 const quadReturn=k.edge(...main[13],...main[12],[1,0]);
 for(const y of [1.78,6.06])group(quadReturn,1.86,y,2.34,2,1.68);
 const end=k.edge(...wing[2],...wing[3],[1,0]);
 group(end,5.06,.57,4.62,1,.79);
 const left=n(1213.82,1217.86,611.51);
 box(left,0,11.73,4,.178,.016,.191,trim);
 }
};
export default model;
