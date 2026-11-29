import { builders, researcher, retiringResearcher } from './campus-roster.mjs';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { DatabaseSync } from 'node:sqlite';
import { corridorBuildings } from './corridor-buildings.mjs';
import { sidecar, researchInventory } from './facade-inventory.mjs';

const checkout = fileURLToPath(new URL('../../', import.meta.url));
const locations = join(checkout, 'handoff/builder-workspaces.json');
const config = existsSync(locations) ? JSON.parse(readFileSync(locations, 'utf8')) : {};
const root = resolve(config.saved ?? checkout);
const { refreshBoard } = await import(pathToFileURL(join(root, 'game/tools/production-board.mjs')));
const board = join(root, 'game/docs/sol-research-queue.md');
const begin = '<!-- sol-rows -->', end = '<!-- /sol-rows -->';
const lanes = { Bernoulli: [850, 1310], Copernicus: [855, 1000] };
const queued = 'Queued', gap = 'Gap queued', active = 'Researching', ready = 'Packet ready', field = 'Needs field photo', skip = 'Already modelled';
const pending = r => r.status===queued || r.status===gap;
const read = path => readFileSync(path, 'utf8');
const json = path => JSON.parse(read(path));
const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const fail = message => { throw Error(message); };

function readBoard(source) {
  const first = source.indexOf(begin), last = source.indexOf(end);
  if (first < 0 || last <= first || first !== source.lastIndexOf(begin) || last !== source.lastIndexOf(end)) fail('Missing or duplicate queue markers.');
  const lines = source.slice(first+begin.length,last).trim().split(/\r?\n/);
  const rows = lines.slice(2).map(line => {
    const cells = line.trim().split('|');
    if (cells.length !== 10 || cells[0] || cells.at(-1)) fail('Invalid queue row: '+line);
    const [worker,name,focus,status,start,finish,packet,shot] = cells.slice(1,-1).map(x=>x.trim());
    if (!Object.hasOwn(lanes,worker) || !name || !focus || ![queued,gap,active,ready,field,skip].includes(status)) fail('Invalid queue item: '+line);
    return {worker,name,focus,status,start,finish,packet,shot};
  });
  const open=rows.filter(r=>pending(r) || r.status===active);
  if (new Set(open.map(r=>r.name)).size !== open.length) fail('A building has overlapping assignments.');
  for (const worker of Object.keys(lanes)) {
    if (rows.filter(r=>r.worker===worker && r.status===active).length>1) fail(worker+' has overlapping assignments.');
  }
  return {rows, prefix:source.slice(0,first+begin.length)+'\n'+lines.slice(0,2).join('\n')+'\n', suffix:'\n'+source.slice(last)};
}

