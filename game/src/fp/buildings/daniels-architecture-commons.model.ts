import type {Kit,Frame,V2,Shape} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const rock='rubble:#957967',cut='ashlar:#b19781',cream='paint:#e9e3d6',white='paint:#f1eee3',dark='paint:#363433',glass='glass:#35404a',wood='paint:#63412b',rail='paint:#a37d53',slate='slate:#514b46';
type Hole=[number,number,number,number,Shape?,boolean?];
function build(k:Kit){
 const f=k.edge(404.18,681.7,404.18,701.44,[-1,0]);
 const B=(x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
 const P=(x:number,y:number,z:number)=>k.at(f,x,y,z);
 function sheet(g:Frame,border:V2[],z:number,m:string,holes:Hole[],depth:number){
  const project=(a:V2[],t:number)=>a.map(([x,y])=>k.at(g,x,y,t));
  const loops=holes.map(([x,y,w,h,s])=>k.outline(x,y,w,h,s));
  k.face(project(border,z),m,g.n,loops.map(a=>project(a,z)));
  holes.forEach(([x,y,w,h,s,pass],i)=>{
   const path=loops[i],a=project(path,z),back=z-(s==='round'&&!pass?.274:depth),b=project(path,back);
   for(let j=0;j<a.length;j++)k.quad(a[j],a[(j+1)%a.length],b[(j+1)%a.length],b[j],m===rock?cut:cream);
   if(pass)return;
   k.face(b,glass,g.n);
   k.face(project(path,back+.05),white,g.n,[project(k.outline(x,y,w,h,s,-.067),back+.05)]);
   const bar=(t:number,v:number,l:number,r:number)=>k.boxF(g,t,v,l,r,back+.016,back+.086,cream);
   const cy=y+h-(s==='round'?w*.5:0);
   bar(x+.04,y+(cy-y)*.49,w-.08,.05);
   for(let j=1;j<4;j++)bar(x+w*j/4-.013,y+(cy-y)*(s==='round'?0:.5),.026,(cy-y)*(s==='round'?1:.5)-.032);
   if(s==='round'){
    bar(x+.01,cy-.025,w-.02,.05);
    for(let j=1;j<6;j++){
     const point=(r:number,u:number)=>k.at(g,x+w/2+r*Math.cos(Math.PI*j/6+u),cy+r*Math.sin(Math.PI*j/6+u),back+.09);
     k.quad(point(.04,-.018),point(w*.47,-.018),point(w*.47,.018),point(.04,.018),cream,g.n);
    }
   }
   k.boxF(g,x-.053,y-.095,w+.106,.088,z-.06,z+.108,white);
  });
 }
 const rect=(x:number,y:number,w:number,h:number)=>k.outline(x,y,w,h);
 // The inset door plane remains outside the City shell.
 B(3.37,-.1,16.28,11.64,-.77,.012,cream);
 B(.07,.02,3.36,9.18,-1.63,.03,rock);
 sheet(f,rect(.05,.09,3.38,9.14),.23,rock,[[1.06,3.49,.46,1.3]],.18);
 B(.03,9.16,3.42,.21,-1.7,.35,dark);
 sheet(f,rect(3.41,.07,16.2,6.94),1.53,rock,[
  [4.46,2.96,2.18,2.31,'round'],[16.45,2.96,2.18,2.31,'round'],
  [7.96,1.99,3.22,3.97,'round',true],[11.91,1.99,3.22,3.97,'round',true]],1.24);
 for(const x of [3.415,19.592])B(x,.09,.027,6.91,-.5,1.524,rock);
 for(const cx of [5.55,9.57,13.52,17.54]){
  const radius=cx===5.55||cx===17.54?1.09:1.61,cy=radius<1.2?4.18:4.35;
  for(let i=0;i<15;i++){
   const a=Math.PI*(i+.035)/15,b=Math.PI*(i+.965)/15;
   const p=(angle:number,r:number,z:number)=>P(cx+r*Math.cos(angle),cy+r*Math.sin(angle),z);
   const r=radius+.29+(i===7?.11:0);
   k.quad(p(a,radius,1.61),p(b,radius,1.61),p(b,r,1.61),p(a,r,1.61),i%2?cut:rock,f.n);
   k.quad(p(a,r,1.528),p(b,r,1.528),p(b,r,1.61),p(a,r,1.61),cut);
  }
 }
 for(const x of [7.51,11.55,15.54]){
  B(x-.44,4.22,.88,.15,1.46,1.68,cut);
  B(x-.43,1.94,.86,.23,1.44,1.67,cut);
 }
 for(const x of [9.31,11.82]){
  B(x,1.99,1.74,3.28,.02,.082,wood);
  B(x+.086,4.52,1.57,.59,.09,.136,glass);
  for(let j=1;j<=4;j++)B(x+j*.33,4.53,.032,.58,.14,.18,cream);
  for(const t of [.13,.92]){
   B(x+t,2.09,.69,2.34,.093,.161,wood);
   B(x+t+.088,2.75,.514,1.56,.166,.19,glass);
   B(x+t+.05,2.82,.046,.36,.19,.247,cut);
  }
 }
 B(7.6,1.84,7.87,.16,.03,1.92,cut);
 B(7.58,6.44,7.99,.62,1.47,1.66,white);
 sheet(f,rect(7.54,7.02,8.04,4.54),.324,cream,[[8.89,7.606,1.179,2.275],[13.018,7.606,1.179,2.275]],.252);
 B(7.53,11.21,8.09,.22,.29,.59,white);
 // Original five-row capitals for the historic signboard.
 const letters:Record<string,number[]>={A:[2,5,7,5,5],C:[7,4,4,4,7],D:[6,5,5,5,6],E:[7,4,6,4,7],H:[5,5,7,5,5],I:[7,2,2,2,7],L:[4,4,4,4,7],M:[5,7,7,5,5],N:[5,7,7,7,5],O:[7,5,5,5,7],R:[6,5,6,5,5],S:[7,4,7,1,7],T:[7,2,2,2,2],U:[5,5,5,5,7]};
 [...'DANIELS ARCHITECTURE COMMONS'].forEach((ch,i)=>letters[ch]?.forEach((bits,j)=>{
  for(let bit=0;bit<3;bit++)if(bits&(4>>bit)){
   const x=8.67+i*.209+bit*.049,y=6.876-j*.063;
   k.quad(P(x,y,1.665),P(x+.047,y,1.665),P(x+.047,y+.062,1.665),P(x,y+.062,1.665),dark,f.n);
  }
 }));
 // Faceted clapboard bays, including angled sashes and shaded undersides.
 for(const x of [5.55,17.54]){
  const pts:V2[]=[[x-2.09,.23],[x-.96,1.79],[x+.96,1.79],[x+2.09,.23]];
  for(let j=0;j<3;j++){
   const a=P(pts[j][0],0,pts[j][1]),b=P(pts[j+1][0],0,pts[j+1][1]);
   const g=k.edge(a.x,a.z,b.x,b.z,[-1,0]),w=g.len-.26;
   sheet(g,rect(0,6.02,g.len,6.15),.012,cream,[[.13,7.19,w,2.68],[.13,11.03,w,.98]],.139);
   for(const y of [6.04,7.02,10.01,10.83,12.08])k.boxF(g,-.021,y,g.len+.042,.099,-.05,.106,white);
   for(let i=1;i<9;i++)k.boxF(g,i*g.len/9,10.1,.024,.72,.015,.041,white);
  }
  k.face(pts.map(([t,z])=>P(t,6.016,z)),dark);
  for(const sign of [-1,1])B(x+sign*2.09-.023,6.02,.046,6.11,-.09,.242,cream);
  const gable:V2[]=[[x-2.33,12.14],[x+2.33,12.14],[x,14.19]];
  k.face(gable.map(([t,y])=>P(t,y,1.74)),cream,f.n);
  for(let i=0;i<9;i++)B(x-2.21+i*.244,12.22+i*.21,4.42-i*.488,.024,1.742,1.775,white);
  k.gable({cx:402.44+3.05,cz:681.7+x,w:6.1,d:4.65},12.14,14.19,slate,undefined,.16);
  for(const s of [-1,1]){
   k.quad(P(x,14.19,1.92),P(x+s*2.47,12.02,1.92),P(x+s*2.47,12.21,1.92),P(x,14.38,1.92),white,f.n);
  }
 }
 k.gable({cx:409.24,cz:693.22,w:16.15,d:10.28,rot:Math.PI/2},11.49,14.43,slate,cream,.16);
 B(3.53,9.18,15.99,2.32,-10.17,-.16,cream);
 B(18.91,9.22,.56,5.34,-3.02,-2.28,rock);
 B(18.83,14.54,.77,.17,-3.09,-2.19,dark);
 sheet(f,[[9.57,11.54],[13.53,11.54],[13.53,12.92],[11.55,14.16],[9.57,12.92]],-.31,cream,[[10.52,11.86,.84,.86],[11.73,11.86,.84,.86]],.15);
 k.gable({cx:405.96,cz:693.25,w:2.92,d:4.06},12.92,14.16,slate,undefined,.22);
 // Central flight and the north timber approach turning toward the entry.
 for(let j=0;j<11;j++)B(10.08,-.06,3.26,2.04-j*.18,1.91+j*.281,2.191+j*.281,cut);
 B(10.62,.01,2.08,.043,4.99,5.79,'paint:#246f5a');
 for(const x of [9.98,13.36]){
  for(let j=0;j<=10;j+=5)B(x,1.9-j*.18,.057,1.04,2+j*.28,2.06+j*.28,dark);
  k.quad(P(x,2.94,1.96),P(x,1.1,4.92),P(x,1.17,4.92),P(x,3.01,1.96),dark);
 }
 B(7.94,1.77,2,.207,1.92,5.17,rail);
 for(const x of [7.97,9.88])for(const z of [2.04,3.5,5.08])B(x,.01,.084,3.01,z,z+.083,rail);
 B(7.92,2.95,2.04,.085,5.04,5.15,rail);
 B(7.96,2.95,.099,.085,1.98,3.57,rail);
 for(let i=0;i<=9;i++){
  const x=.47+i*.747,y=.151+i*.182;
  B(x,y,.751,.135,3.46,5.17,rail);
  for(const z of [3.48,5.07]){
   B(x,0,.086,y+1.15,z,z+.089,rail);
   for(const h of [.52,1.08])k.quad(P(x,y+h,z),P(x+.747,y+h+.182,z),P(x+.747,y+h+.262,z),P(x,y+h+.08,z),rail);
  }
 }
}

const refs=["https://cdn-s3.thevarsity.ca/2017/01/NEWS_Architecture-NATHAN_CHANTHE_VARSITY-1_Spadina_Crescent.jpg","https://tobuilt.acontario.ca/images/buildings/Large/3pjQPjShjF.jpg"];
const model:BuildingModel={name:"Daniels Architecture Commons",overlay:true,build,facades:[
  {
    "label": "Spadina paired arches and entries",
    "a": [
      405.1,
      685.11
    ],
    "b": [
      405.22,
      701.31
    ],
    "photos": 1
  },
  {
    "label": "Spadina gables and splayed sash",
    "a": [
      405.1,
      685.16
    ],
    "b": [
      405.22,
      701.33
    ],
    "photos": 1
  },
  {
    "label": "Birdcage stone junction",
    "a": [
      405.71,
      681.75
    ],
    "b": [
      405.1,
      685.11
    ],
    "photos": 2
  }
],views:[
  {
    "label": "Signed frontage",
    "cam": [
      390,
      1.69,
      693.81
    ],
    "look": [
      404,
      6.11,
      693.2
    ],
    "fov": 78,
    "imageSize": [
      1200,
      800
    ],
    "ref": refs[0]
  },
  {
    "label": "Birdcage boundary",
    "cam": [
      394,
      1.62,
      678.7
    ],
    "look": [
      405,
      5.04,
      680
    ],
    "fov": 45,
    "imageSize": [
      720,
      1192
    ],
    "ref": refs[1]
  }
]};
export default model;
