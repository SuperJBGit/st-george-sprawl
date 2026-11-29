import * as THREE from 'three';
import { SegmentGrid } from '../world/SegmentGrid';
import type { MotorLaneFeature } from '../world/motorLanePaint';
import { motorLaneMesh } from './motorLaneMesh';
import { bankY, bridge as B, bridgeUV, bridgeXZ, deckY, grade, lowerY, soffit } from './wellesleyGrade';

type Vertex = [number, number, number];
const xyz = (u: number, s: number, y: number): Vertex => {
  const [x,z] = bridgeXZ(u,s);
  return [x,y,z];
};
const grey = '#a59f94', cap = '#c2beb1', concrete = '#b7b2a7', dark = '#827e75';
const asphalt = '#535355', grass = '#87905a', metal = '#797c75';
const upperWalls = new SegmentGrid(8), lowerWalls = new SegmentGrid(8);
for (const u of [B.west+.2,B.east-.2]) {
  upperWalls.addPolyline([...bridgeXZ(u,-B.halfLength),...bridgeXZ(u,B.halfLength)],false);
}
for (const s of [-B.halfOpening,B.halfOpening]) {
  lowerWalls.addPolyline([...bridgeXZ(B.west,s),...bridgeXZ(B.east,s)],false);
}
for (const u of [B.west,B.east]) for (const sign of [-1,1]) {
  lowerWalls.addPolyline([...bridgeXZ(u,sign*B.halfOpening),...bridgeXZ(u,sign*B.halfLength)],false);
}
upperWalls.finalize(); lowerWalls.finalize();

export function overpassWalls(x:number,z:number,height:number) {
  if (x<1048 || x>1098 || z<1012 || z>1066) return undefined;
  return height>2.25 ? upperWalls : lowerWalls;
}
export function cameraBelowDeck(x:number,z:number,eye:number,actorHeight:number) {
  if (actorHeight>2.25 || x<1065 || x>1083 || z<1028 || z>1051) return eye;
  const [u,s]=bridgeUV(x,z);
  return u>=B.west-.3 && u<=B.east+.3 && Math.abs(s)<B.halfOpening
    ? Math.min(eye,soffit(s)-.22) : eye;
}

/** Toronto structure 040. One batch for concrete, verge, pavement and rails.
 * Local X/Z are registered to OSM and the City's 2025 orthophoto. */
