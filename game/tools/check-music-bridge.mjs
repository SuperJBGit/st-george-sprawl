import {createRequire} from "node:module";
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const req=createRequire(import.meta.url);
const {transformSync}=req('rolldown/utils');
const loadTS=async(name,source=readFileSync(new URL(name,import.meta.url),'utf8'))=>import('data:text/javascript;base64,'+Buffer.from(transformSync(name,source).code).toString('base64'));
const {SegmentGrid}=await loadTS('../src/world/SegmentGrid.ts');
globalThis.SegmentGrid=SegmentGrid;
const file='../src/fp/musicBridge.ts';
const {addMusicBridgeRails,musicBridgeHeight}=await loadTS(file,readFileSync(new URL(file,import.meta.url),'utf8').replace(/import .+?;/,''));
const g=new SegmentGrid(8);const cars=addMusicBridgeRails(g);g.finalize();
const len=Math.hypot(21.844,.786);
const pt=(u,d=0)=>[1053.162-u*21.844/len-d*.786/len,648.289-u*.786/len+d*21.844/len];
for(let n=0;n<=200;n++){
 const u=len*n/200;
 for(const side of [1,-1]){
 assert.equal(musicBridgeHeight(...pt(u,1.9*side)),undefined);
 assert.ok(Math.abs(musicBridgeHeight(...pt(u,1.77*side))-(1.153-u*.051))<1e-7);
 if(n>0&&n<200)assert.ok(Math.abs(g.raycast(...pt(u),...pt(u,3*side))*3-1.797)<1e-6);
 }
}
assert.equal(g.raycast(...pt(23),...pt(0.45)),1);
assert.ok(cars.raycast(...pt(23),...pt(0.45))<.1);
console.log('402 height pairs and 398 side contact points matched. Centre clear on foot, car approach blocked.');

// Check the same interpolated terrain and deck contact as the live game.
const t=readFileSync(new URL('../src/fp/walkTerrain.ts',import.meta.url),'utf8');
assert.ok(t.includes('musicFloor'));
const cm=JSON.parse(readFileSync(new URL('../src/fp/walkSurvey.json',import.meta.url),'utf8'));
globalThis.survey=cm;globalThis.musicBridgeHeight=musicBridgeHeight;
const {bank,walkContact}=await loadTS('walkTerrain.ts',t.slice(t.indexOf('const {ways}'),t.indexOf('export const stonePaths')));
let mn=99,mx=-99,toe=0,errors=0;
for(let m=0;m<=219;m++)for(let n=0;n<=36;n++){
 const u=m*len/219, across=(n-18)*1.796/18;
 const [x,z]=pt(u,across),height=musicBridgeHeight(x,z);
 const gap=height-bank(x,z);mn=Math.min(mn,gap);mx=Math.max(mx,gap);
 if(m===219)toe=Math.max(toe,Math.abs(gap));
 if(Math.abs(walkContact(x,z)-height)>1e-8)errors++;
}
console.log('8140 samples', {mn,mx,toe,errors});
assert.ok(mn>.005&&toe<.07&&errors===0);
