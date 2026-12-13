import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { buildRobartsCommon, commonFacades } from './robarts-common';
import { buildRobartsNorth, robartsNorthFacades, robartsNorthViews } from './robarts-north';
import { buildRobartsHarbordStair, robartsEntranceFacade } from '../robartsHarbordStair';

// The 61.69 m stack polygon and the 59.76 m southwest cap in City 3D Massing 2025.
// Local t follows the bevel from the Huron side to the Harbord side. Depth increases southwest.
const WEST: V2 = [598.26,795.58], EAST: V2 = [604.02,798.95];
const CAP_W: V2 = [597.78,800.12], CAP_E: V2 = [600.07,801.50];
const WEST_START: V2 = [595.84,786.80], WEST_END: V2 = [595.73,771.52];
const SOUTH_START: V2 = [612.74,796.75], SOUTH_END: V2 = [625.80,789.02];
const EAST_SOUTH: V2 = [677.28,756.70], EAST_TIP: V2 = [683.22,753.31];
const EAST_START: V2 = [671.03,764.29], EAST_END: V2 = [657.46,770.29];
const CENTRE_W: V2 = [631.36,785.87], CENTRE_E: V2 = [653.11,773.43];
const CENTRE_W_LIMIT: V2 = [638.00,782.07], CENTRE_E_LIMIT: V2 = [649.50,775.49];
const CAST='concrete:#d0c4af', AGG='concrete:#a69f90', JOINT='paint:#696153';
const GLASS='glass:#293442', METAL='metal:#444944', SOFFIT='concrete:#a99b83';
const LOWER_GLASS='glass:#39423e';

function panel(k: Kit,f: Frame,t: number,y: number,w: number,h: number,d: number,mat: string) {
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}

// Straight formwork joints on the light concrete piers, independent of the flutes.
function courses(k: Kit,f: Frame,t: number,width: number,lo: number,hi: number,depth: number) {
  const count=Math.max(1,Math.round((hi-lo)/.70)), step=(hi-lo)/count;
  for(let i=0;i<count;i++) {
    const y=lo+i*step;
    panel(k,f,t,y,width,step-.027,depth,CAST);
    panel(k,f,t,y+step-.027,width,.027,depth-.018,JOINT);
  }
}

function glazing(k: Kit,f: Frame,t: number,w: number,lo: number,hi: number,d: number,rows: number,lights=1,
  options: {sill?: number; glass?: string}={}) {
  const sill=options.sill??lo;
  panel(k,f,t,sill,w,hi-sill,d,options.glass??GLASS);
  for(let i=1;i<rows;i++) {
    const y=lo+(hi-lo)*i/rows-.035;
    if (y>=sill) k.boxF(f,t,y,w,.07,d+.008,d+.08,METAL);
  }
  for(let i=1;i<lights;i++) k.boxF(f,t+w*i/lights-.04,sill,.08,hi-sill,d+.09,d+.14,METAL);
}

/** Repeated vertical aggregate ribs and smooth floor bands. The folded surface has
 * one valley and one crest per pitch. Only the exposed faces need triangles. */
function flutes(k: Kit,f: Frame,t: number,width: number,lo: number,hi: number,d: number,rows: number) {
  const n=Math.max(2,Math.round(width/.145)), pitch=width/n, rise=(hi-lo)/rows;
  for(let row=0;row<rows;row++) {
    const y=lo+row*rise, top=lo+(row+1)*rise-.24;
    for(let j=0;j<n;j++) {
      const x=t+j*pitch;
      for(const [a,b,da,db] of [[0,.42,0,.058],[.42,.75,.058,.058],[.75,1,.058,0]]) {
        k.quad(k.at(f,x+a*pitch,y,d+da),k.at(f,x+b*pitch,y,d+db),
          k.at(f,x+b*pitch,top,d+db),k.at(f,x+a*pitch,top,d+da),AGG,f.n);
      }
    }
    k.boxF(f,t,top,width,.24,d,d+.075,CAST);
  }
}

function faceBetween(k: Kit,a: V2,b: V2,out: V2) { return k.edge(a[0],a[1],b[0],b[1],out); }
function plan(k: Kit,f: Frame,t: number,d: number): V2 {
  const p=k.at(f,t,0,d);
  return [p.x,p.z];
}

/** Each carrel has an inclined underside and a recessed window in its smooth sill
 * block. Staggered sill heights are visible from Harbord even behind the trees. */
