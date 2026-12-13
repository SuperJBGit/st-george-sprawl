import type { Frame, Kit } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { westEntryLanding, westEntryFlight, westDeck, southRamp, southRampY } from '../sidneySmithStairs';

const concrete = 'stucco:#bdb2a0', pale = 'paint:#c4bfb3', trim = 'metal:#737b77';
const reveals = 'paint:#5e605a', vent = 'paint:#343a39', glass = 'glass:#576f77';
const smoked = 'glass:#354949', sill = 'metal:#a1a49b', cedar = 'paint:#756a5b';
const ground = westDeck.top, roof = 24.65;
export const additionalWalls = [
  { label: 'Huron lobby · recessed doors and upper infill', a:[606.32,961.49], b:[606.44,974.02], photos:1 },
  { label: 'Huron entrance · office return', a:[580.62,961.68], b:[606.32,961.49], photos:2 },
  { label: 'Huron entrance · Commons return and glazed enclosure', a:[597.67,974.09], b:[606.44,974.02], photos:1 },
  { label: 'North office · St George undercroft and upper bays', a:[682.45,942.22], b:[667.50,942.332], photos:2 },
  { label: 'North office · historic upper bay rhythm', a:[667.50,942.332], b:[575.25,943.02], photos:1 },
  { label: 'Willcocks · cafeteria return at St George terrace', a:[662.98,1018.79], b:[648.94,1019.30], photos:1 },
  { label: 'Willcocks · short return of Huron classroom wing', a:[598.09,1019.73], b:[602.07,1019.70], photos:1 },
  { label: 'St George · upper lobby infill', a:[651.51,973.69], b:[651.4,961.27], photos:1 },
] satisfies NonNullable<BuildingModel['facades']>;

function face(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d:number,material:string) {
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),material,f.n);
}

// Each glazing bank ends at actual jambs. The frame overlaps the pane around its
// perimeter, and the exposed sill and underside span the recess in front of it.
function bank(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d:number,front:number,n:number,
              material=glass, cross=0, edge=trim) {
  const bar=.06;
  face(k,f,t,y,w,h,d,material);
  for(const u of [t,t+w-bar]) k.boxF(f,u,y,bar,h,d+.005,front,edge);
  k.boxF(f,t+bar,y,w-2*bar,bar,d+.005,front+.045,sill);
  k.boxF(f,t+bar,y+h-bar,w-2*bar,bar,d+.005,front,edge);
  for(let i=1;i<n;i++) k.boxF(f,t+w*i/n-bar/2,y+bar,bar,h-2*bar,d+.008,d+.071,trim);
  if(cross>0) {
    for(let i=0;i<n;i++) {
      const left=t+i*w/n+(i===0?bar:bar/2), right=t+(i+1)*w/n-(i===n-1?bar:bar/2);
      k.boxF(f,left,y+cross,right-left,.057,d+.009,d+.062,trim);
    }
  }
}

function offices(k:Kit,f:Frame,piers:number[],groundBays:number,firstRow=0) {
  const pitch=(roof-5.55)/5;
  for(let i=0;i<piers.length-1;i++) {
    const a=piers[i], width=piers[i+1]-a, lights=width<5?2:4;
    if(i<groundBays) {
      face(k,f,a,.08,width,.77,.15,concrete);
      bank(k,f,a,.85,width,3.79,.15,.31,lights,smoked,2.60);
      k.boxF(f,a,4.64,width,.91,.125,.83,concrete);
    }
    for(let j=firstRow;j<5;j++){
      const y=5.55+j*pitch, left=a+.105, w=width-.21;
      k.boxF(f,a,y,width,.90,.135,.48,concrete);
      k.boxF(f,a,y+.90,.105,pitch-.90,.135,.48,concrete);
      k.boxF(f,a+width-.105,y+.90,.105,pitch-.90,.135,.48,concrete);
      bank(k,f,left,y+.90,w,pitch-.90,.18,.43,lights,glass,.72);
      // Low opening vents show behind the glass line in both contemporary obliques.
      for(let l=0;l<lights;l++){
        face(k,f,left+l*w/lights+.083,y+1.01,w/lights-.166,.49,.201,vent);
      }
    }
  }
  for(const [i,t] of piers.slice(1,-1).entries()) {
    const y=i<groundBays?.075:5.55+firstRow*pitch;
    k.boxF(f,t-.24,y,.48,roof-y+.06,.485,.97,concrete);
  }
  k.boxF(f,0,roof,f.len,.13,.14,.57,sill);
}

