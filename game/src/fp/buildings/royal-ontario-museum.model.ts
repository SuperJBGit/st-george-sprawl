import {Vector3} from 'three';
import type {Kit,Frame,V2} from '../kit/kit';
import type {BuildingModel,View} from '../kit/models';
const lines=[
 ['Crystal west return',1061.2,470.1,1051.3,449.5,2],
 ['Crystal west point',1051.3,449.5,1063.5,447.6,3],
 ['Crystal west fold',1063.5,447.6,1083.4,451.4,4],
 ['Hennick canopy',1083.4,451.4,1099.3,440,4],
 ['Crystal entrance cheek',1099.3,440,1102,445.5,2],
 ['Crystal central spear',1102,445.5,1124.2,438.7,3],
 ['Crystal eastern blades',1124.2,438.7,1134.3,439.5,3],
 ['Crystal east junction',1134.3,439.5,1132.1,448.8,3],
 ['Northeast stone end',1132.1,448.8,1146.1,448.7,3],
 ['Queen’s Park north',1146.1,448.7,1146.6,508.2,4],
 ['Weston portal',1150.9,508.8,1151.1,527.6,5],
 ['Queen’s Park south',1146.5,528.4,1147.6,587.5,3],
 ['School approach',1147.6,587.5,1127.4,587.8,1],
 ['South glass connection',1127.4,587.8,1124.3,587.9,1],
 ['Original north portal',1048.8,470.3,1061.2,470.1,3],
 ['Walk north arcade',1049,483.9,1048.8,470.3,2],
 ['Walk middle arcade',1049.3,515.9,1049.1,491.2,1],
 ['Walk south arcade',1049.8,547.6,1049.4,522.8,1],
 ['Walk first bay',1046.6,489.9,1046.4,485.1,1],
 ['Walk second bay',1046.8,521.8,1046.7,517,1],
 ['Walk third bay',1047.2,553.7,1047.1,549.1,1],
 ['Weston north cheek',1146.9,508.9,1150.9,508.8,2],
 ['Weston south cheek',1151.1,527.6,1146.9,527.7,2]
] as const;
const facades=lines.map(([label,x,z,X,Z,photos])=>({label,a:[x,z] as V2,b:[X,Z] as V2,photos}));
const views:View[]=[];
function v(label:string,cam:[number,number,number],look:[number,number,number],fov:number,id?:number,w=747,h=560){
 views.push({label,cam,look,fov,imageSize:[w,h],...(id===undefined?{}:{ref:'../map-pipeline/reference/photos/royal-ontario-museum/builder-review/ref'+id+'.jpg'})});
}
v('Bloor July panorama',[1083.83,2.55,424.11],[1087,12.25,448],122,50,720,480);
v('Crystal from northwest',[1044,1.65,411],[1082,16.75,447],89,11,672,560);
v('Bloor east reverse',[1184,1.65,412],[1132,14.9,454],76,28);
v('Hennick construction November',[1071.65,1.65,435.9],[1074.65,3.21,447],97,0);
v('Bloor below east point',[1134,1.6,434],[1116,1.87,429.7],71,1,420,560);
v('Heritage and inclined glazing',[1139,1.65,442],[1133.26,2.47,448],77,2,420,560);
v('Weston steps July',[1189,1.65,518],[1151,12,518],69,26);
v('Weston north approach',[1176,1.7,490],[1146,11.9,514],76,20,725,560);
v('Weston arch',[1162,2.26,518],[1151,8.2,518],74,21,456,560);
v('Stone screens and plaque',[1158.7,3.15,518.1],[1151,8.37,518.1],43,22,420,560);
v('Hooded reader',[1155.18,6.18,519.02],[1152.68,7.064,519.31],24,23,427,560);
v('South end beside Planetarium',[1156,1.6,624],[1117,12.8,588],83,44);
v('Original west elevation',[1036,1.65,444],[1051,11.8,472],75,16,732,560);
v('Alexandra Gates',[1038.5,1.65,437],[1051,11.3,463],95,33);
v('School approach from Charles',[1182.7,2.52,552],[1150,7.15,562],70,51,720,480);
v('West return soffit',[1043,1.6,456],[1055.25,17.7,463],88,14);
v('Bloor east folds',[1083.83,2.55,424.11],[1100,14.5,439],95,49,720,480);
v('Bloor west folds',[1083.83,2.55,424.11],[1075,14.8,444],94,48,720,480);
v('Bloor eastbound',[1051,1.18,427],[1081,4,444],81);
v('Bloor westbound',[1145,1.18,431],[1117,5,437],85);
v('Beneath canopy',[1083,1.18,440],[1085,4.3,447],94);
v('East heel',[1138,1.18,437],[1131,4,445],85);
v('West heel',[1048,1.18,452],[1059,4,468],86);
v('Queen’s Park southbound',[1156.9,1.18,448],[1147,4,486],78);
v('Queen’s Park northbound',[1158.65,1.18,583],[1148,4,543],78);
v('Weston south ramp',[1157.6,1.18,532],[1151,4,518],86);
v('Weston north ramp',[1157.6,1.18,505],[1151,4,518],86);
v('School east approach',[1154,1.18,595],[1136,4,588],84);
v('School reverse',[1134,1.18,597],[1146,4,587],84);
v('Walk southbound',[1041,1.18,470],[1049,5,492],86);
v('Walk northbound',[1038,1.18,552],[1049,5,520],86);
v('Vestibule reverse',[1096,1.18,434],[1083,4,445],87);
v('Under central fold',[1105,1.18,436],[1113,6,438],92);
v('Historic north landing',[1050,1.18,464],[1056,4,470],86);
const wall='rubble:#e0c5a2,#bb9c7d',stone='ashlar:#e0cfae',pale='concrete:#eadeca',shadow='paint:#827463',
 old='brick:#bda17b,#aa9578',bronze='paint:#393932',windowGlass='glass:#283940',black='paint:#171d22',
 silver='paint:#dad8d2',seam='paint:#697682',ice='glass:#3d4c48';
