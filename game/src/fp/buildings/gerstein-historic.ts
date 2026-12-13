import type { Frame, Kit, V2 } from '../kit/kit';

// SimonP, Sig Sam.JPG (30 Jan 2007, CC BY-SA 3.0). Profiles and materials are original.
// The calibrated northwest camera sees the west front and the north return above the branches.
const wall = 'rubble:#948879,#bcaf9b';
const faceStone = 'ashlar:#b4a38b';
const cut = 'paint:#d8c7a8', greyCut = 'paint:#b5a58c', worn = 'paint:#9b8d77';
const joint = 'paint:#776a59', recess = 'paint:#493f35', sash = 'paint:#ddcfb4';
const roof = 'slate:#66686a', clay = 'paint:#b06644', copper = 'copper:#91aa94';
const eave = 20.105;
type Profile = [number, number][]; // radius and facade depth, or height and radius for a turned solid

function plate(k: Kit, f: Frame, outline: V2[], depth: number, material: string) {
  k.face(outline.map(([t,y]) => k.at(f,t,y,depth)), material, f.n);
}
function panel(k: Kit, f: Frame, t: number, y: number, w: number, h: number, depth: number, material: string) {
  plate(k,f,[[t,y],[t+w,y],[t+w,y+h],[t,y+h]],depth,material);
}

// Surface of revolution. Separate profile segments give the capitals, collars and shafts
// different slopes. Neighbouring segments share rims, with no overlapping end caps.
function turned(k: Kit, x: number, z: number, profile: Profile, materials: string[], sides = 12) {
  for (let j=1; j<profile.length; j++) {
    const [y0,r0]=profile[j-1], [y1,r1]=profile[j];
    for (let i=0; i<sides; i++) {
      const at=(s:number,y:number,r:number) => {
        const a=2*Math.PI*s/sides;
        return k.rp({cx:x,cz:z,w:0,d:0},r*Math.cos(a),r*Math.sin(a),y);
      };
      const normal=at(i+.5,0,1).sub(at(0,0,0));
      normal.y=(r0-r1)/Math.max(.001,y1-y0);
      const p=at(i,y0,r0), q=at(i+1,y0,r0);
      if (r1===0) k.face([p,q,at(i,y1,0)],materials[j-1],normal);
      else k.quad(p,q,at(i+1,y1,r1),at(i,y1,r1),materials[j-1],normal);
    }
  }
}
function shaft(k:Kit,f:Frame,t:number,base:number,spring:number,r:number,depth:number) {
  const p=k.at(f,t,0,depth);
  turned(k,p.x,p.z,[[base,1.45*r],[base+.09,1.5*r],[base+.19,r],
    [spring-.20,r],[spring-.14,1.30*r],[spring-.06,1.60*r],[spring,1.59*r]],
    [greyCut,cut,faceStone,cut,greyCut,cut],8);
}

// A continuous semicircular moulding with a cross section in radius/depth space.
// Each voussoir spans one radial sector. The roll crowns stand proud of their coves.
function archivolt(k:Kit,f:Frame,c:number,spring:number,profile:Profile,finish:string[],sectors=16) {
  const at=(i:number,r:number,d:number) => {
    const a=Math.PI*i/sectors;
    return k.at(f,c+r*Math.cos(a),spring+r*Math.sin(a),d);
  };
  for (let j=1;j<profile.length;j++) {
    const [r0,d0]=profile[j-1], [r1,d1]=profile[j];
    for (let i=0;i<sectors;i++) {
      const mat=finish[j-1];
      k.quad(at(i,r0,d0),at(i+1,r0,d0),at(i+1,r1,d1),at(i,r1,d1),
        mat===faceStone && i%4===1 ? greyCut : mat,f.n);
    }
  }
}
function archedField(k:Kit,f:Frame,c:number,base:number,spring:number,r:number,d:number,material:string) {
  plate(k,f,k.outline(c-r,base,2*r,spring+r-base,'round'),d,material);
}
function weathering(k:Kit,f:Frame,c:number,w:number,bottom:number,top:number,foot:number,head:number,mat:string) {
  k.quad(k.at(f,c-w/2,bottom,foot),k.at(f,c+w/2,bottom,foot),
    k.at(f,c+w/2,top,head),k.at(f,c-w/2,top,head),mat,f.n);
}

