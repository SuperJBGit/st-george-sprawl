import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const name='Morrison Hall';
const origin=process.argv[2]||'http://127.0.0.1:52851';
const save=(f,bytes)=>writeFile(new URL(f,import.meta.url),bytes);
await withCapturePage(async({navigate,waitFor,evaluate,page})=>{
  await navigate(origin+'/fp.html?mode=city');
  await waitFor('!!window.__fp?.scene.getObjectByName('+JSON.stringify(name)+')','playable model',90000);
  console.log('Playable Morrison loaded');
  for(const [id,x,z,heading] of [['east',790,939,Math.PI],['south',726,957,-Math.PI/2],['west',709,941.3,0]]){
    console.log('Walking '+id);
    await evaluate(`(async()=>{const f=__fp;f.player.x=${x};f.player.y=${z};f.look(${heading},.12);f.keys.add('KeyW');try{for(let i=0;i<8;i++)await new Promise(requestAnimationFrame)}finally{f.keys.delete('KeyW')}})()`);
    const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:88});
    await save('walk-'+id+'.jpg',Buffer.from(shot.data,'base64'));
  }
});
