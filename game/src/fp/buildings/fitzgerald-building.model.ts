import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';

type Run={ label:string; a:V2; b:V2; out:V2; photos:number };
const south:Run={label:'College · restored nine-bay block',a:[1030.02,1411.55],b:[1057.57,1411.24],out:[0,1],photos:4};
const addition:Run={label:'College · three-bay southeast addition',a:south.b,b:[1066.36,1411.14],out:[0,1],photos:2};
const west:Run={label:'Taddle Creek · historic portal and southwest wall',a:south.a,b:[1029.51,1372.29],out:[-1,0],photos:3};
// The OSM enclosure connects the southeast wing to the centre wing. City
// 898 occupies the other court, a full wing north of this photographed bay.
const court:Run={label:'South court · glass enclosure and square entrance',a:[1056.04,1400.28],b:[1055.90,1388.97],out:[1,0],photos:4};
const back:Run={label:'South court · masonry visible through glazing',a:[1044.90,1400.40],b:[1044.74,1389.02],out:[1,0],photos:3};
const courtWing:Run={label:'South court · north-facing College wing',a:[1044.9,1400.4],b:[1066.22,1400.17],out:[0,-1],photos:3};
const frontispiece:Run={label:'North court · blind arch and sash stack',a:[1045.03,1360.38],b:[1044.85,1355.63],out:[1,0],photos:1};
const wing:Run={label:'North court · south-facing wing',a:[1044.85,1355.63],b:[1056.34,1355.51],out:[0,1],photos:1};
const endReturn:Run={label:'North court · stepped east-facing end',a:wing.b,b:[1056.27,1350.25],out:[1,0],photos:1};
const innerBays:Run={label:'North court · inner sash beside blind arch',a:[1044.60,1366.45],b:[1044.49,1360.54],out:[1,0],photos:1};
const nearWing:Run={label:'North court · planted approach and near wing end',a:[1056.03,1377.75],b:[1056.10,1371.57],out:[1,0],photos:1};
const brick='brick:#80594e,#b9a098', quoin='brick:#926959,#b9a098';
const stone='paint:#c4b6a0', trim='paint:#d2c8b5', footing='ashlar:#b7b2a5', metal='metal:#444747';
const sash='paint:#c9c6b6',glass='paint:#56696b',door='paint:#24433c',dark='paint:#41423f';
const era='https://media.eraarch.ca/wp-content/uploads/2025/09/';
const photo=(suffix:string)=>era+suffix+'_StevenEvans.jpg';

function frame(k:Kit,r:Run,depth=.36){
  const f=k.edge(...r.a,...r.b,r.out);
  return {...f,o:k.at(f,0,0,depth)};
}
function face(k:Kit,f:Frame,polygon:V2[],depth:number,mat:string){
  k.face(polygon.map(([t,y])=>k.at(f,t,y,depth)),mat,f.n);
}
function strip(k:Kit,f:Frame,y:number,h:number,depth:number,mat:string){
  k.boxF(f,.006,y,f.len-.012,h,-.09,depth,mat);
}
function sashWindow(k:Kit,f:Frame,c:number,y:number,w:number,h:number,rows:number,ornate=false){
  k.window(f,c-w/2,y,w,h,{glass,frame:sash,panes:[3,rows],surround:stone,sw:.14,proj:.17,sill:trim});
  face(k,f,[[c-.086,y+h+.16],[c+.086,y+h+.16],[c+.149,y+h+.47],[c-.149,y+h+.47]],.097,trim);
  if(ornate) {
    k.boxF(f,c-w/2-.19,y+h+.16,w+.38,.23,.08,.25,stone);
    k.boxF(f,c-w/2-.25,y+h+.40,w+.50,.10,.075,.32,trim);
  }
}
function cornice(k:Kit,f:Frame,y:number){
  strip(k,f,y,.16,.23,stone);
  const n=Math.round(f.len/.40);
  for(let j=0;j<n;j++)k.boxF(f,(j+.22)*f.len/n,y+.165,.17,.13,.11,.32,stone);
  strip(k,f,y+.297,.19,.40,trim);
  strip(k,f,y+.493,.085,.47,stone);
}
function collegeBase(k:Kit,f:Frame,centres:number[],base:number){
  let last=.006;
  for(const [i,c] of centres.slice(0,4).entries()){
    const w=i<2?1.45:1.62,lo=c-w/2,hi=c+w/2,head=base-.32;
    k.boxF(f,last,.03,lo-last,base-.03,-.09,.015,footing);
    k.boxF(f,lo,head,w,base-head,-.09,.015,footing);
    k.boxF(f,lo-.007,.032,w+.014,.109,-.254,.072,footing);
    k.boxF(f,lo+.01,.12,w-.02,head-.12,-.239,-.205,i<2?'paint:#615c50':'paint:#263537');
    for(const u of [lo,hi-.075])k.boxF(f,u,.09,.075,head-.09,-.203,.084,stone);
    k.boxF(f,lo+.077,head-.069,w-.154,.069,-.198,.088,stone);
    if(i>=1){
      k.boxF(f,lo-.911,2.894,.135,.22,-.024,.153,metal);
      k.boxF(f,lo-.926,2.937,.165,.119,.147,.203,'paint:#efcd89');
    }
    if(i<2){
      for(let j=0;j<8;j++){
        const y=.34+j*.218,run=(w-.22)*(1-j/10);
        k.boxF(f,hi-.11-run,y,run,.092,-.19,-.14,'paint:#af9e80');
      }
      face(k,f,[[lo+.08,.14],[hi-.08,.14],[hi-.08,head-.08],[lo+.08,head-.08]],.030,'clearGlass:#8faaa9');
    }else{
      k.window(f,lo+.12,.13,w-.24,2.47,{z:-.160,glass:'clearGlass:#556667',frame:metal,panes:[1,1],surround:metal,sw:.051});
      k.window(f,lo+.12,2.68,w-.24,head-2.77,{z:-.151,glass:'glass:#435154',frame:metal});
      // Each College leaf closes against a narrow sidelight on its pull side.
      const narrowOnRight = i === 2;
      const stile = narrowOnRight ? hi - .47 : lo + .47;
      const pull = stile + (narrowOnRight ? -.09 : .09);
      k.boxF(f,stile-.025,.15,.050,2.43,-.10,-.047,metal);
      k.boxF(f,lo+.13,.99,w-.26,.051,-.046,-.018,metal);
      k.boxF(f,pull-.020,.43,.040,1.90,-.011,.058,trim);
    }
    last=hi;
  }
  k.boxF(f,last,.03,f.len-last-.006,base-.03,-.09,.015,footing);
  k.boxF(f,last+.51,1.412,.568,.361,.022,.066,'paint:#823d38');
  const width=centres[3]-centres[0]+3.14;
  k.boxF(f,.02,.042,width,.043,.018,6.10,'concrete:#b9b2a3');
}

