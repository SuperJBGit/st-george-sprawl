import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// Hart House Circle terrace. City part 793 resolves both canted bays.
// See reference/models/hart-house.md for the registration and photo credits.
const corners: V2[] = [[979.27, 952.02], [980.38, 953.27], [983.07, 953.33],
  [984.15, 952.32], [993.98, 952.40], [995.32, 953.20], [997.40, 953.16],
  [998.20, 952.31], [1007.91, 952.21]];
const visibleEdges = [0, 1, 3, 4, 5, 7];
const field = 'rubble:#716655,#807769', dress = 'ashlar:#c3ac82';
const bevel = 'paint:#a38c68', shade = 'paint:#8f7757', lead = 'paint:#343839';
const glass = 'glass:#303737';

function panel(k: Kit, f: Frame, points: V2[], depth: number, mat: string) {
  k.face(points.map(([x, y]) => k.at(f, x, y, depth)), mat, f.n);
}

function rect(k: Kit, f: Frame, x: number, y: number, w: number, h: number, d: number, mat: string) {
  panel(k, f, [[x,y], [x+w,y], [x+w,y+h], [x,y+h]], d, mat);
}

// Each glass opening sits behind a splayed stone reveal. The twin cusp tips
// and raised centre lobe form the small trefoils seen under each transom.
function headProfile(cusped: boolean) {
  return cusped ? [[0,0],[.07,.42],[.17,.61],[.28,.56],[.32,.40],
    [.37,.78],[.5,1],[.63,.78],[.68,.40],[.72,.56],[.83,.61],[.93,.42],[1,0]]
    : [[0,0],[.12,.66],[.30,.95],[.7,.95],[.88,.66],[1,0]];
}
function light(k: Kit, f: Frame, x: number, y: number, w: number, h: number, cusped: boolean) {
  const arch = cusped ? 0.20 : 0.095;
  const head = headProfile(cusped);
  function contour(inset: number): V2[] {
    const left = x+inset, right = x+w-inset, top = y+h-inset;
    return [[left,y+inset], ...head.map(([t,v]): V2 =>
      [left+(right-left)*t, top-arch*(1-v)]), [right,y+inset]];
  }
  const outer = contour(0), inner = contour(.035);
  const front = outer.map(([t,v]) => k.at(f,t,v,.145));
  const back = inner.map(([t,v]) => k.at(f,t,v,.073));
  for (let i=0; i<front.length; i++) {
    const j=(i+1)%front.length;
    k.quad(front[i],front[j],back[j],back[i],bevel,f.n);
  }
  panel(k,f,inner,.073,glass);
  const rows = Math.max(2, Math.round(h/.28));
  for (let i=1; i<rows; i++) rect(k,f,x+.04,y+h*i/rows,w-.08,.013,.088,lead);
  for (const t of [.33,.67]) rect(k,f,x+w*t,y+.035,.012,h-arch-.045,.093,lead);
}

function windowGroup(k: Kit, f: Frame, left: number, width: number, count: number, bay: boolean) {
  const bottom = bay ? 2.96 : 3.12, top = 8.72;
  const jamb = .115, bar = .09;
  const pitch = (width-2*jamb+bar)/count;
  // A single perforated face forms jambs, transoms and the webs between cusps.
  const courses = [[bottom+.10, 4.13], [4.23, bay ? 4.91 : 5.03],
    [6.43, 7.66], [7.76, top-.12]];
  const panels = bay ? [[bottom,top]] : [[bottom,5.14],[6.31,top]];
  const openings = [];
  for (const [low,high] of panels) {
    const outlines: ReturnType<Kit['at']>[][] = [];
    for (let col=0; col<count; col++) {
      const x=left+jamb+pitch*col, w=pitch-bar;
      for (const [lo,hi] of courses.filter(([a,b]) => a>=low && b<=high)) {
        // Perforate with a rectangular aperture; the spandrel above the cusps
        // is filled separately so the recessed glass is visible through it.
        outlines.push([[x,lo],[x+w,lo],[x+w,hi],[x,hi]].map(([t,v])=>k.at(f,t,v,.145)));
        const cusp = lo>=6;
        light(k,f,x,lo,w,hi-lo,cusp);
        const a = cusp ? .20 : .095;
        const profile = headProfile(cusp);
        panel(k,f,[[x,hi+.001],[x+w,hi+.001],...profile.slice().reverse().map(([t,v]):V2=>[x+w*t,hi-a*(1-v)])],.146,dress);
      }
    }
    const frame=[[left,low],[left+width,low],[left+width,high],[left,high]];
    k.face(frame.map(([t,v])=>k.at(f,t,v,.145)),dress,f.n,outlines);
    openings.push(frame.map(([t,v])=>k.at(f,t,v)));
    for (const [x,s] of [[left,-1],[left+width,1]]) {
      k.quad(k.at(f,x,low,.145),k.at(f,x,high,.145),k.at(f,x+s*.10,high,.01),k.at(f,x+s*.10,low,.01),bevel,f.n);
    }
    k.boxF(f,left-.055,low-.09,width+.11,.085,.005,.20,dress);
    k.boxF(f,left-.09,high+.015,width+.18,.095,.008,.205,dress);
    if (!bay) for (const x of [left-.09,left+width+.015]) k.boxF(f,x,high-.11,.075,.12,.025,.185,dress);
  }
  if (bay) for (let col=0; col<count; col++) {
    const x=left+jamb+pitch*col, w=pitch-bar, mid=x+w/2;
    // Blind niches and shield blanks; heraldic devices are unresolved.
    for (const t of [.29,.71]) {
      const c=x+w*t, r=w*.15;
      panel(k,f,[[c-r,5.77],[c+r,5.77],[c+r,6.16],[c,6.32],[c-r,6.16]],.178,bevel);
    }
    const r=Math.min(.22,w*.32);
    const shield: V2[]=[[mid-r,5.68],[mid,5.64],[mid+r,5.68],[mid+r*.88,5.42],
      [mid+r*.57,5.32],[mid,5.23],[mid-r*.57,5.32],[mid-r*.88,5.42]];
    panel(k,f,shield,.232,dress);
    for(let i=0;i<shield.length;i++) {
      const a=shield[i], b=shield[(i+1)%shield.length];
      k.quad(k.at(f,...a,.157),k.at(f,...b,.157),k.at(f,...b,.232),k.at(f,...a,.232),shade);
    }
  }
  return openings;
}

