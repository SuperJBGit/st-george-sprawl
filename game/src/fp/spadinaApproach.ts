import { overhead } from './streetcarOverhead';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { traceStreetcarTrack } from './streetcars';
import { painted } from './light-fixtures';
import type { World } from '../world/types';
import type { Street } from './streetscape';

type Point = {x:number; z:number};
const firstZ = 1296.4, lastZ = 1405.5;

// Both mapped main tracks are monotone here. Split at every OSM vertex, including
// the two diverging curves. Keep College switchwork on the original ground tile.
function trackAt(points: Point[], z: number) {
  for (let i=1; i<points.length; i++) {
    const a=points[i-1], b=points[i];
    if (Math.min(a.z,b.z)<=z && Math.max(a.z,b.z)>=z && a.z!==b.z)
      return a.x + (z-a.z)*(b.x-a.x)/(b.z-a.z);
  }
  throw Error('Missing Spadina track at '+z);
}

function trackSlab(lines: Point[][], ground: (x:number,z:number)=>number) {
  const pos:number[]=[], uv:number[]=[], ix:number[]=[];
  for (const line of lines) {
    const cuts=new Set([firstZ,lastZ]);
    for (const p of line) if (p.z>firstZ && p.z<lastZ) cuts.add(p.z);
    for (let z=Math.ceil(firstZ); z<lastZ; z+=2) cuts.add(z);
    const zs=[...cuts].sort((a,b)=>a-b); let length=0;
    zs.forEach((z,i)=>{
      const x=trackAt(line,z), next=zs[Math.min(i+1,zs.length-1)], prev=zs[Math.max(i-1,0)];
      const dx=trackAt(line,next)-trackAt(line,prev),dz=next-prev,len=Math.hypot(dx,dz);
      if(i) length+=Math.hypot(x-trackAt(line,zs[i-1]),z-zs[i-1]);
      const base=pos.length/3;
      for(const side of [-1,1]){
        const u=1.48*side,px=x+u*dz/len,pz=z-u*dx/len;
        pos.push(px,ground(px,pz)+.008,pz); uv.push(u,length);
      }
      if(i)ix.push(base-2,base,base-1,base-1,base,base+1);
    });
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(ix); geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({color:0xd1c6b4,roughness:.9});
  mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 railUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrailUV=uv;');
    s.fragmentShader=`
      varying vec2 railUV;
      // Integrate the physical strip across one screen pixel, including at glancing angles.
      float band(float d,float width,float px){
        return clamp((width*.5+px*.5-abs(d))/px,0.,min(1.,width/px));
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float px=max(fwidth(railUV.x),.0002), along=max(fwidth(railUV.y),.0002);
      float edge=abs(railUV.x)-.7475;
      float joint=abs(mod(railUV.y+1.6,3.2)-1.6);
      diffuseColor.rgb *= 1.0-.25*band(joint,.018,along);
      // Gauge faces are 1495 mm apart. The running surface is outside that gauge.
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.043,.036,.032),band(edge+.015,.078,px));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.29,.29),band(edge-.041,.064,px));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.54,.53),band(edge-.017,.017,px));
    `);
  };
  const mesh=new THREE.Mesh(geo,mat);mesh.name='Spadina embedded rail';mesh.receiveShadow=true;return mesh;
}

// Measured pits in the 2025 aerial. A crown is added only for a visible planting.
// Coordinates refer to pit centres. Crown height and the planting under the foliage are estimates.
const pits: [number,number,number][]=[
  [382.1,1331.0,0],[382.1,1334.1,0],[382.1,1337.1,0],[382.1,1339.4,3.9],
  [382.1,1343.1,0],[382.1,1345.9,5.2],[382.1,1348.9,0],[382.1,1352.0,0],
  [382.1,1355.5,5.0],[382.1,1361.1,0],[382.1,1363.8,0],
  [389.3,1329.0,3.8],[389.6,1332.6,3.4],[389.6,1336.7,3.1],[389.7,1342.0,3.6],
  [389.7,1346.2,4.5],[389.7,1352.5,5.5],[389.7,1357.3,4.7],[389.7,1362.2,4.1],[389.7,1366.0,3.1],
];

function raisedStrip(x0:number,x1:number,z0:number,z1:number,height:number){
  const x=(x0+x1)/2,z=(z0+z1)/2;
  return new THREE.BoxGeometry(x1-x0,height,z1-z0).translate(x,height/2,z);
}

export function buildSpadinaApproach(world:World,street:Street,fixtures:THREE.Group,ground:(x:number,z:number)=>number) {
  const group=new THREE.Group();group.name='Spadina College to Crescent';
  const tracks=(['Spadina northbound','Spadina southbound'] as const).map(d=>traceStreetcarTrack(world,d).points);
  group.add(trackSlab(tracks,ground));
  const furniture:[THREE.BufferGeometry,number][]=[
    [raisedStrip(381.0,383.0,1327.0,1365.2,.13),0xc5bcb0],
    [raisedStrip(389.10,391.25,1327.0,1397.0,.13),0xc5bcb0],
  ];
  for(const [x,z] of pits)furniture.push([new THREE.BoxGeometry(1.02,.009,1.04).translate(x,.135,z),0x635e50]);
  const pose=new THREE.Object3D();
  const planted=pits.filter(p=>p[2]>0 && !street.trees.some(t=>Math.hypot(t[0]-p[0],t[1]-p[1])<1.4));
  for(const name of ['Campus limbs 0','Campus leaf sprays 0']){
    const tpl=fixtures.getObjectByName(name) as THREE.InstancedMesh|undefined;
    if(!tpl)continue;
    let geometry=tpl.geometry;
    if(name==='Campus limbs 0'){
      const twigs=[new THREE.CylinderGeometry(.023,.082,5.8,6).translate(0,2.9,0)];
      for(let i=0;i<8;i++){
        const a=i*2.4,r=2.5-i*.18;
        const start=new THREE.Vector3(0,2.7+i*.32,0);
        const end=new THREE.Vector3(Math.cos(a)*r,4.6+i*.33,Math.sin(a)*r);
        const axis=end.clone().sub(start), mid=start.clone().lerp(end,.5);
        const twig=new THREE.CylinderGeometry(.012,.041,axis.length(),4);
        twig.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize()));
        twigs.push(twig.translate(mid.x,mid.y,mid.z));
      }
      geometry=mergeGeometries(twigs)!;
    }
    const m=new THREE.InstancedMesh(geometry,tpl.material,planted.length);
    planted.forEach(([x,z,height],i)=>{
      pose.position.set(x,.135,z);pose.rotation.y=z*1.1;pose.scale.set(height/11,height/8,height/11);
      pose.updateMatrix();m.setMatrixAt(i,pose.matrix);
    });
    m.name='Spadina median '+name;m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=tpl.customDepthMaterial;group.add(m);
  }
  const paving=new THREE.Mesh(painted(furniture),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}));
  paving.receiveShadow=true;paving.name='Spadina paving, pits and pole bases';group.add(paving);
  group.add(overhead(world,ground));
  return group;
}
