import * as THREE from 'three';
import type { CarType } from './carModel';
import { bar, box, merge, panel, tint } from './carGeometry';

const PANEL_W = .38, PANEL_H = PANEL_W * 192 / 512;
const SPEED_X = 170, SPEED_Y = 115;
let dialMaterial: THREE.MeshBasicMaterial | undefined;

function instruments() {
  if (dialMaterial) return dialMaterial;
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 192;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = '#172127';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  function dial(x: number, y: number, radius: number, max: number, label: string) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#809394';
    ctx.beginPath();
    ctx.arc(x, y, radius, 145 * Math.PI / 180, 395 * Math.PI / 180);
    ctx.stroke();
    for (let i = 0; i <= 32; i++) {
      const ang = (145 + 250 * i / 32) * Math.PI / 180;
      const dx = Math.cos(ang), dy = Math.sin(ang), major = i % 4 === 0;
      ctx.lineWidth = major ? 4 : 2;
      ctx.strokeStyle = '#d4e1dc';
      ctx.beginPath();
      ctx.moveTo(x + dx*(radius-2), y + dy*(radius-2));
      ctx.lineTo(x + dx*(radius-(major ? 13 : 7)), y + dy*(radius-(major ? 13 : 7)));
      ctx.stroke();
      if (major && max) {
        ctx.fillStyle = '#e4ebe4'; ctx.font = 'bold 16px sans-serif';
        ctx.fillText(String(i * max / 32), x + dx*(radius-26), y + dy*(radius-26));
      }
    }
    ctx.fillStyle = '#a8c3c1'; ctx.font = 'bold 17px sans-serif';
    ctx.fillText(label, x, y + 19);
  }
  dial(SPEED_X, SPEED_Y, 98, 160, 'km/h');
  // Auxiliary gauge is a printed face. Only the speedometer is driven by the simulation.
  dial(372, 107, 56, 0, 'FUEL');
  ctx.fillStyle = '#e7a96c'; ctx.beginPath();
  ctx.moveTo(369, 108); ctx.lineTo(375, 111); ctx.lineTo(406, 82); ctx.fill();
  ctx.fillStyle = '#c0cfcb'; ctx.font = '13px sans-serif';
  ctx.fillText('E', 342, 123); ctx.fillText('F', 400, 123);
  const texture = new THREE.CanvasTexture(cv);
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 4;
  dialMaterial = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
  return dialMaterial;
}

const upholstery = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: .04 });
const needleMaterial = new THREE.MeshBasicMaterial({ color: 0xf9975d, toneMapped: false });

/** Driver eye in main.ts is (0.05, 1.18, -0.38) for all styles. Keep steering and dials
 * in front of its 25 cm near plane. Cache these parts only for cars actually entered. */
