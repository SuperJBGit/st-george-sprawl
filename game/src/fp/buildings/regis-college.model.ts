import type { BuildingModel, View } from '../kit/models';
import type { Frame } from '../kit/kit';

const view=(i:number,label:string,cam:View['cam'],look:View['look'],fov:number,w:number,h:number):View=>
 ({label,cam,look,fov,imageSize:[w,h],ref:'map-pipeline/reference/photos/regis-college/builder-review/sources/'+i+'.jpg'});
const model:BuildingModel={
 name:'Regis College',overlay:true,
 facades:[
 {
  "label": "Christie west",
  "a": [
   1314.41,
   997.6
  ],
  "b": [
   1313.87,
   1022.28
  ],
  "photos": 4
 },
 {
  "label": "Carriage porch",
  "a": [
   1307.9,
   1003.65
  ],
  "b": [
   1307.97,
   1010.12
  ],
  "photos": 3
 },
 {
  "label": "Christie south",
  "a": [
   1313.87,
   1022.28
  ],
  "b": [
   1332.52,
   1021.52
  ],
  "photos": 2
 },
 {
  "label": "Solarium",
  "a": [
   1332.58,
   1027.45
  ],
  "b": [
   1340.28,
   1027.38
  ],
  "photos": 2
 },
 {
  "label": "Atrium doors",
  "a": [
   1346.61,
   1023.39
  ],
  "b": [
   1358,
   1023.2
  ],
  "photos": 3
 },
 {
  "label": "Fontbonne cheek",
  "a": [
   1358,
   1023.2
  ],
  "b": [
   1358.03,
   1026.55
  ],
  "photos": 2
 },
 {
  "label": "North gable",
  "a": [
   1314.41,
   997.6
  ],
  "b": [
   1322.61,
   997.53
  ],
  "photos": 1
 }
],
 views:[
 view(0,'Crescent',[1285,2,1006],[1314,8.1,1009],59,800,600),
 view(3,'North passage',[1299,1.7,999],[1311,4.7,1007],65,800,600),
 view(2,'South passage',[1302,1.7,1019],[1311,5,1009],81,800,600),
 view(1,'Wellesley corner',[1289,2,1038],[1316,7,1015],67,800,600),
 view(4,'Solarium',[1329,2,1035],[1339,4,1026],81,800,598),
 view(5,'Atrium frontal',[1351,2,1034],[1351,4.4,1023],69,800,721),
 view(6,'Visitor steps',[1347,1.7,1031],[1352,3.8,1023],87,900,600)],
 build(k){
 const brick='brick:#994d40,#a48572', limestone='ashlar:#d0bd9d',cream='paint:#ddcfb4',iron='paint:#37373c', roof='slate:#565253',glass='glass:#2c3b44';
 const west=k.edge(1314.41,997.6,1313.87,1022.28,[-1,0]);
 const south=k.edge(1313.87,1022.28,1319.65,1022.23,[0,1]);
 const north=k.edge(1314.41,997.6,1322.61,997.53,[0,-1]);
 function box(f:Frame,t:number,y:number,w:number,h:number,a:number,b:number,m:string){k.boxF(f,t,y,w,h,a,b,m)}
 function sash(f:Frame,t:number,y:number,w:number,h:number,z:number,round=false){
  k.window(f,t,y,w,h,{shape:round?'round':'rect',z,glass,frame:cream,panes:round?[5,6]:[2,3],surround:limestone,sw:.13,proj:.23,recess:.16,keystone:round});
 }
 function wall(f:Frame,w:number,d:number){
  box(f,0,.02,w,11.51,-.03,d,brick);
  box(f,0,.03,w,1.44,d+.01,d+.13,limestone);
  for(const y of [1.5,5.52,10.52,11.27])box(f,-.04,y,w+.08,.18,d+.02,d+.28,limestone);
  box(f,-.09,11.46,w+.18,.25,d+.01,d+.4,cream);
 }
 wall(west,24.7,.88);wall(south,5.8,.48);wall(north,8.2,.5);
 for(const t of [1,2.44,3.88,6.1,8.1,10.1,12.1,14.1,16.1,18.1,20.1,22.1])sash(west,t,6.49,1.02,2.91,.91);
 for(const t of [1,2.4,3.8,13.5,14.9,16.3])sash(west,t,1.98,1.03,3.1,.92);
 for(const f of [south])for(const y of [2,6.45])for(const t of [1,2.5,4])sash(f,t,y,1.06,2.9,.53);
 const middle=k.edge(1319.66,1022.92,1326.02,1022.87,[0,1]);
 wall(middle,6.36,.46);
 for(const y of [2.05,6.4])for(const t of [1,2.5,4])sash(middle,t,y,1,2.79,.51);
 const bay=k.edge(1312.42,1017.18,1312.44,1019.38,[-1,0]);
 box(bay,-.54,.05,3.28,10.2,-1.31,.46,brick);
 box(bay,-.57,.03,3.34,1.55,.47,.67,limestone);
 for(const y of [2,6.51])for(const t of [-.23,1.21])sash(bay,t,y,1.12,2.92,.49);
 box(bay,-.72,10.26,3.64,.27,-1.41,.77,cream);
 k.gable({cx:1318.2,cz:1009.94,w:25.44,d:9.29,rot:Math.PI/2},11.68,15.4,roof,brick);
 for(const z of [1000.55,1019.28]){
  k.gable({cx:1316.5,cz:z,w:6.45,d:6.28},11.72,15.84,roof,brick);
  const f=k.edge(1313.275,z-3,1313.275,z+3,[-1,0]);
  for(let i=0;i<3;i++)sash(f,1.41+i*1.15,12.06,.81,1.38,.05);
 }
 for(const z of [1005,1009.8,1014.6]){
  const f=k.edge(1313.63,z-1,1313.63,z+1,[-1,0]);
  box(f,-.13,11.77,2.26,2.09,-2.73,.12,cream);
  sash(f,.31,11.98,1.38,1.66,.14);
  k.gable({cx:1314.87,cz:z,w:2.89,d:2.35},13.88,14.6,roof,cream,.12);
 }
 // Open drive through the porte-cochere. Arch rings span between masonry piers.
 const porch=k.edge(1307.91,1003.65,1307.91,1010.12,[-1,0]);
 box(porch,0,5.42,6.47,.9,-6.13,.3,brick);
 for(const y of [5.39,6.26,6.59])box(porch,-.17,y,6.81,.21,-6.12,.52,limestone);
 for(const z of [1004.1,1005.28,1008.48,1009.59]){
  for(const [y,h,r] of [[0,1.2,.45],[1.21,.23,.49],[1.45,3.65,.25],[5.11,.26,.42]])k.ngon(1307.8,z,r,y,y+h,limestone,16,cream);
 }
 for(const dir of [-1,1]){
  const z=dir<0?1003.65:1010.12,f=k.edge(1307.91,z,1314,z,[0,dir]);
  for(const t of [.12,5.15]){
   box(f,t,.04,.84,5.34,-.66,.06,brick);
   box(f,t-.04,.01,.92,1.03,-.75,.15,limestone);
   box(f,t+.27,1.05,.3,4.32,.08,.24,cream);
  }
  for(let i=0;i<26;i++){
   const x=.96+4.19*i/26,u=x+4.19/26;
   const h=(t:number)=>2.46+Math.sqrt(Math.max(0,2.095**2-(t-3.055)**2));
   const p=(t:number,v:number,d:number)=>k.at(f,t,v,d);
   for(const [a,b,m] of [[0,.32,limestone],[.32,3,brick]] as const){
    const y=(t:number)=>b===3?5.39:h(t)+b;
    k.quad(p(x,h(x)+a,.07),p(u,h(u)+a,.07),p(u,y(u),.07),p(x,y(x),.07),m,f.n);
   }
   k.quad(p(x,h(x),.07),p(u,h(u),.07),p(u,h(u),-.66),p(x,h(x),-.66),cream);
  }
 }
 box(west,7.24,.04,3.31,4.79,.89,1.02,iron);
 for(const t of [7.45,8.95])sash(west,t,.29,1.23,3.8,1.05);
 // Low masonry room at the garden.
 const sol=k.edge(1332.58,1027.45,1340.28,1027.38,[0,1]);
 box(sol,0,.04,7.7,6.39,-6.87,.02,brick);
 box(sol,-.06,.02,7.82,1.73,-6.9,.19,limestone);
 for(const t of [.83,4.19])sash(sol,t,2,2.47,3.84,.07,true);
 box(sol,-.13,6.46,7.96,.2,-6.98,.22,limestone);
 k.gable({cx:1336.43,cz:1024.04,w:6.9,d:7.8,rot:Math.PI/2},6.69,8.68,roof,brick,.1);
 const a=k.edge(1346.61,1023.39,1358,1023.2,[0,1]);
 box(a,0,.03,11.4,4.45,-5.49,.51,iron);
 box(a,.31,4.49,6.82,3.54,-5.58,.5,iron);
 const back=k.edge(1352.4,1017.91,1358,1017.81,[0,1]);
 box(back,0,4.53,5.6,6.48,-.16,.25,'brick:#754337');
 for(const y of [5.32,8.45])for(const t of [.4,3.15])sash(back,t,y,2.01,1.47,.3);
 for(const x of [-.76,.32]){
  for(let j=0;j<9;j++)box(a,x,.72-j*.077,.045,.88,1.55+j*.72,1.61+j*.72,cream);
  const p=(d:number,h:number)=>k.at(a,x,1.78-.107*d+h,d);
  k.quad(p(7.37,0),p(1.56,0),p(1.56,.058),p(7.37,.058),cream);
 }
 const ramp=(x:number,d:number)=>k.at(a,x,.894-.107*d,d);
 k.quad(ramp(-.79,8.2),ramp(.38,8.2),ramp(.38,1.42),ramp(-.79,1.42),limestone);
 function grid(t:number,y:number,w:number,h:number,n:number,d:number){
  box(a,t,y,w,h,.53,d,glass);
  for(let i=0;i<=n;i++)box(a,t+i*w/n,y,.071,h,d+.01,d+.13,cream);
  box(a,t,y+h*.48,w,.076,d+.14,d+.18,cream);
 }
 grid(.04,1.33,11.16,1.92,6,1.09);
 grid(1,4.52,5.62,1.98,9,.62);
 box(a,0,3.28,11.42,1.21,.52,1.56,iron);
 box(a,.26,6.54,6.88,1.52,.52,.88,iron);
 box(a,0,.02,11.39,1.28,.54,1.32,iron);
 for(const t of [1.54,2.76]){
  box(a,t,.72,1.21,2.54,1.33,1.39,cream);
  for(const y of [.96,1.95])box(a,t+.15,y,.9,y<1?.71:1.07,1.4,1.44,glass);
  box(a,t+.88,1.49,.05,.61,1.45,1.53,iron);
 }
 for(let i=0;i<5;i++)box(a,.45,.012+i*.144,9.97,.14,1.31,5.4-i*.69,'concrete:#b1a896');
 for(const t of [.48,2.49]){
  for(let i=0;i<5;i++)box(a,t,.15+i*.144,.055,.88,5.24-i*.69,5.3-i*.69,cream);
  const p=(d:number,h:number)=>k.at(a,t,2.12-.21*d+h,d);
  k.quad(p(5.3,0),p(1.6,0),p(1.6,.069),p(5.3,.069),cream);
 }
 const cheek=k.edge(1358,1023.2,1358.03,1026.55,[-1,0]);
 box(cheek,0,.045,3.35,6.14,.3,.53,'brick:#784539');
 box(cheek,0,6.19,3.37,.2,.26,.68,cream);
 box(cheek,.51,.29,1.28,2.56,.55,.66,iron);
 for(let i=0;i<11;i++)box(cheek,1.53,4.12+i*.1,1.13,.075,.55,.71,iron);
 }};
export default model;