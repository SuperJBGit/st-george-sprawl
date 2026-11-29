import Phaser from 'phaser';
import { CHUNK_CACHE, CHUNK_M, CHUNK_PPM, DEPTH, WS } from '../constants';
import type { MapPainter } from './MapPainter';

interface Chunk { key: string; cx: number; cy: number; img: Phaser.GameObjects.Image }

/** Streams ground chunks in around the camera and evicts far ones. */
export class ChunkManager {
  private chunks = new Map<string, Chunk>();
  private seq = 0;

  constructor(private scene: Phaser.Scene, private painter: MapPainter, private worldW: number, private worldH: number) {}

  /** view in metres; budget = max chunks to paint this frame (each takes a few ms). */
  update(x0: number, y0: number, x1: number, y1: number, budget: number) {
    const m = 30; // prefetch margin
    const cx0 = Math.max(0, Math.floor((x0 - m) / CHUNK_M)), cx1 = Math.min(Math.ceil(this.worldW / CHUNK_M) - 1, Math.floor((x1 + m) / CHUNK_M));
    const cy0 = Math.max(0, Math.floor((y0 - m) / CHUNK_M)), cy1 = Math.min(Math.ceil(this.worldH / CHUNK_M) - 1, Math.floor((y1 + m) / CHUNK_M));
    const midX = (x0 + x1) / 2, midY = (y0 + y1) / 2;
    const missing: [number, number, number][] = [];
    const needed = new Set<string>();
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) {
        const k = `${cx},${cy}`;
        needed.add(k);
        if (!this.chunks.has(k)) {
          const d = Math.hypot((cx + 0.5) * CHUNK_M - midX, (cy + 0.5) * CHUNK_M - midY);
          missing.push([d, cx, cy]);
        }
      }
    missing.sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < missing.length && i < budget; i++) this.build(missing[i][1], missing[i][2]);

    if (this.chunks.size > CHUNK_CACHE) {
      const far = [...this.chunks.values()]
        .filter((c) => !needed.has(`${c.cx},${c.cy}`))
        .map((c) => ({ c, d: Math.hypot((c.cx + 0.5) * CHUNK_M - midX, (c.cy + 0.5) * CHUNK_M - midY) }))
        .sort((a, b) => b.d - a.d);
      for (const { c } of far) {
        if (this.chunks.size <= CHUNK_CACHE) break;
        this.drop(c);
      }
    }
  }

  get count() { return this.chunks.size; }

  private build(cx: number, cy: number) {
    // 1 px of overlap on every side hides seams from texture filtering
    const pad = 1 / CHUNK_PPM;
    const size = CHUNK_M * CHUNK_PPM + 2;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const x0 = cx * CHUNK_M - pad, y0 = cy * CHUNK_M - pad;
    this.painter.paint(ctx, x0, y0, CHUNK_M + 2 * pad, CHUNK_M + 2 * pad, CHUNK_PPM, true);
    const key = `chunk_${this.seq++}`;
    this.scene.textures.addCanvas(key, canvas);
    const img = this.scene.add.image(x0 * WS, y0 * WS, key).setOrigin(0).setScale(WS / CHUNK_PPM).setDepth(DEPTH.ground);
    this.chunks.set(`${cx},${cy}`, { key, cx, cy, img });
  }

  private drop(c: Chunk) {
    c.img.destroy();
    this.scene.textures.remove(c.key);
    this.chunks.delete(`${c.cx},${c.cy}`);
  }
}
