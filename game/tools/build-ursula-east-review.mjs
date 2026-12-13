import { build,mergeConfig } from 'vite';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';

// Accept an isolated copy of the integrated game as the Vite root.
const root=resolve(process.argv[2]??'game');
process.chdir(root);
await build(mergeConfig({root,configLoader:'runner',build:{outDir:resolve(tmpdir(),'beau-east-landing-review'),emptyOutDir:true}},{
  plugins:[{name:'corner-review',enforce:'pre',transform(source,id){
    if(id.endsWith('/roads.ts'))return source.replace('geometries.push(...buildUrsulaEastLanding', "if(!new URLSearchParams(location.search).has('previous')) geometries.push(...buildUrsulaEastLanding");
    if(id.endsWith('/main.ts'))return source.replace('roadHeight = roads.heightAt;', 'roadHeight = roads.heightAt; window.cornerReview={grade:roadHeight, THREE};');
  }}]
}));
