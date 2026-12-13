import * as THREE from 'three';
import { ASPHALT } from '../world/palette';
import { buildCrossingPaint } from './collegeCrossings';
import { cutParkingGround } from './cutParkingGround';
import type { RoadMeshData } from './roads';

// Columns are game X and the north/south gutter Z traced on the 2025 orthophoto.
// The outermost profiles stop within the original baked curb gaps.
const stations = [
  [366.17,657.50,664.99], [366.65,657.38,665.15], [367.15,657.20,665.34],
  [367.65,657.01,665.57], [368.55,656.65,665.98], [369.50,656.16,666.50],
  [370.15,655.75,666.96], [370.95,655.12,667.58],
];
const west=stations[0][0], east=stations[stations.length-1][0];

// Join the visible west flank of the south landing to the original curb.
// Columns carry X, gutter Z, and the fraction of the rise remaining. The
// western profile reproduces the baked 200 mm curb and its ground tie.
// The eastern profile is the released landing's first row, vertex for vertex.
function appendSouthWestTie(roads: THREE.Group, deck: THREE.Object3D, positions: number[],
    colours: number[], indices: number[], asphalt: THREE.Color, concrete: THREE.Color) {
  const start=364.16, end=west, inner=663.90;
  const cut: [number,number][]=[[start,inner],[end,inner],[end,665.26],[start,665.26]];
  const curb=roads.getObjectByName('Curbs');
  if(curb) cutParkingGround(curb,[cut]);
  cutParkingGround(deck,[cut]);
  const stations=[
    [start,664.2772,1], [364.35,664.279,.995], [364.70,664.35,.88], [365.22,664.52,.59],
    [365.75,664.78,.25], [end,664.99,0],
  ];
  const native=new THREE.Color(0xb7b4aa);
  const blend=Array<number>(positions.length).fill(0);
  const curbV=[0,0,.35,.42,.84,1.02,1.20];
  let previous:number[][]|undefined;
  for(const [x,z,remaining] of stations){
    const u=(x-start)/(end-start);
    const mix=(a:number,b:number)=>THREE.MathUtils.lerp(a,b,u);
    const height=.029+.146*remaining;
    const row=[[x,mix(.03268,.03279),inner],[x,.025,z],
      [x,height-.018*remaining,z+mix(.024,.035)],
      [x,height-.001*(1-remaining),z+mix(.046,.0364)],
      [x,height-.002*remaining-.001*(1-remaining),z+mix(.200,.1248)],
      [x,mix(.0865,.028),z+mix(.204,.1768)],
      [x,.014*u,z+mix(.208,.26)]];
    if(previous){
      const tint=native.clone().lerp(concrete,u);
      for(let j=0;j+1<row.length;j++){
        const base=positions.length/3, colour=j===0?asphalt:tint;
        for(const [v,k] of [[previous[j],j],[previous[j+1],j+1],[row[j+1],j+1],[row[j],j]] as const){
          positions.push(...v);colours.push(colour.r,colour.g,colour.b);
          // Same repeat, station origin and cap coordinates as the retained curb.
          blend.push((366.166-v[0])/3.6,curbV[k],j===0?0:(end-v[0])/(end-start));
        }
        indices.push(base,base+1,base+2,base,base+2,base+3);
      }
    }
    previous=row;
  }
  return blend;
}

