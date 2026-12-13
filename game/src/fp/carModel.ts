import * as THREE from 'three';
import { bar, box, panel, merge, tint, type XYZ } from './carGeometry';

/**
 * Open body shells follow the side profiles and wheel arches. Hood and boot skins end at the
 * glazing so the cabin can be viewed from the stock driving camera.
 * Front of the car is +X, up is +Y, width along Z (matches the physics heading convention).
 */
export type CarType = 'sedan' | 'hatch' | 'suv' | 'taxi';
export const CAR_TYPES: CarType[] = ['sedan', 'hatch', 'suv', 'taxi'];

export type PartName = 'body' | 'glass' | 'trim' | 'chrome' | 'head' | 'tail' | 'tire' | 'rim' | 'sign';
export interface CarGeo {
  parts: Partial<Record<PartName, THREE.BufferGeometry>>; // static parts (no wheels)
  wheels: { x: number; z: number; front: boolean }[];
  wheelR: number;
  tire: THREE.BufferGeometry;
  rim: THREE.BufferGeometry;
}

interface Dims { L: number; W: number; wheelX: number; wheelR: number; body: [number, number][]; cabin: [number, number][]; roofY: number }

const DIMS: Record<CarType, Dims> = {
  sedan: {
    L: 4.6, W: 1.84, wheelX: 1.38, wheelR: 0.34, roofY: 1.43,
    body: [[-2.28, 0.62], [-2.22, 0.86], [-1.95, 0.97], [-1.15, 1.0], [1.05, 0.98], [2.05, 0.84], [2.3, 0.66], [2.3, 0.42]],
    cabin: [[-1.22, 0.97], [-0.62, 1.43], [0.42, 1.45], [1.1, 0.97]],
  },
  hatch: {
    L: 4.05, W: 1.78, wheelX: 1.25, wheelR: 0.32, roofY: 1.48,
    body: [[-2.02, 0.6], [-2.02, 0.98], [-1.85, 1.02], [0.95, 0.98], [1.8, 0.84], [2.03, 0.66], [2.03, 0.42]],
    cabin: [[-1.92, 1.0], [-1.72, 1.48], [0.35, 1.5], [1.0, 0.97]],
  },
  suv: {
    L: 4.75, W: 1.95, wheelX: 1.45, wheelR: 0.4, roofY: 1.78,
    body: [[-2.36, 0.68], [-2.33, 1.12], [-2.2, 1.16], [1.25, 1.14], [2.15, 1.02], [2.38, 0.82], [2.38, 0.5]],
    cabin: [[-2.22, 1.14], [-2.08, 1.78], [0.62, 1.8], [1.3, 1.12]],
  },
  taxi: {
    L: 4.6, W: 1.84, wheelX: 1.38, wheelR: 0.34, roofY: 1.43,
    body: [[-2.28, 0.62], [-2.22, 0.86], [-1.95, 0.97], [-1.15, 1.0], [1.05, 0.98], [2.05, 0.84], [2.3, 0.66], [2.3, 0.42]],
    cabin: [[-1.22, 0.97], [-0.62, 1.43], [0.42, 1.45], [1.1, 0.97]],
  },
};

export function cabinDimensions(type: CarType) {
  const d = DIMS[type];
  return { length: d.L, width: d.W, roofY: d.roofY, headerX: d.cabin[2][0], cowlX: d.cabin[3][0] };
}

function bodyHeight(d: Dims, x: number) {
  for (let i = 1; i < d.body.length; i++) {
    const [ax, ay] = d.body[i - 1], [bx, by] = d.body[i];
    if (x <= bx && bx > ax) return THREE.MathUtils.lerp(ay, by, (x - ax) / (bx - ax));
  }
  return d.body[d.body.length - 2][1];
}

function buildWheels(d: Dims, type: CarType) {
  const r = d.wheelR, n = 20;
  const turned = (profile: number[][]) => new THREE.LatheGeometry(
    profile.map(([radius, depth]) => new THREE.Vector2(radius * r, depth)), n).rotateX(Math.PI / 2);
  const disc = (radius: number, depth: number) =>
    new THREE.CircleGeometry(radius, n).translate(0, 0, depth);
  const tire = merge([
    turned([[1,-.08],[1,.078],[.92,.111],[.65,.106],[.57,.075]]),
    disc(.57*r,.075), disc(r,.08).rotateY(Math.PI),
  ]);
  // Recess the brake face behind the open spokes and turn the machined lip outward.
  const rim: THREE.BufferGeometry[] = [
    turned([[.71,.096],[.70,.115],[.60,.114]]),
    new THREE.CircleGeometry(r*.205,12).translate(0,0,.120),
  ];
  const count = type === 'hatch' ? 4 : type === 'suv' ? 6 : 5;
  for (let i = 0; i < count; i++) {
    const spoke = panel([-.034,r*.13,.119],[.031,r*.13,.119],[.049,r*.625,.114],[.008,r*.625,.114],[0,0,1]);
    rim.push(spoke.rotateZ(2*Math.PI*i/count));
  }
  return {tire, rim:merge(rim)};
}

