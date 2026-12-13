// Validate the render and contact profile against the three surveyed City parts.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
const root = new URL('../', import.meta.url);
const vite = await createServer({root:fileURLToPath(root), configFile:false,
  server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try {
  const {romGroundProfile} = await vite.ssrLoadModule('/src/fp/massing.ts');
  const {parts} = JSON.parse(await readFile(new URL('public/massing.json',root),'utf8'));
  const changed=[];
  const area=(t,i)=>(t[i+2]-t[i])*(t[i+5]-t[i+1])-(t[i+3]-t[i+1])*(t[i+4]-t[i]);
  const pair=(path,x,z)=>path.some((c,i)=>!(i%2)&&c===x&&path[i+1]===z);
  for(const [i,p] of parts.entries()){
    const next=romGroundProfile(p);
    if(next===p)continue;
    changed.push(i);
    assert.equal(p.n,'Royal Ontario Museum');
    for(const [a,b] of [[p.r[0],next.r[0]],[p.t,next.t]]){
      assert(pair(a,1116.47,432.05));
      assert(!pair(b,1116.47,432.05));
      assert(pair(b,1124.2,438.7));
    }
    for(let j=0;j<p.t.length;j+=6)
      assert.equal(Math.sign(area(p.t,j)),Math.sign(area(next.t,j)),'Inverted roof triangle '+i+' at '+j);
    assert.equal(romGroundProfile(next),next);
  }
  assert.equal(changed.length,3);
  console.log('ROM folded corner, contacts and roof winding pass for City parts',changed);
} finally {await vite.close();}
