import {createServer} from '../../../../game/node_modules/vite/dist/node/index.js';
import {readFile} from 'node:fs/promises';
const root=new URL('../../../../game/',import.meta.url).pathname.slice(1);
const vite=await createServer({root,configFile:false,server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try{
 const {MODELS}=await vite.ssrLoadModule('/src/fp/kit/models.ts');
 const {faceInterval}=await vite.ssrLoadModule('/src/fp/progressGeometry.ts');
 const m=MODELS.find(model=>model.name==='Howard Ferguson Dining Hall');
 const evidence=new URL('.',import.meta.url);
 if(!m || m.views.length!==6)throw Error('Missing Ferguson views');
 for(const [i,v] of m.views.entries()){
   if(![...v.cam,...v.look,v.fov,...v.imageSize].every(Number.isFinite)||!v.ref||v.fov<=0||v.fov>=180)
     throw Error('Invalid registered view '+i);
   for(const prefix of ['before','after']){
     const data=await readFile(new URL(prefix+'-'+i+'.jpg',evidence));
     if(data[0]!==255||data[1]!==216)throw Error('Invalid comparison '+prefix+' '+i);
   }
 }
 const fit=JSON.parse(await readFile(new URL('camera-fit.json',evidence)));
 if(fit.controls.length!==8 || fit.rmsPixels>12)throw Error('Signed doorway registration');
 console.log(m.views.length+' registered cameras and twelve comparison frames verified.');
 const files=['proposed-coverage.json'];
 const entries=[];
 for(const file of files){
   const rows=JSON.parse(await readFile(new URL(file,import.meta.url),'utf8')).facades;
   entries.push(...rows);console.log(file,rows.length);
 }
 for(const r of entries){const m=MODELS.find(m=>m.name===r.building);if(!m.views[r.view]||m.facades.filter(f=>f.label===r.label&&faceInterval(f.a,f.b,r)).length!==1)throw Error(r.label);}
 console.log(entries.length+' registered wall and view intervals verified.');
}finally{await vite.close()}


