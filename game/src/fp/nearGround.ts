import type {World} from '../world/types';
import * as THREE from 'three';
import { spadinaGroundDetail, spadinaBaseLookup } from './spadinaGround';

type Paint = (ctx: CanvasRenderingContext2D, x: number, z: number, w: number, h: number, ppm: number) => void;
type Tile = {x:number; z:number; image:ImageData};
const NEAR = 24, MIDDLE = 60, BORDER = 2, INNER = 576, PIXELS = INNER + 2*BORDER;

function windowStart(position:number, previous:number, size:number) {
  // A metre of hysteresis prevents repeated uploads at a boundary.
  return position > (previous + .5)*size - 1 && position < (previous + 1.5)*size + 1
    ? previous : Math.floor(position/size - .5);
}

function makeSlot() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = PIXELS;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return {used:0, ctx:canvas.getContext('2d',{willReadFrequently:true})!, texture,
    cell:new THREE.Vector2(-10000,-10000)};
}

// Both levels use the same pixel dimensions, so one painter and one worker canvas
// suffice. Each window keeps its live tiles until the entire next set is ready.
function layer(size:number, prefix:string) {
  const slots = Array.from({length:4},makeSlot);
  const origin = new THREE.Vector2(-10000,-10000);
  const cells = slots.map(s=>s.cell.clone());
  const bindings = slots.map(s=>({value:s.texture}));
  const pool = [...slots,...Array.from({length:4},makeSlot)];
  const contains=(x:number,z:number,left:number,top:number)=>x>=left&&x<=left+1&&z>=top&&z<=top+1;
  return {size, ppm:INNER/size, prefix, pool, origin, cells, bindings, contains,
    west:-20000,north:-20000,aimX:-20000,aimZ:-20000,uploads:0};
}
type Layer = ReturnType<typeof layer>;

function lookup(l:Layer, fn:string, fallback:string, blend:number) {
  const {size,ppm,prefix}=l;
  const samplers=l.bindings.map((_,i)=>'uniform sampler2D '+prefix+'Tile'+i+';').join('\n');
  const choose=l.bindings.map((_,i)=>`
    if (all(equal(cell, ${prefix}Cells[${i}]))) {
      vec4 detail = textureGrad(${prefix}Tile${i}, coord, dx, dy);
      if (weight >= 1.0) return detail;
      return mix(${fallback}, detail, weight);
    }`).join('\n');
  return `
    uniform vec2 ${prefix}Window, ${prefix}Cells[4];
    ${samplers}
    vec4 ${fn}(sampler2D map, vec2 uv) {
      vec2 local = vDetailGround - ${prefix}Window;
      vec2 margin = min(local, vec2(${2*size}.0) - local);
      vec2 scale = vec2(${ppm.toFixed(1)}, -${ppm.toFixed(1)}) / ${PIXELS}.0;
      vec2 dx = dFdx(vDetailGround)*scale, dy = dFdy(vDetailGround)*scale;
      vec2 baseDx = dFdx(uv), baseDy = dFdy(uv);
      float weight = smoothstep(0.0, ${blend}.0, min(margin.x,margin.y));
      if (weight <= 0.0) return ${fallback};
      vec2 cell = floor(vDetailGround / ${size}.0);
      vec2 coord = ((vDetailGround - cell * ${size}.0) * ${ppm.toFixed(1)} + ${BORDER}.0) / ${PIXELS}.0;
      coord.y = 1.0 - coord.y;
      ${choose}
      return ${fallback};
    }
  `;
}

