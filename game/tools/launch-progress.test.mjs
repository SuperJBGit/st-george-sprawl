import test from 'node:test';
import assert from 'node:assert/strict';
import { startCampusData, campusData } from '../src/fp/launchProgress.ts';

test('City starts all data requests once, and accepts out-of-order completion', async t => {
  const calls = [], releases = new Map();
  t.mock.method(globalThis, 'fetch', file => {
    calls.push(file);
    return new Promise(resolve => releases.set(file, () => resolve(Response.json({file}))));
  });
  assert.deepEqual(calls, []);
  startCampusData('city');
  startCampusData('city');
  const files = ['world.json', 'massing.json', 'street.json', 'road-mesh.json'];
  assert.deepEqual(calls, files);
  for (const file of [...files].reverse()) releases.get(file)();
  for (const file of files) assert.deepEqual(await campusData(file, file), {file});
  assert.deepEqual(calls, files);
});
test('Other modes skip City layers and report early failures at the original step', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async file => {
    calls.push(file);
    return new Response(null, {status: 503});
  });
  for (const mode of ['google','osm']) {
    startCampusData(mode);
    await new Promise(resolve => setImmediate(resolve));
    await assert.rejects(campusData('world.json','the campus map'), /Could not load the campus map/);
  }
  assert.deepEqual(calls, ['world.json','world.json']);
});
