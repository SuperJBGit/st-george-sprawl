import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { drawFacadeBays } from '../kit/facadeBays';

// The diagonal entrance occupies the re-entrant corner between two perpendicular wings.
// Coordinates on the pavilion run left to right as seen from King's College Circle.
const frontA: V2 = [799.61, 1207.91], frontB: V2 = [793.29, 1201.07];
const eastA: V2 = [798.24, 1212.22], eastB: V2 = [807.29, 1212.05];
const northA: V2 = [789.8, 1202.12], northB: V2 = [789.8, 1189.12];
const frontName = 'Circle entrance pavilion';
const eastName = 'Circle east wing, three rectangular bays';
const northName = 'Circle north wing, four arched bays';
const brick = 'brick:#a69b79,#c4b99e', stone = 'ashlar:#b7ad95';
const cut = 'concrete:#e5d7b9', shade = 'concrete:#b3a58f', trim = 'paint:#e1d5bd';
const slate = 'slate:#55535a', sash = 'paint:#d5d3c6', dark = 'paint:#494940';
const wood = 'paint:#445b50', panelWood = 'paint:#536858', bronze = 'metal:#aa9366';
const up = new Vector3(0, 1, 0);
type Side = {label: string; a: V2; b: V2; out: V2; photos: number};
const northEnd: Side = {label:'North end · Council Chamber return',a:[773.74,1188.78],b:[784.92,1188.66165],out:[0,-1],photos:1};
const westCouncil: Side = {label:'West court · Council Chamber and bridge landing',a:[773.71,1192.91],b:[773.89,1207.15],out:[-1,0],photos:3};
const westRange: Side = {label:'West court · central sash range',a:[774.87,1207.14],b:[775.36,1245.52],out:[-1,0],photos:1};
const southEnd: Side = {label:'Galbraith Road · south six-bay elevation',a:[774.44,1261.79],b:[790.58,1261.60],out:[0,1],photos:2};
const southReturn: Side = {label:'Galbraith Road · east stair return',a:[790.58,1261.60],b:[790.44,1257.14],out:[1,0],photos:1};
const stairCheek: Side = {label:'Galbraith Road · inner stair cheek',a:[790.85,1257.14],b:[790.80,1253.11],out:[1,0],photos:1};
const stairEntry: Side = {label:'Galbraith Road · recessed stair entrance',a:[790.80,1253.11],b:[795.20,1253.19],out:[0,1],photos:1};
const bridgeLanding: Side = {label:'West court · north service stair',a:[773.75,1189.56],b:[773.62,1192.91],out:[-1,0],photos:1};
const sides = [northEnd,westCouncil,westRange,southEnd,southReturn,stairEntry];
const survey = 'https://www.toronto.ca/legdocs/mmis/2026/pb/bgrd/backgroundfile-289429.pdf';

function rectangle(t: number, y: number, w: number, h: number): V2[] {
  return [[t,y], [t+w,y], [t+w,y+h], [t,y+h]];
}

function plate(k: Kit, f: Frame, outline: V2[], depth: number, mat: string, holes: V2[][] = []) {
  const map = (loop: V2[]) => loop.map(([t,y]) => k.at(f,t,y,depth));
  k.face(map(outline), mat, f.n, holes.map(map));
}

// Edge-on mouldings, muntins and dentils have their own depth. Strip endpoints meet exactly.
function ribbon(k: Kit, f: Frame, a: V2, b: V2, width: number, d: number, mat: string) {
  const dx=b[0]-a[0], dy=b[1]-a[1], scale=width/(2*Math.hypot(dx,dy));
  const x=-dy*scale, y=dx*scale;
  plate(k,f,[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]],d,mat);
}

function arc(cx: number, cy: number, rx: number, ry: number, segments=24): V2[] {
  return Array.from({length:segments+1}, (_,i) => {
    const a=Math.PI*i/segments;
    return [cx-rx*Math.cos(a),cy+ry*Math.sin(a)];
  });
}

function archRing(k: Kit, f: Frame, center: number, spring: number, rx: number, ry: number,
                  width: number, d: number, mat: string) {
  const outer=arc(center,spring,rx+width,ry+width), inner=arc(center,spring,rx,ry);
  plate(k,f,[...outer,...inner.reverse()],d,mat);
}

function ring(k: Kit, f: Frame, t: number, y: number, rx: number, ry: number, width: number, d: number, mat: string) {
  const oval=(r: number,s: number): V2[] => Array.from({length:24},(_,i) => {
    const a=i*Math.PI/12;
    return [t+r*Math.cos(a), y+s*Math.sin(a)];
  });
  plate(k,f,oval(rx,ry),d,mat,[oval(rx-width,ry-width)]);
}

