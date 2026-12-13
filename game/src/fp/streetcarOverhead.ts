import type {World} from '../world/types';
import {traceStreetcarTrack} from './streetcars';
import * as THREE from 'three';
import layout from './overhead.data.json';
import type { SegmentGrid } from '../world/SegmentGrid';

// Toronto 2024 leaf-off tracing, restricted to clear Crescent inner bases.
// The other anchors use existing roadway lamps and their existing collisions.
export function crescentPoles(walls:SegmentGrid){
 for(const [x,z] of layout.poles){
  const ring:number[]=[];
  for(let i=0;i<8;i++)ring.push(x+.15*Math.cos(i*Math.PI/4),z+.15*Math.sin(i*Math.PI/4));
  walls.addPolyline(ring,true);
 }
}

type P=THREE.Vector3;
const vec=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const dark=0x264344,iron=0x535756,alloy=0x929793;
// A narrow curb triangle can sit below a wire station on the Crescent.
// Follow the vehicle bogies there, using the same 4 m grade samples and
// 5.4 m chord as streetcars.ts, rather than interpolating that curb spike.
function crescentHeight(world:World,ground:(x:number,z:number)=>number){
 const runs=(['Spadina northbound','Spadina southbound'] as const).map(direction=>{
  const tr=traceStreetcarTrack(world,direction);
  const step=tr.length/Math.ceil(tr.length/4),samples=new Map<number,number>();
  const sections=tr.points.slice(1).map((q,i)=>{
   const p=tr.points[i],d=tr.metres[i+1]-tr.metres[i];
   return {p,d,lo:tr.metres[i],u:(q.x-p.x)/d,v:(q.z-p.z)/d};
  }).filter(s=>s.p.z>1040&&s.p.z<1410);
  function height(i:number){
   if(!samples.has(i)){
    const s=sections.find(t=>t.lo<=i*step&&t.lo+t.d>=i*step);
    if(!s)return 0;
    samples.set(i,ground(s.p.x+s.u*(i*step-s.lo),s.p.z+s.v*(i*step-s.lo)));
   }
   return samples.get(i)!;
  }
  function grade(m:number){
   const u=m/step,i=Math.floor(u);
   return THREE.MathUtils.lerp(height(i),height(i+1),u-i);
  }
  return {sections,grade};
 });
 return (x:number,z:number)=>{
  let best=1,y=0;
  for(const r of runs)for(const {p,u,v,d,lo} of r.sections){
   const a=x-p.x,b=z-p.z,f=Math.max(0,Math.min(d,a*u+b*v));
   const e=(a-u*f)**2+(b-v*f)**2;
   if(e>=best)continue;
   best=e;
   const m=lo+f+.45;
   y=(r.grade(m-2.7)+r.grade(m+2.7))*.5;
  }
  return y;
 };
}