const pt=(x:number,y:number,z:number)=>new Vector3(x,y,z);
function rod(k:Kit,a:Vector3,b:Vector3,r:number,m:string){
 const d=b.clone().sub(a).normalize(),u=pt(0,1,0);
 if(Math.abs(d.y)>.98)u.set(1,0,0);
 u.cross(d).normalize().multiplyScalar(r);
 const w=d.clone().cross(u);
 const q=[u,w,u.clone().negate(),w.clone().negate()];
 for(let i=0;i<4;i++){const p=q[i],s=q[(i+1)%4];k.quad(a.clone().add(p),b.clone().add(p),b.clone().add(s),a.clone().add(s),m,p.clone().add(s))}
}
function crystal(k:Kit){
 // Local footprint anchors follow the lower City outline. Tops and folds are fits
 // to the private Bloor panorama and the two opposing street photographs.
 // Each sheet goes from its left heel to its right heel as world X increases.
 const foot=[
  pt(1060.4,-.28,469.44),pt(1050.6,-.28,448.8),pt(1063.4,-.28,446.85),
  pt(1083.18,-.28,450.57),pt(1099.56,-.28,438.89),pt(1102.23,-.28,444.14),
  pt(1124.04,-.28,438.12),pt(1134.99,-.28,439.04),pt(1132.89,-.28,447.93)
 ];
 const ridge=[
  pt(1060.4,24.8,469.44),pt(1046.5,17.9,447.6),pt(1066.1,29.2,444.8),
  pt(1080,23.7,443.4),pt(1102.1,28.6,431.7),pt(1106,21.5,437.1),
  pt(1112.1,31,424.45),pt(1138.9,23.7,437.8),pt(1135.62,22.5,447.33)
 ];
 // Clip each glazing cut on both halves of the folded plane. UV coordinates
 // are relative to the whole plate, so an opening carries through the fold.
 type Poly=V2[];
 const sub=(a:V2,b:V2):V2=>[a[0]-b[0],a[1]-b[1]];
 const dot=(a:V2,b:V2)=>a[0]*b[0]+a[1]*b[1];
 const clip=(poly:Poly,d:V2,t:number):Poly=>{
  const out:Poly=[];
  for(let j=0;j<poly.length;j++){
   const p=poly[j],q=poly[(j+1)%poly.length];
   const x=dot(p,d)-t,y=dot(q,d)-t;
   if(x>=-1e-8)out.push(p);
   if(x*y<0&&Math.abs(x)>1e-8&&Math.abs(y)>1e-8)out.push([p[0]+(q[0]-p[0])*x/(x-y),p[1]+(q[1]-p[1])*x/(x-y)]);
  }
  return out.length<3?[]:out;
 };
 const ribbon=(a:V2,b:V2,w:number,end=w):Poly=>{
  const [x,y]=sub(b,a),s=.5/Math.hypot(x,y);
  const edge=(p:V2,r:number):V2=>[p[0]-y*r*s,p[1]+x*r*s];
  return [edge(a,-w),edge(b,-end),edge(b,end),edge(a,w)];
 };
 const zinc=['paint:#eeeae0','paint:#dcdedc','paint:#dfdcd5','paint:#f6f2e8'];
 const joint='paint:#8d9292',gasket='paint:#263138',frame='paint:#454e53';
 const glass=['glass:#405563','glass:#577180','glass:#384953'];
 function plate(i:number,angle:number,holes:Poly[],other=false){
  const a=foot[i],b=foot[i+1],c=ridge[i+1],d=ridge[i];
  const U=b.clone().sub(a),V=d.clone().sub(a),twist=c.clone().sub(d).sub(U);
  const at=([u,v]:V2)=>a.clone().addScaledVector(U,u).addScaledVector(V,v)
   .addScaledVector(twist,other?Math.max(0,u+v-1):Math.min(u,v));
  const push=V.clone().addScaledVector(twist,.5).cross(U.clone().addScaledVector(twist,.5)).normalize();
  // Measure seams in metres on the actual faces so opposing tapers do
  // not squeeze a full course of cladding into the tip of a wedge.
  const seamAxis=U.clone().normalize().multiplyScalar(Math.cos(angle))
   .addScaledVector(push.clone().cross(U).normalize(),-Math.sin(angle));
  const plane:Poly=[[0,0],[1,0],[1,1],[0,1]];
  const halves:Poly[]=other?[[plane[0],plane[1],plane[3]],[plane[3],plane[1],plane[2]]]:
   [[plane[0],plane[1],plane[2]],[plane[0],plane[2],plane[3]]];
  function draw(poly:Poly,material:string,height:number){
   if(poly.length<3)return;
   k.face(poly.map(p=>at(p).addScaledVector(push,height)),material,push);
  }
  function courses(poly:Poly,dir:V2,pitch:number,width:number,mat:string,z:number,phase=0){
   const cuts=poly.map(p=>dot(p,dir)),lo=Math.min(...cuts),hi=Math.max(...cuts);
   for(let t=Math.ceil((lo+phase)/pitch)*pitch-phase;t<hi;t+=pitch){
    const strip=clip(clip(poly,dir,t),[-dir[0],-dir[1]],-t-width);
    if(strip.length)draw(strip,mat,z);
   }
  }
  // Subtract convex windows in order. At crossovers only the union is
  // glazed, so the transoms never sit on a second coplanar window.
  // The east sheet is only about a third as wide at grade as at
  // the tip. Lay the slits out in its elevation, then map them back to
  // the two triangles with the same shared crease for the metal and trim.
  const east=i===6;
  function fromElevation(p:V2,high:boolean):V2{
   if(!east)return p;
   const [x,y]=p;
   return [high?x+.08*(1-y):(x-.61*(1-y))/.31,y];
  }
  for(const half of halves){
   let metal=[half];
   for(const opening of holes){
    const loop=opening.map(p=>fromElevation(p,half===halves[1]));
    const centre=loop.reduce<V2>((s,p)=>[s[0]+p[0]/loop.length,s[1]+p[1]/loop.length],[0,0]);
    const next:Poly[]=[];
    for(let part of metal){
     for(let j=0;j<loop.length&&part.length;j++){
      const p=loop[j],q=loop[(j+1)%loop.length],[x,y]=sub(q,p);
      const s=dot(sub(centre,p),[-y,x])>=0?1:-1;
      const dir:V2=[-y*s,x*s],t=dot(p,dir);
      const outside=clip(part,[-dir[0],-dir[1]],-t);
      if(outside.length)next.push(outside);
      part=clip(part,dir,t);
     }
     if(!part.length)continue;
     draw(part,glass[i%3],-.066);
     courses(part,[U.length(),-2.1],1.68,.067,frame,-.043);
     courses(part,[1.45,V.length()],1.46,.067,gasket,-.027);
    }
    metal=next;
   }
   for(const part of metal){
    draw(part,zinc[(i+1)%4],.086);
    const high=half===halves[1];
    const seamDir:V2=[seamAxis.dot(U)+(high?seamAxis.dot(twist):0),
     seamAxis.dot(V)+((other?high:!high)?seamAxis.dot(twist):0)];
    courses(part,seamDir,.39,.032,joint,.098,other&&high?-seamAxis.dot(twist):0);
   }
  }
  // Solid metal returns from each cut to the glass. Split the perimeter
  // on the same fold as the plate. Never expose the massing behind it.
  const diag=(p:V2)=>east?p[0]-.92*(1-p[1]):other?p[0]+p[1]-1:p[0]-p[1];
  function trim(p:V2,q:V2,r:number,mat:string){
   const a=diag(p),b=diag(q);
   if(a*b<0&&Math.abs(a)>1e-6&&Math.abs(b)>1e-6){
    const t=a/(a-b),m:V2=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    trim(p,m,r,mat);trim(m,q,r,mat);return;
   }
   const high=a+b>0;
   const l=at(fromElevation(p,high)),h=at(fromElevation(q,high));
   if(l.distanceToSquared(h)<.0001)return;
   k.quad(l.clone().addScaledVector(push,-.078),h.clone().addScaledVector(push,-.078),
    h.clone().addScaledVector(push,.087),l.clone().addScaledVector(push,.087),mat);
   rod(k,l.addScaledVector(push,.094),h.addScaledVector(push,.094),r,mat);
  }
  for(const hole of holes){
   let part=hole;
   for(const [u,v,t] of (east?[[1,.61,.61],[0,1,0],[-1,.08,-.92],[0,-1,-1]]:[[1,0,0],[0,1,0],[-1,0,-1],[0,-1,-1]]))part=clip(part,[u,v],t);
   for(let j=0;j<part.length;j++)trim(part[j],part[(j+1)%part.length],.066,gasket);
  }
  // Only true meeting edges get flashing. No exposed tessellation.
  rod(k,a,d,.154,frame);rod(k,d,c,.147,silver);rod(k,a,b,.145,gasket);
  if(i===7)rod(k,b,c,.16,frame);
  if(i===1){
   // Five projecting rectangular lights at the west crease.
   for(let j=0;j<5;j++){
    const u=.31+.027*j,v=.455+.047*j;
    const p=at([u,v]),q=at([u+.147,v-.048]);
    const l=p.clone().addScaledVector(push,.37),r=q.clone().addScaledVector(push,.37);
    rod(k,p,l,.12,frame);rod(k,q,r,.12,frame);rod(k,l,r,.258,gasket);
    rod(k,l.addScaledVector(push,.177),r.addScaledVector(push,.177),.124,ice);
   }
  }
  k.face([d,c,pt(1097,28.3,471)],'paint:#b5bdc6',pt(0,1,0));
 }
 // West point. Narrow crossing cuts above the tall entrance triangle.
 plate(0,.62,[
  [[.19,.06],[.997,.34],[.997,.48],[.46,.35]],
  ribbon([.19,.06],[.42,.36],.074)
 ],true);
 plate(1,-.59,[
  ribbon([-.05,.22],[.93,.98],.034),
  ribbon([.36,.01],[.65,1.05],.028),
  ribbon([.72,-.04],[.93,1.02],.031),
  ribbon([-.02,.25],[1.06,.61],.035),
  [[.33,0],[1,0],[1,.45],[.78,.32]]
 ]);
 plate(2,.92,[
  [[0,0],[1,0],[1,.26],[.77,.4],[0,.56]],
  ribbon([-.03,.56],[1.02,1.04],.03),
  ribbon([-.02,.58],[.92,.15],.057,.11),
  ribbon([.16,.94],[.27,.46],.032)
 ],true);
 // Entrance valley and the uninterrupted bevel around the central blade.
 plate(3,-.61,[
  [[0,0],[1,0],[1,.055],[.42,.46],[0,.71]],
  ribbon([-.015,.88],[.48,.45],.069,.031),
  ribbon([.34,.45],[1.02,.67],.034,.079),
  ribbon([.71,.003],[.67,1.03],.024),
  ribbon([.1,1.03],[.4,.45],.026)
 ],true);
 plate(4,.44,[[[0,.065],[.995,.22],[.99,.52],[0,.65]]]);
 plate(5,-.53,[
  [[0,0],[1,0],[1,.07],[.49,.43],[0,.35]],
  ribbon([.36,.43],[.63,1.05],.035),
  ribbon([.27,.36],[1.04,.85],.058,.268)
 ]);
 // Northeast point. The light slits in the long diagonal overlap in plan.
 plate(6,-.98,[
  ribbon([-.04,.964],[1.02,.781],.019,.023),
  ribbon([.849,1.04],[.407,.42],.021,.024),
  ribbon([.685,1.02],[.297,.419],.023),
  ribbon([.485,.972],[.193,.504],.023,.032),
  ribbon([.946,.99],[.451,.174],.022,.024),
  ribbon([.094,1.023],[.996,.43],.023,.03),
  [[.257,.708],[.333,.821],[.493,.661],[.39,.532]],
  [[.386,.385],[.54,.53],[.71,.343],[.566,.18]]
 ],true);
 plate(7,-.5,[
  [[0,.005],[1,0],[1,.205],[0,.405]],
  ribbon([-.06,.51],[.46,.96],.081)
 ]);
 // Join the end faces to the older stone blocks and close the roof.
 k.face([ridge[0],pt(1070,27,470),pt(1097,28.3,471)],silver);
 k.face([ridge[8],pt(1097,28.3,471),pt(1127,23,477)],seam);
 for(const i of [0,8]){
  const joint=i===0?pt(1060.3,0,469.62):pt(1133.15,0,448.28);
  k.quad(foot[i],ridge[i],joint.clone().setY(ridge[i].y),joint.clone().setY(foot[i].y),silver);
 }
 const f=k.edge(1063.4,446.85,1083.18,450.57);
 const box=(x:number,y:number,w:number,h:number,z:number,Z:number,m:string)=>k.boxF(f,x,y,w,h,z,Z,m);
 const at=(x:number,y:number,z:number)=>k.at(f,x,y,z);
 for(let i=0;i<6;i++)box(1,i*.155,18.2,.155,-.11,8.16-i*.39,pale);
 box(1.02,.933,18.16,.06,-.14,6.14,stone);
 box(.54,5.18,19.18,.33,-.41,8.77,'paint:#353c46');
 box(.49,5.5,19.28,.17,-.43,8.83,silver);
 for(let i=0;i<23;i++)box(.68+i*.849,4.93,.137,.25,-.34,9.14,seam);
 for(const d of [1.1,3,5,7.03,8.48])box(.6,4.77,19.04,.16,d,d+.12,black);
 for(const x of [6.8,7.08,11.73])rod(k,at(x,4.66,.07),at(x,4.66,7.01),.064,silver);
 for(let j=0;j<6;j++)box(3.14+j*.45,4.55,.064,.09,2.26,6.21,silver);
 for(const d of [2.26,6.17])box(3.13,4.54,2.34,.11,d,d+.06,silver);
 for(const x of [2.55,6.31]){
  const p=at(x,1,1.04);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/12,h=a+Math.PI/12,curve=(t:number,y:number)=>at(x+1.76*Math.cos(t),y,1.04+1.76*Math.sin(t));
   k.quad(curve(a,.99),curve(h,.99),curve(h,4.08),curve(a,4.08),windowGlass);
   k.quad(curve(a,4.08),curve(h,4.08),curve(h,4.41),curve(a,4.41),silver);
   rod(k,curve(a,.99),curve(a,4.08),.053,silver);
  }
  k.ngon(p.x,p.z,1.74,4.41,4.46,seam,24,seam);
 }
 for(let i=0;i<8;i++)box(8.27+i*1.49,1.01,.067,3.89,.01,.16,black);
}

