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
  // at one corner. The library setback is estimated from the underside in Arban.
  const east=frame(k,[518.65,514.76],[518.65,488.95],[1,0]);
  const south=frame(k,[493.31,514.76],[518.65,514.76],[0,1]);
  const wall=0.99, glass=-4.10, under=4.88, top=20.20;
  function cladding(f: Frame, start: number, length: number) {
    panel(k,f,start,under,length,top-under,wall,whiteBrick);
    for(const y of [7.36,12.52]) panel(k,f,start,y,length,0.032,wall+0.008,'paint:#9f9d97');
    panel(k,f,start,top-0.115,length,0.115,wall+0.012,'metal:#bbbdb9');
  }
  cladding(south,0,south.len+wall);
  cladding(east,-wall,east.len+wall);
  // Cap the overlay shoulder up to the already-baked roof.
  for(const [f,start,len] of [[south,0,south.len+wall],[east,0.04,east.len-0.04]] as const) {
    k.quad(k.at(f,start,top,-0.07),k.at(f,start+len,top,-0.07),k.at(f,start+len,top,wall),k.at(f,start,top,wall),coping);
  }
  // Wrap the rear corner to the existing west wall. No inferred court fenestration.
  const rear=frame(k,[493.31,515.75],[493.31,514.68],[-1,0]);
  panel(k,rear,0,under,rear.len,top-under,0,whiteBrick);
  panel(k,rear,0,0.01,rear.len,under-0.01,0,whiteBrick);
  const shoulder=frame(k,[518.60,488.95],[519.64,488.95],[0,-1]);
  panel(k,shoulder,0,19.08,shoulder.len,1.12,0,whiteBrick);
  // Solid west jamb of the south face. Glass turns the corner and continues along
  // the east, under the projecting auditorium. The soffit is visible at eye level.
  const solid=8.35;
  panel(k,south,0,0.04,solid,under-0.04,wall,whiteBrick);
  k.quad(k.at(south,solid,0.04,glass),k.at(south,solid,0.04,wall),k.at(south,solid,under,wall),k.at(south,solid,under,glass),whiteBrick);
  curtain(k,south,solid,south.len-solid+glass,0.045,under,9,[2.28,3.62],glass);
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
  curtain(k,link,glass,-glass+0.02,0.015,under,3,[2.28,3.62],0);
  // Bridge the glass offset at the corner and close the connector roof strips.
  const jamb=frame(k,[518.67,488.97],[518.67,489.19],[1,0]);
  panel(k,jamb,0,0.01,jamb.len,under-0.01,0,metal);
  k.quad(k.at(link,0,19.1,-.03),k.at(link,13.12,19.1,-.03),k.at(link,13.12,19.1,.42),k.at(link,0,19.1,.42),coping);
  k.quad(k.at(link,12.83,19.1,-3.97),k.at(link,13.12,19.1,-3.97),k.at(link,13.12,19.1,-.03),k.at(link,12.83,19.1,-.03),coping);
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