// At the tower's outside corner the profile edges meet on a 45-degree mitre.
function cornice(k:Kit,f:Frame,firstCorner:boolean) {
  const p=(end:boolean,y:number,d:number) => k.at(f,end ? f.len+(firstCorner?0:d) : -(firstCorner?d:0),y,d);
  const rows:Profile=[[19.32,.015],[19.42,.11],[19.47,.15],[19.72,.15],
    [19.76,.21],[19.85,.30],[19.95,.32],[20.035,.25],[eave,.31]];
  const finish=[faceStone,cut,worn,greyCut,cut,greyCut,joint,cut];
  for(let i=1;i<rows.length;i++) {
    const [a,d]=rows[i-1],[b,e]=rows[i];
    k.quad(p(false,a,d),p(true,a,d),p(true,b,e),p(false,b,e),finish[i-1],f.n);
  }
  for(let x=.24;x<f.len-.10;x+=.44) {
    const front=(t:number,y:number,d:number)=>k.at(f,t,y,d);
    const a=front(x,19.43,.16),b=front(x+.19,19.43,.16);
    const c=front(x+.22,19.71,.29),d=front(x-.03,19.71,.29);
    k.quad(a,b,c,d,cut,f.n);
    k.face([a,d,front(x-.03,19.71,.145)],worn,f.u.clone().negate());
    k.face([b,front(x+.22,19.71,.145),c],greyCut,f.u);
  }
}

function upperTower(k:Kit,f:Frame,west:boolean) {
  const base = west ? .03 : 10.65;
  panel(k,f,0,base,f.len,eave-base,0,wall);
  const spring=17.38;
  for(const c of [f.len*.265,f.len*.735]) {
    // These are largely blind sandstone fields. Only two narrow slit heads go dark.
    const r=f.len*.196, rz=r-.27;
    archedField(k,f,c,13.48,spring,r,.035,faceStone);
    archivolt(k,f,c,spring,[[r+.13,.04],[r+.09,.19],[r,.22],[r-.055,.12],
      [r-.11,.11],[r-.16,.24],[r-.23,.26],[rz,.13]],
      [worn,cut,greyCut,joint,greyCut,cut,greyCut]);
    for (const side of [-1,1]) {
      const t=c+side*r;
      shaft(k,f,t,13.52,spring,.095,.16);
      shaft(k,f,c+side*(r-.22),13.72,spring,.071,.14);
      const u=c+side*.32*r, slit=.143;
      archedField(k,f,u,14.72,17.25,slit,.077,recess);
      archivolt(k,f,u,17.25,[[slit+.075,.08],[slit+.045,.155],[slit,.10]], [cut,worn],10);
      panel(k,f,u-slit-.055,14.78,.052,2.44,.125,cut);
    }
    weathering(k,f,c,r*1.57,13.54,14.64,.22,.055,greyCut);
    for(const y of [13.77,14.07]) weathering(k,f,c,r*1.50,y,y+.045,.20-(y-13.54)*.13,.18-(y-13.54)*.13,cut);
  }
  weathering(k,f,f.len/2,f.len,13.26,13.43,.11,.015,cut);
  cornice(k,f,west);
}

