import { build } from 'vite';
import { resolve,join } from 'node:path';
import { tmpdir } from 'node:os';
import { readFile,writeFile } from 'node:fs/promises';
const staging=process.cwd(),root=resolve(process.argv[2]??'game');
const outDir=join(tmpdir(),'beau-park-review');
process.chdir(root);
await build({root,configLoader:'runner',build:{outDir,emptyOutDir:true},plugins:[{
  name:'park-comparison',enforce:'pre',transform(code,id){
    const previous="new URLSearchParams(location.search).has('previous')";
    if(id.endsWith('/roads.ts'))return code.replace('geometries.push(...buildParkGrounds(group));',`if(!${previous})geometries.push(...buildParkGrounds(group));`);
    if(id.endsWith('/streetscape.ts'))return code.replace('parkGroundBarriers(walls);',`if(!${previous})parkGroundBarriers(walls);`);
    if(id.endsWith('/campusCanopy.ts'))return code.replace('(parkTree ||',`((parkTree && !${previous}) ||`);
    if(id.endsWith('/main.ts'))return code.replace('roadHeight = roads.heightAt;','roadHeight = roads.heightAt; window.parkReview={grade:roadHeight, THREE};');
  }
}]});
const file=join(outDir,'coverage-evidence.json'),map=JSON.parse(await readFile(file));
const proposals=JSON.parse(await readFile(resolve(staging,'map-pipeline/reference/queens-park-grounds/coverage-sites.json')));
for(const site of proposals)if(!map.sites.some(s=>s.name===site.name))map.sites.push(site);
await writeFile(file,JSON.stringify(map));
