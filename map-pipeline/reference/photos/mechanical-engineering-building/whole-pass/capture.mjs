import {withCapturePage} from '../../../../../game/tools/capture-page.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const dir=new URL('.',import.meta.url), stage=process.argv[2];
const name='Mechanical Engineering Building';
await withCapturePage(async({navigate,waitFor,evaluate,page})=>{
 await navigate('http://127.0.0.1:5218/model.html?b='+encodeURIComponent(name));await waitFor('!!window.__harness','City model load',90000);
 const views=await evaluate("__harness.models.find(m=>m.name==='Mechanical Engineering Building').views");
 if(views.length===8) views.push(...JSON.parse(await readFile(new URL('camera-fit.json',dir))).map(r=>r.view));
 const principalY=JSON.parse(await readFile(new URL('camera-fit.json',dir)))[3].fit.sourcePrincipalY;
 const capture=async(v,id)=>{
 await waitFor('!!window.__harness','Model reload',90000);
 const [w,h]=v.imageSize;
 const shifted=v.label.startsWith('A-Frame');
 const renderHeight=shifted?2*principalY:h;
 const data=await evaluate('(()=>{__harness.view('+JSON.stringify(v)+','+w+','+renderHeight+');const c=document.querySelector("canvas");const cut=document.createElement("canvas");cut.width='+w+';cut.height='+h+';cut.getContext("2d").drawImage(c,0,0);return cut.toDataURL("image/jpeg",.92)})()',90000);
 await writeFile(new URL(stage+'-'+id+'.jpg',dir),Buffer.from(data.split(',')[1],'base64'));};
 for(const [i,v] of views.entries())await capture(v,'v'+i);
 if(stage==='after'){
 for(const v of await evaluate("__harness.overviewViews('Mechanical Engineering Building')"))await capture(v,v.label.toLowerCase().replace(/ /g,'-'));
 const scans=[];for(const bounds of [[899,-.1,1320,923,5,1367],[899,0,1358,920,18,1382.6],[921,0,1315,944,16,1321]]) scans.push({bounds,hits:await evaluate('__harness.zfight('+JSON.stringify(bounds)+')',120000)});
 console.log(JSON.stringify(scans));await writeFile(new URL('scene-check.json',dir),JSON.stringify(scans,null,2));
 }
 await evaluate("__harness.scene.traverse(o=>{if(o.isInstancedMesh && o.customDepthMaterial?.alphaTest>.2)o.visible=false});true");
 for(const i of [8,9,10,11])await capture(views[i],'crowns-hidden-v'+i);
 if(stage==='after'){
 await navigate('http://127.0.0.1:5218/fp.html?mode=city');await waitFor("!!window.__fp?.scene.getObjectByName('Mechanical Engineering Building')",'City play',90000);
 for(const [id,x,z,h,p] of [['ribbon',893,1326,.55,.12],['clock',890,1367,-.2,.19],['service',895.6,1384.4,-.10,.11],['portal',934,1309,1.57,.15]]){
 await evaluate(`(async()=>{const f=__fp;f.player.x=${x};f.player.y=${z};f.look(${h},${p});f.keys.add('KeyW');try{for(let i=0;i<12;i++)await new Promise(requestAnimationFrame)}finally{f.keys.delete('KeyW')}})()`);const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:86});await writeFile(new URL('walk-'+id+'.jpg',dir),Buffer.from(shot.data,'base64'));}
 }
});


