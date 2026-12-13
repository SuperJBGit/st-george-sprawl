import {bancroftContact,addBancroftFixtures} from '../src/fp/bancroftContact.ts';
import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
const {transformSync}=req('rolldown/utils');
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {SegmentGrid}=await import('data:text/javascript;base64,'+Buffer.from(transformSync('SegmentGrid.ts',readFileSync(new URL('../src/world/SegmentGrid.ts',import.meta.url),'utf8')).code).toString('base64'));
const {parts}=JSON.parse(readFileSync(new URL('../public/massing.json',import.meta.url)));
const cc=parts.map(bancroftContact);
assert.deepEqual(cc.flatMap((p,i)=>p===parts[i]?[]:[i]),[1086,1096,1097]);
const grid=new SegmentGrid(8);
for(const p of cc)if(p.n==='Bancroft Hall')grid.addPolyline(p.r[0],true);
grid.finalize();
let tests=0;
for(let x=486.15;x<512;x+=.1){
  const hit=grid.raycast(x,1138,x,1128);
  const z=1138-10*hit;
  assert.ok(Math.abs(z-(x<507.01?1130.45:1130.98))<1e-5,[x,z].join(','));
  tests++;
}
for(let x of [483,514,519])assert.ok(Math.abs(1138-10*grid.raycast(x,1138,x,1128)-1136.05)<.03);
const walk=new SegmentGrid(8);
for(const p of cc)if(p.n==='Bancroft Hall')walk.addPolyline(p.r[0],true);
addBancroftFixtures(walk);walk.finalize();
for (const x of [488.2,491.6,507.8])assert.ok(walk.raycast(x,1137,x,1131.2)===1,x);
for (const x of [486.6,490.5,493.4,499,506,510.8,496.1,508.71])assert.ok(walk.raycast(x,1137,x,1131.2)<1,x);
console.log('PASS',tests,'contact lines, 3 unchanged walls, 3 clear paths and 8 fixtures');
