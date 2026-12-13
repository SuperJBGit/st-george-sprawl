import type { BuildingModel, View } from '../kit/models';
import type { Frame } from '../kit/kit';
import { facadeInscription } from '../kit/facadeInscription';
const ref='map-pipeline/reference/photos/muzzo-family-alumni-hall/';
function view(file:string,label:string,cam:View['cam'],look:View['look'],fov:number,w:number,h:number):View{
 return {ref:ref+file,label,cam,look,fov,imageSize:[w,h]};
}
const model:BuildingModel={
 name:'Muzzo Family Alumni Hall',overlay:true,
 facades:[
 {
  "label": "St Joseph five bays",
  "a": [
   1374.38,
   911.25
  ],
  "b": [
   1354.2,
   912.13
  ],
  "photos": 1
 },
 {
  "label": "West cheek",
  "a": [
   1354.2,
   912.13
  ],
  "b": [
   1354.26,
   920.99
  ],
  "photos": 1
 },
 {
  "label": "121 entrance",
  "a": [
   1354.26,
   920.99
  ],
  "b": [
   1350.34,
   921.16
  ],
  "photos": 1
 },
 {
  "label": "West projection",
  "a": [
   1350.34,
   921.16
  ],
  "b": [
   1350.73,
   930.84
  ],
  "photos": 1
 },
 {
  "label": "Library east",
  "a": [
   1374.38,
   911.25
  ],
  "b": [
   1375.55,
   936.9
  ],
  "photos": 1
 },
 {
  "label": "Roof louvres",
  "a": [
   1355.69,
   920.4
  ],
  "b": [
   1361.6,
   920.16
  ],
  "photos": 1
 }
],
 views:[
 view('simonp-2009-alumni-hall.jpg','Northwest corner',[1334,1.8,895],[1355,8,913],51,900,675),
 view('builder-review/sources/1.jpg','121 approach',[1351,1.7,894],[1352,4.6,921],57,900,600),
 view('builder-review/sources/4.jpg','Door detail',[1352.37,4.55,917.92],[1352.27,4.14,920.5],54,533,800),
 view('builder-review/sources/east.png','Library plaza',[1395,1.8,893],[1372,8,921],57,800,637)],
 build(k){
 const front=k.edge(1374.38,911.25,1354.2,912.13,[0,-1]),cheek=k.edge(1354.2,912.13,1354.26,920.99,[-1,0]);
 const door=k.edge(1354.26,920.99,1350.34,921.16,[0,-1]),side=k.edge(1350.34,921.16,1350.73,930.84,[-1,0]);
 const east=k.edge(1374.38,911.25,1376.22,951.33,[1,0]), annex=k.edge(1350.34,921.16,1343.82,921.36,[0,-1]);
 const stone='ashlar:#c6bca9',pale='paint:#d6cdbc',trim='paint:#aca294',metal='paint:#28272a',glass='glass:#344956',wood='paint:#6d3926',gold='paint:#c09e57';
 function b(f:Frame,t:number,y:number,w:number,h:number,a:number,d:number,m=stone){k.boxF(f,t,y,w,h,a,d,m)}
 function opening(f:Frame,t:number,y:number,w:number,h:number,grille=false){
  b(f,t-.09,y-.08,w+.18,h+.16,.485,.55,metal);
  b(f,t,y,w,h,.56,.585,glass);
  for(const x of [t-.19,t+w+.1])b(f,x,y-.11,.09,h+.21,.57,.84,pale);
  b(f,t-.22,y-.19,w+.44,.082,.59,.93,trim);
  b(f,t-.17,y+h+.09,w+.34,.08,.59,.81,pale);
  if(grille){for(let j=0;j<10;j++)b(f,t+j*w/10,y,.034,h,.61,.72,metal)}
  else{
   b(f,t,y+.41,w,.069,.607,.7,metal);
   b(f,t+w/2,y,.054,.4,.62,.69,metal);
  }
 }
 function elevation(f:Frame,len:number,centres:number[],base=true,entry=false){
  b(f,0,.012,len,16.04,-.06,.48);
  b(f,0,2.68,len,4.08,.49,.51,stone);
  for(const y of [2.44,6.8,7.52,15.7,16.08,17.21])b(f,-.035,y,len+.07,.16,.515,.87,pale);
  for(let i=0;i<centres.length;i++){
   const c=centres[i],w=entry?1.42:1.59;
   if(!entry){
    if(base)opening(f,c-.75,.48,1.5,1.34,true);
    opening(f,c-w/2,3.04,w,3.32);
   }
   for(const y of [8.02,12.28])opening(f,c-w/2,y,w,2.83);
   b(f,c-.89,11.16,1.78,.85,.53,.66,pale);
   b(f,c-.76,11.25,1.52,.67,.68,.72,stone);
   if(i){
    const x=(c+centres[i-1])/2;
    b(f,x-.51,7.72,1.02,7.93,.56,.735,pale);
    for(let j=0;j<8;j++)b(f,x-.435+j*.12,7.77,.043,7.81,.75,.795,trim);
   }
  }
  let start=0;
  for(const c of centres){
   b(f,start,16.25,c-1.02-start,.94,.05,.69);
   for(let j=0;j<6;j++)b(f,c-.94+j*.35,16.26,.13,.92,.11,.6,pale);
   start=c+1.02;
  }
  b(f,start,16.25,len-start,.94,.05,.69);
 }
 elevation(front,20.21,[2.26,6.18,10.1,14.02,17.94]);
 elevation(cheek,8.87,[2.22,6.22]);
 elevation(door,3.93,[1.97],true,true);
 elevation(side,9.68,[3.07],false);
 elevation(east,25.68,[2.18,6.36,10.54,14.72,18.9,23.08]);
 for(const t of [0,20.21])b(front,t-.52,.024,1.04,17.33,-.59,.53);
 b(side,8.1,5.45,1.46,13.61,-.88,1.23);
 b(side,7.99,18.79,1.68,.34,-1,1.36,pale);
 b(annex,0,.03,6.52,5.41,.01,.49);
 b(annex,0,5.46,6.52,.2,-.39,.71,pale);
 opening(annex,2.74,.49,1.9,1.34,true);
 const vents=k.edge(1355.69,920.4,1361.6,920.16,[0,-1]);
 for(let i=0;i<10;i++)b(vents,0,17.71+i*.17,5.9,.108,.33,.59,metal);
 facadeInscription(k,front,'MUZZO FAMILY ALUMNI HALL',10.1,7.05,.35,.89,gold,.44);
 facadeInscription(k,door,'ALUMNI HALL',1.97,6.94,.22,.9,gold);
 function line(f:Frame,x:number,y:number,u:number,v:number,z:number,r:number,m:string){
  const l=Math.hypot(u-x,v-y),a=(v-y)*r/l,c=(x-u)*r/l;
  k.quad(k.at(f,x+a,y+c,z),k.at(f,u+a,v+c,z),k.at(f,u-a,v-c,z),k.at(f,x-a,y-c,z),m,f.n);
 }
 for(const i of [2,3]){
  const x=10.1-(23.82*.44)/2+i*.44;
  for(const y of [7.05,7.4])line(front,x,y,x+.34,y,.89,.012,gold);
  line(front,x,7.05,x+.34,7.4,.89,.012,gold);
 }
 for(const t of [1.61,2.11])facadeInscription(k,door,'1',t,5.89,.24,.78,gold);
 for(const [x,y,u,v] of [[0,0,.15,0],[0,0,.15,.16],[.15,.16,.15,.24],[.15,.24,0,.24]])line(door,1.78+x,5.89+y,1.78+u,5.89+v,.78,.013,gold);
 b(door,1,2.5,1.92,3.26,.52,.59,metal);
 for(const x of [.75,2.97])b(door,x,2.48,.2,3.33,.54,1.04,pale);
 b(door,.74,5.79,2.45,.09,.55,1.05,pale);
 for(const t of [1.07,1.97]){
  b(door,t,2.56,.889,2.41,.61,.68,wood);
  b(door,t+.13,4.18,.63,.58,.69,.714,glass);
  for(const y of [2.89,3.79])b(door,t+.13,y,.64,y<3?.77:.26,.695,.76,'paint:#854731');
  b(door,t,2.58,.88,.23,.7,.74,trim);
  b(door,t+(t<1.5?.77:.07),3.32,.065,.42,.78,.86,gold);
 }
 b(door,1.08,5.02,1.77,.63,.62,.7,glass);
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){
  const t=1.08+i*.354,y=5.02+j*.315;
  line(door,t,y,t+.354,y+.315,.743,.021,wood);
  line(door,t,y+.315,t+.354,y,.748,.021,wood);
 }
 for(const t of [.43,3.48]){
  b(door,t-.08,3.73,.16,.55,.53,1.09,metal);
  b(door,t-.13,4.24,.26,.53,.88,1.17,'paint:#e2cea0');
  for(const y of [4.14,4.79])b(door,t-.18,y,.36,.094,.82,1.23,metal);
  for(const x of [t-.14,t+.12])b(door,x,4.24,.032,.54,1.18,1.21,metal);
 }
 for(let i=0;i<15;i++)b(door,.51,.01+i*.17,2.91,.169,.53,6.36-i*.3,stone);
 for(const t of [.52,1.96,3.38]){
  for(let j=0;j<6;j++)b(door,t,.15+j*.476,.044,.94,6.25-j*.84,6.31-j*.84,metal);
  for(const y of [.68,1.1]){
   const p=(x:number,d:number,h:number)=>k.at(door,t+x,y+(6.26-d)*.563+h,d);
   for(const x of [-.028,.028])k.quad(p(x,6.26,0),p(x,2.04,0),p(x,2.04,.054),p(x,6.26,.054),metal);
   for(const h of [0,.054])k.quad(p(-.028,6.26,h),p(.028,6.26,h),p(.028,2.04,h),p(-.028,2.04,h),metal);
  }
  b(door,t-.01,3.46,.06,.06,1.03,2.05,metal);
 }
 }};
export default model;