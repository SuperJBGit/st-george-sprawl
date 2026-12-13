import * as THREE from 'three';
import type { Car } from '../entities/Car';
import { makeCockpit } from './carCockpit';
import { bakedWheels, cabinDimensions, buildCarGeo, CAR_TYPES, carMaterials, type CarGeo, type CarMats, type CarType, type PartName } from './carModel';

const PAINT = [0xe8e8e4, 0x1d1f24, 0xa8221b, 0x23549c, 0x8c9198, 0x2d5e3c, 0xd8a21c, 0x5e2a55, 0x6f7378, 0xb8b1a0];
const TAXI = 0xf1b81a;

/**
 * Every parked car as InstancedMeshes (one per car type and part: ~35 draw calls for all of them),
 * plus one fully articulated car for whichever car you're driving: wheels spin and steer, the body
 * pitches and rolls on springs, brake lights brighten.
 */
export class Fleet {
  readonly group = new THREE.Group();
  private mats: CarMats;
  private geos = {} as Record<CarType, CarGeo>;
  private inst = {} as Record<CarType, Partial<Record<PartName, THREE.InstancedMesh>>>;
  private slot: { type: CarType; i: number; elevation: number; hidden: boolean; wasAwake: boolean }[] = [];
  private m4 = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private v = new THREE.Vector3();
  private one = new THREE.Vector3(1, 1, 1);
  private zero = new THREE.Vector3(0, 0, 0);
  private yAxis = new THREE.Vector3(0, 1, 0);

  // the driven car
  private hero: THREE.Group | null = null;
  private heroBody = new THREE.Group();
  private heroWheels: { g: THREE.Group; front: boolean; radius: number }[] = [];
  private heroCar: Car | null = null;
  private cabins: Partial<Record<CarType, ReturnType<typeof makeCockpit>>> = {};
  private cabin: ReturnType<typeof makeCockpit> | null = null;
  private heroTail: THREE.MeshStandardMaterial | null = null;
  private heroPaint: THREE.MeshStandardMaterial | null = null;
  private rideY = NaN; private bank = 0; private grade = 0;
  pitch = 0; roll = 0; private pv = 0; private rv = 0; private spin = 0;

  constructor(private cars: Car[]) {
    this.mats = carMaterials();
    for (const t of CAR_TYPES) this.geos[t] = buildCarGeo(t);
    cars.forEach((c, k) => {
      const type = typeOf(k);
      const body = cabinDimensions(type);
      c.halfLength = body.length/2;
      c.halfWidth = body.width/2;
      this.slot.push({ type, i: 0, elevation: NaN, hidden: false, wasAwake: false });
      c.color = type === 'taxi' ? -1 : c.color;
    });
    for (const t of CAR_TYPES) {
      const idx = this.slot.map((s, k) => (s.type === t ? k : -1)).filter((k) => k >= 0);
      idx.forEach((k, i) => (this.slot[k].i = i));
      if (!idx.length) continue;
      const g = this.geos[t];
      const wheels = bakedWheels(g);
      const all: Partial<Record<PartName, THREE.BufferGeometry>> = { ...g.parts, tire: wheels.tire, rim: wheels.rim };
      this.inst[t] = {};
      for (const [name, geo] of Object.entries(all) as [PartName, THREE.BufferGeometry][]) {
        const mesh = new THREE.InstancedMesh(geo, this.mats[name], idx.length);
        mesh.castShadow = name === 'body' || name === 'tire';
        mesh.receiveShadow = name === 'body';
        if (name === 'body') idx.forEach((k, i) => mesh.setColorAt(i, new THREE.Color(this.paint(k))));
        mesh.frustumCulled = false;
        this.inst[t][name] = mesh;
        this.group.add(mesh);
      }
    }
  }

  setEnvMap(env: THREE.Texture, intensity: number) {
    for (const m of Object.values(this.mats)) { m.envMap = env; m.envMapIntensity = intensity; m.needsUpdate = true; }
  }

  paint(k: number) { return typeOf(k) === 'taxi' ? TAXI : PAINT[(this.cars[k].color >>> 0) % PAINT.length]; }

  /** Place every car; `ys` = ground height per car. */
  update(ys: Float32Array, onlyAwake: boolean) {
    this.cars.forEach((c, k) => {
      const s = this.slot[k];
      const hidden = c === this.heroCar;
      if (onlyAwake && !c.awake && !s.wasAwake && s.hidden === hidden && s.elevation === ys[k]) return;
      s.elevation = ys[k]; s.hidden = hidden; s.wasAwake = c.awake;
      this.q.setFromAxisAngle(this.yAxis, -c.h);
      this.m4.compose(this.v.set(c.x, ys[k], c.y), this.q, hidden ? this.zero : this.one);
      for (const m of Object.values(this.inst[s.type])) { m!.setMatrixAt(s.i, this.m4); m!.instanceMatrix.needsUpdate = true; }
    });
  }

