import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brick='brick:#a67b69,#bca998', darkBrick='brick:#784c40,#a59081';
const stone='paint:#d2c7ad', white='paint:#e3decd', shadow='paint:#776e60';
const slate='slate:#929893', copper='copper:#6d877d', glass='glass:#5e605a', timber='paint:#443a30';
const westA:V2=[714.95,827.40],westB:V2=[715.68,893.81];
const eastEnd:V2=[766.82,826.90],eastShoulder:V2=[752.94,827.05];
const insetEast:V2=[752.96,829.01],insetWest:V2=[728.28,829.23];
const westShoulder:V2=[728.26,827.28];
const streetLabel='St George quadrangle entrance',hoskinLabel='Hoskin recessed wing',
  gableLabel='Hoskin east gable',returnLabel='East gable, Hoskin setback return',
  cornerLabel='Hoskin west gable at St George';
const station=(862.36-westA[1])*Math.hypot(westB[0]-westA[0],westB[1]-westA[1])/(westB[1]-westA[1]);

function panel(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,mat:string) {
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,h,d),k.at(f,a,h,d),mat,f.n);
}
function bar(k:Kit,f:Frame,a:number,b:number,c:number,e:number,w:number,d:number,mat:string) {
  const len=Math.hypot(c-a,e-b),dx=(e-b)*w/(2*len),dy=(a-c)*w/(2*len);
  k.quad(k.at(f,a+dx,b+dy,d),k.at(f,c+dx,e+dy,d),
    k.at(f,c-dx,e-dy,d),k.at(f,a-dx,b-dy,d),mat,f.n);
}
function ledge(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,mat:string) {
  k.boxF(f,a,y,b-a,h,d-.16,d,mat);
}
function sash(k:Kit,f:Frame,c:number,y:number,h:number,w:number,d:number,basement=false,pane=glass) {
  const a=c-w/2,b=c+w/2;
  panel(k,f,a-.078,b+.078,y-.09,y+h+.082,d,white);
  panel(k,f,a,b,y,y+h,d+.012,timber);
  panel(k,f,a+.045,b-.045,y+.045,y+h-.045,d+.025,pane);
  for(let i=1;i<3;i++) {
    const x=a+w*i/3;
    panel(k,f,x-.011,x+.011,y+.035,y+h-.035,d+.045,white);
  }
  // Projecting head, sill and four returns around the inset fixed pane.
  for(const t of [a-.073,b+.018]) k.boxF(f,t,y-.04,.055,h+.085,d-.079,d+.157,white);
  k.boxF(f,a-.018,y+h-.024,b-a+.036,.092,d-.096,d+.157,white);
  const rows=basement?2:(h>2?6:4);
  for(let i=1;i<rows;i++) {
    const yy=y+h*i/rows,breadth=i===rows/2?.037:.012;
    panel(k,f,a+.025,b-.025,yy-breadth,yy+breadth,d+.062,white);
  }
  ledge(k,f,a-.13,b+.13,y-.13,.118,d+.181,stone);
  if(!basement && y<9) {
    k.face([k.at(f,a-.045,y+h+.085,d),k.at(f,b+.045,y+h+.085,d),
      k.at(f,b+.15,y+h+.35,d),k.at(f,a-.15,y+h+.35,d)],darkBrick,f.n);
    k.face([k.at(f,c-.085,y+h+.086,d+.018),k.at(f,c+.085,y+h+.086,d+.018),
      k.at(f,c+.13,y+h+.36,d+.018),k.at(f,c-.13,y+h+.36,d+.018)],stone,f.n);
  }
}
function arc(k:Kit,f:Frame,c:number,spring:number,r:number,d:number,n=20) {
  return Array.from({length:n+1},(_,i)=>k.at(f,c-r*Math.cos(Math.PI*i/n),spring+r*Math.sin(Math.PI*i/n),d));
}
function rim(k:Kit,f:Frame,c:number,spring:number,ri:number,ro:number,d:number,segments:number,mat:string) {
  const a=arc(k,f,c,spring,ri,d,segments),b=arc(k,f,c,spring,ro,d,segments);
  for(let i=0;i<segments;i++) k.quad(a[i],a[i+1],b[i+1],b[i],mat,f.n);
}
function cornice(k:Kit,f:Frame,a:number,b:number,eave:number) {
  // Recess the metal end caps slightly from the returning brick jambs.
  a+=.014;b-=.014;
  skin(k,f,a,b,eave-.26,eave-.13,.90,stone,.45);
  skin(k,f,a,b,eave-.13,eave+.06,1.08,copper,.49);
  for(let x=a+.17;x<b-.12;x+=.43){
    panel(k,f,x,x+.12,eave-.34,eave-.26,.87,white);
    k.quad(k.at(f,x,eave-.34,.69),k.at(f,x+.12,eave-.34,.69),
      k.at(f,x+.12,eave-.34,.87),k.at(f,x,eave-.34,.87),white,f.o.clone().set(0,-1,0));
  }
}
function dormer(k:Kit,f:Frame,c:number,eave:number,ornate=false) {
  const d=ornate?1.531:1.392,w=ornate?1.62:1.27,lo=eave+.30,hi=lo+2.04;
  const p=(x:number,y:number,depth:number)=>k.at(f,c+x,y,depth);
  skin(k,f,c-w/2-.09,c+w/2+.09,lo-.09,hi+.11,d,white,.596);
  sash(k,f,c,lo+.09,1.65,w-.31,d+.04);
  skin(k,f,c-w*.579,c+w*.579,hi+.11,hi+.18,d+.131,copper,.635);
  // The little slate hoods are separate from the stone lintels below.
  // Take the wood cheeks back into the sloping roof on both sides.
  skin(k,f,c-w*.554,c+w*.554,hi-.096,hi+.106,d+.111,white,.737);
  if(ornate)skin(k,f,c-w*.55,c+w*.55,eave-.07,lo-.09,d-.042,stone,.762);
  if(ornate) {
    for(let j=-3;j<=3;j++)k.boxF(f,c+j*.173-.031,eave+.074,.062,.36,1.562,1.65,stone);
    ledge(k,f,c-.71,c+.71,eave+.43,.083,1.674,stone);
    for(const [r,z,mat] of [[w*.56,d+.08,stone],[w*.46,d+.10,white]] as const) {
      const curve=arc(k,f,c,hi+.08,r,z);
      for(const v of curve) v.y=hi+.08+(v.y-hi-.08)*.50;
      k.face([p(-r,hi+.05,z),...curve,p(r,hi+.05,z)],mat,f.n);
    }
    for(const side of [-1,1]) {
      const curve=[[.84,.03],[1.07,.12],[1.38,.04],[1.73,-.26],[2.06,-.59]];
      for(let i=1;i<curve.length;i++) {
        const [x,y]=curve[i-1],[xx,yy]=curve[i];
        bar(k,f,c+side*x,eave+y,c+side*xx,eave+yy,.16,1.556,stone);
      }
    }
  } else {
    k.quad(p(-w*.579,hi+.18,d+.131),p(w*.579,hi+.18,d+.131),
      p(w*.49,hi+1.17,.55),p(-w*.49,hi+1.17,.55),slate);
    for(const side of [-1,1])k.face([p(side*w*.579,hi+.18,d+.131),
      p(side*w*.49,hi+1.17,.55),p(side*w*.49,hi+.18,.55)],slate,
      f.u.clone().multiplyScalar(side));
  }
}
function mansard(k:Kit,f:Frame,a:number,b:number,eave:number) {
  k.quad(k.at(f,a,eave,1.07),k.at(f,b,eave,1.07),
    k.at(f,b,13.75,.41),k.at(f,a,13.75,.41),slate,f.n);
  ledge(k,f,a,b,13.72,.09,.46,copper);
}
function westEntry(k:Kit,f:Frame,c:number) {
  const front=.99,back=.43,r=1.11,spring=3.27,base=.54;
  const arr=(d:number,rad:number)=>[k.at(f,c-rad,base,d),...arc(k,f,c,spring,rad,d),k.at(f,c+rad,base,d)];
  const lip=arr(front,r),deep=arr(back,r-.065);
  const streetSide=f.n.x<0;
  // Station 7190 occupies the public approach. Recess the first risers
  // under the arch and keep its existing fanlight and stone dimensions.
  if(streetSide){lip[0].y=.07;lip[lip.length-1].y=.07;}
  // The door wall is perforated down to the landing. Both jambs and the
  // curved soffit connect to the deeply shaded fanlight and the paired leaves.
  const outer=[k.at(f,c-1.88,.06,front),k.at(f,c+1.88,.06,front),
    k.at(f,c+1.88,5.85,front),k.at(f,c-1.88,5.85,front)];
  k.face(outer,brick,f.n,[lip]);
  k.face(deep,timber,f.n);
  for(let i=0;i<lip.length-1;i++){
    const inward=k.at(f,c,spring,front).sub(lip[i]).add(k.at(f,c,spring,front).sub(lip[i+1]));
    k.quad(lip[i],lip[i+1],deep[i+1],deep[i],darkBrick,inward);
  }
  k.boxF(f,c-r,base-.122,2*r,.12,back,front-.043,stone);
  for(const side of [-1,1])bracket(k,f,c+side*.893,4.937,1.254);
  rim(k,f,c,spring,r,r+.28,front+.022,21,darkBrick);
  const inside=arc(k,f,c,spring,r+.014,front+.05,21),outside=arc(k,f,c,spring,r+.276,front+.05,21);
  for(let i=1;i<21;i++) {
    const a=inside[i],b=outside[i],offset=f.u.clone().multiplyScalar(.01);
    k.quad(a.clone().sub(offset),b.clone().sub(offset),b.clone().add(offset),a.clone().add(offset),shadow,f.n);
  }
  for(const sign of [-1,1]) ledge(k,f,c+sign*r-.18,c+sign*r+.18,spring-.08,.15,1.12,stone);
  k.face([k.at(f,c-.155,spring+r-.06,1.05),k.at(f,c+.155,spring+r-.06,1.05),
    k.at(f,c+.22,spring+r+.33,1.05),k.at(f,c-.22,spring+r+.33,1.05)],stone,f.n);
  const inner=.87;
  k.face(arc(k,f,c,spring-.16,inner,back+.02),'glass:#242723',f.n);
  rim(k,f,c,spring-.16,inner-.03,inner+.04,back+.052,20,white);
  for(let i=1;i<=5;i++) {
    const angle=Math.PI*i/6;
    bar(k,f,c+.26*Math.cos(angle),spring-.16+.26*Math.sin(angle),
      c+(inner-.025)*Math.cos(angle),spring-.16+(inner-.025)*Math.sin(angle),.027,back+.07,white);
  }
  rim(k,f,c,spring-.16,.245,.273,back+.081,16,white);
  for(const sign of [-1,1]){
    const x=c+sign*.45;
    panel(k,f,x-.442,x+.442,base+.024,spring-.2,back+.026,white);
    sash(k,f,x,base+.50,1.833,.627,back+.049,true,'glass:#2d302a');
    for(const h of [1.49,2.399])panel(k,f,x-.29,x+.29,h,h+.033,back+.122,white);
    panel(k,f,x-.04-sign*.29,x+.04-sign*.29,1.38,1.56,back+.13,stone);
  }
  for(let i=0;i<4;i++){
    const extent=streetSide?1.292-i*.185:front+1.02-i*.25;
    const w=streetSide?(i<2?1.19:1.025):1.29;
    k.boxF(f,c-w,.02+i*.13,w*2,.13,streetSide?.401:front-.15,extent,stone);
  }
  for(const sign of [-1,1]){
    const x=c+sign*(streetSide?.973:1.16),near=streetSide?.727:1.32,far=streetSide?1.26:1.94;
    for(const d of [near,far]) k.boxF(f,x-.018,.34,.036,.90,d,d+.036,'iron');
    k.quad(k.at(f,x,1.25,near),k.at(f,x,1.08,far+.04),k.at(f,x,1.12,far+.04),k.at(f,x,1.29,near),'iron');
  }
  skin(k,f,c-1.41,c+1.41,4.93,5.13,1.37,stone,.89);
  for(const side of [-1,1]){
    k.boxF(f,c+side*1.18-.155,5.13,.31,.669,1.001,1.333,stone);
    panel(k,f,c+side*1.18-.096,c+side*1.18+.096,5.217,5.723,1.351,white);
    ledge(k,f,c+side*1.598-.276,c+side*1.598+.276,5.39,.222,1.104,stone);
  }
  bloom(k,f,c,4.574,.126,1.076);
  for(let j=0;j<6;j++){
    const t=(j+.5)*Math.PI/6,x=c+.694*Math.cos(t),y=spring-.16+.694*Math.sin(t);
    for(let i=0;i<8;i++){
      const a=t-Math.PI/2+i*Math.PI/8,b=a+Math.PI/8;
      bar(k,f,x+.176*Math.cos(a),y+.176*Math.sin(a),x+.176*Math.cos(b),y+.176*Math.sin(b),.018,back+.092,white);
    }
  }
  for(let i=0;i<6;i++) {
    const x=c-.857+i*1.714/5;
    k.boxF(f,x-.048,5.13,.096,.66,1.188,1.296,stone);
    panel(k,f,x-.085,x+.085,5.23,5.42,1.30,white);
  }
  skin(k,f,c-1.40,c+1.40,5.78,5.91,1.37,stone,.856);
}

