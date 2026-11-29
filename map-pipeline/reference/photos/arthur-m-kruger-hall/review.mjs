import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const name='Arthur M. Kruger Hall';
const origin=process.argv[2]||'http://127.0.0.1:52851';
const save=(f,bytes)=>writeFile(new URL(f,import.meta.url),bytes);
await withCapturePage(async({navigate,waitFor,evaluate,page})=>{
  await navigate(origin+'/model.html?b='+encodeURIComponent(name));
  await waitFor('!!window.__harness','model harness',90000);
  const views=await evaluate('__harness.models.find(m=>m.name==='+JSON.stringify(name)+').views');
  async function render(v,file){
    const [w,h]=v.imageSize||[960,640];
    const data=await evaluate('__harness.view('+JSON.stringify(v)+','+w+','+h+');document.querySelector("canvas").toDataURL("image/jpeg",.94)');
    await save(file,Buffer.from(data.split(',')[1],'base64'));
  }
  for(const active of [false,true]){
    await evaluate('__harness.scene.getObjectByName('+JSON.stringify(name)+').visible='+active);
    for(const [i,v] of views.entries())await render(v,(active?'after':'before')+'-'+i+'.jpg');
  }
  const overviews=await evaluate('__harness.overviewViews('+JSON.stringify(name)+')');
  for(const [i,v] of overviews.entries())await render(v,'overview-'+i+'.jpg');
  const scans=[];
  for(const box of [[715,.05,541,719,16,558.5],[713,.05,563,719,14,573.6],[753,.05,502.4,758,12,537.1]]){
    scans.push({box,hits:await evaluate('__harness.zfight('+JSON.stringify(box)+')',120000)});
  }
  await save('scene-check.json',JSON.stringify(scans,null,2));
  await navigate(origin+'/fp.html?mode=city');
  await waitFor('!!window.__fp?.scene.getObjectByName('+JSON.stringify(name)+')','playable model',90000);
  for(const [id,x,z,heading] of [['court',747,517,0],['tower',709,572,-.45],['house',710,549,0]]){
    await evaluate(`(async()=>{const f=__fp;f.player.x=${x};f.player.y=${z};f.look(${heading},.12);f.keys.add('KeyW');try{for(let i=0;i<8;i++)await new Promise(requestAnimationFrame)}finally{f.keys.delete('KeyW')}})()`);
    const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:88});
    await save('walk-'+id+'.jpg',Buffer.from(shot.data,'base64'));
  }
});


