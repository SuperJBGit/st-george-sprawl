import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';

const brick='brick:#be694b,#a47460', sandstone='ashlar:#b39a87,#988474';
const base='rubble:#ac9684,#867668', terra='brick:#b97855,#a46d52';
const wood='paint:#49413e', slate='slate:#575a61', tile='shingle:#a9594c';
const glass='glass:#545c5f';
const v=(x:number,y:number,z:number)=>new Vector3(x,y,z);
function wall(k:Kit,f:Frame,x:number,y:number,w:number,h:number,mat:string,d=0){
  k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
}
function sash(k:Kit,f:Frame,x:number,y:number,w:number,h:number,cols=1){
  k.window(f,x,y,w,h,{glass,frame:wood,panes:[cols,2],surround:wood,sw:.064,sill:sandstone});
}
function bay(k:Kit,f:Frame,start:number,width:number,top:number,divided=false){
  const corners=[[start,.02],[start+.65,.86],[start+width-.65,.86],[start+width,.02]];
  for(let i=1;i<corners.length;i++){
    const a=k.at(f,corners[i-1][0],0,corners[i-1][1]), b=k.at(f,corners[i][0],0,corners[i][1]);
    const n=f.n.clone().addScaledVector(f.u,i===1?-1:i===3?1:0);
    const edge=k.edge(a.x,a.z,b.x,b.z,[n.x,n.z]);
    wall(k,edge,0,.03,edge.len,top,brick);
    wall(k,edge,0,.05,edge.len,1.16,base,.014);
    for(const y of [1.28,4.7,5.55,8.55]) wall(k,edge,0,y,edge.len,.23,sandstone,.03);
    for(const y of [1.74,5.9]) {
      if(divided && i===2){
        const w=(edge.len-.66)/3;
        for(let j=0;j<3;j++) sash(k,edge,.15+j*(w+.18),y,w,2.58);
      } else sash(k,edge,.13,y,edge.len-.26,2.58);
    }
    wall(k,edge,.12,4.99,edge.len-.24,.48,terra,.06);
  }
  k.face(corners.map(([t,d])=>k.at(f,t,top+.015,d)),slate,v(0,1,0));
}
function portal(k:Kit,f:Frame){
  const mid=2.14,r=1.32,spring=3.23,back=-2.26;
  const arc=(a:number,rad:number,d:number)=>k.at(f,mid+rad*Math.cos(a),spring+rad*Math.sin(a),d);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
    k.quad(arc(a,r,.19),arc(a,r+.38,.19),arc(b,r+.38,.19),arc(b,r,.19),i%3===0?base:sandstone,f.n);
    k.quad(arc(a,r,.19),arc(b,r,.19),arc(b,r,back),arc(a,r,back),sandstone);
    k.quad(arc(a,r+.38,0),arc(b,r+.38,0),k.at(f,mid+(r+.38)*Math.cos(b),5.66),k.at(f,mid+(r+.38)*Math.cos(a),5.66),brick,f.n);
  }
  for(const sign of [-1,1]){
    const jamb=mid+sign*r;
    k.boxF(f,jamb+(sign<0?-.44:0),.02,.44,spring-.02,back,.01,brick);
    for(const dz of [.14,-.38]){
      const p=k.at(f,jamb+sign*.19,0,dz);
      k.ngon(p.x,p.z,.205,1.08,3.11,sandstone,14);
      k.ngon(p.x,p.z,.25,3.12,3.28,base,14);
    }
  }
  wall(k,f,.42,.08,3.44,5.55,brick,back);
  k.window(f,mid-.70,1.08,1.4,2.45,{z:back,glass:'paint:#392e29',surround:wood,sw:.12});
  k.boxF(f,mid-r,1.02,2*r,.045,back+.015,.015,terra);
  for(let i=0;i<6;i++) k.boxF(f,mid-1.53,.015,3.06,(i+1)*.168,1.51-i*.29,1.79-i*.29,terra);
  const railT=mid+1.37;
  for(const d of [.17,1.53]){
    const bottom=1.0-d*.50;
    k.boxF(f,railT,bottom,.043,.84,d,d+.045,wood);
  }
  k.face([k.at(f,railT,1.8,.17),k.at(f,railT,1.12,1.57),k.at(f,railT,1.17,1.57),k.at(f,railT,1.85,.17)],wood);
}
function turret(k:Kit,x:number,z:number,r:number,open:boolean){
  const h=open?9.38:12.85,segments=32;
  k.ngon(x,z,r,0,h,brick,segments,slate);
  for(const [y,height,extra,mat] of [[.02,1.28,.04,base],[4.6,.25,.07,sandstone],[8.25,.24,.075,sandstone],[h-.55,.49,.09,terra]] as const)
    k.ngon(x,z,r+extra,y,y+height,mat,segments);
  if(!open) {
    k.ngon(x,z,r+.027,1.32,4.54,base,segments);
    for(const y of [4.93,8.54,12.20])k.ngon(x,z,r+.035,y,y+.49,'shingle:#b7654c',segments);
  }
  for(const angle of (open?[.3,1.23,2.10]:[.95,1.96,2.96,4.06])){
    const normal:V2=[Math.cos(angle),Math.sin(angle)],tx=-normal[1],tz=normal[0];
    const cx=x+r*normal[0],cz=z+r*normal[1];
    const f=k.edge(cx-tx*.65,cz-tz*.65,cx+tx*.65,cz+tz*.65,normal);
    for(const y of (open?[5.52]:[1.70,5.45,9.0])) sash(k,f,.06,y,1.17,2.45);
  }
  const crown=open?11.78:h+.06;
  if(open){
    k.ngon(x,z,r+.12,h+.02,h+.25,wood,segments);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      k.ngon(x+(r-.22)*Math.cos(a),z+(r-.22)*Math.sin(a),.093,h+.26,crown,wood,8);
    }
  }
  k.ngon(x,z,r+.17,crown+.015,crown+.21,wood,segments);
  if(open) k.dome(x,z,r+.20,crown+.23,2.45,tile,32,8);
  else k.cone(x,z,r+.23,crown+.22,16.7,tile,32);
  const tip=open?crown+2.53:16.45;
  k.cone(x,z,.29,tip,tip+.77,'copper:#78a99d',16);
}
function veranda(k:Kit){
  const f=k.edge(742.35,787.70,742.38,791.22,[1,0]);
  for(const y of [1.1,5.0,8.65]){
    k.boxF(f,0,y,f.len,.22,-2.64,.11,wood);
    if(y>8)continue;
    for(const t of [.12,1.72,3.31]) k.boxF(f,t,y+.23,.13,3.39,-.09,.045,wood);
    k.boxF(f,0,y+1.05,f.len,.12,-.05,.085,wood);
    for(let t=.29;t<f.len-.12;t+=.17) k.boxF(f,t,y+.24,.043,.80,-.014,.035,wood);
  }
  wall(k,f,0,1.11,f.len,7.54,brick,-2.67);
}
function chimneys(k:Kit){
  for(const [x,z,bottom,top] of [[723.9,790.4,9.8,15.48],[734.6,790.8,9.8,14.96],[738.9,797.7,5.88,15.54]]){
    const f=k.edge(x,z,x+.87,z,[0,1]);
    k.boxF(f,0,bottom,.87,top-bottom,-.91,0,brick);
    for(const y of [top-1.81,top-.32]) k.boxF(f,-.06,y,.99,.19,-.97,.08,terra);
  }
}
const model:BuildingModel={
  name:'Newman Centre',overlay:false,
  facades:[
    {label:'St. George arched porch and canted bay',a:[717.74,780.12],b:[717.77,789.35],photos:2},
    {label:'Hoskin gabled bay',a:[725.73,795.97],b:[730.79,796.02],photos:2},
    {label:'Ballroom east cheek',a:[739.35,798.83],b:[739.47,801.23],photos:2},
    {label:'Church-side east return',a:[749.03,787.70],b:[749.00,783.9],photos:1}
  ],
  views:[
    {label:'Thomas1313 west doorway',cam:[707.4,1.65,780.1],look:[718,4.15,784.8],fov:67,imageSize:[1000,667],ref:'door.jpg'},
    {label:'abdallahh leaf-off Hoskin elevation',cam:[726.3,1.70,822.4],look:[730.0,7.85,792.0],fov:64,imageSize:[1000,664],ref:'hoskin.jpg'},
    {label:'OHT west gable and turret',cam:[695,1.65,785.4],look:[719,7.7,785.5],fov:60,imageSize:[900,578],ref:'https://acotoronto.ca/images/buildings/Large/BC1l6IQIV1.jpg'},
    {label:'Krawczyk ballroom and church-side veranda',cam:[752.6,1.67,815.7],look:[738.4,7.66,790.9],fov:66,imageSize:[900,550],ref:'https://acotoronto.ca/images/buildings/Large/gkmwAReZPo.jpg'},
    {label:'Arban elevated gap at Rotman',cam:[696,19,751],look:[722,11.5,754],fov:103,imageSize:[650,433],ref:'https://www.architecturalrecord.com/ext/resources/archives/features/GDGB/2014/images/Joseph-L-Rotman-School-of-Management-KPMB-Architects-1.webp'},
    {label:'GoginkLobabi south ballroom',cam:[742,1.7,819],look:[733.1,6.58,793],fov:67,imageSize:[960,539],ref:'south-2017.jpg'},
    {label:'Pjposullivan church-side reverse',cam:[754.1,1.68,810.8],look:[754.5,5.85,790.5],fov:83,imageSize:[960,720],ref:'church-2015.jpg'},
    {label:'Good Old Pete southwest turret',cam:[716.8,1.65,802.5],look:[723.6,7.64,793.4],fov:82,imageSize:[960,720],ref:'southwest-2023.jpg'}
  ],
  build(k,{parts}){
    const ring=parts[0].r[0],p=(i:number):V2=>[ring[i*2],ring[i*2+1]];
    const main=[p(0),p(1),p(2),p(3),[739.18,787.74],[739.08,795.7],p(35),p(36),p(37),p(38),p(56),p(57),p(58),p(59),p(60),p(61),p(62),p(63),p(64)] as V2[];
    for(let i=0;i<main.length;i++){
      const a=main[i],b=main[(i+1)%main.length],f=k.edge(...a,...b);
      if(a[0]===p(58)[0]&&a[1]===p(58)[1]) continue;
      wall(k,f,0,0,f.len,9.04,brick);
      wall(k,f,0,.02,f.len,1.19,base,.019);
      if(Math.min(a[1],b[1])>793.9)for(const y of [1.32,4.61,5.5,8.47])wall(k,f,0,y,f.len,.17,sandstone,.032);
    }
    k.face(main.map(([x,z])=>v(x,9.045,z)),slate,v(0,1,0));
    k.gable({cx:733.46,cz:783.08,w:31.08,d:9.43},9.08,13.91,slate,terra);
    k.gable({cx:728.48,cz:791.24,w:9.62,d:6.85,rot:Math.PI/2},9.09,13.64,slate,terra);
    const west=k.edge(...p(59),...p(58),[-1,0]);
    wall(k,west,0,.02,.44,9.03,brick);
    wall(k,west,3.84,.02,west.len-3.84,9.03,brick);
    wall(k,west,.44,5.66,3.40,3.39,brick);
    sash(k,west,1.38,6.19,1.49,2.29);
    // Shadowed attic loggia below the street gable. The rear sash is behind two timber posts.
    wall(k,west,.48,9.29,5.23,1.56,wood,.34);
    k.window(west,2.10,9.49,1.87,1.09,{z:.36,glass,frame:wood,panes:[2,1]});
    k.boxF(west,.44,9.12,5.34,.18,.35,.83,terra);
    for(const t of [1.17,4.93])k.boxF(west,t,9.31,.15,1.58,.66,.82,wood);
    k.boxF(west,.48,10.91,5.23,.16,.34,.85,wood);
    k.hip({cx:725.8,cz:788.5,w:13.7,d:11.1},9.20,13.20,slate,.15);
    portal(k,west);bay(k,west,4.32,4.58,8.99);
    const south=k.edge(...p(36),...p(35),[0,1]);
    bay(k,south,.17,4.72,9.06,true);
    // The straight gable end is slightly ahead of the angled survey wall below.
    // Place the three attic lights on that face so its brick cannot cross the glazing.
    const attic = k.edge(725.73,791.24+9.62/2,730.79,791.24+9.62/2,[0,1]);
    sash(k,attic,1.52,10.12,2.48,1.00,3);
    const lower=k.edge(...p(38),...p(37),[0,1]);
    sash(k,lower,1.16,5.73,1.14,1.79);
    k.boxF(lower,.97,1.48,1.48,2.71,.015,.13,terra);
    const east=k.edge(...p(1),...p(2),[1,0]);
    k.boxF(east,4.62,5.48,3.74,3.48,-.02,.46,wood);
    k.window(east,4.82,5.85,3.31,2.54,{z:.47,glass,frame:wood,panes:[3,2],surround:wood,sw:.07});
    sash(k,east,4.26,10.05,1.6,1.33,2);
    const cheek=k.edge(...p(3),...p(2),[0,1]);
    for(const t of [.91,3.89])for(const y of [2.8,6.53])sash(k,cheek,t,y,1.02,.94);
    const ballroom=[p(18),...Array.from({length:17},(_,i)=>p(i+19)),[730.80,795.61]] as V2[];
    k.prism(ballroom,.01,5.89,brick,slate);
    for(let i=0;i<ballroom.length-1;i++){
      const a=ballroom[i],b=ballroom[i+1],f=k.edge(...a,...b);
      wall(k,f,0,.055,f.len,1.0,base,.018);
      for(const y of [5.23,5.73])wall(k,f,0,y,f.len,.13,wood,.03);
      if(i>=6 && i<=14) {
        wall(k,f,-.02,2.60,f.len+.04,.16,sandstone,.057);
        wall(k,f,-.02,4.37,f.len+.04,.19,sandstone,.058);
        if(i%2===0)sash(k,f,.045,2.82,Math.max(.32,f.len-.09),1.48);
        else wall(k,f,.01,2.82,f.len-.02,1.48,sandstone,.033);
      }
      if(f.len>2.15 && i<16)sash(k,f,.55,2.76,Math.min(1.35,f.len-.8),1.52);
    }
    turret(k,719.88,793.55,2.36,false);turret(k,739.42,793.23,2.21,true);
    const basement=k.edge(732.83,802.26,735.46,802.24,[0,1]);
    sash(k,basement,.54,.20,1.43,.64,4);
    const lowWest=k.edge(...p(34),...p(35),[-1,0]);
    for(const t of [1.45,2.34,3.23])sash(k,lowWest,t,2.82,.69,1.48);
    veranda(k);chimneys(k);
  }
};
export default model;
