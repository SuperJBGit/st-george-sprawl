import {Vector3 as V} from 'three';
import {facadeInscription} from '../kit/facadeInscription';
import type {Kit,Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const buff='longBrick:#c9b795,#baaa8b',stone='ashlar:#a79b87',slate='slate:#68676a',steel='paint:#4b4139',glass='glass:#232326',metal='metal:#635e58';
type Opening=[number,number,number,number,number,boolean?];
function build(k:Kit){
 function lettering(f:Frame,t:number,y:number,z:number,text:string,h:number,pitch:number){
  // Read left to right when facing west.
  const a=k.at(f,f.len,0,z),b=k.at(f,0,0,z);
  facadeInscription(k,k.edge(a.x,a.z,b.x,b.z,[1,0]),text,f.len-t,y,h,0,ivory,pitch);
 }
 const up=new V(0,1,0),down=new V(0,-1,0);
 const cap='concrete:#aca18d',trim='paint:#95846c',ivory='paint:#e6dbc0';
 function wall(f:Frame,base:number,top:number,z:number,openings:Opening[],peak=0,m=buff){
  const face:V2[]=[[0,base],[f.len,base],[f.len,top]];
  if(peak)face.push([f.len/2,peak]);
  face.push([0,top]);
  const poly=(a:V2[],d:number)=>a.map(([x,y])=>k.at(f,x,y,d));
  const holes=openings.map(([x,y,w,h])=>k.outline(x-w/2,y,w,h));
  k.face(poly(face,z),m,f.n,holes.map(h=>poly(h,z)));
  for(let i=0;i<face.length;i++){
   const a=face[i],b=face[(i+1)%face.length];
   k.quad(k.at(f,...a,z),k.at(f,...b,z),k.at(f,...b,-.08),k.at(f,...a,-.08),m,
    f.u.clone().multiplyScalar(b[1]-a[1]).addScaledVector(up,a[0]-b[0]));
  }
  openings.forEach(([cx,y,w,h,n,door],i)=>{
   const x=cx-w/2,d=z-(door?(z<.5?.325:.55):.29),a=poly(holes[i],z),b=poly(holes[i],d);
   for(let j=0;j<4;j++)k.quad(a[j],a[(j+1)%4],b[(j+1)%4],b[j],stone,[up,f.u.clone().negate(),down,f.u][j]);
   k.face(b,glass,f.n);
   for(let j=0;j<=n;j++){
    const t=x+.012+(w-.109)*j/n;
    k.boxF(f,t,y+.008,.085,h-.016,d+.01,d+.077,steel);
    if(j>0&&j<n)k.boxF(f,t-.034,y+.009,.149,h-.018,d+.079,z+.062,door?steel:stone);
   }
   for(const t of [0,.65,1])k.boxF(f,x+.007,y+.009+(h-.082)*t,w-.014,.064,d+.01,d+.081,steel);
   k.boxF(f,x-.13,y-.135,w+.26,.129,z-.04,z+.132,stone);
   k.boxF(f,x-.09,y+h+.013,w+.18,.116,z-.02,z+.077,stone);
   if(door){
    k.boxF(f,x+.009,y+.03,w-.018,.21,d+.09,d+.14,metal);
    if(f.o.x>1509)for(const s of [-1,1])k.boxF(f,cx+s*.122,y+.77,.044,.56,d+.16,d+.239,metal);
    k.boxF(f,x,y+h+.14,w,.35,z+.007,z+.088,steel);
   }
  });
 }
 function pitch(f:Frame,c:number,w:number,e:number,r:number,z:number,deep:number){
  for(const s of [-1,1]){
   const a=k.at(f,c,r,z),b=k.at(f,c+s*w/2,e,z);
   const l=k.at(f,c+s*w/2,e,z-deep),h=k.at(f,c,r,z-deep);
   const normal=up.clone().addScaledVector(f.u,s);
   k.quad(a,b,l,h,slate,normal);
   const below=(p:V)=>p.clone().addScaledVector(down,.127);
   k.quad(below(a),below(b),below(l),below(h),steel,normal.clone().negate());
   k.quad(b,below(b),below(l),l,steel,f.u.clone().multiplyScalar(s));
   k.quad(a,b,k.at(f,c+s*w/2,e-.127,z),k.at(f,c,r-.127,z),steel,f.n);
  }
 }
 function dormer(f:Frame,x:number){
  const p=(u:number,y:number,d:number)=>k.at(f,x+u,y,d);
  k.quad(p(-.88,14.03,-.58),p(.88,14.03,-.58),p(.88,15.71,-.58),p(-.88,15.71,-.58),stone,f.n);
  for(const s of [-1,1])k.face([p(.875*s,14,-.58),p(.875*s,15.72,-.58),p(.875*s,15.72,-2.32)],slate,f.u.clone().multiplyScalar(s));
  k.face([p(-.86,15.7,-.58),p(.86,15.7,-.58),p(0,17.18,-.58)],stone,f.n);
  k.boxF(f,x-.57,14.25,1.14,1.23,-.578,-.556,glass);
  k.boxF(f,x-.027,14.25,.054,1.23,-.55,-.49,steel);
  k.boxF(f,x-.57,15.06,1.14,.046,-.55,-.484,steel);
  k.boxF(f,x-.78,14.17,1.56,.09,-.57,-.38,stone);
  const rim=Array.from({length:16},(_,i)=>p(.194*Math.cos(i*Math.PI/8),16.18+.194*Math.sin(i*Math.PI/8),-.543));
  k.face(rim,steel,f.n);
  for(let i=-1;i<=1;i++)k.boxF(f,x-.14,16.18+i*.071,.28,.018,-.53,-.499,stone);
  pitch(f,x,2.08,15.61,17.34,-.34,3.36);
 }
 function projection(f:Frame,x:number,w:number){
  const a=k.at(f,x-w/2,0,.42),b=k.at(f,x+w/2,0,.42);
  const g=k.edge(a.x,a.z,b.x,b.z,[f.n.x,f.n.z]);
  const list:Opening[]=[];
  for(const y of [2.24,6.39,10.54,14.57])for(const s of [-1,1])list.push([w/2+s*(y>14?.74:1.08),y,y>14?1.16:1.61,y>14?1.38:2.13,2]);
  wall(g,-.024,14.21,.68,list,18.62);
  k.boxF(g,.004,0,w-.008,.308,.67,.725,cap);
  pitch(g,w/2,w+.41,14.07,18.82,.92,5.98);
  k.boxF(g,.34,12.97,w-.68,.32,.665,1.014,slate);
  k.boxF(g,.27,13.31,w-.54,.106,.67,1.16,stone);
 }
 const court=k.edge(1485.96,834.91,1486.45,866.44,[1,0]);
 const list:Opening[]=[];
 for(const x of [2.02,11.76,15.59,19.42,29.45]){
  for(const y of [2.14,6.02,10.03])list.push([x,y,1.22,2.14,2]);
  dormer(court,x);
 }
 // Path 623 terminates at the centre opening in the snow photograph.
 list.push([15.59,.095,1.94,2.94,2,true]);
 list.splice(list.findIndex(a=>a[0]===15.59&&a[1]===2.14),1);
 wall(court,-.047,13.99,.43,list);
 k.boxF(court,0,.001,14.52,.29,.42,.482,cap);
 k.boxF(court,16.66,.001,court.len-16.66,.29,.42,.482,cap);
 for(const x of [8.99,22.1])k.boxF(court,x,1.39,.081,12.4,.454,.594,metal);
 for(const x of [14.52,16.43])k.boxF(court,x,.003,.23,12.807,.437,.689,stone);
 for(const y of [3.62,5.41,9.39,12.49])k.boxF(court,14.56,y,2.07,.29,.45,.648,stone);
 k.boxF(court,14.39,12.83,2.41,.23,.45,.78,slate);
 for(const x of [6.33,24.21])projection(court,x,5.08);
 k.boxF(court,0,13.78,court.len,.205,.41,.632,steel);
 k.gable({cx:1480.46,cz:850.68,w:32.03,d:12.39,rot:Math.PI/2-.0155},14,19.27,slate,buff,.23);
 // Two distinct transverse ends on the east court.
 const south=k.edge(1509.45,866.12,1509.63,877.64,[1,0]);
 const north=k.edge(1489.8,823.5,1489.97,834.86,[1,0]);
 // A relief on a stepped roundel. The small charges are indistinct in both winter views.
 function roundel(f:Frame,x:number,y:number,z:number,r:number){
  const at=(u:number,v:number,d:number)=>k.at(f,x+u*r,y+v*r,z+d);
  const disk=(radius:number,d:number,m:string)=>{
   const circle=(h:number)=>Array.from({length:24},(_,i)=>at(radius*Math.cos(i*Math.PI/12),radius*Math.sin(i*Math.PI/12),h));
   const a=circle(d),b=circle(d-.042);
   for(let j=0;j<24;j++)k.quad(a[j],a[(j+1)%24],b[(j+1)%24],b[j],m,a[j].clone().sub(at(0,0,d)));
   k.face(a,m,f.n);
  };
  disk(1,.041,trim);disk(.916,.079,ivory);
  const poly=(p:V2[],d:number,m:string)=>k.face(p.map(([u,v])=>at(u,v,d)),m,f.n);
  const gold='paint:#ae8848',wine='paint:#853e34';
  const shape:V2[]=[[-.46,.33],[.46,.33],[.4,-.28],[.22,-.58],[0,-.74],[-.22,-.58],[-.4,-.28]];
  poly(shape,.094,gold);poly(shape.map(([u,v])=>[u*.8,v*.83]),.112,'paint:#293955');
  for(const sign of [-1,1]){
   poly([[.52*sign,.31],[.68*sign,.27],[.65*sign,-.21],[.36*sign,-.64],[.53*sign,-.16]],.098,wine);
   poly([[0,.5],[.23*sign,.76],[.13*sign,.38],[0,.37]],.109,gold);
  }
  poly([[-.04,.21],[.04,.21],[.04,-.43],[-.04,-.43]],.125,gold);
  poly([[-.21,.06],[.21,.06],[.21,-.026],[-.21,-.026]],.135,gold);
 }
 for(const [f,entry] of [[south,true],[north,false]] as const){
  const x=f.len/2,h=entry?16.04:13.95,foot=entry?5.56:5.68;
  // A continuous masonry portal behind the suspended three-light bay.
  wall(f,-.02,13.98,.49,[],19.59);
  const a=k.at(f,x-1.75,0,.515),b=k.at(f,x+1.75,0,.515);
  const g=k.edge(a.x,a.z,b.x,b.z,[1,0]);
  wall(g,-.017,foot,.63,[[1.75,.146,2.38,2.84,3,true]],0,stone);
  for(const u of [-.55,3.5])k.boxF(g,u,0,.55,h-.08,-.07,.132,stone);
  k.boxF(g,-.55,h-.08,4.60,.15,-.09,.163,stone);
  const upper:Opening[]=[];
  const levels=entry?[6.32,9.74,13.15]:[6.58,10.45];
  for(const y of levels)upper.push([1.75,y,2.64,2.32,3]);
  wall(g,foot,h,1.127,upper,0,'concrete:#b5a58c');
  for(const y of [foot+.08,...levels.map(v=>v-.232),h-.075])
    k.boxF(g,-.045,y,3.59,.094,1.115,1.22,stone);
  // Dark narrow lights in the exposed side return of the signed oriel.
  if(entry){
   for(const y of [9.92,13.33]){
    const p=k.at(g,3.5,0,.68),q=k.at(g,3.5,0,1.16);
    const side=k.edge(p.x,p.z,q.x,q.z,[0,1]);
    k.boxF(side,0,y,.47,1.91,-.023,.021,steel);
    k.boxF(side,.056,y+.085,.35,1.74,.013,.043,glass);
   }
  }
  roundel(g,1.75,4.55,.634,.695);
  // Hood over the glazed transom, narrow wall lanterns and short threshold.
  // Slight rise at the centre of the stone head in the signed close-up.
  const hood=(i:number,y:number,z:number)=>k.at(g,.37+i*.345,3.536+y+.09*Math.sin(Math.PI*i/8),z);
  for(let j=0;j<8;j++){
   const a=hood(j,0,.854),b=hood(j+1,0,.854),c=hood(j+1,.146,.854),d=hood(j,.146,.854);
   k.quad(a,b,c,d,cap,g.n);
   k.quad(a,b,hood(j+1,0,.61),hood(j,0,.61),cap,down);
   k.quad(d,c,hood(j+1,.146,.61),hood(j,.146,.61),cap,up);
  }
  for(const i of [0,8])k.quad(hood(i,0,.854),hood(i,.146,.854),hood(i,.146,.61),hood(i,0,.61),cap,g.u.clone().multiplyScalar(i===0?-1:1));
  for(const u of [.09,3.22]){
   k.boxF(g,u,2.30,.184,.82,.615,.767,steel);
   k.boxF(g,u+.027,2.38,.13,.64,.763,.804,ivory);
  }
  if(entry)lettering(g,1.75,3.212,.724,'SORBARA HALL',.151,.144);
  k.boxF(g,.33,.002,2.84,.094,.067,.979,cap);
  k.boxF(f,0,.001,x-2.31,.25,.468,.519,cap);
  k.boxF(f,x+2.31,.001,x-2.31,.25,.468,.519,cap);
  // Close and trim the exposed rake beyond the generic City cap.
  pitch(f,x,f.len+.39,13.82,19.71,.693,.93);
 }
 k.gable({cx:1486.65,cz:872.23,w:46.59,d:12.18,rot:-.0138},14,19.58,slate,buff,.19);
 k.gable({cx:1480.02,cz:829.32,w:20.71,d:12.18,rot:-.0147},14,19.58,slate,buff,.19);
 const back=k.edge(1486.45,866.44,1509.45,866.12,[0,-1]);
 // Keep the foreshortened western end on the City shell. Only the two nearer projections read.
 const reverse=k.edge(1481.1,878.031,1509.63,877.64,[0,1]);
 for(const f of [back,reverse]){
  const lights:Opening[]=[];
  const face=f===reverse;
  const rows=face?[3.98,13.42,17.02,25.95]:[3.12,11.49,20.31];
  for(const offset of rows){
   const pos=f.len-offset;
   for(const y of [2.41,6.47,10.52])lights.push([pos,y,face?1.06:1.29,2.18,face?1:2]);
   dormer(f,pos);
  }
  for(const offset of (face?[13.42,17.02]:[3.12,11.49])){
   lights.push([f.len-offset,.515,1.15,.665,2]);
  }
  wall(f,-.011,13.97,.413,lights);
  k.boxF(f,0,0,f.len,.284,.397,.45,cap);
  k.boxF(f,0,13.72,f.len,.22,.394,.657,trim);
  for(const o of (face?[8.44,21.45]:[7.32,16.1])){
   projection(f,f.len-o,4.79);
   for(const delta of [-2.62,2.62])k.boxF(f,f.len-o+delta,.18,.09,13.62,.4,.579,metal);
  }
 }
 const inside=k.edge(1485.96,834.91,1489.97,834.86,[0,1]);
 wall(inside,-.025,13.96,.39,[[1.94,2.34,1.34,2.13,2],[1.94,6.43,1.38,2.17,2],[1.94,10.57,1.38,2.17,2]]);
 dormer(inside,1.93);
 // Masonry closures at the two outside corners of the south cap and the north gable toe.
 for(const [x,z] of [[1509.45,866.12],[1509.63,877.64],[1489.97,834.86]]){
  k.box({cx:x+.196,cz:z+(z<850||z>870?.19:-.19),w:.588,d:.459,rot:-.015},-.002,13.975,buff,buff);
 }
 // Small identification board beside the south entry, inside the path 87 bend.
 const sign=k.edge(1511.68,874.89,1511.71,876.63,[1,0]);
 for(const t of [0,1.687]) k.boxF(sign,t,0,.052,1.87,-.04,.057,steel);
 k.boxF(sign,.052,.37,1.635,1.385,-.042,.035,dark);
 const rear=k.edge(1511.71,876.63,1511.68,874.89,[-1,0]);
 k.boxF(rear,0,.37,1.74,1.385,.033,.055,steel);
 for(const y of [.74,1.35])k.boxF(sign,.068,y,1.603,.018,.034,.061,ivory);
 lettering(sign,.87,1.14,.056,'SORBARA HALL',.11,.096);
 lettering(sign,.87,.948,.056,'RESIDENCE',.102,.098);
 // Only the short foundation clusters visible in the winter views. No new paving.
 const bark='paint:#594939',leaves='paint:#556738';
 function crown(x:number,z:number,r:number,y:number,h:number,m:string){
  const p=(i:number,v:number,t:number)=>new V(x+r*t*Math.cos(i*Math.PI/4)+.085*r*v,y+h*v,z+.91*r*t*Math.sin(i*Math.PI/4));
  const rings=[[.012,.26],[.24,.77],[.61,1],[.84,.76],[1,.3]];
  for(let i=0;i<8;i++){
   for(let j=0;j<4;j++){
    const [a,b]=rings[j],[c,d]=rings[j+1];
    k.quad(p(i,a,b),p(i+1,a,b),p(i+1,c,d),p(i,c,d),m,p(i,.5,1).sub(p(i,.5,0)));
   }
  }
  k.face(Array.from({length:8},(_,i)=>p(i,1,.3)),m,up);
  k.face(Array.from({length:8},(_,i)=>p(i,.012,.26)),m,down);
 }
 for(const [x,z,r,h] of [[1510.76,876.71,.61,.89],[1510.74,875.56,.57,.74],
    [1510.86,867.32,.74,1.23],[1510.87,868.46,.67,1.31],[1503.23,879.01,.55,.89],
    [1499.26,879.17,.51,.86],[1488.08,853.42,.53,.79],[1488.14,847.54,.65,.73],
    [1491.21,832.61,.71,.68],[1488.65,862.65,.54,.91]]){
   k.ngon(x,z,.044,.01,h*.7,bark,5,bark);
   crown(x,z,r,.054,h,leaves);
   crown(x+.21,z+.23,r*.69,.01,h*.74,'paint:#425533');
 }
 // A small tree on either side of the central path. Retain the existing mapped northern tree.
 for(const [x,z,h] of [[1491.56,845.45,6.71],[1492.34,858.4,6.01]]){
   k.ngon(x,z,.102,.002,h*.79,bark,6,bark);
   for(let i=0;i<3;i++){
    const a=i*2.1;
    const p=x+.85*Math.cos(a),q=z+.87*Math.sin(a);
    crown(p,q,1.59,1.74+i*.23,h-1.82,leaves);
   }
   crown(x,z,1.93,h-2.8,3.65,'paint:#657844');
 }
 // Octagonal lantern centred on the longitudinal ridge.
 const ring=(i:number,h:number,r:number)=>k.at(court,15.66+r*Math.cos(i*Math.PI/4),h,-6.04+r*Math.sin(i*Math.PI/4));
 for(let j=0;j<8;j++){
  for(const [a,b,r,m] of [[18.25,19.93,.88,'paint:#79746e'],[19.93,21.03,.86,dark],[21.03,21.16,1.04,steel]] as const)
   k.quad(ring(j,a,r),ring(j+1,a,r),ring(j+1,b,r),ring(j,b,r),m,ring(j,a,r).sub(ring(0,a,0)));
  const A=ring(j,0,.88),B=ring(j+1,0,.88),C=ring(0,0,0);
  const f=k.edge(A.x,A.z,B.x,B.z,[A.x-C.x,A.z-C.z]);
  for(let i=0;i<8;i++)k.boxF(f,.14,20.01+i*.125,f.len-.28,.056,-.03,.048,steel);
  for(const u of [.009,f.len-.13])k.boxF(f,u,19.915,.12,1.114,-.025,.016,'paint:#79746e');
  k.boxF(f,.077,19.22,f.len-.154,.61,-.035,.044,trim);
  k.boxF(f,.126,19.266,f.len-.252,.51,.038,.056,'paint:#544e49');
  // Faceted eave, including the visible undercut back to the louvres.
  k.quad(ring(j,21.03,.85),ring(j+1,21.03,.85),ring(j+1,21.03,1.04),ring(j,21.03,1.04),steel,down);
  k.quad(ring(j,21.14,1.03),ring(j+1,21.14,1.03),ring(j+1,21.14,1.09),ring(j,21.14,1.09),steel,down);
  k.face([ring(j,21.14,1.09),ring(j+1,21.14,1.09),ring(0,23.98,0)],'paint:#a5a09b',up);
  const p=ring(j,19.9,.86);
  k.box({cx:p.x,cz:p.z,w:.11,d:.11},19.19,21.078,steel,steel);
 }
 const c=ring(0,24,0);
 k.ngon(c.x,c.z,1.03,19.84,19.914,steel,8,steel,0);
 const fin=k.edge(c.x,c.z-.4,c.x,c.z+.4,[1,0]);
 const arc=(j:number,r:number)=>k.at(fin,.4+r*Math.cos(j*Math.PI/10),24.41+r*Math.sin(j*Math.PI/10),.046);
 for(let i=0;i<20;i++)k.quad(arc(i,.215),arc(i,.174),arc(i+1,.174),arc(i+1,.215),steel,fin.n);

 k.box({cx:c.x,cz:c.z,w:.078,d:.078},23.94,24.83,steel,steel);
 k.box({cx:c.x,cz:c.z,w:.075,d:.75},24.41,24.49,steel,steel);
}
const dark='paint:#27292c';

const model:BuildingModel={name:"Sorbara Hall Student Residence",overlay:true,build,facades:[
  {
    "label": "East court gabled stem",
    "a": [
      1486.02,
      838.6
    ],
    "b": [
      1486.38,
      861.42
    ],
    "photos": 2
  },
  {
    "label": "South wing court return and east entrance",
    "a": [
      1509.45,
      866.12
    ],
    "b": [
      1509.63,
      877.64
    ],
    "photos": 3
  },
  {
    "label": "North wing east cap",
    "a": [
      1489.8,
      823.5
    ],
    "b": [
      1489.97,
      834.86
    ],
    "photos": 2
  },
  {
    "label": "St Joseph upper east run",
    "a": [
      1490.49,
      877.91
    ],
    "b": [
      1509.63,
      877.64
    ],
    "photos": 1
  },
  {
    "label": "South inner court",
    "a": [
      1486.45,
      866.44
    ],
    "b": [
      1509.45,
      866.12
    ],
    "photos": 1
  },
  {
    "label": "North inner cheek",
    "a": [
      1485.96,
      834.91
    ],
    "b": [
      1489.97,
      834.86
    ],
    "photos": 2
  },
  {
    "label": "St Joseph second projection",
    "a": [
      1481.1,
      878.031
    ],
    "b": [
      1490.49,
      877.91
    ],
    "photos": 1
  }
],views:[
 {"label":"Pulsifer east court","cam":[1509,1.68,858],"look":[1486,11.88,846.37],"fov":66,"imageSize":[1080,810],"ref":"map-pipeline/reference/photos/sorbara-hall-student-residence/simon-pulsifer-2009.jpg"},
 {"label":"College across lawn","cam":[1534.5,1.65,871.45],"look":[1490,13.38,856.72],"fov":63.6,"imageSize":[1100,660],"ref":"https://stmikes.utoronto.ca/wp-content/uploads/2019/04/Sorbara2.jpg"},
 {"label":"St Joseph figure 71","cam":[1529,1.67,905],"look":[1497,12.34,877.5],"fov":81,"imageSize":[1050,550],"ref":"https://www.toronto.ca/legdocs/mmis/2022/ph/bgrd/backgroundfile-198955.pdf#page=66"},
 {"label":"College entrance detail","cam":[1532,1.64,866],"look":[1510.96,7.64,871.85],"fov":21.3,"imageSize":[484,1032],"ref":"https://stmikes.utoronto.ca/wp-content/uploads/2019/04/Sorbara2.jpg"},
 {"label":"St Joseph signed end","cam":[1528.2,1.64,884],"look":[1510.3,8.39,873.1],"fov":49,"imageSize":[870,943],"ref":"https://assets.apartmenthomeliving.com/imgs/529269845/1701-1843-114-B/sam-sorbara-hall-student-residence-toronto-on-m4y-2r4-20080370-building-photo-1.jpg"},
 {"label":"Winter court","cam":[1519,1.66,824],"look":[1487,9.1,850.7],"fov":75,"imageSize":[988,756],"ref":"https://assets.apartmenthomeliving.com/imgs/530754056/1843-1409-117-B/sam-sorbara-hall-student-residence-toronto-on-m4y-2r4-20080370-building-photo-2.jpg"},
 {"label":"Oriel and shield","cam":[1528.2,1.65,884],"look":[1510.97,7.92,871.85],"fov":12.7,"imageSize":[312,1084],"ref":"https://assets.apartmenthomeliving.com/imgs/529269845/1701-1843-114-B/sam-sorbara-hall-student-residence-toronto-on-m4y-2r4-20080370-building-photo-1.jpg"},
 {"label":"Northern cap and portal","cam":[1511,1.64,825.8],"look":[1491,7.36,829.31],"fov":26,"imageSize":[540,924],"ref":"https://assets.apartmenthomeliving.com/imgs/530754056/1843-1409-117-B/sam-sorbara-hall-student-residence-toronto-on-m4y-2r4-20080370-building-photo-2.jpg"},
 {"label":"Lantern detail","cam":[1513,1.65,858.6],"look":[1480.2,21.48,850.5],"fov":5.22,"imageSize":[480,1024],"ref":"map-pipeline/reference/photos/sorbara-hall-student-residence/simon-pulsifer-2009.jpg"},
 {"label":"St Joseph eastbound","cam":[1470,1.32,886],"look":[1495,4.85,878],"fov":69,"imageSize":[814,544]},
 {"label":"St Joseph westbound","cam":[1520,1.32,883],"look":[1498,4.13,878],"fov":75,"imageSize":[814,544]},
 {"label":"Court southbound","cam":[1499,1.32,834],"look":[1487,4.64,851],"fov":79,"imageSize":[814,544]},
 {"label":"Court northbound","cam":[1504,1.32,863],"look":[1487,5,846],"fov":86,"imageSize":[814,544]},
 {"label":"Street corner toe","cam":[1513.7,1.35,880.6],"look":[1508,3.5,875],"fov":88,"imageSize":[814,544]},
 {"label":"South badge and threshold","cam":[1516,1.38,873.6],"look":[1510,3.1,871.88],"fov":77,"imageSize":[814,544]},
 {"label":"Oriel undercut","cam":[1513,1.36,873],"look":[1511,6,871.94],"fov":87,"imageSize":[814,544]},
 {"label":"North badge and threshold","cam":[1497,1.38,827],"look":[1490.6,3.27,829.2],"fov":76,"imageSize":[814,544]},
 {"label":"North oriel underside","cam":[1493.75,1.32,827.84],"look":[1491,6,829.34],"fov":84,"imageSize":[814,544]},
 {"label":"North wing junction","cam":[1493,1.33,838],"look":[1487,3.3,835.5],"fov":86,"imageSize":[814,544]},
 {"label":"Path 623 termination","cam":[1492.7,1.32,850.2],"look":[1486,3.97,850.4],"fov":78,"imageSize":[814,544]},
 {"label":"South return and jambs","cam":[1496,1.38,861],"look":[1493,2.64,865.8],"fov":93,"imageSize":[814,544]},
 {"label":"South wing underside","cam":[1502,1.34,881],"look":[1501,12.5,878.5],"fov":71,"imageSize":[814,544]},
 {"label":"St Joseph limit","cam":[1480,1.32,885],"look":[1485,6,878],"fov":84,"imageSize":[814,544]},
 {"label":"North outside boundary","cam":[1496,1.38,817],"look":[1484,5,823.5],"fov":86,"imageSize":[814,544]},
 {"label":"East end from lawn","cam":[1516,1.32,862.5],"look":[1509,4.6,869],"fov":80,"imageSize":[814,544]},
 {"label":"South wing underside from lawn","cam":[1502,1.4,862.4],"look":[1502,11,865],"fov":76,"imageSize":[814,544]},
 {"label":"Upper court dormers","cam":[1499,1.43,850.3],"look":[1486,15,850.4],"fov":73,"imageSize":[814,544]}
]};
export default model;
