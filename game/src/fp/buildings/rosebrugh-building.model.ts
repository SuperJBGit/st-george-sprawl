import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// Registered to the 1920 Electrical Building, world 894. Part 60 is Donnelly.
type Run = { label: string; a: V2; b: V2; out: V2; photos: number };
const porch: Run = { label:'College court · signed entrance tower',a:[967,1393.26],b:[972.79,1393.30],out:[0,1],photos:3 };
const bay: Run = { label:'College court · triplet bay',a:[972.70,1395.56],b:[979.05,1395.52],out:[0,1],photos:3 };
const recess: Run = { label:'College court · west cheek of triplet bay',a:porch.b,b:bay.a,out:[-1,0],photos:2 };
const east: Run = { label:'Donnelly garden · historic east arcade',a:[986.497,1378.70],b:[986.01,1335.30],out:[1,0],photos:3 };
const west: Run = { label:'Haultain court · exposed west arch heads',a:[966.79,1375.91],b:[966.90,1384.65],out:[-1,0],photos:2 };
const masonry='brick:#a8977e,#a79c87', trim='brick:#95836a,#b2a48c';
const pale='longBrick:#cab998,#b1a38e', light='paint:#c2b59c', iron='paint:#333838';
const glass='paint:#62675d', door='paint:#302e2c', metal='metal:#706f65';
const aco='https://www.acotoronto.ca/images/buildings/Large/';

function face(k:Kit,f:Frame,p:V2[],d:number,mat:string) {
  k.face(p.map(([t,y])=>k.at(f,t,y,d)),mat,f.n);
}
function frame(k:Kit,r:Run,d=.36) {
  const f=k.edge(...r.a,...r.b,r.out);
  return {...f,o:k.at(f,0,0,d)};
}
function strip(k:Kit,f:Frame,y:number,h:number,front:number,mat:string) {
  k.boxF(f,.006,y,f.len-.012,h,-.08,front,mat);
}
function cap(k:Kit,f:Frame,y:number) {
  strip(k,f,y-.42,.15,.13,trim);
  strip(k,f,y-.26,.14,.21,light);
  strip(k,f,y-.118,.115,.25,metal);
}
type Aperture = [center:number, bottom:number, width:number, height:number, shape?:'rect'|'round'];
function recessedFace(k:Kit,f:Frame,y:number,h:number,material:string,openings:Aperture[]) {
  const outline=(ring:V2[],depth:number)=>ring.map(([t,yy])=>k.at(f,t,yy,depth));
  const loops=openings.map(([c,b,w,ht,shape])=>k.outline(c-w/2,b,w,ht,shape));
  k.face(outline(k.outline(.006,y,f.len-.012,h),0),material,f.n,loops.map(r=>outline(r,0)));
  // The separate stone sill spans the base of each opening.
  for(const ring of loops)for(let i=1;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    k.quad(k.at(f,...a,.003),k.at(f,...b,.003),k.at(f,...b,-.18),k.at(f,...a,-.18),trim);
  }
}
function setback(k:Kit,f:Frame,d:number):Frame {
  return {...f,o:k.at(f,0,0,-d)};
}
function sash(k:Kit,f:Frame,c:number,y:number,w:number,h:number) {
  k.window(f,c-w/2,y,w,h,{glass,frame:iron,panes:[2,3],surround:trim,sw:.105,proj:.14,sill:light});
  k.boxF(f,c-w/2-.11,y+h+.115,w+.22,.13,.01,.163,trim);
}

// The arch ring has two concentric orders, with the inner ring projecting.
// Radial beds follow the arch cast of each opening, including the blind arch.
function arch(k:Kit,f:Frame,c:number,y:number,w:number,h:number,blind=false) {
  const t=c-w/2, top=y+h, r=w/2, spring=top-r;
  k.window(f,t,y,w,h,{shape:'round',glass:blind?pale:glass,surround:trim,sw:.16,proj:.19,sill:light});
  if(!blind) {
    for(const side of [-1,1]) {
      const x=c+side*w*.23;
      k.boxF(f,x-.026,y+.06,.052,spring-y-.03,.061,.103,iron);
    }
    for(const at of [y+.22*h,spring-.025])
      k.boxF(f,t+.035,at,w-.07,.065,.067,.115,iron);
  }
  const count=w>3?25:15;
  for(let i=0;i<count;i++) {
    const a=Math.PI*(i+.055)/count,b=Math.PI*(i+.945)/count;
    const pt=(radius:number,angle:number):V2=>[c+radius*Math.cos(angle),spring+radius*Math.sin(angle)];
    face(k,f,[pt(r+.025,a),pt(r+.15,a),pt(r+.15,b),pt(r+.025,b)],.199,i%3===0?light:pale);
  }
}
function corbels(k:Kit,f:Frame,y:number,pitch:number) {
  const n=Math.round(f.len/pitch),w=f.len/n;
  strip(k,f,y+.30,.17,.16,trim);
  for(let i=0;i<n;i++) {
    const x=(i+.5)*w;
    // Small blind round-head recesses between the projecting brick teeth.
    face(k,f,k.outline(x-w*.25,y,w*.5,.42,'round'),.022,'paint:#776e60');
  }
}
function diamond(k:Kit,f:Frame,t:number,y:number,r:number) {
  for(const [scale,d,m] of [[1,.105,trim],[.61,.132,light]] as const) {
    const a=r*scale; face(k,f,[[t,y-a],[t+a,y],[t,y+a],[t-a,y]],d,m);
  }
}