type Light = { t: number; y: number; w: number; h: number; arch?: boolean; cols: number; rows: number; glass: string };
function aperture(k: Kit, l: Light, grow=0) {
  return k.outline(l.t-l.w/2,l.y,l.w,l.h,l.arch ? 'round' : 'rect',grow);
}

function windowLight(k: Kit, f: Frame, l: Light, face: number, mould: number) {
  const outline=aperture(k,l), left=l.t-l.w/2, right=left+l.w;
  const spring=l.y+l.h-(l.arch ? l.w/2 : 0), pane=face-.16;
  plate(k,f,outline,pane,l.glass);
  plate(k,f,aperture(k,l,mould),face+.065,cut,[outline]);
  for (let i=0; i<outline.length; i++) {
    const a=outline[i], b=outline[(i+1)%outline.length];
    k.quad(k.at(f,...a,face+.065),k.at(f,...b,face+.065),k.at(f,...b,pane),k.at(f,...a,pane),shade);
  }
  const inset=aperture(k,{...l,w:l.w-.10,h:l.h-.10,y:l.y+.05});
  plate(k,f,outline,pane+.03,sash,[inset]);
  for (let c=1; c<l.cols; c++) {
    const t=left+c*l.w/l.cols;
    const head=l.arch ? spring+Math.sqrt((l.w/2)**2-(t-l.t)**2) : spring;
    ribbon(k,f,[t,l.y+.05],[t,head-.04],.029,pane+.045,sash);
  }
  for (let r=1; r<l.rows; r++) {
    const y=l.y+(spring-l.y)*r/l.rows;
    ribbon(k,f,[left+.045,y],[right-.045,y],r===Math.ceil(l.rows/2) ? .065 : .03,pane+.058,sash);
  }
  if (l.arch) {
    ribbon(k,f,[left,spring],[right,spring],.047,pane+.066,sash);
    for (const s of [-1,1]) {
      ribbon(k,f,[l.t,spring],[l.t+s*l.w*.349,spring+l.w*.349],.026,pane+.069,sash);
    }
  }
  k.boxF(f,left-mould-.045,l.y-mould-.075,l.w+2*mould+.09,.075,face-.015,face+.17,shade);
}

function wing(k: Kit, f: Frame, centers: number[], arched: boolean) {
  const face=.48, parapet=12.26;
  const lights: Light[]=[];
  for (const [i,t] of centers.entries()) {
    lights.push({t,y:2.04,w:arched ? 1.13 : 1.18,h:arched ? 2.19 : 2.63,cols:2,rows:4,
      glass:i%2 ? 'glass:#38413e' : 'glass:#4a5552'});
    lights.push({t:t+.04,y:arched ? 6.43 : 6.40,w:arched ? 1.39 : 1.15,
      h:arched ? 3.39 : 2.13,arch:arched,cols:2,rows:arched ? 5 : 3,
      glass:arched ? 'glass:#a9b6b5' : (i%2 ? 'glass:#798b91' : 'glass:#657881')});
  }
  plate(k,f,rectangle(0,.04,f.len,parapet-.04),face,brick,lights.map(l=>aperture(k,l)));
  for (const l of lights) windowLight(k,f,l,face,l.arch ? .135 : .085);
  k.boxF(f,0,.04,f.len,.60,.27,.57,stone);
  k.boxF(f,0,.64,f.len,.13,.27,.63,shade);
  // A brick parapet with a thin coping rises above the projecting cornice on each wing.
  for (const [bottom,height,projection,mat] of [
    [10.66,.20,.64,cut],[10.86,.17,.71,shade],[11.03,.22,.84,cut],[12.26,.09,.64,shade],
  ] as const) k.boxF(f,0,bottom,f.len,height,.31,projection,mat);
}

const glazed = 'glass:#a1a6a0';
const sideFace = .48;
const blindRecess = 'brick:#968762,#b3a588';
const eaveShade = 'paint:#5e5849';

function sideShell(k: Kit, f: Frame, lights: Light[], top: number, holes: V2[][] = []) {
  plate(k,f,rectangle(0,.025,f.len,top-.025),sideFace,brick,[...holes,...lights.map(l=>aperture(k,l))]);
  for (const l of lights) windowLight(k,f,l,sideFace,l.arch ? .13 : .07);
  k.boxF(f,0,.025,f.len,.65,.28,.56,stone);
  k.boxF(f,0,.675,f.len,.16,.29,.61,shade);
  k.boxF(f,0,top-.59,f.len,.24,.26,.70,shade);
  k.boxF(f,-.015,top-.35,f.len+.03,.22,.24,.84,stone);
  k.boxF(f,-.06,top-.13,f.len+.12,.13,.23,.92,slate);
}