function doorway(k:Kit,f:Frame) {
  const c=3.18, sill=.41, spring=3.51;
  // Full stone tympanum over a rectangular timber doorway. The orders advance from
  // the outer archivolt to the projecting middle bead, then retreat to the door.
  archedField(k,f,c,sill,spring,2.15,.065,'paint:#c8bea9');
  archivolt(k,f,c,spring,[[2.26,.07],[2.19,.22],[2.08,.25],[1.98,.18],[1.91,.24],
    [1.83,.31],[1.74,.24],[1.67,.20],[1.58,.31],[1.49,.33],[1.40,.20],
    [1.31,.16],[1.22,.26],[1.12,.30],[1.02,.17],[.96,.12]],
    [faceStone,worn,greyCut,joint,cut,greyCut,worn,cut,greyCut,worn,joint,cut,greyCut,cut,worn],36);
  for(const side of [-1,1]) {
    for(const [off,r,d] of [[2.08,.14,.21],[1.75,.12,.22],[1.43,.11,.19],[1.14,.09,.14]]) {
      shaft(k,f,c+side*off,sill,spring,r,d);
    }
  }
  const iron='paint:#292d2c', ironEdge='paint:#50524c';
  panel(k,f,c-.96,sill,1.92,2.84,.092,'paint:#252726');
  for(const t of [c-.49,c+.49]) {
    k.boxF(f,t-.42,sill+.04,.84,2.72,.097,.123,iron);
    for(const y of [sill+.24,sill+1.62]) {
      panel(k,f,t-.34,y,.68,1.00,.132,'paint:#353835');
      for(const side of [-1,1]) {
        const scroll=(i:number,extra:number)=>{
          const a=i*Math.PI/10,r=.27-i*.009+extra;
          return k.at(f,t+side*(.10+r*Math.cos(a)),y+.47+r*Math.sin(a),.147);
        };
        for(let i=0;i<23;i++) k.quad(scroll(i,0),scroll(i,.018),scroll(i+1,.018),scroll(i+1,0),iron,f.n);
      }
    }
    k.boxF(f,t-.35,sill+1.31,.70,.052,.125,.16,ironEdge);
  }
  panel(k,f,c-.019,sill,.038,2.83,.148,ironEdge);
  panel(k,f,c-1.09,3.25,2.18,.16,.17,cut);
  // The closer summer photograph resolves the bracket lamp and the carved outer band.
  k.boxF(f,c-.035,3.65,.07,.33,.105,.32,iron);
  plate(k,f,[[c-.13,3.94],[c+.13,3.94],[c+.205,4.24],[c-.205,4.24]],.40,iron);
  plate(k,f,[[c-.09,3.98],[c+.09,3.98],[c+.135,4.19],[c-.135,4.19]],.414,'paint:#c4baa0');
  k.boxF(f,c-.22,4.24,.44,.05,.16,.46,iron);
  // Bahga's portal close-up resolves a ring of roundels outside the recessed dentils.
  for(let i=0;i<19;i++) {
    const a=Math.PI*(i+.5)/19;
    const t=c+2.21*Math.cos(a), y=spring+2.21*Math.sin(a);
    const ring=(j:number,r:number,d:number)=>k.at(f,t+r*Math.cos(j*Math.PI/4),y+r*Math.sin(j*Math.PI/4),d);
    for(let j=0;j<8;j++) {
      k.quad(ring(j,.090,.22),ring(j+1,.090,.22),ring(j+1,.069,.30),ring(j,.069,.30),greyCut,f.n);
      k.quad(ring(j,.069,.30),ring(j+1,.069,.30),ring(j+1,.035,.26),ring(j,.035,.26),cut,f.n);
    }
  }
  for(let i=0;i<29;i++) {
    const a=Math.PI*(i+.5)/29;
    const tooth=(da:number,r:number)=>k.at(f,c+r*Math.cos(a+da),spring+r*Math.sin(a+da),.286);
    k.quad(tooth(-.035,1.67),tooth(.035,1.67),tooth(.035,1.75),tooth(-.035,1.75),cut,f.n);
  }
  const landing=2.60, left=c-landing/2;
  k.boxF(f,left,.018,landing,sill-.018,.072,.58,faceStone);
  for(let i=0;i<3;i++){
    const height=sill/3, back=.58+.28*i;
    k.boxF(f,left,sill-(i+1)*height,landing,height,.58,back+.28,greyCut);
  }
  for(const t of [left+.10,left+landing-.10]) {
    for(const [d,y] of [[.53,sill],[1.33,sill/3]])
      k.boxF(f,t-.021,y,.042,.74,d-.02,d+.02,iron);
    k.quad(k.at(f,t,sill+.77,.50),k.at(f,t,sill/3+.77,1.36),
      k.at(f,t,sill/3+.72,1.36),k.at(f,t,sill+.72,.50),iron,f.u);
  }
  const porch=(u:number,y:number,d:number)=>k.at(f,u,y,d);
  const lo=.52,hi=6.15,cy=6.08,cap=8.48,apex=11.65,mid=(lo+hi)/2;
  panel(k,f,lo,cy,hi-lo,cap-cy,.22,faceStone);
  const count=9, pitch=(hi-lo-.17)/count, start=lo+.085;
  for(let i=0;i<count;i++){
    const t=start+(i+.5)*pitch, r=pitch*.43;
    archedField(k,f,t,cy+.20,7.74,r,.25,greyCut);
    archivolt(k,f,t,7.74,[[r+.043,.25],[r+.01,.37],[r-.052,.30]],[cut,worn],10);
  }
  for(let i=0;i<=count;i++) shaft(k,f,start+i*pitch,cy+.09,7.74,.072,.34);
  const outline:V2[]=[[lo,cap],[hi,cap],[mid,apex]];
  plate(k,f,outline,.30,worn);
  // Faceted lozenges cast small alternating shadows across the triangular tympanum.
  for(let row=0;row<7;row++) {
    const y=cap+.16+row*.39, half=(hi-lo)*.5*(apex-y-.23)/(apex-cap);
    for(let col=-7;col<=7;col++){
      const t=mid+(col+(row%2)*.5)*.54;
      if(Math.abs(t-mid)+.22>half) continue;
      const rim=[porch(t-.235,y,.32),porch(t,y+.29,.32),porch(t+.235,y,.32),porch(t,y-.12,.32)];
      const boss=porch(t,y+.065,.42);
      for(let j=0;j<4;j++) k.face([rim[j],rim[(j+1)%4],boss],j<2?cut:greyCut,f.n);
    }
  }
  for(const end of [lo-.14,hi+.14]) {
    k.quad(porch(end,cap-.04,.30),porch(mid,apex,.30),porch(mid,apex+.18,.48),porch(end,cap+.14,.48),cut,f.n);
    k.quad(porch(end,cap+.14,.48),porch(mid,apex+.18,.48),porch(mid,apex+.18,.04),porch(end,cap+.14,.04),greyCut);
  }
}