// Brass lettering on the arched door transom.
const strokes:Record<string,string[]> = {
 R:['00 05 35 44 43 32 02','22 40'],O:['10 04 15 35 44 41 30 10'],
 S:['45 15 04 03 42 41 30 00'],E:['45 05 00 40','02 32'],
 B:['00 05 35 44 33 03','33 42 41 30 00'],U:['05 01 10 30 41 45'],
 G:['44 35 15 04 01 10 30 41 42 22'],H:['00 05','02 42','40 45'],
 I:['20 25'],L:['05 00 40'],D:['00 05 25 44 41 20 00'],N:['00 05 40 45'],
};
function sign(k:Kit,f:Frame,c:number,y:number) {
  const text='ROSEBRUGH BUILDING',step=.089, scale=.0175;
  for(const [i,ch] of Array.from(text).entries()) for(const path of strokes[ch]??[]) {
    const p=path.split(' ').map(pair=>[c-step*text.length/2+i*step+scale*Number(pair[0]),y+scale*Number(pair[1])]);
    for(let j=1;j<p.length;j++){
      const [x,a]=p[j-1],[z,b]=p[j],len=Math.hypot(z-x,b-a),dx=(b-a)*.005/len,dy=(x-z)*.005/len;
      face(k,f,[[x+dx,a+dy],[z+dx,b+dy],[z-dx,b-dy],[x-dx,a-dy]],.135,'paint:#b4a072');
    }
  }
}
function entry(k:Kit,f:Frame) {
  const c=2.54;
  const sashes:Aperture[]=[];
  for(const x of [1.15,3.08])sashes.push([x,4.54,.72,.96],[x,7.08,1.02,2.27]);
  sashes.push([2.08,11.04,1.04,1.85]);
  for(const y of [7.06,10.97,13.43])sashes.push([5.04,y,.63,1.24]);
  const arches:Aperture[]=[[4.82,1.75,.45,1.30,'round'],[5.53,1.75,.45,1.30,'round'],
    [5.04,4.65,.62,1.77,'round']];
  recessedFace(k,f,.025,16.34,masonry,[[c,.14,1.94,3.65,'round'],...arches,...sashes]);
  const doorFrame=setback(k,f,.26);
  // The cut masonry arch surrounds the recessed door, dark fanlight and lettering.
  const ring=k.outline(c-.97,.14,1.94,3.65,'round');
  for(let i=1;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    k.quad(k.at(f,...a,-.177),k.at(f,...b,-.177),k.at(f,...b,-.232),k.at(f,...a,-.232),door);
  }
  arch(k,doorFrame,c,.14,1.94,3.65);
  k.boxF(doorFrame,c-.93,.16,1.86,2.51,.069,.082,door);
  for(const dx of [-.46,.46]) {
    k.boxF(doorFrame,c+dx-.32,1.27,.64,1.14,.085,.099,glass);
    k.boxF(doorFrame,c+dx-(dx>0?.31:-.25),1.00,.042,.35,.103,.155,metal);
  }
  k.boxF(doorFrame,c-.018,.17,.036,2.49,.107,.127,iron);
  sign(k,doorFrame,c,3.04);
  for(const side of [-1,1])k.boxF(f,c+side*1.11-.11,2.61,.22,.12,.008,.046,light);
  const windowFrame=setback(k,f,.145);
  for(const [x,y,w,h] of arches)arch(k,windowFrame,x,y,w,h);
  for(const [x,y,w,h] of sashes)sash(k,windowFrame,x,y,w,h);
  for(const x of [.40,4.04]) k.boxF(f,x,10.90,.28,5.49,.012,.27,trim);
  k.boxF(f,.48,10.77,3.81,.20,.014,.31,light);
  for(const x of [1.25,2.44,3.63]) diamond(k,f,x,15.18,.21);
  k.boxF(f,.81,14.62,3.16,.12,.014,.18,trim);
  cap(k,f,16.54);
  // Continuous dark outer mouldings turn back from the deep front portico
  // into the shallow canopy over the two narrow lights at its eastern end.
  const footprint:V2[]=[[.24,-.09],[5.76,-.09],[5.76,.73],[4.76,.73],[4.76,2.24],[.24,2.24]];
  const soffit='paint:#514c42', fascia='paint:#665e51';
  const profile = (y:number,overhang:number)=>footprint.map(([x,z])=>
    k.at(f,x+(x<1?-overhang:overhang),y,z+(z>0?overhang:0)));
  let lower=profile(4.12,0);
  k.face(lower,soffit);
  for(const [y,lip,finish] of [[4.24,0,fascia],[4.26,.035,soffit],
    [4.31,.035,soffit],[4.325,.092,metal],[4.39,.092,metal]] as const){
    const upper=profile(y,lip);
    for(let i=0;i<lower.length;i++){
      const j=(i+1)%lower.length;
      k.quad(lower[i],upper[i],upper[j],lower[j],finish);
    }
    lower=upper;
  }
  k.face(lower.reverse(),metal);
  // Recessed light-coloured ceiling field between the dark beams.
  k.boxF(f,.62,4.10,3.76,.014,.14,1.90,'paint:#aa9e87');
  k.boxF(f,2.34,4.015,.35,.082,.91,1.25,'paint:#c2b897');
  for(const x of [1.0,4.0]) {
    const p=k.at(f,x,0,1.87);
    k.boxF(f,x-.207,.08,.414,.30,1.66,2.08,light);
    k.ngon(p.x,p.z,.157,.375,3.86,light,16);
    k.ngon(p.x,p.z,.197,3.858,3.97,light,16);
    k.boxF(f,x-.23,3.968,.46,.152,1.64,2.10,trim);
  }
  k.boxF(f,.21,.012,4.80,.064,-.09,2.30,light);
}
function triplet(k:Kit,f:Frame) {
  const sashes:Aperture[]=[];
  for(const x of [1.56,4.82])for(const [y,h] of [[.72,2.40],[5.46,2.63],[9.95,2.68]])sashes.push([x,y,1.04,h]);
  const arches:Aperture[]=[1.35,3.18,5.02].map(x=>[x,14.24,1.28,3.34,'round']);
  recessedFace(k,f,.024,19.34,pale,[...sashes,...arches]);
  const back=setback(k,f,.145);
  for(const [x,y,w,h] of sashes)sash(k,back,x,y,w,h);
  strip(k,f,4.20,.15,.20,light);
  strip(k,f,13.73,.23,.22,light);
  for(const [i,[x,y,w,h]] of arches.entries())arch(k,back,x,y,w,h,i===1);
  corbels(k,f,18.17,.42);
  cap(k,f,19.49);
}
function garden(k:Kit,f:Frame) {
  const unit=f.len/7;
  strip(k,f,6.93,15.11,0,pale);
  const holes:V2[][]=[];
  for(let i=0;i<7;i++) {
    arch(k,f,(i+.5)*unit,7.20,unit-.92,6.97);
    holes.push(k.outline(i*unit+.46,7.20,unit-.92,6.97,'round',.23));
    for(const delta of [.25,.75]) {
      const center=(i+delta)*unit;
      arch(k,f,center,14.95,unit*.30,4.48);
      holes.push(k.outline(center-unit*.15,14.95,unit*.30,4.48,'round',.23));
    }
  }
  const raised={...f,o:k.at(f,0,0,.49)};
  const outline:V2[]=[[0,6.94],[f.len,6.94],[f.len,20.95],[0,20.95]];
  k.face(outline.map(([t,y])=>k.at(raised,t,y)),pale,f.n,holes.map(r=>r.map(([t,y])=>k.at(raised,t,y))));
  for(const r of holes) for(let j=0;j<r.length;j++) {
    const a=r[j],b=r[(j+1)%r.length];
    k.quad(k.at(raised,...a),k.at(raised,...b),k.at(f,...b,.17),k.at(f,...a,.17),trim);
  }
  // The sun picks out a second course of radial headers on the gallery face.
  for(const opening of holes) {
    const left=opening[0][0],right=opening[1][0],radius=(right-left)/2;
    const center=(left+right)/2,spring=opening[2][1],count=Math.ceil(radius*10);
    for(let j=0;j<count;j++) {
      const a=Math.PI*(j+.07)/count,b=Math.PI*(j+.93)/count;
      const point=(r:number,angle:number):V2=>[center+r*Math.cos(angle),spring+r*Math.sin(angle)];
      face(k,raised,[point(radius+.012,a),point(radius+.18,a),point(radius+.18,b),point(radius+.012,b)],
        .012,j%3===0?trim:light);
    }
  }
  strip(k,raised,14.51,.24,.28,light);
  corbels(k,raised,20.18,.48);
  strip(k,f,20.94,.13,.11,pale);
  cap(k,f,22.08);
}

