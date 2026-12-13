// Find mapped objects before placing a building's photo-supported border details.
// Usage: node game/tools/inspect-site.mjs x z [radiusMetres]
import {readFileSync} from 'node:fs';
const [x,z,r=6] = process.argv.slice(2).map(Number);
if (![x,z,r].every(Number.isFinite)||r<=0||r>100)throw Error('Expected world X Z [radius in metres, max 100]');
const load=name=>JSON.parse(readFileSync(new URL('../public/'+name+'.json',import.meta.url),'utf8'));
const street=load('street'), world=load('world');
const places=load('place-index');
function proximity(line, closed=false) {
  let nearest=Infinity;
  for(let i=closed?0:2;i<line.length;i+=2) {
    const j=i===0?line.length-2:i-2;
    const dx=line[i]-line[j],dz=line[i+1]-line[j+1];
    const t=Math.min(1,Math.max(0,((x-line[j])*dx+(z-line[j+1])*dz)/(dx*dx+dz*dz||1)));
    nearest=Math.min(nearest,Math.hypot(x-line[j]-t*dx,z-line[j+1]-t*dz));
  }
  return nearest;
}
const matches=[];
function hit(kind,distance,description){
  if(distance<=r)matches.push({kind,metres:+distance.toFixed(2),description});
}
for(const [category,rows] of Object.entries(street)){
  if(!Array.isArray(rows))continue;
  for(const [i,entry] of rows.entries())hit(category,Math.hypot(x-entry[0],z-entry[1]),i+' @ '+entry.slice(0,2).join(', '));
}
for(const [i,b] of world.buildings.entries()){
  const name=b.n||places[i]?.name||places[i]?.address||'unnamed';
  hit('building edge',Math.min(...b.r.map(ring=>proximity(ring,true))),i+' · '+name);
}
for(const kind of ['roads','paths']){
  for(const [i,p] of world[kind].entries()){
    hit(kind+' centre',proximity(p.p),i+' · '+(p.n||'unnamed')+' · '+p.w+' m wide');
  }
}
console.table(matches.sort((a,b)=>a.metres-b.metres));
console.log('Plan distances only. Inspect the City scene and grade for procedural fixtures, newer planting, paths and adjacent models.');
