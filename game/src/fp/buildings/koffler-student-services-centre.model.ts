import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// The City ring steps forward at both ends of the College elevation. East frames
// run from south to north, so an observer on St George reads them left to right.
const name = 'Koffler Student Services Centre';
const refs = 'map-pipeline/reference/photos/koffler-student-services-centre/';
const walls = {
  west: { label: 'College - west library pavilion', a: [630.66,1413.68], b: [644.82,1413.85], photos: 2 },
  centre: { label: 'College - six reading-room bays', a: [644.84,1412.16], b: [673.73,1412.51], photos: 3 },
  portal: { label: 'College - 214 entrance pavilion', a: [673.72,1414.20], b: [687.88,1414.37], photos: 4 },
  corner: { label: 'St George - southeast pavilion return', a: [687.88,1414.37], b: [688.07,1395.45], photos: 2 },
  range: { label: 'St George - old library range', a: [685.85,1395.43], b: [686.23,1358.44], photos: 3 },
  shop: { label: 'St George - bookstore portal', a: [688.02,1358.46], b: [688.13,1346.93], photos: 1 },
} satisfies Record<string,{label:string; a:V2; b:V2; photos:number}>;

const buff = 'brick:#ac9b77,#b5aa8c', stone = 'paint:#c3b69b', trim = 'paint:#d9cbb1';
const shadow = 'paint:#817661', wood = 'paint:#513b34', glass = 'glass:#262b2a';
const bronze = 'paint:#393b32', steps = 'paint:#9c998e', globe = 'paint:#e7e3d7';
const belt = 4.58, eave = 14.60;
const rect = (x:number,y:number,w:number,h:number):V2[] => [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];

function plane(k:Kit,f:Frame,poly:V2[],d:number,mat:string) {
  k.face(poly.map(([x,y])=>k.at(f,x,y,d)),mat,f.n);
}
function block(k:Kit,f:Frame,x:number,y:number,w:number,h:number,d0:number,d1:number,mat:string) {
  k.boxF(f,x,y,w,h,d0,d1,mat);
}
type Aperture = {x:number; y:number; w:number; h:number; arch?:boolean};
function contour(k:Kit,a:Aperture) {
  return k.outline(a.x,a.y,a.w,a.h,a.arch ? 'segmental' : 'rect');
}
function skin(k:Kit,f:Frame,openings:Aperture[],lo:number,hi:number,d:number,mat:string) {
  const pts=(p:V2[])=>p.map(([x,y])=>k.at(f,x,y,d));
  k.face(pts(rect(0,lo,f.len,hi-lo)),mat,f.n,openings.map(a=>pts(contour(k,a))));
}
function reveal(k:Kit,f:Frame,a:Aperture,d:number,finish:string,lower:boolean) {
  const p=contour(k,a), back=0.34;
  if(lower) plane(k,f,p,back,glass);
  for(let i=0;i<p.length;i++) {
    const [x,y]=p[i], [u,v]=p[(i+1)%p.length];
    const normal=f.u.clone().multiplyScalar(a.x+a.w/2-(x+u)/2);
    normal.y=a.y+a.h/2-(y+v)/2;
    k.quad(k.at(f,x,y,d),k.at(f,u,v,d),k.at(f,u,v,back),k.at(f,x,y,back),finish,normal);
  }
  const {x,y,w,h}=a;
  if (!lower) {
    const top=h-(a.arch ? w*.15 : 0);
    // Glaze each light separately. The wooden sash supports the glass edges.
    const cuts=[0,.26,.74,1], rows=[0,top*.71,top*.79];
    const panes:V2[][]=[];
    const crown=(u:number)=>a.arch ? top+(h-top)*Math.sin(Math.PI*u) : h;
    for(let j=1;j<cuts.length;j++) {
      const u=cuts[j-1]+.042/w,v=cuts[j]-.042/w;
      for(let i=0;i<rows.length;i++) {
        const bottom=y+rows[i]+.042;
        const pane:V2[]=[[x+w*u,bottom],[x+w*v,bottom]];
        const divisions = a.arch && i===rows.length-1 ? 4 : 1;
        for (let n=0;n<=divisions;n++) {
          const t=v+(u-v)*n/divisions;
          pane.push([x+w*t,y+(i+1<rows.length ? rows[i+1] : crown(t))-.042]);
        }
        panes.push(pane);
      }
    }
    const sash=(q:V2[])=>q.map(([u,v])=>k.at(f,u,v,.49));
    k.face(sash(p),wood,f.n,panes.map(sash));
    for(const pane of panes) plane(k,f,pane,back,glass);
    if (a.arch) {
      plane(k,f,[[x+w/2-.16,y+h-.01],[x+w/2+.16,y+h-.01],[x+w/2+.24,y+h+.46],[x+w/2-.24,y+h+.46]],d+.12,trim);
    }
  }
  block(k,f,x-.09,y-.13,w+.18,.12,d-.015,d+.13,shadow);
}

