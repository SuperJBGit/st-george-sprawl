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
  const b=surface(k,southBank,12.33);
  belt(k,b);
  for(let i=0;i<11;i++){
    const c=1.51+i*1.84;
    tall(k,b,c,1.36,11.18,i===2||i===6);
  }
  for(let i=0;i<6;i++) low(k,b,1.55+i*3.67,1.12);
  const end=surface(k,southEnd,10.60,false);
  belt(k,end);
  tall(k,end,1.6,1.50,9.87);
  surface(k,wall('',[648.56,1216.51],[648.56,1221.60],[-1,0],0),10.52,false);
}
function service(k:Kit) {
  const w=surface(k,west,9.58,false);
  belt(k,w);
  for(const t of [1.15,5.1,8.9,12.9,16.6,20.4,24.1])
    k.boxF(w,t,1.34,.82,.41,.012,.054,dark);
  const t=2.84;
  k.window(w,t-.50,2.24,1.0,2.21,{glass:'paint:#d8d6c8',surround:iron,sw:.085,sill:''});
  k.boxF(w,t-1.14,2.05,2.28,.17,.055,1.39,iron);
  for(const u of [-1.04,0,1.04]) k.boxF(w,t+u-.034,2.22,.068,.99,1.28,1.35,iron);
  for(const y of [2.66,3.21]){
    k.boxF(w,t-1.12,y,2.24,.055,1.26,1.37,iron);
    for(const u of [-1.08,1.08]) k.boxF(w,t+u-.028,y,.056,.055,.07,1.25,iron);
  }
  for(const u of [-.89,.89]){
    const a=t+u;
    k.face([k.at(w,a,.99,.06),k.at(w,a,1.15,.06),k.at(w,a,2.04,1.28),k.at(w,a,1.89,1.28)],iron,w.u);
  }
  const r=surface(k,southwest,9.58,false);
  belt(k,r);
  for(const c of [2.56,6.50]) tall(k,r,c,1.68,8.94);
}

const views: View[] = [
  {label:'May 2019 - St. George',cam:[706.1257,2.3500,1220.0536],look:[687.9782,7.4578,1211.6472],fov:93.1978,imageSize:[800,775],ref:'st_May-2019_h279_p15_016.jpg'},
  {label:'August 2026 - St. George',cam:[703.6,2.35,1219.9],look:[686.2,9.3,1210.9],fov:102,imageSize:[800,775],ref:'st_Aug-2026_h279_p20_013.jpg'},
  {label:'SimonP - Russell entrance',cam:[653.2634,1.6000,1239.7823],look:[653.5101,6.0480,1219.7838],fov:41.5517,imageSize:[600,800],ref:'https://commons.wikimedia.org/wiki/File:Astronomy_%26_Astrophysics_Building.JPG'},
  {label:'Leaf-off Ursula Franklin oblique',cam:[644.2668,1.6500,1233.4535],look:[658.2242,5.2804,1219.1290],fov:72.9085,imageSize:[978,652],ref:'https://cdn.skyrisecities.com/forum/attachments/50-st-george-png.162076/'},
  {label:'Gerry - west service landing',cam:[629.25,1.28,1209.18],look:[630.09,4.78,1189.51],fov:52.82,imageSize:[1008,756],ref:'https://www.physics.utoronto.ca/media/images/Matthew_Gerry.original.jpg'},
  {label:'Lot B ramp mouth and southwest turn',cam:[630.3730,1.6500,1231.3576],look:[632.8716,3.0063,1211.5143],fov:62.0567,imageSize:[900,600],ref:'https://transportation.utoronto.ca/wp-content/uploads/60-St-George-St.jpg'}
];
const model:BuildingModel={
  name:'Department of Astronomy and Astrophysics',overlay:true,facades:faces,views,
  build(k){street(k);publicEntrance(k);service(k);}
};
export default model;