// The 1924 plates and the 2014–26 street photographs identify these stone openings.
const rock='rubble:#77736b,#9b978c', limestone='ashlar:#c7bc9e', stoneEdge='paint:#ab9e82';
const metal='metal:#454743', pane='glass:#304045', slate='slate:#666b6a';
type Head='square'|'segment'|'point';
type Opening={x:number,y:number,w:number,h:number,head:Head,cols:number,depth:number,leaf?:boolean,glazedPortal?:boolean};
const opening=(x:number,y:number,w:number,h:number,cols=2,head:Head='square',depth=.20,leaf=false):Opening=>
  ({x,y,w,h,cols,head,depth,leaf});
type WallLine={label:string,a:V2,b:V2,n:V2};
const wall=(label:string,a:V2,b:V2,n:V2):WallLine=>({label,a,b,n});
const theatre=wall('Circle low theatre entrance',[969.92,952.08],[979.27,952.02],[0,1]);
const westPorch=wall('Circle west raised porch',[963.07,956.08],[969.98,955.96],[0,1]);
const eastPorch=wall('Circle east oriel porch',[1007.89,956.16],[1014.58,956.10],[0,1]);
const hallEnd=wall('Great Hall south traceried end',[1027.68,949.81],[1040.92,949.39],[0,1]);
const gallerySouth=wall('South gallery paired arcades',[1015.67,948.11],[1027.69,947.94],[0,1]);
const hallEast=wall('Great Hall east lancets',[1040.96,912.70],[1041.08,948.47],[1,0]);
const eastLower=[
  wall('Founders Patio south arch',[1052.01,938.97],[1052.33,948.42],[1,0]),
  wall('Founders Patio south pier',[1054.53,935.00],[1054.45,938.88],[1,0]),
  wall('Founders Patio central screen',[1053.38,922.30],[1053.33,935.03],[1,0]),
  wall('Founders Patio north arch',[1052.35,912.97],[1052.13,922.18],[1,0])];
const towerStreet=wall('Tower Road sash and north pointed entry',[945.08,903.36],[945.38,921.57],[-1,0]);
const towerOriel=wall('Tower Road projecting portal',[942.72,922.80],[942.76,925.06],[-1,0]);
const hoskinSash=wall('Hoskin steel casement and sill',[975.35,894.60],[982.59,894.61],[0,-1]);
const hoskinStone=wall('Hoskin north masonry close view',[1006.35,894.49],[1012.02,894.5],[0,-1]);
const courtNorth=wall('Quad north athletic range',[962.8,913.3],[1022.2,913.3],[0,1]);
const courtSouth=wall('Quad south mullioned range',[962.9,934.3],[1022.3,934.3],[0,-1]);
const courtWest=wall('Quad west gables and portal',[962.8,913.3],[962.9,934.3],[1,0]);
const courtEast=wall('Quad east gallery and terrace',[1022.2,913.3],[1022.3,934.3],[-1,0]);
const porchReturns=[
  wall('West Circle porch east stair cheek',[969.92,952.08],[969.98,955.96],[1,0]),
  wall('East Circle porch west cheek',[1007.91,952.21],[1007.89,956.16],[-1,0]),
  wall('East Circle porch east cheek',[1014.61,952.25],[1014.58,956.10],[1,0])];
const addedWalls=[...porchReturns,theatre,westPorch,eastPorch,hallEnd,gallerySouth,hallEast,...eastLower,towerStreet,towerOriel,
  hoskinSash,hoskinStone,courtNorth,courtSouth,courtWest,courtEast];

