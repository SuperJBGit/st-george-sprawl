// Run with node game/tools/check-parking-approaches.mjs.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const data = async name => JSON.parse(await readFile(new URL('../public/' + name, import.meta.url), 'utf8'));
const dt = 1 / 120;
const xy = ([x, , z]) => [x, z];
const add = ([x, z], [u, v], scale) => [x + u * scale, z + v * scale];
const delta = ([x, z], [u, v]) => [x - u, z - v];
const length = p => Math.hypot(...p);
const unit = p => p.map(value => value / length(p));
const dot = ([x, z], [u, v]) => x * u + z * v;
const perpendicular = ([x, z]) => [-z, x];
const heading = p => Math.atan2(p[1], p[0]);
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Keep the production geometry builders in SSR. Only raster painting is a no-op.
const noop = () => {};
function imageData(width, height) {
  return { width, height, data: new Uint8ClampedArray(width * height * 4) };
}
globalThis.Path2D = class {
  moveTo() {}
  lineTo() {}
  closePath() {}
  rect() {}
  arc() {}
};
globalThis.document = {
  createElement(tag) {
    assert.equal(tag, 'canvas');
    const canvas = {};
    const methods = {
      canvas, createLinearGradient: () => ({addColorStop: noop}), createRadialGradient: () => ({addColorStop: noop}),
      getImageData: (_x, _y, w, h) => imageData(w, h), createImageData: imageData,
      createPattern: () => ({ setTransform: noop }),
    };
    const ctx = new Proxy(methods, { get: (target, name) => target[name] ?? noop });
    canvas.getContext = kind => {
      assert.equal(kind, '2d');
      return ctx;
    };
    return canvas;
  },
};

function routeFor(ramp) {
  const line = ramp.axis.map(xy);
  const segments = line.slice(1).map((b, i) => {
    const a = line[i], vector = delta(b, a);
    return { a, b, distance: length(vector), direction: unit(vector) };
  });
  const first = segments[0], last = segments.at(-1);
  const stations = [0];
  for (const segment of segments) stations.push(stations.at(-1) + segment.distance);
  const total = stations.at(-1);
  const at = s => {
    const i = stations.findIndex((end, index) => index > 0 && s <= end);
    const j = i === -1 ? segments.length - 1 : i - 1;
    const { a, direction } = segments[j];
    return { point: add(a, direction, s - stations[j]), direction };
  };
  const progress = p => {
    const candidates = segments.map(({ a, direction, distance }, i) => {
      const projected = dot(delta(p, a), direction);
      const local = clamp(projected, i === 0 ? -4 : 0, i === segments.length - 1 ? distance + 4 : distance);
      return { s: stations[i] + local, miss: length(delta(p, add(a, direction, local))) };
    });
    return candidates.sort((a, b) => a.miss - b.miss)[0];
  };
  return { line, first, last, stations, total, at, progress };
}

const ray = new Raycaster();
function cast(origin, direction, targets, far = 60) {
  ray.set(new Vector3(...origin), new Vector3(...direction));
  ray.far = far;
  return ray.intersectObjects(targets, true);
}
const down = ([x, z], targets) => cast([x, 30, z], [0, -1, 0], targets);
const highest = (point, targets) => down(point, targets)[0]?.point.y;
const approx = (actual, expected, error, label) =>
  assert(Number.isFinite(actual) && Math.abs(actual - expected) <= error,
    label + ' expected ' + expected.toFixed(3) + ' m, got ' + actual);

