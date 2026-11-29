import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// City 801 is the outside of the projecting square cornice. The three photographic
// fits put the masonry 0.54 m inside it. AÃ¢â‚¬â€œD run SW, NW, NE, SE.
const A: V2 = [956.2609,1006.0725], B: V2 = [956.8169,1000.5541];
const C: V2 = [962.0034,1001.2262], D: V2 = [961.4889,1006.5372];
const NW: V2 = [957.88,989.05], NE: V2 = [971.22,990.09];
const frontEnd: V2 = [956.99,1000.61];
const southEnd: V2 = [969.66,1007.09];
const face = (label:string,a:V2,b:V2,photos:number) => ({label,a,b,photos});
const entrance=face('West entrance range',NW,frontEnd,2);
const north=face('North rubble return',NW,NE,2);
const westTower=face('Tower west elevation',B,A,3);
const southTower=face('Tower south elevation',A,D,1);
const northTower=face('Tower north elevation',C,B,2);

const ashlar='ashlar:#c6c1b8', light='paint:#d3cbbb', charcoal='ashlar:#726e67';
const rubble='rubble:#958f84,#c3bbae', plinth='ashlar:#a19a8c';
const wood='paint:#e8ddc7', blue='paint:#284765', sash='paint:#e3d8c5';
const glass='glass:#394447', metal='paint:#494c4b', slate='slate:#514749';
const up=new Vector3(0,1,0);
function frame(k:Kit,a:V2,b:V2,n:V2) { return k.edge(...a,...b,n); }
function panel(k:Kit,f:Frame,t:number,u:number,y:number,h:number,w:number,mat:string) {
  k.quad(k.at(f,t,y,w),k.at(f,u,y,w),k.at(f,u,h,w),k.at(f,t,h,w),mat,f.n);
}
function shifted(f:Frame,d:number):Frame {return {...f,o:f.o.clone().addScaledVector(f.n,d)};}
function archedLight(k:Kit,f:Frame,c:number,w:number,y:number,h:number,wide=false) {
  // Profile includes a dark stone casing, a cream arched sash, and a setback pane.
  k.window(f,c-w/2,y,w,h,{shape:'round',surround:charcoal,sw:wide?.13:.10,proj:.15,glass:sash});
  const inner=w-.15;
  const ff=shifted(f,.045);
  const outline=k.outline(c-inner/2,y+.06,inner,h-.13,'round');
  k.face(outline.map(([t,v])=>k.at(ff,t,v,.048)),glass,f.n);
  panel(k,ff,c-inner/2,c+inner/2,y+h*.48,y+h*.48+.045,.071,sash);
  panel(k,ff,c-inner/2,c+inner/2,y+h-inner/2-.14,y+h-inner/2-.10,.073,sash);
  if(wide || h>2.4)panel(k,ff,c-.025,c+.025,y+.07,y+h-.15,.084,sash);
}
function dentils(k:Kit,f:Frame,height:number,count:number) {
  for(let i=0;i<count;i++){
    const c=(i+.5)*f.len/count;
    k.boxF(f,c-.07,height,.14,.24,.024,.29,wood);
  }
}
function trimRing(k:Kit,ring:V2[],height:number,top:number,scale:number,mat:string) {
  const cx=959.1425,cz=1003.5975;
  k.prism(ring.map(([x,z])=>[cx+(x-cx)*scale,cz+(z-cz)*scale]),height,top,mat,mat);
}
function observationTower(k:Kit) {
  const ring=[A,B,C,D],cx=959.1425,cz=1003.5975;
  k.prism(ring,0,11.09,ashlar);
  const west=frame(k,B,A,[-1,0]),south=frame(k,A,D,[0,1]);
  const n=frame(k,C,B,[0,-1]);
  for(const [f,lo] of [[west,0],[south,0],[n,5.5]] as const){
    // Rusticated alternating corner stones are laid on the three exposed faces.
    for(let i=0;i<26;i++){
      const y=.04+i*.421;if(y<lo)continue;
      const width=i%2?.31:.56;
      panel(k,f,0,width,y,y+.398,.028,charcoal);
      panel(k,f,f.len-width,f.len,y,y+.398,.028,charcoal);
    }
    dentils(k,f,11.06,12);
  }
  trimRing(k,ring,6.97,7.11,1.025,charcoal);
  trimRing(k,ring,7.115,7.21,1.039,plinth);
  trimRing(k,ring,10.98,11.10,1.035,charcoal);
  trimRing(k,ring,11.33,11.48,1.105,light);
  trimRing(k,ring,11.49,11.62,1.166,wood);
  trimRing(k,ring,11.626,11.70,1.201,charcoal);
  trimRing(k,ring,11.71,12.03,1.024,'paint:#604c45');
  for(const f of [west,n]){
    const pitch=f.len*.251;
    for(const i of [-1,0,1])archedLight(k,f,f.len/2+i*pitch,.68,7.28,i===0?2.91:2.52);
  }
  archedLight(k,south,south.len*.5,1.36,7.31,2.67,true);
  for(const f of [west,south]) {
    const mid=f.len*.50;
    panel(k,f,mid-.91,mid+.91,4.62,6.29,.035,charcoal);
    for(const i of [-1,1])archedLight(k,shifted(f,.05),mid+i*.42,.49,4.85,1.12);
  }
  const mid=west.len*.50;
  panel(k,west,mid-.91,mid+.91,1.71,4.61,.035,charcoal);
  for(const i of [-1,1])archedLight(k,shifted(west,.05),mid+i*.42,.50,1.82,1.95);
  for(const y of [4.24,4.43])panel(k,west,mid-.89,mid+.89,y,y+.08,.096,plinth);
  const sm=south.len*.51;
  panel(k,south,sm-.61,sm+.61,.34,2.58,.04,plinth);
  panel(k,south,sm-.45,sm+.45,.37,2.46,.055,blue);
  for(let i=0;i<3;i++)k.boxF(south,sm-.69,.018+i*.11,1.38,.107,.18+(2-i)*.29,.45+(2-i)*.29,plinth);

  // The closed slit rises above the meridian of the segmented hemispherical shell.
  const radius=2.38,height=2.73,y0=12.04;
  k.ngon(cx,cz,radius,y0-.135,y0,'paint:#6d7173',40);
  k.dome(cx,cz,radius,y0,height,'paint:#e2e6e7',40,12);
  const seam=(az:number,t:number,lift:number)=>new Vector3(cx+Math.cos(az)*Math.cos(t)*(radius+lift),
    y0+Math.sin(t)*(height+lift),cz+Math.sin(az)*Math.cos(t)*(radius+lift));
  for(let j=0;j<14;j++){
    const az=j*Math.PI/7;
    for(let i=0;i<9;i++){
      const lo=i*Math.PI/19,hi=(i+1)*Math.PI/19;
      const p=seam(az,lo,.013);
      k.quad(seam(az-.005,lo,.016),seam(az+.005,lo,.016),seam(az+.005,hi,.016),seam(az-.005,hi,.016),
        'paint:#a2afb9',p.clone().sub(new Vector3(cx,y0,cz)));
    }
  }
  const az=-2.25,ux=Math.cos(az),uz=Math.sin(az);
  const lid=(t:number,s:number,lift:number)=>new Vector3(cx+ux*Math.sin(t)*(radius+lift)-uz*s,
    y0+Math.cos(t)*(height+lift),cz+uz*Math.sin(t)*(radius+lift)+ux*s);
  for(let i=0;i<18;i++) {
    const t=-1.47+i*2.94/18,u=t+2.94/18;
    const normal=new Vector3(ux*Math.sin(t),Math.cos(t),uz*Math.sin(t));
    k.quad(lid(t,-.34,.104),lid(t,.34,.104),lid(u,.34,.104),lid(u,-.34,.104),'paint:#f0eeea',normal);
    for(const s of [-.34,.34])k.quad(lid(t,s,.01),lid(t,s,.104),lid(u,s,.104),lid(u,s,.01),metal,
      new Vector3(-uz*s,0,ux*s));
  }
}
function entranceSteps(k:Kit,f:Frame,c:number) {
  const landing=1.13, start=.15, depth=4.09;
  k.boxF(f,c-1.41,.028,2.82,landing-.028,start,1.69,plinth);
  for(let i=0;i<7;i++){
    const d=1.697+i*.340,h=landing*(7-i)/8;
    k.boxF(f,c-1.41,.026,2.82,h-.026,d,d+.336,light);
  }
  for(const d of [1.35,2.70,3.92]){
    const h=1.91-Math.max(0,d-1.70)*.43;
    k.boxF(f,c-.021,h-.87,.042,.86,d-.021,d+.021,metal);
  }
  for(const [d0,h0,d1,h1] of [[1.24,1.92,1.70,1.92],[1.70,1.92,4.02,.92]]){
    for(const t of [c-.025,c+.025])k.quad(k.at(f,t,h0,d0),k.at(f,t,h1,d1),
      k.at(f,t,h1-.045,d1),k.at(f,t,h0-.045,d0),metal,f.u.clone().multiplyScalar(t<c?-1:1));
    k.quad(k.at(f,c-.025,h0,d0),k.at(f,c+.025,h0,d0),k.at(f,c+.025,h1,d1),k.at(f,c-.025,h1,d1),metal,up);
  }
  for(const side of [-1,1]){
    const l=c+side*1.43-(side<0?.29:0),r=l+.29;
    const pts=[[.20,1.82],[1.67,1.82],[depth,.86],[depth+.02,.035],[.20,.035]];
    for(const t of [l,r])k.face(pts.map(([d,y])=>k.at(f,t,y,d)),rubble,f.u.clone().multiplyScalar(t===l?-1:1));
    for(let i=0;i<4;i++){
      const [d,y]=pts[i],[e,v]=pts[i+1];
      k.quad(k.at(f,l,y,d),k.at(f,r,y,d),k.at(f,r,v,e),k.at(f,l,v,e),i<2?light:plinth,i<2?up:f.n);
    }
  }
}
function circleEntrance(k:Kit,f:Frame) {
  panel(k,f,0,f.len,0,1.02,.011,plinth);
  for(const t of [1.48,2.30,3.10,8.55,9.43,10.35])archedLight(k,f,t,.55,1.91,2.14);
  panel(k,f,1.60,2.65,.16,.61,.04,metal);
  for(const y of [.24,.36,.48])panel(k,f,1.66,2.59,y,y+.04,.06,light);
  const c=5.91,l=c-1.72,r=c+1.72;
  const port=shifted(f,.19);
  const dy=1.135,dw=1.28;
  const rim=k.outline(c-dw/2,dy,dw,3.23,'round');
  k.face([[l,.05],[r,.05],[r,4.65],[l,4.65]].map(([t,y])=>k.at(port,t,y)),plinth,f.n,
    [rim.map(([t,y])=>k.at(port,t,y))]);
  k.face([k.at(port,l,4.65),k.at(port,r,4.65),k.at(port,c,5.78)],plinth,f.n);
  for(const side of [-1,1]){
    const t=c+side*1.92, y=4.62;
    k.quad(k.at(f,t,y,.54),k.at(f,c,5.96,.54),k.at(f,c,5.96,-1.68),k.at(f,t,4.87,-1.68),slate,up);
    k.quad(k.at(f,t,y-.13,.54),k.at(f,c,5.83,.54),k.at(f,c,5.96,.54),k.at(f,t,y,.54),wood,f.n);
    for(let i=1;i<=4;i++){
      const t0=t+(c-t)*i/5,yt=y+(5.96-y)*i/5;
      k.boxF(port,t0-.06,yt-.29,.12,.14,.10,.29,wood);
    }
  }
  const outer=k.outline(c-dw/2,dy,dw,3.23,'round',.22);
  k.face(outer.map(([t,y])=>k.at(port,t,y,.16)),charcoal,f.n,[rim.map(([t,y])=>k.at(port,t,y,.16))]);
  for(let i=1;i<rim.length;i++){
    const [t,y]=rim[i],[v,h]=rim[(i+1)%rim.length];
    k.quad(k.at(port,t,y,.16),k.at(port,v,h,.16),k.at(port,v,h,-.14),k.at(port,t,y,-.14),plinth,
      f.u.clone().multiplyScalar(c-(t+v)/2).addScaledVector(up,2.7-(y+h)/2));
  }
  k.face(rim.map(([t,y])=>k.at(port,t,y,-.14)),'paint:#283437',f.n);
  panel(k,port,c-.58,c+.58,dy+.03,3.56,-.127,blue);
  for(const side of [-1,1])for(const y of [1.44,2.43])panel(k,port,c+side*.255-.183,c+side*.255+.183,y,y+.80,-.112,'paint:#38566f');
  panel(k,port,c-.61,c+.61,3.56,3.65,-.101,wood);
  panel(k,port,c+.34,c+.39,2.12,2.34,-.095,wood);
  for(const t of [c-1.12,c+.65])k.boxF(port,t,3.56,.47,.16,0,.25,charcoal);
  entranceSteps(k,f,c);
}
function lowRange(k:Kit) {
  const west=frame(k,NW,frontEnd,[-1,0]),n=frame(k,NW,NE,[0,-1]);
  const eastStep:V2=[970.44,999.81], eastJoin:V2=[969.78,1005.19];
  // The unregistered eastern appendage keeps the surveyed City 802 polygon and cap height.
  k.prism([eastStep,[976.68,1001.65],[974.85,1007.02],eastJoin],0,5.49,'rubble:#aaa397','paint:#85827c');
  const back:V2=[961.82,1006.64];
  const polygon:V2[]=[NW,NE,eastStep,eastJoin,southEnd,back,[961.78,1005.94],[961.56,1001.53],[956.97,1000.64]];
  const heights=[4.59,4.59,5.49,5.49,4.63,4.63,4.63,4.63,4.59];
  for(let i=0;i<polygon.length;i++){
    const j=(i+1)%polygon.length,fi=frame(k,polygon[i],polygon[j],[polygon[i][0]-964.5,polygon[i][1]-998.0]);
    k.quad(k.at(fi,0,0),k.at(fi,fi.len,0),k.at(fi,fi.len,heights[j]),k.at(fi,0,heights[i]),
      i===8?ashlar:rubble,fi.n);
  }
  // A shallow hipped roof meets the square tower. Its southwest corner ends inside the tower.
  const roofFace=(pts:number[][])=>k.face(pts.map(p=>new Vector3(p[0],p[1],p[2])),slate,up);
  const corners=[[957.55,4.69,988.76],[971.53,4.69,989.78],[970.71,5.57,999.84],[970.05,5.57,1005.22],
    [969.95,4.73,1007.40],[961.7,4.73,1006.8],[961.4,4.70,1005.68],[956.7,4.70,1000.9]];
  // Markowitz's north and west views both show a short horizontal crest.
  const capNW=[962.65,6.82,994.94],capNE=[965.75,6.82,995.18];
  const capSW=[962.14,6.82,1001.46],capSE=[965.24,6.82,1001.70];
  roofFace([corners[0],corners[1],capNE,capNW]);
  roofFace([corners[1],corners[2],capNE]);roofFace([corners[2],corners[3],capSE,capNE]);
  roofFace([corners[3],corners[4],capSE]);roofFace([corners[4],corners[5],corners[6],capSW,capSE]);
  roofFace([corners[6],corners[7],capSW]);roofFace([corners[7],corners[0],capNW,capSW]);
  k.prism([capNW,capNE,capSE,capSW].map(p=>[p[0],p[2]]),6.816,6.92,metal,slate);
  // Keep the original City cap along the unseen east edge, where the hip falls below it.
  const east=frame(k,NE,eastStep,[1,0]);
  k.face([k.at(east,0,4.59),k.at(east,east.len,5.49),k.at(east,0,5.49)],rubble,east.n);
  k.face([k.at(east,0,5.49),k.at(east,east.len,5.49),k.at(east,0,5.49,-2.10)],'paint:#85827c',up);
  k.boxF(n,.02,4.54,n.len-.04,.11,-.015,.28,wood);
  dentils(k,n,4.29,Math.round(n.len/.43));
  for(const [lo,hi] of [[.02,3.96],[7.85,west.len-.02]]){
    k.boxF(west,lo,4.54,hi-lo,.11,-.015,.28,wood);
    for(let t=lo+.18;t<hi;t+=.44)k.boxF(west,t,4.32,.11,.20,.018,.20,wood);
  }
  const south=frame(k,back,southEnd,[0,1]);
  archedLight(k,south,.85,.88,1.58,2.37,true);
  for(const t of [4.64,5.67])archedLight(k,south,t,.62,1.62,2.16);
  circleEntrance(k,west);
  for(const t of [2.26,3.07])archedLight(k,n,t,.51,1.90,2.20);
  archedLight(k,n,6.62,1.03,1.90,2.36,true);
  // In the north view branches hide the head of the far sash; only its sill is legible.
  panel(k,n,9.94,10.93,1.77,1.87,.045,plinth);
  for(const f of [west,n])for(let i=0;i<10;i++){
    const w=i%2?.37:.58;
    panel(k,f,0,w,.08+i*.44,.497+i*.44,.026,plinth);
  }
}

const model: BuildingModel = {
  name: 'Louis B. Stewart Observatory',
  facades: [entrance,north,westTower,southTower,northTower],
  views: [
    { label: 'West entrance and tower, WNW, 2007', cam: [935.9292, 2.3144, 979.8457], look: [952.3529, 4.8966, 990.963], fov: 39.5653, imageSize: [960, 720], ref: '../map-pipeline/reference/photos/louis-b-stewart-observatory/west-northwest-2007.jpg' },
    { label: 'South door and west tower, SW, 2007', cam: [927.7888, 1.9808, 1035.768], look: [941.3672, 4.5372, 1021.3079], fov: 29.9351, imageSize: [960, 720], ref: '../map-pipeline/reference/photos/louis-b-stewart-observatory/southwest-2007.jpg' },
    { label: 'North return and upper tower, N, 2007', cam: [959.7137, 1.0386, 961.3973], look: [962.3361, 3.3581, 981.0884], fov: 32.5574, imageSize: [960, 720], ref: '../map-pipeline/reference/photos/louis-b-stewart-observatory/north-2007.jpg' }
  ],
  build(k) { lowRange(k); observationTower(k); }
};
export default model;
