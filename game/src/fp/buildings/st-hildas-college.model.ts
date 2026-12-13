import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';

const brick='brick:#784a42,#927e71', plinth='brick:#594440,#796d60';
const wingBrick='brick:#82544c,#9e887a', quoin='brick:#68443c,#867266';
const stone='concrete:#d6c5a9', ivory='paint:#e5decb', sashGlass='glass:#343c3b';
const slate='slate:#999d9d', copper='metal:#778c7b', iron='paint:#31332e';
const up=new Vector3(0,1,0), eave=11.01;

function panel(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d:number,mat:string) {
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}

// A mitred City corner can extend past either nominal endpoint. Return the skin
// into the stock wall at both ends. The continuous stone course covers its top.
type Opening = { c:number; y:number; w:number; h:number; round?:boolean };

function skin(k:Kit,f:Frame,y:number,h:number,mat:string,openings:Opening[]) {
  const start=-.198,end=f.len+.198;
  const at=(t:number,level:number)=>k.at(f,t,level,.075);
  const enclosed=openings.filter(o=>o.y>=y && o.y+o.h<=y+h);
  const segment=(left:number,right:number)=>{
    const holes=enclosed.filter(o=>o.c>left && o.c<right).map(o=>
      k.outline(o.c-o.w/2,o.y,o.w,o.h,o.round?'round':'rect').map(([x,z])=>at(x,z)));
    k.face([at(left,y),at(right,y),at(right,y+h),at(left,y+h)],mat,f.n,holes);
  };
  const crossing=openings.find(o=>o.y<y+h && o.y+o.h>y && !enclosed.includes(o));
  if(crossing){
    const left=crossing.c-crossing.w/2, right=crossing.c+crossing.w/2;
    segment(start,left);segment(right,end);
    if(crossing.y>y)panel(k,f,left,y,crossing.w,crossing.y-y,.075,mat);
    const head=crossing.y+crossing.h;
    if(head<y+h)panel(k,f,left,head,crossing.w,y+h-head,.075,mat);
  }else segment(start,end);
  for(const u of [start,end])
    k.quad(k.at(f,u,y,.075),k.at(f,u,y+h,.075),k.at(f,u,y+h,-.17),k.at(f,u,y,-.17),mat);
}

function wall(k:Kit,f:Frame,mat=brick,openings:Opening[]=[]) {
  skin(k,f,.016,2.121,plinth,openings);
  skin(k,f,2.137,eave-2.137,mat,openings);
  const door=openings.find(o=>o.y<2.09 && o.y+o.h>2.29);
  if(door){
    const left=door.c-door.w/2-.16,right=door.c+door.w/2+.16;
    k.boxF(f,0,2.09,left,.20,.084,.23,stone);
    k.boxF(f,right,2.09,f.len-right,.20,.084,.23,stone);
  }else k.boxF(f,0,2.09,f.len,.20,.084,.23,stone);
  k.boxF(f,0,eave-.35,f.len,.19,.083,.29,stone);
  k.boxF(f,-.018,eave-.14,f.len+.036,.16,.10,.42,ivory);
  const n=Math.floor(f.len/.60);
  for(let i=0;i<n;i++) k.boxF(f,(i+.5)*f.len/n-.057,eave-.29,.114,.104,.30,.37,ivory);
}

function rustication(k:Kit,f:Frame,t:number,reverse=false) {
  for(let i=0;i<19;i++) {
    const w=i%2?.41:.61;
    k.boxF(f,reverse?t-w:t,2.32+i*.435,w,.407,.083,.15,quoin);
  }
}

function sash(k:Kit,f:Frame,c:number,y:number,w:number,h:number,round=false,depth=-.103) {
  k.window(f,c-w/2,y,w,h,{z:depth,glass:sashGlass,frame:ivory,surround:ivory,sw:.075,
    proj:.216,sill:stone,shape:round?'round':'rect',panes:[w>=1.05?3:2,h>2.0?4:3]});
  const middle=y+(h-(round?w/2:0))*.50;
  k.boxF(f,c-w/2,middle-.035,w,.070,depth+.096,depth+.149,ivory);
  if(round) {
    const cy=y+h-w/2,r=w/2;
    for(const a of [Math.PI/4,3*Math.PI/4]){
      const end=c+r*Math.cos(a),ey=cy+r*Math.sin(a);
      k.quad(k.at(f,c-.02,cy,depth+.122),k.at(f,c+.02,cy,depth+.122),
        k.at(f,end+.02,ey,depth+.122),k.at(f,end-.02,ey,depth+.122),ivory,f.n);
    }
  }
}

