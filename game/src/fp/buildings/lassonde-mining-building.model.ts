import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';
import { drawFacadeBays, type FacadeRun } from '../kit/facadeBays';

// College Street, from B Sutherland's two CC BY 2.0 photographs.
// Dimensions, registration and occlusions: reference/models/lassonde-mining-building.md.
const west: [V2,V2] = [[921.34,1421.50],[935.82,1421.44]];
const centre: [V2,V2] = [[935.84,1424.62],[953.01,1424.55]];
const wall = 'brick:#8a5747,#856b5f', shaft = 'brick:#925c4b,#84695b';
const stone = 'ashlar:#ae856b', shadow = 'paint:#674b40', sash = 'paint:#254338';
const copper = 'copper:#48645d', glass = 'glass:#394946';
const plinth = 'rubble:#695c56,#8c7c73', tread = 'ashlar:#a49780';
const oak = 'paint:#634332', metal = 'paint:#383d3a', doorGlass = 'glass:#283432';

type Wall = { label: string; a: V2; b: V2; out: V2; photos: number };
const approach: Wall = { label:'King’s College Road · approach beside the west entrance', a:[903.91,1393.6], b:[903.99,1405.69], out:[-1,0], photos:4 };
const westDoor: Wall = { label:'King’s College Road · west entrance pavilion', a:[902.8,1405.7], b:[902.89,1420.25], out:[-1,0], photos:4 };
const westShoulder: Wall = { label:'King’s College Road · south end of west pavilion', a:[904.1,1420.25], b:[904.14,1426.04], out:[-1,0], photos:2 };
const westStep: Wall = { label:'King’s College Road · south cheek of west entrance', a:[902.89,1420.25], b:[904.1,1420.25], out:[0,1], photos:2 };
const centralCheek: Wall = { label:'College Street · west cheek of central pavilion', a:[935.82,1421.44], b:[935.84,1424.62], out:[-1,0], photos:2 };
const eastRange: Wall = { label:'College Street · east recessed range', a:[952.99,1421.79], b:[966.63,1421.73], out:[0,1], photos:3 };
const eastCheek: Wall = { label:'College Street · west cheek of east pavilion', a:[966.63,1421.73], b:[966.65,1425.82], out:[-1,0], photos:2 };
const collegeDoor: Wall = { label:'College Street · arched entrance and stair', a:[939.65,1424.60447], b:[949.20,1424.56553], out:[0,1], photos:2 };
const extensions = [approach,westDoor,westShoulder,westStep,centralCheek,eastRange,eastCheek,collegeDoor];

function plane(k: Kit, f: Frame, pts: V2[], out: number, material: string) {
  k.face(pts.map(([t,y])=>k.at(f,t,y,out)),material,f.n);
}

function wallRun(k: Kit, ends: [V2,V2], low: number, out: V2 = [0,1]) {
  const [a,b] = ends;
  const f = k.edge(a[0]+.48*out[0],a[1]+.48*out[1],b[0]+.48*out[0],b[1]+.48*out[1],out);
  const w = f.len, top = 22.58;
  k.boxF(f,0,low,w,top-low,-.50,0,wall);
  k.boxF(f,-.05,low-.14,w+.10,.13,-.04,.18,stone);
  k.boxF(f,-.06,21.40,w+.12,.17,.015,.23,stone);
  for(let x=.4; x<w-.25; x+=.92) {
    const bracket=(t:number)=>[k.at(f,t,21.74,.015),k.at(f,t,21.74,.13),
      k.at(f,t,22.04,.36),k.at(f,t,22.04,.015)];
    const left=bracket(x), right=bracket(x+.23);
    k.face(left,shadow,f.u.clone().negate());
    k.face(right,shadow,f.u);
    k.quad(left[1],right[1],right[2],left[2],shadow,f.n);
  }
  k.boxF(f,-.12,22.04,w+.24,.19,-.045,.47,copper);
  k.boxF(f,-.18,22.25,w+.36,.18,-.055,.55,copper);
  return f;
}

function casement(k: Kit,f: Frame,x: number,y: number,w: number,h: number,arched=false,paired=false) {
  k.window(f,x-w/2,y,w,h,{shape:arched?'round':'rect',glass,
    surround:arched?shaft:shadow,sw:arched?.20:.09,proj:.15,sill:stone});
  const cols = arched ? 3 : paired ? 2 : 1;
  for(let i=1;i<cols;i++) {
    const offset=w*(i/cols-.5);
    const rise=arched ? w/2-Math.sqrt(w*w/4-offset*offset) : 0;
    k.boxF(f,x+offset-.055,y,.11,h-rise,.065,.115,sash);
  }
  if(!arched) k.boxF(f,x-w/2,y+h*.56,w,.09,.071,.128,sash);
  if(!arched) {
    const l=x-w/2, r=x+w/2, b=y+h+.13;
    plane(k,f,[[l,b],[r,b],[r+.19,b+.35],[l-.19,b+.35]],.18,stone);
  }
}

// A turned profile on a semicircle keeps the courses on the shaft and the
// changing radius of the capital readable in a grazing view down the street.
function engagedColumn(k: Kit,f: Frame,t: number) {
  const profile: [number,number,string][] = [
    [10.53,.68,stone],[10.87,.68,stone],[11.01,.57,stone],[11.14,.61,stone],
    [11.28,.51,shaft],[20.72,.45,shaft],[20.82,.52,stone],[20.96,.51,stone],
    [21.12,.62,stone],[21.31,.69,stone],
  ];
  for(let j=1;j<profile.length;j++) {
    const [y0,r0,material]=profile[j-1], [y1,r1]=profile[j];
    for(let i=0;i<16;i++) {
      const a=Math.PI*i/16,b=Math.PI*(i+1)/16;
      const p=(y:number,r:number,q:number)=>k.at(f,t+r*Math.cos(q),y,.055+r*Math.sin(q));
      k.quad(p(y0,r0,a),p(y0,r0,b),p(y1,r1,b),p(y1,r1,a),material,f.n);
    }
  }
  k.boxF(f,t-.73,21.32,1.46,.17,.03,.70,stone);
  k.boxF(f,t-.77,10.26,1.54,.26,.02,.71,stone);
}

