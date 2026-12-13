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
  {"label":"Gouinlock north portal","a":[1167.93,1063.86],"b":[1180.98,1063.71],"photos":1},
  {"label":"North west flank","a":[1158.04,1061.67],"b":[1167.9,1061.55],"photos":1},
  {"label":"North east flank","a":[1180.96,1061.64],"b":[1190.97,1061.52],"photos":1},
  {"label":"Library west stacks","a":[1156.49,1073.99],"b":[1156.35,1063.94],"photos":1},
  {"label":"West library drum","a":[1155.24,1090.98],"b":[1155.1,1081.24],"photos":1},
  {"label":"East library drum","a":[1195.01,1080.69],"b":[1195.27,1090.39],"photos":1},
  {"label":"West court dormer range","a":[1132.3,1133.39],"b":[1157.64,1133.09],"photos":1},
  {"label":"East court glazed hip","a":[1198.69,1132.2],"b":[1213.81,1132.02],"photos":1},
  {"label":"East court gable","a":[1216.56,1094.47],"b":[1232.39,1094.28],"photos":1},
  {"label":"Crescent East porch","a":[1251.28,1137.8],"b":[1251.43,1148.5],"photos":1},
  {"label":"West Drive porch","a":[1103.26,1150.53],"b":[1103.12,1140.12],"photos":1},
  {"label":"East perimeter gable","a":[1240.87,1096],"b":[1241.13,1115.42],"photos":1},
  {"label":"Visitor canopy","a":[1133.74,1164.8],"b":[1158.8,1164.8],"photos":1},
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


