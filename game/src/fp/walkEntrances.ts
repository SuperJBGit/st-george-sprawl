import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import type {SegmentGrid} from '../world/SegmentGrid';
import {bank,gardenSteps,lawDeck,lawJoin} from './walkTerrain';

// Alexandra and Bennett entrance masonry, at the shared approach before each fork.
// Source photographs and the uncertain pier stations are in the dated survey.
export function walkEntrances(walls:SegmentGrid){
 const pieces:THREE.BufferGeometry[]=[];
 const iron=0x262824,cap=0x86725a,cream=0xddd4c1;
 function put(g:THREE.BufferGeometry,col:number,x:number,y:number,z:number){
  const p=g.getAttribute('position'),rgb=new THREE.Color(col);
  const a=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++)rgb.toArray(a,3*i);
  g.setAttribute('color',new THREE.BufferAttribute(a,3));
  pieces.push(g.translate(x,y,z));
 }
 function box(x:number,y:number,z:number,w:number,h:number,d:number,col:number){
  put(new THREE.BoxGeometry(w,h,d),col,x,y+h/2,z);
 }
 function post(x:number,z:number,y:number,h:number,r:number,col=iron,top=r){
  put(new THREE.CylinderGeometry(top,r,h,8),col,x,y+h/2,z);
 }
 function rail(x:number,z:number,a:number,b:number,y:number,r:number,solid=false){
  const h=bank(x,z),k=bank(a,b);
  const axis=new THREE.Vector3(a-x,k-h,b-z);
  const geo=new THREE.CylinderGeometry(r,r,axis.length(),6);
  geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()));
  put(geo,iron,(x+a)/2,y+(h+k)/2,(z+b)/2);
  if(solid)walls.add(x,z,a,b);
 }
 function block(x:number,z:number,w:number){
  const r=w/2;
  walls.addPolyline([x-r,z-r,x+r,z-r,x+r,z+r,x-r,z+r],true);
 }
 for(const sign of [-1,1]){
  const x=1033.83+sign*2.05,z=436.8;
  block(x,z,1.1);
  box(x,-.08,z,1.14,.24,1.14,cap);
  for(let j=0;j<10;j++){
   const y=.16+j*.315;
   box(x,y,z,.996,.316,.996,cap);
   box(x,y+.012,z,1.07,j===3||j===7?.24:.277,1.07,[0xc9b08b,0xa99071,0xc8b796][j%3]);
  }
  box(x,3.31,z,1.1,.14,1.1,0xb29f81);
  box(x,3.45,z,1.21,.095,1.21,cap);
  box(x,1.48,z-.55,.34,.57,.046,0x574a34);
  post(x,z,3.54,.19,.285,iron,.18);post(x,z,3.73,1.39,.096,iron,.055);
  for(const a of [0,.5*Math.PI,Math.PI,1.5*Math.PI,2*Math.PI]){
   const centre=a>6,dx=centre?0:.42*Math.cos(a),dz=centre?0:.42*Math.sin(a);
   const u=x+dx,v=z+dz,y=centre?5.12:4.56;
   if(!centre){
    rail(x,z,u,v,4.38,.036);
    post(u,v,4.31,.25,.03);
   }
   post(u,v,y,.08,.12,iron,.088);
   post(u,v,y+.08,.36,.094,0xe3d8ad,.151);
   post(u,v,y+.44,.16,.195,iron,.041);
   post(u,v,y+.6,.1,.034);
   for(const side of [-1,1])post(u+.101*side,v,y+.08,.37,.013);
  }
  for(let j=0;j<22;j++){
   const a=x+sign*(.61+j*.167);
   post(a,z,-.04,2.68-.032*j,.018);
   post(a,z,2.64-.032*j,.136,.046,iron,.001);
  }
  for(const h of [.14,.49,1.7])rail(x,z,x+sign*4.15,z,h,.034,h===.14);
  // The first paved span has low stone cheeks with steel tube rails.
  const q=1033.84+sign*1.45;
  for(let j=0;j<=4;j++){
   const v=437.4+j*1.3;
   post(q,v,bank(q,v)+.11,.93,.042);
   if(j===4)break;
   box(q,bank(q,v+.65)-.19,v+.65,.29,.33,1.3,0xb1a797);
   for(const h of [.32,.53,.74,1.04])rail(q,v,q,v+1.3,h,h>1?.035:.014,h>1);
  }
  for(let j=0;j<5;j++){
   const a=x+sign*(.89+j*.68);
   put(new THREE.TorusGeometry(.224,.019,4,10),iron,a,.84,z);
   put(new THREE.TorusGeometry(.14,.017,4,10),iron,a,1.45,z);
  }
  // Shallow crenellated plinth on the lantern base.
  post(x,z,3.64,.125,.255,iron,.215);
  for(const side of [-1,1])put(new THREE.TorusGeometry(.143,.027,4,10),iron,x+.185*side,3.99,z);

  for(const outer of [false,true]){
   const u=1030.95+sign*(outer?7.8:2.03),v=789.96,y=bank(u,v),n=outer?6:8,w=outer?.64:.79;
   block(u,v,w+.14);
   box(u,y-.32,v,w+.17,.74,w+.17,0xbeb6a6);
   box(u,y+.42,v,w+.12,.17,w+.12,0xd2cab9);
   for(let j=0;j<n;j++){
    box(u,y+.59+j*.48,v,w,.48,w,0xaca18d);
    box(u,y+.61+j*.48,v,w+.033,.456,w+.033,cream);
   }
   const h=y+.59+n*.48;
   box(u,h,v,w+.15,.11,w+.15,0xc6bca9);
   box(u,h+.11,v,w+.26,.096,w+.26,cream);
   if(!outer){
    post(u,v,h+.206,.19,.18,cream,.29);
    put(new THREE.SphereGeometry(.33,10,7).scale(1,1.23,1),cream,u,h+.68,v);
    if(sign>0)box(u,y+2.21,v+.42,.47,.21,.047,0xb6905b);
   }
  }
  for(let j=0;j<9;j++){
   const u=1030.95+sign*(2.84+j*.54),v=789.96;
   const y=bank(u,v);
   box(u,y-.29,v,.54,.73,.48,0xc6beab);
   box(u,y+.44,v,.54,.09,.57,cream);
   if(j<8){
    // Short hedge inside the return. Keep the gap to the outside pier.
    const shrub=new THREE.SphereGeometry(1,6,4).scale(.48,.35+.06*(j%3),.44);
    put(shrub,j%2?0x515e35:0x46532e,u,y+.64,v-.08);
   }
  }
  walls.add(1030.95+sign*2.41,789.96,1030.95+sign*7.47,789.96);
 }
 // Slim central bollard just outside Bennett. Keep both side gaps open.
 const bolt=bank(1030.71,791.23);
 post(1030.71,791.23,bolt-.04,.89,.052);
 post(1030.71,791.23,bolt+.85,.07,.067);
 block(1030.71,791.23,.11);
 // Existing TELUS stair cheeks and centre rail. Leave both flights open.
 for(const z of [465.3765,469.264,473.1395])walls.add(1020.22,z,1022.699,z);
 // Keep contact on the raised court inside its exposed perimeter.
 walls.add(1008.285,465.179,1020.22,465.179);
 walls.add(1008.285,473.358,1020.22,473.358);
 walls.add(1008.285,465.179,1008.285,473.358);
 // Preserve existing landing geometry and protect raised edges.
 for(const sign of [-1,1]){
  const x=1040.9-sign*.93,z=702.15+sign*1.78;
  walls.add(x,z,x+6.51,z+3.4);
  // The music bridge carries its own full-length rail collisions.
 }
 for(const [poly,edges] of [[lawJoin,[1,2,4]],[lawDeck,[0,2,3,4,5]]] as const){
  for(const i of edges){
   const a=poly[i],b=poly[(i+1)%poly.length];
   walls.add(a[0],a[1],b[0],b[1]);
  }
 }
 for(const {x,z,y,u,v,l} of gardenSteps){
  put(new THREE.BoxGeometry(l+.004,.31,1.66).rotateY(-Math.atan2(v,u)),0xb6aca0,x,y-.155,z);
 }
 // Narrow returns at the outer piers, clear of both diverging paths.
 for(const sign of [-1,1]){
  const x=1030.95+sign*7.8;
  for(let j=0;j<3;j++){
   const z=790.59+j*.5;
   box(x,bank(x,z)-.25,z,.47,.72,.5,0xc6beab);
   box(x,bank(x,z)+.47,z,.53,.08,.5,cream);
  }
  walls.add(x,790.26,x,791.84);
 }
 const mesh=new THREE.Mesh(mergeGeometries(pieces),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86}));
 mesh.name='Philosopher’s Walk · Alexandra and Bennett';
 mesh.castShadow=mesh.receiveShadow=true;
 return mesh;
}