function key(k:Kit,f:Frame,c:number,head:number) {
  const p=(x:number,y:number)=>k.at(f,c+x,head+y,.246);
  k.face([p(-.12,0),p(.12,0),p(.19,.39),p(-.19,.39)],stone,f.n);
}

function dormer(k:Kit,f:Frame,c:number,sill:number,add=false) {
  const w=add?1.33:1.23,h=add?1.64:1.82, d=-.11;
  const t=c-w/2;
  // The cheek disappears into the roof plane toward the back.
  for(const u of [t-.10,t+w+.10]) {
    k.face([k.at(f,u,sill-.15,d),k.at(f,u,sill+h+.15,d),k.at(f,u,sill+h+.15,-1.83)],
      slate,f.u);
  }
  const dp=(u:number,y:number)=>k.at(f,u,y,d);
  k.face(k.outline(t-.10,sill-.11,w+.20,h+.27).map(([u,y])=>dp(u,y)),ivory,f.n,
    [k.outline(t,sill,w,h).map(([u,y])=>dp(u,y))]);
  sash(k,f,c,sill,w,h,false,d-.135);
  k.boxF(f,t-.17,sill+h+.12,w+.34,.14,-1.78,d+.20,ivory);
  k.boxF(f,t-.18,sill+h+.26,w+.36,.046,-1.82,d+.225,copper);
}

function bays(k:Kit,f:Frame,count:number,arched:boolean,addition=false) {
  const openings:Opening[]=[];
  for(let i=0;i<count;i++){
    const c=(i+.5)*f.len/count;
    openings.push({c,y:.39,w:1,h:1.23},
      {c,y:arched?2.67:3.14,w:arched?1.31:1.13,h:arched?3.58:2.42,round:arched},
      {c,y:7.73,w:1.13,h:2.41});
  }
  wall(k,f,addition?wingBrick:brick,openings);
  for(let i=0;i<count;i++) {
    const c=(i+.5)*f.len/count;
    sash(k,f,c,.39,1.00,1.23);
    sash(k,f,c,arched?2.67:3.14,arched?1.31:1.13,arched?3.58:2.42,arched);
    key(k,f,c,arched?6.30:5.62);
    sash(k,f,c,7.73,1.13,2.41);
    dormer(k,f,c,11.39,addition);
  }
  if (!addition && !arched && count===4) {
    const u=f.len/2+.29;
    k.boxF(f,u,.18,.087,eave-.50,.095,.206,copper);
    k.boxF(f,u-.023,.10,.132,.17,.105,.25,copper);
  }
}

function roof(k:Kit,ring:V2[],y:number,top:number,inset:number,cap:string) {
  // Each mitred corner belongs to its two neighbouring slope panels. The U-shaped
  // original range and the later wings have independent eaves and roof decks.
  const offset=(i:number,dist:number) => {
    const [x,z]=ring[i];
    const [px,pz]=ring[(i+ring.length-1)%ring.length], [nx,nz]=ring[(i+1)%ring.length];
    const a=new Vector3(pz-z,0,x-px).normalize(),b=new Vector3(z-nz,0,nx-x).normalize();
    return new Vector3(x,0,z).addScaledVector(a.clone().add(b),dist/(1+a.dot(b)));
  };
  const lo=ring.map((_,i)=>offset(i,-.22).setY(y));
  const hi=ring.map((_,i)=>offset(i,inset).setY(top));
  for(let i=0;i<ring.length;i++) {
    const j=(i+1)%ring.length;
    k.quad(lo[i],lo[j],hi[j],hi[i],slate,up);
  }
  k.face(hi,cap,up);
}

function lantern(k:Kit,f:Frame,t:number,base:number,d:number,h:number) {
  const width=h*.34;
  k.boxF(f,t-width/2,base,width,h,d,d+.12,iron);
  panel(k,f,t-width*.30,base+h*.15,width*.60,h*.65,d+.14,'paint:#d5c9a3');
  k.boxF(f,t-.018,base+h*.14,.036,h*.68,d+.145,d+.17,iron);
  k.boxF(f,t-width*.65,base+h,width*1.30,.065,d-.025,d+.16,iron);
}

