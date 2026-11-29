import {withCapturePage} from '../../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
await withCapturePage(async({navigate,waitFor,evaluate})=>{
  await navigate('http://127.0.0.1:5218/model.html?b=Mechanical%20Engineering%20Building');
  await waitFor('!!window.__harness','Model load',90000);
  const view={cam:[953,1.65,1306],look:[953,6.7,1318.3],fov:66,imageSize:[750,1000]};
  const image=await evaluate(`(()=>{__harness.view(${JSON.stringify(view)},750,1000);return document.querySelector('canvas').toDataURL('image/jpeg',.94)})()`);
  await writeFile(new URL('lab-pattern.jpg',import.meta.url),Buffer.from(image.split(',')[1],'base64'));
  const bounds=[942,0,1316,969,12,1320];
  const hits=await evaluate('__harness.zfight('+JSON.stringify(bounds)+')',120000);
  await writeFile(new URL('lab-check.json',import.meta.url),JSON.stringify({view,bounds,hits},null,2));
  console.log(JSON.stringify(hits));
});