function elevation(k:Kit,f:Frame,centres:number[],base:number,street:boolean,portal=-100){
  const restoredDoors=street && f.len>20;
  if(restoredDoors) collegeBase(k,f,centres,base);
  else strip(k,f,.03,base-.03,.015,footing);
  strip(k,f,base+.012,14.35,.018,brick);
  const middle=base+5.12,upper=base+9.62;
  for(const [y,h,d] of [[base-.04,.16,.22],[middle-.12,.22,.16],[upper-.05,.12,.19],[base+13.36,.26,.21]]) {
    if(portal>0 && y<12){
      const a=portal-5.255,b=portal+5.255;
      k.boxF(f,.006,y,a-.006,h,-.09,d,stone);
      k.boxF(f,b,y,f.len-b-.006,h,-.09,d,stone);
    }else strip(k,f,y,h,d,stone);
  }
  if(portal>0) face(k,f,[[portal-5.255,2.62],[portal+5.255,2.62],
    [portal+5.255,base+.04],[portal-5.255,base+.04]],.035,brick);
  cornice(k,f,upper+.09);
  for(const [i,c] of centres.entries()){
    const historicPortal=Math.abs(c-portal)<1.1;
    const ornate=street && f.len>20 && i>=2 && i<=6;
    const besidePortal=portal>0 && Math.abs(Math.abs(c-portal)-3.06)<.02;
    if(!historicPortal) {
      sashWindow(k,f,c,besidePortal?2.79:base+.63,1.56,besidePortal?3.26:3.60,6,ornate);
      sashWindow(k,f,c,besidePortal?7.95:middle+.67,1.61,2.77,5);
    }
    sashWindow(k,f,c,upper+1.03,1.59,2.04,4);
    if(!(restoredDoors && i<4) && !historicPortal && !besidePortal) {
      k.window(f,c-.64,base-1.76,1.28,1.25,{glass,frame:metal,panes:[3,2],surround:footing,sw:.085});
    }
    const parapet=base+13.78;
    // Dark recess behind short baluster groups above each opening.
    k.boxF(f,c-.71,parapet,1.42,.43,.045,.066,dark);
    for(let b=0;b<5;b++){
      const x=c-.62+b*.30;
      k.boxF(f,x,parapet+.025,.084,.36,.079,.16,trim);
      k.boxF(f,x-.024,parapet+.12,.131,.11,.17,.19,stone);
    }
  }
  strip(k,f,base+14.38,.14,.19,stone);
  for(const t of [.009,f.len-.59])for(let y=base+.32,j=0;y<base+13.24;y+=.43,j++){
    k.boxF(f,t,y,j%2?.51:.34,.385,.023,.083,quoin);
  }
}

// Solid relief in a wall frame. The short edge faces keep the mouldings legible
// from the southwest approach as well as from the frontal Evans station.
function relief(k:Kit,f:Frame,points:V2[],inner:number,outer:number,mat:string){
  face(k,f,points,outer,mat);
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    k.quad(k.at(f,...a,inner),k.at(f,...a,outer),k.at(f,...b,outer),k.at(f,...b,inner),mat);
  }
}

function rolledEnd(k:Kit,f:Frame,x:number,y:number,r:number,depth:number){
  const rim:V2[]=[];
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    rim.push([x+r*Math.cos(a),y+r*Math.sin(a)]);
  }
  relief(k,f,rim,depth-.16,depth,trim);
  for(let i=0;i<23;i++){
    const point=(j:number,thickness:number):V2=>{
      const a=j*Math.PI/14,radius=r*(.78-j*.021)+thickness;
      return [x+radius*Math.cos(a),y+radius*Math.sin(a)];
    };
    face(k,f,[point(i,0),point(i+1,0),point(i+1,.023),point(i,.023)],depth+.012,stone);
  }
}

function heritagePortal(k:Kit,f:Frame,c:number){
  const floor=1.74,steps=9,landing=1.05,tread=.265,rise=(floor-.03)/steps;
  for(let i=0;i<steps;i++){
    const width=5.12+(steps-1-i)*.091;
    k.boxF(f,c-width/2,.03+i*rise,width,rise,-.03,landing+(steps-i)*tread,footing);
  }
  for(const side of [-1,1]){
    const t=c+side*2.48;
    for(let i=0;i<=steps;i++){
      const z=landing+i*tread,y=floor+.94-i*rise;
      k.boxF(f,t-.018,y-.89,.036,.89,z,z+.038,metal);
    }
    const hand=(i:number,h:number)=>k.at(f,t,floor+.98-i*rise+h,landing+i*tread);
    k.quad(hand(0,0),hand(steps,0),hand(steps,.055),hand(0,.055),metal);
    const p=c+side*1.49;
    k.boxF(f,p-.35,floor,.70,.26,.12,.76,stone);
    k.boxF(f,p-.26,floor+.26,.52,3.67,.13,.65,stone);
    for(let j=0;j<6;j++)k.boxF(f,p-.24+j*.085,floor+.36,.032,3.45,.66,.715,trim);
    k.boxF(f,p-.32,floor+3.93,.64,.35,.10,.80,trim);
    k.boxF(f,p-.37,floor+4.29,.74,.14,.09,.86,stone);
  }
  k.boxF(f,c-1.33,floor+.005,2.66,4.46,.048,.088,stone);
  k.boxF(f,c-1.06,floor+.015,2.12,3.70,.096,.125,'paint:#988b76');
  k.window(f,c-.81,floor+.035,1.62,2.55,{z:.11,glass:door,frame:dark,panes:[2,1],surround:stone,sw:.135,proj:.31});
  for(const off of [-.69,.09])for(let i=0;i<3;i++){
    k.boxF(f,c+off,floor+.26+i*.74,.60,.52,.225,.252,'paint:#37504a');
    k.boxF(f,c+off+.046,floor+.31+i*.74,.50,.42,.256,.284,door);
  }
  for(const side of [-1,1]) k.boxF(f,c+side*.09,floor+.98,.034,.21,.29,.355,metal);
  // The fanlight is a shallow fan set into a rectangular stone head.
  const sy=floor+2.65,r=.78;
  k.boxF(f,c-1.01,sy-.05,2.02,.95,.09,.23,stone);
  const arc:V2[]=[[c-r,sy],[c+r,sy]];
  for(let j=1;j<=24;j++){const a=Math.PI*j/24;arc.push([c+r*Math.cos(a),sy+r*Math.sin(a)]);}
  face(k,f,arc,.255,'glass:#ae916c');
  for(let j=1;j<10;j++){
    const a=j*Math.PI/10;
    face(k,f,[[c-.015,sy],[c+.015,sy],[c+r*Math.cos(a)+.015,sy+r*Math.sin(a)],[c+r*Math.cos(a)-.015,sy+r*Math.sin(a)]],.283,metal);
  }
  const shelf=floor+4.82;
  k.boxF(f,c-1.75,shelf-.68,3.50,.25,.095,.61,trim);
  k.boxF(f,c-.51,shelf-.65,1.02,.17,.62,.66,stone);
  for(let i=0;i<17;i++){
    const a=i*Math.PI/16;
    const x=c+Math.cos(a)*.455,y=shelf-.494-.138*Math.sin(a);
    relief(k,f,[[x-.063,y],[x,y+.051],[x+.061,y],[x,y-.048]],.64,.707,trim);
  }
  for(let j=0;j<25;j++)k.boxF(f,c-1.745+j*.142,shelf-.48,.067,.088,.592,.782,trim);
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)k.boxF(f,c+s*1.49-.218+j*.126,shelf-.645,.075,.156,.793,.85,stone);
  }
  k.boxF(f,c-1.91,shelf-.40,3.82,.40,.10,.81,stone);
  k.boxF(f,c-2.02,shelf,4.04,.16,.08,.94,trim);
  for(const side of [-1,1]){
    const p=(u:number,y:number):V2=>[c+side*u,shelf+y];
    const body:V2[]=[p(.95,.18),p(2.02,.18),p(2.13,.30)];
    for(let i=0;i<=14;i++){
      const v=i/14;body.push(p(2.10-1.02*v,.31+.72*Math.sin(v*Math.PI/2)));
    }
    relief(k,f,body,.14,.79,stone);
    const band=body.slice(3);
    relief(k,f,[...band,...band.slice().reverse().map(([x,y]):V2=>[x,y+.10])],.79,.88,trim);
    rolledEnd(k,f,c+side*1.10,shelf+.99,.175,.94);
  }
  const sill=shelf+.37;
  sashWindow(k,f,c,sill,1.49,2.67,5);
  for(const side of [-1,1]){
    k.boxF(f,c+side*.99-.10,sill-.05,.20,2.95,.11,.32,stone);
    k.boxF(f,c+side*1.01-.14,sill+2.90,.28,.24,.11,.41,trim);
  }
  for(let j=0;j<11;j++)k.boxF(f,c-.88+j*.174,sill-.15,.036,.77,.86,.92,metal);
  k.boxF(f,c-.96,sill+.63,1.92,.065,.83,.95,metal);
  // The central wrought-iron panel has opposing scrolls between the rails.
  for(const side of [-1,1]) for(const centreY of [sill+.045,sill+.421]){
    const point=(i:number,r:number):V2=>{
      const a=i*.23,rr=.152-.0048*i+r;
      return [c+side*(.172+rr*Math.cos(a)),centreY+rr*Math.sin(a)];
    };
    for(let i=0;i<23;i++)
      face(k,f,[point(i,0),point(i+1,0),point(i+1,.024),point(i,.024)],.952,metal);
  }
  const head=sill+3.19;
  for(let j=0;j<14;j++)k.boxF(f,c-1.034+j*.152,head-.07,.08,.097,.317,.452,trim);
  for(const side of [-1,1])for(let i=0;i<2;i++)rolledEnd(k,f,c+side*(.221+.087*i),head+.562+i*.161,.092,.526);
  relief(k,f,[[c-.158,head+.697],[c-.116,head+.497],[c,head+.356],[c+.116,head+.497],[c+.158,head+.697],[c,head+.822]],.368,.509,revealStone);
  k.boxF(f,c-1.20,head,2.40,.17,.10,.49,stone);
  for(const side of [-1,1]){
    const top:V2[]=[];
    for(let i=0;i<=14;i++){
      const v=i/14;top.push([c+side*(1.25-v*1.01),head+.24+.50*(1-Math.cos(v*Math.PI))/2]);
    }
    relief(k,f,[...top,...top.slice().reverse().map(([x,y]):V2=>[x,y+.095])],.14,.45,trim);
  }
  relief(k,f,[[c-.18,head+.80],[c-.24,head+.53],[c-.15,head+.31],[c,head+.19],[c+.15,head+.31],[c+.24,head+.53],[c+.18,head+.80]],.20,.48,stone);
}