export function buildCarGeo(type: CarType): CarGeo {
  const d = DIMS[type], { W, wheelX, wheelR } = d;
  const rear = d.body[0][0], front = d.body[d.body.length-1][0];
  const [rearBase, rearRoof, frontRoof, frontBase] = d.cabin;
  const body: THREE.BufferGeometry[] = [], glass: THREE.BufferGeometry[] = [];
  const trim: THREE.BufferGeometry[] = [], chrome: THREE.BufferGeometry[] = [];
  const head: THREE.BufferGeometry[] = [], tail: THREE.BufferGeometry[] = [];
  const arch = wheelR + .055;
  const widthAt = (x: number) => W/2 - .105*Math.max(0, 1-(front-x)/.45, 1-(x-rear)/.4);
  const inner = W * .435, roof = W * .365;
  const sill = .29, windBaseY = bodyHeight(d,frontBase[0]) - (type === 'suv' ? .085 : 0);
  const stations = new Set([rear,front,rearBase[0],frontBase[0],...d.body.map(p=>p[0])]);
  for (const axle of [-wheelX,wheelX]) {
    for (let i=0; i<=12; i++) stations.add(axle + arch*Math.cos(i*Math.PI/12));
    stations.add(axle-arch-.016); stations.add(axle+arch+.016);
  }
  const xs = [...stations].sort((a,b)=>a-b);
  // Open tub below the windows. The hood and boot stop at the glazing, leaving space
  // below the fixed driver eye even in the higher-sided SUV.
  function section(x: number, sign: number) {
    const dx = Math.abs(Math.abs(x)-wheelX);
    const bottom = dx <= arch + 1e-8 ? wheelR + Math.sqrt(Math.max(0,arch*arch-dx*dx)) : sill;
    const top = deckY(x), half = widthAt(x);
    const belt = Math.max(top-.075, bottom+.025);
    return { foot:[x,bottom,sign*(half-.035)] as XYZ, flank:[x,bottom+.045,sign*half] as XYZ,
      shoulder:[x,belt,sign*half] as XYZ, rail:[x,top,sign*Math.min(inner,half-.05)] as XYZ };
  }
  function deckY(x: number) {
    const h=bodyHeight(d,x);
    return h - (type==='suv' ? .085 : 0)*Math.max(0,1-Math.abs(x-frontBase[0])/1.2);
  }
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1], b=xs[i];
    for(const sign of [-1,1]){
      const u=section(a,sign),v=section(b,sign);
      body.push(panel(u.foot,v.foot,v.flank,u.flank,[0,0,sign]),
        panel(u.flank,v.flank,v.shoulder,u.shoulder,[0,0,sign]),
        panel(u.shoulder,v.shoulder,v.rail,u.rail,[0,1,sign]));
      if(b<=rearBase[0] || a>=frontBase[0]){
        body.push(panel(u.rail,v.rail,[b,deckY(b),0],[a,deckY(a),0],[0,1,0]));
      }
    }
  }
  for(const [x,sign] of [[front,1],[rear,-1]]){
    const a=section(x,-1), b=section(x,1);
    body.push(panel(a.foot,b.foot,b.flank,a.flank,[sign,0,0]),panel(a.flank,b.flank,b.shoulder,a.shoulder,[sign,0,0]),
      panel(a.shoulder,b.shoulder,b.rail,a.rail,[sign,0,0]));
  }
  trim.push(box(d.L-.36,.06,W-.36,0,sill-.015,0));

  // Sloping front/rear glass, separate side pillars and a tapered painted roof.
  // Opaque exterior reflections batch well. Front-sided panes leave the inside view clear.
  const baseFront = (s:number):XYZ => [frontBase[0],windBaseY,s*inner];
  const baseRear = (s:number):XYZ => [rearBase[0],rearBase[1],s*inner];
  const topFront = (s:number):XYZ => [frontRoof[0],frontRoof[1],s*roof];
  const topRear = (s:number):XYZ => [rearRoof[0],rearRoof[1],s*roof];
  glass.push(panel(baseFront(-1),baseFront(1),topFront(1),topFront(-1),[1,1,0]),
    panel(baseRear(1),baseRear(-1),topRear(-1),topRear(1),[-1,1,0]));
  body.push(panel(topRear(-1),topRear(1),topFront(1),topFront(-1),[0,1,0]));
  const postX = type==='suv' ? -.28 : -.23;
  const beltY = (x:number)=>THREE.MathUtils.lerp(rearBase[1],windBaseY,(x-rearBase[0])/(frontBase[0]-rearBase[0]));
  for(const sign of [-1,1]){
    const br=baseRear(sign),bf=baseFront(sign),tr=topRear(sign),tf=topFront(sign);
    glass.push(panel(br,bf,tf,tr,[0,0,sign]));
    body.push(bar(bf,tf,.062,.065),bar(br,tr,type==='sedan'||type==='taxi'?.13:.095,.085),bar(tr,tf,.049,.058));
    const post=(x:number,w:number)=>bar([x,beltY(x),sign*(inner+.012)],[x-.045,d.roofY,sign*(roof+.012)],w,.048);
    trim.push(post(postX,.092));
    if(type==='suv')trim.push(post(-1.36,.075));
    chrome.push(bar([br[0],br[1]+.009,br[2]],[bf[0],bf[1]+.009,bf[2]],.022,.035));
    // Mid-door shut line, separate handles, rocker, and mirror housing with inset glass.
    const side=sign*(W/2+.002);
    trim.push(bar([postX,.42,side],[postX+.035,bodyHeight(d,postX)-.075,side],.011,.008),
      box(2*(wheelX-arch-.025),type==='suv'?.088:.048,.033,0,sill+.08,side));
    for(const hx of [postX+.20,Math.max(rearBase[0]+.14,-wheelX+.14)]){
      chrome.push(box(.145,.032,.035,hx,bodyHeight(d,hx)-.14,side));
    }
    const mx=frontBase[0]-.22,my=windBaseY+.085;
    trim.push(bar([mx,my-.055,sign*inner],[mx-.035,my,sign*(W/2+.09)],.045,.055));
    body.push(box(.18,.088,.15,mx,my+.022,sign*(W/2+.115)));
    chrome.push(box(.009,.061,.108,mx-.092,my+.024,sign*(W/2+.115)));
    if(type==='suv'){
      const rz=sign*(roof-.07);
      trim.push(box(1.90,.034,.046,-.66,d.roofY+.077,rz),box(.12,.07,.055,-1.49,d.roofY+.046,rz),
        box(.12,.07,.055,.17,d.roofY+.046,rz));
    }
  }
  body.push(bar(topFront(-1),topFront(1),.046,.052),bar(topRear(-1),topRear(1),.046,.052));

  // Fascia details sit on the actual end faces; the lenses wrap onto the wings.
  for(const [x,sign] of [[front,1],[rear,-1]]){
    const half=widthAt(x), y=bodyHeight(d,x)-.143;
    const fascia=x+sign*.014, lens=x+sign*.025;
    const isFront=sign===1;
    const lamp=isFront?head:tail, h=isFront?.095:type==='hatch'?.18:.108;
    const bumperY=sill+.094;
    trim.push(box(.065,.098,half*1.89,x,bumperY,0));
    if(isFront){
      trim.push(box(.026,.133,W*.38,fascia,y-.055,0));
      for(let j=0;j<3;j++) chrome.push(box(.012,.011,W*.34,x+sign*.033,y-.10+j*.035,0));
    }
    const py=isFront?bumperY+.018:y-.073;
    chrome.push(box(.014,.113,.31,x+sign*.048,py,0));
    trim.push(box(.009,.013,.20,x+sign*.061,py-.005,0));
    for(const side of [-1,1]){
      const inside=side*W*.22,out=side*(half+.009),wing=x-sign*.25;
      const outerY=y+.036;
      trim.push(panel([fascia,y-h*.67,inside],[fascia,outerY-h*.67,out],[fascia,outerY+h*.62,out],[fascia,y+h*.62,inside],[sign,0,0]));
      lamp.push(panel([lens,y-h*.46,inside+side*.015],[lens,outerY-h*.47,out],[lens,outerY+h*.40,out],[lens,y+h*.40,inside+side*.015],[sign,0,0]),
        panel([lens,outerY-h*.46,out],[wing,outerY+.055-h*.4,side*(widthAt(wing)+.006)],
          [wing,outerY+.055+h*.27,side*(widthAt(wing)+.006)],[lens,outerY+h*.4,out],[0,0,side]));
      if (isFront) {
        // Set a projector in its dark bezel, with a separate amber outer indicator.
        const projector = (radius: number, offset: number) => new THREE.CircleGeometry(radius,12)
          .rotateY(Math.PI/2).translate(lens+offset,y+.009,side*(half-.22));
        trim.push(projector(.039,.003));
        chrome.push(tint(projector(.028,.005),0xb8cdd0));
        chrome.push(tint(box(.009,.056,.045,lens+.006,outerY+.002,side*(half-.037)),0xffa83a));
      } else {
        chrome.push(tint(box(.012,.027,.077,lens-.008,y-.004,inside+side*.069),0xd8dbd6));
        trim.push(box(.009,.008,.205,lens-.006,y+.010,side*(half-.115)));
      }
    }
  }

  if (type === 'taxi') {
    trim.push(box(.33,.035,.70,-.13,d.roofY+.043,0));
    for (const side of [-1,1]) {
      for (let i=0; i<6; i++) {
        trim.push(box(.043,.034,.006,.17+i*.044,.78+(i%2)*.033,side*(W/2+.005)));
      }
    }
  }
  const parts:CarGeo['parts']={body:merge(body),glass:merge(glass),trim:merge(trim),chrome:merge(chrome),head:merge(head),tail:merge(tail)};
  if (type === 'taxi') {
    const sign = box(.29,.17,.68,-.13,d.roofY+.119,0);
    const uv = sign.attributes.uv, normal = sign.attributes.normal;
    for (let i=0; i<uv.count; i++) if (Math.abs(normal.getX(i)) < .9) uv.setXY(i,.015,.87);
    parts.sign = sign;
  }
  const wz=W/2-.14;
  return {parts,wheelR,...buildWheels(d,type),wheels:[
    {x:wheelX,z:wz,front:true},{x:wheelX,z:-wz,front:true},{x:-wheelX,z:wz,front:false},{x:-wheelX,z:-wz,front:false}]};
}