function quoins(k: Kit,f: Frame,end: number,top: number) {
  for(let y=1.0;y<top-.68;y+=.64) {
    k.boxF(f,end===0 ? 0 : end-.85,y,.85,.52,.45,.55,stone);
  }
}

function joinSide(k: Kit,a: Frame,t: number,b: Frame,u: number,top: number,from=0) {
  const p=k.at(a,t,from,sideFace), q=k.at(b,u,from,sideFace);
  k.quad(p,q,q.clone().setY(top),p.clone().setY(top),brick,a.n.clone().add(b.n));
}

function sideStair(k: Kit,f: Frame,t: number,width: number,height: number,depth: number,count: number) {
  const run=.31;
  for(let i=0;i<count;i++) {
    const top=height*(count-i)/count;
    const start=i===0 ? sideFace : depth+(i-1)*run;
    k.boxF(f,t-width/2,.026,width,top-.026,start,depth+i*run,stone);
  }
  for(const sign of [-1,1]) {
    const x=t+sign*(width/2-.085);
    const z0=depth-.05, z1=depth+run*(count-1);
    rod(k,k.at(f,x,height+.89,z0),k.at(f,x,height/count+.89,z1),.028,'iron');
    for(const [d,y] of [[z0,height],[(z0+z1)/2,height*.63],[z1,height/count]]) {
      rod(k,k.at(f,x,y,d),k.at(f,x,y+.89,d),.017,'iron');
    }
  }
}

function sideDoor(k: Kit,f: Frame,t: number,y: number,w: number,h: number,arch: boolean): V2[] {
  const outline=k.outline(t-w/2,y,w,h,arch ? 'round' : 'rect');
  const outer=k.outline(t-w/2,y,w,h,arch ? 'round' : 'rect',.115);
  const back=sideFace-.18;
  plate(k,f,outer,sideFace+.05,stone,[outline]);
  plate(k,f,outline,back,wood);
  // The stair landing supplies the sill at the mouth of the recess.
  k.quad(k.at(f,...outline[0],sideFace-.002),k.at(f,...outline[1],sideFace-.002),
    k.at(f,...outline[1],back),k.at(f,...outline[0],back),shade,up);
  for(let i=1;i<outline.length;i++) {
    const a=outline[i], b=outline[(i+1)%outline.length];
    const inward=f.u.clone().multiplyScalar(a[1]-b[1]).setY(b[0]-a[0]);
    k.quad(k.at(f,...a,sideFace+.05),k.at(f,...b,sideFace+.05),
      k.at(f,...b,back),k.at(f,...a,back),shade,inward);
  }
  if(arch) {
    const spring=y+h-w/2, fan=arc(t,spring,w/2-.045,w/2-.045,12);
    plate(k,f,fan,back+.018,'glass:#546767');
    const hi=spring+w/2-.055;
    ribbon(k,f,[t,spring],[t,hi],.034,back+.026,sash);
    ribbon(k,f,[t-w/2+.025,spring],[t+w/2-.025,spring],.045,back+.026,sash);
  }
  return outer;
}

function bridgeSpan(k: Kit) {
  const north: [V2,V2]=[[767.41,1189.63],[773.66,1189.56]];
  const south: [V2,V2]=[[767.46,1192.97],[773.58,1192.91]];
  const low=4.85, high=8.55;
  const corners=[...north,south[1],south[0]];
  for (const [y,normal,material] of [[low,up.clone().negate(),shade],[high,up,slate]] as const) {
    k.face(corners.map(([x,z])=>new Vector3(x,y,z)),material,normal);
  }
  for (const [points,out] of [[north,[0,-1]],[south,[0,1]]] as const) {
    const f=k.edge(...points[0],...points[1],[...out]);
    plate(k,f,rectangle(0,low,f.len,high-low),0,'glass:#637885');
    k.boxF(f,0,low,f.len,.23,0,.06,shade);
    k.boxF(f,0,high-.14,f.len,.14,0,.06,shade);
    for(let i=0;i<=5;i++) {
      k.boxF(f,i*f.len/5-.026,low+.23,.052,high-low-.37,0,.052,dark);
    }
  }
  const west=k.edge(...north[0],...south[0],[-1,0]);
  plate(k,west,rectangle(0,low,west.len,high-low),0,shade);
}

