export const PLAYER = { R: 0.36, WALK: 4.6, SPRINT: 8.2 };

export class Player {
  vx = 0; vy = 0; face = 0;
  stun = 0;
  visible = true;

  constructor(public x: number, public y: number) {}

  step(dt: number, ix: number, iy: number, sprint: boolean) {
    if (this.stun > 0) {
      this.stun -= dt;
      const k = Math.exp(-3.5 * dt);
      this.vx *= k; this.vy *= k;
    } else {
      const len = Math.hypot(ix, iy);
      const sp = sprint ? PLAYER.SPRINT : PLAYER.WALK;
      const tx = len ? (ix / len) * sp : 0, ty = len ? (iy / len) * sp : 0;
      const k = Math.min(1, dt * 14);
      this.vx += (tx - this.vx) * k;
      this.vy += (ty - this.vy) * k;
    }
    if (Math.hypot(this.vx, this.vy) > 0.4) this.face = Math.atan2(this.vy, this.vx);
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }
}