function cornice(k:Kit,f:Frame) {
  block(k,f,0,13.12,f.len,.18,.69,.86,trim);
  block(k,f,0,13.35,f.len,.55,.68,.88,stone);
  block(k,f,0,13.93,f.len,.16,.68,1.05,shadow);
  for(let x=.20;x+.22<f.len;x+=.75) block(k,f,x,14.10,.22,.23,.72,1.07,trim);
  block(k,f,0,14.34,f.len,.26,.64,1.19,trim);
}
// Profile of a Corinthian pilaster. The capital reads in silhouette through
// the two scrolls and the tapered leaves, particularly beside the main portal.
function pilaster(k:Kit,f:Frame,c:number,w:number,rich:boolean) {
  const x=c-w/2;
  block(k,f,x-.12,belt+.03,w+.24,.18,.61,.94,shadow);
  block(k,f,x-.07,belt+.23,w+.14,.19,.62,.98,trim);
  const bottom=belt+.43, shaftTop=belt+7.79;
  plane(k,f,rect(x,bottom,w,shaftTop-bottom),1.14,'brick:#b2a487,#b9ab92');
  for(const [t,sign] of [[x,-1],[x+w,1]]) {
    k.quad(k.at(f,t,bottom,.70),k.at(f,t,bottom,1.14),k.at(f,t,shaftTop,1.14),k.at(f,t,shaftTop,.70),
      'brick:#99886c,#a5957c',f.u.clone().multiplyScalar(sign));
  }
  const y=belt+7.80;
  plane(k,f,[[x,y],[x+w,y],[x+w+.17,y+.58],[x-.17,y+.58]],1.01,stone);
  for(const q of rich ? [.20,.50,.80] : [.28,.72]) {
    const t=x+q*w;
    plane(k,f,[[t-.12,y+.32],[t-.08,y+.12],[t,y+.06],[t+.11,y+.34],[t,y+.55]],1.05,trim);
  }
  for (const t of [x-.035,x+w+.035]) {
    const ring=(r:number):V2[]=>Array.from({length:10},(_,i)=>[t+r*Math.cos(i*Math.PI/5),y+.51+r*Math.sin(i*Math.PI/5)]);
    plane(k,f,ring(.19),1.14,shadow); plane(k,f,ring(.142),1.17,trim); plane(k,f,ring(.064),1.19,shadow);
  }
  block(k,f,x-.19,y+.66,w+.38,.16,.73,1.09,trim);
}
function wall(k:Kit,f:Frame,openings:Aperture[]) {
  const depth=.70;
  skin(k,f,openings.filter(a=>a.y<belt),.025,belt,depth,'ashlar:#b9ad98');
  skin(k,f,openings.filter(a=>a.y>=belt),belt,13.12,depth,buff);
  plane(k,f,rect(0,13.12,f.len,16.5-13.12),.55,'brick:#a29677,#a79c84');
  block(k,f,0,.14,f.len,.36,.45,.79,stone);
  // A doorway crosses the belt. Break the stone courses at its jambs.
  const crossing=openings.filter(a=>a.y<belt && a.y+a.h>=belt-.36);
  let start=0;
  for (const a of crossing) {
    if(a.x>start) block(k,f,start,belt-.24,a.x-start,.23,.67,.98,trim);
    start=a.x+a.w;
  }
  if(start<f.len) block(k,f,start,belt-.24,f.len-start,.23,.67,.98,trim);
  cornice(k,f);
}
// Curved pediment with a moulded rake, modillions and a central diamond.
function pediment(k:Kit,f:Frame,c:number) {
  const half=5.25, rise=1.88, r=(half*half+rise*rise)/(2*rise), cy=eave+rise-r;
  const limit=Math.asin(half/r);
  const arc=(radius:number,a:number):V2=>[c+radius*Math.sin(a),cy+radius*Math.cos(a)];
  const angles=Array.from({length:25},(_,i)=>-limit+2*limit*i/24);
  plane(k,f,angles.map(a=>arc(r,a)),1.01,buff);
  for(let i=1;i<angles.length;i++) {
    const a=angles[i-1],b=angles[i];
    plane(k,f,[arc(r-.22,a),arc(r-.22,b),arc(r,b),arc(r,a)],1.34,trim);
    const A=arc(r,a), B=arc(r,b);
    k.quad(k.at(f,...A,.98),k.at(f,...B,.98),k.at(f,...B,1.34),k.at(f,...A,1.34),stone,f.n.clone().set(0,1,0));
  }
  for(let i=0;i<17;i++) {
    const a=(-.90+1.8*i/16)*limit, [x,y]=arc(r-.32,a);
    block(k,f,x-.105,y-.075,.21,.16,.97,1.24,trim);
  }
  plane(k,f,[[c-.34,15.22],[c,14.91],[c+.34,15.22],[c,15.50]],1.10,trim);
}
function joint(k:Kit,a:Frame,b:Frame) {
  // A chamfer joins the actual end points of the two outward-offset skins.
  for(const [lo,hi,d,mat] of [
    [.025,belt-.24,.70,stone],[belt-.24,belt-.01,.98,trim],[belt-.01,13.12,.70,buff],
    [13.12,13.93,.88,stone],[13.93,14.34,1.05,shadow],[14.34,14.60,1.19,trim],
    [14.60,16.50,.55,'brick:#a29677,#a79c84'],
  ] as const) {
    k.quad(k.at(a,a.len,lo,d),k.at(b,0,lo,d),k.at(b,0,hi,d),k.at(a,a.len,hi,d),mat,a.n.clone().add(b.n));
  }
}
const glyphs: Record<string,string> = {
  P:'110101110100100',B:'110101110101110',A:'010101111101101',Y:'101101010010010',K:'101101110101101',O:'111101101101111',F:'111100110100100',L:'100100100100111',
  E:'111100110100111',R:'110101110101101',S:'111100111001111',T:'111010010010010',
  U:'101101101101111',D:'110101101101110',N:'101111111111101',V:'101101101101010',
  I:'111010010010111',C:'111100100100111','2':'111001111100111','1':'010110010010111','4':'101101111001001',
};
function letters(k:Kit,f:Frame,c:number,y:number,text:string,h:number,d:number,mat:string) {
  const dy=h/5,dx=dy*.84, start=c-(4*text.length-1)*dx/2;
  for(const [i,ch] of [...text].entries()) {
    const bits=glyphs[ch]; if(!bits) continue;
    for(let n=0;n<15;n++) if(bits[n]==='1') plane(k,f,rect(start+(4*i+n%3)*dx,y+(4-Math.floor(n/3))*dy,dx,dy),d,mat);
  }
}
function entry(k:Kit,f:Frame,c:number,y:number,w:number,h:number) {
  const x=c-w/2,trans=y+h*.72;
  const lights=[rect(x+.16,y+.30,w/2-.25,trans-y-.50),rect(c+.09,y+.30,w/2-.25,trans-y-.50),
    rect(x+.14,trans+.11,w-.28,y+h-trans-.21)];
  const pts=(poly:V2[],d:number)=>poly.map(([u,v])=>k.at(f,u,v,d));
  k.face(pts(rect(x,y,w,h),.39),wood,f.n,lights.map(p=>pts(p,.39)));
  for(const light of lights) plane(k,f,light,.35,glass);
  for(const t of [c-.13,c+.10]) block(k,f,t,y+.85,.037,.40,.40,.48,trim);
  for(const j of [-1,1]) {
    const tx=j<0?x-.38:x+w;
    block(k,f,tx,y,.38,h+.09,.37,.96,stone);
    block(k,f,tx+(j<0 ? -.12 : .34),y,.16,h+.14,.69,1.01,trim);
  }
  block(k,f,x-.52,y+h+.10,w+1.04,.29,.63,1.06,stone);
  block(k,f,x-.67,y+h+.41,w+1.34,.17,.64,1.18,trim);
  plane(k,f,[[c-.31,y+h+.38],[c+.31,y+h+.38],[c+.20,y+h-.12],[c-.20,y+h-.12]],1.10,stone);
}
// Each tread ends at the next riser. The flight flares around the two lamp plinths.
function flight(k:Kit,f:Frame,c:number,y:number,count:number,topWidth:number,bottomWidth:number,run:number) {
  block(k,f,c-topWidth/2,.025,topWidth,y-.025,.30,1.52,steps);
  const tread=run/count;
  for(let i=0;i<count;i++) {
    const w=topWidth+(bottomWidth-topWidth)*(i+1)/count;
    block(k,f,c-w/2,.025,w,y*(count-i)/(count+1)-.025,1.52+i*tread,1.52+(i+1)*tread,steps);
  }
}
function lamp(k:Kit,f:Frame,t:number) {
  block(k,f,t-.43,.035,.86,1.60,1.52,2.38,stone);
  const p=k.at(f,t,0,1.97),base=1.65;
  k.ngon(p.x,p.z,.20,base,base+.18,bronze); k.ngon(p.x,p.z,.082,base+.18,3.59,bronze);
  k.ngon(p.x,p.z,.23,3.59,3.74,bronze);
  for(const [dx,dz,dy] of [[0,0,.25],[-.21,0,0],[.21,0,0],[0,.19,0]]) {
    k.ngon(p.x+dx,p.z+dz,.10,3.74,3.83+dy,bronze);
    k.dome(p.x+dx,p.z+dz,.142,3.83+dy,.19,globe,10,4);
  }
}
function balusters(k:Kit,f:Frame,c:number,y:number,count:number) {
  for(let i=0;i<count;i++) {
      const t=c+(i-(count-1)/2)*.38;
      plane(k,f,[[t-.11,y],[t-.06,y+.18],[t-.10,y+.36],[t-.055,y+.53],[t+.055,y+.53],
        [t+.10,y+.36],[t+.06,y+.18],[t+.11,y]],1.05,trim);
    }
}
function readingRange(k:Kit,f:Frame,bays:number) {
  const openings:Aperture[]=[], pitch=f.len/bays;
  for(let i=0;i<bays;i++) {
    const t=(i+.5)*pitch;
    for(const shift of [-.81,.81]) openings.push({x:t+shift-.50,y:.96,w:1.0,h:2.64});
    openings.push({x:t-1.17,y:6.18,w:2.34,h:4.78,arch:true});
  }
  wall(k,f,openings);
  for(const a of openings) reveal(k,f,a,.70,a.arch?buff:stone,!a.arch);
  for(let i=0;i<=bays;i++) {
    const t=.42+(f.len-.84)*i/bays;pilaster(k,f,t,.56,false);
  }
  for(let i=0;i<bays;i++) {
    const t=(i+.5)*pitch;
    block(k,f,t-1.10,5.04,2.20,.65,.69,.76,buff);
    block(k,f,t-.64,11.55,1.28,.23,.71,.81,stone);
  }
}

