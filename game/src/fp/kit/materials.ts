import * as THREE from 'three';
import { keystoneSpruceMaterial } from '../keystoneSpruce';
import { gersteinSurface } from './gersteinSurface';
import { laboratoryGlassMaterial } from './laboratoryGlass';
import { intactMirror } from './intactMirror';

/**
 * Surface materials for hand-built models, keyed by strings like "rubble:#86807a",
 * "slateBand:#6d6a75,#7f8f88", "glass", "paint:#e9e4d6". Textures are procedural and sized in metres
 * (`tile` = metres per texture repeat); the kit maps UVs in metres.
 */
export interface KitMat { mat: THREE.Material; tile: number }

const PX = 256;
function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function hexToRgb(h: string) { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function jit(h: string, r: () => number, a: number) { const [R, G, B] = hexToRgb(h); const f = 1 + (r() - 0.5) * a; const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${c(R)},${c(G)},${c(B)})`; }
function shade(h: string, f: number) { const [R, G, B] = hexToRgb(h); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${c(R)},${c(G)},${c(B)})`; }
function noise(ctx: CanvasRenderingContext2D, r: () => number, n: number, a: number) {
  for (let i = 0; i < n; i++) { ctx.fillStyle = r() < 0.5 ? `rgba(0,0,0,${a * r()})` : `rgba(255,255,255,${a * r()})`; ctx.fillRect(r() * PX, r() * PX, 1 + r() * 2, 1 + r() * 2); }
}

