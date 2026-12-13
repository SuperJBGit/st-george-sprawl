import {Vector3} from 'three';
import {facadeInscription} from '../kit/facadeInscription';
import type {Frame, Kit, V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const brick = 'brick:#925b4c,#6d5148';
const darkBrick = 'brick:#815448,#61473e';
const baseStone = 'libraryStone:#8e7768,#6a5b54';
const red = 'paint:#874c40', trim = 'paint:#ad8575', green = 'paint:#48675e';
const glass = 'glass:#3d443f', up = new Vector3(0,1,0);
const soffit = 4.84, landing = .74;
const lowRoof = 14.53, towerRoof = 15.32;

function plane(k:Kit,f:Frame,a:number,b:number,y:number,top:number,z:number,mat:string){
  k.quad(k.at(f,a,y,z),k.at(f,b,y,z),k.at(f,b,top,z),k.at(f,a,top,z),mat,f.n);
}
function offset(f:Frame,d:number):Frame{
  return {...f,o:f.o.clone().addScaledVector(f.n,d)};
}
function strip(k:Kit,f:Frame,y:number,h:number,depth:number,mat:string){
  k.boxF(f,.014,y,f.len-.028,h,.012,depth,mat);
}
function column(k:Kit,f:Frame,t:number,z:number,base:number,top:number,r:number){
  const p=k.at(f,t,0,z);
  for(const [lo,hi,rad,mat] of [
    [base,base+.22,r*1.34,baseStone],[base+.22,base+.38,r*1.16,trim],
    [base+.38,top-.42,r,'paint:#976b59'],[top-.42,top-.30,r*1.12,trim],
    [top-.30,top-.13,r*1.30,darkBrick],[top-.13,top,r*1.42,trim],
  ] as const) k.ngon(p.x,p.z,rad,lo,hi,mat,16,mat);
}
function sash(k:Kit,f:Frame,t:number,y:number,w:number,h:number) {
  k.window(f,t-w/2,y,w,h,{glass,frame:green,panes:[1,2],surround:darkBrick,sw:.115,proj:.245,sill:'concrete:#a39887'});
  k.boxF(f,t-w/2-.17,y+h+.13,w+.34,.11,.021,.278,trim);
}
function cornice(k:Kit,f:Frame,top:number) {
  strip(k,f,top-1.64,.16,.22,darkBrick);
  strip(k,f,top-1.45,.85,.12,'metal:#bc7871');
  for(let s=.12;s<f.len-.1;s+=.23)k.boxF(f,s,top-1.42,.016,.79,.132,.16,'metal:#a4645c');
  strip(k,f,top-.55,.11,.17,red);strip(k,f,top-.12,.12,.20,'metal:#685e55');
}
function upper(k:Kit,f:Frame,centers:number[],height:number,pavilion:boolean){
  plane(k,f,0,f.len,soffit+.02,height,0,brick);
  for(const t of centers)for(const y of [5.428,9.32])sash(k,f,t,y,1.491,2.024);
  const separators=[.25,...centers.slice(1).map((v,i)=>(v+centers[i])/2),f.len-.25];
  for(const t of separators){
    if(pavilion)column(k,f,t,.21,5.02,height-1.68,.296);
    else {
      k.boxF(f,t-.20,5.05,.40,height-6.78,.015,.167,darkBrick);
      k.boxF(f,t-.29,height-2.23,.58,.43,.023,.235,trim);
    }
  }
  cornice(k,f,height);
}
function archPoints(center:number,width:number,spring:number,rise:number):V2[]{
  return Array.from({length:19},(_,i)=>{
    const angle=Math.PI*i/18;
    return [center+width/2*Math.cos(angle),spring+rise*Math.sin(angle)];
  });
}
function arcadedBay(k:Kit,f:Frame,left:number,right:number,open:boolean,podium:boolean){
  const c=(left+right)/2, width=right-left-.48,spring=2.89,rise=.99;
  const inner=archPoints(c,width,spring,rise),outer=archPoints(c,width+.40,spring,rise+.22);
  const fill:V2[]=[[left,spring],[left,soffit],[right,soffit],[right,spring],...inner];
  k.face(fill.map(([x,y])=>k.at(f,x,y,.015)),brick,f.n);
  for(let i=1;i<inner.length;i++){
    const a=inner[i-1],b=inner[i],v=outer[i-1],w=outer[i];
    k.quad(k.at(f,...a,.045),k.at(f,...v,.045),k.at(f,...w,.045),k.at(f,...b,.045),i%3===0?darkBrick:trim,f.n);
    k.quad(k.at(f,...a,.016),k.at(f,...b,.016),k.at(f,...b,-.32),k.at(f,...a,-.32),brick,up.clone().negate());
  }
  if(!open){
    const x=c-width/2;
    plane(k,f,left,x,0,spring,.015,brick);plane(k,f,x+width,right,0,spring,.015,brick);
    plane(k,f,x,x+width,0,1.14,.015,baseStone);
    const shape:V2[]=[[x,1.14],[x+width,1.14],...inner];
    k.face(shape.map(([t,y])=>k.at(f,t,y,-.28)),glass,f.n);
    for(const s of [x,x+width])k.quad(k.at(f,s,1.14,.015),k.at(f,s,spring,.015),k.at(f,s,spring,-.28),k.at(f,s,1.14,-.28),brick,f.u);
    for(let j=1;j<4;j++){
      const q=j/4;
      k.boxF(f,x+q*width-.035,1.14,.07,spring+rise*Math.sqrt(1-(2*q-1)**2)-1.16,-.265,-.167,green);
    }
    k.boxF(f,x+.02,spring-.07,width-.04,.10,-.25,-.135,green);
    k.boxF(f,x-.04,1.05,width+.08,.10,-.262,.104,trim);
  } else if(podium){
    k.boxF(f,left+.025,.018,right-left-.05,1.31,-.34,.011,baseStone);
    k.boxF(f,left+.025,1.35,right-left-.05,.115,-.38,.073,trim);
  }
}
function portico(k:Kit,f:Frame){
  const w=f.len/5,back=offset(f,-2.14);
  for(let i=0;i<5;i++)arcadedBay(k,f,w*i,w*(i+1),i>=2,i>=3);
  const doorX=w*2.57;
  plane(k,back,2*w,f.len,landing,soffit,-.01,red);
  sash(k,back,3.73*w,1.34,1.16,2.14);
  const doorW=1.91;
  plane(k,back,doorX-doorW/2,doorX+doorW/2,landing+.035,3.69,.031,green);
  plane(k,back,doorX-.85,doorX+.85,2.93,3.58,.046,glass);
  for(const side of [-1,1]){
    const c=doorX+side*.47;
    plane(k,back,c-.32,c+.32,1.04,1.56,.046,glass);
    plane(k,back,c-.32,c+.32,1.87,2.71,.046,glass);
    column(k,back,doorX+side*1.23,.078,landing,4.59,.126);
  }
  k.window(back,doorX-1.91,1.58,.45,1.73,{shape:'round',surround:red,proj:.19,sw:.089,glass,frame:green,panes:[1,2]});
  // The freestanding university sign stands on the left cheek of the public stair.
  const signA=k.at(f,3.44*w,0,1.06),signB=k.at(f,3.03*w,0,1.06);
  const sign=k.edge(signA.x,signA.z,signB.x,signB.z,[f.n.x,f.n.z]);
  k.boxF(sign,.05,.30,sign.len-.10,1.38,0,.08,'paint:#e3e1d8');
  for(const t of [.025,sign.len-.063])k.boxF(sign,t,.03,.038,1.68,.024,.097,'metal:#747b79');
  facadeInscription(k,sign,'NORTH BORDEN BUILDING',sign.len/2,.94,.068,.088,'paint:#343e46',.062);
  const pa=k.at(back,doorX+1.35,0,.254),pb=k.at(back,doorX+1.01,0,.254);
  const plaque=k.edge(pa.x,pa.z,pb.x,pb.z,[back.n.x,back.n.z]);
  k.boxF(plaque,0,1.26,plaque.len,.14,0,.02,'metal:#b79d79');
  // Each address digit is a small independent metal stroke on the stone base.
  for(const [i,code] of ['afgcd','afgecd','abgcd'].entries()){
    const x=.022+i*.10;
    for(const bar of code){
      const horizontal=bar==='a'||bar==='g'||bar==='d';
      if(horizontal) k.boxF(plaque,x,bar==='a'?1.375:bar==='g'?1.327:1.279,.071,.01,.025,.036,'paint:#352e26');
      else k.boxF(plaque,x+('bc'.includes(bar)?.061:0),1.285+('bf'.includes(bar)?.048:0),.010,.041,.025,.036,'paint:#352e26');
    }
  }
  for(const s of [-.5,0,.5])k.boxF(back,doorX+s*doorW-.044,landing+.04,.088,2.94,.048,.135,green);
  for(const y of [1.35,2.85,3.65])k.boxF(back,doorX-doorW/2,y,doorW,.096,.049,.14,green);
  for(const t of [doorX-.18,doorX+.18])k.boxF(back,t,1.51,.032,.34,.145,.224,'metal:#aca390');
  for(let i=2;i<=5;i++)column(k,f,Math.min(f.len-.21,i*w+.01),-.045,landing,2.94,.215);
  for(const t of [2.04*w,f.len-.17]){
    const start=k.at(f,t,landing),end=k.at(back,t,landing);
    const side=k.edge(start.x,start.z,end.x,end.z);
    plane(k,side,0,side.len,landing,soffit,0,red);
  }
  k.boxF(f,2*w+.026,landing-.17,3*w-.055,.165,-2.22,.25,'concrete:#b7aea0');
  for(let n=0;n<4;n++)k.boxF(f,2*w+.19,.03,w-.38,.17*(n+1),1.27-n*.31,1.57-n*.31,'concrete:#b9b2a4');
  k.quad(k.at(f,0,soffit,-2.96),k.at(f,f.len,soffit,-2.96),k.at(f,f.len,soffit,.011),k.at(f,0,soffit,.011),'paint:#c8c0ad',up.clone().negate());
  for(const t of [2.58*w,4.15*w])k.boxF(f,t-.09,soffit-.084,.18,.062,-1.25,-1.01,'paint:#e5dabe');
  strip(k,f,soffit+.024,.15,.18,trim);
  k.boxF(f,.012,soffit+.184,f.len-.024,.10,-2.98,.22,'paint:#978a7d');
}
function pavilion(k:Kit,f:Frame) {
  for(let i=0;i<2;i++)arcadedBay(k,f,i*f.len/2,(i+1)*f.len/2,false,false);
  strip(k,f,4.88,.125,.19,trim);
  upper(k,f,[f.len*.265,f.len*.735],towerRoof,true);
}
const model:BuildingModel={
 name:"North Borden Building",
 views:[{"ref":"https://storage.ghost.io/c/f4/a5/f4a5a653-a539-47a1-bf04-7772bfe5a812/content/images/2025/08/Spadina-Crescent---1980s-1990s--City-of-Toronto-Archives-1.jpg","label":"Archive street elevation","cam":[417.7,1.72,1183.5],"look":[444.4,7,1175.6],"fov":71,"imageSize":[1050,726]},{"ref":"https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjsv41rOuZW4R_jW9pIqxYhNyZ0fKx2Ax8MyWoKH0Q6NXb_2TPf1T1C8tkq4DMTjZfo7yLZrbO4OprI-JZf-vUvA_kggyO1zmLPQn2kFlQoW0SVS_qGXenzlQlNIFLnGGLtub4p9-nGfaI/s1600/NorthBorden.jpg","label":"Three open arches at 563","cam":[432.6,1.6,1175.8],"look":[442.8,3.1,1176],"fov":79,"imageSize":[600,465]},{"ref":"https://cdn-s3.thevarsity.ca/2017/09/NEWS_OPIRG-MAX_XITHE_VARSITY-North_Borden_563_spadina_1080by720.jpg","label":"Max Xi, public stair and green doors","cam":[440.15,1.65,1178.54],"look":[443.87,2.0,1174.93],"fov":64,"imageSize":[1080,720]},{"ref":"https://storage.ghost.io/c/f4/a5/f4a5a653-a539-47a1-bf04-7772bfe5a812/content/images/2025/08/Spadina-Crescent---1980s-1990s--From-Behind--City-of-Toronto-Archives-1.jpg","label":"Bancroft archive reverse","cam":[448.4,1.68,1138.5],"look":[438.5,7.05,1159.0],"fov":58,"imageSize":[1050,724]},{"ref":"https://www.acotoronto.ca/images/buildings/Large/BordenBldg2.jpg","label":"Shared bridge mouth, Krawczyk","cam":[442.637,1.65,1204.649],"look":[459.702,6.68,1195.511],"fov":64.55,"imageSize":[125,88]},{"ref":"https://static.wixstatic.com/media/0e195d_e9c7623e77ca46cdba4e87d7a8ef6e6c~mv2.jpg","label":"Porch reveal and threshold, 2025","cam":[444.25,1.82,1177.9],"look":[441.65,2.04,1173.6],"fov":79,"imageSize":[2048,1536]}],
 facades:[{"label":"Spadina north columned pavilion","a":[436.34,1170.02],"b":[430.81,1164.38],"photos":2},{"label":"Spadina recessed upper sash wall","a":[452.27,1181.56],"b":[439.09,1167.63],"photos":2},{"label":"Spadina south columned pavilion","a":[455.82,1189.21],"b":[450.2,1183.5],"photos":2},{"label":"563 Spadina three-arch entrance","a":[445,1178],"b":[437.25,1169.82],"photos":2},{"label":"Bancroft historic terminal","a":[430.81,1164.38],"b":[436.83,1158.97],"photos":2},{"label":"North wall above bridge mouth","a":[458.65,1186.44],"b":[455.82,1189.21],"photos":2}],
 build(k,{parts}){
   const main=parts.find(p=>p.h===12.07);
   if(!main)throw Error('Missing City 567 North Borden historic block');
   const ring:V2[]=Array.from({length:main.r[0].length/2},(_,i)=>[main.r[0][2*i],main.r[0][2*i+1]]);
   const south=offset(k.edge(...ring[8],...ring[9]),.64);
   const north=offset(k.edge(...ring[15],...ring[18]),.64);
   const recessed=offset(k.edge(...ring[11],...ring[12]),.38);
   const arcade=offset(k.edge(450.2,1183.5,437.25,1169.82),.40);
   const northSide=offset(k.edge(...ring[18],...ring[27]),.64);
   for(const f of [south,north,northSide])pavilion(k,f);
   upper(k,recessed,[2.233,6.469,10.705,14.941],lowRoof,false);
   portico(k,arcade);
   // The northern archive resolves plain red masonry behind the trees and the two-bay terminal on its right.
   // Close the stepped back of the terminal; the archived reverse shows continuous masonry around the jog.
   for(let i=27;i<=30;i++){
     const f=offset(k.edge(...ring[i],...ring[i+1]),.22);
     plane(k,f,0,f.len,.023,soffit,.01,baseStone);
     plane(k,f,0,f.len,soffit+.006,lowRoof+.018,.01,brick);
     cornice(k,f,lowRoof+.022);
   }
   const rear=offset(k.edge(...ring[31],...ring[0]),.31);
   plane(k,rear,0,rear.len,.016,lowRoof,0,brick);
   cornice(k,rear,lowRoof);
   sash(k,rear,2.20,5.56,1.02,2.12);
   for(const index of [9,10,12,13]){
     const side=offset(k.edge(...ring[index],...ring[index+1]),.37);
     plane(k,side,0,side.len,soffit+.012,lowRoof,0,brick);
     if(side.len>.45)cornice(k,side,lowRoof);
   }
   const bridgeSide=offset(k.edge(...ring[5],...ring[8]),.30);
   plane(k,bridgeSide,0,bridgeSide.len,4.90,towerRoof,0,brick);
   sash(k,bridgeSide,bridgeSide.len*.56,9.65,.93,1.78);
   cornice(k,bridgeSide,towerRoof);
   // Plain upper closures connect the photographed silhouette to the retained lower City walls.
   for(let i=0;i<ring.length;i++){
     const f=k.edge(...ring[i],...ring[(i+1)%ring.length]);
     plane(k,f,0,f.len,12.065,lowRoof,-.035,brick);
   }
   k.face(ring.map(([x,z])=>new Vector3(x,lowRoof,z)),'flat:#766b65',up);
   for(const f of [south,north]){
     const cap=[k.at(f,0,towerRoof),k.at(f,f.len,towerRoof),k.at(f,f.len,towerRoof,-5.5),k.at(f,0,towerRoof,-5.5)];
     k.face(cap,'flat:#706764',up);
     for(let i=1;i<4;i++){
       const a=cap[i],b=cap[(i+1)%4],side=k.edge(a.x,a.z,b.x,b.z);
       plane(k,side,0,side.len,lowRoof+.008,towerRoof,.02,brick);
     }
     for(const t of [0,f.len]){
       const a=k.at(f,t,0),b=k.at(f,t,0,-3.4),side=k.edge(a.x,a.z,b.x,b.z);
       plane(k,side,0,side.len,soffit+.008,lowRoof-.004,.022,brick);
     }
   }
 }
};
export default model;
