import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// Metres on the 371 Bloor footprint (OSM 10334996). See the companion model log for
// the City part boundaries, photo registration, and the limits of the solid City shell.
const brick = 'brick:#97675a,#826c62';
const limestone = 'ashlar:#ebdbc5';
const coping = 'paint:#dbccb2';
const timber = 'paint:#eee5d6';
const heritageGlass = 'glass:#393c39';
const whiteBrick = 'brick:#fff9ed,#eee9dc';
const metal = 'metal:#414745';
const soffit = 'paint:#6d5847';
const base = 'concrete:#928778';
const frame = (k: Kit, a: V2, b: V2, normal: V2) => k.edge(...a, ...b, normal);

function panel(k: Kit, f: Frame, x: number, y: number, w: number, h: number, depth: number, mat: string) {
  k.quad(k.at(f, x, y, depth), k.at(f, x+w, y, depth), k.at(f, x+w, y+h, depth), k.at(f, x, y+h, depth), mat, f.n);
}

// The masonry surround stands proud of the brick. The heavy divisions separate sashes;
// the finer bars divide the lower and transom lights individually.
function sash(k: Kit, f: Frame, cx: number, y: number, w: number, h: number, lights: number, wall: number) {
  const x = cx-w/2, stone = wall+0.145;
  k.window(f, x, y, w, h, { z: wall, glass: heritageGlass, surround: limestone, sw: 0.14, proj: 0.145 });
  const post = lights === 1 ? 0.09 : 0.15, transom = y+h*0.69;
  k.boxF(f,x+0.006,transom-0.075,w-0.012,0.15,stone+0.006,stone+0.065,coping);
  for (let i=0; i<=lights; i++) {
    const t = x + (w-post)*i/lights;
    k.boxF(f,t,y+0.015,post,h-0.03,stone+0.072,stone+0.104,timber);
  }
  for (let i=0; i<lights; i++) {
    const mid = x+(i+0.5)*w/lights;
    panel(k,f,mid-0.016,y+0.035,0.032,h-0.07,wall+0.139,timber);
    const a=x+(w-post)*i/lights+post, b=x+(w-post)*(i+1)/lights;
    for(const [left,right] of [[a,mid-0.019],[mid+0.019,b]]) {
      for(const [bottom,top] of [[transom+0.079,y+h*0.85],[y+h*0.85+0.04,y+h-0.025]]) {
        panel(k,f,left,bottom,right-left,top-bottom,wall+0.116,'glass:#67675e');
      }
    }
  }
  for (const fraction of [0.25,0.49,0.85]) panel(k,f,x,y+h*fraction,w,0.035,wall+0.154,timber);
}

const rows = [[2.02,2.96],[6.82,3.12],[11.52,3.22]];

function classrooms(k: Kit, a: V2, b: V2, bays: [number,number,number][], plaques: number[]) {
  const f = frame(k,a,b,[0,-1]), d = 0.44;
  k.boxF(f,0,0.04,f.len,17.55,-0.02,d,brick);
  panel(k,f,0,0.05,f.len,1.46,d+0.015,base);
  k.boxF(f,0.01,1.51,f.len-0.02,0.12,d,d+0.095,coping);
  k.boxF(f,0.02,14.98,f.len-0.04,0.19,d,d+0.15,coping);
  k.boxF(f,0.03,17.47,f.len-0.06,0.125,d,d+0.105,coping);
  for (const [center,width,lights] of bays) {
    for (const [y,h] of rows) sash(k,f,center-a[0],y,width,h,lights,d);
    if (b[0]<480) { // Exposed basement grilles on the west range in SimonP's view.
      const x=center-a[0]-width/2;
      panel(k,f,x,0.21,width,0.98,d+0.045,'metal:#393735');
      for(let j=1;j<lights;j++) panel(k,f,x+j*width/lights-0.04,0.22,0.08,0.96,d+0.09,coping);
    }
  }
  for (const x of plaques) {
    const t = x-a[0];
    k.boxF(f,t-0.43,15.30,0.86,2.04,d,d+0.09,limestone);
    k.boxF(f,t-0.27,15.19,0.54,2.31,d+0.09,d+0.16,coping);
  }
}