function glassCourt(k:Kit){
  const f=frame(k,court,.22),h=12.25,n=7,b=frame(k,back);
  strip(k,b,.04,3.06,.01,footing);
  strip(k,b,3.12,14.50,.01,brick);
  for(let i=0;i<4;i++){
    const c=(i+.5)*b.len/4;
    k.window(b,c-.64,.36,1.28,2.35,{glass,frame:metal,surround:stone,panes:[2,2]});
    k.window(b,c-.79,5.04,1.58,2.9,{shape:'round',glass,frame:sash,surround:stone,sw:.135,panes:[2,3]});
    sashWindow(k,b,c,9.45,1.55,2.30,4);
  }
  for(const y of [4.74,8.52,12.46])strip(k,b,y,.16,.19,stone);
  // Evans's MG_2366 shows a brick parapet and round stone panel beyond the
  // transparent roof. Continue the visible rear elevation at its mapped plane.
  const mid=b.len*.54;
  k.boxF(b,0,17.64,b.len,2.68,.012,.12,brick);
  k.boxF(b,-.04,20.32,b.len+.08,.14,.015,.22,stone);
  relief(k,b,[[mid-1.53,20.35],[mid+1.53,20.35],[mid+1.53,20.95],
    [mid,21.51],[mid-1.53,20.95]],.04,.24,brick);
  const medallion:V2[]=[];
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    medallion.push([mid+.45*Math.cos(a),20.56+.45*Math.sin(a)]);
  }
  relief(k,b,medallion,.25,.29,stone);
  const stack=k.at(b,1.28,0,-.35);
  k.chimney(stack.x,stack.z,.55,.67,17.70,22.12,brick,stone);
  const portal=f.len*.36;
  k.boxF(f,.10,3.36,f.len-.20,.92,-8.25,-7.01,'paint:#946b42');
  const roofGlass='fitzgeraldCourtGlass', frameMetal='paint:#3f5758';
  for(let i=0;i<n;i++){
    const t=i*f.len/n,w=f.len/n;
    k.boxF(f,t,.08,.069,h,-.15,.12,frameMetal);
    for(const [y,height] of [[.11,4.30],[4.52,3.32],[7.98,4.18]]){
      face(k,f,[[t+.071,y],[t+w-.014,y],[t+w-.014,y+height],[t+.071,y+height]],.027,roofGlass);
    }
    const roof=(u:number,d:number,dy:number)=>k.at(f,u,h+.17+(-d)*.072+dy,d);
    const start=t+.029,end=t+w-.026;
    k.quad(roof(start,0,0),roof(end,0,0),roof(end,-10.58,0),roof(start,-10.58,0),roofGlass);
    k.quad(roof(start,0,-.22),roof(start+.12,0,-.22),roof(start+.12,-10.58,-.22),roof(start,-10.58,-.22),frameMetal);
    k.quad(roof(start,0,-.21),roof(start,0,-.02),roof(start,-10.58,-.02),roof(start,-10.58,-.21),frameMetal);
    for(const d of [-1.72,-3.42,-5.12,-6.82,-8.52,-10.22]){
      k.quad(roof(start,d,-.08),roof(end,d,-.08),roof(end,d-.11,-.08),roof(start,d-.11,-.08),stone);
    }
  }
  for(const y of [4.45,7.89,h])strip(k,f,y,.084,.145,frameMetal);
  const outer=1.52,top=3.20,span=2.94;
  // Open the shell on its street side. The leaves sit back inside the square reveal.
  for(const side of [-1,1]) k.boxF(f,portal+side*(span/2-.085)-.085,.07,.17,top,.15,outer,trim);
  k.boxF(f,portal-span/2-.01,top+.07,span+.02,.21,.14,outer+.016,trim);
  k.boxF(f,portal-span/2+.16,.068,span-.32,.065,.13,outer+.04,footing);
  k.boxF(f,portal-1.26,.14,2.52,2.98,.30,.35,'glass:#293c40');
  for(const u of [portal-1.13,portal+.02]){
    k.window(f,u,.16,1.10,2.37,{z:.38,glass:'paint:#43545a',frame:frameMetal,surround:frameMetal,sw:.046,proj:.104});
    const hand=u<portal?u+.94:u+.12;
    k.boxF(f,hand,1.02,.042,.47,.56,.65,trim);
  }
  k.window(f,portal-1.16,2.65,2.32,.36,{z:.39,glass:'glass:#526063',frame:frameMetal,panes:[2,1]});
  const cheek=frame(k,courtWing);
  elevation(k,cheek,centres(cheek.len,7),3.09,false);
}

