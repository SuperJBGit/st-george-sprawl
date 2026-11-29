import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { ensureReviewQueue } from './review-handoff.mjs';
import { checkpointUseFile, verifyPublication } from './facade-inventory.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const docs = join(root, 'game/docs');
const records = join(root, 'handoff/worker-checkpoints');
const start = '<!-- current-production -->', end = '<!-- /current-production -->';
import { builders, researcher, retiringResearcher, openRepairs, repairFloor } from './campus-roster.mjs';
const researchers = [researcher, retiringResearcher];
const localTime = date => new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Toronto',dateStyle:'short',timeStyle:'short'}).format(date);
const cell = value => String(value).replace(/[\r\n]+/g,' ').replaceAll('|','&#124;').replaceAll('<','&lt;');
const line = values => '| '+values.map(cell).join(' | ')+' |';

function researchRows() {
  const text = readFileSync(join(docs,'sol-research-queue.md'),'utf8');
  const body = text.split('<!-- sol-rows -->')[1]?.split('<!-- /sol-rows -->')[0];
  if (!body) throw Error('Missing research queue');
  return body.trim().split(/\r?\n/).slice(2).map(row=>row.split('|').slice(1,-1).map(v=>v.trim()));
}

export function refreshBoard(args = []) {
  // Read the source ledgers only after taking the common board lock. Queue callers
  // have already committed, so a delayed refresher always sees current claims.
  const db = new DatabaseSync(join(records,'production-board.sqlite'));
  const filename = join(docs,'building-queue.md'), temp = filename+'.'+randomUUID()+'.tmp';
  try {
    db.exec('PRAGMA busy_timeout=20000; BEGIN IMMEDIATE; CREATE TABLE IF NOT EXISTS notes(worker TEXT PRIMARY KEY, building TEXT, detail TEXT, stamp TEXT); CREATE TABLE IF NOT EXISTS reviews(building TEXT PRIMARY KEY, stage TEXT, detail TEXT, stamp TEXT, checkpoint TEXT)');
    ensureReviewQueue(db);
    const ledger = new DatabaseSync(join(records,'builder-handoffs.sqlite'),{readOnly:true});
    let builds;
    try { builds=ledger.prepare('SELECT * FROM builds ORDER BY started, rowid').all(); } finally { ledger.close(); }
    const research=researchRows(), now=localTime(new Date());
    const [action, name, field, detail]=args;
    if (args.length && !(action==='refresh' && args.length===1)) {
      if (!(args.length===4 || (args.length===5 && action==='review')) || ![name,field,detail].every(s=>s?.trim())) throw Error('Use note WORKER BUILDING UPDATE or review BUILDING STAGE NEXT_ACTION [CHECKPOINT.zip]');
      if (action==='note' && [...researchers,...builders].includes(name)) {
        db.prepare('INSERT OR REPLACE INTO notes VALUES (?,?,?,?)').run(name,field,detail,now);
      } else if(action==='review') {
        const checkpoint=builds.filter(b=>b.name===name && b.checkpoint).at(-1)?.checkpoint??'';
        if (args.length===5 && args[4]!==checkpoint) throw Error('A different checkpoint is current for '+name+'. Review it before recording a release.');
        const use=checkpoint && checkpointUseFile(records,checkpoint);
        if (use && /^published\b/i.test(field)) {
          const receipt=db.prepare('SELECT report FROM visual_reviews WHERE checkpoint=? AND finished IS NOT NULL').get(checkpoint);
          if (!receipt) throw Error('Finish the independent wall review before publishing this checkpoint.');
          verifyPublication(JSON.parse(readFileSync(use,'utf8')),receipt.report,
            JSON.parse(readFileSync(join(root,'game/public/coverage-evidence.json'),'utf8')),name);
        }
        if (checkpoint) db.prepare('INSERT OR IGNORE INTO decided_checkpoints VALUES (?)').run(checkpoint);
        db.prepare('INSERT OR REPLACE INTO reviews VALUES (?,?,?,?,?)').run(name,field,detail,now,checkpoint);
      } else throw Error('Unknown board action or worker');
    }
    const reviews=db.prepare('SELECT * FROM reviews ORDER BY building').all();
    const notes=db.prepare('SELECT * FROM notes ORDER BY worker').all();
    const inspections=db.prepare('SELECT checkpoint,building,worker,started,finished,report_path FROM visual_reviews ORDER BY started').all();
    const reviewed = new Set(db.prepare('SELECT v.checkpoint FROM visual_reviews v JOIN decided_checkpoints c USING(checkpoint) WHERE v.finished IS NOT NULL').all().map(r=>r.checkpoint));
    const backlog = openRepairs(research, builds, reviewed);
    const ready=research.filter(r=>r[3]==='Packet ready' && !builds.some(b=>b.packet===r[6]));
    const lines=[start,'## Current assignments and release decisions','',
      'Updated '+now+' Toronto. These are recorded assignments. The agent view shows live execution. Earlier tables below this section are historical snapshots.','',
      '| Worker | Assignment | Recorded start (Toronto) |','| --- | --- | --- |'];
    for(const worker of researchers) {
      const r=research.find(r=>r[0]===worker && r[3]==='Researching');
      if (worker === retiringResearcher && !r) continue;
      lines.push(line([worker,r?.[1]??'Open research slot',r?.[4]??'—']));
    }
    for(const worker of builders) {
      const b=builds.find(b=>b.worker===worker && !b.checkpoint);
      lines.push(line([worker,b?.name??'Open build slot',b?localTime(new Date(b.started)):'—']));
    }
    const assigned=inspections.find(r=>!r.finished);
    lines.push(line(['Volta',assigned?'Visual review · '+assigned.building:'Waiting for a checkpoint',assigned?localTime(new Date(assigned.started)):'—']));
    lines.push('','### Release decisions','','| Building or revision | Stage | Reason and next action | Decision recorded (Toronto) |','| --- | --- | --- | --- |');
    for(const row of reviews) lines.push(line([row.building,row.stage,row.detail,row.stamp]));
    const decided=new Set(db.prepare('SELECT checkpoint FROM decided_checkpoints').all().map(r=>r.checkpoint));
    for(const b of builds.filter(b=>b.checkpoint && !decided.has(b.checkpoint))) {
      const slug=b.packet.split('/photos/')[1]?.split('/')[0];
      const gallery=b.checkpoint.slice(0,-4)+'/map-pipeline/reference/photos/'+slug+'/builder-review/index.html';
      const detail=existsSync(join(records,gallery))?'[Final renders](../../handoff/worker-checkpoints/'+gallery+') · [Builder findings](../../handoff/worker-checkpoints/'+gallery.replace(/index\.html$/,'findings.md')+') · '+b.checkpoint:b.checkpoint;
      const inspection=inspections.find(r=>r.checkpoint===b.checkpoint);
      const stage=inspection?.finished?'Visual report ready for coordinator':inspection?'Visual review in progress':'Awaiting visual review';
      const walls=checkpointUseFile(records,b.checkpoint);
      const wallLink=walls?' · [Wall decisions](../../handoff/worker-checkpoints/'+gallery.replace(/index\.html$/,'facade-use.json')+')':'';
      lines.push(line([b.name,stage,detail+wallLink+(inspection?.finished?' · '+inspection.report_path:''),inspection?.finished?localTime(new Date(inspection.finished)):'—']));
    }
    lines.push('','### Research and field photos','',
      'Returned work awaiting a builder ('+ready.filter(r=>r[6].split('/').at(-1).startsWith('revision-')).length+'): '+(ready.filter(r=>r[6].split('/').at(-1).startsWith('revision-')).sort((a,b)=>a[5].localeCompare(b[5])).map(r=>cell(r[1])).join(', ')||'None')+'. '+backlog.length+' open through independent review and coordinator disposition. Above '+repairFloor+', all new claims take eligible corrections; if all are owned, builders wait. At five or fewer, ordinary assignments resume with one correction after three other claims.','',
      'Ready research packets awaiting a builder ('+ready.length+'): '+(ready.map(r=>cell(r[1])).join(', ')||'None')+'.','');
    for(const r of research.filter(r=>r[3]==='Needs field photo')) lines.push('- **'+cell(r[1])+'** — '+cell(r[7]));
    lines.push('','[All packets, research dates and optional field shots](sol-research-queue.md). [Dated visual comparisons and review findings](coordinator-review-2026-11-25.md).','',
      '### Worker updates','','Claims and handoffs refresh this section automatically. From staging, invoke the saved project’s `game/tools/production-board.mjs` with Node. Use `note WORKER "BUILDING" "blocker or progress and next action"` for a meaningful change. Each worker owns one note. The coordinator records release decisions with `review "BUILDING" "STAGE" "REASON AND NEXT ACTION"`. Following a ledger or publication repair, use `refresh`.','');
    for(const n of notes) lines.push('- '+cell(n.worker)+' · '+cell(n.stamp)+' · '+cell(n.building)+' — '+cell(n.detail));
    lines.push(end);
    const board=readFileSync(filename,'utf8'), at=board.indexOf(start), stop=board.indexOf(end);
    if ((at<0)!==(stop<0) || (at>=0 && (stop<at || at!==board.lastIndexOf(start) || stop!==board.lastIndexOf(end)))) throw Error('Invalid production board markers');
    const anchor=board.indexOf('## Recently updated');
    if(at<0 && anchor<0) throw Error('Missing board insertion point');
    const output=at<0?board.slice(0,anchor)+lines.join('\n')+'\n\n'+board.slice(anchor):board.slice(0,at)+lines.join('\n')+board.slice(stop+end.length);
    if(output!==board) { writeFileSync(temp,output,{flag:'wx'}); renameSync(temp,filename); }
    db.exec('COMMIT');
  } finally { rmSync(temp,{force:true}); db.close(); }
}

if(process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) refreshBoard(process.argv.slice(2));
