import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const base=process.argv[2]??'http://127.0.0.1:52851';
const save=(name,data)=>writeFile(new URL(name,import.meta.url),data);
await withCapturePage(async({navigate,evaluate,waitFor,page})=>{
  await navigate(base+'/model.html?b=Delta%20Kappa%20Epsilon');
  await waitFor('!!window.__harness','City harness',90000);
  const scans=[];
  for(const box of [[710,.03,143,730,15.2,147],[708,.03,130,712,14.5,144],[709,.03,129,735,14.8,134],[729,.03,138,738,11.0,146]]){
    scans.push({box,hits:await evaluate('__harness.zfight('+JSON.stringify(box)+')',120000)});
  }
  await save('scene-check.json',JSON.stringify(scans,null,2));
  await navigate(base+'/fp.html?mode=city');
  await waitFor("!!window.__fp?.scene.getObjectByName('Delta Kappa Epsilon')",'ordinary City load',90000);
  const runs=[];
  for(const [label,x,z,heading] of [["lowther",716,151,0],["st-george",705,139,1.57],["driveway",708,128.7,0]]){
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