function carrel(k: Kit,f: Frame,t: number,w: number,sill: number,head: number,depth: number,lights: number) {
  const back=.42, cheek=.23, bottom=sill-3.35, frameTop=sill+2.6+2.8*(lights-1);
  const at=(x:number,y:number,d:number)=>k.at(f,t+x,y,d);
  // Cant the reading bay toward the prow. Its window and fluted return are both
  // visible from the axial pedestrian camera.
  const nearD=depth-.43,farD=depth+.48;
  for(const [x,d] of [[0,nearD],[w,farD]]) {
    const s=x===0?-1:1;
    const side=faceBetween(k,plan(k,f,t+x,back),plan(k,f,t+x,d),[s*f.u.x,s*f.u.z]);
    k.face([at(x,bottom,back),at(x,sill,d),at(x,frameTop,d),at(x,frameTop,back)],CAST);
    flutes(k,side,0,side.len,frameTop,head,0,Math.max(3,Math.round((head-frameTop)/3.9)));
  }
  k.quad(at(0,sill,nearD),at(w,sill,farD),at(w,bottom,back),at(0,bottom,back),SOFFIT);
  k.quad(at(0,head,back),at(w,head,back),at(w,head,farD),at(0,head,nearD),CAST);
  const edge=faceBetween(k,plan(k,f,t,nearD),plan(k,f,t+w,farD),[f.n.x,f.n.z]);
  const fw=edge.len;
  const holeLo=sill+.48,holeHi=frameTop-.36;
  k.boxF(edge,0,sill,fw,.48,-.18,0,CAST);
  k.boxF(edge,0,holeHi,fw,frameTop-holeHi,-.18,0,CAST);
  for(const x of [0,fw-cheek]) k.boxF(edge,x,holeLo,cheek,holeHi-holeLo,-.18,0,CAST);
  glazing(k,edge,cheek,fw-2*cheek,holeLo,holeHi,-.16,lights*2);
  const slit=Math.min(.31,fw*.10);
  glazing(k,edge,0,slit,frameTop,head,.03,Math.round((head-frameTop)/3.9));
  flutes(k,edge,slit,fw-slit,frameTop,head,0,Math.max(3,Math.round((head-frameTop)/3.9)));
}

// Lunchcase's January 2026 Harbord photograph (4), left of the Fisher connector.
// The five existing carrel uprights register the bays. Leaves hide the infill
// below the two western bays; the three eastern bays expose the concrete plinth.
function harbordPierFoot(k: Kit,f: Frame,t: number,w: number) {
  const shoulder=4.6, neck=7.2, spread=.24, toe=1.50, shaft=1.25, back=.42;
  courses(k,f,t-spread,w+2*spread,0,shoulder,toe);
  const at=(x:number,y:number,d:number)=>k.at(f,x,y,d);
  k.quad(at(t-spread,shoulder,toe),at(t+w+spread,shoulder,toe),
    at(t+w,neck,shaft),at(t,neck,shaft),CAST,f.n);
  for(const side of [-1,1]) {
    const x=side<0?t:t+w, foot=x+side*spread, normal=f.u.clone().multiplyScalar(side);
    k.quad(at(foot,0,back),at(foot,0,toe),at(foot,shoulder,toe),at(foot,shoulder,back),CAST,normal);
    k.quad(at(foot,shoulder,back),at(foot,shoulder,toe),at(x,neck,shaft),at(x,neck,back),CAST,normal);
  }
}

// The lip and its inclined underside are visible looking up from the path.
// End the slab at each upright so the exposed concrete faces meet edge-to-edge.
function stackSlab(k: Kit,f: Frame,t: number,w: number,lo: number,hi: number,front: number,endCap=0) {
  const back=.42, bevel=.19, down=f.n.clone().set(0,-1,0);
  const at=(x:number,y:number,d:number)=>k.at(f,x,y,d);
  courses(k,f,t,w,lo+bevel,hi,front);
  k.quad(at(t,lo,back),at(t+w,lo,back),at(t+w,lo+bevel,front),at(t,lo+bevel,front),SOFFIT,down);
  k.quad(at(t,hi,front),at(t+w,hi,front),at(t+w,hi,back),at(t,hi,back),CAST,down.clone().negate());
  if (endCap) {
    const x=endCap<0?t:t+w;
    k.quad(at(x,lo,back),at(x,lo+bevel,front),at(x,hi,front),at(x,hi,back),CAST,f.u.clone().multiplyScalar(endCap));
  }
}

// A coursed strip with two real returns. The lower face remains open at grade.
function stackUpright(k: Kit,f: Frame,t: number,w: number,lo: number,hi: number,back: number,front: number,
  returns: 'both'|'left'|'right'|'none'='both') {
  courses(k,f,t,w,lo,hi,front);
  for (const x of [t,t+w]) {
    if (returns!=='both' && returns!==(x===t?'left':'right')) continue;
    k.quad(k.at(f,x,lo,back),k.at(f,x,lo,front),k.at(f,x,hi,front),k.at(f,x,hi,back),
      CAST,f.u.clone().multiplyScalar(x===t?-1:1));
  }
  k.quad(k.at(f,t,hi,back),k.at(f,t+w,hi,back),k.at(f,t+w,hi,front),k.at(f,t,hi,front),CAST,f.n.clone().set(0,1,0));
}

