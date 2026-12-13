import {collegeSiteBriefs} from './college-sites.mjs';
import { builders, researcher, retiringResearcher } from './campus-roster.mjs';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, posix } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { DatabaseSync } from 'node:sqlite';
import { missingWallRuns } from './missing-wall-runs.mjs';
import { corridorBuildings, collegeFrontages, northOfBloorBuildings } from './corridor-buildings.mjs';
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
    if (!Object.hasOwn(lanes,worker) || !name || !focus || ![queued,gap,active,ready,field,skip,'Earlier packet'].includes(status)) fail('Invalid queue item: '+line);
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
  const map = json(join(root,'game/public/world.json'));
  const world = map.buildings;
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
  const candidates = [], gaps=[];
  const installed=json(join(root,'game/public/coverage-evidence.json'));
  const marked=[...installed.facades,...(installed.uncertainFacades??[])];
  for (const f of worklist.footprints) {
    const b=byName.get(f.name);
    if (!f.name || /[|\r\n]/.test(f.name) || f.group!=='uoft-candidate' || f.cityMatch!=='unique-name' || !b) continue;
    if (authored.has(slug(f.name))) {
      const walls=marked.filter(m=>m.building===f.name);
      const missing=missingWallRuns(b.r,walls);
      if (missing.length) gaps.push({name:f.name,missing});
      continue;
    }
    if (f.customCityFacade) continue;
    const ring=b.r[0], xs=[], zs=[];
    for(let i=0;i<ring.length;i+=2) {xs.push(ring[i]);zs.push(ring[i+1]);}
    const x=(Math.min(...xs)+Math.max(...xs))/2, z=(Math.min(...zs)+Math.max(...zs))/2;
    candidates.push({name:f.name,x,z});
  }
  const college=collegeFrontages(map), briefs=collegeSiteBriefs(map);
  for(const name of briefs.keys()) college.set(name,['College Street']);
  return {authored,candidates,gaps,college,briefs,north:northOfBloorBuildings(map)};
}

