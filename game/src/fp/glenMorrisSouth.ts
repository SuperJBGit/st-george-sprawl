import * as THREE from 'three';
import { ASPHALT } from '../world/palette';
import type { RoadMeshData } from './roads';

// Glen Morris south edge. Toronto 2024 ortho and the outer City walk
// (404.49,755.60), (399.60,757.64), (397.95,760.02).
const west = 397.491 - .145 * 8.1 / 76.521;
const east = 408.5, north = 754.426 + (east-402.38)*.121/22.62;
export function southTiles(tiles:RoadMeshData['tiles']) {
  return tiles.map(t=>t.x0!==0 || t.z0!==425 ? t : {
    ...t, curbs:t.curbs.map(run=>{
      if(run[0]===397.58 && run[1]===754.4)
        return [west,762.5,...run.slice(4)];
      if(run.at(-2)===402.38 && run.at(-1)===754.426)
        return [...run.slice(0,-2),east,north];
      return run;
    })
  });
}
export function southEnd(x:number,z:number) {
  return (x===west && z===762.5) || (x===east && z===north);
}

export function southWalk(){
  const xyz:number[]=[], colours:number[]=[], indices:number[]=[];
  const road=new THREE.Color(ASPHALT), cap=new THREE.Color(0xc8c3b8);
  const slab=new THREE.Color(0xbab4a8), joint=new THREE.Color(0x88847e);
  function point(x:number,y:number,z:number,c:THREE.Color) {
    colours.push(c.r,c.g,c.b);
    return xyz.push(x,y,z)/3-1;
  }
  const apex=point(397.46,.026,754.37,road);
  // Quarter arc just outside the sidewalk, then ease into the baked street.
  const arc=64, n=88;
  const line=Array.from({length:n+1},(_,i)=>{
    if(i<=arc){
      const a=i*Math.PI/(2*arc);
      return [404.49-(404.49-west)*Math.cos(a),762.5-7.15*Math.sin(a)];
    }
    const t=(i-arc)/(n-arc);
    return [404.49+(east-404.49)*t,755.35+(north-755.35)*t*t*(3-2*t)];
  });
  const s=[0];
  for(let i=1;i<=n;i++)s.push(s[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));
  // Reuse the baked opening X limits and road builder's curb profile.
  // No surveyed slope or tactile panel is inferred from the image.
  const left=Math.max(1.5,s[line.findIndex(p=>p[0]>=397.58)]), right=s[line.findIndex(p=>p[0]>=402.38)];
  let prev=0,toe=0;
  for(let i=0;i<=n;i++){
    const [x,z]=line[i],p=line[Math.max(0,i-1)],q=line[Math.min(n,i+1)];
    const len=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const u=(p[1]-q[1])/len, v=(q[0]-p[0])/len;
    const at=(d:number,h:number,c:THREE.Color)=>point(x+d*u,h,z+d*v,c);
    const t=at(0,.025,road);
    if(i)indices.push(apex,toe,t);
    toe=t;
    const reveal=.004+.146*Math.min(1,Math.max(0,left-s[i],s[i]-right)/1.5);
    const y=.025+reveal;
    const depth=.212+1.55*Math.min(1,s[i]/1.6,(s[n]-s[i])/2);
    const row=at(0,.025,cap);
    at(.024,y-Math.min(.018,reveal*.45),cap);
    at(.046,y,cap);
    at(.19,y-.002,cap);
    at(.20,y-.004,joint);
    at(.208,y-.002,slab);
    at(depth,.014,slab);
    if(i)for(let j=0;j<6;j++){
      const b=prev+j,c=row+j;
      indices.push(b,b+1,c,c,b+1,c+1);
    }
    prev=row;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();
  return g;
}