// Local beds and railing. World 0 terrain is at y=0 off the road deck.
// Dedicated foliage finishes allow comparison with the same geometry leaf-off.
function site(k:Kit){
 const leaf=['paint:#516637','paint:#385032','paint:#627b41'],bark='paint:#544638',earth='paint:#493d32';
 function shrub(x:number,z:number,r:number,y:number,h:number,i:number){
  const m=leaf[i%3];
  k.ngon(x,z,r*.91,y,y+h*.52,m,7);
  k.dome(x,z,r,y+h*.51,h*.49,m,7,3);
 }
 function sapling(x:number,z:number,y:number,h:number){
  const root=pt(x,y,z),fork=pt(x+.13,y+h*.48,z-.12);
  rod(k,root,fork,.13,bark);
  for(let i=0;i<5;i++){
   const a=2.513*i,p=pt(x+Math.cos(a)*.86,y+h*(.61+i*.044),z+Math.sin(a)*.86);
   rod(k,fork.clone().lerp(root,.044*i),p,.064,bark);
   shrub(p.x,p.z,1.36,p.y-.53,1.96,i);
  }
 }
 function bed(x:number,z:number,len:number,turn:boolean){
  const f=k.edge(x,z,turn?x:x+len,turn?z+len:z);
  k.boxF(f,0,-.06,len,.43,-.86,.86,stone);
  k.boxF(f,-.043,.37,len+.086,.092,-.91,.91,pale);
  k.boxF(f,.146,.462,len-.292,.029,-.696,.696,earth);
  for(let j=.78;j<len-.33;j+=.84){
   const p=k.at(f,j,0,.094*Math.sin(j*5));
   shrub(p.x,p.z,.64,.484,.72+.16*Math.cos(j*6),Math.floor(j*3));
  }
 }
 bed(1053.46,441.84,7.56,false);
 bed(1085.45,441.42,3.52,false);
 sapling(1087.22,441.4,.48,6.32);
 bed(1149.24,487.6,4.28,true);
 bed(1149.57,530.71,5.86,true);
 for(const [x,z,h] of [[1152.7,559,6.68],[1153.1,579.46,7.23]]){
  sapling(x,z,-.038,h);
 }
 const f=k.edge(1155,554,1155.45,582.4);
 for(const base of [0,17.3]){
  for(let i=0;i<=24;i++)k.boxF(f,base+.36*i,-.042,.027,.717,-.016,.016,bronze);
  for(const y of [.127,.674])k.boxF(f,base,y,8.67,.03,-.023,.023,bronze);
 }
}

