import Phaser from 'phaser';
import { CAM_H, DEPTH, LIGHT, WS } from '../constants';
import { shade, type BStyle } from './palette';
import { bboxOf, type BBox, type World } from './types';

const CELL = 64;
const FLOOR_H = 3.3;
const MAX_DRAW_HT = CAM_H * 0.32;

/**
 * 2.5D buildings, redrawn every frame: each footprint is extruded toward a virtual camera
 * CAM_H metres above the screen centre, so walls lean away from you as you drive past.
 * Visible walls are lit by facing, get one window band per floor, and the roof carries a
 * parapet, rooftop units or a gable ridge. Buildings are painted low-to-high.
 */
export class BuildingRenderer {
  readonly g: Phaser.GameObjects.Graphics;
  private grid = new Map<number, number[]>();
  private bbox: BBox[];
  private stamp: Uint32Array;
  private stampId = 0;
  private cx = 0;
  private cy = 0;
  visibleCount = 0;

  constructor(scene: Phaser.Scene, private world: World, private styles: BStyle[]) {
    this.g = scene.add.graphics().setDepth(DEPTH.buildings);
    this.bbox = world.buildings.map((b) => bboxOf(b.r[0]));
    this.stamp = new Uint32Array(world.buildings.length);
    this.bbox.forEach((bb, i) => {
      for (let y = Math.floor(bb[1] / CELL); y <= Math.floor(bb[3] / CELL); y++)
        for (let x = Math.floor(bb[0] / CELL); x <= Math.floor(bb[2] / CELL); x++) {
          const k = y * 1024 + x;
          let a = this.grid.get(k);
          if (!a) { a = []; this.grid.set(k, a); }
          a.push(i);
        }
    });
  }

  /** Scale factor at height z for perspective about the camera point. */
  static s(z: number) { return CAM_H / (CAM_H - Math.min(z, MAX_DRAW_HT)); }

