import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// The City ring steps forward at both ends of the College elevation. East frames
// run from south to north, so an observer on St George reads them left to right.
const name = 'Koffler Student Services Centre';
const walls = {
  west: { label: 'College - west library pavilion', a: [630.66,1413.68], b: [644.82,1413.85], photos: 2 },
  centre: { label: 'College - six reading-room bays', a: [644.84,1412.16], b: [673.73,1412.51], photos: 3 },
  portal: { label: 'College - 214 entrance pavilion', a: [673.72,1414.20], b: [687.88,1414.37], photos: 4 },
  corner: { label: 'St George - southeast pavilion return', a: [687.88,1414.37], b: [688.07,1395.45], photos: 2 },
  range: { label: 'St George - old library range', a: [685.85,1395.43], b: [686.23,1358.44], photos: 3 },
  shop: { label: 'St George - bookstore portal', a: [688.02,1358.46], b: [688.13,1346.93], photos: 4 },
  northRange: { label: 'St George - north window group', a: [686.22,1346.91], b: [686.342,1334.55], photos: 3 },
  lane: { label: 'Fields passage - northern pair', a: [630.85,1394.77], b: [630.746,1405.13], photos: 1 },
} satisfies Record<string,{label:string; a:V2; b:V2; photos:number}>;

const buff = 'brick:#c6b893,#cfc4a4', stone = 'paint:#c3b69b', trim = 'paint:#d9cbb1';
const shadow = 'paint:#817661', wood = 'paint:#553837', glass = 'glass:#21252a';
const bronze = 'paint:#393b32', steps = 'paint:#9c998e', globe = 'paint:#e7e3d7';
const belt = 4.58, eave = 14.60;
const rect = (x:number,y:number,w:number,h:number):V2[] => [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];

function plane(k:Kit,f:Frame,poly:V2[],d:number,mat:string) {
  k.face(poly.map(([x,y])=>k.at(f,x,y,d)),mat,f.n);
}
function block(k:Kit,f:Frame,x:number,y:number,w:number,h:number,d0:number,d1:number,mat:string) {
  k.boxF(f,x,y,w,h,d0,d1,mat);
}
type Aperture = {x:number; y:number; w:number; h:number; arch?:boolean};
function contour(k:Kit,a:Aperture) {
  return k.outline(a.x,a.y,a.w,a.h,a.arch ? 'segmental' : 'rect');
}
function skin(k:Kit,f:Frame,openings:Aperture[],lo:number,hi:number,d:number,mat:string) {
  const pts=(p:V2[])=>p.map(([x,y])=>k.at(f,x,y,d));
  k.face(pts(rect(0,lo,f.len,hi-lo)),mat,f.n,openings.map(a=>pts(contour(k,a))));
}
function reveal(k:Kit,f:Frame,a:Aperture,d:number,finish:string,lower:boolean) {
  const p=contour(k,a), back=0.34;
  if(!lower)plane(k,f,p,.31,wood);
  if(lower) plane(k,f,p,back,'paint:#343337');
  for(let i=0;i<p.length;i++) {
    const [x,y]=p[i], [u,v]=p[(i+1)%p.length];
    const normal=f.u.clone().multiplyScalar(a.x+a.w/2-(x+u)/2);
    normal.y=a.y+a.h/2-(y+v)/2;
    k.quad(k.at(f,x,y,d),k.at(f,u,v,d),k.at(f,u,v,back),k.at(f,x,y,back),finish,normal);
  }
  const {x,y,w,h}=a;
  if (!lower) {
    const top=h-(a.arch ? w*.15 : 0);
    // Glaze each light separately. The wooden sash supports the glass edges.
    const cuts=[0,.26,.74,1], rows=[0,top*.71,top*.79];
    const panes:V2[][]=[];
    const crown=(u:number)=>a.arch ? top+(h-top)*Math.sin(Math.PI*u) : h;
    for(let j=1;j<cuts.length;j++) {
      const u=cuts[j-1]+.042/w,v=cuts[j]-.042/w;
      for(let i=0;i<rows.length;i++) {
        const bottom=y+rows[i]+.042;
        const pane:V2[]=[[x+w*u,bottom],[x+w*v,bottom]];
        const divisions = a.arch && i===rows.length-1 ? 4 : 1;
        for (let n=0;n<=divisions;n++) {
          const t=v+(u-v)*n/divisions;
          pane.push([x+w*t,y+(i+1<rows.length ? rows[i+1] : crown(t))-.042]);
        }
        panes.push(pane);
      }
    }
    const sash=(q:V2[])=>q.map(([u,v])=>k.at(f,u,v,.49));
    k.face(sash(p),wood,f.n,panes.map(sash));
    for(const pane of panes) plane(k,f,pane,back,glass);
    if (a.arch) {
      plane(k,f,[[x+w/2-.16,y+h-.01],[x+w/2+.16,y+h-.01],[x+w/2+.24,y+h+.46],[x+w/2-.24,y+h+.46]],d+.12,trim);
    }
  }
  if(lower && f.len>12) {
    for(const t of [x+.022,x+w-.087])block(k,f,t,y+.004,.06,h-.009,.345,.425,wood);
    block(k,f,x+.041,y+h-.075,w-.082,.05,.343,.438,wood);
  }
  block(k,f,x-.09,y-.13,w+.18,.12,d-.015,d+.13,shadow);
}