function roofTerrace(k:Kit){
  const r={cx:1039.78,cz:1380.3,w:5.04,d:17.8,rot:-.01};
  k.box(r,20.56,23.66,'glass:#77969f',metal);
  for(const side of ['-x','+x','-z','+z'] as const){
    const f=k.side(r,side),n=Math.round(f.len/1.42);
    for(let i=0;i<n;i++)k.boxF(f,i*f.len/n+.02,20.6,.038,2.99,.013,.049,metal);
    k.boxF(f,.01,22.20,f.len-.02,.057,.016,.057,metal);
  }
}

type CourtLight=[centre:number,y:number,width:number,height:number,rows:number];
function courtMasonry(k:Kit,f:Frame,bottom:number,top:number,finish:string,lights:CourtLight[]) {
  const ring=(t:number,y:number,w:number,h:number)=>k.outline(t,y,w,h).map(([x,yy])=>k.at(f,x,yy));
  k.face(ring(0,bottom,f.len,top-bottom),finish,f.n,lights.map(([c,y,w,h])=>ring(c-w/2,y,w,h)));
  const recessed={...f,o:k.at(f,0,0,-.17)};
  for(const [c,y,w,h,rows] of lights){
    // The kit returns the stone jambs from the proud rim to the set-back glass.
    k.window(recessed,c-w/2,y,w,h,{glass,frame:sash,panes:[3,rows],surround:trim,sw:.105,proj:.204,sill:stone});
  }
}
function courtCanopy(k:Kit,cx:number,cz:number,r:number,base:number,ht:number,seed:number,light=false) {
  const colours=['paint:#597b43','paint:#72944f','paint:#456437','paint:#839953'];
  const stem=k.edge(cx,cz,cx+1,cz,[0,1]);
  let state=seed+1921;
  const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;};
  const isTree=ht>2,clusters=light?(isTree?13:4):(isTree?22:6);
  for(let i=0;i<clusters;i++){
    const u=(i+.5)/clusters,angle=i*2.39996+random()*.54;
    const reach=r*Math.sqrt(1-(2*u-1)**2)*(.52+.39*random());
    const x=reach*Math.cos(angle),z=reach*Math.sin(angle),y=base+ht*(.10+.82*u);
    if(isTree && i%3===0){
      const a=k.at(stem,0,base-.42+.40*u,0),tip=k.at(stem,x,y,z);
      k.face([a,k.at(stem,.052,base-.42+.40*u,.024),tip],'paint:#564b3b');
      k.face([a,k.at(stem,-.024,base-.42+.40*u,.041),tip],'paint:#564b3b');
    }
    const size=r*(isTree?.36:.44);
    for(let leaf=0;leaf<(light?(isTree?16:10):(isTree?38:18));leaf++){
      const theta=random()*Math.PI*2,up=2*random()-1;
      const radius=size*Math.sqrt(1-up*up)*(.45+.55*random());
      const xx=x+radius*Math.cos(theta),zz=z+radius*Math.sin(theta),yy=y+up*size*.64;
      const w=size*(.18+.17*random()),t=theta+1.1;
      const dx=w*Math.cos(t),dz=w*Math.sin(t);
      k.quad(k.at(stem,xx-dx,yy,zz-dz),k.at(stem,xx,yy+w*.62,zz),
        k.at(stem,xx+dx,yy+w*.23,zz+dz),k.at(stem,xx+.21*w,yy-w*.61,zz-.18*w),
        colours[(leaf+i)%colours.length]);
    }
  }
}
function northCourt(k:Kit) {
  for(const [run,count] of [[wing,4],[innerBays,2],[endReturn,1],[nearWing,1]] as const){
    const f=frame(k,run),lights:CourtLight[]=[];
    for(const c of centres(f.len,count)){
      lights.push([c,3.93,1.56,3.60,6],[c,9.09,1.61,2.77,5],[c,14.04,1.59,2.04,4]);
    }
    strip(k,f,.03,3.27,.012,footing);
    courtMasonry(k,f,3.31,17.70,brick,lights);
    for(const y of [3.29,8.31,13.00])strip(k,f,y,.135,.17,stone);
    cornice(k,f,13.24);
    strip(k,f,17.62,.15,.22,trim);
    const attic={...f,o:k.at(f,0,0,-.068)};
    const topLights:CourtLight[]=centres(f.len,count).map(c=>[c,18.24,.92,1.56,3]);
    courtMasonry(k,attic,17.77,20.61,brick,topLights);
    strip(k,attic,20.58,.19,.17,trim);
    for(const t of [.004,f.len-.46])for(let j=0;j<22;j++){
      k.boxF(f,t,3.53+j*.44,j%2?.29:.43,.40,.012,.078,quoin);
    }
  }
  const a=frame(k,wing),b=frame(k,endReturn);
  const cross=(y:number,d:number)=>k.at(a,a.len+.36+d,y,d);
  for(const [lo,hi,depth,mat] of [[.03,3.30,.012,footing],[3.31,17.70,0,brick],
    [3.29,3.425,.17,stone],[8.31,8.445,.17,stone],[13,13.135,.17,stone],
    [13.24,13.40,.23,stone],[13.537,13.727,.40,trim],[13.733,13.818,.47,stone],
    [17.62,17.77,.22,trim],[17.77,20.61,-.068,brick],[20.58,20.77,.102,trim]] as const){
    k.quad(k.at(a,a.len,lo,depth),cross(lo,depth),cross(hi,depth),k.at(a,a.len,hi,depth),mat,a.n);
    k.quad(cross(lo,depth),k.at(b,0,lo,depth),k.at(b,0,hi,depth),cross(hi,depth),mat,b.n);
  }
  const n=frame(k,frontispiece),mid=n.len/2;
  const left=mid-1.09,right=mid+1.09;
  for(const [x,w] of [[0,left],[right,n.len-right]])k.boxF(n,x,.06,w,19.99,-.09,0,brick);
  const stoneStack={...n,o:k.at(n,left,0,.055),len:right-left};
  courtMasonry(k,stoneStack,.06,18.40,stone,[4.5,9.04,13.42].map(y=>[stoneStack.len/2,y,1.34,2.80,4]));
  face(k,n,k.outline(mid-.88,16.83,1.76,1.32,'round'),.072,trim);
  face(k,n,k.outline(mid-.68,16.99,1.36,.99,'round'),.086,stone);
  for(let j=1;j<8;j++){
    const angle=Math.PI*j/8,dx=Math.cos(angle),dy=Math.sin(angle);
    face(k,n,[[mid,17.30],[mid+.60*dx-.012*dy,17.30+.60*dy],
      [mid+.60*dx+.012*dy,17.30+.60*dy]],.092,trim);
  }
  face(k,n,[[mid-.86,3.80],[mid,4.11],[mid+.86,3.80]],.18,trim);
  k.boxF(n,mid-.85,2.72,1.70,1.06,.058,.078,dark);
  k.boxF(n,left,18.41,right-left,1.64,-.09,0,brick);
  // The garden photograph shows a low retaining edge and an open approach rail.
  const bed:V2[]=[[1044.82,1360.60],[1052.62,1360.20],[1052.54,1364.07],[1044.90,1366.50]];
  k.prism(bed,.08,.46,footing,'paint:#66715a');
  const lip=k.edge(1044.90,1366.50,1052.54,1364.07,[0,1]);
  k.boxF(lip,0,.455,lip.len,.105,-.11,.075,stone);
  for(let i=0;i<11;i++){
    const x=1045.48+(i%6)*1.08,z=1361.47+Math.floor(i/6)*1.35+.18*Math.sin(i);
    courtCanopy(k,x,z,.71+.12*Math.cos(i),.45,.55+.18*Math.sin(i),i);
  }
  const rightBed:V2[]=[[1052.72,1358.40],[1055.98,1358.08],[1056.03,1362.10],[1053.48,1363.35]];
  k.prism(rightBed,.08,.34,footing,'paint:#627454');
  for(const [x,z,r,ht,seed] of [[1054.20,1360.30,1.65,4.26,2],[1055.52,1358.95,1.46,4.0,4]]){
    k.ngon(x,z,.086,.35,2.79,'paint:#564b3b',8);
    courtCanopy(k,x,z,r,2.1,ht,seed);
  }
  const rail=k.edge(1048.2,1370.4,1055.4,1363.3,[1,1]);
  for(let i=0;i<=24;i++)k.boxF(rail,i*rail.len/24,.073,.034,1.04,-.021,.021,'paint:#333a36');
  for(const y of [.36,1.10])k.boxF(rail,0,y,rail.len+.035,.038,-.028,.028,'paint:#333a36');
}
const centres=(length:number,count:number)=>Array.from({length:count},(_,i)=>(i+.5)*length/count);
// AlbertC, 3 April 2025. The north entrance projects ahead of the two side fields.
// Positions are on the City edges. Keep the offsets out of the coverage records.
const flank:Run={label:'Taddle Creek · northwest well and sash run',a:[1027.69,1343.04],b:[1028.07,1372.30],out:[-1,0],photos:3};
const leftField:Run={label:'North · western two bays',a:flank.a,b:[1035.80,1342.95],out:[0,-1],photos:1};
const gable:Run={label:'North · projecting entrance and crest',a:[1035.79,1341.57],b:[1048,1341.44],out:[0,-1],photos:1};
const eastField:Run={label:'North · first two bays beyond entrance',a:[1048.02,1342.83],b:[1056.13,1342.74],out:[0,-1],photos:1};
const join:Run={label:'Southeast court · exposed masonry at glazed joint',a:[1055.9,1388.97],b:[1055.96,1383.91],out:[1,0],photos:1};
const april=(i:number)=>'https://urbantoronto.ca/forum/attachments/20250403_'+['151744','151832','151855'][i]+'-jpg.'+(641284+i)+'/';
const railIron='paint:#26292b', revealStone='paint:#afa89b', nwBrick='brick:#834f42,#b59686';

