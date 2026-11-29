import Phaser from 'phaser';
import { CAM_H, DEPTH, OV_PPM, WS } from '../constants';
import { Car, type DriveInput } from '../entities/Car';
import { carExit, nearbyCar } from '../entities/vehicleAccess';
import { Player } from '../entities/Player';
import { carVsCar, carVsWalls, playerVsCar, playerVsWalls } from '../entities/physics';
import { CAR_COLORS, TEX } from '../gfx/textures';
import { BuildingRenderer } from '../world/BuildingRenderer';
import { ChunkManager } from '../world/ChunkManager';
import { MapPainter } from '../world/MapPainter';
import { makeStyles } from '../world/palette';
import { SegmentGrid } from '../world/SegmentGrid';
import type { BBox, World } from '../world/types';
import { createNearbyBuildingLookup } from '../world/nearbyBuilding';

const STEP = 1 / 120;
const SKID_MAX = 1600;

type Keys = Record<'W' | 'A' | 'S' | 'D' | 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'SPACE' | 'SHIFT' | 'E' | 'M' | 'L' | 'H' | 'R', Phaser.Input.Keyboard.Key>;

export class WorldScene extends Phaser.Scene {
  world!: World;
  overview!: HTMLCanvasElement;
  player!: Player;
  cars: Car[] = [];
  driving: Car | null = null;
  /** shown by the HUD */
  location = { building: '', street: '' };
  prompt = '';
  labelsOn = true;
  camX = 0; camY = 0; zoom = 1.5;

  private walls!: SegmentGrid;
  private roadNames!: SegmentGrid;
  private chunks!: ChunkManager;
  private buildingsR!: BuildingRenderer;
  private keys!: Keys;
  private carSprites: { body: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image }[] = [];
  private playerSprite!: Phaser.GameObjects.Image;
  private labelTexts: { t: Phaser.GameObjects.Text; x: number; y: number; s: number }[] = [];
  private nearbyBuilding!: ReturnType<typeof createNearbyBuildingLookup>;
  private acc = 0;
  private frame = 0;
  private exitBlockedUntil = 0;
  private skid = new Float32Array(SKID_MAX * 4);
  private skidN = 0;
  private skidHead = 0;
  private skidDirty = false;
  private skidG!: Phaser.GameObjects.Graphics;
  private lastRear: [number, number, number, number] | null = null;

  constructor() { super('world'); }

  create() {
    const W = (this.world = this.cache.json.get('world') as World);
    const styles = makeStyles(W);
    const painter = new MapPainter(W, styles);

    // collision: every solid building wall + the edge of the play area
    this.walls = new SegmentGrid(8);
    for (const b of W.buildings) if (b.s !== 0) for (const r of b.r) this.walls.addPolyline(r, true);
    this.walls.addPolyline([0, 0, W.w, 0, W.w, W.h, 0, W.h], true);
    this.walls.finalize();
    this.roadNames = new SegmentGrid(16);
    W.roads.forEach((r, i) => { if (r.n) this.roadNames.addPolyline(r.p, false, i); });
    this.roadNames.finalize();
    this.nearbyBuilding = createNearbyBuildingLookup(W.buildings);

    // overview for the minimap / full map
    this.overview = document.createElement('canvas');
    this.overview.width = Math.ceil(W.w * OV_PPM); this.overview.height = Math.ceil(W.h * OV_PPM);
    painter.paint(this.overview.getContext('2d')!, 0, 0, W.w, W.h, OV_PPM, false);

    this.chunks = new ChunkManager(this, painter, W.w, W.h);
    this.buildingsR = new BuildingRenderer(this, W, styles);
    this.skidG = this.add.graphics().setDepth(DEPTH.skids);

    for (const c of W.cars) {
      const car = new Car(c.x, c.y, c.h, c.c);
      this.cars.push(car);
      this.carSprites.push({
        shadow: this.add.image(0, 0, 'carShadow').setScale(WS / TEX).setAlpha(0.38).setDepth(DEPTH.carShadow),
        body: this.add.image(0, 0, `car${c.c % CAR_COLORS.length}`).setScale(WS / TEX).setDepth(DEPTH.car),
      });
    }
    this.player = new Player(W.spawn.x, W.spawn.y);
    this.player.face = -Math.PI / 2;
    this.playerSprite = this.add.image(0, 0, 'player').setScale(WS / TEX).setDepth(DEPTH.player);

    W.labels.forEach((l, i) => {
      const big = i < 30;
      const t = this.add.text(0, 0, l.n, {
        fontFamily: 'system-ui, Segoe UI, sans-serif', fontSize: big ? '15px' : '12px', fontStyle: big ? 'bold' : 'normal',
        color: '#ffffff', stroke: '#1d2330', strokeThickness: 3, align: 'center', wordWrap: { width: 170 },
      }).setOrigin(0.5).setDepth(DEPTH.labels).setAlpha(0.92).setResolution(2);
      this.labelTexts.push({ t, x: l.x, y: l.y, s: BuildingRenderer.s(l.h) });
    });
    for (const st of W.stations) {
      const t = this.add.text(0, 0, `${st.n} station`, {
        fontFamily: 'system-ui, sans-serif', fontSize: '12px', color: '#1d1d1d', backgroundColor: '#f2c200', padding: { x: 4, y: 2 },
      }).setOrigin(0.5, -0.6).setDepth(DEPTH.labels).setResolution(2);
      this.labelTexts.push({ t, x: st.x, y: st.y, s: 1 });
    }

    this.keys = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,SHIFT,E,M,L,H,R') as Keys;

    this.camX = this.player.x; this.camY = this.player.y;
    this.applyCamera(0);
    const v = this.viewRect();
    this.chunks.update(v[0], v[1], v[2], v[3], Infinity);

    this.scene.launch('hud');
    (window as unknown as { __game: WorldScene }).__game = this;
  }

