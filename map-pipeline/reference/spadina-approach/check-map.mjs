import {readFile,writeFile} from 'node:fs/promises';
import {streetRoute} from '../../../game/src/fp/progressGeometry.ts';
const read=async path=>JSON.parse(await readFile(path,'utf8'));
const folder='map-pipeline/reference/spadina-approach/';
const {roads}=await read('game/public/world.json');
const {streets}=await read('game/public/coverage-evidence.json');
const desired=(await read(folder+'coverage-streets.json')).streets;
const results=[];
for(const row of desired){
  const found=streets.filter(e=>e.name===row.name && e.work===row.work);
  if(found.length!==1 || JSON.stringify(found[0])!==JSON.stringify(row))throw Error('Map record mismatch: '+row.work);
  const route=streetRoute(roads,found[0]);
  if(!route || Math.hypot(route[0][0]-row.a[0],route[0][1]-row.a[1])>.01 ||
    Math.hypot(route.at(-1)[0]-row.b[0],route.at(-1)[1]-row.b[1])>.01)throw Error('Street projection mismatch: '+row.work);
  const length=route.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-route[i][0],p[1]-route[i][1]),0);
  results.push({work:row.work,length,route});
}
await writeFile(folder+'map-check.json',JSON.stringify(results,null,2));
console.log(results.map(r=>[r.work,r.length]));
