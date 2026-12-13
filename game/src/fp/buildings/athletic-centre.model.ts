import type { BuildingModel, View } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const concrete='stucco:#bcb8aa', fascia='stucco:#cbc7ba', seam='paint:#928c80';
const red='paint:#ad5454', redShade='paint:#92454a', shadow='paint:#47433e';
const bronze='paint:#6b4a41', rail='paint:#414743', liner='paint:#8a8071';
const outer=1.76, back=.28, parapet=20.62;
const nw:V2=[411.55,859.54], sw:V2=[411.51,929.98], ne:V2=[494.73,858.93], se:V2=[494.70,929.77];
const north='Harbord · arcade and recessed entrance', west='Spadina · slots and recessed west entry';
const corner='Harbord and Spadina · splayed corner pier';
const southLower='Classic · lower concrete wall west of entrance';
const south='Classic · east entrance bay', southBand='Classic · upper red band and fins', east='Classic junction · upper corner return';

type Opening={a:number,b:number,base:number,top:number,backDepth?:number,kind:'entry'|'harbord'|'classic'|'arcade'|'slot'|'glass'|'alcove'};
function opening(a:number,b:number,base:number,top:number,kind:Opening['kind']):Opening{return {a,b,base,top,kind};}
function plane(k:Kit,f:Frame,a:number,b:number,lo:number,hi:number,d:number,mat:string){
  k.quad(k.at(f,a,lo,d),k.at(f,b,lo,d),k.at(f,b,hi,d),k.at(f,a,hi,d),mat,f.n);
}
// Recessed entrances have separate door leaves, transoms, display glazing and
// solid reveals. The retained City skins set the inboard limit at pedestrian height.
function vestibule(k:Kit,f:Frame,o:Opening){
  const {a,b,base,top,kind}=o;
  const classic=kind==='classic',rear=.175,hood=classic?3.04:outer;
  const ceiling=classic?3.45:5.64,doorLeft=classic?a+3.48:a+3.35;
  const soffit=classic?liner:bronze;
  const doorFrame=bronze,darkGlass='paint:#414748';
  plane(k,f,a,b,base,top,rear,shadow);
  for(const x of [a,b]){
    k.quad(k.at(f,x,base,outer),k.at(f,x,base,rear),k.at(f,x,top,rear),k.at(f,x,top,outer),concrete);
  }
  k.quad(k.at(f,a,base+.008,rear),k.at(f,b,base+.008,rear),
    k.at(f,b,base+.008,outer),k.at(f,a,base+.008,outer),liner);
  k.quad(k.at(f,a,top,rear),k.at(f,b,top,rear),k.at(f,b,top,outer),k.at(f,a,top,outer),soffit);
  // The Classic awning projects over a level approach. The Harbord ceiling
  // is tucked inside the large concrete opening, behind its red-brown edge.
  k.boxF(f,a+.012,ceiling,b-a-.024,classic?.37:.19,rear+.018,hood,classic?concrete:bronze);
  for(let x=a+.38;x<b-.15;x+=.54){
    k.quad(k.at(f,x,ceiling-.009,rear+.025),k.at(f,x+.023,ceiling-.009,rear+.025),
      k.at(f,x+.023,ceiling-.009,hood-.025),k.at(f,x,ceiling-.009,hood-.025),soffit);
  }
  for(const x of [doorLeft+.42,doorLeft+1.67])
    k.boxF(f,x,ceiling-.064,.18,.038,hood-.77,hood-.56,'paint:#ead19c');
  for(let i=0;i<2;i++){
    const x=doorLeft+i*1.10;
    k.window(f,x,.12,1.075,2.22,{z:rear+.045,glass:darkGlass,frame:doorFrame,surround:doorFrame,sw:.067,sill:''});
    k.boxF(f,x+.09,.28,.895,.13,rear+.13,rear+.16,doorFrame);
    k.boxF(f,x+.09,1.02,.895,.07,rear+.14,rear+.18,liner);
    k.boxF(f,x+(i?.13:.88),.93,.038,.39,rear+.19,rear+.235,bronze);
  }
  k.window(f,doorLeft,2.42,2.19,.51,{z:rear+.048,glass:darkGlass,frame:doorFrame,panes:[2,1],sill:''});
  // The Harbord approach photograph shows a red-framed display on one
  // cheek, paired doors in shadow and pale service panels opposite.
  const panelEnd=doorLeft-.55;
  if(!classic){
    const end=a+1.95;
    const cheek=k.edge(...xz(k.at(f,end,0,1.38)),...xz(k.at(f,panelEnd,0,rear+.095)),[f.n.x,f.n.z]);
    plane(k,f,a+.08,end,.11,ceiling-.21,1.38,redShade);
    for(let j=0;j<2;j++){
      const pitch=(end-a-.22)/2,x=a+.14+j*pitch;
      plane(k,f,x,x+pitch-.11,.43,2.56,1.405,'paint:#879799');
      plane(k,f,x,x+pitch-.11,2.76,ceiling-.39,1.407,darkGlass);
    }
    plane(k,cheek,0,cheek.len,.11,ceiling-.21,0,redShade);
    plane(k,cheek,.11,cheek.len-.11,.35,ceiling-.39,.012,darkGlass);
    plane(k,f,b-1.65,b-.10,.08,ceiling-.11,rear+.032,concrete);
    plane(k,f,b-1.44,b-.34,.18,2.24,rear+.058,fascia);
  }else{
    plane(k,f,a+.13,panelEnd,.15,ceiling-.09,rear+.028,liner);
    plane(k,f,doorLeft+2.36,b-.12,.11,ceiling-.08,rear+.03,liner);
  }
}
function xz(p:{x:number,z:number}):V2{return [p.x,p.z];}
function openingFinish(k:Kit,f:Frame,o:Opening){
  const {a,b,base,top,kind}=o;
  if(kind==='harbord'||kind==='classic'){vestibule(k,f,o);return;}
  const inset=o.backDepth ?? back;
  // Shade and thickness through to the outer face of the arcade.
  k.quad(k.at(f,a,top,inset),k.at(f,b,top,inset),k.at(f,b,top,outer),k.at(f,a,top,outer),liner);
  for(const x of [a,b])k.quad(k.at(f,x,base,outer),k.at(f,x,base,inset),k.at(f,x,top,inset),k.at(f,x,top,outer),concrete);
  k.quad(k.at(f,a,base,outer),k.at(f,b,base,outer),k.at(f,b,base,inset),k.at(f,a,base,inset),liner);
  plane(k,f,a,b,base,top,inset,shadow);
  if(kind==='slot'){
    for(let y=base+.11;y<top-.04;y+=.22){
      k.quad(k.at(f,a+.06,y,inset+.10),k.at(f,b-.06,y,inset+.10),
        k.at(f,b-.06,y+.14,inset+.04),k.at(f,a+.06,y+.14,inset+.04),redShade,f.n);
    }
    return;
  }
  if(kind==='alcove')return;
  if(kind==='arcade'){
    // The Harbord obliques show deep shaded pockets below a horizontal head.
    plane(k,f,a+.16,b-.16,base+.18,3.12,inset+.038,'paint:#414748');
    for(let x=a+1.40;x<b-.25;x+=1.49)k.boxF(f,x,base+.18,.08,2.90,inset+.05,inset+.13,bronze);
    k.boxF(f,a+.055,3.14,b-a-.11,.42,inset+.022,inset+.42,bronze);
    return;
  }
  const sill=base+(kind==='entry'?.14:.42), upper=top-.22, width=b-a-.22;
  if(kind==='entry'){
    plane(k,f,a+.11,b-.11,sill,upper,inset+.065,'paint:#414748');
    k.boxF(f,a+.13,base+3.10,width-.04,.78,inset+.074,inset+.175,bronze);
  }else laboratoryPane(k,f,a+.11,sill,width,upper-sill,inset+.065,true);
  const panes=Math.max(2,Math.round(width/1.5));
  for(let i=0;i<=panes;i++)k.boxF(f,a+.08+width*i/panes,sill,.073,upper-sill,inset+.075,inset+.16,bronze);
  for(const y of [sill+.04,Math.min(upper-.24,sill+2.33),upper-.07])
    k.boxF(f,a+.10,y,width,.07,inset+.17,inset+.205,bronze);
  if(kind==='entry'){
    const transom=Math.min(top-.40,base+4.48);
    plane(k,f,a+.10,b-.10,transom-.46,transom,inset+.235,bronze);
    for(const t of [a+.11,b-1.08])plane(k,f,t,t+.96,sill,transom-.47,inset+.245,liner);
    for(const x of [a+width*.48,a+width*.52])k.boxF(f,x,base+.91,.044,.43,inset+.22,inset+.30,rail);
    for(let x=a+1.25;x<b-.8;x+=4.2)k.boxF(f,x,top-.085,.43,.05,outer-.67,outer-.42,'paint:#ead19c');
  }
}
function wall(k:Kit,f:Frame,a:number,b:number,openings:Opening[]){
  // Panel joints end at each opening. The dark inset plane remains inside the panel reveal.
  const head=12.05, panel=4.60, course=1.6;
  const xs=new Set([a,b]),ys=new Set([.025,head]);
  for(let x=a+panel;x<b-.12;x+=panel)xs.add(x);
  for(let y=course;y<head-.12;y+=course)ys.add(y);
  for(const o of openings){xs.add(o.a);xs.add(o.b);ys.add(o.base);ys.add(o.top);}
  const X=[...xs].sort((a,b)=>a-b),Y=[...ys].sort((a,b)=>a-b);
  for(let i=1;i<X.length;i++)for(let j=1;j<Y.length;j++){
    const l=X[i-1],r=X[i],bot=Y[j-1],top=Y[j],cx=(l+r)/2,cy=(bot+top)/2;
    if(openings.some(o=>cx>o.a && cx<o.b && cy>o.base && cy<o.top))continue;
    plane(k,f,l,r,bot,top,outer-.025,seam);
    const vJoint=l>a && Math.abs((l-a)/panel-Math.round((l-a)/panel))<.0001;
    const hJoint=Math.abs(bot/course-Math.round(bot/course))<.0001;
    plane(k,f,l+(vJoint?.021:0),r,bot+(hJoint?.029:0),top,outer,concrete);
  }
  for(const o of openings)openingFinish(k,f,o);
}
function upper(k:Kit,f:Frame,start:number,end:number,fins:number[],capStart=false,capEnd=false,metalStart=start,topStart=metalStart){
  const lo=12.06, knee=14.75, soffit=17.53;
  // Corrugations follow the vertical back and continue on the sloped metal apron.
  const folds=Math.ceil((end-metalStart)/.29);
  for(let i=0;i<folds;i++){
    const l=metalStart+(end-metalStart)*i/folds,r=metalStart+(end-metalStart)*(i+1)/folds,m=(l+r)/2;
    for(const [a,b,d0,d1,mat] of [[l,m,0,.052,redShade],[m,r,.052,0,red]] as const){
      const map=(t:number)=>topStart+(end-topStart)*(t-metalStart)/(end-metalStart);
      const upperA=map(a),upperB=map(b);
      k.quad(k.at(f,upperA,knee,back+d0),k.at(f,upperB,knee,back+d1),k.at(f,upperB,soffit,back+d1),k.at(f,upperA,soffit,back+d0),mat,f.n);
      k.quad(k.at(f,a,lo,outer+d0),k.at(f,b,lo,outer+d1),k.at(f,upperB,knee,back+d1),k.at(f,upperA,knee,back+d0),mat,f.n);
    }
  }
  for(const x of fins){
    const w=.48;
    const profile=[[lo,outer+.15],[knee+.28,outer+.15],[soffit,outer+.15],[soffit,back-.04],[lo,back-.04]];
    for(const t of [x,x+w])k.face(profile.map(([y,d])=>k.at(f,t,y,d)),concrete,f.u);
    plane(k,f,x,x+w,lo,soffit,outer+.15,concrete);
  }
  k.boxF(f,start,soffit,end-start,parapet-soffit,back-.32,outer+.28,fascia);
  for(const y of [18.57,19.60])plane(k,f,start,end,y,y+.032,outer+.29,seam);
  // Corner closure uses separate side faces beyond the City ring.
  if(capStart||capEnd){
    const x=capStart?start:end;
    k.face([[lo,outer],[knee,back],[soffit,back],[soffit,outer]].map(([y,d])=>k.at(f,x,y,d)),concrete,f.u);
  }
}
function approach(k:Kit,f:Frame){
  // Low return and sloped accessible approach along the glazed Harbord threshold.
  // The close oblique locates the planted island east of the doorway.
  // Retain the reviewed 9.2 m picket run and place its west return beside the opening.
  const a=26.15,b=a+9.20,depth=4.72,inboard=2.50;
  k.quad(k.at(f,a,.29,inboard),k.at(f,b,.035,inboard),
    k.at(f,b,.035,depth),k.at(f,a,.29,depth),'paint:#67654f');
  k.quad(k.at(f,a,.30,depth+.016),k.at(f,b,.045,depth+.016),
    k.at(f,b,.016,depth+.016),k.at(f,a,.016,depth+.016),liner);
  const entrancePavers='brick:#a08075,#9d9083';
  k.quad(k.at(f,20.33,.041,.48),k.at(f,a-.16,.041,.48),
    k.at(f,a-.16,.041,depth+.13),k.at(f,20.33,.041,depth+.13),entrancePavers);
  for(const x of [a,a+2.3,a+4.6,a+6.9,b]){
    const y=.30-.255*(x-a)/(b-a);
    k.boxF(f,x,y,.056,.92,depth-.065,depth,rail);
  }
  // The swim club's Harbord photograph shows closely spaced upright infill along this guard.
  for (let bay = 0; bay < 4; bay++) {
    const post = a + bay * 2.3;
    for (let picket = 1; picket < 12; picket++) {
      const x = post + picket * 2.3 / 12;
      const y = .30 - .255 * (x - a) / (b - a);
      k.boxF(f, x, y + .12, .026, .78, depth - .04, depth - .014, rail);
    }
  }
  for(const h of [.075,.92]){
    k.quad(k.at(f,a,.30+h,depth+.016),k.at(f,b,.045+h,depth+.016),
      k.at(f,b,.093+h,depth+.016),k.at(f,a,.348+h,depth+.016),rail,f.n);
  }
  // The low west return turns back from the street edge toward the building.
  // Its curb stops alongside the paved route to the two door leaves.
  k.boxF(f,a-.08,.021,.14,.27,inboard,depth-.035,liner);
  for(let i=1;i<=11;i++){
    const d=depth-i*(depth-inboard)/11,post=i===11;
    k.boxF(f,a,.30+(post?0:.12),post?.056:.027,post?.92:.76,d-.018,d+.012,rail);
  }
  for(const h of [.075,.92])
    k.boxF(f,a-.006,.30+h,.051,.047,inboard-.015,depth-.022,rail);
}
// Classic Avenue, before leaf-out (B Sutherland, April 2011). The City skirt
// is the inboard limit. The shaded west pocket is identifiable; door divisions
// farther into the pocket are not. Stations are measured east from the SW wall.
function classicFront(k: Kit, f: Frame) {
  const westPocket = opening(2.5,15.4,.025,6.80,'alcove');
  const service = opening(47.9,52.4,.025,2.58,'alcove');
  const highLights = {...opening(26.8,40.1,8.90,11.68,'alcove'),backDepth:outer-.26};
  const upperEntry = opening(54.8,70.3,3.85,7.42,'alcove');
  const cheekStart=74.25;
  wall(k,f,-outer,cheekStart,[westPocket,service,highLights,
    opening(56.4,70.3,.025,3.835,'classic'),upperEntry]);
  // The sign is seen nearly square on the turned cheek; its temporary
  // graphics are omitted. Keep the face in front of the baked south wall.
  const cheekEdge=k.edge(...xz(k.at(f,cheekStart,0,outer)),...xz(k.at(f,f.len+1.76,0,.19)),[.3,1]);
  const cheek={...cheekEdge,o:k.at(cheekEdge,0,0,-outer)};
  wall(k,cheek,0,cheek.len,[{...opening(cheek.len*.64,cheek.len-.18,.025,3.06,'alcove'),backDepth:outer-.11}]);
  const slopeStart=cheekStart-.07, pier=cheekStart+3.55, pierEnd=f.len+1.65;
  // The southern face of the broad pierEnd pier climbs from the collector apron
  // to the roof underside. The fascia and perpendicular upper return are held.
  k.face([[slopeStart,12.054],[pier,14.98],[pier,17.53],[pierEnd,17.53],[pierEnd,12.054]].map(
    ([t,y])=>k.at(f,t,y,outer+.177)),concrete,f.n);
  for (const y of [13.65,15.2,16.7]) {
    const start=y<14.98?slopeStart+(y-12.054)*(pier-slopeStart)/(14.98-12.054):pier;
    plane(k,f,start,pierEnd,y,y+.027,outer+.181,seam);
  }
  for(const [a,b,y,h] of [[slopeStart,pier,12.054,14.98],[pier,pier,14.98,17.53]]) {
    k.quad(k.at(f,a,y,outer+.177),k.at(f,b,h,outer+.177),k.at(f,b,h,back),k.at(f,a,y,back),fascia);
  }
  // Bridge the tapered top of the lower cheek to the panelled face above it.
  k.quad(k.at(f,cheekStart,12.052,outer),k.at(f,pierEnd,12.052,.20),
    k.at(f,pierEnd,12.052,outer+.177),k.at(f,cheekStart,12.052,outer+.177),liner);
  // The leaf-off oblique shows the broad red frame nearly flush with the
  // concrete and a dark vertical bar inside its clearest glazed light.
  const highFrame=highLights.backDepth+.038;
  plane(k,f,highLights.a+.04,highLights.b-.04,8.94,11.64,highFrame,redShade);
  for(let i=0;i<3;i++) {
    const width=(highLights.b-highLights.a-.34)/3, x=highLights.a+.17+i*width;
    plane(k,f,x,x+width-.21,9.13,11.40,highFrame+.021,'paint:#667674');
    k.boxF(f,x+width*.50,9.13,.06,2.27,highFrame+.027,highFrame+.070,rail);
  }
  // Two pale leaves in the far shadow and one pale panel beside the tree.
  for (const [l,r] of [[3.30,6.05],[6.11,8.76],[48.03,52.26]]) {
    plane(k,f,l,r,.10,2.49,back+.042,'paint:#b1aea0');
  }
  // The framed bank above the concrete separator continues behind the trunk.
  plane(k,f,upperEntry.a+.10,upperEntry.b-.10,3.96,7.31,back+.039,redShade);
  for (let i=0; i<4; i++) {
    const step=(upperEntry.b-upperEntry.a-.32)/4;
    const l=upperEntry.a+.18+i*step;
    plane(k,f,l,l+step-.18,4.16,7.13,back+.065,'paint:#3e4848');
  }
  // A single collector bank follows the inclined apron. Its panel joints are
  // schematic; the source establishes the narrow dark edge and slope.
  const start=41.65, end=72.2, bottom=12.26, top=14.52;
  const projection=(y:number)=>outer-(outer-back)*(y-12.06)/(14.75-12.06)+.12;
  const surface=(a:number,b:number,lo:number,hi:number,offset:number,mat:string)=>
    k.quad(k.at(f,a,lo,projection(lo)+offset),k.at(f,b,lo,projection(lo)+offset),
      k.at(f,b,hi,projection(hi)+offset),k.at(f,a,hi,projection(hi)+offset),mat,f.n);
  // Leave clearance at the independent concrete fins which punctuate this band.
  for(const [a,b] of [[start,42.03],[42.65,56.03],[56.65,70.03],[70.65,end]]) {
    surface(a,b,bottom,top,0,'paint:#484445');
    for(const y of [bottom,top-.062]) surface(a,b,y,y+.062,.016,'metal:#9a9890');
    for(let x=a+.16;x<b-.08;x+=2.85)surface(x,x+.046,bottom+.065,top-.065,.023,rail);
  }
  // Recess and projecting cap of the low concrete planter beside the approach.
  k.boxF(f,43.7,.04,10.6,.42,3.83,4.05,concrete);
  k.boxF(f,43.7,.46,10.6,.065,3.79,4.09,fascia);
  // Close the two exposed ends where the lower front sits forward of the footprint.
  k.quad(k.at(f,-outer,.027,0),k.at(f,-outer,.027,outer),k.at(f,-outer,12.05,outer),k.at(f,-outer,12.05,0),concrete);
}