function roofAndFinial(k:Kit,front:Frame,north:Frame) {
  const peak=k.at(front,front.len*.5,25.96,-3.18);
  for(const f of [front,north]) {
    const left=k.at(f,0,eave),right=k.at(f,f.len,eave);
    const onSlope=(u:number,h:number)=>left.clone().lerp(right,u).lerp(peak,h);
    const shoulder=.862;
    k.quad(left,right,onSlope(1,shoulder),onSlope(0,shoulder),clay,f.n);
    const normal=right.clone().sub(left).cross(peak.clone().sub(left)).normalize();
    if(normal.dot(f.n)<0) normal.negate();
    // Staggered rounded tile butts follow the two visible roof slopes.
    const shades=['paint:#b9714c','paint:#bb7552','paint:#ac603e'];
    for(let j=0;j<22;j++){
      const a=j*shoulder/22,b=(j+1)*shoulder/22,n=Math.max(3,Math.round(26*(1-a)));
      const vertex=(u:number,h:number)=>onSlope(u,h).addScaledVector(normal,.013);
      for(let i=-1;i<n;i++){
        const offset=(j%2)*.5, u=Math.max(.002,(i+offset+.025)/n),v=Math.min(.998,(i+1+offset-.025)/n);
        if(v<=u) continue;
        k.face([vertex(u,b),vertex(v,b),vertex(v,a+.010),vertex((u+v)/2,a+.002),vertex(u,a+.010)],shades[(i+2*j+3)%3],normal);
      }
    }
    k.face([onSlope(0,shoulder),onSlope(1,shoulder),peak],copper,f.n);
  }
  turned(k,peak.x,peak.z,[[25.90,.145],[26.02,.12],[26.13,.075],[26.22,.15],[26.39,.16],[26.55,.075],[26.60,0]],
    [copper,copper,greyCut,copper,copper,copper],10);
}

