import * as THREE from 'three';
import { ASPHALT } from '../world/palette';
import { buildCrossingPaint } from './collegeCrossings';
import { cutParkingGround } from './cutParkingGround';
import type { RoadMeshData } from './roads';

export const cornerCut = [[686.8,1217.8],[699.3,1217.8],[699.3,1233.8],[686.8,1233.8]] as const;

// The 2025 City imagery establishes the radius. The two ends tie to the
// baked deck and curb. Columns are toe X/Z, outer road X/Z and its baked height.
const sections = [
  [698.23,1217.8,699.3,1217.8,.04679],
  [697.72,1219.75,699.3,1219.75,.04695],
  [697.48,1220.91,699.3,1220.91,.04705],
  [697.52,1222.52,699.3,1222.52,.04719],
  [697.50,1223.61,699.3,1223.61,.04728],
  [697.38,1224.81,699.3,1224.81,.04739],
  [697.18,1226.00,699.3,1226.25,.04834],
  [696.72,1227.32,699.3,1228.42,.05004],
  [696.12,1228.39,699.3,1230.62,.05176],
  [695.38,1229.41,699.3,1233.8,.06731],
  [694.37,1230.36,696.40,1233.8,.06675],
  [693.27,1231.13,694.32,1233.8,.06633],
  [692.07,1231.73,692.50,1233.8,.06598],
  [690.82,1232.25,690.82,1233.8,.06627],
  [689.63,1232.56,689.63,1233.8,.06767],
  [688.63,1232.19,688.63,1233.8,.06885],
  [686.80,1231.542,686.80,1233.8,.07101],
];

export function buildUrsulaCorner(roads: THREE.Group, terrain: THREE.Group, data: RoadMeshData) {
  const tile=data.tiles.find(t=>t.x0<=686.8 && t.x0+t.w>=699.3 && t.z0<=1217.8 && t.z0+t.h>=1233.8);
  if (!tile) return [];
  const oldPaint=terrain.getObjectByName('Pedestrian crossing paint');
  if (oldPaint) cutParkingGround(oldPaint,[cornerCut]);
  cutParkingGround(roads,[cornerCut]);

  const roadXYZ:number[]=[], roadUV:number[]=[], roadIndex:number[]=[];
  const slabXYZ:number[]=[], slabUV:number[]=[], slabIndex:number[]=[];
  // The back of each landing feathers into the retained City sidewalk mesh.
  // Exact curb heights and flare widths have no surveyed elevations here.
  let chain=0;
  for (let i=0;i<sections.length;i++) {
    const [x,z,outerX,outerZ,outerY]=sections[i];
    const prev=sections[Math.max(0,i-1)], next=sections[Math.min(i+1,sections.length-1)];
    const dx=next[0]-prev[0], dz=next[1]-prev[1], length=Math.hypot(dx,dz);
    const nx=i===0?-1:i===sections.length-1?0:-dz/length;
    const nz=i===0?0:i===sections.length-1?-1:dx/length;
    if (i) chain+=Math.hypot(x-prev[0],z-prev[1]);
    const atEnd=i===0 || i===sections.length-1;
    const tie=Math.min(1,Math.hypot(x-sections[0][0],z-1217.8)/2.2,Math.hypot(x-686.8,z-1231.542)/2.2);
    const fromCut=Math.min(Math.hypot(x-697.38,z-1224.81),Math.hypot(x-691.3,z-1232.0));
    const fullCurb=THREE.MathUtils.smoothstep(fromCut,.95,2.55);
    const top=.025+.004+fullCurb*(.115+.031*(1-tie));
    const backDepth=.208+tie*1.55;
    for (const [offset,y] of [[0,.025],[.026,top-.002],[.046,top],[.20,top-.002],
                              [.202+tie*1.00,top-.002+tie*(1-fullCurb)*.069],[backDepth,atEnd?0:.014]]) {
      slabXYZ.push(x+nx*offset,y,z+nz*offset);
      slabUV.push(chain/1.55,offset/1.55);
    }
    roadXYZ.push(x,.025,z,outerX,outerY,outerZ);
    roadUV.push(x,z,outerX,outerZ);
    if (!i) continue;
    const a=(i-1)*2;
    roadIndex.push(a,a+2,a+3,a,a+3,a+1);
    for (let j=0;j<5;j++) {
      const b=(i-1)*6+j;
      slabIndex.push(b,b+1,b+7,b,b+7,b+6);
    }
  }
  function mesh(xyz:number[],uv:number[],index:number[],material:THREE.Material | THREE.Material[],name:string) {
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingBox();
    const m=new THREE.Mesh(geo,material);m.name=name;m.receiveShadow=true;roads.add(m);return geo;
  }
  const deck=mesh(roadXYZ,roadUV,roadIndex,new THREE.MeshStandardMaterial({color:ASPHALT,roughness:.94}),'Ursula Franklin NW gutter');
  const slabMaterial=new THREE.MeshStandardMaterial({color:0xc3beb3,roughness:.96});
  // One repeat per slab. Pixel filtering retains the thin transverse joint at walking height.
  const pixels=new Uint8Array(64*64*4);
  for(let i=0;i<64*64;i++){
    const v= i%64===0 ? 212 : 245+((Math.imul(i+17,2654435761)>>>27)%10);
    pixels.set([v,v,v,255],i*4);
  }
  const map=new THREE.DataTexture(pixels,64,64);
  map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;
  map.magFilter=THREE.LinearFilter;map.minFilter=THREE.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;slabMaterial.map=map;
  const slab=mesh(slabXYZ,slabUV,slabIndex,slabMaterial,'Ursula Franklin NW curb and landings');

  // Reproject the two existing parallel-line crossings onto the new deck alone.
  const patch={...tile,xyz:roadXYZ,indices:roadIndex,curbs:[]};
  const paint=buildCrossingPaint([[691.22,1235.58,.02,14],[701.99,1225.13,1.59,14]],
    {...data,tiles:[patch]});
  if(paint){paint.name='Ursula Franklin NW crossing ends';roads.add(paint);}
  return [deck,slab];
}
