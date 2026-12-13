import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';

/*
 * Shared rendering upgrades for the game and the model harness:
 *  - physical sky (three's Sky shader) baked to an environment map: image-based sky lighting + background
 *  - ACES filmic tone mapping
 *  - every Lambert material becomes a MeshStandardMaterial (PBR) with a normal map derived from its
 *    texture, so mortar joints, stone courses and window recesses catch the sun
 * Screen-space AO is not used: it needs a standard depth buffer, and this scene needs the
 * logarithmic one to keep distant coplanar-ish walls from flickering.
 */
export interface Graphics { env: THREE.Texture; sunDir: THREE.Vector3 }

export function setupGraphics(renderer: THREE.WebGLRenderer, scene: THREE.Scene, hemi?: THREE.HemisphereLight): Graphics {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.5;   // the Sky shader is HDR and very bright
  // late-morning sun from the south-east (game: +x east-ish, +z south)
  const elev = THREE.MathUtils.degToRad(38), azim = THREE.MathUtils.degToRad(35);   // azim from +z (south) toward +x (east): sun in the SSE
  const sunDir = new THREE.Vector3().setFromSphericalCoords(1, Math.PI / 2 - elev, azim);
  const sky = new Sky();
  sky.scale.setScalar(4000);
  const u = sky.material.uniforms;
  u.turbidity.value = 3.2; u.rayleigh.value = 1.4; u.mieCoefficient.value = 0.004; u.mieDirectionalG.value = 0.8;
  u.sunPosition.value.copy(sunDir);
  const skyScene = new THREE.Scene();
  skyScene.add(sky);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(skyScene, 0, 1, 10000).texture;
  scene.environment = env;
  scene.background = env;
  scene.backgroundBlurriness = 0.0;
  scene.environmentIntensity = 0.12;   // tuned against the UC photo: higher bleaches stone
  if (scene.fog instanceof THREE.Fog) { scene.fog.color.set(0xc4d2df); scene.fog.near = 450; scene.fog.far = 2600; }
  if (hemi) hemi.intensity = 0.25;
  return { env, sunDir };
}

/** Place the sun light along the shared sun direction, centred on `target`. */
export function aimSun(sun: THREE.DirectionalLight, sunDir: THREE.Vector3, target: THREE.Vector3, dist = 400) {
  sun.target.position.copy(target);
  sun.position.copy(target).addScaledVector(sunDir, dist);
  sun.intensity = 1.9;
}

const normalCache = new Map<string, THREE.Texture>();
/** Normal map from a texture's luminance (dark = recessed). */
function normalFromTexture(tex: THREE.Texture, strength: number): THREE.Texture | null {
  const img = tex.image as HTMLCanvasElement | undefined;
  if (!img || !(img instanceof HTMLCanvasElement) || img.width > 1024) return null;
  const hit = normalCache.get(tex.uuid);
  if (hit) return hit;
  const w = img.width, h = img.height;
  const src = img.getContext('2d')!.getImageData(0, 0, w, h).data;
  const L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (src[i * 4] * 0.3 + src[i * 4 + 1] * 0.59 + src[i * 4 + 2] * 0.11) / 255;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  const out = ctx.createImageData(w, h);
  // Wrap the two neighbours per axis once. Preserve Sobel order and edge pixels.
  const pixels = out.data;
  for (let y = 0; y < h; y++) {
    const row = y*w, above = y ? row-w : (h-1)*w, below = y+1<h ? row+w : 0;
    for (let x = 0; x < w; x++) {
      const left = x ? x-1 : w-1, right = x+1<w ? x+1 : 0;
      const tl = L[above+left], tr = L[above+right], bl = L[below+left], br = L[below+right];
      const dx = (tr + 2*L[row+right] + br - tl - 2*L[row+left] - bl) * strength;
      const dy = (bl + 2*L[below+x] + br - tl - 2*L[above+x] - tr) * strength;
      const invLength = 1 / Math.hypot(dx, dy, 1);
      const o = (row+x)*4;
      pixels[o] = (0.5 - dx * invLength * 0.5) * 255;
      pixels[o+1] = (0.5 + dy * invLength * 0.5) * 255;
      pixels[o+2] = (0.5 + invLength * 0.5) * 255;
      pixels[o+3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = tex.wrapS; t.wrapT = tex.wrapT; t.anisotropy = tex.anisotropy; t.colorSpace = THREE.NoColorSpace;
  normalCache.set(tex.uuid, t);
  return t;
}

/** Swap Lambert materials for PBR ones (keeping colour/map/vertex colours) and add relief normal maps. */
export function upgradeMaterials(root: THREE.Object3D, opts: { normalStrength?: number } = {}) {
  const swapped = new Map<string, THREE.Material>();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const next = mats.map((m) => {
      if (!(m instanceof THREE.MeshLambertMaterial)) return m;
      let s = swapped.get(m.uuid);
      if (s) return s;
      const std = new THREE.MeshStandardMaterial({
        color: m.color, map: m.map, vertexColors: m.vertexColors, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity,
        transparent: m.transparent, opacity: m.opacity, side: m.side, flatShading: m.flatShading, alphaTest: m.alphaTest,
        depthWrite: m.depthWrite, roughness: 0.88, metalness: 0,
      });
      if (m.map) {
        const nm = normalFromTexture(m.map, opts.normalStrength ?? 2.2);
        if (nm) { std.normalMap = nm; std.normalScale.set(1, 1); }
      }
      swapped.set(m.uuid, std);
      return std;
    });
    mesh.material = Array.isArray(mesh.material) ? next : next[0];
  });
}

/** Leaf-cluster texture for tree crowns (RGBA, alpha-tested). */
export function leafTexture(): THREE.CanvasTexture {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const ctx = c.getContext('2d')!;
  let seed = 7;
  const r = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  // Paint sprays once. Open space between them lets the sky and facades show through the crown.
  const shades = ['#687143', '#798451', '#899456', '#97a565', '#a9ae6b', '#7d8e52'];
  for (let i = 0; i < 36; i++) {
    const a = r() * Math.PI * 2, radial = Math.sqrt(r()) * 92;
    const cx = 128 + Math.cos(a) * radial, cy = 128 + Math.sin(a) * radial;
    const direction = a + (r() - 0.5) * 1.6, dx = Math.cos(direction), dy = Math.sin(direction);
    const length = 18 + r() * 17;
    ctx.strokeStyle = '#69664a'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(cx - dx * length, cy - dy * length); ctx.lineTo(cx + dx * length, cy + dy * length); ctx.stroke();
    for (let j = 0; j < 45; j++) {
      const along = r() * 2 - 1, spread = (r() * 2 - 1) * 18 * Math.sqrt(1 - along * along);
      const x = cx + dx * length * along - dy * spread, y = cy + dy * length * along + dx * spread;
      ctx.fillStyle = shades[Math.floor(r() * shades.length)];
      ctx.beginPath(); ctx.ellipse(x, y, 2 + r() * 1.8, 4.1 + r() * 2.9, direction + (spread < 0 ? -1 : 1) * 0.75 + (r() - 0.5), 0, Math.PI * 2); ctx.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
