import {createServer} from '../../../../../game/node_modules/vite/dist/node/index.js';
import {readFile} from 'node:fs/promises';
const root=new URL('../../../../../game/',import.meta.url).pathname.slice(1);
const vite=await createServer({root,configFile:false,server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try{
 const {MODELS}=await vite.ssrLoadModule('/src/fp/kit/models.ts');
 const {faceInterval}=await vite.ssrLoadModule('/src/fp/progressGeometry.ts');
 const files=['proposed-coverage.json','../checked-coverage.json'];
 const entries=[];
 for(const file of files){
   const rows=JSON.parse(await readFile(new URL(file,import.meta.url),'utf8')).facades;
   entries.push(...rows);console.log(file,rows.length);
 }
 for(const r of entries){const m=MODELS.find(m=>m.name===r.building);if(!m.views[r.view]||m.facades.filter(f=>f.label===r.label&&faceInterval(f.a,f.b,r)).length!==1)throw Error(r.label);}
 console.log(entries.length+' registered wall and view intervals verified.');
}finally{await vite.close()}


