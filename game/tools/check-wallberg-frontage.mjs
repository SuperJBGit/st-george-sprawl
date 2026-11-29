// Street-elevation continuity check. A photographic review is still needed for detailing.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFile(new URL('../public/' + name, import.meta.url), 'utf8').then(JSON.parse);
const [world, massing] = await Promise.all([read('world.json'), read('massing.json')]);
const parts = massing.parts.filter(part => part.n === 'Wallberg Building');
const streets = [
  { name: 'College Street, west to east', axis: 0, outward: 1, from: 724.78, to: 869.91 },
  { name: 'St. George Street, north to south', axis: 1, outward: -1, from: 1390.22, to: 1423.84 },
  { name: 'King’s College Road, north to south', axis: 1, outward: 1, from: 1403.74, to: 1423.13 },
  // Short pavilion sides sit inside the overall street outline. Test the local
  // City plane here so a ray cannot credit a parallel wing farther away.
  { name: '200 College, west return', axis: 1, outward: -1, from: 1423.84, to: 1425.22, plane: 752.90 },
  { name: '200 College, east return', axis: 1, outward: 1, from: 1423.38, to: 1425.22, plane: 771.21 },
  { name: '184 College, west return', axis: 1, outward: -1, from: 1423.37, to: 1424.99, plane: 819.36 },
  { name: '184 College, east return', axis: 1, outward: 1, from: 1423.13, to: 1424.99, plane: 837.55 },
];

// Intersect the outward sightline with the actual City ring. Both projecting
// College pavilions must be sampled on their own planes, ahead of the wings.
function outerWall(street, along, y) {
  let depth = -Infinity;
  const axis = street.axis, cross = 1 - axis;
  for (const part of parts) {
    if (part.h < y) continue;
    const ring = part.r[0];
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const a = ring[j + axis], b = ring[i + axis];
      if ((a > along) === (b > along)) continue;
      const t = (along - a) / (b - a);
      const normal = ring[j + cross] + t * (ring[i + cross] - ring[j + cross]);
      depth = Math.max(depth, street.outward * normal);
    }
  }
  return Number.isFinite(depth) ? street.outward * depth : undefined;
}

const vite = await createServer({ root, configFile: false,
  server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const [{ default: model }, { Kit }] = await Promise.all([
    vite.ssrLoadModule('/src/fp/buildings/wallberg-building.model.ts'), vite.ssrLoadModule('/src/fp/kit/kit.ts'),
  ]);
  const material = new MeshBasicMaterial();
  const kit = new Kit({ get: () => ({ mat: material, tile: 1 }) });
  model.build(kit, { world, parts });
  const group = kit.finish();
  group.updateMatrixWorld(true);
  const ray = new Raycaster(), origin = new Vector3(), dir = new Vector3();
  for (const street of streets) {
    const count = Math.ceil((street.to - street.from) / .25), step = (street.to - street.from) / count;
    dir.set(street.axis === 1 ? -street.outward : 0, 0, street.axis === 0 ? -street.outward : 0);
    console.log(street.name);
    for (const y of [.55, 1.7, 4, 7.8, 12.1, 14.85]) {
      let missing = 0, start;
      const intervals = [];
      for (let i = 0; i <= count; i++) {
        const low = street.from + i * step, along = low + step / 2;
        let gap = false;
        if (i < count) {
          const wall = street.plane ?? outerWall(street, along, y);
          if (wall === undefined) throw Error('Missing City shell at ' + along.toFixed(2));
          const distance = street.plane === undefined ? 8 : 1.5;
          const eye = wall + street.outward * distance;
          origin.set(street.axis === 0 ? along : eye, y, street.axis === 0 ? eye : along);
          ray.set(origin, dir);
          ray.far = distance; // The opaque City wall conceals geometry behind its surface.
          gap = ray.intersectObjects(group.children, false).length === 0;
        }
        if (gap) {
          missing++;
          start ??= low;
        } else if (start !== undefined) {
          intervals.push(start.toFixed(2) + '–' + low.toFixed(2));
          start = undefined;
        }
      }
      console.log('  y=' + y + ' m: ' + (count - missing) + '/' + count + ' rays hit authored geometry' +
        (intervals.length ? '; exposed City shell at ' + intervals.join(', ') : ''));
      if (missing) process.exitCode = 1;
    }
  }
  // These recesses need front-facing triangles from underneath and from the
  // back of the rail. A normal-to-wall ray cannot distinguish them from a hole.
  const probes = [
    {name:'184 entrance head', eye:[828.45,13.78,1425.31], dir:[0,1,0], near:.20, far:.60},
    {name:'200 entrance head', eye:[762.05,13.78,1425.665], dir:[0,1,0], near:.23, far:.62},
    {name:'west range soffit', eye:[739.72,15.18,1424.08], dir:[0,1,0], near:.12, far:.26},
    {name:'200 cladding underside', eye:[764,16.25,1425.70], dir:[0,1,0], near:.27, far:.43},
    {name:'west canopy inner face of outer rail', eye:[739.72,16.63,1424.66], dir:[0,0,1], near:.20, far:.31},
    {name:'daylight between west canopy joists', eye:[739.72,15.8,1424.64], dir:[0,1,0], near:0, far:2.3, open:true},
  ];
  for (const probe of probes) {
    ray.set(origin.fromArray(probe.eye), dir.fromArray(probe.dir));
    ray.near = 0;
    ray.far = probe.far;
    const hit = ray.intersectObjects(group.children,false)[0];
    const passed = probe.open ? !hit : hit && hit.distance >= probe.near;
    if (!passed) throw Error(probe.name + ': unexpected first intersection ' + (hit?.distance ?? 'none'));
  }
  console.log('Passed ' + probes.length + ' entrance, soffit and open-canopy checks.');
  for (const mesh of group.children) mesh.geometry.dispose();
  material.dispose();
} finally {
  await vite.close();
}