function chimney(k:Kit) {
  // Ridge-axis depth is inferred. Centre and top reproduce the visible round stack
  // at about (392,287) in the 960 px winter view. Open flue rim over corbelled stone.
  const x=980.15,z=1159.03;
  turned(k,x,z,[[12.45,.99],[15.30,.99],[15.43,1.045],[15.58,1.08],[15.74,1.18],
    [15.91,1.21],[16.02,1.16],[16.12,1.23],[16.48,1.17],[16.55,1.14],[16.55,.78],[16.35,.78]],
    [wall,greyCut,cut,faceStone,cut,worn,joint,worn,greyCut,joint,recess],24);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6, nx=Math.cos(a),nz=Math.sin(a), ux=-nz,uz=nx;
    if (nx*(926.515-x)+nz*(1106.198-z)<=0) continue;
    const cx=x+nx*.975, cz=z+nz*.975;
    const f=k.edge(cx-.20*ux,cz-.20*uz,cx+.20*ux,cz+.20*uz,[nx,nz]);
    archedField(k,f,.20,12.56,15.09,.156,.049,joint);
    archivolt(k,f,.20,15.09,[[.187,.055],[.167,.13],[.142,.086]],[cut,worn],8);
    shaft(k,f,.39,12.54,15.10,.062,.078);
    panel(k,f,.12,15.68,.16,.19,.232,greyCut);
  }
}