function checkSurfaces(ramp, route, heightAt, cityGround, meshes, originalSurfaces) {
  const label = ramp.id;
  assert(meshes, label + ' geometry absent from production road group');
  const sampleDistances = route.stations.slice(1).flatMap((end, i) => {
    const start = route.stations[i];
    const count = Math.max(3, Math.ceil((end - start) / 0.5));
    return Array.from({ length: count }, (_, j) => start + (end - start) * (j + 0.5) / count);
  });
  const mouth = route.at(0).point;
  const before = route.at(-0.08).point;
  const originalLip = highest(before, cityGround);
  approx(originalLip, originalSurfaces.lip, 0.007, label + ' street immediately outside lip');
  let previous = heightAt(...mouth);
  approx(previous, originalLip, 0.10, label + ' centre lip joins original surface');
  for (const [point, expected] of originalSurfaces.outside) {
    approx(highest(point, cityGround), expected, 0.012, label + ' ground outside exterior cut at ' + point.join(', '));
  }
  let rayCount = 0;
  for (const distance of sampleDistances) {
    const { point, direction } = route.at(distance);
    const y = heightAt(...point, previous);
    assert(y <= previous + 0.025, label + ' rises downhill at s=' + distance.toFixed(2));
    previous = y;
    for (const offset of [-0.29, 0, 0.29]) {
      const p = add(point, perpendicular(direction), ramp.width * offset);
      const expected = heightAt(...p, y);
      const oldCover = down(p, cityGround).find(h => h.point.y > expected + 0.025);
      assert(!oldCover, label + ' overhead road/terrain at s=' + distance.toFixed(2) + ' from ' + oldCover?.object.name);
      approx(highest(p, [...cityGround, meshes]), expected, 0.012, label + ' exposed floor at s=' + distance.toFixed(2));
      rayCount++;
    }
  }
  const floorDrop = heightAt(...mouth) - previous;
  assert(floorDrop > 1.5, label + ' has no substantial descent');
  assert(down(route.at(route.total * 0.6).point, cityGround).length === 0,
    label + ' interior still intersects the old terrain or road deck');
  assert(originalSurfaces.middle > heightAt(...route.at(route.total * 0.6).point) + 0.15,
    label + ' interior ray did not exercise removal of the old surface');
  const { a, b, direction } = route.last;
  const portalY = heightAt(...route.at(route.total - 0.025).point) + 1.1;
  const nearEnd = add(b, direction, -0.35);
  const hits = cast([nearEnd[0], portalY, nearEnd[1]], [direction[0], 0, direction[1]], [meshes], 0.7);
  assert(hits[0]?.object.name.includes('Closed shutter'), label + ' has no visible closed shutter');
  approx(hits[0].distance, 0.35, 0.025, label + ' shutter position');
  for (const side of [-1, 1]) {
    const normal = perpendicular(direction).map(v => v * side);
    const point = add(a, direction, Math.min(length(delta(b, a)) / 2, 1));
    const floor = heightAt(...point);
    const sideHits = cast([point[0], floor + 0.15, point[1]], [normal[0], 0, normal[1]], [meshes], ramp.width);
    assert(sideHits.length, label + ' missing retaining face');
    assert(sideHits[0].distance < ramp.width * 0.65, label + ' retaining face misplaced');
  }
  console.log(label + ' surface passed, ' + rayCount + ' downward rays, ' + floorDrop.toFixed(2) + ' m exposed descent');
}

function checkConnector(route, world, name) {
  if (name.toLowerCase().includes('mclennan') || name.toLowerCase().includes('physics')) {
    const approach = world.roads.find(r => r.k === 'service' && r.p.includes(1235.7) && r.p.includes(1192.2));
    assert(approach, 'McLennan Ursula Franklin service approach missing from baked world');
    assert(Math.abs(route.line[0][0] - approach.p[0]) < 2, name + ' mouth does not align with service road');
  }
}

