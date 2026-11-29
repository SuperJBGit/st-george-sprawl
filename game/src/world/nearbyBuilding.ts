import { SegmentGrid } from './SegmentGrid';
import { bboxOf, pointInRing, type Building } from './types';

const CELL = 16;
const RADIUS = 12;

/** Build once per world. Query in map metres (x,z in 3D). An empty name allows the street fallback. */
export function createNearbyBuildingLookup(buildings: readonly Building[]) {
  const walls = new SegmentGrid(CELL);
  const interiors = new Map<string, Building[]>();

  buildings.forEach((building, index) => {
    if (!building.n) return;
    for (const ring of building.r) walls.addPolyline(ring, true, index);

    // Also index the interior cells, since a player can be farther than 12 m from every wall.
    const [x0, y0, x1, y1] = bboxOf(building.r[0]);
    for (let row = Math.floor(y0 / CELL); row <= Math.floor(y1 / CELL); row++) {
      for (let col = Math.floor(x0 / CELL); col <= Math.floor(x1 / CELL); col++) {
        const key = `${col},${row}`;
        const candidates = interiors.get(key);
        if (candidates) candidates.push(building);
        else interiors.set(key, [building]);
      }
    }
  });
  walls.finalize();

  return (x: number, y: number): string => {
    const candidates = interiors.get(`${Math.floor(x / CELL)},${Math.floor(y / CELL)}`);
    if (candidates) {
      for (const building of candidates) {
        if (pointInRing(building.r[0], x, y) &&
            !building.r.some((ring, i) => i > 0 && pointInRing(ring, x, y))) return building.n!;
      }
    }
    return buildings[walls.nearestTag(x, y, RADIUS)]?.n ?? '';
  };
}