  draw(camX: number, camY: number, x0: number, y0: number, x1: number, y1: number, zoom: number) {
    const g = this.g;
    g.clear();
    this.cx = camX; this.cy = camY;
    this.stampId++;
    const list: number[] = [];
    const B = this.world.buildings;
    for (let cy = Math.floor(y0 / CELL); cy <= Math.floor(y1 / CELL); cy++)
      for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) {
        const a = this.grid.get(cy * 1024 + cx);
        if (!a) continue;
        for (const i of a) {
          if (this.stamp[i] === this.stampId) continue;
          this.stamp[i] = this.stampId;
          const bb = this.bbox[i];
          if (bb[2] < x0 || bb[0] > x1 || bb[3] < y0 || bb[1] > y1) continue;
          list.push(i);
        }
      }
    list.sort((a, b) => B[a].ht - B[b].ht);
    this.visibleCount = list.length;
    const pxPerM = WS * zoom;
    for (const i of list) this.drawBuilding(i, pxPerM);
  }

  private drawBuilding(i: number, pxPerM: number) {
    const b = this.world.buildings[i];
    const st = this.styles[i];
    const g = this.g;
    const cx = this.cx, cy = this.cy;
    const ht = Math.min(b.ht, MAX_DRAW_HT);
    const s = BuildingRenderer.s(ht);
    const solid = b.s !== 0;

    if (solid) {
      for (const ring of b.r) {
        const n = ring.length;
        for (let k = 0; k < n; k += 2) {
          const ax = ring[k], ay = ring[k + 1];
          const bx = ring[(k + 2) % n], by = ring[(k + 3) % n];
          const dx = bx - ax, dy = by - ay;
          const len = Math.hypot(dx, dy);
          if (len < 0.05) continue;
          const nx = dy / len, ny = -dx / len;           // outward normal
          if (nx * (cx - (ax + bx) / 2) + ny * (cy - (ay + by) / 2) <= 0) continue; // faces away from camera
          const lit = 0.6 + 0.4 * Math.max(0, -(nx * LIGHT.x + ny * LIGHT.y));
          const ax2 = cx + (ax - cx) * s, ay2 = cy + (ay - cy) * s;
          const bx2 = cx + (bx - cx) * s, by2 = cy + (by - cy) * s;
          g.fillStyle(shade(st.wall, lit), 1);
          g.fillTriangle(ax * WS, ay * WS, bx * WS, by * WS, bx2 * WS, by2 * WS);
          g.fillTriangle(ax * WS, ay * WS, bx2 * WS, by2 * WS, ax2 * WS, ay2 * WS);

          // window bands, only once the wall is tall enough on screen to read
          if (!st.windows || len < 2.2) continue;
          const leanPx = Math.hypot(ax2 - ax, ay2 - ay) * pxPerM;
          if (leanPx < 9) continue;
          const floors = Math.min(30, Math.floor((ht - 0.8) / FLOOR_H));
          if (floors < 1) continue;
          const ux = dx / len, uy = dy / len, pad = Math.min(0.7, len * 0.12);
          const wax = ax + ux * pad, way = ay + uy * pad, wbx = bx - ux * pad, wby = by - uy * pad;
          g.fillStyle(shade(st.glass, 0.75 + 0.35 * lit), 1);
          // thin walls on screen: skip alternate floors so bands don't merge into mush
          const step = leanPx / floors < 5 ? 2 : 1;
          for (let f = 0; f < floors; f += step) {
            const z1 = f * FLOOR_H + 1.0, z2 = z1 + 1.45;
            if (z2 > ht - 0.5) break;
            const s1 = CAM_H / (CAM_H - z1), s2 = CAM_H / (CAM_H - z2);
            const p1x = cx + (wax - cx) * s1, p1y = cy + (way - cy) * s1;
            const p2x = cx + (wbx - cx) * s1, p2y = cy + (wby - cy) * s1;
            const p3x = cx + (wbx - cx) * s2, p3y = cy + (wby - cy) * s2;
            const p4x = cx + (wax - cx) * s2, p4y = cy + (way - cy) * s2;
            g.fillTriangle(p1x * WS, p1y * WS, p2x * WS, p2y * WS, p3x * WS, p3y * WS);
            g.fillTriangle(p1x * WS, p1y * WS, p3x * WS, p3y * WS, p4x * WS, p4y * WS);
          }
        }
      }
    }

    // roof
    g.fillStyle(st.roof, solid ? 1 : 0.6);
    this.tris(b.t, s);
    if (b.it) { g.fillStyle(st.inset, 1); this.tris(b.it, s); }

    // roof outline for crisp edges
    g.lineStyle(Math.max(1, 0.9 / pxPerM * WS), st.edge, 0.9);
    for (const ring of b.r) {
      g.beginPath();
      for (let k = 0; k < ring.length; k += 2) {
        const x = (cx + (ring[k] - cx) * s) * WS, y = (cy + (ring[k + 1] - cy) * s) * WS;
        if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.closePath();
      g.strokePath();
    }

    // rooftop units: a box from roof level to +1.8 m
    if (b.ru) {
      const sTop = BuildingRenderer.s(ht + 1.8);
      for (let k = 0; k < b.ru.length; k += 4) {
        const ux = b.ru[k], uy = b.ru[k + 1], hw = b.ru[k + 2] / 2, hh = b.ru[k + 3] / 2;
        g.fillStyle(st.unitSide, 1);
        this.quad(ux - hw, uy - hh, ux + hw, uy + hh, s);
        g.fillStyle(st.unit, 1);
        this.quad(ux - hw, uy - hh, ux + hw, uy + hh, sTop);
      }
    }
    // gable ridge
    if (b.rg) {
      const sr = BuildingRenderer.s(ht + 1.6);
      const [x1, y1, x2, y2] = b.rg;
      g.lineStyle(Math.max(1.2, 0.35 * WS), shade(st.roof, 0.72), 1);
      g.lineBetween((cx + (x1 - cx) * sr) * WS, (cy + (y1 - cy) * sr) * WS, (cx + (x2 - cx) * sr) * WS, (cy + (y2 - cy) * sr) * WS);
    }
  }

  private tris(t: number[], s: number) {
    const cx = this.cx, cy = this.cy, g = this.g;
    for (let k = 0; k < t.length; k += 6) {
      g.fillTriangle(
        (cx + (t[k] - cx) * s) * WS, (cy + (t[k + 1] - cy) * s) * WS,
        (cx + (t[k + 2] - cx) * s) * WS, (cy + (t[k + 3] - cy) * s) * WS,
        (cx + (t[k + 4] - cx) * s) * WS, (cy + (t[k + 5] - cy) * s) * WS,
      );
    }
  }

  private quad(x0: number, y0: number, x1: number, y1: number, s: number) {
    const cx = this.cx, cy = this.cy;
    const ax = (cx + (x0 - cx) * s) * WS, ay = (cy + (y0 - cy) * s) * WS;
    const bx = (cx + (x1 - cx) * s) * WS, by = (cy + (y1 - cy) * s) * WS;
    this.g.fillRect(ax, ay, bx - ax, by - ay);
  }
}