function entrance(k:Kit,f:Frame) {
  const m=f.len/2,wood='paint:#493427',doorPanel='paint:#594737';
  wall(k,f,brick,[{c:m,y:5.86,w:1.16,h:3.23,round:true},
    ...[-1,1].map(side=>({c:m+side*1.23,y:5.87,w:.81,h:2.49}))]);
  rustication(k,f,0);rustication(k,f,f.len,true);
  // Broad brick housing, two paneled side walls, recessed double leaf and jambs.
  k.boxF(f,.23,.03,f.len-.46,4.48,.09,1.37,brick);
  const door=k.edge(k.at(f,0,0,1.39).x,k.at(f,0,0,1.39).z,
    k.at(f,f.len,0,1.39).x,k.at(f,f.len,0,1.39).z,[1,0]);
  panel(k,door,m-1.15,.58,2.30,3.46,.018,'paint:#292925');
  for(const side of [-1,1]) {
    const c=m+side*.48;
    k.boxF(door,c-.44,.63,.88,3.17,.043,.097,wood);
    for(const y of [1.03,2.23]) k.boxF(door,c-.31,y,.62,.91,.102,.147,doorPanel);
    k.boxF(door,c-side*.30-.025,1.58,.05,.31,.151,.224,copper);
    const t=side<0?0:f.len;
    const a=k.at(f,t,0,.20),b=k.at(f,t,0,1.26);
    const cheek=k.edge(a.x,a.z,b.x,b.z,[side*f.u.x,side*f.u.z]);
    // Small flanking sash on the projecting red porch housing.
    const visible=k.at(f,t-side*.23,0,.20);
    cheek.o.copy(visible);
    sash(k,cheek,.53,1.35,.56,1.62,false,.01);
    lantern(k,door,m+side*1.93,2.48,.025,.62);
  }
  for(let i=0;i<4;i++){
    const d=3.08+(3-i)*.285;
    k.boxF(f,.4-i*.015,.025+i*.15,f.len-.80+i*.03,.149,.1,d,'concrete:#b3aa94');
  }
  for (const c of [.55,f.len-.55]) {
    for (const d of [2.61,3.16,3.71]) {
      const foot=.62-.46*Math.max(0,d-2.75);
      k.boxF(f,c,foot,.04,.84,d,d+.04,iron);
    }
    k.quad(k.at(f,c,1.46,2.61),k.at(f,c,1.48,2.61),k.at(f,c,1.04,3.76),k.at(f,c,1.015,3.76),iron);
  }
  const colY=.62;
  for(const c of [m-1.39,m+1.39]){
    const p=k.at(f,c,0,2.66);
    for (const [r,low,high] of [[.34,colY,.80],[.30,.80,.91],[.235,.91,3.90],[.27,3.90,4.00],[.32,4.00,4.15]]) {
      k.ngon(p.x,p.z,r,low,high,stone,18,stone);
    }
    k.boxF(f,c-.34,4.15,.68,.11,2.32,3.01,ivory);
  }
  // SimonP's Devonshire view shows the entablature turning back on either
  // side of the pendant, with the pale lunette recessed under the barrel.
  const r=1.62, spring=4.59,rise=.92,sections=22;
  for(const y of [4.25,4.47]) {
    const openingHalfWidth=1.02;
    const sideWidth=m-openingHalfWidth-.17;
    k.boxF(f,.17,y,sideWidth,.15,.12,2.99,stone);
    k.boxF(f,m+openingHalfWidth,y,sideWidth,.15,.12,2.99,stone);
    k.boxF(f,m-openingHalfWidth,y,2*openingHalfWidth,.15,.12,1.49,stone);
  }
  const lunette=Array.from({length:sections+1},(_,i)=>{
    const angle=i*Math.PI/sections;
    return k.at(f,m+r*Math.cos(angle),spring+rise*Math.sin(angle),1.50);
  });
  k.face(lunette,stone,f.n);
  for(let i=0;i<sections;i++){
    const a=i*Math.PI/sections,b=(i+1)*Math.PI/sections;
    const arc=(v:number,thick:number,d:number)=>k.at(f,m+(r+thick)*Math.cos(v),
      spring+(rise+thick)*Math.sin(v),d);
    k.quad(arc(a,0,1.28),arc(b,0,1.28),arc(b,0,3.09),arc(a,0,3.09),stone);
    k.quad(arc(a,.16,1.26),arc(b,.16,1.26),arc(b,.16,3.10),arc(a,.16,3.10),copper);
    k.quad(arc(a,0,3.12),arc(b,0,3.12),arc(b,.16,3.12),arc(a,.16,3.12),ivory,f.n);
  }
  k.boxF(f,m-.025,4.63,.05,.84,2.60,2.65,iron);
  lantern(k,f,m,4.33,2.54,.42);
  k.boxF(f,.15,4.64,f.len-.30,1.02,.11,1.38,brick);
  k.boxF(f,.11,5.66,f.len-.22,.105,.11,1.46,copper);
  // Venetian window under a raised central arch with entablatures on the sidelights.
  sash(k,f,m,5.86,1.16,3.23,true);
  for(const side of [-1,1]){
    const c=m+side*1.23;
    sash(k,f,c,5.87,.81,2.49);
    k.boxF(f,c-.54,8.43,1.08,.15,.16,.35,stone);
  }
  key(k,f,m,9.16);
  const outline:V2[]=[[0,eave],[0,11.78],[.41,11.78],[.70,11.91],[.96,12.19],
    [1.04,12.50],[1.04,12.85],[1.29,12.85]];
  for(let i=0;i<=20;i++) {
    const a=Math.PI-i*Math.PI/20;
    outline.push([m+(m-1.28)*Math.cos(a),13.03+1.04*Math.sin(a)]);
  }
  const mirrored=outline.slice(0,8).reverse().map(([u,y]):V2=>[f.len-u,y]);
  outline.push(...mirrored);
  const front=outline.map(([u,y])=>k.at(f,u,y,.12));
  k.face(front,brick,f.n);
  for(let i=0;i<outline.length-1;i++){
    const [u,y]=outline[i],[v,h]=outline[i+1];
    const p=(x:number,l:number,d:number)=>k.at(f,x,l,d);
    k.quad(p(u,y,.21),p(v,h,.21),p(v,h+.13,.21),p(u,y+.13,.21),ivory,f.n);
    k.quad(p(u,y+.134,.25),p(v,h+.134,.25),p(v,h+.134,-1.72),p(u,y+.134,-1.72),copper);
  }
  sash(k,f,m,11.44,1.08,1.88,false,.15);
}

