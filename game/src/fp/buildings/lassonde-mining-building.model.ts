import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';
import { drawFacadeBays, type FacadeRun } from '../kit/facadeBays';

// College Street, from B Sutherland's two CC BY 2.0 photographs.
// Dimensions, registration and occlusions: reference/models/lassonde-mining-building.md.
const west: [V2,V2] = [[921.34,1421.50],[935.82,1421.44]];
const centre: [V2,V2] = [[935.84,1424.62],[953.01,1424.55]];
const wall = 'brick:#75483f,#71615a', shaft = 'brick:#925c4b,#84695b';
const stone = 'ashlar:#946a54', shadow = 'paint:#674b40', sash = 'paint:#373b38';
const copper = 'copper:#48645d', glass = 'glass:#303e49';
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

const refFolder='map-pipeline/reference/photos/lassonde-mining-building/';
const views: View[] = [
  {label:'College Street · Sutherland, May 2011',cam:[924.81,1.7,1459.85],
    look:[929.36,4.97,1450.95],fov:55.64,imageSize:[1024,765],ref:refFolder+'sutherland-college.jpg'},
  {label:'King’s College Road · west approach (Tourangeau / U of T)',cam:[862.94,.95,1395.11],
    look:[878.82,7.95,1405.06],fov:66.33,imageSize:[746,420],
    ref:'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT8117_20111127_LassondeMiningBuilding_008-746x420.jpg'},
  {label:'King’s College Road · west entry and lift door (Skulepedia)',cam:[880.4,1.85,1410.97],
    look:[899.55,7.49,1409.86],fov:50.73,imageSize:[1600,2056],
    ref:'https://skulepedia.ca/w/images/8/8f/Mining_Building_West_Entrance_2017.jpg'},
  {label:'College Street · entry and east arches (Krawczyk / ACO Toronto)',cam:[943,1.35,1460.0],
    look:[943.95,6.06,1440.39],fov:67.5,imageSize:[900,619],
    ref:'https://www.acotoronto.ca/images/buildings/Large/a2db72b2.jpg'},
  {label:'College Street · central and east pavilion returns (SimonP)',cam:[926.32,.95,1438.48],
    look:[939.69,9.6,1426.38],fov:46.75,imageSize:[1600,2133],
    ref:refFolder+'simonp-college-oblique.jpg'},
];

const model: BuildingModel = {
  name:'Lassonde Mining Building', overlay:true,
  facades:[
    {label:'College Street · west recessed range',a:west[0],b:west[1],photos:2},
    {label:'College Street · central pavilion',a:centre[0],b:centre[1],photos:2},
    ...extensions.map(({label,a,b,photos})=>({label,a,b,photos})),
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
  },
};
export default model;
