import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Kit,Frame,V2} from '../kit/kit';

const brick='brick:#a28c73,#8c7a66', charcoal='longBrick:#535a5d,#575e61';
const concrete='concrete:#c9c8be', trim='paint:#aeb7ba',roof='concrete:#74787a';
const glass='glass:#566a74',green='copper:#679588';
const dialog='https://dialogdesign.ca/wp-content/uploads/projects/Ramsay-Wright-Image3-2600x1734.jpg';
const hrc='https://images.squarespace-cdn.com/content/v1/5685cc770ab377ae44d74ccc/1592576381711-57GKNWC267BN3XUE26VP/Abaco-Glass-Ramsay-Wright-Labs-Reno-3.jpg';
const huron='https://commons.wikimedia.org/wiki/File:Ramsay_Wright_Laboratories.JPG';
function skin(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=0){
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function lights(k:Kit,f:Frame,t:number,y:number,w:number,h:number,cols:number,z=.03,rows=1){
  k.window(f,t,y,w,h,{glass,frame:trim,panes:[cols,rows],surround:trim,sw:.06,sill:'',z});
}
function range(k:Kit,f:Frame,height:number,bays:number,columns:number,doorBay=-1){
  const pitch=f.len/bays, belt=7.55;
  skin(k,f,0,belt,f.len,height-belt,brick);
  for(let bay=0;bay<bays;bay++){
    const t=bay*pitch,depth=bay===doorBay?-1.32:-.30;
    skin(k,f,t,.02,pitch,7.51,charcoal,depth);
    lights(k,f,t+.27,5.95,pitch-.54,1.40,4,depth+.03);
    if(bay!==doorBay)lights(k,f,t+.28,1.16,pitch-.56,2.52,4,depth+.035,2);
    k.boxF(f,t+.015,.04,.35,7.50,-1.33,.12,concrete);
  }
  k.boxF(f,f.len-.29,.05,.28,7.48,-1.30,.115,concrete);
  k.boxF(f,0,7.55,f.len,.16,-1.35,.10,concrete);
  for(let row=0;row<4;row++)for(let i=0;i<columns;i++){
    const spacing=f.len/columns,top=9.28+row*(height-11.45)/3;
    lights(k,f,(i+.19)*spacing,top,spacing*.60,1.57,1);
  }
  k.boxF(f,-.07,height+.015,f.len+.14,.20,-.60,.33,'paint:#4f5555');
}
function rail(k:Kit,f:Frame,t:number,d0:number,d1:number,y0:number,y1:number){
  for(const [d,y] of [[d0,y0],[d1,y1]])k.boxF(f,t,y,.045,.95,d,d+.045,trim);
  k.face([k.at(f,t,y0+.90,d0),k.at(f,t,y1+.90,d1),k.at(f,t,y1+.96,d1),k.at(f,t,y0+.96,d0)],trim);
}
function entry(k:Kit,f:Frame,start:number,width:number,level:number,back:number){
  lights(k,f,start+.12,level,width-.24,2.34,4,back+.045);
  lights(k,f,start+.13,level+2.42,width-.26,.49,4,back+.048);
  k.boxF(f,start-.12,level+3.00,width+.24,.22,back+.02,1.37,'metal:#90999b');
  for(const x of [start+.10,start+width-.18]) k.boxF(f,x,level+.045,.09,2.93,1.15,1.26,trim);
  k.boxF(f,start-.54,.025,width+1.08,level-.026,back-.01,1.62,concrete);
  const count=6;
  for(let i=0;i<count;i++) k.boxF(f,start-.77,.012,width+1.54,(count-i)*level/(count+1),1.65+i*.31,1.94+i*.31,concrete);
  for(const x of [start-.39,start+width/2,start+width+.38])rail(k,f,x,1.55,3.38,level,.22);
}
function ramp(k:Kit,f:Frame,t:number){
  const a=t,b=t+10.65,near=1.84,far=3.55;
  k.face([k.at(f,a,1.08,near),k.at(f,b,.12,near),k.at(f,b,.12,far),k.at(f,a,1.08,far)],concrete,new Vector3(0,1,0));
  for(const d of [near,far]){
    k.face([k.at(f,a,1.96,d),k.at(f,b,1.0,d),k.at(f,b,1.06,d),k.at(f,a,2.02,d)],trim);
    for(let i=0;i<=28;i++)k.boxF(f,a+(b-a)*i/28,1.08-.96*i/28,.033,.92,d,d+.032,trim);
  }
}
const north: V2=[590.16,893.40],turn:V2=[590.05,881.76],joint:V2=[648.41,892.96];
const ne:V2=[679.48,892.95],se:V2=[679.71,913.45],linkA:V2=[656.82,884.74],linkB:V2=[656.90,893.12];
const sw:V2=[570.35,919.36],nw:V2=[570,881.91];
function auditorium(k:Kit,outline:V2[]){
  const top=6.21;
  k.prism(outline,.015,top,brick,roof);
  const cap=outline.map(([x,z]):V2=>[659+(x-659)*.946,869.5+(z-869.5)*.935]);
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length,a=outline[i],b=outline[j],f=k.edge(...a,...b);
    skin(k,f,0,.045,f.len,1.06,concrete,.021);
    skin(k,f,0,top-.52,f.len,.49,'paint:#cacbc4',.036);
    const p=(xy:V2,y:number)=>new Vector3(xy[0],y,xy[1]);
    k.quad(p(a,top+.016),p(b,top+.016),p(cap[j],top+1.85),p(cap[i],top+1.85),green,f.n);
    if(Math.min(a[0],b[0])>668){
      for(let t=.18;t<f.len;t+=2.5)k.boxF(f,t,1.17,.11,4.4,-.04,.11,brick);
    }
  }
  k.face(cap.map(([x,z])=>new Vector3(x,top+1.86,z)),green,new Vector3(0,1,0));
}
const model:BuildingModel={
  name:'Ramsay Wright Building',overlay:false,
  facades:[
    {label:'Harbord plaza and entry',a:north,b:joint,photos:2},
    {label:'Plaza cross-wing return',a:turn,b:north,photos:2},
    {label:'St. George tall end',a:ne,b:se,photos:2},
    {label:'North return of street bar',a:linkB,b:ne,photos:1},
    {label:'Recessed east entrance link',a:linkA,b:linkB,photos:2},
    {label:'Auditorium east wall',a:[675.34,860.21],b:[675.55,880.05],photos:1},
    {label:'Huron cross-wing',a:nw,b:sw,photos:1},
    {label:'Blind south shoulder',a:sw,b:[590.22,919.32],photos:1}
  ],
  views:[
    {label:'DIALOG renewed Harbord landing',cam:[601.1,1.7,870.7],look:[601.8,7.52,893.4],fov:69,imageSize:[1000,667],ref:dialog},
    {label:'HRCx east end, auditorium and recessed link',cam:[699.4,1.67,888.2],look:[675,10.6,885.6],fov:96,imageSize:[940,627],ref:hrc},
    {label:'SimonP Huron southwest approach',cam:[549,1.66,941],look:[571,12.30,907.2],fov:70,imageSize:[960,720],ref:huron}
  ],
  build(k,{parts}){
    const inner=parts.find(p=>p.h===21.87)!;
    const coords=inner.r[0],point=(i:number):V2=>[coords[i*2],coords[i*2+1]];
    auditorium(k,Array.from({length:20},(_,i)=>point(i+6)));
    const high=22.43,westH=25.55;
    const plaza=k.edge(...north,...joint,[0,-1]);range(k,plaza,high,9,32,1);
    entry(k,plaza,6.94,5.25,1.04,-1.32);
    // DIALOG's Harbord landing photo shows pale stiles and a broad middle rail on the glazed leaves.
    const doorStart = 7.06, doorWidth = 5.01, leafWidth = doorWidth / 4;
    for (let leaf = 0; leaf < 4; leaf++) {
      const x = doorStart + leaf * leafWidth;
      k.boxF(plaza, x + .02, 1.06, .075, 2.29, -1.115, -1.07, trim);
      k.boxF(plaza, x + leafWidth - .095, 1.06, .075, 2.29, -1.115, -1.07, trim);
      k.boxF(plaza, x + .098, 2.07, leafWidth - .196, .18, -1.115, -1.06, trim);
      k.boxF(plaza, x + .098, 1.08, leafWidth - .196, .10, -1.115, -1.065, trim);
    }
    ramp(k,plaza,13.13);
    const side=k.edge(...turn,...north,[1,0]);range(k,side,westH,2,6);
    const west=k.edge(...nw,...sw,[-1,0]);range(k,west,westH,6,23);
    const shoulder=k.edge(...sw,590.22,919.32,[0,1]);skin(k,shoulder,0,.02,shoulder.len,westH-.02,brick);
    const cross=parts.find(p=>p.h===25.55)!.r[0];
    for(let i=1;i<cross.length/2-1;i++){
      const j=i*2,a:V2=[cross[j],cross[j+1]],b:V2=[cross[j+2],cross[j+3]];
      if(a[1]>919 || b[1]>919 || (a[0]===turn[0]&&a[1]===turn[1]))continue;
      const f=k.edge(...a,...b);skin(k,f,0,.04,f.len,westH-.04,brick);
    }
    const east=k.edge(...ne,...se,[1,0]),middle=east.len/2;
    for(const [t,w] of [[0,middle-1.14],[middle+1.13,middle-1.13]]){
      skin(k,east,t,.03,w,high-.03,brick);skin(k,east,t,.04,w,.75,concrete,.01);
    }
    for(const t of [middle-1.19,middle+1.12])k.boxF(east,t,.03,.07,high-.03,-1.10,.045,brick);
    skin(k,east,middle-1.13,.03,2.25,high-.03,'paint:#665941',-1.12);
    for(let y=.5;y<high-1;y+=3.74)lights(k,east,middle-1.08,y,2.11,2.99,2,-1.05);
    k.boxF(east,-.13,high+.022,east.len+.26,.20,-1.3,.43,'paint:#4f5555');
    range(k,k.edge(...linkB,...ne,[0,-1]),high,4,13);
    const link=k.edge(...linkA,...linkB,[1,0]);
    skin(k,link,0,.02,link.len,5.60,charcoal,-.25);
    lights(k,link,.06,1.05,link.len-.12,4.28,7,-.21,2);
    entry(k,link,2.18,4.04,.96,-.06);
    k.boxF(link,0,5.64,link.len,.23,-8.48,.65,concrete);
    const south=k.edge(...se,590.17,914.12,[0,1]);skin(k,south,0,.02,south.len,high-.02,brick);
    const flat=(poly:V2[],y:number)=>k.face(poly.map(([x,z])=>new Vector3(x,y,z)),roof,new Vector3(0,1,0));
    flat([[578.65,893.56],ne,se,[579.18,913.84]],high+.011);
    const neck=k.edge(...joint,...linkB,[0,-1]);
    skin(k,neck,0,5.89,neck.len,high-5.89,brick);
    const linkWest=k.edge(648.35,886.15,...joint,[-1,0]);
    skin(k,linkWest,0,.04,linkWest.len,5.59,charcoal);
    const transition=k.edge(643.26,882.96,648.35,886.15,[-1,0]);
    skin(k,transition,0,.04,transition.len,5.60,brick);
    flat([[643.26,882.96],[656.82,884.74],linkB,joint,[648.35,886.15]],5.91);
    flat(Array.from({length:cross.length/2},(_,i):V2=>[cross[i*2],cross[i*2+1]]),westH+.013);
    const tower=parts.find(p=>p.h===35.24)!.r[0];
    k.prism(Array.from({length:tower.length/2},(_,i):V2=>[tower[i*2],tower[i*2+1]]),high+.025,35.24,brick,roof);
  }
};
export default model;