function offsetFrame(k:Kit,f:Frame,d:number){
  const a=k.at(f,0,0,d),b=k.at(f,f.len,0,d);
  return k.edge(a.x,a.z,b.x,b.z,[f.n.x,f.n.z]);
}
function front(k:Kit,line:WallLine,d=.49){return offsetFrame(k,k.edge(...line.a,...line.b,line.n),d);}
function rise(o:Opening){
  if(o.head==='square')return 0;
  return Math.min(o.h*.39,o.w*(o.head==='point'?.73:.16));
}
function openingTop(o:Opening,t:number){
  const v=Math.abs(2*t-1),r=rise(o);
  const fraction=o.head==='point'?Math.sqrt(Math.max(0,1-((v+1)/2)**2))/.8660254:Math.sqrt(Math.max(0,1-v*v));
  return o.y+o.h-r+r*fraction;
}
function outline(o:Opening):V2[]{
  const segments=o.head==='square'?1:20;
  const path:V2[]=[[o.x,o.y],[o.x+o.w,o.y]];
  for(let i=segments;i>=0;i--)path.push([o.x+o.w*i/segments,openingTop(o,i/segments)]);
  return path;
}
function offsetOpening(o:Opening,margin:number):Opening{
  return {...o,x:o.x-margin,y:o.y-margin,w:o.w+2*margin,h:o.h+2*margin};
}
function ring(k:Kit,f:Frame,outer:V2[],inner:V2[],od:number,id:number,mat:string){
  for(let i=0;i<outer.length;i++){
    const j=(i+1)%outer.length;
    k.quad(k.at(f,...outer[i],od),k.at(f,...outer[j],od),k.at(f,...inner[j],id),k.at(f,...inner[i],id),mat);
  }
}
function sash(k:Kit,f:Frame,o:Opening){
  const rim=outline(o), inner=outline(offsetOpening(o,-.055)), d=-o.depth;
  ring(k,f,outline(offsetOpening(o,.115)),rim,.048,.074,limestone);
  ring(k,f,rim,inner,.074,d+.036,stoneEdge);
  ring(k,f,inner,outline(offsetOpening(o,-.095)),d+.036,d+.048,o.leaf?'paint:#69523e':metal);
  if(o.glazedPortal){
    // Glazed leaves and narrow sidelights are visible through the successive stone orders.
    panel(k,f,inner,d,'glass:#43504c');
    for(const part of [.16,.50,.84])k.boxF(f,o.x+o.w*part-.028,o.y+.10,.056,2.52,d+.043,d+.103,metal);
    k.boxF(f,o.x+.086,o.y+2.60,o.w-.172,.069,d+.043,d+.11,stoneEdge);
    for(const margin of [.12,.22])ring(k,f,outline(offsetOpening(o,margin+.067)),outline(offsetOpening(o,margin)),.12+margin*.24,.085+margin*.24,stoneEdge);
    return;
  }
  panel(k,f,inner,d,o.leaf?'paint:#4e443a':pane);
  const base=o.y+.10, pitch=o.w/o.cols;
  if(o.leaf){
    for(let i=0;i<o.cols;i++){
      const w=pitch-.25;
      if(w>.13)rect(k,f,o.x+i*pitch+.125,base+.39,w,Math.max(.32,Math.min(o.h*.55,o.h-rise(o)-.56)),d+.021,'glass:#424940');
      k.boxF(f,o.x+(i+.84)*pitch,base+.75,.04,.25,d+.047,d+.092,metal);
    }
  }
  for(let i=1;i<o.cols;i++){
    const u=o.x+i*pitch,top=openingTop(o,i/o.cols)-.077;
    k.boxF(f,u-.043,base,.086,top-base,d+.049,d+(o.leaf?.10:.145),o.leaf?'paint:#79624a':limestone);
  }
  if(!o.leaf){
    const spring=o.y+o.h-rise(o);
    for(let i=0;i<o.cols;i++){
      const u=o.x+(i+.5)*pitch,top=openingTop(o,(i+.5)/o.cols)-.11;
      rect(k,f,u-.012,base,.024,top-base,d+.025,lead);
      if(o.head==='point'){
        // A subsidiary pointed light grows out of each stone mullion below the main head.
        const x=o.x+i*pitch+.073,w=pitch-.146;
        if(w>.24){
          const stop=Math.min(openingTop(o,(i+.22)/o.cols),openingTop(o,(i+.78)/o.cols))-.13;
          const sp=Math.min(spring,stop-.22), mid=x+w/2;
          panel(k,f,[[x,sp],[mid,stop],[x+w,sp],[x+w-.044,sp-.035],[mid,stop-.12],[x+.044,sp-.035]],d+.16,limestone);
        }
      }
    }
    const h=spring-base;
    const rows=Math.max(2,Math.round(h/.46));
    for(let i=1;i<rows;i++)rect(k,f,o.x+.10,base+h*i/rows,o.w-.20,i%4===0?.050:.018,d+.033,lead);
    if(o.h>2.1)k.boxF(f,o.x+.07,base+h*.49,o.w-.14,.073,d+.051,d+.13,stoneEdge);
    k.boxF(f,o.x-.12,o.y-.095,o.w+.24,.093,-.032,.176,limestone);
  }
}
function dressedWall(k:Kit,f:Frame,low:number,high:number,openings:Opening[],back=.48){
  const plane=(a:V2[])=>a.map(([x,y])=>k.at(f,x,y,0));
  k.face(plane([[0,low],[f.len,low],[f.len,high],[0,high]]),rock,f.n,openings.map(o=>plane(outline(o))));
  for(const o of openings)sash(k,f,o);
  for(const u of [0,f.len])k.quad(k.at(f,u,low,0),k.at(f,u,high,0),k.at(f,u,high,-back),k.at(f,u,low,-back),rock);
  k.quad(k.at(f,0,high,0),k.at(f,0,high,-back),k.at(f,f.len,high,-back),k.at(f,f.len,high,0),rock);
}
function gable(k:Kit,f:Frame,x:number,w:number,eave:number,peak:number,d:number){
  panel(k,f,[[x,eave],[x+w,eave],[x+w/2,peak]],d,rock);
  for(const [a,b] of [[x,x+w/2],[x+w,x+w/2]]){
    k.quad(k.at(f,a,eave,d+.09),k.at(f,b,peak+.08,d+.09),k.at(f,b,peak+.08,d-.39),k.at(f,a,eave,d-.39),slate);
  }
}
function battlement(k:Kit,f:Frame,y:number,spacing:number){
  k.boxF(f,.015,y-.115,f.len-.03,.11,-.04,.115,limestone);
  const n=Math.max(2,Math.round(f.len/spacing)),w=f.len/n;
  for(let i=0;i<n;i++)k.boxF(f,i*w+.065,y+.008,w*.66,.30,-.34,.06,rock);
}
function bow(k:Kit,f:Frame,center:number,w:number,y:number,h:number,d:number,head:Head='square'){
  const A=k.at(f,center-w/2,0,.065),B=k.at(f,center-w*.28,0,d),C=k.at(f,center+w*.28,0,d),D=k.at(f,center+w/2,0,.065);
  for(const [a,b,count] of [[A,B,1],[B,C,2],[C,D,1]] as const){
    const side=k.edge(a.x,a.z,b.x,b.z,[f.n.x,f.n.z]);
    const o=opening(.13,y+.24,side.len-.26,h-.53,count,head,.145);
    dressedWall(k,side,y,y+h,[o],.05);
    k.boxF(side,.007,y-.15,side.len-.014,.14,-.035,.11,limestone);
    k.boxF(side,.008,y+h+.005,side.len-.016,.11,-.04,.13,limestone);
  }
  k.face([A,B,C,D].map(p=>p.clone().setY(y+h+.002)),slate);
  const point=k.at(f,center,y-.55,.075);
  for(const [a,b] of [[A,B],[B,C],[C,D]])k.face([a.clone().setY(y-.15),b.clone().setY(y-.15),point],stoneEdge);
}
function stairs(k:Kit,f:Frame,u:number,w:number,rise:number,run:number,count:number){
  for(let i=0;i<count;i++)k.boxF(f,u,.025,w,rise*(i+1)/count,.025+run*(count-i-1)/count,.025+run*(count-i)/count-.008,limestone);
}