/** Static wheels have the same outward face, axle centres and offsets as the articulated set. */
export function bakedWheels(g: CarGeo) {
  const tires:THREE.BufferGeometry[]=[], rims:THREE.BufferGeometry[]=[];
  for(const w of g.wheels){
    tires.push(g.tire.clone().rotateY(w.z<0?Math.PI:0).translate(w.x,g.wheelR,w.z));
    rims.push(g.rim.clone().rotateY(w.z<0?Math.PI:0).translate(w.x,g.wheelR,w.z+Math.sign(w.z)*.01));
  }
  return {tire:merge(tires),rim:merge(rims)};
}

export function carMaterials() {
  const cv = document.createElement('canvas');
  cv.width=128; cv.height=40;
  const ctx=cv.getContext('2d')!;
  ctx.fillStyle='#f2dfa5'; ctx.fillRect(0,0,128,40);
  ctx.font='bold 32px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#272b29'; ctx.fillText('TAXI',64,21);
  const signMap = new THREE.CanvasTexture(cv);
  signMap.colorSpace=THREE.SRGBColorSpace;
  return {
    body: new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.55, roughness: 0.32 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x364958, metalness: 0.68, roughness: 0.15 }),
    trim: new THREE.MeshStandardMaterial({ color: 0x1b1c1e, metalness: 0.2, roughness: 0.6 }),
    chrome: new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xdedede, metalness: 0.64, roughness: 0.29 }),
    head: new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff1c8, emissiveIntensity: 0.47 }),
    tail: new THREE.MeshStandardMaterial({ color: 0x8a1410, emissive: 0xff2a14, emissiveIntensity: 0.35 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.9 }),
    rim: new THREE.MeshStandardMaterial({ color: 0xb9bcc0, metalness: 0.9, roughness: 0.3 }),
    sign: new THREE.MeshStandardMaterial({ map: signMap, emissiveMap: signMap, emissive: 0xffedcd, emissiveIntensity: 0.32 }),
  };
}
export type CarMats = ReturnType<typeof carMaterials>;
