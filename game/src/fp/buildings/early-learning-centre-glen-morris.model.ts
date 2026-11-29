import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Kit,Frame,V2} from '../kit/kit';

const metal='paint:#c7cdd0',frame='paint:#a5afb1',glass='glass:#8fa5a5';
const seams='paint:#aeb7ba',roof='metal:#858d8e',base='longBrick:#494947,#555451',wood='siding:#925734';
const prefix='https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/early-learning-centre-university-toronto-';
const photo=(id:string,scaled=false)=>prefix+id+'-toronto-society-architects-tom-arban'+(scaled?'-scaled':'')+'.jpg';
const north=(k:Kit,x:number,z:number)=>k.edge(x,z,x+1,z,[0,-1]);
const south=(k:Kit,x:number,z:number)=>k.edge(x,z,x+1,z,[0,1]);
const east=(k:Kit,x:number,z:number)=>k.edge(x,z,x,z+1,[1,0]);
function skin(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=.015){
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function panel(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d=.12){
  k.boxF(f,t,y,w,h,d-.14,d,metal);
  for(let x=t+.45;x<t+w-.08;x+=.47)skin(k,f,x,y+.025,.018,h-.05,seams,d+.007);
}
function lights(k:Kit,f:Frame,t:number,y:number,w:number,h:number,cols:number,rows:number,z=.035){
  k.window(f,t,y,w,h,{z,glass,frame,panes:[cols,rows],surround:frame,sw:.045,sill:''});
}
function shell(k:Kit,poly:V2[],bottom:number,top:number,mat=metal){
  k.prism(poly,bottom,top,mat,roof);
}
function lip(k:Kit,f:Frame,width:number,y:number,depth=.38){
  k.boxF(f,-.08,y,width+.16,.16,-.18,depth,roof);
}
function northFront(k:Kit){
  const low=north(k,480.8,763.10);
  lights(k,low,1.85,1.35,3.20,.69,2,1);
  lights(k,low,9.75,1.32,3.45,.66,3,1);
  const edge=north(k,479.02,761.87);
  k.boxF(edge,0,3.40,20.42,.40,-2.02,.54,metal);
  lights(k,edge,.04,3.86,20.30,2.03,9,1,.20);
  k.boxF(edge,13.00,3.84,7.42,2.12,-.17,.40,wood);
  const f=north(k,465.8,763.35);
  panel(k,f,.06,.44,2.37,5.16);lights(k,f,2.48,.50,1.57,5.08,1,3);
  panel(k,f,4.12,.43,3.82,3.85);lights(k,f,4.16,4.39,3.71,1.24,3,1);
  const west=north(k,467.02,763.41);
  lights(k,west,.09,5.86,4.71,2.29,3,2);lip(k,west,4.94,8.29);
  const lobby=north(k,474.16,763.67);
  lights(k,lobby,.07,.57,6.59,2.95,5,2);lights(k,lobby,.06,3.68,2.48,6.94,2,3);
  panel(k,lobby,2.58,3.66,4.22,4.58,.48);lights(k,lobby,4.17,4.17,.76,3.53,1,2,.50);
  const stair=north(k,473.10,763.34);
  lights(k,stair,.05,.48,3.85,10.51,2,5);panel(k,stair,3.98,7.92,.68,3.11);
  lip(k,stair,4.80,11.15,.56);
  for(let i=0;i<5;i++)k.boxF(lobby,1.64,.018,4.77,.108*(5-i),.54+i*.28,.81+i*.28,'concrete:#aaa9a2');
  // Krawczyk's street photograph shows separate inclined handrails on both stair edges.
  for (const x of [1.74, 6.30]) {
    k.boxF(lobby, x, .54, .045, .87, .57, .615, frame);
    k.boxF(lobby, x, .108, .045, .87, 1.87, 1.915, frame);
    k.face([
      k.at(lobby, x, 1.40, .57), k.at(lobby, x, .945, 1.96),
      k.at(lobby, x, 1.005, 1.96), k.at(lobby, x, 1.46, .57)
    ], frame);
  }
  const ramp=north(k,480.7,763.31);
  for(const d of [1.10,2.32]){
    k.face([k.at(ramp,0,1.48,d),k.at(ramp,11.42,.99,d),k.at(ramp,11.42,1.04,d),k.at(ramp,0,1.53,d)],frame);
    for(let j=0;j<=8;j++)k.boxF(ramp,j*1.42,.54-j*.057,.046,.95,d,d+.045,frame);
  }
  k.face([k.at(ramp,0,.55,1.1),k.at(ramp,11.45,.055,1.1),k.at(ramp,11.45,.055,2.34),k.at(ramp,0,.55,2.34)],'concrete:#999995',new Vector3(0,1,0));
}
function parking(k:Kit){
  const f=east(k,499.4,762);
  skin(k,f,.03,.04,6.98,3.22,base);
  lights(k,f,4.05,.27,2.48,2.65,2,2,.065);
  k.boxF(f,3.80,3.08,3.21,.18,-.24,.89,roof);
  lights(k,f,.04,3.83,7.20,2.05,4,1,.08);
  const terraceBack=north(k,481.08,769.4);
  lights(k,terraceBack,.16,4.02,15.66,3.68,8,2);
  const towerSide=east(k,477.90,763.34);
  lights(k,towerSide,.19,8.22,15.76,2.73,7,1);
  const box=east(k,500.92,769.35);panel(k,box,.04,3.23,3.00,5.61,.10);
  lights(k,box,.08,2.36,2.91,.78,3,1,.12);lip(k,box,3.13,8.85);
  const side=east(k,496.73,772.46);
  lights(k,side,.04,.49,5.30,7.38,4,4,.06);
  panel(k,side,.40,.58,2.13,4.10,.16);
  const back=east(k,496.42,777.97);
  lights(k,back,.04,.48,4.51,7.38,3,4,.05);
  panel(k,back,.53,1.04,2.82,2.62,.15);panel(k,back,.58,4.44,3.12,2.73,.16);
  lip(k,back,4.69,8.23);
  const cheek=south(k,496.76,772.48);lights(k,cheek,.03,3.37,4.05,5.26,3,3);
}
function rear(k:Kit){
  const r=south(k,483.29,782.95);
  lights(k,r,.09,.44,12.85,7.41,8,4,.08);
  panel(k,r,.22,.47,2.66,3.20,.23);panel(k,r,5.02,4.38,4.09,3.31,.23);
  const upper=south(k,482.86,780.67);lights(k,upper,1.19,8.06,4.95,1.16,4,1);lip(k,upper,6.49,9.42);
  const court=south(k,467.04,777.94);
  lights(k,court,.09,.47,6.88,7.36,4,4,.05);panel(k,court,2.17,4.62,3.68,3.19,.16);
  lights(k,court,10.34,.43,5.71,7.35,4,4,.10);
  const stair=south(k,474.15,783.25);
  lights(k,stair,.08,.62,2.74,7.13,2,3);panel(k,stair,.04,2.93,2.79,1.54,.23);
  k.boxF(stair,-.06,2.72,3.0,.19,-2.74,.36,metal);
  const flank=east(k,477.02,778.04);lights(k,flank,.05,3.1,5.05,4.66,3,2,.06);
  const stairWest=k.edge(474.15,778.01,474.15,783.25,[-1,0]);
  lights(k,stairWest,.14,3.16,4.91,4.51,3,2,.06);
  const upperRear=south(k,473.10,780.49);
  lights(k,upperRear,.15,8.38,4.38,2.57,3,1);
  for(let i=0;i<13;i++)k.boxF(stair,-4.25+i*.32,.14+i*.201,.31,.14,-1.30,.25,metal);
  for(const d of [-1.26,.20]) {
    k.face([k.at(stair,-4.28,1.07,d),k.at(stair,-.08,3.75,d),k.at(stair,-.08,3.81,d),k.at(stair,-4.28,1.13,d)],frame);
    const stairWest=k.edge(474.15,778.01,474.15,783.25,[-1,0]);
  lights(k,stairWest,.14,3.16,4.91,4.51,3,2,.06);
  const upperRear=south(k,473.10,780.49);
  lights(k,upperRear,.15,8.38,4.38,2.57,3,1);
  for(let i=0;i<13;i++)k.boxF(stair,-4.24+i*.32,.28+i*.201,.031,.83,d,d+.03,frame);
  }
}
const model:BuildingModel={name:'Early Learning Centre (Glen Morris)',overlay:false,
  facades:[
    {label:'North street pavilion and terrace',a:[478.41,761.85],b:[499.37,761.97],photos:2},
    {label:'North stair, lobby and silver bays',a:[465.77,764.13],b:[478.41,763.68],photos:2},
    {label:'East parking edge',a:[499.37,761.97],b:[500.91,772.48],photos:2},
    {label:'East stepped return',a:[496.73,772.46],b:[496.42,782.69],photos:2},
    {label:'Rear glazed pavilions and stair',a:[467.04,777.93],b:[496.42,782.69],photos:2}],
  views:[
    {label:'Arban north street elevation',cam:[481.9,1.62,738.7],look:[482.4,4.54,764],fov:76,imageSize:[1000,491],ref:photo('01',true)},
    {label:'Krawczyk north entry',cam:[470.6,1.66,749.4],look:[475.2,4.98,764.3],fov:66,imageSize:[1000,760],ref:'https://acotoronto.ca/images/buildings/Large/EarlyLearningCentre1.jpg'},
    {label:'Arban east parking elevation',cam:[515.4,1.66,773.2],look:[497.8,4.7,773.4],fov:79,imageSize:[1000,494],ref:photo('02',true)},
    {label:'Arban southeast oblique',cam:[509.2,1.67,793.6],look:[493.2,4.91,777.8],fov:78,imageSize:[1000,486],ref:photo('03',true)},
    {label:'Arban south dusk elevation',cam:[481,1.67,804.7],look:[481.6,4.82,780],fov:77,imageSize:[1000,647],ref:photo('09')},
    {label:'Arban exterior stair',cam:[469.88,1.68,790.6],look:[475.66,3.88,782.6],fov:59,imageSize:[625,800],ref:photo('04')}],
  build(k,{parts}){
    const raw=parts[0].r[0],p=(i:number):V2=>[raw[2*i],raw[2*i+1]];
    const west=[p(0),p(1),p(2),p(3),p(4),p(5),p(6),p(7),[481.0,763.70],[481.03,777.96],p(23),p(24),p(25),p(26),p(27),p(28),p(29),p(30),p(31)] as V2[];
    shell(k,west,.02,8.01);
    shell(k,[[481.04,763.09],[499.36,763.09],p(11),p(12),p(13),p(14),p(15),p(16),p(17),p(18),p(19),p(20),p(21),p(22),[481.06,777.94]],.025,3.39,base);
    shell(k,[[481.08,769.4],p(12),p(13),p(14),p(15),p(16),p(17),p(18),p(19),p(20),p(21),p(22),[481.08,777.91]],3.41,8.01);
    shell(k,[[473.10,763.34],[477.90,763.34],[477.90,780.49],[473.10,780.49]],8.03,11.14);
    shell(k,[[482.86,773.75],[489.35,773.75],[489.35,780.67],[482.86,780.67]],8.04,9.41);
    northFront(k);parking(k);rear(k);
  }
};export default model;