function circleApproach(k:Kit){
  for(const line of porchReturns){
    const cheek=front(k,line,.32);
    dressedWall(k,cheek,.04,10.81,[],.34);
    k.boxF(cheek,.02,10.72,cheek.len-.04,.13,-.06,.15,limestone);
    for(const u of [.04,cheek.len-.23])k.boxF(cheek,u,.17,.19,10.53,-.012,.095,stoneEdge);
  }
  // The 2024 doorstep photo exposes masonry beneath the near canted bay.
  // Stop at its front, below the previously checked upper interval.
  for(const i of [0,1]){
    const [x,z]=corners[i],[X,Z]=corners[i+1];
    const plinth=k.edge(x,z+.48,X,Z+.48,[0,1]);
    dressedWall(k,plinth,.035,2.20,[],.48);
    k.boxF(plinth,.012,2.08,plinth.len-.024,.11,.012,.105,stoneEdge);
  }
  const f=front(k,theatre,.56);
  const rows=[opening(2.1,.16,1.12,2.18,2,'square',.28,true),opening(5.98,.16,1.09,2.18,1,'square',.30,true)];
  for(const u of [2.23,6.10])for(const y of [3.77,7.35])rows.push(opening(u-.12,y,1.62,2.58,2));
  dressedWall(k,f,.015,10.55,rows,.57);
  k.boxF(f,7.27,.14,1.06,2.19,.012,.103,'paint:#443a35');
  rect(k,f,7.35,.30,.90,.85,.122,'paint:#6e4a46');
  rect(k,f,7.35,1.24,.90,.89,.121,'paint:#835b52');
  // Documented September 2024 theatre canopy, distinct from the current works.
  const canopy='paint:#343437',edge='paint:#29292c';
  const span=8.45,projection=1.54;
  k.quad(k.at(f,.18,2.91,0),k.at(f,.18+span,2.91,0),k.at(f,.18+span,2.65,projection),k.at(f,.18,2.65,projection),canopy);
  k.boxF(f,.18,2.53,span,.12,projection-.064,projection+.02,edge);
  const roof:V2[]=[[5.1,2.55],[8.6,2.55],[8.58,2.78],[8.26,2.96],[7.63,3.06],[6.12,3.06],[5.49,2.94],[5.1,2.75]];
  panel(k,f,roof,projection+.045,canopy);
  for(const x of [.30,3.74,8.49])k.boxF(f,x,.055,.045,2.47,projection-.12,projection-.075,metal);
  for(const [line,upper] of [[westPorch,false],[eastPorch,true]] as const){
    const p=front(k,line,.69),mid=p.len/2;
    const door=opening(mid-1.04,upper?.24:1.54,2.08,upper?3.11:3.43,2,'point',.47,true);
    const holes=[door];if(!upper)holes.push(opening(mid-1.18,5.72,2.36,3.85,3,'point',.27));
    dressedWall(k,p,.016,11.05,holes,.70);
    ring(k,p,outline(offsetOpening(door,.26)),outline(offsetOpening(door,.13)),.112,.065,limestone);
    if(upper)bow(k,p,mid,3.06,4.68,4.54,.87);
    else{
      const u=mid-1.54;
      k.boxF(p,u,door.y+door.h+.27,3.08,.17,-.04,.19,limestone);
      for(const x of [u,u+2.88])k.boxF(p,x,door.y+1.05,.18,2.72,-.032,.147,stoneEdge);
      stairs(k,p,.43,p.len-.86,1.49,3.04,9);
      // Sutherland's oblique and the theatre frontal show the flight descending east
      // from the raised porch landing. The low theatre entry stays on the pavement.
      const side=k.edge(969.99,955.96,969.92,952.08,[1,0]);
      const flight=k.edge(969.96,955.64,974.23,955.61,[0,1]);
      for(let i=0;i<10;i++)k.boxF(flight,i*flight.len/10,.035,flight.len/10-.003,1.49*(10-i)/10,-1.50,-.055,limestone);
      for(const d of [.11,-1.63]){
        const end=flight.len;
        const profile:V2[]=[[0,.04],[end,.04],[end,.44],[0,1.90]];
        panel(k,flight,profile,d,rock);
        k.quad(k.at(flight,0,1.90,d-.12),k.at(flight,end,.44,d-.12),
          k.at(flight,end,.44,d+.12),k.at(flight,0,1.90,d+.12),limestone);
        for(const u of [.2,1.55,2.91,4.10])k.boxF(flight,u,1.90-1.46*u/end,.036,.48,d-.025,d+.022,metal);
        panel(k,flight,[[.20,2.32],[4.13,.98],[4.13,.94],[.20,2.28]],d+.026,metal);
      }
      rect(k,side,1.05,4.0,1.9,1.22,.412,'paint:#344655');
    }
    gable(k,p,.10,p.len-.2,11.03,11.9,.027);
    for(const u of [.15,p.len-.43])k.boxF(p,u,.15,.28,10.8,-.032,.17,limestone);
  }
}

