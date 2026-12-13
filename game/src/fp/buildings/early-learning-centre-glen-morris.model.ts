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
  // The dark vertical slot and timber infill flank the top of the glazed street stair.
  skin(k,stair,.19,8.28,.79,2.60,'paint:#42494a',.245);
  skin(k,stair,.22,8.30,.73,.86,wood,.255);
  glazedDoor(k,stair,1.86,.51,1.04,2.20,.195);
  lights(k,stair,3.01,.52,.78,2.19,1,1,.19);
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
// A glazed leaf with separate stiles, kick plate, midrail and pull.
function glazedDoor(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d:number){
  lights(k,f,t,y,w,h,1,1,d);
  const face=d+.15;
  for(const x of [t,t+w-.065])k.boxF(f,x,y,.065,h,face-.04,face,frame);
  k.boxF(f,t,y,w,.17,face-.04,face,metal);
  k.boxF(f,t,y+.91,w,.105,face-.04,face,metal);
  k.boxF(f,t+.14,y+.81,.038,.31,face+.018,face+.085,roof);
}
function parking(k:Kit){
  const f=east(k,499.4,762);
  skin(k,f,.03,.04,6.98,3.22,base);
  lights(k,f,4.58,1.68,1.90,.51,2,1,.07);
  // Recess the entrance under the metal overhang (City points 11–14).
  glazedDoor(k,f,7.48,.055,.97,2.16,.08);
  lights(k,f,8.56,.075,1.29,2.14,1,2,.064);
  lights(k,f,7.49,2.36,2.34,.51,2,1,.065);
  const entryReturn=south(k,496.76,772.04);
  lights(k,entryReturn,.08,.085,2.48,2.79,2,2,.06);
  k.boxF(f,7.35,2.98,3.04,.15,-.24,1.71,roof);
  lights(k,f,.04,3.83,7.20,2.05,4,1,.08);
  const terraceBack=north(k,481.08,769.4);
  lights(k,terraceBack,.16,4.02,15.66,3.68,8,2);
  const towerSide=east(k,477.90,763.34);
  lights(k,towerSide,.19,8.22,15.76,2.73,7,1);
  const box=east(k,500.92,769.35);panel(k,box,.04,3.23,3.00,5.61,.10);
  lights(k,box,.08,2.36,2.91,.78,3,1,.12);lip(k,box,3.13,8.85);
  const side=east(k,496.73,772.46);
  lights(k,side,.04,.49,5.30,7.38,4,4,.06);
  panel(k,side,.60,.48,2.54,4.48,.22);
  lip(k,side,5.42,8.08,.30);
  const back=east(k,496.42,777.97);
  lights(k,back,.04,.48,4.51,7.38,3,4,.05);
  panel(k,back,1.00,.49,3.54,3.18,.24);
  panel(k,back,.53,4.35,3.32,2.94,.24);
  lip(k,back,4.69,8.23);
  const cheek=south(k,496.76,772.48);
  lights(k,cheek,.03,3.37,4.05,5.26,3,3);
  panel(k,cheek,1.41,3.36,1.61,1.77,.20);
}
// Each run uses its own uphill frame. The two runs meet at right angles.
function inclinedMember(k:Kit,f:Frame,t:number,y:number,run:number,rise:number,
  depth:number,width:number,height:number,mat:string){
  const end=t+run, top=y+rise;
  for(const d of [depth,depth+width]){
    k.quad(k.at(f,t,y,d),k.at(f,end,top,d),k.at(f,end,top+height,d),k.at(f,t,y+height,d),
      mat,f.n.clone().multiplyScalar(d===depth?-1:1));
  }
  for(const h of [0,height]){
    k.quad(k.at(f,t,y+h,depth),k.at(f,t,y+h,depth+width),k.at(f,end,top+h,depth+width),
      k.at(f,end,top+h,depth),mat,new Vector3(0,h===0?-1:1,0));
  }
}
function stairFlight(k:Kit,f:Frame,y:number,run:number,rise:number,width:number,count:number){
  const step=run/count;
  for(let i=0;i<count;i++)
    k.boxF(f,i*step,y+rise*(i+1)/count-.085,step-.008,.085,0,width,metal);
  for(const d of [.025,width-.090]){
    inclinedMember(k,f,0,y-.065,run,rise,d,.065,.19,metal);
    inclinedMember(k,f,0,y+1.02,run,rise,d,.056,.057,frame);
    for(let i=0;i<=2*count;i++){
      const t=run*i/(2*count);
      k.boxF(f,t,y+rise*t/run+.115,.026,.91,d+.012,d+.04,frame);
    }
  }
}
function rear(k:Kit){
  // City points 17–20 put the rear of the parking pavilion on two planes.
  const southeast=south(k,488.17,782.69);
  lights(k,southeast,.07,.46,8.08,7.40,5,3,.08);
  panel(k,southeast,4.02,.515,3.93,3.13,.24);
  panel(k,southeast,1.42,4.21,3.56,2.99,.24);
  const inner=south(k,483.29,782.93);
  lights(k,inner,.08,.47,4.69,7.40,3,3,.08);
  panel(k,inner,.13,.46,1.70,4.07,.22);
  const upper=south(k,482.86,780.67);
  lights(k,upper,1.19,8.06,4.95,1.16,4,1);lip(k,upper,6.49,9.42);

  const court=south(k,467.04,778.02);
  lights(k,court,.09,.46,6.60,7.37,4,4,.06);
  panel(k,court,1.18,.47,2.50,3.04,.23);
  panel(k,court,2.48,4.65,3.43,3.06,.22);
  // Raised deck and doors continue behind the open landing at x474–477.
  lights(k,court,6.86,3.88,9.16,3.94,5,2,.09);
  glazedDoor(k,court,7.54,4.95,1.03,2.18,.25);
  for(const t of [7.10,11.47]){
    glazedDoor(k,court,t,.73,1.02,2.26,.12);
    lights(k,court,t+1.12,.75,2.99,2.24,2,1,.10);
    lights(k,court,t,3.13,4.10,.56,3,1,.10);
  }
  const deck=south(k,474.13,778.14);
  k.boxF(deck,.02,.03,9.03,.67,.01,2.12,wood);
  k.boxF(deck,.01,.70,9.05,.045,.01,2.15,'concrete:#b3b1a9');
  for(let i=0;i<4;i++)
    k.boxF(deck,3.22,.035,5.79,.55-i*.146,2.16+i*.33,2.48+i*.33,wood);
  for(const t of [3.43,6.26,8.86]){
    const downhill=k.edge(474.13+t,780.29,474.13+t,781.62,[1,0]);
    inclinedMember(k,downhill,0,1.63,1.31,-.59,0,.046,.05,frame);
    for(const [z,y] of [[0,.74],[1.29,.13]])k.boxF(downhill,z,y,.048,.9,0,.046,frame);
  }

  const front=south(k,474.15,783.25);
  k.boxF(front,.01,2.72,2.85,.20,-1.65,.02,metal);
  panel(k,front,.035,2.94,2.79,1.23,.095);
  for(const t of [.12,2.65]){
    for(const d of [-1.49,-.14]) k.boxF(front,t,.025,.115,2.69,d,d+.115,frame);
    k.boxF(front,t,4.18,.105,2.49,-.105,-.005,frame);
  }
  // High shroud ends above the intermediate landing, leaving daylight below.
  panel(k,front,.045,6.68,2.76,1.22,.12);
  const west=k.edge(474.15,781.67,474.15,783.24,[-1,0]);
  panel(k,west,.05,6.68,1.48,1.22,.10);
  k.boxF(front,.015,7.90,2.84,.13,-3.04,.075,roof);
  const eastFrame=east(k,477.02,780.47);
  lights(k,eastFrame,.04,6.72,2.68,1.12,2,1,.04);
  for(const t of [.10,2.65])k.boxF(front,t,4.95,.115,2.97,-2.81,-2.70,frame);
  const lower=south(k,469.90,781.64);
  stairFlight(k,lower,.055,4.25,2.865,1.55,15);
  const upperRun=k.edge(474.23,781.60,474.23,778.15,[1,0]);
  stairFlight(k,upperRun,2.92,2.76,2.03,1.58,12);
  k.boxF(front,.045,4.80,2.75,.15,-5.20,-4.40,metal);
  // The upper return is visible through the guard in Arban's stair detail.
  const returnRun=k.edge(475.89,778.85,475.89,781.86,[1,0]);
  stairFlight(k,returnRun,4.95,3.00,1.96,1.03,11);
  k.boxF(front,1.73,6.78,1.04,.13,-1.39,-.14,metal);
  const upperRear=south(k,473.10,780.49);
  lights(k,upperRear,.15,8.38,4.38,2.57,3,1);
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
    {label:'Arban east parking elevation',cam:[516.9,1.66,781.0],look:[497.8,4.50,773.9],fov:70,imageSize:[1000,494],ref:photo('02',true)},
    {label:'Arban southeast oblique',cam:[509.2,4.45,793.6],look:[493.2,4.56,777.8],fov:72,imageSize:[1000,486],ref:photo('03',true)},
    {label:'Arban south dusk elevation',cam:[484.6,1.67,804.7],look:[481.9,4.64,780],fov:77,imageSize:[1000,647],ref:photo('09')},
    {label:'Arban exterior stair',cam:[480.3,1.68,790.8],look:[475.75,3.70,781.1],fov:56,imageSize:[625,800],ref:photo('04')}],
  build(k,{parts}){
    const raw=parts[0].r[0],p=(i:number):V2=>[raw[2*i],raw[2*i+1]];
    const west=[p(0),p(1),p(2),p(3),p(4),p(5),p(6),p(7),[481.0,763.70],[481.03,777.96],p(23),p(26),p(27),p(28),p(29),p(30),p(31)] as V2[];
    shell(k,west,.02,8.01);
    shell(k,[[481.04,763.09],[499.36,763.09],p(11),[499.40,772.04],[496.73,772.04],p(14),p(15),p(16),p(17),p(18),p(19),p(20),p(21),p(22),[481.06,777.94]],.025,3.39,base);
    shell(k,[[481.08,769.4],p(12),p(13),p(14),p(15),p(16),p(17),p(18),p(19),p(20),p(21),p(22),[481.08,777.91]],3.41,8.01);
    shell(k,[[473.10,763.34],[477.90,763.34],[477.90,780.49],[473.10,780.49]],8.03,11.14);
    shell(k,[[482.86,773.75],[489.35,773.75],[489.35,780.67],[482.86,780.67]],8.04,9.41);
    northFront(k);parking(k);rear(k);
  }
};export default model;
