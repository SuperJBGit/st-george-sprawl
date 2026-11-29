import * as THREE from 'three';

/**
 * Procedural facade textures. Each texture is one repeating tile covering `tileW` x `tileH` metres
 * of wall (two bays by two floors), so windows land at real floor heights when UVs are in metres/tile.
 */
export type FacadeStyle =
  | 'house_brick' | 'house_siding' | 'apartment_brick' | 'tower_concrete' | 'glass_tower'
  | 'storefront' | 'brick_institutional' | 'stone' | 'stone_gothic' | 'modern_panel'
  | 'brutalist' | 'fins_glass' | 'brick_buff';

export interface Facade { tex: THREE.CanvasTexture; tileW: number; tileH: number; roof: 'gravel' | 'shingle' }

const PX = 512;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function jitter(hex: string, r: () => number, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = 1 + (r() - 0.5) * amt;
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}
function speckle(ctx: CanvasRenderingContext2D, r: () => number, n: number, alpha: number) {
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = r() < 0.5 ? `rgba(0,0,0,${alpha * r()})` : `rgba(255,255,255,${alpha * r()})`;
    ctx.fillRect(r() * PX, r() * PX, 1 + r() * 2, 1 + r() * 2);
  }
}
function bricks(ctx: CanvasRenderingContext2D, r: () => number, base: string, mortar: string, bw: number, bh: number, amt = 0.22) {
  ctx.fillStyle = mortar; ctx.fillRect(0, 0, PX, PX);
  for (let y = 0, row = 0; y < PX; y += bh, row++) {
    for (let x = (row % 2) * (-bw / 2); x < PX; x += bw) {
      ctx.fillStyle = jitter(base, r, amt);
      ctx.fillRect(x + 1, y + 1, bw - 2, bh - 2);
    }
  }
  speckle(ctx, r, 2500, 0.18);
}
function blocks(ctx: CanvasRenderingContext2D, r: () => number, base: string, joint: string, bw: number, bh: number, amt = 0.1) {
  ctx.fillStyle = joint; ctx.fillRect(0, 0, PX, PX);
  for (let y = 0, row = 0; y < PX; y += bh, row++) {
    const off = (row % 2) * (bw * 0.45);
    for (let x = -off; x < PX; x += bw) {
      ctx.fillStyle = jitter(base, r, amt);
      ctx.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3);
    }
  }
  speckle(ctx, r, 4000, 0.12);
}
/** Window with sky-reflection glass, frame, mullion and sill. */
function win(ctx: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, h: number, frame: string, opts: { sill?: string; lintel?: string; arch?: boolean; mullions?: number } = {}) {
  if (opts.lintel) { ctx.fillStyle = opts.lintel; ctx.fillRect(x - 5, y - 9, w + 10, 9); }
  ctx.save();
  ctx.beginPath();
  if (opts.arch) { ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); }
  else ctx.rect(x, y, w, h);
  ctx.fillStyle = frame; ctx.fill();
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  const lit = r() < 0.12;
  g.addColorStop(0, lit ? '#f3dca0' : '#9db3c8'); g.addColorStop(0.45, lit ? '#d9b56c' : '#3e5266'); g.addColorStop(1, lit ? '#b88f48' : '#1c2733');
  ctx.fillStyle = g;
  const fw = Math.max(3, w * 0.07);
  ctx.fillRect(x + fw, y + fw, w - 2 * fw, h - 2 * fw);
  if (!lit && r() < 0.35) { ctx.fillStyle = 'rgba(230,226,214,0.75)'; ctx.fillRect(x + fw, y + fw, w - 2 * fw, (h - 2 * fw) * (0.2 + r() * 0.5)); } // blinds
  ctx.fillStyle = frame;
  const m = opts.mullions ?? 1;
  for (let k = 1; k <= m; k++) ctx.fillRect(x + (w * k) / (m + 1) - fw / 3, y, (fw * 2) / 3, h);
  ctx.fillRect(x, y + h * 0.42, w, fw * 0.6);
  ctx.restore();
  if (opts.sill) { ctx.fillStyle = opts.sill; ctx.fillRect(x - 4, y + h, w + 8, 6); }
}