function northSlab(k:Kit){
  const f=k.edge(682.45,942.22,575.25,943.02,[0,-1]);
  // Parkin north elevation: 13 full modules, with half a module at each end.
  const pitch=f.len/14;
  const axes=[0,...Array.from({length:14},(_,i)=>(i+.5)*pitch),f.len];
  offices(k,f,axes,2);
  const end=k.edge(683.16,942.9,683.16,941.77,[1,0]);
  face(k,end,0,5.55,end.len,roof-5.55,0,concrete);
}

function strips(k:Kit,f:Frame,base:number,top:number,first:number,second:number) {
  const left=.60,w=f.len-1.20,dh=1.51,front=.39;
  k.boxF(f,0,base,left,top-base,.12,front,pale);
  k.boxF(f,left+w,base,left,top-base,.12,front,pale);
  let start=base;
  for(const y of [first,second]) {
    k.boxF(f,left,start,w,y-start,.12,front,pale);
    bank(k,f,left,y,w,dh,.15,front,8,glass);
    start=y+dh;
  }
  k.boxF(f,left,start,w,top-start,.12,front,pale);
  // Shallow vertical cladding joints terminate at each strip.
  for(let i=1;i<8;i++) for(const [y,h] of [[base,first-base],[first+dh,second-first-dh],[second+dh,top-second-dh]]) {
    face(k,f,left+w*i/8-.012,y,.024,h,front+.008,'paint:#9d9d93');
  }
}

function westEntry(k:Kit) {
  const f=k.edge(606.32,961.49,606.44,974.02,[-1,0]), L=f.len;
  // The six leaves form three pairs under one transom. Black side infill is
  // visible past the left jamb and through the later glazed Commons enclosure.
  const doorW=.89, start=(L-6*doorW)/2-.24, leafBase=ground+.03;
  for(const [t,w] of [[0,start],[start+6*doorW,L-start-6*doorW]]) {
    bank(k,f,t,leafBase,w,2.79,.17,.28,Math.max(2,Math.round(w/1.02)),smoked,2.14);
  }
  for(let i=0;i<6;i++){
    const t=start+i*doorW;
    bank(k,f,t,leafBase,doorW,2.19,.17,.30,1,smoked);
    k.boxF(f,t+.075,leafBase+.09,doorW-.15,.16,.195,.24,trim);
    k.boxF(f,t+(i%2?.18:.70),leafBase+.93,.034,.34,.21,.36,sill);
  }
  bank(k,f,start,leafBase+2.19,6*doorW,.60,.17,.28,6,smoked);
  k.boxF(f,0,leafBase+2.79,L,.51,.14,2.19,reveals);
  strips(k,f,leafBase+3.30,14.72,7.43,12.19);
  const side=k.edge(580.62,961.68,606.32,961.49,[0,1]);
  offices(k,side,[0,3.56,11.0,18.44,side.len],4);
  for(const [start,width] of [[4.02,5.85],[11.47,5.95],[18.89,5.96]]) {
    for(let i=0;i<12;i++) face(k,side,start,3.64+i*.070,width,.03,.335,vent);
  }
  const commons=k.edge(597.67,974.09,606.44,974.02,[0,-1]);
  bank(k,commons,0,ground+.12,commons.len,2.58,.22,.47,7,smoked,.88);
  k.boxF(commons,0,ground+2.70,commons.len,.31,.18,1.43,trim);
  k.boxF(commons,0,ground,commons.len,.12,.16,1.40,concrete);
  const front=k.edge(597.67,972.67,597.67,974.02,[-1,0]);
  bank(k,front,0,ground+.12,front.len,2.58,.08,.20,2,smoked,.88);
  k.boxF(commons,.50,ground+.39,4.75,.145,.47,1.09,cedar);
  for(const t of [.73,4.78]) k.boxF(commons,t,ground+.02,.095,.37,.56,.93,trim);
}

