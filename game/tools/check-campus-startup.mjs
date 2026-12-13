import { withCapturePage,localUrl } from './capture-page.mjs';
import { readFile,writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const before=process.argv.includes('--before'),port=before?52949:52950;
const out='map-pipeline/reference/campus-startup/';
await withCapturePage(async({page,navigate,waitFor,evaluate})=>{
 await page('Emulation.setDeviceMetricsOverride',{width:1000,height:650,deviceScaleFactor:1,mobile:false},120000);
 const url=p=>localUrl(port,p).href,timings=process.argv.includes('--timings');
 const report=timings?JSON.parse(await readFile(out+'after.json','utf8')):{runs:[],quality:[]};
 report.runs=[];
 const flush=()=>writeFile(out+(before?'before':'after')+'.json',JSON.stringify(report,null,2));
 const shot=async n=>writeFile(out+n+'.jpg',Buffer.from((await page('Page.captureScreenshot',{format:'jpeg',quality:87},120000)).data,'base64'));
 const ready=before?"window.__fp?.scene.getObjectByName('Roads') && window.__fp.renderer.info.render.frame>0":"document.documentElement.dataset.phase==='playing' && window.__fp?.renderer.info.render.frame>0";
 for(const kind of ['cold','cached','named']){
  if(kind==='cold')await page('Network.clearBrowserCache');
  const path='fp.html?mode=city'+(kind==='named'?'&place=college-spadina':'');
  await navigate(url(path));
  await waitFor(ready,'first playable '+kind,240000);
  const info=await evaluate(`(()=>({kind:${JSON.stringify(kind)},first:performance.getEntriesByName('campus-playable')[0]?.startTime??performance.now(),place:[__fp.player.x,__fp.player.y],road:!!__fp.scene.getObjectByName('Roads'),assets:performance.getEntriesByType('resource').filter(r=>/world.json|road-mesh.json|massing.json|street.json/.test(r.name)).map(r=>[r.name.split('/').pop(),r.duration,r.transferSize]),timingMarks:performance.getEntriesByType('mark').map(r=>[r.name,r.startTime])}))()`);
  report.runs.push(info);await flush();
 }
 if(before||timings)return;
 await navigate(url('index.html'));await waitFor("document.getElementById('go-osm') && document.documentElement.dataset.phase==='menu'",'local launcher',45000);await shot('launch');
 await evaluate("document.getElementById('go-osm').click();true");await waitFor("Number(document.getElementById('load-progress')?.value)>=3 && document.documentElement.dataset.phase==='loading'",'visible progress',120000);await shot('loading');await waitFor(ready,'primary City button',240000);
 await evaluate("document.getElementById('game-settings').click();true");await shot('settings');await evaluate("document.getElementById('close-settings').click();true");
 for(const preset of ['balanced','performance','balanced','performance']){
  const stats=await evaluate(`(async()=>{
   const f=__fp,r=f.renderer,p=[f.player.x,f.player.y],select=document.getElementById('quality');
   document.getElementById('game-settings').click();select.value=${JSON.stringify(preset)};select.dispatchEvent(new Event('change'));document.getElementById('close-settings').click();
   for(let i=0;i<6;i++)await new Promise(requestAnimationFrame);
   const gl=r.getContext(),pixel=new Uint8Array(4),samples=[];
   for(let i=-3;i<15;i++){const t=performance.now();r.render(f.scene,f.camera);gl.readPixels(350,250,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);if(i>=0)samples.push(performance.now()-t);}
   return {preset:select.value,ratio:r.getPixelRatio(),shadow:r.shadowMap.enabled,gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),samples,moved:Math.hypot(f.player.x-p[0],f.player.y-p[1])};
  })()`,180000);
  assert.ok(stats.moved<.05);report.quality.push(stats);await flush();
 }
 await page('Network.enable');await page('Network.setCacheDisabled',{cacheDisabled:true});
 await page('Network.setBlockedURLs',{urls:['*street.json*']});await navigate(url('fp.html?mode=city&place=college-spadina'));
 await waitFor("document.documentElement.dataset.phase==='failed'",'recoverable street-data failure',120000);
 await evaluate('new Promise(resolve=>setTimeout(resolve,300))');
 report.failure=await evaluate("document.getElementById('load-step').textContent");assert.equal(report.failure,'Could not load street fixtures.');await shot('retry');
 await page('Network.setBlockedURLs',{urls:[]});await evaluate("setTimeout(()=>document.getElementById('retry').click(),30);true");await waitFor(ready,'retry with original named start',240000);
 report.recovered=await evaluate("({place:[__fp.player.x,__fp.player.y],preset:document.getElementById('quality').value})");
 assert.equal(report.recovered.preset,'performance');assert.ok(Math.hypot(...report.recovered.place.map((p,i)=>p-report.runs[2].place[i]))<.1);
 await navigate(url('coverage.html'));await waitFor("document.getElementById('totals') && !document.getElementById('totals').textContent.includes('Loading') && document.getElementById('legend')?.children.length>0",'progress map',120000);
 report.progressMap=await evaluate("document.getElementById('totals').textContent");
 await navigate(url('index.html?mode=2d'));await waitFor("location.pathname.endsWith('/classic.html') && document.querySelector('#game canvas')",'2D direct link',90000);
 report.classic=true;await flush();console.log(report.runs.map(r=>[r.kind,r.first]),report.failure,report.recovered);
});