export function wellesleyOverpass(features: MotorLaneFeature[], grain: THREE.Texture) {
  const group=new THREE.Group();
  group.name='Queen’s Park Crescent West over Wellesley Street West';
  const pos:number[]=[], rgb:number[]=[], textureUV:number[]=[];
  const colours = new Map<string,THREE.Color>();
  function quad(a:Vertex,b:Vertex,c:Vertex,d:Vertex,colour:string) {
    const tint=colours.get(colour) ?? new THREE.Color(colour);
    colours.set(colour,tint);
    for (const v of [a,b,c,a,c,d]) {
      pos.push(...v); rgb.push(tint.r,tint.g,tint.b);
      textureUV.push((v[0]+.19*v[1])/.86,(v[2]+v[1])/.86);
    }
  }
  function ribbon(u0:number,u1:number,s0:number,s1:number,height:(u:number,s:number)=>number,colour:string) {
    quad(xyz(u0,s0,height(u0,s0)),xyz(u0,s1,height(u0,s1)),xyz(u1,s1,height(u1,s1)),xyz(u1,s0,height(u1,s0)),colour);
  }
  function edge(u:number,s0:number,s1:number,lo0:number,lo1:number,hi0:number,hi1:number,col:string) {
    quad(xyz(u,s0,lo0),xyz(u,s1,lo1),xyz(u,s1,hi1),xyz(u,s0,hi0),col);
  }
  function block(u0:number,u1:number,s0:number,s1:number,lo:number,hi:number,col:string) {
    ribbon(u0,u1,s0,s1,()=>hi,col);
    edge(u0,s0,s1,lo,lo,hi,hi,col); edge(u1,s0,s1,lo,lo,hi,hi,col);
    for(const s of [s0,s1]) quad(xyz(u0,s,lo),xyz(u1,s,lo),xyz(u1,s,hi),xyz(u0,s,hi),col);
  }
  const upper=(_:number,s:number)=>deckY(s), walk=(_:number,s:number)=>deckY(s)+.13*grade(s);
  const stations=[-B.runOut,-64,-48,-32,-B.halfLength,-B.halfOpening,0,B.halfOpening,B.halfLength,32,48,64,B.runOut];
  const roadXYZ:number[]=[], indices:number[]=[];
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    ribbon(B.curb,B.east,a,b,upper,asphalt);
    ribbon(B.west,B.curb,a,b,walk,concrete);
    edge(B.curb,a,b,deckY(a),deckY(b),walk(0,a),walk(0,b),grey);
    // Measured white boundaries of the southbound cycle track and its narrow buffer.
    for(const u of [-4.67,-3.66]) ribbon(u-.055,u+.055,a,b,(_,s)=>deckY(s)+.003,'#dfded6');
    const road=[xyz(B.curb,a,deckY(a)),xyz(B.curb,b,deckY(b)),xyz(B.east,b,deckY(b)),xyz(B.east,a,deckY(a))];
    const first=roadXYZ.length/3;roadXYZ.push(...road.flat());
    indices.push(first,first+1,first+2,first,first+2,first+3);
    if (a>=B.halfOpening || b<=-B.halfOpening){
      // Sample the cross-slope as well as the rising bank. One diagonal
      // across an entire wing would depart from the walking surface.
      for (const [left,right] of [[B.west-12,B.west],[B.east,B.east+10]]) {
        const rows=Math.ceil((b-a)/2);
        for(let row=0;row<rows;row++) for(let col=0;col<5;col++) {
          ribbon(left+(right-left)*col/5,left+(right-left)*(col+1)/5,
            a+(b-a)*row/rows,a+(b-a)*(row+1)/rows,bankY,grass);
        }
      }
    }
  }
  // Sidewalk bays blend into the existing park-side surface at the ramp toes.
  for (let s=-B.runOut+1;s<B.runOut-.02;s+=1.6)
    ribbon(B.west,B.curb,s,s+.014,(_,v)=>walk(0,v)+.002,'#9d978e');
  const bounds=[-B.halfLength,-B.halfOpening];
  for(let i=1;i<=16;i++) bounds.push(-B.halfOpening+2*B.halfOpening*i/16);
  bounds.push(B.halfLength);
  for(let i=1;i<bounds.length;i++){
    const a=bounds[i-1],b=bounds[i], opening=a>=-B.halfOpening && b<=B.halfOpening;
    const bottom=(s:number)=>opening ? soffit(s) : bankY(B.west,s);
    for (const u of [B.west,B.east]) {
      edge(u,a,b,bottom(a),bottom(b),deckY(a)+.07,deckY(b)+.07,grey);
      const outer=u===B.west?u-.065:u+.065;
      edge(outer,a,b,deckY(a)-.16,deckY(b)-.16,deckY(a)+.03,deckY(b)+.03,cap);
    }
    if(opening) ribbon(B.west,B.east,a,b,(_,s)=>soffit(s),dark);
  }
  for (const s of [-B.halfOpening,B.halfOpening])
    quad(xyz(B.west,s,.02),xyz(B.east,s,.02),xyz(B.east,s,soffit(s)),xyz(B.west,s,soffit(s)),grey);
  // The west photograph shows a fascia band following the shallow arch,
  // heavier portal jambs and a black/yellow marker at the south jamb.
  for (let i=0;i<16;i++) {
    const a=B.halfOpening*(i/8-1), b=B.halfOpening*((i+1)/8-1);
    edge(B.west-.018,a,b,soffit(a),soffit(b),soffit(a)+.18,soffit(b)+.18,'#b6b1a7');
  }
  for (const s of [-B.halfOpening-.21,B.halfOpening+.21])
    block(B.west-.10,B.west+.02,s-.21,s+.21,.18,deckY(0)-.20,concrete);
  const panel=B.west-.11, jamb=B.halfOpening+.24;
  edge(panel,jamb-.17,jamb+.17,.43,.43,2.82,2.82,'#d4a636');
  for (let i=0;i<6;i++) {
    const lo=.50+.36*i;
    quad(xyz(panel-.004,jamb-.17,lo),xyz(panel-.004,jamb+.17,lo+.24),
      xyz(panel-.004,jamb+.17,lo+.36),xyz(panel-.004,jamb-.17,lo+.12),'#37362e');
  }
  edge(B.west-.08,-.40,.40,4.39,4.39,4.67,4.67,'#d4a636');
  // Photo p.22 shows square end posts, a concrete rail base and open metal infill.
  for(const u of [B.west+.19,B.east-.19]){
    const y=deckY(0)+.13;
    block(u-.17,u+.17,-B.halfLength,B.halfLength,y-.13,y+.25,concrete);
    for(const h of [.42,.75,1.0]) block(u-.04,u+.04,-B.halfLength,B.halfLength,y+h,y+h+.055,metal);
    for(let i=0;i<=16;i++){
      const s=-B.halfLength+2*B.halfLength*i/16;
      if(i%4===0){
        block(u-.28,u+.28,s-.27,s+.27,y,y+1.16,grey);
        block(u-.32,u+.32,s-.31,s+.31,y+1.16,y+1.23,cap);
      }else block(u-.047,u+.047,s-.055,s+.055,y+.25,y+1.03,metal);
    }
  }
  // The apron occludes the legacy flat road intersection below the span.
  for(const [a,b] of [[-19,-12],[-12,8],[8,14]]){
    for(const [s0,s1,col] of [[-B.halfOpening,-4.15,concrete],[-4.15,4.15,asphalt],[4.15,B.halfOpening,concrete]] as const){
      const s=(s0+s1)/2;
      ribbon(a,b,s0,s1,(u)=>lowerY(u,s),col);
    }
    for(const s of [-4.15,4.15])
      quad(xyz(a,s,lowerY(a,0)),xyz(b,s,lowerY(b,0)),xyz(b,s,lowerY(b,6)),xyz(a,s,lowerY(a,6)),grey);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(textureUV,2));
  geo.computeVertexNormals();
  const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide});
  material.onBeforeCompile=shader=>{
    shader.uniforms.bridgeGrain={value:grain};
    shader.vertexShader='varying vec2 bridgeUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbridgeUv=uv;');
    shader.fragmentShader='varying vec2 bridgeUv;uniform sampler2D bridgeGrain;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb *= .965+.07*texture2D(bridgeGrain,bridgeUv).r;');
  };
  const mesh=new THREE.Mesh(geo,material);mesh.receiveShadow=true;mesh.castShadow=true;group.add(mesh);
  const paint=motorLaneMesh({v:2,tileSize:425,tiles:[{x0:850,z0:850,w:425,h:425,xyz:roadXYZ,indices,curbs:[]}]},
    features.filter(f=>[4000037,4000038,21675239,22241344].includes(f.wayId)),grain);
  if(paint) group.add(paint);
  return group;
}