// Lunchcase (5) sees straight through a sliver of the east corner, with an
// exposed soffit behind the deep beam. The City extrusion bounds recess depth.
function eastProwBase(k: Kit) {
  const f=faceBetween(k,EAST_SOUTH,EAST_TIP,[.50,.86]), back=.44, front=1.24;
  const left=f.len*.26, right=f.len*.71, opening=right-left;
  stackUpright(k,f,0,left,0,32.1,back,front);
  stackUpright(k,f,right,f.len-right-.29,0,4.34,back,front);
  stackUpright(k,f,right,f.len-right,4.34,32.1,back,front);
  stackSlab(k,f,left,opening,16.35,18.0,front);
  stackSlab(k,f,left,opening,24.55,26.05,front);
  stackSlab(k,f,left,opening,30.6,32.1,front);
  glazing(k,f,left,opening,26.05,30.6,back,2,1,{glass:LOWER_GLASS});
  // The opaque shell sits directly behind the surveyed edge. The bounded
  // recess takes a dark rear plane; its unobserved lower infill stays on the shell.
  panel(k,f,left,18,opening,24.55-18,back,'paint:#252b2b');
  for (const [a,b] of [[left+.10,right-.10],[right-.10,left+.10]]) {
    const y=a<b?24.43:24.37;
    k.quad(k.at(f,a-.055,y,front-.07),k.at(f,a+.055,y,front-.07),
      k.at(f,b+.055,y,back+.04),k.at(f,b-.055,y,back+.04),METAL,f.n.clone().set(0,-1,0));
  }
}

function harbordPlinth(k: Kit,f: Frame) {
  const face=.86, glass=.43, top=7.45;
  // Two rectangular lights can be separated from trunks in the winter frame
  // near (448,472) and (505,472) of 1280 x 524. Heights/depths are photo estimates.
  const holes=[[4.68,5.82],[12.48,13.60]];
  const sill=1.98, head=4.05;
  courses(k,f,0,f.len,0,sill,face);
  courses(k,f,0,f.len,head,top,face);
  let start=0;
  const up=f.n.clone().set(0,1,0);
  const at=(x:number,y:number,d:number)=>k.at(f,x,y,d);
  k.quad(at(0,top,glass),at(f.len,top,glass),at(f.len,top,face),at(0,top,face),CAST,up);
  for (const x of [0,f.len]) {
    k.quad(at(x,0,glass),at(x,0,face),at(x,top,face),at(x,top,glass),CAST,f.u.clone().multiplyScalar(x===0?-1:1));
  }
  for(const [left,right] of holes) {
    courses(k,f,start,left-start,sill,head,face);
    for(const x of [left,right]) {
      k.quad(at(x,sill,face),at(x,sill,glass),at(x,head,glass),at(x,head,face),
        SOFFIT,f.u.clone().multiplyScalar(x===left?1:-1));
    }
    for(const y of [sill,head]) {
      k.quad(at(left,y,face),at(right,y,face),at(right,y,glass),at(left,y,glass),
        SOFFIT,up.clone().multiplyScalar(y===sill?1:-1));
    }
    panel(k,f,left,sill,right-left,head-sill,glass,LOWER_GLASS);
    start=right;
  }
  courses(k,f,start,f.len-start,sill,head,face);
}

function wing(k: Kit,a: V2,b: V2,out: V2,boxes: number,near: boolean,base: 'straight'|'harbord'|'east'='straight') {
  const f=faceBetween(k,a,b,out),cell=f.len/boxes,top=61.72;
  const bottom=13.90;
  const slot=cell*(near?.20:.21), pier=cell*.19;
  const harbordBase=base==='harbord', eastBase=base==='east';
  const upperGlass=harbordBase?15.55:eastBase?18.0:bottom;
  if (harbordBase || eastBase) {
    if (harbordBase && !near) harbordPlinth(k,f);
    // Lower window ribbons sit between the floor edges; only the clearer
    // eastern run supports the small basement lights below them.
    for(let i=0;i<=boxes;i++) {
      const t=i===0?0:(i-1)*cell+slot+pier;
      const end=i===boxes?f.len:i*cell+slot, w=end-t;
      const endCap=near&&i===0?-1:(!near||eastBase)&&i===boxes?1:0;
      if (harbordBase) {
        stackSlab(k,f,t,w,7.45,8.55,1.19,endCap);
        glazing(k,f,t,w,8.55,13.55,.42,2,w>2.5?2:1,{glass:LOWER_GLASS});
      }
      stackSlab(k,f,t,w,eastBase?16.35:13.55,upperGlass,1.25,endCap);
    }
  }
  // The upper curtains hide the original extruded wall precisely over the photographed run.
  for(let i=0;i<boxes;i++) {
    const t=i*cell, w=cell-slot-pier;
    const carrelSill=(near?32.7:25.3)-i*(near?2.1:.90);
    const glassStart=eastBase?carrelSill-3.35:upperGlass;
    glazing(k,f,t,slot,bottom,top-.70,.43,12,1,{sill:glassStart});
    // The plain pier reaches the outer face of the carrels. Keeping its whole
    // depth at the back of the recess hides it in the pedestrian view.
    const pierHead=top-.60;
    const pierBase=harbordBase?7.2:0;
    if (harbordBase) harbordPierFoot(k,f,t+slot,pier);
    const bay=t+slot+pier;
    const cornerOpening=eastBase && i===0;
    if (cornerOpening) {
      // The return and the cheek share the same opening. Between its two
      // transfer bands the photographer sees past this wall to the corner.
      stackUpright(k,f,t+slot,pier,0,upperGlass,.42,1.25);
      stackUpright(k,f,t+slot,pier,glassStart,pierHead,.42,1.25);
      stackSlab(k,f,0,bay+w*.26,24.55,26.05,1.25,-1);
      stackSlab(k,f,0,bay+w*.26,glassStart-.55,glassStart,1.25,-1);
    } else {
      stackUpright(k,f,t+slot,pier,pierBase,pierHead,.42,1.25);
    }
    if (eastBase) {
      // Two openings under the hanging east carrels. The solid concrete
      // returns occupy much of the apparent glass width in the oblique.
      const jamb=w*.14, inner=cornerOpening?bay+w*.26:bay;
      if (!cornerOpening) stackUpright(k,f,t,slot,upperGlass,glassStart,.42,1.08,'none');
      stackUpright(k,f,inner,jamb,upperGlass,glassStart,.42,1.08,cornerOpening?'both':'right');
      stackUpright(k,f,bay+w-jamb,jamb,upperGlass,glassStart,.42,1.08,i===boxes-1?'both':'left');
      glazing(k,f,inner+jamb,bay+w-jamb-inner-jamb,upperGlass,glassStart,.42,2,1,{glass:LOWER_GLASS});
    }
    glazing(k,f,bay,w,bottom,top-.4,.42,12,1,{sill:glassStart});
    carrel(k,f,bay+.09,w-.18,carrelSill,top-.65,near?1.68:1.43,near?1:2);
  }
  k.boxF(f,0,top-.60,f.len,.60,.49,.77,CAST);
  if (base==='straight') k.boxF(f,0,bottom-.55,f.len,.55,.38,.71,CAST);
}

