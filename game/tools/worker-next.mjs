import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { setTimeout as sleep } from 'node:timers/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const checkout=fileURLToPath(new URL('../../',import.meta.url));
const locations=join(checkout,'handoff/builder-workspaces.json');
const config=existsSync(locations)?JSON.parse(readFileSync(locations,'utf8')):{};
const root=resolve(config.saved??checkout), staging=resolve(config.staging??checkout);
const tools=join(root,'game/tools');
const [action,worker,...args]=process.argv.slice(2);
import { builders, researcher, retiringResearcher } from './campus-roster.mjs';
const researchers = [researcher, retiringResearcher];

async function main() {
  if (builders.includes(worker) || researchers.includes(worker)) {
    const builder=builders.includes(worker);
    if (!(builder?['next','finish']:['next','finish','field']).includes(action)) throw Error('Use next or finish for this worker, or field for research.');
    const script=join(tools,builder?'builder-handoff.mjs':'sol-research-queue.mjs');
    const child=spawnSync(process.execPath,[script,action,worker,...args],{cwd:staging,stdio:'inherit'});
    if (child.error) throw child.error;
    process.exitCode=child.status??1;
    return;
  }
  if (worker!=='Volta') throw Error('Use an assigned worker slot: '+[...builders,...researchers,'Volta'].join(', '));
  if (action==='report' && args.length===1) {
    const db=new DatabaseSync(join(root,'handoff/worker-checkpoints/production-board.sqlite'),{readOnly:true});
    try {
      const row=db.prepare('SELECT report FROM visual_reviews WHERE checkpoint=? AND finished IS NOT NULL').get(args[0]);
      if (!row) throw Error('No completed visual report for this checkpoint.');
      console.log(row.report);
    } finally { db.close(); }
    return;
  }
  const wait=action==='next' && args.length===1 && args[0]==='--wait';
  if (!(action==='next' && (!args.length || wait)) && !(action==='finish' && args.length===2))
    throw Error('Use next Volta [--wait], finish Volta CHECKPOINT.zip game/docs/NOTE.md or report Volta CHECKPOINT.zip.');
  const {reviewHandoff}=await import(pathToFileURL(join(tools,'review-handoff.mjs')));
  const {refreshBoard}=await import(pathToFileURL(join(tools,'production-board.mjs')));
  for (;;) {
    const claim=reviewHandoff({root,staging,worker,checkpoint:action==='finish'?args[0]:undefined,reportPath:args[1]});
    if (claim || action==='finish') refreshBoard();
    if (claim) {
      console.log([worker+' → '+claim.building,join(root,'handoff/worker-checkpoints',claim.checkpoint),
        'Reconcile the archived research inventory and facade-use.json row by row. For every [wall-id], record the visible interval, independent verdict, map disposition or remaining shot. Inspect side/rear at street height.',
        'Compare checkpoint views to the photos. Apply small, source-backed fixes in an isolated reviewer amendment; see AGENTS.md. Include the before/after, base and revised hashes, and checks. Recommend photographed approximations for provisional publication with exact map markers and follow-up notes.',
        'After saving the dated note: node game/tools/worker-next.mjs finish Volta '+claim.checkpoint+' game/docs/NOTE.md'].join('\n'));
      return;
    }
    if (!wait) { console.log('No unclaimed checkpoint. Use next Volta --wait to resume when one arrives.'); return; }
    await sleep(30000);
  }
}

try { await main(); } catch (err) { console.error(err.message); process.exitCode=1; }