function westSteps(k:Kit) {
  const {top,bottom,width,count}=westEntryFlight;
  const f=k.edge(top[0],top[1]-width/2,top[0],top[1]+width/2,[-1,0]);
  const run=top[0]-bottom[0], up=f.n.clone().set(0,1,0);
  k.face(westEntryLanding.map(([x,z])=>f.o.clone().set(x,ground,z)), 'paint:#bcb6ab',up);
  for(let i=0;i<count;i++){
    const a=i*run/count,b=(i+1)*run/count,y=ground*(count-i)/count;
    const drop=ground/count;
    k.quad(k.at(f,0,y,a),k.at(f,width,y,a),k.at(f,width,y,b),k.at(f,0,y,b),'paint:#bcb6ab',up);
    face(k,f,0,y-drop,width,drop,b,'stucco:#ac9e88');
    for(const t of [0,width]) k.quad(k.at(f,t,0,a),k.at(f,t,0,b),k.at(f,t,y,b),k.at(f,t,y,a),concrete,f.u.clone().multiplyScalar(t===0?-1:1));
  }
  const zAt=(p:number)=>(bottom[1]-top[1])*p;
  for(const center of [width/2-1.83,width/2+1.83]){
    for(let n=0;n<=12;n++){
      const p=n/12,t=center+zAt(p), y=ground*(1-p), bar=n%4===0?.047:.025;
      k.boxF(f,t-bar/2,y+.012,bar,.88,p*run-bar/2,p*run+bar/2,trim);
    }
    for(const h of [.13,.91]) {
      const t0=center,t1=center+zAt(1);
      for(const b of [-.028,.028])k.quad(k.at(f,t0+b,ground+h,0),k.at(f,t1+b,h,run),k.at(f,t1+b,h+.052,run),k.at(f,t0+b,ground+h+.052,0),trim,f.u.clone().multiplyScalar(Math.sign(b)));
      k.quad(k.at(f,t0-.028,ground+h+.052,0),k.at(f,t0+.028,ground+h+.052,0),k.at(f,t1+.028,h+.052,run),k.at(f,t1-.028,h+.052,run),sill,up);
    }
  }
}

function southTerrace(k:Kit) {
  const f=k.edge(650.48,1021.02,674.56,1021.02,[0,1]), cut=662.98-650.48;
  // The eastern strip meets the existing St George landing. West of the
  // classroom corner, stop the deck just at the return glazing.
  k.boxF(f,0,1.43,cut,.49,-1.16,0,concrete);
  k.boxF(f,cut,1.43,f.len-cut,.49,-2.29,0,concrete);
  for(const t of [1.23,9.02,18.24]) k.boxF(f,t,.025,.31,1.405,-.48,-.17,concrete);
  for(let i=0;i<=90;i++) {
    const t=.07+(f.len-.14)*i/90, size=i%9===0?.046:.022;
    k.boxF(f,t-size/2,1.92,size,.86,-.17-size,-.17,trim);
  }
  k.boxF(f,.045,2.78,f.len-.09,.048,-.23,-.15,trim);
  const {west,east,near,far}=southRamp, ramp=k.edge(west,near,east,near,[0,1]);
  const a=southRampY(west),b=southRampY(east);
  const ruled=(y:number,height:number,d:number,depth:number,mat:string) => {
    const p=(t:number,dy:number,dd:number)=>k.at(ramp,t,southRampY(west+t)+dy,dd);
    k.quad(p(0,y,d),p(ramp.len,y,d),p(ramp.len,y+height,d),p(0,y+height,d),mat,ramp.n.clone().negate());
    k.quad(p(0,y,d+depth),p(ramp.len,y,d+depth),p(ramp.len,y+height,d+depth),p(0,y+height,d+depth),mat,ramp.n);
    k.quad(p(0,y+height,d),p(ramp.len,y+height,d),p(ramp.len,y+height,d+depth),p(0,y+height,d+depth),mat,ramp.n.clone().set(0,1,0));
  };
  ruled(-.055,.055,0,far-near,'paint:#a79f92');
  for(const d of [.03,far-near-.06]) {
    for(let i=0;i<=10;i++){
      const t=.04+(ramp.len-.08)*i/10;
      k.boxF(ramp,t-.022,a+(b-a)*t/ramp.len,.044,.85,d,d+.04,vent);
    }
    ruled(.85,.041,d,.041,vent);
    ruled(.42,.035,d,.033,vent);
  }
}