function frame(k: Kit, w: Wall, depth = .48) {
  const f = k.edge(...w.a,...w.b,w.out);
  return { ...f, o:k.at(f,0,0,depth) };
}

function base(k: Kit, f: Frame, t: number, width: number, top: number) {
  k.boxF(f,t,-.015,width,top,-.22,.02,plinth);
  k.boxF(f,t,top,width,.17,-.10,.16,stone);
}

function stoneRail(k: Kit, f: Frame, t: number, length: number, rise: number) {
  const tip = length-.18;
  const top = rise+.83;
  const rail = [[tip,.83],[.58,top]] as const;
  for (const [depth,height] of rail) k.boxF(f,t-.032,height-.82,.064,.82,depth-.03,depth+.03,metal);
  const p = (n: number, d: number, y: number) => k.at(f,t+n,y,d);
  k.quad(p(-.035,tip,.83),p(.035,tip,.83),p(.035,.58,top),p(-.035,.58,top),metal);
  k.quad(p(-.035,tip,.77),p(-.035,tip,.83),p(-.035,.58,top),p(-.035,.58,top-.06),metal);
  k.quad(p(.035,tip,.77),p(.035,.58,top-.06),p(.035,.58,top),p(.035,tip,.83),metal);
}

function entryStair(k: Kit, f: Frame, c: number, width: number, rise: number, length: number, steps: number) {
  const landing = .65;
  const run = (length-landing)/steps;
  for(let i=0; i<steps; i++) {
    const near = landing+i*run;
    k.boxF(f,c-width/2,0,width,rise*(steps-i)/steps,near,near+run,tread);
  }
  k.boxF(f,c-width/2,.006,width,rise-.006,-.03,landing,tread);
  for (const t of [c-width/2-.57,c+width/2+.03]) {
    k.boxF(f,t,0,.54,rise+.24,0,2.28,plinth);
    k.boxF(f,t-.04,rise+.25,.62,.19,-.02,2.34,stone);
    k.boxF(f,t+.02,0,.50,rise*.63,2.29,length-.29,plinth);
    k.boxF(f,t-.025,rise*.63+.012,.59,.16,2.26,length-.24,stone);
  }
  stoneRail(k,f,c,length,rise);
}

function doorway(k: Kit, f: Frame, c: number, y: number, width: number, height: number) {
  const t=c-width/2, spring=y+height-width/2;
  k.window(f,t,y,width,height,{shape:'round',glass:doorGlass,surround:stone,sw:.46,proj:.30,
    keystone:true,sill:''});
  for (const offset of [-width/2+.08,-.71,0,.71,width/2-.08]) {
    k.boxF(f,c+offset-.079,y,.158,spring-y,.077,.154,oak);
  }
  k.boxF(f,t,spring-.071,width,.142,.09,.18,oak);
  k.boxF(f,t+.03,y+.09,width-.06,.15,.096,.171,oak);
  for(const offset of [-.12,.088]) k.boxF(f,c+offset,y+1.01,.032,.32,.18,.232,stone);
  // A nested timber arc reads against the glazed fanlight while approaching the stair.
  const fan: V2[]=[];
  for (const r of [width*.372,width*.341]) {
    for(let i=0;i<=20;i++) {
      const a=Math.PI*(r===width*.372?i:20-i)/20;
      fan.push([c+r*Math.cos(a),spring+r*Math.sin(a)]);
    }
  }
  plane(k,f,fan,.108,oak);
  for (const a of [Math.PI/4,Math.PI/2,Math.PI*3/4]) {
    const dx=Math.cos(a),dy=Math.sin(a);
    const p=(r:number,s:number):V2=>[c+dx*r-dy*s,spring+dy*r+dx*s];
    plane(k,f,[p(width*.37,-.031),p(width*.49,-.031),p(width*.49,.031),p(width*.37,.031)],.117,oak);
  }
  return k.outline(t,y,width,height,'round',.46);
}

function plainCheek(k: Kit, w: Wall, low: number, cap: number) {
  const f=frame(k,w,.39);
  const lip=cap-.075;
  k.boxF(f,.12,low,f.len-.24,lip-low,-.27,.01,wall);
  k.boxF(f,.13,lip+.008,f.len-.26,.105,-.20,.30,copper);
  k.boxF(f,.12,low-.11,f.len-.24,.10,-.02,.14,stone);
}

function pavilionJoin(k: Kit, f: Frame, a: number, b: number, low: number) {
  // Behind the detailed faces, close the short seam over the offset City shell.
  k.boxF(f,a,low,b-a,22.40-low,-.07,.10,wall);
}