function recessedField(k:Kit,f:Frame,y0:number,y1:number,mat:string,lights:CourtLight[],opening?:V2[]){
  const rect=(x:number,y:number,w:number,h:number,d=0)=>k.outline(x,y,w,h).map(([u,v])=>k.at(f,u,v,d));
  const holes=lights.map(([c,y,w,h])=>rect(c-w/2,y,w,h));
  if(opening)holes.push(opening.map(([x,y])=>k.at(f,x,y)));
  k.face(rect(0,y0,f.len,y1-y0),mat,f.n,holes);
  for(const [c,y,w,h,rows] of lights){
    const x=c-w/2, mould=y>2.58 ? .145 : .057, back=-.181;
    const rim=rect(x-mould,y-mould,w+2*mould,h+2*mould,.064);
    const inner=rect(x,y,w,h,.064),pane=rect(x,y,w,h,back);
    k.face(rim,y>2.58?stone:footing,f.n,[inner]);
    k.face(pane,y<2.58?'paint:#474c49':'glass:#4b5a5f',f.n);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      const dir=k.at(f,c,y+h/2).sub(inner[i].clone().lerp(inner[j],.5));
      k.quad(inner[i],inner[j],pane[j],pane[i],revealStone,dir);
      k.quad(rim[i],rim[j],rim[j].clone().addScaledVector(f.n,-.07),rim[i].clone().addScaledVector(f.n,-.07),trim,dir.negate());
    }
    // Narrow muntins use single faces and deeper rails use returned solids.
    for(let i=1;i<4;i++)k.face(rect(x+w*i/4-.016,y,.032,h,back+.022),sash,f.n);
    for(let j=1;j<rows;j++)k.face(rect(x,y+h*j/rows-.016,w,.032,back+.037),sash,f.n);
    k.boxF(f,x+.008,y+h*.50-.033,w-.016,.071,back+.01,back+.088,sash);
    k.boxF(f,x-.069,y-.124,w+.138,.106,-.177,.138,stone);
    if(y>2.58){
      face(k,f,[[c-.087,y+h+.15],[c+.087,y+h+.15],[c+.164,y+h+.415],[c-.164,y+h+.415]],.039,trim);
      k.boxF(f,x-.133,y-.527,w+.266,.39,-.018,.029,stone);
    }
  }
}

function parapet(k:Kit,f:Frame,slots:number[]){
  strip(k,f,16.122,.181,.173,stone);
  strip(k,f,17.24,.123,.135,stone);
  for(const c of slots){
    k.boxF(f,c-.763,16.521,1.526,.495,.005,.039,dark);
    for(let j=0;j<5;j++){
      const x=c-.636+.311*j;
      k.boxF(f,x,16.535,.079,.462,.028,.119,trim);
      k.boxF(f,x-.026,16.574,.131,.129,.114,.14,stone);
    }
  }
}

