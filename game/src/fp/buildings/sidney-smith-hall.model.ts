import { additionalWalls, drawSidneyAdditions } from './sidney-smith-extensions';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { eastLanding, eastLandingHeight as landing, eastRim, eastStairRun, eastTreads, westDeck, westRim } from '../sidneySmithStairs';

const walls = [
  { label: 'St George · recessed entrance and balcony', a: [655.49,970.20], b: [655.44,961.16], photos: 2 },
  { label: 'St George · low classroom wing', a: [662.98,1018.79], b: [662.72,970.19], photos: 3 },
  { label: 'St George · office wing facing the entrance', a: [655.44,961.16], b: [682.60,961.80], photos: 3 },
  { label: 'St George · office wing east end', a: [682.60,961.80], b: [682.60,942.90], photos: 1 },
  { label: 'St George · upper office bays above classroom wing', a:[620.12,961.43], b:[655.44,961.16], photos:2 },
  { label: 'St George · set-back mechanical screen', a:[608.36,959.76], b:[649.70,959.53], photos:2 },
  { label: 'Huron terrace · west classroom wing', a:[597.67,974.09], b:[598.09,1019.73], photos:1 },
] satisfies NonNullable<BuildingModel['facades']>;

const refs = '../map-pipeline/reference/photos/sidney-smith-hall/';
const stone = 'stucco:#b9af9d', fascia = 'paint:#a49a8b', cladding = 'paint:#d5d1c5';
const soffit = 'paint:#716e63', metal = 'metal:#858c87', dark = 'paint:#343b3c';
const glass = 'glass:#576f77', lobbyGlass = 'glass:#293c39', step = 'paint:#bcb6ab';
const railFinish = 'metal:#717671';
const lowRoof = 10.05, officeRoof = 24.65;

function panel(k: Kit, f: Frame, t: number, y: number, w: number, h: number, d: number, m: string) {
  k.quad(k.at(f,t,y,d), k.at(f,t+w,y,d), k.at(f,t+w,y+h,d), k.at(f,t,y+h,d), m, f.n);
}

// Horizontal visible surfaces have their own material and physically meet the fascia.
function shelf(k: Kit, f: Frame, t: number, w: number, y: number, inner: number, outer: number, m: string, up: boolean) {
  k.quad(k.at(f,t,y,inner), k.at(f,t+w,y,inner), k.at(f,t+w,y,outer), k.at(f,t,y,outer), m, f.n.clone().set(0,up ? 1 : -1,0));
}

function closeEnds(k:Kit,f:Frame,inner:number,outer:number,base:number,top:number,finish:string) {
  for (const t of [0,f.len]) {
    k.quad(k.at(f,t,base,inner),k.at(f,t,base,outer),k.at(f,t,top,outer),k.at(f,t,top,inner),
      finish,f.u.clone().multiplyScalar(t===0 ? -1 : 1));
  }
}

function glazing(k: Kit, f: Frame, t: number, y: number, w: number, h: number, d: number, panes: number, material: string) {
  panel(k,f,t,y,w,h,d,metal);
  const pitch = w/panes;
  for (let i=0; i<panes; i++) panel(k,f,t+i*pitch+.036,y+.048,pitch-.072,h-.096,d+.014,material);
}

// Independently drawn strokes for the photographed balcony inscription.
const glyph: Record<string,string[]> = {
  A:['04 20 44','13 33'], R:['04 00 30 41 32 02','22 44'], T:['00 40','20 24'],
  S:['40 10 01 12 32 43 34 04'], '&':['44 11 20 31 03 14 34 42'],
  C:['40 10 01 03 14 44'], I:['10 30','20 24','14 34'], E:['40 00 04 44','02 32'],
  N:['04 00 44 40'],
};
function inscription(k: Kit, f: Frame) {
  const text='ARTS & SCIENCE', pitch=.268, scale=.049, y=4.91;
  const start=(f.len-(text.length-1)*pitch-4*scale)/2;
  for (let i=0;i<text.length;i++) for (const path of glyph[text[i]] ?? []) {
    const pts=path.split(' ').map(p=>[start+i*pitch+Number(p[0])*scale,y-Number(p[1])*scale]);
    for(let j=1;j<pts.length;j++) {
      const [a,b]=pts[j-1], [c,d]=pts[j];
      const len=Math.hypot(c-a,d-b), dx=(b-d)*.018/len, dy=(c-a)*.018/len;
      k.quad(k.at(f,a+dx,b+dy,2.65),k.at(f,c+dx,d+dy,2.65),
        k.at(f,c-dx,d-dy,2.65),k.at(f,a-dx,b-dy,2.65),dark,f.n);
    }
  }
}

