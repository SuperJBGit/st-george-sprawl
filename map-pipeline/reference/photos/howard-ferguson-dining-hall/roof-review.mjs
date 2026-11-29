import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
const name='Howard Ferguson Dining Hall';
const origin=process.argv[2]||'http://127.0.0.1:52851';
const save=(f,bytes)=>writeFile(new URL(f,import.meta.url),bytes);
await withCapturePage(async({navigate,waitFor,evaluate})=>{
  await navigate(origin+'/model.html?b='+encodeURIComponent(name));
  await waitFor('!!window.__harness','model harness',90000);

  async function render(v,file){
    const [w,h]=v.imageSize||[960,640];
    const data=await evaluate('__harness.view('+JSON.stringify(v)+','+w+','+h+');document.querySelector("canvas").toDataURL("image/jpeg",.94)');
    await save(file,Buffer.from(data.split(',')[1],'base64'));
  }
  // Baselines were captured before the named City shell was replaced.

  const aerial={cam:[758.5,800,961.01],look:[758.5,0,961],fov:3.9376,imageSize:[770,476]};
  await render(aerial,'roof-plan.jpg');
  await save('roof-camera.json',JSON.stringify(aerial,null,2));
});
