import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const base=process.argv[2]??'http://127.0.0.1:52851';
const save=(name,data)=>writeFile(new URL(name,import.meta.url),data);
await withCapturePage(async({navigate,evaluate,waitFor,page})=>{
  await navigate(base+'/model.html?b=Zeta%20Psi');
  await waitFor('!!window.__harness','City harness',90000);
  const scans=[];
  for(const box of [[648.4,.05,261.6,658,5.60,268.7],[657,.04,264.75,673.05,14.4,270.0],[672,.04,253.9,678.9,19.0,268.3]]){
    scans.push({box,hits:await evaluate('__harness.zfight('+JSON.stringify(box)+')',120000)});
  }
  await save('scene-check.json',JSON.stringify(scans,null,2));
  await navigate(base+'/fp.html?mode=city');
  await waitFor("!!window.__fp?.scene.getObjectByName('Zeta Psi')",'ordinary City load',90000);
  const runs=[];
  for(const [label,x,z,heading] of [["prince-arthur",662,275,0],["st-george",684,261.7,1.57],["stair-approach",668.6,271.9,-1.57]]){
    const result=await evaluate(`(async()=>{const f=__fp;f.player.x=${x};f.player.y=${z};f.look(${heading},.14);
      f.keys.add('KeyW');try{for(let i=0;i<220 && Math.hypot(f.player.x-${x},f.player.y-${z})<1.0;i++)await new Promise(requestAnimationFrame)}finally{f.keys.delete('KeyW')}
      return {end:[f.player.x,f.player.y],eye:f.camera.position.toArray()};})()`,65000);
    runs.push({label,start:[x,z],...result});
    const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:88});
    await save('walk-'+label+'.jpg',Buffer.from(shot.data,'base64'));
  }
  await save('walks.json',JSON.stringify(runs,null,2));
  console.log(JSON.stringify({scans,runs}));
});