function northField(k:Kit,f:Frame,slots:number[],middle=false,westSide=false){
  const first:CourtLight[]=[],base:CourtLight[]=[], c=f.len/2;
  for(const [i,x] of slots.entries()){
    const centre=middle && i===1;
    if(!centre){
      base.push([x,.204,1.39,1.97,4]);
      first.push([x,3.665,1.55,3.56,6]);
    }
    first.push([x,8.715,1.584,2.917,6],[x,13.39,1.54,2.071,4]);
    if(middle)first.push([x,17.841,1.281,1.999,4]);
    if(westSide && (i===2 || i===6)){
      for(const [y,h] of [[3.181,4.11],[8.35,3.34]]){
        for(const s of [-1,1])k.boxF(f,x+s*.995-.067,y,.134,h,-.012,.135,trim);
        k.boxF(f,x-1.129,y+h,2.258,.183,-.012,.209,stone);
        k.boxF(f,x-1.262,y+h+.194,2.524,.115,-.012,.291,trim);
      }
    }
  }
  const opening=(y:number,h:number)=>middle?k.outline(c-.982,y,1.964,h):undefined;
  recessedField(k,f,-.079,2.986,footing,base,opening(1.303,1.682));
  recessedField(k,f,2.986,middle?20.668:17.276,nwBrick,first,opening(2.987,3.579));
  for(const [y,h,d] of [[2.627,.202,.217],[2.846,.175,.254],[7.929,.254,.131],[12.269,.29,.187],[15.927,.188,.166]]){
    if(middle&&y<3){
      for(const t of [.007,c+1.40])k.boxF(f,t,y,c-1.407,h,-.096,d,stone);
    }else strip(k,f,y,h,d,stone);
  }
  cornice(k,f,12.572);
  if(!middle)parapet(k,f,slots);
  else strip(k,f,17.346,.095,.091,stone);
  for(const t of [.017,f.len-.495])for(let j=0;j<(middle?39:33);j++){
    const w=j%2?.369:.477;
    k.boxF(f,t,3.079+j*.429,w,.386,-.02,.03,quoin);
  }
}

function northDoor(k:Kit,f:Frame){
  const c=f.len/2;
  // Tall square-headed portal and the pale, deeply shadowed leaf in 641284.
  k.boxF(f,c-1.056,1.19,2.112,5.43,-.28,-.207,'ashlar:#bfb6a4');
  // Photograph resolves a pale recess but no hardware. Continue the lining into the head.
  for(const y of [1.586,4.909,5.922])k.boxF(f,c-.979,y,1.958,.055,-.209,-.176,revealStone);
  k.boxF(f,c-.982,6.198,1.964,.13,-.234,.071,trim);
  for(const s of [-1,1])k.boxF(f,c+s*.918-.061,1.227,.122,4.985,-.246,.063,stone);
  for(const s of [-1,1]){
    const t=c+s*1.163;
    k.boxF(f,t-.19,1.246,.38,5.349,-.249,.277,stone);
    k.boxF(f,t-.138,1.398,.276,4.931,.281,.379,trim);
    k.boxF(f,t-.26,6.392,.52,.282,.028,.462,stone);
    k.boxF(f,t-.245,1.315,.49,.37,-.134,.422,footing);
  }
  k.boxF(f,c-1.162,6.329,2.324,.244,-.257,.255,stone);
  k.boxF(f,c-1.495,6.574,2.99,.164,-.12,.516,trim);
  k.boxF(f,c-1.36,6.737,2.72,.557,-.042,.341,stone);
  k.boxF(f,c-1.653,7.309,3.306,.175,-.051,.638,trim);
  for(const side of [-1,1]){
    const arc=(i:number,r:number):V2=>[c+side*(.918+Math.cos(i*Math.PI/20)*r),7.49+Math.sin(i*Math.PI/20)*r];
    const outline:V2[]=[[c+side*.906,7.492]];
    for(let i=0;i<=10;i++)outline.push(arc(i,.696));
    relief(k,f,outline,.069,.546,stone);
    for(let j=0;j<10;j++)relief(k,f,[arc(j,.701),arc(j+1,.701),arc(j+1,.798),arc(j,.798)],.078,.636,trim);
    rolledEnd(k,f,c+side*.889,8.133,.156,.715);
  }
  for(let j=0;j<10;j++)k.boxF(f,c-.777+.17*j,7.485,.032,.742,.54,.636,railIron);
  k.boxF(f,c-.82,8.225,1.64,.054,.51,.666,railIron);
  for(let j=0;j<18;j++)k.boxF(f,c-1.535+j*.177,7.177,.085,.113,.316,.485,trim);
  for(let j=0;j<10;j++){
    const a=j*Math.PI/9;
    const x=c+.554*Math.cos(a),y=7.056-.228*Math.sin(a);
    relief(k,f,[[x-.095,y],[x,y+.082],[x+.087,y],[x,y-.068]],.312,.41,trim);
  }
  for(const side of [-1,1])relief(k,f,[[c+side*1.13,11.79],[c,12.212],[c,12.35],[c+side*1.13,11.93]],.081,.31,trim);
  // Short approach with level landing at the base of the recessed doorway.
  for(let i=0;i<7;i++){
    const h=.188;
    k.boxF(f,c-1.891,-.026+i*h,3.782,h-.003,-.238,3.335-i*.311,footing);
  }
  k.boxF(f,c-1.87,1.221,3.74,.116,-.266,1.475,footing);
  for(const sign of [-1,1]){
    const t=c+sign*1.673;
    for(let i=0;i<=7;i++)k.boxF(f,t-.021,1.203-.188*i,.042,1.081,1.18+i*.305,1.222+i*.305,railIron);
    for(const side of [-.026,.026]){
      const at=(i:number,y:number)=>k.at(f,t+side,y-.188*i,1.19+i*.305);
      k.quad(at(0,2.251),at(7,2.251),at(7,2.328),at(0,2.328),railIron,f.u.clone().multiplyScalar(side));
    }
    k.boxF(f,t-.024,2.259,.048,.065,.13,1.228,railIron);
  }
}