// Short boxed returns connect the trim to the backing in both obliques.
function skin(k:Kit,f:Frame,a:number,b:number,y:number,top:number,d:number,mat:string,start=-.07) {
  if(b>a && top>y) k.boxF(f,a,y,b-a,top-y,start,d,mat);
}
function curl(k:Kit,f:Frame,x:number,y:number,r:number,sign:number,d:number,mat:string,w=.027) {
  let a=x+sign*r,b=y;
  for(let i=1;i<=13;i++){
    const t=i*.61,q=r*(1-.064*i),u=x+sign*q*Math.cos(t),v=y+q*Math.sin(t);
    bar(k,f,a,b,u,v,w,d,mat);a=u;b=v;
  }
}
function bloom(k:Kit,f:Frame,x:number,y:number,r:number,d:number) {
  for(let j=0;j<7;j++) {
    const t=j*2*Math.PI/7,pt=(s:number,h:number,q:number)=>k.at(f,x+s*Math.cos(t)-h*Math.sin(t),y+s*Math.sin(t)+h*Math.cos(t),q);
    k.quad(pt(0,0,d+.06),pt(.48*r,.28*r,d+.045),pt(r,0,d),pt(.53*r,-.25*r,d+.046),white,f.n);
  }
  k.boxF(f,x-.21*r,y-.21*r,.42*r,.42*r,d+.03,d+.074,white);
}
function bracket(k:Kit,f:Frame,x:number,y:number,d:number) {
  k.boxF(f,x-.105,y-.31,.21,.32,d-.28,d,stone);
  k.boxF(f,x-.085,y-.54,.17,.23,d-.26,d-.038,shadow);
  for(const s of [-1,1])curl(k,f,x+s*.054,y-.13,.052,s,d+.017,white,.018);
  bloom(k,f,x,y-.32,.109,d+.006);
}
function floralBalcony(k:Kit,f:Frame,x:number) {
  // RAIC p.118. Three drops and two garlands above a dentilled ledge.
  ledge(k,f,x-1.19,x+1.19,5.32,.15,1.36,stone);
  skin(k,f,x-1.08,x+1.08,5.18,5.33,1.28,stone,.86);
  for(const side of [-1,1]){
    const t=x+side*.87;
    bracket(k,f,t,5.18,1.24);
    skin(k,f,t-.073,t+.073,1.94,4.64,1.009,brick,.856);
    ledge(k,f,t-.089,t+.089,4.53,.10,1.079,stone);
  }
  for(let i=-7;i<=7;i++)k.boxF(f,x+i*.125-.032,5.14,.064,.09,1.23,1.34,white);
  for(let i=-1;i<=1;i++) {
    const a=x+i*.83;
    k.boxF(f,a-.075,5.46,.15,.59,1.14,1.26,stone);
    for(const h of [5.56,5.74,5.92])bloom(k,f,a,h,.106,1.27);
    if(i<1)for(let j=1;j<=5;j++)bloom(k,f,a+.83*j/6,5.94-.1*Math.sin(j*Math.PI/6),.087,1.27);
  }
  ledge(k,f,x-.955,x+.955,6.014,.064,1.30,stone);
}
function rail(k:Kit,f:Frame,a:number,b:number,d:number,base:number,height:number,pitch=.15) {
  if(b<=a)return;
  const n=Math.ceil((b-a)/pitch);
  for(const h of [.12,height-.1]){
    k.boxF(f,a,base+h,b-a,.035,d-.024,d+.024,'iron');
    k.quad(k.at(f,a,base+h,d-.024),k.at(f,a,base+h+.035,d-.024),
      k.at(f,b,base+h+.035,d-.024),k.at(f,b,base+h,d-.024),'iron',f.n.clone().negate());
  }
  for(let i=0;i<=n;i++){
    const t=a+(b-a)*i/n,w=(i%12===0||i===n)?.047:.021;
    // Two-sided flat bars with solid posts limit the cost of the fence.
    if(w>.04)k.boxF(f,t-w/2,base,w,height,d-w/2,d+w/2,'iron');
    else panel(k,f,t-w/2,t+w/2,base,base+height,d+w/2,'iron');
    k.quad(k.at(f,t-w/2,base,d-w/2),k.at(f,t+w/2,base,d-w/2),
      k.at(f,t+w/2,base+height,d-w/2),k.at(f,t-w/2,base+height,d-w/2),'iron',f.n.clone().negate());
    if(i%12===0||i===n)k.face([k.at(f,t-w,base+height,d),k.at(f,t,base+height+.104,d),k.at(f,t+w,base+height,d)],'iron',f.n);
  }
}
function planted(k:Kit,f:Frame,a:number,b:number,d:number,mat:string) {
  // Short clipped masses only in the photographed beds. No tree proxies.
  const n=Math.ceil((b-a)/.63);
  for(let i=0;i<n;i++){
    const w=(b-a)/n,h=.56+.095*Math.sin(i*3+2);
    const v=k.at(f,a+w*(i+.5),0,d+.06*Math.sin(i*4));
    k.ngon(v.x,v.z,Math.min(.41,w*.62),.09,h,mat,7);
  }
}
function stopRoof(k:Kit,f:Frame,t:number,h:number,sign:number) {
  k.face([k.at(f,t,h,.99),k.at(f,t,h,-.09),k.at(f,t,13.75,-.09),
    k.at(f,t,13.75,.41),k.at(f,t,h,1.07)],slate,f.u.clone().multiplyScalar(sign));
}
function windowRow(k:Kit,f:Frame,x:number,base=true,d=.64) {
  sash(k,f,x,2.28,2.41,1.20,d);
  sash(k,f,x,6.29,1.79,1.14,d);
  if(base)sash(k,f,x,.21,.86,1.02,d,true);
}
function street(k:Kit) {
  const f=k.edge(...westA,715.74,899.45,[-1,0]),c=station-.18;
  const ranges=[[0,c-1.88],[c+1.88,f.len]] as const;
  for(const [a,b] of ranges){
    skin(k,f,a,b,.025,8.91,.60,brick);
    ledge(k,f,a,b,5.42,.27,.75,stone);
    ledge(k,f,a,b,1.34,.08,.72,shadow);
    panel(k,f,a,b,.06,1.31,.618,darkBrick);
    cornice(k,f,a,b,8.89);
    mansard(k,f,a,b,8.89);
    stopRoof(k,f,a,8.89,-1);stopRoof(k,f,b,8.89,1);
  }
  // Plan and overlapping street photos. The wider window heads sit in
  // the raised bays. Keep the four registered centres north of the door.
  const xs=[1.46,4.39,7.33,10.27,13.20,16.14,station-15.885,station-12.42,
    station-8.755,station-4.97,station+4.97,station+8.61,station+11.44,station+14.96,
    station+18.22,station+21.38,station+24.43,station+27.93,station+31.13,station+34.47];
  for(const [j,x] of xs.entries()){
    const raised=[2,7,12,17].includes(j);
    if(raised){
      skin(k,f,x-1.24,x+1.24,.04,8.80,.895,brick,.57);
      ledge(k,f,x-1.24,x+1.24,5.395,.27,1.037,stone);
      floralBalcony(k,f,x);
    }
    windowRow(k,f,x,![0,1,5,6,15,16,18].includes(j),raised?.935:.648);
    dormer(k,f,x,8.94,raised);
  }
  skin(k,f,c-1.88,c+1.88,5.85,8.88,.88,brick);
  for(const sign of [-1,1]){
    const t=c+sign*1.88;
    k.quad(k.at(f,t,.04,.59),k.at(f,t,5.85,.59),k.at(f,t,5.85,.99),k.at(f,t,.04,.99),darkBrick,
      f.u.clone().multiplyScalar(sign));
  }
  westEntry(k,f,c);
  sash(k,f,c,6.33,1.69,1.05,.917);
  cornice(k,f,c-1.88,c+1.88,8.89);
  mansard(k,f,c-1.88,c+1.88,8.89);
  dormer(k,f,c,8.94,true);
  for(const [t,top] of [[-3.66,16.29],[2.65,16.38],[-22.2,15.04],[21.47,15.13]]){
    k.boxF(f,station+t,13.55,.89,top-13.74,-3.58,-.08,darkBrick);
    k.boxF(f,station+t-.095,top-.19,1.08,.19,-3.69,.045,stone);
  }
  // The street fence stands behind the public sidewalk. Leave the arch
  // and the further gate in the leaf-off view clear.
  // Leave the full station and terminal envelope clear, not just the door.
  for(const [a,b] of [[.64,26.82],[40.88,60.8],[64.4,f.len-.25]])
    rail(k,f,a,b,2.215,.032,1.46,.169);
  planted(k,f,c-12.22,c-8.56,1.66,'paint:#465630');
  const sign=f,post=c-5.58;
  for(const x of [post-3.91,post-2.95])k.boxF(sign,x,.065,.04,1.19,2.42,2.48,'iron');
  k.boxF(sign,post-4.08,.89,1.36,.79,2.47,2.54,'paint:#214376');
  for(const [y,w] of [[1.46,.6],[1.0,1.02]])panel(k,sign,post-3.99,post-3.99+w,y,y+.036,2.554,white);
}
function carvedPortal(k:Kit,f:Frame,x:number) {
  // Cody and Falconer. A recessed double leaf, pilasters, two scrolls and
  // a broken pediment crowned with an urn. Photo at RAIC p.114.
  skin(k,f,x-1.21,x+1.21,.035,5.59,.73,darkBrick,.51);
  skin(k,f,x-.76,x+.76,.56,3.92,.785,timber,.71);
  for(const sign of [-1,1]){
    k.boxF(f,x+sign*.708-.056,5.18,.112,2.196,.784,1.039,stone);
    curl(k,f,x+sign*.919,5.38,.15,sign,1.067,stone,.071);
  }
  k.boxF(f,x-.149,3.95,.298,.424,1.16,1.373,timber);
  panel(k,f,x-.118,x+.118,4.012,4.302,1.396,'litSurface:#ffd891');
  for(const sign of [-1,1]){
    const a=x+.367*sign;
    for(const h of [.78,1.46,2.21,2.95]){
      skin(k,f,a-.303,a+.303,h,h+.573,.82,'paint:#302720',.77);
      panel(k,f,a-.255,a+.255,h+.043,h+.53,.842,h>2?'glass:#38342e':timber);
    }
    k.boxF(f,x+.123*sign-.052,1.79,.104,.105,.84,.91,stone);
    const t=x+sign*.95;
    skin(k,f,t-.142,t+.142,.49,4.02,1.053,stone,.705);
    for(const [y,h,w,d] of [[.56,.20,.395,1.12],[3.67,.12,.36,1.11],[3.87,.17,.431,1.16]])
      k.boxF(f,t-w/2,y,w,h,.68,d,stone);
    bloom(k,f,t,3.84,.151,1.165);
    curl(k,f,x+sign*.96,5.344,.206,sign,.99,stone,.058);
    bar(k,f,x+sign*1.10,5.32,x+sign*.78,6.11,.085,.982,stone);
    skin(k,f,x+sign*.696-.09,x+sign*.696+.09,5.1,7.42,.941,stone,.555);
    bar(k,f,x+sign*.89,7.51,x+sign*.158,7.88,.129,1.013,stone);
  }
  for(const [y,h,b,d] of [[4.02,.25,1.19,.999],[4.28,.12,1.21,1.16],[4.84,.19,1.32,1.32],[7.39,.131,.85,1.036]])
    skin(k,f,x-b,x+b,y,y+h,d,stone,.55);
  sash(k,f,x,5.19,2.029,1.079,.715,true);
  for(const y of [5.51,5.87,6.61,6.96])panel(k,f,x-.51,x+.51,y,y+.02,.802,white);
  const urn=k.at(f,x,0,.875);
  k.ngon(urn.x,urn.z,.14,7.52,8.105,stone,8);bloom(k,f,x,7.843,.203,1.033);
  for(let j=-6;j<=6;j++)k.boxF(f,x+j*.171-.031,4.752,.062,.107,1.14,1.293,stone);
  bar(k,f,x-.29,4.811,x,4.34,.037,1.33,'iron');
  bar(k,f,x+.29,4.811,x,4.34,.037,1.33,'iron');
  for(let j=0;j<4;j++)k.boxF(f,x-1.26,.025+j*.145,2.52,.145,.54,1.98-.26*j,stone);
}

