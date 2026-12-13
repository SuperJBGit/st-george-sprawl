// Export one authored model for inspection. Keep the world origin and game axes in the manifest.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { Box3, MeshBasicMaterial, Vector3 } from 'three';
import { OBJExporter } from 'three/addons/exporters/OBJExporter.js';
import { createServer } from 'vite';

const [name] = process.argv.slice(2);
if (!name) throw Error('Pass a quoted building name from the coverage map.');
const root = fileURLToPath(new URL('../', import.meta.url));
const data = async file => JSON.parse(await readFile(join(root,'public',file),'utf8'));
const server = await createServer({root, configFile:false,
  server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try {
  const [{MODELS},{Kit},world,massing] = await Promise.all([
    server.ssrLoadModule('/src/fp/kit/models.ts'),server.ssrLoadModule('/src/fp/kit/kit.ts'),
    data('world.json'),data('massing.json')]);
  const model = MODELS.find(m => m.name===name);
  if (!model) throw Error('Unknown building: '+name);
  const mats = new Map();
  const kit = new Kit({get(key) {
    if (!mats.has(key)) {
      const mat = new MeshBasicMaterial();
      mat.name = 'surface_'+mats.size;
      mats.set(key,{mat,tile:1});
    }
    return mats.get(key);
  }});
  const names = new Set([name,...(model.replaces??[])]);
  model.build(kit,{world,parts:massing.parts.filter(p=>names.has(p.n))});
  const group = kit.finish();
  const box = new Box3().setFromObject(group);
  if (box.isEmpty()) throw Error('Model has no geometry');
  const centre = box.getCenter(new Vector3());
  centre.y=box.min.y;
  group.position.copy(centre).negate();
  group.children.forEach((m,i)=>{m.name='part_'+i});
  group.updateMatrixWorld(true);
  const obj = new OBJExporter().parse(group);
  const manifest = {name,overlay:!!model.overlay,
    gameOriginXYZ:centre.toArray(),dimensionsXYZ:box.getSize(new Vector3()).toArray(),
    triangles:group.children.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0),
    surfaces:Object.fromEntries([...mats].map(([key,{mat}])=>[mat.name,key])),
    sha256:createHash('sha256').update(obj).digest('hex')};
  const dest=join(root,'.renders','blender',name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''));
  await mkdir(dest,{recursive:true});
  const base=join(dest,manifest.sha256.slice(0,16));
  await writeFile(base+'.obj',obj);
  await writeFile(base+'.json',JSON.stringify(manifest,null,2)+'\n');
  console.log(base+'.obj');
} finally { await server.close(); }