// City pier centrelines control bay widths. West openings are the less certain mirror.
function extensions(k: Kit) {
  for(const [x,z,w] of [[429,437.06,25.3],[508.54,437.24,24.45]]) {
    const f=frame(k,[x,z],[x+w,z],[0,-1]);
    k.boxF(f,0,0.01,w,17.59,-0.85,0,brick);
    panel(k,f,0,0.02,w,1.49,0.012,base);
    for(const y of [1.55,15.09,17.45]) k.boxF(f,0.01,y,w-0.02,0.14,0,0.19,coping);
    for(const [cx,width,n] of [[0.16,4.95,4],[0.36,2.24,2],[0.46,2.24,2],[0.60,2.24,2],[0.70,2.24,2],[0.88,4.25,4]]) {
      for(const [y,h] of rows) sash(k,f,w*cx,y,width,h,n,0.025);
    }
    for(const t of [0.04,0.266,0.53,0.76,0.987]) {
      k.boxF(f,t*w-0.29,1.74,0.58,15.9,0,0.18,brick);
      k.boxF(f,t*w-0.22,15.37,0.44,2.36,0.18,0.29,limestone);
    }
    for(const depth of [0.01,-0.7]) k.quad(k.at(f,w*.3,17.6,depth),k.at(f,w*.5,18.96,depth),
      k.at(f,w*.51,18.96,depth),k.at(f,w*.76,17.6,depth),brick);
    for(const [a,h,b,j] of [[.3,17.6,.5,18.96],[.5,18.96,.51,18.96],[.51,18.96,.76,17.6]])
      k.quad(k.at(f,w*a,h,.01),k.at(f,w*b,j,.01),k.at(f,w*b,j,-.7),k.at(f,w*a,h,-.7),coping);
  }
  const light='brick:#af8066,#907467';
  const head=frame(k,[403.6,444.77],[403.6,454.72],[-1,0]);
  const low=frame(k,[405.19,442.19],[429.4,442.25],[0,-1]);
  const range=frame(k,[404.72,457.2],[404.72,505.1],[-1,0]);
  const turn=frame(k,[403.6,444.77],[405.19,442.19],[-1,0]);
  const tail=frame(k,[403.6,454.72],[404.72,457.2],[-1,0]);
  for(const f of [head,low,range,turn,tail]) {
    const h=f===range?16:12.3;
    k.boxF(f,0,0.015,f.len,h-0.015,-0.49,0,light);
    k.boxF(f,0.01,h-0.18,f.len-0.02,0.17,0,0.09,metal);
  }
  const step=frame(k,[404.72,456.81],[411.75,456.81],[0,-1]);
  k.boxF(step,0,12.3,7.03,3.7,-.48,0,light);
  sash(k,step,3.7,12.67,2.11,2.54,2,.016);
  for(const f of [frame(k,[428.66,437.06],[428.66,442.3],[-1,0]),
    frame(k,[454.3,437.06],[455.99,437.79],[0,-1]),frame(k,[455.99,437.79],[458.44,440.24],[0,-1]),
    frame(k,[458.44,440.24],[458.44,442.18],[1,0]),frame(k,[508.24,437.24],[508.24,442.21],[-1,0])]){
    k.boxF(f,0,.03,f.len,17.57,-.55,0,brick);
    k.boxF(f,.015,15.07,f.len-.03,.14,0,.14,coping);
    if(f.len>3) for(const [y,h] of rows) sash(k,f,f.len/2,y,2.2,h,2,.023);
  }
  for(const y of [3.9,7.95,12.48]) {
    curtain(k,range,0.71,46.41,y,y+(y>12?2.53:3.03),28,[y+1.93],0.04);
    k.boxF(range,0.63,y-0.19,46.58,0.18,0,0.22,coping);
    for(let i=0;i<=28;i++) k.boxF(range,0.61+i*1.65,y-0.01,0.21,y>12?2.57:3.07,0.19,0.31,limestone);
  }
  curtain(k,range,1,0.01+2.2,0.03,3.22,2,[2.38],0.032);
  for(const t of [0.73,3.22]) k.boxF(range,t,0.02,0.26,3.26,0,0.55,light);
  k.boxF(range,.72,3.29,2.78,.32,0,.65,coping);
  for(const t of [1.9,2.23]) k.boxF(range,t,.89,.043,.49,.17,.27,timber);

  // Huron. The paired cants flank a 2.91 m flat centred on Z453.265.
  const north=frame(k,[533.06,437.89],[533.06,450.32],[1,0]);
  const south=frame(k,[533.06,456.08],[533.06,483.61],[1,0]);
  for(const f of [north,south]) {
    k.boxF(f,0,0.024,f.len,17.576,-.72,0,brick);
    panel(k,f,0,.04,f.len,1.51,.014,base);
    k.boxF(f,.01,15.1,f.len-.02,.18,0,.16,coping);
    for(const z of (f===north?[438.65,444.6]:[463.19,466.47,473.79,477.07])) {
      const t=z-(f===north?437.89:456.08);
      k.boxF(f,t-.66,1.56,1.32,15.99,0,.22,brick);
      for(const y of [5.32,10.18,14.96]) k.boxF(f,t-.69,y,1.38,.17,.22,.32,coping);
      panel(k,f,t-.29,15.36,.58,2.14,.25,limestone);
    }
  }
  for(const [y,h] of rows) {
    sash(k,north,3.79,y,3.82,h,3,.027);
    if(y>5) sash(k,north,9.82,y,3.32,h,3,.027);
  }
  const door=frame(k,[534.48,450.33],[534.48,456.2],[1,0]);
  k.boxF(door,0,.012,5.87,5.82,-1.48,0,limestone);
  curtain(k,door,1.91,.01+2.04,.98,4.19,2,[3.45],.045);
  for(const t of [.17,1.38,4.04,5.18]) {
    k.boxF(door,t,1.01,.51,3.7,0,.44,limestone);
    k.boxF(door,t-.04,4.67,.59,.21,.44,.55,coping);
  }
  for(let i=0;i<16;i++) k.boxF(door,.09+i*.36,4.99,.21,.37,0,.29,coping);
  k.boxF(door,-.12,5.41,6.11,.29,0,.56,limestone);
  k.boxF(door,-.17,5.71,6.21,.14,0,.65,'metal:#668477');
  for(let i=0;i<6;i++) k.boxF(door,.13,i*.17,5.61,.17,.48+(5-i)*.36,.84+(5-i)*.36,base);
  k.boxF(door,.13,.01,5.61,1.01,0,.48,base);
  for(const t of [.42,5.38]) {
    for(let i=0;i<=5;i++) k.boxF(door,t,1-i*.17,.06,.95,.61+i*.36,.68+i*.36,metal);
    k.quad(k.at(door,t,1.89,.61),k.at(door,t,1.04,2.48),k.at(door,t,1.12,2.48),k.at(door,t,1.97,.61),metal);
  }
  for(const t of [2.74,3.1]) k.boxF(door,t,1.93,.04,.62,.2,.29,coping);
  const cants: V2[]=[[533.06,450.32],[534.48,451.81],[534.48,454.72],[533.06,456.08]];
  for(let i=1;i<cants.length;i++){
    const f=frame(k,cants[i-1],cants[i],[1,0]);
    panel(k,f,0,5.83,f.len,11.77,0,brick);
    for(const [y,h] of rows.slice(1)) sash(k,f,f.len/2,y,f.len-.46,h,i===2?2:1,.014);
    k.boxF(f,.01,15.01,f.len-.02,.17,0,.13,coping);
  }
}


