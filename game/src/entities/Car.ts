/** Arcade top-down car: bicycle-model steering, lateral grip (drift on handbrake), impulse collisions. */
export const CAR = {
  L: 4.5, W: 1.9,
  R: 0.95, OFFS: [-1.35, 0, 1.35],   // three collision circles along the body
  WB: 2.7,                           // wheelbase
  MAX: 36, ACC: 12, BRAKE: 24, REV_ACC: 7, MAX_REV: 9,
  ROLL: 1.0, DRAG: 0.0032,
  GRIP: 11, GRIP_HB: 1.5,
  M: 1, I: (4.5 * 4.5 + 1.9 * 1.9) / 12,
};

export interface DriveInput { throttle: number; brake: number; steer: number; handbrake: boolean }

export class Car {
  vx = 0; vy = 0; w = 0; steer = 0;
  // Fleet supplies the visible body size. Classic cars retain the original envelope.
  halfLength = CAR.R + CAR.OFFS[2];
  halfWidth = CAR.R;
  // Last fixed-step translation, for distinguishing bumper hits from side scrapes.
  stepX = 0; stepY = 0;
  driven = false;
  awake = false;
  skidding = false;
  /** for visuals/audio: longitudinal acceleration (m/s²), yaw rate (rad/s), lateral slip (m/s) */
  accel = 0; yawRate = 0; slip = 0;

  constructor(public x: number, public y: number, public h: number, public color: number) {}

  get speed() { return Math.hypot(this.vx, this.vy); }
  get forward() { return this.vx * Math.cos(this.h) + this.vy * Math.sin(this.h); }

  step(dt: number, input: DriveInput | null) {
    const fx = Math.cos(this.h), fy = Math.sin(this.h), rx = -fy, ry = fx;
    let vF = this.vx * fx + this.vy * fy;
    let vL = this.vx * rx + this.vy * ry;
    const vF0 = vF;
    this.slip = Math.abs(vL);
    let yaw = 0;
    this.skidding = false;

    if (input) {
      this.steer += (input.steer - this.steer) * Math.min(1, dt * 9);
      if (input.throttle > 0) {
        if (vF < -0.5) vF += CAR.BRAKE * dt;
        else vF += CAR.ACC * input.throttle * dt * Math.max(0, 1 - vF / CAR.MAX);
      }
      if (input.brake > 0) {
        if (vF > 0.5) vF -= CAR.BRAKE * dt;
        else vF -= CAR.REV_ACC * dt * Math.max(0, 1 + vF / CAR.MAX_REV);
      }
      const hb = input.handbrake;
      const steerMax = 0.62 - 0.44 * Math.min(1, Math.abs(vF) / 30);
      yaw = (vF / CAR.WB) * Math.tan(this.steer * steerMax) * (hb ? 1.55 : 1);
      vL *= Math.exp(-(hb ? CAR.GRIP_HB : CAR.GRIP) * dt);
      if (hb) vF *= Math.exp(-0.8 * dt);
      this.skidding = Math.abs(vL) > 2.8 || (hb && Math.abs(vF) > 6);
    } else {
      // nobody driving: parking brake
      this.steer *= Math.exp(-6 * dt);
      vF *= Math.exp(-2.2 * dt);
      vL *= Math.exp(-7 * dt);
    }
    const d = (CAR.ROLL + CAR.DRAG * vF * vF) * dt;
    vF = Math.abs(vF) <= d ? 0 : vF - Math.sign(vF) * d;

    this.accel += ((vF - vF0) / dt - this.accel) * Math.min(1, dt * 10);
    this.yawRate = yaw + this.w;
    this.w *= Math.exp(-4.5 * dt);
    this.vx = fx * vF + rx * vL;
    this.vy = fy * vF + ry * vL;
    this.h += (yaw + this.w) * dt;
    this.stepX = this.vx * dt; this.stepY = this.vy * dt;
    this.x += this.stepX; this.y += this.stepY;

    if (!this.driven && this.speed < 0.04 && Math.abs(this.w) < 0.02) {
      this.vx = this.vy = this.w = 0;
      this.awake = false;
    }
  }
}
