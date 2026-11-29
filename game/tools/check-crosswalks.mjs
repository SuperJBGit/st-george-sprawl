// Verify omitted unmarked nodes, accepted paint patterns and height above the crowned road deck.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import * as T from 'three';

const root = fileURLToPath(new URL('../', import.meta.url));
const load = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const [street, deck, markings] = await Promise.all([
  load('../public/street.json'), load('../public/road-mesh.json'), load('../src/fp/crossing-markings.data.json'),
]);
const server = await createServer({root, configFile:false, server:{middlewareMode:true,ws:false,watch:null}, optimizeDeps:{noDiscovery:true}});
try {
  const {buildCrossingPaint} = await server.ssrLoadModule('/src/fp/collegeCrossings.ts');
  const pat = new Map(markings.map(([x,z,,kind]) => [x+','+z,kind]));
  const unpainted = new Set(['unmarked','unspecified','surface']);
  const omitted = street.crossings.filter(([x,z]) => unpainted.has(pat.get(x+','+z)));
  if (buildCrossingPaint(omitted,deck)) throw Error('Found paint on an omitted crossing');
  const paint = buildCrossingPaint(street.crossings,deck);
  const material = new T.MeshBasicMaterial({side:T.DoubleSide});
  const targets = deck.tiles.map(tile => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(tile.xyz,3));
    g.setIndex(tile.indices);
    return new T.Mesh(g,material);
  });
  const attr = paint.geometry.attributes.position;
  const triangles = attr.count/3, step = Math.max(1,Math.floor(triangles/600));
  const ray = new T.Raycaster(), origin = new T.Vector3(), down = new T.Vector3(0,-1,0);
  let checked = 0, maxError = 0;
  for (let i=0;i<attr.count;i+=step*3) {
    const x=(attr.getX(i)+attr.getX(i+1)+attr.getX(i+2))/3;
    const y=(attr.getY(i)+attr.getY(i+1)+attr.getY(i+2))/3;
    const z=(attr.getZ(i)+attr.getZ(i+1)+attr.getZ(i+2))/3;
    ray.set(origin.set(x,5,z),down);
    const hit=ray.intersectObjects(targets,false)[0];
    if (!hit) throw Error('Stripe outside the road deck at '+[x,z]);
    maxError=Math.max(maxError,Math.abs(y-hit.point.y-.002));checked++;
  }
  if(maxError>.0006 || checked<100 || !paint.userData.drawn.ladder || !paint.userData.drawn.lines) throw Error('Crossing projection or styles failed');
  console.log({patterns:paint.userData.drawn, omitted:omitted.length, triangles, checked, maxErrorMetres:maxError});
} finally { await server.close(); }