// Octagonal bay fronts in the City ring, including the two diagonal window faces.
function turret(k: Kit, corners: V2[]) {
  for (let i=1; i<corners.length; i++) {
    const f = frame(k,corners[i-1],corners[i],[0,-1]);
    // Use matching mitered endpoints for the angled faces. These are already offset
    // onto the outer veneer line, so the face and the trim share the same datum.
    panel(k,f,0,0.065,f.len,16.57,0,brick);
    panel(k,f,0,0.07,f.len,5.64,0.022,limestone);
    for (const [y,h] of rows) {
      if (y>5) panel(k,f,0,y-0.31,f.len,h+0.66,0.025,limestone);
      sash(k,f,f.len/2,y,Math.min(0.92,f.len-0.47),h,1,0.038);
    }
    for (const y of [5.32,10.18,14.96]) k.boxF(f,0.015,y,f.len-0.03,0.18,0,0.125,coping);
    // The porch entablature continues over the canted ground-floor bays.
    k.boxF(f,0.008,5.52,f.len-0.016,0.30,0.015,0.21,limestone);
    k.boxF(f,0.012,5.83,f.len-0.024,0.12,0.01,0.28,'copper:#809386');
    for(let j=0;j<3;j++) {
      k.boxF(f,(j+0.5)*f.len/3-0.075,5.48,0.15,0.27,0.216,0.261,coping);
    }
    for (let side=0; side<2; side++) {
      for (let j=0; j<16; j++) {
        const w = j%2 ? 0.22 : 0.34;
        panel(k,f,side ? f.len-w : 0,5.74+j*0.66,w,0.632,0.052,limestone);
      }
      const w=f.len*0.375, t=side ? f.len-w : 0;
      k.boxF(f,t,16.635,w,0.94,-0.17,0.065,brick);
      panel(k,f,side ? f.len-0.21 : 0,16.65,0.21,0.85,0.079,limestone);
      k.boxF(f,t+0.005,17.48,w-0.01,0.115,0.066,0.108,coping);
    }
    // The recess behind the merlons terminates at the City envelope.
    panel(k,f,f.len*0.375,16.635,f.len*0.25,0.90,-0.17,'brick:#64483d,#5e5146');
  }
}

function entrance(k: Kit) {
  const f = frame(k,[478.50,441.78],[483.59,441.78],[0,-1]), c=f.len/2;
  k.boxF(f,0,0.05,f.len,17.52,-0.47,0.02,brick);
  for (const [y,h] of rows.slice(1)) sash(k,f,c,y,3.65,h,3,0.03);
  // Stepped gable and blind niche. The baked roof cuts off the freestanding lantern.
  const peak: V2[] = [[0,15.32],[0.32,15.32],[0.32,15.68],[0.62,15.68],
    [0.62,15.92],[c,17.53],[f.len-0.62,15.92],[f.len-0.62,15.68],
    [f.len-0.32,15.68],[f.len-0.32,15.32],[f.len,15.32]];
  k.face(peak.map(([x,y])=>k.at(f,x,y,0.13)),brick,f.n);
  for (let i=1; i<peak.length; i++) {
    const [x,y]=peak[i-1], [u,v]=peak[i];
    k.quad(k.at(f,x,y,0.155),k.at(f,u,v,0.155),k.at(f,u,v-0.10,0.155),k.at(f,x,y-0.10,0.155),coping,f.n);
  }
  k.window(f,c-0.43,14.99,0.86,1.75,{shape:'pointed',glass:'concrete:#ac9981',surround:limestone,sw:0.12,z:0.16});
  // A shallow elliptical arch spans the paired leaves. Build actual openings in the
  // porch face and connect the intrados back to the recessed door plane.
  const radius=1.84, left=c-radius, right=c+radius, spring=3.50, depth=1.45, inner=0.17;
  const arch: V2[]=[[left,0.87],[left,spring]];
  for(let i=1;i<=24;i++) {
    const a=Math.PI*i/24;
    arch.push([c-radius*Math.cos(a),spring+0.84*Math.sin(a)]);
  }
  arch.push([right,0.87]);
  const p = (a: V2,d: number) => k.at(f,...a,d);
  const outer: V2[]=[[0,0.81],[f.len,0.81],[f.len,5.50],[0,5.50]];
  k.face(outer.map(a=>p(a,depth)),limestone,f.n,[arch.map(a=>p(a,depth))]);
  for(let i=1;i<arch.length;i++) {
    const a=arch[i-1], b=arch[i];
    k.quad(p(a,depth),p(b,depth),p(b,inner),p(a,inner),coping);
  }
  // Wedge joints of the segmental stone head, built on the same springing line.
  for(let i=0;i<17;i++) {
    const a=(i+0.035)*Math.PI/17,b=(i+0.965)*Math.PI/17;
    const rim=(angle:number,outer:boolean)=>k.at(f,c-(radius+(outer?0.18:0))*Math.cos(angle),
      spring+(outer?1.07:0.84)*Math.sin(angle),depth+0.07);
    k.quad(rim(a,false),rim(b,false),rim(b,true),rim(a,true),coping,f.n);
  }
  k.face(arch.map(a=>p(a,inner)), 'paint:#503b32', f.n);
  for(let i=0;i<4;i++) {
    const w=(2*radius-0.18)/4, x=left+0.09+i*w;
    k.boxF(f,x,0.92,w-0.04,2.49,inner,inner+0.085,'paint:#704437');
    panel(k,f,x+0.09,1.83,w-0.22,1.36,inner+0.10,heritageGlass);
  }
  for (const x of [0.28,f.len-0.28]) {
    const pos=k.at(f,x,0,depth+0.16);
    k.ngon(pos.x,pos.z,0.255,0.91,5.17,limestone,12);
    k.ngon(pos.x,pos.z,0.35,0.92,1.19,coping,12,coping);
    k.ngon(pos.x,pos.z,0.31,4.73,4.93,coping,12,coping);
    k.boxF(f,x-0.33,4.99,0.66,0.29,depth-0.12,depth+0.49,coping);
  }
  k.boxF(f,-0.20,5.28,f.len+0.40,0.55,0.05,depth+0.62,limestone);
  k.boxF(f,-0.27,5.82,f.len+0.54,0.14,0.025,depth+0.70,coping);
  panel(k,f,-0.27,5.91,f.len+0.54,0.06,depth+0.715,'copper:#809386');
  // Repeated shallow panels and pendant blocks along the photographed porch frieze.
  for (let i=0;i<11;i++) {
    const t=(i+0.5)*f.len/11;
    k.boxF(f,t-0.105,5.40,0.21,0.31,depth+0.625,depth+0.675,coping);
    k.boxF(f,t-0.075,5.215,0.15,0.105,depth+0.33,depth+0.505,limestone);
  }
  for(let i=0;i<5;i++) {
    const front=depth+2.14-i*0.32;
    k.boxF(f,0.09,0.075+i*0.166,f.len-0.18,0.166,front-0.32,front,base);
  }
  k.boxF(f,0.085,0.74,f.len-0.17,0.165,inner+0.13,depth+0.54,base);
}

