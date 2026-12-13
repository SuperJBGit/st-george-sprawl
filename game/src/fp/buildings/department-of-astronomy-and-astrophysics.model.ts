import type { BuildingModel, View } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';

const brick = 'brick:#966d60,#ac9484';
const stone = 'ashlar:#c9bfab';
const glass = 'paint:#464e4c';
const sash = 'paint:#a99f8e';
const iron = 'paint:#303232';
const coping = 'paint:#52605a';
const panel = 'paint:#c4c1ad';
const dark = 'paint:#343734';

interface Wall {label:string; a:V2; b:V2; out:V2; photos:number}
const wall = (label:string,a:V2,b:V2,out:V2,photos:number):Wall => ({label,a,b,out,photos});
const eastBlank = wall('St. George south brick field',[686.1,1220.49],[686.1,1212.74],[1,0],2);
const eastDoor = wall('St. George entrance projection',[686.59,1212.74],[686.6,1206.12],[1,0],2);
const eastBank = wall('St. George north sash bank',[685.56,1206.11],[685.58,1188.09],[1,0],2);
const stair = wall('Ursula Franklin stair light',[648.56,1221.6],[652.88,1221.62],[0,1],2);
const southDoor = wall('Ursula Franklin canopy and door',[652.88,1222.61],[656.55,1222.61],[0,1],2);
const southBank = wall('Ursula Franklin tall sash bank',[656.69,1220.98],[677.74,1221.04],[0,1],2);
const southEnd = wall('Ursula Franklin east step',[677.74,1220.47],[681.05,1220.48],[0,1],1);
const west = wall('Lot B brick wall and service landing',[635.45,1190.74],[635.43,1216.48],[-1,0],2);
const southwest = wall('Lot B south corner sash',[635.43,1216.48],[643.65,1216.50],[0,1],1);
const faces = [eastBlank,eastDoor,eastBank,stair,southDoor,southBank,southEnd,west,southwest];