// World plan controls use the roof perimeter. Set the arcades immediately ahead of the retained City walls.
const model:BuildingModel={
 name:'Athletic Centre',overlay:true,
 facades:[
  {label:north,a:[420.23,859.48],b:[488.74,858.97],photos:4},{label:west,a:[411.55,865.38],b:[411.51,927.64],photos:4},
  {label:corner,a:[420.23,859.48],b:[411.55,865.38],photos:3},
  {label:southLower,a:sw,b:[464.71,929.846],photos:1},
  {label:south,a:[468,929.84],b:se,photos:1},{label:southBand,a:sw,b:se,photos:1},
  {label:east,a:se,b:[494.91,927.53],photos:1}
 ],
 views:registeredViews(),
 build(k){
  const n=k.edge(...nw,...ne,[0,-1]), w=k.edge(...nw,...sw,[-1,0]);
  const s=k.edge(...sw,...se,[0,1]), e=k.edge(...se,494.91,927.53,[1,0]);
  wall(k,n,8.68,77.2,[
   opening(10.3,18.65,.025,7.42,'arcade'),opening(20.2,30.2,.025,5.833,'harbord'),
   opening(33.8,44.4,.025,7.42,'arcade'),opening(47.6,58.5,.025,7.42,'arcade'),
   opening(61.6,71.0,5.74,8.17,'slot')]);
  wall(k,w,5.84,w.len,[
   opening(7.3,16.7,.025,7.42,'entry'),opening(17.9,33.4,4.75,7.48,'slot'),
   opening(36.5,47.0,4.75,7.48,'slot'),opening(36.7,47.15,.025,3.18,'alcove'),
   opening(50.6,w.len-1.3,4.75,7.48,'slot'),opening(50.8,61.7,.025,3.18,'glass')]);
  // The two unnamed City skirts meet here below the projecting rectangular roof.
  const cornerWall=k.edge(420.23,857.72,409.79,865.38,[-1,-1]);
  const chamfer={...cornerWall,o:cornerWall.o.clone().addScaledVector(cornerWall.n,-outer)};
  wall(k,chamfer,0,chamfer.len,[]);
  plane(k,chamfer,chamfer.len*.72,chamfer.len*.78,8.08,9.86,outer+.045,shadow);
  // Both slopes meet a broad vertical concrete pier beneath the cap. The
  // north and west red aprons terminate directly against the two splayed edges.
  const left=k.at(chamfer,0,12.046,outer),right=k.at(chamfer,chamfer.len,12.046,outer);
  const leftFold=k.at(n,6.40,14.75,back),rightFold=k.at(w,4.40,14.75,back);
  const leftTop=k.at(n,6.40,17.53,back),rightTop=k.at(w,4.40,17.53,back);
  k.quad(left,right,rightFold,leftFold,concrete,chamfer.n);
  k.quad(leftFold,rightFold,rightTop,leftTop,concrete,chamfer.n);
  const nwTip=k.at(n,-2.04,17.515,outer+.28);
  k.face([nwTip,k.at(n,6.40,17.515,outer+.28),leftTop,rightTop,k.at(w,4.40,17.515,outer+.28)],'paint:#79514b');
  upper(k,n,-2.04,n.len,[16.1,30.1,44.1,58.1,72.1],false,false,8.68,6.40);
  upper(k,w,0,w.len,[w.len-1.1],false,true,5.84,4.40);
  upper(k,s,-2.04,s.len+2.03,[.10,14.1,28.1,42.1,56.1,70.1],true);
  upper(k,e,0,e.len,[],false,true);
  classicFront(k,s);
  // The central City roof stops at the named part. Close its extensions over the skirts.
  for(const [f,a,b] of [[n,0,n.len],[w,4.0,w.len]] as const){
    k.quad(k.at(f,a,parapet-.016,-4.0),k.at(f,b,parapet-.016,-4.0),
      k.at(f,b,parapet-.016,back-.33),k.at(f,a,parapet-.016,back-.33),fascia);
  }
  // Follow the two tapered ends of the Harbord skirt back to the named east edge.
  const eastSplay=k.edge(488.74,858.97,494.73,862.7,[1,-1]);
  wall(k,eastSplay,0,eastSplay.len,[]);
  approach(k,n);
  // The public art changes. Describe only the recessed frame from the 2014 frontage.
  k.boxF(w,18.4,.42,14.45,1.91,outer+.028,outer+.087,bronze);
  for(let i=0;i<4;i++){
    const x=18.58+i*3.49;
    plane(k,w,x,x+3.38,.57,2.18,outer+.10,['paint:#768991','paint:#8c8680','paint:#879799','paint:#9b877c'][i]);
  }
 }
};
export default model;