type Painter = (ctx: CanvasRenderingContext2D, r: () => number) => void;
const SPECS: Record<FacadeStyle, { tileW: number; tileH: number; roof: 'gravel' | 'shingle'; paint: Painter }> = {
  house_brick: {
    tileW: 8, tileH: 6, roof: 'shingle', paint: (ctx, r) => {
      bricks(ctx, r, '#9a4a35', '#bcae9c', 22, 8);
      for (const fy of [0, 1]) for (const bx of [0, 1]) win(ctx, r, bx * 256 + 78, fy * 256 + 60, 100, 140, '#efece4', { sill: '#d8d2c4', lintel: '#8a7c6a' });
    },
  },
  house_siding: {
    tileW: 8, tileH: 6, roof: 'shingle', paint: (ctx, r) => {
      const base = ['#c9c2ae', '#a9b4b8', '#d6cfbf', '#9fa89a'][Math.floor(r() * 4)];
      ctx.fillStyle = base; ctx.fillRect(0, 0, PX, PX);
      for (let y = 0; y < PX; y += 12) { ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fillRect(0, y + 10, PX, 2); ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(0, y, PX, 2); }
      speckle(ctx, r, 1500, 0.08);
      for (const fy of [0, 1]) for (const bx of [0, 1]) win(ctx, r, bx * 256 + 74, fy * 256 + 62, 108, 134, '#f4f2ec', { sill: '#ffffff' });
    },
  },
  apartment_brick: {
    tileW: 7, tileH: 6, roof: 'gravel', paint: (ctx, r) => {
      bricks(ctx, r, '#b08a62', '#cfc4b3', 22, 8, 0.16);
      for (const fy of [0, 1]) for (const bx of [0, 1]) win(ctx, r, bx * 256 + 40, fy * 256 + 70, 176, 120, '#d8d8d4', { sill: '#c8c2b6', mullions: 2 });
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 250, PX, 6); ctx.fillRect(0, 506, PX, 6);
    },
  },
  tower_concrete: {
    tileW: 6, tileH: 5.6, roof: 'gravel', paint: (ctx, r) => {
      ctx.fillStyle = '#b8b5ad'; ctx.fillRect(0, 0, PX, PX);
      speckle(ctx, r, 6000, 0.14);
      for (const fy of [0, 1]) {
        const y = fy * 256;
        ctx.fillStyle = '#d2cfc7'; ctx.fillRect(0, y + 214, PX, 42);               // slab edge / balcony
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, y + 256 - 4, PX, 4);
        for (const bx of [0, 1]) win(ctx, r, bx * 256 + 18, y + 40, 220, 168, '#8d918f', { mullions: 2 });
      }
    },
  },
  glass_tower: {
    tileW: 6, tileH: 7, roof: 'gravel', paint: (ctx, r) => {
      const g = ctx.createLinearGradient(0, 0, PX, PX);
      g.addColorStop(0, '#6f8fa6'); g.addColorStop(0.5, '#3d5b72'); g.addColorStop(1, '#58778c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, PX, PX);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.08})`; ctx.fillRect(Math.floor(r() * 4) * 128, Math.floor(r() * 4) * 128, 128, 128); }
      ctx.fillStyle = '#2b3640';
      for (let x = 0; x <= PX; x += 128) ctx.fillRect(x - 3, 0, 6, PX);
      for (let y = 0; y <= PX; y += 256) ctx.fillRect(0, y - 8, PX, 16);
      for (let y = 128; y < PX; y += 256) ctx.fillRect(0, y - 2, PX, 4);
    },
  },
  storefront: {
    tileW: 8, tileH: 7, roof: 'gravel', paint: (ctx, r) => {
      bricks(ctx, r, '#8c5a44', '#b9ab98', 22, 8);
      for (const fy of [0, 1]) for (const bx of [0, 1]) win(ctx, r, bx * 256 + 46, fy * 256 + 46, 164, 164, '#3a3a3a', { lintel: '#6d6458', sill: '#a59c8c', mullions: 2 });
    },
  },
  brick_institutional: {
    tileW: 8, tileH: 8, roof: 'gravel', paint: (ctx, r) => {
      bricks(ctx, r, '#8f4a36', '#b5a898', 20, 7);
      for (const fy of [0, 1]) for (const bx of [0, 1]) win(ctx, r, bx * 256 + 70, fy * 256 + 36, 116, 180, '#e2dccd', { sill: '#cfc4ae', lintel: '#cfc4ae', mullions: 1 });
      ctx.fillStyle = '#cfc4ae'; ctx.fillRect(0, 248, PX, 8);
    },
  },
  stone: {
    tileW: 8, tileH: 8, roof: 'gravel', paint: (ctx, r) => {
      blocks(ctx, r, '#cdc3ae', '#a99f8b', 96, 40);
      for (const fy of [0, 1]) for (const bx of [0, 1]) win(ctx, r, bx * 256 + 72, fy * 256 + 40, 112, 176, '#5d5a52', { sill: '#e2dacb', lintel: '#e2dacb', mullions: 1 });
    },
  },
  stone_gothic: {
    tileW: 6, tileH: 8, roof: 'shingle', paint: (ctx, r) => {
      blocks(ctx, r, '#a8957a', '#7d6f5c', 64, 30, 0.16);
      for (const fy of [0, 1]) for (const bx of [0, 1]) win(ctx, r, bx * 256 + 86, fy * 256 + 40, 84, 190, '#4a4238', { arch: true, sill: '#c4b79f', mullions: 1 });
    },
  },
  // seen in Street View: Robarts / Fisher, Medical Sciences
  brutalist: {
    tileW: 8, tileH: 8, roof: 'gravel', paint: (ctx, r) => {
      ctx.fillStyle = '#bab3a5'; ctx.fillRect(0, 0, PX, PX);
      for (let x = 0; x < PX; x += 16) { ctx.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.05})`; ctx.fillRect(x, 0, 2, PX); } // board-form lines
      speckle(ctx, r, 7000, 0.14);
      for (const fy of [0, 1]) {
        ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(0, fy * 256 + 200, PX, 14);                     // band shadow
        ctx.fillStyle = '#cbc4b6'; ctx.fillRect(0, fy * 256 + 214, PX, 42);                                 // spandrel band
        for (const bx of [0, 1]) {
          ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(bx * 256 + 92, fy * 256 + 34, 72, 10);           // deep reveal
          win(ctx, r, bx * 256 + 96, fy * 256 + 44, 64, 150, '#55534e', { mullions: 0 });
        }
      }
    },
  },
  // seen in Street View: Myhal (light vertical fins over glass)
  fins_glass: {
    tileW: 6, tileH: 8, roof: 'gravel', paint: (ctx, r) => {
      const g = ctx.createLinearGradient(0, 0, 0, PX);
      g.addColorStop(0, '#5e7486'); g.addColorStop(1, '#2f4050');
      ctx.fillStyle = g; ctx.fillRect(0, 0, PX, PX);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.07})`; ctx.fillRect(Math.floor(r() * 16) * 32, Math.floor(r() * 2) * 256, 32, 256); }
      for (const fy of [0, 1]) { ctx.fillStyle = '#d9d8d2'; ctx.fillRect(0, fy * 256 + 236, PX, 20); }
      for (let x = 0; x < PX; x += 32) { ctx.fillStyle = '#e4e3dd'; ctx.fillRect(x, 0, 9, PX); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 9, 0, 4, PX); }
    },
  },
  // seen in Street View: Sandford Fleming (buff brick, tall windows, stone trim)
  brick_buff: {
    tileW: 8, tileH: 8, roof: 'gravel', paint: (ctx, r) => {
      bricks(ctx, r, '#c8ae78', '#ddd0b4', 20, 7, 0.14);
      for (const fy of [0, 1]) for (const bx of [0, 1]) win(ctx, r, bx * 256 + 66, fy * 256 + 30, 124, 192, '#f0eee6', { sill: '#e6dcc6', lintel: '#e6dcc6', mullions: 1 });
    },
  },
  modern_panel: {
    tileW: 8, tileH: 8, roof: 'gravel', paint: (ctx, r) => {
      ctx.fillStyle = '#8e959b'; ctx.fillRect(0, 0, PX, PX);
      for (let y = 0; y < PX; y += 64) for (let x = 0; x < PX; x += 128) { ctx.fillStyle = jitter('#9aa1a7', r, 0.08); ctx.fillRect(x + 2, y + 2, 124, 60); }
      for (const fy of [0, 1]) { ctx.fillStyle = '#2c3a47'; ctx.fillRect(0, fy * 256 + 96, PX, 96); ctx.fillStyle = '#6c7a86'; for (let x = 0; x < PX; x += 64) ctx.fillRect(x, fy * 256 + 96, 4, 96); }
    },
  },
};