const model:BuildingModel = {
  name:'Rosebrugh Building',overlay:true,
  facades:[porch,bay,recess,east,west].map(({label,a,b,photos})=>({label,a,b,photos})),
  views:[
    {label:'Krawczyk · court doorway and canopy',cam:[964.84,1.34,1419.64],look:[970.01,5.14,1400.69],fov:26.077,imageSize:[740,1000],ref:aco+'RosebrughBldg2.jpg'},
    {label:'University Archives · 2018 winter court',cam:[956.4,2.9,1421.5],look:[975.3,9.92,1393.75],fov:69,imageSize:[800,533],ref:'https://exhibits.library.utoronto.ca/files/fullsize/0903fa3b2fc917c0b3db6d62258b272e.jpg'},
    {label:'Krawczyk · enclosed east arcade from the Donnelly gallery',cam:[993.63,21.13,1381.86],look:[988.16,13.69,1364.12],fov:68.63,imageSize:[1000,750],ref:aco+'RosebrughBldg3.jpg'},
    {label:'SimonP · arch heads beyond Haultain',cam:[924.921,4.339,1399.284],look:[938.988,8.055,1385.561],fov:45.641,imageSize:[960,1280],ref:'../map-pipeline/reference/photos/haultain-building/simonp-courtyard.jpg'},
    {label:'Reverse from College Court at eye height',cam:[978,1.7,1407.7],look:[971.4,3,1393.4],fov:51,imageSize:[960,720],ref:aco+'RosebrughBldg2.jpg'},
    {label:'Walking beneath the signed porch eave',cam:[973.4,1.67,1398.6],look:[969.8,3.25,1394.0],fov:65,imageSize:[900,700],ref:aco+'RosebrughBldg2.jpg'},
  ],
  build(k) {
    entry(k,frame(k,porch));
    triplet(k,frame(k,bay));
    const cheek=frame(k,recess);
    strip(k,cheek,.036,19.24,0,masonry);
    strip(k,cheek,4.205,.14,.19,light);
    cap(k,cheek,19.48);
    garden(k,frame(k,east));
    // The south tower rises behind its foreground panel. The two small roof
    // cuts in the render shell stop generic upper windows protruding above it.
    const rear=frame(k,{...porch,a:[966.29,1388.55],b:[972.78,1388.55]},.19);
    strip(k,rear,16.45,5.57,0,masonry);
    for(const x of [1.29,2.90,4.52]) sash(k,rear,x,17.93,.68,1.68);
    corbels(k,rear,21.10,.41); cap(k,rear,22.12);
    const returnWall=frame(k,{...west,a:[966.32,1388.56],b:[966.34,1393.26]},.28);
    strip(k,returnWall,.035,16.32,0,masonry);
    cap(k,returnWall,16.54);
    const corner=frame(k,{...porch,a:[966.34,1393.26],b:porch.a});
    strip(k,corner,.037,16.32,0,masonry);
    for(let y=.44;y<16;y+=.62) k.boxF(corner,.03,y,.47,.29,.008,.072,trim);
    cap(k,corner,16.539);
    const eastCheek=frame(k,{...bay,a:bay.b,b:[979.04,1393.75],out:[1,0]});
    strip(k,eastCheek,.035,19.29,0,pale);
    strip(k,eastCheek,13.74,.21,.21,light);
    cap(k,eastCheek,19.49);
    const w=frame(k,west,.97); // Unnamed City 62 shares the western wall.
    strip(k,w,13.73,6.53,0,masonry);
    for(const t of [2.01,6.68]) k.window(w,t-1.88,13.86,3.76,3.23,
      {shape:'segmental',surround:trim,sw:.21,proj:.28,glass,frame:iron,panes:[5,3],sill:light});
    strip(k,w,18.18,.16,.21,trim);
    corbels(k,w,19.24,.40);
    strip(k,w,20.09,.16,.18,light);
  },
};
export default model;
