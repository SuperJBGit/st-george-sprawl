// Fast model-only checks. The browser harness also checks intersections with the surrounding city.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Box3, MeshBasicMaterial } from 'three';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const data = name => readFile(new URL('../public/' + name, import.meta.url), 'utf8').then(JSON.parse);
const [world, massing] = await Promise.all([data('world.json'), data('massing.json')]);
const vite = await createServer({
  root, configFile: false, server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const [{ MODELS }, { Kit }, { findZFights }] = await Promise.all([
    vite.ssrLoadModule('/src/fp/kit/models.ts'), vite.ssrLoadModule('/src/fp/kit/kit.ts'),
    vite.ssrLoadModule('/src/fp/kit/zfight.ts'),
  ]);
  const requested = process.argv.slice(2);
  for (const name of requested) {
    if (!MODELS.some(model => model.name === name)) throw Error('Unknown building: ' + name);
  }
  for (const model of MODELS.filter(model => !requested.length || requested.includes(model.name))) {
    const materials = new Map();
    const kit = new Kit({ get(key) {
      if (typeof key !== 'string' || !key.trim()) throw Error('Missing material in ' + model.name);
      if (!materials.has(key)) materials.set(key, { mat: new MeshBasicMaterial(), tile: 1 });
      return materials.get(key);
    } });
    const names = new Set([model.name, ...(model.replaces ?? [])]);
    model.build(kit, { world, parts: massing.parts.filter(p => names.has(p.n)) });
    const group = kit.finish();
    const box = new Box3().setFromObject(group);
    if (box.isEmpty() || ![...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite)) {
      throw Error('Invalid geometry for ' + model.name);
    }
    const triangles = group.children.reduce((sum, mesh) => sum + mesh.geometry.attributes.position.count / 3, 0);
    const overlaps = findZFights(group);
    console.log(model.name, { triangles, materialGroups: group.children.length, overlapGroups: overlaps.length });
    for (const hit of overlaps) {
      const material = s => s.replace(/#[0-9a-f]{6}$/, '');
      console.log(' ', material(hit.a), '/', material(hit.b), hit.area.toFixed(2) + ' m² near', hit.at.map(v => v.toFixed(1)).join(', '));
    }
    if (overlaps.length) process.exitCode = 1;
    for (const mesh of group.children) mesh.geometry.dispose();
    for (const entry of materials.values()) entry.mat.dispose();
  }
} finally {
  await vite.close();
}
