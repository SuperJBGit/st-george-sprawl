import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const vite = await createServer({ root, configFile: false, server: { middlewareMode: true, ws: false, watch: null } });
try {
  const { carExit, nearbyCar } = await vite.ssrLoadModule('/src/entities/vehicleAccess.ts');
  const { SegmentGrid } = await vite.ssrLoadModule('/src/world/SegmentGrid.ts');
  const car = { x: 0, y: 0, h: 0 };
  const makeWalls = (...segments) => {
    const grid = new SegmentGrid(8);
    for (const segment of segments) grid.add(...segment);
    grid.finalize();
    return grid;
  };
  const left = [-5, -1.35, 5, -1.35], right = [-5, 1.35, 5, 1.35];
  const front = [2.8, -3, 2.8, 3], back = [-2.8, -3, -2.8, 3];
  assert.deepEqual(carExit(car, [car], makeWalls()), [0, -1.8]);
  assert.deepEqual(carExit(car, [car], makeWalls(left)), [0, 1.8]);
  assert.deepEqual(carExit(car, [car], makeWalls(left, right, back)), [3.4, 0]);
  assert.equal(carExit(car, [car], makeWalls(left, right, front, back)), null);
  assert.deepEqual(carExit(car, [car, { x: 0, y: -2.2, h: 0 }], makeWalls()), [0, 1.8]);
  assert.deepEqual(carExit(car, [car], makeWalls([-4, -1.8, 4, -1.8])), [0, 1.8]);
  const player = { x: 0, y: -2 };
  assert.equal(nearbyCar(player, [car], makeWalls(), 2.4), car);
  assert.equal(nearbyCar(player, [car], makeWalls(left), 2.4), null);
  console.log('Passed eight checks for clear doors, blocked exits, and entry across walls.');
} finally {
  await vite.close();
}
