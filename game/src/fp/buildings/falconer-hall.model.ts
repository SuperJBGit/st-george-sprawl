import type { BuildingModel, View } from '../kit/models';
import type { Frame } from '../kit/kit';
const ref='map-pipeline/reference/photos/falconer-hall/';
function view(file:string,label:string,cam:View['cam'],look:View['look'],fov:number,w:number,h:number):View{
 return {ref:ref+file,label,cam,look,fov,imageSize:[w,h]};
}
const model:BuildingModel={
 name:'Falconer Hall',overlay:true,
 facades:[
 {
  "label": "Park gables",
  "a": [
   1140.92,
   625.47
  ],
  "b": [
   1143.67,
   647.58
  ],
  "photos": 1
 },
 {
  "label": "Columned porch",
  "a": [
   1141.79,
   632.27
  ],
  "b": [
   1141.78,
   635.39
  ],
  "photos": 1
 },
 {
  "label": "Palm Room",
  "a": [
   1113.37,
   652.04
  ],
  "b": [
   1127.13,
   651.49
  ],
  "photos": 1
 },
 {
  "label": "Solarium",
  "a": [
   1127.89,
   655.94
  ],
  "b": [
   1138.24,
   655.9
  ],
  "photos": 1
 },
 {
  "label": "Billiard bay",
  "a": [
   1113.44,
   640.02
  ],
  "b": [
   1113.37,
   652.04
  ],
  "photos": 1
 },
 {
  "label": "Kitchen wing",
  "a": [
   1111.28,
   629.55
  ],
  "b": [
   1111.22,
   639.87
  ],
  "photos": 1
 },
 {
  "label": "North chimney",
  "a": [
   1130,
   625.61
  ],
  "b": [
   1140.92,
   625.47
  ],
  "photos": 1
 }
],
 views:[
 view('builder-review/sources/ref0.jpg','Park lawn',[1169,1.6,640],[1142,6.5,637],67,856,543),
 view('builder-review/sources/ref1.jpg','North stack',[1155,1.7,614],[1139,7,630],70,819,607),
 view('builder-review/sources/ref2.jpg','Stone portal',[1150,1.63,633],[1142,3.06,634],51,497,570),
 view('builder-review/sources/ref3.jpg','Palm',[1122,1.7,665],[1123,5.9,652],44,454,590),
 view('builder-review/sources/ref4.jpg','Stepped stack',[1129,2,664],[1126,10,652],45,381,420),
 view('builder-review/sources/ref5.jpg','Winter drive',[1120,2,681],[1126,6,652],73,800,599),
 view('builder-review/sources/ref6.jpg','Billiard corner',[1098,2,665],[1116,6,645],69,772,565),
 view('builder-review/sources/ref7.jpg','West porch',[1104.7,1.7,638.9],[1112,4.8,640],108,731,532)],
 build(k){
 const brick='brick:#804136,#987162',stone='ashlar:#d0bda1',oak='paint:#42312e',cream='paint:#e3cfaf',slate='slate:#4d4b4f',iron='paint:#282523',glass='glass:#47545b';
 const e=k.edge(1140.92,625.47,1140.88,632.27,[1,0]),entry=k.edge(1141.79,632.27,1141.78,635.39,[1,0]),g=k.edge(1143.71,640,1143.67,647.58,[1,0]);
 const s=k.edge(1113.37,652.04,1127.13,651.49,[0,1]),w=k.edge(1113.44,640.02,1113.37,652.04,[-1,0]),dining=k.edge(1111.28,629.55,1111.22,639.87,[-1,0]);
 function b(f:Frame,x:number,y:number,w:number,h:number,a:number,d:number,m=brick){k.boxF(f,x,y,w,h,a,d,m)}
 function skin(f:Frame,len:number,h=9){
  b(f,0,.02,len,h,-.19,.43);
  b(f,-.03,h-.15,len+.06,.22,.44,.72,oak);
  b(f,0,.03,len,.8,.45,.56,stone);
 }
 function bank(f:Frame,c:number,y:number,n:number,h:number,p=.9,z=.46){
  const l=c-n*p/2;
  b(f,l-.13,y-.16,n*p+.26,.14,z,z+.36,stone);
  b(f,l-.09,y+h+.02,n*p+.18,.17,z,z+.29,stone);
  for(let i=0;i<n;i++){
   const a=l+i*p;
   b(f,a,y,p-.02,h,z,z+.045,glass);
   b(f,a+p/2,y,.026,h,z+.06,z+.102,cream);
   for(let j=1;j<4;j++)b(f,a+.02,y+j*h/4,p-.07,.041,z+.11,z+.15,cream);
  }
  for(let i=0;i<=n;i++)b(f,l+i*p-.059,y,.114,h,z+.16,z+.27,stone);
 }
 function stack(x:number,z:number,h:number){
  const f=k.edge(x-1,z,x+1,z,[0,1]);
  b(f,0,7.51,2,h-7.51,-1,.35);
  b(f,-.1,h+.01,2.2,.26,-1.12,.46);
  for(let i=0;i<3;i++)k.ngon(x-.6+i*.6,z-.29,.19,h+.28,h+.97,brick,10,iron);
 }
 function half(f:Frame,c:number,width:number,y:number,rise:number,z:number){
  k.face([k.at(f,c-width/2,y,z),k.at(f,c+width/2,y,z),k.at(f,c,y+rise,z)],cream,f.n);
  for(let i=-4;i<=4;i++)b(f,c+i*width/10-.062,y,.124,rise*(1-Math.abs(i)/5),z+.01,z+.13,oak);
 }
 function bow(f:Frame,c:number,r:number,proj:number){
  for(let i=0;i<5;i++){
   const p=(j:number)=>k.at(f,c-r*Math.cos(j*Math.PI/5),0,.49+proj*Math.sin(j*Math.PI/5));
   const a=p(i),u=p(i+1),mid=p(i+.5),h=k.edge(a.x,a.z,u.x,u.z,[mid.x-f.o.x-f.u.x*c,mid.z-f.o.z-f.u.z*c]);
   b(h,0,.07,h.len,8.9,-.75,.15);
   for(const y of [1.13,5.39])bank(h,h.len/2,y,1,2.53,h.len*.88,.19);
  }
 }
 skin(e,6.8);skin(entry,3.12);skin(g,7.59);skin(s,13.77);skin(w,12.02);skin(dining,10.32,5.68);
 const link=k.edge(1142.3,635.42,1142.27,639.99,[1,0]);
 skin(link,4.59);
 for(const y of [1.61,5.81])bank(link,2.27,y,3,1.85,.85);
 b(e,1.32,.51,4.24,4.36,.44,1.47);
 bank(e,3.44,1.34,4,2.84,.96,1.5);
 for(const t of [1.92,4.79])bank(e,t,5.56,2,2.08,.74);
 bow(g,3.31,2.33,1.87);
 bank(g,3.31,9.82,3,1.45,.75);
 k.gable({cx:1137.6,cz:643.76,w:13.12,d:7.81},9.06,13.72,slate,brick,.21);
 k.gable({cx:1136,cz:636.46,w:22.08,d:11.04,rot:Math.PI/2},9.09,13.51,slate,brick,.18);
 b(e,1.25,9.43,4.16,1.89,-2.1,.18);bank(e,3.36,9.66,4,1.45,.84,.21);
 b(e,1.09,11.33,4.5,.17,-2.23,.53,slate);
 stack(1140,626,15.25);stack(1136.12,639,14.56);
 const north=k.edge(1130,625.61,1140.92,625.47,[0,-1]);
 skin(north,10.93);b(north,8.42,.18,1.7,12.59,.58,1.1);
 // Entrance barrel, raised landing, moulded spring and curved pediment.
 const c=1.56;
 b(entry,.44,.85,2.24,2.95,.46,.57,oak);
 for(const t of [.59,1.61]){b(entry,t,1,.89,2.56,.58,.65,iron);b(entry,t+.12,2,.65,1.15,.66,.7,glass)}
 for(const x of [.18,2.94]){
  b(entry,x-.27,.11,.54,1.25,.49,2.04,stone);
  const p=k.at(entry,x,0,1.73);
  for(const [y,h,r] of [[1.37,.14,.33],[1.52,3.2,.212],[4.73,.22,.37]])k.ngon(p.x,p.z,r,y,y+h,stone,18,cream);
  b(entry,x-.23,1.4,.46,3.56,.51,.8,stone);
 }
 for(let i=0;i<6;i++)b(entry,.49,.013+i*.142,2.14,.14,.59,3.31-i*.28,stone);
 for(const z of [2,2.56,3.1])b(entry,.48,.82-(z-2)*.51,.044,.88,z,z+.047,iron);
 const rail=(z:number,y:number)=>k.at(entry,.48,1.74-(z-2)*.51+y,z);
 k.quad(rail(2,0),rail(3.17,0),rail(3.17,.061),rail(2,.061),iron);
 for(const [y,r,z] of [[3.46,1.09,2.02],[5.08,.83,2.24]]){
  for(let i=0;i<24;i++){
   const p=(j:number,w:number,d:number)=>k.at(entry,c+w*Math.cos(j*Math.PI/24),y+w*Math.sin(j*Math.PI/24),d);
   k.quad(p(i,r,z),p(i+1,r,z),p(i+1,r+.17,z),p(i,r+.17,z),stone,entry.n);
   k.quad(p(i,r,z),p(i+1,r,z),p(i+1,r,.55),p(i,r,.55),cream);
  }
 }
 b(entry,-.22,4.96,3.56,.24,.53,2.19,stone);
 b(entry,.59,3.82,1.94,.79,.48,.64,cream);
 b(entry,1.4,3.97,.32,.31,1.12,1.42,iron);
 b(entry,1.53,4.3,.06,.28,1.25,1.31,iron);
 bank(entry,1.58,6.18,2,1.44,.82);
 // Rounded Palm Room and billiard room.
 bow(s,3.39,2.52,2.17);bow(s,9.52,2.23,1.06);
 bow(w,8.48,1.65,1.17);
 for(const [x,z,width] of [[1116.76,654.51,6.6],[1122.89,653.01,5.69]]){
  k.gable({cx:x,cz:z-4.5,w:9,d:width,rot:Math.PI/2},9.1,13.26,slate,brick,.19);
 }
 half(s,9.52,5.72,9.08,4.19,1.66);
 b(s,6.69,9.01,5.69,.25,1.67,1.91,oak);
 bank(s,9.52,9.46,2,1.14,.63,1.83);
 for(const sign of [-1,1]){
  const p=(x:number,y:number)=>k.at(s,9.52+sign*x,y,1.96);
  k.quad(p(0,13.29),p(3,9.1),p(3,9.4),p(0,13.59),oak,s.n);
 }
 for(let i=0;i<5;i++)b(s,11.37+i*.226,7.88+i*.71,4.09-i*.452,.72,.17,1.22);
 k.gable({cx:1133.36,cz:647.32,w:6.75,d:6.45,rot:Math.PI/2},9.11,12.26,slate,brick,.16);
 const rear=k.edge(1127.13,651.49,1138.15,649.62,[0,1]);
 b(rear,0,5.04,11.21,3.99,-.3,.56);
 for(const t of [2.4,6.2,9.6])bank(rear,t,5.53,2,2.37,.87,.6);
 bank(rear,6.26,9.42,2,1.11,.72,.86);
 bank(s,3.39,9.87,3,1.7,.68,2.88);
 stack(1126.58,651.73,14.92);stack(1115.06,649.2,14.39);
 const sol=k.edge(1127.89,655.94,1138.24,655.9,[0,1]);
 b(sol,0,.025,10.36,4.87,-6.48,.12);
 b(sol,-.18,4.92,10.72,.26,-6.61,.26,stone);
 bank(sol,5.17,.81,10,3.45,.98,.16);
 for(const x of [1127.89,1138.24]){
  const f=k.edge(x,650,x,655.9,[x<1130?-1:1,0]);bank(f,3.1,.85,4,3.31,1.17,.18);
 }
 for(const t of [2.18,4.07])for(const y of [.5,2.31])bank(dining,t,y,1,y<1?1.26:1.91,1.12);
 bank(dining,8.02,2.33,3,2.19,.91);
 b(dining,5.92,5.72,4.44,3.3,.12,.57,cream);
 for(let i=0;i<8;i++)b(dining,6+i*.59,5.74,.115,3.29,.59,.69,oak);
 bank(dining,8.06,6.51,3,1.8,.81,.7);
 k.gable({cx:1115.61,cz:637.67,w:10.21,d:4.72},9.09,11.94,slate,oak,.2);
 half(dining,8.08,4.66,9.09,2.86,.77);
 b(w,.79,.23,1.34,2.88,.48,.68,oak);
 k.gable({cx:1112.35,cz:641.5,w:2.26,d:2.32},3.21,4.39,slate,cream,.14);
 b(w,.22,3.1,2.46,.13,.45,2.27,oak);
 for(let i=0;i<5;i++)b(w,.69,.02+i*.13,1.62,.121,.71,3.02-i*.31,stone);
 stack(1115.9,634.21,14.78);
 }};
export default model;