function cornice(k:Kit,f:Frame) {
  block(k,f,0,13.12,f.len,.18,.69,.86,trim);
  block(k,f,0,13.35,f.len,.55,.68,.88,stone);
  block(k,f,0,13.93,f.len,.16,.68,1.05,shadow);
  for(let x=.20;x+.22<f.len;x+=.75) block(k,f,x,14.10,.22,.23,.72,1.07,trim);
  block(k,f,0,14.34,f.len,.26,.64,1.19,trim);
}
// Profile of a Corinthian pilaster. The capital reads in silhouette through
// the two scrolls and the tapered leaves, particularly beside the main portal.
function pilaster(k:Kit,f:Frame,c:number,w:number,rich:boolean) {
  const x=c-w/2;
  block(k,f,x-.12,belt+.03,w+.24,.18,.61,.94,shadow);
  block(k,f,x-.07,belt+.23,w+.14,.19,.62,.98,trim);
  const bottom=belt+.43, shaftTop=belt+7.79;
  plane(k,f,rect(x,bottom,w,shaftTop-bottom),1.14,rich&&f.len<12?stone:'brick:#b2a487,#b9ab92');
  for(const [t,sign] of [[x,-1],[x+w,1]]) {
    k.quad(k.at(f,t,bottom,.70),k.at(f,t,bottom,1.14),k.at(f,t,shaftTop,1.14),k.at(f,t,shaftTop,.70),
      'brick:#99886c,#a5957c',f.u.clone().multiplyScalar(sign));
  }
  block(k,f,x+.002,shaftTop-.008,w-.004,.02,.71,1.134,shadow);
  block(k,f,x+.001,bottom+.002,w-.002,.021,.695,1.131,stone);
  const y=belt+7.80;
  plane(k,f,[[x,y],[x+w,y],[x+w+.17,y+.58],[x-.17,y+.58]],1.096,stone);
  for(const q of rich ? [.20,.50,.80] : [.28,.72]) {
    const t=x+q*w;
    plane(k,f,[[t-.12,y+.32],[t-.08,y+.12],[t,y+.06],[t+.11,y+.34],[t,y+.55]],1.14,trim);
  }
  for (const t of [x-.035,x+w+.035]) {
    const ring=(r:number):V2[]=>Array.from({length:10},(_,i)=>[t+r*Math.cos(i*Math.PI/5),y+.51+r*Math.sin(i*Math.PI/5)]);
    plane(k,f,ring(.19),1.14,shadow); plane(k,f,ring(.142),1.17,trim); plane(k,f,ring(.064),1.19,shadow);
  }
  block(k,f,x-.19,y+.66,w+.38,.16,.73,1.20,trim);
  block(k,f,x-.053,y-.009,w+.106,.083,.69,1.19,trim);
  if(rich) for(const j of [-1,0,1]){
    const p=c+j*w*.312;
    leaf(k,f,p,y+.092,.093,.325,1.169,j*.05);
    leaf(k,f,p-.048,y+.29,.059,.219,1.159,-.07);
    leaf(k,f,p+.048,y+.29,.059,.219,1.159,.07);
  }
}
function wall(k:Kit,f:Frame,openings:Aperture[]) {
  const depth=.70;
  // Close the sides of the cladding and cap the join to the existing shell.
  for(const t of [.002,f.len-.002]){
    const sign=t<.01?-1:1;
    for(const [lo,hi,dep,finish] of [[.021,4.58,.698,stone],[4.58,13.117,.697,buff],[13.118,16.494,.548,buff]] as const)
      k.quad(k.at(f,t,lo,.025),k.at(f,t,lo,dep),k.at(f,t,hi,dep),k.at(f,t,hi,.025),finish,f.u.clone().multiplyScalar(sign));
  }
  block(k,f,.011,16.471,f.len-.022,.025,-.018,.548,stone);
  block(k,f,.008,13.107,f.len-.014,.012,.032,.695,shadow);
  skin(k,f,openings.filter(a=>a.y<belt),.025,belt,depth,'ashlar:#b9ad98');
  skin(k,f,openings.filter(a=>a.y>=belt),belt,13.12,depth,buff);
  plane(k,f,rect(0,13.12,f.len,16.5-13.12),.55,'brick:#a29677,#a79c84');
  block(k,f,0,.14,f.len,.36,.45,.79,stone);
  // A doorway crosses the belt. Break the stone courses at its jambs.
  const crossing=openings.filter(a=>a.y<belt && a.y+a.h>=belt-.36);
  let start=0;
  for (const a of crossing) {
    if(a.x>start) block(k,f,start,belt-.24,a.x-start,.23,.67,.98,trim);
    start=a.x+a.w;
  }
  if(start<f.len) block(k,f,start,belt-.24,f.len-start,.23,.67,.98,trim);
  cornice(k,f);
}
// Curved pediment with a moulded rake, modillions and a central diamond.
function pediment(k:Kit,f:Frame,c:number) {
  const half=5.25, rise=1.88, r=(half*half+rise*rise)/(2*rise), cy=eave+rise-r;
  const limit=Math.asin(half/r);
  const arc=(radius:number,a:number):V2=>[c+radius*Math.sin(a),cy+radius*Math.cos(a)];
  const angles=Array.from({length:25},(_,i)=>-limit+2*limit*i/24);
  plane(k,f,angles.map(a=>arc(r,a)),1.01,buff);
  // The arch has both an outer cap and the inner curved soffit.
  for(let j=0;j<24;j++){
    const a=arc(r-.22,angles[j]), b=arc(r-.22,angles[j+1]);
    k.quad(k.at(f,...a,1.003),k.at(f,...a,1.34),k.at(f,...b,1.34),k.at(f,...b,1.003),stone,f.n.clone().set(0,-1,0));
  }
  for(let i=1;i<angles.length;i++) {
    const a=angles[i-1],b=angles[i];
    plane(k,f,[arc(r-.22,a),arc(r-.22,b),arc(r,b),arc(r,a)],1.34,trim);
    const A=arc(r,a), B=arc(r,b);
    k.quad(k.at(f,...A,.98),k.at(f,...B,.98),k.at(f,...B,1.34),k.at(f,...A,1.34),stone,f.n.clone().set(0,1,0));
  }
  for(let i=0;i<17;i++) {
    const a=(-.90+1.8*i/16)*limit, [x,y]=arc(r-.32,a);
    block(k,f,x-.105,y-.075,.21,.16,.97,1.24,trim);
  }
  for(let i=0;i<16;i++){
    const [x,y]=arc(r-.37,(-.90+1.8*(i+.5)/16)*limit);
    rosette(k,f,x,y,.104,1.073);
  }
  plane(k,f,[[c-.34,15.22],[c,14.91],[c+.34,15.22],[c,15.50]],1.10,trim);
}
function joint(k:Kit,a:Frame,b:Frame) {
  // Horizontal returns close changes of depth under the corner and coping.
  const ledges=[[.024,.02,.701],[belt-.24,.699,.982],[belt-.01,.701,.981],[13.12,.698,.881],
    [13.93,.878,1.052],[14.34,1.049,1.191],[14.6,.549,1.191],[16.496,.01,.554]];
  // Internal corners already have overlapping, closed returns.
  if(a.n.dot(b.u)<0)for(const [y,d0,d1] of ledges){
    const norm=facing(y);
    k.quad(k.at(a,a.len,y,d0),k.at(a,a.len,y,d1),k.at(b,0,y,d1),k.at(b,0,y,d0),stone,norm);
  }
  function facing(y:number){return a.n.clone().set(0,y===belt-.01||y>=14.6?1:-1,0);}
  // A chamfer joins the actual end points of the two outward-offset skins.
  for(const [lo,hi,d,mat] of [
    [.025,belt-.24,.70,stone],[belt-.24,belt-.01,.98,trim],[belt-.01,13.12,.70,buff],
    [13.12,13.93,.88,stone],[13.93,14.34,1.05,shadow],[14.34,14.60,1.19,trim],
    [14.60,16.50,.55,'brick:#a29677,#a79c84'],
  ] as const) {
    k.quad(k.at(a,a.len,lo,d),k.at(b,0,lo,d),k.at(b,0,hi,d),k.at(a,a.len,hi,d),mat,a.n.clone().add(b.n));
  }
}
const glyphs: Record<string,string> = {
  P:'110101110100100',B:'110101110101110',A:'010101111101101',Y:'101101010010010',K:'101101110101101',O:'111101101101111',F:'111100110100100',L:'100100100100111',
  E:'111100110100111',R:'110101110101101',S:'111100111001111',T:'111010010010010',
  U:'101101101101111',D:'110101101101110',N:'101111111111101',V:'101101101101010',
  I:'111010010010111',C:'111100100100111','2':'111001111100111','1':'010110010010111','4':'101101111001001',
};
function letters(k:Kit,f:Frame,c:number,y:number,text:string,h:number,d:number,mat:string) {
  const dy=h/5,dx=dy*.84, start=c-(4*text.length-1)*dx/2;
  for(const [i,ch] of [...text].entries()) {
    const bits=glyphs[ch]; if(!bits) continue;
    for(let n=0;n<15;n++) if(bits[n]==='1') plane(k,f,rect(start+(4*i+n%3)*dx,y+(4-Math.floor(n/3))*dy,dx,dy),d,mat);
  }
}
function entry(k:Kit,f:Frame,c:number,y:number,w:number,h:number) {
  const x=c-w/2,trans=y+h*.72;
  const lights=[rect(x+.16,y+.30,w/2-.25,trans-y-.50),rect(c+.09,y+.30,w/2-.25,trans-y-.50),
    rect(x+.14,trans+.11,w-.28,y+h-trans-.21)];
  const pts=(poly:V2[],d:number)=>poly.map(([u,v])=>k.at(f,u,v,d));
  plane(k,f,rect(x-.001,y-.004,w+.002,h+.008),.307,wood);
  k.face(pts(rect(x,y,w,h),.39),wood,f.n,lights.map(p=>pts(p,.39)));
  for(const light of lights){
    plane(k,f,light,.35,glass);
    for(let j=0;j<4;j++){
      const A=light[j],B=light[(j+1)%4],normal=f.u.clone().multiplyScalar(c-(A[0]+B[0])/2);
      normal.y=y+h*.5-(A[1]+B[1])/2;
      k.quad(k.at(f,...A,.35),k.at(f,...A,.39),k.at(f,...B,.39),k.at(f,...B,.35),wood,normal);
    }
  }
  for(const t of [c-.13,c+.10]) block(k,f,t,y+.85,.037,.40,.40,.48,trim);
  for(const j of [-1,1]) {
    const tx=j<0?x-.38:x+w;
    block(k,f,tx,y,.38,h+.09,.37,.96,stone);
    block(k,f,tx+(j<0 ? -.12 : .34),y,.16,h+.14,.69,1.01,trim);
  }
  block(k,f,x-.005,y+h-.012,w+.016,.11,.37,.954,shadow);
  block(k,f,x-.52,y+h+.10,w+1.04,.29,.63,1.06,stone);
  block(k,f,x-.67,y+h+.41,w+1.34,.17,.64,1.18,trim);
  plane(k,f,[[c-.31,y+h+.38],[c+.31,y+h+.38],[c+.20,y+h-.12],[c-.20,y+h-.12]],1.10,stone);
}
// Each tread ends at the next riser. The flight flares around the two lamp plinths.
function flight(k:Kit,f:Frame,c:number,y:number,count:number,topWidth:number,bottomWidth:number,run:number,base=1.52) {
  block(k,f,c-topWidth/2,.025,topWidth,y-.025,.30,base,steps);
  const tread=run/count;
  for(let i=0;i<count;i++) {
    const w=topWidth+(bottomWidth-topWidth)*(i+1)/count;
    block(k,f,c-w/2,.025,w,y*(count-i)/(count+1)-.025,base+i*tread,base+(i+1)*tread,steps);
  }
}
function lamp(k:Kit,f:Frame,t:number) {
  block(k,f,t-.43,.035,.86,1.60,1.52,2.38,stone);
  const p=k.at(f,t,0,1.97),base=1.65;
  k.ngon(p.x,p.z,.20,base,base+.18,bronze); k.ngon(p.x,p.z,.082,base+.18,3.59,bronze);
  k.ngon(p.x,p.z,.23,3.59,3.74,bronze);
  for(const [dx,dz,dy] of [[0,0,.25],[-.21,0,0],[.21,0,0],[0,.19,0]]) {
    k.ngon(p.x+dx,p.z+dz,.10,3.74,3.803+dy,bronze);
    k.ngon(p.x+dx,p.z+dz,.134,3.806+dy,3.844+dy,globe,10);
    const rim=Array.from({length:10},(_,i)=>k.at(f,t,0,1.97).set(p.x+dx+.139*Math.cos(i*Math.PI/5),3.816+dy,p.z+dz+.139*Math.sin(i*Math.PI/5)));
    k.face(rim,globe,f.n.clone().set(0,-1,0));
    k.dome(p.x+dx,p.z+dz,.142,3.83+dy,.19,globe,10,4);
  }
}
function balusters(k:Kit,f:Frame,c:number,y:number,count:number) {
  for(let i=0;i<count;i++) {
      const t=c+(i-(count-1)/2)*.38;
      block(k,f,t-.042,y+.014,.084,.522,.93,1.042,stone);
      plane(k,f,[[t-.11,y],[t-.06,y+.18],[t-.10,y+.36],[t-.055,y+.53],[t+.055,y+.53],
        [t+.10,y+.36],[t+.06,y+.18],[t+.11,y]],1.05,trim);
    }
}
function readingRange(k:Kit,f:Frame,bays:number) {
  const openings:Aperture[]=[], pitch=f.len/bays;
  for(let i=0;i<bays;i++) {
    const t=(i+.5)*pitch;
    for(const shift of [-.81,.81]) openings.push({x:t+shift-.50,y:.96,w:1.0,h:2.64});
    openings.push({x:t-1.17,y:6.18,w:2.34,h:4.78,arch:true});
  }
  wall(k,f,openings);
  for(const a of openings) reveal(k,f,a,.70,a.arch?buff:stone,!a.arch);
  for(let i=0;i<=bays;i++) {
    const t=.42+(f.len-.84)*i/bays;pilaster(k,f,t,.56,false);
  }
  for(let i=0;i<bays;i++) {
    const t=(i+.5)*pitch;
    block(k,f,t-1.10,5.04,2.20,.65,.69,.76,buff);
    block(k,f,t-.64,11.55,1.28,.23,.71,.81,stone);
  }
}