function inventory() {
  const world = json(join(root,'game/public/world.json')).buildings;
  const worklist = json(join(root,'map-pipeline/reference/building-worklist.json'));
  const authored = new Set();
  const checkouts = new Set([root]);
  if (config.staging && existsSync(join(config.staging,'game/public/world.json'))) checkouts.add(config.staging);
  if (existsSync(join(process.cwd(),'game/public/world.json'))) checkouts.add(resolve(process.cwd()));
  for (const checkout of checkouts) {
    const evidence=json(join(checkout,'game/public/coverage-evidence.json'));
    for (const row of [...evidence.facades,...evidence.uncertainFacades]) authored.add(slug(row.building));
    const models=join(checkout,'game/src/fp/buildings');
    for (const file of readdirSync(models).filter(f=>f.endsWith('.model.ts'))) {
      authored.add(file.slice(0,-'.model.ts'.length));
      const code=read(join(models,file));
      for (const m of code.matchAll(/\bname\s*:\s*(['"])(.*?)\1/g)) authored.add(slug(m[2]));
      for (const m of code.matchAll(/\breplaces\s*:\s*\[([^\]]*)\]/g))
        for (const alias of m[1].matchAll(/(['"])(.*?)\1/g)) authored.add(slug(alias[2]));
    }
  }
  const byName = new Map();
  for (const b of world) if (b.n) byName.set(b.n,byName.has(b.n)?null:b);
  const candidates = [];
  for (const f of worklist.footprints) {
    const b=byName.get(f.name);
    if (!f.name || /[|\r\n]/.test(f.name) || f.group!=='uoft-candidate' || f.cityMatch!=='unique-name' || f.customCityFacade || !b || authored.has(slug(f.name))) continue;
    const ring=b.r[0], xs=[], zs=[];
    for(let i=0;i<ring.length;i+=2) {xs.push(ring[i]);zs.push(ring[i+1]);}
    const x=(Math.min(...xs)+Math.max(...xs))/2, z=(Math.min(...zs)+Math.max(...zs))/2;
    candidates.push({name:f.name,x,z});
  }
  return {authored,candidates};
}

function replenish(rows, {authored,candidates}) {
  for (const row of rows) if (row.status===queued && authored.has(slug(row.name))) row.status=skip;
  for (const row of rows) if (pending(row)) row.worker = researcher;
  const used=new Set(rows.map(r=>r.name));
  {
    const worker = researcher, anchor = lanes[worker];
    const ranked=candidates.filter(c=>!used.has(c.name)).sort((a,b)=>
      Math.hypot(a.x-anchor[0],a.z-anchor[1])-Math.hypot(b.x-anchor[0],b.z-anchor[1]) || a.name.localeCompare(b.name));
    const missing=3-rows.filter(r=>r.worker===worker && r.status===queued).length;
    for (const c of ranked.slice(0,Math.max(0,missing))) {
      rows.push({worker,name:c.name,focus:'First exterior pass. Locate the public entrances and register photos for each visible side.',status:queued,start:'—',finish:'—',packet:'—',shot:'—'});
      used.add(c.name);
    }
  }
}

function packetPath(input) {
  const p=posix.normalize((input??'').replaceAll('\\','/'));
  if (!p.startsWith('map-pipeline/reference/') || !p.endsWith('.md') || /[|`<>\r\n]/.test(p)) fail('Supply a project-relative Markdown research packet under map-pipeline/reference/.');
  // Researchers may prepare their packet in the staging checkout before source publication.
  const roots=[root];
  if (config.staging) roots.push(config.staging);
  if (existsSync(join(process.cwd(),'game/public/world.json'))) roots.push(process.cwd());
  if (!roots.some(r=>{const s=statSync(join(r,p),{throwIfNoEntry:false});return s?.isFile() && s.size>0;})) fail('Missing or empty research packet: '+p);
  return p;
}

function enqueueCorridors(rows, sites) {
  const world = json(join(root,'game/public/world.json'));
  const inventory = json(join(root,'map-pipeline/reference/building-worklist.json')).footprints;
  const unique = new Map(inventory.filter(f=>f.cityMatch==='unique-name').map(f=>[f.name,f]));
  const streets = corridorBuildings(world);
  const next = [], existing = [], used = new Set(rows.map(r=>r.name));
  const priority = ([name]) => (unique.get(name)?.group==='uoft-candidate'?0:2) + Number(sites.authored.has(slug(name)));
  const activeModels = new Set();
  for (const checkout of new Set([root,process.cwd()])) {
    const folder=join(checkout,'game/docs/worker-status');
    if (!existsSync(folder)) continue;
    for (const f of builders.map(slot => slot.toLowerCase()+'.md')) {
      if (!existsSync(join(folder,f))) continue;
      const heading=read(join(folder,f)).split(/\r?\n/).slice(1,3).join(' ').toLowerCase();
      for(const name of streets.keys()) if(heading.includes(name.toLowerCase())) activeModels.add(name);
    }
  }
  for (const [name, roads] of [...streets].sort((a,b)=>priority(a)-priority(b))) {
    if(!unique.has(name) || activeModels.has(name)) continue;
    const focus=roads.join(' and ')+'. Trace the whole footprint: street entrance and underside, both returns, rear and courts. Register all supported angles; record a public field shot for each hidden elevation.';
    if(used.has(name)) {
      const pendingRow=rows.find(r=>r.name===name && pending(r));
      if(pendingRow) {pendingRow.focus=focus;existing.push(pendingRow);}
      continue;
    }
    const worker = researcher;
    const status=sites.authored.has(slug(name))?gap:queued;
    next.push({worker,name,focus,status,start:'—',finish:'—',packet:'—',shot:'—'});
  }
  const promoted = [...next,...existing].sort((a,b)=>priority([a.name])-priority([b.name]));
  const other=rows.filter(r=>!existing.includes(r));
  rows.splice(0,rows.length,...other.filter(r=>!pending(r)),...promoted,...other.filter(pending));
  console.log('New corridor assignments: '+next.length+'; existing pending corridor assignments: '+existing.length+'.');
}

function run() {
  const [action,worker,building,packet,shot,...extra]=process.argv.slice(2);
  const closing=action==='finish' || action==='field';
  const revision=action==='revision';
  if (!['corridors','status','next','finish','field','revision'].includes(action) || (['corridors','status'].includes(action) ? worker : !Object.hasOwn(lanes,worker)) ||
     (revision && (!building || !packet || shot || /[|\r\n]/.test(building))) ||
     (action==='next' && ((building && building!=='--wait') || packet)) || (closing && (!building || !packet)) || (action==='field' && !shot?.trim()) || (shot && /[|<>\r\n]/.test(shot)) || extra.length)
    fail('Use status, next WORKER, or finish/field WORKER "EXACT BUILDING" "map-pipeline/reference/...md" "public photo position, direction and missing feature". A shot is optional for finish.');

  // OS-backed writer lock. Independent workers can finish at the same instant;
  // a dead process releases its lock, and atomic replacement keeps readers consistent.
  const key=createHash('sha256').update(process.platform==='win32'?board.toLowerCase():board).digest('hex');
  const lock=new DatabaseSync(join(tmpdir(),'st-george-sol-'+key+'.sqlite'));
  try {
    lock.exec('PRAGMA busy_timeout=15000; BEGIN IMMEDIATE;');
    const original=read(board), {rows,prefix,suffix}=readBoard(original);
    if (action==='status') {
      for(const w of Object.keys(lanes)) {
        const own=rows.filter(r=>r.worker===w);
        console.log(w+' — current: '+(own.find(r=>r.status===active)?.name??'unassigned')+'; queued: '+own.filter(pending).map(r=>r.name).join(' → '));
      }
      return;
    }
    const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto',dateStyle:'short',timeStyle:'short'}).format(new Date());
    if(revision) {
      const path=packetPath(packet);
      if(!rows.some(r=>r.name===building && r.status===ready)) fail('Missing original research handoff for '+building);
      if(!rows.some(r=>r.name===building && r.packet===path))
        rows.push({worker,name:building,focus:'Apply coordinator review corrections and replay the specified views.',status:ready,start:now,finish:now,packet:path,shot:'—'});
    }
    if(closing) {
      const path=packetPath(packet);
      const previous=rows.find(r=>r.worker===worker && r.name===building && r.packet===path && [ready,field].includes(r.status));
      const result=action==='field'?field:ready;
      if(previous) {
        if(previous.status!==result || previous.shot!==(shot??'—')) fail('An earlier handoff has different details; inspect the queue.');
      } else {
        const row=rows.find(r=>r.worker===worker && r.name===building && r.status===active);
        if(!row) fail('This building is not active for '+worker+'. Run next to recover the current assignment.');
        const packetRoot=[config.staging,root,process.cwd()].filter(Boolean).find(base=>existsSync(join(base,path)));
        researchInventory(join(packetRoot,sidecar(path)),building);
        Object.assign(row,{status:result,finish:now,packet:path,shot:shot??'—'});
      }
    }
    const sites=inventory();
    if(action==='corridors') enqueueCorridors(rows, sites);
    replenish(rows,sites);
    let current=rows.find(r=>r.worker===worker && r.status===active);
    if(!current && !revision && worker===researcher) {
      current=rows.find(r=>r.worker===worker && pending(r));
      // An idle lane can take an unstarted building. Transfer under the same writer lock.
      if (!current && action!=='corridors') {
        current=rows.find(pending);
        if (current) current.worker=worker;
      }
      if(current) {current.status=active;current.start=now;replenish(rows,sites);}
    }
    const body=rows.map(r=>'| '+[r.worker,r.name,r.focus,r.status,r.start,r.finish,r.packet,r.shot].join(' | ')+' |').join('\n');
    const output=prefix+body+suffix;
    if(output!==original) {
      const temp=join(dirname(board),'.sol-queue-'+randomUUID()+'.tmp');
      try {writeFileSync(temp,output,{flag:'wx'});renameSync(temp,board);} finally {rmSync(temp,{force:true});}
    }
    if(action!=='corridors') console.log(current ? worker+' → '+current.name+'\n'+current.focus+
      '\nTrace the whole exterior. Look for winter views, neighbouring reverse views, courts and returns. Record sources or searched gaps for each wall in the packet’s adjacent .facades.json. See game/docs/modelling-playbook.md.' : worker===retiringResearcher ? worker+' — research slot retired; handoff complete.' : worker+' — campus inventory exhausted.');
    return Boolean(current);
  } finally {lock.close();}
}
try {
  let assigned=run();
  while (!assigned && process.argv[3]===researcher && process.argv[2]==='next' && process.argv[4]==='--wait') {
    await sleep(30000);
    assigned=run();
  }
  if(process.argv[2]!=='status' && existsSync(join(root,'handoff/worker-checkpoints/builder-handoffs.sqlite'))) refreshBoard();
} catch(err) {console.error(err.message);process.exitCode=1;}