function bloor(k: Kit) {
  classrooms(k,[458.15,442.16],[473.50,442.19],[
    [460.78,3.38,3],[465.64,3.47,3],[470.78,3.54,3],
  ],[458.84,463.17,467.95]);
  classrooms(k,[488.29,442.22],[508.94,442.25],[
    [491.99,5.50,5],[497.71,1.10,1],[502.90,5.40,5],[507.88,1.02,1],
  ],[490.22,495.96,499.47,506.28]);
  turret(k,[[473.50,441.76],[474.83,440.06],[477.25,440.06],[478.50,441.78]]);
  turret(k,[[483.59,441.78],[484.87,440.16],[487.12,440.16],[488.40,441.83]]);
  entrance(k);
}

// Split the curtain wall at each vertical mullion. The blue-green spandrels express
// the floor edges visible through the stair glazing on the park side of the link.
function curtain(k: Kit,f: Frame,x: number,w: number,low: number,high: number,n: number,rails: number[],d: number) {
  for(let i=0;i<n;i++) {
    const t=x+w*i/n;
    panel(k,f,t,low,w/n,high-low,d,i%3===1?'glass:#32453e':'glass:#253731');
  }
  for (const y of rails) {
    if(high-low>10 && y>3) panel(k,f,x,y-0.43,w,0.39,d+0.012,'glass:#62756e');
    k.boxF(f,x,y-0.045,w,0.09,d+0.016,d+0.075,metal);
  }
  for(let i=0;i<=n;i++) {
    const t=x+(w-0.075)*i/n;
    if(i===0 || i===n) panel(k,f,t,low,0.075,high-low,d+0.145,metal);
    else k.boxF(f,t,low,0.075,high-low,d+0.08,d+0.145,metal);
  }
}

