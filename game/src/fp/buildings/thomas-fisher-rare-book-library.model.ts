import { Vector3 } from 'three';
import type { Kit, Frame, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const cast = 'concrete:#c8c0ad', bevel = 'concrete:#a99e8b';
const aggregate = 'concrete:#827d70', ribSide = 'concrete:#68665e';
const seam = 'paint:#6f6a60', glass = 'glass:#34424a', bronze = 'metal:#575349';
const refs = '../map-pipeline/reference/photos/robarts-library/';

// Exterior corners of City part 1040, ordered from Harbord to St George.
// Each miter displaces its corner by one metre normal to BOTH incident edges.
const rim: V2[] = [[639.03,807.18],[638.99,816.58],[647.44,821.77],[674.92,805.79],[674.89,796.20]];
const miter: V2[] = [[-1,-.57],[-1,.56],[-.014,1.164],[1,.576],[1,-.576]];
const frontLeft: V2 = [657.88,815.61], frontRight: V2 = [664.81,811.87];
const capLeft: V2 = [663.72,820.02], capRight: V2 = [665.54,818.89];
const bridgeStart: V2 = [631.36,785.87], bridgeEnd: V2 = [646.71,794.06];

function edge(k:Kit,a:V2,b:V2) {
  return k.edge(...a,...b,[a[1]-b[1],b[0]-a[0]]);
}
function panel(k:Kit,f:Frame,x:number,y:number,w:number,h:number,d:number,mat:string) {
  k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
}
function offsetCorner(i:number,d:number):V2 {
  return [rim[i][0]+miter[i][0]*d,rim[i][1]+miter[i][1]*d];
}
function between(a:V2,b:V2,t:number):V2 {
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}

// At the two-level cant the upper box grows out from the narrower pedestal.
// Shared corner coordinates carry the soffit continuously round each arris.
function pavilionSide(k:Kit,i:number) {
  const base=edge(k,offsetCorner(i,.40),offsetCorner(i+1,.40));
  const face=edge(k,offsetCorner(i,1.8),offsetCorner(i+1,1.8));
  const shell=edge(k,offsetCorner(i,-.20),offsetCorner(i+1,-.20));
  const foot=18.12, spring=20.79, sill=21.78, lintel=25.78, parapet=27.26;
  const corners = (f:Frame,y:number)=>[k.at(f,0,y),k.at(f,f.len,y)];
  const [a,b]=corners(base,foot), [c,d]=corners(face,spring);
  const down=new Vector3(0,-1,0), up=new Vector3(0,1,0);
  k.quad(a,b,d,c,bevel,down);

  // The 2026 winter exposure resolves broad blank pedestal panels below the
  // fine aggregate. Keep vertical joints subordinate to the lid and the ribs.
  const bays=Math.max(2,Math.round(base.len/3.1)), tiers=5, pedestalTop=foot-.24;
  const opening=i===1 || i===3;
  const sillY=i===1?1.02:.42, headY=4.38;
  const x0=i===1?1.1:1.28, x1=base.len-(i===1?1.95:1.33);
  function course(x:number,y:number,w:number,h:number,d:number,mat:string) {
    const tile=(a:number,b:number,c:number,e:number)=>{
      if(c>a && e>b)panel(k,base,a,b,c-a,e-b,d,mat);
    };
    if(!opening || y+h<=sillY || y>=headY)return tile(x,y,x+w,y+h);
    tile(x,y,Math.min(x+w,x0),y+h);
    tile(Math.max(x1,x),y,x+w,y+h);
    tile(Math.max(x,x0),y,Math.min(x+w,x1),sillY);
    tile(Math.max(x,x0),headY,Math.min(x+w,x1),y+h);
  }
  if(i===0){
    nameBoard(k,base);
    for(const x of [8.4])k.boxF(base,x,4.18,.79,.73,-.08,.036,cast);
  }
  if(i===2){
    // TVO lower east shoulder below the scored panel field.
    for(let j=0;j<3;j++)k.boxF(base,base.len-6.55+j*1.05,.09,1.036,.84,.14,.94,j===1?'paint:#425533':'paint:#556738');
  }
  if(opening){
    // Outer arris to inner glass. The City shell remains behind the recess.
    const w=x1-x0,h=headY-sillY,n=i===1?4:5;
    panel(k,base,x0,sillY,w,h,-.258,glass);
    for(const x of [x0,x1-.11])k.boxF(base,x,sillY,.11,h,-.28,.027,bevel);
    for(const y of [sillY,headY-.105])k.boxF(base,x0+.11,y,w-.22,.105,-.27,.03,bevel);
    for(let j=0;j<=n;j++)k.boxF(base,x0+.11+j*(w-.30)/n,sillY+.105,.08,h-.21,-.265,-.12,bronze);
    k.boxF(base,x0+.11,headY-.77,w-.22,.074,-.25,-.09,bronze);
    for(let j=0;j<4;j++)k.boxF(base,x0-.41+j*(w+.28)/4,headY+.045,(w+.28)/4-.03,.64,-.03,.234,cast);
    if(i===3){
      // Clipped shrubs against the wall only. Rack and street tree zone stays free.
      for(const [x,width,height] of [[.26,1.38,.83],[5.9,1.32,.78],[7.31,1.18,.93]]){
        k.boxF(base,x,.12,width,height*.76,.19,.93,'paint:#425533');
        k.boxF(base,x+.065,.12+height*.76,width-.13,height*.24,.25,.87,'paint:#556738');
      }
    }
  }
  course(0,-.025,base.len,pedestalTop+.025,0,seam);
  for(let col=0;col<bays;col++) {
    const pitch=base.len/bays;
    for(let row=0;row<tiers;row++) {
      const rise=(pedestalTop-.09)/tiers, x=col*pitch+.014, y=.09+row*rise+.014;
      // Paired horizontal joints on the smooth panels are legible in the
      // St George winter oblique. The narrow strip shares the panel plane.
      course(x,y,pitch-.028,.12,.026,cast);
      course(x,y+.146,pitch-.028,rise-.174,.026,cast);
    }
  }
  // The short recessed course immediately under the cant is particularly
  // distinct in Mutovkin's frontal view, above the vine-covered pedestal.
  const recessed=edge(k,offsetCorner(i,.295),offsetCorner(i+1,.295));
  panel(k,recessed,0,pedestalTop,recessed.len,foot-pedestalTop,0,ribSide);
  for(const [y,d,normal] of [[pedestalTop,.026,up],[foot,0,down]] as const){
    k.quad(k.at(recessed,0,y),k.at(recessed,recessed.len,y),
      k.at(base,base.len,y,d),k.at(base,0,y,d),bevel,normal);
  }
  // Control joint in the deep raked soffit, aligned with the precast bays.
  for(let j=1;j<bays;j++){
    const t=j/bays;
    const low=k.at(base,t*base.len,foot-.017), high=k.at(face,t*face.len,spring-.017);
    const shift=face.u.clone().multiplyScalar(.021);
    k.quad(low,low.clone().add(shift),high.clone().add(shift),high, seam,face.n);
  }
  panel(k,face,0,spring,face.len,sill-spring,0,cast);
  panel(k,face,0,lintel,face.len,parapet-lintel,0,cast);
  panel(k,face,0,lintel+.56,face.len,.026,.019,seam);
  panel(k,face,0,parapet-.19,face.len,.11,.025,bevel);
  const [p,q]=corners(face,parapet);
  const [r,s]=corners(shell,parapet-.055);
  k.quad(p,q,s,r,cast,up);
  // Return the exposed lid to its City roof, above the generic shell height.
  const [rb,sb]=corners(shell,24.14);
  k.quad(r,s,sb,rb,bevel,face.n.clone().negate());
  // Close both terminal cuts back into the original City wall. Adjacent
  // authored facets already meet at the exact same base and crown miters.
  if(i===0 || i===rim.length-2){
    // Stop the shadow joint just shy of the terminal mitre.
    k.boxF(base,i===0?0:base.len-.19,17.87,.19,.26,-.122,-.012,ribSide);
    const end=i!==0, atEnd=(f:Frame,y:number)=>k.at(f,end?f.len:0,y);
    k.face([atEnd(shell,.09),atEnd(base,.09),atEnd(base,foot),atEnd(face,spring),
      atEnd(face,parapet),atEnd(shell,parapet-.055)],bevel,
      face.u.clone().multiplyScalar(end?1:-1));
  }

  function ribbed(x:number,w:number) {
    const count=Math.max(1,Math.round(w/.145)), pitch=w/count;
    for(let j=0;j<count;j++){
      const left=x+j*pitch;
      for(const [u,v,du,dv,mat] of [
        [0,.26,-.080,-.021,ribSide],[.26,.64,-.021,-.021,aggregate],[.64,1,-.021,-.080,aggregate],
      ] as const){
        k.quad(k.at(face,left+pitch*u,sill,du),k.at(face,left+pitch*v,sill,dv),
          k.at(face,left+pitch*v,lintel,dv),k.at(face,left+pitch*u,lintel,du),mat,face.n);
      }
    }
  }
  // Mutovkin shows five unequal slit intervals on either side of the tower.
  // Omit the hidden central span of folded aggregate behind the tower.
  function screen(begin:number,end:number,slots:number[]) {
    let start=begin;
    for(const at of slots){
      const x=begin+(end-begin)*at, width=.32;
      ribbed(start,x-start);
      panel(k,face,x,sill,width,lintel-sill,-.11,glass);
      for(const jamb of [x,x+width]){
        k.quad(k.at(face,jamb,sill,-.114),k.at(face,jamb,lintel,-.114),
          k.at(face,jamb,lintel,-.020),k.at(face,jamb,sill,-.020),bronze);
      }
      start=x+width;
    }
    ribbed(start,end-start);
  }
  // An oblique ray through a deep flute or past the shaft meets the wall.
  panel(k,face,0,sill,face.len,lintel-sill,-.145,ribSide);
  if(i===2){
    screen(0,face.len*.425,[.11,.17,.37,.55,.79]);
    screen(face.len*.579,face.len,[.14,.34,.43,.65,.82]);
  }else screen(0,face.len,i===0?[.24,.61]:[.14,.37,.61,.83]);

  // Narrow continuous reveals along the aggregate's sill and head.
  for(const y of [sill,lintel]){
    k.quad(k.at(face,0,y,-.145),k.at(face,face.len,y,-.145),
      k.at(face,face.len,y),k.at(face,0,y),bevel,y===sill?up:down);
  }
}

// A row can terminate on the sloping underside of the high hood. Clip each
// horizontal course to the diagonal before forming its recessed bed joint.
function boardForm(k:Kit,f:Frame,bottomA:number,bottomB:number,top:number) {
  const bottom=(x:number)=>bottomA+(bottomB-bottomA)*x/f.len;
  const pitch=.61;
  function band(low:number,high:number,z0:number,z1:number,mat:string){
    if(high<=low)return;
    const ring:V2[]=[[0,low],[f.len,low],[f.len,high],[0,high]], clipped:V2[]=[];
    for(let j=0;j<4;j++){
      const a=ring[j],b=ring[(j+1)%4],da=a[1]-bottom(a[0]),db=b[1]-bottom(b[0]);
      if(da>=0)clipped.push(a);
      if((da>0&&db<0)||(da<0&&db>0))clipped.push(between(a,b,da/(da-db)));
    }
    if(clipped.length<3)return;
    const pts=clipped.map(([x,y])=>k.at(f,x,y,z0+(z1-z0)*(y-low)/(high-low)));
    k.face(pts,mat,f.n);
    if(z0===0 && z1===0)return;
    // The bed joint cuts into the wall. Return its little ends to the
    // nominal shell on exposed arrises, including the hood's diagonal.
    for(let i=0;i<clipped.length;i++){
      const j=(i+1)%clipped.length, [x,y]=clipped[i], [xx,yy]=clipped[j];
      const onSlope=Math.abs(y-bottom(x))<1e-7 && Math.abs(yy-bottom(xx))<1e-7;
      const onTop=y===top && yy===top;
      const onEnd=x===xx && (x===0 || x===f.len);
      if(onSlope || onTop || onEnd){
        const normal=onEnd?f.u.clone().multiplyScalar(x===0?-1:1):new Vector3(0,onTop?1:-1,0);
        k.quad(k.at(f,x,y),k.at(f,xx,yy),pts[j],pts[i],bevel,normal);
      }
    }
  }
  for(let row=Math.floor(Math.min(bottomA,bottomB)/pitch);row*pitch<top;row++){
    const y=row*pitch;
    band(y,Math.min(y+.018,top),0,-.028,bevel);
    band(y+.018,Math.min(y+.036,top),-.028,0,bevel);
    band(y+.036,Math.min(y+pitch,top),0,0,cast);
  }
}

function stairTower(k:Kit) {
  // City 1027 supplies the arrises. The stepped shaft continues behind the
  // two extended cheeks of the crown. Their tips frame a deep central slot.
  const shaft:V2[]=[[657.63,815.88],[658.94,817.00],[659.01,817.47],
    [662.51,819.51],[665.47,817.73],[665.48,813.83],[665.21,813.40],[665.24,811.63]];
  const shaftTop=36.65, top=44.35, low=34.90, tip=37.47;
  for(let i=0;i<shaft.length-1;i++)boardForm(k,edge(k,shaft[i],shaft[i+1]),.1,.1,shaftTop);
  const up=new Vector3(0,1,0), down=new Vector3(0,-1,0);
  k.face(shaft.map(([x,z])=>new Vector3(x,shaftTop,z)),bevel,up);
  const backL:V2=[658.70,818.25], backR:V2=[666.77,813.43];
  const slot=edge(k,capLeft,capRight), w=slot.len, jamb=.22, recess=-2.65;
  const shadow='concrete:#454039';
  const rearA=new Vector3(backL[0],0,backL[1]).sub(slot.o);
  const rearB=new Vector3(backR[0],0,backR[1]).sub(slot.o);
  function rearAt(x:number,y:number){
    const t=(x-rearA.dot(slot.u))/(rearB.dot(slot.u)-rearA.dot(slot.u));
    return k.at(slot,x,y,rearA.dot(slot.n)*(1-t)+rearB.dot(slot.n)*t);
  }
  for(const [rear,toe,left] of [[backL,capLeft,true],[backR,capRight,false]] as const){
    const outer=left?edge(k,rear,toe):edge(k,toe,rear);
    boardForm(k,outer,left?low:tip,left?tip:low,top);
    const heel=new Vector3(rear[0],low,rear[1]), nose=new Vector3(toe[0],tip,toe[1]);
    const x=left?jamb:w-jamb;
    const innerHeel=rearAt(x,low), innerNose=k.at(slot,x,tip);
    const atTop=(v:Vector3)=>v.clone().setY(top);
    k.quad(heel,nose,innerNose,innerHeel,bevel,down);
    k.quad(innerNose,innerHeel,atTop(innerHeel),atTop(innerNose),shadow,
      slot.u.clone().multiplyScalar(left?1:-1));
    k.quad(heel,innerHeel,atTop(innerHeel),atTop(heel),bevel,slot.n.clone().negate());
    k.quad(nose,innerNose,atTop(innerNose),atTop(nose),cast,slot.n);
  }
  // Mutovkin resolves a dark head and a narrow opening just above the
  // shaft sill. Leave that lower part open between the deep concrete jambs.
  const aperture=w-2*jamb;
  panel(k,slot,jamb,top-.38,aperture,.38,0,cast);
  k.quad(k.at(slot,jamb,top-.38),k.at(slot,w-jamb,top-.38),
    rearAt(w-jamb,top-.38),rearAt(jamb,top-.38),shadow,down);
  panel(k,slot,jamb,40.15,aperture,top-40.15,recess,shadow);
  k.quad(k.at(slot,jamb,40.15,recess),k.at(slot,w-jamb,40.15,recess),
    rearAt(w-jamb,40.15),rearAt(jamb,40.15),shadow,down);
  k.quad(rearAt(jamb,40.15),rearAt(w-jamb,40.15),rearAt(w-jamb,top),
    rearAt(jamb,top),bevel,slot.n.clone().negate());
  for(const y of [40.15,41.45,42.76])panel(k,slot,jamb,y,aperture,.12,recess+.035,bevel);
  k.face([backL,capLeft,capRight,backR].map(([x,z])=>new Vector3(x,top,z)),cast,up);
}

function glazedLink(k:Kit) {
  // Public southwest face at the interface with unnamed City part 1035.
  // This strip is seen through the gap between the Fisher and Robarts piers.
  const f=edge(k,bridgeStart,bridgeEnd),lo=14.1,hi=23.45;
  const d=1.14, back=-2.65, down=new Vector3(0,-1,0), up=new Vector3(0,1,0);
  const sill=16.88, head=20.96;
  panel(k,f,0,lo,f.len,sill-lo,d,cast);
  panel(k,f,0,head,f.len,hi-head,d,cast);
  panel(k,f,0,sill,f.len,head-sill,d-.23,glass);
  panel(k,f,0,head-1.04,f.len,.12,d-.12,bronze);
  panel(k,f,0,lo+.46,f.len,.055,d+.018,seam);
  panel(k,f,0,hi-.64,f.len,.64,d+.018,ribSide);
  for(let j=1;j<12;j++)panel(k,f,f.len*j/12-.055,sill,.11,head-sill,d-.085,bronze);
  // Deck over the Harbord stair landing. Its soffit extends continuously
  // behind the recessed glass to the shell, with the walking space below.
  for(const [y,inside,normal] of [[lo,back,down],[sill,d-.23,up],
    [head,d-.23,down],[hi,back,up]] as const){
    k.quad(k.at(f,0,y,d),k.at(f,f.len,y,d),k.at(f,f.len,y,inside),k.at(f,0,y,inside),bevel,normal);
  }
  for(const x of [0,f.len]){
    k.face([[lo,d],[lo,back],[hi,back],[hi,d],[head,d],[head,d-.23],
      [sill,d-.23],[sill,d]].map(([y,z])=>k.at(f,x,y,z)),cast,
      f.u.clone().multiplyScalar(x===0?-1:1));
  }
  k.quad(k.at(f,0,lo,back),k.at(f,f.len,lo,back),k.at(f,f.len,hi,back),
    k.at(f,0,hi,back),bevel,f.n.clone().negate());
}

function nameBoard(k:Kit,f:Frame) {
  const alphabet:Record<string,string>={
    F:'74744',I:'72227',S:'74717',H:'55755',E:'74747',R:'65655',A:'25755',
    B:'65656',O:'75557',K:'55655',L:'44447',Y:'55222',
  };
  const title='FISHER RARE BOOK LIBRARY', unit=.076;
  for(let i=0;i<title.length;i++){
    const glyph=alphabet[title[i]];
    if(!glyph)continue;
    for(let j=0;j<5;j++)for(let c=0;c<3;c++){
      if(+glyph[j]&(4>>c))panel(k,f,1.63+(i*4+c)*unit,6.63-j*.087,unit,.087,.061,'paint:#211f1c');
    }
  }
}
// Around the two end folds. Return the hood all the way to the inner shaft.
function endWall(k:Kit,east:boolean) {
  const i=east?4:0, inner:V2=east?[666.92,790.74]:[641.14,805.48];
  const f=edge(k,...(east?[offsetCorner(i,.4),inner]:[inner,offsetCorner(i,.4)]) as [V2,V2]);
  const at=(x:number,y:number,d:number)=>k.at(f,x,y,d);
  const high=offsetCorner(i,1.8), outer=new Vector3(high[0],20.79,high[1]);
  const end=east?f.len:0, corner=east?0:f.len;
  const other=at(end,20.79,1.35);
  k.quad(at(corner,18.12,0),at(end,18.12,0),other,outer,bevel,new Vector3(0,-1,0));
  k.quad(outer,other,other.clone().setY(27.26),outer.clone().setY(27.26),cast,f.n);
  k.quad(outer.clone().setY(27.26),other.clone().setY(27.26),at(end,27.26,-.65),at(corner,27.26,-.65),bevel,new Vector3(0,1,0));
  k.face([at(end,0,0),at(end,18.12,0),other,other.clone().setY(27.26),at(end,27.26,-.65),at(end,0,-.65)],bevel,f.u.clone().multiplyScalar(east?1:-1));
  panel(k,f,0,-.04,f.len,18.16,0,cast);
  for(let y=.68;y<4.88;y+=.72)panel(k,f,0,y,f.len,.024,.016,seam);
  for(let y=5.12;y<18;y+=3.2){
    panel(k,f,0,y,f.len,.04,.022,seam);
    panel(k,f,0,y+.14,f.len,.022,.022,seam);
  }
  if(!east)return;
  // Manchester close view shows paired lights and narrow flutes on the fold.
  const upper=edge(k,high,[other.x,other.z]), pitch=upper.len/62;
  panel(k,upper,0,21.78,upper.len,4,.043,ribSide);
  for(let j=0;j<62;j++){
    const slot=[6,7,9,10,20,21,35,36,38,39,52,53].includes(j);
    if(slot)panel(k,upper,j*pitch,21.78,pitch,4,.063,glass);
    else k.boxF(upper,j*pitch,21.78,pitch*.79,4,.026,.128,aggregate);
  }
  for(const x of [f.len/3,2*f.len/3])panel(k,f,x,5.3,.026,12.6,.018,seam);
  k.boxF(f,.02,4.93,f.len-.04,.17,-.04,.135,bevel);
  for(const x of [1.15,3.56,5.97,8.38])k.boxF(f,x,4.11,.81,.77,-.08,.58,cast);
  nameBoard(k,f);
}
function junction(k:Kit) {
  // Stock Robarts entrance ends at 11.60. Keep the walking strip to 10.75 clear.
  const w=edge(k,bridgeStart,bridgeEnd);
  const concrete='concrete:#beb7a8', dark='paint:#292b2e';
  k.boxF(w,11.63,-.02,w.len-11.63,14.12,-.56,.69,concrete);
  k.boxF(w,11.54,.02,.23,14,-.05,.93,bevel);
  for(let y=.65;y<14;y+=.63)panel(k,w,11.78,y,w.len-11.79,.028,.712,seam);
  // Fisher shoulder edges registered to parts 1026 and 1036.
  function scored(a:V2,b:V2,top:number,depth:number) {
    const f=edge(k,a,b);
    k.boxF(f,-.062,-.03,f.len+.124,top,-.36,depth,concrete);
    for(let y=.64;y<top-.1;y+=.63)panel(k,f,0,y,f.len,.029,depth+.019,seam);
    return f;
  }
  scored([646.74,794.2],[647.16,796.54],23,.39);
  scored([647.18,796.66],[645.11,797.7],23.08,.42);
  scored([645.11,797.7],[645.12,801.8],23.18,.47);
  scored([645.12,801.8],[641.53,803.84],23.26,.39);
  scored([641.53,803.84],[641.44,805.76],23.32,.42);
  // East lobby and reading room. Aperture field stops short of the Robarts fin.
  const e=edge(k,[652.55,792.08],[654.42,776.92]);
  const box=(x:number,y:number,width:number,height:number,d0:number,d1:number,m:string)=>
    k.boxF(e,x,y,width,height,d0,d1,m);
  box(0,-.04,e.len,5.18,-3.1,.18,bevel);
  box(0,5.12,e.len,18.19,-3.19,.12,'glass:#425463');
  for(const [y,h] of [[13.66,3.22],[20.96,2.49]]){
    box(-.06,y,e.len+.12,h,-3.22,1.26,concrete);
    for(const t of [.37,h-.54])panel(k,e,0,y+t,e.len,.044,1.284,seam);
  }
  for(const x of [0,e.len-.38])box(x,5.1,.38,18.37,-.12,1.32,cast);
  for(const [y,h] of [[5.13,8.55],[16.86,4.12]]){
    for(let j=1;j<12;j++)box(e.len*j/12-.053,y,.106,h,.09,.35,dark);
    for(const t of [h-.94,h*.34])box(.38,y+t,e.len-.76,.085,.13,.30,dark);
  }
  for(let j=0;j<11;j++){
    const x=.55+j*1.29;
    k.face([k.at(e,x,13.635,.47),k.at(e,x+1.21,13.635,.47),k.at(e,x+.605,13.635,1.16)],ribSide,new Vector3(0,-1,0));
  }
  const entry=e.len*.47;
  box(entry-2,7.83,4,.22,.18,1.49,dark);
  for(const x of [entry-1.95,entry-.91,entry+.91,entry+1.88])box(x,5.125,.074,2.71,.19,.72,dark);
  for(let j=0;j<8;j++){
    const a=j*Math.PI/8,b=a+Math.PI/8;
    const point=(t:number,y:number)=>k.at(e,entry+.91*Math.cos(t),y,.48+.91*Math.sin(t));
    k.quad(point(a,5.14),point(b,5.14),point(b,7.83),point(a,7.83),j===3||j===4?glass:'glass:#516270',e.n);
    for(const y of [5.15,7.69])k.quad(point(a,y).addScaledVector(e.n,.02),point(b,y).addScaledVector(e.n,.02),point(b,y+.13).addScaledVector(e.n,.02),point(a,y+.13).addScaledVector(e.n,.02),dark,e.n);
  }
  scored([666.73,791.68],[663.98,792.79],25.68,1.02);
  scored([663.98,792.79],[662.99,791.72],25.56,.84);
  const door=scored([662.99,791.72],[659.09,794.05],25.42,.47);
  k.boxF(door,1.72,5.12,1.27,2.45,.41,.59,'paint:#24262a');
  scored([659.09,794.05],[655.58,791.87],25.32,.48);
  scored([655.58,791.87],[652.37,791.66],23.65,.62);
}
// Optional integration component. Do not invoke in build until paths 709/711
// have matching walk heights and perimeter collision.
export function fisherEastWalk(k:Kit) {
  const f=k.edge(672.6,791.8,662.5,785.8,[-.51,.86]);
  const rail='paint:#292b2e', wall='concrete:#b7ae9f';
  const half=2.02, count=30, tread=(f.len-1.32)/count;
  const high=(i:number)=>.075+5.05*i/count;
  const run=(i:number)=>i*tread+(i>=15?1.32:0);
  for(let i=0;i<count;i++){
    const a=run(i),b=run(i+1);
    k.boxF(f,a,.026,b-a,high(i+1)-.026,-half,half,wall);
  }
  for(const d of [-1.94,0,1.94]){
    for(const [a,b,y,z] of [[0,15*tread,high(1),high(15)],[15*tread,run(15),high(15),high(15)],[run(15),f.len,high(16),high(30)]]){
      for(const t of [-.034,.034]){
        k.quad(k.at(f,a,y+.9,d+t),k.at(f,b,z+.9,d+t),k.at(f,b,z+.97,d+t),k.at(f,a,y+.97,d+t),rail,f.n.clone().multiplyScalar(t));
        k.quad(k.at(f,a,y+.935+t,d-.034),k.at(f,b,z+.935+t,d-.034),k.at(f,b,z+.935+t,d+.034),k.at(f,a,y+.935+t,d+.034),rail,new Vector3(0,t,0));
      }
      for(const h of [.035,.5,.965])k.boxF(f,a+h*(b-a),y+h*(z-y)-.14,.05,1.09,d-.025,d+.025,rail);
    }
  }
  const p=(d:number):V2=>{const v=k.at(f,f.len,0,d);return [v.x,v.z];};
  const land:V2[]=[p(-half),p(half),[653.9,787.1],[654.25,781.65]];
  k.prismOut(land,4.65,5.125,wall,wall);
  k.face(land.map(([x,z])=>new Vector3(x,4.65,z)),bevel,new Vector3(0,-1,0));
  for(const [i,j] of [[1,2],[0,3]]){
    const g=edge(k,land[i],land[j]);
    k.boxF(g,0,5.125,g.len,1.03,-.15,.15,wall);
  }
}


const model:BuildingModel={
  name:'Thomas Fisher Rare Book Library',overlay:true,
  views:[
    {label:'Fisher pavilion and stair tower from southeast, August 2001',cam:[697.784,1.65,880.123],look:[683.174,10.416,853.921],fov:41.638,imageSize:[1280,960],ref:refs+'southeast-mutovkin.jpg'},
    {label:'Fisher pavilion, St George oblique, January 2026',cam:[689.081,1.65,811.109],look:[663.441,33.271,795.535],fov:100.883,imageSize:[1280,524],ref:refs+'east-lunchcase.jpg'},
    {label:'Fisher pavilion and glazed link from Harbord, January 2026',cam:[632.193,1.65,856.279],look:[635.779,15.173,826.494],fov:104.346,imageSize:[1280,524],ref:refs+'harbord-winter-lunchcase.jpg'},
    {label:'Pedestrian check beneath the stair tower hood',cam:[668.4,1.65,828.2],look:[664.4,37.5,819.5],fov:78,imageSize:[960,720]},
    {label:'Pedestrian check beneath the east pavilion overhang',cam:[676.2,1.65,802.3],look:[675.9,19.4,803.0],fov:78,imageSize:[960,720]},
    {label:'Pedestrian check of the enclosed link from the upper Harbord landing',cam:[637.63,6.775,793.8],look:[638.53,14.1,790.86],fov:78,imageSize:[960,720]},
    {"label":"St George May","cam":[702.77,1.85,805.39],"look":[690.35,4.1,789.7],"fov":83,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/thomas-fisher-rare-book-library/builder-review/ref2.jpg"},
    {"label":"TVO southeast","cam":[695.2,1.65,841.2],"look":[669,22.1,798],"fov":68,"imageSize":[760,506],"ref":"../map-pipeline/reference/photos/thomas-fisher-rare-book-library/builder-review/ref3.jpg"},
    {"label":"East sign","cam":[670.4,6.78,781.3],"look":[665,8.56,796],"fov":100,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/thomas-fisher-rare-book-library/builder-review/ref4.jpg"},
    {"label":"Upper entrance","cam":[668.3,6.78,782.5],"look":[654.2,8,791.4],"fov":102,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/thomas-fisher-rare-book-library/builder-review/ref5.jpg"},
    {"label":"Archives stair","cam":[705,2.25,802],"look":[675,11.7,798],"fov":82,"imageSize":[760,542],"ref":"../map-pipeline/reference/photos/thomas-fisher-rare-book-library/builder-review/ref6.jpg"},
    {"label":"East bridge","cam":[678,1.6,777.5],"look":[666,13.95,790.5],"fov":81,"imageSize":[600,400],"ref":"../map-pipeline/reference/photos/thomas-fisher-rare-book-library/builder-review/ref7.jpg"},
    {"label":"Stair blocks","cam":[673.6,3.24,789.7],"look":[668.7,5.79,793.1],"fov":75,"imageSize":[570,570],"ref":"../map-pipeline/reference/photos/thomas-fisher-rare-book-library/builder-review/ref8.jpg"},
    {"label":"West stair","cam":[635.2,1.7,824.6],"look":[642.3,4,805.9],"fov":90,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/thomas-fisher-rare-book-library/builder-review/ref10.jpg"},
    {"label":"Low 0","cam":[689,1.18,786],"look":[673,4.05,800],"fov":84,"imageSize":[760,490]},
    {"label":"Low 1","cam":[685,1.18,820],"look":[671,4.05,804],"fov":84,"imageSize":[760,490]},
    {"label":"Low 2","cam":[673,6.79,784],"look":[666,8.75,792],"fov":84,"imageSize":[760,490]},
    {"label":"Low 3","cam":[659,6.79,783],"look":[654,13.2,793],"fov":84,"imageSize":[760,490]},
    {"label":"Low 4","cam":[636,3.5,814],"look":[640,3.4,813],"fov":84,"imageSize":[760,490]},
    {"label":"Low 5","cam":[642,1.18,829],"look":[639,3,814],"fov":84,"imageSize":[760,490]},
    {"label":"Low 6","cam":[632,6.79,798],"look":[641,8.75,790],"fov":84,"imageSize":[760,490]},
    {"label":"Low 7","cam":[641,6.78,797],"look":[646,13.2,794],"fov":84,"imageSize":[760,490]},
    {"label":"Low 8","cam":[655,1.18,831],"look":[659,4.05,814],"fov":84,"imageSize":[760,490]},
    {"label":"Low 9","cam":[681,1.18,806],"look":[675,4.05,801],"fov":84,"imageSize":[760,490]},
    {"label":"Low 10","cam":[662,6.79,785],"look":[663,13.2,791],"fov":84,"imageSize":[760,490]},
    {"label":"Low 11","cam":[637,6.79,794],"look":[645,13.2,793],"fov":84,"imageSize":[760,490]},
    {"label":"Low 12","cam":[633,1.18,830],"look":[639,4.05,808],"fov":84,"imageSize":[760,490]},
    {"label":"Low 13","cam":[674,6.79,780],"look":[658,8.75,788],"fov":84,"imageSize":[760,490]},
  ],
  facades:[
    {label:'Harbord pavilion bevel',a:rim[1],b:rim[2],photos:2},
    {label:'Southeast pavilion west of tower',a:rim[2],b:frontLeft,photos:2},
    {label:'Southeast pavilion east of tower',a:frontRight,b:rim[3],photos:2},
    {label:'St George pavilion bevel',a:rim[3],b:rim[4],photos:2},
    {label:'Stair tower, southeast cap and recess',a:[662.99,818.77],b:[664.81,817.64],photos:3},
    {label:'Southwest glazed link face',a:bridgeStart,b:bridgeEnd,photos:2},
    {label:'West stair inset',a:rim[1],b:rim[2],photos:2},
    {label:'East stair name wall',a:rim[4],b:[666.73,791.68],photos:3},
    {label:'East entrance and reading room',a:[652.55,792.08],b:[654.42,776.92],photos:3},
  ],
  build(k){
    for(let i=0;i<rim.length-1;i++)pavilionSide(k,i);
    stairTower(k);
    glazedLink(k);
    endWall(k,true);endWall(k,false);junction(k);
  },
};
export default model;
