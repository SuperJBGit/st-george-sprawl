const noop = () => {};
function imageData(width, height) {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}
globalThis.Path2D = class {
  moveTo() {}
  lineTo() {}
  closePath() {}
  rect() {}
  arc() {}
};
globalThis.document = {
  createElement(tag) {
    assert.equal(tag, 'canvas');
    const canvas = {};
    const methods = {
      canvas, createRadialGradient:()=>({addColorStop:noop}), createLinearGradient:()=>({addColorStop:noop}), getImageData: (_x, _y, w, h) => imageData(w, h), createImageData: imageData,
      createPattern: () => ({ setTransform: noop }),
    };
    const ctx = new Proxy(methods, { get: (target, name) => target[name] ?? noop });
    canvas.getContext = kind => {
      assert.equal(kind, '2d');
      return ctx;
    };
    return canvas;
  },
};

// Run with node game/tools/check-wellesley-overpass.mjs. Uses the shipped road deck
// and real car integrator. The parent game's City-mode drive also tests live input.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { Group, Mesh, MeshBasicMaterial, PlaneGeometry, Texture } from 'three';
import { createServer } from 'vite';

const root=fileURLToPath(new URL('../',import.meta.url));
const data=name=>readFile(new URL('../public/'+name,import.meta.url),'utf8').then(JSON.parse);
const vite=await createServer({root,configFile:false,server:{middlewareMode:true,ws:false,watch:null},optimizeDeps:{noDiscovery:true}});
try {
  const [{buildRoads},{bridgeXZ,soffit},{overpassWalls,cameraBelowDeck},{Car},{carVsWalls},{SegmentGrid},deck,massing]=await Promise.all([
    ...['fp/roads','fp/wellesleyGrade','fp/wellesleyOverpass','entities/Car','entities/physics','world/SegmentGrid']
      .map(p=>vite.ssrLoadModule('/src/'+p+'.ts')),data('road-mesh.json'),data('massing.json')]);
  const terrain=new Group(),material=new MeshBasicMaterial({map:new Texture()});
  for(const t of deck.tiles){
    const mesh=new Mesh(new PlaneGeometry(1,1),material);
    mesh.position.set(t.x0+t.w/2,0,t.z0+t.h/2); terrain.add(mesh);
  }
  const {heightAt}=buildRoads(deck,terrain);
  const walls=new SegmentGrid(8);
  for(const p of massing.parts) if(p.h>2) walls.addPolyline(p.r[0],true);
  walls.finalize();
  const west=[[974.15,1073.77],[1000.36,1074.21],[1011.68,1071.54],[1023.10,1066.32],
    [1035.79,1049.26],[1041.36,1044.18],[1047.64,1040.62],[1050.58,1038.96],[1060.23,1036.93],
    [1067.84,1038.17],[1081.68,1040.42],[1090.61,1041.86],[1104.60,1044.14]];
  const upper=[-83,-72,-50,-30,-18,-8,0,8,18,30,50,72,83].map(s=>bridgeXZ(.9,s));
  function drive(name,points,expected){
    const [a,b]=points, car=new Car(...a,Math.atan2(b[1]-a[1],b[0]-a[0]),0);
    let idx=1,y=heightAt(car.x,car.y,0),minDist=Infinity,crossY=NaN,travel=0,worstStep=0;
    for(let frame=0;frame<12000;frame++){
      const [tx,tz]=points[idx], dx=tx-car.x,dz=tz-car.y;
      if(Math.hypot(dx,dz)<1.8){
        if(++idx===points.length)break;
        continue;
      }
      const angle=Math.atan2(dz,dx)-car.h;
      const steer=Math.atan2(Math.sin(angle),Math.cos(angle));
      const x=car.x,z=car.y;
      car.step(1/120,{throttle:Math.max(0,Math.min(1,(5.5-car.speed)*.55)),brake:0,
        steer:Math.max(-1,Math.min(1,steer*2.4)),handbrake:false});
      carVsWalls(car,walls);
      const grid=overpassWalls(car.x,car.y,y);
      if(grid)carVsWalls(car,grid);
      const next=heightAt(car.x,car.y,y);worstStep=Math.max(worstStep,Math.abs(next-y));y=next;
      const delta=Math.hypot(car.x-1075.8,car.y-1039.46);
      if(delta<minDist){minDist=delta;crossY=y;}
      travel+=Math.hypot(car.x-x,car.y-z);
    }
    assert.equal(idx,points.length,name+' failed to finish');
    assert(minDist<1.2 && Math.abs(crossY-expected)<.02 && worstStep<.25,name+' changed level');
    console.log(name,travel.toFixed(1)+' m driven',crossY.toFixed(3)+' m at crossing','max height step '+worstStep.toFixed(3)+' m');
  }
  drive('Garage approach to Wellesley',west,.205);
  drive('Wellesley to garage approach',[...west].reverse(),.205);
  drive('Crescent southbound',upper,4.74);
  const [x,z]=bridgeXZ(0,0);
  assert(Math.abs(heightAt(x,z,0)-.205)<1e-9);
  assert(Math.abs(heightAt(x,z,4.74)-4.74)<1e-9);
  const ray=(g,a,b)=>g.raycast(...bridgeXZ(...a),...bridgeXZ(...b));
  assert(ray(overpassWalls(x,z,0),[-14,0],[8,0])===1);
  assert(ray(overpassWalls(x,z,0),[0,0],[0,10])<1);
  assert(ray(overpassWalls(x,z,4.74),[0,0],[0,10])===1);
  assert(ray(overpassWalls(x,z,4.74),[0,0],[-12,0])<1);
  assert(cameraBelowDeck(x,z,8,.205)<soffit(0) && cameraBelowDeck(x,z,8,4.74)===8);
  let walking=0;
  for(let s=-84;s<=84;s+=.2) {
    const pt=bridgeXZ(-7.6,s);walking=heightAt(...pt,walking);
    if(Math.abs(s)<.1) assert(Math.abs(walking-4.87)<.05);
  }
  console.log('Upper sidewalk, lower passage, level-specific barriers and camera clearance passed.');
}finally{await vite.close();}
