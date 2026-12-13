import * as THREE from 'three';
import type { SegmentGrid } from '../world/SegmentGrid';

type Point = [number, number, number];
type Plan = [number, number];
const cx=1174.35, cz=911.0;
const sharedMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88});

// Keep contiguous site objects together for frustum culling. Walking surfaces
// have their own indexed mesh so the renderer and vehicle height query agree.
class Site {
  private xyz:number[]=[];
  private rgb:number[]=[];
  private indices:number[]=[];
  add(geometry:THREE.BufferGeometry, colour:number) {
    const p=geometry.getAttribute('position'),start=this.xyz.length/3,c=new THREE.Color(colour);
    for(let i=0;i<p.count;i++){this.xyz.push(p.getX(i),p.getY(i),p.getZ(i));this.rgb.push(c.r,c.g,c.b);}
    if(geometry.index){for(const index of geometry.index.array)this.indices.push(start+index);}
    else for(let i=0;i<p.count;i++)this.indices.push(start+i);
    geometry.dispose();
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,colour:number,rx=0,ry=0) {
    this.add(new THREE.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).translate(x,y,z),colour);
  }
  oval(x:number,y:number,z:number,rx:number,ry:number,rz:number,colour:number,tilt=0) {
    this.add(new THREE.SphereGeometry(1,16,12).scale(rx,ry,rz).rotateX(tilt).translate(x,y,z),colour);
  }
  shaft(a:Point,b:Point,r0:number,r1:number,colour:number) {
    const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),dir=end.clone().sub(start);
    const tube=new THREE.CylinderGeometry(r1,r0,dir.length(),10);
    tube.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()));
    tube.translate(...start.lerp(end,.5).toArray());this.add(tube,colour);
  }
  face(a:Point,b:Point,c:Point,d:Point,colour:number) {
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...d],3));
    geo.setIndex([0,1,2,0,2,3]);this.add(geo,colour);
  }
  paving(points:Plan[],y:number,colour:number) {
    const g=new THREE.ShapeGeometry(new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z))));
    this.add(g.rotateX(-Math.PI/2).translate(0,y,0),colour);
  }
  finish(name:string){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.rgb,3));g.setIndex(this.indices);
    g.computeVertexNormals();g.computeBoundingBox();
    const mesh=new THREE.Mesh(g,sharedMaterial);mesh.name=name;mesh.receiveShadow=true;return mesh;
  }
}

// Exposed continuous bench on the northeast plaza perimeter, traced on the
// 2025 orthophoto. The slat widths and bracket spacing are estimates.
const seatBack:Plan[]=[[1179.23,887.57],[1180.87,888.64],[1182.43,889.77],[1183.93,891.10],
  [1185.39,892.57],[1186.48,894.01],[1187.49,895.72],[1188.42,897.71],[1188.98,899.67]];
