import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const base=process.argv[2]??'http://127.0.0.1:52851';
const save=(name,data)=>writeFile(new URL(name,import.meta.url),data);
await withCapturePage(async({navigate,evaluate,waitFor,page})=>{
  await navigate(base+'/model.html?b=Innis%20College');
  await waitFor('!!window.__harness','City harness',90000);
  const scans=[];
  for(const box of [[642,.02,646.8,679,11.5,650.0],[629,.04,648.9,644,12.5,653],[677,.02,604,679,12,649.2],[629,.05,599,648,18,624.5],[647,.1,618,666.3,11,622.9]]){
    scans.push({box,hits:await evaluate('__harness.zfight('+JSON.stringify(box)+')',120000)});
  }
  await save('scene-check.json',JSON.stringify(scans,null,2));
  await navigate(base+'/fp.html?mode=city');
  await waitFor("!!window.__fp?.scene.getObjectByName('Innis College')",'ordinary City load',90000);
  const runs=[];
  for(const [label,x,z,heading] of [['lane',626,606,0],['sussex',657,655,-Math.PI/2],['east',683,638,Math.PI]]){
    const result=await evaluate(`(async()=>{const f=__fp;f.player.x=${x};f.player.y=${z};f.look(${heading},.14);
      f.keys.add('KeyW');try{for(let i=0;i<100 && Math.hypot(f.player.x-${x},f.player.y-${z})<1.0;i++)await new Promise(requestAnimationFrame)}finally{f.keys.delete('KeyW')}
      return {end:[f.player.x,f.player.y],eye:f.camera.position.toArray()};})()`,65000);
    runs.push({label,start:[x,z],...result});
    const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:88});
    await save('walk-'+label+'.jpg',Buffer.from(shot.data,'base64'));
  }
  await save('walks.json',JSON.stringify(runs,null,2));
  console.log(JSON.stringify({scans,runs}));
});

