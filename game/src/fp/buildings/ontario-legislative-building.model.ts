import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';

// Public south elevation. Coordinates follow City part 6 and OSM way 15089986.
// The attached model log distinguishes footprint measurements from photo-fitted levels.
const stone = 'ashlar:#b98468';
const rock = 'rubble:#a77960,#95735f';
const trim = 'ashlar:#c99b7b';
const carved = 'paint:#b58768';
const sill = 'paint:#bc9578';
const slate = 'slate:#827d78';
const copper = 'copper:#6f776b';
const glass = 'glass:#302e28';
const timber = 'paint:#795238';
const dark = 'paint:#352c27';
const segments = [
  {label:'South central arcade and unequal towers',a:[1159.80,1182.85],b:[1194.03,1184.99],photos:4},
  {label:'South recessed west range',a:[1132.98,1158.95],b:[1159.72,1159.15],photos:3},
  {label:'West pavilion south gable',a:[1117.17,1172.75],b:[1133.18,1173.57],photos:3},
  {label:'West pavilion inward return',a:[1133.18,1173.57],b:[1132.98,1158.95],photos:1},
  {label:'South recessed east range',a:[1193.48,1158.70],b:[1216.94,1158.42],photos:3},
  {label:'East pavilion south gable',a:[1224.73,1172.34],b:[1241.68,1168.85],photos:3},
  {label:'East pavilion inward return',a:[1224.73,1172.34],b:[1224.62,1164.61],photos:2},
  {label:'East pavilion setback south face',a:[1217.89,1164.69],b:[1224.62,1164.61],photos:2},
  {label:'East pavilion setback inward return',a:[1217.89,1164.69],b:[1217.80,1157.81],photos:1},
] satisfies NonNullable<BuildingModel['facades']>;

function plane(k: Kit, f: Frame, pts: V2[], depth: number, material: string) {
  k.face(pts.map(([x,y]) => k.at(f,x,y,depth)), material, f.n);
}

function bar(k: Kit, f: Frame, ax: number, ay: number, bx: number, by: number,
             width: number, depth: number, material: string) {
  const dx = bx-ax, dy = by-ay, scale = width / (2*Math.hypot(dx,dy));
  const u = -dy*scale, v = dx*scale;
  plane(k,f,[[ax+u,ay+v],[bx+u,by+v],[bx-u,by-v],[ax-u,ay-v]],depth,material);
}

function course(k: Kit, f: Frame, y: number, height: number, depth: number, mat = trim) {
  k.boxF(f,0,y,f.len,height,0.015,depth,mat);
}

function light(k: Kit, f: Frame, mid: number, y: number, width: number, h: number, round = false) {
  k.window(f,mid-width/2,y,width,h,{shape:round?'round':'rect',glass,surround:trim,sw:0.12,proj:0.18});
  const cross = round ? y+h-width/2 : y+h*0.7;
  bar(k,f,mid-width/2,cross,mid+width/2,cross,0.095,0.114,timber);
  if (width>1.35) bar(k,f,mid,y,mid,cross,0.075,0.099,timber);
}

function ring(k: Kit, f: Frame, x: number, y: number, r: number, thickness: number, depth: number, material: string) {
  const points = (radius: number) => Array.from({length:40},(_,i) => {
    const a = 2*Math.PI*i/40;
    return k.at(f,x+radius*Math.cos(a),y+radius*Math.sin(a),depth);
  });
  k.face(points(r),material,f.n,[points(r-thickness)]);
}

function oculus(k: Kit, f: Frame, x: number, y: number, r: number, rose = false, medallion = false) {
  const contour: V2[] = Array.from({length:40},(_,i) => {
    const a = 2*Math.PI*i/40; return [x+r*Math.cos(a),y+r*Math.sin(a)];
  });
  plane(k,f,contour,0.07,medallion?stone:glass);
  ring(k,f,x,y,r+0.19,0.23,0.21,trim);
  ring(k,f,x,y,r-0.01,0.085,0.24,carved);
  if (rose || medallion) {
    const count = rose?10:8;
    for (let i=0;i<count;i++) {
      const a = 2*Math.PI*i/count, dx = Math.cos(a), dy = Math.sin(a);
      bar(k,f,x+0.23*r*dx,y+0.23*r*dy,x+0.83*r*dx,y+0.83*r*dy,0.12,0.185,carved);
      if (rose) ring(k,f,x+0.75*r*dx,y+0.75*r*dy,0.21*r,0.085,0.28,trim);
    }
    ring(k,f,x,y,0.26*r,0.12,0.224,trim);
  } else bar(k,f,x-r,y,x+r,y,0.085,0.13,timber);
}