export const FACADE_STYLES = Object.keys(SPECS) as FacadeStyle[];

export function makeFacades(maxAniso: number): Record<FacadeStyle, Facade> {
  const out = {} as Record<FacadeStyle, Facade>;
  FACADE_STYLES.forEach((k, i) => {
    const c = document.createElement('canvas');
    // These street-level masonry tiles span eight metres. Rasterize their
    // existing paths at sidewalk viewing density while keeping the repeat in metres.
    const scale = k === 'house_brick' || k === 'brick_institutional' ? 1.5 : 1;
    c.width = c.height = PX * scale;
    const ctx = c.getContext('2d')!;
    ctx.scale(scale, scale);
    SPECS[k].paint(ctx, rng(1234 + i * 77));
    out[k] = { tex: finish(new THREE.CanvasTexture(c), maxAniso), tileW: SPECS[k].tileW, tileH: SPECS[k].tileH, roof: SPECS[k].roof };
  });
  return out;
}

export function makeRoofTextures(maxAniso: number) {
  const mk = (paint: Painter) => {
    const c = document.createElement('canvas'); c.width = c.height = PX;
    paint(c.getContext('2d')!, rng(99));
    return finish(new THREE.CanvasTexture(c), maxAniso);
  };
  return {
    gravel: mk((ctx, r) => { ctx.fillStyle = '#8f8d88'; ctx.fillRect(0, 0, PX, PX); speckle(ctx, r, 14000, 0.25); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(0, 255, PX, 3); ctx.fillRect(255, 0, 3, PX); }),
    shingle: mk((ctx, r) => {
      ctx.fillStyle = '#3e3936'; ctx.fillRect(0, 0, PX, PX);
      for (let y = 0, row = 0; y < PX; y += 16, row++) for (let x = (row % 2) * -16; x < PX; x += 32) { ctx.fillStyle = jitter('#57504b', r, 0.25); ctx.fillRect(x + 1, y + 1, 30, 14); }
    }),
  };
}

