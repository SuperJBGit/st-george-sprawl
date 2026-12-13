import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { painted } from './light-fixtures';

type Part = [THREE.BufferGeometry, number];
type Point = [number, number, number];
const dark = 0x252626, metal = 0xa5a8a4, orange = 0xf06a22, green = 0x5bad46;

export function block(w: number, h: number, d: number, x: number, y: number, z: number) {
  return new THREE.BoxGeometry(w,h,d).translate(x,y,z);
}

function rod(a: Point, b: Point, radius: number, tip = radius, sides = 5) {
  const start = new THREE.Vector3(...a), end = new THREE.Vector3(...b);
  const axis = end.clone().sub(start);
  const geometry = new THREE.CylinderGeometry(tip,radius,axis.length(),sides,1,true);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()));
  const centre = start.lerp(end,.5);
  return geometry.translate(centre.x,centre.y,centre.z);
}

// Extruded side elevation. Points are (fore/aft, height); local +Z is the rear of a bike.
function profile(outline: number[][], width: number, centre = 0) {
  const shape = new THREE.Shape(outline.map(([z,y]) => new THREE.Vector2(-z,y)));
  const geometry = new THREE.ExtrudeGeometry(shape,{depth:width,bevelEnabled:false})
    .rotateY(Math.PI/2).translate(centre-width/2,0,0);
  return mergeVertices(geometry);
}

function arch(z: number, y: number, outer: number, inner: number, from: number, to: number) {
  const edge = (r: number) => Array.from({length:15},(_,i) => {
    const a = from+(to-from)*i/14;
    return [z+r*Math.cos(a),y+r*Math.sin(a)];
  });
  return [...edge(outer),...edge(inner).reverse()];
}


// A small original lettering atlas. Unmarked geometry samples the white margin.
export function fixtureLettering() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 256;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#ffffff'; c.fillRect(0,0,512,256);
  c.fillStyle = '#f06a22'; c.fillRect(0,0,256,52);
  c.font = 'bold 38px sans-serif'; c.fillStyle = 'white'; c.fillText('Tangerine',8,40);
  c.fillStyle = '#f36a39'; c.fillRect(0,56,256,48);
  c.fillStyle = '#287344'; c.beginPath(); c.arc(26,80,18,0,2*Math.PI); c.fill();
  c.fillStyle = 'white'; c.font = 'bold 22px sans-serif'; c.fillText('Tangerine',55,88);
  c.fillStyle = '#182320'; c.fillRect(270,0,236,236);
  c.fillStyle = '#33834a'; c.beginPath(); c.arc(388,117,79,0,2*Math.PI); c.fill();
  c.textAlign = 'center'; c.fillStyle = 'white'; c.font = 'bold 29px sans-serif';
  c.fillText('BIKE SHARE',388,112); c.font = 'bold 22px sans-serif'; c.fillText('TORONTO',388,140);
  c.fillStyle = '#17211e'; c.fillRect(0,122,246,95);
  c.fillStyle = '#80bb4c'; c.fillRect(6,128,234,20);
  c.fillStyle = '#ffffff'; c.font = 'bold 17px sans-serif'; c.fillText('BIKE SHARE TORONTO',122,175);
  c.font = '13px sans-serif'; c.fillText('PAYMENT TERMINAL',122,196);
  const texture = new THREE.CanvasTexture(canvas); texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function label(width: number,height: number,region: number[]) {
  const g = new THREE.PlaneGeometry(width,height);
  const [x,y,w,h] = region, uv = g.getAttribute('uv');
  for (let i=0;i<uv.count;i++) uv.setXY(i,(x+uv.getX(i)*w)/512,1-(y+(1-uv.getY(i))*h)/256);
  g.userData.lettering = true;
  return g;
}

