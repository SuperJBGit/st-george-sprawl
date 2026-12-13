import * as THREE from 'three';
import { ASPHALT } from '../world/palette';

// Toronto 2024 and 2025, Spadina at Sussex. Terminate at the two existing
// open curb ends. Column 3 is an estimated reveal, using the baked low lip
// at both ladder axes and retaining the low ends of the generic curb.
const stations = [
  [397.311,672.186,.004], [397.36,671.10,.004], [397.48,670.10,.004],
  [397.56,669.55,.004], [397.68,668.95,.004], [397.86,668.36,.045],
  [398.10,667.79,.068], [398.42,667.20,.042], [398.83,666.61,.004],
  [399.35,666.04,.004], [399.94,665.54,.004], [400.61,665.08,.004],
  [401.08,664.75,.004], [401.45,664.407,.004],
];

export function sussexEastLanding(){
  const xyz:number[]=[], colours:number[]=[], indices:number[]=[];
  const road=new THREE.Color(ASPHALT), cap=new THREE.Color(0xc8c3b8);
  const slab=new THREE.Color(0xbab4a8), joint=new THREE.Color(0x88847e);
  function point(x:number,y:number,z:number,c:THREE.Color){
    colours.push(c.r,c.g,c.b);
    return xyz.push(x,y,z)/3-1;
  }
  const apex=point(397.39,.026,664.37,road);
  let prev=0,toe=0;
  for(const [i,[x,z,reveal]] of stations.entries()){
    const p=stations[Math.max(0,i-1)], q=stations[Math.min(stations.length-1,i+1)];
    const len=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const u=i===0 ? 1 : i===stations.length-1 ? 0 : (p[1]-q[1])/len;
    const v=i===0 ? 0 : i===stations.length-1 ? 1 : (q[0]-p[0])/len;
    const at=(d:number,h:number,c:THREE.Color)=>point(x+d*u,h,z+d*v,c);
    const t=at(0,.025,road);
    if(i)indices.push(apex,toe,t);
    toe=t;
    const y=.025+reveal;
    const depth=.212+1.42*Math.min(1,i/2,(stations.length-1-i)/5);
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