function documentedSides(k: Kit) {
  const [n,w,m,s,r,e]=sides.map(side=>k.edge(...side.a,...side.b,side.out));
  const northLights: Light[]=[];
  for(const t of [3.25,6.45,9.65]) {
    northLights.push({t,y:6.26,w:1.29,h:3.71,arch:true,cols:2,rows:5,glass:glazed});
    northLights.push({t,y:1.99,w:1.07,h:2.45,cols:2,rows:4,glass:glazed});
  }
  sideShell(k,n,northLights,12.65);
  quoins(k,n,0,12.65);
  k.boxF(n,0,5.58,n.len,.12,.44,.62,stone);

  const councilLights: Light[]=[];
  for(const t of [2.30,5.42,8.55,11.70]) {
    councilLights.push({t,y:6.22,w:1.55,h:3.63,arch:true,cols:3,rows:5,glass:glazed});
    councilLights.push({t,y:1.99,w:1.17,h:2.62,cols:2,rows:4,glass:glazed});
    k.boxF(w,t-.79,5.78,1.58,.47,.43,.59,stone);
    plate(k,w,rectangle(t-.59,5.87,1.18,.27),.61,shade);
  }
  sideShell(k,w,councilLights,12.60);
  quoins(k,w,w.len,12.60);
  k.boxF(w,0,5.56,w.len,.13,.40,.71,shade);

  // The north-west landing sits just before the short plan jog. Only its own stair and doorway are authored.
  const landing=k.edge(773.74,1188.78,773.71,1192.91,[-1,0]);
  const landingDoor=sideDoor(k,landing,.88,1.04,.88,2.32,false);
  sideShell(k,landing,[],12.60,[landingDoor]);
  sideStair(k,landing,.88,1.25,1.04,1.08,6);
  joinSide(k,n,0,landing,0,12.60);
  joinSide(k,landing,landing.len,w,0,12.60);
  bridgeSpan(k);

  const westLights: Light[]=[];
  drawFacadeBays(k,[{...westRange,bays:12,firstCenter:1.62,pitch:3.18,sills:[1.96,6.83]}],
    (_,t,y,_column,row)=>westLights.push({t,y,w:row===0 ? 1.43 : 1.34,h:row===0 ? 2.68 : 2.22,
      cols:3,rows:4,glass:glazed}));
  sideShell(k,m,westLights,12.55);
  k.boxF(m,0,5.63,m.len,.12,.44,.62,stone);
  joinSide(k,w,w.len,m,0,12.55);

  const southLights: Light[]=[], southHeadHoles: V2[][]=[];
  for(const [index,t] of [2.58,4.47,7.05,8.96,11.53,13.43].entries()) {
    southLights.push({t,y:2.48,w:1.23,h:2.55,cols:3,rows:4,glass:glazed});
    if(index<4) southLights.push({t,y:7.68,w:1.20,h:2.78,cols:3,rows:4,glass:glazed});
    const head=arc(t,10.48,.64,.77,14);
    archRing(k,s,t,10.48,.64,.77,.085,.60,stone);
    if(index>=4) {
      const panel: V2[]=[...head,[t+.64,7.64],[t-.64,7.64]];
      southHeadHoles.push(panel);
      plate(k,s,panel,.442,blindRecess);
      k.boxF(s,t-.67,7.53,1.34,.11,.44,.60,shade);
    } else {
      southHeadHoles.push(head);
      plate(k,s,head,.445,blindRecess);
    }
    if(index===5) k.window(s,t-.18,8.15,.36,1.66,{z:.43,glass:glazed,frame:sash});
  }
  sideShell(k,s,southLights,15.20,southHeadHoles);
  for(const t of [0,s.len]) quoins(k,s,t,15.20);
  k.boxF(s,0,6.25,s.len,.13,.38,.59,stone);
  for(const t of [2.58,4.47,7.05,8.96,11.53,13.43]) {
    k.boxF(s,t-.58,.83,1.16,.49,.43,.54,dark);
  }

  const returnLights: Light[]=[1.28,3.24].map(t=>({t,y:7.71,w:1.04,h:3.18,arch:true,cols:2,rows:4,glass:glazed}));
  sideShell(k,r,returnLights,15.20);
  for (const f of [s,r]) {
    for (const [y,h,out,mat] of [[12.78,.22,.66,cut],[13.00,.18,.76,eaveShade],
      [13.18,.36,.80,stone],[13.54,.16,.92,eaveShade],[13.70,.86,.79,eaveShade],[14.56,.245,.93,shade]] as const) {
      k.boxF(f,0,y,f.len,h,.44,out,mat);
    }
  }
  quoins(k,r,0,15.20);
  joinSide(k,s,s.len,r,0,15.20);
  k.boxF(r,0,6.25,r.len,.13,.38,.58,stone);

  const cheek=k.edge(...stairCheek.a,...stairCheek.b,stairCheek.out);
  sideShell(k,cheek,[{t:1.44,y:7.43,w:.91,h:2.75,arch:true,cols:2,rows:4,glass:glazed}],12.78);
  joinSide(k,r,r.len,cheek,0,12.78);
  joinSide(k,cheek,cheek.len,e,0,12.78);
  const recessDoor=sideDoor(k,e,1.06,.94,1.17,2.37,true);
  const entryLights: Light[]=[
    {t:.88,y:5.20,w:.73,h:2.04,cols:2,rows:3,glass:glazed},
    {t:3.35,y:5.41,w:1.32,h:2.52,arch:true,cols:2,rows:3,glass:glazed},
  ];
  sideShell(k,e,entryLights,12.78,[recessDoor]);
  k.boxF(e,.03,4.04,2.36,.16,.41,.83,shade);
  sideStair(k,e,1.08,1.78,.94,1.10,5);
}