function residence(k:Kit) {
  // The stock City renderer expands coincident parts 739/742 by different
  // amounts. Stand the skin outside both and close its short ends into the shell.
  const cityEdge=(ax:number,az:number,bx:number,bz:number,out:V2) => {
    const f=k.edge(ax,az,bx,bz,out);
    f.o.addScaledVector(f.n,.16);
    return f;
  };
  const east=(x:number,z:number,bx:number,bz:number)=>cityEdge(x,z,bx,bz,[1,0]);
  const north=cityEdge(786.56,627.69,803.96,627.66,[0,-1]);
  const south=cityEdge(798.83,683.30,805.72,683.29,[0,1]);
  const mainNorth=east(804.01,641.37,803.96,627.66);
  const mainSouth=east(805.72,683.29,805.67,670.14);
  for(const f of [mainNorth,mainSouth]){
    bays(k,f,3,true);
    rustication(k,f,0);rustication(k,f,f.len,true);
  }
  for(const f of [north,south]) {
    const reach=f===north?3.0:2.5;
    const openings=[{c:f.len-reach,y:7.75,w:1.05,h:2.36}];
    if(f===north)openings.push({c:4.20,y:.24,w:1.22,h:2.35});
    wall(k,f,brick,openings);
    rustication(k,f,f.len,true);
    sash(k,f,f.len-reach,7.75,1.05,2.36);
  }
  for(const [a,b,n] of [
    [[804.01,641.37],[802.09,641.38],[0,1]],
    [[802.14,653.01],[803.31,653.01],[0,-1]],
    [[803.33,658.38],[802.01,658.39],[0,1]],
    [[802.06,670.14],[805.67,670.14],[0,-1]]
  ] as [V2,V2,V2][]) wall(k,cityEdge(...a,...b,n));
  bays(k,east(802.14,653.01,802.09,641.38),4,false);
  bays(k,east(802.06,670.14,802.01,658.39),4,false);
  entrance(k,east(803.33,658.38,803.31,653.01));

  // The snow view and 1940 oblique both show the pediment on the north-facing
  // pavilion return. Its lateral position on that return is approximate.
  const sideDoor=4.20;
  k.window(north,sideDoor-.61,.24,1.22,2.35,{z:-.105,glass:'paint:#554640',surround:stone,sw:.17,proj:.265});
  k.boxF(north,sideDoor-.90,2.60,1.8,.16,.12,.43,stone);
  const pediment=(u:number,y:number)=>k.at(north,sideDoor+u,y,.34);
  k.face([pediment(-1.02,2.76),pediment(0,3.53),pediment(1.02,2.76)],ivory,north.n);

  const old:V2[]=[[773.34,627.74],[803.96,627.66],[804.01,641.37],[802.09,641.38],
    [802.06,670.14],[805.67,670.14],[805.72,683.29],[769.78,683.35],
    [769.73,670.27],[788.82,670.24],[789.20,640.28],[773.38,640.56]];
  roof(k,old,11.075,14.02,2.26,'concrete:#c8c8bf');
  const kirk=east(786.56,627.69,786.47,605.14);
  bays(k,kirk,6,false,true);
  const kirkEnd=east(786.31,601.98,786.29,598.06);
  bays(k,kirkEnd,1,false,true);
  const bay=east(787.45,605.14,787.44,601.98);
  wall(k,bay,wingBrick,[{c:bay.len/2,y:3.15,w:1,h:2.38},{c:bay.len/2,y:7.76,w:1.02,h:2.34}]);sash(k,bay,bay.len/2,3.15,1.0,2.38);sash(k,bay,bay.len/2,7.76,1.02,2.34);
  for(const [a,b,n] of [
    [[786.31,601.98],[787.44,601.98],[0,-1]],
    [[787.45,605.14],[786.47,605.14],[0,1]]
  ] as [V2,V2,V2][]) wall(k,cityEdge(...a,...b,n),wingBrick);
  roof(k,[[773.22,598.09],[786.29,598.06],[786.56,627.62],[773.34,627.67]],
    11.035,13.58,2.15,'concrete:#82817b');

  const rowlinson=east(804.09,711.52,804.00,686.82);
  bays(k,rowlinson,6,false,true);
  roof(k,[[789.17,686.42],[804.00,686.82],[804.09,711.52],[789.26,711.55]],
    11.045,13.61,2.20,'concrete:#8d8d86');
  const join=east(798.84,686.83,798.83,683.30);
  wall(k,join,wingBrick,[{c:join.len/2,y:7.71,w:.99,h:2.29}]);sash(k,join,join.len/2,7.71,.99,2.29);
  const returnEdge=cityEdge(798.84,686.83,804.00,686.82,[0,-1]);
  wall(k,returnEdge,wingBrick);
  const back=cityEdge(770.15,670.27,788.67,670.24,[0,-1]);
  const bp=(t:number,y:number)=>k.at(back,t,y,.086);
  k.face([bp(0,7.3),bp(back.len,7.3),bp(back.len,11.05),bp(0,11.05)],brick,back.n,
    [3.3,7.2,11.1,15.0].map(c=>k.outline(c-.515,7.79,1.03,2.19).map(([t,y])=>bp(t,y))));
  for(const c of [3.3,7.2,11.1,15.0]) {
    sash(k,back,c,7.79,1.03,2.19);
    dormer(k,back,c,11.42);
  }
  for(const [x,z] of [[797.7,671.3],[797.4,639.4]]){
    k.chimney(x,z,.97,1.30,12.54,15.74,brick,quoin);
    for(const dz of [-.30,.30]) k.ngon(x,z+dz,.17,15.85,16.20,quoin,8,quoin);
  }
}