// Each archivolt has real voussoir faces. The soffit (intrados) returns from the
// moulding to a recessed backing. The centre porch opening is wider and taller.
interface Arch { x: number; radius: number; spring: number }
function opening(arch: Arch, low: number): V2[] {
  const { x, radius:r, spring } = arch;
  const pts: V2[] = [[x-r,low]];
  for (let i=0;i<=24;i++) {
    const a = Math.PI*i/24; pts.push([x-r*Math.cos(a),spring+r*Math.sin(a)]);
  }
  pts.push([x+r,low]);
  return pts;
}

function arcade(k: Kit, f: Frame, arches: Arch[], low: number, top: number, back: number, glazed: boolean) {
  const contours = arches.map(a=>opening(a,low));
  const points = (p: V2[], d: number) => p.map(([x,y])=>k.at(f,x,y,d));
  k.face(points([[0,low-0.23],[f.len,low-0.23],[f.len,top],[0,top]],0),rock,f.n,contours.map(p=>points(p,0)));
  for (const [index,arch] of arches.entries()) {
    const { x, radius:r, spring } = arch, p = contours[index];
    k.face(points(p,back),glazed?glass:dark,f.n);
    for (let i=1;i<p.length;i++) {
      const a=p[i-1],b=p[i];
      k.quad(k.at(f,...a,0.12),k.at(f,...b,0.12),k.at(f,...b,back),k.at(f,...a,back),stone);
    }
    for (let i=0;i<21;i++) {
      const start=Math.PI*(i+0.019)/21, end=Math.PI*(i+0.981)/21;
      const at=(a:number,rad:number): V2 => [x-rad*Math.cos(a),spring+rad*Math.sin(a)];
      const width=glazed?0.57:0.87;
      plane(k,f,[at(start,r),at(end,r),at(end,r+width),at(start,r+width)],0.26,i%5===0?stone:trim);
      plane(k,f,[at(start,r+width),at(end,r+width),at(end,r+width+0.14),at(start,r+width+0.14)],0.34,carved);
      plane(k,f,[at(start,r),at(end,r),at(end,r+0.09),at(start,r+0.09)],0.38,sill);
    }
    if (glazed) {
      bar(k,f,x-r,spring,x+r,spring,0.17,back+0.09,timber);
      bar(k,f,x,low,x,spring,0.14,back+0.08,timber);
      bar(k,f,x-r,spring-2.60,x+r,spring-2.60,0.13,back+0.10,timber);
      for(let i=0;i<16;i++) {
        const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
        bar(k,f,x+0.92*Math.cos(a),spring+0.92*Math.sin(a),x+0.92*Math.cos(b),spring+0.92*Math.sin(b),0.068,back+0.15,timber);
      }
      for (let i=1;i<=5;i++) {
        const a=i*Math.PI/6;
        bar(k,f,x+0.92*Math.cos(a),spring+0.92*Math.sin(a),x+r*Math.cos(a),spring+r*Math.sin(a),0.06,back+0.13,timber);
      }
    } else if (index!==1) {
      const inner={x,radius:r-0.27,spring:spring-0.18};
      plane(k,f,opening(inner,low+1.11),back+0.15,glass);
      bar(k,f,x,low+1.11,x,inner.spring+inner.radius,0.095,back+0.23,timber);
      k.boxF(f,x-r,low,2*r,1.03,back+0.03,back+0.42,stone);
    }
  }
}

// The visible roof pitches meet at the ridge. The distant half stays on the City shell.
function roofFront(k: Kit, f: Frame, eave: number, ridge: number, run: number, ridgeWidth: number) {
  const half=(f.len-ridgeWidth)/2;
  const a=k.at(f,0,eave,0),b=k.at(f,f.len,eave,0),c=k.at(f,f.len-half,ridge,-run),d=k.at(f,half,ridge,-run);
  k.quad(a,b,c,d,slate);
  k.face([a,d,k.at(f,0,eave,-run)],slate);
  k.face([b,k.at(f,f.len,eave,-run),c],slate);
}