/** Turned circular profile, open between successive rings to avoid coincident caps. */
function turned(k: Kit, f: Frame, t: number, d: number, profile: V2[], mat: string, sides=16) {
  const axis=k.at(f,t,0,d);
  for (let j=1; j<profile.length; j++) {
    const [y0,r0]=profile[j-1], [y1,r1]=profile[j];
    for (let i=0; i<sides; i++) {
      const a=i*2*Math.PI/sides, b=(i+1)*2*Math.PI/sides;
      const point=(angle: number,y: number,r: number) => new Vector3(axis.x+r*Math.cos(angle),y,axis.z+r*Math.sin(angle));
      const hint=new Vector3(Math.cos((a+b)/2)*(y1-y0),r0-r1,Math.sin((a+b)/2)*(y1-y0));
      k.quad(point(a,y0,r0),point(b,y0,r0),point(b,y1,r1),point(a,y1,r1),mat,hint);
    }
  }
}

function rod(k: Kit, a: Vector3, b: Vector3, radius: number, mat: string) {
  const axis=b.clone().sub(a).normalize();
  const side=new Vector3().crossVectors(axis,Math.abs(axis.y)>.95 ? new Vector3(1,0,0) : up).normalize();
  const other=new Vector3().crossVectors(axis,side);
  const offsets=Array.from({length:8},(_,i)=>side.clone().multiplyScalar(radius*Math.cos(i*Math.PI/4))
    .addScaledVector(other,radius*Math.sin(i*Math.PI/4)));
  for (let i=0;i<8;i++) {
    const p=offsets[i],q=offsets[(i+1)%8];
    k.quad(a.clone().add(p),b.clone().add(p),b.clone().add(q),a.clone().add(q),mat,p.clone().add(q));
  }
}

function stairs(k: Kit, f: Frame, c: number) {
  const width=5.54, landing=.84, tread=.35, rise=landing/5, start=.59, lip=3.25;
  const slab=(left:number,right:number,back:number,fore:number,y:number,prev:number) => {
    const a=k.at(f,left,y,back), b=k.at(f,right,y,back), d=k.at(f,left,y,fore), e=k.at(f,right,y,fore);
    k.quad(a,b,e,d,cut,up);
    k.quad(d,e,e.clone().setY(prev),d.clone().setY(prev),shade,f.n);
    for (const [p,q,n] of [[a,d,-1],[e,b,1]] as const) {
      k.quad(p,q,q.clone().setY(.015),p.clone().setY(.015),shade,f.u.clone().multiplyScalar(n));
    }
  };
  slab(c-width/2,c+width/2,start,lip,landing,landing-rise);
  for(let j=1;j<5;j++) {
    const half=width/2+j*.06;
    slab(c-half,c+half,lip+(j-1)*tread,lip+j*tread,landing-j*rise,landing-(j+1)*rise);
  }
  for(const [z,y] of [[2.61,landing],[3.78,landing-2*rise],[4.64,rise]]) {
    rod(k,k.at(f,c,y,z),k.at(f,c,y+.86,z),.022,'iron');
  }
  rod(k,k.at(f,c,landing+.86,2.59),k.at(f,c,rise+.86,4.66),.032,'iron');
  for (const sign of [-1,1]) {
    const t=c+sign*3.25;
    k.boxF(f,t-.48,.025,.96,.89,.61,3.32,stone);
    k.boxF(f,t-.51,.915,1.02,.11,.58,3.38,cut);
    turned(k,f,t,2.89,[[1.026,.18],[1.16,.18],[1.27,.085],[2.98,.045],[3.09,.13]],'iron',10);
    turned(k,f,t,2.89,[[3.09,.11],[3.17,.14],[3.58,.20]],'glass:#a2aa95',4);
    turned(k,f,t,2.89,[[3.58,.23],[3.68,.16],[3.79,.028],[3.86,.012]],'iron',4);
    for (let i=0;i<4;i++) {
      const theta=i*Math.PI/2, base=k.at(f,t,0,2.89);
      rod(k,new Vector3(base.x+.14*Math.cos(theta),3.17,base.z+.14*Math.sin(theta)),
        new Vector3(base.x+.20*Math.cos(theta),3.58,base.z+.20*Math.sin(theta)),.012,'iron');
    }
  }
}