// Cut the actual masonry polygon and line the opening back to the sash.
function pocketWall(k:Kit,f:Frame,outline:V2[],d:number,holes:V2[][]) {
  const ring=(p:V2[])=>p.map(([u,y])=>k.at(f,u,y,d));
  k.face(ring(outline),wall,f.n,holes.map(ring));
}
function archPocket(k:Kit,f:Frame,t:number,y:number,s:number,r:number,lip:number,depth:number,glass:string,holes:V2[][],sillBack=lip) {
  const ring=k.outline(t-r,y,2*r,s+r-y,'round');
  holes.push(ring);
  plate(k,f,ring,depth,glass);
  for(let i=0;i<ring.length;i++){
    const [u,v]=ring[i],[b,c]=ring[(i+1)%ring.length];
    const inside=f.u.clone().multiplyScalar(v-c); inside.y=b-u;
    const edgeLip=v===y && c===y ? sillBack : lip; // The projecting sill supplies the rest of this face.
    k.quad(k.at(f,u,v,edgeLip),k.at(f,b,c,edgeLip),k.at(f,b,c,depth),k.at(f,u,v,depth),greyCut,inside);
  }
}
function readingRoom(k:Kit) {
  const z0=1153.87, f=k.edge(977.12,z0,977.12,1166.39,[-1,0]);
  const c=1160.45-z0, e=8.79, ridge=12.40, run=3.42;
  const holes:V2[][]=[];
  // All three upper apertures and the single low light are legible in SimonP.
  for(const z of [1155.48,1157.06,1158.56]){
    const t=z-z0,r=.49,y=5.39,s=7.55;
    archPocket(k,f,t,y,s,r,.12,-.17,'glass:#46504d',holes,.015);
    archivolt(k,f,t,s,[[r+.20,.035],[r+.15,.18],[r+.07,.24],[r,.12]],[faceStone,cut,greyCut]);
    for(const side of [-1,1]) shaft(k,f,t+side*(r+.10),y,s,.081,.14);
    panel(k,f,t-r+.025,6.54,2*r-.05,.096,-.124,sash);
    k.boxF(f,t-r-.075,y-.12,r*2+.15,.12,.015,.18,cut);
  }
  const t=1157.03-z0;
  archPocket(k,f,t,2.08,3.00,.44,.07,-.14,'glass:#404944',holes);
  pocketWall(k,f,[[0,.035],[f.len,.035],[f.len,e],[0,e]],0,holes);
  archivolt(k,f,t,3.00,[[.56,.02],[.51,.14],[.44,.07]],[greyCut,worn]);
  panel(k,f,t-.42,2.40,.84,.064,-.094,sash);
  const half=1.10;
  // Opening in the near roof for the dormer. Its slate cheeks meet the main
  // slope at a valley, so neither plane continues across the other.
  const at=(t:number,y:number,d:number)=>k.at(f,t,y,d);
  const edgeY=11.04, peak=12.76;
  const meeting=(edgeY-e)*(run+.04)/(ridge-e)-.04;
  const halfAtRidge=half*(peak-ridge)/(peak-edgeY);
  const left=c-half,right=c+half;
  k.face([at(0,e,.04),at(left,e,.04),at(left,edgeY,-meeting),at(c-halfAtRidge,ridge,-run),at(0,ridge,-run)],roof,f.n);
  k.face([at(right,e,.04),at(f.len,e,.04),at(f.len,ridge,-run),at(c+halfAtRidge,ridge,-run),at(right,edgeY,-meeting)],roof,f.n);
  for(const end of [left,right]){
    k.face([at(end,e,.04),at(end,edgeY,.04),at(end,edgeY,-meeting)],wall);
    const valley=c+Math.sign(end-c)*halfAtRidge;
    k.face([at(end,edgeY,.04),at(c,peak,.04),at(c,peak,-run),at(valley,ridge,-run),at(end,edgeY,-meeting)],roof);
    k.quad(at(end,edgeY,.13),at(c,peak,.13),at(c,peak+.12,.21),at(end,edgeY+.12,.21),greyCut,f.n);
  }
  plate(k,f,[[left,e],[right,e],[right,edgeY],[c,peak],[left,edgeY]],.065,wall);
  archedField(k,f,c,9.19,10.20,.208,.092,recess);
  archivolt(k,f,c,10.20,[[.38,.075],[.32,.18],[.27,.22],[.209,.14]],[greyCut,cut,worn]);
  for(const side of [-1,1]) shaft(k,f,c+side*.285,9.17,10.20,.058,.13);
  for(const [a,b] of [[0,left],[right,f.len]]){
    k.boxF(f,a,e-.12,b-a,.14,.018,.23,cut);
    for(let t=a+.23;t<b-.12;t+=.48) k.boxF(f,t,e-.38,.18,.23,.04,.16,greyCut);
  }
  // Raised stone rake at the photographed southern end of the slate range.
  const z=f.len-.13;
  k.quad(at(z,e+.035,.04),at(z,ridge+.035,-run),at(z,ridge+.27,-run),at(z,e+.27,.04),worn);
  k.quad(at(z,e+.27,.04),at(z,ridge+.27,-run),at(z+.13,ridge+.27,-run),at(z+.13,e+.27,.04),greyCut);
  chimney(k);
}

