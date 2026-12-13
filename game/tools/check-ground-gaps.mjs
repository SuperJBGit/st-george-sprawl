// Screen authored walls only. A missing ray is a review lead, never permission to close a passage.
import {writeFile} from 'node:fs/promises';
import {missingWallRuns} from './missing-wall-runs.mjs';
const results=[];
const heights=[.14,.88,1.65,2.65,3.6,4.8];

function inspect(group,{a,b,label},seams) {
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length<.5)return [];
  const ux=dx/length,uz=dz/length,n=Math.ceil(length/.1),step=length/n;
  const hit=new Uint8Array(n);
  // Slice triangles at each probe height and rasterize the resulting segments along the wall.
  for(const mesh of group.children) {
    const pos=mesh.geometry.attributes.position.array;
    for(let j=0;j<pos.length;j+=9) {
      const min=Math.min(pos[j+1],pos[j+4],pos[j+7]),max=Math.max(pos[j+1],pos[j+4],pos[j+7]);
      if(min>4.8||max<.14)continue;
      for(let h=0;h<heights.length;h++){
        const y=heights[h];if(y<min||y>=max)continue;
        let x0,z0,x1,z1;
        for(let q=0;q<3;q++){
          const i=j+q*3,k=j+((q+1)%3)*3;
          if((pos[i+1]>y)===(pos[k+1]>y))continue;
          const f=(y-pos[i+1])/(pos[k+1]-pos[i+1]);
          const x=pos[i]+(pos[k]-pos[i])*f-a[0],z=pos[i+2]+(pos[k+2]-pos[i+2])*f-a[1];
          if(x0===undefined){x0=x*ux+z*uz;z0=x*uz-z*ux;}
          else{x1=x*ux+z*uz;z1=x*uz-z*ux;}
        }
        if(x1===undefined||Math.abs(x1-x0)<1e-7)continue;
        const start=Math.max(0,Math.ceil(Math.min(x0,x1)/step-.500001));
        const end=Math.min(n-1,Math.floor(Math.max(x0,x1)/step-.499999));
        for(let i=start;i<=end;i++)if(Math.abs(z0+(z1-z0)*((i+.5)*step-x0)/(x1-x0))<=3.5)hit[i]|=1<<h;
      }
    }
  }
  const point=i=>[+(a[0]+i*step*ux).toFixed(2),+(a[1]+i*step*uz).toFixed(2)];
  const gaps=[];
  for(let i=0;i<n;){
    const mask=hit[i],start=i++;
    while(i<n&&hit[i]===mask)i++;
    // A void from the ground all the way through the highest sample used
    // to be ignored. Record these separately, including small corner returns.
    if (mask===0 && i-start>=2) {
      seams.push({label,a:point(start),b:point(i),width:+((i-start)*step).toFixed(2),
        interior:start>0 && i<n, kind:'no authored surface below 4.8 m'});
      continue;
    }
    if((mask&7)===7 || !(mask&56) || i-start<2)continue;
    gaps.push({label,a:point(start),b:point(i),width:+((i-start)*step).toFixed(2),missingAt:heights.slice(0,3).filter((_,j)=>!(mask&(1<<j)))});
  }
  return gaps;
}
// Fast model-only checks. The browser harness also checks intersections with the surrounding city.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Box3, MeshBasicMaterial } from 'three';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const data = name => readFile(new URL('../public/' + name, import.meta.url), 'utf8').then(JSON.parse);
const [world, massing] = await Promise.all([data('world.json'), data('massing.json')]);
const vite = await createServer({
  root, configFile: false, server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
try {
  const [{ MODELS }, { Kit }] = await Promise.all([
    vite.ssrLoadModule('/src/fp/kit/models.ts'), vite.ssrLoadModule('/src/fp/kit/kit.ts'),

  ]);
  for (const model of MODELS) {
    const materials = new Map();
    const kit = new Kit({ get(key) {
      if (typeof key !== 'string' || !key.trim()) throw Error('Missing material in ' + model.name);
      if (!materials.has(key)) materials.set(key, { mat: new MeshBasicMaterial(), tile: 1 });
      return materials.get(key);
    } });
    const names = new Set([model.name, ...(model.replaces ?? [])]);
    model.build(kit, { world, parts: massing.parts.filter(p => names.has(p.n)) });
    const group = kit.finish();
    const box = new Box3().setFromObject(group);
    if (box.isEmpty() || ![...box.min.toArray(), ...box.max.toArray()].every(Number.isFinite)) {
      throw Error('Invalid geometry for ' + model.name);
    }
    const walls=model.facades??[];
    const seams=[];
    const suspects=walls.flatMap(w=>inspect(group,w,seams));
    const footprints=world.buildings.filter(b=>names.has(b.n));
    const leads=footprints.flatMap(b=>missingWallRuns(b.r,walls));
    results.push({name:model.name,overlay:!!model.overlay,registered:walls.length,footprints:footprints.length,suspects,leads,seams});
    for(const mesh of group.children)mesh.geometry.dispose();
    for(const entry of materials.values())entry.mat.dispose();
  }
  const rank = r => r.suspects.reduce((sum,s) => sum+s.width*s.missingAt.length,0);
  results.sort((a,b)=>rank(b)-rank(a) || b.leads.length-a.leads.length);
  const total=k=>results.reduce((n,r)=>n+r[k].length,0);
  console.log(results.length,'models,',results.filter(r=>r.suspects.length).length,'with lower-level leads,',total('suspects'),'runs,',total('leads'),'unregistered edges',total('seams'),'full-height leads');
  const out=new URL('../../handoff/release-audit/',import.meta.url);
  await writeFile(new URL('ground-check.json',out),JSON.stringify(results,null,2)+'\n');
  await writeFile(new URL('ground-check.md',out),['# Campus wall review','',
    'Run `node game/tools/check-ground-gaps.mjs` after a release. See [coordinates by segment](ground-check.json). These are inspection leads. No model has been declared defective by this test. Overlay backing, legitimate passages, plinths and deep recesses can trigger it.',
    '', 'Inspect lower runs first, then unregistered footprint edges, then model-only sites without an exact footprint link. Check both directions at 1.2 m and the underside at 0.45 m. Log confirmed defects or intentional openings against exact endpoints. Use the existing dispatcher revision for a confirmed geometry fix, or one research packet per building if a side needs sources. Keep unknown walls provisional. Never seal a working passage. Recheck after integration.',
    '', '| Building | Lower runs | Unregistered edges ≥6 m | Exact footprint links | Full-height leads |','|---|---:|---:|---:|---:|',
    ...results.map(r=>'| '+r.name+' | '+r.suspects.length+' | '+r.leads.length+' | '+r.footprints+' | '+r.seams.length+' |')
  ].join('\n')+'\n');
} finally { await vite.close(); }