function entrance(k: Kit, f: Frame, c: number) {
  const sill=.84, spring=3.23, radius=.89, doorDepth=.30, casing=.57;
  plate(k,f,rectangle(c-radius,sill,2*radius,spring-sill),doorDepth,wood);
  for(const sign of [-1,1]) {
    const t=c+sign*radius/2;
    for(const [y,h] of [[.99,.70],[1.81,.77],[2.73,.30]]) {
      const outer=rectangle(t-.335,y,.67,h),inner=rectangle(t-.29,y+.042,.58,h-.084);
      plate(k,f,outer,doorDepth+.023,dark,[inner]);
      plate(k,f,inner,doorDepth+.010,panelWood);
    }
    ring(k,f,t,2.22,.076,.085,.018,doorDepth+.04,bronze);
    k.boxF(f,c+sign*.125-.018,1.87,.036,.10,doorDepth+.025,doorDepth+.080,bronze);
  }
  plate(k,f,rectangle(c-.013,sill,.026,spring-sill),doorDepth+.035,dark);
  const fan=arc(c,spring,radius,radius);
  plate(k,f,fan,doorDepth+.02,'glass:#545f62');
  archRing(k,f,c,spring,radius-.055,radius-.055,.055,doorDepth+.072,sash);
  for(let i=1;i<8;i++) {
    const a=Math.PI*i/8;
    ribbon(k,f,[c+.18*Math.cos(a),spring+.13*Math.sin(a)],
      [c+(radius-.06)*Math.cos(a),spring+(radius-.06)*Math.sin(a)],.025,doorDepth+.079,sash);
  }
  archRing(k,f,c,spring,.18,.13,.026,doorDepth+.084,sash);
  plate(k,f,rectangle(c-radius,spring-.07,radius*2,.08),doorDepth+.09,sash);
  for (const sign of [-1,1]) {
    const j=sign<0 ? c-radius-.17 : c+radius;
    k.boxF(f,j,sill,.17,spring-sill,doorDepth, casing,stone);
  }
  archRing(k,f,c,spring,radius,radius,.17,casing,stone);
  archRing(k,f,c,spring,radius+.18,radius+.18,.09,casing+.035,cut);
  for(const sign of [-1,1]) {
    const t=c+sign*1.39;
    k.boxF(f,t-.29,sill,.58,.13,.69,1.30,cut);
    turned(k,f,t,1,[[.97,.27],[1.04,.29],[1.11,.235],[1.17,.23],[1.23,.20],
      [3.91,.163],[3.98,.195],[4.06,.19],[4.18,.245],[4.34,.27]],cut);
    k.boxF(f,t-.29,4.34,.58,.14,.70,1.31,shade);
    for (const dx of [-.16,.16]) ring(k,f,t+dx,4.23,.074,.075,.023,1.255,trim);
  }
  const base=4.63, rx=1.94, ry=1.14;
  k.boxF(f,c-rx,4.48,rx*2,.15,.42,1.44,cut);
  plate(k,f,arc(c,base,rx,ry),1.15,stone);
  const inner=arc(c,base,rx,ry), outer=arc(c,base,rx+.13,ry+.13);
  archRing(k,f,c,base,rx,ry,.13,1.49,cut);
  for (let i=0;i<outer.length-1;i++) {
    const a=outer[i],b=outer[i+1],p=inner[i],q=inner[i+1];
    k.quad(k.at(f,...a,.38),k.at(f,...b,.38),k.at(f,...b,1.49),k.at(f,...a,1.49),slate,up);
    k.quad(k.at(f,...p,1.15),k.at(f,...q,1.15),k.at(f,...q,1.49),k.at(f,...p,1.49),shade);
  }
  ring(k,f,c,4.94,.23,.21,.047,1.18,cut);
}

