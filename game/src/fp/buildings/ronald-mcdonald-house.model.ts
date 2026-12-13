import type { BuildingModel, View } from '../kit/models';
import type { Frame } from '../kit/kit';
const ref='map-pipeline/reference/photos/ronald-mcdonald-house/';
function view(file:string,label:string,cam:View['cam'],look:View['look'],fov:number,w:number,h:number):View{
 return {ref:ref+file,label,cam,look,fov,imageSize:[w,h]};
}
const model:BuildingModel={
 name:'Ronald McDonald House',overlay:true,
 facades:[
 {
  "label": "McCaul arrival",
  "a": [
   920,
   1540.17
  ],
  "b": [
   918.86,
   1559.86
  ],
  "photos": 1
 },
 {
  "label": "Court ribbons",
  "a": [
   855.74,
   1514.23
  ],
  "b": [
   856.21,
   1547.52
  ],
  "photos": 1
 },
 {
  "label": "South court",
  "a": [
   856.21,
   1547.52
  ],
  "b": [
   874.94,
   1547.3
  ],
  "photos": 1
 },
 {
  "label": "North court",
  "a": [
   855.74,
   1514.23
  ],
  "b": [
   876.64,
   1514.3
  ],
  "photos": 1
 },
 {
  "label": "Court notch",
  "a": [
   874.94,
   1547.3
  ],
  "b": [
   874.85,
   1540.7
  ],
  "photos": 1
 },
 {
  "label": "Inner brick return",
  "a": [
   874.85,
   1540.7
  ],
  "b": [
   884,
   1540.59
  ],
  "photos": 1
 }
],
 views:[
 view('builder-review/sources/0.jpg','McCaul',[941,1.67,1551],[920,6.4,1550],78,900,619),
 view('builder-review/sources/1.jpg','Arrival',[939,1.65,1572],[919,7.8,1550],72,900,563),
 view('builder-review/sources/2.jpg','West spine',[882,5.2,1531],[856,10,1532],83,900,600),
 view('builder-review/sources/3.jpg','Winter south',[860,11.1,1516],[866,5.8,1546],64,720,720),
 view('builder-review/sources/4.jpg','North return',[866,5,1546],[864,5.3,1515],75,854,675)],
 build(k){
 const brick='brick:#914b3d,#9c7562',white='paint:#d2d1cb',dark='paint:#373938',silver='paint:#949b99',glass='glass:#52707b',stone='concrete:#b6ada2';
 const north=k.edge(920,1540.17,920.11,1548.28,[1,0]),south=k.edge(918.75,1551.95,918.86,1559.86,[1,0]);
 const slot=k.edge(915.12,1548.34,915.16,1551.31,[1,0]);
 function b(f:Frame,x:number,y:number,w:number,h:number,a:number,d:number,m:string){k.boxF(f,x,y,w,h,a,d,m)}
 function pane(f:Frame,x:number,y:number,w:number,h:number,z:number,n:number){
  b(f,x,y,w,h,z,z+.044,glass);
  for(let i=0;i<=n;i++)b(f,x+i*w/n-.032,y,.064,h,z+.05,z+.14,white);
  for(const t of [y-.055,y+h+.01])b(f,x-.04,t,w+.08,.049,z+.06,z+.16,silver);
 }
 function windowBay(f:Frame,x:number,y:number,w:number){
  b(f,x-.1,y-.08,w+.2,2.24,.68,.74,dark);
  pane(f,x,y,w,2.09,.76,w>1.5?2:1);
  for(const t of [x-.151,x+w+.065])b(f,t,y-.01,.086,2.13,.76,1.015,brick);
  b(f,x-.13,y-.14,w+.26,.061,.8,1.06,stone);
 }
 for(const [f,h] of [[north,14.22],[south,13.91]] as const){
  const y=f===north?.02:3.31;
  b(f,0,y,f.len,h-y,-.43,f===south?1.33:.65,brick);
  b(f,-.06,h+.01,f.len+.12,.13,-.55,f===south?1.58:.91,dark);
  const front=f===north?f:{...f,o:f.o.clone().addScaledVector(f.n,.69)};
  for(let i=0;i<3;i++){
   const t=4.07+i*3.21+(f===north?.31:0);
   for(const [x,w] of f===north?[[1.14,1.07],[3.99,2.17],[7.16,.82]]:[[1.13,2.09],[4.84,.92],[7.03,.77]])windowBay(front,x,t,w);
  }
 }
 for(const t of [1.37,5.1])pane(north,t,.23,1.05,2.18,.72,2);
 // Stepped glass joint and deep south soffit.
 b(slot,-.18,.05,3.75,11.7,.17,.48,dark);
 for(let i=0;i<4;i++)pane(slot,-.14,.21+i*2.91,3.55,2.53,.53,3);
 for(const [f,x,z] of [[k.edge(920.11,1548.28,915.12,1548.34,[0,1]),5,14.21],[k.edge(915.16,1551.31,918.75,1551.95,[0,-1]),3.66,13.86]] as const){
  b(f,-.04,.13,x+.07,z-.13,.03,.43,brick);
 }
 b(north,7.92,.13,.21,13.98,-4.52,.53,brick);
 b(south,-.18,3.34,.24,10.48,-3.5,1.28,brick);
 b(south,0,.04,7.91,3.14,.14,.45,dark);
 pane(south,.03,.11,7.81,2.91,.49,7);
 b(south,-.08,3.19,8.12,.11,.38,1.74,white);
 for(const t of [.43,1.34,7.23])b(south,t,.03,.16,3.14,1.01,1.19,white);
 for(const t of [2.3,3.45]){
  b(south,t,.09,1.12,2.44,.67,.75,dark);
  pane(south,t+.09,.24,.94,2.09,.77,1);
  b(south,t+.78,.83,.039,.61,.93,1.02,silver);
 }
 b(south,.15,.02,1.43,1.66,2.1,2.57,stone);
 b(south,4.9,.03,7.37,1.56,2.12,2.64,stone);
 for(let i=0;i<18;i++)b(south,1.66+i*.18,.04,.045,1.39,2.35,2.41,dark);
 for(const y of [.14,1.36])b(south,1.6,y,3.28,.052,2.45,2.51,dark);
 for(const [j,segments] of ['abged','fgbc','abcdef'].entries()){
  const x=1.28-j*.28;
  for(const [i,l] of ['a','g','d'].entries())if(segments.includes(l))b(south,x,1.31-i*.15,.17,.024,2.59,2.63,dark);
  for(const [i,l] of ['b','f','c','e'].entries())if(segments.includes(l))b(south,x+i%2*.15,1.18-Math.floor(i/2)*.15,.021,.12,2.586,2.64,dark);
 }
 const spine=k.edge(855.74,1514.23,856.21,1547.52,[1,0]);
 const far=k.edge(856.21,1547.52,874.94,1547.3,[0,-1]),near=k.edge(855.74,1514.23,876.64,1514.3,[0,1]);
 function ribbons(f:Frame,w:number,n:number){
  b(f,0,.04,w,13.55,-.21,.46,silver);
  const pitch=w/n;
  for(let i=0;i<4;i++){
   const y=.1+i*3.37;
   for(let j=0;j<n;j++){
    const x=j*pitch;
    pane(f,x+.074,y+.14,pitch-.15,2.11,.51,6);
    b(f,x,y,.114,3.24,.67,.88,white);
    if(i>0)b(f,x+.16,y+.11,.69,.94,.69,.81,white);
    if(!i)b(f,x+.25,.04,.14,3.08,.89,1.14,stone);
   }
   b(f,-.03,y+2.34,w+.06,.96,.52,.86,white);
   for(let j=1;j<4;j++)b(f,0,y+2.34+j*.235,w,.021,.87,.9,silver);
  }
  b(f,-.08,13.6,w+.16,.095,-.28,.95,dark);
 }
 ribbons(spine,33.29,6);ribbons(far,18.73,4);ribbons(near,15.28,3);
 b(near,15.3,.02,5.6,13.62,.11,.86,brick);
 const notch=k.edge(874.94,1547.3,874.85,1540.7,[-1,0]);
 ribbons(notch,6.6,1);
 b(k.edge(874.85,1540.7,884,1540.59,[0,-1]),0,.06,9.15,13.46,.04,.63,brick);
 // Short side facing the arrival court. Do not extend down the hidden yard.
 const end=k.edge(918.86,1559.86,917.31,1559.88,[0,1]);
 b(end,0,3.32,2.1,10.56,-.19,.43,brick);
 pane(end,.03,.12,1.47,2.68,.5,2);
 for(let i=0;i<3;i++)pane(end,.05,4.07+i*3.21,.89,2.09,.49,1);
 // Small white pavilion at City jog, narrower at the roof.
 const pav=k.edge(863.19,1530.06,863.24,1533.75,[1,0]);
 b(pav,-.14,.04,3.98,2.92,-6.42,.14,white);
 const doors=k.edge(859.4,1533.79,863.24,1533.75,[0,1]);
 pane(doors,.34,.24,3.18,2.37,.27,3);
 pane(pav,.2,.18,3.24,2.48,.19,4);
 const corners=(lo:number,hi:number,y:number,front:number)=>[[lo,front],[hi,front],[hi,-6.43],[lo,-6.43]].map(([t,z])=>k.at(pav,t,y,z));
 for(let i=0;i<17;i++){
  const a=i/17,d=(i+1)/17;
  const row=(u:number)=>corners(-.24+u*1.1,3.93-u*1.1,2.97+u*4.51,.24-u*1.48);
  const p=row(a),q=row(d);
  for(let j=0;j<4;j++)k.quad(p[j],p[(j+1)%4],q[(j+1)%4],q[j],i%3?white:'paint:#c5c6c1');
  if(i===16)k.face(q,white);
 }
 }};
export default model;