function finish(t: THREE.CanvasTexture, aniso: number) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

// ---------------------------------------------------------------------------------------------
/** Per-landmark facade spec (map-pipeline/overrides.json "facades"), written from photo notes. */
export interface CustomSpec {
  wall: string; kind: 'brick' | 'stone' | 'concrete'; trim: string; glass: string; frame: string;
  spandrel?: string; piers?: string; pierW?: number; band?: string; roof?: string; dome?: string;
  floorH: number; bayW: number;
  win: { shape: 'rect' | 'arch'; w: number; h: number; per: number; panes: [number, number] };
}

/** Parametric painter: two bays by two floors, drawn to the spec's real dimensions. */
export function makeCustomFacade(sp: CustomSpec, maxAniso: number, seed: number): Facade {
  const c = document.createElement('canvas');
  c.width = c.height = PX;
  const ctx = c.getContext('2d')!;
  const r = rng(seed);
  const tileW = sp.bayW * 2, tileH = sp.floorH * 2;
  const sx = PX / tileW, sy = PX / tileH;                 // px per metre in each direction
  if (sp.kind === 'brick') bricks(ctx, r, sp.wall, shadeHex(sp.wall, 1.25), Math.max(8, 0.23 * sx), Math.max(4, 0.075 * sy), 0.14);
  else if (sp.kind === 'stone') blocks(ctx, r, sp.wall, shadeHex(sp.wall, 0.8), Math.max(24, 0.9 * sx), Math.max(12, 0.45 * sy), 0.1);
  else {
    ctx.fillStyle = sp.wall; ctx.fillRect(0, 0, PX, PX);
    for (let x = 0; x < PX; x += 14) { ctx.fillStyle = `rgba(0,0,0,${0.02 + r() * 0.04})`; ctx.fillRect(x, 0, 2, PX); }
    speckle(ctx, r, 6000, 0.12);
  }
  for (let fy = 0; fy < 2; fy++) {
    const y0 = fy * sp.floorH * sy;
    if (sp.band) { ctx.fillStyle = sp.band; ctx.fillRect(0, y0 + sp.floorH * sy - 0.35 * sy, PX, 0.35 * sy); }
    for (let bx = 0; bx < 2; bx++) {
      const x0 = bx * sp.bayW * sx;
      const n = sp.win.per, ww = sp.win.w * sx, wh = sp.win.h * sy;
      const sill = Math.max(0.2, Math.min(1.0, sp.floorH - sp.win.h - 0.3));
      const wy = y0 + (sp.floorH - sill - sp.win.h) * sy;   // canvas y runs top-down; floor line is the bottom
      const gap = (sp.bayW * sx - n * ww) / (n + 1);
      for (let k = 0; k < n; k++) {
        const wx = x0 + gap + k * (ww + gap);
        if (sp.spandrel) { ctx.fillStyle = sp.spandrel; ctx.fillRect(wx, wy + wh, ww, y0 + sp.floorH * sy - (wy + wh)); }
        paneWindow(ctx, r, wx, wy, ww, wh, sp);
      }
      if (sp.piers) {
        const pw = (sp.pierW ?? 0.4) * sx;
        ctx.fillStyle = sp.piers;
        ctx.fillRect(x0 - pw / 2, y0, pw, sp.floorH * sy); ctx.fillRect(x0 + sp.bayW * sx - pw / 2, y0, pw, sp.floorH * sy);
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x0 + pw / 2, y0, 3, sp.floorH * sy);   // pier shadow
      }
    }
  }
  return { tex: finish(new THREE.CanvasTexture(c), maxAniso), tileW, tileH, roof: 'gravel' };
}