const model: BuildingModel = {
  name: "St. Hilda's College",
  overlay: true,
  facades: [
    {"label":"Devonshire original entrance range","a":[802.06,670.14],"b":[802.09,641.38],"photos":4},
    {"label":"Original north arched pavilion","a":[803.96,627.66],"b":[804.01,641.37],"photos":4},
    {"label":"Original east pavilions and quoins","a":[803.96,627.66],"b":[804.01,641.37],"photos":4},
    {"label":"Kirkwood east meadow frontage","a":[786.56,627.69],"b":[786.29,598.06],"photos":3},
    {"label":"Rowlinson east frontage","a":[804.09,711.52],"b":[804.0,686.82],"photos":2},
    {"label":"Original south arm upper garden return","a":[788.82,670.24],"b":[769.73,670.27],"photos":2},
    {"label":"Original south arched pavilion","a":[805.72,683.29],"b":[805.67,670.14],"photos":4},
    {"label":"North pavilion outer return","a":[803.96,627.66],"b":[786.56,627.69],"photos":2},
    {"label":"South pavilion outer return","a":[805.72,683.29],"b":[798.83,683.3],"photos":2},
  ],
  views: [
    {"label":"Devonshire winter front","cam":[828,1.75,663],"look":[801.8,7.1,655.2],"fov":52,"imageSize":[900,496],"ref":"https://www.acotoronto.ca/images/buildings/Large/yBXtHrnbQ6.jpg"},
    {"label":"South oblique and old pavilion returns","cam":[822.4,1.7,685.3],"look":[801.6,7.1,652.3],"fov":55,"imageSize":[1000,656],"ref":"https://www.acotoronto.ca/images/buildings/Large/StHildasCollege2.jpg"},
    {"label":"Door, colonnade and Dutch gable","cam":[823.8,1.6,660.8],"look":[802.9,7.25,655.8],"fov":47,"imageSize":[960,710],"ref":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/St_Hilda%2C_UofT.jpg/960px-St_Hilda%2C_UofT.jpg"},
    {"label":"North oblique across main frontage","cam":[820,1.7,625.5],"look":[802.3,6.7,646.8],"fov":73,"imageSize":[1023,552],"ref":"https://live.staticflickr.com/7487/16075265750_58acb20e11_b.jpg"},
    {"label":"North Meadow in winter","cam":[832.4,1.65,613.6],"look":[788.2,6.8,623],"fov":49,"imageSize":[435,245],"ref":"https://upload.wikimedia.org/wikipedia/commons/4/4a/St._Hilda%27s_in_Winter.jpg"},
    {"label":"Kirkwood, east window courses","cam":[813.5,1.75,613.5],"look":[786.6,6.9,614.1],"fov":49,"imageSize":[900,537],"ref":"https://www.acotoronto.ca/images/buildings/Large/StHildasCollege3.jpg"},
    {"label":"Trinity tour, roofscape and inner arm","cam":[848.5,49,662.5],"look":[788.2,8,655.5],"fov":59,"imageSize":[1280,720],"ref":"https://i.ytimg.com/vi/_2PjuMhGMJY/maxresdefault.jpg"},
    {"label":"Rowlinson and the original south pavilion","cam":[821.5,1.66,674.5],"look":[804.6,7,684.6],"fov":64,"imageSize":[1023,552],"ref":"https://live.staticflickr.com/7487/16075265750_58acb20e11_b.jpg"},
    {"label": "Devonshire entire entrance and winter plinth", "cam": [830.1, 1.72, 664.6], "look": [802.15, 7.0, 655.4], "fov": 69, "imageSize": [900, 496], "ref": "https://www.acotoronto.ca/images/buildings/Large/yBXtHrnbQ6.jpg"},
    {"label": "SimonP portico, full threshold to gable", "cam": [825.3, 1.68, 660.4], "look": [802.9, 7.25, 655.65], "fov": 61, "imageSize": [960, 710], "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/St_Hilda%2C_UofT.jpg/960px-St_Hilda%2C_UofT.jpg"},
    {"label": "North pavilion oblique from entrance loop", "cam": [817.6, 1.7, 633.8], "look": [801.8, 6.3, 646.8], "fov": 88, "imageSize": [1023, 552], "ref": "https://live.staticflickr.com/7487/16075265750_58acb20e11_b.jpg"},
    {"label": "South half of the Devonshire court and colonnade", "cam": [819.7, 1.7, 675.7], "look": [802.5, 6.61, 655.2], "fov": 79, "imageSize": [1000, 656], "ref": "https://www.acotoronto.ca/images/buildings/Large/StHildasCollege2.jpg"},
    {"label": "North pavilion return and pediment from meadow", "cam": [800.6, 1.72, 615.9], "look": [792.9, 3.65, 627.7], "fov": 65, "imageSize": [900, 620], "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/d3d3e54b-71ba-49e8-8c3e-52e4603d1c03/content#page=11"},
    {"label": "South pavilion projecting end and short return", "cam": [818.6, 1.72, 693.4], "look": [804.3, 5.35, 681.3], "fov": 58, "imageSize": [900, 620], "ref": "https://www.acotoronto.ca/images/buildings/Large/StHildasCollege2.jpg"},
    {"label": "North pavilion arched lights from the street", "cam": [813.7, 1.75, 626.5], "look": [804, 4.18, 633.2], "fov": 60, "imageSize": [900, 620], "ref": "https://live.staticflickr.com/7487/16075265750_58acb20e11_b.jpg"},
  ],
  build: residence,
};

export default model;