function plazaBench(site:Site){
  const wood=0x74644e,frame=0x41463f;
  for(let i=1;i<seatBack.length;i++){
    const a=seatBack[i-1],b=seatBack[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
    const nx=-dz/len,nz=dx/len,yaw=-Math.atan2(dz,dx),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
    for(let k=0;k<4;k++)site.box(mx+nx*(.12+.105*k),.46,mz+nz*(.12+.105*k),len,.052,.094,wood,0,yaw);
    for(const y of [.64,.79])site.box(mx,y,mz,len,.11,.045,wood,0,yaw);
    for(const t of [.20,.80]){
      const x=a[0]+dx*t,z=a[1]+dz*t;
      site.shaft([x,.03,z],[x,.86,z],.027,.027,frame);
      site.shaft([x+nx*.36,.03,z+nz*.36],[x+nx*.36,.46,z+nz*.36],.025,.025,frame);
    }
  }
}

function monument(){
  const ground=new Site(), bronze=new Site();
  const stone=0x888782,cap=0xaba89e,dark=0x3e433f,metal=0x566057;
  const point=(rx:number,rz:number,a:number,y:number):Point=>[cx+rx*Math.sin(a),y,cz+rz*Math.cos(a)];
  // Photo controls: two low concentric steps and a paved incline broken by
  // planted side crescents. The centre plinth is elongated north–south.
  const levels=[[7.6,8.5,.018],[7.6,8.5,.46],[6.75,7.7,.46],[6.75,7.7,.91],[3.45,4.65,1.83]];
  for(let j=0;j<levels.length-1;j++){
    const [ra,sa,ya]=levels[j],[rb,sb,yb]=levels[j+1];
    for(let i=0;i<72;i++){
      const a=i*Math.PI/36,b=(i+1)*Math.PI/36,crescent=j===3 && Math.abs(Math.sin((a+b)/2))>.55;
      const colour=crescent ? [0x57653c,0x596940,0x53613c][i%3] : j%2===0?stone:cap;
      ground.face(point(ra,sa,a,ya),point(ra,sa,b,ya),point(rb,sb,b,yb),point(rb,sb,a,yb),colour);
    }
  }
  const oval=(rx:number,rz:number)=>Array.from({length:72},(_,i)=>{const p=point(rx,rz,i*Math.PI/36,0);return [p[0],p[2]] as Plan;});
  ground.paving(oval(3.45,4.65),1.83,cap);
  for(const [y,w,h,d,col] of [[1.95,2.50,.24,4.75,stone],[2.35,2.18,.56,4.45,cap],[2.75,2.25,.24,4.52,dark],[2.965,2.34,.19,4.64,cap],[3.105,1.94,.09,4.20,metal]]){
    bronze.box(cx,y,cz,w,h,d,col);
  }
  for(const sign of [-1,1]){
    bronze.box(cx,1.56,cz+5.73*sign,1.31,.18,2.05,stone,sign*.14);
    bronze.box(cx,1.67,cz+5.70*sign,1.16,.05,1.76,dark,sign*.14);
    // Rounded upper half of the cast plaque, visible above the inclined tablet.
    const panel=new THREE.CylinderGeometry(1,1,.86,16,1,false,0,Math.PI);
    panel.rotateX(Math.PI/2).rotateZ(Math.PI/2).scale(.56,.24,1);
    bronze.add(panel.translate(cx,1.76,cz+5.39*sign),metal);
  }
  // Anatomical masses follow the axial winter and oblique summer photos.
  // Offsets in this small model are relative to the top bronze plate.
  const at=(x:number,y:number,z:number):Point=>[cx+1.37*x,3.15+1.4*y,cz+1.37*z];
  const shape=(x:number,y:number,z:number,w:number,h:number,d:number,tilt=0)=>bronze.oval(...at(x,y,z),1.37*w,1.4*h,1.37*d,metal,tilt);
  const limb=(a:Point,b:Point,ra:number,rb:number)=>bronze.shaft(at(...a),at(...b),ra*1.37,rb*1.37,metal);
  shape(0,1.74,.02,.52,.60,1.13);shape(0,1.78,.67,.53,.59,.57);shape(0,1.85,-.64,.49,.64,.53);
  shape(-.07,2.34,-.94,.33,.79,.40,-.40);shape(-.22,2.84,-1.30,.245,.41,.30,-.35);
  shape(-.22,2.57,-1.50,.20,.27,.22,-.25);
  for(const x of [-.14,.14])shape(x-.22,3.20,-1.18,.059,.19,.074,-.16);
  for(const side of [-1,1]){
    const x=side*.32,shift=side*.18;
    limb([x,1.66,.70],[x,1.05,.47+shift],.23,.14);limb([x,1.05,.47+shift],[x,.58,1.00+shift],.13,.087);
    limb([x,.58,1.00+shift],[x,.13,.92+shift],.083,.07);shape(x,.085,.86+shift,.105,.09,.155);
    const knee:Point=side>0?[x,.86,-1.16]:[x,.77,-.58];
    const foot:Point=side>0?[x,.50,-.83]:[x,.11,-.66];
    limb([x,1.70,-.63],knee,.16,.105);limb(knee,foot,.09,.072);shape(foot[0],foot[1]-.04,foot[2]-.06,.103,.082,.145);
    limb([side*.19,2.28,-.06],[side*.47,1.93,-.51],.15,.145);
    limb([side*.47,1.93,-.51],[side*.47,1.32,-.29],.13,.09);shape(side*.47,1.29,-.41,.11,.10,.21);
  }
  shape(0,1.46,1.15,.16,.49,.16,-.23);shape(0,.93,1.27,.105,.35,.115,-.14);
  shape(0,2.29,.02,.38,.22,.45);shape(.075,2.76,.0,.30,.51,.22,-.05);
  shape(.13,3.40,-.015,.166,.223,.171);shape(.13,3.32,-.11,.14,.125,.13);
  for(const side of [-1,1]){
    const x=side*.29;limb([x,3.03,.01],[x*1.22,2.69,.01],.118,.09);
    limb([x*1.22,2.69,.01],[x,2.66,-.40],.090,.060);
    limb([x,2.66,-.40],[x*.78,2.63,-1.32],.016,.016);
  }
  shape(.48,2.57,-.27,.16,.115,.20); // helmet held at the rider's side
  plazaBench(bronze);
  const ornament=bronze.finish('Edward VII bronze, plinth and plaques');ornament.castShadow=true;
  return [ground.finish('Edward VII stepped island'),ornament];
}

function library(){
  const floor=new Site(),walls=new Site(),warm=0xb67e60,pale=0xc7b39c;
  const axis:Plan[]=[[1150,1050.5],[1155.6,1053.9],[1161.5,1056.4],[1167.6,1058.1],[1171.1,1058.27],
    [1177.3,1058.41],[1180.4,1058.3],[1187.8,1056.4],[1194.8,1053.3],[1197.9,1049.8]];
  const strip=axis.map(([x,z],i)=>{
    const a=axis[Math.max(0,i-1)],b=axis[Math.min(axis.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const landingEnd=i===4 || i===5;
    const nx=landingEnd?0:(b[1]-a[1])/d,nz=landingEnd?-1:-(b[0]-a[0])/d;
    const y=.022+.84*THREE.MathUtils.smoothstep(Math.min(x-1150,1197.9-x),0,20.6);
    return {x,z,y,nx,nz};
  });
  for(let i=1;i<strip.length;i++){
    const a=strip[i-1],b=strip[i];
    const v=(p:typeof a,t:number,h:number):Point=>[p.x+p.nx*t,h,p.z+p.nz*t];
    if(i===5)continue; // central landing and stairs meet the ends of both ramps
    floor.face(v(a,-1.32,a.y),v(b,-1.32,b.y),v(b,1.32,b.y),v(a,1.32,a.y),pale);
    const ha=a.y+.19,hb=b.y+.19;
    for(const offset of [-1.32,1.32]){
      const sign=Math.sign(offset),edge=offset+sign*.24;
      walls.face(v(a,edge,.012),v(b,edge,.012),v(b,edge,hb),v(a,edge,ha),warm);
      walls.face(v(a,offset,ha),v(b,offset,hb),v(b,edge,hb),v(a,edge,ha),0xd19a7f);
      walls.face(v(a,offset,ha),v(b,offset,hb),v(b,offset,b.y),v(a,offset,a.y),warm);
    }
  }
  floor.paving([[1171.1,1054.5],[1177.3,1054.5],[1177.3,1055.26],[1171.1,1055.26]],.022,pale);
  for(let i=0;i<6;i++){
    const h=.022+(i+1)*.14;
    floor.box(1174.2,h/2,1055.26+(i+.5)*.31,6.2,h,.31,warm);
  }
  floor.box(1174.2,.431,1059.68,6.2,.862,5.12,pale);
  for(const x of [1171.13,1177.27]){
    walls.box(x,.57,1056.23,.32,.27,2.23,warm,-.42);
    walls.shaft([x,.93,1055.16],[x,1.74,1057.29],.032,.032,0x575b57);
    for(const [z,base] of [[1055.35,.13],[1057.12,.86]])walls.shaft([x,base,z],[x,base+.83,z],.031,.031,0x575b57);
  }
  const detail=walls.finish('Library ramp parapets and rails');
  detail.material=sharedMaterial.clone();detail.material.side=THREE.DoubleSide;
  return [floor.finish('Library north ramp and steps'),detail];
}

function precinctPaths(){
  const east=new Site(),forecourt=new Site();
  // Trace only exposed parts of the east path and the separate pale forecourt.
  // The asphalt service drive on its east side keeps its own crowned surface.
  const run:Plan[]=[[1265.5,1050.7],[1265.8,1055.5],[1253.7,1081.1],[1248.1,1098.2],[1245.6,1112.6],[1244.3,1127.1],[1244.5,1134.5]];
  function ribbon(points:Plan[],half:number){
    const left:Plan[]=[],right:Plan[]=[];
    points.forEach(([x,z],i)=>{
      const a=points[Math.max(i-1,0)],b=points[Math.min(points.length-1,i+1)];
      const len=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[1]-a[1])*half/len,dz=(a[0]-b[0])*half/len;
      left.push([x-dx,z-dz]);right.push([x+dx,z+dz]);
    });return [...left,...right.reverse()];
  }
  east.paving(ribbon(run,1.04),.028,0xc9c1b1);
  east.paving(ribbon([[1244.82,1155.7],[1245.4,1187]],1.05),.028,0xc9c1b1);
  east.paving(ribbon([[1259.8,1142.37],[1280.1,1141.96]],1.12),.03,0xc9c1b1);
  forecourt.paving([[1130.7,1190.7],[1148.0,1190.7],[1148.1,1203.7],[1145.0,1203.4],[1141.7,1202.2],
    [1138.6,1200.1],[1136.3,1197.6],[1135.1,1195.35],[1131.5,1195.8]],.034,0xd7cbb6);
  const gateway=new Site(),courts=new Site();
  // Partial raised rim of gateway J. Leave the diagonal northwest path,
  // north walk and southeast landing open where they meet the old plaza.
  for(const [start,end] of [[-2.89,-1.18],[.66,1.36]]){
    for(let i=0;i<18;i++){
      const a=start+(end-start)*i/18,b=start+(end-start)*(i+1)/18;
      const point=(angle:number,r:number,h:number):Point=>[1270.4+Math.sin(angle)*r,h,1024.35+Math.cos(angle)*r];
      gateway.face(point(a,5.84,.016),point(b,5.84,.016),point(b,5.84,.122),point(a,5.84,.122),0x928b7c);
      gateway.face(point(a,5.84,.122),point(b,5.84,.122),point(b,5.62,.122),point(a,5.62,.122),0xbab19f);
    }
  }
  // Exposed pavement at the north ends of the two parking courts.
  // Stop before the roadway, the parking bays and the shaded building edges.
  courts.paving([[1145.57,1051.9],[1147.1,1051.9],[1149.5,1053.3],[1149.5,1055.0],
    [1145.67,1055.0]],.031,0xbbafa0);
  courts.paving([[1207.98,1051.11],[1215.0,1051.0],[1215.0,1053.4],[1208.12,1053.63]],.031,0xbdb2a4);
  return [east.finish('East precinct pedestrian walk'),forecourt.finish('Southwest forecourt fan'),
    gateway.finish('Wellesley park gateway rim'),courts.finish('Library court aprons')];
}

export function buildParkGrounds(roads:THREE.Group){
  const [island,bronze]=monument(),[ramp,parapets]=library(),[east,forecourt,gateway,courts]=precinctPaths();
  roads.add(island,bronze,ramp,parapets,east,forecourt,gateway,courts);
  return [island.geometry,ramp.geometry,east.geometry,forecourt.geometry,gateway.geometry,courts.geometry];
}

export function parkGroundBarriers(walls:SegmentGrid){
  walls.addPolyline(seatBack.flat(),false);
  walls.addPolyline([cx-1.25,cz-2.38,cx+1.25,cz-2.38,cx+1.25,cz+2.38,cx-1.25,cz+2.38],true);
}
