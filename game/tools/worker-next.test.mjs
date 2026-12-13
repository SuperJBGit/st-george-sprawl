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
    for(const file of ['campus-roster','worker-next','builder-handoff','sol-research-queue','review-handoff','production-board','corridor-buildings','facade-inventory','missing-wall-runs','college-sites'])
      copyFileSync(new URL('./'+file+'.mjs',import.meta.url),join(base,'game/tools',file+'.mjs'));
    writeFileSync(join(base,'handoff/builder-workspaces.json'),JSON.stringify({saved:root,staging}));
    writeFileSync(join(base,'game/public/world.json'),'{"buildings":[],"roads":[]}');
    writeFileSync(join(base,'game/public/coverage-evidence.json'),'{"facades":[],"uncertainFacades":[]}');
    writeFileSync(join(base,'map-pipeline/reference/building-worklist.json'),'{"footprints":[]}');
  }
  const board=join(root,'game/docs/building-queue.md');
  writeFileSync(join(root,'game/docs/campus-infrastructure.md'),'Test the route');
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
  // Reproduce a first run where the board file exists before schema creation.
  const emptyBoard = new DatabaseSync(join(root,'handoff/worker-checkpoints/production-board.sqlite'));
  emptyBoard.exec('DROP TABLE IF EXISTS decided_checkpoints');
  emptyBoard.close();
  const [t,h]=await Promise.all([run(root,'next','Tesla'),run(staging,'next','Curie')]);
  assert.notEqual(name(t),name(h));
  assert.equal(name(await run(staging,'next','Tesla')),name(t));
  assert.match(await run(root,'next','Beauvoir'),/Test the route/);
  const request=()=>exec(process.execPath,[join(root,'game/tools/sol-research-queue.mjs'),'requests'],{cwd:root});
  const held=name(await run(root,'next','Bernoulli'));
  await Promise.all([request(),request()]);
  assert.equal(name(await run(staging,'next','Bernoulli')),held);
  const priority=readFileSync(join(root,'game/docs/sol-research-queue.md'),'utf8').split('\n').filter(row=>row.includes('| Owner request '));
  assert.equal(priority.length,18);
  assert.equal(new Set(priority.map(r=>r.split('|')[2])).size,18);
  const firstGap = name(await finishResearch('Bernoulli',held));
  assert.ok(priority.some(r => r.split('|')[2].trim()===firstGap && r.includes('Street gap review 2026-12-12')));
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
  assert.match(await run(root,'next','Volta-review'),/No requested second opinion/);
  for (const building of [name(t),name(h)]) {
    await exec(process.execPath,[join(root,'game/tools/production-board.mjs'),'request-review',checkpoint(building),'Check entry depth.'],{cwd:root});
  }
  const reviews=await Promise.all([run(staging,'next','Volta-review'),run(root,'next','Volta-review')]);
  assert.equal(name(reviews[0]),name(reviews[1]));
  const first=checkpoint(name(reviews[0]));
  const other=checkpoint(name(t))===first?checkpoint(name(h)):checkpoint(name(t));
  const note='game/docs/visual.md';
  writeFileSync(join(staging,note),first+'\nAccepted visible entrance.');
  await assert.rejects(run(root,'finish','Volta-review',other,note));
  await assert.rejects(run(root,'finish','Volta-review',first,'game/docs/no-file.md'));
  await assert.rejects(run(root,'finish','Volta-review',first,note),/review decision/);
  writeFileSync(join(staging,note),first+'\n[entry] checked Accepted visible entrance.');
  const submissions=await Promise.all([run(staging,'finish','Volta-review',first,note),run(root,'finish','Volta-review',first,note)]);
  assert.equal(checkpoint(name(submissions[0])),other);
  assert.equal(checkpoint(name(submissions[1])),other);
  assert.match(await run(root,'report','Volta',first),/Accepted visible entrance/);
  writeFileSync(join(staging,note),other+'\n[entry] returned Needs revision.');
  await run(root,'finish','Volta-review',other,note);
  assert.match(await run(staging,'next','Volta-review'),/No requested second opinion/);
  assert.match(readFileSync(board,'utf8'),/Visual report ready for coordinator/);
  const db=new DatabaseSync(join(folder,'production-board.sqlite'),{readOnly:true});
  try { assert.equal(db.prepare('SELECT COUNT(*) AS n FROM visual_reviews WHERE finished IS NOT NULL').get().n,2); }
  finally { db.close(); }
});

test('newly commissioned repairs precede street work without elevating later packets', async()=>{
  const {rankBuildPackets,isRepair}=await import('./campus-roster.mjs');
  const row=(packet)=>['Bernoulli',packet,'Owner priority.','Packet ready','start','finish','map-pipeline/reference/photos/'+packet];
  const ordinary=row('knox-college/next-year.md');
  const street=row('test/revision-street-gap-example.md');
  const knox=row('knox-college/gap-pass-20261204.md');
  const uc=row('university-college/revision-street-gap-20261212-exterior.md');
  for(const due of [true,false]){
    assert.deepEqual(rankBuildPackets([ordinary,street,uc,knox],()=>true,due),[knox,uc,street,ordinary]);
  }
  assert.ok(isRepair(knox[6]) && isRepair(uc[6]) && !isRepair(ordinary[6]));
});