function lettered(parts: Part[]) {
  for (const [g] of parts) {
    if (g.userData.lettering) continue;
    const uv = g.getAttribute('uv');
    for (let i=0;i<uv.count;i++) uv.setXY(i,.25,.055);
  }
  return painted(parts);
}
export function bikeTemplate(electric: boolean) {
  const p: Part[] = [];
  const front = -.139, rear = 1.17, axle = .348;
  const frame = electric ? orange : 0x252a2b;
  const tube = (a: Point,b: Point,r: number,c: number,tip=r) => p.push([rod(a,b,r,tip),c]);
  for (const z of [front,rear]) {
    p.push([new THREE.TorusGeometry(.320,.027,5,28).rotateY(Math.PI/2).translate(0,axle,z),dark],
      [new THREE.TorusGeometry(.283,.0105,4,32).rotateY(Math.PI/2).translate(0,axle,z),metal]);
    for (let i=0;i<18;i++) {
      const a = i*Math.PI/9+.12;
      tube([i%2 ? -.018:.018,axle,z],[0,axle+.28*Math.sin(a),z+.28*Math.cos(a)],.0033,metal);
    }
  }
  const rearPanel = Array.from({length:15},(_,i) => {
    const a = .24+(2.82-.24)*i/14;
    return [rear+.341*Math.cos(a),axle+.341*Math.sin(a)];
  });
  p.push([profile(arch(rear,axle,.374,.343,-.10,2.92),.109),dark],
    [profile(rearPanel,.084),electric ? 0xf36a39 : 0xe98035],
    [profile(arch(front,axle,.363,.334,-.45,2.53),.084),dark]);
  if (electric) {
    p.push([profile(arch(front,axle,.327,.20,-.35,1.8),.076),0xeb6938],
      [profile([[1.14,.66],[1.07,.61],[1.115,.61],[1.08,.55],[1.185,.625],[1.14,.625]],.086),0xfff8dc]);
  }
  // Low-entry frame with a broad head tube, crank casing and a separate seatpost.
  p.push([profile([[.104,.966],[.198,.967],[.41,.48],[.72,.455],[.84,.71],[.90,.69],
    [.76,.34],[.64,.275],[.39,.28],[.32,.38]],.094),frame]);
  tube([0,.685,.867],[0,.911,1.01],.024,metal);
  tube([0,.85,.12],[0,1.11,.216],.027,dark);
  for (const side of [-1,1]) {
    tube([side*.05,axle,front],[side*.039,.873,.127],.020,metal,.029);
    tube([side*.058,.34,.52],[side*.059,axle,rear],.017,frame);
    tube([side*.052,.68,.864],[side*.059,axle,rear],.0125,frame);
    tube([0,1.11,.216],[side*.215,1.113,.177],.013,dark);
    tube([side*.215,1.113,.177],[side*.255,1.102,.297],.020,dark);
  }
  p.push([new THREE.SphereGeometry(1,10,5).scale(.106,.042,.15).translate(0,.926,1.012),dark],
    [profile([[.434,.42],[.574,.417],[.649,.355],[.583,.296],[.461,.298]],.142),dark]);
  tube([-.079,.35,.54],[-.10,.217,.61],.012,dark);
  tube([.079,.35,.54],[.10,.483,.47],.012,dark);
  p.push([block(.092,.026,.058,-.13,.218,.611),dark],[block(.092,.026,.058,.13,.483,.47),dark]);
  // Moulded open front carrier with a tall upright lip, shallow floor and retaining rails.
  p.push([block(.30,.035,.245,0,.925,-.042),dark],
    [profile([[-.171,.912],[-.133,.925],[-.125,1.081],[-.144,1.114],[-.171,1.103]],.29),dark]);
  for (const side of [-1,1]) {
    tube([side*.135,.931,.074],[side*.141,1.062,.074],.012,dark);
    tube([side*.141,1.062,.074],[side*.141,1.088,-.156],.012,dark);
  }
  tube([-.14,1.06,.074],[.14,1.06,.074],.012,dark);
  for (const side of [-1,1]) {
    const rearMark = label(.185,.037,[2,57,250,45]).rotateY(side*Math.PI/2)
      .translate(side*.045,.52,1.31);
    p.push([rearMark,0xffffff]);
    if (electric) {
      const downMark = label(.236,.049,[2,2,250,47]).rotateZ(side*1.20)
        .rotateY(side*Math.PI/2).translate(side*.0485,.642,.278);
      p.push([downMark,0xffffff]);
    }
  }
  return lettered(p);
}

export function dockTemplate() {
  const p: Part[] = [];
  // White outward panel, dark locking mouth between two grey cheeks.
  const cheek = [[-.227,.045],[.176,.045],[.107,.71],[.068,.79],[-.18,.79],[-.221,.744]];
  for (const side of [-1,1]) {
    p.push([profile(cheek,.055,side*.095),0x737574],
      [profile([[-.167,.133],[.041,.133],[-.001,.736],[-.15,.736]],.005,side*.125),0xe1e3dc]);
  }
  p.push([block(.184,.70,.078,0,.414,-.169),0x444648],
    [block(.231,.091,.214,0,.744,-.033),dark],
    [block(.083,.025,.015,0,.738,.081),metal]);
  return painted(p);
}

export function terminalTemplate(card: boolean, solar: boolean) {
  const p: Part[] = [];
  if (card) {
    p.push([block(.44,1.78,.28,0,.902,0),dark],
      [block(.34,.094,.012,0,1.60,.147),green],
      [block(.29,.32,.020,0,1.26,.149),0x38454a],
      [block(.22,.15,.024,0,1.015,.15),green],
      [block(.092,.042,.032,.08,.83,.154),metal]);
  } else {
    p.push([block(.76,1.96,.132,0,.996,0),dark],
      [block(.70,1.32,.14,0,.999,0),0xd2d9d1],
      [block(.69,.09,.147,0,1.724,0),green]);
  }
  if (card) {
    p.push([label(.34,.13,[2,124,240,90]).translate(0,1.59,.150),0xffffff]);
    for (const [g] of p) g.translate(-.215,0,0);
  }
  // Broad face across the pavé at its end; screens and frame are original artwork.
  const panelX = card ? .314 : 0;
  if (card) {
    p.push([block(.088,.42,.11,panelX,.21,0),dark],
      [block(.129,1.61,.766,panelX,1.20,0),dark]);
  }
  for (const side of [-1,1]) {
    const face = label(.69,.72,[272,2,231,231]);
    if (card) face.rotateY(side*Math.PI/2).translate(panelX+side*.066,1.23,0);
    else face.rotateY(side===1 ? 0 : Math.PI).translate(0,1.23,side*.072);
    p.push([face,0xffffff]);
  }
  if (solar) {
    const top = card ? 3.34 : 3.54;
    const mast = card ? -.215 : 0;
    p.push([rod([mast,1.72,0],[mast,top,0],.049),dark]);
    for (const side of [-1,1])
      p.push([new THREE.BoxGeometry(.382,.043,.52).rotateX(-.23).translate(mast+side*.212,top,0),0x324852]);
  }
  return lettered(p);
}