function checkActors(ramp, route, api, walls, heightAt, levelWall) {
  const { Car, CAR, Player, PLAYER, carVsWalls, playerVsWalls } = api;
  const label = ramp.id;
  function drivenCar(point, direction) {
    const car = new Car(...point, heading(direction), 0);
    car.driven = true;
    return car;
  }
  const clearBefore = route.at(-2).point, justInside = route.at(1).point;
  assert.equal(walls.raycast(...clearBefore, ...justInside), 1, label + ' city grid closes the street mouth');

  function trip(actor, isCar, reversing, start, end) {
    const travelSign = Math.sign(end - start), name = label + ' ' + (isCar ? 'car' : 'player') + (reversing ? ' reversing' : '');
    const reached = s => travelSign * (s - end) >= 0;
    let y = heightAt(actor.x, actor.y);
    let maxStep = 0;
    for (let frame = 0; frame < (route.total / 2 + 15) / dt; frame++) {
      const { s, miss } = route.progress([actor.x, actor.y]);
      assert(miss < ramp.width / 2 - (isCar ? CAR.R : PLAYER.R) + 0.035,
        name + ' left its usable corridor at s=' + s.toFixed(2) + ' m');
      if (reached(s)) {
        assert(maxStep < 0.17, name + ' jumped ' + maxStep.toFixed(3) + ' m');
        return y;
      }
      const lookAhead = Math.max(isCar ? 1.9 : 0.28, Math.min(isCar ? 3.0 : 0.7, Math.abs(end - s)));
      const direction = delta(route.at(s + lookAhead * travelSign).point, [actor.x, actor.y]);
      if (isCar) {
        const steer = clamp(angle(heading(direction) + (reversing ? Math.PI : 0) - actor.h) * (reversing ? -2.8 : 2.8), -1, 1);
        actor.step(dt, { throttle: !reversing && actor.speed < 4 ? 0.45 : 0,
          brake: reversing && actor.speed < 3.2 ? 1 : 0, steer, handbrake: false });
        carVsWalls(actor, walls);
        const barrier = levelWall(actor.x, actor.y, y);
        if (barrier) carVsWalls(actor, barrier);
      } else {
        actor.step(dt, ...direction, false);
        playerVsWalls(actor, walls);
        const barrier = levelWall(actor.x, actor.y, y);
        if (barrier) playerVsWalls(actor, barrier);
      }
      const next = heightAt(actor.x, actor.y, y);
      maxStep = Math.max(maxStep, Math.abs(next - y));
      y = next;
    }
    assert.fail(name + ' stalled near ' + [actor.x, actor.y, actor.h ?? 0, actor.vx, actor.vy].map(v => v.toFixed(3)).join(', '));
  }
  const start = -2, carEnd = route.total - CAR.R - CAR.OFFS.at(-1) - 0.25;
  const playerEnd = route.total - PLAYER.R - 0.15;
  for (const isCar of [false, true]) {
    const actor = isCar ? drivenCar(route.at(start).point, route.first.direction) : new Player(...route.at(start).point);
    const top = heightAt(actor.x, actor.y);
    const end = isCar ? carEnd : playerEnd;
    const lower = trip(actor, isCar, false, start, end);
    assert(lower < top - 1.3, label + ' actor did not reach the lower approach');
    if (isCar) actor.vx = actor.vy = 0;
    const upper = trip(actor, isCar, isCar, end, start);
    approx(upper, top, 0.10, label + ' actor returned to street height');
  }

  function blocked(origin, direction, boundary, tag) {
    const normal = unit(direction);
    const through = add(origin, normal, boundary + 0.5);
    assert(walls.raycast(...origin, ...through) < 1, label + ' grid misses ' + tag);
    const car = drivenCar(origin, normal);
    const player = new Player(...origin);
    let carTravel = 0, playerTravel = 0, contact = false;
    for (let i = 0; i < 300; i++) {
      car.step(dt, { throttle: 0.4, brake: 0, steer: 0, handbrake: false });
      contact = carVsWalls(car, walls) > 0 || contact;
      player.step(dt, ...normal, false);
      playerVsWalls(player, walls);
      carTravel = Math.max(carTravel, dot(delta([car.x, car.y], origin), normal));
      playerTravel = Math.max(playerTravel, dot(delta([player.x, player.y], origin), normal));
    }
    assert(contact && carTravel >= 0 && carTravel <= boundary - CAR.R - CAR.OFFS.at(-1) + 0.18,
      label + ' car crossed or missed ' + tag + ' at ' + carTravel.toFixed(2) + ' m');
    assert(playerTravel <= boundary - PLAYER.R + 0.11 && playerTravel >= boundary - PLAYER.R - 0.35,
      label + ' player crossed or missed ' + tag + ' at ' + playerTravel.toFixed(2) + ' m');
  }

  const closure = 3;
  blocked(add(route.last.b, route.last.direction, -closure), route.last.direction, closure, 'closed end');
  // Approach the side obliquely from inside so all car collision circles start clear.
  const { point, direction } = route.at(route.total * 0.50);
  for (const sign of [-1, 1]) {
    const side = perpendicular(direction).map(v => v * sign);
    const approach = unit(add(direction, side, 0.56));
    const sideDistance = ramp.width / 2;
    const target = add(point, side, sideDistance + 0.9);
    const t = walls.raycast(...point, ...target);
    approx(t * (sideDistance + 0.9), sideDistance, 0.20, label + ' collision side');

    const origin = [...point];
    const car = drivenCar(origin, approach);
    const player = new Player(...origin);
    let impact = 0, carSide = 0, playerSide = 0;
    for (let i = 0; i < 240; i++) {
      car.step(dt, { throttle: 0.36, brake: 0, steer: 0, handbrake: false });
      impact = Math.max(impact, carVsWalls(car, walls));
      player.step(dt, ...side, false);
      playerVsWalls(player, walls);
      carSide = Math.max(carSide, dot(delta([car.x, car.y], origin), side));
      playerSide = Math.max(playerSide, dot(delta([player.x, player.y], origin), side));
    }
    assert(impact > 0 && carSide < sideDistance - CAR.R + 0.13, label + ' car side check failed at offset ' + carSide.toFixed(2) + ' m, impact ' + impact.toFixed(2) + ' m/s');
    assert(playerSide >= sideDistance - PLAYER.R - 0.35 && playerSide <= sideDistance - PLAYER.R + 0.13,
      label + ' player missed or broke through a side wall');
  }
  console.log(label + ' city collision passed, player down/up, car down/reverse, both sides and closed end');
}

