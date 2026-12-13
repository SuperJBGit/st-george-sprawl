import { northOfBloorBuildings } from './corridor-buildings.mjs';
import { builders, isRepair, openRepairs, repairFloor, rankBuildPackets } from './campus-roster.mjs';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { checkpointUseFile, sidecar } from './facade-inventory.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

const checkout = fileURLToPath(new URL('../../',import.meta.url));
const locations = join(checkout,'handoff/builder-workspaces.json');
const config = existsSync(locations) ? JSON.parse(readFileSync(locations,'utf8')) : {};
const root = resolve(config.saved ?? checkout);
const staging = resolve(config.staging ?? process.cwd());
const [action, worker, value, nextName] = process.argv.slice(2);
const wait = action==='next' && value==='--wait';
if ((action==='next' && (nextName || (value && !wait))) || (action==='finish' && !value)) throw Error('Use next WORKER [--wait] or finish WORKER CHECKPOINT.zip.');
const folder=join(root,'handoff/worker-checkpoints');
const tool=join(root,'game/tools/builder-handoff.mjs');
const {refreshBoard}=await import(pathToFileURL(join(root,'game/tools/production-board.mjs')));
const quote=s=>"'"+s.replaceAll("'","''")+"'";
const command=(...args)=>'node '+[tool,...args].map(quote).join(' ');
const packetFile=packet=>[staging,root].map(dir=>join(dir,packet)).find(p=>existsSync(p));
function checkpointFor(file, claim) {
  const match=/^([a-z0-9-]+)-(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)(\d{6})Z\.zip$/.exec(file);
  if(!match || match[1]!==claim.packet.split('/photos/')[1]?.split('/')[0]) return false;
  const [, ,y,m,d,h,min,s,us]=match;
  return Date.parse(y+'-'+m+'-'+d+'T'+h+':'+min+':'+s+'.'+us.slice(0,3)+'Z')>=Date.parse(claim.started);
}

function printAssignment(claim, research) {
  const slug=claim.packet.split('/photos/')[1].split('/')[0];
  const photo=packetFile(claim.packet), model='game/src/fp/buildings/'+slug+'.model.ts';
  const recovered=readdirSync(folder).filter(f=>checkpointFor(f,claim)).sort().at(-1);
  console.log([
    worker+' → '+claim.name,
    'Work in staging: Set-Location -LiteralPath '+quote(staging),
    'Photo packet: '+(photo??'Missing in both checkouts: '+claim.packet),
    'Evidence directory: '+(photo?dirname(photo):join(staging,dirname(claim.packet))),
    'Follow the assigned .facades.json alongside the packet. Map each id to its built/provisional wall label and matched photo vN, or record the gap or dispute in builder-review/facade-use.json. For older Markdown packets, reconcile each wall in findings.md.',
    'Scope: '+(research?.[2]??'Whole photographed exterior')+' Build all photo-visible sides, returns and levels; record uncertain or hidden intervals.',
    'Model ('+(existsSync(join(staging,model))?'existing; resume':'first pass; check existing aliases')+'): '+join(staging,model),
    'Model log: '+join(staging,'map-pipeline/reference/models',slug+'.md'),
    'Worker progress: '+join(staging,'game/docs/worker-status',worker.toLowerCase()+'.md'),
    'Geometry and review guide: '+join(staging,'game/docs/modelling-playbook.md'),
    'Builder tools: '+join(staging,'game/docs/builder-tools.md'),
    'For repeated bays with a known span on one wall plane, mark the reference and run measure-facade.py. For a changed wall, use capture-building-views.mjs --preview with its camera indices. Link any plan or preview used in your normal findings.',
    'From staging, capture the final review gallery: node game/tools/capture-building-views.mjs --review '+slug+' '+quote(claim.name),
    'Model street-level window depth from visible jambs, sill projection and frame-to-glass setback. In the existing findings cite the best oblique, your estimated profile and any uncertainty for each distinct bay type.',
    'Inspect the lowest two storeys from car height on both approaches. Check base to grade, missing wall returns, open soffits, placeholder bleed and false barriers. Keep real arches and door recesses open. Fix visible gaps and include the views or document the exact obstruction in findings.',
    'Open builder-review/index.html in the evidence folder. Compare each source and final frame. Fix visible errors, recapture, and write builder-review/findings.md with the verdict for each vN and unresolved limits.',
    'In findings.md include ## Photo comparisons. Open the actual source beside each final vN. For each cite vN and filename or URL, visible differences, fixes or evidence of a match, and remaining limits. Include both low approaches and underside checks in the gallery. Review street-level sculpture profiles against details. Never count a hidden wall as complete.',
    'Include important photo-supported vegetation, planters, cladding, siding and short boundary returns within the assigned site. Run node game/tools/inspect-site.mjs X Z 8 before placing anything. Respect sightlines, adjacent owners and entrances. When planting hides a wall in photos, match the real trunk or bed, crown size, spacing and obscured bays in City. Reuse existing instances. Compare the same camera with planting visible and hidden to prove a continuous backing and open entrances. Include a site check and sources in findings.',
    'Geometry: node game/tools/check-building.mjs '+quote(claim.name),
    'Types: npm.cmd --prefix game run typecheck',
    'After photo comparisons and geometry checks: '+(config.python?'& '+quote(config.python):'python')+' game/tools/checkpoint-building.py '+slug+' --saved-project '+quote(root),
    recovered?'Existing checkpoint for this claim. Verify it covers your finished revision, then run: '+command('finish',worker,recovered):
      'Pass the verified ZIP filename to: '+command('finish',worker,'CHECKPOINT_FILENAME.zip'),
    'Send the coordinator your verified checkpoint, matched gallery, proposed map intervals and concrete gaps for direct integration. Reuse valid captures across handoffs.',
    'Send an interim handoff update and execute the returned assignment in the same turn. If idle: '+command('next',worker,'--wait')
  ].join('\n'));
}

