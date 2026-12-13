// Build a disposable instrumented city. Production assets do not include these hooks.
import {build} from 'vite';
import {resolve} from 'node:path';
import {tmpdir} from 'node:os';
const outDir=resolve(tmpdir(),'beau-junction-review');
process.chdir('game');
await build({build:{outDir,emptyOutDir:true},plugins:[{
  name:'junction-review',enforce:'pre',
  transform(source,id){
    if(id.endsWith('/cutParkingGround.ts'))return source.replace('if (!changed) return;',`if (!changed) return;
      if(window.collectJunction)window.collectJunction.push([mesh,geometry.clone(),geometry]);`);
    if(id.endsWith('/roads.ts'))return source.replace('cutParkingGround(groundGroup, openings);',`
      cutParkingGround(groundGroup,parkingFootprints(campusParkingRamps));
      cutParkingGround(group,parkingFootprints(campusParkingRamps));
      const pairs = window.collectJunction=[];
      openings.splice(0,openings.length,...(junction?[junctionCut]:[]));
      cutParkingGround(groundGroup, openings);`).replace('if(junction) group.add(junction);',`
      window.collectJunction=null;
      if(junction){group.add(junction);
        window.junctionReview={grade:(x,z)=>insideJunction(x,z)?junctionHeight(x,z):groundAt(x,z),
          switch(on){junction.visible=on; for(const [mesh,old,updated] of pairs)mesh.geometry=on?updated:old;}};}
    `);
    if(id.endsWith('/fp/main.ts'))return source.replace('geoRoot.add(movingStreetcars.group);',
      'geoRoot.add(movingStreetcars.group);window.junctionFleet=movingStreetcars;');
  }
}]});