function centre(k: Kit) {
  const f=k.edge(1166.48,1183.51,1186.29,1183.51,[0,1]), c=f.len/2;
  const wall=(y:number,h:number,d:number,mat:string)=>k.boxF(f,0,y,f.len,h,-0.07,d,mat);
  arcade(k,f,[{x:3.23,radius:2.12,spring:4.75},{x:c,radius:2.98,spring:4.77},
    {x:f.len-3.23,radius:2.12,spring:4.75}],1.08,10.16,-1.88,false);
  // The column clusters carry the inner springings on square stone plinths.
  for (const x of [0.85,5.33,6.06,6.79,13.02,13.75,14.48,f.len-0.85]) {
    const p=k.at(f,x,0,0.27);
    k.ngon(p.x,p.z,0.35,1.89,4.50,trim,12);
    k.ngon(p.x,p.z,0.41,1.87,2.15,carved,12);
    k.ngon(p.x,p.z,0.41,4.31,4.55,carved,12);
    k.boxF(f,x-0.36,1.05,0.72,0.82,-0.1,0.61,stone);
    k.boxF(f,x-0.39,4.54,0.78,0.34,-0.08,0.67,carved);
  }
  for(let i=0;i<6;i++) k.boxF(f,-0.06,0.035+i*0.173,f.len+0.12,0.173,-1.79,2.37-i*0.40,stone);
  course(k,f,10.18,0.29,0.48);
  course(k,f,9.77,0.22,0.31,carved);
  for (let i=0;i<39;i++) k.boxF(f,0.21+i*(f.len-0.65)/38,10.49,0.17,0.72,-0.12,0.23,carved);
  course(k,f,11.22,0.19,0.46);
  const upper = {...f,o:k.at(f,0,0,-0.34)};
  arcade(k,upper,[{x:3.45,radius:2.57,spring:17.68},{x:c,radius:2.57,spring:17.68},
    {x:f.len-3.45,radius:2.57,spring:17.68}],11.46,21.58,-0.58,true);
  for(const x of [0.61,6.50,7.11,12.67,13.30,f.len-0.61]) {
    const p=k.at(upper,x,0,0.17);
    k.ngon(p.x,p.z,0.23,11.50,17.48,trim,12);
    k.boxF(upper,x-0.31,17.49,0.62,0.27,-0.03,0.43,carved);
  }
  wall(21.61,7.32,0.01,stone);
  for (const y of [21.63,25.98,27.62,28.66]) course(k,f,y,0.18,0.22);
  for(let i=-2;i<=2;i++) oculus(k,f,c+i*3.81,23.87,1.28,false,i===0);
  ring(k,f,c,23.87,1.12,0.13,0.32,trim);
  for (const x of [c-5.72,c-1.91,c+1.91,c+5.72]) {
    for (const dx of [-1,1]) {
      plane(k,f,[[x,22.13],[x+dx*0.67,22.57],[x+dx*0.44,22.85],[x,22.47]],0.28,trim);
      plane(k,f,[[x,25.56],[x+dx*0.63,25.13],[x+dx*0.42,24.85],[x,25.20]],0.28,trim);
    }
  }
  for (const base of [21.90,26.34,28.27]) course(k,f,base,0.23,0.62,carved);
  const roof=k.edge(1160.08,1181.75,1193.48,1181.36,[0,1]);
  roofFront(k,roof,28.97,53.14,14.5,4.7);
  // Projecting three-light attic pediment in front of the slate.
  k.boxF(f,c-3.55,28.87,7.10,4.03,-3.05,0.135,stone);
  const dormer={...f,o:k.at(f,c-3.55,0,0.135),len:7.10};
  for(const dx of [1.42,3.55,5.68]) light(k,dormer,dx,29.16,1.10,1.97);
  for(const dx of [0.47,2.49,4.60,6.63]) {
    const p=k.at(dormer,dx,0,0.25);
    k.ngon(p.x,p.z,0.22,29.12,31.44,trim,10);
  }
  course(k,dormer,31.47,0.44,0.43,carved);
  k.crossGable(dormer,0,7.1,32.87,36.12,stone,slate,carved,3.4);
}

