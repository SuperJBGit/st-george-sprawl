import { CAR, type Car } from './Car';
import { PLAYER, type Player } from './Player';
import type { SegmentGrid } from '../world/SegmentGrid';

export function nearbyCar(player: Player, cars: Car[], walls: SegmentGrid, reach: number, barrier?: SegmentGrid) {
  let nearest: Car | null = null;
  let distance = reach + CAR.R;
  for (const car of cars) {
    if (Math.abs(car.x - player.x) > 5 || Math.abs(car.y - player.y) > 5) continue;
    const fx = Math.cos(car.h), fy = Math.sin(car.h);
    for (const offset of CAR.OFFS) {
      const x = car.x + fx * offset, y = car.y + fy * offset;
      const d = Math.hypot(x - player.x, y - player.y);
      if (d < distance && walls.raycast(player.x, player.y, x, y) === 1
          && (!barrier || barrier.raycast(player.x, player.y, x, y) === 1)) {
        nearest = car; distance = d;
      }
    }
  }
  return nearest;
}

/** Driver's side first, followed by the passenger side and clear space at either end. */
export function carExit(car: Car, cars: Car[], walls: SegmentGrid, barrier?: SegmentGrid): [number, number] | null {
  const fx = Math.cos(car.h), fy = Math.sin(car.h);
  const clearance = PLAYER.R + 0.04;
  const directions = [[fy * 1.8, -fx * 1.8], [-fy * 1.8, fx * 1.8], [-fx * 3.4, -fy * 3.4], [fx * 3.4, fy * 3.4]];
  for (const [dx, dy] of directions) {
    const x = car.x + dx, y = car.y + dy;
    if (walls.raycast(car.x, car.y, x, y) < 1 || walls.nearestTag(x, y, clearance) >= 0) continue;
    if (barrier && (barrier.raycast(car.x,car.y,x,y) < 1 || barrier.nearestTag(x,y,clearance) >= 0)) continue;
    const lengthSq = dx * dx + dy * dy;
    const blocked = cars.some(other => {
      if (other === car || Math.abs(other.x - car.x) > 7 || Math.abs(other.y - car.y) > 7) return false;
      const ux = Math.cos(other.h), uy = Math.sin(other.h);
      return CAR.OFFS.some(offset => {
        const cx = other.x + ux * offset - car.x, cy = other.y + uy * offset - car.y;
        const t = Math.max(0, Math.min(1, (cx * dx + cy * dy) / lengthSq));
        return Math.hypot(cx - t * dx, cy - t * dy) < CAR.R + clearance;
      });
    });
    if (!blocked) return [x, y];
  }
  return null;
}
