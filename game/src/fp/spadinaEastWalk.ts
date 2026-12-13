import * as THREE from 'three';
import { ASPHALT } from '../world/palette';
import type { RoadMeshData } from './roads';

// Toronto 2025, north corner of Glen Morris. Snap tangents to the baked
// road, preserving its centreline, crossing opening and adjacent curbs.
const west = 397.49 - 6.8 * .19 / 73.805;
const east = 404.38;
const south = 746.826 + 2 * .103 / 19.16;
export function cornerTiles(tiles: RoadMeshData['tiles']) {
  return tiles.map(tile => tile.x0 !== 0 || tile.z0 !== 425 ? tile : {
    ...tile, curbs: tile.curbs.map(run => {
      if (run.at(-2) === 397.58 && run.at(-1) === 746.8)
        return [...run.slice(0,-4), west,740];
      if (run[0] === 402.38 && run[1] === 746.826)
        return [east,south,...run.slice(2)];
      return run;
    }),
  });
}

export function cornerEnd(x:number,z:number) {
  return (x===west && z===740) || (x===east && z===south);
}

export function eastWalk() {
  const xyz:number[]=[], colours:number[]=[], indices:number[]=[];
  const road=new THREE.Color(ASPHALT), cap=new THREE.Color(0xc8c3b8);
  const slab=new THREE.Color(0xbab4a8), joint=new THREE.Color(0x88847e);
  function point(x:number,y:number,z:number,c:THREE.Color) {
    colours.push(c.r,c.g,c.b);
    return xyz.push(x,y,z)/3-1;
  }
  // Lap the baked deck by 30 mm at the old vertex to close the raster seam.
  const apex=point(397.46,.026,746.83,road);
  // Angles run south then east. Taper the estimated 150 mm reveal to
  // 4 mm across the existing opening. Feather the back into the city walk.
  const n=72;
  let prev=0, toe=0;
  for(let i=0;i<=n;i++){
    const a=i*Math.PI/(2*n), u=Math.cos(a), v=Math.sin(a);
    const x=east-(east-west)*u, z=740+(south-740)*v;
    const rise=.146*Math.min(1,Math.max(0,(26-i)/10,(i-58)/10));
    const y=.029+rise;
    const at=(d:number,h:number,c:THREE.Color)=>point(x+d*u,h,z-d*v,c);
    const t=at(0,.025,road);
    if(i) indices.push(apex,t,toe);
    toe=t;
    const edge=Math.min(1,i/10,(n-i)/10);
    const depth=.212+1.68*edge;
    const row=at(0,.025,cap);
    at(.024,y-Math.min(.018,(y-.025)*.45),cap);
    at(.046,y,cap);
    at(.19,y-.002,cap);
    at(.20,y-.004,joint);
    at(.208,y-.002,slab);
    at(depth,.014,slab);
    if(i) for(let j=0;j<6;j++){
      const b=prev+j,c=row+j;
      indices.push(b,c,b+1,c,c+1,b+1);
    }
    prev=row;
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();
  return g;
}
