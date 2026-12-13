/**
 * Uniform grid of line segments. Used for building walls (circle collision) and for
 * road centrelines (nearest street name).
 */
export class SegmentGrid {
  private segs: number[] = [];
  private tags: number[] = [];
  private cells = new Map<number, number[]>();
  private stamp = new Uint32Array(0);
  private stampId = 0;
  private inactive?: Set<number>;

  constructor(private cell: number) {}

  add(x1: number, y1: number, x2: number, y2: number, tag = 0) {
    const i = this.tags.length;
    this.segs.push(x1, y1, x2, y2);
    this.tags.push(tag);
    const c = this.cell;
    const cx0 = Math.floor(Math.min(x1, x2) / c), cx1 = Math.floor(Math.max(x1, x2) / c);
    const cy0 = Math.floor(Math.min(y1, y2) / c), cy1 = Math.floor(Math.max(y1, y2) / c);
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) {
        const k = cy * 8192 + cx;
        let a = this.cells.get(k);
        if (!a) { a = []; this.cells.set(k, a); }
        a.push(i);
      }
  }

  addPolyline(flat: number[], closed: boolean, tag = 0) {
    const n = flat.length / 2;
    for (let k = 0; k < n - (closed ? 0 : 1); k++) {
      const j = (k + 1) % n;
      this.add(flat[2 * k], flat[2 * k + 1], flat[2 * j], flat[2 * j + 1], tag);
    }
  }

  /** Retain stable cell indices when a docked bicycle is checked out or returned. */
  switchableLoop(flat: number[], active: boolean) {
    const first = this.tags.length;
    this.addPolyline(flat,true);
    const end = this.tags.length;
    const setActive = (enabled:boolean) => {
      this.inactive ??= new Set();
      for (let i=first;i<end;i++) {
        if (enabled) this.inactive.delete(i); else this.inactive.add(i);
      }
    };
    if (!active) setActive(false);
    return setActive;
  }

  finalize() { this.stamp = new Uint32Array(this.tags.length); }

  private visit(x0: number, y0: number, x1: number, y1: number, fn: (i: number) => void) {
    this.stampId++;
    const c = this.cell;
    const cx0 = Math.floor(x0 / c), cx1 = Math.floor(x1 / c), cy0 = Math.floor(y0 / c), cy1 = Math.floor(y1 / c);
    for (let cy = cy0; cy <= cy1; cy++)
      for (let cx = cx0; cx <= cx1; cx++) {
        const a = this.cells.get(cy * 8192 + cx);
        if (!a) continue;
        for (const i of a) {
          if (this.stamp[i] === this.stampId) continue;
          this.stamp[i] = this.stampId;
          if (!this.inactive?.has(i)) fn(i);
        }
      }
  }

  /** Visit nearby wall endpoints, retaining dock switches and grid deduplication. */
  nearbySegments(x:number,y:number,r:number,visit:(ax:number,ay:number,bx:number,by:number)=>void) {
    const s=this.segs;
    this.visit(x-r,y-r,x+r,y+r,i=>visit(s[4*i],s[4*i+1],s[4*i+2],s[4*i+3]));
  }

  /** Push a circle out of all segments. Writes the displacement into `out`; returns true if it moved. */
  resolveCircle(x: number, y: number, r: number, out: { x: number; y: number }): boolean {
    let px = x, py = y, moved = false;
    const s = this.segs;
    for (let iter = 0; iter < 2; iter++) {
      this.visit(px - r, py - r, px + r, py + r, (i) => {
        const ax = s[4 * i], ay = s[4 * i + 1], bx = s[4 * i + 2], by = s[4 * i + 3];
        const dx = bx - ax, dy = by - ay;
        const L2 = dx * dx + dy * dy;
        let t = L2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / L2 : 0;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const qx = ax + dx * t, qy = ay + dy * t;
        const ex = px - qx, ey = py - qy;
        const d2 = ex * ex + ey * ey;
        if (d2 < r * r && d2 > 1e-10) {
          const d = Math.sqrt(d2), push = r - d;
          px += (ex / d) * push; py += (ey / d) * push;
          moved = true;
        }
      });
    }
    out.x = px - x; out.y = py - y;
    return moved;
  }

  /** First hit along the segment (x0,y0)->(x1,y1) as a fraction 0..1, or 1 if clear. */
  raycast(x0: number, y0: number, x1: number, y1: number): number {
    let best = 1;
    const s = this.segs;
    const rx = x1 - x0, ry = y1 - y0;
    this.visit(Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1), (i) => {
      const ax = s[4 * i], ay = s[4 * i + 1], sx = s[4 * i + 2] - ax, sy = s[4 * i + 3] - ay;
      const den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-9) return;
      const t = ((ax - x0) * sy - (ay - y0) * sx) / den;
      const u = ((ax - x0) * ry - (ay - y0) * rx) / den;
      if (t >= 0 && t < best && u >= 0 && u <= 1) best = t;
    });
    return best;
  }

  /** Nearest segment's tag within maxD, or -1. */
  nearestTag(x: number, y: number, maxD: number): number {
    let best = -1, bestD = maxD * maxD;
    const s = this.segs;
    this.visit(x - maxD, y - maxD, x + maxD, y + maxD, (i) => {
      const ax = s[4 * i], ay = s[4 * i + 1], dx = s[4 * i + 2] - ax, dy = s[4 * i + 3] - ay;
      const L2 = dx * dx + dy * dy;
      let t = L2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / L2 : 0;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x - ax - dx * t, ey = y - ay - dy * t;
      const d2 = ex * ex + ey * ey;
      if (d2 < bestD) { bestD = d2; best = this.tags[i]; }
    });
    return best;
  }
}