function rearCorrection(k: Kit) {
  // City 1791 steps south by 540 mm at X412.60. Keep stationing from the west end.
  const outer=frame(k,[404.70,505.31],[412.39,505.31],[0,1]);
  const cap=frame(k,[404.70,505.90],[425.43,505.90],[0,1]);
  k.boxF(outer,0,0,outer.len,15.995,-.26,.07,brick);
  k.boxF(cap,outer.len,0,cap.len-outer.len,15.995,-.80,.07,brick);
  for(const x of [12,15]) sash(k,cap,x,11.75,1.12,1.88,1,.08);
  for(const [f,x] of [[outer,5],[cap,9]] as const) {
    panel(k,f,x,.56,1.58,1.55,.09,'brick:#865748,#745951');
    k.boxF(f,x-.06,.43,1.7,.13,.07,.23,base);
  }
  k.boxF(cap,11,.03,.5,15.9,.07,.28,brick);
  k.boxF(cap,14,2.54,1.12,.75,.07,.47,base);
  for(let i=0;i<6;i++) panel(k,cap,14.08,2.64+i*.09,.96,.04,.48,metal);
  k.boxF(cap,17.4,.03,1.36,2.47,.07,.12,metal);
  for(const x of [17.3,18.76]) k.boxF(cap,x,.03,.1,2.47,.07,.29,base);
  k.boxF(cap,17.3,2.5,1.56,.15,.07,.32,base);
  k.boxF(cap,18.48,.97,.17,.05,.12,.2,coping);
  const back=frame(k,[493.11,487.84],[493.10,514.68],[-1,0]);
  k.boxF(back,0,.01,back.len,20.19,-.25,.044,'paint:#aaa9a2');
  for(const [y,h,n] of [[.03,4.91,10],[5,7,5],[12.05,8.13,5]]) {
    const pitch=back.len/n;
    for(let i=0;i<n;i++) k.boxF(back,i*pitch+.02,y,pitch-.04,h,.044,.109,y<1?'concrete:#cecac0':'paint:#f3f2eb');
  }
  // Close the offset panel edge over the City corner to the parkette jamb.
  k.boxF(back,back.len,0,1.07,20.19,-.23,.045,whiteBrick);
  const link=frame(k,[493.12,480.24],[493.11,487.84],[-1,0]);
  const screen=frame(k,[498.15,468.32],[498.14,482.08],[-1,0]);
  for(const [f,y,h] of [[link,.03,18.4],[screen,18.41,22.7]] as const){
    k.boxF(f,0,y,f.len,h-y,-.25,.05,'metal:#a6a7a5');
    for(let t=y+.2;t<h;t+=.29) k.boxF(f,0,t,f.len,.045,.05,.105,'metal:#cccac4');
  }
  const court=frame(k,[467.67,480.40],[493.32,480.45],[0,1]);
  const side=frame(k,[467.67,466.04],[467.67,480.40],[-1,0]);
  for(const [f,n] of [[court,6],[side,3]] as const){
    const pitch=f.len/n;
    k.boxF(f,0,.02,f.len,17.58,-.25,.06,brick);
    k.boxF(f,0,15.3,f.len,.18,.06,.33,coping);
    for(let i=0;i<n;i++){
      k.boxF(f,i*pitch+.03,1.4,.54,13.9,.06,.29,brick);
      for(const [y,h] of rows.slice(1)) {
        if(f===court) sash(k,f,(i+.56)*pitch,y+.52,1.53,h-.66,2,.08);
        else sash(k,f,(i+.56)*pitch,y,3.16,h,3,.08);
      }
    }
  }
  const south=frame(k,[493.31,514.76],[518.65,514.76],[0,1]);
  const east=frame(k,[518.65,514.76],[518.65,488.95],[1,0]);
  for(const [f,x,w] of [[south,8.4,17.8],[east,4.15,21.6]] as const){
    for(let i=0;i<25;i++){
      const d=-4+i*.194;
      k.boxF(f,x,4.848,w,.032,d,d+.178,i%3?'paint:#a47b58':'paint:#926a49');
    }
    for(const d of [-2.78,-.45]) k.boxF(f,x+.4,4.817,w-.8,.031,d,d+.082,'paint:#fff4d8');
  }
  for(const x of [11.23,12.67]){
    panel(k,south,x,.08,1.39,2.16,-3.93,'glass:#394c48');
    for(const t of [x,x+1.33]) k.boxF(south,t,.08,.06,2.16,-3.93,-3.86,metal);
    k.boxF(south,x,2.21,1.39,.06,-3.93,-3.84,metal);
    k.boxF(south,x+(x<12?1.16:.17),.84,.04,.75,-3.93,-3.76,coping);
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
    {"label":"Spadina low head","a":[404.04,444.8],"b":[404.03,454.67],"photos":1},
    {"label":"Spadina classroom ribbons","a":[405.09,457.22],"b":[405.07,505.1],"photos":1},
    {"label":"West Bloor pavilion","a":[429,437.63],"b":[454.27,437.69],"photos":1},
    {"label":"East Bloor pavilion","a":[508.94,437.83],"b":[532.95,437.89],"photos":1},
    {"label":"Huron north classrooms","a":[532.95,437.89],"b":[532.92,450.32],"photos":1},
    {"label":"Huron restored portal","a":[532.92,450.32],"b":[532.92,456.08],"photos":1},
    {"label":"Huron southern piers","a":[532.92,456.08],"b":[532.93,483.61],"photos":1},
    {"label":"Spadina driveway end","a":[405.07,505.1],"b":[425.27,505.69],"photos":1},
    {"label":"West panel wall","a":[493.32,487.84],"b":[493.31,514.7],"photos":1},
    {"label":"Court brick return","a":[467.88,480.19],"b":[493.32,480.24],"photos":1},
    {"label":"Atrium exposed screen","a":[498.36,468.32],"b":[498.35,482.08],"photos":1},
    {"label":"Living Lane entrance","a":[501.66,510.66],"b":[514.55,510.66],"photos":1},
  ],
  views: [
    {label:'Historic Bloor entrance from the northwest · SimonP, 2005',cam:[464.369,1.7,417.881],look:[481,9.75,441],fov:67,imageSize:[960,606],ref:'https://commons.wikimedia.org/wiki/File:U_of_T_School.JPG'},
    {label:'Auditorium, library and Huron wing from the parkette · Tom Arban, 2022',cam:[534.814,1.802,535.073],look:[517,10,504],fov:64,imageSize:[1280,1046],ref:'https://commons.wikimedia.org/wiki/File:UTS_(10).jpg'},
    {"label":"Guatto · Spadina and Bloor","cam":[361,1.65,413],"look":[405,10,446],"fov":71,"imageSize":[1140,760],"ref":"map-pipeline/reference/photos/university-of-toronto-schools/builder-review/sources/0-0.jpg"},
    {"label":"Canuckistan · Huron corner","cam":[548,1.65,414],"look":[514,8,438],"fov":73,"imageSize":[1024,768],"ref":"map-pipeline/reference/photos/university-of-toronto-schools/bloor-canuckistan-2011.jpg"},
    {"label":"UTS reopening · Huron portal","cam":[544,1.62,450],"look":[534,1.1,451.15],"fov":77,"imageSize":[1200,970],"ref":"map-pipeline/reference/photos/university-of-toronto-schools/builder-review/sources/4-15.jpg"},
    {"label":"Living Lane rear approach","cam":[467,1.65,514],"look":[497,9,493],"fov":82,"imageSize":[800,520]},
    {"label":"West court looking north","cam":[445,1.7,493],"look":[445,8,463],"fov":84,"imageSize":[800,520]},
    {"label":"Spadina wing from court","cam":[455,2,483],"look":[425,8,481],"fov":76,"imageSize":[800,520]},
    {"label":"Behind theatre at grade","cam":[484,1.7,495],"look":[494,8,486],"fov":86,"imageSize":[800,520]},
    {"label":"Court from above","cam":[461,38,522],"look":[470,6,471],"fov":87,"imageSize":[800,520]},
    {"label":"Rear cap looking north","cam":[414,2,528],"look":[415,7,505],"fov":74,"imageSize":[800,520]},
    {"label":"South soffit looking east","cam":[500,1.62,520],"look":[513,3.1,510],"fov":90,"imageSize":[800,520]},
    {"label":"Underside looking north","cam":[517,1.66,513],"look":[516,3.8,492],"fov":87,"imageSize":[800,520]},
    {"label":"Huron link looking west","cam":[542,1.58,494],"look":[518,6,487],"fov":73,"imageSize":[800,520]},
    {"label":"Inner roof junction","cam":[486,31,475],"look":[511,16,485],"fov":87,"imageSize":[800,520]},
    {"label":"Spadina inside corner","cam":[439,1.7,474],"look":[426,9,463],"fov":88,"imageSize":[800,520]},
    {"label":"Back of south volume","cam":[485,1.68,526],"look":[498,8,512],"fov":78,"imageSize":[800,520]},
    {"label":"South cap from lane","cam":[416,1.7,515],"look":[415,6,505],"imageSize":[800,520],"fov":98},
    {"label":"Spadina historic","cam":[391,2,522],"look":[414,7,505],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=ssy4jj8kMmDMTpD1Ch7nZg&heading=45&pitch=8&fov=78","fov":83,"imageSize":[900,600]},
    {"label":"Driveway today","cam":[414,1.65,508.46],"look":[419,2.6,505],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=xwf_lDNh4zsv4KA0qbb1Kw&heading=49&pitch=8&fov=78","fov":83,"imageSize":[900,600]},
    {"label":"Lot looking east","cam":[460,2,503],"look":[493,9,499],"ref":"https://urbantoronto.ca/forum/attachments/20220423_162307-jpg.395654/","fov":83,"imageSize":[900,600]},
    {"label":"Panel junction","cam":[477,2,498],"look":[493,10,488],"ref":"https://urbantoronto.ca/forum/attachments/20220423_162312-jpg.395655/","fov":83,"imageSize":[900,600]},
    {"label":"Historic return","cam":[449,2,491],"look":[468,9,474],"ref":"https://urbantoronto.ca/forum/attachments/20220423_162307-jpg.395654/","fov":83,"imageSize":[900,600]},
    {"label":"Court end","cam":[477,2,506],"look":[480,8,480],"ref":"https://urbantoronto.ca/forum/attachments/20220423_162312-jpg.395655/","fov":83,"imageSize":[900,600]},
    {"label":"Roof closure","cam":[473,28,486],"look":[498,18,477],"ref":"https://dsai.ca/wp-content/uploads/UTS-North-South-Section.jpg","fov":83,"imageSize":[900,600]},
    {"label":"Lane threshold","cam":[505,1.65,521],"look":[505,3,511],"ref":"https://urbantoronto.ca/forum/attachments/20220423_161645-jpg.395653/","fov":83,"imageSize":[900,600]},
    {"label":"Covered walk","cam":[517,1.6,490],"look":[516,3,508],"ref":"https://dsai.ca/wp-content/uploads/UTS-Exterior-class.jpg","fov":83,"imageSize":[900,600]},
    {label:'Driveway reverse',cam:[424,1.5,508],look:[412,2,505.7],fov:84,imageSize:[900,600]},
    {label:'West panels reverse',cam:[481,1.5,520],look:[493,4,503],fov:85,imageSize:[900,600]},
    {label:'Court reverse',cam:[490,1.5,485],look:[471,4,480],fov:85,imageSize:[900,600]},
    {label:'Library below corner',cam:[517,1.45,513],look:[506,3.7,511],fov:88,imageSize:[900,600]},
  ],
  build(k) { bloor(k); parkette(k); extensions(k); rearCorrection(k); },
};
export default model;