function tower(k: Kit, east: boolean) {
  const cx=east?1190.20:1162.86, cz=east?1180.94:1178.84;
  const r={cx,cz,w:east?7.95:7.68,d:8.86}, f=k.side(r,'+z');
  k.box(r,0.065,33.34,rock,stone);
  for(const y of [0.69,1.52,14.67,15.04,21.86,30.20,33.12]) course(k,f,y,0.24,0.28);
  for(const t of [0.35,f.len-0.35]) {
    const p=k.at(f,t,0,-0.03);
    k.ngon(p.x,p.z,0.50,14.98,33.70,rock,12,stone);
    for(let i=0;i<24;i++) k.ngon(p.x,p.z,0.58,15.16+i*0.77,15.70+i*0.77,rock,12);
    k.dome(p.x,p.z,0.48,33.71,0.44,trim,12,4);
  }
  for(const dx of [-1.18,1.18]) {
    light(k,f,f.len/2+dx,2.57,1.04,9.83,true);
    k.boxF(f,f.len/2+dx-0.54,7.05,1.08,1.16,0.195,0.23,stone);
  }
  for(const dx of [-1.71,0,1.71]) light(k,f,f.len/2+dx,16.83,0.87,4.66,true);
  if(east) {
    const balcony = opening({x:f.len/2,radius:1.35,spring:26.78},24.19);
    plane(k,f,balcony,0.045,dark);
    k.boxF(f,0.20,23.75,f.len-0.40,0.36,0.02,0.96,trim);
    for (const x of [0.54,1.68,2.83,3.98,5.13,6.28,7.40]) k.boxF(f,x-0.09,24.13,0.18,0.71,0.56,0.82,carved);
    k.boxF(f,0.23,24.85,f.len-0.46,0.17,0.40,0.93,trim);
  } else oculus(k,f,f.len/2,26.13,2.04,true);
  for(const y of [14.36,21.51,29.82,32.69]) course(k,f,y,0.32,0.41,carved);
  const rad=east?3.91:3.85;
  k.ngon(cx,cz,rad,33.36,37.84,stone,8,undefined,Math.PI/8);
  for(const angle of [Math.PI/4,Math.PI/2,3*Math.PI/4]) {
    const a=angle-Math.PI/8,b=angle+Math.PI/8;
    const face=k.edge(cx+rad*Math.cos(b),cz+rad*Math.sin(b),cx+rad*Math.cos(a),cz+rad*Math.sin(a),[Math.cos(angle),Math.sin(angle)]);
    light(k,face,face.len/2,34.47,0.98,2.03);
  }
  k.ngon(cx,cz,rad+0.13,37.85,38.27,copper,8,copper,Math.PI/8);
  k.dome(cx,cz,rad+0.05,38.28,3.70,copper,32,9);
  k.ngon(cx,cz,0.60,41.85,42.36,copper,12,copper);
  k.dome(cx,cz,0.53,42.37,0.72,carved,16,5);
}

function range(k: Kit, east: boolean) {
  const f=east?k.edge(1193.45,1159.10,1217.51,1159.10,[0,1]):k.edge(1133.10,1161.42,1159.82,1161.42,[0,1]);
  k.boxF(f,0,0.07,f.len,20.27,-0.32,0,rock);
  for(const y of [1.51,13.08,19.72]) course(k,f,y,0.27,0.22);
  const count=east?4:5;
  for(let i=0;i<count;i++) {
    const x=(i+0.5)*f.len/count;
    light(k,f,x,2.14,2.13,4.37);
    light(k,f,x,7.77,2.23,4.64,true);
    for(const dx of [-1.18,1.18]) light(k,f,x+dx,14.58,1.48,3.98);
  }
  // The uniform baked wall fills the space behind these lower roofs.
  k.quad(k.at(f,0,20.37,0.27),k.at(f,f.len,20.37,0.27),k.at(f,f.len,26.31,-0.03),k.at(f,0,26.31,-0.03),slate);
  roofFront(k,f,26.31,27.58,7.1,f.len-4);
  if(!east) for(const x of [f.len*0.23,f.len*0.50,f.len*0.77]) {
    const d={...f,o:k.at(f,x-1.83,0,0.39),len:3.66};
    k.boxF(d,0,19.97,d.len,3.34,-0.35,0,stone);
    light(k,d,d.len/2,20.17,1.89,2.76,true);
    k.crossGable(d,0,d.len,23.31,25.95,stone,slate,carved,1.86);
  }
}

