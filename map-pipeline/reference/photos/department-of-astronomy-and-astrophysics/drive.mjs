import {withCapturePage} from '../../../../game/tools/capture-page.mjs';
import {writeFile} from 'node:fs/promises';
await withCapturePage(async({navigate,evaluate,waitFor,page})=>{
 await navigate('http://127.0.0.1:52851/fp.html?mode=city');
 await waitFor("!!window.__fp?.scene.getObjectByName('Department of Astronomy and Astrophysics')",'City load',55000);
 const report=await evaluate(`(async()=>{
 const f=__fp,next=()=>new Promise(requestAnimationFrame);f.toggleCar();const c=f.driving;if(!c)throw Error('Starter entry failed');
 const runs=[];for(const dir of [1,-1]){
 const z=dir===1?1184:1227;Object.assign(c,{x:dir===1?700.4:702.3,y:z,h:dir*Math.PI/2,vx:0,vy:dir*10,w:0,steer:0});f.keys.add('KeyW');
 for(let i=0;i<1450&&Math.abs(c.y-z)<39;i++)await next();f.keys.delete('KeyW');runs.push([dir,z,c.y]);}
 Object.assign(c,{vx:0,vy:0});f.toggleCar();
 f.player.x=693;f.player.y=1210;f.look(Math.PI,.15);
 for(let i=0;i<40;i++)await next();
 return {runs,exited:!f.driving,eye:f.camera.position.toArray()};})()`,180000);
 const shot=await page('Page.captureScreenshot',{format:'jpeg',quality:90});
 await writeFile(new URL('./approach.jpg',import.meta.url),Buffer.from(shot.data,'base64'));
 if(!report.exited || report.runs.some(([,start,end])=>Math.abs(end-start)<38))throw Error(JSON.stringify(report)); console.log(report);await writeFile(new URL('./drive.json',import.meta.url),JSON.stringify(report,null,2));
});