function westApproach(k: Kit) {
  const f=wallRun(k,[westDoor.a,westDoor.b],10.12,westDoor.out);
  const mid=f.len*.5, peak=25.0, eave=22.47;
  const pilasters=[.57,4.23,f.len-4.23,f.len-.57];
  for(const x of pilasters) {
    k.boxF(f,x-.37,10.44,.74,10.68,.014,.26,shaft);
    k.boxF(f,x-.51,10.20,1.02,.24,.02,.35,stone);
    k.boxF(f,x-.47,21.13,.94,.23,.03,.34,stone);
  }
  for(const [y,h] of [[11.15,3.45],[16.24,3.42]]) {
    for(const x of [2.73,mid-.91,mid+.91,f.len-2.73]) casement(k,f,x,y,1.43,h);
  }
  k.boxF(f,mid-2.0,15.12,4,.21,.04,.31,stone);
  const hood: V2[]=[];
  for(const r of [.76,.56]) for(let i=0;i<=16;i++) {
    const a=Math.PI*(r===.76?i:16-i)/16;
    hood.push([mid+r*Math.cos(a),15.33+r*.83*Math.sin(a)]);
  }
  plane(k,f,hood,.33,stone);
  plane(k,f,[[-.05,eave],[f.len+.05,eave],[mid,peak+.23]],.065,wall);
  plane(k,f,[[-.13,eave-.02],[mid,peak+.04],[f.len+.13,eave-.02],[f.len+.13,eave+.19],
    [mid,peak+.27],[-.13,eave+.19]],.28,copper);
  for(const [t,z] of [[0,mid],[mid,f.len]]) {
    const a=t===0?eave:peak+.23,b=z===mid?peak+.23:eave
    k.quad(k.at(f,t,a,.065),k.at(f,z,b,.065),k.at(f,z,b,-2.46),k.at(f,t,a,-2.46),copper)
  }
  const border:V2[]=[[-.13,eave-.06],[mid,peak-.07],[f.len+.13,eave-.06],[f.len+.13,eave+.19],[mid,peak+.27],[-.13,eave+.19]]
  for(let j=0;j<border.length;j++){
    const a=border[j],b=border[(j+1)%border.length]
    k.quad(k.at(f,...a,.28),k.at(f,...b,.28),k.at(f,...b,-.08),k.at(f,...a,-.08),copper)
  }
  plane(k,f,[[-.09,eave-.13],[f.len+.09,eave-.13],[mid,peak+.18]],-.075,wall)
  const circle=(r:number)=>Array.from({length:24},(_,i):V2=>{
    const a=i*Math.PI/12;
    return [mid+r*Math.cos(a),23.44+r*.79*Math.sin(a)];
  });
  const place=(points:V2[],depth:number)=>points.map(([t,y])=>k.at(f,t,y,depth));
  k.face(place(circle(.68),.14),stone,f.n,[place(circle(.46),.14)]);
  plane(k,f,circle(.46),.15,doorGlass);

  const lift=2.85, doorWidth=3.38, doorCentre=mid+.12;
  const shapes=[doorway(k,f,doorCentre,lift,doorWidth,4.82)];
  const accessX=2.40, accessY=.54, accessW=1.32, accessH=2.23;
  shapes.push(k.outline(accessX-accessW/2,accessY,accessW,accessH));
  k.window(f,accessX-accessW/2,accessY,accessW,accessH,
    {glass:doorGlass,frame:metal,panes:[1,2],surround:metal,sw:.075,proj:.12,sill:''});
  k.boxF(f,accessX-.86,accessY+accessH+.17,1.72,.076,.02,.55,metal);
  for(let i=0;i<3;i++) k.boxF(f,accessX-.87,0,1.74,accessY*(3-i)/3,i*.30,(i+1)*.30,tread);
  for(const x of [2.7,f.len-2.60]) casement(k,f,x,4.19,1.58,3.42);
  k.face(place(k.outline(0,-.025,f.len,10.145),0),wall,f.n,shapes.map(shape=>place(shape,0)));
  for(const [a,b] of [[.04,accessX-.78],[accessX+.78,doorCentre-doorWidth/2-.52],[doorCentre+doorWidth/2+.52,f.len-.04]]) {
    base(k,f,a,b-a,3.32);
  }
  for(let i=0;i<7;i++){
    const y=3.52+i*.66, half=doorWidth/2+.60;
    for(const [a,b] of [[.12,doorCentre-half],[doorCentre+half,f.len-.12]])
      k.boxF(f,a,y,b-a,.055,.022,.075,shadow);
  }
  entryStair(k,f,doorCentre,5.12,lift,5.25,16);

  const north=wallRun(k,[approach.a,approach.b],3.56,approach.out);
  base(k,north,.06,north.len-.12,3.32);
  const northGrid: FacadeRun={...approach,bays:2,firstCenter:3.15,pitch:5.45,sills:[4.12,10.68,15.96]};
  drawFacadeBays(k,[northGrid],(_,c,y)=>{
    for(const offset of [-.91,.91]) casement(k,north,c+offset,y,1.43,y<5?3.24:3.40);
  });
  for(const p of [.46,5.89,north.len-.42]) k.boxF(north,p-.25,10.03,.5,11.1,.014,.16,shaft);
  for(const y of [9.62,10.01]) k.boxF(north,.03,y,north.len-.06,.13,.02,.17,stone);
  const northCheek=k.edge(902.34,1405.36,903.61,1405.35,[0,-1]);
  pavilionJoin(k,northCheek,0,northCheek.len,3.51);

  const south=wallRun(k,[westShoulder.a,westShoulder.b],3.56,westShoulder.out);
  base(k,south,.04,south.len-.08,3.32);
  drawFacadeBays(k,[{...westShoulder,bays:2,firstCenter:1.91,pitch:2.25,sills:[10.71,16.03]}],
    (_,x,y)=>casement(k,south,x,y,1.43,3.31));
  casement(k,south,4.20,4.14,1.58,3.37);
  plainCheek(k,westStep,3.51,22.39);
}

function collegeReturns(k: Kit) {
  plainCheek(k,centralCheek,6.0,22.39);
  const edge=frame(k,centralCheek,.39);
  pavilionJoin(k,edge,edge.len-.14,edge.len+.48,6.0);
  const end=k.edge(935.43,1425.10,935.84,1425.10,[0,1]);
  pavilionJoin(k,end,0,end.len,6.0);
  plainCheek(k,eastCheek,10.2,22.39);
  const east=wallRun(k,[eastRange.a,eastRange.b],10.21);
  drawFacadeBays(k,[{...eastRange,bays:3,sills:[11.55,17.01]}],(_,x,y,_col,row)=>{
    if(row===1) casement(k,east,x,y,2.83,2.94,true);
    else for(const offset of [-.80,.80]) casement(k,east,x+offset,y,1.33,3.20);
  });
  const f=frame(k,collegeDoor,.47), mid=f.len/2, lift=3.15;
  const cut=doorway(k,f,mid,lift,3.42,5.19);
  const place=(points:V2[])=>points.map(([t,y])=>k.at(f,t,y));
  k.face(place(k.outline(0,-.024,f.len,9.954)),wall,f.n,[place(cut)]);
  for(const [start,end] of [[0,mid-2.35],[mid+2.35,f.len]]) {
    base(k,f,start,end-start,3.25);
    for(let i=0;i<7;i++) k.boxF(f,start,3.54+i*.67,end-start,.06,.025,.10,shadow);
  }
  entryStair(k,f,mid,5.50,lift,6.30,17);
}

