import type {Kit,Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const stone='ashlar:#c7bb9f', buff='longBrick:#c99e74,#c19469', red='longBrick:#b57c5b,#b17a5d';
const steel='metal:#373d40', zinc='paint:#485361', glass='glass:#394449';
const outline:V2[]=[[409.3,1129],[409.32,1147.44],[410.43,1147.44],[410.96,1149.07],[412.26,1152.08],[413.81,1154.34],[415.92,1156.71],[418.91,1158.95]];
function build(k:Kit){
 function panel(f:Frame,x:number,y:number,w:number,h:number,d:number,m:string){
  const p=(a:number,b:number)=>k.at(f,a,b,d);
  k.quad(p(x,y),p(x+w,y),p(x+w,y+h),p(x,y+h),m,f.n);
 }
 function sash(f:Frame,x:number,y:number,w:number,h:number,d:number,n:number){
  panel(f,x,y,w,h,d,glass);
  for(let j=0;j<=n;j++)k.boxF(f,x+(w-.06)*j/n,y,.06,h,d+.004,d+.083,steel);
  for(const t of [0,.72,1])k.boxF(f,x,y+(h-.07)*t,w,.07,d+.012,d+.092,steel);
 }
 function masonry(f:Frame,centres:number[],wide=false,upper=false){
  const L=f.len;
  k.boxF(f,0,-.2,L,13.78,-.04,.17,red);
  for(const [i,y] of [.6,5,9.4].entries()){
   let a=0;
   const fill=(b:number)=>{if(b>a)k.boxF(f,a+.004,y,b-a-.008,4.155,.165,.43,i===2?buff:red)};
   for(const c of centres){
    if(upper&&i<2)continue;
    const w=wide?L-.52:Math.min(1.82,L-.36), x=c-w/2, sill=wide?.15:.48, h=wide?3.67:2.66;
    fill(x);a=x+w;
    k.boxF(f,x,y,w,sill,.165,.43,i===2?buff:red);
    k.boxF(f,x,y+sill+h,w,4.155-sill-h,.165,.43,i===2?buff:red);
    sash(f,x,y+sill,w,h,.194,wide?4:2);
    k.boxF(f,x-.045,y+sill-.105,w+.09,.094,.35,.53,stone);
   }
   fill(L);
  }
  for(const y of [.39,4.76,5.39,9.16,9.79,13.39])k.boxF(f,-.016,y,L+.032,.23,.16,.49,stone);
  k.boxF(f,0,-.18,L,.58,.15,.45,stone);
 }
 function entrance(f:Frame,x:number,d:number){
  const box=(a:number,y:number,w:number,h:number,z:number,t:number,m:string)=>k.boxF(f,x+a,y,w,h,d+z,d+t,m);
  box(-1.17,0,2.34,4.07,-.23,.01,steel);
  for(const s of [-1,1]){
   const c=.515*s;
   sash(f,x+c-.46,.24,.92,2.48,d+.025,1);
   box(c-.37,.38,.74,.64,.04,.12,zinc);
   box(s*.136-.027,1.1,.054,.65,.12,.22,stone);
   box(s*1.38-.23,-.12,.46,5.24,-.32,.62,stone);
   box(s*1.35-.145,4.04,.29,.16,.63,.81,steel);
  }
  sash(f,x-1.15,2.8,2.3,1.28,d+.036,3);
  for(let j=0;j<24;j++){
   const h=3.58+.44*Math.sin(Math.PI*(j+.5)/24);
   box(-1.16+j*2.32/24,h,2.32/24,4.2-h,-.13,.61,stone);
  }
  box(-1.61,4.19,3.22,1.03,-.21,.63,stone);
  box(-1.69,5.17,3.38,.16,-.22,.73,stone);
  box(-1.64,4.27,3.28,.1,.6,.7,stone);
  box(-1.2,-.06,2.4,.16,.01,.77,stone);
 }
 const edge=(a:V2,b:V2)=>k.edge(...a,...b);
 const west=edge(outline[1],outline[0]);
 masonry(west,[2.96,7.72,12.48,17.24]);
 entrance(west,3.17,.49);
 for(const x of [1.59,4.39])k.boxF(west,x,5.22,.31,3.97,.42,1.07,red);
 for(let i=2;i<outline.length;i++){
  const f=edge(outline[i],outline[i-1]);
  masonry(f,i===2?[]:[f.len/2],i===4,i!==4);
 }
 masonry(edge([428.73,1140.47],[428.74,1150.36]),[8.52]);
 masonry(edge([438.56,1140.48],[428.73,1140.47]),[1.31]);
 function bow(cx:number,cz:number,r:number,start:number,top:number){
  const point=(a:number):V2=>[cx+r*Math.cos(a),cz+r*Math.sin(a)];
  for(let j=0;j<14;j++){
   const f=edge(point(start+j*Math.PI/14),point(start+(j+1)*Math.PI/14));
   for(const y of (top<12?[0,4.48]:[0,4.48,8.96])){
    sash(f,0,y,f.len,top<12&&y>0?top-y:Math.min(4.49,top-y),.012,1);
    for(const h of [1.26,2.12])if(y+h<top)k.boxF(f,0,y+h,f.len,.048,.02,.071,steel);
   }
   for(const y of (top<12?[4,top-.68]:[4,8.48,top-.68]))k.boxF(f,-.026,y,f.len+.052,.72,-.11,.15,zinc);
   k.face([k.at(f,0,top),k.at(f,f.len,top),k.at(f,f.len/2,top,-r*Math.cos(Math.PI/28))],zinc);
  }
 }
 bow(429.23,1144,2.83,-Math.PI/2,13.61);
 bow(434.24,1141,2.33,0,10.03);
 const east=edge([432,1141],[432,1147]);
 entrance(east,3,.23);
 const north=edge([436.8,1141],[431.7,1141]);
 for(const x of [1.25,3.6])k.boxF(north,x,0,.24,4.08,2.04,2.29,stone);
 for(const y of [2,6,10])k.boxF(east,5.91,y,.34,.36,-2.82,-2.61,steel);
 for(const x of [1.29,4.65]){
  for(const z of [1,2.5,4])k.boxF(east,x,0,.057,.93,z,z+.06,zinc);
  k.boxF(east,x,.91,.058,.06,.97,4.09,zinc);
 }
}

const refs=["https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Koffler_House.JPG/960px-Koffler_House.JPG.webp","https://upload.wikimedia.org/wikipedia/commons/4/4f/Koffler_House%2C_east_side_-_May_30%2C_2022.jpg","https://www.communitypartnerships.utoronto.ca/wp-content/uploads/2022/06/UofT138_20111208_KofflerHouse_4500-lpr-1024x682.jpg","https://live.staticflickr.com/65535/50715173868_8afe35bec5_b.jpg","https://www.eastasianlib.org/CEAL/AnnualMeeting/CEAL2017_GettingAround_byUT.pdf#page=9","https://upload.wikimedia.org/wikipedia/commons/5/50/Koffler_House%2C_east_side_entrance_-_May_30%2C_2022.jpg"];
const facades:NonNullable<BuildingModel['facades']>=[
 {label:'Spadina entrance and bands',a:outline[0],b:outline[1],photos:1},
 {label:'Southwest brick arc',a:outline[1],b:outline[7],photos:1},
 {label:'Bancroft glazed portal',a:[429.23,1146.83],b:[429.23,1141.17],photos:3},
 {label:'Bancroft north bow',a:[431.73,1141],b:[438.56,1140.48],photos:2},
 {label:'Bancroft south shoulder',a:[428.74,1150.36],b:[428.74,1146.83],photos:2}
];
const model:BuildingModel={name:'Koffler House',overlay:true,build,facades,views:[
 {label:'Spadina',cam:[392,1.66,1149],look:[410,5.6,1150],fov:66,imageSize:[960,720],ref:refs[0]},
 {label:'Bancroft court',cam:[445,1.65,1151],look:[431,6.23,1143.2],fov:63,imageSize:[1024,768],ref:refs[3]},
 {label:'Accessible entrance',cam:[440,1.59,1149],look:[432,3.75,1143.6],fov:72,imageSize:[1024,682],ref:refs[2]},
 {label:'South return',cam:[439,1.6,1144.7],look:[432,3.15,1146.9],fov:77,imageSize:[1600,900],ref:refs[5]}
]};
export default model;