  /** Switch the articulated model onto a car (or off with null). */
  setHero(car: Car | null, scene: THREE.Object3D) {
    if (this.hero) {
      scene.remove(this.hero);
      this.heroPaint?.dispose(); this.heroTail?.dispose();
      this.hero = this.heroPaint = this.heroTail = null;
      this.heroWheels = [];
      this.cabin?.group.removeFromParent(); this.cabin = null;
    }
    this.heroCar = car;
    if (!car) return;
    const k = this.cars.indexOf(car);
    const type = this.slot[k].type;
    const g = this.geos[type];
    const root = new THREE.Group();
    this.heroBody = new THREE.Group();
    root.add(this.heroBody);
    this.heroPaint = this.mats.body.clone(); this.heroPaint.color.setHex(this.paint(k));
    this.heroTail = this.mats.tail.clone();
    for (const [name, geo] of Object.entries(g.parts) as [PartName, THREE.BufferGeometry][]) {
      const mat = name === 'body' ? this.heroPaint : name === 'tail' ? this.heroTail : this.mats[name];
      const m = new THREE.Mesh(geo, mat); m.castShadow = true; this.heroBody.add(m);
    }
    const dims = cabinDimensions(type);
    this.cabin = this.cabins[type] ??= makeCockpit(type, dims.width, dims.roofY, dims.headerX, dims.cowlX);
    this.heroBody.add(this.cabin.group);
    this.heroWheels = g.wheels.map((w) => {
      const wg = new THREE.Group(); wg.position.set(w.x, g.wheelR, w.z);
      const spinner = new THREE.Group(); wg.add(spinner);
      const t = new THREE.Mesh(g.tire, this.mats.tire); t.rotation.y = w.z < 0 ? Math.PI : 0; t.castShadow = true; spinner.add(t);
      const r = new THREE.Mesh(g.rim, this.mats.rim); r.rotation.y = w.z < 0 ? Math.PI : 0; r.position.z = Math.sign(w.z) * 0.01; spinner.add(r);
      root.add(wg);
      return { g: wg, front: w.front, radius: g.wheelR };
    });
    this.hero = root;
    scene.add(root);
    this.rideY = NaN; this.bank = this.grade = 0;
    this.spin = this.pitch = this.roll = this.pv = this.rv = 0;
  }

  /** Spring-damper body motion from the car's accelerations. */
  updateHero(dt: number, y: number, braking: boolean, visible: boolean, surface?: (x: number, z: number) => number) {
    const c = this.heroCar, root = this.hero;
    if (!c || !root) return;
    root.visible = visible;
    root.position.set(c.x, y, c.y);
    root.rotation.set(0, -c.h, 0);
    const vF = c.forward;
    const targetPitch = THREE.MathUtils.clamp(c.accel * 0.0065, -0.07, 0.07);         // squat on throttle, dive on brakes
    const targetRoll = THREE.MathUtils.clamp(vF * c.yawRate * 0.0075, -0.09, 0.09);    // lean out of corners
    const k = 90, damp = 11;
    // A missed frame must not turn the body spring into a one-frame kick.
    const steps = Math.max(1, Math.ceil(dt * 120)), sub = dt / steps;
    for(let i=0;i<steps;i++) {
      this.pv += ((targetPitch - this.pitch) * k - this.pv * damp) * sub; this.pitch += this.pv * sub;
      this.rv += ((targetRoll - this.roll) * k - this.rv * damp) * sub; this.roll += this.rv * sub;
    }
    let lift = 0, riseX = 0, riseZ = 0, spanX = 0, spanZ = 0;
    const fx = Math.cos(c.h), fz = Math.sin(c.h);
    this.spin -= (vF / this.heroWheels[0].radius) * dt;
    const steerAngle = c.steer * (0.62 - 0.44 * Math.min(1, Math.abs(vF) / 30));
    if (this.cabin) {
      this.cabin.wheel.rotation.z = -steerAngle * 3.2;
      this.cabin.needle.rotation.z = -THREE.MathUtils.degToRad(145 + 250 * Math.min(1, c.speed * 3.6 / 160));
    }
    for (const w of this.heroWheels) {
      const { x, z } = w.g.position;
      const height = surface ? surface(c.x + fx * x - fz * z, c.y + fz * x + fx * z) - y : 0;
      w.g.position.y = w.radius + height;
      lift += height; riseX += x * height; riseZ += z * height;
      spanX += x * x; spanZ += z * z;
      w.g.rotation.y = w.front ? -steerAngle : 0;
      (w.g.children[0] as THREE.Group).rotation.z = this.spin;
    }
    // Fit the wheel contact plane. Local +X is forward, local +Z is the right-hand side.
    // Keep the tyres on the sampled surface. The sprung body follows the fitted
    // road plane instead of taking a full step when just one wheel crosses a seam.
    const settle = 1 - Math.exp(-dt * 20);
    this.bank += (Math.atan2(riseZ, spanZ) - this.bank) * settle;
    this.grade += (Math.atan2(riseX, spanX) - this.grade) * settle;
    // Smooth the world elevation, not the offset from the already damped camera.
    const targetY = y + lift / this.heroWheels.length;
    if (!Number.isFinite(this.rideY) || Math.abs(this.rideY - targetY) > .42) this.rideY = targetY;
    this.rideY += (targetY - this.rideY) * settle;
    this.heroBody.rotation.set(this.roll - this.bank, 0, this.pitch + this.grade, 'YXZ');
    this.heroBody.position.y = this.rideY - y + Math.abs(this.roll) * 0.4;
    if (this.heroTail) this.heroTail.emissiveIntensity = braking ? 2.4 : 0.35;
  }
}

function typeOf(k: number): CarType {
  const h = ((k * 2654435761) >>> 0) % 100;
  return h < 46 ? 'sedan' : h < 70 ? 'hatch' : h < 92 ? 'suv' : 'taxi';
}
