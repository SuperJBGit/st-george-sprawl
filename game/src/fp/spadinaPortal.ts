import * as THREE from 'three';
import type {SegmentGrid} from '../world/SegmentGrid';

// XZ controls from directed world.rails and Toronto 2024/25 ortho.
// Western (outbound) bore reaches farther north under the planted median.
type Edge=[number,number];
type Track={mouth:number; line:Edge[]};
export const outbound:Track={mouth:535.3,line:[[535.3,380.2],[559.2,382.2],[642.4,382.9],[643,382.906]]};
export const inbound:Track={mouth:557.8,line:[[557.8,386.6],[561.4,386.7],[642.6,386.3],[643,386.296]]};
const throat=643;
function axis(t:Track,z:number){
 const l=t.line;
 let i=1;while(i<l.length-1&&l[i][0]<z)i++;
 const [a,x]=l[i-1],[b,u]=l[i];return x+(u-x)*(z-a)/(b-a);
}
export function tramY(track:Track,z:number){
 // A ten metre transition at either end avoids a kink between modules.
 const d=throat-track.mouth,s=THREE.MathUtils.clamp(throat-z,0,d);
 const m=s<10?s*s/20:s>d-10?d-10-(d-s)**2/20:s-5;
 return -5.82*m/(d-10);
}
const split=(z:number)=>z<559.2?axis(outbound,z)+2.18:384.38+(z-559.2)*.0026;
function sides(t:Track,z:number):Edge{
 return t===outbound?[axis(t,z)-1.94,split(z)]:
 [z<t.mouth?axis(t,z)-2.2:split(z),axis(t,z)+1.94];
}
const stations=[535.3,557.8,559.2,561.4,593,642.4,642.6,643];
export const portalCuts:Edge[][]=[];
for(const t of [outbound,inbound]){
 const zz=stations.filter(z=>z>=t.mouth);
 for(let i=1;i<zz.length;i++){
  const a=zz[i-1],b=zz[i],[x,X]=sides(t,a),[u,U]=sides(t,b);
  portalCuts.push([[x,a],[X,a],[U,b],[u,b]]);
 }
}
export function portalY(x:number,z:number,near:number){
 if(z>throat||z<510||x<375||x>390)return;
 for(const t of [outbound,inbound]){
  if(z<t.mouth&&(near>-3||z<t.mouth-24))continue;
  const [a,b]=sides(t,z);
  if(x>=a&&x<=b)return tramY(t,z);
 }
}
export function portalEdges(walls:SegmentGrid){
 for(const t of [outbound,inbound]){
  const [l,r]=sides(t,t.mouth);
  walls.add(l,t.mouth,r,t.mouth);
  const zz=stations.filter(z=>z>=t.mouth);
  for(let i=1;i<zz.length;i++){
   const a=zz[i-1],b=zz[i],[x,X]=sides(t,a),[u,U]=sides(t,b);
   if(t===outbound)walls.add(x,a,u,b);
   walls.add(X,a,U,b);
  }
 }
}