function surface(k:Kit,w:Wall,height:number,roof=true) {
  const f=k.edge(...w.a,...w.b,w.out);
  f.o.copy(k.at(f,0,0,.17));
  k.boxF(f,0,.035,f.len,height-.035,-.17,0,brick);
  if(roof && height>11.5 && w.label) {
    // Flashing closes the photographed parapet against the lower City roof.
    k.quad(k.at(f,0,height,-.30),k.at(f,f.len,height,-.30),
      k.at(f,f.len,10.64,-1.05),k.at(f,0,10.64,-1.05),coping);
  }
  if(roof) k.boxF(f,-.025,height,f.len+.05,.17,-.32,.10,coping);
  return f;
}
function low(k:Kit,f:Frame,c:number,width:number) {
  k.window(f,c-width/2,.48,width,1.52,{glass,frame:sash,panes:[2,2],surround:stone,sw:.085,sill:stone});
}
function tall(k:Kit,f:Frame,c:number,width:number,top:number,insert=false) {
  k.window(f,c-width/2,3.27,width,top-3.27,{glass,frame:sash,panes:[2,6],surround:stone,sw:.11,sill:stone});
  k.boxF(f,c-width/2+.04,5.83,width-.08,1.10,.094,.136,panel);
  if(insert) k.boxF(f,c-width*.43,6.02,width*.48,.53,.14,.36,'metal:#807e6c');
}
function belt(k:Kit,f:Frame) {
  k.boxF(f,0,2.64,f.len,.19,.012,.115,stone);
}
function doors(k:Kit,f:Frame,c:number,width:number,head:number) {
  k.window(f,c-width/2,.10,width,head-.10,{glass:'paint:#252a29',frame:iron,panes:[2,1],surround:dark,sw:.15,proj:.27,sill:''});
  k.boxF(f,c-width/2,head-.47,width,.075,.096,.132,iron);
  for(const side of [-1,1]) k.boxF(f,c+side*.17-.022,.91,.044,.37,.138,.21,sash);
}
function street(k:Kit) {
  const blank=surface(k,eastBlank,12.32);
  belt(k,blank);
  for(const c of [2.34,6.04]) low(k,blank,c,1.32);
  const e=surface(k,eastDoor,12.32);
  const c=2.84;
  doors(k,e,c,1.55,2.69);
  k.window(e,c-.70,2.96,1.4,8.11,{glass,frame:sash,panes:[2,5],surround:stone,sw:.20,proj:.24});
  k.boxF(e,c+1.25,1.72,.50,.59,.03,.085,'paint:#354f71');
  const bank=surface(k,eastBank,12.32);
  belt(k,bank);
  for(const z of [1205.25,1202.5,1199.9,1197.2,1194.4,1191.6,1188.95]) {
    const center=1206.11-z;
    tall(k,bank,center,1.40,11.14);
    low(k,bank,center,1.23);
  }
  // Narrow projection cheeks follow the surveyed changes in wall plane.
  surface(k,wall('',[686.10,1212.74],[686.59,1212.74],[0,1],0),12.31);
  surface(k,wall('',[686.60,1206.12],[685.56,1206.11],[0,-1],0),12.31);
}
type Opening={t:number;y:number;w:number;h:number};
function fittedFace(k:Kit,w:Wall,height:number,holes:Opening[]){
  const f=k.edge(...w.a,...w.b,w.out);
  f.o.copy(k.at(f,0,0,.25));
  // The deepest sill stays in front of this City part's mitred wall plane.
  k.face([[0,.035],[f.len,.035],[f.len,height],[0,height]].map(([t,y])=>k.at(f,t,y)),brick,f.n,
    holes.map(o=>k.outline(o.t,o.y,o.w,o.h).map(([t,y])=>k.at(f,t,y))));
  k.boxF(f,-.025,height,f.len+.05,.14,-.29,.065,coping);
  return f;
}
function lineOpening(k:Kit,f:Frame,o:Opening,depth:number,mat:string){
  const loop=k.outline(o.t,o.y,o.w,o.h);
  // The projecting sill or deck closes the bottom edge.
  for(let i=1;i<4;i++){
    const [a,b]=loop[i],[c,d]=loop[(i+1)%4];
    k.quad(k.at(f,a,b,.004),k.at(f,c,d,.004),k.at(f,c,d,-depth),k.at(f,a,b,-depth),mat);
  }
}
function fittedSash(k:Kit,f:Frame,o:Opening,depth:number,rows:number,cols=1){
  lineOpening(k,f,o,depth,stone);
  k.window(f,o.t,o.y,o.w,o.h,{glass:'glass:#414a46',frame:sash,panes:[cols,rows],z:-depth-.05});
  k.boxF(f,o.t-.065,o.y-.12,o.w+.13,.115,-depth,.095,stone);
  for(const t of [o.t-.070,o.t+o.w]) k.boxF(f,t,o.y,.070,o.h,0,.044,stone);
  k.boxF(f,o.t-.07,o.y+o.h,o.w+.14,.085,0,.045,stone);
}
function publicEntrance(k:Kit) {
  const s=surface(k,stair,10.52);
  k.window(s,1.10,1.63,2.14,6.39,{glass,frame:sash,panes:[3,5],surround:stone,sw:.14});
  k.boxF(s,1.04,.41,2.26,1.12,.025,.16,panel);
  for(const t of [1.14,1.88,2.62]) {
    k.boxF(s,t,8.60,.60,.74,.015,.092,dark);
    for(let j=0;j<6;j++) k.boxF(s,t+.03,8.66+j*.105,.54,.033,.096,.125,coping);
  }
  const d=surface(k,southDoor,10.52);
  // The lower projecting block terminates below the main roof behind it.
  // Follow both returns back to the upper brick plane over the doorway.
  surface(k,wall('',[652.88,1221.62],[652.88,1222.61],[-1,0],0),10.52,false);
  surface(k,wall('',[656.55,1222.61],[656.55,1220.98],[1,0],0),10.52,false);
  const upper=k.edge(652.26,1220.87,656.69,1220.98,[0,1]);
  k.boxF(upper,0,10.51,upper.len,1.82,-.42,.16,brick);
  k.boxF(upper,0,12.33,upper.len,.17,-.42,.20,coping);
  k.boxF(d,0,10.515,d.len,.02,-1.65,-.31,coping);
  const center=1.58;
  doors(k,d,center,1.76,2.59);
  k.boxF(d,-.13,2.94,3.94,.21,-.22,1.48,coping);
  for(const t of [.025,3.26]) k.boxF(d,t,.055,.31,2.882,1.00,1.34,stone);
  k.boxF(d,.035,.048,3.60,.05,.03,1.56,stone);
  // Opening intersections from the 2018 oblique, on the registered south face.
  const jambs=[[658.30,659.47],[659.96,660.98],[661.52,662.54],[663.14,664.16],
    [664.69,665.67],[666.33,667.41],[668.22,669.25],[669.88,670.92],
    [671.61,672.63],[673.39,674.40],[675.10,676.08]];
  const upperLights=jambs.map(([a,b])=>({t:a-southBank.a[0],w:b-a,y:3.58,h:7.59}));
  const lowLights=[658.38,661.55,664.76,668.23,671.55,674.94].map(x=>({t:x-southBank.a[0],w:.97,y:.56,h:1.47}));
  const b=fittedFace(k,southBank,12.33,[...upperLights,...lowLights]);
  belt(k,b);
  upperLights.forEach((o,i)=>{
    fittedSash(k,b,o,.135,7);
    k.boxF(b,o.t+.024,6.38,o.w-.048,1.46,-.119,-.089,panel);
    if(i===0||i===1||i===3||i===7){
      const y=i===0?6.14:10.62;
      k.boxF(b,o.t+.055,y,o.w*.57,.43,-.074,.23,'metal:#8f9893');
      k.boxF(b,o.t+.10,y+.06,o.w*.45,.29,.232,.247,'paint:#535c5b');
    }
  });
  lowLights.forEach(o=>fittedSash(k,b,o,.11,2));
  const end=surface(k,southEnd,10.60,false);
  belt(k,end);
  tall(k,end,1.6,1.50,9.87);
  surface(k,wall('',[648.56,1216.51],[648.56,1221.60],[-1,0],0),10.52,false);
}
function service(k:Kit) {
  const door:Opening={t:3.02,y:4.10,w:.61,h:2.22};
  const vents=[.72,2.67,4.57,6.68,8.84,11.09,13.32,15.62,17.97,20.46,22.89,24.35]
    .map(t=>({t,y:1.18,w:.72,h:1.27}));
  const w=fittedFace(k,west,9.58,[door,...vents]);
  belt(k,w);
  for(const o of vents){
    lineOpening(k,w,o,.12,brick);
    k.boxF(w,o.t,o.y,o.w,o.h,-.15,-.12,'brick:#876759,#968070');
    k.boxF(w,o.t-.052,o.y-.089,o.w+.104,.087,-.13,.052,stone);
  }
  lineOpening(k,w,door,.10,brick);
  k.boxF(w,door.t,door.y,door.w,door.h,-.12,-.10,'paint:#cdc8bb');
  k.boxF(w,door.t-.065,door.y+door.h,door.w+.13,.135,-.07,.078,stone);
  k.boxF(w,door.t+.09,door.y+.97,.08,.036,-.095,-.045,iron);
  k.boxF(w,door.t-.48,6.57,.18,.25,.015,.18,'paint:#65665e');
  // Both photos identify the deck above the west belt. Ends and stand-off are estimates.
  const start=.22,end=3.73,deck=4.10;
  k.boxF(w,start,deck-.16,end-start,.16,-.045,1.055,iron);
  for(let i=0;i<4;i++){
    const t=start+.035+i*(end-start-.11)/3;
    k.boxF(w,t,deck,.04,1.00,.994,1.045,iron);
  }
  for(const y of [deck+.48,deck+.97]){
    k.boxF(w,start,y,end-start,.050,1.01,1.06,iron);
    for(const t of [start,end-.05])k.boxF(w,t,y,.042,.050,.025,1.004,iron);
  }
  for(const t of [start+.13,start+1.12,start+2.17,end-.17]){
    k.boxF(w,t,2.83,.078,1.09,-.06,.071,iron);
    const b=k.edge(k.at(w,t,0,.04).x,k.at(w,t,0,.04).z,k.at(w,t,0,1.03).x,k.at(w,t,0,1.03).z);
    for(const d of [-.035,.035])k.quad(k.at(b,0,2.85,d),k.at(b,b.len,3.85,d),k.at(b,b.len,3.98,d),k.at(b,0,2.98,d),iron);
  }
  // The first complete light and part of the next are on the south face, east of the quoin.
  const lights=[{t:4.04,y:4.81,w:1.12,h:2.98},{t:6.75,y:4.72,w:1.07,h:2.91}];
  const r=fittedFace(k,southwest,9.58,lights);belt(k,r);
  lights.forEach((o,i)=>{
    fittedSash(k,r,o,.14,5,2);
    k.boxF(r,o.t-.035,o.y-1.11,o.w+.07,.99,-.015,.049,'paint:#948c7d');
    k.boxF(r,o.t-.07,o.y-1.19,o.w+.14,.074,-.014,.095,stone);
    if(i===1)k.boxF(r,o.t+.44,o.y+1.79,.54,.43,-.09,.245,'metal:#85908b');
  });
  const join=k.edge(635.18,1216.48,635.43,1216.73,[-1,1]);
  k.boxF(join,0,.035,join.len,9.55,-.045,.009,brick);
}