// Pitched south wing and grouped chimneys above the accepted terrace bay interval.
function circleRoof(k:Kit){
  const f=k.edge(963.12,952.02,1015.43,951.9,[0,1]);
  const ridge=-8.46;
  for(const eave of [.10,-16.56])k.quad(k.at(f,0,10.65,eave),k.at(f,0,14.27,ridge),
    k.at(f,f.len,14.27,ridge),k.at(f,f.len,10.65,eave),slate);
  for(const u of [0,f.len])k.face([k.at(f,u,10.64,.10),k.at(f,u,14.27,ridge),k.at(f,u,10.64,-16.56)],rock);
  for(const u of [4.42,13.60,41.12,49.50]){
    k.boxF(f,u,13.56,1.58,1.23,ridge-.51,ridge+.44,rock);
    for(let j=0;j<3;j++){
      k.boxF(f,u+j*.55,14.80,.45,1.92,ridge-.20,ridge+.24,rock);
      k.boxF(f,u+j*.55-.024,16.73,.498,.13,ridge-.23,ridge+.27,stoneEdge);
    }
  }
}
function greatHall(k:Kit){
  const f=front(k,hallEnd,.69),mid=f.len/2;
  const great=opening(mid-2.85,4.85,5.70,9.38,5,'point',.39);
  dressedWall(k,f,.025,15.84,[great],.72);
  ring(k,f,outline(offsetOpening(great,.24)),outline(offsetOpening(great,.13)),.122,.074,limestone);
  for(let i=0;i<13;i++)k.boxF(f,2+i*.73,14.86,.15,.34,.046,.22,limestone);
  k.boxF(f,1.48,15.18,f.len-2.96,.14,-.035,.21,stoneEdge);
  gable(k,f,1.18,f.len-2.36,15.82,17.18,.012);
  for(const u of [.71,f.len-.71]){
    const p=k.at(f,u,0,.13);
    k.ngon(p.x,p.z,.84,.028,14.85,rock,8);
    k.ngon(p.x,p.z,.89,14.86,15.15,limestone,8);
    k.ngon(p.x,p.z,.68,15.16,18.68,rock,8);
    k.ngon(p.x,p.z,.72,18.69,18.88,limestone,8);
    for(let i=0;i<8;i++){
      const phi=(i+.5)*Math.PI/4,dx=Math.cos(phi),dz=Math.sin(phi);
      const cf=k.edge(p.x+dx*.643-dz*.19,p.z+dz*.643+dx*.19,p.x+dx*.643+dz*.19,p.z+dz*.643-dx*.19,[dx,dz]);
      panel(k,cf,outline(opening(.09,15.58,.20,2.42,1,'point')),.028,'paint:#625d54');
    }
  }
  const g=front(k,gallerySouth,.54),arc:Opening[]=[];
  for(const u of [2.18,5.94,9.67])arc.push(opening(u-1.14,.89,2.28,3.59,2,'point',.31,true),opening(u-.79,6.04,1.58,3.39,2,'point',.235));
  dressedWall(k,g,.035,10.60,arc,.56);
  k.boxF(g,.02,10.38,g.len-.04,.14,-.05,.18,stoneEdge);
  // Low retaining wall in Weber plate 2. Path 2185 fixes the upper landing,
  // and 1737 meets the outside path at x1035.8. End the wall before the east path.
  const terrace=k.edge(1022.35,954.80,1049.65,954.67,[0,1]);
  k.boxF(terrace,.03,.02,terrace.len-.06,.76,-6.64,-.035,rock);
  k.boxF(terrace,.025,.781,terrace.len-.05,.065,-6.65,-.028,limestone);
  for(const [u,w] of [[.05,11.09],[15.67,11.48]]){
    k.boxF(terrace,u,.83,w,.76,-.28,.03,rock);
    k.boxF(terrace,u-.035,1.60,w+.07,.10,-.32,.088,limestone);
  }
  stairs(k,terrace,11.24,4.32,.82,1.70,5);
  const east=front(k,hallEast,.46);
  const upper=[2.73,6.91,10.8,14.84,18.94,22.95,26.92,31.0].map(x=>opening(x-1.13,8.58,2.26,4.18,2,'point',.23));
  dressedWall(k,east,7.94,15.61,upper,.48);
  battlement(k,east,15.62,3.62);
  const far=k.at(east,.13,0,-.18);
  k.ngon(far.x,far.z,.58,14.09,17.62,rock,8);
  k.ngon(far.x,far.z,.62,17.63,17.88,limestone,8);
  // A low slate ridge behind the end gable connects the Hall length.
  const ridgeA=k.at(east,0,16.90,-6.78),ridgeB=k.at(east,east.len,16.90,-6.78);
  for(const d of [-.53,-13.27])k.quad(k.at(east,0,14.31,d),ridgeA,ridgeB,k.at(east,east.len,14.31,d),slate);
  for(let i=0;i<eastLower.length;i++){
    const low=front(k,eastLower[i],.44);
    const holes:Opening[]=[];
    if(i===1)holes.push(opening(.36,2.12,1.69,3.07,1,'point',.265,true));
    if(i===3)holes.push(opening(6.15,2.10,1.71,3.02,1,'point',.265,true));
    // Hoarding hides grade. Continue masonry only to the edge of the photographic mask.
    const top=i===2?7.73:i===1?7.97:6.10;
    dressedWall(k,low,2.04,top,holes,.46);
    k.boxF(low,.025,top+.007,low.len-.05,.13,-.07,.17,limestone);
    if(i===2)gable(k,low,.10,low.len-.20,top,8.42,.013);
  }
}