export function makeCockpit(type: CarType, width: number, roofY: number, headerX: number, cowlX: number) {
  const group = new THREE.Group();
  group.name = 'Cabin';
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, color: number) => parts.push(tint(g, color));
  const pad = 0x42484a, soft = 0x34383a, black = 0x202629, alloy = 0x92999a;
  const half = width * .436, driver = -.38;
  const front = .695, top = .914, cowl = type === 'suv' ? 1.058 : .977;
  add(panel([front,top,-half],[front,top,half],[cowlX,cowl,half],[cowlX,cowl,-half],[0,1,0]),pad);
  add(panel([front-.06,.53,-half],[front-.06,.53,half],[front,top,half],[front,top,-half],[-1,0,0]),soft);
  add(box(.035,.023,2*half,front-.008,top-.037),alloy);
  // Instrument recess and shallow projecting upper lip.
  add(box(.10,.121,.43,.768,.962,driver),black);
  add(box(.083,.015,.425,.744,1.036,driver),pad);
  for (const z of [-.66,.15,.50]) {
    const span = z === .15 ? .27 : .14;
    add(box(.018,.06,span,front-.024,.855,z),black);
    for (const y of [.836,.853,.870]) add(box(.012,.006,span-.012,front-.038,y,z),0x788083);
  }
  add(box(.014,.009,.29,front-.030,.779,.51),black);
  add(box(.12,.21,.29,front-.025,.733,.10),black);
  for (const z of [-.005,.115,.215]) {
    add(new THREE.CylinderGeometry(.023,.023,.018,12).rotateZ(Math.PI/2).translate(front-.097,.760,z),alloy);
  }
  for(const sign of [-1,1]){
    add(bar([cowlX-.033,cowl-.012,sign*(half-.021)],
      [headerX-.020,roofY-.006,sign*(width*.365-.019)],.047,.044),0x65676a);
    const ventX = cowlX-.09, ventY = cowl-(cowl-top)*.09/(cowlX-front)+.003;
    add(box(.028,.006,.30,ventX,ventY,sign*.39),black);
    const rearBelt = type === 'suv' ? 1.14 : .985;
    const inside = sign * (half-.012);
    add(panel([-1.12,.39,inside],[cowlX,.39,inside],[cowlX,cowl,inside],[-1.12,rearBelt,inside],[0,0,-sign]),soft);
    add(bar([-1.12,rearBelt,inside],[cowlX,cowl,inside],.025,.036),black);
    add(box(.40,.042,.10,-.11,.73,sign*(half-.044)),black);
    add(box(.11,.023,.024,.14,.83,sign*(half-.038)),alloy);
    const seatZ=sign*.38;
    add(box(.51,.125,.44,-.14,.48,seatZ),soft);
    add(box(.12,.40,.43,-.39,.735,seatZ),pad);
    add(box(.10,.16,.24,-.43,1.016,seatZ),soft);
  }
  add(box(1.9,.045,width*.84,-.19,.374,0),black);
  add(box(.66,.13,.19,-.12,.52,.00),soft);
  add(box(.105,.29,width*.79,-.85,.71,0),pad);
  const mirrorX=headerX+.035, mirrorY=roofY-.092;
  add(bar([headerX,roofY-.012,0],[mirrorX,mirrorY,0],.023,.028),black);
  add(box(.045,.067,.19,mirrorX,mirrorY,0),black);
  add(box(.007,.052,.171,mirrorX-.026,mirrorY,0),0x71818a);
  add(box(.83,.018,width*.70,headerX-.415,roofY-.017,0),soft);
  add(bar([.77,.756,driver],[.55,.937,driver],.077,.072),black);
  const shell = new THREE.Mesh(merge(parts),upholstery);
  group.add(shell);

  const mount = new THREE.Group();
  mount.position.set(.55,.947,driver);
  mount.rotation.order='ZYX';
  mount.rotation.set(0,-Math.PI/2,-.22);
  group.add(mount);
  const wheelParts = [tint(new THREE.TorusGeometry(.164,.017,7,36),0x343a3c)];
  for(const [x,y] of [[-.15,.022],[.15,.022],[.018,-.152]]) {
    wheelParts.push(tint(bar([0,-.015,0],[x,y,0],.035,.022),0x535b5d));
    wheelParts.push(tint(bar([x*.43,y*.43-.007,.013],[x*.86,y*.86,.013],.008,.004),alloy));
  }
  wheelParts.push(tint(new THREE.CylinderGeometry(.059,.071,.036,8).rotateX(Math.PI/2).scale(1.32,.87,1),pad));
  wheelParts.push(tint(box(.05,.009,.003,0,.003,.020),alloy));
  const wheel = new THREE.Mesh(merge(wheelParts),upholstery);
  wheel.name='Steering wheel';
  mount.add(wheel);
  const cluster = new THREE.Mesh(new THREE.PlaneGeometry(PANEL_W,PANEL_H),instruments());
  cluster.rotation.y=-Math.PI/2; cluster.position.set(.712,.96,driver);
  group.add(cluster);
  const pivot = new THREE.Group();
  pivot.position.set((SPEED_X/512-.5)*PANEL_W,(.5-SPEED_Y/192)*PANEL_H,.001);
  cluster.add(pivot);
  const pointer = new THREE.Shape();
  pointer.moveTo(-.006,-.0024); pointer.lineTo(.060,0); pointer.lineTo(-.006,.0024); pointer.closePath();
  pivot.add(new THREE.Mesh(new THREE.ShapeGeometry(pointer),needleMaterial));
  return {group,wheel,needle:pivot};
}