// All ornament is mesh relief. The pale edges catch the light at the street cameras.
function oval(k:Kit,f:Frame,x:number,y:number,rx:number,ry:number,d:number,m:string,n=10){
  plane(k,f,Array.from({length:n},(_,i)=>[x+rx*Math.cos(i*2*Math.PI/n),y+ry*Math.sin(i*2*Math.PI/n)] as V2),d,m);
}
function leaf(k:Kit,f:Frame,x:number,y:number,w:number,h:number,d:number,s:number){
  const a=k.at(f,x,y,d),b=k.at(f,x+s-w,y+h*.67,d),c=k.at(f,x+s,y+h,d),e=k.at(f,x+s+w,y+h*.67,d);
  const peak=k.at(f,x+s*.79,y+.6*h,d+.056);
  for(const side of [[a,b],[b,c],[c,e],[e,a]])k.face([...side,peak],trim,f.n);
}
function rosette(k:Kit,f:Frame,x:number,y:number,r:number,d:number){
  oval(k,f,x,y,r,r,d,shadow);
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7;
    oval(k,f,x+r*.61*Math.cos(a),y+r*.61*Math.sin(a),r*.24,r*.24,d+.014,stone,5);
  }
  oval(k,f,x,y,r*.26,r*.26,d+.026,trim,7);
}
function bead(k:Kit,f:Frame,x:number,y:number,r:number,d:number){
  oval(k,f,x,y,r,r,d,shadow);oval(k,f,x,y,r*.71,r*.71,d+.018,trim);
}
function garland(k:Kit,f:Frame,c:number,y:number,w:number,d:number){
  for(let j=-4;j<=4;j++){
    const t=j/4;
    leaf(k,f,c+w*t*.45,y+.162*t*t,.064,.123,d,t*.085);
  }
}
type Point=ReturnType<Kit['at']>;
function rail(k:Kit,a:Point,b:Point,r=.027,m=bronze){
  const axis=b.clone().sub(a).normalize(),u=axis.clone().set(0,1,0);
  if(Math.abs(axis.y)>.94)u.set(1,0,0);
  const v=axis.clone().cross(u).normalize();u.crossVectors(v,axis).normalize();
  const ring=(i:number)=>u.clone().multiplyScalar(Math.cos(i*Math.PI/3)*r).addScaledVector(v,Math.sin(i*Math.PI/3)*r);
  for(let j=0;j<6;j++){
    const p=ring(j),q=ring(j+1);
    k.quad(a.clone().add(p),b.clone().add(p),b.clone().add(q),a.clone().add(q),m,p.clone().add(q));
  }
}
function plaqueHead(k:Kit,f:Frame,c:number){
  // The panel is sheltered by a low brick arch. Close both ends of its return.
  const rose='paint:#916d57',edge='paint:#ebd7b5',shade='paint:#74604e';
  for(let i=0;i<18;i++){
    const a=-1+2*i/18,b=a+2/18;
    const x=c+a*1.55,u=c+b*1.55, y=10.705+.378*(1-a*a),v=10.705+.378*(1-b*b);
    k.quad(k.at(f,x,y,.717),k.at(f,u,v,.717),k.at(f,u,v,1.29),k.at(f,x,y,1.29),shadow,f.n.clone().set(0,-1,0));
    plane(k,f,[[x,y],[u,v],[u,v+.208],[x,y+.208]],1.29,i%3?buff:stone);
  }
  for(const x of [c-1.555,c+1.49])block(k,f,x,8.49,.065,2.22,.699,1.283,buff);
  // Small carved mask, curls, and the two groups of scrollwork flanking it.
  oval(k,f,c,10.679,.258,.248,1.153,shade);
  for(let j=0;j<13;j++){
    const a=j*Math.PI*2/13;
    oval(k,f,c+.208*Math.sin(a),10.68+.19*Math.cos(a),.066,.083,1.161+.0012*j,stone,7);
  }
  oval(k,f,c,10.674,.164,.179,1.192,trim);
  for(const side of [-1,1]){
    oval(k,f,c+side*.092,10.698,.049,.028,1.198,shade);
    oval(k,f,c+side*.092,10.699,.02,.015,1.201,edge);
    leaf(k,f,c+side*.033,10.73,.026,.058,1.205,side*.105);
    for(let j=0;j<11;j++){
      const t=j/10, x=c+side*(.281+t*.92);
      oval(k,f,x,10.701+Math.sin(t*5.12)*.086,.079,.056,1.104+j*.002,trim,9);
    }
    for(const [x,y] of [[.388,10.717],[1.179,10.622]]){
      bead(k,f,c+side*x,y,.107,1.14);
      oval(k,f,c+side*x,y,.051,.051,1.168,shadow);
      oval(k,f,c+side*x,y,.024,.024,1.182,edge);
    }
    for(let j=0;j<6;j++)leaf(k,f,c+side*(.223+j*.1),11.231,.067,.216,1.064,side*(j%2?.13:-.037));
  }
  oval(k,f,c,10.56,.063,.018,1.198,rose,7);
  leaf(k,f,c,10.606,.034,.132,1.205,0);
  for(const x of [-.162,-.093,0,.093,.162]){
    const d=1.367-Math.abs(x)*.27;
    block(k,f,c+x-.033,10.997,.065,.421,.918,d,stone);
    oval(k,f,c+x,11.331,.044,.101,d+.008,trim);
  }
  for(let j=0;j<15;j++){
    // Recessed flowers on the underside of the continuous horizontal course.
    const x=.573+j*.898;
    if(x>f.len-.52)break;
    const stamp=(cx:number,cz:number,r:number,y:number,m:string,petals:boolean)=>{
      const n=petals?16:10;
      const pts=Array.from({length:n},(_,i)=>{
        const a=2*Math.PI*i/n,rad=petals&&i%2?.52*r:r;
        return k.at(f,cx+Math.cos(a)*rad,y,cz+Math.sin(a)*rad);
      });
      k.face(pts,m,f.n.clone().set(0,-1,0));
    };
    block(k,f,x-.211,13.891,.422,.047,1.066,1.554,shade);
    stamp(x,1.314,.193,13.888,shadow,false);
    stamp(x,1.314,.174,13.885,trim,true);
    stamp(x,1.314,.046,13.881,edge,false);
  }
  block(k,f,.016,13.923,f.len-.032,.16,1.04,1.654,stone);
  for(let j=0;j<=15;j++){
    const x=.124+j*.898;
    block(k,f,x-.115,13.782,.23,.138,.837,1.668,trim);
    block(k,f,x-.127,13.762,.254,.019,.848,1.686,shadow);
  }
  for(let i=0;i<52;i++){
    const x=.182+i*.266;
    oval(k,f,x,13.668,.102,.119,.906,shadow,8);
    oval(k,f,x,13.673,.077,.095,.923,trim,8);
  }
  for(const x of [c-4.47,c-2.88,c+2.88,c+4.47]){
    const y=12.94;
    for(const side of [-1,1]){
      const t=x+side*.497;
      for(let j=0;j<19;j++){
        const a=j*.48,r=.19*(1-j/22);
        oval(k,f,t+side*r*Math.sin(a),y+r*Math.cos(a),.049,.041,1.234+.001*j,trim,7);
      }
      leaf(k,f,t-side*.117,y-.412,.084,.311,1.191,-side*.111);
    }
    garland(k,f,x,y-.09,.947,1.244);
  }
}
function collegeDetail(k:Kit,f:Frame,c:number,y:number){
  // Secondary brick and stone detailing.
  block(k,f,c-1.36,11.345,2.72,.36,.704,.846,buff);
  block(k,f,c-1.39,8.508,2.78,.045,.96,1.071,trim);
  garland(k,f,c,8.506,1.85,1.076);
  for(const t of [-1.406,1.406])bead(k,f,c+t,10.325,.094,1.021);
  for(const t of [c-4.72,c+4.72]){
    block(k,f,t-.461,1.64,.922,.137,1.48,2.41,trim);
    for(let j=0;j<4;j++){
      const p=k.at(f,t,0,1.97),a=j*Math.PI/2;
      k.ngon(p.x+.183*Math.cos(a),p.z+.183*Math.sin(a),.116,3.736,3.822,globe,8);
    }
  }
  for(const t of [c-1.56,c+1.56]){
    const p=k.at(f,t,y,1.35);
    k.ngon(p.x,p.z,.095,y+.014,y+.85,shadow,10,trim);
  }
  block(k,f,c-5.91,2.278,.83,.858,.729,.782,'paint:#153767');
  block(k,f,c-5.836,2.649,.69,.425,.784,.796,'paint:#b5cfe1');
  letters(k,f,c-5.48,2.47,'U OF T',.109,.798,trim);
}
function shopDetail(k:Kit,f:Frame,c:number){
  // Dated 2017 / October 2024 landing, before work in the 2026 photos.
  const base=.54,start=c+2.154,end=c+8.475;
  const a=k.at(f,start,base,1.264),b=k.at(f,end,.03,1.264),d=k.at(f,end,.03,2.806),e=k.at(f,start,base,2.806);
  k.quad(a,b,d,e,steps,f.n.clone().set(0,1,0));
  for(const depth of [1.264,2.806]){
    k.quad(k.at(f,start,.008,depth),k.at(f,start,base,depth),k.at(f,end,.03,depth),k.at(f,end,.008,depth),steps,
      f.n.clone().multiplyScalar(depth<2?-1:1));
    for(const h of [.68,.905]){
      rail(k,k.at(f,start,base+h,depth),k.at(f,end,h+.03,depth));
      rail(k,k.at(f,end,h+.03,depth),k.at(f,end,h-.135,depth));
      rail(k,k.at(f,start,base+h,depth),k.at(f,start-.67,base+h,depth));
    }
    for(let i=0;i<=3;i++){
      const x=start+(end-start)*i/3, y=base-.51*i/3;
      rail(k,k.at(f,x,y,depth),k.at(f,x,y+.91,depth));
    }
  }

  flight(k,f,c,.54,3,4.31,4.73,1.07,2.831);
  for(const x of [c-2.11,c+2.11]){
    rail(k,k.at(f,x,1.434,1.49),k.at(f,x,1.434,2.83));
    rail(k,k.at(f,x,1.434,2.83),k.at(f,x,.914,3.98));
    for(const [y,z] of [[.54,1.49],[.026,3.98]])rail(k,k.at(f,x,y,z),k.at(f,x,y+.91,z));
  }
  for(const x of [c-1.926,c+1.926]){
    block(k,f,x-.108,2.987,.216,.39,.705,.867,bronze);
    block(k,f,x-.079,3.012,.158,.204,.87,.922,globe);
  }
  for(const x of [c-.34,c+.34])block(k,f,x-.023,3.236,.046,.796,.396,.446,wood);
  for(const side of [-1,1]){
    const x=c+side*1.225;
    for(let j=0;j<13;j++){
      const offset=j%2?.045:-.045;
      leaf(k,f,x-offset,.682+j*.263,.068,.174,.983,offset*2);
      oval(k,f,x+offset,.73+j*.263,.047,.048,.991,shadow,7);
      oval(k,f,x+offset,.73+j*.263,.026,.026,.999,trim,7);
    }
    for(let j=1;j<=4;j++)rosette(k,f,c+side*(.18+j*.24),4.313,.097,1.066);
    block(k,f,c+side*1.394-.152,4.933,.304,.535,.781,1.145,stone);
    for(let j=0;j<3;j++)leaf(k,f,c+side*.871,9.892+j*.24,.074,.187,.881,.073);
  }
  block(k,f,c-.736,10.802,1.472,.193,.741,.868,stone);
  block(k,f,c-1.251,9.572,2.502,.147,.702,.956,trim);
  block(k,f,c-1.824,5.616,3.648,.051,.708,1.222,'paint:#608a81');
  block(k,f,c-5.714,14.626,11.428,.063,.538,1.20,'paint:#608a81');
  block(k,f,c-1.02,15.04,2.04,.837,.56,.664,stone);
  block(k,f,c-.942,15.106,1.884,.706,.668,.698,shadow);
  garland(k,f,c,15.24,1.62,.718);
  block(k,f,c+1.746,2.075,1.013,.862,.705,.761,'paint:#1d5f91');
  letters(k,f,c+2.25,2.52,'BOOK',.165,.77,trim);
  letters(k,f,c+2.25,2.29,'STORE',.165,.77,trim);
}
function extension(k:Kit,f:Frame){
  // June 2026. One narrow light, then three wider groups. Stop ahead of the jog.
  const bays=[[1.222,1.061],[4.32,1.815],[7.59,1.798],[10.78,1.727]];
  const lights:Aperture[]=[];
  for(const [x,w] of bays)lights.push({x:x-w*.5,y:3.114,w,h:3.203},{x:x-w*.5,y:7.878,w,h:2.374});
  skin(k,f,lights,3.101,13.02,.663,'brick:#a59577,#b1a181');
  block(k,f,.003,.017,f.len-.006,2.928,.049,.687,'paint:#bfaf94');
  block(k,f,.002,2.954,f.len-.004,.141,.05,.798,trim);
  block(k,f,.005,3.096,f.len-.01,.016,.044,.803,'paint:#638474');
  for(const a of lights){
    const n=a.w<1.2?2:3;
    reveal(k,f,a,.663,buff,true);
    for(let i=1;i<n;i++)block(k,f,a.x+a.w*i/n-.024,a.y+.013,.047,a.h-.026,.346,.451,bronze);
    block(k,f,a.x+.004,a.y+a.h*.663,a.w-.008,.053,.352,.479,bronze);
  }
  for(const [x,w] of bays){
    block(k,f,x-w*.495,6.34,w*.99,1.336,.665,.696,shadow);
    block(k,f,x-w*.461,6.415,w*.922,1.162,.7,.746,buff);
    block(k,f,x-w*.468,10.584,w*.936,1.373,.666,.721,shadow);
    block(k,f,x-w*.43,10.655,w*.86,1.23,.725,.807,stone);
    block(k,f,x-w*.364,10.786,w*.728,.969,.81,.822,trim);
    if(w>1.2){
      plane(k,f,[[x-.084,10.25],[x+.084,10.25],[x+.151,10.54],[x-.151,10.54]],.764,trim);
      garland(k,f,x,12.55,1.45,.812);
    }
  }
  for(const [y,h,d,m] of [[12.245,.137,.803,stone],[12.392,.625,.79,buff],[13.024,.126,.864,shadow],[13.159,.111,.976,stone],
      [13.274,.06,1.035,'paint:#57837c'],[13.34,3.151,.551,buff]] as const)block(k,f,.001,y,f.len-.002,h,.041,d,m);
  block(k,f,f.len-.038,3.114,.034,9.126,.011,.666,stone);
}
function passage(k:Kit,f:Frame){
  // Northern pair only. The Fields lane crop does not show the rest.
  const high:Aperture[]=[2.57,7.531].map(c=>({x:c-1.118,y:6.174,w:2.236,h:4.744,arch:true}));
  const near={x:6.974,y:1.123,w:1.102,h:2.651};
  wall(k,f,[...high,near]);
  reveal(k,f,near,.7,stone,true);
  for(const a of high){
    reveal(k,f,a,.7,buff,false);
    const x=a.x+a.w/2;
    block(k,f,x-1.146,5.148,2.292,.734,.704,.78,buff);
    block(k,f,x-1.092,11.43,2.184,.751,.709,.765,buff);
    garland(k,f,x,11.071,1.574,.831);
  }
  for(const x of [.61,5.073,9.741])pilaster(k,f,x,.548,false);
  block(k,f,.056,.809,f.len-.12,.146,.704,.846,shadow);
}
function cornerToe(k:Kit,f:Frame){
  block(k,f,.017,.614,f.len-.034,.118,.704,.822,stone);
  block(k,f,.021,.739,f.len-.042,.068,.693,.873,shadow);
  for(const x of [1.669,3.413,10.149]){
    block(k,f,x-.151,.218,.302,.207,.798,.84,bronze);
    for(let j=0;j<4;j++)block(k,f,x-.134+.065*j,.236,.03,.169,.845,.854,shadow);
  }
}
function bed(k:Kit){
  const raised=k.edge(687.43,1359.99,687.42,1361.95,[1,0]);
  // Short curb on the building side of the existing tree, v2 and v6.
  block(k,raised,0,.017,1.96,.154,.023,.17,steps);
  for(const x of [.18,1.67])block(k,raised,x,.016,.124,.151,.171,1.292,steps);
  for(let j=0;j<4;j++){
    const c=k.at(raised,.394+.38*j,0,.547);
    k.dome(c.x,c.z,.258,.025,.328,'paint:#516132',7,3);
  }
}