// Main corner, from the Lunchcase pedestrian photo. The raised shoulders, inclined
// hood and two glazed faces meet at one arris. The flat City cap backs the niche.
function prow(k: Kit, corner: 'southwest' | 'east') {
  const isEast=corner==='east';
  // The north module owns the other cheek of the east point. Meet its displaced
  // arris (0.50 m from its City edge) and its cap and spring heights.
  const center: V2=isEast ? [680.396,752.864] : [(CAP_W[0]+CAP_E[0])/2,(CAP_W[1]+CAP_E[1])/2];
  const f=isEast ? k.edge(...center,center[0],center[1]+1,[1,0])
    : k.edge(...center,center[0]+EAST[0]-WEST[0],center[1]+EAST[1]-WEST[1],[-.5,.86]);
  const pp=(t:number,y:number,d:number)=>k.at(f,t,y,d);
  const nose=3.05, shoulder=1.03, recess=.43, half=3.30, glassHalf=1.36;
  const peak=isEast?40:39.45, spring=isEast?35.1:33.4, back=30.85, top=isEast?60.75:61.81;
  const apex=plan(k,f,0,nose);
  for(const s of [-1,1]) {
    if (isEast && s<0) continue;
    const tip=plan(k,f,s*half,shoulder);
    const sf=faceBetween(k,apex,tip,[f.n.x,f.n.z]);
    const foot=(t:number)=>peak+(spring-peak)*t/sf.len;
    const p=(t:number,y:number,d=0)=>k.at(sf,t,y,d);
    // Sloping sill under the dark corner strip and aggregate panel.
    k.quad(p(0,foot(0)),p(sf.len,foot(sf.len)),p(sf.len,foot(sf.len)+.70),p(0,foot(0)+.70),CAST,sf.n);
    const slit=sf.len*.28;
    k.face([p(0,peak+.70),p(slit,foot(slit)+.70),p(slit,top),p(0,top)],GLASS,sf.n);
    for(let y=peak+2.0;y<top-.4;y+=3.8) k.boxF(sf,0,y,slit,.075,.02,.09,METAL);
    k.face([p(slit,foot(slit)+.70),p(sf.len,spring+.70),p(sf.len,peak+.8),p(slit,peak+.8)],AGG,sf.n);
    flutes(k,sf,slit,sf.len-slit,peak+.8,top-.42,0,5);
    k.boxF(sf,0,top-.42,sf.len,.42,.02,.095,CAST);
    const side=pp(s*half,spring,shoulder);
    const inner=pp(s*glassHalf,back,recess);
    const wall=faceBetween(k,tip,plan(k,f,s*glassHalf,recess),[f.n.x,f.n.z]);
    courses(k,wall,0,wall.len,13.9,back,0);
    k.face([pp(s*half,back,shoulder),side,inner],CAST);
    // The two unnamed City projections centred on (597.08,792.10) and
    // (607.16,798.28) lie outside the main ring. Clear their exposed corners.
    if (!isEast) wing(k,tip,s<0?WEST_START:SOUTH_START,s<0?[-1,0]:[.5,.86],2,true,s>0?'harbord':'straight');
    else if (s>0) wing(k,tip,EAST_START,[.50,.86],2,true,'east');
    courses(k,wall,0,.58,.15,13.35,0);
  }
  // Board lines fan across the hood, then narrow into the two-light niche.
  for(const [y0,y1,w0,w1,d0,d1,n] of [
    [peak,spring,0,half,nose,shoulder,12],[spring,back,half,glassHalf,shoulder,recess,7]
  ]) {
    const row=(u:number,s:number)=>pp(s*(w0+(w1-w0)*u),y0+(y1-y0)*u,d0+(d1-d0)*u);
    for(let i=0;i<n;i++) {
      const a=i/n,b=(i+.94)/n,c=(i+1)/n;
      k.face([row(a,-1),row(a,1),row(b,1),row(b,-1)],'paint:#aa9d84');
      k.face([row(b,-1),row(b,1),row(c,1),row(c,-1)],JOINT);
    }
  }
  glazing(k,f,-glassHalf,glassHalf*2,13.9,23.3,recess,2,2);
  k.boxF(f,-glassHalf,23.3,glassHalf*2,.55,recess-.02,recess+.11,CAST);
  glazing(k,f,-glassHalf,glassHalf*2,23.85,back,recess,3,2);
  k.boxF(f,-half,13.35,half*2,.55,recess+.15,shoulder+.05,CAST);
  const roof=[pp(0,top,nose),pp(half,top,shoulder),pp(half,top,-3.8)];
  if (isEast) roof.push(pp(0,top,-3.8));
  else roof.push(pp(-half,top,-3.8),pp(-half,top,shoulder));
  k.face(roof,CAST);
}