// The individually mounted letters face Huron. Their straight strokes are an
// original small-scale approximation of the school name visible beneath the fascia.
function schoolName(k: Kit, f: Frame, x: number, y: number, d: number) {
  const paths: Record<string,string[]> = {
    U:['00 04 15 25 34 30'], N:['05 00 35 30'], I:['10 15'], V:['00 15 30'],
    E:['30 00 05 35','03 23'], R:['05 00 20 31 32 23 03','13 35'],
    S:['30 10 01 02 23 34 25 05'], T:['00 40','20 25'], Y:['00 22 40','22 25'],
    O:['10 20 31 34 25 15 04 01 10'], F:['05 00 30','03 23'],
    C:['30 10 01 04 15 35'], H:['00 05','30 35','03 33'], L:['00 05 35'],
  };
  // This frame runs south to north. From the park the inscription reads northwards.
  const scale=0.093, halfStroke=0.017;
  for(const ch of 'UNIVERSITY OF TORONTO SCHOOLS') {
    for(const path of paths[ch] ?? []) {
      const pts=path.split(' ').map(s=>[x+Number(s[0])*scale,y+(5-Number(s[1]))*scale]);
      for(let i=1;i<pts.length;i++) {
        const [ax,ay]=pts[i-1],[bx,by]=pts[i];
        const dx=bx-ax,dy=by-ay, length=Math.hypot(dx,dy);
        const u=-dy*halfStroke/length,v=dx*halfStroke/length;
        k.quad(k.at(f,ax+u,ay+v,d),k.at(f,bx+u,by+v,d),k.at(f,bx-u,by-v,d),k.at(f,ax-u,ay-v,d),'paint:#f8f1e3',f.n);
      }
    }
    x+=ch==='I'?0.28:ch===' '?0.32:0.50;
  }
}

function parkette(k: Kit) {
  // Near-orthogonal City corners (maximum straightening 6 cm). Upper walls meet
  // at one corner. The smaller glass footprint can reveal only the veneer depth.
  const east=frame(k,[518.65,514.76],[518.65,488.95],[1,0]);
  const south=frame(k,[493.31,514.76],[518.65,514.76],[0,1]);
  const wall=0.99, glass=0.19, under=4.88, top=20.20;
  function cladding(f: Frame, start: number, length: number) {
    panel(k,f,start,under,length,top-under,wall,whiteBrick);
    for(const y of [7.36,12.52]) panel(k,f,start,y,length,0.032,wall+0.008,'paint:#9f9d97');
    panel(k,f,start,top-0.115,length,0.115,wall+0.012,'metal:#bbbdb9');
  }
  cladding(south,0,south.len+wall);
  cladding(east,-wall,east.len+wall);
  // Cap the overlay shoulder up to the already-baked roof.
  for(const [f,start,len] of [[south,0,south.len+wall],[east,0.04,east.len-0.04]] as const) {
    k.quad(k.at(f,start,top,-0.04),k.at(f,start+len,top,-0.04),k.at(f,start+len,top,wall),k.at(f,start,top,wall),coping);
  }
  // Solid west jamb of the south face. Glass turns the corner and continues along
  // the east, under the projecting auditorium. The soffit is visible at eye level.
  const solid=8.35;
  panel(k,south,0,0.04,solid,under-0.04,wall,whiteBrick);
  k.quad(k.at(south,solid,0.04,glass),k.at(south,solid,0.04,wall),k.at(south,solid,under,wall),k.at(south,solid,under,glass),whiteBrick);
  curtain(k,south,solid+0.012,south.len-solid+glass-0.012,0.045,under,9,[2.28,3.62],glass);
  curtain(k,east,-glass,east.len+glass,0.045,under,13,[2.28,3.62],glass);
  // Continuous shadow at the glass head and the darker glazing below the transom.
  for (const [f,start,end] of [[south,solid+0.02,south.len+glass],[east,-glass,east.len]] as const) {
    panel(k,f,start,3.68,end-start,1.18,glass+0.014,'glass:#242b25');
    panel(k,f,start,0.055,end-start,0.21,glass+0.021,'metal:#534e43');
  }
  const doorZone=east.len-7.16;
  for(let leaf=0;leaf<4;leaf++) {
    const x=doorZone+leaf*0.96;
    panel(k,east,x,0.10,0.93,2.12,glass+0.16,'glass:#455b4e');
    k.boxF(east,x,0.12,0.052,2.11,glass+0.165,glass+0.21,metal);
    panel(k,east,x,2.17,0.93,0.07,glass+0.225,metal);
    panel(k,east,x+0.075,1.00,0.78,0.045,glass+0.232,'metal:#abb2a7');
  }
  for(const [f,start,end] of [[south,solid,south.len+wall],[east,-glass,east.len]] as const) {
    k.quad(k.at(f,start,under,glass),k.at(f,end,under,glass),k.at(f,end,under,wall),k.at(f,start,under,wall),soffit);
  }
  // Shadowed sign backing under the leading edge keeps the white letters legible.
  panel(k,east,-wall,under-0.42,east.len+wall,0.43,wall-0.035,soffit);
  schoolName(k,east,0.75,under-0.45,wall+0.012);
  for(let t=1.4;t<east.len;t+=2.22) {
    k.quad(k.at(east,t,under-0.012,glass),k.at(east,t+0.055,under-0.012,glass),
      k.at(east,t+0.055,under-0.012,wall-0.06),k.at(east,t,under-0.012,wall-0.06),'paint:#ecdfc5');
  }
  // South face of the 19.1 m connector. Four glass lights, a broad masonry pier,
  // and a narrow glazed stair slot against the Huron wing.
  const link=frame(k,[518.65,488.97],[531.48,488.97],[0,1]);
  const d=0.42, cap=19.10, slot=10.43, slotW=2.03;
  curtain(k,link,0.02,4.86,0.04,18.94,4,[2.35,5.72,9.60,13.51],0.22);
  panel(k,link,4.88,0.04,slot-4.88,cap-0.04,d,whiteBrick);
  curtain(k,link,slot,slotW,5.66,17.94,2,[8.13,12.87,16.65],0.22);
  panel(k,link,slot,0.04,slotW,5.62,d,whiteBrick);
  panel(k,link,slot,17.94,slotW,cap-17.94,d,whiteBrick);
  panel(k,link,slot+slotW,0.04,link.len-slot-slotW+0.29,cap-0.04,d,whiteBrick);
  k.boxF(link,0.03,18.96,4.85,0.13,0.20,d,metal);
  for(const x of [4.88,slot,slot+slotW]) {
    const low=x===4.88?0.04:5.66, high=x===4.88?18.96:17.94;
    k.quad(k.at(link,x,low,0.22),k.at(link,x,low,d),k.at(link,x,high,d),k.at(link,x,high,0.22),whiteBrick);
  }
  const ret=frame(k,[531.77,489.39],[531.77,485.0],[1,0]);
  panel(k,ret,0,0.045,ret.len,cap-0.045,0,whiteBrick);
  // The SE photograph resolves a narrow red-brick end beside the white return.
  // Stop at the next Huron pier; more distant Huron openings are occluded/foreshortened.
  const end=frame(k,[531.77,485.38],[533.13,485.38],[0,1]);
  panel(k,end,0,0.05,end.len,17.55,0,brick);
  const pier=frame(k,[533.13,485.38],[533.13,483.61],[1,0]);
  panel(k,pier,0,0.055,pier.len,17.54,0,brick);
  for(const f of [end,pier]) {
    panel(k,f,0,0.07,f.len,1.06,0.015,base);
    k.boxF(f,0.005,14.98,f.len-0.01,0.15,0,0.09,coping);
    panel(k,f,0.07,15.24,0.38,2.18,0.028,limestone);
  }
}