const vite = await createServer({
  root, configFile: false, server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const load = name => vite.ssrLoadModule('/src/' + name + '.ts');
try {
  const [world, street, deck, massing, { buildGroundWithCrossings }, { buildRoads },
    { bridgeXZ, soffit }, { overpassWalls, cameraBelowDeck }] = await Promise.all([
    data('world.json'), data('street.json'), data('road-mesh.json'), data('massing.json'),
    load('fp/collegeCrossings'), load('fp/roads'), load('fp/wellesleyGrade'), load('fp/wellesleyOverpass'),
  ]);
  const terrain = buildGroundWithCrossings(world, street.crossings, deck);
  const crossing = bridgeXZ(0, 0);
  const checkWellesley = heightAt => {
    approx(heightAt(...crossing, 0.205), 0.205, 0.003, 'Wellesley lower crossing');
    approx(heightAt(...crossing, 4.74), 4.74, 0.003, 'Wellesley upper crossing');
    const blocked = (y, a, b) => overpassWalls(...crossing, y).raycast(...bridgeXZ(...a), ...bridgeXZ(...b)) < 1;
    assert(!blocked(0.205, [-14, 0], [8, 0]) && blocked(0.205, [0, 0], [0, 10]), 'Wellesley lower passage and side wall');
    assert(!blocked(4.74, [0, 0], [0, 10]) && blocked(4.74, [0, 0], [-12, 0]), 'Wellesley upper passage and side wall');
    assert(cameraBelowDeck(...crossing, 8, 0.205) < soffit(0) && cameraBelowDeck(...crossing, 8, 4.74) === 8,
      'Wellesley lower camera clearance and unaffected upper camera');
  };
  const [{ campusParkingRamps }, { addParkingWalls }, { SegmentGrid }, car, player, physics,
    { buildStreetscape }, { buildMcLennanCourtRail }] = await Promise.all([
    load('fp/parkingLocations'), load('fp/parkingRamps'), load('world/SegmentGrid'),
    load('entities/Car'), load('entities/Player'), load('entities/physics'),
    load('fp/streetscape'), load('fp/mclennanCourtRail'),
  ]);
  assert.equal(campusParkingRamps.length, 2, 'Expected both campus parking approaches');
  assert.deepEqual(campusParkingRamps.map(r => r.id).sort(), ['Landmark Garage ramp', 'McLennan Physics Lot B ramp']);
  const routes = campusParkingRamps.map(routeFor);
  // Preserve independent pre-cut baselines from the baked deck and actual terrain.
  const uncutDeck = deck.tiles.filter(tile => routes.some(route => route.line.some(([x, z]) =>
    x >= tile.x0 && x <= tile.x0 + tile.w && z >= tile.z0 && z <= tile.z0 + tile.h)))
    .map(tile => {
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new Float32BufferAttribute(tile.xyz, 3));
      geometry.setIndex(tile.indices);
      return new Mesh(geometry, new MeshBasicMaterial());
    });
  terrain.updateMatrixWorld(true);
  const beforeCut = [terrain, ...uncutDeck];
  const original = routes.map((route, i) => {
    const middle = route.at(route.total * 0.6);
    const ramp = campusParkingRamps[i];
    const outside = [route.at(route.total + 0.38).point, ...[-1, 1].map(side =>
      add(middle.point, perpendicular(middle.direction), side * (ramp.width / 2 + (ramp.wallThickness ?? 0.24) + 0.24)))];
    return {
      lip: highest(route.at(-0.08).point, beforeCut),
      middle: highest(middle.point, beforeCut),
      outside: outside.map(point => [point, highest(point, beforeCut)]),
    };
  });
  for (const mesh of uncutDeck) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  // This is the production composition, including the ground and deck cuts.
  const { group: roads, heightAt } = buildRoads(deck, terrain);
  roads.updateMatrixWorld(true);
  terrain.updateMatrixWorld(true);
  const meshes = roads.getObjectByName('Parking ramps');
  assert(meshes, 'City road group is missing parking ramp geometry');
  const cityGround = [terrain, ...roads.children.filter(child => child !== meshes)];

  const walls = new SegmentGrid(8);
  for (const p of massing.parts) if (p.h > 2) walls.addPolyline(p.r[0], true);
  buildStreetscape(street, walls, terrain);
  buildMcLennanCourtRail(walls);
  addParkingWalls(walls, campusParkingRamps);
  walls.finalize();

  campusParkingRamps.forEach((ramp, i) => {
    const route = routes[i];
    checkConnector(route, world, ramp.id);
    checkSurfaces(ramp, route, heightAt, cityGround, meshes.getObjectByName(ramp.id), original[i]);
    checkActors(ramp, route, { ...car, ...player, ...physics }, walls, heightAt, overpassWalls);
  });
  checkWellesley(heightAt);
  console.log('Wellesley lower passage, upper road and level-specific collision retained.');
} finally {
  await vite.close();
}

