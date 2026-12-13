import type { BuildingModel, View } from '../kit/models';
import type { Frame } from '../kit/kit';
const ref='map-pipeline/reference/photos/fasken-martineau-building/';
function view(file:string,label:string,cam:View['cam'],look:View['look'],fov:number,w:number,h:number):View{
 return {ref:ref+file,label,cam,look,fov,imageSize:[w,h]};
}
const model:BuildingModel={
 name:'Fasken Martineau Building',overlay:true,
 facades:[
 {
  "label": "Spadina west",
  "a": [
   405.11,
   729
  ],
  "b": [
   405.29,
   738.84
  ],
  "photos": 1
 },
 {
  "label": "655 arch",
  "a": [
   405.18,
   732.55
  ],
  "b": [
   405.24,
   735.96
  ],
  "photos": 1
 },
 {
  "label": "Splayed bay",
  "a": [
   405.29,
   738.84
  ],
  "b": [
   405.31,
   741.31
  ],
  "photos": 1
 },
 {
  "label": "Glen Morris return",
  "a": [
   405.31,
   741.31
  ],
  "b": [
   411.32,
   741.18
  ],
  "photos": 1
 }
],
 views:[
 view('simonp-2009.jpg','Spadina and Glen Morris',[385,1.65,749],[405,7.5,735],44,690,920),
 view('builder-review/sources/1.jpg','Porch south',[399,2.4,738.15],[403.4,3.69,734.31],73,900,600),
 view('builder-review/sources/2.jpg','Porch north',[398.75,2.32,731.3],[403.6,3.2,734.21],76,900,600)],
 build(k){
 const brick='brick:#a64e37,#b5836a',stone='ashlar:#a18a75',roof='slate:#3a404a',wood='paint:#322e2d',glass='glass:#36444c',cream='paint:#ded4bd',iron='paint:#202124';
 const west=k.edge(405.11,729,405.29,738.84,[-1,0]),south=k.edge(405.31,741.31,411.32,741.18,[0,1]);
 function b(f:Frame,x:number,y:number,w:number,h:number,a:number,d:number,m=brick){k.boxF(f,x,y,w,h,a,d,m)}
 function sash(f:Frame,c:number,y:number,w:number,h:number,round=false,z=1.81){
  k.window(f,c-w/2,y,w,h,{z,shape:round?'round':'rect',glass,frame:iron,panes:[w>1.2?3:1,2],surround:round?brick:stone,sw:.128,proj:.21,recess:.16,sill:stone});
  if(!round)b(f,c-w/2-.21,y+h+.14,w+.42,.21,z+.03,z+.24,stone);
  b(f,c-w/2+.014,y+h*.73,w-.028,.066,z+.1,z+.18,wood);
 }
 const c=5.14,r=1.26;
 for(const [x,w] of [[0,c-r],[c+r,9.84-c-r]]){
  b(west,x,.02,w,10.08,-.1,1.79);
  b(west,x,.04,w,1.13,1.8,1.93,stone);
 }
 b(west,c-r,5.64,r*2,4.43,-.05,1.79);
 b(west,0,9.98,9.85,.22,1.8,2.12,wood);
 for(const y of [5.82,7.69])b(west,0,y,9.84,.076,1.8,1.86);
 for(let i=0;i<3;i++)sash(west,4.84+i*1.409,5.98,.735,2.21,true);
 sash(west,1.89,5.91,1.78,2.46,true);sash(west,1.89,2.07,1.89,2.75);
 sash(west,8.49,2.05,1.55,2.77);
 for(const t of [1.9,8.51])sash(west,t,.32,1.18,.55,false,1.94);
 // Reveal, soffit and two radial courses.
 const spring=4.06;
 for(let i=0;i<32;i++){
  const a=i*Math.PI/32,d=(i+1)*Math.PI/32;
  const arc=(q:number,radius:number,z:number)=>k.at(west,c+radius*Math.cos(q),spring+radius*Math.sin(q),z);
  const top=(q:number)=>k.at(west,c+r*Math.cos(q),5.645,1.79);
  k.quad(arc(a,r,1.79),arc(d,r,1.79),top(d),top(a),brick,west.n);
  k.quad(arc(a,r,.32),arc(a,r,1.8),arc(d,r,1.8),arc(d,r,.32),cream);
  for(const [s,z] of [[r,1.94],[r+.164,2.03]]){
   k.quad(arc(a,s,z),arc(d,s,z),arc(d,s+.153,z),arc(a,s+.153,z),i%3===0?'paint:#8f432d':'paint:#b75b3d',west.n);
   k.quad(arc(a,s+ .153,z),arc(d,s+.153,z),arc(d,s+.153,1.8),arc(a,s+.153,1.8),brick);
  }
 }
 b(west,c-1.26,1.51,2.52,4.11,.18,.41,iron);
 b(west,c-1.235,4.63,2.47,.83,.43,.58,cream);
 b(west,c-.76,1.65,1.52,2.31,.42,.51,wood);
 for(const y of [2.08,3.06,4.04])b(west,c-.56,y,1.12,.71,.52,.56,glass);
 b(west,c-.6,2.05,1.2,.93,.58,.62,wood);
 b(west,c+.52,2.37,.05,.49,.58,.71,stone);
 b(west,c-.17,5.49,.34,.39,2.05,2.16,stone);
 for(const s of [-1,1]){
  const t=c+s*r;
  b(west,t+(s<0?-.42:-.04),3.91,.46,.17,1.83,2.16,stone);
  b(west,c+s*1.03-.11,3.35,.22,.22,.46,.76,cream);
 }
 b(west,c-1.38,.06,2.76,1.5,.43,3.18,brick);
 b(west,c-1.41,1.57,2.82,.11,.44,3.34,stone);
 for(let i=0;i<10;i++)b(west,c-1.21,.01+i*.165,2.42,.16,3.19,6.29-i*.31,stone);
 for(const x of [c-1.34,c+1.34]){
  b(west,x-.13,.034,.26,1.91,1.92,3.36);
  b(west,x-.18,1.96,.36,.118,1.94,3.45,stone);
  b(west,x-.084,2.77,.168,.127,1.93,3.47,iron);
  for(let i=0;i<10;i++)b(west,x-.026,2.09,.052,.66,2+i*.144,2.05+i*.144,iron);
  for(let i=0;i<10;i++){
   const z=3.42+i*.304,h=1.66-i*.16;
   b(west,x-.126,.025,.252,h+.2,z,z+.302);
   b(west,x-.032,h+.235,.064,.9,z+.07,z+.135,iron);
  }
  const pt=(z:number,y:number,u:number)=>k.at(west,x+u,2.88-(z-3.41)*.528+y,z);
  for(const u of [-.075,.075])k.quad(pt(3.4,0,u),pt(6.46,0,u),pt(6.46,.12,u),pt(3.4,.12,u),iron);
  k.quad(pt(3.4,.12,-.075),pt(6.46,.12,-.075),pt(6.46,.12,.075),pt(3.4,.12,.075),iron);
 }
 // Polygonal corner and the first documented southern axis.
 const points=[[403.49,738.86],[402.89,739.74],[402.94,741.18],[404.07,742.01],[405.41,742.02]];
 for(let i=0;i<4;i++){
  const [x,z]=points[i],[u,v]=points[i+1],f=k.edge(x,z,u,v,[z-v,u-x]);
  b(f,0,.07,f.len,9.92,-.79,.04);
  b(f,0,.038,f.len,1.15,.05,.16,stone);
  for(const y of [2.02,6.05])sash(f,f.len/2,y,f.len*.53,2.84,false,.06);
  b(f,0,9.53,f.len,.48,.07,.27,wood);
 }
 b(south,0,.02,6,10.05,-.06,.62);
 b(south,0,.04,6,1.13,.63,.77,stone);
 for(const y of [2.03,6.05])sash(south,1.74,y,1.21,2.53,true,.66);
 b(south,0,9.83,6,.31,.68,.88,wood);
 k.gable({cx:407.11,cz:735.16,w:12.62,d:7.53,rot:Math.PI/2},10.17,13.29,roof,brick,.19);
 for(const [z,w,h] of [[730.88,3.9,12.94],[735.12,2.43,11.91],[740.26,3.52,13.66]]){
  const x=z>739?402.62:403.14,f=k.edge(x,z-w/2,x,z+w/2,[-1,0]);
  k.gable({cx:x+2.11,cz:z,w:4.22,d:w},10.22,h,roof,wood,.21);
  b(f,0,9.96,w,.26,-1.43,.16,wood);
  for(let j=0;j<2;j++)sash(f,w/2+(j-.5)*.75,10.25,.54,z>739?1.49:.68,false,.04);
  if(z>739)for(let i=-2;i<=2;i++)b(f,w/2+i*.49,10.01,.072,2.71-Math.abs(i)*.74,.31,.4,cream);
 }
 }};
export default model;