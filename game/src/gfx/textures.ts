import Phaser from 'phaser';
import { css, shade } from '../world/palette';

/** Texture pixels per metre for sprites (drawn at WS/TEX scale). */
export const TEX = 16;
export const CAR_COLORS = [0xe4e4e0, 0x2a2c32, 0xb3261e, 0x2a5ea8, 0x8a8f96, 0x2f6b3f, 0xe0ac1f, 0x6b2f5f];

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w); c.height = Math.ceil(h);
  return c;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Cars point along +x (front on the right). */
function drawCar(color: number): HTMLCanvasElement {
  const L = 4.5 * TEX, W = 1.9 * TEX, pad = 3;
  const c = canvas(L + 2 * pad, W + 2 * pad);
  const ctx = c.getContext('2d')!;
  ctx.translate(pad, pad);
  // mirrors
  ctx.fillStyle = css(shade(color, 0.8));
  ctx.fillRect(0.6 * L, -2, 4, 3); ctx.fillRect(0.6 * L, W - 1, 4, 3);
  // body
  roundRect(ctx, 0, 0, L, W, 0.42 * TEX);
  ctx.fillStyle = css(color); ctx.fill();
  const gr = ctx.createLinearGradient(0, 0, 0, W);
  gr.addColorStop(0, 'rgba(0,0,0,0.28)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.14)');
  gr.addColorStop(0.65, 'rgba(255,255,255,0.06)'); gr.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = gr; ctx.fill();
  ctx.lineWidth = 1.5; ctx.strokeStyle = css(shade(color, 0.45)); ctx.stroke();
  // hood crease
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0.78 * L, W / 2); ctx.lineTo(0.97 * L, W / 2); ctx.stroke();
  // glass
  ctx.fillStyle = '#1b2430';
  ctx.beginPath(); // windshield
  ctx.moveTo(0.6 * L, 0.13 * W); ctx.lineTo(0.73 * L, 0.06 * W); ctx.lineTo(0.73 * L, 0.94 * W); ctx.lineTo(0.6 * L, 0.87 * W); ctx.closePath(); ctx.fill();
  ctx.beginPath(); // rear window
  ctx.moveTo(0.33 * L, 0.13 * W); ctx.lineTo(0.22 * L, 0.08 * W); ctx.lineTo(0.22 * L, 0.92 * W); ctx.lineTo(0.33 * L, 0.87 * W); ctx.closePath(); ctx.fill();
  // glass reflection
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(0.64 * L, 0.18 * W, 0.03 * L, 0.3 * W);
  // roof
  roundRect(ctx, 0.33 * L, 0.13 * W, 0.27 * L, 0.74 * W, 3);
  ctx.fillStyle = css(shade(color, 0.93)); ctx.fill();
  // lights
  ctx.fillStyle = '#fff3c4';
  ctx.fillRect(L - 3, 0.1 * W, 3, 0.17 * W); ctx.fillRect(L - 3, 0.73 * W, 3, 0.17 * W);
  ctx.fillStyle = '#c3231b';
  ctx.fillRect(0, 0.1 * W, 2.5, 0.18 * W); ctx.fillRect(0, 0.72 * W, 2.5, 0.18 * W);
  return c;
}

function drawShadow(): HTMLCanvasElement {
  const L = 4.5 * TEX, W = 1.9 * TEX, pad = 6;
  const c = canvas(L + 2 * pad, W + 2 * pad);
  const ctx = c.getContext('2d')!;
  ctx.filter = 'blur(3px)';
  roundRect(ctx, pad, pad, L, W, 0.5 * TEX);
  ctx.fillStyle = '#000'; ctx.fill();
  return c;
}

/** Person seen from above, facing +x. */
function drawPlayer(): HTMLCanvasElement {
  const S = 1.2 * TEX;
  const c = canvas(S, S);
  const ctx = c.getContext('2d')!;
  const m = S / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(m + 1.5, m + 2, 0.24 * TEX, 0.44 * TEX, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2f62b0'; // hoodie
  ctx.beginPath(); ctx.ellipse(m, m, 0.24 * TEX, 0.44 * TEX, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#173866'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#d6a47a'; // head
  ctx.beginPath(); ctx.arc(m + 1, m, 0.17 * TEX, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a1e'; // hair
  ctx.beginPath(); ctx.arc(m - 0.5, m, 0.15 * TEX, Math.PI * 0.5, Math.PI * 1.5); ctx.fill();
  return c;
}

export function makeTextures(scene: Phaser.Scene) {
  CAR_COLORS.forEach((col, i) => scene.textures.addCanvas(`car${i}`, drawCar(col)));
  scene.textures.addCanvas('carShadow', drawShadow());
  scene.textures.addCanvas('player', drawPlayer());
}