function northCrest(k:Kit,f:Frame){
  const c=f.len*.5;
  relief(k,f,[[-.014,20.58],[f.len+.014,20.58],[c,23.032]],-.621,.033,nwBrick);
  strip(k,f,20.492,.179,.229,trim);
  for(const sign of [-1,1]){
    const end=c+sign*(c+.215);
    relief(k,f,[[end,20.566],[c,23.023],[c,23.367],[end,20.91]],-.637,.275,stone);
    relief(k,f,[[end,20.895],[c,23.366],[c,23.45],[end,20.98]],-.66,.312,metal);
  }
  // Carved cartouche, flanking scrolls and shallow leaf silhouettes. Lettering is unreadable.
  relief(k,f,[[c-.464,21.827],[c-.353,21.103],[c,20.843],[c+.353,21.103],[c+.464,21.827],[c,22.021]],.042,.234,stone);
  relief(k,f,[[c-.296,21.679],[c-.24,21.181],[c,21.012],[c+.24,21.181],[c+.296,21.679],[c,21.823]],.235,.27,revealStone);
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const x=c+side*(.565+i*.367),y=21.053+.151*Math.sin(i*2);
    relief(k,f,[[x-.18,y],[x,y+.188],[x+.109*side,y+.39],[x+.204,y+.15],[x+.134,y-.08]],.049,.152,trim);
    if(i%3===0)rolledEnd(k,f,x,y+.197,.131,.207);
  }
}
function fieldJoins(k:Kit,a:Frame,t:number,b:Frame,u:number,dir:Frame['n'],limit=17.36){
  const fill=(y:number,h:number,d:number,mat:string)=>{
    const p=k.at(a,t,y,d),q=k.at(b,u,y,d);
    k.quad(p,q,q.clone().setY(y+h),p.clone().setY(y+h),mat,dir);
  };
  fill(-.08,3.066,0,footing);fill(2.986,limit-2.986,0,nwBrick);
  for(const [y,h,d] of [[2.627,.202,.217],[2.846,.175,.254],[7.929,.254,.131],[12.269,.29,.187],[12.58,.157,.23],[12.871,.19,.4],[13.067,.087,.469],[15.927,.188,.166]])fill(y,h,d,stone);
}
function guard(k:Kit,f:Frame,lo:number,hi:number,dist:number){
  const w=hi-lo,post=Math.ceil(w/.175);
  k.boxF(f,lo,-.052,w,.23,dist-.117,dist+.111,footing);
  for(const [y,h,d] of [[-.052,.23,.117],[.237,.048,.04],[1.141,.048,.04]]){
    k.quad(k.at(f,lo,y,dist-d),k.at(f,hi,y,dist-d),k.at(f,hi,y+h,dist-d),k.at(f,lo,y+h,dist-d),y<0?footing:railIron,f.n.clone().negate());
  }
  for(const y of [.237,1.141])k.boxF(f,lo+.004,y,w-.008,.048,dist-.04,dist+.04,railIron);
  for(let i=0;i<=post;i++){
    const t=lo+.04+i*(w-.08)/post;
    const p=k.at(f,t,0,dist);
    if(i%7===0 || i===post)k.ngon(p.x,p.z,.033,.163,1.163,railIron,4);
    else{
      const q=(dx:number,y:number,z:number)=>k.at(f,t+dx,y,dist+z);
      k.quad(q(-.016,.163,0),q(.016,.163,0),q(.016,1.163,0),q(-.016,1.163,0),railIron);
      k.quad(q(0,.163,-.016),q(0,.163,.016),q(0,1.163,.016),q(0,1.163,-.016),railIron);
    }
  }
}
function fitzSite(k:Kit,w:Frame,n:Frame,front:Frame,e:Frame){
  // A narrow curb and real side guards, without excavating the shared grade.
  guard(k,w,.09,w.len-.41,.989);
  for(const t of [.12,w.len-.5]){
    const a=k.at(w,t,0,.069),b=k.at(w,t,0,1.01);
    guard(k,k.edge(a.x,a.z,b.x,b.z,[0,-1]),0,.91,.008);
  }
  guard(k,n,.114,n.len-.09,1.194);
  guard(k,e,.16,e.len-.69,1.23);
  for(const [a,b] of [[.16,front.len/2-1.948],[front.len/2+1.943,front.len-.11]])guard(k,front,a,b,1.029);
  // AlbertC 641285. Retain the mapped tree and existing globe lamps.
  for(const [x,z] of [[1025.20,1351.44],[1025.49,1358.81]]){
    k.ngon(x,z,.11,-.15,4.733,'paint:#584940',7);
  }
  // Narrow mulched beds at the existing grade, stopping before path 269 bends.
  k.prism([[1024.526,1344.45],[1026.169,1344.45],[1026.32,1359.77],[1024.96,1359.77]],-.049,.035,'paint:#4f483d','paint:#534f42');
  k.prism([[1026.624,1373.13],[1028.981,1373.13],[1029.039,1380.73],[1026.73,1380.73]],-.047,.026,'paint:#4f483d','paint:#534f42');
  // Bench parallel to the historic west passage, before the start of the steps.
  const seat:V2[]=[[1026.78,1374.16],[1027.43,1374.17],[1027.47,1380.42],[1026.82,1380.43]];
  k.prism(seat,.403,.498,'paint:#86735c','paint:#ac967c');
  for(let z=1374.55;z<1380.4;z+=1.369)k.ngon(1027.126,z,.157,-.068,.41,railIron,4);
  // Evans MG2191 and MG2366. Return planters outside the door approaches.
  for(const [x,z,wid,len] of [[1029.95,1413.51,1.63,4.29],[1043.71,1413.48,2.23,4.33],[1056.66,1386.18,1.76,4.18]]){
    const bed:V2[]=[[x,z],[x+wid,z],[x+wid,z+len],[x,z+len]];
    k.prism(bed,-.056,.371,footing,'paint:#50483d');
    for(const s of [x+.078,x+wid-.078]){
      const lip=k.edge(s,z,s,z+len,[1,0]);
      k.boxF(lip,.009,.373,lip.len-.018,.083,-.078,.078,trim);
    }
  }
}
function fitzSeason(k:Kit){
  for(const [x,z,s] of [[1025.20,1351.44,11],[1025.49,1358.81,29]])
    courtCanopy(k,x,z,1.55,3.81,4.68,s,true);
  for(const [x,z] of [[1030.816,1413.53],[1044.827,1413.58],[1057.57,1386.20]])
    for(let j=0;j<5;j++)courtCanopy(k,x+.166*Math.cos(j*3),z+.492+.768*j,.611,.363,.542+.122*Math.sin(x+j),89+j,true);
}

function northAndWest(k:Kit){
  const w=frame(k,flank),n=frame(k,leftField),g=frame(k,gable),e=frame(k,eastField);
  northField(k,w,centres(w.len,9),false,true);
  northField(k,n,[3.04,6.13]);
  northField(k,e,[1.98,5.07]);
  northField(k,g,[2.57,g.len/2,g.len-2.57],true);
  northDoor(k,g);
  northCrest(k,g);
  fieldJoins(k,w,0,n,0,w.n.clone().add(n.n));
  fieldJoins(k,n,n.len,g,0,w.n);
  fieldJoins(k,g,g.len,e,0,w.n.clone().negate());
  const end=frame(k,west);
  const corner=k.edge(1027.71,1372.64,1029.27,1372.65,[0,1]);
  k.boxF(corner,.001,-.098,corner.len,3.12,-.57,0,footing);
  k.boxF(corner,.002,3.014,corner.len-.002,14.309,-.59,.008,nwBrick);
  for(const [y,d] of [[2.803,.204],[7.938,.144],[12.625,.354],[16.048,.175]])k.boxF(corner,.018,y,corner.len-.036,.184,-.541,d,stone);
  k.boxF(end,end.len-.349,.035,.385,17.80,-.259,.003,brick);
  // Visible north cheeks and cornice undersides at the stepped frontispiece.
  for(const side of [-1,1]){
    const t=side<0?0:g.len, u=t+.168*side;
    const sidePlane=k.edge(k.at(g,u,0).x,k.at(g,u,0).z,k.at(g,u,0,-4.198).x,k.at(g,u,0,-4.198).z,[side,0]);
    k.boxF(sidePlane,-.008,17.17,sidePlane.len,3.472,-.248,.016,nwBrick);
    for(const [y,d] of [[17.376,.115],[20.528,.226]])k.boxF(sidePlane,-.082,y,sidePlane.len+.066,.14,-.277,d,trim);
    for(let j=0;j<7;j++)k.boxF(sidePlane,-.021,17.585+j*.412,j%2?.54:.382,.373,-.12,.051,quoin);
  }
  for(const [f,level] of [[w,17.234],[n,17.235],[e,17.236],[g,20.475]] as const){
    k.boxF(f,.012,level-.053,f.len-.024,.073,-.561,-.021,nwBrick);
  }
  k.boxF(e,e.len-.077,-.034,.088,17.28,-.523,.009,nwBrick);
  // Evans 2366 resolves the tall opening and upper sash on the court side only.
  const joint=frame(k,join);
  recessedField(k,joint,-.074,3.285,footing,[]);
  recessedField(k,joint,3.285,12.947,brick,[[2.407,3.942,1.57,3.637,6],[2.407,9.039,1.566,2.784,6]]);
  for(const y of [3.263,8.246,12.431])strip(k,joint,y,.163,.171,stone);
  k.boxF(joint,.001,.045,.054,12.875,-.465,.012,brick);
  fitzSite(k,w,n,g,e);
  fitzSeason(k);
}