  // ---------------------------------------------------------------- loop
  update(_t: number, deltaMs: number) {
    const dt = Math.min(deltaMs / 1000, 0.1);
    const k = this.keys;
    const JustDown = Phaser.Input.Keyboard.JustDown;
    this.frame++;

    if (JustDown(k.L)) { this.labelsOn = !this.labelsOn; for (const l of this.labelTexts) l.t.setVisible(this.labelsOn); }
    if (JustDown(k.R)) this.respawn();
    if (JustDown(k.E)) this.toggleCar();

    const up = k.W.isDown || k.UP.isDown, down = k.S.isDown || k.DOWN.isDown;
    const left = k.A.isDown || k.LEFT.isDown, right = k.D.isDown || k.RIGHT.isDown;
    const drive: DriveInput = { throttle: up ? 1 : 0, brake: down ? 1 : 0, steer: (right ? 1 : 0) - (left ? 1 : 0), handbrake: k.SPACE.isDown };

    let impact = 0;
    this.acc += dt;
    let steps = 0;
    while (this.acc >= STEP && steps < 12) {
      this.acc -= STEP; steps++;
      for (const car of this.cars) {
        if (car === this.driving) car.step(STEP, drive);
        else if (car.awake) car.step(STEP, null);
      }
      for (let i = 0; i < this.cars.length; i++) {
        const a = this.cars[i];
        if (!a.awake && a !== this.driving) continue;
        impact = Math.max(impact, carVsWalls(a, this.walls));
        for (let j = 0; j < this.cars.length; j++) {
          if (j === i) continue;
          const b = this.cars[j];
          if (b.awake && j < i) continue; // pair already handled from b's side
          const hit = carVsCar(a, b);
          if (a === this.driving || b === this.driving) impact = Math.max(impact, hit);
        }
      }
      if (!this.driving) {
        const p = this.player;
        p.step(STEP, (right ? 1 : 0) - (left ? 1 : 0), (down ? 1 : 0) - (up ? 1 : 0), k.SHIFT.isDown);
        playerVsWalls(p, this.walls);
        for (const car of this.cars) if (playerVsCar(p, car)) this.cameras.main.shake(180, 0.006);
      }
    }
    if (impact > 6) this.cameras.main.shake(140, Math.min(0.012, impact * 0.0006));

    this.updateSkids();
    this.syncSprites();
    this.applyCamera(dt);
    const v = this.viewRect();
    this.chunks.update(v[0], v[1], v[2], v[3], 2);
    this.buildingsR.draw(this.camX, this.camY, v[0] - 4, v[1] - 4, v[2] + 4, v[3] + 4, this.zoom);
    this.placeLabels(v);
    if (this.frame % 10 === 0) this.updateLocation();
    this.updatePrompt();
  }

  // ---------------------------------------------------------------- actions
  private nearestCar(): Car | null {
    return nearbyCar(this.player, this.cars, this.walls, 2.2);
  }

  private toggleCar() {
    const p = this.player;
    if (!this.driving) {
      const car = this.nearestCar();
      if (!car) return;
      this.driving = car; car.driven = true; car.awake = true;
      p.visible = false; p.vx = p.vy = p.stun = 0;
      this.exitBlockedUntil = 0;
      return;
    }
    const car = this.driving;
    const spot = carExit(car, this.cars, this.walls);
    if (!spot) { this.exitBlockedUntil = this.time.now + 1800; return; }
    [p.x, p.y] = spot;
    p.visible = true;
    p.face = car.h;
    if (car.speed > 6) { p.vx = car.vx * 0.6; p.vy = car.vy * 0.6; p.stun = 0.9; } // bailed out of a moving car
    car.driven = false;
    this.driving = null;
    this.lastRear = null;
  }

  private respawn() {
    if (this.driving) { this.driving.driven = false; this.driving = null; }
    const p = this.player;
    p.x = this.world.spawn.x; p.y = this.world.spawn.y; p.vx = p.vy = 0; p.stun = 0; p.visible = true;
    this.camX = p.x; this.camY = p.y;
  }

