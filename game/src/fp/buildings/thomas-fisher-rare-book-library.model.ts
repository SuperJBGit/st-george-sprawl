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
  panel(k,base,0,.09,base.len,pedestalTop-.09,0,seam);
  for(let col=0;col<bays;col++) {
    const pitch=base.len/bays;
    for(let row=0;row<tiers;row++) {
      const rise=(pedestalTop-.09)/tiers, x=col*pitch+.014, y=.09+row*rise+.014;
      // Paired horizontal joints on the smooth panels are legible in the
      // St George winter oblique. The narrow strip shares the panel plane.
      panel(k,base,x,y,pitch-.028,.12,.026,cast);
      panel(k,base,x,y+.146,pitch-.028,rise-.174,.026,cast);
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

const model:BuildingModel={
  name:'Thomas Fisher Rare Book Library',overlay:true,
  views:[
    {label:'Fisher pavilion and stair tower from southeast, August 2001',cam:[697.784,1.65,880.123],look:[683.174,10.416,853.921],fov:41.638,imageSize:[1280,960],ref:refs+'southeast-mutovkin.jpg'},
    {label:'Fisher pavilion, St George oblique, January 2026',cam:[689.081,1.65,811.109],look:[663.441,33.271,795.535],fov:100.883,imageSize:[1280,524],ref:refs+'east-lunchcase.jpg'},
    {label:'Fisher pavilion and glazed link from Harbord, January 2026',cam:[632.193,1.65,856.279],look:[635.779,15.173,826.494],fov:104.346,imageSize:[1280,524],ref:refs+'harbord-winter-lunchcase.jpg'},
    {label:'Pedestrian check beneath the stair tower hood',cam:[668.4,1.65,828.2],look:[664.4,37.5,819.5],fov:78,imageSize:[960,720]},
    {label:'Pedestrian check beneath the east pavilion overhang',cam:[676.2,1.65,802.3],look:[675.9,19.4,803.0],fov:78,imageSize:[960,720]},
    {label:'Pedestrian check of the enclosed link from the upper Harbord landing',cam:[637.63,6.775,793.8],look:[638.53,14.1,790.86],fov:78,imageSize:[960,720]},
  ],
  facades:[
    {label:'Harbord pavilion bevel',a:rim[1],b:rim[2],photos:2},
    {label:'Southeast pavilion west of tower',a:rim[2],b:frontLeft,photos:2},
    {label:'Southeast pavilion east of tower',a:frontRight,b:rim[3],photos:2},
    {label:'St George pavilion bevel',a:rim[3],b:rim[4],photos:2},
    {label:'Stair tower, southeast cap and recess',a:[662.99,818.77],b:[664.81,817.64],photos:3},
    {label:'Southwest glazed link face',a:bridgeStart,b:bridgeEnd,photos:2},
  ],
  build(k){
    for(let i=0;i<rim.length-1;i++)pavilionSide(k,i);
    stairTower(k);
    glazedLink(k);
  },
};
export default model;