function entrance(k: Kit, f: Frame) {
  // Looking west, left is the classroom wing. This bridge is recessed behind its end.
  const w=f.len;
  const centres=[1.80,3.80], half=.77, jamb='metal:#68716b';
  let start=.07;
  for (const c of [...centres,w+half-.07]) {
    const stop=c-half-.065, width=stop-start;
    if(width>0) glazing(k,f,start,landing+.04,width,2.03,-.12,Math.max(1,Math.round(width/.84)),lobbyGlass);
    start=c+half+.065;
  }
  glazing(k,f,.07,landing+2.13,w-.14,.35,-.10,8,'glass:#42504a');
  for (const c of centres) {
    for(const x of [c-half-.055,c+half]) k.boxF(f,x,landing+.018,.055,2.09,-.13,.12,jamb);
    k.boxF(f,c-half-.055,landing+2.08,2*half+.11,.065,-.13,.12,jamb);
    for (const side of [-1,1]) {
      const x=c+(side<0 ? -half : .008);
      k.boxF(f,x,landing+.035,half-.014,2.04,-.14,-.072,jamb);
      panel(k,f,x+.055,landing+.185,half-.124,1.81,-.047,'glass:#425751');
      panel(k,f,x+.060,landing+.77,half-.134,.065,-.028,metal);
      k.boxF(f,x+(side<0 ? .64 : .088),landing+.82,.03,.29,-.04,.045,metal);
    }
  }
  panel(k,f,0,4.36,w,.86,2.62,fascia);
  shelf(k,f,0,w,4.36,.08,2.62,soffit,false);
  for(const t of [1.35,4.30,7.25]) shelf(k,f,t,.095,4.348,1.66,1.78,'paint:#dcd3b9',false);
  shelf(k,f,0,w,5.22,.08,2.62,stone,true);
  inscription(k,f);
  glazing(k,f,0,5.20,w,2.54,.10,7,glass);
  panel(k,f,.04,6.94,w-.08,.046,.135,metal);
  for(let i=0;i<=42;i++) {
    const t=.065+(w-.13)*i/42, width=i%7===0 ? .046 : .022;
    k.boxF(f,t-width/2,5.225,width,.68,2.48,2.53,metal);
  }
  k.boxF(f,.025,5.917,w-.05,.05,2.47,2.55,metal);
  panel(k,f,0,7.65,w,.56,2.76,fascia);
  shelf(k,f,0,w,7.65,.08,2.76,soffit,false);
  shelf(k,f,0,w,8.21,-4.18,2.76,stone,true);
  for(const t of [w*.20,w*.50,w*.80]) shelf(k,f,t,.13,7.638,1.74,1.86,'paint:#e8dcc0',false);
}

function classroom(k: Kit, f: Frame, elevation:'east'|'west') {
  const bays=5, module=f.len/bays, y=4.65, west=elevation==='west';
  const grade=west ? 1.85 : landing;
  for(let i=0;i<bays;i++) {
    const x=i*module, split=.94;
    // On St George the south bank has four service leaves. On Huron it has a louvred screen.
    if(i===0 && !west) {
      panel(k,f,x,landing,module,y-landing,-.88,'paint:#adafaf');
      for(let d=0;d<4;d++) {
        const t=x+module-4.2+d*.88;
        panel(k,f,t,landing+.03,.78,2.18,-.86,metal);
        panel(k,f,t+.09,landing+.26,.60,1.82,-.84,lobbyGlass);
      }
    } else if(west && i===bays-1) {
      panel(k,f,x,grade,module,y-grade,-.88,dark);
      const screen=module*.62;
      for(let j=0;j<26;j++) panel(k,f,x+.035,grade+.045+j*.102,screen,.031,-.835,metal);
    } else {
      glazing(k,f,x+.02,grade+.02,module-.04,y-grade-.02,-.88,west ? 4 : 5,lobbyGlass);
      panel(k,f,x+.035,y-.63,module-.07,.058,-.83,metal);
    }
    shelf(k,f,x,module,y,-.88,.14,soffit,false);
    panel(k,f,x,y,module,lowRoof-y,.035,fascia);
    panel(k,f,x+split,y+.58,module-split-1.12,lowRoof-y-1.52,.17,cladding);
    glazing(k,f,x+module-1.04,y+.62,.86,lowRoof-y-1.53,.085,1,glass);
    panel(k,f,x+module-1.02,y+1.23,.82,.066,.119,metal);
    glazing(k,f,x+.075,y+.62,.65,lowRoof-y-1.53,.081,1,glass);
  }
  k.boxF(f,0,lowRoof-.12,f.len,.12,-.04,.19,metal);
  shelf(k,f,0,f.len,lowRoof-.035,-4.25,-.04,fascia,true);
}