if(action!=='status' && !existsSync(join(staging,'game/public/world.json'))) throw Error('Staging checkout is unavailable: '+staging+'. Restore or rebind the staging workspace before claiming work.');
function advance() {
  const db=new DatabaseSync(join(folder,'builder-handoffs.sqlite'));
  let current, research;
  try {
    db.exec('PRAGMA busy_timeout=15000; BEGIN IMMEDIATE; CREATE TABLE IF NOT EXISTS builds (name TEXT NOT NULL, worker TEXT NOT NULL, packet TEXT PRIMARY KEY, started TEXT NOT NULL, checkpoint TEXT UNIQUE); CREATE UNIQUE INDEX IF NOT EXISTS active_worker ON builds(worker) WHERE checkpoint IS NULL; CREATE UNIQUE INDEX IF NOT EXISTS active_building ON builds(name) WHERE checkpoint IS NULL');
    const active=()=>db.prepare('SELECT * FROM builds WHERE worker=? AND checkpoint IS NULL').get(worker);
    if(action==='status') console.table(db.prepare('SELECT worker,name,started,checkpoint FROM builds ORDER BY started').all());
    else {
      if(!builders.includes(worker) || !['assign','finish','next'].includes(action)) throw Error('Expected status, assign WORKER "BUILDING", next WORKER, or finish WORKER CHECKPOINT.zip');
      const rows=readFileSync(join(root,'game/docs/sol-research-queue.md'),'utf8').split('<!-- sol-rows -->')[1].split('<!-- /sol-rows -->')[0].trim().split(/\r?\n/).slice(2).map(line=>line.split('|').slice(1,-1).map(s=>s.trim()));
      const ready=rows.filter(r=>r[3]==='Packet ready' && packetFile(r[6]));
      if(action==='finish') {
        if(!value || basename(value)!==value || !/^[a-z0-9-]+-\d{8}T\d+Z\.zip$/.test(value) || !existsSync(join(folder,value))) throw Error('Supply the verified checkpoint filename in the saved project.');
        const previous=db.prepare('SELECT worker FROM builds WHERE checkpoint=?').get(value);
        if(previous && previous.worker!==worker) throw Error('Checkpoint belongs to another worker.');
        if(!previous) {
          const row=active();
          if(!row || !checkpointFor(value,row)) throw Error('Checkpoint does not match the active building and claim date.');
          if (packetFile(sidecar(row.packet)) && !checkpointUseFile(folder,value))
            throw Error('Checkpoint the assigned wall inventory and builder-review/facade-use.json before handoff.');
          db.prepare('UPDATE builds SET checkpoint=? WHERE packet=?').run(value,row.packet);
        }
      }
      current=active();
      if(action==='assign' && current && current.name!==value) throw Error(worker+' already has '+current.name);
      if(!current) {
        const models=new Set([root,staging].flatMap(p=>{
          const path=resolve(p,'game/src/fp/buildings'); return existsSync(path)?readdirSync(path):[];
        }));
        const first=r=>!models.has(r[6].split('/photos/')[1]?.split('/')[0]+'.model.ts');
        const eligible=ready.filter(r=>!db.prepare('SELECT 1 FROM builds WHERE (packet=? OR (name=? AND checkpoint IS NULL)) AND worker<>?').get(r[6],r[1],'Open transfer'));
        const requested=action==='assign'?value:nextName;
        // Inspect the last three claims inside the same transaction that reserves the next one.
        const recent = db.prepare('SELECT packet FROM builds ORDER BY rowid DESC LIMIT 3').all();
        const records = join(folder,'production-board.sqlite');
        const reviewed = new Set();
        if (existsSync(records)) {
          const board = new DatabaseSync(records,{readOnly:true});
          try {
            // An initial refresh can leave an empty file until the first builder
            // opens its ledger. Older boards store decisions only in reviews.
            board.exec('PRAGMA busy_timeout=20000');
            const has = board.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name=?");
            const rows = has.get('decided_checkpoints') ? board.prepare('SELECT checkpoint FROM decided_checkpoints').all()
              : has.get('reviews') ? board.prepare("SELECT checkpoint FROM reviews WHERE checkpoint <> ''").all() : [];
            for (const r of rows) reviewed.add(r.checkpoint);
          } finally { board.close(); }
        }
        const backlog = openRepairs(rows, db.prepare('SELECT packet,checkpoint FROM builds').all(), reviewed);
        const correctionsOnly = backlog.length > repairFloor;
        const candidates = correctionsOnly ? eligible.filter(r => isRepair(r[6])) : eligible;
        const repairDue = recent.length === 3 && recent.every(claim => !isRepair(claim.packet));
        const preferred = requested && candidates.find(r => r[1] === requested);
        const row = preferred || (requested && !correctionsOnly ? undefined : rankBuildPackets(candidates, first, repairDue, northOfBloorBuildings(JSON.parse(readFileSync(join(root,'game/public/world.json'),'utf8'))))[0]);
        // Knox was commissioned before the Sol ledger began.
        const knox='map-pipeline/reference/photos/knox-college/sources.md';
        const packet=row?.[6] ?? (!correctionsOnly && action==='assign' && value==='Knox College' && packetFile(knox)?knox:undefined);
        if(requested && !correctionsOnly && !packet) throw Error('No unclaimed ready packet for '+requested);
        if(packet) {
          const transferred=db.prepare('UPDATE builds SET worker=? WHERE packet=? AND worker=? AND checkpoint IS NULL').run(worker,packet,'Open transfer');
          if(!transferred.changes) db.prepare('INSERT INTO builds VALUES (?,?,?,?,NULL)').run(row?.[1]??value,worker,packet,new Date().toISOString());
        }
        current=active();
      }
      research=rows.find(r=>r[6]===current?.packet);
    }
    db.exec('COMMIT');
  } finally { db.close(); }
  if(action!=='status' && (current || action==='finish')) refreshBoard();
  if(current) printAssignment(current,research);
  return current;
}

if(!advance() && action!=='status'){
  console.log(wait?'Waiting for a ready research packet.':'No ready packet available. To wait: '+command('next',worker,'--wait'));
  if(wait) {
    for (;;) { await sleep(30000); if(advance()) break; }
  }
}