const model: BuildingModel = {
  name: 'University of Toronto Schools', overlay: true,
  facades: [
    {label:'Bloor classrooms west of entrance',a:[458.15,442.12],b:[473.44,442.66],photos:2},
    {label:'Bloor entrance and canted bays',a:[473.44,442.66],b:[488.37,442.60],photos:2},
    {label:'Bloor classrooms east of entrance',a:[488.37,442.60],b:[508.94,442.65],photos:2},
    {label:'Auditorium and library, south',a:[493.31,514.70],b:[518.61,514.76],photos:1},
    {label:'Auditorium and library, east',a:[518.61,514.76],b:[518.63,488.94],photos:1},
    {label:'Glazed link to Huron wing, south',a:[518.63,488.94],b:[531.48,488.97],photos:1},
    {label:'Link return at heritage wing',a:[531.48,488.97],b:[531.48,485.00],photos:1},
    {label:'Exposed brick end at the connector',a:[531.53,485.18],b:[532.93,485.18],photos:1},
  ],
  views: [
    {label:'Historic Bloor entrance from the northwest · SimonP, 2005',cam:[464.369,1.7,417.881],look:[481,9.75,441],fov:67,ref:'https://commons.wikimedia.org/wiki/File:U_of_T_School.JPG'},
    {label:'Auditorium, library and Huron wing from the parkette · Tom Arban, 2022',cam:[534.814,1.802,535.073],look:[517,10,504],fov:64,ref:'https://commons.wikimedia.org/wiki/File:UTS_(10).jpg'},
  ],
  build(k) { bloor(k); parkette(k); },
};
export default model;
