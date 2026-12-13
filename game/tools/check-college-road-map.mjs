import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
import {resolve} from 'node:path';
const json=async p=>JSON.parse(await readFile(p,'utf8'));
const root=resolve('game'),w=await json('game/public/world.json'),e=await json('game/public/coverage-evidence.json');
const v=await createServer({root,configFile:false,server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try{
 const {streetRoute}=await v.ssrLoadModule('/src/fp/progressGeometry.ts');
 const packets=['kings-college-road','kings-college-road-approaches'];
 for(const packet of packets){
  for(const row of await json('map-pipeline/reference/'+packet+'/coverage-streets.json')){
   assert.ok(e.streets.some(r=>r.work===row.work && JSON.stringify(r.a)===JSON.stringify(row.a)));
   const route=streetRoute(w.roads,row);assert.ok(route?.length>=2,row.work);
   console.log(row.work,route.length,'connected map points');
  }
 }
 for(const site of await json('map-pipeline/reference/kings-college-road-approaches/coverage-sites.json'))
  assert.ok(e.sites.some(v=>v.name===site.name && v.x===site.x && v.z===site.z));
 assert.ok(e.streets.some(v=>v.work==='Road profile and curb' && v.a[1]===1295 && v.b[1]===1304));
}finally{await v.close();}
