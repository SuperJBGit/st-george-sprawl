import {withCapturePage} from '../../../../../game/tools/capture-page.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const dir=new URL('.',import.meta.url), stage=process.argv[2];
const name='Mechanical Engineering Building';
await withCapturePage(async({navigate,waitFor,evaluate,page})=>{
 await navigate('http://127.0.0.1:5218/fp.html?mode=city');await waitFor("!!window.__fp?.scene.getObjectByName('Mechanical Engineering Building')",'City play',90000);
 for(const [id,x,z,h,p] of [['ribbon',893,1326,.55,.12],['clock',890,1367,-.2,.19],['service',895.6,1384.4,-.10,.11],['portal',934,1309,1.57,.15]]){
 await evaluate(`(async()=>{const f=__fp;f.player.x=${x};f.player.y=${z};f.look(${h},${p});f.keys.add('KeyW');try{for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)}finally{f.keys.delete('KeyW')}})()`);const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:86});await writeFile(new URL('walk-'+id+'.jpg',dir),Buffer.from(shot.data,'base64'));}
});
