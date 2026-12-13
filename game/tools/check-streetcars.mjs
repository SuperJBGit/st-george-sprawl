// Exercise all four directed routes against the actual baked map.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=fileURLToPath(new URL('../',import.meta.url));
const world=JSON.parse(await readFile(new URL('../public/world.json',import.meta.url),'utf8'));
const vite=await createServer({root,configFile:false,server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try {
  const {makeStreetcars,traceStreetcarTrack}=await vite.ssrLoadModule('/src/fp/streetcars.ts');
  const fleet=makeStreetcars(world,()=>0);
  assert.equal(fleet.group.children.length,4);
  const stats=fleet.group.children.map(car=>{
    const track=traceStreetcarTrack(world,car.name);
    assert.equal(car.children.length,5);
    const college=car.name.startsWith('College');
    assert.ok(track.length>(college?1650:1250),car.name+' route too short');
    if(!college)assert.ok(Math.max(...track.points.map(p=>Math.abs(p.x-385)))>35,car.name+' missed the crescent');
    return {car,college,last:car.children.map(m=>m.position.clone()),wraps:0,bent:false};
  });
  const hidden=p=>p.x< -3||p.x>world.w+3||p.z>world.h+3||p.y< -4;
  for(let step=0;step<6400;step++){
    fleet.update(.1);
    const crossing=new Set();
    for(const s of stats){
      const sections=s.car.children,mid=sections[2].position;
      if(s.last[2].distanceTo(mid)>500){
        assert.ok(s.last.every(hidden)&&sections.every(m=>hidden(m.position)),s.car.name+' recycled while visible');
        s.wraps++;
      }else if(step===0){
        const delta=mid.clone().sub(s.last[2]);
        const along={'College eastbound':delta.x,'College westbound':-delta.x,'Spadina northbound':-delta.z,'Spadina southbound':delta.z};
        assert.ok(along[s.car.name]>.1,'wrong direction: '+s.car.name);
      }
      s.bent ||= Math.abs(Math.sin(sections[0].rotation.y-sections[4].rotation.y))>.1;
      for(const [i,mesh] of sections.entries()){
        assert.ok(mesh.position.toArray().every(Number.isFinite));
        if(Math.hypot(mesh.position.x-386,mesh.position.z-1431)<5)crossing.add(s.college);
        s.last[i].copy(mesh.position);
      }
    }
    assert.ok(crossing.size<2,'conflicting streetcars in crossing');
  }
  for(const s of stats){
    assert.ok(s.wraps>=2,s.car.name+' did not cycle');
    if(!s.college)assert.ok(s.bent,s.car.name+' did not articulate');
    console.log(s.car.name+': '+s.wraps+' complete off-screen resets');
  }
} finally {await vite.close();}
