import type {Kit,Frame,V2,Shape} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const cream='longBrick:#e4dfce,#e2dfd5', trim='ashlar:#dad5c4', iron='paint:#25272c', glass='glass:#1a2633', roof='slate:#343943';
type Opening=[number,number,number,number,Shape,boolean?];
function build(k:Kit){
 const front=k.edge(493.36,739.2,503.49,739.37,[0,1]);
 const lane=k.edge(503.49,739.37,503.74,722.62,[1,0]);
 const box=(f:Frame,x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
 function wall(f:Frame,border:V2[],holes:Opening[],d:number){
  const plane=(path:V2[],z:number)=>path.map(([x,y])=>k.at(f,x,y,z));
  const cuts=holes.map(([x,y,w,h,s])=>k.outline(x,y,w,h,s));
  k.face(plane(border,d),cream,f.n,cuts.map(c=>plane(c,d)));
  holes.forEach(([x,y,w,h,s,door],i)=>{
   const back=d-(door?.38:.24),path=cuts[i];
   const band=(a:V2[],b:V2[],m:string)=>a.forEach((p,j)=>{
    const n=(j+1)%a.length;
    k.quad(k.at(f,...p,d+.012),k.at(f,...a[n],d+.012),k.at(f,...b[n],back),k.at(f,...b[j],back),m);
   });
   band(path,path,cream);
   k.face(plane(path,back),door?iron:glass,f.n);
   k.face(plane(path,back+.035),iron,f.n,[plane(k.outline(x,y,w,h,s,-.072),back+.035)]);
   if(s==='pointed'){
    const outer=k.outline(x,y,w,h,s,.14);
    k.face(plane(outer,d+.083),trim,f.n,[plane(path,d+.083)]);
    for(const loop of [outer,path])for(let j=0;j<loop.length;j++){
     const u=loop[j],v=loop[(j+1)%loop.length];
     k.quad(k.at(f,...u,d),k.at(f,...v,d),k.at(f,...v,d+.083),k.at(f,...u,d+.083),cream);
    }
    box(f,x+.03,y+h-w*.79,w-.06,.057,back+.045,back+.082,iron);
   }
   if(!door)box(f,x-.095,y-.123,w+.19,.111,d-.02,d+.17,iron);
   if(f===front&&!door)for(const t of [.08,.47,.88])box(f,x+t*w,y-.31,.106,.18,d+.005,d+.104,iron);
  });
 }
 const profile:V2[]=[[-.27,-.14],[10.42,-.14],[10.42,8.97],[9.87,9.01],[6.18,12.81],[5.94,13.19],[5.58,13.43],[5.1,13.54],[4.62,13.43],[4.26,13.19],[4.02,12.81],[.34,9.01],[-.27,8.97]];
 wall(front,profile,[[1.94,5.59,1.35,2.55,'pointed'],[4.12,5.62,1.93,4.32,'pointed'],[6.9,5.59,1.35,2.55,'pointed'],[1.87,3.02,1.42,1.25,'rect'],[6.89,3.02,1.42,1.25,'rect'],[4.14,2,1.91,2.57,'rect',true]],.59);
 for(let i=1;i<profile.length;i++){
  const a=profile[i],b=profile[(i+1)%profile.length];
  k.quad(k.at(front,...a,.59),k.at(front,...b,.59),k.at(front,...b,-.21),k.at(front,...a,-.21),cream);
  if(i>1&&i<profile.length-1)k.quad(k.at(front,...a,.627),k.at(front,...b,.627),k.at(front,b[0],b[1]+.11,.627),k.at(front,a[0],a[1]+.11,.627),trim);
 }
 const openings:Opening[]=[];
 for(let i=0;i<4;i++){
  const c=4.39+3.467*i;
  openings.push([c-.8385,3.807,1.677,3.075,'pointed'],[c-.77,.26,1.54,1.24,'rect']);
  box(lane,c-1.74,.02,.19,8.16,.44,.535,cream);
  if(i)for(const t of [-.46,0,.46])box(lane,c+t,.13,.047,1.47,.48,.62,iron);
  if(i)for(const y of [.57,1.01])box(lane,c-.79,y,1.58,.046,.54,.645,iron);
 }
 wall(lane,[[-.23,-.11],[16.76,-.11],[16.76,8.35],[-.23,8.35]],openings,.45);
 box(lane,-.21,8.19,17.06,.29,.2,.68,roof);
 for(const x of [1.05,16.34])box(lane,x,0,.11,8.18,.46,.62,iron);
 const low=k.edge(503.16,722.61,503.25,716.27,[1,0]);
 wall(low,[[0,-.1],[4.8,-.1],[4.8,4.4],[2.9,4.4],[0,7.65]],[[3.54,.12,1,2.48,'rect',true]],.56);
 box(low,2.9,4.36,1.93,.16,.49,.68,roof);
 const west=k.edge(493.36,739.2,493.61,722.44,[-1,0]);
 box(west,-.1,.05,1.52,8.31,.02,.284,cream);
 box(west,-.1,8.21,1.76,.22,.22,.56,roof);
 k.gable({cx:498.56,cz:730.98,w:16.71,d:10.82,rot:Math.PI/2+.015},8.46,12.53,roof,cream,.15);
 // Shallow classical surround and twin lateral stairs.
 const B=(x:number,y:number,w:number,h:number,a:number,b:number,m=trim)=>box(front,x,y,w,h,a,b,m);
 B(5.06,2.02,.043,2.52,.23,.28,slateDoor);
 for(const x of [3.66,6.17]){
  B(x,1.96,.34,2.81,.574,.96);
  for(const y of [1.98,4.51])B(x-.072,y,.49,.19,.6,1.03);
 }
 B(3.49,4.73,3.22,.55,.58,1.12);
 B(3.36,5.27,3.49,.14,.57,1.24);
 // Inscription traced as individual strokes above the two capitals.
 const letters:Record<string,string[]>={S:['210345876'],T:['012','147'],U:['0367852'],D:['036785210'],I:['012','147','678'],O:['103678521'],H:['036','258','345'],E:['2103678','345'],A:['63158','345'],R:['036','012543','48']};

 for(const [j,ch] of [...'STUDIO THEATRE'].entries())for(const line of letters[ch]??[]){
  for(let i=1;i<line.length;i++){
   const pt=(n:number):V2=>[3.71+j*.201+(n%3)*.067,5.13-Math.floor(n/3)*.121];
   const [x,y]=pt(+line[i-1]),[u,v]=pt(+line[i]);
   const r=.012/Math.hypot(x-u,y-v),a=(v-y)*r,b=(x-u)*r;
   const p=(t:number,h:number)=>k.at(front,t,h,1.127);
   k.quad(p(x+a,y+b),p(u+a,v+b),p(u-a,v-b),p(x-a,y-b),iron,front.n);
  }
 }
 for(const x of [3.66,6.17]){
  B(x-.113,4.586,.566,.101,.982,1.12);
  B(x-.09,2.108,.516,.083,.987,1.075);
 }
 B(3.55,-.07,3.12,1.969,.61,2.44,cream);
 B(3.49,1.91,3.24,.097,.51,2.51);
 for(const sign of [-1,1]){
  const start=sign<0?3.49:6.73;
  for(let j=0;j<11;j++){
   const x=start+sign*j*.277-(sign<0?.277:0);
   B(x,-.05,.277,2.05-(j+1)/6,.72,2.48,concrete);
   if(j%5===0)for(const z of [2.362,.87])B(x+.11,1.78-j/6,.051,1.14,z-.027,z+.027,iron);
  }
  const a=start,b=start+sign*3.04;
  for(const z of [2.362,.87])for(const y of [2.58,2.96]){
   const p=(x:number,v:number)=>k.at(front,x,v,z);
   k.quad(p(a,y),p(b,y-1.83),p(b,y-1.77),p(a,y+.06),iron);
  }
 }
}
const slateDoor='paint:#111318', concrete='concrete:#a09e94';

const refs=["map-pipeline/reference/photos/luella-massey-studio-theatre/simonp-2009-street.jpg","https://www.torontojourney416.com/wp-content/uploads/2022/04/luella-massey-studio-theatre-2026.jpg","https://www.torontojourney416.com/wp-content/uploads/2022/06/luella-massey-studio-theatre-2021-2.jpg","https://www.torontojourney416.com/wp-content/uploads/2022/06/luella-massey-studio-theatre-2021.jpg","https://www.cdtps.utoronto.ca/sites/www.cdtps.utoronto.ca/files/Luella%20Massey%20Studio%20Theatre%20-%20outside%20-%20web.jpg","https://www.torontojourney416.com/wp-content/uploads/2022/06/luella-massey-studio-theatre-1980-98-cta.jpg","https://ttdb.ca/site/wp-content/uploads/glen-morris.png"];
const model:BuildingModel={name:"Luella Massey Studio Theatre",overlay:true,build,facades:[
  {
    "label": "Glen Morris gable",
    "a": [
      493.36,
      739.2
    ],
    "b": [
      503.49,
      739.37
    ],
    "photos": 5
  },
  {
    "label": "Raised twin entry",
    "a": [
      496.85,
      739.26
    ],
    "b": [
      500.09,
      739.31
    ],
    "photos": 3
  },
  {
    "label": "Mel Watkins four lancets",
    "a": [
      503.49,
      739.37
    ],
    "b": [
      503.74,
      722.62
    ],
    "photos": 1
  },
  {
    "label": "Lane rear transition",
    "a": [
      503.16,
      722.61
    ],
    "b": [
      503.23,
      717.81
    ],
    "photos": 1
  },
  {
    "label": "West eave sliver",
    "a": [
      493.36,
      739.2
    ],
    "b": [
      493.39,
      737.69
    ],
    "photos": 1
  }
],views:[
  {
    "label": "Street detail",
    "cam": [
      497.5,
      1.65,
      747
    ],
    "look": [
      498.5,
      6.1,
      739
    ],
    "fov": 65,
    "imageSize": [
      768,
      1024
    ],
    "ref": refs[0]
  },
  {
    "label": "Current front",
    "cam": [
      500.2,
      1.65,
      753
    ],
    "look": [
      498.5,
      5.91,
      739
    ],
    "fov": 54,
    "imageSize": [
      788,
      1050
    ],
    "ref": refs[1]
  },
  {
    "label": "Stair reverse",
    "cam": [
      502,
      1.65,
      752
    ],
    "look": [
      498,
      5.8,
      739
    ],
    "fov": 55,
    "imageSize": [
      806,
      1050
    ],
    "ref": refs[2]
  },
  {
    "label": "Mel Watkins Lane",
    "cam": [
      512,
      1.67,
      749
    ],
    "look": [
      501,
      5.35,
      735
    ],
    "fov": 73,
    "imageSize": [
      1050,
      910
    ],
    "ref": refs[3]
  },
  {
    "label": "Archive",
    "cam": [
      505.9,
      1.65,
      768
    ],
    "look": [
      499,
      5.6,
      739
    ],
    "fov": 63,
    "imageSize": [
      1050,
      700
    ],
    "ref": refs[5]
  },
  {
    "label": "West corner",
    "cam": [
      491.5,
      1.65,
      749
    ],
    "look": [
      499,
      6.12,
      739
    ],
    "fov": 62,
    "imageSize": [
      750,
      600
    ],
    "ref": refs[6]
  }
]};
export default model;
