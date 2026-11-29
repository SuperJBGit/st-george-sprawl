import type { SegmentGrid } from '../world/SegmentGrid';
import { CAR, type Car } from './Car';
import { PLAYER, type Player } from './Player';

const tmp = { x: 0, y: 0 };

/** Car vs building walls. Returns the impact speed (m/s) for screen shake. */
export function carVsWalls(car: Car, grid: SegmentGrid): number {
  let impact = 0;
  for (const o of CAR.OFFS) {
    const fx = Math.cos(car.h), fy = Math.sin(car.h);
    const cx = car.x + fx * o, cy = car.y + fy * o;
    if (!grid.resolveCircle(cx, cy, CAR.R, tmp)) continue;
    car.x += tmp.x; car.y += tmp.y;
    const len = Math.hypot(tmp.x, tmp.y);
    if (len < 1e-6) continue;
    const nx = tmp.x / len, ny = tmp.y / len;
    const rX = fx * o - nx * CAR.R, rY = fy * o - ny * CAR.R;
    const vcx = car.vx - car.w * rY, vcy = car.vy + car.w * rX;
    const vn = vcx * nx + vcy * ny;
    if (vn < 0) {
      const rn = rX * ny - rY * nx;
      const j = (-(1 + 0.25) * vn) / (1 / CAR.M + (rn * rn) / CAR.I);
      car.vx += (j * nx) / CAR.M; car.vy += (j * ny) / CAR.M;
      car.w += (j * rn) / CAR.I;
      const tx = -ny, ty = nx, vt = car.vx * tx + car.vy * ty;
      car.vx -= tx * vt * 0.12; car.vy -= ty * vt * 0.12;
      impact = Math.max(impact, -vn);
    }
  }
  return impact;
}

/** Car vs car with rotational impulse. Returns impact speed. */
export function carVsCar(a: Car, b: Car): number {
  if (Math.abs(a.x - b.x) > 5.2 || Math.abs(a.y - b.y) > 5.2) return 0;
  let impact = 0;
  const afx = Math.cos(a.h), afy = Math.sin(a.h), bfx = Math.cos(b.h), bfy = Math.sin(b.h);
  for (const oa of CAR.OFFS)
    for (const ob of CAR.OFFS) {
      const ax = a.x + afx * oa, ay = a.y + afy * oa;
      const bx = b.x + bfx * ob, by = b.y + bfy * ob;
      const dx = ax - bx, dy = ay - by, d = Math.hypot(dx, dy);
      if (d >= 2 * CAR.R || d < 1e-6) continue;
      const nx = dx / d, ny = dy / d, pen = 2 * CAR.R - d;
      a.x += (nx * pen) / 2; a.y += (ny * pen) / 2;
      b.x -= (nx * pen) / 2; b.y -= (ny * pen) / 2;
      const px = bx + nx * CAR.R, py = by + ny * CAR.R; // contact point
      const raX = px - a.x, raY = py - a.y, rbX = px - b.x, rbY = py - b.y;
      const vax = a.vx - a.w * raY, vay = a.vy + a.w * raX;
      const vbx = b.vx - b.w * rbY, vby = b.vy + b.w * rbX;
      const vn = (vax - vbx) * nx + (vay - vby) * ny;
      if (vn >= 0) continue;
      const ran = raX * ny - raY * nx, rbn = rbX * ny - rbY * nx;
      const j = (-(1 + 0.35) * vn) / (2 / CAR.M + (ran * ran) / CAR.I + (rbn * rbn) / CAR.I);
      a.vx += j * nx; a.vy += j * ny; a.w += (j * ran) / CAR.I;
      b.vx -= j * nx; b.vy -= j * ny; b.w -= (j * rbn) / CAR.I;
      a.awake = b.awake = true;
      impact = Math.max(impact, -vn);
    }
  return impact;
}

export function playerVsWalls(p: Player, grid: SegmentGrid) {
  if (grid.resolveCircle(p.x, p.y, PLAYER.R, tmp)) { p.x += tmp.x; p.y += tmp.y; }
}

/** Player vs a car: pushed out; a fast car knocks the player flying. Returns true on a knockdown. */
export function playerVsCar(p: Player, car: Car): boolean {
  if (Math.abs(p.x - car.x) > 3.5 || Math.abs(p.y - car.y) > 3.5) return false;
  const fx = Math.cos(car.h), fy = Math.sin(car.h);
  let hit = false;
  for (const o of CAR.OFFS) {
    const cx = car.x + fx * o, cy = car.y + fy * o;
    const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy), min = PLAYER.R + CAR.R;
    if (d >= min || d < 1e-6) continue;
    const nx = dx / d, ny = dy / d;
    p.x += nx * (min - d); p.y += ny * (min - d);
    const rel = (car.vx - p.vx) * nx + (car.vy - p.vy) * ny;
    if (rel > 4 && p.stun <= 0) {
      p.vx = car.vx * 0.8 + nx * 6; p.vy = car.vy * 0.8 + ny * 6;
      p.stun = 0.9;
      hit = true;
    }
  }
  return hit;
}