// Wellesley library and drive elevations. Part 6 runs clockwise in map space.
const red='rubble:#c08a74,#d59880', band='ashlar:#d49e83', clay='paint:#be826b';
const old='rubble:#b58e7d,#aa8877', iron='paint:#26252a', pane='glass:#38444b';
function offset(k:Kit,f:Frame,d:number):Frame {return {...f,o:k.at(f,0,0,d)}}
function sash(k:Kit,f:Frame,x:number,y:number,w:number,h:number,round=false,n=1,mat=band) {
  k.window(f,x-w/2,y,w,h,{shape:round?'round':'rect',glass:pane,frame:timber,panes:[n,2],
    surround:mat,sw:.135,proj:.29,recess:.24,sill:mat});
  if(y<10) bar(k,f,x-w/2,y+h*.77,x+w/2,y+h*.77,.065,.132,iron);
}
function library(k:Kit,f:Frame,x:number,w:number) {
  sash(k,f,x,1.04,w,2.48);
  sash(k,f,x,5.66,w,2.73);
  sash(k,f,x,10.45,w+.12,3.76,false,2);
  sash(k,f,x,16.85,w+.12,4.24,false,2);
  const r=w/2+.09;
  plane(k,f,opening({x,radius:r,spring:21.42},21.29),.11,clay);
  for(let j=0;j<12;j++){
    const p=(i:number):V2=>[x+r*Math.cos(i*Math.PI/12),21.42+r*Math.sin(i*Math.PI/12)];
    bar(k,f,...p(j),...p(j+1),.19,.24,band);
  }
  k.boxF(f,x-w/2,14.64,w,1.72,.01,.115,clay);
  ring(k,f,x,15.5,.45,.09,.16,band);
  for(const sign of [-1,1]) k.boxF(f,x+sign*(w/2+.32)-.12,10.06,.24,11.33,.01,.34,band);
}
function shell(k:Kit,f:Frame,lib:boolean){
  k.boxF(f,-.11,.012,f.len+.22,26.29,-.22,0,lib?red:old);
  for(const y of (lib?[.36,4.19,4.47,9.74,21.5,24.61,25.83]:[.48,2.31,8.4,15.06,23.84,25.76]))
    course(k,f,y,.22,y>23?.36:.2,lib?band:sill);
}
function crest(k:Kit,f:Frame,c:number){
  // Shield, cross, maple sprig and supporters from the conservation oblique.
  const relief=(p:V2[],z:number,mat:string)=>plane(k,f,p.map(([u,v])=>[u+c,v+5.98]),z,mat);
  relief([[-.66,.66],[.66,.66],[.56,-.28],[.34,-.56],[0,-.79],[-.34,-.56],[-.56,-.28]],.59,clay);
  const line=(x:number,y:number,u:number,v:number,w:number,z=.64)=>bar(k,f,c+x,5.98+y,c+u,5.98+v,w,z,sill);
  line(-.61,.37,.61,.37,.095);line(0,.64,0,.09,.1,.66);
  for(const s of [-1,1]){
    const pts:V2[]=[[.62,.22],[.99,.33],[1.05,.72],[.87,.78],[1.1,.96],[1.13,1.15],[1.21,.96],[1.34,.95],[1.23,.7],[1.43,.22],[1.62,-.07],[1.53,-.29],[1.75,-.64],[1.59,-.65],[1.28,-.23],[1.12,-.57],[1,-.56],[1.16,-.03],[.99,.22],[.63,.12]];
    relief(pts.map(([u,v])=>[s*u,v]),.52,band);
    for(let i=0;i<5;i++)line(s*1.48,-.16,s*(1.78+i*.095),.05+i*.12,.08,.48);
    line(0,-.52,s*.34,-.12,.06);
    line(s*.28,-.2,s*.44,-.23,.1);
    line(s*.12,-.96,s*1.99,-.71,.23,.56);
    ring(k,f,c+s*1.92,5.27,.17,.07,.62,clay);
  }
  line(0,-.52,0,-.02,.09);
  relief([[-.44,.72],[-.32,.98],[.38,1.02],[.54,.83],[.22,.79],[.13,.7]],.57,band);
}
function porch(k:Kit,f:Frame,north:boolean,east=false) {
  const c=f.len/2, low=north?.94:east?.11:.58;
  const arches:Arch[]=north?[{x:c-4.84,radius:.86,spring:2.21},{x:c,radius:2.08,spring:2.42},{x:c+4.84,radius:.86,spring:2.21}]:[{x:c,radius:3.16,spring:3.52}];
  const back=north?-1.82:-1.33, top=north?6.83:8.02;
  const coords=(p:V2[],d:number)=>p.map(([x,y])=>k.at(f,x,y,d));
  const holes=arches.map(a=>opening(a,low));
  k.face(coords([[0,.01],[f.len,.01],[f.len,top],[0,top]],0),north?red:old,f.n,holes.map(h=>coords(h,0)));
  for(const [i,a] of arches.entries()){
    const {x,radius:r,spring:y}=a, p=holes[i];
    plane(k,f,p,back,dark);
    for(let j=1;j<p.length;j++){
      const u=p[j-1],v=p[j];
      k.quad(k.at(f,...u,.29),k.at(f,...v,.29),k.at(f,...v,back),k.at(f,...u,back),band);
    }
    const width=r<1?.44:.96;
    for(let j=0;j<32;j++){
      const point=(t:number,h:number):V2=>[x-(r+h)*Math.cos(t*Math.PI/32),y+(r+h)*Math.sin(t*Math.PI/32)];
      for(const [u,v,z] of [[0,.12,.31],[.12,width,.2],[width,width+.13,.33]])
        plane(k,f,[point(j,u),point(j+1,u),point(j+1,v),point(j,v)],z,j%4===0?band:trim);
      if(north&&r>1){
        const [u,v]=point(j+.5,.4);
        ring(k,f,u,v,.105,.044,.36,clay);
        bar(k,f,...point(j,.09),...point(j+.5,.19),.048,.39,sill);
        bar(k,f,...point(j+.5,.19),...point(j+1,.09),.048,.39,sill);
      }
    }
    for(const s of [-1,1]){
      const u=x+s*(r+width/2);
      k.boxF(f,u-width/2,low,width,y-low,.01,.23,band);
      k.boxF(f,u-width/2-.05,y-.2,width+.1,.18,.235,.38,trim);
    }
    if(north&&r>1){
      for(const s of [-1,1]){
        const u=x+s*.52;
        k.boxF(f,u-.5,low,1,2.4,back+.01,back+.12,timber);
        k.boxF(f,u-.37,low+.43,.74,1.71,back+.13,back+.16,pane);
        k.boxF(f,u-s*.32-.03,low+.83,.06,.38,back+.17,back+.26,sill);
        k.boxF(f,x+s*3.26-.12,3.03,.24,.83,.23,.54,iron);
      }
      crest(k,f,c);
    }
  }
  k.boxF(f,0,.009,f.len,low-.009,back,.86,band);
  for(const x of [0,f.len-.18]) k.boxF(f,x,.02,.18,top-.067,back,-.01,north?red:old);
  k.boxF(f,0,top-.04,f.len,.21,back,.35,trim);
  for(let x=.22;x<f.len-.1;x+=.44)k.boxF(f,x-.08,top+.17,.16,.72,-.12,.16,band);
  k.boxF(f,0,top+.89,f.len,.18,-.22,.3,trim);
  if(!east){
    const count=north?6:4;
    for(let j=0;j<count;j++)k.boxF(f,c-4.22,.006,8.44,low*(count-j)/count,.86+j*.37,1.23+j*.37,band);
    for(const s of [-1,1]){
      k.boxF(f,c+s*4.54-.3,.02,.6,low+.16,.87,3.07,band);
      ring(k,offset(k,f,3.08),c+s*4.54,.67,.28,.09,.02,sill);
      for(let i=0;i<=2;i++)k.boxF(f,c+s*2.28-.03,low*(1-i/2),.06,.9,.86+i*1.1,.93+i*1.1,iron);
      for(const y of [.78,.91]) k.quad(k.at(f,c+s*2.28,low+y,.86),k.at(f,c+s*2.28,y,3.1),k.at(f,c+s*2.28,y+.05,3.1),k.at(f,c+s*2.28,low+y+.05,.86),iron);
    }
  }
}