function build(k:Kit){
 site(k);
 crystal(k);
 let f:Frame;
 const edge=(i:number)=>k.edge(...facades[i].a,...facades[i].b);
 const b=(x:number,y:number,w:number,h:number,d:number,D:number,m:string)=>k.boxF(f,x,y,w,h,d,D,m);
 const at=(x:number,y:number,d:number)=>k.at(f,x,y,d);
 const line=(x:number,y:number,X:number,Y:number,d:number,r:number,m:string)=>rod(k,at(x,y,d),at(X,Y,d),r,m);
 function band(y:number,h:number,d:number,m=stone){b(-.64,y,f.len+1.28,h,-.13,d,m)}
 function arc(x:number,y:number,r:number,d:number,w:number,m:string,n=26,start=0,end=Math.PI){
  for(let j=0;j<n;j++){
   const a=start+(end-start)*j/n,a1=a+(end-start)/n;
   line(x+r*Math.cos(a),y+r*Math.sin(a),x+r*Math.cos(a1),y+r*Math.sin(a1),d,w,m);
  }
 }
 function sash(x:number,y:number,w:number,h:number,round=false,mat=windowGlass,cols=3){
  k.window(f,x-w/2,y,w,h,{shape:round?'round':'rect',z:.32,proj:.39,surround:stone,sw:.116,glass:mat,frame:bronze,panes:[cols,Math.max(2,Math.floor(h/.54))],sill:stone});
 }
 type Opening=[number,number,number,number,boolean?];
 function skin(rows:Opening[],top:number,finish=wall,y0=-.19){
  const holes=rows.map(([x,y,w,h,a])=>k.outline(x-w/2,y,w,h,a?'round':'rect').map(([u,v])=>at(u,v,.626)));
  k.face([at(0,y0,.626),at(f.len,y0,.626),at(f.len,top,.626),at(0,top,.626)],finish,f.n,holes);
  for(const [x,y,w,h,a] of rows)sash(x,y,w,h,a);
  for(const x of [-.15,f.len-.11])b(x,y0,.26,top-y0,-.17,.648,finish);
  b(-.17,top,f.len+.34,.128,-.22,.77,stone);
 }
 function diamond(x:number,y:number,r:number,d:number,m:string){
  k.quad(at(x-r,y,d),at(x,y+r,d),at(x+r,y,d),at(x,y-r,d),m,f.n);
 }
 function triple(x:number,y:number,h:number,span:number,rows:Opening[],round=false){
  for(const dx of [-1,0,1])rows.push([x+dx*span*.345,y,span*.307,h,round]);
  for(const s of [-1,1])b(x+s*(span*.51+.08)-.114,y-.21,.228,h+.43,.624,.78,stone);
  b(x-span*.54,y+h+.12,span*1.08,.22,.62,.84,stone);
 }
 for(const i of [9,11]){
  f=edge(i);
  const rows:Opening[]=[];
  for(let j=0;j<8;j++){
   const x=f.len*(j+.5)/8;
   triple(x,5.31,2.86,4.31,rows);
   triple(x,11.51,2.89,4.31,rows);
   triple(x,16.76,1.98,2.61,rows,true);
   for(const s of [-1,0,1])diamond(x+s*1.42,9.84,.41,.661,'paint:#ac8665');
   for(const dx of [-2.63,2.44])b(x+dx,3.34,.19,12.43,.615,.79,stone);
   if((i===9&&j<2)||(i===11&&j>3))for(const dx of [-1.45,0,1.45])rows.push([x+dx,1.24,1,1.41]);
  }
  skin(rows,21.99);band(-.14,1.26,.79);band(3.16,.29,.85);band(15.21,.37,.88);band(21.68,.19,.91);
  for(const x of [-.72,f.len-.12])b(x,-.27,.84,22.37,-.76,.72,wall);
 }
 function endCap(i:number){
  f=edge(i);
  const c=f.len/2, rows:Opening[]=[];
  triple(c,4.75,3.33,5.86,rows);
  for(const y of [9.82,12.27])triple(c,y,1.98,5.83,rows);
  if(i===12)for(const u of [c-7.26,c+7.26])for(const [y,h] of [[1.02,1.76],[4.32,3.05],[10.08,1.72],[13.03,1.66],[16.25,1.76]])rows.push([u,y,.76,h,y>15]);
  if(i===12)for(const dx of [-1.77,0,1.77])rows.push([c+dx,.16,1.61,2.8]);
  skin(rows,i===8?22.32:25);
  for(const d of [3.01,3.36,3.72])arc(c,14.56,d,.79,.136,stone);
  for(const dx of [-3.58,3.58])b(c+dx-.18,9.3,.36,5.33,.624,.89,stone);
  for(const dx of [-1.56,0,1.56]){diamond(c+dx,15.65,dx===0?.9:.49,.665,shadow);diamond(c+dx,15.65,dx===0?.64:.3,.68,pale)}
  const a=c-4.47,e=c+4.47,y=i===8?22.44:25.14;
  k.face([at(a-1.9,y,.62),at(a,y+1.42,.62),at(e,y+1.42,.62),at(e+1.9,y,.62)],wall,f.n);
  for(const [u,v,X,Y] of [[a-1.9,y,a,y+1.42],[a,y+1.42,e,y+1.42],[e,y+1.42,e+1.9,y]])line(u,v,X,Y,.69,.158,stone);
  if(i===8)band(.06,.84,.78);
  if(i===12){
   b(c-3.12,.02,6.24,.12,.13,2.25,stone);
   b(c-3.4,3.28,6.8,.27,.16,2.36,bronze);
   b(c-3.39,3.15,6.78,.13,.19,2.34,silver);
   for(let j=0;j<7;j++)b(c+3.04+j*.95,.23,.045,1.13,.87,.98,silver);
   b(c+3.01,.32,6.67,.95,.84,.865,'clearGlass:#66817e');
  }
 }
 endCap(8);endCap(12);
 f=edge(13);b(-.49,-.18,f.len+.97,21.99,-.11,.56,'glass:#476f6b');
 for(let i=0;i<=6;i++)b(-.48,i*3.5,f.len+.95,.1,.54,.68,silver);
 for(const i of [21,22]){
  f=edge(i);b(-.64,-.29,f.len+1.3,24.21,-.72,.74,wall);
  band(3.16,.29,.88);band(21.68,.19,.95);
 }
 // Weston entrance. Separate door bank, tympanum, rosettes, fluted archivolts and paired seated readers.
 f=edge(10);
 const c=f.len/2;
 const mast=at(c,25,-.31);
 k.ngon(mast.x,mast.z,.052,24.7,31.64,silver,8);
 const red='paint:#ad3134';
 for(const [x,w,m] of [[0,.43,red],[.43,.75,pale],[1.18,.43,red]] as const)
  b(c+x,29.64,w,1.83,-.33,-.268,m);
 diamond(c+.81,30.54,.29,-.258,red);
 b(-.53,-.23,f.len+1.06,24.47,-.23,.69,wall);
 b(c-4.68,23.93,9.36,1.11,-1,.76,wall);
 band(23.89,.31,.91);
 b(c-4.91,25.04,9.82,.23,-1.15,.97,stone);
 for(let i=0;i<9;i++){arc(c-4+i,22,.39,.744,.05,shadow,14,0,Math.PI*2)}
 const dark='glass:#23292d';
 for(const dx of [-2.36,0,2.36]){
  const u=c+dx;
  b(u-.99,1.47,1.98,3.01,.653,.82,'paint:#272622');
  for(const x of [-.96,-.03,.9])b(u+x,1.49,.063,2.97,.804,.93,'paint:#997847');
  b(u-.993,3.68,1.986,.074,.808,.944,'paint:#997847');
  for(const x of [-.24,.21])b(u+x,2.42,.04,.54,.832,1.01,pale);
  b(u-.78,6.5,1.56,7.41,.69,.81,dark);
  for(let j=0;j<5;j++){
   const y=7.24+j*1.48;
   for(const r of [.28,.59,.69])arc(u,y,r,.862,.018,silver,20,0,Math.PI*2);
   for(let t=0;t<6;t++){
    const a=t*Math.PI/3;
    arc(u+.33*Math.cos(a),y+.33*Math.sin(a),.198,.88,.015,silver,10,0,Math.PI*2);
   }
   line(u-.77,y-.73,u+.77,y-.73,.871,.026,silver);
  }
 }
 for(const dx of [-3.53,-1.18,1.18,3.53]){
  b(c+dx-.275,1.34,.55,3.23,.66,1.55,stone);
  b(c+dx-.39,6.35,.78,7.71,.67,1.21,pale);
  b(c+dx-.47,13.87,.94,.73,.69,1.4,stone);
  diamond(c+dx,14.19,.21,1.42,shadow);
 }
 b(c-4,4.48,8,1.95,.687,1.37,stone);
 for(const dx of [-3.52,-1.19,1.19,3.52]){
  b(c+dx-.195,4.23,.39,2.41,1.36,1.621,pale);
  arc(c+dx,5.52,.125,1.634,.026,stone,18,0,Math.PI*2);
 }
 for(const y of [4.68,6.112])b(c-1.08,y,2.16,.078,1.361,1.48,pale);
 for(const dx of [-1,1]){
  const x=c+dx*.926;
  line(x,4.85,x,5.82,1.47,.069,pale);
  diamond(x,5.88,.118,1.49,pale);
  line(x,5.61,x-dx*.141,5.79,1.485,.052,pale);
 }
 b(c-4.19,6.43,8.38,.18,.68,1.67,pale);
 b(c-3.92,14.63,7.84,.26,.69,1.4,stone);
 for(let j=0;j<26;j++)b(c-3.92+j*.302,6.17,.15,.238,1.33,1.57,pale);
 for(const dx of [-4.22,4.22]){
  b(c+dx-.42,1.43,.84,13.03,.69,1.34,stone);
  const p=at(c+dx,0,1.44);
  k.ngon(p.x,p.z,.25,6.5,14.62,stone,14);
  for(let j=0;j<31;j++)line(c+dx-.18,6.56+j*.251,c+dx+.18,6.73+j*.251,1.624,.042,shadow);
  b(c+dx-.54,14.42,1.08,.48,.68,1.62,pale);
 }
 for(const [r,d,m] of [[3.18,1.02,shadow],[3.41,1.19,stone],[3.69,1.32,pale],[3.98,1.31,shadow],[4.22,1.54,stone],[4.53,1.25,pale]] as const)arc(c,14.89,r,d,.18,m,42);
 for(let j=0;j<=22;j++){
  const a=Math.PI*j/22;
  diamond(c+4.22*Math.cos(a),14.89+4.22*Math.sin(a),.107,1.738,shadow);
 }
 for(let i=-5;i<=5;i++){
  const x=c+i*.48;
  const p=at(x,15.77,1.04);
  k.ngon(p.x,p.z,.145,15.04,15.87+.49*Math.cos(i*.45),pale,8,pale);
  k.dome(p.x,p.z,.167,15.87+.49*Math.cos(i*.45),.27,stone,10,5);
 }
 for(const dx of [-6.94,6.94]){
  b(c+dx-1.61,6.89,3.22,12.76,.74,1.01,'paint:#67645b');
  for(const y of [6.76,19.65])b(c+dx-1.69,y,3.38,.104,.66,1.14,bronze);
 }
 function letters(text:string,y:number,step:number,x:number,d:number,mat:string){
  const alphabet:Record<string,string>={A:'25755',E:'74647',H:'55755',I:'72227',L:'44447',M:'57755',N:'57775',O:'75557',R:'75655',S:'74717',T:'72222',U:'55557',Y:'55222'};
  [...text].forEach((ch,i)=>[...(alphabet[ch]??'')].forEach((digit,j)=>{
   for(let t=0;t<3;t++)if(+digit&(4>>t))b(x+((text.length/2-i)*4-t-.6)*step,y-j*step,step*.96,step*.98,d,d+.02,mat);
  }));
 }
 for(const dx of [-6.94,6.94])letters('ROM',8.93,.212,c+dx,1.013,pale);
 for(const [j,word] of ['THE ROYAL','ONTARIO','MUSEUM'].entries())letters(word,5.845-j*.35,.048,c,1.387,shadow);
 for(const dx of [-3.55,-1.18,1.18,3.55]){
  const u=c+dx;
  b(u-.32,6.61,.64,.128,1.06,1.72,pale);
  b(u-.27,6.738,.54,.425,1.094,1.615,pale);
  for(const s of [-1,1])for(let j=0;j<4;j++)
   line(u+s*(.185+j*.032),7.14-j*.016,u+s*(.194+j*.037),6.759,1.637,.026,stone);
  const p=at(u,0,1.405);
  k.dome(p.x,p.z, .267,7.237,.294,'paint:#656864',16,8);
  for(let j=0;j<12;j++){
   const a=Math.PI*j/12,d=Math.PI*(j+1)/12;
   const hood=(a:number,h:number,r:number)=>at(u+r*Math.cos(a),h,1.4+r*Math.sin(a));
   k.quad(hood(a,7.18,.261),hood(d,7.18,.261),hood(d,7.31,.229),hood(a,7.31,.229),bronze);
  }
  for(const s of [-1,1]){
   line(u+s*.112,7.199,u+s*.042,7.186,1.65,.018,shadow);
   for(let j=0;j<4;j++)line(u+s*.216,7.074-j*.022,u+s*.062,7.018-j*.022,1.709,.013,pale);
  }
  for(let j=0;j<4;j++)line(u-.081,6.841+j*.027,u+.087,6.841+j*.027,1.678,.005,shadow);
  b(u-.155,7.107,.31,.163,1.53,1.647,'paint:#b3a58b');
  b(u-.154,6.78,.308,.299,1.61,1.676,pale);
  for(const s of [-1,1]){
   line(u+s*.223,7.101,u+s*.081,6.972,1.674,.055,pale);
   for(let t=0;t<3;t++)line(u+s*(.19+t*.033),7.06,u+s*(.22+t*.032),6.76,1.59,.018,pale);
  }
 }
 for(let i=0;i<10;i++)b(-.39,i*.147,f.len+.78,.147,.45,5.45-i*.398,stone);
 for(const x of [c-4.28,c,c+4.28]){
  for(let i=0;i<6;i++)b(x-.036,.15+i*.264,.072,.99,5.1-i*.715,5.17-i*.715,bronze);
  rod(k,at(x,1.08,5.31),at(x,2.49,1.46),.061,bronze);
 }

 // Carved lion by the north side of Weston (Toronto Journey, photo 20).
 f=edge(9);
 const lion=f.len-14.74;
 for(const [y,h,w] of [[0,.72,1.56],[.72,.29,1.68],[1.01,.39,1.34]])b(lion-w/2,y,w,h,2.4-w/2,2.4+w/2,stone);
 for(const y of [.69,.98,1.34])b(lion-.871,y,1.742,.042,1.52,3.28,pale);
 function bulb(x:number,d:number,y:number,r:number,h:number,m=stone){
  const p=at(lion+x,0,d);k.dome(p.x,p.z,r,y,h,m,12,6);
 }
 bulb(0,2.28,1.39,.58,.94);bulb(0,2.66,1.81,.44,.86,pale);
 for(const s of [-1,1]){
  rod(k,at(lion+s*.293,2.17,2.79),at(lion+s*.336,1.47,2.96),.146,stone);
  for(let j=-1;j<=1;j++)bulb(s*.332+j*.083,3.021,1.413,.075,.126,pale);
  bulb(s*.37,2.18,1.4,.236,.48);
  bulb(s*.118,3.017,2.41,.044,.066,shadow);
 }
 for(let j=0;j<15;j++){const a=2*Math.PI*j/15;bulb(.343*Math.cos(a),2.511,2.297+.351*Math.sin(a),.128,.182)}
 bulb(0,2.949,2.248,.179,.176,pale);bulb(0,3.079,2.36,.079,.067,shadow);
 f=edge(14);
 const rows:Opening[]=[];
 for(let i=0;i<3;i++){
  const x=f.len*(i+.5)/3;
  for(const dx of [-.54,.54])rows.push([x+dx,10.09,.91,4.18,true]);
  arc(x,13.06,1.26,.81,.148,stone);
  b(x-1.35,9.58,2.7,.29,.58,1.07,stone);
  for(let j=0;j<8;j++)b(x-1.17+j*.323,9.87,.083,.62,.9,1,stone);
  b(x-1.27,10.49,2.54,.12,.85,1.09,pale);
 }
 rows.push([f.len/2,2.91,2.82,5.31,true]);
 for(let i=0;i<10;i++)rows.push([.87+i*1.112,19.91,.83,2.04,true]);
 skin(rows,26.1,old);
 const portal=f.len/2;
 b(portal-1.341,2.821,2.682,3.462,.409,.646,bronze);
 b(portal-1.61,6.29,3.22,.22,.39,.96,pale);
 for(const s of [-1,1]){
  b(portal+s*1.551-.142,2.68,.284,5.79,.423,.86,stone);
  b(portal+s*.674-.54,3.04,1.08,2.98,.617,.68,'paint:#25282a');
 }
 b(portal-1.78,8.47,3.56,.18,.41,.99,pale);
 arc(portal,6.83,1.42,.779,.125,stone);
 for(const y of [2.41,18.51,22.98,24.62,25.51])band(y,.31,1.06);
 for(let i=0;i<22;i++)b(i*.55+.23,23.48,.24,.94,.627,.89,stone);
 for(let i=0;i<16;i++)b(f.len/2-1.74,.17*i,3.48,.17,.34,5.19-.25*i,stone);
 for(const i of [15,16,17]){
  f=edge(i);
  const ar:Opening[]=[];
  const n=i===15?2:4;
  for(let j=0;j<n;j++)ar.push([f.len*(j+.5)/n,3.62,4.26,13.6,true]);
  for(let j=0;j<n*4;j++)ar.push([f.len*(j+.5)/(n*4),19.7,1.07,2.38,true]);
  for(let j=0;j<n*2;j++)ar.push([f.len*(j+.5)/(n*2),.46,1.18,1.93]);
  skin(ar,26.14,old);
  b(-.11,2.69,f.len+.22,.33,-.14,.82,stone);
  for(const y of [3.02,18.51,22.98,24.62,25.51])band(y,.31,.93);
  for(let j=0;j<f.len-.45;j+=.59)b(j+.13,23.42,.28,1.08,.627,.87,stone);
 }
 for(const i of [18,19,20]){
  f=edge(i);
  const z=facades[i].a[1],x=facades[i].a[0];
  const openings:Opening[]=[];
  for(const y of [4.21,9.12,14.02,19.42])openings.push([f.len/2,y,1.67,3.07,y>19]);
  openings.push([f.len/2,.48,1.47,1.97]);skin(openings,26.22,old);
  for(const y of [3.02,18.51,22.98,24.62,25.51])band(y,.31,.93);
  for(const s of [-1,1]){
   const end=s===1?z:z-f.len;
   f=k.edge(x+1.3-s*1.3,end+.59,x+1.3+s*1.3,end+.59+s*1.16,[0,s]);
   b(-.67,-.16,f.len+1.34,26.33,-.72,.71,old);
   for(const y of [3.02,18.51,22.98,24.62,25.51])band(y,.31,.93);
  }
 }
}
export default {name:'Royal Ontario Museum',overlay:true,facades,views,build} satisfies BuildingModel;