function towerAndHoskin(k:Kit){
  const f=front(k,towerStreet,.56),holes:Opening[]=[];
  for(const [u,n] of [[3.75,3],[6.85,2],[10.50,2],[14.03,2]]){
    holes.push(opening(u-.81,6.96,1.62,2.29,n,'square',.22));
    if(u!==6.85)holes.push(opening(u-.78,2.48,1.56,2.20,n,'square',.215));
  }
  holes.push(opening(5.67,.10,2.16,4.42,2,'point',.34,true));
  dressedWall(k,f,.023,10.69,holes,.59);
  gable(k,f,.09,6.41,10.68,12.60,.02);
  const gate=front(k,towerOriel,.67);
  dressedWall(k,gate,.018,13.08,[opening(.122,.12,gate.len-.244,4.24,1,'point',.425,true)],.68);
  bow(k,gate,gate.len/2,2.64,5.56,3.77,.77);
  battlement(k,gate,13.09,.90);
  for(const [a,b] of [[[945.38,921.57],[943.97,921.52]],[[943.97,921.52],[943.97,922.80]],[[943.97,922.80],[942.72,922.80]],
    [[942.76,925.06],[943.67,925.03]],[[943.67,925.03],[943.78,927.55]],[[943.78,927.55],[945.47,927.48]]] as [V2,V2][]){
    const n:V2=[b[1]-a[1],a[0]-b[0]];
    const side=offsetFrame(k,k.edge(...a,...b,n),.12);
    dressedWall(k,side,.045,11.65,[],.135);
  }
  const n=front(k,hoskinSash,.48);
  const hopper=opening(1.12,4.31,4.46,3.1,4,'segment',.255);
  dressedWall(k,n,.025,10.62,[hopper],.50);
  // Tilt-out upper steel hopper, visible at the close Hoskin camera.
  const a=hopper.x+.11,b=hopper.x+hopper.w-.11,y=5.96;
  k.quad(k.at(n,a,y,-.048),k.at(n,b,y,-.048),k.at(n,b,y+.54,-.214),k.at(n,a,y+.54,-.214),pane);
  k.boxF(n,a,y-.036,b-a,.064,-.074,-.028,metal);
  const h=front(k,hoskinStone,.46);
  dressedWall(k,h,.035,10.62,[opening(1.40,.54,1.02,1.56,2),opening(2.97,.54,1.02,1.56,2)],.48);
  k.boxF(h,4.82,.24,.48,8.05,-.038,.43,rock);
}