export function buildSussexWestLandings(roads: THREE.Group, terrain: THREE.Group, data: RoadMeshData) {
  const tile=data.tiles.find(t=>t.x0<=west && t.x0+t.w>=east && t.z0<=652 && t.z0+t.h>=670);
  if (!tile) return [];
  const paint=terrain.getObjectByName('Pedestrian crossing paint');
  const geometry: THREE.BufferGeometry[]=[];
  const asphalt=new THREE.Color(ASPHALT), concrete=new THREE.Color(0xc1b9ac);
  const inset=new THREE.Color(0xa48674);
  for (const north of [true,false]) {
    const dir=north?-1:1, inner=north?657.95:663.90;
    const outer=north?654.9:667.8;
    const cut: [number,number][]= [[west,inner],[east,inner],[east,outer],[west,outer]];
    // Only these two edge strips are regraded. The original centre and its paint
    // remain the reference for the seam heights and strip spacing.
    const deck=roads.getObjectByName(`Road deck ${tile.x0}, ${tile.z0}`);
    if (!deck) continue;
    cutParkingGround(deck,[cut]);
    if(paint) cutParkingGround(paint,[cut]);
    const positions:number[]=[], colours:number[]=[], indices:number[]=[];
    const deckPositions:number[]=[], deckIndices:number[]=[];
    let previous:number[][]|undefined;
    for (const [i,[x,northZ,southZ]] of stations.entries()) {
      const z=north?northZ:southZ, end=i===0||i===stations.length-1;
      const distance=Math.abs(x-368.55);
      const reveal=.004+(north?.078:.086)*THREE.MathUtils.smoothstep(distance,1.02,1.98);
      const top=end?.029:.025+reveal;
      const head=end?.028:Math.max(top-.001,north?.100:.106);
      const depth=end?.26:north?1.75:1.85;
      const innerY=THREE.MathUtils.lerp(north?.05087:.03279,north?.05060:.03306,(x-west)/(east-west));
      const row=[[x,innerY,inner],[x,.025,z],[x,top,z+dir*.035],
        [x,top-.001,z+dir*depth*.14],[x,head,z+dir*depth*.48],
        [x,head,z+dir*depth*.68],[x,.014,z+dir*depth]];
      deckPositions.push(...row[0],...row[1]);
      if(previous){
        const d=(i-1)*2;
        if(north)deckIndices.push(d,d+2,d+3,d,d+3,d+1);
        else deckIndices.push(d,d+1,d+3,d,d+3,d+2);
        for(let j=0;j<row.length-1;j++){
          const colour=j===0?asphalt:north && j===3 && !end && i>1?inset:concrete;
          const base=positions.length/3;
          const quad=north?[previous[j],row[j],row[j+1],previous[j+1]]:
            [previous[j],previous[j+1],row[j+1],row[j]];
          for(const point of quad){positions.push(...point);colours.push(colour.r,colour.g,colour.b);}
          indices.push(base,base+1,base+2,base,base+2,base+3);
        }
      }
      previous=row;
    }
    const tieBlend=north?undefined:appendSouthWestTie(roads,deck,positions,colours,indices,asphalt,concrete);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
    geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingBox();
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96});
    if(tieBlend){
      const curbs=roads.getObjectByName('Curbs') as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
      geo.setAttribute('tieGrain',new THREE.Float32BufferAttribute(tieBlend,3));
      material.onBeforeCompile=shader=>{
        shader.uniforms.curbGrain={value:curbs.material.map};
        shader.vertexShader='attribute vec3 tieGrain; varying vec3 grainAt;\n'+shader.vertexShader
          .replace('#include <begin_vertex>','#include <begin_vertex>\ngrainAt=tieGrain;');
        shader.fragmentShader='uniform sampler2D curbGrain; varying vec3 grainAt;\n'+shader.fragmentShader
          .replace('#include <color_fragment>','#include <color_fragment>\nif(grainAt.z>0.) diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(curbGrain,grainAt.xy).rgb,grainAt.z);');
      };
    }
    const mesh=new THREE.Mesh(geo,material);
    mesh.name='Sussex west crossing '+(north?'north':'south')+' landing';
    mesh.receiveShadow=true;roads.add(mesh);geometry.push(geo);
    const stripTile={...tile,xyz:deckPositions,indices:deckIndices,curbs:[]};
    const localDeck={...data,tiles:[stripTile]};
    const crossing: [number,number,number,number]=[368.56,660.49,3.14,7.6];
    const tips=buildCrossingPaint([crossing],localDeck);
    const extended=buildCrossingPaint([[368.56,660.49,3.14,18]],localDeck);
    if(tips && extended){
      // Keep the existing ladder rungs. Only the two long side lines continue
      // from the old paint limit to the photographed kerb, on the new deck.
      const [cx,cz,heading]=crossing, cs=Math.cos(heading), sn=Math.sin(heading);
      const local=(u:number,v:number):[number,number]=>[cx+u*cs-v*sn,cz+u*sn+v*cs];
      cutParkingGround(extended,[[local(-3,-3.5),local(3,-3.5),local(3,3.5),local(-3,3.5)]]);
      const attr=extended.geometry.getAttribute('position'),index=extended.geometry.index;
      const xyz=Array.from(tips.geometry.getAttribute('position').array);
      for(let i=0;index && i<index.count;i+=3){
        const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)];
        if(tri.every(k=>Math.abs((attr.getX(k)-cx)*cs+(attr.getZ(k)-cz)*sn)>1.70)){
          for(const k of tri)xyz.push(attr.getX(k),attr.getY(k),attr.getZ(k));
        }
      }
      tips.geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      tips.geometry.deleteAttribute('normal');tips.geometry.computeVertexNormals();
      extended.geometry.dispose();extended.material.dispose();
    }
    if(tips){tips.name='Sussex west crossing '+(north?'north':'south')+' paint';roads.add(tips);}
  }
  return geometry;
}
