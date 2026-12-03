// Check the same wall intervals and named road graph used on the interactive map.
import { readFile, readdir, rename, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = name => readFile(new URL('../public/' + name, import.meta.url), 'utf8').then(JSON.parse);
const [world, evidence] = await Promise.all([read('world.json'), read('coverage-evidence.json')]);
// Only these two names are final review packets. Candidate and proposed records stay local.
const scope = process.argv[2] === '--building' ? process.argv[3] : undefined;
if (process.argv.includes('--building') && (!scope || process.argv.length !== 4)) {
  throw Error('Use --building "Building name" for a read-only façade check.');
}
const photos = new URL('../../map-pipeline/reference/photos/', import.meta.url);
const key = row => JSON.stringify([row.building, row.label, row.a, row.b, row.view]);
const published = new Set(evidence.facades.map(key));
const additions = [];
const provisional = new Map((evidence.uncertainFacades ?? []).map(row => [key(row), row]));
const originalProvisional = JSON.stringify([...provisional.values()]);
for (const folder of (await readdir(photos, {withFileTypes:true})).filter(d => d.isDirectory()).sort((a,b) => a.name.localeCompare(b.name))) {
  for (const file of ['coverage.json','checked-coverage.json']) {
    let raw;
    try { raw = await readFile(new URL(folder.name + '/' + file, photos), 'utf8'); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    for (const row of JSON.parse(raw).facades) {
      if (!published.has(key(row))) {
        additions.push(row);
        published.add(key(row));
      }
    }
  }
  // Each approved packet owns its markers. Removing a row from that packet
  // retires it, while pre-existing manual markers keep their own lifecycle.
  const packet = folder.name + '/provisional-coverage.json';
  let raw;
  try { raw = await readFile(new URL(packet, photos), 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') continue; throw error; }
  const {uncertainFacades} = JSON.parse(raw);
  if (!Array.isArray(uncertainFacades)) throw Error('Missing uncertainFacades in ' + packet);
  const retained = new Set();
  for (const row of uncertainFacades) {
    if (![row.a,row.b].every(p => Array.isArray(p) && p.length===2 && p.every(Number.isFinite))
        || !Number.isInteger(row.view) || !row.note?.trim()) throw Error('Incomplete provisional wall in ' + packet);
    const id = key(row), previous = provisional.get(id);
    if (retained.has(id) || (previous && previous.packet !== packet)) throw Error('Conflicting provisional wall in ' + packet);
    retained.add(id);
    provisional.set(id, {...row, packet});
  }
  for (const [id,row] of provisional) if (row.packet === packet && !retained.has(id)) provisional.delete(id);
}
const provisionalChanged = JSON.stringify([...provisional.values()]) !== originalProvisional;
const vite = await createServer({ root, configFile: false,
  server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
try {
  const [{MODELS}, {faceInterval, streetRoute}] = await Promise.all([
    vite.ssrLoadModule('/src/fp/kit/models.ts'), vite.ssrLoadModule('/src/fp/progressGeometry.ts'),
  ]);
  const rows = [...evidence.facades, ...additions, ...provisional.values()]
    .filter(row => !scope || row.building === scope);
  if (scope && !rows.length) throw Error('No registered coverage for ' + scope);
  for (const entry of rows) {
    const model = MODELS.find(m => m.name === entry.building);
    const matches = model?.facades?.filter(f => f.label === entry.label && faceInterval(f.a, f.b, entry)) ?? [];
    if (matches.length !== 1) throw Error(`${entry.building} / ${entry.label} resolves to ${matches.length} wall segments`);
    if (entry.view !== undefined && !model.views?.[entry.view]) throw Error('Missing inspection view for ' + entry.label);
  }
  if (scope) {
    if (additions.some(row => row.building === scope)) throw Error('Checked intervals missing from map: ' + scope);
    const select = rows => rows.filter(row => row.building === scope);
    if (JSON.stringify(select([...provisional.values()])) !== JSON.stringify(select(JSON.parse(originalProvisional)))) {
      throw Error('Provisional coverage differs from the map: ' + scope);
    }
    console.log('Matched ' + rows.length + ' façade records for ' + scope);
  } else {
  for (const entry of evidence.streets) {
    const route = streetRoute(world.roads, entry);
    if (!route || route.length < 2) throw Error('Disconnected street range: ' + entry.name + ' ' + entry.a);
    const len = route.slice(1).reduce((m, p, i) => m + Math.hypot(p[0]-route[i][0], p[1]-route[i][1]), 0);
    if (!Number.isFinite(len) || len < 0.1 || !['detailed','checked'].includes(entry.stage)) {
      throw Error('Invalid street range: ' + entry.name);
    }
    console.log(entry.name, entry.stage, len.toFixed(1) + ' m', entry.work ?? '');
  }
  if (additions.length || provisionalChanged) {
    const names = [...new Set(additions.map(row => row.building))].join(', ');
    if (!process.argv.includes('--sync')) throw Error('Coverage packets have pending changes. Run check-coverage.mjs --sync.');
    evidence.facades.push(...additions);
    if (provisionalChanged) evidence.uncertainFacades = [...provisional.values()];
    const target = new URL('../public/coverage-evidence.json', import.meta.url);
    const temporary = new URL('coverage-evidence.' + process.pid + '.tmp', target);
    await writeFile(temporary, JSON.stringify(evidence, null, 2) + '\n', {flag:'wx'});
    await rename(temporary, target);
    if (additions.length) console.log(`Published ${additions.length} checked intervals for ${names}.`);
    if (provisionalChanged) console.log(`Updated map uncertainty markers (${provisional.size} total).`);
  }
  console.log(`Matched ${evidence.facades.length} wall reviews and ${evidence.streets.length} street records.`);
  }
} finally {
  await vite.close();
}
