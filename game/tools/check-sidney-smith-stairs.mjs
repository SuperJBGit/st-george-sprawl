import { fileURLToPath } from 'node:url';
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const vite = await createServer({root, configFile:false, server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try {
  const { default: model } = await vite.ssrLoadModule('/src/fp/buildings/sidney-smith-hall.model.ts');
  const { Kit } = await vite.ssrLoadModule('/src/fp/kit/kit.ts');
  const material = new MeshBasicMaterial();
  const kit = new Kit({get:() => ({mat:material,tile:1})});
  model.build(kit);
  const group = kit.finish();
  group.updateMatrixWorld(true);
  const ray = new Raycaster();
  function cast(origin, direction, far) {
    ray.set(new Vector3(...origin), new Vector3(...direction));
    ray.far = far;
    return ray.intersectObjects(group.children, false)[0];
  }
  for (const [label, x, y, z, dz] of [
    ['St. George south landing',669,1.35,1019.70,-1],['St. George south steps',677,.55,1019.70,-1],
    ['St. George north landing',669,1.35,960.70,1],['St. George north steps',677,.55,960.70,1],
    ['Huron south deck',589,1.35,1022.2,-1],['Huron north deck',589,1.35,971.7,1],
  ]) {
    const hit=cast([x,y,z],[0,0,dz],2);
    console.log(label,hit?'closed':'OPEN');
    if (!hit) process.exitCode=1;
  }
  if (!process.argv.includes('--shell-only')) {
    const { sidneySmithWalkingHeight } = await vite.ssrLoadModule('/src/fp/sidneySmithStairs.ts');
    let samples=0;
    for (const z of [965.9,1003.2,1018.3]) {
      let previous=0;
      for (let x=681.33; x>=666; x-=.071) {
        const height=sidneySmithWalkingHeight(x,z);
        if (height===undefined) continue;
        const hit=cast([x,2.05,z],[0,-1,0],2.1);
        if (!hit || Math.abs(hit.point.y-height)>.003 || height+.001<previous) throw Error('Tread mismatch at '+[x,z]);
        previous=height; samples++;
      }
      if (Math.abs(previous-1.92)>.001) throw Error('Could not reach top landing at '+z);
    }
    if (sidneySmithWalkingHeight(683,1003)!==undefined || sidneySmithWalkingHeight(667,1020)!==undefined)
      throw Error('Stair height leaks onto the street or beyond the south end');
    console.log(samples+' walking-height samples matched the mesh.');
  }
} finally { await vite.close(); }