export function overhead(world:World,ground:(x:number,z:number)=>number){
 const group=new THREE.Group();group.name='Spadina and College overhead';
 const wire:number[]=[],opposite:number[]=[],edge:number[]=[],size:number[]=[],ix:number[]=[];
 // One ribbon batch. Coverage tapers with projected diameter and distance
 // so neither the far lattice nor steep near lines grow into opaque bars.
 function cable(a:P,b:P,width:number){
  if(a.distanceToSquared(b)<.000001)return;
  const i=edge.length;
  for(const [p,q,k] of [[a,b,1],[b,a,-1]] as const)for(const s of [-1,1]){
   wire.push(p.x,p.y,p.z);opposite.push(q.x,q.y,q.z);
   edge.push(s*k);size.push(width);
  }
  ix.push(i,i+1,i+2,i+2,i+1,i+3);
 }
 const solids:{a:P;b:P;r:number;s:number;c:number}[]=[];
 function rod(a:P,b:P,r:number,c:number,s=r){solids.push({a,b,r,s,c});}
 const seen=new Set<string>();
 function fitting(x:number,z:number){
  const key=x+','+z;
  if(seen.has(key))return;
  seen.add(key);
  const fresh=layout.poles.some(([a,b])=>a===x&&b===z);
  // One sleeve over the shared lamp standard. Shoulder, bands and spigot.
  const on=(h:number)=>vec(x,h,z);
  rod(on(fresh?ground(x,z)-.035:0),on(.29),.157,dark,.15);
  rod(on(.29),on(fresh?6.89:6.63),.148,dark,.088);
  for(const h of [.3,6.42])rod(on(h),on(h+.074),h<2?.155:.106,iron);
  if(fresh)rod(on(6.88),on(7.04),.108,alloy,.035);
 }
 const bend=crescentHeight(world,ground);
 const y=(x:number,z:number)=>5.1925+(z>1120&&z<1330?bend(x,z):ground(x,z));
 for(const route of layout.routes){
  let last:P|undefined;
  for(const [x,z,sag] of route){
   const p=vec(x,y(x,z)-sag,z);
   if(last)cable(last,p,.024);
   last=p;
  }
 }
 for(const [a,b,...taps] of layout.spans){
  const [x,z]=a,[X,Z]=b;
  fitting(x,z);fitting(X,Z);
  const length=Math.hypot(X-x,Z-z),u=(X-x)/length,v=(Z-z)/length;
  const at=(t:number,h:number)=>vec(x+t*u,h,z+t*v);
  const reach=Math.min(1.26,length*.07);
  for(const side of [1,-1]){
   const t=side===1?0:length;
   const tip=at(t+side*reach,6.42);
   rod(at(t,6.42),tip,.044,dark,.032);
   rod(at(t,6.01),at(t+side*reach*.84,6.42),.026,iron);
   rod(tip,at(t+side*(reach+.24),6.36),.048,alloy);
   rod(at(t+side*(reach+.085),6.399),at(t+side*(reach+.164),6.379),.071,0x524736);
  }
  const inset=reach+.24,span=length-2*inset;
  const point=(d:number)=>{
   const t=(d-inset)/span;
   return at(d,6.36-4*.58*t*(1-t));
  };
  const distances=[inset,inset+span*.25,length*.5,inset+span*.75,length-inset];
  for(const [a,b] of taps){
   const d=(a-x)*u+(b-z)*v;
   if(d<inset||d>length-inset)continue;
   distances.push(d);
   const p=point(d),h=y(a,b);
   cable(p,vec(a,h+.029,b),.015);
   rod(vec(a,h+.017,b),vec(a,h+.088,b),.043,iron);
   rod(vec(a,p.y-.108,b),p,.041,alloy);
  }
  distances.sort((a,b)=>a-b);
  for(let j=1;j<distances.length;j++)cable(point(distances[j-1]),point(distances[j]),.017);
 }
 // College/Spadina. Continue the five clipped turn tangents to existing
 // through-wire stations. Keep the original sag and grade at both ends.
 // The low-profile shoes above the contacts are a provisional visual fit.
 const contact=([x,z,sag]:number[])=>vec(x,y(x,z)-sag,z);
 const joins=[
  [21,0,14,1407], [8,-1,16,1410.4], [10,-1,16,1405.8], // north
  [7,-1,14,1458.9], [11,0,16,1463.1],                 // south
 ];
 for(const [branch,end,main,z] of joins){
  const tip=layout.routes[branch]?.at(end),join=layout.routes[main]?.find(p=>p[1]===z);
  if(!tip||!join)continue;
  const a=contact(tip),b=contact(join);
  cable(a,b,.024);
  const top=b.clone();top.y+=.029;
  const along=a.clone().sub(b).normalize();
  rod(top.clone().addScaledVector(along,-.09),top.clone().addScaledVector(along,.19),.033,iron);
 }
 // Batch the tapered metal parts once. Use the same cap normals for each
 // ring, with sharing around the sides instead of one mesh per fitting.
 const pos:number[]=[],indices:number[]=[],col:number[]=[];
 for(const {a,b,r,s,c} of solids){
  const d=b.clone().sub(a).normalize(),i=pos.length/3;
  const u=d.clone().cross(Math.abs(d.y)>.92?vec(1,0,0):vec(0,1,0)).normalize();
  const v=d.clone().cross(u);
  const color=new THREE.Color(c),n=r>.1?7:4;
  for(let j=0;j<n;j++){
   const f=j*2*Math.PI/n,m=Math.cos(f),l=Math.sin(f);
   for(const p of [a,b]){
    const radius=p===a?r:s;
    pos.push(p.x+radius*(u.x*m+v.x*l),p.y+radius*(u.y*m+v.y*l),p.z+radius*(u.z*m+v.z*l));
    col.push(color.r,color.g,color.b);
   }
   const k=i+j*2,q=i+((j+1)%n)*2;
   indices.push(k,q,k+1,k+1,q,q+1);
   if(j>0&&j<n-1)indices.push(i,q,k,i+1,k+1,q+1);
  }
 }
 const metal=new THREE.BufferGeometry();metal.setIndex(indices);
 metal.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 metal.setAttribute('color',new THREE.Float32BufferAttribute(col,3));metal.computeVertexNormals();
 const hardware=new THREE.Mesh(metal,new THREE.MeshLambertMaterial({vertexColors:true}));
 hardware.name='TTC standards, brackets and hangers';group.add(hardware);

 const geo=new THREE.BufferGeometry();geo.setIndex(ix);
 geo.setAttribute('position',new THREE.Float32BufferAttribute(wire,3));
 geo.setAttribute('opposite',new THREE.Float32BufferAttribute(opposite,3));
 geo.setAttribute('sideSign',new THREE.Float32BufferAttribute(edge,1));
 geo.setAttribute('ribbonSide',new THREE.Float32BufferAttribute(edge.map((_,i)=>i%2?1:-1),1));
 geo.setAttribute('diameter',new THREE.Float32BufferAttribute(size,1));
 const viewport=new THREE.Vector2(960,660);
 const mat=new THREE.ShaderMaterial({
  uniforms:{viewport:{value:viewport}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:`
   #include <common>
   #include <logdepthbuf_pars_vertex>
   uniform vec2 viewport;
   attribute float sideSign,diameter;
   attribute vec3 opposite;
   varying float across,weight;
   attribute float ribbonSide;
   void main(){
    vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);
    vec4 q=projectionMatrix*modelViewMatrix*vec4(opposite,1.);
    vec2 d=(q.xy*p.w-p.xy*q.w)*viewport;
    vec2 n=vec2(-d.y,d.x)/max(length(d),.00001);
    float projected=diameter*projectionMatrix[1][1]*viewport.y*.5/max(.5,p.w);
    float width=clamp(projected+.95,1.55,5.);
    p.xy+=n*sideSign*width*p.w/viewport;
    weight=min(.97,1.65*projected/width)*(1.-smoothstep(65.,155.,p.w));
    across=ribbonSide;gl_Position=p;
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:`
   #include <logdepthbuf_pars_fragment>
   varying float weight,across;
   void main(){
    #include <logdepthbuf_fragment>
    gl_FragColor=vec4(.026,.031,.033,weight*(1.-smoothstep(.24,1.,abs(across))));
    #include <colorspace_fragment>
   }`
 });
 mat.forceSinglePass=true;
 const mesh=new THREE.Mesh(geo,mat);mesh.name='TTC suspended contact network';
 mesh.onBeforeRender=renderer=>{renderer.getDrawingBufferSize(viewport);};
 group.add(mesh);
 return group;
}