function pediment(k: Kit, f: Frame, c: number) {
  const foot=11.12, apex=13.10, half=c+.28;
  const left: V2=[c-half,foot], peak: V2=[c,apex], right: V2=[c+half,foot];
  plate(k,f,[left,peak,right],.70,stone);
  for (const [a,b] of [[left,peak],[peak,right]]) {
    ribbon(k,f,a,b,.30,.96,cut);
    ribbon(k,f,[a[0],a[1]-.21],[b[0],b[1]-.21],.10,.89,shade);
    const pts=[k.at(f,...a,1.01),k.at(f,...b,1.01),k.at(f,...b,-2.08),k.at(f,...a,-2.08)];
    k.face(pts,slate,up);
    for (let i=1;i<22;i++) {
      const u=i/22,t=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
      if (y>foot+.43) k.boxF(f,t-.042,y-.31,.084,.094,.71,.86,cut);
    }
  }
  // Low-relief armorial tablet. The small carving is abstracted from its outline.
  plate(k,f,[[c-.38,11.58],[c-.42,12.13],[c,12.26],[c+.42,12.13],[c+.38,11.58],[c,11.35]],.75,shade);
  plate(k,f,[[c-.27,11.64],[c-.30,12.06],[c,12.17],[c+.30,12.06],[c+.27,11.64],[c,11.46]],.79,cut);
  for(const s of [-1,1]) {
    ribbon(k,f,[c+s*.17,11.39],[c+s*.57,11.51],.08,.82,shade);
    ring(k,f,c+s*.55,11.56,.13,.12,.048,.82,shade);
  }
  const mast=k.at(f,c,0,-.34);
  rod(k,mast.clone().setY(apex-.12),mast.clone().setY(19.88),.036,'metal:#626864');
  turned(k,f,c,-.34,[[13.56,.06],[13.93,.25],[14.27,.042]],slate,4);
  const flag=(t:number,y:number,d:number)=>k.at(f,c+t,y,-.34+d);
  k.quad(flag(.03,19.67,0),flag(.51,19.47,.11),flag(.51,18.57,.11),flag(.03,18.77,0),'paint:#284581',f.n);
  k.quad(flag(.51,19.47,.11),flag(.98,19.04,-.02),flag(.94,18.37,-.02),flag(.51,18.57,.11),'paint:#3e6095',f.n);
}