function paneWindow(ctx: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, h: number, sp: CustomSpec) {
  const arch = sp.win.shape === 'arch';
  const archPath = (pad: number) => {
    ctx.beginPath();
    ctx.moveTo(x - pad, y + h); ctx.lineTo(x - pad, y + w / 2); ctx.arc(x + w / 2, y + w / 2, w / 2 + pad, Math.PI, 0); ctx.lineTo(x + w + pad, y + h); ctx.closePath();
  };
  ctx.fillStyle = sp.trim;                                  // stone surround / lintel and sill
  if (arch) { archPath(5); ctx.fill(); } else ctx.fillRect(x - 4, y - 7, w + 8, 7);
  ctx.fillRect(x - 5, y + h, w + 10, 5);
  ctx.save();
  if (arch) archPath(0); else { ctx.beginPath(); ctx.rect(x, y, w, h); }
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  const lit = r() < 0.1;
  g.addColorStop(0, lit ? '#f0d9a0' : shadeHex(sp.glass, 1.9)); g.addColorStop(0.5, lit ? '#d3ad66' : sp.glass); g.addColorStop(1, lit ? '#a8813e' : shadeHex(sp.glass, 0.6));
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const fw = Math.max(2, Math.min(w, h) * 0.06);
  ctx.lineWidth = fw; ctx.strokeStyle = sp.frame; ctx.stroke();
  ctx.fillStyle = sp.frame;
  const [cols, rows] = sp.win.panes;
  for (let k = 1; k < cols; k++) ctx.fillRect(x + (w * k) / cols - fw / 3, y, (fw * 2) / 3, h);
  for (let k = 1; k < rows; k++) ctx.fillRect(x, y + (h * k) / rows - fw / 3, w, (fw * 2) / 3);
  ctx.restore();
}

function shadeHex(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${ch((n >> 16) & 255)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}