function additions(k:Kit,r:number[]){
  const edge=(i:number,j=i+1)=>k.edge(r[2*i],r[2*i+1],r[2*j],r[2*j+1]);
  for(let i=170;i<=184;i++){
    const f=offset(k,edge(i),.175);
    if(i===177){
      k.boxF(f,0,.012,f.len,26.29,-.22,0,red);
      for(const y of [9.74,21.5,24.61,25.83])course(k,f,y,.22,.25,band);
    }else shell(k,f,true);
    if([175,179,172].includes(i))for(const dx of [-2.41,0,2.41]) library(k,f,f.len/2+dx,1.18);
    if(i===170||i===184)for(const u of [.31,.69])library(k,f,f.len*u,1.15);
    if(i!==177)continue;
    const c=f.len/2;
    porch(k,offset(k,f,2.15),true);
    for(const dx of [-3.71,0,3.71]){
      const x=c+dx;
      sash(k,f,x,8.24,1.55,1.42);
      sash(k,f,x,10.5,2.6,3.68,false,3);
      sash(k,f,x,16.86,2.58,4.25,false,3);
      plane(k,f,opening({x,radius:1.37,spring:21.39},21.25),.22,clay);
      for(let j=0;j<20;j++){
        const point=(t:number,h:number):V2=>[x-h*Math.cos(t*Math.PI/20),21.39+h*Math.sin(t*Math.PI/20)];
        plane(k,f,[point(j,1.38),point(j+1,1.38),point(j+1,1.85),point(j,1.85)],.38,band);
      }
      for(const y of [15.5,21.88])for(const u of [-.59,0,.59])ring(k,f,x+u,y,.26,.08,.33,trim);
    }
    for(const dx of [-5.56,-1.85,1.85,5.56])for(const u of [-.21,.05,.31])
      k.boxF(f,c+dx+u-.11,10.04,.22,11.38,.02,.46,band);
    plane(k,f,[[0,26],[c,28.32],[f.len,26]],.08,red);
    for(let j=-3;j<=3;j++)plane(k,f,opening({x:c+j*1.05,radius:.38,spring:27.31-Math.abs(j)*.32},26.18),.18,clay);
    k.boxF(f,c-.78,28,1.56,.68,-.31,.35,band);
  }
  // Faceted stair drums follow surveyed arcs, independent of the straight stacks.
  for(const [first,last,lib] of [[145,168,1],[187,209,1],[4,24,0]]){
    for(let j=0;j<5;j++){
      const f=offset(k,edge(first+Math.round(j*(last-first)/5),first+Math.round((j+1)*(last-first)/5)),.4);
      shell(k,f,!!lib);
      if(lib)library(k,f,f.len/2,1.19);
      else for(const y of [3.04,9.44,16.23])sash(k,f,f.len/2,y,1.42,4.32,false,2,sill);
    }
  }
  for(const i of [25,26,27,28,29,30,31,32,33,34,35,37,38,39,40,41,105,106,107,108,109,110,112,113,114,115,116,117,118,134,135,136,220,221,222]){
    const f=offset(k,edge(i),.188);
    if(i===112){
      // Keep the rusticated courses behind the side aperture below its sill.
      k.boxF(f,-.11,.012,f.len+.22,26.29,-.22,0,old);
      for(const y of [8.4,15.06,23.84,25.76])course(k,f,y,.22,.2,sill);
    }else shell(k,f,false);
    const court=[134,136,220,222].includes(i);
    if(court||i===25||i===27||i===28||i===39||i===105||i===113||i===30){
      const xs=i===25?[4.1,7.93,9.48,11.03,12.58]:i===134?[3,6.7,11.9,14.5,19.4,23]:i===222?[2.6,6.4,10,13.34]:i===28?[2.3,5.5,11.8,15.1]:i===105?[2.7,6.3,14.7,18.2]:i===30?[9.5,13.6]:i===39?[2.3,5.8]:[f.len*.32,f.len*.68];
      for(const x of xs){
        const w=i===25?1.08:1.53;
        if((!court||i===134)&&i!==30&&(i!==25||x<6))sash(k,f,x,.66,w,1.12,false,1,sill);
        for(const y of [3.37,9.66,16.08]){
          if((i===105&&y>9)||(i===25&&x>6&&y<9)||(i===30&&y<9)||(i===220&&y<9))continue;
          sash(k,f,x,y,w,y>16?4.53:3.96,y>16&&i!==25&&i!==28,1,sill);
        }
      }
    }
    if(i===25||i===28){
      const c=f.len/2;
      plane(k,f,[[0,25.99],[c,32.9],[f.len,25.99]],.09,old);
      for(const u of [-1.62,0,1.62])sash(k,f,c+u,26.53,1.09,2.04,true,1,sill);
      for(const u of [0,f.len])bar(k,f,u,26,c,33,.32,.35,sill);
      k.boxF(f,f.len-2.9,26,1.31,6.83,-4.2,-2.82,old);
    }
    if(court&&f.len>9){
      roofFront(k,f,26.32,30.1,6.8,f.len-8);
      if(i===134)for(const x of [5,14,22]){
        k.boxF(f,x-1.42,26.13,2.84,2.96,-4,.08,old);
        plane(k,f,[[x-1.65,29.09],[x,31.12],[x+1.65,29.09]],.1,old);
        sash(k,offset(k,f,.12),x,26.62,1.55,2.63,true,2,sill);
      }
      if(i===222) k.boxF(f,4.21,30.13,f.len-8.42,.86,-7.52,-6.72,pane);
    }
  }
  for(const i of [36,111]){
    const f=offset(k,edge(i),1.74);
    porch(k,f,false,i===36);
    const wall=offset(k,edge(i),.19);
    const c=wall.len/2;
    k.boxF(wall,0,7.98,wall.len,18.32,-.23,0,old);
    for(const y of [9.76,15.25,22.22,25.86])course(k,wall,y,.21,.29,sill);
    plane(k,wall,[[0,26.27],[c,32.25],[wall.len,26.27]],.12,old);
    for(const u of [0,wall.len])bar(k,wall,u,26.27,c,32.25,.37,.39,sill);
    for(const x of [0,wall.len-.13])k.boxF(f,x,.03,.13,7.94,-1.65,-1.335,old);
    if(i===111){
      for(const dx of [-3.36,0,3.36]){
        sash(k,wall,c+dx,10.62,1.52,3.65,false,2,sill);
        sash(k,wall,c+dx,15.82,1.55,4.81,true,2,sill);
        if(dx)for(const s of [-.51,.51])sash(k,wall,c+dx+s,22.93,.69,1.79,false,1,sill);
        else sash(k,wall,c,22.94,1.9,4.35,true,2,sill);
      }
      const side=offset(k,edge(112),1.58);
      const x=side.len*.49, a={x,radius:1.84,spring:3.48};
      const p=opening(a,.61);
      k.face([[0,.02],[side.len,.02],[side.len,7.8],[0,7.8]].map(([u,y])=>k.at(side,u,y,0)),old,side.n,[p.map(([u,y])=>k.at(side,u,y,0))]);
      plane(k,side,p,-1.22,dark);
      for(let j=1;j<p.length;j++)k.quad(k.at(side,...p[j-1],.04),k.at(side,...p[j],.04),k.at(side,...p[j],-1.22),k.at(side,...p[j-1],-1.22),band);
      k.boxF(side,0,7.8,side.len,.21,-1.5,.18,sill);
      k.boxF(side,0,.04,side.len,.57,-1.47,.07,old);
      for(const u of [0,side.len-.15])k.boxF(side,u,.61,.15,7.18,-1.46,-.01,old);
    }else{
      for(const dx of [-3.4,0,1.6,3.2]){
        sash(k,wall,c+dx,16.02,1.12,3.91,true,1,sill);
        sash(k,wall,c+dx,22.81,1.09,2.57,false,1,sill);
      }
      // Oblique from Crescent East: stairs rising under a shallow slate hood.
      const side=offset(k,edge(33),1.39);
      k.boxF(side,0,6.59,side.len,.32,-1.44,.32,old);
      k.quad(k.at(side,0,6.92,.35),k.at(side,side.len,6.92,.35),k.at(side,side.len,8.36,-1.11),k.at(side,0,8.36,-1.11),slate);
      for(let j=0;j<10;j++)k.boxF(side,j*.69,.015,.69,(10-j)*.32,-1.17,.1,band);
      for(const x of [.11,2.3,4.5,6.63]){
        k.boxF(side,x,.03,.29,6.08,-.33,.06,band);
        k.boxF(side,x-.09,6.11,.47,.48,-.37,.12,trim);
      }
    }
  }
  for(const i of [119,120,121,122,123,124,125,126,127,128,129]){
    const f=offset(k,edge(i),.205);
    shell(k,f,false);
    if(i===119){
      for(const x of [1.92,3.83])for(const y of [3.12,9.51])sash(k,f,x,y,1.36,4.18,false,1,sill);
    }
    if(i===119||i===124){
      const c=f.len/2;
      plane(k,f,[[0,26.24],[c,32.2],[f.len,26.24]],.14,old);
      for(const u of [-2.1,-.77,.77,2.1])sash(k,f,c+u,21.91,.86,2.84,true,1,sill);
      for(const u of [-.64,.64])sash(k,f,c+u,26.65,.89,1.52,true,1,sill);
      k.boxF(f,1,26.18,1.17,6.78,-5.6,-4.25,old);
    }
  }
  for(const i of [140,142,168,169,185,186,210,212,214]){
    const f=offset(k,edge(i),.19);
    shell(k,f,true);
    // The reverse stack count is hidden by the drums.
  }
  for(let j=0;j<5;j++){
    const pt=(i:number):V2=>[1134.75+4.08*Math.sin(i*Math.PI/5),1107.82-4.16*Math.cos(i*Math.PI/5)];
    const f=k.edge(...pt(j),...pt(j+1));
    shell(k,f,false);
    for(const y of [3.26,9.72,16.22])sash(k,f,f.len/2,y,1.34,4.32,false,2,sill);
    k.face([k.at(f,0,26.34,0),k.at(f,f.len,26.34,0),k.at(f,f.len/2,28.6,-3.31)],slate);
  }
  // Close the gable slopes back to the roof ridges.
  for(const [i,peak,run] of [[119,32.2,9],[124,32.2,8],[25,32.9,8],[28,32.9,8],[36,32.25,6],[111,32.25,6]]){
    const f=edge(i);
    for(const x of [0,f.len])k.quad(k.at(f,x,26.32,.19),k.at(f,f.len/2,peak,.19),k.at(f,f.len/2,peak,-run),k.at(f,x,26.32,-run),slate);
  }
  roofFront(k,edge(115),26.33,30.55,5.35,12.2);
  const west=offset(k,edge(105),.18);
  roofFront(k,west,26.34,36.6,8.3,5.15);
  for(const x of [3.22,5.21,7.2,11.56,13.53,17.42,19.41,21.4]){
    sash(k,west,x,10.12,1.24,9.71,true,1,sill);
    sash(k,west,x,22.3,1.12,2.03,false,1,sill);
  }
  for(const x of [1.8,6.8,11.8]){
    const f=offset(k,edge(115),.17);
    k.boxF(f,x,26.19,2.41,3.3,-2.2,.05,old);
    plane(k,f,[[x,29.49],[x+1.2,31.15],[x+2.41,29.49]],.09,old);
    sash(k,offset(k,f,.08),x+1.2,26.69,1.25,2.81,true,1,sill);
  }
  // Visitor canopy at pavement datum. The City ground hides the excavated floor.
  const a=k.edge(1133.74,1164.8,1158.8,1164.8,[0,1]);
  k.boxF(a,0,.025,18.1,.87,-2.85,0,'ashlar:#d3b899');
  k.boxF(a,0,.9,18.1,.99,-2.83,-.15,pane);
  k.boxF(a,0,1.9,18.1,.195,-3.29,.91,timber);
  for(let i=0;i<45;i++)k.boxF(a,i*.4,1.82,.055,.08,-.15,.9,clay);
  k.boxF(a,18.1,.018,6.94,2.17,-3.12,-3,pane);
  for(let i=0;i<6;i++){
    k.boxF(a,18.14+i*1.34,.014,.08,2.18,-3,-2.89,iron);
    k.boxF(a,18.14+i*1.34,2.2,.09,.12,-3.23,1.1,iron);
  }
  for(const u of [19.51,20.85,22.19]){
    k.boxF(a,u,.03,1.25,.12,-2.89,-2.82,iron);
    k.boxF(a,u,1.84,1.25,.1,-2.89,-2.82,iron);
    k.boxF(a,u+.14,.8,.04,.55,-2.81,-2.74,sill);
  }
  k.boxF(a,18.1,2.33,6.94,.06,-3.23,1.1,'glass:#83999c');
  k.boxF(a,18.1,2.15,6.94,.045,-3.18,-1.86,sill);
  k.boxF(a,18.34,.02,.14,2.12,-1.74,-1.6,trim);
}