const model: BuildingModel = {
  name:'Simcoe Hall', overlay:true,
  facades:[
    {label:frontName,a:frontA,b:frontB,photos:2},
    {label:eastName,a:eastA,b:eastB,photos:2},
    {label:northName,a:northA,b:northB,photos:2},
    ...[...sides,bridgeLanding,stairCheek].map(({label,a,b,photos})=>({label,a,b,photos})),
  ],
  views:[
    {label:'Circle entrance, SimonP, 21 June 2008',ref:'../map-pipeline/reference/photos/simcoe-hall/simonp-entrance.jpg',
      cam:[810.030,1.714,1178.639],look:[799.003,5.252,1198.824],fov:48.796,imageSize:[960,720]},
    {label:'Circle entrance and wings, Jeff Hitchcock, 4 September 2015',ref:'../map-pipeline/reference/photos/simcoe-hall/hitchcock-circle.jpg',
      cam:[806.521,1.515,1183.744],look:[796.107,6.263,1204.251],fov:85.561,imageSize:[4928,3264]},
    {label:'North end and west bridge landing · ERA Architects, 2025',ref:survey+'#page=58',
      cam:[764.509,1.000,1183.027],look:[779.496,8.954,1193.615],fov:79.30,imageSize:[581,357]},
    {label:'West Council Chamber wall · ERA Architects, 2025',ref:survey+'#page=59',
      cam:[767,3.000,1200.077],look:[785.474,10.601,1199.100],fov:107.734,imageSize:[582,355]},
    {label:'West Council Chamber oblique · ERA Architects, 2025',ref:survey+'#page=59',
      cam:[767,2.554,1202],look:[778.413,12.151,1188.672],fov:125,imageSize:[582,357]},
    {label:'Central west wall · ERA Architects, 2025',ref:survey+'#page=60',
      cam:[765.902,1,1246.463],look:[777.446,8.102,1231.756],fov:77.653,imageSize:[601,369]},
    {label:'South wall from Galbraith Road · ERA Architects, 2025',ref:survey+'#page=61',
      cam:[782.820,3.2,1276.6],look:[782.632,7.954,1257.174],fov:83.146,imageSize:[601,369]},
    {label:'Galbraith Road south and stair return · ERA Architects, 2025',ref:survey+'#page=61',
      cam:[797.339,2.401,1276.6],look:[788.301,7.454,1259.489],fov:87.256,imageSize:[582,358]},
  ],
  build(k) {
    const f=k.edge(...frontA,...frontB,[1,-1]), c=f.len/2;
    const east=k.edge(...eastA,...eastB,[0,-1]);
    wing(k,east,[1.84,5.15,8.41],false);
    // The first arched bay straddles the small notch in the City ring.
    const north=k.edge(789.8,1203.02,...northB,[1,0]);
    wing(k,north,[1.32,4.12,7.10,10.18],true);
    // The wide view shows a solid end pier, with shallow horizontal brick courses.
    // Foliage conceals the corner beyond the photographed face.
    for (let y=1.37;y<10.45;y+=.51) {
      k.boxF(north,north.len-.86,y,.86,.10,.48,.535,brick);
    }
    const upper: Light[]=[
      {t:c-1.77,y:6.09,w:.80,h:2.76,cols:2,rows:4,glass:'glass:#acb7b9'},
      {t:c,y:6.09,w:1.39,h:3.54,arch:true,cols:3,rows:5,glass:'glass:#a9b7b8'},
      {t:c+1.76,y:6.09,w:.80,h:2.76,cols:2,rows:4,glass:'glass:#acb7b9'},
    ];
    const door=k.outline(c-.89,.84,1.78,3.28,'round');
    plate(k,f,rectangle(0,.025,f.len,11.095),.49,brick,[door,...upper.map(l=>aperture(k,l))]);
    for(const l of upper) windowLight(k,f,l,.49,l.arch ? .19 : .105);
    k.boxF(f,c-2.32,5.90,4.64,.11,.49,.69,shade);
    for(const side of [-1,1]) {
      for(const distance of [2.78,4.22]) {
        const t=c+side*distance, w=.90;
        k.boxF(f,t-w/2,.04,w,.51,.45,.80,shade);
        k.boxF(f,t-w/2-.035,.55,w+.07,.14,.45,.82,cut);
        k.boxF(f,t-w/2,.69,w,8.23,.45,.73,cut);
        // Broad stones across the pilaster shafts, with shallow bed joints.
        for(let y=.99;y<8.9;y+=.49) {
          plate(k,f,rectangle(t-w/2,y,w,.012),.738,shade);
        }
        k.boxF(f,t-w/2-.075,8.92,w+.15,.19,.45,.82,shade);
        k.boxF(f,t-w/2-.105,9.11,w+.21,.16,.45,.88,cut);
        for(const dx of [-.36,.36]) {
          ring(k,f,t+dx,8.96,.12,.13,.046,.86,shade);
          ring(k,f,t+dx,8.96,.057,.062,.021,.87,trim);
        }
      }
    }
    for(const [y,h,d,mat] of [[9.56,.63,.67,stone],[10.19,.11,.78,shade],[10.30,.27,.84,cut],
      [10.57,.11,.79,shade],[10.68,.23,.94,cut],[10.91,.21,1.01,shade]] as const) {
      // The round head and keystone interrupt the lowest frieze course.
      if(y===9.56) {
        k.boxF(f,0,y,c-.65,h,.43,d,mat);
        k.boxF(f,c+.65,y,c-.65,h,.43,d,mat);
      } else k.boxF(f,-.14,y,f.len+.28,h,.39,d,mat);
    }
    for (let t=.08;t<f.len;t+=.22) k.boxF(f,t,10.53,.092,.13,.81,.91,cut);
    for (const t of [.63,1.70,f.len-1.70,f.len-.63]) ring(k,f,t,9.89,.23,.23,.029,.69,shade);
    k.boxF(f,c-.10,9.61,.20,.34,.57,.76,cut);
    pediment(k,f,c);
    // Connect the actual ends of the facing surfaces. The roof subdivision clears
    // two coarse City outline spurs which formerly projected through these junctions.
    for(const [t,wingFrame,normal] of [[0,east,[1,1]], [f.len,north,[-1,-1]]] as [number,Frame,V2][]) {
      const a=k.at(f,t,0,.49), b=k.at(wingFrame,0,0,.48);
      const cheek=k.edge(a.x,a.z,b.x,b.z,normal);
      plate(k,cheek,rectangle(0,.025,cheek.len,11.065),0,brick);
      k.boxF(cheek,0,10.52,cheek.len,.36,-.04,.22,cut);
      k.quad(k.at(cheek,0,11.09),k.at(cheek,cheek.len,11.09),
        k.at(cheek,cheek.len,11.09,-.8),k.at(cheek,0,11.09,-.8),slate,up);
    }
    entrance(k,f,c);
    stairs(k,f,c);
    documentedSides(k);
  },
};
export default model;