// Photo extensions, Dec 2026. Keep the checked runs and their survey endpoints intact.
const additions: Wall[] = [
  {label:'College southwest pavilion',a:[904.14,1426.04],b:[921.36,1425.97],out:[0,1],photos:3},
  {label:'College southeast pavilion',a:[966.65,1425.82],b:[984.65,1425.74],out:[0,1],photos:3},
  {label:'College southwest inset return',a:[921.36,1425.97],b:[921.34,1421.50],out:[1,0],photos:2},
  {label:'Central east return',a:[953.01,1424.55],b:[952.99,1421.79],out:[1,0],photos:1},
  {label:'East pediment and stair',a:[985.3,1405.13],b:[985.39,1419.63],out:[1,0],photos:3},
  {label:'East wing lane',a:[966.48,1398.84],b:[984.23,1398.76],out:[0,-1],photos:2},
  {label:'North court gable',a:[940.88,1399.21],b:[949.22,1399.25],out:[0,-1],photos:1},
  {label:'North upper window groups',a:[949.19,1402.06],b:[962.55,1402.21],out:[0,-1],photos:2},
  {label:'Northwest passage door',a:[903.86,1386.1],b:[903.91,1393.6],out:[-1,0],photos:2},
  {label:'East south shoulder',a:[984.61,1419.64],b:[984.65,1425.74],out:[1,0],photos:2},
]
const green='paint:#26473e',blind='glass:#52645c',slate='paint:#515460'
function lowerWindow(k:Kit,f:Frame,x:number,y=.51,w=1.36,h=2.31,d=.06){
  const a=x-w/2
  k.window(f,a,y,w,h,{glass:blind,surround:plinth,proj:.19,sw:.093,z:d,sill:stone})
  for(const t of [a,a+w-.082]) k.boxF(f,t,y,.082,h,d+.052,d+.135,green)
  for(const b of [y,y+h*.52,y+h-.081]) k.boxF(f,a,b,w,.081,d+.054,d+.142,green)
}
function crest(k:Kit,f:Frame,x:number,y:number,r:number){
  for(const [frac,z,m] of [[1,.184,stone],[.77,.203,shadow],[.59,.234,slate]] as const){
    plane(k,f,Array.from({length:20},(_,j):V2=>[x+r*frac*Math.cos(j*Math.PI/10),y+r*frac*Math.sin(j*Math.PI/10)]),z,m)
  }
  for(const s of [-1,1]) k.boxF(f,x+s*r-.11,y-.14,.22,.28,.04,.196,stone)
}
function gableEnd(k:Kit,f:Frame,peak:number){
  const w=f.len
  const points:V2[]=[[0,22.44],[w,22.44],[w/2,peak]]
  plane(k,f,points,.04,wall)
  for(let i=0;i<3;i++){
    const a=points[i],b=points[(i+1)%3]
    k.quad(k.at(f,...a,.04),k.at(f,...b,.04),k.at(f,...b,-1.22),k.at(f,...a,-1.22),wall)
    if(i>0){
      plane(k,f,[a,b,[b[0],b[1]+.23],[a[0],a[1]+.23]],.32,copper)
      for(const h of [0,.23])k.quad(k.at(f,a[0],a[1]+h,.32),k.at(f,b[0],b[1]+h,.32),k.at(f,b[0],b[1]+h,.04),k.at(f,a[0],a[1]+h,.04),green)
    }
  }
  crest(k,f,w/2,23.42,.62)
}
function collegeLower(k:Kit){
  // Dark green paired basement glazing within the rusticated base.
  const runs:[Frame,number][]=[[frame(k,{...eastRange,a:west[0],b:west[1]}),5.78],[frame(k,eastRange),10.055]]
  for(const [f,h] of runs){
    base(k,f,0,f.len,3.32)
    k.boxF(f,0,3.49,f.len,h-3.49,-.55,0,wall)
    for(let i=0;i<3;i++){
      const x=f.len*(i+.5)/3
      for(const s of [-.858,.858]){
        lowerWindow(k,f,x+s)
        if(h>7)casement(k,f,x+s,5.15,1.33,3.49)
      }
      for(let j=0;j<2;j++){
        const r=1.57+j*.145,y=18.5
        const arc:V2[]=[]
        for(let a=0;a<=16;a++)arc.push([x+r*Math.cos(a*Math.PI/16),y+r*Math.sin(a*Math.PI/16)])
        for(let a=16;a>=0;a--)arc.push([x+(r+.104)*Math.cos(a*Math.PI/16),y+(r+.104)*Math.sin(a*Math.PI/16)])
        plane(k,f,arc,.208+j*.026,shaft)
      }
      k.boxF(f,x-.13,20.07,.26,.39,0,.282,stone)
    }
  }
  const p=frame(k,{...collegeDoor,a:centre[0],b:centre[1]})
  for(const x of [0,p.len-3.81]){
    base(k,p,x,3.81,3.27)
    k.boxF(p,x,3.44,3.81,6.34,-.58,-.015,wall)
    lowerWindow(k,p,x+1.91)
    casement(k,p,x+1.91,4.42,1.78,3.37)
    for(let i=0;i<8;i++)k.boxF(p,x,3.5+i*.77,3.81,.052,.01,.042,shadow)
  }
  crest(k,p,p.len/2,23.47,.62)
  // Ionic scrolls, paired drop blocks and circular boss from Sutherland close view.
  for(const x of [.7,5.98,p.len-5.98,p.len-.7]){
    for(const s of [-1,1]){
      for(const [r,z,m] of [[.224,.747,stone],[.15,.762,shadow],[.082,.784,stone]] as const){
        plane(k,p,Array.from({length:16},(_,j):V2=>[x+s*.505+r*Math.cos(j*Math.PI/8),21.032+r*Math.sin(j*Math.PI/8)]),z,m)
      }
    }
  }
  for(const a of [-1.92,0,1.92]){
    k.boxF(p,p.len/2+a-.097,14.57,.194,.674,0,.227,stone)
    k.boxF(p,p.len/2+a-.16,15.01,.32,.17,0,.267,stone)
  }
  // A dark arch is visible in SimonP. Keep the backing closed pending a current threshold view.
  const side=k.edge(941.085,1425.1,941.085,1427.33,[-1,0])
  k.window(side,.18,.046,1.83,2.72,{shape:'segmental',surround:plinth,proj:.236,glass:doorGlass,frame:oak,panes:[2,1]})
  k.boxF(side,.19,2.12,1.81,.075,.08,.151,oak)
  for(const [i,a] of additions.slice(0,2).entries()){
    const f=wallRun(k,[a.a,a.b],3.54),w=f.len
    base(k,f,0,w,3.32)
    const c=w/2
    for(const x of [2.05,c-2.13,c,c+2.13,w-2.05]){
      lowerWindow(k,f,x)
      for(const y of [4.73,11.21,16.41])casement(k,f,x,y,1.48,3.22)
    }
    for(const x of [.44,3.93,w-3.93,w-.44])k.boxF(f,x-.266,10.31,.532,10.85,0,.19,shaft)
    for(const y of [9.72,10.12])k.boxF(f,0,y,w,.159,0,.233,stone)
    k.boxF(f,c-3.04,14.99,6.08,.24,0,.256,stone)
    crest(k,f,c,15.57,.522)
    const x0=i?966.7:904.15,z0=i?1399:1386.25
    k.hip({cx:x0+w/2,cz:(z0+a.a[1])/2,w:a.a[1]-z0,d:w,rot:Math.PI/2},22.49,26.05,slate,.55)
  }
  for(const [a,top] of [[centralCheek,5.88],[eastCheek,10.08],[westStep,3.4],[additions[2],22.38],[additions[3],22.38]] as const){
    const f=frame(k,a,.37)
    k.boxF(f,-.42,.003,f.len+.81,3.36,-.52,.03,plinth)
    k.boxF(f,-.42,3.363,f.len+.81,top-3.363,-.52,0,wall)
    if(top>20)k.boxF(f,-.39,22.386,f.len+.78,.143,-.48,.29,copper)
  }
  k.hip({cx:944.045,cz:1412.02,w:47.32,d:21.7},22.47,26.37,slate,.09)
  const monitor={cx:913.43,cz:1401.24,w:7.14,d:10.8}
  k.box(monitor,23.2,30.6,'siding:#353e4a',slate)
  for(const face of ['-x','+z'] as const){
    const f=k.side(monitor,face)
    k.boxF(f,.12,26.25,f.len-.24,1.98,.012,.056,glass)
    for(let t=.38;t<f.len;t+=1.42)k.boxF(f,t,26.25,.076,1.98,.061,.142,metal)
  }
  for(let j=0;j<2;j++) for(let i=0;i<7;i++){
    const z=1415.34+j*4.36,y=26.37-(z-1412.02)*.356
    const x=923.22+i*1.45
    const a=(t:number,b:number)=>k.at(k.edge(x,z,x+1,z),t,y+.16-.356*b,-b)
    k.quad(a(0,0),a(1.32,0),a(1.32,1.43),a(0,1.43),'glass:#889fae')
  }
}
function otherFaces(k:Kit){
  const wing=(i:number,low:number)=>wallRun(k,[additions[i].a,additions[i].b],low,additions[i].out)
  const east=wing(4,3.48),south=wing(9,3.49)
  for(const f of [east,south]){
    base(k,f,0,f.len,3.27)
    for(const x of f===east?[2.07,6.37,8.12,12.46]:[1.94,4.12]){
      for(const y of [11.13,16.53])casement(k,f,x,y,1.52,3.3)
      if(x>10||f===south)casement(k,f,x,4.53,1.48,3.16)
    }
    for(const y of [9.65,10.06])k.boxF(f,.01,y,f.len-.02,.16,0,.166,stone)
  }
  for(const x of [.48,4.18,10.26,13.99])k.boxF(east,x-.272,10.23,.544,10.89,0,.189,shaft)
  gableEnd(k,east,25.04)
  // End blocks enclose both changes of plane and prevent the legacy reveal at a grazing angle.
  for(const [cx,cz,w,d] of [[985.13,1419.82,1.32,.73],[985.08,1405.03,1.34,.71],[984.76,1425.86,.6,.68],[904,1426.19,.72,.61],[921.54,1426.1,.56,.67],[966.45,1425.89,.56,.73]]){
    k.box({cx,cz,w,d},0,3.31,plinth,stone)
    k.box({cx,cz,w,d},3.31,22.36,wall,copper)
  }
  const short=k.edge(984.3,1405.04,985.8,1405.04,[0,-1])
  k.boxF(short,0,.01,1.5,22.38,-.35,.016,wall)
  const narrow=k.edge(984.49,1398.59,984.56,1405.1)
  k.boxF(narrow,0,0,narrow.len,22.41,-.35,.01,wall)
  for(let i=0;i<7;i++)k.boxF(narrow,0,i*.443,i%2?.56:.93,.43,.013,.09,plinth)
  k.boxF(k.edge(984.45,1419.73,985.81,1419.73,[0,1]),0,0,1.36,22.41,-.42,.01,wall)
  // Two flights along mapped stair paths 2002 and 2003. Keep the parallel lower path clear.
  const stair=k.edge(989.73,1405.76,989.73,1417.5)
  for(const s of [1,-1]){
    const point=(t:number,h:number,d:number)=>k.at(stair,5.35+s*t,h,d)
    for(let j=0;j<16;j++){
      const t=.71+j*.286, h=3.32-j*.201, a=5.35+s*t-(s<0?.286:0)
      k.boxF(stair,a,0,.285,h,-1.89,-.21,tread)
      k.boxF(stair,a,0,.285,h+.7,-.209,.116,'brick:#96503d')
      for(const d of [-1.84,-.26])if(j%3===0) k.boxF(stair,a+.12,h,.052,.9,d,d+.054,metal)
    }
    for(const d of [-1.814,-.22,.035]){
      const y=d>0?4.174:4.34,w=d>0?.177:.041,m=d>0?stone:metal
      k.quad(point(.71,y,d-w),point(5.286,y-3.216,d-w),point(5.286,y-3.216,d+w),point(.71,y,d+w),m)
      k.quad(point(.71,y,d+w),point(5.286,y-3.216,d+w),point(5.286,y-3.31,d+w),point(.71,y-.094,d+w),m)
    }
  }
  k.boxF(stair,4.64,3.06,1.42,.287,-4.09,-.206,tread)
  k.boxF(stair,4.64,.014,1.42,4.13,-.205,.122,'brick:#96503d')
  k.boxF(stair,4.64,4.145,1.42,.113,-.218,.16,stone)
  k.box({cx:984.32,cz:1398.62,w:.59,d:.55},.005,3.32,plinth,stone)
  const lane=frame(k,additions[5],.22)
  k.boxF(lane,-.04,.006,lane.len+.08,8.65,-.36,0,'brick:#956752')
  for(const y of [.25,3.03])k.boxF(lane,0,y,lane.len,.245,0,.161,plinth)
  for(let i=0;i<7;i++)k.boxF(lane,lane.len-(i%2?.75:1.17),i*.426,i%2?.75:1.17,.414,.005,.096,plinth)
  k.boxF(lane,.01,.018,lane.len-.02,.177,-.02,.31,tread)
  for(const x of [2.17,6.26,9.58,14.14]){
    lowerWindow(k,lane,x,.592,1.33,2.246,.015)
    casement(k,lane,x,4.2,1.47,3.48)
  }
  const raised=wing(6,8.54),court=wing(7,5.48)
  for(const x of [1.98,3.72,5.43])for(const y of [10.01,15.21])casement(k,raised,x,y,1.3,3.62)
  const arch=k.outline(.98,13.86,6.3,6.71,'round')
  plane(k,raised,arch.slice(2),.027,shaft)
  k.boxF(raised,3.91,20.22,.51,.71,.038,.197,stone)
  // v12 shows a level coping over the shallow relieving arch.
  k.boxF(raised,-.02,22.59,raised.len+.04,.19,-.88,.31,green)
  const elbow=k.edge(938.54,1399.61,940.92,1399.74,[0,-1])
  k.boxF(elbow,0,2.59,elbow.len,19.91,-.64,.02,wall)
  const side=k.edge(940.46,1398.69,940.46,1399.78,[-1,0])
  k.boxF(side,0,2.601,side.len,19.91,-.51,.04,wall)
  for(const x of [1.17,2.93,5.55,7.31,11.05])for(const y of [6.05,11.23,16.34])
    casement(k,court,x,y,1.26,3.07)
  // Mask generic window bands immediately below the observed court runs. No assumed openings.
  for(const [f,h] of [[raised,8.39],[court,5.33]] as const)
    k.boxF(f,0,.01,f.len,h-.01,-.53,-.01,wall)
  const joint=k.edge(949.45,1398.94,949.45,1401.89)
  k.boxF(joint,0,0,joint.len,22.38,-.57,.057,wall)
  const screen=k.edge(930.19,1387.76,940.53,1387.72)
  k.boxF(screen,0,0,screen.len,2.704,-.28,.094,wall)
  k.boxF(screen,-.05,2.704,screen.len+.1,.17,-.39,.179,green)
  for(const x of [932.2,938.3]){
    k.box({cx:x,cz:1390.42,w:1.84,d:2.64},2.71,4.21,'paint:#92948e',metal)
    for(let j=0;j<5;j++)k.box({cx:x,cz:1389.06,w:1.7,d:.08},2.88+j*.226,2.94+j*.226,metal,metal)
  }
  const nw=wing(8,3.53)
  base(k,nw,0,nw.len,3.32)
  for(const x of [3.22,5.04]){
    casement(k,nw,x,4.16,1.43,3.31)
    if(x>4)lowerWindow(k,nw,x,.24,1.34,2.48)
  }
  k.boxF(nw,2.52,.032,1.37,2.72,.045,.172,green)
  k.boxF(nw,2.86,1.63,.46,.47,.177,.201,glass)
  k.boxF(nw,2.62,.99,.043,.32,.18,.269,stone)
  for(const x of [2.38,4.24])k.boxF(nw,x,2.785,1.64,.316,.03,.19,stone)
  const flank=k.edge(903.54,1385.9,907.23,1385.9)
  k.boxF(flank,0,.01,flank.len,3.415,-.41,.07,plinth)
  k.boxF(flank,0,3.435,flank.len,5.19,-.39,.05,wall)
  const f=frame(k,approach)
  for(const x of [2.23,4.07,7.7,9.47])lowerWindow(k,f,x,.25,1.32,2.54)
  k.boxF(k.edge(902.34,1405.33,903.58,1405.33,[0,-1]),0,0,1.24,3.532,-.42,.012,plinth)
}
function site(k:Kit){
  const leaf='paint:#557147',pale='paint:#889862'
  const bush=(x:number,z:number,r:number)=>k.dome(x,z,r,.045,r*1.22,leaf,7,3)
  for(const x of [954,955,956,957,958,960,961,962,963,965,968,969,970,971,972,974,975,976,977,978,980,981,982])
    bush(x,x<966?1422.98:1426.94,.47)
  for(const z of [1386.7,1387.88,1392.65,1393.67,1399.2,1404.37])bush(902.38,z,.814)
  const join=k.edge(902.28,1405.26,903.68,1405.26,[0,-1])
  k.boxF(join,0,.013,1.4,3.387,-.56,.08,plinth)
  k.boxF(join,0,3.405,1.4,18.993,-.58,.066,wall)
  k.boxF(join,-.12,22.405,1.64,.147,-.76,.21,copper)
  const porch=frame(k,westDoor)
  for(const t of [4.56,10.18]){
    k.boxF(porch,t-.16,5.05,.32,.61,.013,.48,metal)
    k.boxF(porch,t-.098,5.145,.196,.398,.48,.513,'paint:#c2b69a')
  }
  for(const t of [6.11,6.89,7.74,8.52])k.boxF(porch,t,2.98,.112,2.87,.167,.236,'paint:#90613c')
  for(const y of [2.985,3.251,5.711])k.boxF(porch,5.88,y,2.88,.117,.239,.26,'paint:#90613c')
  const sign=k.edge(898.92,1387.53,898.92,1389.01,[-1,0])
  k.boxF(sign,0,.205,1.48,1.54,-.097,.04,'paint:#233e69')
  for(const t of [.024,1.4])k.boxF(sign,t,0,.056,1.745,-.11,.067,metal)
  for(const y of [.82,1.43,1.55])k.boxF(sign,.43,y,.746,.036,.042,.056,tread)
  for(let j=0;j<7;j++)k.dome(898.58,1387.53+j*.239,.279,.024,.36,pale,6,2)
  const panel=k.edge(898.62,1401.51,898.62,1405.15,[-1,0])
  k.boxF(panel,0,.24,3.64,1.14,-.09,.01,'paint:#dadcd6')
  for(const y of [.61,.81,1.01]) k.boxF(panel,2.54,y,.86,.047,.014,.039,metal)
  k.box({cx:897.81,cz:1402.95,w:.44,d:3.71},.01,.48,tread,stone)
  k.box({cx:897.81,cz:1402.95,w:.54,d:3.76},.48,.58,stone,stone)
  for(const t of [.1,3.49])k.boxF(panel,t,0,.05,.236,-.07,.001,metal)
  // Folded steel ribbons from the east plaza. Keep inside the gap between the stair and ramp.
  const pl=k.edge(991.52,1409.36,991.52,1413.14)
  k.boxF(pl,.92,0,1.73,.23,-.81,.81,tread)
  const path:V2[]=[[1.25,.24],[2.43,1.64],[2.62,2.04],[2.27,2.39],[1.07,2.8],[1.77,3.8],[2.19,4.63],[1.37,5.58],[1.51,5.91]]
  for(const dir of [1,-1]){
    for(let j=1;j<path.length;j++){
      const vertex=(i:number,s:number)=>{
        const [x,y]=path[i],a=i*1.26
        return k.at(pl,1.79+(x-1.79)*(dir===1?1:-.57)+s*.26*Math.sin(a),dir===1?y:y*.64,.35*dir*Math.sin(a)+s*.26*Math.cos(a))
      }
      k.quad(vertex(j-1,-1),vertex(j-1,1),vertex(j,1),vertex(j,-1),'paint:#707379')
    }
  }
}

