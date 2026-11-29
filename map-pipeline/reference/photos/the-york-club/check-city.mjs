import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const base=process.argv[2]??'http://127.0.0.1:52851';
const save=(name,data)=>writeFile(new URL(name,import.meta.url),data);
await withCapturePage(async({navigate,evaluate,waitFor,page})=>{
  await navigate(base+'/model.html?b=The%20York%20Club');
  await waitFor('!!window.__harness','City harness',90000);
  const scans=[];
  for(const box of [[715,.03,365,725,15,385],[729.5,.03,356.6,736.6,5.7,363.4],[740,.03,365,762.5,9,387.4]]){
    scans.push({box,hits:await evaluate('__harness.zfight('+JSON.stringify(box)+')',120000)});
  }
  await save('scene-check.json',JSON.stringify(scans,null,2));
  await navigate(base+'/fp.html?mode=city');
  await waitFor("!!window.__fp?.scene.getObjectByName('The York Club')",'ordinary City load',90000);
  const runs=[];
  for(const [label,x,z,heading] of [["street",713,375,0],["carriage",728.6,359.9,0],["court",753.2,385.4,3.14]]){
    const result=await evaluate(`(async()=>{const f=__fp;f.player.x=${x};f.player.y=${z};f.look(${heading},.14);
      f.keys.add('KeyW');try{for(let i=0;i<220 && Math.hypot(f.player.x-${x},f.player.y-${z})<(${label==="carriage"?8.6:1.0});i++)await new Promise(requestAnimationFrame)}finally{f.keys.delete('KeyW')}
      return {end:[f.player.x,f.player.y],eye:f.camera.position.toArray()};})()`,65000);
    runs.push({label,start:[x,z],...result});
    const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:88});
    await save('walk-'+label+'.jpg',Buffer.from(shot.data,'base64'));
  }
  await save('walks.json',JSON.stringify(runs,null,2));
  console.log(JSON.stringify({scans,runs}));
});