function classroomEnds(k:Kit) {
  const f=k.edge(662.98,1018.79,648.94,1019.30,[0,1]);
  const w=f.len;
  // The imperforate pale wall and two narrow vents are visible beneath the
  // terrace beam in the TLC oblique. Screen the generic City basement here.
  face(k,f,0,.015,w,1.415,.70,concrete);
  for(const t of [3.15,9.57]) {
    face(k,f,t,1.04,1.15,.20,.724,vent);
    for(const y of [1.09,1.15]) face(k,f,t+.025,y,1.10,.021,.733,trim);
  }
  k.boxF(f,w*.50-.14,4.65,.28,5.42,1.12,1.27,concrete);
  k.boxF(f,0,4.65,w,5.40,.62,1.02,concrete);
  k.boxF(f,.20,5.37,w-.40,3.84,1.025,1.115,pale);
  bank(k,f,0,1.92,w,2.73,.68,.84,10,smoked,1.89);
  for(const t of [.24,w*.50,w-.45]) k.boxF(f,t,1.92,.31,2.73,.85,1.12,concrete);
  for(let i=0;i<11;i++) face(k,f,.64,2.32+i*.16,1.53,.058,.87,trim);
  const under=k.edge(662.98,1018.68,674.56,1018.68,[0,1]);
  face(k,under,0,.03,under.len,1.35,-.28,reveals);
  for(const t of [.26,5.64]) k.boxF(under,t,.035,.40,1.39,-.19,.075,concrete);
  const sw=k.edge(598.09,1019.73,602.07,1019.70,[0,1]);
  k.boxF(sw,0,4.65,sw.len,5.4,.15,.49,concrete);
  k.boxF(sw,.18,5.24,sw.len-.36,4.13,.495,.565,pale);
  bank(k,sw,0,1.86,sw.len,2.79,.17,.34,3,smoked);
}

// Dark box relief on the north classroom bay, visible in both the 2001 licensed
// east photo and the later department view. Keep its cavities and projecting
// spine legible without applying a photograph or drawing the fine surface marks.
function eastRelief(k:Kit){
  const f=k.edge(662.98,1018.79,662.72,970.19,[1,0]);
  const c=f.len-4.85, bronze='metal:#454b45', patina='paint:#576058';
  k.boxF(f,c-3.22,7.23,6.38,.12,.19,.39,bronze);
  const squares=[
    [-2.66,7.45,.73],[-1.69,7.43,.91],[-.63,7.46,.96],[.50,7.48,1.07],
    [1.70,7.48,.76],[2.54,7.23,.35],[-2.15,6.37,.75],[-1.20,6.58,.66],
    [.22,6.01,.83],[1.36,6.47,.78],[-.19,8.77,.58],
  ];
  for(const [offset,y,size] of squares) {
    const t=c+offset;
    k.boxF(f,t,y,size,size,.185,.36,bronze);
    face(k,f,t+.10,y+.10,size-.20,size-.20,.369,patina);
  }
}
export function drawSidneyAdditions(k:Kit) {
  northSlab(k); westEntry(k); westSteps(k); classroomEnds(k); southTerrace(k); eastRelief(k);
  const infill=k.edge(651.51,973.69,651.4,961.27,[1,0]);
  // Upper metal infill behind the earlier, separately surveyed east balcony.
  strips(k,infill,8.22,14.75,8.65,12.0);
}
