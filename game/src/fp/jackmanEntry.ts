import type { SegmentGrid } from '../world/SegmentGrid';
import type { MassingPart } from './massing';

export const jackmanColumnZ = [389.14, 388.26, 385.34, 384.45];

export function addJackmanEntryWalls(grid: SegmentGrid, part: MassingPart) {
  if (part.n !== 'Jackman Humanities Building') return false;
  const ring = part.r[0];
  if (part.h === 6.56 && ring.length === 8 && ring[0] === 680.94 && ring[1] === 389.58) {
    for (const z of jackmanColumnZ) {
      const circle: number[] = [];
      for (let i = 0; i < 12; i++) {
        const angle = i * Math.PI / 6;
        circle.push(682.22 + .343 * Math.cos(angle), z + .343 * Math.sin(angle));
      }
      grid.addPolyline(circle, true);
    }
    grid.add(681.1, 384.04, 681.18, 389.58);
    return true;
  }
  if (part.h !== 32.1 || ring.length !== 40 || ring[22] !== 680.82 || ring[23] !== 384.04) return false;
  grid.addPolyline([...ring.slice(0, 24), ...ring.slice(28)], true);
  return true;
}