// Smooth board joints on the two tall piers at the ends of the observed carrel runs.
// These corners are the exposed City roof edges. The dimensions above the average
// extruded roof are bounded by the respective 68.94 m and 69.96 m lidar maxima.
function pierEnd(k: Kit,points: V2[],hint: V2,top: number,harbordBase=false) {
  const outside=points.map(([x,z]):V2=>[x+hint[0]*.42,z+hint[1]*.42]);
  for(let i=1;i<outside.length;i++) {
    const f=faceBetween(k,outside[i-1],outside[i],hint);
    courses(k,f,0,f.len,13.9,top,0);
    if (harbordBase) {
      // The fin kicks forward below the window band. Translate the whole
      // lower outline to keep the four corners joined down to ground level.
      // The surveyed chain runs backwards round the City ring. Its long
      // west cheek faces the path; a purely southward offset buries that face.
      const foot: Frame={...f,n:f.u.clone().set(-f.u.z,0,f.u.x),o:f.o.clone()};
      foot.o.x-=.68;
      foot.o.z+=.35;
      courses(k,foot,0,f.len,0,12.45,0);
      k.quad(k.at(foot,0,12.45),k.at(foot,f.len,12.45),k.at(f,f.len,13.9),k.at(f,0,13.9),CAST,foot.n);
    }
  }
  k.face(outside.map(([x,z])=>k.at(k.edge(x,z,x+1,z,[0,1]),0,top)),CAST);
}

// The Fisher stair tower crosses the middle of the southeast stacks in the
// frontal photo. Only the two exposed upper runs beside it are registered.
function upperStackRun(k: Kit,a: V2,b: V2,bays: number) {
  const f=faceBetween(k,a,b,[.50,.86]), pitch=f.len/bays;
  for(let i=0;i<bays;i++) {
    const t=i*pitch, joint=.19*pitch;
    glazing(k,f,t,joint,41.4,61.14,.43,5);
    flutes(k,f,t+joint,pitch-joint,41.4,61.14,.55,5);
  }
  k.boxF(f,0,61.14,f.len,.55,.43,.72,CAST);
}


