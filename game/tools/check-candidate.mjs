// Validate a builder's proposed walls against this checkout's staged geometry.
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const [building, packet, ...extra] = process.argv.slice(2);
if (!building || !packet || extra.length) {
  throw Error('Usage: node game/tools/check-candidate.mjs "Building name" path/to/proposal.json');
}
const proposal = JSON.parse(await readFile(packet, 'utf8'));
const rows = [];
for (const key of ['facades', 'uncertainFacades']) {
  if (key in proposal && !Array.isArray(proposal[key])) throw Error('Invalid ' + key);
  rows.push(...(proposal[key] ?? []));
}
if (!rows.length) throw Error('No proposed facade intervals in ' + packet);
const root = fileURLToPath(new URL('../', import.meta.url));
const vite = await createServer({root, configFile:false,
  server:{middlewareMode:true, ws:false, watch:null}, optimizeDeps:{noDiscovery:true}});
try {
  const [{MODELS}, {faceInterval}] = await Promise.all([
    vite.ssrLoadModule('/src/fp/kit/models.ts'), vite.ssrLoadModule('/src/fp/progressGeometry.ts')
  ]);
  const model = MODELS.find(m => m.name === building);
  if (!model) throw Error('Unregistered building ' + building);
  for (const row of rows) {
    if (row.building !== building || ![row.a,row.b].every(p => Array.isArray(p) && p.length===2 && p.every(Number.isFinite))
        || !Number.isInteger(row.view) || !model.views?.[row.view] || !row.note?.trim()) {
      throw Error('Incomplete or misattributed interval: ' + row.label);
    }
    const faces = model.facades?.filter(f => f.label===row.label && faceInterval(f.a,f.b,row)) ?? [];
    if (faces.length !== 1) throw Error(building+' / '+row.label+' resolves to '+faces.length+' wall segments');
  }
  console.log(building+': '+rows.length+' proposed intervals matched registered walls and views.');
} finally {
  await vite.close();
}