function pavilion(k: Kit, east: boolean) {
  const f=east?k.edge(1224.40,1172.73,1241.90,1172.73,[0,1]):k.edge(1117.13,1175.16,1133.48,1175.16,[0,1]);
  const width=east?9.82:8.83, c=east?7.50:7.41;
  const g={...f,o:k.at(f,c-width/2,0,0.24),len:width};
  k.boxF(g,0,0.09,width,26.20,-3.60,0,rock);
  for (const [start,end,inset] of [[0,c-width/2,east?0:2.05],[c+width/2,f.len,east?3.50:1.17]]) {
    const flank={...f,o:k.at(f,start,0,-inset),len:end-start};
    k.boxF(flank,0,0.08,flank.len,26.20,-0.28,0,rock);
    for(const y of [1.12,7.30,18.93,22.77]) course(k,flank,y,0.26,0.19);
  }
  for(const y of [1.15,7.33,18.96,22.80]) course(k,g,y,0.27,0.31);
  for (const x of [width*0.25,width*0.75]) {
    light(k,g,x,2.01,2.07,4.69);
    light(k,g,x,8.35,2.56,east?9.6:9.85,true);
    k.boxF(g,x-1.26,12.08,2.52,1.13,0.19,0.23,stone);
    bar(k,g,x,8.35,x,11.98,0.12,0.14,timber);
    bar(k,g,x-1.28,10.97,x+1.28,10.97,0.15,0.16,timber);
  }
  const upper=east?3:5;
  for(let i=0;i<upper;i++) {
    const x=(i+0.5)*width/upper;
    if(east) light(k,g,x,19.73,1.92,6.65,true);
    else light(k,g,x,23.64,1.07,2.47,true);
  }
  if(!east) for(let i=0;i<4;i++) light(k,g,(i+0.5)*width/4,19.53,1.05,2.15);
  k.crossGable(g,0,width,26.31,34.75,rock,slate,carved,7.2);
  for (const x of [0.10,width-0.10]) {
    const p=k.at(g,x,0,0.12);
    k.ngon(p.x,p.z,0.37,19.17,28.67,stone,10,trim);
  }
  // At each shoulder the eave follows the stepped front, then rises into the main hip.
  const ridge=k.at(f,c,34.90,-10.3);
  const hip=(start:number,end:number,depth:number)=>k.face([k.at(f,start,26.34,depth),k.at(f,end,26.34,depth),ridge],slate);
  const left=east?0:-2.05, right=east?-3.50:-1.17;
  hip(0,c-width/2,left);
  hip(c+width/2,f.len,right);
  k.face([k.at(f,c-width/2,26.34,left),k.at(f,c+width/2,26.34,right),ridge],slate);
  for (const [x,depth] of [[0,left],[f.len,right]]) {
    k.face([k.at(f,x,26.34,depth),k.at(f,x,26.34,-13.7),ridge],slate);
    k.boxF({...f,o:k.at(f,x===0?0:x-0.16,0,depth)},0,25.93,0.16,0.40,-13.7-depth,-0.30,stone);
  }
  const side=east?k.edge(1224.38,1164.69,1224.38,1172.73,[-1,0]):k.edge(1133.51,1174.02,1133.51,1159.16,[1,0]);
  k.boxF(side,0,0.09,side.len,26.17,-0.22,0,rock);
  for(const y of [1.13,7.31,18.94,22.78]) course(k,side,y,0.22,0.16);
  for(let i=0;i<(east?1:2);i++) for(const shift of [-1.30,1.30]) {
    const x=(i+0.5)*side.len/(east?1:2)+shift;
    light(k,side,x,2.25,1.52,4.48);
    light(k,side,x,8.42,1.65,9.33,true);
    light(k,side,x,19.65,1.48,2.41);
  }
  if(east) {
    // The lower, two-face step between the recessed range and the gabled pavilion.
    const south=k.edge(1217.46,1165.02,1224.39,1165.02,[0,1]);
    const inward=k.edge(1217.45,1158.83,1217.45,1165.00,[-1,0]);
    for(const face of [south,inward]) {
      k.boxF(face,0,0.07,face.len,26.25,-0.27,0,rock);
      for(const y of [1.13,7.31,17.65,25.65]) course(k,face,y,0.26,0.32);
      for(const x of [face.len*0.30,face.len*0.70]) {
        light(k,face,x,2.21,1.13,4.46);
        light(k,face,x,8.57,1.47,7.23,true);
        light(k,face,x,19.04,1.39,5.04);
      }
    }
    roofFront(k,south,26.34,28.08,4.12,4.62);
  }
}

const model: BuildingModel = {
  name:'Ontario Legislative Building',overlay:true,facades:segments,
  views:[
    {label:'South forecourt, July 2024 · Gatorfan252525',cam:[1178.798,1.65,1221.405],look:[1178.479,13.695,1183.263],fov:108.852,ref:'https://commons.wikimedia.org/wiki/File:View_of_the_front_of_the_Ontario_Legislative_Building_in_July_2024.jpg'},
    {label:'Southwest lawn, November 2021 · Maksim Sokolov',cam:[1158.653,1.65,1279.985],look:[1176,21,1170],fov:60,ref:'https://commons.wikimedia.org/wiki/File:Ontario_Legislative_Building.jpg'},
    {label:'South arcade, September 2016 · Ken Lund',cam:[1178.93,1.65,1238.43],look:[1177.023,13.846,1200.382],fov:73.192,ref:'https://commons.wikimedia.org/wiki/File:Ontario_Legislative_Building,_Toronto,_Ontario_(30003267185).jpg'},
    {label:'South approach · full exterior game render',cam:[1178.2,1.65,1248.4],look:[1177,19.4,1178.8],fov:85},
  ],
  build(k) { centre(k); for(const east of [false,true]) { tower(k,east); range(k,east); pavilion(k,east); } },
};
export default model;
