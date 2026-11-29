import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const read = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const filled = value => typeof value === 'string' && value.trim().length > 0;
const strings = value => Array.isArray(value) && value.every(filled);
export const sidecar = packet => packet.replace(/\.md$/i, '.facades.json');

export function validateInventory(packet, building) {
  if (packet.building !== building || !Array.isArray(packet.walls) || !packet.walls.length)
    throw Error('Provide the assigned building name and its exterior wall inventory.');
  const directions = new Set(), ids = new Set();
  for (const wall of packet.walls) {
    if (!filled(wall.id) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(wall.id) || ids.has(wall.id))
      throw Error('Use a unique stable wall id: '+wall.id);
    ids.add(wall.id);
    if (!filled(wall.wall) || !filled(wall.detail) || !strings(wall.sources) ||
        !strings(wall.directions) || !wall.directions.length)
      throw Error('Describe the physical interval, evidence and directions for '+wall.id);
    for (const dir of wall.directions) {
      if (!/^(N|NE|E|SE|S|SW|W|NW)$/.test(dir)) throw Error('Unknown compass direction: '+dir);
      directions.add(dir);
    }
    if (!wall.sources.length && (!strings(wall.searches) || !wall.searches.length || !filled(wall.fieldShot)))
      throw Error('Document searches and a field-photo position or access limit for '+wall.id);
  }
  for (const dir of ['N','E','S','W']) {
    if (![...directions].some(d => d.includes(dir))) throw Error('Missing exterior sector: '+dir);
  }
}

export function researchInventory(file, building) {
  validateInventory(read(file), building);
}

export function validateUse(packet, use, manifest, gallery, root) {
  if (!Array.isArray(use.walls)) throw Error('Expected a walls array in facade-use.json');
  const rows = new Map(use.walls.map(row => [row.id,row]));
  if (rows.size !== use.walls.length || rows.size !== packet.walls.length)
    throw Error('Account for every researched interval exactly once in facade-use.json.');
  for (const wall of packet.walls) {
    const row = rows.get(wall.id);
    if (!row || !filled(row.note)) throw Error('Missing wall decision or limits: '+wall.id);
    if (!wall.sources.length && row.status === 'gap') continue;
    if (wall.sources.length && row.status === 'deferred' && filled(row.fieldShot)) continue;
    if (!wall.sources.length || !['built','provisional'].includes(row.status))
      throw Error('Invalid disposition or missing follow-up shot for '+wall.id);
    if (!filled(row.label) || !manifest.facadeLabels?.includes(row.label) ||
        !strings(row.views) || !row.views.length) throw Error('Register the model wall and matched view for '+wall.id);
    for (const id of row.views) {
      const frame = manifest.frames.find(f => f.id === id);
      if (!/^v\d+$/.test(id) || !frame?.source) throw Error('Missing photographic frame '+id+' for '+wall.id);
      const matches = wall.sources.some(ref => ref === frame.source || ref === frame.view?.ref ||
        (!/^https?:/i.test(ref) && !/^https?:/i.test(frame.source) &&
         resolve(root, ref) === resolve(gallery, decodeURIComponent(frame.source))));
      if (!matches) throw Error(id+' does not reference a source for '+wall.id);
    }
  }
}

export function checkpointUseFile(records, checkpoint) {
  const slug = checkpoint.match(/^(.+)-\d{8}T\d+Z\.zip$/)?.[1];
  if (!slug) return;
  const path = join(records,checkpoint.slice(0,-4),'map-pipeline/reference/photos',slug,'builder-review/facade-use.json');
  if (existsSync(path)) return path;
}

export function reviewDecisions(use, report) {
  const decisions = new Map();
  for (const wall of use.walls) {
    const entries = [...report.matchAll(new RegExp('\\['+wall.id+'\\]\\s+(checked|provisional|gap|returned)\\b[^\\r\\n]*','gi'))];
    if (entries.length !== 1) throw Error('Give one review decision for ['+wall.id+']: checked, provisional, gap or returned.');
    const verdict = entries[0][1].toLowerCase();
    if (['checked','provisional'].includes(verdict) && !['built','provisional'].includes(wall.status))
      throw Error('Missing matched geometry for the review decision on '+wall.id);
    decisions.set(wall.id,verdict);
  }
  return decisions;
}

export function verifyPublication(use, report, evidence, building) {
  const decisions = reviewDecisions(use,report);
  for (const wall of use.walls) {
    const verdict = decisions.get(wall.id);
    if (verdict !== 'checked' && verdict !== 'provisional') continue;
    const layer = verdict === 'checked' ? evidence.facades : evidence.uncertainFacades;
    if (!layer?.some(row => row.building === building && row.label === wall.label &&
        wall.views.includes('v'+row.view)))
      throw Error('Missing '+verdict+' map evidence for ['+wall.id+'] '+wall.label+' at its reviewed view.');
  }
}

// Return the inventory path to archive alongside the exact gallery it was checked against.
function checkpoint(root, saved, slug) {
  const ledger = join(saved,'handoff/worker-checkpoints/builder-handoffs.sqlite');
  if (!existsSync(ledger)) return;
  const db = new DatabaseSync(ledger,{readOnly:true});
  let claim;
  try {
    claim = db.prepare('SELECT name,packet FROM builds WHERE checkpoint IS NULL').all()
      .find(b => b.packet.split('/photos/')[1]?.split('/')[0] === slug);
  } finally { db.close(); }
  if (!claim) return;
  const relative = sidecar(claim.packet);
  const path = join(root,relative), gallery = join(root,dirname(relative),'builder-review');
  if (!existsSync(path)) {
    if (existsSync(join(saved,relative))) throw Error('Copy the assigned research inventory into staging: '+relative);
    return; // Earlier Markdown-only research handoff.
  }
  const packet = read(path);
  validateInventory(packet,claim.name);
  validateUse(packet,read(join(gallery,'facade-use.json')),read(join(gallery,'frames.json')),gallery,root);
  console.log(relative);
}

if (process.argv[1] && basename(process.argv[1]) === basename(fileURLToPath(import.meta.url))) {
  try {
    const [action,...args] = process.argv.slice(2);
    if (action === 'research') researchInventory(...args);
    else if (action === 'checkpoint') checkpoint(...args);
    else throw Error('Use research INVENTORY.json "Assigned building" or checkpoint STAGING SAVED SLUG.');
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
