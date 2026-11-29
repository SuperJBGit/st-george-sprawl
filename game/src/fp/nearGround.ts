import * as THREE from 'three';

type Paint = (ctx: CanvasRenderingContext2D, x: number, z: number, w: number, h: number, ppm: number) => void;
const SIZE = 24, PPM = 24, BORDER = 2, PIXELS = SIZE * PPM + 2 * BORDER;

function windowStart(position: number, previous: number) {
  // A metre of hysteresis prevents repeated uploads when the camera straddles a boundary.
  return position > (previous + 0.5) * SIZE - 1 && position < (previous + 1.5) * SIZE + 1
    ? previous : Math.floor(position / SIZE - 0.5);
}

// Each slot keeps its world-grid parity when the two-by-two window moves. The border
// is painted from the adjoining metres too, so filtering at a shared edge sees the same ink.
export function installNearGround(terrain: THREE.Group, roads: THREE.Group) {
  const paint: Paint = terrain.userData.paintGroundTile;
  const slots = Array.from({length: 4}, () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = PIXELS;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return {ctx: canvas.getContext('2d')!, texture, cell: new THREE.Vector2(-10000, -10000)};
  });
  // Attach after the Lambert -> Standard upgrade. The ground and deck sharing each
  // original tile texture also share the close-up pixels. Other surfaces keep their own maps.
  const maps = new Set<THREE.Texture>();
  for (const child of terrain.children) {
    const mesh = child as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
    if (mesh.geometry instanceof THREE.PlaneGeometry && mesh.material.map) maps.add(mesh.material.map);
  }
  const window = new THREE.Vector2(-10000, -10000);
  const samplers = slots.map((_, i) => `uniform sampler2D detailTile${i};`).join('\n');
  const choose = slots.map((_, i) => `
    if (all(equal(cell, detailCells[${i}]))) {
      vec4 detail = textureGrad(detailTile${i}, coord, dx, dy);
      if (weight >= 1.0) return detail;
      return mix(textureGrad(map, uv, baseDx, baseDy), detail, weight);
    }`).join('\n');
  const lookup = `
    varying vec2 vDetailGround;
    uniform vec2 detailWindow, detailCells[4];
    ${samplers}
    vec4 groundTexel(sampler2D map, vec2 uv) {
      vec2 local = vDetailGround - detailWindow;
      vec2 margin = min(local, vec2(${2*SIZE}.0) - local);
      vec2 scale = vec2(${PPM}.0, -${PPM}.0) / ${PIXELS}.0;
      vec2 dx = dFdx(vDetailGround) * scale, dy = dFdy(vDetailGround) * scale;
      vec2 baseDx = dFdx(uv), baseDy = dFdy(uv);
      float weight = smoothstep(0.0, 2.0, min(margin.x, margin.y));
      if (weight <= 0.0) return textureGrad(map, uv, baseDx, baseDy);
      vec2 cell = floor(vDetailGround / ${SIZE}.0);
      vec2 coord = ((vDetailGround - cell * ${SIZE}.0) * ${PPM}.0 + ${BORDER}.0) / ${PIXELS}.0;
      coord.y = 1.0 - coord.y;
      ${choose}
      return textureGrad(map, uv, baseDx, baseDy);
    }
  `;
  const materials = new Set<THREE.MeshStandardMaterial>();
  for (const group of [terrain, roads]) group.traverse(object => {
    const mat = (object as THREE.Mesh).material;
    if (mat instanceof THREE.MeshStandardMaterial && mat.map && maps.has(mat.map)) materials.add(mat);
  });
  for (const mat of materials) {
    const compile = mat.onBeforeCompile, key = mat.customProgramCacheKey();
    mat.customProgramCacheKey = () => key + ':near-ground-v1';
    mat.onBeforeCompile = (shader, renderer) => {
      compile.call(mat, shader, renderer);
      shader.uniforms.detailWindow = {value: window};
      shader.uniforms.detailCells = {value: slots.map(slot => slot.cell)};
      slots.forEach((slot, i) => { shader.uniforms['detailTile'+i] = {value: slot.texture}; });
      shader.vertexShader = 'varying vec2 vDetailGround;\n' + shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvDetailGround = (modelMatrix * vec4(position, 1.0)).xz;');
      // Replace only the base colour lookup, before the existing grass alpha or asphalt grain shader.
      const chunk = THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )',
        'groundTexel(map, vMapUv)');
      shader.fragmentShader = lookup + shader.fragmentShader.replace('#include <map_fragment>', chunk);
    };
  }
  let west = -10000, north = -10000, pending = true;
  return (pos: THREE.Vector3, immediate = false) => {
    if (pos.y > 80) {
      window.set(-10000, -10000);
      return;
    }
    const x0 = windowStart(pos.x, west), z0 = windowStart(pos.z, north);
    const jump = Math.abs(x0 - west) >= 2 || Math.abs(z0 - north) >= 2;
    if (x0 !== west || z0 !== north) { west = x0; north = z0; pending = true; }
    window.set(west * SIZE, north * SIZE);
    if (!pending) return;
    let filled = false;
    for (let z = north; z <= north + 1; z++) for (let x = west; x <= west + 1; x++) {
      const slot = slots[(x & 1) + 2 * (z & 1)];
      if (slot.cell.x === x && slot.cell.y === z) continue;
      if (filled && !immediate && !jump) return;
      paint(slot.ctx, x*SIZE - BORDER/PPM, z*SIZE - BORDER/PPM, PIXELS/PPM, PIXELS/PPM, PPM);
      slot.cell.set(x,z);
      slot.texture.needsUpdate = true;
      filled = true;
    }
    pending = false;
  };
}
