import {Vector3 as V} from 'three';
import type {Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"Founders House",
 views:[
  {
    "label": "Leaf-off Elmsley",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/7aa0595e.jpg",
    "cam": [
      1425,
      1.7,
      867
    ],
    "look": [
      1444,
      6,
      868
    ],
    "fov": 64,
    "imageSize": [
      990,
      669
    ]
  },
  {
    "label": "Southwest winter",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/SirGeorgeRossHouse.jpg",
    "cam": [
      1431,
      1.67,
      890
    ],
    "look": [
      1447,
      6,
      871
    ],
    "fov": 63,
    "imageSize": [
      1000,
      746
    ]
  },
  {
    "label": "Northwest lawn",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/82ee8a9b.jpg",
    "cam": [
      1428,
      1.68,
      844
    ],
    "look": [
      1447,
      5.8,
      863
    ],
    "fov": 64,
    "imageSize": [
      990,
      744
    ]
  },
  {
    "label": "Historic sunporch",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/5f3a8ff8.jpg",
    "cam": [
      1423,
      1.65,
      878
    ],
    "look": [
      1445,
      4.3,
      870
    ],
    "fov": 69,
    "imageSize": [
      950,
      715
    ]
  },
  {
    "label": "Entrance detail",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/SirGeorgeRossHouse.jpg",
    "cam": [
      1435,
      1.64,
      871
    ],
    "look": [
      1444,
      2.84,
      867
    ],
    "fov": 61,
    "imageSize": [
      940,
      690
    ]
  },
  {
    "label": "South garden detail",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/SirGeorgeRossHouse.jpg",
    "cam": [
      1440,
      1.68,
      893
    ],
    "look": [
      1449,
      4,
      880
    ],
    "fov": 66,
    "imageSize": [
      980,
      650
    ]
  }
],
 facades:[
  {
    "label": "Elmsley gabled front",
    "a": [
      1443.86,
      859.04
    ],
    "b": [
      1444.13,
      875.01
    ],
    "photos": 2
  },
  {
    "label": "Entrance canopy and steps",
    "a": [
      1443.97,
      864.68
    ],
    "b": [
      1444.03,
      869.41
    ],
    "photos": 2
  },
  {
    "label": "Sunporch garden face",
    "a": [
      1444.31,
      880.43
    ],
    "b": [
      1454,
      880.25
    ],
    "photos": 3
  },
  {
    "label": "South dormer and eave",
    "a": [
      1444.13,
      875.01
    ],
    "b": [
      1453.99,
      874.69
    ],
    "photos": 1
  },
  {
    "label": "North stepped gable",
    "a": [
      1445.18,
      856.76
    ],
    "b": [
      1453.89,
      856.6
    ],
    "photos": 1
  }
],
 build(k){
 const brick='brick:#984d3e,#986357',base='brick:#693c36',cream='ashlar:#d8c6a8',trim='paint:#eee0c6',wood='paint:#56392f',iron='paint:#302e30',roof='slate:#535562',pane='glass:#444e54',clay='paint:#b96445';

 const west=(x:number,z:number,Z:number)=>k.edge(x,z,x,Z,[-1,0]);
 const north=(x:number,X:number,z:number)=>k.edge(x,z,X,z,[0,-1]);
 const box=(f:Frame,t:number,y:number,w:number,h:number,d:number,e:number,m:string)=>k.boxF(f,t,y,w,h,d,e,m);
 const line=(f:Frame,t:number,y:number,T:number,Y:number,r:number,d:number,m:string)=>{
   const a=k.at(f,t,y,d),b=k.at(f,T,Y,d),v=b.clone().sub(a).cross(f.n).normalize().multiplyScalar(r/2);
   k.quad(a.clone().add(v),b.clone().add(v),b.clone().sub(v),a.clone().sub(v),m,f.n);
 };
 function ring(f:Frame,c:number,y:number,r:number,w:number,d:number,e:number,m:string,fill=false){
   const at=(i:number,R:number,h:number)=>k.at(f,c+R*Math.cos(i*Math.PI/20),y+R*Math.sin(i*Math.PI/20),h);
   for(let i=0;i<20;i++){
     const j=i+1;
     k.quad(at(i,r,e),at(i,r+w,e),at(j,r+w,e),at(j,r,e),m,f.n);
     k.quad(at(i,r,d),at(j,r,d),at(j,r,e),at(i,r,e),m,k.at(f,c,y).sub(at(i,r,0)));
     k.quad(at(i,r+w,d),at(j,r+w,d),at(j,r+w,e),at(i,r+w,e),m,at(i,r,0).sub(k.at(f,c,y)));
     if(fill)k.face([k.at(f,c,y,d+.01),at(i,r,d+.01),at(j,r,d+.01)],pane,f.n);
   }
 }
 function sash(f:Frame,c:number,y:number,w:number,h:number,arch=false,light=false){
   const a=c-w/2,b=c+w/2;
   box(f,a,y,w,h,.008,.035,pane);
   for(const t of [a-.09,b])box(f,t,y,.09,h,.004,.214,arch?cream:light?trim:brick);
   for(const t of [a+.008,b-.066])box(f,t,y,.053,h,.04,.092,trim);
   for(const s of [0,.57,.966])box(f,a+.066,y+s*h,w-.135,.054,.04,.095,trim);
   if(w>1.1)box(f,c-.021,y+.059,.042,h-.125,.041,.098,trim);
   box(f,a-.145,y-.128,w+.29,.125,.001,.285,cream);
   if(arch)ring(f,c,y+h,w/2,.155,.025,.235,cream,true);
   else box(f,a-.12,y+h+.006,w+.24,.147,.005,.196,light?trim:cream);
 }
 const main:V2[]=[[1443.86,859.04],[1445.23,859.01],[1445.18,856.76],[1453.89,856.6],[1453.99,874.69],[1444.13,875.01]];
 k.prism(main,0,1.25,base);
 k.prism(main,1.25,8.76,brick,roof);
 k.gable({cx:1449.54,cz:863.1,w:12.86,d:8.71,rot:Math.PI/2},8.79,13.2,roof,brick,.23);
 k.hip({cx:1449.06,cz:869.48,w:9.86,d:10.99},8.78,13.24,roof,.36);
 k.gable({cx:1447.38,cz:867,w:7.14,d:9.06},8.77,13.96,roof,brick,.35);
 k.chimney(1451.39,870.1,.85,1.13,11.48,14.74,brick,cream);
 const facade=k.edge(...main[0],...main[5],[-1,0]);
 for(const y of [1.34,5.21])box(facade,0,y,facade.len,.123,.006,.146,y<2?base:clay);
 for(const t of [2.27,7.96,13.66])sash(facade,t,5.77,1.03,1.98,false,true);
 for(const t of [4.98,10.94])sash(facade,t,6.49,.53,.86,false,true);
 for(const t of [3.71,6.29,9.45,12.11]){
   box(facade,t,5.43,.29,3.23,.011,.153,brick);
   for(let i=0;i<3;i++)box(facade,t-.035+i*.117,7.96,.079,.58,.16,.249,clay);
 }
 for(const t of [3.17,12.71]){
   sash(facade,t,1.62,2.63,1.21,true,true);
   ring(facade,t,2.83,1.482,.178,.004,.227,brick);
   for(const dx of [-.749,.749])box(facade,t+dx,1.69,.086,2.09,.101,.178,trim);
 }
 for(const t of [0,12.68])box(facade,t,8.45,3.17,.28,.006,.32,trim);
 const ped=west(1443.79,862.47,871.53);
 for(const t of [0,9.06]){
   line(ped,t,8.78,4.53,13.96,.31,.419,wood);
   line(ped,t,8.93,4.53,14.11,.102,.427,trim);
 }
 k.face([k.at(ped,1.81,10.87,.19),k.at(ped,7.25,10.87,.19),k.at(ped,4.53,13.88,.19)],trim,ped.n);
 for(let i=0;i<11;i++)box(ped,1.93+i*.488,10.64,.122,.219,.199,.388,cream);
 for(let i=0;i<7;i++)box(ped,4.52-.21+.035*Math.abs(3-i),11.42+i*.143,.42-.07*Math.abs(3-i),.103,.2,.228,wood);
 const oriel:V2[]=[[1443.92,865.77],[1443.29,866.14],[1443.29,867.84],[1443.94,868.2]];
 k.prism(oriel,8.27,10.62,trim,trim);
 for(let i=0;i<3;i++){
   const o=k.edge(...oriel[i],...oriel[i+1],[-1,0]);
   if(i===1)for(const t of [.45,1.26])sash(o,t,8.51,.591,1.84,false,true);
   else sash(o,o.len/2,8.52,.38,1.83,false,true);
   box(o,0,8.21,o.len,.14,.008,.19,cream);
 }
 for(let i=0;i<4;i++)box(facade,7.29+i*.41,7.98,.11,.218,.138,.674,cream);
 for(let j=0;j<16;j++){
   const t=j*Math.PI/8,u=(j+1)*Math.PI/8;
   const at=(a:number,r:number)=>k.at(ped,6.69+r*Math.cos(a),9.43+r*Math.sin(a),.157);
   k.quad(at(t,.298),at(u,.298),at(u,.398),at(t,.398),cream,ped.n);
   k.face([k.at(ped,6.69,9.43,.138),at(t,.298),at(u,.298)],pane,ped.n);
 }
 // Porch. The recessed leaf stays on the main wall behind the column line.
 const porch=k.edge(1443.946,864.6,1444.033,869.4,[-1,0]);
 box(porch,.11,.02,4.59,1.24,.017,1.97,base);
 box(porch,.045,1.266,4.72,.136,.022,2.05,cream);
 for(let i=0;i<8;i++)box(porch,.93,.01,2.94,1.387*(8-i)/8,2.062+i*.288,2.345+i*.288,cream);
 for(const x of [.34,.79,4.02,4.46]){
   box(porch,x-.178,1.407,.356,.59,1.48,1.89,brick);
   const p=k.at(porch,x,0,1.68);
   k.prism(Array.from({length:12},(_,i)=>[p.x+.117*Math.cos(i*Math.PI/6),p.z+.117*Math.sin(i*Math.PI/6)] as V2),2.01,4.09,trim,trim);
   for(const y of [2.02,3.89])box(porch,x-.16,y,.32,.163,1.52,1.856,cream);
 }
 box(porch,-.11,4.1,5.02,.19,.021,2.22,wood);
 const corner=(t:number,d:number,y:number)=>k.at(porch,t,y,d);
 k.quad(corner(-.18,.01,5.13),corner(4.98,.01,5.13),corner(4.98,2.32,4.302),corner(-.18,2.32,4.302),roof,new V(0,1,0));
 for(const t of [-.18,4.98])k.face([corner(t,.01,5.12),corner(t,2.31,4.303),corner(t,.01,4.303)],wood,porch.u.clone().multiplyScalar(t<0?-1:1));
 box(porch,1.63,1.413,1.54,1.89,.011,.073,wood);
 ring(porch,2.4,3.306,.774,.142,.067,.197,wood,true);
 for(const t of [1.22,3.57])sash(porch,t,1.67,.428,1.49);
 for(const t of [1.74,2.45])box(porch,t,2.06,.58,1.08,.08,.127,pane);
 for(const x of [2.28,2.46])box(porch,x,2.104,.047,.29,.139,.23,iron);
 for(const t of [.06,4.12]){
   box(porch,t,.05,.58,1.68,2.06,2.82,base);
   box(porch,t-.026,1.736,.63,.108,2.041,2.86,cream);
 }
 // Hipped south dormer and sunroom.
 const upper=k.edge(...main[5],...main[4],[0,1]);
 for(const t of [1.67,6.59])sash(upper,t,5.9,.98,1.93,false,true);
 box(upper,0,8.42,upper.len,.29,.01,.33,trim);
 k.box({cx:1449.2,cz:872.77,w:2.94,d:2.27},9.15,11.13,brick,roof);
 const dorm=k.edge(1447.73,873.905,1450.67,873.905,[0,1]);
 for(const t of [1.01,1.95])sash(dorm,t,9.37,.709,1.47,false,true);
 k.hip({cx:1449.2,cz:872.77,w:3.04,d:2.32},11.16,12.35,roof,.25);
 const sun:V2[]=[main[5],[1444.31,880.43],[1454,880.25],main[4]];
 k.prism(sun,0,1.416,base);
 k.prism(sun,1.416,4.31,brick,roof);
 for(const [i,centres] of [[0,[.88,2.7,4.55]],[1,[.87,2.79,4.86,6.96,8.86]]] as [number,number[]][]){
   const frame=k.edge(...sun[i],...sun[i+1],i===0?[-1,0]:[0,1]);
   for(const [j,t] of centres.entries()){
     const w=j===0||j===centres.length-1?.88:1.56;
     sash(frame,t,1.69,w,2.04,false,true);
     for(let u=1;u<4;u++)box(frame,t-w/2+w*u/4,1.756,.026,1.86,.111,.135,trim);
     for(const y of [2.21,2.58,3.33])box(frame,t-w/2+.03,y,w-.06,.029,.139,.168,trim);
   }
   box(frame,0,3.914,frame.len,.308,.003,.238,trim);
   box(frame,0,4.248,frame.len,.123,.011,.301,wood);
 }
 const g=north(1445.18,1453.89,856.56);
 for(const t of [2.88,4.83]){
    sash(g,t,5.73,.94,1.99,false,true);
    sash(g,t,1.61,.92,2.06,false,true);
 }
 sash(g,4.35,9.47,.88,1.79,false,true);
 for(const t of [0,8.71])line(g,t,8.8,4.36,13.22,.249,.266,trim);
 }
};
export default model;
