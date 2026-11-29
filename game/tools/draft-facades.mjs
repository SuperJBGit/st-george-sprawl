/** List real walls, or generate an editable first-pass model from measured bay runs. */
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const game = fileURLToPath(new URL('../', import.meta.url));
const read = async file => JSON.parse((await readFile(file,'utf8')).replace(/^\uFEFF/,''));
const [action, arg, selected] = process.argv.slice(2);
if (!arg || !['edges','build'].includes(action)) throw Error('Use edges "Building name" [city:part or world:index], or build measured-building.json');
const plan = action === 'build' ? await read(arg) : undefined;
const name = plan?.name ?? arg;
const [world,massing] = await Promise.all(['world.json','massing.json'].map(f=>read(join(game,'public',f))));
const shells = new Map();
for (const [kind,parts] of [['world',world.buildings],['city',massing.parts]]) {
  parts.forEach((p,i)=>{if(p.n===name) shells.set(kind+':'+i,p.r[0]);});
}
if (!shells.size) throw Error('No baked footprint or City part for '+name);
function edges(source) {
  const r=shells.get(source);
  if(!r) throw Error('Unknown wall source for '+name+': '+source);
  const points=[];
  for(let i=0;i<r.length;i+=2) points.push([r[i],r[i+1]]);
  const sides=points.map((a,i)=>({a,b:points[(i+1)%points.length]}));
  const winding=Math.sign(sides.reduce((sum,{a,b})=>sum+a[0]*b[1]-a[1]*b[0],0));
  return sides.map(({a,b},edge)=>{
    const dx=b[0]-a[0], dz=b[1]-a[1], length=Math.hypot(dx,dz);
    return {edge,a,b,length,out:length?[winding*dz/length,-winding*dx/length]:[0,0]};
  });
}
if(action==='edges') {
  if (!selected) console.log('Available sources: '+[...shells.keys()].join(', '));
  const source=selected ?? shells.keys().next().value;
  for(const {edge,a,b,length,out} of edges(source)) console.log(source,edge,a.join(','),'to',b.join(','),length.toFixed(2)+' m','out',out.map(v=>v.toFixed(3)).join(','));
} else {
  const {pattern,views,walls}=plan;
  if(typeof name!=='string'||!name.trim()||!pattern || ![pattern.width,pattern.height].every(v=>Number.isFinite(v)&&v>0) ||
      !Array.isArray(views)||!Array.isArray(walls)||!walls.length) throw Error('Specify name, window pattern in metres, views, and measured walls');
  const labels=new Set();
  const runs=walls.map(w=>{
    if(!w.label?.trim()||labels.has(w.label))throw Error('Each run needs a distinct label');
    labels.add(w.label);
    const face=edges(w.source)[w.edge], [start,end]=w.span??[0,1];
    if(!Number.isInteger(w.edge)||!face?.length||!(start>=0 && start<end && end<=1))throw Error('Invalid wall or fraction for '+w.label);
    if(!Array.isArray(w.views)||!w.views.length||w.views.some(i=>!Number.isInteger(i)||!views[i]?.ref))throw Error('Each wall needs a registered source view: '+w.label);
    if(!Number.isSafeInteger(w.bays)||w.bays<1||!Array.isArray(w.sills)||!w.sills.length||!w.sills.every(Number.isFinite))throw Error('Specify bay count and measured sills: '+w.label);
    const length=face.length*(end-start), pitch=w.pitch??length/w.bays;
    const first=w.firstCenter??(length-(w.bays-1)*pitch)/2;
    if(!Number.isFinite(pitch)||pitch<=0||!Number.isFinite(first)||first-pattern.width/2<-.001||
        first+(w.bays-1)*pitch+pattern.width/2>length+.001)throw Error('Window does not fit '+w.label);
    for(const cut of w.omit??[]) {
      if(!Number.isInteger(cut.row)||cut.row<0||cut.row>=w.sills.length||!Array.isArray(cut.bays)||
          cut.bays.some(col=>!Number.isInteger(col)||col<0||col>=w.bays))throw Error('Omitted bay outside '+w.label);
    }
    const point=t=>face.a.map((x,i)=>x+(face.b[i]-x)*t);
    const run={label:w.label,a:point(start),b:point(end),out:face.out,bays:w.bays,sills:w.sills};
    for(const k of ['pitch','firstCenter','omit'])if(w[k]!==undefined)run[k]=w[k];
    return run;
  });
  const poses=views.every(v=>v && typeof v.label==='string' && (v.earth ||
    [v.lat,v.lon].every(Number.isFinite) || [v.cam,v.look].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))));
  if(!poses)throw Error('Each review camera needs an actual pose');
  const slug=name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  if(!slug)throw Error('Building name needs a usable file name');
  const fmt=d=>JSON.stringify(d,null,2);
  const draft=[
    "import type { BuildingModel } from '../kit/models';",
    "import { drawWindowFacades, type FacadeRun } from '../kit/facadeBays';",
    '',
    '// Plan edges from the campus bake. Confirm each run against its own photographs.',
    ...walls.map(w=>'// '+JSON.stringify(w.label)+' '+w.source+' edge '+w.edge+' | view '+w.views.join(', ')),
    'const runs: FacadeRun[] = '+fmt(runs)+';',
    'const photoCounts = '+JSON.stringify(walls.map(w=>new Set(w.views.map(i=>views[i].ref)).size))+';',
    'const model: BuildingModel = {',
    '  name: '+JSON.stringify(name)+', overlay: true,',
    '  facades: runs.map(({label,a,b},i) => ({label,a,b,photos:photoCounts[i]})),',
    '  views: '+fmt(views)+',',
    '  build(k) { drawWindowFacades(k, '+fmt({...pattern,options:pattern.options??{}})+', runs); },',
    '};','export default model;','',
  ].join('\n');
  const directory=join(game,'.renders','facade-drafts');
  await mkdir(directory,{recursive:true});
  const output=join(directory,slug+'.model.ts');
  // A second run must never replace a modeller's edits.
  await writeFile(output,draft,{flag:'wx'});
  console.log(basename(output)+' · '+runs.length+' measured runs · '+directory);
}