function southwestRange(k:Kit) {
  const west=k.edge(982.49,1184.03,982.60,1194.96,[-1,0]);
  const south=k.edge(982.60,1194.96,1003.85,1194.86,[0,1]);
  const westHoles:V2[][]=[],southHoles:V2[][]=[];
  const holes=(f:Frame)=>f===west?westHoles:southHoles;
  const plainSash=(f:Frame,t:number,y:number,w:number,h:number)=>{
    holes(f).push(k.outline(t-w/2,y,w,h));
    k.window(f,t-w/2,y,w,h,{glass:'glass:#4e514c',frame:sash,panes:[2,2],
      surround:faceStone,sw:.15,z:-.20,proj:.39,sill:cut});
  };
  const arch=(f:Frame,t:number,y:number,s:number,r:number)=>{
    archPocket(k,f,t,y,s,r,.14,-.17,'glass:#434b47',holes(f));
    archivolt(k,f,t,s,[[r+.21,.04],[r+.16,.17],[r+.06,.24],[r,.14]],[worn,cut,greyCut],14);
    for(const side of [-1,1]) shaft(k,f,t+side*(r+.10),y,s,.067,.13);
    panel(k,f,t-r+.026,y+(s-y)*.50,r*2-.052,.064,-.124,sash);
    k.boxF(f,t-r-.10,y-.10,r*2+.20,.09,.015,.18,cut);
  };
  const westEave=11.98, southEave=11.86;
  // The central south cross gable replaces the triangle it cuts out of the main slope.
  const p=(x:number,y:number,z:number)=>west.o.clone().set(x,y,z);
  const westX=982.55, eastX=1004.03, southZ=1194.94, northZ=1184.02, ridgeZ=1189.47;
  const ridge=15.67, crossRidge=14.73;
  const valleyZ=southZ-(southZ-ridgeZ)*(crossRidge-southEave)/(ridge-southEave);
  const valley=p(993.08,crossRidge,valleyZ), crossTip=p(993.08,crossRidge,southZ);
  const rakeA=p(989.08,southEave,southZ), rakeB=p(996.91,southEave,southZ);
  k.quad(p(westX,westEave,northZ),p(eastX,westEave,northZ),p(eastX,ridge,ridgeZ),p(westX,ridge,ridgeZ),roof);
  k.face([p(westX,southEave,southZ),rakeA,valley,rakeB,p(eastX,southEave,southZ),
    p(eastX,ridge,ridgeZ),p(westX,ridge,ridgeZ)],roof,p(0,1,0));
  k.face([rakeA,crossTip,valley],roof,p(0,1,0));
  k.face([rakeB,valley,crossTip],roof,p(0,1,0));
  const westGrade=[3.22,6.90];
  for(const t of westGrade) plainSash(west,t,.10,.93,1.46);
  for(const t of [3.21,5.04,6.92]) arch(west,t,3.51,6.21,.70);
  for(const t of [3.08,5.74,8.08]) plainSash(west,t,8.46,.99,2.22);
  k.boxF(west,2.18,7.46,6.86,.17,.024,.20,greyCut);
  k.window(west,5.04,12.23,.77,.77,{shape:'round',glass:recess,surround:faceStone,sw:.13,proj:.16,sill:''});
  for(const t of [2.67,5.58,8.49,11.20,13.91,16.83,19.34])
    arch(south,t,3.36,5.55,.57);
  for(const t of [2.69,5.00,15.65,18.27]) plainSash(south,t,8.60,1.04,2.10);
  for(const t of [7.73,10.22,12.75]) arch(south,t,8.34,10.53,.67);
  for(const t of [2.64,5.47,8.45,11.25,14.00]) plainSash(south,t,.17,.96,1.48);
  pocketWall(k,west,[[0,.025],[west.len,.025],[west.len,westEave],[5.44,15.67],[0,westEave]],.01,westHoles);
  pocketWall(k,south,[[0,.025],[south.len,.025],[south.len,southEave],[14.31,southEave],
    [10.48,14.73],[6.48,southEave],[0,southEave]],.015,southHoles);
  for (const f of [west,south]) {
    k.boxF(f,.035,2.06,f.len-.07,.14,.022,.16,greyCut);
    const e=f===west?westEave:southEave;
    for(const [a,b] of f===west?[]:[[0,6.43],[14.36,f.len]])
      k.boxF(f,a,e-.25,b-a,.20,.03,.23,greyCut);
  }
}

export function buildGersteinHistoric(k:Kit) {
  const front=k.edge(975.46,1147.36,975.46,1153.87,[-1,0]);
  const north=k.edge(981.66,1147.36,975.46,1147.36,[0,-1]);
  upperTower(k,front,true);
  upperTower(k,north,false);
  doorway(k,front);
  roofAndFinial(k,front,north);
  readingRoom(k);
  southwestRange(k);
}