const refFolder='map-pipeline/reference/photos/lassonde-mining-building/';
const views: View[] = [
  {label:'College Street · Sutherland, May 2011',cam:[924.81,1.7,1459.85],
    look:[929.36,4.97,1450.95],fov:55.64,imageSize:[1024,765],ref:refFolder+'sutherland-college.jpg'},
  {label:'King’s College Road · west approach (Tourangeau / U of T)',cam:[862.94,.95,1395.11],
    look:[878.82,7.95,1405.06],fov:66.33,imageSize:[746,420],
    ref:'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT8117_20111127_LassondeMiningBuilding_008-746x420.jpg'},
  {"label": "Raysonho west 2017", "ref": "map-pipeline/reference/photos/lassonde-mining-building/raysonho-west-2017.jpg", "cam": [891.5, 1.58, 1403.5], "look": [902, 4.77, 1408.95], "fov": 72, "imageSize": [960, 636]},
  {"label": "College lower bays", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=fL-dGB08YVauTAmrUTskEA&heading=346&pitch=4&fov=81", "cam": [960.5, 2.5, 1445.77], "look": [959.3, 2.7, 1425], "fov": 104, "imageSize": [1280, 720]},
  {label:'College Street · central and east pavilion returns (SimonP)',cam:[926.32,.95,1438.48],
    look:[939.69,9.6,1426.38],fov:46.75,imageSize:[1600,2133],
    ref:refFolder+'simonp-college-oblique.jpg'},
  {"label": "Summer southwest", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=npwtqT-bdA-FEs3Re_UWXA&heading=45&pitch=8&fov=88", "cam": [888.64, 2.5, 1446.02], "look": [906.158, 5.311, 1436.37], "fov": 101.2, "imageSize": [1280, 720]},
  {"label": "October southwest", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=OdbTahuf91LCjACihXNGuA&heading=45&pitch=8&fov=75", "cam": [887.77, 2.5, 1446.23], "look": [905.288, 5.311, 1436.58], "fov": 86.25, "imageSize": [1280, 720]},
  {"label": "October southeast", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=ZoV1Tju8CNLwB4z_JHndNg&heading=312&pitch=7&fov=75", "cam": [989.3, 2.5, 1443.5], "look": [977, 2.85, 1424], "fov": 107, "imageSize": [1280, 720]},
  {"label": "East stair", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=lo0bTIQDSEo4fOq78BtwrQ&heading=237&pitch=7&fov=89", "cam": [1011.2, 1.72, 1395.32], "look": [985, 8.52, 1409], "fov": 114, "imageSize": [1280, 720]},
  {"label": "North quoin", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=eMfxNA07cuapkR9VCJdBeQ&heading=195&pitch=6&fov=87", "cam": [983.7, 1.72, 1396.49], "look": [980.9, 2, 1399.5], "fov": 102, "imageSize": [1280, 720]},
  {"label": "Summer southeast", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=0_ZYQ_bdOETaHhG5Uv4dqA&heading=312&pitch=7&fov=90", "cam": [986.8, 2.5, 1446.58], "look": [976.246, 4.956, 1429.591], "fov": 103.5, "imageSize": [1280, 720]},
  {"label": "Lane west", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=eMfxNA07cuapkR9VCJdBeQ&heading=272&pitch=3&fov=88", "cam": [983.3, 1.72, 1396.68], "look": [966, 2, 1395.3], "fov": 98, "imageSize": [1280, 720]},
  {"label": "Court north", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=r5OZs1QbERZ30Opg8lJL5A&heading=164&pitch=6&fov=90", "cam": [934.95, 1.72, 1384.45], "look": [950, 7.8, 1401], "fov": 84, "imageSize": [1280, 720]},
  {"label": "West alley", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=27gxsK8UhHrtUfGhB3KxHQ&heading=68&pitch=8&fov=90", "cam": [889.52, 1.72, 1384.64], "look": [909.416, 4.531, 1382.602], "fov": 103.5, "imageSize": [1280, 720]},
  {"label": "Collaton southwest", "ref": "https://orientation.engsci.utoronto.ca/wp-content/uploads/2024/08/mining-building.jpg", "cam": [938.5, 19.7, 1453], "look": [927.5, 16.1, 1424], "fov": 73, "imageSize": [480, 280]},
  {"label": "Sutherland scrolls", "ref": "map-pipeline/reference/photos/lassonde-mining-building/sutherland-columns.jpg", "cam": [934.2, 1.6, 1434], "look": [942, 17.4, 1425], "fov": 57, "imageSize": [1024, 765]},
  {"label": "Sutherland west", "ref": "map-pipeline/reference/photos/lassonde-mining-building/sutherland-west-2011.jpg", "cam": [881, 1.55, 1405], "look": [903, 12.4, 1409], "fov": 70, "imageSize": [960, 717]},
  {"label": "Orientation alley", "ref": "https://orientation.engsci.utoronto.ca/wp-content/uploads/2024/08/ha_alley.png", "cam": [893.5, 1.55, 1384.7], "look": [904, 2.55, 1386.36], "fov": 56, "imageSize": [1648, 870]},
];

const model: BuildingModel = {
  name:'Lassonde Mining Building', overlay:true,
  facades:[
    {label:'College Street · west recessed range',a:west[0],b:west[1],photos:2},
    {label:'College Street · central pavilion',a:centre[0],b:centre[1],photos:2},
    ...[...extensions,...additions].map(({label,a,b,photos})=>({label,a,b,photos})),
  ],
  views,
  build(k) {
    const f=wallRun(k,west,5.94);
    for(let bay=0;bay<3;bay++){
      const x=f.len*(bay+.5)/3+.22;
      casement(k,f,x,17.04,3.00,2.94,true);
      for(const [lo,hi] of [[6.22,9.45],[11.62,14.87]])
        for(const offset of [-.87,.87]) casement(k,f,x+offset,lo,1.40,hi-lo);
    }
    k.boxF(f,0,10.02,f.len,.23,.018,.21,stone);
    const p=wallRun(k,centre,9.95), mid=p.len/2;
    for(const x of [.70,5.98,p.len-5.98,p.len-.70]) engagedColumn(k,p,x);
    for (const [bottom,top] of [[11.10,14.93],[16.33,19.78]]) {
      for(const x of [3.32,p.len-3.32])
        casement(k,p,x,bottom,2.48,top-bottom,false,true);
      for(const x of [mid-.87,mid+.87]) casement(k,p,x,bottom,1.39,top-bottom);
    }
    // The middle pair has a raised curved hood and a circular central boss.
    k.boxF(p,mid-2.06,15.26,4.12,.21,.04,.30,stone);
    const hood:V2[]=[];
    for(let j=0;j<=20;j++) {
      const a=Math.PI*j/20;
      hood.push([mid+.83*Math.cos(a),15.45+.69*Math.sin(a)]);
    }
    for(let j=20;j>=0;j--) {
      const a=Math.PI*j/20;
      hood.push([mid+.66*Math.cos(a),15.45+.51*Math.sin(a)]);
    }
    plane(k,p,hood,.34,stone);
    const boss:V2[]=Array.from({length:16},(_,i)=>[mid+.20*Math.cos(i*Math.PI/8),15.65+.20*Math.sin(i*Math.PI/8)]);
    plane(k,p,boss,.36,stone);
    // Only the photographed triangular pediment face and its moulded rake.
    const peak=25.1;
    plane(k,p,[[0,22.43],[p.len,22.43],[mid,peak+.21]],.04,wall);
    const rake: V2[]=[[-.13,22.37],[mid,peak-.03],[p.len+.13,22.37],[p.len+.13,22.63],[mid,peak+.23],[-.13,22.63]];
    plane(k,p,rake,.24,copper);
    for(let i=0;i<rake.length;i++){
      const a=rake[i],b=rake[(i+1)%rake.length];
      k.quad(k.at(p,...a,.24),k.at(p,...b,.24),k.at(p,...b,-.18),k.at(p,...a,-.18),copper);
    }
    westApproach(k);
    collegeReturns(k);
    collegeLower(k); otherFaces(k); site(k);
  },
};
export default model;