// San Juan, November 2008. The northeast edge of 1023 faces St George.
// Keep the outboard corner tight to the existing south pier and path 264.
function streetPorch(k:Kit) {
  const f=faceBetween(k,EAST_TIP,[677.24,750.28],[.5,-.866]);
  const door=3.42, end=f.len-.88, front=1.18;
  for(const [a,b] of [[0,1.32],[2.35,door],[end,f.len]]) {
    if(!a) {
      stackUpright(k,f,.20,b-.20,0,4.34,.16,front);
      stackUpright(k,f,0,b,4.34,16.35,.16,front);
    } else stackUpright(k,f,a,b-a,0,16.35,.16,front);
  }
  for(const [a,b] of [[1.32,2.35],[door,end]]) {
    const w=b-a;
    if(a===door){
      panel(k,f,a,0,w,2.94,.16,'paint:#171918');
      glazing(k,f,a,.001+w,0,2.37,.195,1,2,{glass:'glass:#182221'});
      for(const x of [a+.04,b-.09]) k.boxF(f,x,.01,.055,2.45,.21,.30,METAL);
      for(const x of [a+w/2-.14,a+w/2+.10]) k.boxF(f,x,.83,.036,.48,.24,.355,'metal:#9b9181');
      for(const y of [.12,2.34]) k.boxF(f,a,y,w,.095,.215,.302,METAL);
    } else {
      glazing(k,f,a,w,.05,2.94,.28,1,1,{glass:LOWER_GLASS});
      k.boxF(f,a,.04,w,.11,.31,.86,AGG);
    }
    stackSlab(k,f,a,w,2.91,4.34,front);
    k.boxF(f,a,2.91,w,.19,.14,.418,SOFFIT);
    glazing(k,f,a,w,4.34,12.2,.28,1,a===door?2:1,{glass:LOWER_GLASS});
    k.boxF(f,a,6.42,w,.125,.31,.43,METAL);
    k.boxF(f,a,6.93,w,.105,.31,.43,METAL);
    k.boxF(f,a,4.325,w,.07,.26,1.21,CAST);
    stackSlab(k,f,a,w,12.2,13.8,1.62);
    panel(k,f,a,13.8,w,2.55,.27,'paint:#252b2b');
  }
  // Diagonal coffer webs in the exposed transfer band.
  k.boxF(f,0,12.02,f.len,.16,.12,1.66,SOFFIT);
  for(let i=0;i<9;i++){
    const a=f.len*i/9,b=f.len*(i+1)/9;
    const web=faceBetween(k,plan(k,f,a,i%2?.32:1.59),plan(k,f,b,i%2?1.59:.32),[1,0]);
    k.boxF(web,0,11.84,web.len,.16,-.045,.045,CAST);
  }
  stackSlab(k,f,0,f.len,16.35,18,1.24,1);
  for(const [a,b] of [[0,1.32],[end,f.len]]) stackUpright(k,f,a,b-a,18,35.06,.16,1.18);
  panel(k,f,1.32,18,end-1.32,17.1,.23,'paint:#252b2b');
  stackSlab(k,f,1.32,end-1.32,24.55,26.05,1.24);
  glazing(k,f,1.32,end-1.32,26.05,30.6,.44,2,2,{glass:LOWER_GLASS});
  stackSlab(k,f,1.32,end-1.32,30.6,32.1,1.24);
  // A recessed shadow plane in front of the opaque City cap. No ground
  // door inferred in the south slot. Keep the full reveal to the beam.
  const se=faceBetween(k,EAST_SOUTH,EAST_TIP,[.5,.86]);
  const a=se.len*.26, w=se.len*.45;
  panel(k,se,a,0,w,16.35,.39,'paint:#252b2b');
  for(const x of [a,a+w]) k.boxF(se,x-.035,.01,.07,16.3,.37,.57,AGG);
  const tip=faceBetween(k,plan(k,f,0,front),plan(k,faceBetween(k,EAST_SOUTH,EAST_TIP,[.5,.86]),Math.hypot(5.94,3.39),1.24),[1,0]);
  courses(k,tip,0,tip.len,4.34,32.1,.015);
  const cut=faceBetween(k,plan(k,f,.20,front),plan(k,se,se.len-.29,1.24),[1,0]);
  courses(k,cut,0,cut.len,0,4.34,0);
  k.face([k.at(cut,0,4.34,0),k.at(tip,0,4.34,.015),k.at(tip,tip.len,4.34,.015),k.at(cut,cut.len,4.34,0)],SOFFIT,f.n.clone().set(0,-1,0));
  const cheek=faceBetween(k,[677.24,750.28],[676.4,747.21],[1,-.27]);
  stackUpright(k,cheek,0,cheek.len,0,12.20,-.06,.69);
  const back=faceBetween(k,[676.4,747.21],[673.49,745.72],[.5,-.866]);
  stackUpright(k,back,0,back.len,0,12.18,-.05,.50);
  // Sloping sign wall and narrow planting pocket on its inner side.
  const c=faceBetween(k,[677.13,748.45],[677.02,744.34],[1,0]);
  const p=(x:number,y:number,z:number)=>k.at(c,x,y,z);
  const h=(x:number)=>3.48-1.84*x/c.len;
  for(const d of [.22,.65])k.quad(p(0,0,d),p(c.len,0,d),p(c.len,h(c.len),d),p(0,h(0),d),CAST,c.n.clone().multiplyScalar(d>.4?1:-1));
  k.face([p(0,h(0),.22),p(0,h(0),.65),p(c.len,h(c.len),.65),p(c.len,h(c.len),.22)],AGG);
  for(const x of [0,c.len])k.face([p(x,0,.22),p(x,0,.65),p(x,h(x),.65),p(x,h(x),.22)],CAST);
  for(const y of [.55,1.1,1.65,2.2,2.75])panel(k,c,0,y,Math.min(c.len,(3.46-y)*c.len/1.84),.022,.67,JOINT);
  k.boxF(c,.65,.56,3.25,.95,.70,.78,'paint:#223f70');
  for(let i=0;i<8;i++){
    const x=.12+i*.45, y=.18+(i%3)*.075;
    k.boxF(c,x,.052,.405,y,.82+.07*(i%2),1.15+.06*(i%3),'paint:#536047');
  }
}