const model: BuildingModel = {
  name:'Ontario Legislative Building',overlay:true,facades:segments,
  views:[
    {label:'South forecourt, July 2024 · Gatorfan252525',cam:[1178.798,1.65,1221.405],look:[1178.479,13.695,1183.263],fov:108.852,ref:'https://commons.wikimedia.org/wiki/File:View_of_the_front_of_the_Ontario_Legislative_Building_in_July_2024.jpg'},
    {label:'Southwest lawn, November 2021 · Maksim Sokolov',cam:[1158.653,1.65,1279.985],look:[1176,21,1170],fov:60,ref:'https://commons.wikimedia.org/wiki/File:Ontario_Legislative_Building.jpg'},
    {label:'South arcade, September 2016 · Ken Lund',cam:[1178.93,1.65,1238.43],look:[1177.023,13.846,1200.382],fov:73.192,ref:'https://commons.wikimedia.org/wiki/File:Ontario_Legislative_Building,_Toronto,_Ontario_(30003267185).jpg'},
    {label:'South approach · full exterior game render',cam:[1178.2,1.65,1248.4],look:[1177,19.4,1178.8],fov:85},
    {"label":"Library north","ref":"north-fit.jpg","cam":[1175,1.65,1034],"look":[1175,11,1062],"fov":73,"imageSize":[1094,730]},
    {"label":"West court","ref":"court1.jpg","cam":[1141,1.65,1058],"look":[1147,12,1102],"fov":46,"imageSize":[720,900]},
    {"label":"East court","ref":"eastcourt.jpg","cam":[1206,1.65,1028],"look":[1204,13,1096],"fov":59,"imageSize":[1000,800]},
    {"label":"East perimeter","ref":"eastside.jpg","cam":[1279,1.65,1075],"look":[1242,12,1115],"fov":78,"imageSize":[1100,660]},
    {"label":"East porch","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=5QA5zttyK2_M0EkO190fZw&heading=266&pitch=4&fov=80","cam":[1282,1.45,1147],"look":[1252,5,1143],"fov":80,"imageSize":[960,720]},
    {"label":"West porch","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=NOcLI26ON_btwtd66ZjiOQ&heading=98&pitch=4&fov=85","cam":[1077,1.45,1140],"look":[1103,5,1145],"fov":85,"imageSize":[960,720]},
    {"label":"Visitor approach","ref":"ref9.jpg","cam":[1158,1.5,1176],"look":[1152,2,1163],"fov":81,"imageSize":[960,720]},
    {"label":"Visitor soffit","ref":"ref8.jpg","cam":[1158,1.4,1164.95],"look":[1152,1.5,1164.5],"fov":90,"imageSize":[960,720]},
    {"label":"North carving","ref":"ref1.jpg","cam":[1169.6,1.45,1055],"look":[1174.5,5.7,1061],"fov":56,"imageSize":[960,720]},
    {"label":"North east approach","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=-ZjQiP48Zi0cxm2zyJ9gpg&heading=147&pitch=4&fov=85","cam":[1194,1.45,1045],"look":[1175,5,1061],"fov":85,"imageSize":[960,720]},
    {"label":"North west approach","ref":"north-ola.jpg","cam":[1157,1.45,1047],"look":[1174,5,1061],"fov":79,"imageSize":[960,720]},
    {"label":"East return","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=5QA5zttyK2_M0EkO190fZw&heading=266&pitch=4&fov=80","cam":[1264,1.45,1130],"look":[1250,4,1142],"fov":82,"imageSize":[960,720]},
    {"label":"West return","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=NOcLI26ON_btwtd66ZjiOQ&heading=98&pitch=4&fov=85","cam":[1091,1.45,1158],"look":[1103,4,1145],"fov":82,"imageSize":[960,720]},
    {"label":"Portal intrados","ref":"north-ola.jpg","cam":[1175,1.4,1059],"look":[1174.5,3.8,1062],"fov":95,"imageSize":[960,720]},
    {label:'West upper range, Butler 1987',ref:'west87.jpg',cam:[1007,39,1078],look:[1146,17,1127],fov:67,imageSize:[1000,666]},
    {label:'West arch side opening',ref:'west87.jpg',cam:[1096,1.5,1129],look:[1107,4,1140],fov:78,imageSize:[960,720]},
    {label:'East stair underside',ref:'eastside.jpg',cam:[1255,1.5,1129],look:[1247,4,1136],fov:86,imageSize:[960,720]},
  ],
  build(k,{parts}) { additions(k,parts[0].r[0]); centre(k); for(const east of [false,true]) { tower(k,east); range(k,east); pavilion(k,east); } },
};
export default model;