function huronTerrace(k:Kit) {
  const f=k.edge(...westRim[0],...westRim[1],[-1,0]), deck=westDeck.top;
  // OSM pedestrian polygon 366318542. The south end of the photographed deck
  // turns away from the street; the basement stair disappears behind the hedge.
  const w=f.len;
  const {inner,outer,underside}=westDeck;
  shelf(k,f,0,w,deck,inner,outer,step,true);
  panel(k,f,0,underside,w,deck-underside,outer,cladding);
  shelf(k,f,0,w,underside,inner,outer,soffit,false);
  closeEnds(k,f,inner,outer,underside,deck,cladding);
  k.boxF(f,0,deck+.83,w,.05,-.035,.04,railFinish);
  k.boxF(f,0,deck+.083,w,.04,-.03,.035,railFinish);
  const posts=Math.ceil(w/1.92);
  for(let i=0;i<=posts*8;i++){
    const main=i%8===0,t=.05+(w-.10)*i/(posts*8),bar=main?.045:.02;
    k.boxF(f,t-bar/2,deck+.005,bar,.82,main?-.05:-.02,main?.022:.007,metal);
  }
}

// Five rows on the photographed office slab. Window vents and fins cast their own shadows.
function office(k: Kit, f: Frame, piers: number[], deep: boolean) {
  const base=5.55, floor=(officeRoof-base)/5, skin=deep ? .54 : .56;
  panel(k,f,0,.03,f.len,base-.03,skin-.09,dark);
  for(let i=0;i<piers.length-1;i++) {
    const x=piers[i], width=piers[i+1]-x;
    // The shaded ground bays have a shallow head light and dark lower panels.
    const groundX=x+.25, groundW=width-.50;
    panel(k,f,groundX,.22,groundW,base-1.21,skin-.066,'paint:#414942');
    glazing(k,f,groundX,base-.93,groundW,.62,skin-.061,deep ? 3 : 2,lobbyGlass);
    if(deep && width>5) {
      for(let slat=0;slat<22;slat++) panel(k,f,groundX+.09,1.95+slat*.084,groundW*.46,.028,skin-.041,dark);
    }
    for(let row=0;row<5;row++) {
      const y=base+row*floor;
      panel(k,f,x,y,width,floor,skin,stone);
      const panes=deep && width>5 ? 4 : 2;
      glazing(k,f,x+.12,y+.81,width-.24,floor-1.19,skin+.027,panes,glass);
      for(let col=0;col<panes;col++) {
        const pitch=(width-.24)/panes;
        panel(k,f,x+.16+col*pitch,y+.87,pitch-.08,.43,skin+.064,dark);
      }
    }
  }
  // The long slab has proud fins and a visible ground-storey soffit. The short end has fine separators.
  for(const station of piers.slice(1,-1)) {
    const width=deep ? .56 : .13, depth=deep ? 1.12 : .68;
    k.boxF(f,station-width/2,.04,width,officeRoof-.01,skin-.10,depth,stone);
  }
  shelf(k,f,0,f.len,base-.085,skin-.085,deep ? 1.02 : .71,soffit,false);
  k.boxF(f,0,officeRoof-.16,f.len,.16,skin+.015,skin+.12,metal);
}