const model:BuildingModel={
 name:'Fitzgerald Building',overlay:true,
 facades:([south,addition,
   {...west,label:'Taddle Creek · portal and two flanking bays',a:[1029.76,1391.86],b:[1029.63,1381.35]},
   {...west,label:'Taddle Creek · southwest corner return',b:[1029.97,1407.99]},
   court,back,courtWing,frontispiece,wing,endReturn,innerBays,nearWing,flank,leftField,gable,eastField,join] satisfies Run[]).map(({label,a,b,photos})=>({label,a,b,photos})),
 views:[
  {label:'Evans · restored College ground entrance',cam:[1037.4,1.70,1442],look:[1037.6,8.1,1411.4],fov:52,imageSize:[900,654],ref:photo('18103751/Fitzgerald_MG_2191')},
  {label:'Evans · original Taddle Creek portal',cam:[1018.2,4.8,1386.65],look:[1029.68,6.0,1386.65],fov:39,imageSize:[436,654],ref:photo('18103748/Fitzgerald_MG_2172_HDR')},
  {label:'Evans · southwest return from College',cam:[1016.3,1.75,1430],look:[1034.6,8.25,1408.0],fov:64,imageSize:[778,654],ref:photo('18103736/Fitzgerald_MG_1331_32')},
  {label:'Evans · glazed east court and entrance cube',cam:[1066.4,2.14,1389.0],look:[1056,6.15,1394.9],fov:84,imageSize:[900,654],ref:photo('18103803/Fitzgerald_MG_2366_HDR')},
  {label:'Evans · open north court',cam:[1062.3,3.3,1370.8],look:[1049,9.7,1356.1],fov:67,imageSize:[900,654],ref:photo('18103743/Fitzgerald_MG_1560_HDR')},
  {label:'Scott · College block and three-bay east addition',cam:[1049.0,1.74,1449.8],look:[1049.1,9.1,1411.34],fov:54,imageSize:[996,640],ref:'https://upload.wikimedia.org/wikipedia/commons/3/3b/FitzGerald_building.jpg'},
  {label:'Evans · full portal with stair foot and crest',cam:[1015.75,4.20,1386.64],look:[1029.7,5.77,1386.6],fov:43,imageSize:[436,654],ref:photo('18103748/Fitzgerald_MG_2172_HDR')},
  {label:'Evans · exterior south court roof and threshold',cam:[1066.7,1.75,1391.35],look:[1056.0,5.88,1394.7],fov:93,imageSize:[900,654],ref:photo('18103803/Fitzgerald_MG_2366_HDR')},
  {label:'North court pedestrian reverse',cam:[1062.3,1.7,1370.8],look:[1049,4.7,1356.1],fov:62,imageSize:[960,720],ref:photo('18103743/Fitzgerald_MG_1560_HDR')},
  {label:'Evans · garden, near wing and upper court sash',cam:[1070,1.72,1386],look:[1058.54,6.84,1370.43],fov:66.31,imageSize:[900,654],ref:photo('18103743/Fitzgerald_MG_1560_HDR')},
  {label:'AlbertC · north entrance and west corner from raised walk',cam:[1021.29,6.278,1333.474],look:[1033.927,10.052,1348.976],fov:101.644,imageSize:[1024,768],ref:april(0)},
  {label:'AlbertC · west basement run towards original portal',cam:[1021.39,2.46,1340.20],look:[1026.47,6.04,1359.69],fov:55.04,imageSize:[780,1040],ref:april(1)},
  {label:'AlbertC · west step, bench and stair',cam:[1023.92,1.56,1365.179],look:[1029.1,5.846,1383.66],fov:72.68,imageSize:[1024,768],ref:april(2)},
  {label:'Low north stair from west',cam:[1035.4,1.31,1334.22],look:[1041.09,5.52,1341.2],fov:69,imageSize:[800,970],ref:april(0)},
  {label:'Step returns and carved door hood from below',cam:[1043.68,1.47,1336.58],look:[1041.81,5.21,1341.02],fov:68,imageSize:[720,974],ref:april(0)},
  {label:'Low northwest beside the rail',cam:[1023.54,1.33,1342.09],look:[1027.5,3.182,1348.585],fov:72,imageSize:[910,814],ref:april(1)},
  {label:'Low southwest along the same well',cam:[1023.84,1.31,1368.26],look:[1027.42,3.03,1361.67],fov:71,imageSize:[940,848],ref:april(0)},
  {label:'West passage and portal underside from north',cam:[1023.69,1.26,1380.73],look:[1029.07,4.46,1386.3],fov:74,imageSize:[888,916],ref:april(2)},
  {label:'Taddle Creek volutes and balcony from stair foot',cam:[1025.13,1.52,1387.44],look:[1029.47,7.22,1386.6],fov:52,imageSize:[829,841],ref:photo('18103748/Fitzgerald_MG_2172_HDR')},
  {label:'College door pull, return and forecourt beds',cam:[1036.18,1.35,1424.59],look:[1037.67,2.733,1411.84],fov:82,imageSize:[1010,661],ref:'exterior-source-research.md'},
  {label:'AlbertC · north gable carving crop',cam:[1021.29,6.278,1333.474],look:[1041.76,20.56,1341.03],fov:28,imageSize:[950,787],ref:april(0)},
  {label:'Well curb and divided sash at pedestrian height',cam:[1023.46,1.43,1353.88],look:[1027.30,2.88,1352.04],fov:76,imageSize:[830,863],ref:april(1)},
 ],
 build(k){
   northAndWest(k);
   for(const [run,bays,base] of [[south,9,3.48],[addition,3,3.08]] as const){
     const f=frame(k,run); elevation(k,f,centres(f.len,bays),base,true);
   }
   const w=frame(k,west),c=24.95;
   elevation(k,w,[2.0,5.1,8.2,11.3,14.4,17.5,21.89,c,28.01,32.4,35.5,38.1],3.48,false,c);
   const s=frame(k,south);
   for(const [y,h,d,mat] of [[.03,3.41,.016,footing],[3.46,14.37,.018,quoin],[3.44,.16,.22,stone],
     [8.48,.22,.16,stone],[13.17,.16,.23,stone],[13.48,.19,.40,trim],[17.86,.14,.19,stone]] as const){
     k.quad(k.at(w,0,y,d),k.at(s,0,y,d),k.at(s,0,y+h,d),k.at(w,0,y+h,d),mat);
   }
   heritagePortal(k,w,c);
   northCourt(k);
   glassCourt(k);
   roofTerrace(k);
   const pent=frame(k,{...south,a:[1039.54,1407.4],b:[1044.6,1407.34]});
   strip(k,pent,18.01,3.16,.02,brick);
   for(const x of [1.24,3.83]) sashWindow(k,pent,x,18.69,1.00,1.44,3);
   strip(k,pent,21.20,.19,.20,metal);
 }
};
export default model;