function gate(k:Kit) {
  // Offset iron returns outside the paved spur. Path 455 is centred at
  // Z862.2 and the diagonal legs of 562 approach from within the court.
  const f=k.edge(766.63,855.11,766.63,868.22,[1,0]),mid=862.2-855.11;
  for(const sign of [-1,1]){
    const t=mid+sign*1.455;
    rail(k,f,sign<0?.19:t,sign<0?t:f.len-.18,0,.034,1.61,.15);
    for(const offset of [0,.29]){
      const x=t+sign*offset;
      k.boxF(f,x-.023,.025,.046,2.88,-.036,.036,'iron');
    }
    for(const h of [.218,1.36,2.50]){
      curl(k,f,t+sign*.15,h,.138,sign,.06,'iron');
      curl(k,f,t+sign*.15,h+.231,.133,-sign,.06,'iron');
    }
    const wing=k.edge(766.65,862.20+sign*1.455,768.45,862.2+sign*1.455,[0,-sign]);
    rail(k,wing,0,wing.len,0,.026,1.41,.126);
    for(let i=0;i<4;i++){
      const x=mid+sign*(.242+i*.37);
      curl(k,f,x,3.624-i*.178,.192,sign,.037,'iron');
      curl(k,f,x,2.873,.115,-sign,.04,'iron',.021);
      bar(k,f,x-sign*.214,3.812-i*.177,x+sign*.236,3.558-i*.177,.031,.041,'iron');
    }
    curl(k,f,mid+.103*sign,3.944,.149,sign,.043,'iron');
  }
  for(const y of [2.731,3.03])k.boxF(f,mid-1.81,y,3.62,.052,-.043,.043,'iron');
  for(const sign of [-1,1]){
    curl(k,f,mid+sign*.158,3.42,.237,-sign,.065,'iron',.032);
    curl(k,f,mid+sign*.783,3.34,.123,sign,.048,'iron',.028);
    curl(k,f,mid+sign*1.393,3.22,.087,sign,.05,'iron',.027);
    for(const t of [mid+sign*1.82,mid+sign*4.28]){
      for(const side of [-1,1])curl(k,f,t+side*.11,1.77,.117,side,.026,'iron');
      k.boxF(f,t-.019,1.493,.038,.588,-.021,.03,'iron');
    }
  }
  k.boxF(f,mid-.018,3.08,.036,1.256,-.018,.018,'iron');
}
// The archive plate identifies the Mulock stair tower on the inside,
// facing south across the mouth of the court. Neither long east wall
// is visible here. Do not apply this three-bay pattern to those walls.
function courtEnd(k:Kit,f:Frame,north:boolean) {
  const c=f.len/2,lower=.56;
  if(north) {
    const profile:V2[]=[[0,.036],[f.len,.036],[f.len,8.97],[f.len-1.83,13.6],[f.len-1.83,15.89],
      [f.len-5.09,15.89],[f.len-5.09,14.02],[5.09,14.02],[5.09,15.89],[1.83,15.89],[1.83,13.6],[0,8.97]];
    capped(k,f,profile,lower);
    for(const t of [c-4.08,c+4.08])windowRow(k,f,t);
    for(const t of [c-3.77,c,c+3.77])sash(k,f,t,10.27,1.44,1.024,.65);
    ledge(k,f,c-.94,c+.94,12.61,.142,.856,stone);
    panel(k,f,c-.72,c+.72,12.75,13.41,.72,stone);
    bloom(k,f,c,13.42,.261,.838);
  }else{
    // SimonP resolves the central plaque and three small attic windows.
    const w=f.len;
    capped(k,f,[[0,.038],[w,.038],[w,8.95],[w-1.76,13.53],[w-1.76,16.06],
      [w-5.12,16.06],[w-5.12,14.50],[5.12,14.50],[5.12,16.06],[1.78,16.06],[1.78,13.53],[0,8.95]],lower);
    for(const t of [c-3.75,c,c+3.75])sash(k,f,t,10.22,1.43,.94,.653);
    panel(k,f,c-.68,c+.68,12.51,13.39,.79,stone);
    bloom(k,f,c,13.43,.23,.836);
    windowRow(k,f,c+4.12,true);
    sash(k,f,c-4.11,6.22,1.8,1.11,.653);
  }
  for(const sign of [-1,1]){
    const t=sign<0?0:f.len;
    k.face([k.at(f,t,8.92,.095),k.at(f,t,13.678,.095),k.at(f,t-sign*1.90,13.678,.095)],slate,f.n);
  }
  for(const [a,b] of [[.19,c-1.14],[c+1.14,f.len]])ledge(k,f,a,b,5.39,.223,.765,stone);
  skin(k,f,c-.71,c+.71,.03,2.839,.814,stone,.54);
  skin(k,f,c-.53,c+.53,.038,2.677,.839,timber,.776);
  for(const dx of [-.237,.237]){
    for(const h of [.181,.887,1.663])
      skin(k,f,c+dx-.198,c+dx+.198,h,h+.609,.868,'paint:#30271e',.828);
  }
  for(let j=-2;j<=2;j++)panel(k,f,c+j*.194-.072,c+j*.194+.072,2.41,2.61,.878,glass);
  ledge(k,f,c-.839,c+.839,2.837,.119,1.016,stone);
  // Round-headed light, annular surround and iron Juliet balcony.
  const spring=5.424,rad=.68;
  skin(k,f,c-.137,c+.137,6.461,6.819,.804,stone,.542);
  panel(k,f,c-1.154,c+1.154,3.468,spring,.715,stone);
  panel(k,f,c-rad,c+rad,3.648,spring,.752,glass);
  k.face(arc(k,f,c,spring,rad,.752),glass,f.n);
  rim(k,f,c,spring,rad,1.154,.718,20,stone);
  rim(k,f,c,spring,.636,.718,.838,20,white);
  for(const sign of [-1,1]) {
    const x=c+sign*.664;
    skin(k,f,x-.049,x+.049,3.64,spring,.819,white,.708);
    bar(k,f,c+sign*.196,spring,c+sign*.435,spring+.435,.031,.865,white);
    bracket(k,f,c+sign*1.109,3.318,1.002);
  }
  for(const t of [-.32,0,.32])panel(k,f,c+t-.014,c+t+.014,3.65,spring+(t===0?.631:.13),.845,white);
  for(const h of [4.1,4.54,4.98,spring])panel(k,f,c-.66,c+.66,h,h+.03,.827,white);
  rim(k,f,c,spring,.269,.305,.865,14,white);
  skin(k,f,c-1.332,c+1.332,3.271,3.479,1.32,shadow,.53);
  rail(k,f,c-1.19,c+1.19,1.26,3.48,.866,.158);
  for(const side of [-1,1]){
    const frame=k.edge(...pair(k,f,c+side*1.19,.65,1.247),[side,0]);
    rail(k,frame,0,frame.len,0,3.48,.86,.154);
    for(const h of [3.703,4.074])curl(k,f,c+.153*side,h,.151,side,1.303,'iron');
  }
  for(const sign of [-1,1]){
    curl(k,f,c+.11*sign,3.936,.108,-sign,1.32,'iron');
    curl(k,f,c+.92*sign,4.108,.153,sign,1.316,'iron');
  }
  k.boxF(f,c-.103,2.904,.206,.298,.92,1.16,timber);
  panel(k,f,c-.054,c+.054,3.032,3.162,1.171,'litSurface:#ffdfa5');
}
function pair(k:Kit,f:Frame,t:number,d1:number,d2:number):[number,number,number,number] {
  const a=k.at(f,t,0,d1),b=k.at(f,t,0,d2);
  return [a.x,a.z,b.x,b.z];
}
function capped(k:Kit,f:Frame,outline:V2[],wall:number){
  k.face(outline.map(([x,y])=>k.at(f,x,y,wall)),brick,f.n);
  k.face(outline.map(([x,y])=>k.at(f,x,y,-.62)),darkBrick,f.n.clone().negate());
  const e=outline.concat([outline[0]]);
  for(let i=1;i<e.length-1;i++) {
    const [x,y]=e[i],[xx,yy]=e[i+1];
    k.quad(k.at(f,x,y,wall),k.at(f,xx,yy,wall),k.at(f,xx,yy,-.62),k.at(f,x,y,-.62),darkBrick,
      f.u.clone().multiplyScalar(yy-y).setY(x-xx));
    if(i>1&&i<outline.length-1)bar(k,f,x,y,xx,yy,.141,wall+.11,stone);
  }
}
function court(k:Kit){
  const f=k.edge(728.49,842.2,728.96,880.83,[1,0]),c=20.01;
  for(const [a,b] of [[0,c-1.88],[c+1.88,f.len]]){
    skin(k,f,a,b,.03,8.94,.541,brick);
    panel(k,f,a,b,.071,1.31,.57,darkBrick);
    ledge(k,f,a,b,5.39,.21,.708,stone);
    cornice(k,f,a,b,8.94);mansard(k,f,a,b,8.94);
    stopRoof(k,f,a,8.94,-1);stopRoof(k,f,b,8.94,1);
  }
  // Register the south jamb, four intervening lights and arch from the
  // summer frame. The older plate gives the tree-screened Cody corner.
  for(const [i,x] of [2.22,5.72,9.22,12.72,16.22,23.69,27.03,30.26,33.55,36.78].entries()){
    if(i===0||i===9)carvedPortal(k,f,x);else windowRow(k,f,x,[1,2,4,5,8].includes(i));
    dormer(k,f,x,8.96);
  }
  skin(k,f,c-1.88,c+1.88,5.85,8.94,.628,brick);
  for(const sign of [-1,1]){
    const t=c+sign*1.88;
    k.quad(k.at(f,t,.06,.515),k.at(f,t,5.85,.515),k.at(f,t,5.85,.99),k.at(f,t,.06,.99),brick,f.u.clone().multiplyScalar(sign));
  }
  westEntry(k,f,c);
  sash(k,f,c,6.21,1.925,1.105,.696);
  cornice(k,f,c-1.88,c+1.88,8.94);mansard(k,f,c-1.88,c+1.88,8.94);
  dormer(k,f,c,8.96);
  for(const x of [c-2.63,c+2.36]){
    k.boxF(f,x,13.50,.79,2.64,-3.85,.22,darkBrick);
    k.boxF(f,x-.088,16.14,.97,.15,-3.93,.31,stone);
  }
  for(const [a,b,mat] of [[5.8,10.31,'paint:#99a261'],[11,14,'paint:#97a461'],
    [14.15,18.25,'paint:#723e44'],[21.76,25.52,'paint:#723e44'],[25.8,31.04,'paint:#96a060']] as const)
    planted(k,f,a,b,1.29,mat);
  for(const north of [true,false]){
    const side=north?k.edge(728.49,842.20,753.1,841.98,[0,1]):k.edge(728.96,880.83,753.53,880.61,[0,-1]);
    const front=.512;
    skin(k,side,0,side.len,.032,9.045,front,brick);
    ledge(k,side,.08,side.len,5.395,.195,.679,stone);
    cornice(k,side,0,side.len,9.047);mansard(k,side,0,side.len,9.047);
    for(const [i,x] of [2.51,5.94,9.3,12.13,15.33,18.51,21.91].entries()){
      dormer(k,side,x,9.062);
      if([1,5].includes(i)){
        // The two faceted projections are seen end-on in the 1932 plate.
        sash(k,side,x,6.25,1.843,1.12,.577);
        const plan=[[-2.035,.5],[-1.056,1.967],[1.056,1.967],[2.035,.5]];
        for(let j=0;j<3;j++){
          const a=k.at(side,x+plan[j][0],0,plan[j][1]),b=k.at(side,x+plan[j+1][0],0,plan[j+1][1]);
          const bay=k.edge(a.x,a.z,b.x,b.z,[0,1]);
          skin(k,bay,0,bay.len,.036,5.27,.015,brick);
          sash(k,bay,bay.len/2,2.04,2.49,.945,.064);
          sash(k,bay,bay.len/2,.21,.83,.91,.064,true);
          ledge(k,bay,0,bay.len,5.19,.141,.178,copper);
        }
        k.face(plan.map(([t,d])=>k.at(side,x+t,5.31,d)),copper,k.at(side,0,1,0).sub(side.o));
      } else if(north && i===3) sash(k,side,x,6.26,1.81,1.11,.596);
      else windowRow(k,side,x,!north&&i<=3,.583);
    }
    for(const [a,b] of [[2.74,10.11],[14.1,20.97]])rail(k,side,a,b,2.351,.026,1.15,.157);
    const end=north?k.edge(753.25,855.13,766.81,855.01,[0,1]):k.edge(753.39,868.35,766.78,868.23,[0,-1]);
    courtEnd(k,end,north);
  }
  // The two returns meet the edges of the mapped court paths.
  for(const north of [true,false]){
    const cheek=north?k.edge(753.1,841.98,753.25,855.13,[-1,0]):k.edge(753.53,880.61,753.39,868.35,[-1,0]);
    // The 1932 plate and SimonP show brick below the belt. Keep
    // openings out of the occluded foot. City 818 has an outward offset
    // of at least .0744 m. The plinth just clears the procedural texture.
    skin(k,cheek,0,cheek.len,.024,2.379,.104,darkBrick,-.021);
    skin(k,cheek,0,cheek.len,2.379,8.97,.497,brick);
    ledge(k,cheek,0,cheek.len,5.412,.19,.692,stone);
    cornice(k,cheek,0,cheek.len,8.98);mansard(k,cheek,0,cheek.len,8.98);
    if(!north){
      // The high landing is visible on the west-facing cheek in SimonP.
      const x=2.52;
      skin(k,cheek,x-.617,x+.617,1.14,4.42,.67,stone,.484);
      panel(k,cheek,x-.516,x+.516,1.17,4.336,.719,timber);
      panel(k,cheek,x-.455,x+.455,3.65,4.233,.744,glass);
      // The route bends north at Z874.9. Keep the stair south of that turn.
      k.boxF(cheek,x-1.023,1.02,2.046,.136,.477,1.692,stone);
      for(let j=0;j<6;j++)k.boxF(cheek,x-.978,.023+.166*j,1.956,.166,.22,3.58-j*.321,stone);
    }
    for(const t of [2.1,5.46,8.78]){
      if(north && t<6)sash(k,cheek,t,2.504,1.94,1.044,.576);
      sash(k,cheek,t,6.27,1.81,1.084,.558);
      dormer(k,cheek,t,9.005);
    }
  }
  // UC photograph. A single metal slat bench immediately south of the
  // axial path, clear of the trees, the path loop and the gateway.
  const seat=k.edge(736.8,863.89,736.8,865.79,[1,0]);
  for(let i=0;i<19;i++){
    const x=.043+i*.1;
    k.boxF(seat,x,.47,.044,.469,-.213,-.172,'iron');
    k.boxF(seat,x,.422,.045,.045,-.23,.302,'iron');
  }
  for(const x of [.052,1.80]){
    for(const t of [-.188,.219])k.boxF(seat,x,.026,.052,.65,t,t+.057,'iron');
    k.boxF(seat,x,.649,.05,.043,-.18,.27,'iron');
  }
  for(const y of [.407,.862])k.boxF(seat,0,y,seat.len,.054,-.236,-.155,'iron');
  gate(k);
}
function oculus(k:Kit,f:Frame,c:number,y:number) {
  const points=(r:number,d:number)=>Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12;return k.at(f,c+r*Math.cos(a),y+r*Math.sin(a),d);
  });
  k.face(points(.46,.72),stone,f.n,[points(.35,.72)]);
  k.face(points(.35,.67),glass,f.n);
  panel(k,f,c-.025,c+.025,y-.34,y+.34,.74,white);
  panel(k,f,c-.34,c+.34,y-.022,y+.022,.76,white);
}
function gable(k:Kit,f:Frame,east:boolean) {
  const w=f.len,lo=.04,wall=.59,shoulder=9.12,top=east?17.90:16.22;
  // Dutch gable with two square-topped piers and a lowered horizontal centre.
  const outline:V2[]=[[0,lo],[w,lo],[w,shoulder],[w-.98,12.26],[w-.98,top],
    [w-4.10,top],[w-4.10,top-1.64],[4.10,top-1.64],[4.10,top],[1.06,top],[1.06,12.18],[0,shoulder]];
  // RAIC p.117 resolves the west gable below the old winter crop.
  capped(k,f,outline,wall);
  for(const sign of [-1,1]){
    const t=sign<0?0:f.len;
    k.face([k.at(f,t,9.09,.10),k.at(f,t,13.704,.10),k.at(f,t-sign*1.58,13.704,.10)],slate,f.n);
  }
  ledge(k,f,0,east?w+.61:w,5.37,.22,.73,stone);
  for(let i=0;i<5;i++){
    const c=w*(.10+.20*i);
    sash(k,f,c,6.16,1.73,1.02,.67);
    if(i===2 && east)oculus(k,f,c,3.55);
    else if(i===2){
      skin(k,f,c-.648,c+.648,1.017,4.502,.786,white,.495);
      panel(k,f,c-.534,c+.534,1.06,4.37,.817,timber);
      panel(k,f,c-.46,c+.46,3.91,4.274,.84,glass);
      k.boxF(f,c-.91,.986,1.82,.126,.519,1.693,stone);
    }else sash(k,f,c,2.06,2.36,1.08,.67);
    if(i>0&&i<4&&(east||i!==2))sash(k,f,c,.23,.68,.96,.67,true);
  }
  for(const t of [.16,.50,.84]) sash(k,f,w*t,10.33,1.36,.88,.67);
  const mid=w/2;
  ledge(k,f,mid-.94,mid+.94,12.56,.15,.79,stone);
  panel(k,f,mid-.80,mid+.80,12.71,13.48,.70,stone);
  for(const sign of [-1,1]) bar(k,f,mid+sign*1.02,13.44,mid,13.98,.11,.78,stone);
}
function hoskin(k:Kit) {
  const north:V2=[0,-1],g=k.edge(...eastEnd,...eastShoulder,north);
  gable(k,g,true);
  const turn=k.edge(...eastShoulder,...insetEast,[-1,0]);
  // Both north faces stand 0.59 m proud of their footprint lines. Carry the
  // west cheek between their actual faces and close the projecting gable end.
  const near=-.59,far=turn.len-.59;
  panel(k,g,g.len,g.len+.61,.04,9.12,.59,brick);
  panel(k,turn,near,far,.04,9.12,.61,brick);
  ledge(k,turn,near-.14,far,5.37,.22,.74,stone);
  k.quad(k.at(turn,near,9.12,.61),k.at(turn,far,9.12,.61),
    k.at(turn,far,13.75,.08),k.at(turn,near,13.75,.08),slate,turn.n);
  const f=k.edge(...insetEast,...insetWest,north),end=21.42;
  // Last partly screened strip has the exposed brick and continuous eave.
  skin(k,f,end,f.len,.043,9.17,.589,brick);
  ledge(k,f,end+.018,f.len,5.37,.22,.75,stone);
  cornice(k,f,end,f.len,9.18);mansard(k,f,end,f.len,9.18);
  const rt=k.edge(...westShoulder,...insetWest,[1,0]);
  skin(k,rt,-.59,rt.len-.59,.041,9.15,.317,brick);
  stopRoof(k,f,f.len,9.18,1);
  panel(k,f,0,end,.045,9.17,.59,brick);
  ledge(k,f,0,end,5.37,.22,.75,stone);
  // The inset Hoskin wall has six observed upper sashes. At ground level
  // the first bay has a basement door; the fifth has a raised tall doorway.
  for(const [i,x] of [1.76,5.32,8.88,12.44,16.00,19.56].entries()) {
    sash(k,f,x,6.12,1.82,1.02,.65);
    if(i===4) {
      panel(k,f,x-.68,x+.68,1.15,4.67,.65,white);
      panel(k,f,x-.57,x+.57,1.21,4.54,.69,timber);
      panel(k,f,x-.5,x+.5,4.05,4.46,.715,glass);
      k.boxF(f,x-1.03,1.05,2.06,.20,.54,1.68,stone);
      for(let j=0;j<6;j++) k.boxF(f,x-3.31+j*.38,.035,.38,.18+j*.20,.67,1.62,stone);
      bar(k,f,x-3.30,1.04,x-1.03,2.17,.045,1.61,'iron');
      for(const [t,y] of [[x-3.25,.22],[x-1.14,1.19]])
        panel(k,f,t-.021,t+.021,y,y+.88,1.61,'iron');
    } else sash(k,f,x,2.16,2.44,1.11,.65);
    if(i===0) {
      panel(k,f,x-.62,x+.62,.04,1.68,.66,stone);
      panel(k,f,x-.48,x+.48,.045,1.54,.70,timber);
      ledge(k,f,x-.66,x+.66,1.68,.13,.89,stone);
    } else if(i!==4) sash(k,f,x,.20,.87,.94,.65,true);
  }
  cornice(k,f,0,end,9.18);
  mansard(k,f,0,end,9.18);
  for(const x of [1.76,5.32,8.88,12.44,16,19.56]) dormer(k,f,x,9.18);
  gable(k,k.edge(...westShoulder,...westA,north),false);
  const short=k.edge(...westA,714.96,829.94,[-1,0]);
  skin(k,short,-.59,0,.034,9.12,.605,brick);
  const corner=k.edge(715.74,899.45,729.05,899.33,[0,1]);
  // Only the street shoulder emerges in front of the neighbouring porch.
  skin(k,corner,-.595,5.04,.04,9.13,.562,brick);
  ledge(k,corner,-.63,5.04,5.416,.221,.808,stone);
  windowRow(k,corner,1.492,false);
  // A second jamb and white sill are visible through the tree in WhitneyHall.jpg.
  windowRow(k,corner,4.06,false,.627);
  capped(k,corner,[[0,9.13],[corner.len,9.13],[corner.len-1.82,13.51],[corner.len-1.82,16.21],
    [corner.len-5,16.21],[corner.len-5,14.38],[5,14.38],[5,16.21],[1.49,16.21],[1.49,13.79]],.559);
  // Slim slate cheeks where the City extrusion otherwise protrudes
  // above the sloping shoulders on the two photographed street corners.
  k.face([k.at(corner,0,9.1,.104),k.at(corner,0,13.702,.104),
    k.at(corner,1.592,13.702,.104)],slate,corner.n);
  for(const x of [3.13,6.71])sash(k,corner,x,10.24,1.409,.92,.67);
}
const model:BuildingModel={
  name:'Whitney Hall',overlay:true,
  facades:[
    {label:streetLabel,a:westA,b:westB,photos:2},
    {label:hoskinLabel,a:insetEast,b:insetWest,photos:2},
    {label:returnLabel,a:eastShoulder,b:insetEast,photos:1},
    {label:gableLabel,a:eastEnd,b:eastShoulder,photos:1},
    {label:cornerLabel,a:westShoulder,b:westA,photos:2},
    {"label": "St George south extension", "a": [715.68, 893.81], "b": [715.74, 899.45], "photos": 1},
    {"label": "Southwest gable shoulder", "a": [715.74, 899.45], "b": [729.05, 899.33], "photos": 1},
    {"label": "Quadrangle west range", "a": [728.49, 842.2], "b": [728.96, 880.83], "photos": 5},
    {"label": "North court range", "a": [728.49, 842.2], "b": [753.1, 841.98], "photos": 2},
    {"label": "South court range", "a": [728.96, 880.83], "b": [753.53, 880.61], "photos": 3},
    {"label": "Mulock stair gable", "a": [753.25, 855.13], "b": [766.81, 855.01], "photos": 4},
    {"label": "South court stair gable", "a": [753.39, 868.35], "b": [766.78, 868.23], "photos": 4},
    {"label": "North court cheek", "a": [753.1, 841.98], "b": [753.25, 855.13], "photos": 1},
    {"label": "South court cheek", "a": [753.53, 880.61], "b": [753.39, 868.35], "photos": 2},
  ],
  views:[
  {
    "cam": [
      694.54,
      1.6,
      841.14
    ],
    "look": [
      716.6,
      9.93,
      862.33
    ],
    "fov": 53.75,
    "label": "St George entrance, Menal",
    "ref": "st-george-menal.jpg",
    "imageSize": [
      960,
      720
    ]
  },
  {
    "cam": [
      697.2,
      48.4,
      788.5
    ],
    "look": [
      739.84,
      3.89,
      857.1
    ],
    "fov": 56.7,
    "label": "Hoskin gables and court, SimonP",
    "ref": "hoskin-simonp.jpg",
    "imageSize": [
      960,
      694
    ]
  },
  {
    "cam": [
      682.078,
      40.261,
      754.945
    ],
    "look": [
      685.86,
      38.271,
      774.483
    ],
    "fov": 54.225,
    "label": "NW winter aerial, Russell",
    "ref": "northwest-russell.jpg",
    "imageSize": [
      960,
      716
    ]
  },
  {
    "cam": [
      693.847,
      1.58,
      916.901
    ],
    "look": [
      723.255,
      14.742,
      878.043
    ],
    "fov": 56.988,
    "label": "St George long south approach, Krawczyk",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/WhitneyHall1.jpg",
    "imageSize": [
      1000,
      646
    ]
  },
  {
    "cam": [
      693.43,
      1.58,
      870.82
    ],
    "look": [
      715.937,
      7.67,
      852.08
    ],
    "fov": 54.6,
    "label": "St George leaf-off bays, Krawczyk",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/WhitneyHall2.jpg",
    "imageSize": [
      1000,
      763
    ]
  },
  {
    "cam": [
      751.167,
      1.58,
      861.956
    ],
    "look": [
      729.35,
      6.798,
      862.119
    ],
    "fov": 99.802,
    "label": "Quadrangle facing west, UC",
    "ref": "https://www.uc.utoronto.ca/sites/default/files/assets/gallery-images/Exterior%20Whitney.jpg",
    "imageSize": [
      1600,
      783
    ]
  },
  {
    "cam": [
      774.824,
      1.58,
      862.195
    ],
    "look": [
      729.302,
      2.67,
      862.608
    ],
    "fov": 71.78,
    "label": "Gate in snow, Dan Seljak",
    "ref": "https://cdn-s3.thevarsity.ca/2014/02/whitney-hall-4-dan.jpg",
    "imageSize": [
      1000,
      469
    ]
  },
  {
    "cam": [
      774.7,
      1.58,
      860.15
    ],
    "look": [
      729.45,
      2.17,
      877.87
    ],
    "fov": 48.4,
    "label": "South turn through gate, Harker",
    "ref": "https://www.kenharker.com/photos/2010_toronto/2010_toronto_0073_t.jpg",
    "imageSize": [
      640,
      480
    ]
  },
  {
    "cam": [
      747.84,
      1.58,
      875.38
    ],
    "look": [
      745.79,
      10.73,
      847.071
    ],
    "fov": 100.45,
    "label": "Mulock House, U of T Archives fig. 8",
    "ref": "https://dai.mun.ca/PDFs/cbu/Bulletin49.pdf#page=59",
    "imageSize": [
      877,
      481
    ]
  },
  {
    "cam": [
      742.31,
      1.58,
      876.94
    ],
    "look": [
      746.921,
      11.42,
      842.49
    ],
    "fov": 82.4,
    "label": "Cody and Mulock, RAIC p.115",
    "ref": "https://dalspace.library.dal.ca/bitstreams/0c128b69-46d3-4c2c-9b66-862597615ec3/download#page=18",
    "imageSize": [
      652,
      488
    ]
  },
  {
    "cam": [
      695.33,
      1.59,
      810.24
    ],
    "look": [
      711.15,
      8.65,
      835.71
    ],
    "fov": 56.2,
    "label": "NW street corner, RAIC p.117",
    "ref": "https://dalspace.library.dal.ca/bitstreams/0c128b69-46d3-4c2c-9b66-862597615ec3/download#page=20",
    "imageSize": [
      682,
      546
    ]
  },
  {
    "cam": [
      736.33,
      1.58,
      848.4
    ],
    "look": [
      729.25,
      3.77,
      844.48
    ],
    "fov": 46.4,
    "label": "Cody portal, RAIC p.114",
    "ref": "https://dalspace.library.dal.ca/bitstreams/0c128b69-46d3-4c2c-9b66-862597615ec3/download#page=17",
    "imageSize": [
      604,
      751
    ]
  },
  {
    "cam": [
      705.1,
      1.63,
      850.42
    ],
    "look": [
      714.43,
      3.92,
      849.95
    ],
    "fov": 24.65,
    "label": "Street window detail, RAIC p.118",
    "ref": "https://dalspace.library.dal.ca/bitstreams/0c128b69-46d3-4c2c-9b66-862597615ec3/download#page=21",
    "imageSize": [
      611,
      840
    ]
  },
  {
    "cam": [
      758.8,
      1.5,
      865.31
    ],
    "look": [
      759.93,
      3.28,
      855.55
    ],
    "fov": 33.7,
    "label": "Mulock stair balcony, RAIC p.119 left",
    "ref": "https://dalspace.library.dal.ca/bitstreams/0c128b69-46d3-4c2c-9b66-862597615ec3/download#page=22",
    "imageSize": [
      473,
      669
    ]
  },
  {
    "cam": [
      710.45,
      1.57,
      861.67
    ],
    "look": [
      714.32,
      3.657,
      862.22
    ],
    "fov": 64.2,
    "label": "St George arch, RAIC p.119 right",
    "ref": "https://dalspace.library.dal.ca/bitstreams/0c128b69-46d3-4c2c-9b66-862597615ec3/download#page=22",
    "imageSize": [
      469,
      668
    ]
  }
],
  build(k) { street(k); hoskin(k); court(k); },
};
export default model;