  // ---------------------------------------------------------------- visuals
  private updateSkids() {
    const car = this.driving;
    if (!car || !car.skidding) { this.lastRear = null; }
    else {
      const fx = Math.cos(car.h), fy = Math.sin(car.h), rx = -fy, ry = fx;
      const bx = car.x - fx * 1.4, by = car.y - fy * 1.4;
      const cur: [number, number, number, number] = [bx + rx * 0.75, by + ry * 0.75, bx - rx * 0.75, by - ry * 0.75];
      if (this.lastRear) {
        for (const w of [0, 2]) {
          const o = this.skidHead * 4;
          this.skid[o] = this.lastRear[w]; this.skid[o + 1] = this.lastRear[w + 1];
          this.skid[o + 2] = cur[w]; this.skid[o + 3] = cur[w + 1];
          this.skidHead = (this.skidHead + 1) % SKID_MAX;
          this.skidN = Math.min(SKID_MAX, this.skidN + 1);
        }
        this.skidDirty = true;
      }
      this.lastRear = cur;
    }
    if (!this.skidDirty) return;
    this.skidDirty = false;
    const g = this.skidG;
    g.clear();
    g.lineStyle(0.3 * WS, 0x1c1c1e, 0.32);
    for (let i = 0; i < this.skidN; i++) {
      const o = i * 4;
      g.lineBetween(this.skid[o] * WS, this.skid[o + 1] * WS, this.skid[o + 2] * WS, this.skid[o + 3] * WS);
    }
  }

  private syncSprites() {
    this.cars.forEach((car, i) => {
      const s = this.carSprites[i];
      s.body.setPosition(car.x * WS, car.y * WS).setRotation(car.h);
      s.shadow.setPosition((car.x + 0.35) * WS, (car.y + 0.55) * WS).setRotation(car.h);
    });
    const p = this.player;
    this.playerSprite.setVisible(p.visible).setPosition(p.x * WS, p.y * WS).setRotation(p.face);
  }

  private applyCamera(dt: number) {
    const cam = this.cameras.main;
    const car = this.driving;
    const tx = car ? car.x + Phaser.Math.Clamp(car.vx * 0.55, -32, 32) : this.player.x;
    const ty = car ? car.y + Phaser.Math.Clamp(car.vy * 0.55, -32, 32) : this.player.y;
    const kz = car ? Phaser.Math.Clamp(1.3 - car.speed / 40, 0.72, 1.3) : 1.6;
    if (dt > 0) {
      const a = 1 - Math.exp(-dt * 4.5);
      this.camX += (tx - this.camX) * a; this.camY += (ty - this.camY) * a;
      this.zoom += (kz - this.zoom) * (1 - Math.exp(-dt * 1.6));
    } else { this.camX = tx; this.camY = ty; this.zoom = kz; }
    // keep the view inside the play area
    const hw = cam.width / 2 / (this.zoom * WS), hh = cam.height / 2 / (this.zoom * WS);
    this.camX = hw * 2 < this.world.w ? Phaser.Math.Clamp(this.camX, hw, this.world.w - hw) : this.world.w / 2;
    this.camY = hh * 2 < this.world.h ? Phaser.Math.Clamp(this.camY, hh, this.world.h - hh) : this.world.h / 2;
    cam.setZoom(this.zoom);
    cam.centerOn(this.camX * WS, this.camY * WS);
  }

  /** visible rectangle in metres */
  viewRect(): BBox {
    const cam = this.cameras.main;
    const hw = cam.width / 2 / (this.zoom * WS), hh = cam.height / 2 / (this.zoom * WS);
    return [this.camX - hw, this.camY - hh, this.camX + hw, this.camY + hh];
  }

  private placeLabels(v: BBox) {
    if (!this.labelsOn) return;
    const inv = 1 / this.zoom;
    for (const l of this.labelTexts) {
      const on = l.x > v[0] - 40 && l.x < v[2] + 40 && l.y > v[1] - 40 && l.y < v[3] + 40;
      l.t.setVisible(on);
      if (!on) continue;
      // sit on the roof (same perspective as the building), constant size on screen
      l.t.setPosition((this.camX + (l.x - this.camX) * l.s) * WS, (this.camY + (l.y - this.camY) * l.s) * WS).setScale(inv);
    }
  }

  private updateLocation() {
    const t = this.driving ?? this.player;
    const building = this.nearbyBuilding(t.x, t.y);
    const ri = this.roadNames.nearestTag(t.x, t.y, 30);
    this.location = { building, street: ri >= 0 ? this.world.roads[ri].n ?? '' : '' };
  }

  private updatePrompt() {
    if (this.driving && this.time.now < this.exitBlockedUntil) this.prompt = 'Move the car to get out';
    else if (this.driving) this.prompt = this.driving.speed > 6 ? 'E  Bail out' : 'E  Get out';
    else this.prompt = this.nearestCar() ? 'E  Get in' : '';
  }

  /** for the HUD */
  get heading() { return this.driving ? this.driving.h : this.player.face; }
  get focus() { return this.driving ?? this.player; }
  get debug() { return { chunks: this.chunks.count, buildings: this.buildingsR.visibleCount, camH: CAM_H }; }
}