const views: View[] = [
  {label:'May 2019 - St. George',cam:[706.1257,2.3500,1220.0536],look:[687.9782,7.4578,1211.6472],fov:93.1978,imageSize:[800,775],ref:'st_May-2019_h279_p15_016.jpg'},
  {label:'August 2026 - St. George',cam:[703.6,2.35,1219.9],look:[686.2,9.3,1210.9],fov:102,imageSize:[800,775],ref:'st_Aug-2026_h279_p20_013.jpg'},
  {label:'SimonP - Russell entrance',cam:[653.2634,1.6000,1239.7823],look:[653.5101,6.0480,1219.7838],fov:41.5517,imageSize:[600,800],ref:'simonp-2009.jpg'},
  {label:'Leaf-off Ursula Franklin oblique',cam:[645.92908,1.65,1232.59964],look:[658.8218,5.34127,1217.76211],fov:80.17368,imageSize:[978,652],ref:'ursula-leaf-off-reference.jpg'},
  {label:'Gerry - west service landing',cam:[629.55516,2.91634,1207.10399],look:[629.97537,7.32808,1187.60118],fov:60.44037,imageSize:[1008,756],ref:'gerry-west-reference.jpg'},
  {label:'Lot B ramp mouth and southwest turn',cam:[631.55292,1.65,1239.88687],look:[633.08297,2.17921,1219.9525],fov:44.51666,imageSize:[900,600],ref:'lot-b-reference.jpg'}
];
const model:BuildingModel={
  name:'Department of Astronomy and Astrophysics',overlay:true,facades:faces,views,
  build(k){street(k);publicEntrance(k);service(k);}
};
export default model;