function forecourt(k: Kit) {
  // Surveyed plan follows the OSM terrace rim. Only the rectangular photographed runs are meshed.
  const f=k.edge(...eastRim[0],...eastRim[1],[1,0]), L=f.len, run=eastStairRun;
  const base=-.035;
  k.face(eastLanding.map(([x,z])=>f.o.clone().set(x,landing,z)),step,f.n.clone().set(0,1,0));
  // Only the exposed ends receive vertical faces. The stairs occupy the long street edge.
  for (const [i,j,out] of [[0,1,1],[2,3,-1]] as const) {
    const rim=k.edge(...eastLanding[i],...eastLanding[j],[0,out]);
    if (i===0) {
      panel(k,rim,0,1.40,rim.len,landing-1.40,0,fascia);
      shelf(k,rim,0,rim.len,1.40,-.33,0,soffit,false);
    } else panel(k,rim,0,base,rim.len,landing-base,0,fascia);
  }
  let previous=landing;
  const profile: [number,number][]=[[0,landing]];
  for(const {inner,outer,y} of eastTreads) {
    panel(k,f,0,y,L,previous-y,inner,fascia);
    shelf(k,f,0,L,y,inner,outer,step,true);
    closeEnds(k,f,inner,outer,base,y,fascia);
    previous=y;
    profile.push([outer,y]);
  }
  panel(k,f,0,base,L,previous-base,run,fascia);
  for(const footZ of [961.96,964.22,967.53]) {
    // The rails fan slightly between the lower and upper landing.
    const topZ=footZ+.86, uAt=(d:number)=>1018.72-(topZ+(footZ-topZ)*Math.max(0,d)/run);
    // A sloped top and intermediate rail on each flight, with level stretches at landings.
    const nodes: [number,number][]=[[-.35,landing],[0,landing],profile[2],profile[3],profile[6],profile[7],profile[10],profile[11]];
    for(const [dep,y] of nodes) k.boxF(f,uAt(dep)-.026,y+.02,.052,.88,dep-.026,dep+.026,railFinish);
    for(const h of [.47,.91]) for(let j=1;j<nodes.length;j++) {
      const [a,ay]=nodes[j-1],[b,by]=nodes[j];
      const ua=uAt(a), ub=uAt(b);
      const quad=(offset:number,sign:number)=>k.quad(k.at(f,ua+offset,ay+h,a),k.at(f,ub+offset,by+h,b),
        k.at(f,ub+offset,by+h+.045,b),k.at(f,ua+offset,ay+h+.045,a),railFinish,f.u.clone().multiplyScalar(sign));
      quad(-.028,-1); quad(.028,1);
      k.quad(k.at(f,ua-.028,ay+h+.045,a),k.at(f,ua+.028,ay+h+.045,a),
        k.at(f,ub+.028,by+h+.045,b),k.at(f,ub-.028,by+h+.045,b),railFinish,f.n.clone().set(0,1,0));
    }
  }
  // Broad planted dividers in the oblique. Widths follow vertices on the mapped terrace.
  for(const [south,north] of [[977.27,974.99],[987.36,984.82],[999.99,997.19],[1010.16,1007.16]]) {
    const u=1018.72-south, w=south-north;
    const rim=(t:number)=>[k.at(f,t,landing+.37,-.64),k.at(f,t,landing+.37,.38),k.at(f,t,1.06,3.63)];
    for(const t of [u,u+w]) {
      const [a,b,c]=rim(t);
      k.face([a,b,c,k.at(f,t,.20,3.63),k.at(f,t,.20,-.64)],stone,f.u.clone().multiplyScalar(t===u?-1:1));
    }
    const [a,b,c]=rim(u), [d,e,g]=rim(u+w), up=f.n.clone().set(0,1,0);
    k.quad(a,b,e,d,'paint:#67714f',up); k.quad(b,c,g,e,'paint:#616a4a',up);
    panel(k,f,u,.20,w,.86,3.63,stone);
    for(const t of [u,u+w-.13]){
      const [j,l,m]=rim(t), [n,o,p]=rim(t+.13);
      const lift=up.clone().multiplyScalar(.025);
      k.quad(j.add(lift),l.add(lift),o.add(lift),n.add(lift),cladding,up);
      k.quad(l,m.add(lift),p.add(lift),o,cladding,up);
    }
  }
  // The two separate concrete tubs flank the upper landing in the entrance photograph.
  for(const [x,z,r] of [[672.1,963.40,.49],[672.0,970.90,.54]]) {
    k.ngon(x,z,r,landing+.006,landing+.65,stone,16);
    k.ngon(x,z,r+.034,landing+.65,landing+.69,fascia,16,'paint:#555841');
  }
}

