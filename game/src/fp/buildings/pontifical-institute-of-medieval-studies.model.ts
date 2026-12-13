import type { BuildingModel, View } from '../kit/models';
import type { Frame } from '../kit/kit';
import { facadeInscription } from '../kit/facadeInscription';
const ref='map-pipeline/reference/photos/pontifical-institute-of-medieval-studies/';
function view(file:string,label:string,cam:View['cam'],look:View['look'],fov:number,w:number,h:number):View{
 return {ref:ref+file,label,cam,look,fov,imageSize:[w,h]};
}
const model:BuildingModel={
 name:'Pontifical Institute of Medieval Studies',overlay:true,
 facades:[
 {
  "label": "Court 59",
  "a": [
   1321.6,
   817.96
  ],
  "b": [
   1325.4,
   817.88
  ],
  "photos": 1
 },
 {
  "label": "Court arm",
  "a": [
   1315.4,
   818.1
  ],
  "b": [
   1328.3,
   817.81
  ],
  "photos": 1
 },
 {
  "label": "Crescent turn",
  "a": [
   1310.62,
   816.4
  ],
  "b": [
   1315,
   816.31
  ],
  "photos": 1
 },
 {
  "label": "Court bar",
  "a": [
   1330.71,
   820.2
  ],
  "b": [
   1330.99,
   830.12
  ],
  "photos": 1
 },
 {
  "label": "More House",
  "a": [
   1340.62,
   821.78
  ],
  "b": [
   1340.83,
   832.6
  ],
  "photos": 1
 },
 {
  "label": "Slype west",
  "a": [
   1329.44,
   831.61
  ],
  "b": [
   1329.53,
   836.49
  ],
  "photos": 1
 },
 {
  "label": "Slype east",
  "a": [
   1340.82,
   832.8
  ],
  "b": [
   1340.89,
   836.3
  ],
  "photos": 1
 }
],
 views:[
 view('builder-review/sources/0.jpg','College lawn',[1328,1.6,832],[1322,7.4,818],78,800,533),
 view('builder-review/sources/3.jpg','No 59',[1323.6,1.57,824.6],[1323,2.48,818],110,1026,350),
 view('builder-review/sources/court.jpg','Crescent gate',[1299,1.8,831],[1330,6,831],66,769,445),
 view('../teefy-hall/hitchcock-2015-west-court.jpg','West passage',[1318,1.6,829],[1329,5.4,841],90,720,477),
 view('builder-review/sources/more.jpg','More threshold',[1346,1.7,830.4],[1341,2.43,830.4],49,454,614),
 view('builder-review/sources/7.jpg','Quad',[1371,1.7,825],[1341,8,845],74,800,600),
 view('builder-review/sources/arch.jpg','Quad passage',[1361,1.65,834.44],[1341,7.2,834.44],39,450,600)],
 build(k){
 const sandstone='ashlar:#bbab90',trim='paint:#d3c7ac',copper='paint:#517873',wood='paint:#743e28',metal='paint:#302d28',glass='glass:#324040',roof='slate:#5c605e';
 const arm=k.edge(1315.4,818.1,1328.3,817.81,[0,1]),end=k.edge(1310.62,816.4,1315,816.31,[0,1]);
 const bar=k.edge(1330.71,820.2,1330.99,830.12,[-1,0]);
 const east=k.edge(1340.62,821.78,1340.83,832.6,[1,0]);
 function b(f:Frame,x:number,y:number,w:number,h:number,l:number,r:number,m=sandstone){k.boxF(f,x,y,w,h,l,r,m)}
 function skin(f:Frame,w:number){
  b(f,0,.015,w,11.98,-.07,.42);
  b(f,0,11.91,w,.19,.44,.71,copper);
 }
 function sash(f:Frame,c:number,y:number,n:number,h:number,p=1.12,z=.47){
  const w=n*p;
  b(f,c-w/2-.1,y-.15,w+.2,.13,z-.04,z+.32,trim);
  b(f,c-w/2-.12,y-.041,w+.24,.041,z+.33,z+.39,copper);
  for(let i=0;i<n;i++){
   const x=c-w/2+i*p;
   b(f,x+.083,y,p-.166,h,z,z+.04,glass);
   for(const u of [.03,p-.08])b(f,x+u,y,.05,h,z+.05,z+.21,trim);
   for(let j=1;j<3;j++)b(f,x+.08+(p-.16)*j/3,y,.025,h,z+.06,z+.081,metal);
   for(let j=1;j<5;j++)b(f,x+.085,y+h*j/5,p-.17,.035,z+.09,z+.14,j===3?trim:metal);
  }
 }
 function lamp(f:Frame,t:number,y:number){
  b(f,t-.06,y,.12,.47,.52,1.01,metal);
  b(f,t-.135,y+.18,.27,.47,1.03,1.27,'paint:#eddbac');
  for(const a of [.11,.66])b(f,t-.19,y+a,.38,.065,.97,1.31,metal);
  for(const a of [-.13,.11])b(f,t+a,y+.19,.024,.45,1.28,1.31,metal);
 }
 skin(arm,12.9);skin(end,4.38);skin(bar,9.92);skin(east,10.81);
 for(const y of [2.71,7.31]){
  sash(arm,3.44,y,2,2.39,1.34);sash(arm,11.92,y,1,2.48);
  sash(end,2.92,y,1,2.14);
 }
 sash(arm,8.1,7.31,1,2.41);sash(arm,3.47,.29,3,1.31,1.41);
 sash(end,2.92,.28,1,1.38);
 const c=8.06;
 for(const [w,z,m] of [[3.33,.47,trim],[2.97,.52,metal],[2.79,.57,sandstone],[2.36,.62,wood]] as const){
  k.window(arm,c-w/2,.27,w,2.59+w*.8,{shape:'pointed',glass:m,z});
 }
 for(const s of [-1,1]){
  const x=c+s*.58;
  b(arm,x-.54,.31,1.08,2.44,.69,.72,wood);
  b(arm,x-.39,2.56,.78,.76,.73,.77,glass);
  for(let j=-1;j<=1;j++)b(arm,x+j*.21,2.57,.031,.74,.79,.82,wood);
  b(arm,x-.4,2.89,.8,.047,.83,.86,wood);
  b(arm,c+s*.135,1.33,.048,.58,.77,.94,metal);
  b(arm,c+s*1.44-.16,.26,.32,2.52,.72,1.03,trim);
  b(arm,c+s*1.44-.22,2.79,.44,.13,.71,1.16,trim);
  lamp(arm,c+s*2.07,1.98);
 }
 b(arm,c-.023,.3,.046,3.81,.87,.91,metal);
 b(arm,c-1.53,.028,3.06,.112,.59,2.35,trim);
 b(arm,c-1.46,.15,2.92,.117,.62,1.91,trim);
 // Address numerals in the stone above the springing.
 for(const [i,segments] of ['acdfg','abcdfg'].entries()){
  const x=c-.27+i*.29;
  for(const [j,l] of ['a','g','d'].entries())if(segments.includes(l))b(arm,x,5.28-j*.164,.185,.029,.51,.59,metal);
  for(const [j,l] of ['f','b','e','c'].entries())if(segments.includes(l))b(arm,x+j%2*.16,5.145-Math.floor(j/2)*.16,.025,.13,.505,.584,metal);
 }
 // Irregular vine clusters follow the photographed belt, clear of the doorway.
 for(let i=0;i<62;i++){
  const t=.66+i*.19,v=k.at(arm,t,5.93+.31*Math.sin(i*.4)+.14*Math.cos(i*1.7),.85);
  k.ngon(v.x,v.z,.26+.08*Math.cos(i),v.y-.22,v.y+.24,'paint:#455938',6,'paint:#647347',i);
 }
 k.gable({cx:1320.56,cz:812.8,w:20.16,d:10.97,rot:-.019},12.06,17.81,roof,sandstone,.23);
 k.gable({cx:1335.74,cz:821.8,w:28.87,d:10.26,rot:Math.PI/2-.018},12.08,17.88,roof,sandstone,.19);
 for(const t of [5.83,10.52]){
  b(arm,t-1.18,12.24,2.36,2.27,-2.88,-.45);
  sash(arm,t,12.53,2,1.78,.94,-.4);
  b(arm,t-1.31,14.54,2.62,.15,-3.11,-.23,roof);
 }
 for(const y of [.32,3.05,6.43,9.38]){
  sash(bar,1.86,y,3,2.05,.95);sash(bar,6.94,y,2,1.99);
  sash(east,2.41,y,2,1.98);sash(east,5.41,y,2,1.96);
 }
 const more=8.62;
 sash(east,more+1.59,.38,1,1.38,.91);
 sash(east,more+1.59,2.5,1,1.89,.9);
 sash(east,more-1.73,.97,1,1.53,.89);
 // Close exposed masonry returns between the photographed planes.
 skin(k.edge(1328.3,817.81,1330.61,818.39,[0,1]),2.4);
 skin(k.edge(1330.61,818.39,1330.71,820.2,[-1,0]),1.83);
 skin(k.edge(1330.99,830.12,1330.86,831.58,[-1,0]),1.69);
 skin(k.edge(1329.44,831.61,1330.86,831.58,[0,-1]),1.91);
 skin(k.edge(1315.4,818.1,1315,816.31,[-1,0]),1.84);
 const joint=k.edge(1328.34,817.81,1330.61,818.39,[0,1]);
 for(const y of [.29,2.61,6.24,9.18])sash(joint,1.25,y,2,1.94,.86,.52);
 k.gable({cx:1338.74,cz:834.3,w:5.52,d:4.05},12.14,16.61,roof,sandstone,.12);
 for(const y of [5.65,8.94])sash(east,more,y,2,2.2);
 b(east,more-1.12,.13,2.24,3.76,.48,.77,trim);
 b(east,more-.71,.22,1.42,3.01,.78,.82,wood);
 b(east,more-.49,2.04,.98,.93,.83,.86,glass);
 for(const t of [-.2,.2])b(east,more+t,2.05,.05,.91,.87,.9,wood);
 b(east,more-.49,2.44,.98,.05,.92,.94,wood);
 b(east,more-.89,.05,1.78,.16,.73,1.52,trim);
 lamp(east,more-1.35,2.31);
 facadeInscription(k,k.edge(1340.83,832.6,1340.62,821.78,[1,0]),'MORE',east.len-more,3.43,.21,.8,metal);
 b(east,more-.29,4.27,.58,.67,.51,.6,'paint:#894335');
 b(east,more-.05,4.29,.1,.63,.61,.65,trim);
 b(east,more-.27,4.54,.54,.1,.66,.69,trim);
 // Same spring and crown at each end of the through vault.
 const west=k.edge(1329.49,831.61,1329.49,836.49,[-1,0]),quad=k.edge(1340.86,832.6,1340.86,836.3,[1,0]);
 const crown=(t:number)=>3.06+1.85*Math.sqrt(Math.max(0,1-Math.pow((Math.abs(t)+1.4)/2.8,2)))/.866;
 for(const [f,x,w] of [[west,2.83,4.88],[quad,1.84,3.7]] as const){
  b(f,0,5.13,w,6.92,-.19,.48);
  b(f,0,.04,x-1.4,5.07,-.23,.54);
  b(f,x+1.4,.047,w-x-1.4,5.06,-.21,.55);
  sash(f,x,6.45,2,2.34);
  for(let j=0;j<32;j++){
   const t=-1.4+j*.0875,u=t+.0875;
   const p=(a:number,h:number,d:number)=>k.at(f,x+a,h,d);
   k.quad(p(t,crown(t),.53),p(u,crown(u),.53),p(u,5.14,.53),p(t,5.14,.53),sandstone,f.n);
   k.quad(p(t,crown(t),.65),p(u,crown(u),.65),p(u,crown(u)+.24,.65),p(t,crown(t)+.24,.65),trim,f.n);
   if(f===west)k.quad(p(t,crown(t),.63),p(u,crown(u),.63),p(u,crown(u),-12),p(t,crown(t),-12),sandstone);
  }
 }
 for(const t of [1.442,4.184])b(west,t,.06,.04,3.02,-11.99,.62,trim);
 }};
export default model;