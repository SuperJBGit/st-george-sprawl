import { writeFile } from 'node:fs/promises';
import { withCapturePage } from '../../../../game/tools/capture-page.mjs';
const output = new URL('./', import.meta.url);
const poses=[
 ['college-join',[983.5,1.7,1407],[990.3,7.3,1387.9],65],
 ['porch-reverse',[978,1.7,1407.7],[971.4,3,1393.4],63],
 ['tower-reverse',[1002,1.7,1404],[993.8,7,1389],67],
 ['entrance-oblique',[1010,1.7,1406],[1001.5,2.45,1390],62]
];
await withCapturePage(async({navigate,waitFor,evaluate})=>{
 await navigate('http://127.0.0.1:5184/model.html?b=Donnelly%20Centre%20for%20Cellular%20and%20Biomolecular%20Research');
 await waitFor('!!window.__harness','ordinary scene',90000);
 for(const name of ['Donnelly Centre for Cellular and Biomolecular Research','Rosebrugh Building']){
   if(!await evaluate('window.__harness.scene.getObjectByName('+JSON.stringify(name)+')?.visible===true'))throw Error(name+' missing');
 }
 for(const [label,cam,look,fov] of poses){
   const data=await evaluate('(()=>{window.__harness.view('+JSON.stringify({label,cam,look,fov})+',1050,800);return document.querySelector("canvas").toDataURL("image/jpeg",.94).split(",")[1]})()');
   await writeFile(new URL(label+'.jpg',output),Buffer.from(data,'base64'));
 }
 console.log('City overlaps',await evaluate('JSON.stringify(window.__harness.zfight([985.8,0,1387.2,1016,22.3,1399]))',90000));
});