function replenish(rows, {authored,candidates,gaps,north}) {
  for (const row of rows) if (row.status===queued && authored.has(slug(row.name))) row.status=skip;
  for (const row of rows) if (pending(row)) row.worker = researcher;
  const prefix='Owner priority. Missing façade pass.';
  const available=gaps.filter(g=>!rows.some(r=>r.name===g.name && (pending(r)||r.status===active||r.status===field||r.focus.startsWith(prefix))));
  const priority=['Myhal Centre for Engineering Innovation and Entrepreneurship','Gerstein Science Information Centre','University College'];
  const rank=name=>priority.includes(name)?priority.indexOf(name):priority.length;
  available.sort((a,b)=>Number(north.has(a.name))-Number(north.has(b.name))||rank(a.name)-rank(b.name)||b.missing[0].length-a.missing[0].length);
  if (!rows.some(r=>pending(r)&&r.focus.startsWith(prefix)) && available.length) {
    const g=available[0];
    const leads=g.missing.slice(0,3).map(w=>(w.ringIndex?'court ':'')+'('+w.a+') to ('+w.b+')').join('; ');
    rows.unshift({worker:researcher,name:g.name,focus:prefix+' Inspect the current mesh, assigned packets and published map. Unmarked footprint leads: '+leads+'. Check the whole building. Find sources for each genuinely unbuilt side and return one fresh gap-pass packet to a builder. If only map coverage is missing, report the existing mesh to the coordinator. Record a specific field shot for unseen walls.',status:gap,start:'—',finish:'—',packet:'—',shot:'—'});
  }
  const used=new Set(rows.map(r=>r.name));
  {
    const worker = researcher, anchor = lanes[worker];
    const ranked=candidates.filter(c=>!used.has(c.name)).sort((a,b)=>
      Number(north.has(a.name))-Number(north.has(b.name)) || Math.hypot(a.x-anchor[0],a.z-anchor[1])-Math.hypot(b.x-anchor[0],b.z-anchor[1]) || a.name.localeCompare(b.name));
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
  if (!['requests','college','corridors','status','next','finish','field','revision'].includes(action) || (['requests','college','corridors','status'].includes(action) ? worker : !Object.hasOwn(lanes,worker)) ||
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
        if(row.focus.startsWith('Owner priority. Missing façade pass.')) {
          if(rows.some(other=>other!==row && other.packet===path)) fail('Use a new packet path for this follow-up.');
        }
        Object.assign(row,{status:result,finish:now,packet:path,shot:shot??'—'});
      }
    }
    const sites=inventory();
    if(action==='requests') {
      // Explicit owner requests use the same writer lock as normal claims.
      const requested = [
  ["Claude T. Bissell Building", "Street gap review 2026-12-12. World 24. Full exterior including signed 140 entrance, St George steps, lower corridor and underside, Robarts link and bearings, side returns, rear and court. Preserve verified Inforum and ramp sections. Separate existing conditions from proposals. Extend exterior-source-research.md. Carry forward the earlier evidence into one fresh whole-building packet with paired views and a gap list."],
  ["Robarts Library", "Street gap review 2026-12-12. World 4. Audit the original library all around including lower floors and open undersides, St George, Sussex, Harbord, loading edges and Huron. Resolve connectors at the Robarts ends only. Keep the verified Common and tower work. Extend remaining-sides.md and gap-pass-20261203.md. Carry forward the earlier evidence into one fresh whole-building packet with paired views and a gap list."],
  ["Lassonde Mining Building", "Street gap review 2026-12-12. World 40. Use Street View from both directions along College and King’s College Road, multiple dates and leaf-off views. Resolve missing lower bays, east pavilion, returns, north and east sides where visible. Verify which gaps are real openings. Extend college-gap-pass-20261204.md. Carry forward the earlier evidence into one fresh whole-building packet with paired views and a gap list."],
  ["Thomas Fisher Rare Book Library", "Street gap review 2026-12-12. World 21. Check the remaining Fisher-side junction, bridge jambs, lower glazing and underside from St George, Harbord and the west return. Preserve checked bevels and real openings. Extend remaining-sides.md. Carry forward the earlier evidence into one fresh whole-building packet with paired views and a gap list."],
  ["J. Robert S. Prichard Alumni House", "World 77. Front campus. Identify entrances, windows and recesses on all sides. Check the back, side returns, low walls and adjacent landscaping or siding with current and leaf-off photographs. Preserve walkways. Keep Muzzo Family Alumni Hall separate."],
  ["Elmsley Hall", "Street gap review 2026-12-12. South stepped bays. See handoff/release-audit/street-46.jpg. Stock red windows appear below buff masonry from grade through 3.58 m. Locate the actual connector and its lower returns. Try winter obliques and residence tours. Preserve any real passage."],
  ["Wilson Hall", "Street gap review 2026-12-12. Match the west courtyard at grade and the curving raised wing at X489–502 Z989–1002. Check the exact limit of the opening, columns and glass base against walker-level photos. Get the current Ivey entrance, especially the east number 20 return."],
  ["Gerstein Science Information Centre", "Street gap review 2026-12-12. Resolve the short ground return at the Morrison reading-room end near X1037 Z1119, the recessed link and Samuel. Check for an exposed underside against winter obliques before proposing any closing wall."],
  ["Loretto College", "Street gap review 2026-12-12. Look for the unmodelled east wall and north arches, then confirm south and west grade and stair. Do not repeat the current west-only packet."],
  ["Academic Wood Tower", "Model the missing tower above the low podium by Goldring, Devonshire Place. Existing City parts 1832, 1834 and 1841 only reach 18 m. Reconcile the as-built upper volume, north glazed timber frame, side fins and podium joins against dated construction and winter photos and the U of T project page https://updc.utoronto.ca/project/academic-wood-tower/. Keep Munk and Goldring separate. Flag design-only details."],
  [
    "Soldiers' Tower west arcade",
    "Locate the small structure immediately west of the tower. Trace City part 177 (X916.41–923.85, Z948.26–962.70) against photos, UC, the Memorial Screen, garden and west arch. Resolve whether the anonymous siding shell is spurious. Build the actual structure, stone returns and open spans as a separate model. Preserve the tower and verified passage."
  ],
  [
    "University of Toronto Schools",
    "Rear correction and completion. Supplement gap-pass-20261204.md in a fresh packet. Resolve the south cap, inner court, atrium backs and wing intersections from construction, winter, neighbouring and reverse views. Retain seven checked intervals. Identify any unsupported residuals."
  ],
  [
    "MaRS Discovery District",
    "College and University corner, historic hospital frontage, towers, entrances, atrium and connections to Phase 2. Register the interface but leave Phase 2 geometry to its own packet."
  ],
  [
    "MaRS Phase 2",
    "West tower and podium. Check all sides, service elevations, lower glazing, College and University approaches and the link to the main MaRS building. Distinguish City parts 3228–3230 and 3237 from the main complex."
  ],
  [
    "Whitney Block",
    "Queen’s Park government complex, including central tower, connecting wings, all street frontages and courtyard evidence. Exclude Whitney Hall residence."
  ],
  [
    "Royal Ontario Museum",
    "Bloor and Queen’s Park, Crystal facets and soffits, heritage wings, rotunda entrance, Philosopher’s Walk and south returns. Establish massing and all public approaches."
  ],
  [
    "TELUS Centre for Performance and Learning",
    "Royal Conservatory on Bloor, Koerner Hall, glass lobby, Philosopher’s Walk, west and south faces and heritage junctions. Distinguish from Conservatory Tower."
  ],
  [
    "Varsity Arena",
    "Enclosed ice arena, entrances, roof, service side and connections to the stadium. Separate the arena footprint from Varsity Pavilion and football stands."
  ]
];
      const promoted=[];
      for (const [name,brief] of requested) {
        const focus='Owner request 2026-12-12. '+brief;
        if (rows.some(r=>r.name===name && (r.focus===focus || r.status===active))) continue;
        const index=rows.findIndex(r=>r.name===name && pending(r));
        const row=index<0 ? {worker:researcher,name,start:'—',finish:'—',packet:'—',shot:'—'} : rows.splice(index,1)[0];
        row.focus=focus;
        row.status=sites.authored.has(slug(name)) ? gap : queued;
        promoted.push(row);
      }
      rows.unshift(...promoted);
      // Preserve the source trail without dispatching the old and refreshed packets twice.
      const superseded=new Set([
        "map-pipeline/reference/photos/claude-t-bissell-building/exterior-source-research.md",
        "map-pipeline/reference/photos/robarts-library/remaining-sides.md",
        "map-pipeline/reference/photos/lassonde-mining-building/college-gap-pass-20261204.md",
        "map-pipeline/reference/photos/thomas-fisher-rare-book-library/remaining-sides.md"
]);
      for(const row of rows) if(row.status===ready && superseded.has(row.packet)) row.status='Earlier packet';

    }
    if(action==='corridors') enqueueCorridors(rows, sites);
    if(action==='college') {
      const known = new Set(rows.map(r=>r.name));
      let added = 0;
      for (const name of sites.college.keys()) {
        if (known.has(name) || /[|\r\n]/.test(name)) continue;
        rows.push({worker:researcher,name,focus:sites.briefs.get(name) ?? 'College Street between Spadina and University. Trace the podium, towers, side returns and remaining visible elevations. Reuse verified photos and record gaps by wall.',status:sites.authored.has(slug(name))?gap:queued,start:'—',finish:'—',packet:'—',shot:'—'});
        known.add(name);
        added++;
      }
      console.log(sites.college.size+' registered College Street frontages. Added '+added+' research assignments.');
    }
    replenish(rows,sites);
    let current=rows.find(r=>r.worker===worker && r.status===active);
    if(!current && !revision && worker===researcher) {
      const pendingRows=rows.filter(r=>r.worker===worker && pending(r));
      const local=pendingRows.filter(r=>!sites.north.has(r.name));
      const eligible=local.length ? local : pendingRows;
      const college=eligible.filter(r=>sites.college.has(r.name));
      const requested=eligible.filter(r=>r.focus.startsWith('Owner request '));
      const streetGaps=requested.filter(r=>r.focus.includes('Street gap review 2026-12-12'));
      const waiting=streetGaps.length ? streetGaps : requested.length ? requested : college.length ? college : eligible;
      const last=rows.filter(r=>r.finish===now && [ready,field].includes(r.status)).find(r=>r.name===building);
      current=(last?.focus.startsWith('Owner priority. Missing façade pass.') && waiting.find(r=>!r.focus.startsWith('Owner priority. Missing façade pass.'))) || waiting[0];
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
    if(action!=='requests' && action!=='corridors' && action!=='college') console.log(current ? worker+' → '+current.name+'\n'+current.focus+
      '\nContinue this claim in the same turn after an interim handoff update. Trace the whole exterior. For vegetation across a facade, record the visible trunk or bed, approximate crown span and height against the bays, spacing, season and camera. Seek a second angle and a leaf-off view for the wall behind it. For weak or hidden walls run distinct follow-up searches using old names, addresses, winter and construction shots, planning PDFs, architect and contractor portfolios, neighbouring reverse views, campus events and tours. Inspect images and record attempted angles before any field request. Include only useful exterior views. Exclude interiors unless a named external detail is visible and needed. Prioritize ground, corners and undersides. Identify significant adjoining siding, retaining edges, fences and seasonal planting with location and source. Match summer and leaf-off views. Use place-index.json and the assigned world footprint to verify names, street numbers and limits. Record a field request if signage cannot be established. Record sources or searched gaps for each wall in the packet’s adjacent .facades.json. See game/docs/modelling-playbook.md.' : worker===retiringResearcher ? worker+' — research slot retired; handoff complete.' : worker+' — campus inventory exhausted.');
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