function registeredViews():View[]{
 return [
  {"label": "Harbord and Spadina · northwest intersection", "cam": [385, 1.72, 833], "look": [430, 11.6, 875], "fov": 60, "imageSize": [940, 626], "ref": "https://blogs.studentlife.utoronto.ca/lifeatuoft/files/2019/03/AC-levett-24-940x626.jpg"},
  {"label": "ACO · upper fins and lower arcades", "cam": [376, 1.75, 839], "look": [422, 11.5, 878], "fov": 66, "imageSize": [900, 389], "ref": "https://www.acotoronto.ca/images/buildings/Large/Mv9IVpCiUv.jpg"},
  {"label": "Spadina · west entrance and louvres", "cam": [376.6, 1.72, 878.0], "look": [412, 10.4, 885.4], "fov": 64, "imageSize": [960, 720], "ref": "https://commons.wikimedia.org/wiki/File:Near_the_intersection_of_Harbord_and_Spadina,_2014_04_01_%284%29.JPG_-_panoramio.jpg"},
  {"label": "Spadina · south return of the louvre band", "cam": [377.4, 1.72, 902.8], "look": [412.4, 10.8, 905.9], "fov": 68, "imageSize": [960, 720], "ref": "https://commons.wikimedia.org/wiki/File:Near_the_intersection_of_Harbord_and_Spadina,_2014_04_01_(5).JPG_-_panoramio.jpg"},
  {"label": "Harbord · winter approach toward the café and entry", "cam": [447.7, 1.65, 853.8], "look": [433.5, 3.37, 860.7], "fov": 69, "imageSize": [458, 387], "ref": "https://www.gomotionapp.com/canatsc/UserFiles/Image/QuickUpload/utac-info2_023827.pdf#page=3"},
  {"label": "Classic Avenue · approach from the east", "cam": [510, 1.68, 940.8], "look": [479.4, 8, 930.2], "fov": 65, "imageSize": [458, 387], "ref": "https://www.gomotionapp.com/canatsc/UserFiles/Image/QuickUpload/utac-info2_023827.pdf#page=3"},
  {"label": "Spadina · diagonal from Graduate House", "cam": [379.1, 1.78, 834.9], "look": [420.5, 9.5, 870.3], "fov": 65, "imageSize": [768, 574], "ref": "https://commons.wikimedia.org/wiki/File:Athletics_Centre_%285770380204%29.jpg"},
  {label:'Harbord threshold and turned guard from the west',cam:[432.7,1.65,848.3],look:[436.4,2.4,858.6],fov:80,imageSize:[936,456],ref:'https://www.triggerfishwaterpolo.ca/facilityaccess'},
  {label:'Classic approach below the concrete awning',cam:[484.4,1.68,940.0],look:[473.2,3.05,930.5],fov:68,imageSize:[720,608],ref:'https://www.gomotionapp.com/canatsc/UserFiles/Image/QuickUpload/utac-info2_023827.pdf#page=3'},
  {label:'Northwest concrete pier and red apron',cam:[395.4,1.75,846.9],look:[414,13.0,861.4],fov:71,imageSize:[900,600],ref:'https://www.acotoronto.ca/images/buildings/Large/Mv9IVpCiUv.jpg'},
  {label:'Classic Avenue south wall and collector edge · B Sutherland, April 2011',cam:[505.1986,1.65,952.65715],look:[490.53236,6.95471,940.13671],fov:63.80264,imageSize:[1024,765],ref:'../map-pipeline/reference/photos/athletic-centre/classic-sutherland-2011.jpg'},
 ];
}
