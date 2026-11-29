import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';
import test from 'node:test';
const exec=promisify(execFile);

test('two checkouts, simultaneous claims, replayed handoffs and empty queues',async()=>{
  const root=mkdtempSync(join(tmpdir(),'campus-dispatch-'));
  const staging=join(root,'stage');
  for(const base of [root,staging]) {
    for(const dir of ['game/tools','game/docs','game/public','game/src/fp/buildings','handoff/worker-checkpoints','map-pipeline/reference'])
      mkdirSync(join(base,dir),{recursive:true});
    for(const file of ['campus-roster','worker-next','builder-handoff','sol-research-queue','review-handoff','production-board','corridor-buildings','facade-inventory'])
      copyFileSync(new URL('./'+file+'.mjs',import.meta.url),join(base,'game/tools',file+'.mjs'));
    writeFileSync(join(base,'handoff/builder-workspaces.json'),JSON.stringify({saved:root,staging}));
    writeFileSync(join(base,'game/public/world.json'),'{"buildings":[]}');
    writeFileSync(join(base,'game/public/coverage-evidence.json'),'{"facades":[],"uncertainFacades":[]}');
    writeFileSync(join(base,'map-pipeline/reference/building-worklist.json'),'{"footprints":[]}');
  }
  const board=join(root,'game/docs/building-queue.md');
  writeFileSync(board,'## Recently updated\n');
  writeFileSync(join(root,'game/docs/sol-research-queue.md'),
    '<!-- sol-rows -->\n| w | n | focus | status | s | f | p | shot |\n|---|---|---|---|---|---|---|---|\n'+
    '| Copernicus | Legacy | exterior | Researching | earlier | — | — | — |\n'+
    ['Alpha','Beta','Gamma'].map(n=>'| Bernoulli | '+n+' | exterior | Queued | — | — | — | — |').join('\n')+'\n<!-- /sol-rows -->');
  const run=(base,...args)=>exec(process.execPath,[join(base,'game/tools/worker-next.mjs'),...args],{cwd:base}).then(r=>r.stdout);
  const [a,b]=await Promise.all([run(root,'next','Bernoulli'),run(staging,'next','Copernicus')]);
  const name=s=>s.split(' → ')[1].split(/\r?\n/)[0];
  assert.notEqual(name(a),name(b));
  async function finishResearch(worker,building) {
    const slug=building.toLowerCase();
    const folder=join(staging,'map-pipeline/reference/photos',slug);
    mkdirSync(folder,{recursive:true});
    writeFileSync(join(folder,'sources.md'),'Evidence');
    writeFileSync(join(folder,'sources.facades.json'),JSON.stringify({building,walls:
      ['N','E','S','W'].map(dir=>({id:dir.toLowerCase(),wall:dir+' side',directions:[dir],
        sources:['photo.jpg'],detail:'Upper masonry visible.'}))}));
    return run(staging,'finish',worker,building,'map-pipeline/reference/photos/'+slug+'/sources.md');
  }
  await Promise.all([finishResearch('Bernoulli',name(a)),finishResearch('Copernicus',name(b))]);
  assert.match(await run(root,'next','Copernicus','--wait'),/slot retired/);
  const [t,h]=await Promise.all([run(root,'next','Tesla'),run(staging,'next','Curie')]);
  assert.notEqual(name(t),name(h));
  assert.equal(name(await run(staging,'next','Tesla')),name(t));
  assert.match(await run(root,'next','Beauvoir'),/No ready packet/);
  const folder=join(root,'handoff/worker-checkpoints');
  const checkpoint=building=>building.toLowerCase()+'-20990101T120000000000Z.zip';
  for(const building of [name(t),name(h)]) {
    const zip=checkpoint(building);
    writeFileSync(join(folder,zip),'fixture');
    const gallery=join(folder,zip.slice(0,-4),'map-pipeline/reference/photos',building.toLowerCase(),'builder-review');
    mkdirSync(gallery,{recursive:true});
    writeFileSync(join(gallery,'facade-use.json'),JSON.stringify({walls:[{id:'entry',status:'built',label:'Entry',views:['v0']}]}));
  }
  await Promise.all([run(root,'finish','Tesla',checkpoint(name(t))),run(staging,'finish','Curie',checkpoint(name(h)))]);
  const reviews=await Promise.all([run(staging,'next','Volta'),run(root,'next','Volta')]);
  assert.equal(name(reviews[0]),name(reviews[1]));
  const first=checkpoint(name(reviews[0]));
  const other=checkpoint(name(t))===first?checkpoint(name(h)):checkpoint(name(t));
  const note='game/docs/visual.md';
  writeFileSync(join(staging,note),first+'\nAccepted visible entrance.');
  await assert.rejects(run(root,'finish','Volta',other,note));
  await assert.rejects(run(root,'finish','Volta',first,'game/docs/no-file.md'));
  await assert.rejects(run(root,'finish','Volta',first,note),/review decision/);
  writeFileSync(join(staging,note),first+'\n[entry] checked Accepted visible entrance.');
  const submissions=await Promise.all([run(staging,'finish','Volta',first,note),run(root,'finish','Volta',first,note)]);
  assert.equal(checkpoint(name(submissions[0])),other);
  assert.equal(checkpoint(name(submissions[1])),other);
  assert.match(await run(root,'report','Volta',first),/Accepted visible entrance/);
  writeFileSync(join(staging,note),other+'\n[entry] returned Needs revision.');
  await run(root,'finish','Volta',other,note);
  assert.match(await run(staging,'next','Volta'),/No unclaimed checkpoint/);
  assert.match(readFileSync(board,'utf8'),/Visual report ready for coordinator/);
  const db=new DatabaseSync(join(folder,'production-board.sqlite'),{readOnly:true});
  try { assert.equal(db.prepare('SELECT COUNT(*) AS n FROM visual_reviews WHERE finished IS NOT NULL').get().n,2); }
  finally { db.close(); }
});