export default {
  name, overlay:true, facades:Object.values(walls),
  views: [
    { label: 'College entrance, SimonP', cam: [690.204, 1.802, 1450.459], look: [680.015, 6.089, 1422.570], fov: 43.737, ref: refs+'college-simonp.jpg' },
    { label: 'College entrance, Hitchcock', cam: [684.831, 2.265, 1428.039], look: [672.085, 13.780, 1403.443], fov: 87.900, ref: refs+'college-hitchcock.jpg' },
    { label: 'St George entrance, Hitchcock', cam: [695.586, 2.146, 1348.224], look: [674.945, 13.004, 1367.093], fov: 91.863, ref: refs+'bookstore-hitchcock.jpg' },
    { label: 'College front and St George return', cam: [703.5, 2.2, 1447.5], look: [656, 8, 1401.5], fov: 64 },
    { label: 'College reading room and west pavilion', cam: [664, 2.1, 1443], look: [659, 8.1, 1412], fov: 88 },
    { label: 'Southeast pavilion from St George', cam: [707, 2.0, 1409], look: [685.5, 6.4, 1395], fov: 78 },
  ],
  build(k) {
    const frame=(w:typeof walls[keyof typeof walls],out:V2)=>k.edge(...w.a,...w.b,out);
    const f=frame(walls.portal,[0,1]), c=6.35;
    // Separate portal wall skin above and below the belt so the full-height
    // doorway actually cuts through both materials.
    const w=2.45, threshold=2.26, head=6.85, x=c-w/2;
    const frontOpen={x,y:threshold,w,h:belt-threshold};
    wall(k,f,[frontOpen,{x,y:belt,w,h:head-belt}]);
    entry(k,f,c,threshold,w,head-threshold);
    block(k,f,c-2.06,7.87,4.12,.24,.66,1.14,shadow);
    block(k,f,c-1.98,8.12,3.96,.17,.68,1.22,trim);
    block(k,f,c-1.45,8.39,2.90,2.19,.66,.91,stone);
    plane(k,f,rect(c-1.25,8.55,2.50,1.80),.95,'paint:#ba9f83');
    for(const v of [8.46,10.44]) block(k,f,c-1.53,v,3.06,.11,.86,1.02,trim);
    for(const t of [c-1.47,c+1.32]) block(k,f,t,8.53,.15,1.90,.85,1.00,trim);
    plane(k,f,[[c-1.47,10.55],[c-.82,10.83],[c,10.94],[c+.83,10.83],[c+1.47,10.55]],.99,stone);
    letters(k,f,c,9.73,'KOFFLER',.23,.97,shadow);
    letters(k,f,c,9.35,'STUDENT SERVICES',.20,.97,shadow);
    letters(k,f,c,8.99,'CENTRE',.23,.97,shadow);
    letters(k,f,c,5.82,'214',.25,.42,trim);
    for(const t of [c-4.47,c-2.88,c+2.88,c+4.47]) pilaster(k,f,t,.94,true);
    pediment(k,f,c); flight(k,f,c,threshold,13,5.4,12.65,4.1);
    for(const t of [c-4.72,c+4.72]) lamp(k,f,t);
    for(const d of [1.45,3.1,5.38]) {
      const y=threshold*(1-Math.max(0,d-1.52)/4.1);
      block(k,f,c-.024,y,.048,.86,d-.025,d+.025,bronze);
    }
    for(const t of [c-.027,c+.027]) {
      k.quad(k.at(f,t,threshold+.86,1.38),k.at(f,t,threshold+.91,1.38),
        k.at(f,t,1.04,5.62),k.at(f,t,.99,5.62),bronze,f.u.clone().multiplyScalar(t<c?-1:1));
    }

    readingRange(k,frame(walls.centre,[0,1]),6);
    const west=frame(walls.west,[0,1]), wc=7.7;
    const upper={x:wc-1.14,y:6.18,w:2.28,h:4.78,arch:true};
    const lower={x:wc-1.23,y:.54,w:2.46,h:2.79};
    wall(k,west,[upper,lower]); reveal(k,west,upper,.70,buff,false);
    entry(k,west,wc,lower.y,lower.w,lower.h);
    for(const t of [wc-4.47,wc-2.88,wc+2.88,wc+4.47]) pilaster(k,west,t,.94,true);
    pediment(k,west,wc);

    const corner=frame(walls.corner,[1,0]), cornerOpen:Aperture[]=[];
    for(let i=0;i<3;i++) {
      const t=(i+.5)*corner.len/3;
      for(const dt of [-.82,.82]) cornerOpen.push({x:t+dt-.49,y:.96,w:.98,h:2.64});
      cornerOpen.push({x:t-1.05,y:5.40,w:2.10,h:2.44},{x:t-1.05,y:9.03,w:2.10,h:2.65,arch:true});
    }
    wall(k,corner,cornerOpen);
    for(const a of cornerOpen) reveal(k,corner,a,.70,stone,a.y<belt);
    for(let i=0;i<3;i++) {
      const t=(i+.5)*corner.len/3;
      block(k,corner,t-1.30,4.75,2.60,.16,.71,1.09,stone);
      balusters(k,corner,t,4.93,6);
      block(k,corner,t-1.27,5.47,2.54,.13,.72,1.10,trim);
    }
    readingRange(k,frame(walls.range,[1,0]),7);

    // Bookstore. The elevated College doorway and the low bookstore entrance
    // are different compositions. The latter has a stone balustrade and flanking slit lights.
    const shop=frame(walls.shop,[1,0]), sc=shop.len/2;
    const shopOpen=[{x:sc-1.34,y:1.06,w:2.68,h:2.75},{x:sc-1.08,y:5.59,w:2.16,h:3.50},
      ...[-3.60,3.60].map(q=>({x:sc+q-.34,y:1.42,w:.68,h:2.41}))];
    wall(k,shop,shopOpen); entry(k,shop,sc,1.06,2.68,2.75);
    for(const a of shopOpen.slice(1)) reveal(k,shop,a,.70,stone,a.y<belt);
    block(k,shop,sc-1.85,4.68,3.70,.24,.65,1.20,stone);
    balusters(k,shop,sc,4.93,9);
    block(k,shop,sc-1.76,5.47,3.52,.14,.70,1.19,trim);
    for(const t of [sc-4.95,sc-3.41,sc+3.41,sc+4.95]) pilaster(k,shop,t,.74,true);
    block(k,shop,sc-1.11,9.72,2.22,1.13,.69,.85,stone);
    letters(k,shop,sc,10.34,'PUBLIC',.18,.88,shadow);
    letters(k,shop,sc,10.04,'LIBRARY',.18,.88,shadow);
    flight(k,shop,sc,1.06,5,3.56,4.45,1.62);

    // Short steps on the City ring continue the bare masonry and cornice.
    const centre=frame(walls.centre,[0,1]),range=frame(walls.range,[1,0]);
    const step=(a:Frame,b:Frame,out:V2)=>{
      const A=k.at(a,a.len,0),B=b.o,side=k.edge(A.x,A.z,B.x,B.z,out);
      wall(k,side,[]); joint(k,a,side); joint(k,side,b);
    };
    step(west,centre,[1,0]); step(centre,f,[-1,0]); joint(k,f,corner);
    step(corner,range,[0,-1]); step(range,shop,[0,1]);
  },
} satisfies BuildingModel;
