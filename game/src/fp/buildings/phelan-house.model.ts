import type { BuildingModel, View } from '../kit/models';
import type { Frame } from '../kit/kit';
const ref='map-pipeline/reference/photos/phelan-house/';
function view(file:string,label:string,cam:View['cam'],look:View['look'],fov:number,w:number,h:number):View{
 return {ref:ref+file,label,cam,look,fov,imageSize:[w,h]};
}
const model:BuildingModel={
 name:'Phelan House',overlay:true,
 facades:[
 {
  "label": "Elmsley gable",
  "a": [
   1443.67,
   831.2
  ],
  "b": [
   1443.32,
   840.37
  ],
  "photos": 1
 },
 {
  "label": "North portico",
  "a": [
   1443.67,
   831.2
  ],
  "b": [
   1443.59,
   833.4
  ],
  "photos": 1
 },
 {
  "label": "Sunporch",
  "a": [
   1444.42,
   840.38
  ],
  "b": [
   1444.39,
   844.85
  ],
  "photos": 1
 },
 {
  "label": "Path return",
  "a": [
   1444.39,
   844.85
  ],
  "b": [
   1453.1,
   844.92
  ],
  "photos": 1
 }
],
 views:[
 view('builder-review/sources/ref0.jpg','Leaf off',[1435,2,836.4],[1443,6.4,836.6],97,691,553),
 view('builder-review/sources/ref1.jpg','Southwest',[1434,1.6,851],[1445,5.6,840],71,691,519),
 view('builder-review/sources/ref2.jpg','Northwest',[1436.5,1.7,827.8],[1442,3.5,833.6],90,512,362),
 view('builder-review/sources/ref3.jpg','Sorbara path',[1436,1.64,849],[1454,3,849],50,552,752)],
 build(k){
 const brick='brick:#793d36,#91695b',base='ashlar:#856f62',cream='paint:#dfd3b6',dark='paint:#372927',glass='glass:#435461',roof='slate:#43464b';
 const west=k.edge(1443.67,831.2,1443.32,840.37,[-1,0]),south=k.edge(1444.39,844.85,1456.61,844.95,[0,1]);
 function b(f:Frame,x:number,y:number,w:number,h:number,a:number,d:number,m=brick){k.boxF(f,x,y,w,h,a,d,m)}
 function sash(f:Frame,x:number,y:number,w:number,h:number,z:number,round=false){
  k.window(f,x-w/2,y,w,h,{shape:round?'round':'rect',glass,frame:cream,panes:[1,2],surround:round?brick:dark,proj:.198,sw:.107,sill:base,z});
  if(!round)b(f,x-w/2+.04,y+h*.64,w-.08,.044,z+.105,z+.17,cream);
 }
 b(west,0,.01,9.18,8.65,-.21,.49);
 b(west,0,.04,9.19,1.09,.5,.64,base);
 for(const y of [1.67,5.68,6.04])b(west,-.06,y,9.31,.134,.52,.81);
 b(west,-.25,8.14,9.68,.61,.51,.84,cream);
 b(west,-.38,8.76,9.94,.14,.48,1.07,dark);
 for(let i=0;i<28;i++)b(west,3.06+i*.205,1.81,.105,.12,.55,.86);
 sash(west,5.67,2.19,1.25,2.56,.56,true);
 for(const t of [4.1,7.24])sash(west,t,2.23,.82,1.25,.57);
 b(west,3.41,3.67,4.47,.133,.59,.89);
 b(west,5.05,.29,1.25,.72,.67,.71,dark);
 for(let i=0;i<9;i++)b(west,5.09+i*.14,.3,.038,.7,.73,.81,cream);
 sash(west,1.53,6.21,1.06,1.7,.58);
 function oval(t:number,y:number,w:number,h:number,d:number){
  for(let j=0;j<24;j++){
   const p=(i:number,s:number,z:number)=>k.at(west,t+w*s*Math.cos(i*Math.PI/12),y+h*s*Math.sin(i*Math.PI/12),z);
   k.quad(p(j,1,d),p(j+1,1,d),p(j+1,1.22,d),p(j,1.22,d),dark,west.n);
  }
  k.face(Array.from({length:24},(_,j)=>k.at(west,t+w*Math.cos(j*Math.PI/12),y+h*Math.sin(j*Math.PI/12),d-.03)),glass,west.n);
 }
 oval(8.02,7.17,.195,.46,.72);
 function facet(points:number[][],y:number,height:number,low:boolean){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],f=k.edge(x,z,u,v,[z-v,u-x]);
   b(f,0,y,f.len,height,-.53,.06);
   sash(f,f.len/2,y+(low?1.28:.24),f.len*.68,low?2.25:1.92,.09);
   b(f,-.035,y+height-.17,f.len+.07,.19,.08,.37,cream);
   b(f,-.07,y+height+.03,f.len+.14,.114,-.05,.43,dark);
   b(f,-.05,y+.015,f.len+.1,.134,.07,.35,base);
  }
 }
 const oriel=[[1442.8,835.62],[1442.02,836.21],[1441.98,837.37],[1442.76,837.97]];
 facet(oriel,5.92,2.73,false);
 b(west,4.69,5.79,2.02,.16,.67,1.63,dark);
 b(west,5.57,4.81,.2,.99,.66,.94,base);
 for(let j=0;j<5;j++)b(west,5.51-j*.16,5.09+j*.132,.32+j*.32,.128,.95,1+j*.131,base);
 // Three open arch mouths. Soffits and the back door remain visible in oblique.
 function arch(f:Frame,c:number,r:number,z:number){
  for(let j=0;j<20;j++){
   const p=(i:number,w:number,v:number)=>k.at(f,c+w*Math.cos(i*Math.PI/20),3.11+w*Math.sin(i*Math.PI/20),v);
   const top=(i:number)=>k.at(f,c+r*Math.cos(i*Math.PI/20),4.25,z);
   k.quad(p(j,r,z),p(j+1,r,z),top(j+1),top(j),brick,f.n);
   k.quad(p(j,r,z),p(j+1,r,z),p(j+1,r,z-.36),p(j,r,z-.36),base);
   k.quad(p(j,r,z+.04),p(j+1,r,z+.04),p(j+1,r+.12,z+.04),p(j,r+.12,z+.04),brick,f.n);
  }
 }
 b(west,.37,.58,1.76,3.41,.66,.74,dark);
 b(west,.64,.93,1.22,2.25,.76,.79,'paint:#4e3026');
 for(const t of [.09,2.03]){
  b(west,t,.07,.44,3.08,2.12,2.62);
  b(west,t-.035,.08,.51,.98,2.06,2.68,base);
 }
 b(west,2.02,.085,.43,3.05,.84,2.11);
 arch(west,1.28,.75,2.62);
 const a=k.at(west,.09,0,.49),v=k.at(west,.09,0,2.61),side=k.edge(a.x,a.z,v.x,v.z,[0,-1]);
 for(const t of [.48,1.34])arch(side,t,.33,.05);
 for(const t of [0,.81,1.67])b(side,t,.062,.19,4.19,-.33,.055);
 b(side,0,.13,2.08,.96,-.31,.11,base);
 b(west,-.01,4.25,2.59,.34,.47,2.71);
 b(west,-.13,4.61,2.85,.14,.44,2.91,dark);
 for(let i=0;i<8;i++)b(west,.02+i*.34,4.42,.137,.15,2.72,3.03,dark);
 for(let i=0;i<5;i++)b(west,.55,.018+i*.143,1.46,.14,.81,3.36-i*.26,base);
 k.gable({cx:1451.84,cz:835.81,w:18.32,d:9.4},8.76,13.81,roof,brick,.25);
 for(const t of [3.61,5.68])sash(west,t,9.12,.84,1.22,.91);
 k.face([k.at(west,1.79,10.94,.94),k.at(west,7.42,10.94,.94),k.at(west,4.6,13.92,.94)],cream,west.n);
 oval(4.6,12.18,.24,.24,1.02);
 b(west,1.72,10.78,5.72,.14,.68,1.02,cream);
 const sun=[[1444.39,840.45],[1443.68,841.41],[1443.62,842.95],[1444.39,844.85]];
 facet(sun,.05,4.18,true);
 b(south,0,.013,12.22,4.23,-4.55,.01);
 b(south,-.06,4.26,12.38,.16,-4.56,.32,dark);
 b(south,0,3.79,12.21,.42,.05,.28,cream);
 sash(south,7.44,1.56,.76,1.81,.08);
 const high=k.edge(1443.32,840.37,1456.59,840.28,[0,1]);
 b(high,-.08,.022,1.05,8.61,-.37,.49);
 b(high,0,4.45,10.05,4.24,.07,.46);
 b(high,-.03,8.18,10.14,.54,.47,.68,cream);
 b(high,4.56,8.91,2.24,1.91,-2.98,-.28);
 sash(high,5.66,9.14,1.19,1.37,-.25);
 k.gable({cx:1448.98,cz:838.55,w:3.3,d:2.57,rot:Math.PI/2},10.85,12.02,roof,brick,.17);
 }};
export default model;