export function installNearGround(terrain: THREE.Group, roads: THREE.Group, renderer?: THREE.WebGLRenderer, world?: World) {
  const spadina=spadinaGroundDetail(terrain);
  const paint:Paint=terrain.userData.paintGroundTile;
  const near=layer(NEAR,'detail'), middle=layer(MIDDLE,'middle');
  const levels=[near,middle];
  const maps=new Set<THREE.Texture>();
  for(const child of terrain.children){
    const mesh=child as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
    if(mesh.geometry instanceof THREE.PlaneGeometry && mesh.material.map)maps.add(mesh.material.map);
  }
  const materials=new Set<THREE.MeshStandardMaterial>();
  for(const group of [terrain,roads])group.traverse(object=>{
    const mat=(object as THREE.Mesh).material;
    if(mat instanceof THREE.MeshStandardMaterial && mat.map && maps.has(mat.map))materials.add(mat);
  });
  const groundLookup='varying vec2 vDetailGround;\n'+lookup(middle,'middleTexel','textureGrad(map, uv, baseDx, baseDy)',5);
  // Keep the special 12 px/m Spadina paint between the 24 px/m foreground
  // and 9.6 px/m citywide middle layer, including its original fade at the edges.
  const corridor=spadinaBaseLookup.replaceAll('textureGrad(base,uv,dx,dy)','middleTexel(base,uv)');
  for(const mat of materials){
    const compile=mat.onBeforeCompile, key=mat.customProgramCacheKey();
    const onSpadina=!!mat.map && spadina.maps.has(mat.map);
    mat.customProgramCacheKey=()=>key+':near-ground-v2'+(onSpadina?':spadina':'');
    mat.onBeforeCompile=(shader,renderer)=>{
      compile.call(mat,shader,renderer);
      for(const l of levels){
        shader.uniforms[l.prefix+'Window']={value:l.origin};
        shader.uniforms[l.prefix+'Cells']={value:l.cells};
        l.bindings.forEach((b,i)=>{shader.uniforms[l.prefix+'Tile'+i]=b;});
      }
      shader.vertexShader='varying vec2 vDetailGround;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvDetailGround = (modelMatrix * vec4(position, 1.0)).xz;');
      const chunk=THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )','groundTexel(map, vMapUv)');
      if(onSpadina){
        shader.uniforms.spadinaMap={value:spadina.texture};
        shader.uniforms.spadinaStrength=spadina.strength;
      }
      const fallback=onSpadina?'spadinaBase(map, uv, baseDx, baseDy)':'middleTexel(map, uv)';
      shader.fragmentShader=groundLookup+(onSpadina?corridor:'')+lookup(near,'groundTexel',fallback,2)+
        shader.fragmentShader.replace('#include <map_fragment>',chunk);
    };
  }

  let tick=0, scheduled=false;
  let worker:Worker|undefined, pending:Layer|undefined;
  let result:(Tile & {level:Layer})|undefined;
  const stats=terrain.userData.detailStats={background:0,fallback:0,
    get nearUploads(){return near.uploads;}, get middleUploads(){return middle.uploads;}};
  if(renderer && world && typeof Worker!=='undefined' && typeof OffscreenCanvas!=='undefined'){
    try {
      worker=new Worker(new URL('./groundPaint.worker.ts',import.meta.url),{type:'module'});
      worker.onerror=event=>{
        console.warn('Road paint worker unavailable. Using idle painting.',event.message);
        worker?.terminate();worker=undefined;pending=undefined;
      };
      worker.onmessage=({data})=>{
        if(pending)result={...data,level:pending};
        pending=undefined;
      };
      worker.postMessage({pixels:PIXELS,world:{...world,buildings:[],labels:[],cars:[],stations:[]}});
    }catch{worker?.terminate();worker=undefined;}
  }
  function prepare(l:Layer,all:boolean) {
    const {size,ppm,pool,contains,aimX,aimZ}=l;
    let made=false;
    for(let z=aimZ;z<=aimZ+1;z++)for(let x=aimX;x<=aimX+1;x++){
      if(pool.some(s=>s.cell.x===x&&s.cell.y===z))continue;
      if(made&&!all)return false;
      let spare:typeof pool[number]|undefined;
      for(const s of pool){
        if(contains(s.cell.x,s.cell.y,l.west,l.north)||contains(s.cell.x,s.cell.y,aimX,aimZ))continue;
        if(!spare||s.used<spare.used)spare=s;
      }
      if(!spare)return false;
      if(worker&&!all&&!terrain.userData.idleOnly){
        if(pending)return false;
        if(!result||result.level!==l||result.x!==x||result.z!==z){
          result=undefined;
          pending=l;
          worker.postMessage({x,z,size,border:BORDER,ppm});
          return false;
        }
        spare.ctx.resetTransform();
        spare.ctx.putImageData(result.image,0,0);
        result=undefined;stats.background++;
      }else{
        paint(spare.ctx,x*size-BORDER/ppm,z*size-BORDER/ppm,PIXELS/ppm,PIXELS/ppm,ppm);
        if(!all)stats.fallback++;
      }
      spare.cell.set(x,z);spare.used=++tick;spare.texture.needsUpdate=true;
      renderer?.initTexture(spare.texture);
      l.uploads++;made=true;
    }
    return true;
  }
  function bind(l:Layer){
    l.west=l.aimX;l.north=l.aimZ;
    for(const s of l.pool)if(l.contains(s.cell.x,s.cell.y,l.west,l.north)){
      const i=(s.cell.x&1)+2*(s.cell.y&1);
      s.used=++tick;l.cells[i].copy(s.cell);l.bindings[i].value=s.texture;
    }
    l.origin.set(l.west*l.size,l.north*l.size);
  }
  const next=()=>levels.find(l=>l.aimX!==l.west||l.aimZ!==l.north);
  function schedule(){
    if(scheduled)return;
    scheduled=true;
    const task=()=>{
      scheduled=false;
      // Re-evaluate the camera after waiting. A nearby crossing always wins.
      const l=next();
      if(l && prepare(l,false))bind(l);
    };
    if(typeof requestIdleCallback==='function')requestIdleCallback(task,{timeout:46});
    else setTimeout(task,0);
  }
  return (pos:THREE.Vector3,immediate=false)=>{
    if(pos.y>80){for(const l of levels)l.origin.set(-10000,-10000);return;}
    for(const l of levels){
      l.aimX=windowStart(pos.x,l.west,l.size);l.aimZ=windowStart(pos.z,l.north,l.size);
      l.origin.set(l.west*l.size,l.north*l.size);
    }
    const l=next();
    if(!l)return;
    // Cold start and teleport only need the foreground synchronously.
    const jump=Math.abs(l.aimX-l.west)>=2||Math.abs(l.aimZ-l.north)>=2;
    if(!renderer || immediate || (l===near&&jump)){
      for(const level of levels){
        if(level===middle && renderer && !immediate)break;
        if(prepare(level,true))bind(level);
      }
    }else if(worker && !result && !terrain.userData.idleOnly){
      if(!pending && prepare(l,false))bind(l);
    }else schedule();
  };
}