function quadrangle(k:Kit){
  const north=front(k,courtNorth,.43),northLights:Opening[]=[];
  const bays=[3.85,9.48,15.30,21.52,28.42,34.47,40.71,46.87,53.25,57.38];
  for(const [i,u] of bays.entries()){
    if(i===4 || i===7){
      northLights.push(opening(u-.48,.12,.96,2.56,1,'square',.24,true),opening(u-.55,6.39,1.10,3.15,2,'point',.20));
    } else {
      const w=i===9?2.36:2.98;
      northLights.push(opening(u-w/2,1.14,w,2.08,4,'segment',.235));
      for(const dx of [-.53,.53])northLights.push(opening(u+dx-.26,5.61,.52,3.50,1,'square',.175));
    }
  }
  dressedWall(k,north,.035,10.61,northLights,.45);
  for(const u of [1.07,6.66,12.48,18.37,24.55,31.21,37.49,43.79,50.07,55.55]){
    k.boxF(north,u-.245,.063,.49,4.38,-.037,.51,rock);
    k.boxF(north,u-.185,4.45,.37,3.83,-.031,.31,rock);
    k.quad(k.at(north,u-.19,8.28,.31),k.at(north,u+.19,8.28,.31),
      k.at(north,u+.19,8.66,.02),k.at(north,u-.19,8.66,.02),limestone);
  }
  k.boxF(north,.018,10.48,north.len-.036,.125,-.025,.15,limestone);
  const south=front(k,courtSouth,.50),sashes:Opening[]=[];
  for(const u of [4.6,8.1,12.1,16.1,20.3,24.1,28.0,32.2,36.1,40.3,44.1,48.2,52.1,56.1]){
    sashes.push(opening(u-.78,1.28,1.56,2.22,2,'square',.20));
    if(![8.1,28.0,48.2].includes(u))sashes.push(opening(u-.83,5.62,1.66,2.55,3,'square',.195));
  }
  dressedWall(k,south,.035,10.53,sashes,.53);
  for(const u of [8.1,28,48.2])bow(k,south,u,3.18,5.41,3.28,.81);
  for(const u of [1.95,57.57])bow(k,south,u,3.35,.98,7.91,1.02,'point');
  k.boxF(south,.017,9.62,south.len-.034,.12,-.026,.17,stoneEdge);
  const west=front(k,courtWest,.60),middle=west.len/2,westLights:Opening[]=[];
  westLights.push({...opening(middle-1.72,.08,3.44,3.71,2,'point',.385,true),glazedPortal:true});
  for(const x of [2.05,5.18,7.69,13.46,16.04,19.05]){
    westLights.push(opening(x-.73,1.21,1.46,2.17,2));
    if(x!==5.18 && x!==16.04)westLights.push(opening(x-.78,5.56,1.56,2.41,2));
  }
  dressedWall(k,west,.028,9.0,westLights,.62);
  for(const u of [4.76,middle,16.24]){
    bow(k,west,u,2.61,5.21,2.86,.62);
    gable(k,west,u-2.02,4.04,8.98,11.31,.033);
    rect(k,west,u-.47,9.28,.94,1.0,.083,pane);
    k.boxF(west,u-.032,9.26,.064,1.04,.087,.139,limestone);
  }
  // The front eave meets a roof strip over the west range, clear of the stock lid.
  k.quad(k.at(west,0,9.02,-.06),k.at(west,west.len,9.02,-.06),
    k.at(west,west.len,10.70,-3.82),k.at(west,0,10.70,-3.82),slate);
  for(const u of [0,west.len])k.face([k.at(west,u,9.0,-.06),k.at(west,u,10.70,-3.82),k.at(west,u,9.0,-3.82)],rock);
  const east=front(k,courtEast,.52),eastLights:Opening[]=[];
  for(const u of [2.13,6.37,10.46,14.55,18.58]){
    eastLights.push(opening(u-1.18,.92,2.36,3.85,3,'point',.32),
      opening(u-.77,6.19,1.54,3.99,2,'point',.24));
  }
  dressedWall(k,east,.03,10.75,eastLights,.55);
  // The grass is in the mapped air court, bounded by the paved edge and two cross paths.
  const deck=(x:number,z:number,w:number,l:number,y:number,mat:string)=>{
    k.quad(new Vector3(x,y,z),new Vector3(x+w,y,z),
      new Vector3(x+w,y,z+l),new Vector3(x,y,z+l),mat);
  };
  deck(963.15,913.52,58.77,20.52,.075,'concrete:#bdb5a5');
  for(const [x,w] of [[967.15,21.75],[991.45,26.95]])for(const [z,l] of [[915.64,6.82],[924.9,6.63]])
    deck(x,z,w,l,.103,'paint:#77915b');
  stairs(k,east,.55,east.len-1.10,.79,2.29,5);
}

