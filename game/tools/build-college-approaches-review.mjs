import { build } from 'vite';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
process.chdir('game');
await build({build:{outDir:resolve(tmpdir(),'beau-kcr-review'),emptyOutDir:true},plugins:[{
 name:'approach-review',enforce:'pre',transform(code,id){
  if(id.endsWith('/cutParkingGround.ts'))return code.replace('if (!changed) return;',
    'if (!changed) return; if(window.approachPairs)window.approachPairs.push([mesh,geometry.clone(),geometry]);');
  if(id.endsWith('/streetscape.ts'))return code.replace('  inst(pedestrianLamp(), fixture, st.lamps.filter(l => l[3]',`
   const fixtureStart=group.children.length;
   inst(pedestrianLamp(),fixture,st.lamps.filter(l=>l[3]==='pedestrian'),polePose,{shadow:true});
   const previous=group.children.at(-1);previous.visible=false;
   inst(pedestrianLamp(), fixture, st.lamps.filter(l => l[3]`).replace('  for (const {x0,x1,z} of westGateSeats)',`
   const updated=group.children.slice(fixtureStart+1);
   window.approachFixtures=on=>{previous.visible=!on;updated.forEach(mesh=>mesh.visible=on)};
   for (const {x0,x1,z} of westGateSeats)`);
  if(id.endsWith('/roads.ts'))return code.replace('cutParkingGround(groundGroup, openings);',`
   cutParkingGround(groundGroup,openings.filter(c=>c!==gateCycleCut&&!approachCuts.includes(c)&&!collegeRoadCuts.includes(c)));
   cutParkingGround(group,openings.filter(c=>c!==gateCycleCut&&!approachCuts.includes(c)&&!collegeRoadCuts.includes(c)));
   openings.splice(0,openings.length,...approachCuts,...collegeRoadCuts,gateCycleCut);const pairs=window.approachPairs=[];
   cutParkingGround(groundGroup,openings);`).replace('group.add(fleming,approaches,gateCycle);',`
   window.approachPairs=null; group.add(fleming,approaches,gateCycle);
   window.pavingReview={meshes:[fleming,approaches,gateCycle], grade:(x,z)=>profile.contains(x,z)?pavingHeight(x,z):groundAt(x,z),
     original:groundAt,design:profile.y,toggle(on){for(const m of [fleming,approaches,gateCycle])m.visible=on;
       for(const [m,b,a] of pairs)m.geometry=on?a:b;window.approachFixtures?.(on);}};`);
 }
}]});