export default {
  name, overlay:true, facades:Object.values(walls),
  views:[
  {
    "cam": [
      690.204,
      1.802,
      1450.459
    ],
    "look": [
      680.015,
      6.089,
      1422.57
    ],
    "fov": 43.737,
    "label": "SimonP | 214 and flared steps",
    "ref": "college-simonp.jpg",
    "imageSize": [
      960,
      720
    ]
  },
  {
    "cam": [
      684.831,
      2.265,
      1428.039
    ],
    "look": [
      672.085,
      13.78,
      1403.443
    ],
    "fov": 87.9,
    "label": "Hitchcock | 214 soffit and lamp standards",
    "ref": "college-hitchcock.jpg",
    "imageSize": [
      960,
      636
    ]
  },
  {
    "cam": [
      695.586,
      2.146,
      1348.224
    ],
    "look": [
      674.945,
      11.854,
      1367.093
    ],
    "fov": 91.863,
    "label": "Hitchcock | bookstore and reading room",
    "ref": "bookstore-hitchcock.jpg",
    "imageSize": [
      960,
      637
    ]
  },
  {
    "cam": [
      712.741,
      1.58,
      1442.785
    ],
    "look": [
      679.84,
      11.851,
      1406.255
    ],
    "fov": 63.988,
    "label": "Carnegie | southeast and College",
    "ref": "carnegie-1911.jpg",
    "imageSize": [
      960,
      674
    ]
  },
  {
    "cam": [
      697.469,
      1.58,
      1434.815
    ],
    "look": [
      672.766,
      9.45,
      1407.722
    ],
    "fov": 66.837,
    "label": "Archives | west pediment to east portal",
    "ref": "archives-college.jpg",
    "imageSize": [
      960,
      763
    ]
  },
  {
    "cam": [
      692.468,
      1.58,
      1412.707
    ],
    "look": [
      688.561,
      2.506,
      1408.357
    ],
    "fov": 95.862,
    "label": "Hitchcock | southeast plinth and balusters",
    "ref": "return-hitchcock.jpg",
    "imageSize": [
      960,
      636
    ]
  },
  {
    "cam": [
      710.504,
      1.58,
      1357.556
    ],
    "look": [
      687.875,
      7.165,
      1354.908
    ],
    "fov": 73.009,
    "label": "EVOQ | October 2024 bookstore front",
    "ref": "https://evoqarchitecture.com/content/images/Projects/Centre-de-sant%C3%A9-et-de-bien-%C3%AAtre-Koffler-%E2%80%94-Universit%C3%A9-de-Toronto/2_2024-10-30_14_12_57.jpg",
    "imageSize": [
      1050,
      788
    ]
  },
  {
    "cam": [
      694.15,
      1.51,
      1342.3
    ],
    "look": [
      687.06,
      2.68,
      1351.76
    ],
    "fov": 80,
    "label": "EVOQ | north ramp and stone reveal",
    "ref": "https://evoqarchitecture.com/content/images/Projects/Centre-de-sant%C3%A9-et-de-bien-%C3%AAtre-Koffler-%E2%80%94-Universit%C3%A9-de-Toronto/2024-10-30_14_34_16.jpg",
    "imageSize": [
      1050,
      788
    ]
  },
  {
    "cam": [
      708.69,
      1.58,
      1347.282
    ],
    "look": [
      688.041,
      8.844,
      1336.668
    ],
    "fov": 77.411,
    "label": "AlbertC | June 2026 exposed bays",
    "ref": "https://urbantoronto.ca/forum/attachments/20260605_182539-jpg.742615/",
    "imageSize": [
      1050,
      788
    ]
  },
  {
    "cam": [
      705.818,
      1.58,
      1320.072
    ],
    "look": [
      685.68,
      9.439,
      1332.942
    ],
    "fov": 77.296,
    "label": "AlbertC | work limit at Bahen",
    "ref": "https://urbantoronto.ca/forum/attachments/20260605_182602-jpg.742616/",
    "imageSize": [
      1050,
      788
    ]
  },
  {
    "cam": [
      624.554,
      1.58,
      1413.466
    ],
    "look": [
      627.753,
      12.999,
      1360.076
    ],
    "fov": 63.767,
    "label": "College lane looking north | right edge only",
    "ref": "../../bahen-centre/web/web1_s.jpg",
    "imageSize": [
      725,
      900
    ]
  },
  {
    "cam": [
      673.12,
      1.59,
      1422.87
    ],
    "look": [
      676.36,
      13.373,
      1415.61
    ],
    "fov": 19.76,
    "label": "EVOQ | capital and modillion detail",
    "ref": "https://evoqarchitecture.com/content/images/Projects/Centre-de-sant%C3%A9-et-de-bien-%C3%AAtre-Koffler-%E2%80%94-Universit%C3%A9-de-Toronto/4_2-DSC08119-Large.JPG",
    "imageSize": [
      1050,
      698
    ]
  },
  {
    "cam": [
      676.26,
      1.6,
      1422.86
    ],
    "look": [
      680.076,
      10.215,
      1415.64
    ],
    "fov": 18.9,
    "label": "EVOQ | plaque and carved head",
    "ref": "https://evoqarchitecture.com/content/images/Projects/Centre-de-sant%C3%A9-et-de-bien-%C3%AAtre-Koffler-%E2%80%94-Universit%C3%A9-de-Toronto/2-DSC08121-Large.JPG",
    "imageSize": [
      698,
      1050
    ]
  }
],
  build(k) {
    const frame=(w:typeof walls[keyof typeof walls],out:V2)=>k.edge(...w.a,...w.b,out);
    const f=frame(walls.portal,[0,1]), c=6.35;
    // Separate portal wall skin above and below the belt so the full-height
    // doorway actually cuts through both materials.
    const w=2.45, threshold=2.26, head=6.85, x=c-w/2;
    const frontOpen={x,y:threshold,w,h:belt-threshold};
    wall(k,f,[frontOpen,{x,y:belt,w,h:head-belt}]);
    entry(k,f,c,threshold,w,head-threshold);
    block(k,f,c-2.06,7.87,4.12,.24,.66,1.14,shadow);
    block(k,f,c-1.98,8.12,3.96,.17,.68,1.22,trim);
    block(k,f,c-1.45,8.39,2.90,2.19,.66,.91,stone);
    plane(k,f,rect(c-1.25,8.55,2.50,1.80),.95,'paint:#ba9f83');
    for(const v of [8.46,10.44]) block(k,f,c-1.53,v,3.06,.11,.86,1.02,trim);
    for(const t of [c-1.47,c+1.32]) block(k,f,t,8.53,.15,1.90,.85,1.00,trim);
    plane(k,f,[[c-1.47,10.55],[c-.82,10.83],[c,10.94],[c+.83,10.83],[c+1.47,10.55]],.99,stone);
    letters(k,f,c,9.73,'KOFFLER',.23,.97,shadow);
    letters(k,f,c,9.35,'STUDENT SERVICES',.20,.97,shadow);
    letters(k,f,c,8.99,'CENTRE',.23,.97,shadow);
    letters(k,f,c,5.82,'214',.25,.42,trim);
    for(const t of [c-4.47,c-2.88,c+2.88,c+4.47]) pilaster(k,f,t,.94,true);
    pediment(k,f,c); flight(k,f,c,threshold,13,5.4,12.65,4.1);
    for(const t of [c-4.72,c+4.72]) lamp(k,f,t);
    for(const d of [1.45,3.1,5.38]) {
      const y=threshold*(1-Math.max(0,d-1.52)/4.1);
      block(k,f,c-.024,y,.048,.86,d-.025,d+.025,bronze);
    }
    rail(k,k.at(f,c,threshold+.891,1.353),k.at(f,c,1.01,5.649),.033);
    for(const t of [c-.027,c+.027]) {
      k.quad(k.at(f,t,threshold+.86,1.38),k.at(f,t,threshold+.91,1.38),
        k.at(f,t,1.04,5.62),k.at(f,t,.99,5.62),bronze,f.u.clone().multiplyScalar(t<c?-1:1));
    }

    collegeDetail(k,f,c,threshold); plaqueHead(k,f,c);
    readingRange(k,frame(walls.centre,[0,1]),6);
    const west=frame(walls.west,[0,1]), wc=7.7;
    const upper={x:wc-1.14,y:6.18,w:2.28,h:4.78,arch:true};
    const lower={x:wc-1.23,y:.54,w:2.46,h:2.79};
    wall(k,west,[upper,lower]); reveal(k,west,upper,.70,buff,false);
    entry(k,west,wc,lower.y,lower.w,lower.h);
    block(k,west,-.013,.025,.041,16.438,-.045,.703,stone);
    for(const t of [wc-4.47,wc-2.88,wc+2.88,wc+4.47]) pilaster(k,west,t,.94,true);
    pediment(k,west,wc);

    const corner=frame(walls.corner,[1,0]), cornerOpen:Aperture[]=[];
    for(let i=0;i<3;i++) {
      const t=(i+.5)*corner.len/3;
      for(const dt of [-.82,.82]) cornerOpen.push({x:t+dt-.49,y:.96,w:.98,h:2.64});
      cornerOpen.push({x:t-1.05,y:5.40,w:2.10,h:2.44},{x:t-1.05,y:9.03,w:2.10,h:2.65,arch:true});
    }
    wall(k,corner,cornerOpen);
    for(const a of cornerOpen) reveal(k,corner,a,.70,stone,a.y<belt);
    for(let i=0;i<3;i++) {
      const t=(i+.5)*corner.len/3;
      block(k,corner,t-1.30,4.75,2.60,.16,.71,1.09,stone);
      balusters(k,corner,t,4.93,6);
      block(k,corner,t-1.27,5.47,2.54,.13,.72,1.10,trim);
    }
    readingRange(k,frame(walls.range,[1,0]),7);

    // Bookstore. The elevated College doorway and the low bookstore entrance
    // are different compositions. The latter has a stone balustrade and flanking slit lights.
    const shop=frame(walls.shop,[1,0]), sc=shop.len/2;
    const shopOpen=[{x:sc-1.012,y:.54,w:2.024,h:3.58},{x:sc-1.08,y:5.59,w:2.16,h:3.65},
      ...[-3.60,3.60].map(q=>({x:sc+q-.34,y:1.42,w:.68,h:2.41}))];
    wall(k,shop,shopOpen); entry(k,shop,sc,.54,2.024,3.58);
    for(const a of shopOpen.slice(1)) reveal(k,shop,a,.70,stone,a.y<belt);
    block(k,shop,sc-1.85,4.68,3.70,.24,.65,1.20,stone);
    balusters(k,shop,sc,4.93,9);
    block(k,shop,sc-1.76,5.47,3.52,.14,.70,1.19,trim);
    for(const t of [sc-4.95,sc-3.41,sc+3.41,sc+4.95]) pilaster(k,shop,t,.74,true);
    block(k,shop,sc-1.11,9.72,2.22,1.13,.69,.85,stone);
    letters(k,shop,sc,10.34,'PUBLIC',.18,.88,shadow);
    letters(k,shop,sc,10.04,'LIBRARY',.18,.88,shadow);


    // Short steps on the City ring continue the bare masonry and cornice.
    const centre=frame(walls.centre,[0,1]),range=frame(walls.range,[1,0]);
    const step=(a:Frame,b:Frame,out:V2)=>{
      const A=k.at(a,a.len,0),B=b.o,side=k.edge(A.x,A.z,B.x,B.z,out);
      wall(k,side,[]); joint(k,a,side); joint(k,side,b);
    };
    step(west,centre,[1,0]); step(centre,f,[-1,0]); joint(k,f,corner);
    step(corner,range,[0,-1]); step(range,shop,[0,1]);
    const north=frame(walls.northRange,[1,0]),lane=frame(walls.lane,[-1,0]);
    step(shop,north,[0,-1]);
    extension(k,north);
    passage(k,lane);
    shopDetail(k,shop,sc);
    cornerToe(k,corner); bed(k);
  },
} satisfies BuildingModel;