const model: BuildingModel = {
  name:'Hart House', overlay:true,
  facades:[...addedWalls.map(({label,a,b})=>({label,a,b,photos:1})),...visibleEdges.map(i=>({label:'South terrace, canted bays and paired windows',a:corners[i],b:corners[i+1],photos:i<2?1:2}))],
  views:[
    {label:'Ken Lund, south terrace and twin bays',cam:[973.42,1.7,960.66],look:[982.27,3.65,956.02],fov:48.1,imageSize:[1024,746],ref:'map-pipeline/reference/photos/hart-house/lund-south-59014.jpg'},
    {label:'Ken Lund, eastern bay and paired windows',cam:[980.27,1.7,963.26],look:[988.75,3.92,957.97],fov:43.55,imageSize:[1024,768],ref:'map-pipeline/reference/photos/hart-house/lund-south-59434.jpg'},
    {"label": "Theatre | low Circle entrance, September 2024", "cam": [974.85, 1.69, 966.25], "look": [974.91, 4.72, 952.09], "fov": 57, "imageSize": [920, 690], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/circle0.jpg"},
    {"label": "Theatre | doors and display, September 2024", "cam": [975.53, 1.72, 962.89], "look": [975.37, 3.78, 952.06], "fov": 62, "imageSize": [920, 696], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/circle1.jpg"},
    {"label": "Raised west porch | Weber plate 3", "cam": [966.49, 1.68, 968.54], "look": [966.54, 4.14, 956.08], "fov": 33, "imageSize": [654, 920], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/west-porch.jpg"},
    {"label": "East oriel porch | Weber plate 1", "cam": [1002.85, 1.74, 964.45], "look": [1012.80, 6.18, 956.00], "fov": 45, "imageSize": [658, 920], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/east-porch.jpg"},
    {"label": "Great Hall south end | Weber plate 2", "cam": [1054.1, 1.79, 978.6], "look": [1032.88, 9.42, 949.58], "fov": 53, "imageSize": [920, 607], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/hall-end.jpg"},
    {"label": "Circle approach | 1924 wide exterior", "cam": [1029.3, 1.72, 1018.3], "look": [997.16, 7.28, 950.66], "fov": 72, "imageSize": [689, 320], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/south-wide.jpg"},
    {"label": "Great Hall east | Queen’s Park", "lat": 43.6641054, "lon": -79.3935472, "heading": 247.0, "pitch": 22.0, "eye": 2.5, "fov": 75.0, "imageSize": [800, 729], "ref": "map-pipeline/reference/photos/hart-house/st_2026-08_h247_p22_1.jpg"},
    {"label": "Tower Road | winter approach", "lat": 43.6638017, "lon": -79.3953192, "heading": 73.0, "pitch": 22.0, "eye": 2.5, "fov": 75.0, "imageSize": [800, 729], "ref": "map-pipeline/reference/photos/hart-house/st_2014-04_h73_p22_1.jpg"},
    {"label": "Hoskin | single hopper sash", "lat": 43.6641479, "lon": -79.3948499, "heading": 164.0, "pitch": 22.0, "eye": 2.5, "fov": 75.0, "imageSize": [800, 729], "ref": "map-pipeline/reference/photos/hart-house/st_2024-08_h164_p22_3.jpg"},
    {"label": "Hoskin | rubble and paired sills", "lat": 43.6642303, "lon": -79.39449, "heading": 163.0, "pitch": 22.0, "eye": 2.5, "fov": 75.0, "imageSize": [800, 729], "ref": "map-pipeline/reference/photos/hart-house/st_2024-08_h163_p22_2.jpg"},
    {"label": "Quad | official west-facing garden view", "cam": [1009.6, 1.64, 924.2], "look": [962.9, 6.0, 923.9], "fov": 42, "imageSize": [920, 518], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/quad.jpg"},
    {"label": "North athletic wall | Lucas T oblique", "cam": [1018.1, 1.7, 929.7], "look": [989.8, 4.7, 913.85], "fov": 64, "imageSize": [920, 615], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/quad-n.jpg"},
    {"label": "Quad | Weber towards west gate", "cam": [1016.8, 1.72, 929.6], "look": [979.7, 4.7, 917.0], "fov": 62, "imageSize": [699, 469], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/quad-west-wide.jpg"},
    {"label": "Gallery | Weber eastern terrace", "cam": [1007.3, 1.66, 921.1], "look": [1021.6, 5.2, 929.0], "fov": 58, "imageSize": [699, 462], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/quad-east.jpg"},
    {"label": "West court | Weber gate and corner oriel", "cam": [974.2, 1.72, 921.3], "look": [963.76, 5.48, 928.3], "fov": 58, "imageSize": [667, 920], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/quad-west-detail.jpg"},
    {"label": "Sutherland 2011 | theatre at the raised porch", "cam": [987.91, 1.7, 975.71], "look": [966.48, 6.13, 954.66], "fov": 69, "imageSize": [820, 612], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/circle2.jpg"},
    {"label": "Sutherland 2011 | west porch and stair cheek", "cam": [979.34, 1.7, 972.87], "look": [967.3, 5.98, 955.7], "fov": 61, "imageSize": [820, 612], "ref": "map-pipeline/reference/photos/hart-house/builder-review/sources/circle3.jpg"},
  ],
  build(k) {
    circleApproach(k);
    circleRoof(k);
    greatHall(k);
    towerAndHoskin(k);
    quadrangle(k);
    for (const i of visibleEdges) {
      const [x,z]=corners[i], [xx,zz]=corners[i+1];
      const f=k.edge(x,z+.48,xx,zz+.48,[0,1]);
      k.boxF(f,.006,2.25,f.len-.012,.10,-.007,.11,dress);
      const back=k.edge(x,z-.08,xx,zz-.08,[0,1]);
      k.quad(k.at(f,0,10.57),k.at(f,f.len,10.57),k.at(back,f.len,10.57),k.at(back,0,10.57),field);
      for (const [t,neighbor] of [[0,i-1],[f.len,i+1]]) {
        if (!visibleEdges.includes(neighbor))
          k.quad(k.at(f,t,2.23),k.at(back,t,2.23),k.at(back,t,10.57),k.at(f,t,10.57),field);
      }
      k.boxF(f,.012,9.12,f.len-.024,.13,.002,.13,bevel);
      for(let t=1.0;t<f.len;t+=2.45) {
        const r=.09;
        panel(k,f,[[t-r,9.16],[t-r,9.03],[t,8.94],[t+r,9.03],[t+r,9.16]],.172,dress);
      }
      const openings = [];
      if (i===3 || i===7) {
        for (const at of [.32,.70]) openings.push(...windowGroup(k,f,f.len*at-.82,1.64,2,false));
      } else {
        const wide=i===1 || i===5;
        const width=wide ? f.len-.21 : Math.min(.94,f.len-.21);
        openings.push(...windowGroup(k,f,(f.len-width)/2,width,wide ? 3 : 1,true));
      }
      k.face([[0,2.23],[f.len,2.23],[f.len,10.57],[0,10.57]].map(([t,y])=>k.at(f,t,y)),field,f.n,openings);
    }
  },
};
export default model;