// Robarts bearings only. Bissell and Fisher own the continuous deck surfaces.
function bearings(k:Kit) {
  // Visible faces of the low stair fin on part 1034. Meet the offsets of
  // the verified north upper skin without extending over the dark inner wall.
  const ring:V2[]=[[655.63,734.02],[655.80,729.52],[656.40,729.12],[660.75,731.55],[660.75,732.87],[657.07,734.62]];
  const normals=ring.slice(1).map(([x,z],i):V2=>{
    const dx=x-ring[i][0], dz=z-ring[i][1], len=Math.hypot(dx,dz);
    return [dz/len,-dx/len];
  });
  const skin=ring.map(([x,z],i):V2=>{
    const a=normals[Math.max(0,i-1)], b=normals[Math.min(i,normals.length-1)];
    const m=.43/(1+a[0]*b[0]+a[1]*b[1]);
    return [x+m*(a[0]+b[0]),z+m*(a[1]+b[1])];
  });
  for(let i=0;i<normals.length;i++){
    const run=faceBetween(k,skin[i],skin[i+1],normals[i]);
    courses(k,run,0,run.len,0,34,0);
    if(i===0||i===normals.length-1){
      const j=i===0?0:i+1;
      const end=faceBetween(k,ring[j],skin[j],i===0?[0,1]:[-1,0]);
      courses(k,end,0,end.len,0,34,0);
    }
  }
  const south=faceBetween(k,[631.36,785.87],[646.71,794.06],[-.47,.88]);
  stackUpright(k,south,0,1.14,0,14.08,-.12,.95);
  k.boxF(south,1.14,13.69,4.06,.398,.06,1.10,SOFFIT);
  // Bissell owns its complete 16.89 m link. Butt the two scored cheeks
  // against the library wall, either side of that corridor, never across it.
  const wall=faceBetween(k,[630.07,720.96],[648.25,730.9],[.5,-.866]);
  for(const t of [7.45,14.72]) {
    stackUpright(k,wall,t,1.27,0,21.5,.08,1.04);
    const x=t<10?t-2.6:t+1.27;
    stackUpright(k,wall,t<10?x-.54:x+2.6,.54,0,14.95,.04,1.04);
    stackSlab(k,wall,x,2.6,9.88,11.05,1.04,t<10?-1:1);
    glazing(k,wall,x,2.6,11.05,13.81,.43,1,2,{glass:LOWER_GLASS});
    stackSlab(k,wall,x,2.6,13.81,14.95,1.04,t<10?-1:1);
  }
}

