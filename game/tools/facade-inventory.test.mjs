import assert from 'node:assert/strict';
import test from 'node:test';
import { validateInventory, validateUse, verifyPublication } from './facade-inventory.mjs';

const packet = {building:'College',walls:[
  {id:'front',wall:'front corner',directions:['N','E'],sources:['corner.jpg'],detail:'Two bays'},
  {id:'rear',wall:'rear court',directions:['S'],sources:['court.jpg'],detail:'Above grade'},
  {id:'west',wall:'west joint',directions:['W'],sources:[],detail:'Abutting neighbour',searches:['West lane winter reverse'],fieldShot:'Request an owner view of the joint.'}
]};
const use = {walls:[
  {id:'front',label:'Front',views:['v0'],status:'built',note:'Both visible bays'},
  {id:'rear',label:'Court',views:['v1'],status:'provisional',note:'Upper bays only'},
  {id:'west',status:'gap',note:'Shell'}
]};
const gallery = {facadeLabels:['Front','Court'],frames:[
  {id:'v0',source:'corner.jpg'}, {id:'v1',source:'court.jpg'}, {id:'from-ne',source:'court.jpg'}
]};
const run = (result,frames=gallery) => validateUse(packet,result,frames,'gallery','root');
test('research distinguishes missing compass sides and field gaps',()=>{
  validateInventory(packet,'College');
  assert.throws(()=>validateInventory({...packet,walls:packet.walls.slice(0,2)},'College'),/sector: W/);
  assert.throws(()=>validateInventory({...packet,walls:[{...packet.walls[2],searches:[]}]},'College'),/searches/);
});
test('secondary elevations need a model label and their own sourced view; diagonals may cover two walls',()=>{
  run(use);
  assert.throws(()=>run({walls:use.walls.slice(0,1)}),/every researched interval/);
  for (const id of ['v0','from-ne']) {
    const wrong=structuredClone(use); wrong.walls[1].views=[id]; assert.throws(()=>run(wrong),/source|photographic/);
  }
  assert.throws(()=>run(use,{...gallery,facadeLabels:['Front']}),/rear/);
  const diagonal=structuredClone(packet); diagonal.walls[1].sources.push('corner.jpg');
  const shared=structuredClone(use); shared.walls[1].views=['v0'];
  validateUse(diagonal,shared,gallery,'gallery','root');
});
test('release requires the rear on its reviewed map layer, while an unseen joint stays open',()=>{
  const report='[front] checked two bays\n[rear] provisional upper windows\n[west] gap joint';
  const evidence={facades:[{building:'College',label:'Front',view:0}],uncertainFacades:[]};
  assert.throws(()=>verifyPublication(use,report,evidence,'College'),/Missing provisional map evidence/);
  evidence.uncertainFacades.push({building:'College',label:'Court',view:1});
  verifyPublication(use,report,evidence,'College');
  assert.throws(()=>verifyPublication(use,report.replace('[west]',''),evidence,'College'),/west/);
});