export function buildPortal(){
 const xyz:number[]=[],colors:number[]=[],idx:number[]=[];
 type Slice=[number,number,number,number];
 // End sections described as left, right, underside and top at each Z.
 function span(a:number,b:number,A:Slice,B:Slice,col:number){
  const c=new THREE.Color(col);
  for(const face of [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){
   const k=xyz.length/3;
   for(const n of face){
    const s=n<4?A:B,j=n%4;
    xyz.push(s[j===0||j===3?0:1],s[j<2?2:3],n<4?a:b);
    colors.push(c.r,c.g,c.b);
   }
   idx.push(k,k+1,k+2,k,k+2,k+3);
  }
 }
 function strip(a:number,b:number,section:(z:number)=>Slice,color:number){
  span(a,b,section(a),section(b),color);
 }
 function box(x:number,z:number,w:number,d:number,y:number,h:number,color:number){
  strip(z-d/2,z+d/2,()=>[x-w/2,x+w/2,y,y+h],color);
 }
 const steel=0x777e80,teal=0x17484a,rock=0xa7a39b;
 for(const t of [outbound,inbound]){
  const m=t.mouth,west=t===outbound;
  const zz=[m-24,...new Set([...stations.filter(z=>z>=m),...Array.from({length:Math.floor((643-m)/3)},(_,i)=>m+(i+1)*3)])].sort((a,b)=>a-b);
  const outer=(z:number)=>sides(t,z)[west?0:1];
  const y=(z:number)=>tramY(t,z);
  for(let i=1;i<zz.length;i++){
   const a=zz[i-1],b=zz[i],covered=b<=m;
   strip(a,b,z=>[...sides(t,z),y(z)-.32,y(z)-.012],covered?0x26282b:0x99948a);
   for(const off of [-.747,.747]){
    strip(a,b,z=>[axis(t,z)+off-.064,axis(t,z)+off+.064,y(z)-.014,y(z)+.002],0x383733);
    strip(a,b,z=>[axis(t,z)+off-.033,axis(t,z)+off+.033,y(z)+.002,y(z)+.016],steel);
   }
   strip(a,b,z=>[axis(t,z)-.012,axis(t,z)+.012,y(z)+5.18,y(z)+5.205],0x393632);
   strip(a,b,z=>[outer(z)-.177,outer(z)+.177,y(z)-.18,covered?-.18:.92],covered?0x28282a:i%2?rock:0xa29f98);
   if(covered){
    strip(a,b,z=>[...sides(t,z),-.39,-.18],0x242426);
    strip(a,b,z=>[sides(t,z)[west?1:0]-.087,sides(t,z)[west?1:0]+.087,-6,-.19],0x29292c);
    const [l,r]=sides(t,a);
    box((l+r)/2,a,r-l,.1,-6,5.8,0x08090a);
    continue;
   }
   strip(a,b,z=>[outer(z)-.19,outer(z)+.19,.92,.98],0xbdb7ac);
   strip(a,b,z=>[outer(z)-.038,outer(z)+.038,1.13,1.205],steel);
   if(i%2===0)box(outer(a),a,.064,.075,.96,.21,steel);
   for(const h of [.68,1.86,3.04,4.22]){
    if(y(b)+h>.88)continue;
    strip(a,b,z=>[outer(z)-.18,outer(z)+.18,y(z)+h,y(z)+h+.024],0x77736e);
   }
   if(west){
    const top=(z:number)=>z<=557.8?.94:Math.max(y(z),tramY(inbound,z))+.17;
    strip(a,b,z=>[split(z)-.102,split(z)+.102,Math.min(y(z),tramY(inbound,z))-.23,b<=557.8?.94:z<=557.8?y(z)+.17:top(z)],rock);
    if(b<=557.8){
     strip(a,b,z=>[split(z)-.035,split(z)+.035,1.12,1.19],steel);
     if(i%2===0)box(split(a),a,.061,.08,.94,.23,steel);
    }
    if(a>=557.8&&b<=593){
     for(const h of [.52,1])strip(a,b,z=>[split(z)-.026,split(z)+.026,y(z)+h,y(z)+h+.047],steel);
     box(split(a),a,.057,.062,y(a)+.16,.89,steel);
    }
   }
  }
  box(outer(642.8),642.8,.064,.075,.96,.21,steel);
  const [l,r]=sides(t,m);
  box((l+r)/2,m,r-l+.32,.51,-.43,1.41,rock);
  box((l+r)/2,m,r-l+.32,.56,.98,.08,0xbcb6ac);
  box((l+r)/2,m,r-l+.32,.08,1.16,.08,steel);
  for(const x of [l+.16,(l+r)/2,r-.16])box(x,m,.07,.07,1.05,.16,steel);
 }
 for(const z of [562,585,609,633]){
  const l=sides(outbound,z)[0],r=sides(inbound,z)[1];
  const h=Math.max(1.35,tramY(outbound,z)+5.65);
  for(const x of [l,r])box(x,z,.13,.14,.98,Math.max(.22,h-.78),teal);
  box((l+r)/2,z,r-l,.045,h,.044,0x393735);
  for(const t of [outbound,inbound]){
   const x=axis(t,z),y=tramY(t,z)+5.2;
   box(x,z,.024,.024,y,h-y,0x464748);
  }
 }
 const g=new THREE.BufferGeometry();g.setIndex(idx);
 g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84}));
 mesh.name='Spadina staggered portal';mesh.receiveShadow=true;return mesh;
}
