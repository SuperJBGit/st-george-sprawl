// From the project root: node game/tools/building-worklist.mjs
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const ref = 'map-pipeline/reference';
const path = relative => resolve(root, relative);
const json = relative => JSON.parse(readFileSync(path(relative), 'utf8'));
const { buildings } = json('game/public/world.json');
const { parts } = json('game/public/massing.json');
const byName = items => Object.groupBy(items.filter(item => item.n), item => item.n);
const footprintsByName = byName(buildings);
const partsByName = byName(parts);

const vite = await createServer({
  root: path('game'), configFile: false, server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
let models;
try {
  const { MODELS } = await vite.ssrLoadModule('/src/fp/kit/models.ts');
  models = new Map(MODELS.map(model => [model.name, model]));
} finally {
  await vite.close();
}

const footprints = buildings.map(({ n: name = null, k: kind, r: rings }, worldIndex) => {
  const id = createHash('sha256').update(JSON.stringify(rings)).digest('hex').slice(0, 20);
  const group = kind === 'uoft' || name === 'University of Toronto Schools' ? 'uoft-candidate' : 'surrounding';
  const row = { id, worldIndex, name, kind, group };
  if (!name) return { ...row, cityMatch: 'unnamed-footprint' };
  const sameNameParts = partsByName[name] ?? [];
  if (footprintsByName[name].length > 1) row.sharedName = true;
  if (!sameNameParts.length) return { ...row, cityMatch: 'no-named-part' };
  if (row.sharedName) return { ...row, cityMatch: 'ambiguous-name' };
  if (sameNameParts.some(part => part.f === 'custom:' + name)) row.customCityFacade = true;
  return { ...row, cityMatch: 'unique-name', namedParts: sameNameParts.length };
});
if (new Set(footprints.map(row => row.id)).size !== footprints.length) {
  throw new Error('Footprint geometry keys collide. Resolve the duplicate before writing the worklist.');
}

// The two long baked names have shorter reference directory names. Render prefixes are historical.
const shortSlugs = {
  'Bahen Centre for Information Technology': 'bahen-centre',
  'Myhal Centre for Engineering Innovation and Entrepreneurship': 'myhal-centre',
};
const renderPrefixes = {
  'bahen-centre': 'bahen', 'galbraith-building': 'galbraith', 'myhal-centre': 'myhal',
  'sandford-fleming-building': 'sf', 'university-college': 'uc',
};
const renderDir = 'game/.renders';
const renders = existsSync(path(renderDir)) ? readdirSync(path(renderDir)).filter(f => f.endsWith('.png')).sort() : [];
const landmarkKeys = Object.keys(json(ref + '/landmark-facades.json'));
const walkLines = new Map();
const walk = readFileSync(path(ref + '/walk/log.jsonl'), 'utf8').trimEnd().split('\n');
walk.forEach((line, index) => {
  const names = new Set(JSON.parse(line).facades_seen.map(side => side.building));
  for (const name of names) {
    if (!walkLines.has(name)) walkLines.set(name, []);
    walkLines.get(name).push(index + 1);
  }
});
const evidenceByName = Object.create(null);
for (const name of new Set([...Object.keys(footprintsByName), ...models.keys()].sort())) {
  const slug = shortSlugs[name] ?? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  const evidence = {};
  const photos = ref + '/photos/' + slug;
  if (existsSync(path(photos))) evidence.photoDirectory = photos;
  for (const file of ['streetview.json', 'earth/views.json']) {
    const manifest = photos + '/' + file;
    if (!existsSync(path(manifest))) continue;
    const captures = json(manifest);
    const usable = captures.filter(c => c.usable === true);
    (evidence.captureManifests ??= []).push({
      manifest, usableSides: [...new Set(usable.flatMap(c => c.facades_visible))].sort(),
      markedUnusable: captures.filter(c => c.usable === false).length,
    });
  }
  const details = ref + '/details/' + slug + '.md';
  if (existsSync(path(details))) evidence.facadeNotes = details;
  const landmark = landmarkKeys.find(key => key === name || key.startsWith(name + ' (') || key.endsWith('(incl. ' + name + ')'));
  if (landmark) evidence.landmarkNotesKey = landmark;
  if (walkLines.has(name)) evidence.walkLines = walkLines.get(name);

  const model = models.get(name);
  if (model) {
    evidence.model = {
      mode: model.overlay ? 'overlay' : 'replacement', replaces: model.replaces ?? [],
      facades: model.facades ?? null, viewCount: model.views?.length ?? 0,
    };
    const prefix = renderPrefixes[slug] ?? slug;
    const comparisons = renders.filter(f => f.startsWith('compare_' + prefix + '_') || f === 'compare_' + prefix + '.png' || f === prefix + '-review.png'
      || (f.startsWith(prefix + '_') && f.includes('_stack')));
    const images = renders.filter(f => f.startsWith(prefix + '_') && !comparisons.includes(f));
    const log = ref + '/models/' + slug + '.md';
    const modelLog = existsSync(path(log)) ? log : null;
    const sheet = ref + '/models/' + slug + '-comparison.jpg';
    const comparisonSheet = existsSync(path(sheet)) ? sheet : null;
    const ordinaryViews = existsSync(path(photos)) ? readdirSync(path(photos))
      .filter(file => /^review-v[0-9]+\.(jpg|png)$/.test(file))
      .sort((a,b)=>a.localeCompare(b, 'en', {numeric:true})).map(file => photos + '/' + file) : [];
    const scan = photos + '/scene-check.json';
    let status = 'no-artifact-indexed';
    if (modelLog) status = 'review-log-present';
    else if (comparisonSheet || comparisons.length) status = 'comparison-artifact-present';
    else if (ordinaryViews.length || images.length) status = 'render-artifact-present';
    evidence.qa = { status, modelLog, comparisonFiles: comparisons, renderFiles: images,
      ...(comparisonSheet ? {comparisonSheet} : {}), ...(ordinaryViews.length ? {ordinaryViews} : {}),
      ...(existsSync(path(scan)) ? {sceneCheck:scan} : {}) };
  }
  if (Object.keys(evidence).length) evidenceByName[name] = evidence;
}

function tally(field) {
  const groups = Object.groupBy(footprints, row => row[field]);
  return Object.fromEntries(Object.entries(groups).map(([value, rows]) => [value, rows.length]));
}
const counts = {
  footprints: footprints.length, named: footprints.filter(row => row.name).length,
  byGroup: tally('group'), byCityMatch: tally('cityMatch'),
  registeredModels: models.size,
};
const worklist = {
  scope: 'Current baked play area. UofT review candidates use world kind uoft plus University of Toronto Schools. Surrounding means outside this heuristic.',
  sources: {
    worldIndex: 'Zero-based base footprint in game/public/world.json buildings. ID hashes the exact baked rings and survives reordering of buildings and renaming. Geometry or ring order changes can change the ID.',
    cityMatch: 'Exact baked name in game/public/massing.json parts. Only a unique footprint name gets a part count. customCityFacade flags a matching part with a baked custom facade style. Unnamed parts can exist in every category.',
    evidenceByName: 'Name-level records. For shared names, resolve the footprint before assigning evidence. Missing entries mean no evidence indexed by this tool.',
    model: 'Declared segments from MODELS in game/src/fp/kit/models.ts. A null facades field means metadata unavailable. The photos field is the registry annotation.',
    references: 'Capture sides and usability come from the cited manifests. Landmark keys address map-pipeline/reference/landmark-facades.json. Walk line numbers identify facades_seen annotations in map-pipeline/reference/walk/log.jsonl, including oblique views.',
    qa: 'Status records available review artifacts. Comparison and render filenames are relative to game/.renders. See the model log for scoped findings and checks.',
  },
  counts, evidenceByName, footprints,
};
const output = ref + '/building-worklist.json';
writeFileSync(path(output), JSON.stringify(worklist, null, 2) + '\n');
console.log(output, counts);
