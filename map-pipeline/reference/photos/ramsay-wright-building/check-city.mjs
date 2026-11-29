import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const base=process.argv[2]??'http://127.0.0.1:52860';
const save=(name,data)=>writeFile(new URL(name,import.meta.url),data);
await withCapturePage(async({navigate,evaluate,waitFor,page})=>{
  await navigate(base+'/model.html?b=Ramsay%20Wright%20Building');
  await waitFor('!!window.__harness','City harness',90000);
  const scans=[];
  for(const box of [[589,.04,885,648.5,25.8,894],[656,.04,883.9,680.1,23,913.6],[641,.04,854,676,8.5,885],[569,.04,881,590.3,25.85,920]]){
    scans.push({box,hits:await evaluate('__harness.zfight('+JSON.stringify(box)+')',120000)});
  }
  await save('scene-check.json',JSON.stringify(scans,null,2));
  await navigate(base+'/fp.html?mode=city');
  await waitFor("!!window.__fp?.scene.getObjectByName('Ramsay Wright Building')",'ordinary City load',90000);
  const runs=[];
  for(const [label,x,z,heading] of [['plaza',598.4,886,Math.PI/2],['huron',565,902,0],['east-link',665.5,889,Math.PI]]){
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

