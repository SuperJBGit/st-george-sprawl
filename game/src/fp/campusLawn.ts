import * as THREE from 'three';
import type { Street } from './streetscape';

const spacing = .24;
const radius = 7.5;
type Paint = (ctx: CanvasRenderingContext2D, x: number, z: number, w: number, h: number, ppm: number) => void;

// The tile painter already cuts paths, curbs, pavement and synthetic turf out of the lawn.
// Under uncertain planting edges leave a margin; preserve a bare collar around mapped trunks.
function lawnMask(paint: Paint, trees: Street['trees'], x: number, z: number, w: number, h: number) {
  const canvas = document.createElement('canvas');
  const ppm = 2;
  canvas.width = w * ppm; canvas.height = h * ppm;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  paint(ctx, x, z, w, h, ppm);
  ctx.setTransform(ppm, 0, 0, ppm, -x*ppm, -z*ppm);
  ctx.fillStyle = '#000';
  for (const [tx, tz, scale] of trees) {
    if (tx < x-2 || tz < z-2 || tx > x+w+2 || tz > z+h+2) continue;
    ctx.beginPath(); ctx.arc(tx, tz, Math.max(.65, scale), 0, Math.PI * 2); ctx.fill();
  }
  const src = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const mask = new Uint8Array(canvas.width * canvas.height);
  const inside = (p: number) => src[p*4+3] === 128 && Math.abs(src[p*4]-122) <= 2;
  const inset = z > 1000 ? 3 : 1;
  for (let j = inset; j < canvas.height-inset; j++) for (let i = inset; i < canvas.width-inset; i++) {
    const p = j*canvas.width+i;
    if (inside(p) && inside(p-inset) && inside(p+inset) &&
        inside(p-inset*canvas.width) && inside(p+inset*canvas.width)) mask[p] = 255;
  }
  const texture = new THREE.DataTexture(mask, canvas.width, canvas.height, THREE.RedFormat);
  texture.needsUpdate = true;
  return texture;
}

export function buildCampusLawn(ground: THREE.Group, trees: Street['trees']) {
  const result = new THREE.Group();
  result.name = 'Natural lawn blades';
  const offsets: number[][] = [];
  const cells = Math.ceil((radius + spacing) / spacing);
  for (let j = -cells; j <= cells; j++) for (let i = -cells; i <= cells; i++) {
    if (Math.hypot(i, j)*spacing <= radius + spacing) offsets.push([i,j]);
  }
  const geometry = new THREE.InstancedBufferGeometry();
  const blades: number[] = [];
  for (let k = 0; k < 4; k++) {
    const a = k * 2.4, dx = Math.cos(a), dz = Math.sin(a), reach = .036;
    blades.push(dx*.014-dz*.009,0,dz*.014+dx*.009, dx*.014+dz*.009,0,dz*.014-dx*.009,
      reach*dx,.057+.006*k,reach*dz);
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(blades,3));
  geometry.setAttribute('cell', new THREE.InstancedBufferAttribute(new Float32Array(offsets.flat()),2));
  geometry.instanceCount = offsets.length;
  for (const [x,z,w,h] of [[814,1063,144,125], [775,822,146,131]]) {
    const mask = lawnMask(ground.userData.paintGroundTile, trees, x,z,w,h);
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, uniforms: { lawn: {value: mask}, bounds: {value: new THREE.Vector4(x,z,w,h)}, range: {value: radius} },
      vertexShader: `
        #include <common>
        #include <logdepthbuf_pars_vertex>
        attribute vec2 cell;
        uniform sampler2D lawn;
        uniform vec4 bounds;
        uniform float range;
        varying vec3 bladeColor;
        float hash(vec2 p) {
          vec3 q = fract(vec3(p.xyx) * .1031);
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y)*q.z);
        }
        void main() {
          vec2 grid = floor(cameraPosition.xz / ${spacing}) + cell;
          vec2 root = (grid + vec2(hash(grid),hash(grid.yx+17.3))) * ${spacing};
          vec2 uv = (root - bounds.xy)/bounds.zw;
          float inside = texture2D(lawn, uv).r;
          float fade = 1.0-smoothstep(range*.63,range,distance(root,cameraPosition.xz));
          float seed = hash(grid+11.7), a = seed*6.283;
          vec2 shape = mat2(cos(a),sin(a),-sin(a),cos(a))*position.xz;
          vec3 world = vec3(root.x, .005, root.y);
          world += vec3(shape.x,position.y,shape.y)*fade*inside*(.70+.60*seed);
          bladeColor = mix(vec3(.17,.225,.105),vec3(.23,.30,.13),position.y*11.+seed*.16);
          gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `
        #include <common>
        #include <logdepthbuf_pars_fragment>
        varying vec3 bladeColor;
        void main() {
          #include <logdepthbuf_fragment>
          gl_FragColor=vec4(bladeColor,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.frustumCulled = false;
    const level = new THREE.LOD();
    level.position.set(x+w/2, 0, z+h/2);
    level.addLevel(mesh, 0);
    level.addLevel(new THREE.Group(), .5*Math.hypot(w,h)+radius+1);
    result.add(level);
  }
  return result;
}