type Painter = (ctx: CanvasRenderingContext2D, r: () => number, cols: string[]) => void;
const PAINT: Record<string, { tile: number; paint: Painter }> = {
  // irregular coursed rubble stone (e.g. University College)
  rubble: { tile: 3, paint: (ctx, r, [c, mortar]) => {
    ctx.fillStyle = mortar ?? shade(c, 0.72); ctx.fillRect(0, 0, PX, PX);
    let y = 0;
    while (y < PX) {
      const h = 10 + r() * 16; let x = -r() * 30;
      while (x < PX) { const w = 18 + r() * 34; ctx.fillStyle = jit(c, r, 0.32); ctx.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); x += w; }
      y += h;
    }
    noise(ctx, r, 5000, 0.16);
  } },
  libraryStone: { tile: 3.2, paint: (ctx,r,[base,mortar]) => {
    ctx.fillStyle=mortar; ctx.fillRect(0,0,PX,PX);
    let y=0;
    for (const h of [15,23,18,12,25,19,17,23,14,18,28,16,13,15]) {
      for(let x=-r()*46;x<PX;) {
        const w=21+Math.floor(r()*62);
        ctx.fillStyle=jit(base,r,.19);ctx.fillRect(x+.75,y+.65,w-1.5,h-1.3);
        ctx.fillStyle='rgba(255,251,223,.12)';ctx.fillRect(x+.9,y+.7,w-1.9,1);
        x+=w;
      }
      y+=h;
    }
    noise(ctx,r,5200,.16);
  } },
  ashlar: { tile: 2.4, paint: (ctx, r, [c]) => {
    ctx.fillStyle = shade(c, 0.82); ctx.fillRect(0, 0, PX, PX);
    for (let y = 0, row = 0; y < PX; y += 32, row++) for (let x = (row % 2) * -40; x < PX; x += 80) { ctx.fillStyle = jit(c, r, 0.08); ctx.fillRect(x + 1, y + 1, 78, 30); }
    noise(ctx, r, 3000, 0.08);
  } },
  brick: { tile: 1.6, paint: (ctx, r, [c, m]) => {
    ctx.fillStyle = m ?? shade(c, 1.35); ctx.fillRect(0, 0, PX, PX);
    for (let y = 0, row = 0; y < PX; y += 12, row++) for (let x = (row % 2) * -16; x < PX; x += 32) { ctx.fillStyle = jit(c, r, 0.22); ctx.fillRect(x + 1, y + 1, 30, 10); }
    noise(ctx, r, 2500, 0.12);
  } },
  // Pale, slender running-bond units on Bahen. One tile spans three bricks and
  // sixteen courses. The apparent proportions are estimated from the window detail.
  longBrick: { tile: 1.024, paint: (ctx, random, [brick, mortar]) => {
    ctx.fillStyle = mortar ?? '#938e7c';
    ctx.fillRect(0, 0, PX, PX);
    const width = PX / 3, height = PX / 16, joint = 1.65;
    for (let row = 0; row < 16; row++) {
      for (let column = 0; column < 3; column++) {
        const x = (column + (row % 2) / 2) * width, y = row * height;
        ctx.fillStyle = jit(brick, random, 0.075);
        const draw = (left: number) => ctx.fillRect(left + joint / 2, y + joint / 2, width - joint, height - joint);
        draw(x);
        if (x + width > PX) draw(x - PX);
      }
    }
    noise(ctx, random, 4600, 0.095);
  } },
  slate: { tile: 2, paint: (ctx, r, [c]) => {
    ctx.fillStyle = shade(c, 0.6); ctx.fillRect(0, 0, PX, PX);
    for (let y = 0, row = 0; y < PX; y += 14, row++) for (let x = (row % 2) * -10; x < PX; x += 20) { ctx.fillStyle = jit(c, r, 0.18); ctx.fillRect(x + 1, y + 1, 18, 12); }
  } },
  // polychrome slate in horizontal bands (v runs up the slope)
  slateBand: { tile: 4, paint: (ctx, r, [a, b]) => {
    ctx.fillStyle = shade(a, 0.6); ctx.fillRect(0, 0, PX, PX);
    for (let y = 0, row = 0; y < PX; y += 8, row++) {
      const band = Math.floor(row / 5) % 2 === 0 ? a : b;
      for (let x = (row % 2) * -5; x < PX; x += 10) { ctx.fillStyle = jit(band, r, 0.14); ctx.fillRect(x + 0.5, y + 0.5, 9, 7); }
    }
  } },
  shingle: { tile: 2, paint: (ctx, r, [c]) => {
    ctx.fillStyle = shade(c, 0.6); ctx.fillRect(0, 0, PX, PX);
    for (let y = 0, row = 0; y < PX; y += 10, row++) for (let x = (row % 2) * -12; x < PX; x += 24) { ctx.fillStyle = jit(c, r, 0.25); ctx.fillRect(x + 1, y + 1, 22, 8); }
  } },
  copper: { tile: 3, paint: (ctx, r, [c]) => {
    ctx.fillStyle = c; ctx.fillRect(0, 0, PX, PX);
    for (let x = 0; x < PX; x += 16) { ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x, 0, 2, PX); }
    noise(ctx, r, 4000, 0.14);
  } },
  // Weathering follows the vertical form boards on the laboratory's cast bands.
  // Wrap each runoff streak over the tile boundary to avoid a horizontal seam.
  castPanel: { tile: 5.4, paint: (ctx, random, [base]) => {
    ctx.fillStyle=base; ctx.fillRect(0,0,PX,PX);
    for (let x=0; x<PX;) {
      const width=6+Math.floor(random()*10);
      ctx.fillStyle=jit(base,random,.16); ctx.fillRect(x,0,width,PX);
      ctx.fillStyle='rgba(61,57,48,.15)'; ctx.fillRect(x,0,.85,PX);
      x+=width;
    }
    for (let i=0;i<250;i++) {
      const x=random()*PX, start=random()*PX, length=22+random()*165;
      const width=.4+random()*3.8, alpha=.035+random()*.12;
      for (const top of [start-PX,start]) {
        const drip=ctx.createLinearGradient(0,top,0,top+length);
        drip.addColorStop(0,'rgba(52,50,41,0)');
        drip.addColorStop(.18,`rgba(52,50,41,${alpha})`);
        drip.addColorStop(1,'rgba(52,50,41,0)');
        ctx.fillStyle=drip; ctx.fillRect(x,top,width,length);
      }
    }
    noise(ctx,random,4800,.09);
  } },
  concrete: { tile: 3, paint: (ctx, r, [c]) => {
    ctx.fillStyle = c; ctx.fillRect(0, 0, PX, PX);
    for (let x = 0; x < PX; x += 12) { ctx.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`; ctx.fillRect(x, 0, 2, PX); }
    noise(ctx, r, 5000, 0.1);
  } },
  stucco: { tile: 3, paint: (ctx, r, [c]) => { ctx.fillStyle = c; ctx.fillRect(0, 0, PX, PX); noise(ctx, r, 6000, 0.07); } },
  siding: { tile: 2, paint: (ctx, _r, [c]) => {
    ctx.fillStyle = c; ctx.fillRect(0, 0, PX, PX);
    for (let y = 0; y < PX; y += 16) { ctx.fillStyle = 'rgba(0,0,0,0.14)'; ctx.fillRect(0, y + 13, PX, 3); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(0, y, PX, 2); }
  } },
};

export class MaterialLib {
  private cache = new Map<string, KitMat>();
  constructor(private aniso: number, private env: THREE.Texture | null = null) {}

  private coatingGrain?: THREE.CanvasTexture;

  // A single neutral texture modulates every painted or coated wall colour.
  // Keeping this linear preserves dark paint and avoids a canvas per trim colour.
  private coatingTexture(): THREE.CanvasTexture {
    if (this.coatingGrain) return this.coatingGrain;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d')!, pixels = ctx.createImageData(c.width, c.height);
    const random = rng(20261125);
    for (let i = 0; i < pixels.data.length; i += 4) {
      const tone = 239 + Math.floor(random() * 17);
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = tone;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    const grain = new THREE.CanvasTexture(c);
    grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
    grain.anisotropy = this.aniso;
    grain.colorSpace = THREE.NoColorSpace;
    this.coatingGrain = grain;
    return grain;
  }

  get(key: string): KitMat {
    let m = this.cache.get(key);
    if (m) return m;
    const [kind, arg = ''] = key.split(':');
    const cols = arg.split(',').filter(Boolean);
    if (kind === 'gerstein-banner' || kind === 'gerstein-window' || kind === 'gerstein-door') {
      m = gersteinSurface(kind, this.aniso, this.env);
    } else if (kind === 'labGlassLow' || kind === 'labGlassUpper') {
      m=laboratoryGlassMaterial(kind==='labGlassLow',this.aniso,this.env);
    } else if (kind === 'fitzgeraldCourtGlass') {
      // Muted green-grey glazing over visible masonry and roof structure.
      const mat = new THREE.MeshPhongMaterial({color:'#385d63', transparent:true, opacity:.44,
        specular:'#385052', shininess:36, envMap:this.env, combine:THREE.MixOperation,
        reflectivity:.10, depthWrite:false, side:THREE.DoubleSide});
      mat.forceSinglePass=true;
      m={tile:1,mat};
    } else if (kind === 'graduateCorniceGlass') {
      const mat = new THREE.MeshStandardMaterial({color: '#93b9a7', transparent:true, opacity:.68,
        roughness:.36, metalness:.12, depthWrite:false, envMap:this.env, side:THREE.DoubleSide});
      mat.forceSinglePass=true;
      m={tile:1,mat};
    } else if (kind === 'clearGlass') {
      const mat = new THREE.MeshStandardMaterial({ color: cols[0], transparent: true, opacity: .12,
        depthWrite: false, roughness: .20, metalness: .18, envMap: this.env, side: THREE.DoubleSide });
      mat.forceSinglePass = true;
      m = { tile: 1, mat };
    } else if (kind === 'litSurface') {
      m = { tile: 1, mat: new THREE.MeshStandardMaterial({ color: cols[0], emissive: cols[0],
        emissiveIntensity: .8, roughness: .8, side: THREE.DoubleSide }) };
    } else if (kind === 'intactMirror') {
      m = intactMirror(cols[0]);
    } else if (kind === 'keystoneSpruce') {
      m = keystoneSpruceMaterial(this.aniso);
    } else if (kind === 'glass') {
      m = { tile: 1, mat: new THREE.MeshStandardMaterial({ color: cols[0] ?? '#18222c', metalness: 0.25, roughness: 0.18, envMap: this.env, envMapIntensity: 0.45, side: THREE.DoubleSide }) };
    } else if (kind === 'iron' || kind === 'metal') {
      m = { tile: 1, mat: new THREE.MeshStandardMaterial({ color: cols[0] ?? '#2a2b2d', map: this.coatingTexture(), metalness: 0.7, roughness: 0.5, envMap: this.env, side: THREE.DoubleSide }) };
    } else if (kind === 'paint' || !PAINT[kind]) {
      m = { tile: 1, mat: new THREE.MeshLambertMaterial({ color: cols[0] ?? '#888888', map: this.coatingTexture(), side: THREE.DoubleSide }) };
    } else {
      const c = document.createElement('canvas'); c.width = c.height = PX;
      PAINT[kind].paint(c.getContext('2d')!, rng(key.length * 7919 + key.charCodeAt(key.length - 1)), cols.length ? cols : ['#888888']);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = this.aniso;
      m = { tile: PAINT[kind].tile, mat: new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }) };
    }
    this.cache.set(key, m);
    return m;
  }
}
