import type {Kit,Frame,V2,Shape} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
import type {MassingPart} from '../massing';

// Clip the three overlapping source rings at the sides of the same clear span.
// Pull back only the protruding west pavilion, rebuilt with four open arcades.
export function burwashGateCuts(p:MassingPart):number[][]|undefined{
 if(p.n!=='Burwash Hall'||p.r.length!==1)return;
 const r=p.r[0];
 if(!((p.h===19.61&&r.length===24&&r[0]===1362.07)||(p.h===12.51&&r.length===144&&r[0]===1357.21)||(p.h===13.44&&r.length===70&&r[0]===1357.86)))return;
 const points:V2[]=[];
 for(let i=0;i<r.length;i+=2){
  const x=r[i],z=r[i+1];
  if(x<1357.7&&z>678&&z<685.3)continue;
  points.push([x,z]);
 }
 return [679.06,683.4].map((edge,i)=>{
  const ring:number[]=[];
  points.forEach(([x,z],j)=>{
   const [u,v]=points[(j+1)%points.length],inside=i?z>=edge:z<=edge;
   if(inside)ring.push(x,z);
   if(inside!==(i?v>=edge:v<=edge))ring.push(x+(u-x)*(edge-z)/(v-z),edge);
  });
  return ring;
 });
}
const stone='rubble:#a69a8b,#8d8272',ash='ashlar:#dac9b3',cap='concrete:#bfaf99',roof='slate:#585862',metal='paint:#323237',glass='glass:#60514c';
type Hole=[number,number,number,number,number,Shape?];
function build(k:Kit){
 function plane(f:Frame,a:V2[],z:number,mat:string,holes:V2[][]=[]){
  const points=(loop:V2[])=>loop.map(([x,y])=>k.at(f,x,y,z));
  k.face(points(a),mat,f.n,holes.map(points));
 }
 function bridge(f:Frame,a:V2[],z:number,b:number,m:string,start=0,outer=false){
  for(let i=start;i<a.length;i++){
   const u=a[i],v=a[(i+1)%a.length];
   const normal=f.u.clone().multiplyScalar(u[1]-v[1]); normal.y=v[0]-u[0];
   k.quad(k.at(f,...u,z),k.at(f,...v,z),k.at(f,...v,b),k.at(f,...u,b),m,outer?normal.negate():normal);
  }
 }
 const rect=(x:number,y:number,w:number,h:number)=>k.outline(x,y,w,h);
 function arch(f:Frame,bottom:number,top:number,w:number,d:number,depth:number){
  // Flatten the leading Gothic curve to the photographed four-centred profile.
  const opening=(grow:number)=>k.outline((f.len-w)/2,bottom,w,5.49-bottom,'pointed',grow).map(([x,y]):V2=>[x,y>bottom+.2?5.49+grow-(5.49+grow-y)*.684:y]);
  const loop=opening(0);
  const edge:V2[]=[[0,bottom],[0,top],[f.len,top],[f.len,bottom],...loop.slice(1),loop[0]];
  plane(f,edge,d,stone);
  // Solid piers seen looking back through the arcade. The long bore has its own exit.
  if(depth<2){
   k.face(edge.map(([x,y])=>k.at(f,x,y,d-depth)),stone,f.n.clone().negate());
   for(const x of [0,f.len]){
    const p=(y:number,z:number)=>k.at(f,x,y,z);
    k.quad(p(bottom,d),p(top,d),p(top,d-depth),p(bottom,d-depth),stone,f.u.clone().multiplyScalar(x?1:-1));
   }
  }
  bridge(f,loop,d,d-depth,ash,1);
  for(let i=0;i<4;i++){
   const inner=opening(i*.134),outer=opening((i+1)*.134),z=d+.06+i*.058;
   for(let j=1;j<inner.length;j++){
    const m=(j+1)%inner.length;
    k.quad(k.at(f,...inner[j],z),k.at(f,...inner[m],z),k.at(f,...outer[m],z),k.at(f,...outer[j],z),i%2?ash:cap,f.n);
   }
   bridge(f,inner,z,z-.062,ash,1);
  }
  bridge(f,opening(.536),d+.234,d,cap,1,true);
 }
 function wall(f:Frame,y:number,h:number,d:number,list:Hole[],m=stone){
  const loops=list.map(([x,b,w,t,,s])=>k.outline(x-w/2,b,w,t,s));
  plane(f,rect(0,y,f.len,h),d,m,loops);
  list.forEach(([x,b,w,t,n,s],i)=>{
   const z=d-(n===0?.52:.31),a=x-w/2,head=b+t-(s==='pointed'?w*.8:0);
   bridge(f,loops[i],d+.039,z,ash);
   bridge(f,k.outline(a,b,w,t,s,.106),d+.039,d,ash,0,true);
   plane(f,loops[i],z,n===0?'paint:#352f29':glass);
   plane(f,k.outline(a,b,w,t,s,.106),d+.039,ash,[loops[i]]);
   plane(f,loops[i],z+.036,metal,[k.outline(a,b,w,t,s,-.059)]);
   k.boxF(f,a-.135,b-.115,w+.27,.106,d-.018,d+.156,ash);
   if(!n){k.boxF(f,a+.11,b+1.82,w-.22,.44,z+.039,z+.078,glass);return}
   for(let l=1;l<n;l++)k.boxF(f,a+w*l/n-.055,b+.02,.11,head-b-.025,z+.047,d+.026,ash);
   for(let l=0;l<n;l++)k.boxF(f,a+w*(l+.5)/n-.018,b+.02,.036,head-b-.043,z+.045,z+.097,metal);
   for(let q=1;q<5;q++)k.boxF(f,a+.048,b+(head-b)*q/5,w-.096,.036,z+.042,z+.096,metal);
   if(s==='pointed'){
    for(const sign of [-1,1]){
     const p=(u:number,v:number)=>k.at(f,x+sign*u,v,z+.151);
     k.quad(p(0,head),p(w*.31,head+.59),p(w*.31,head+.7),p(0,head+.145),ash,f.n);
     k.quad(p(w*.31,head+.59),p(.025,b+t-.08),p(.025,b+t-.22),p(w*.31,head+.49),ash,f.n);
    }
   }
  });
 }
 const west=k.edge(1351.62,676.95,1351.62,685.51,[-1,0]);
 const east=k.edge(1371.42,676.95,1371.42,685.51,[1,0]);
 const center=681.23;
 const side=(z:number,s:number)=>k.edge(1351.62,z,1357.75,z,[0,s]);
 arch(west,-.15,6.41,4.06,0,.71);
 arch(east,-.15,6.41,4.06,0,.69);
 for(const [z,s] of [[676.95,-1],[685.51,1]]){
  const g=side(z,s);
  arch(g,-.16,6.41,3.86,0,.78);
  wall(g,6.41,7.04,0,[[3.05,7.24,2.37,2.38,3],[3.05,10.77,2.37,2.03,3]]);
  k.boxF(g,.028,13.38,6.084,.23,-.12,.2,ash);
 }
 // Leave the side path open in the west vestibule. The main vault starts at the inner arch.
 const inner=k.edge(1357.041,677.07,1357.041,685.39,[-1,0]);
 arch(inner,-.14,6.375,4.05,0,13.709);
 k.box({cx:1354.69,cz:center,w:5.97,d:8.36},5.67,6.32,stone,cap);
 const ceiling=(x:number,z:number)=>k.at(west,z-676.95,5.65,1351.62-x);
 k.quad(ceiling(1351.63,676.96),ceiling(1357.73,676.96),ceiling(1357.73,685.5),ceiling(1351.63,685.5),cap);
 for(const z of [678.97,683.48]){
  const g=k.edge(1357.8,z,1370.76,z,[0,z<center?1:-1]);
  k.boxF(g,.02,3.51,12.9,2.55,-.17,.13,stone);
 }
 for(const x of [1357.91,1358.32,1358.73,1370.09,1370.5])k.box({cx:x,cz:center,w:.39,d:3.96},-.09,.061,cap,cap);
 k.box({cx:1364.31,cz:center,w:13.3,d:4.18},-.14,.038,cap,cap);
 // Fill the cut over the east opening without transferring the west tracery.
 // Plain closure, with the same backing all the way to the adjacent returns.
 plane(east,rect(0,6.41,8.56,13.25),0,stone);
 bridge(east,rect(0,6.41,8.56,13.25),0,-1.92,stone,0,true);
 for(const t of [0,7.89])k.boxF(east,t,-.074,.665,6.47,-1.918,.072,stone);
 k.boxF(east,-.018,19.625,8.593,1.084,-1.01,.098,cap);
 const shoulderTower=k.edge(1361.976,676.951,1371.399,676.951,[0,-1]);
 wall(shoulderTower,13.499,6.087,.563,[[6.529,14.639,1.684,3.507,2,'pointed']]);
 bridge(shoulderTower,rect(0,13.499,shoulderTower.len,6.087),.563,-.552,stone,0,true);
 for(let j=0;j<8;j++)k.boxF(shoulderTower,5.781,14.757+j*.234,1.494,.128,.349,.427,metal);
 k.boxF(shoulderTower,.015,19.456,9.41,.829,-.183,.708,ash);
 k.boxF(shoulderTower,8.867,13.478,.551,6.184,.542,.757,cap);
 for(const f of [west]){
  for(const s of [-1,1]){
   const p=(x:number,y:number)=>k.at(f,4.28+s*x,y,.23);
   k.quad(p(0,15.21),p(3.93,14.07),p(3.93,14.32),p(0,15.46),ash,f.n);
  }
  const lights:Hole[]=[];
  for(const x of [2.73,5.83]){
   lights.push([x,7.18,1.63,1.96,2],[x,10.25,1.63,3.21,2,'pointed']);
   for(const dx of [-.42,.42])k.boxF(f,x+dx-.39,9.33,.77,.71,-.02,.098,ash);
   for(const dx of [-1.01,1.01])k.boxF(f,x+dx-.066,7.04,.132,5.03,-.04,.155,ash);
  }
  wall(f,6.41,8.48,0,lights);
  wall(f,14.89,5.79,0,[[4.28,16.06,2.11,3.15,3,'pointed']]);
  for(let j=0;j<6;j++)k.boxF(f,3.3,16.14+j*.205,1.94,.107,-.244,-.088,ash);
  for(const y of [6.24,14.63,15.42,19.53,20.53])k.boxF(f,-.044,y,8.65,.19,-.046,.19,ash);
  k.boxF(f,-.032,19.51,8.624,1.18,-.34,.151,ash);
  for(let j=1;j<4;j++)k.boxF(f,j*2.14-.024,19.67,.048,.96,.15,.194,cap);
  k.boxF(f,-.078,20.71,8.716,.14,-.35,.245,cap);
  // Two quatrefoil panels under each pointed pair and prominent pale lancet ribs.
  for(const x of [2.73,5.83]){
   for(const dx of [-.42,.42]){
    const ring=(r:number):V2[]=>Array.from({length:16},(_,j)=>{
     const a=j*Math.PI/8,rho=r*(1+.135*Math.cos(4*a));
     return [x+dx+rho*Math.cos(a),9.69+rho*Math.sin(a)];
    });
    plane(f,ring(.307),.12,cap);
    plane(f,ring(.25),.128,ash);
   }
   for(const sign of [-1,1]){
    const p=(u:number,y:number)=>k.at(f,x+sign*u,y,.074);
    k.quad(p(.81,12.1),p(.741,12.14),p(.42,12.72),p(.42,12.89),ash,f.n);
    k.quad(p(.42,12.72),p(.42,12.89),p(.02,12.36),p(.02,12.2),ash,f.n);
   }
  }
  for(const x of [.015,7.62]){
   k.boxF(f,x,0,.91,6.46,-.16,.512,ash);
   k.boxF(f,x+.08,6.47,.74,8.42,-.12,.32,ash);
   k.boxF(f,x+.105,14.96,.69,4.64,-.115,.185,ash);
   for(const y of [4.8,6.15,10.39,14.77])k.boxF(f,x-.041,y,1.01,.21,.091,.576,cap);
  }
 }
 for(const z of [676.95,685.51]){
  const t=k.edge(1351.62,z,1371.42,z,[0,z<center?-1:1]);
  k.boxF(t,.025,13.64,19.75,7.02,-.12,-.015,stone);
  k.boxF(t,.028,20.57,19.744,.16,-.39,.095,ash);
  k.boxF(t,.032,19.49,19.736,1.14,-.25,.069,ash);
 }
 k.box({cx:1361.5,cz:center,w:19.74,d:8.39},20.32,20.62,stone,roof);
 // The two paths must stay clear. Confine the low cappings to the west approach.
 for(const z of [678.53,683.62]){
  k.box({cx:1345.89,cz:z,w:11.56,d:.254},-.08,.294,stone,ash);
  k.box({cx:1345.91,cz:z,w:11.63,d:.321},.292,.391,ash,cap);
 }
 // Three shallow treads at the west lip. Keep the longitudinal and crossing routes open.
 for(let i=0;i<3;i++)k.box({cx:1351.273+.305*i,cz:center,w:.306,d:3.989},-.09,.082+i*.072,cap,ash);
 // Landing tapers back to existing path elevation before the cross route.
 const land=(x:number,y:number,z:number)=>k.at(west,z-676.95,y,1351.62-x);
 const landing=[land(1352.035,.226,679.237),land(1352.035,.226,683.223),land(1353.658,.035,683.223),land(1353.658,.035,679.237)];
 k.face(landing,cap,k.at(west,0,1).sub(west.o));
 for(const z of [679.237,683.223])k.quad(land(1352.035,.226,z),land(1353.658,.035,z),land(1353.658,-.02,z),land(1352.035,-.02,z),cap,west.u.clone().multiplyScalar(z<center?-1:1));
 // Quad wings.
 function range(a:V2,b:V2,stations:number[],doors:number[],bays:number[]){
  const f=k.edge(...a,...b,[-1,0]),open:Hole[]=[];
  for(const x of stations)for(const y of [1.27,5.38,9.48])open.push([x,y,1.89,2.24,3]);
  for(const x of doors){
   open.push([x,.24,1.68,2.96,0],[x,5.38,1.81,2.24,3],[x,9.48,1.81,2.24,3]);
   k.boxF(f,x-1.26,3.42,2.52,.24,.47,1.31,ash);
   for(const u of [x-1.04,x+.85])k.boxF(f,u,.12,.19,3.29,.42,.87,ash);
   k.boxF(f,x-1.23,.02,2.46,.17,.53,1.51,cap);
  }
  for(const x of bays)open.push([x,9.48,1.96,2.24,3]);
  wall(f,-.07,13.57,.59,open);
  for(const x of [.003,f.len-.054])k.boxF(f,x,-.068,.052,13.56,-1.68,.594,stone);
  for(const y of [.12,4.41,8.43,12.67,13.41])k.boxF(f,0,y,f.len,.152,-.11,.791,ash);
  for(const x of bays){
   const pts:V2[]=[[x-2.18,.58],[x-1.275,1.17],[x+1.275,1.17],[x+2.18,.58]];
   for(let j=0;j<3;j++){
    const u=k.at(f,pts[j][0],0,pts[j][1]),v=k.at(f,pts[j+1][0],0,pts[j+1][1]);
    const g=k.edge(u.x,u.z,v.x,v.z,[-1,0]),w=g.len;
    wall(g,-.055,9.078,.008,[1.14,5.27].map(y=>[w/2,y,w-.36,2.68,j===1?3:1]));
    k.boxF(g,.016,8.049,w-.032,.925,-.048,.032,ash);
    if(j===1&&x>40){
     for(const t of [.054,w-.301]){
      for(let h=.15;h<3.89;h+=.46)k.boxF(g,t+.054*Math.sin(h*6.1),h,.287,.509,.023,.133,h>2.5?'paint:#83503a':'paint:#425533');
     }
    }
    for(const y of [.78,4.22,8.32,8.91])k.boxF(g,-.035,y,w+.07,.17,-.13,.175,ash);
   }
   k.face(pts.map(([t,z])=>k.at(f,t,9.025,z)),roof,k.at(f,0,1).sub(f.o));
  }
 }
 range([1356.38,611.87],[1356.59,676.92],[2.1,6.1,14.4,18.55,26.8,30.95,39.23,43.37,51.65,55.79,63.74],[10.26,35.1,59.93],[22.69,47.51]);
 range([1357.69,685.54],[1357.71,704.56],[1.97,5.92,13.89,17.59],[9.91],[]);
 range([1355.37,704.71],[1355.38,713.71],[2.03,6.48],[],[]);
 k.gable({cx:1363.65,cz:644.3,w:64.94,d:13.27,rot:Math.PI/2-.008},13.49,16.51,roof,stone,.14);
 k.gable({cx:1363.61,cz:699.53,w:27.94,d:12.95,rot:Math.PI/2},13.49,16.42,roof,stone,.11);

 // Limited surveyed strips along the Charles path. Keep panes outside the City mesh
 // and return the cladding to the original edge at both ends and under every sill.
 const pipe='paint:#817c76', foliage=['paint:#556738','paint:#425533','paint:#657844'];
 const up=k.at(west,0,1).sub(west.o);
 function backed(f:Frame,top:number,lights:Hole[],d=.397,y=-.074,mat=stone,back=-.042){
  wall(f,y,top-y,d,lights,mat);
  bridge(f,rect(0,y,f.len,top-y),d,back,mat,0,true);
 }
 function rain(f:Frame,x:number,h:number,d=.4){
  const a=k.at(f,x,0,d+.106);
  k.ngon(a.x,a.z,.079,.21,h,pipe,7,pipe);
  for(let y=.56;y<h;y+=2.43)k.ngon(a.x,a.z,.095,y,y+.104,metal,7,pipe);
  k.boxF(f,x-.09,.122,.18,.19,d+.042,d+.493,pipe);
 }
 function hedge(f:Frame,x:number,count:number,d:number,h:number){
  for(let i=0;i<count;i++){
   const a=k.at(f,x+i*.548,0,d+.07*Math.sin(i*6.8)),b=h*(.93+.084*Math.sin(i*9.16)+.013*i),m=foliage[(i+1)%3];
   k.ngon(a.x,a.z,.429,.126,b,m,7,m);
   foliageCrown(a.x+.009,a.z+.01,.429,b-.008,.147+.058*Math.sin(i),m);
  }
 }
 function course(f:Frame,t:number,d=.397){
  k.boxF(f,-.015,t-.286,f.len+.03,.163,d-.07,d+.188,ash);
  for(let x=.26;x<f.len-.06;x+=.485)k.boxF(f,x-.102,t-.535,.206,.243,d-.01,d+.125,cap);
 }
 // Vicu arch photograph shows the short angled-in view of the far north-facing cheek.
 const southCheek=k.edge(1354.794,704.71,1357.696,704.71);
 backed(southCheek,13.494,[[1.35,1.274,1.697,2.258,2],[1.35,5.38,1.697,2.258,2],[1.35,9.48,1.697,2.258,2]],.634);
 for(const y of [4.41,8.43,12.67])k.boxF(southCheek,0,y,southCheek.len,.138,.598,.749,ash);
 k.boxF(southCheek,-.016,-.117,.395,13.677,-.12,.786,cap);
 const north=k.edge(1369.01,604.78,1369.14,611.77);
 backed(north,12.54,[[2.849,1.55,2.07,1.92,4],[2.849,5.27,1.687,1.735,3],[2.849,.066,1.34,.726,2]]);
 k.boxF(north,0,7.46,north.len,1.01,.358,.495,cap);
 k.boxF(north,-.03,7.372,north.len+.06,.137,.37,.562,ash);
 k.boxF(north,north.len-1.38,-.059,.436,12.71,.322,.763,ash);
 hedge(north,1.139,10,.974,1.076);
 // Only the short run of railings glimpsed at the end wall, well short of path 167.
 const fence=k.edge(1369.36,604.86,1370.76,604.86);
 for(let i=0;i<10;i++)k.boxF(fence,i*.149,.058,.038,1.754,-.018,.016,metal);
 for(const y of [.31,1.551])k.boxF(fence,-.01,y,1.4,.057,-.031,.033,metal);
 const ne=k.edge(1369.14,611.77,1369.264,618.82);
 const stack=(x:number,n=2,width=1.455):Hole[]=>[1.64,5.56,9.46].map((y,i)=>[x,y,width,i===0?2.245:i===1?1.995:1.82,n]);
 backed(ne,13.47,[...stack(1.79),...stack(5.52,3,2.033)],.572);
 rain(ne,.651,12.99,.561);rain(ne,3.563,13.15,.574);course(ne,13.433,.572);
 // Distinct east stacks flank two real returns in the City plan.
 const bay=k.edge(1370.77,650.76,1370.85,655.70);
 backed(bay,13.493,stack(2.473,3,2.211),.419);
 const shoulder=k.edge(1370.85,655.7,1370.04,655.72);
 backed(shoulder,13.485,[],.408,-.063,stone,-.08);
 rain(shoulder,.451,12.97,.416);
 k.boxF(shoulder,-.449,-.062,1.342,13.509,-.341,.241,stone);
 const stepped=k.edge(1370.04,655.72,1370.09,658.67);
 backed(stepped,13.487,[...stack(1.603),[1.578,.113,1.24,.769,2]],.426);
 course(stepped,13.434,.426);
 const turn=k.edge(1370.09,658.67,1369.53,658.68);
 backed(turn,13.59,[],.445,-.061,ash);
 const mid=k.edge(1369.53,658.68,1369.776,672.91);
 const lights:Hole[]=[...stack(1.719),...stack(5.051),[7.315,4.07,.701,1.713,1],[7.315,7.44,.701,1.754,1],
  [7.356,.39,1.225,2.553,0,'round'],...stack(12.526,3,2.14)];
 backed(mid,13.483,lights,.611);
 const toGate=k.edge(1369.776,672.91,1369.86,677.54);
 backed(toGate,13.492,[[1.962,1.568,1.39,2.084,2],[1.962,5.534,1.39,1.952,2],[1.962,9.457,1.39,1.78,2]],.462);
 rain(toGate,3.378,13.28,.463);
 const towerFold=k.edge(1369.86,677.54,1371.416,677.54);
 backed(towerFold,13.512,[],.674,-.069,stone,-.23);
 k.boxF(shoulderTower,8.947,.01,.482,13.565,-.112,.103,cap);
 rain(mid,3.246,13.265,.611);course(mid,13.451,.611);
 k.boxF(mid,-.069,-.051,.281,13.83,.56,1.018,cap);
 const door=k.outline(6.744,.39,1.224,2.553,'round',-.041);
 plane(mid,door,.23,'paint:#7d4537');
 for(let j=0;j<7;j++)k.boxF(mid,6.84+j*.17,.449,.022,1.905,.226,.256,'paint:#57312b');
 for(const y of [.68,1.845])k.boxF(mid,6.809,y,1.08,.066,.249,.281,metal);
 k.boxF(mid,6.911,1.255,.071,.207,.255,.364,cap);
 for(let j=0;j<3;j++)k.boxF(mid,6.609,.007,1.502,.12+j*.126,.485,1.624-j*.33,cap);
 const oriel=k.edge(1369.68,666.832,1369.729,669.677);
 backed(oriel,13.678,[[1.427,3.87,2.265,2.169,3],[1.427,7.381,2.265,4.447,3]],1.543,3.219,ash,.592);
 k.boxF(oriel,.265,9.646,2.327,.168,1.229,1.604,ash);
 for(const y of [3.17,6.195,7.19,12.026,13.495])k.boxF(oriel,-.097,y,oriel.len+.194,.142,.589,1.724,cap);
 for(const x of [.124,.857,1.62,2.363]){
  for(let i=0;i<4;i++)k.boxF(oriel,x-.015*i,2.427+i*.19,.329+.03*i,.197,.563,.791+i*.228,ash);
 }
 hedge(bay,1.15,9,1.02,1.215);
 hedge(mid,.529,8,1.186,1.281);
 hedge(mid,9.143,7,1.234,1.079);

 // Franklin Island. The two garden bearings are crops from one panorama.
 // Keep the screened doors unresolved. The ridge is a backing for the visible west pitch.
 // Sloping caps avoid flat plant tops at eye height.
 function foliageCrown(x:number,z:number,rad:number,y:number,height:number,m:string){
  const p=(i:number)=>k.at(west,z+.991*rad*Math.sin(Math.PI*i/3)-676.95,y,1351.62-x-rad*Math.cos(Math.PI*i/3));
  const apex=k.at(west,z-.034-676.95,y+height,1351.62-x-.056);
  for(let i=0;i<6;i++)k.face([p(i),p(i+1),apex],m,up);
 }
 const lawn=k.edge(1358.14,713.84,1359.06,764.92,[-1,0]);
 const gardenStone='rubble:#c0b9a8,#958c81',flats:Hole[]=[];
 const peaks=[6.37,16.42,27.22,36.68,46.35];
 for(const [x,n] of [[3.68,2],[6.37,3],[11.81,2],[16.42,3],[20.47,2],[23.81,2],[27.22,3],[32.39,2],[36.68,3],[41.65,2]]){
  for(const y of [5.74,9.675])flats.push([x,y,n===3?2.327:1.445,2.052,n]);
  if([6.37,16.42,20.47,23.81,27.22].includes(x))flats.push([x,1.81,n===3?2.284:1.402,2.107,n]);
 }
 backed(lawn,12.952,flats,.382,-.081,gardenStone);
 k.boxF(lawn,.008,12.324,lawn.len-.016,.17,.355,.561,ash);
 const l=(x:number,y:number,d:number)=>k.at(lawn,x,y,d);
 k.quad(l(0,12.871,.423),l(lawn.len,12.871,.423),l(lawn.len,16.52,-4.98),l(0,16.52,-4.98),roof,up);
 k.quad(l(0,12.81,-4.98),l(0,16.52,-4.98),l(lawn.len,16.52,-4.98),l(lawn.len,12.81,-4.98),roof,lawn.n.clone().negate());
 for(const x of [0,lawn.len])k.face([l(x,12.78,.423),l(x,16.52,-4.98),l(x,12.78,-4.98)],gardenStone,lawn.u.clone().multiplyScalar(x?1:-1));
 for(const [i,x] of peaks.entries()){
  const w=i===3?3.636:3.855,h=i===3?18.197:17.586,d=i===0||i===3?.686:.527;
  const upper:V2[]=[[x-w,12.506],[x+w,12.506],[x,h]];
  const light=rect(x-1.48,13.544,2.96,1.488);
  plane(lawn,upper,d,gardenStone,[light]);
  bridge(lawn,light,d+.071,d-.322,ash);
  plane(lawn,light,d-.322,glass);
  plane(lawn,k.outline(x-1.48,13.544,2.96,1.488,'rect',.135),d+.071,ash,[light]);
  for(let j=1;j<4;j++)k.boxF(lawn,x-1.54+j*.74,13.558,.12,1.47,d-.321,d+.059,ash);
  for(const sign of [-1,1]){
   const u=x+sign*w,p=(t:number,y:number,b:number)=>l(t,y,b);
   k.quad(p(u,12.506,d),p(u,12.506,-4.98),p(x,h,-4.98),p(x,h,d),roof,up);
   k.quad(p(u,12.506,d+.044),p(u,12.691,d+.044),p(x,h+.185,d+.044),p(x,h,d+.044),cap,lawn.n);
   k.quad(p(u,12.691,d+.044),p(u,12.691,d-.207),p(x,h+.185,d-.207),p(x,h+.185,d+.044),ash,up);
  }
  k.face(upper.map(([t,y])=>l(t,y,-4.98)),gardenStone,lawn.n.clone().negate());
  k.boxF(lawn,x-w,12.398,2*w,.116,.342,d+.062,ash);
  k.boxF(lawn,x-1.638,13.388,3.276,.14,d-.051,d+.169,ash);
 }
 for(const x of [9.053,29.831])rain(lawn,x,12.667);
 for(const x of [11.81,32.39]){
  k.boxF(lawn,x-.911,8.594,1.822,.589,.334,.597,gardenStone);
  k.boxF(lawn,x-.997,9.14,1.994,.159,.371,.785,cap);
 }
 for(const x of [2.039,39.736]){
  k.boxF(lawn,x-.395,11.98,.79,6.15,-1.52,.663,gardenStone);
  k.boxF(lawn,x-.469,18.119,.938,.194,-1.597,.754,cap);
 }
 // Small isolated planting clumps inside the identified garden, clear of paths and fixtures.
 for(const [x,z,n] of [[1345.67,724.86,10],[1346.13,725.76,7],[1346.84,729.96,5],[1348.97,740.31,6]]){
  for(let i=0;i<n;i++){
   const a=x+.382*i,b=z+.227*Math.sin(i*4.2),h=.647+.154*(i%4),m=foliage[i%3];
   k.ngon(a,b,.409,.047,h*.67,m,6,m);
   k.ngon(a,b,.347,h*.66,h-.106,m,6,m);
   foliageCrown(a,b,.381,h-.123,.226,m);
   for(let j=0;j<3;j++){
    const color=i%2?'paint:#896593':'paint:#C59841';
    k.ngon(a+.157*Math.sin(j*2.1),b+.176*Math.cos(j*2.1),.088,h-.037,h+.074+.038*j,color,5,color);
   }
  }
 }

}
const model:BuildingModel={name:"Burwash Hall",overlay:true,build,facades:[
  {
    "label": "Gate House quad portal",
    "a": [
      1351.62,
      676.95
    ],
    "b": [
      1351.62,
      685.51
    ],
    "photos": 3
  },
  {
    "label": "Gate House passage",
    "a": [
      1351.62,
      681.23
    ],
    "b": [
      1371.42,
      681.23
    ],
    "photos": 2
  },
  {
    "label": "Upper quad west bays",
    "a": [
      1357.4,
      611.87
    ],
    "b": [
      1357.83,
      676.92
    ],
    "photos": 2
  },
  {
    "label": "Lower quad near gate",
    "a": [
      1357.69,
      685.54
    ],
    "b": [
      1357.71,
      704.56
    ],
    "photos": 3
  },
  {
    "label": "Charles path four-light and adjacent group",
    "a": [
      1369.01,
      604.78
    ],
    "b": [
      1369.264,
      618.82
    ],
    "photos": 2
  },
  {
    "label": "Field path stepped east bays",
    "a": [
      1370.77,
      650.76
    ],
    "b": [
      1369.776,
      672.91
    ],
    "photos": 1
  },
  {
    "label": "Lower Houses garden front",
    "a": [
      1358.14,
      713.84
    ],
    "b": [
      1359.06,
      764.92
    ],
    "photos": 1
  }
],views:[
 {"label":"West tower","cam":[1330.13,1.62,681.61],"look":[1351.62,8.98,680.913],"fov":84,"imageSize":[960,720],"ref":"https://commons.wikimedia.org/wiki/File:Burwash-Hall.jpg"},
 {"label":"Crossing from the north","cam":[1353.36,1.631,655.91],"look":[1354.31,3.92,677],"fov":69,"imageSize":[1080,810],"ref":"https://www.vic.utoronto.ca/assets/Uploads/Blocks/FeaturedContent/Burwash-Hall-Landscape.JPG"},
 {"label":"South jamb and steps","cam":[1348.8,1.49,681.58],"look":[1351.62,1.52,685.245],"fov":82,"imageSize":[1010,673],"ref":"https://www.vicu.utoronto.ca/assets/Uploads/ElementMediaSlides/arch.jpg"},
 {"label":"Winter bays","cam":[1350.33,1.586,668.81],"look":[1358.56,5.37,639.94],"fov":45,"imageSize":[1060,841],"ref":"https://images.squarespace-cdn.com/content/v1/5949eb3f893fc010030586e7/1717183738235-WA6GPM9PE3WCT0JM2XXO/152433321_3615227885192105_5432893609868171073_n.jpg"},
 {"label":"Charles return 259 / 5","cam":[1373.13,2.095,608.794],"look":[1363.17,2.97,607.896],"fov":85,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=_M94ZqK865r14N6y6euYRQ&heading=259&pitch=5&fov=85"},
 {"label":"Field path 250 / 8","cam":[1376.33,2.11,659.559],"look":[1366.353,3.515,660.23],"fov":85,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=TTpLzyasEIiOH2xmPTMjxw&heading=250&pitch=8&fov=85"},
 {"label":"Charles return 259 / 20","cam":[1373.13,2.095,608.794],"look":[1363.17,5.735,607.896],"fov":116,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=_M94ZqK865r14N6y6euYRQ&heading=259&pitch=5&fov=85"},
 {"label":"Field path 250 / 19","cam":[1376.33,2.11,659.559],"look":[1366.353,5.553,660.23],"fov":120,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=TTpLzyasEIiOH2xmPTMjxw&heading=250&pitch=8&fov=85"},
 {"label":"Field path 218 / 21","cam":[1376.33,2.11,659.559],"look":[1368.224,5.949,665.416],"fov":98,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=TTpLzyasEIiOH2xmPTMjxw&heading=250&pitch=8&fov=85"},
 {"label":"Charles return 235 / 20","cam":[1373.13,2.095,608.794],"look":[1363.666,5.735,612.025],"fov":107,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=_M94ZqK865r14N6y6euYRQ&heading=259&pitch=5&fov=85"},
 {"label":"Field path 198 / 20","cam":[1376.33,2.11,659.559],"look":[1370.716,5.75,667.835],"fov":107,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=TTpLzyasEIiOH2xmPTMjxw&heading=250&pitch=8&fov=85"},
 {"label":"Franklin Island oblique","cam":[1342.34,1.61,724.07],"look":[1348.9598,2.661,731.5652],"fov":85,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.666491,-79.390977&heading=82&pitch=6&fov=85"},
 {"label":"Franklin Island reverse","cam":[1342.34,1.61,724.07],"look":[1351.826,3.194,720.9051],"fov":82,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.66637,-79.390989&heading=15&pitch=9&fov=82"},
 {"label":"Johnston 47","cam":[1342.34,1.61,724.07],"look":[1352.0616,4.859,726.413],"fov":95,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.666491,-79.390977&heading=82&pitch=6&fov=85"},
 {"label":"Johnston 96","cam":[1342.34,1.61,724.07],"look":[1346.9501,4.289,732.9439],"fov":85,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.666491,-79.390977&heading=82&pitch=6&fov=85"},
 {"label":"Johnston 70","cam":[1342.34,1.61,724.07],"look":[1350.3731,6.927,730.0256],"fov":102,"imageSize":[860,560],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.666491,-79.390977&heading=82&pitch=6&fov=85"},
 {"label":"West low from north","cam":[1342,1.32,668],"look":[1353,3.87,681.9],"fov":87,"imageSize":[860,560]},
 {"label":"West low from south","cam":[1341,1.32,693],"look":[1352,3.51,681.63],"fov":87,"imageSize":[860,560]},
 {"label":"Side vault","cam":[1354.71,1.36,675.04],"look":[1354.39,4.71,680.76],"fov":87,"imageSize":[860,560]},
 {"label":"Inner mouldings","cam":[1353.94,1.3,681.728],"look":[1358.61,4.19,680.86],"fov":87,"imageSize":[860,560]},
 {"label":"Long soffit","cam":[1365.5,1.26,680.16],"look":[1371.52,4.19,681.23],"fov":87,"imageSize":[860,560]},
 {"label":"East exit","cam":[1378,1.34,684.23],"look":[1370,3.81,681.26],"fov":87,"imageSize":[860,560]},
 {"label":"North end from north","cam":[1372.46,1.32,603.67],"look":[1369,3.82,610],"fov":87,"imageSize":[860,560]},
 {"label":"North end from south","cam":[1372.56,1.32,619.1],"look":[1369,3.62,611],"fov":87,"imageSize":[860,560]},
 {"label":"Field approach south","cam":[1375.73,1.32,674.78],"look":[1370.4,3.61,664],"fov":87,"imageSize":[860,560]},
 {"label":"Field approach north","cam":[1375.67,1.32,648.91],"look":[1370,3.77,661.5],"fov":87,"imageSize":[860,560]},
 {"label":"Oriel underside","cam":[1372.46,1.32,666.89],"look":[1370.6,3.62,668.34],"fov":87,"imageSize":[860,560]},
 {"label":"Garden north","cam":[1353.75,1.32,713.59],"look":[1358.17,4.41,729.35],"fov":87,"imageSize":[860,560]},
 {"label":"Garden south","cam":[1353.22,1.32,763.38],"look":[1358.62,4.13,744.62],"fov":87,"imageSize":[860,560]},
 {"label":"Garden sill","cam":[1355.67,1.32,739.91],"look":[1358.54,3.15,740.11],"fov":87,"imageSize":[860,560]}
]};
export default model;
