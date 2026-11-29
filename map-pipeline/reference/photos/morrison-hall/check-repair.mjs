import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const base=process.argv[2]??'http://127.0.0.1:52851';
const save=(name,data)=>writeFile(new URL(name,import.meta.url),data);
await withCapturePage(async({navigate,evaluate,waitFor,page})=>{
  await navigate(base+'/model.html?b=Morrison%20Hall');
  await waitFor('!!window.__harness','City harness',90000);
  const scans=[];
  for(const box of [[716.8,.03,937.7,720.1,4.3,944.7],[739,.03,968.95,745.7,6.8,975.3],[781.4,.1,932.30,782.4,10.6,940.2]]){
    scans.push({box,hits:await evaluate('__harness.zfight('+JSON.stringify(box)+')',120000)});
  }
  await save('repair-scans.json',JSON.stringify(scans,null,2));
  await navigate(base+'/fp.html?mode=city');
  await waitFor("!!window.__fp?.scene.getObjectByName('Morrison Hall')",'ordinary City load',90000);
  const names=['Morrison Hall','Howard Ferguson Dining Hall'];
  const visible=await evaluate("['Morrison Hall','Howard Ferguson Dining Hall'].map(n=>Boolean(__fp.scene.getObjectByName(n)?.visible))");
  if(!visible.every(Boolean)) throw Error('Partner missing from City');
  const {createHash}=await import('node:crypto');
  const {readFile}=await import('node:fs/promises');
  const hashes={};
  for(const slug of ['morrison-hall','howard-ferguson-dining-hall']){
    const path='/src/fp/buildings/'+slug+'.model.ts';
    const raw=await evaluate("(async()=> (await import("+JSON.stringify(path+'?raw')+")).default)()");
    const digest=text=>createHash('sha256').update(text.replaceAll('\\r\\n','\\n')).digest('hex');
    const local=await readFile(new URL('../../../../game'+path,import.meta.url),'utf8');
    hashes[slug]=digest(raw);
    if(digest(local)!==hashes[slug]) throw Error('Hash mismatch '+slug);
  }
  await save('repair-partners.json',JSON.stringify({names,visible,hashes},null,2));
  const runs=[];
  for(const [label,x,z,heading] of [["repair-street",707.3,941.1,0],["repair-quad",742.1,977.2,-1.57]]){
    const result=await evaluate(`(async()=>{const f=__fp;f.player.x=${x};f.player.y=${z};f.look(${heading},.14);
      f.keys.add('KeyW');try{for(let i=0;i<220 && Math.hypot(f.player.x-${x},f.player.y-${z})<1.0;i++)await new Promise(requestAnimationFrame)}finally{f.keys.delete('KeyW')}
      return {end:[f.player.x,f.player.y],eye:f.camera.position.toArray()};})()`,65000);
    runs.push({label,start:[x,z],...result});
    const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:88});
    await save('walk-'+label+'.jpg',Buffer.from(shot.data,'base64'));
  }
  await save('repair-walks.json',JSON.stringify(runs,null,2));
  console.log(JSON.stringify({scans,runs}));
});