const model: BuildingModel={
  name:'Robarts Library',overlay:true,
  facades:[
    robartsEntranceFacade,
    {label:'Southwest stack prow and recessed reading bay',a:CAP_W,b:CAP_E,photos:2},
    {label:'Southwest stacks, Huron return',a:CAP_W,b:WEST_START,photos:2},
    {label:'Huron stack carrels south of the concrete fin',a:WEST_START,b:WEST_END,photos:2},
    {label:'Southwest stacks, Harbord return',a:CAP_E,b:SOUTH_START,photos:2},
    {label:'Harbord stack carrels west of the concrete fin',a:SOUTH_START,b:SOUTH_END,photos:2},
    ...commonFacades,
    {label:'East stack prow and reading bay, southeast cheek',a:EAST_TIP,b:EAST_SOUTH,photos:2},
    {label:'East stacks, Fisher-facing return',a:EAST_SOUTH,b:EAST_START,photos:2},
    {label:'Southeast stack carrels east of the concrete fin',a:EAST_START,b:EAST_END,photos:2},
    {label:'Southeast upper stacks west of Fisher stair tower',a:CENTRE_W,b:CENTRE_W_LIMIT,photos:2},
    {label:'Southeast upper stacks east of Fisher stair tower',a:CENTRE_E_LIMIT,b:CENTRE_E,photos:2},
    ...robartsNorthFacades,
    {label:'St George entrance below northeast cheek',a:EAST_TIP,b:[677.24,750.28],photos:1},
    {label:'Robarts court junction at Bissell crossing',a:[636.61,724.53],b:[644.1,728.63],photos:2},
    {label:'Harbord stair west jamb at Fisher bearing',a:[631.36,785.87],b:[632.37,786.41],photos:1},
  ],
  views: [
    { label: 'Harbord wide photo fit, Clara Benson foreground', cam: [548.6,1.65,849.3], look: [606,33,789], fov: 60, imageSize:[960,720], ref: 'harbord-mutovkin.jpg' },
    { label: 'Southwest reading bay photo fit, signal at right', cam: [563.382,1.648,849.235], look: [582.177,18.835,823.336], fov: 24.726, imageSize:[960,720], ref: 'southwest-lunchcase-crop.jpg' },
    { label: 'Huron west sidewalk, supplementary public view', cam: [548.252,1.65,872.9], look: [604,32,793], fov: 54 },
    { label: 'Robarts Common south entrance, September 2024', cam: [560.585,1.662,828.472], look: [571.752,9.454,800.628], fov: 48.786, imageSize:[1280,960], ref: '../map-pipeline/reference/photos/robarts-common/south-september.jpg' },
    { label: 'Robarts Common and southwest stacks, April 2024', cam: [560.838,1.632,824.635], look: [583.692,19.816,805.200], fov: 68.387, imageSize:[1280,960], ref: '../map-pipeline/reference/photos/robarts-common/south-april.jpg' },
    { label: 'Southeast stacks behind Fisher, 2001 frontal photo', cam: [699.758,1.651,889.959], look: [685.659,11.249,863.478], fov: 41.415, imageSize:[1280,960], ref: 'southeast-mutovkin.jpg' },
    { ...robartsNorthViews[0], cam:[549.5,1.65,656.9],look:[602,34,707],fov:60, imageSize:[1280,817], ref:'north-hitchcock-2015.jpg' },
    { ...robartsNorthViews[1], imageSize:[960,628], ref:'north-laurameta-2026.jpg' },
    { label:'East stacks beside Fisher, winter pedestrian oblique', cam:[697.344,1.652,817.661], look:[672.983,22.423,800.152], fov:95.389, imageSize:[1280,524], ref:'east-lunchcase.jpg' },
    { label:'Harbord lower stack bays and pier feet, supplementary path view', cam:[613,1.65,817.54], look:[615.60,7.30,794.90], fov:74, imageSize:[960,720] },
    { label:'Original library entrance stair from the Harbord footpath', cam:[636.5,1.65,823.8], look:[637.8,6.9,791], fov:66, imageSize:[840,530] },
    { label:'Harbord entrance and lower stacks, January 2026', cam:[632.193,1.65,856.279], look:[635.779,15.173,826.494], fov:104.346, imageSize:[1280,524], ref:'harbord-winter-lunchcase.jpg' },
    { label:'St George sidewalk, original library pier bases', cam:[690.777,1.65,775.5], look:[676.60,7.0,760.40], fov:72, imageSize:[960,720] },
    {label:'DSAI · frontal Huron curtain, diagonal shoe and undercroft',cam:[515,16.68,752.02],look:[568,16.68,752.02],fov:73.09,imageSize:[1080,575],ref:'https://dsai.ca/wp-content/uploads/Robarts-exterior-4.jpg'},
    {label:'DSAI · winter northwest oblique, Common structure and the original stacks',cam:[381,104,607],look:[599,70,794],fov:68,imageSize:[1080,650],ref:'https://dsai.ca/wp-content/uploads/Robarts-exterior-2-2.jpg'},
    {label:'DSAI · spring plaza at the folded south entrance',cam:[570,1.70,836],look:[583,17,786],fov:48,imageSize:[864,1080],ref:'https://dsai.ca/wp-content/uploads/Robarts-Common-May-2025.jpg'},
    {"label": "St George autumn", "ref": "fall.jpg", "cam": [685.95, 1.56, 747.05], "look": [679, 8.8, 751.9], "fov": 90, "imageSize": [720, 1080]},
    {"label": "Court from steps", "ref": "bl1.jpg", "cam": [672.3, 1.65, 718.2], "look": [651, 6.2, 716.7], "fov": 55, "imageSize": [1080, 720]},
    {"label": "St George south approach", "ref": "fall.jpg", "cam": [691.5, 1.4, 758.6], "look": [680.1, 4.6, 751.6], "fov": 54, "imageSize": [900, 740]},
    {"label": "St George north approach", "ref": "fall.jpg", "cam": [683.6, 1.43, 742.7], "look": [679, 4.4, 750.8], "fov": 65, "imageSize": [900, 740]},
    {"label": "St George soffit", "ref": "fall.jpg", "cam": [684, 1.45, 747], "look": [680, 10.3, 751.5], "fov": 79, "imageSize": [800, 900]},
    {"label": "Fisher bearing", "ref": "harbord-winter-lunchcase.jpg", "cam": [626, 1.55, 802], "look": [631.8, 9.8, 786.5], "fov": 66, "imageSize": [900, 720]},
    {"label": "Court stair approach", "ref": "reverse.jpg", "cam": [670.4, 1.55, 718.4], "look": [643, 13, 723.3], "fov": 69, "imageSize": [720, 960]},
    {"label": "West service approach", "ref": "fac.jpg", "cam": [553.6, 1.55, 730], "look": [571, 6, 744], "fov": 74, "imageSize": [900, 720]},
    {"label": "Porch grade close", "ref": "fall.jpg", "cam": [686.55, 1.54, 746.5], "look": [679.3, 3.24, 751.1], "fov": 55, "imageSize": [960, 784]},
    {label:'Sign wall from St George',ref:'fall.jpg',cam:[685.6,1.56,748.1],look:[678.7,3.25,749.2],fov:61,imageSize:[960,790]},
    {label:'West bearing at Bissell',ref:'bl1.jpg',cam:[630,1.55,705],look:[643,11,719],fov:64,imageSize:[720,960]},
  ],
  build(k) {
    streetPorch(k); bearings(k);
    buildRobartsHarbordStair(k);
    buildRobartsCommon(k);
    buildRobartsNorth(k);
    prow(k,'southwest');
    prow(k,'east');
    eastProwBase(k);
    wing(k,EAST_START,EAST_END,[.50,.86],3,false);
    pierEnd(k,[[657.46,770.29],[657.37,770.83],[657.20,771.87],[661.04,773.96],[661.29,774.89],[656.61,777.92]],[.50,.86],66.50);
    upperStackRun(k,CENTRE_W,CENTRE_W_LIMIT,2);
    upperStackRun(k,CENTRE_E_LIMIT,CENTRE_E,1);
    pierEnd(k,[[595.73,771.52],[594.77,770.89],[590.99,773.19],[590.21,772.60],[590.20,767.43]],[-.9,.42],66.50);
    pierEnd(k,[[625.80,789.02],[627.05,789.40],[626.96,793.67],[627.62,794.23],[632.33,791.64]],[.12,.99],66.50,true);
    wing(k,WEST_START,WEST_END,[-1,0],3,false);
    wing(k,SOUTH_START,SOUTH_END,[.50,.86],3,false,'harbord');
  }
};
export default model;