export default {
  name:'Sidney Smith Hall', overlay:true, facades:[...walls,...additionalWalls],
  views:[
    {label:'St George steps and entrance · Mutovkin, 2001',cam:[686.855,1.68,966.298],look:[651.875,3.627,967.480],
      fov:50.909,imageSize:[1280,960],ref:refs+'mutovkin.jpg'},
    {label:'Willcocks and St George · Moffatt, 2010',cam:[705.441,1.68,1045.929],look:[685.514,6.558,1017.155],
      fov:52.768,imageSize:[1280,770],ref:refs+'moffatt.jpg'},
    {label:'St George · classroom glazing and office fins · Nat, 2010',cam:[714.982,1.68,1008.501],
      look:[684.628,5.800,991.076],fov:49.836,imageSize:[1280,720],ref:refs+'nat.jpg'},
    {label:'Huron terrace · west classroom bays · SimonP, 2009',cam:[570.267,1.68,1034.982],
      look:[590.228,7.219,1006.231],fov:56.956,imageSize:[1280,960],ref:refs+'simonp.jpg'},
    { label: "Huron stair, west doors and lobby strips (U of T Psychology)", imageSize: [1024, 768],
      cam: [574.771, 1.972, 968.099], look: [599.646, -0.508, 968.416], fov: 66.99,
      ref: "https://adultvolunteerpool.psych.utoronto.ca/wp-content/uploads/2019/09/IMG_6830-1024x768.jpg" },
    { label: "Northeast undercroft and office fins (Scott Norsworthy / TSA)", imageSize: [1200, 1497],
      cam: [707.0, 1.7, 920.0], look: [693.295, 10.712, 938.867], fov: 55.856,
      ref: "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/21044-107.jpg" },
    { label: "North office slab, parallel elevation comparison (Parkin / TSA)", imageSize: [1300, 360],
      cam: [628.83, 14.45, 935.0], look: [629.017, 14.45, 960.0], fov: 164.55,
      ref: "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/sidney-smith-hall-university-toronto-06-toronto-society-architects-archive.jpg" },
    { label: "Willcocks cafeteria and St George terrace end (Toronto Language and Cognition Lab)", imageSize: [1414, 594],
      cam: [669.0, 1.8, 1044.0], look: [659.076, -0.517, 1021.171], fov: 95.742,
      ref: "https://static.wixstatic.com/media/b40787_c758cd4609a2401d938b3e39cf851fab~mv2.png" },
    { label: "St George infill and classroom return (U of T Psychology)", imageSize: [1024, 768],
      cam: [684.487, 2.605, 965.189], look: [659.508, 1.8, 965.839], fov: 59.577,
      ref: "https://adultvolunteerpool.psych.utoronto.ca/wp-content/uploads/2019/09/IMG_6834-1024x768.jpg" },
  ],
  build(k) {
    const frame=(i:number,out:V2)=>k.edge(...walls[i].a,...walls[i].b,out);
    entrance(k,frame(0,[1,0])); classroom(k,frame(1,[1,0]),'east');
    const west=frame(6,[-1,0]);
    // The City west wall sits 3.5–4 m outside the OSM line. Keep the recessed
    // glass clear of that wall and project the stone storey over the terrace.
    west.o.addScaledVector(west.n,1.32);
    classroom(k,west,'west'); huronTerrace(k);
    const inner=k.edge(655.49,970.20,662.72,970.19,[0,-1]);
    panel(k,inner,0,4.65,inner.len,lowRoof-4.65,.025,fascia);
    shelf(k,inner,0,inner.len,4.65,-.36,.025,soffit,false);
    const south=frame(2,[0,1]), end=frame(3,[1,0]);
    office(k,south,[0,1.7,9.05,16.45,23.86,south.len],true);
    office(k,end,Array.from({length:9},(_,i)=>end.len*i/8),false);
    for(const [y0,y1,d,m] of [[.03,5.55,.46,dark],[5.55,officeRoof,.56,stone]] as const) {
      k.quad(k.at(south,south.len,y0,d),k.at(end,0,y0,d),k.at(end,0,y1,d),
        k.at(south,south.len,y1,d),m,south.n.clone().add(end.n));
    }
    // Only the upper two rows clear the classroom roof in the southeast photographs.
    const high=frame(4,[0,1]), floor=(officeRoof-5.55)/5, sill=officeRoof-2*floor;
    for(const [i,u] of [0,7.4,14.8,22.2,29.6].entries()){
      const w=Math.min(7.4,high.len-u);
      panel(k,high,u,sill,w,officeRoof-sill,.53,stone);
      for(let r=0;r<2;r++) {
        const y=sill+r*floor+.81;
        if(i>=3) glazing(k,high,u+.13,y,w-.23,floor-1.19,.558,i===4?3:4,glass);
        else panel(k,high,u+.18,y,w-.35,floor-1.19,.554,'paint:#b9b09f');
      }
      k.boxF(high,u,sill,.43,officeRoof-sill+.04,.56,1.10,stone);
    }
    const mech=frame(5,[0,1]);
    panel(k,mech,0,officeRoof+.04,mech.len,32.47-officeRoof-.04,.49,'brick:#6e635b,#766d64');
    for(let i=1;i<7;i++) panel(k,mech,mech.len*i/7,officeRoof+.05,.06,32.45-officeRoof-.05,.512,dark);
    k.boxF(mech,0,32.43,mech.len,.10,.42,.55,metal);
    forecourt(k);
    drawSidneyAdditions(k);
  },
} satisfies BuildingModel;
