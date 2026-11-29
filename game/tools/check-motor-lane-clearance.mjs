// Run with node game/tools/check-motor-lane-clearance.mjs. No browser or WebGL.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import * as T from 'three';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const data = name => readFile(new URL('../public/'+name, import.meta.url), 'utf8').then(JSON.parse);
const [deck, world] = await Promise.all([data('road-mesh.json'), data('world.json')]);
const server = await createServer({root, configFile:false, server:{middlewareMode:true,ws:false,watch:null},
  optimizeDeps:{noDiscovery:true}});

// The reference faces come from the actual Float32 render buffers. Check every
// clipped paint triangle against a single supporting face, including seam pieces.
function clearance(name, paint, surfaces) {
  const cell=32, bins=new Map(), bounds=new T.Box3();
  for (const mesh of surfaces) {
    const geo=mesh.geometry, pos=geo.attributes.position, index=geo.index;
    const vertex=i=>new T.Vector3().fromBufferAttribute(pos,index ? index.getX(i) : i);
    for (let i=0; i<(index?.count ?? pos.count); i+=3) {
      const face=new T.Triangle(vertex(i),vertex(i+1),vertex(i+2));
      if (face.getNormal(new T.Vector3()).y<=0) continue;
      bounds.setFromPoints([face.a,face.b,face.c]);
      for(let z=Math.floor(bounds.min.z/cell);z<=Math.floor(bounds.max.z/cell);z++)
        for(let x=Math.floor(bounds.min.x/cell);x<=Math.floor(bounds.max.x/cell);x++) {
          const key=x+','+z;
          if (!bins.has(key)) bins.set(key,[]);
          bins.get(key).push(face);
        }
    }
  }
  const pos=paint.geometry.attributes.position, center=new T.Vector3(), closest=new T.Vector3();
  const floor=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
  let maxError=0;
  for(let i=0;i<pos.count;i+=3) {
    for(let j=0;j<3;j++) {
      floor[j].fromBufferAttribute(pos,i+j);
      floor[j].y-=.006;
    }
    center.copy(floor[0]).add(floor[1]).add(floor[2]).divideScalar(3);
    const nearby=bins.get(Math.floor(center.x/cell)+','+Math.floor(center.z/cell)) ?? [];
    let best=Infinity;
    for(const face of nearby) {
      const error=Math.max(...floor.map(p=>face.closestPointToPoint(p,closest).distanceTo(p)));
      best=Math.min(best,error);
    }
    assert(best<.00020,`${name}: triangle ${i/3} at ${center.x},${center.z}, clearance error ${best} m`);
    maxError=Math.max(maxError,best);
  }
  assert(pos.count>0);
  console.log(name, pos.count/3, 'paint triangles, max support error', maxError.toFixed(6), 'm');
}

try {
  const [{buildRoads},{activeMotorLanes},{findZFights}]=await Promise.all([
    '/src/fp/roads.ts','/src/world/motorLanePaint.ts','/src/fp/kit/zfight.ts',
  ].map(path=>server.ssrLoadModule(path)));
  const ground=new T.Group(), mapped=new T.MeshBasicMaterial({map:new T.Texture()});
  for(const t of deck.tiles) {
    const tile=new T.Mesh(new T.BufferGeometry(),mapped);
    tile.position.set(t.x0+t.w/2,0,t.z0+t.h/2);
    ground.add(tile);
  }
  ground.userData.motorLanes=activeMotorLanes(world.roads);
  const {group}=buildRoads(deck,ground);
  const hits=findZFights(group,{box:new T.Box3(new T.Vector3(629,0,781),new T.Vector3(680,51,827)),minArea:.02});
  const paintHits=hits.filter(h=>[h.a,h.b].some(s=>s.startsWith('Motor lane paint')) &&
    [h.a,h.b].some(s=>s.startsWith('Road deck')));
  assert.deepEqual(paintHits,[], 'Fisher bounds, motor paint against the road deck');
  const paint=group.children.find(m=>m.name==='Motor lane paint');
  clearance('Campus',paint,group.children.filter(m=>m.name.startsWith('Road deck')));
  const bridge=group.getObjectByName('Queen’s Park Crescent West over Wellesley Street West');
  const upper=bridge.getObjectByName('Motor lane paint');
  clearance('Wellesley overpass',upper,bridge.children.filter(m=>m.isMesh && m!==upper));
} finally {
  await server.close();
}
