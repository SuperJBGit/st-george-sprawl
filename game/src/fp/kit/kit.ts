import * as THREE from 'three';
import type { MaterialLib } from './materials';

/**
 * Geometry kit for hand-built building models. Game coordinates: X = gx (m), Z = gy (m, south is +Z),
 * Y = up. Everything is emitted as triangles into one buffer per material key and merged in finish().
 *
 * Rect: { cx, cz, w, d, rot } - w along the rect's local x axis, d along local z, rot = rotation of
 * local x from game +X (radians, positive turns +X toward +Z).
 * Facade frames: side(rect, '+z' | '-z' | '+x' | '-x') gives { o, u, n, len }: o = the left end of the
 * facade as seen from outside, u = unit vector to the right along the facade, n = outward normal.
 * Points on a facade are at(F, t, y, w): t metres along, y metres up, w metres out from the wall.
 */
export type V2 = [number, number];
export interface Rect { cx: number; cz: number; w: number; d: number; rot?: number }
export interface Frame { o: THREE.Vector3; u: THREE.Vector3; n: THREE.Vector3; len: number }
export type Shape = 'rect' | 'round' | 'pointed' | 'segmental';
export interface WinOpts {
  shape?: Shape;
  glass?: string; frame?: string; panes?: [number, number];
  surround?: string; sw?: number; proj?: number;      // stone/trim surround material, width, projection
  sill?: string;                                     // sill material (default = surround)
  keystone?: boolean;
  recess?: number;                                   // reveal depth drawn inside the surround
  z?: number;                                        // push the whole opening out from the wall (nested openings)
}

const UP = new THREE.Vector3(0, 1, 0);
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export class Kit {
  private bufs = new Map<string, { pos: number[]; nrm: number[]; uv: number[] }>();
  constructor(private lib: MaterialLib) {}

  // ------------------------------------------------------------------ core
  /** Planar polygon (optionally with holes). `hint` = roughly outward direction, fixes the normal. */
  face(pts: THREE.Vector3[], mat: string, hint?: THREE.Vector3, holes: THREE.Vector3[][] = [],
    mapUV?: (point: THREE.Vector3) => V2) {
    if (pts.length < 3) return;
    const n = new THREE.Vector3();
    for (let i = 0; i < pts.length; i++) {          // Newell normal
      const a = pts[i], b = pts[(i + 1) % pts.length];
      n.x += (a.y - b.y) * (a.z + b.z); n.y += (a.z - b.z) * (a.x + b.x); n.z += (a.x - b.x) * (a.y + b.y);
    }
    if (n.lengthSq() < 1e-12) return;
    n.normalize();
    if (hint && n.dot(hint) < 0) n.negate();
    let U: THREE.Vector3, V: THREE.Vector3;
    if (Math.abs(n.y) > 0.999) { U = v3(1, 0, 0); V = v3(0, 0, 1); }
    else { U = new THREE.Vector3().crossVectors(UP, n).normalize(); V = new THREE.Vector3().crossVectors(n, U).normalize(); }
    const to2 = (p: THREE.Vector3) => new THREE.Vector2(p.dot(U), p.dot(V));
    const all = [...pts, ...holes.flat()];
    const tris = THREE.ShapeUtils.triangulateShape(pts.map(to2), holes.map((h) => h.map(to2)));
    const { tile } = this.lib.get(mat);
    const b = this.buf(mat);
    const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    for (const t of tris) {
      let [i, j, k] = t;
      e1.subVectors(all[j], all[i]); e2.subVectors(all[k], all[i]);
      if (e1.cross(e2).dot(n) < 0) [j, k] = [k, j];
      for (const q of [i, j, k]) {
        const p = all[q];
        b.pos.push(p.x, p.y, p.z); b.nrm.push(n.x, n.y, n.z);
        if (mapUV) b.uv.push(...mapUV(p)); else b.uv.push(p.dot(U) / tile, p.dot(V) / tile);
      }
    }
  }
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, mat: string, hint?: THREE.Vector3) { this.face([a, b, c, d], mat, hint); }
  private buf(mat: string) {
    let b = this.bufs.get(mat);
    if (!b) { b = { pos: [], nrm: [], uv: [] }; this.bufs.set(mat, b); }
    return b;
  }

  // ------------------------------------------------------------------ rects & frames
  axes(r: Rect) {
    const a = r.rot ?? 0;
    return { ax: v3(Math.cos(a), 0, Math.sin(a)), az: v3(-Math.sin(a), 0, Math.cos(a)) };
  }
  /** point in rect-local coords (lx along w, lz along d) at height y */
  rp(r: Rect, lx: number, lz: number, y: number) {
    const { ax, az } = this.axes(r);
    return v3(r.cx + ax.x * lx + az.x * lz, y, r.cz + ax.z * lx + az.z * lz);
  }
  corners(r: Rect, y: number, grow = 0) {
    const w = r.w / 2 + grow, d = r.d / 2 + grow;
    return [this.rp(r, -w, -d, y), this.rp(r, w, -d, y), this.rp(r, w, d, y), this.rp(r, -w, d, y)];
  }
  side(r: Rect, s: '+z' | '-z' | '+x' | '-x'): Frame {
    const { ax, az } = this.axes(r);
    const w = r.w / 2, d = r.d / 2;
    if (s === '+z') return { o: this.rp(r, -w, d, 0), u: ax.clone(), n: az.clone(), len: r.w };
    if (s === '-z') return { o: this.rp(r, w, -d, 0), u: ax.clone().negate(), n: az.clone().negate(), len: r.w };
    if (s === '+x') return { o: this.rp(r, w, d, 0), u: az.clone().negate(), n: ax.clone(), len: r.d };
    return { o: this.rp(r, -w, -d, 0), u: az.clone(), n: ax.clone().negate(), len: r.d };
  }
  /** frame for a straight wall from (ax,az) to (bx,bz); outward is to the right of a->b when seen from above... pass `out` to be sure */
  edge(ax: number, az: number, bx: number, bz: number, out?: V2): Frame {
    const u = v3(bx - ax, 0, bz - az); const len = u.length(); u.normalize();
    let n = v3(u.z, 0, -u.x);
    if (out && n.x * out[0] + n.z * out[1] < 0) n = n.negate();
    return { o: v3(ax, 0, az), u, n, len };
  }
  at(F: Frame, t: number, y: number, w = 0) {
    return F.o.clone().addScaledVector(F.u, t).addScaledVector(UP, y).addScaledVector(F.n, w);
  }

  // ------------------------------------------------------------------ solids
  /** vertical walls around a polygon (game x,z) from y0 to y1, with optional top cap */
  prism(poly: V2[], y0: number, y1: number, mat: string, top?: string) {
    let area = 0;   // shoelace in (x, z): > 0 means the outward normal of edge (dx, dz) is (dz, -dx)
    for (let i = 0; i < poly.length; i++) { const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % poly.length]; area += x1 * z2 - x2 * z1; }
    const s = area > 0 ? 1 : -1;
    for (let i = 0; i < poly.length; i++) {
      const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % poly.length];
      this.quad(v3(x1, y0, z1), v3(x2, y0, z2), v3(x2, y1, z2), v3(x1, y1, z1), mat, v3(s * (z2 - z1), 0, -s * (x2 - x1)));
    }
    if (top) this.face(poly.map(([x, z]) => v3(x, y1, z)), top, UP);
  }
  box(r: Rect, y0: number, y1: number, mat: string, top?: string) {
    const c = this.corners(r, 0).map((p) => [p.x, p.z] as V2);
    this.prismOut(c, y0, y1, mat, top, [r.cx, r.cz]);
  }
  /** prism whose wall normals point away from `center` (robust for convex shapes) */
  prismOut(poly: V2[], y0: number, y1: number, mat: string, top?: string, center?: V2) {
    const c = center ?? [poly.reduce((s, p) => s + p[0], 0) / poly.length, poly.reduce((s, p) => s + p[1], 0) / poly.length];
    for (let i = 0; i < poly.length; i++) {
      const [x1, z1] = poly[i], [x2, z2] = poly[(i + 1) % poly.length];
      const hint = v3((x1 + x2) / 2 - c[0], 0, (z1 + z2) / 2 - c[1]);
      this.quad(v3(x1, y0, z1), v3(x2, y0, z2), v3(x2, y1, z2), v3(x1, y1, z1), mat, hint);
    }
    if (top) this.face(poly.map(([x, z]) => v3(x, y1, z)), top, UP);
  }
  /** regular polygon prism (octagonal turrets, round drums with seg = 24) */
  ngon(cx: number, cz: number, rad: number, y0: number, y1: number, mat: string, seg = 8, top?: string, rot = Math.PI / 8) {
    const poly: V2[] = [];
    for (let i = 0; i < seg; i++) { const a = rot + (i / seg) * Math.PI * 2; poly.push([cx + Math.cos(a) * rad, cz + Math.sin(a) * rad]); }
    this.prismOut(poly, y0, y1, mat, top, [cx, cz]);
  }

  // ------------------------------------------------------------------ roofs
  /** gable roof, ridge along the rect's local x (use rot to turn it). Gable end triangles in `wall`. */
  gable(r: Rect, eave: number, ridge: number, mat: string, wall?: string, over = 0.35) {
    const w = r.w / 2 + over, d = r.d / 2 + over, drop = (over / (r.d / 2)) * (ridge - eave);
    const e = eave - drop;
    const A = this.rp(r, -w, -d, e), B = this.rp(r, w, -d, e), C = this.rp(r, w, d, e), D = this.rp(r, -w, d, e);
    const R1 = this.rp(r, -w, 0, ridge), R2 = this.rp(r, w, 0, ridge);
    const { az } = this.axes(r);
    this.quad(A, B, R2, R1, mat, az.clone().negate().add(UP));
    this.quad(D, C, R2, R1, mat, az.clone().add(UP));
    if (wall) {
      const { ax } = this.axes(r);
      const w0 = r.w / 2;
      this.face([this.rp(r, -w0, -r.d / 2, eave), this.rp(r, -w0, r.d / 2, eave), this.rp(r, -w0, 0, ridge)], wall, ax.clone().negate());
      this.face([this.rp(r, w0, -r.d / 2, eave), this.rp(r, w0, r.d / 2, eave), this.rp(r, w0, 0, ridge)], wall, ax);
    }
  }
  /** hip roof: ridge along local x, length w-d (pyramid when w<=d) */
  hip(r: Rect, eave: number, ridge: number, mat: string, over = 0.35) {
    const w = r.w / 2 + over, d = r.d / 2 + over;
    const drop = (over / Math.min(r.w / 2, r.d / 2)) * (ridge - eave), e = eave - drop;
    const half = Math.max(0, (r.w - r.d) / 2);
    const A = this.rp(r, -w, -d, e), B = this.rp(r, w, -d, e), C = this.rp(r, w, d, e), D = this.rp(r, -w, d, e);
    const R1 = this.rp(r, -half, 0, ridge), R2 = this.rp(r, half, 0, ridge);
    const { ax, az } = this.axes(r);
    this.face([A, B, R2, R1], mat, az.clone().negate().add(UP));
    this.face([D, C, R2, R1], mat, az.clone().add(UP));
    this.face([A, D, R1], mat, ax.clone().negate().add(UP));
    this.face([B, C, R2], mat, ax.clone().add(UP));
  }
  pyramid(r: Rect, eave: number, apex: number, mat: string, over = 0.2) { this.hip({ ...r, w: Math.min(r.w, r.d), d: Math.min(r.w, r.d) }, eave, apex, mat, over); }
  /** mansard: steep lower slopes from eave to brk (inset by `inset`), then a low hip to `top` */
  mansard(r: Rect, eave: number, brk: number, top: number, inset: number, mat: string, topMat?: string) {
    const lo = this.corners(r, eave, 0.15), hi = this.corners({ ...r, w: r.w - 2 * inset, d: r.d - 2 * inset }, brk);
    const c = v3(r.cx, 0, r.cz);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      const mid = lo[i].clone().add(lo[j]).multiplyScalar(0.5).sub(c).setY(0).normalize().add(v3(0, 0.3, 0));
      this.face([lo[i], lo[j], hi[j], hi[i]], mat, mid);
    }
    const inner = { ...r, w: r.w - 2 * inset, d: r.d - 2 * inset };
    if (top > brk + 0.05) this.hip(inner, brk, top, topMat ?? mat, 0);
    else this.face(hi, topMat ?? mat, UP);
  }
  cone(cx: number, cz: number, rad: number, y0: number, apex: number, mat: string, seg = 16) {
    const tip = v3(cx, apex, cz);
    for (let i = 0; i < seg; i++) {
      const a1 = (i / seg) * Math.PI * 2 + Math.PI / seg, a2 = ((i + 1) / seg) * Math.PI * 2 + Math.PI / seg;
      const p1 = v3(cx + Math.cos(a1) * rad, y0, cz + Math.sin(a1) * rad), p2 = v3(cx + Math.cos(a2) * rad, y0, cz + Math.sin(a2) * rad);
      const mid = v3(Math.cos((a1 + a2) / 2), 0.4, Math.sin((a1 + a2) / 2));
      this.face([p1, p2, tip], mat, mid);
    }
  }
  dome(cx: number, cz: number, rad: number, y0: number, h: number, mat: string, seg = 32, rings = 10) {
    const P = (i: number, j: number) => { const a = (i / seg) * Math.PI * 2, b = (j / rings) * (Math.PI / 2); return v3(cx + Math.cos(a) * Math.cos(b) * rad, y0 + Math.sin(b) * h, cz + Math.sin(a) * Math.cos(b) * rad); };
    for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
      const hint = a.clone().sub(v3(cx, y0, cz));
      if (j === rings - 1) this.face([a, b, c], mat, hint); else this.quad(a, b, c, d, mat, hint);
    }
  }

  // ------------------------------------------------------------------ facade details
  /** outline of an opening in facade coords (t, y) */
  outline(t: number, y: number, w: number, h: number, shape: Shape = 'rect', grow = 0): V2[] {
    const x0 = t - grow, x1 = t + w + grow, y0 = y - grow, top = y + h + grow, W = w + 2 * grow;
    if (shape === 'rect') return [[x0, y0], [x1, y0], [x1, top], [x0, top]];
    const pts: V2[] = [[x0, y0], [x1, y0]];
    const N = 12;
    if (shape === 'round') {
      const cy = top - W / 2;
      pts.push([x1, cy]);
      for (let i = 1; i < N; i++) { const a = (i / N) * Math.PI; pts.push([t + w / 2 + Math.cos(a) * W / 2, cy + Math.sin(a) * W / 2]); }
      pts.push([x0, cy]);
    } else if (shape === 'pointed') {
      const rise = W * 0.8, cy = top - rise;
      pts.push([x1, cy]);
      for (let i = 1; i <= N / 2; i++) { const a = (i / (N / 2)) * Math.acos(0.5); pts.push([x1 - W + Math.cos(a) * W, cy + Math.sin(a) * W * 0.8 / 0.866]); }
      for (let i = N / 2 - 1; i >= 1; i--) { const a = (i / (N / 2)) * Math.acos(0.5); pts.push([x0 + W - Math.cos(a) * W, cy + Math.sin(a) * W * 0.8 / 0.866]); }
      pts.push([x0, cy]);
    } else { // segmental
      const rise = W * 0.15, cy = top - rise;
      pts.push([x1, cy]);
      for (let i = 1; i < N; i++) { const a = i / N; pts.push([x1 - a * W, cy + Math.sin(a * Math.PI) * rise]); }
      pts.push([x0, cy]);
    }
    return pts;
  }
  private F3(F: Frame, pts: V2[], w: number) { return pts.map(([t, y]) => this.at(F, t, y, w)); }

  /** window or door: glass + frame + mullions + projecting surround with reveal + sill */
  window(F: Frame, t: number, y: number, w: number, h: number, o: WinOpts = {}) {
    if (o.z) F = { ...F, o: F.o.clone().addScaledVector(F.n, o.z) };
    const shape = o.shape ?? 'rect', sw = o.sw ?? 0.18, proj = Math.max(o.proj ?? 0.12, 0.1), rec = o.recess ?? 0.12;
    const inner = this.outline(t, y, w, h, shape);
    // glass sits a little out from the wall plane (enough to survive depth precision at 200 m);
    // the reveal + projecting surround give the depth cue
    const G = 0.05;
    this.face(this.F3(F, inner, G), o.glass ?? 'glass', F.n);
    if (o.surround) {
      const outer = this.outline(t, y, w, h, shape, sw);
      this.face(this.F3(F, outer, proj), o.surround, F.n, [this.F3(F, inner, proj)]);
      for (let i = 0; i < inner.length; i++) {            // reveal: from surround face back to the glass
        const a = inner[i], b = inner[(i + 1) % inner.length];
        if (i === 0) continue;                               // no reveal on the sill edge
        const mid: V2 = [(a[0] + b[0]) / 2 - (t + w / 2), (a[1] + b[1]) / 2 - (y + h / 2)];
        this.quad(this.at(F, a[0], a[1], proj), this.at(F, b[0], b[1], proj), this.at(F, b[0], b[1], G - rec * 0), this.at(F, a[0], a[1], G), o.surround,
          F.u.clone().multiplyScalar(-mid[0]).addScaledVector(UP, -mid[1]));
      }
      for (let i = 0; i < outer.length; i++) {             // outer edge of the surround
        const a = outer[i], b = outer[(i + 1) % outer.length];
        if (i === 0) continue;
        const mid: V2 = [(a[0] + b[0]) / 2 - (t + w / 2), (a[1] + b[1]) / 2 - (y + h / 2)];
        this.quad(this.at(F, a[0], a[1], 0), this.at(F, b[0], b[1], 0), this.at(F, b[0], b[1], proj), this.at(F, a[0], a[1], proj), o.surround,
          F.u.clone().multiplyScalar(mid[0]).addScaledVector(UP, mid[1]));
      }
      if (o.keystone && shape !== 'rect') {
        const topY = inner.reduce((m, p) => Math.max(m, p[1]), 0);
        this.boxF(F, t + w / 2 - 0.15, topY - 0.05, 0.3, 0.4, proj, proj + 0.06, o.surround);
      }
    }
    const sillMat = o.sill ?? o.surround;
    if (sillMat && y > 0.1) this.boxF(F, t - 0.12, y - 0.14, w + 0.24, 0.14, 0, proj + 0.1, sillMat);
    // frame and muntins
    if (o.frame) {
      const fw = 0.06, [c, rws] = o.panes ?? [1, 1];
      const topAt = (tt: number) => this.yTop(inner, tt);
      for (let k = 1; k < c; k++) { const tt = t + (w * k) / c; this.boxF(F, tt - fw / 2, y, fw, topAt(tt) - y, G, G + 0.04, o.frame); }
      const rectTop = shape === 'rect' ? y + h : y + h - w / 2;
      for (let k = 1; k < rws; k++) { const yy = y + ((rectTop - y) * k) / rws; this.boxF(F, t, yy - fw / 2, w, fw, G, G + 0.04, o.frame); }
      this.boxF(F, t, y, w, fw, G, G + 0.04, o.frame);
    }
  }
  private yTop(poly: V2[], t: number) {
    let best = -Infinity;
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
      if ((t - x1) * (t - x2) <= 0 && x1 !== x2) best = Math.max(best, y1 + ((t - x1) / (x2 - x1)) * (y2 - y1));
    }
    return best;
  }
  /** `count` equal openings spread across [t0, t1] (centred in equal slots) */
  windows(F: Frame, t0: number, t1: number, count: number, y: number, w: number, h: number, o: WinOpts = {}) {
    const slot = (t1 - t0) / count;
    for (let i = 0; i < count; i++) this.window(F, t0 + slot * i + (slot - w) / 2, y, w, h, o);
  }
  /** pair/triple of round-headed lights under one enclosing arch with a solid tympanum (Romanesque) */
  arcadedWindow(F: Frame, t: number, y: number, w: number, h: number, lights: number, o: WinOpts & { tympanum?: string }) {
    const gap = 0.24, lw = (w - gap * (lights - 1)) / lights;
    // enclosing arch: its "glass" is the tympanum / colonnette stone, the lights sit just in front of it
    this.window(F, t, y, w, h + w * 0.5, { shape: 'round', glass: o.tympanum ?? o.surround ?? 'paint:#55524d', surround: o.surround, sw: o.sw, proj: o.proj, sill: o.sill, recess: o.recess });
    const Fl: Frame = { ...F, o: F.o.clone().addScaledVector(F.n, 0.04) };
    for (let i = 0; i < lights; i++) this.window(Fl, t + i * (lw + gap), y, lw, h, { shape: o.shape ?? 'round', glass: o.glass, frame: o.frame, panes: o.panes });
  }
  /** box in facade coords: t..t+w along, y..y+h up, w0..w1 out */
  boxF(F: Frame, t: number, y: number, w: number, h: number, w0: number, w1: number, mat: string) {
    const p = (a: number, b: number, c: number) => this.at(F, a, b, c);
    const A = p(t, y, w0), B = p(t + w, y, w0), C = p(t + w, y + h, w0), D = p(t, y + h, w0);
    const A1 = p(t, y, w1), B1 = p(t + w, y, w1), C1 = p(t + w, y + h, w1), D1 = p(t, y + h, w1);
    this.quad(A1, B1, C1, D1, mat, F.n);
    this.quad(D, C, C1, D1, mat, UP);
    this.quad(A, B, B1, A1, mat, UP.clone().negate());
    this.quad(A, D, D1, A1, mat, F.u.clone().negate());
    this.quad(B, C, C1, B1, mat, F.u);
  }
  /** horizontal band (string course / cornice) along a facade */
  band(F: Frame, t0: number, t1: number, y: number, h: number, proj: number, mat: string) { this.boxF(F, t0 - proj, y, t1 - t0 + 2 * proj, h, 0, proj, mat); }
  /** row of small corbel arches under a parapet */
  corbelTable(F: Frame, t0: number, t1: number, y: number, mat: string, step = 0.7) {
    this.boxF(F, t0, y, t1 - t0, 0.22, 0, 0.3, mat);
    for (let t = t0 + step / 2; t < t1 - 0.1; t += step) this.boxF(F, t - 0.08, y - 0.35, 0.16, 0.35, 0, 0.22, mat);
  }
  crenellate(F: Frame, y: number, h: number, mat: string, merlon = 0.8, gap = 0.6, thick = 0.45) {
    this.boxF(F, 0, y, F.len, h * 0.35, -thick, 0.05, mat);
    for (let t = 0; t < F.len - 0.05; t += merlon + gap) this.boxF(F, t, y + h * 0.35, Math.min(merlon, F.len - t), h * 0.65, -thick, 0.05, mat);
  }
  /** cross gable rising from the eave in the facade plane (with its own little roof behind) */
  crossGable(F: Frame, t: number, w: number, eave: number, peak: number, wall: string, roof: string, trim?: string, depth = 3) {
    const pts = [this.at(F, t, eave, 0.02), this.at(F, t + w, eave, 0.02), this.at(F, t + w / 2, peak, 0.02)];
    this.face(pts, wall, F.n);
    const back = (p: THREE.Vector3) => p.clone().addScaledVector(F.n, -depth);
    const L = this.at(F, t - 0.25, eave - 0.2, 0.25), R = this.at(F, t + w + 0.25, eave - 0.2, 0.25), P = this.at(F, t + w / 2, peak + 0.15, 0.25);
    this.quad(L, P, back(P), back(L), roof, F.u.clone().negate().add(UP));
    this.quad(R, P, back(P), back(R), roof, F.u.clone().add(UP));
    if (trim) {
      this.quad(L, P, P.clone().addScaledVector(UP, 0.18), L.clone().addScaledVector(UP, 0.18), trim, F.n);
      this.quad(R, P, P.clone().addScaledVector(UP, 0.18), R.clone().addScaledVector(UP, 0.18), trim, F.n);
    }
  }
  /** iron roof cresting with finials along a line */
  cresting(a: THREE.Vector3, b: THREE.Vector3, h: number, mat = 'iron') {
    const L = a.distanceTo(b), n = Math.max(2, Math.round(L / 0.5));
    const dir = b.clone().sub(a).normalize(), side = v3(-dir.z, 0, dir.x).multiplyScalar(0.02);
    this.quad(a.clone().add(side).setY(a.y + h - 0.06), b.clone().add(side).setY(b.y + h - 0.06), b.clone().add(side).setY(b.y + h), a.clone().add(side).setY(a.y + h), mat, side);
    for (let i = 0; i <= n; i++) {
      const p = a.clone().lerp(b, i / n);
      const tall = i % 4 === 0 ? h * 1.6 : h;
      this.quad(p.clone().add(side).addScaledVector(dir, -0.02), p.clone().add(side).addScaledVector(dir, 0.02), p.clone().add(side).addScaledVector(dir, 0.02).setY(p.y + tall), p.clone().add(side).addScaledVector(dir, -0.02).setY(p.y + tall), mat, side);
    }
  }
  chimney(cx: number, cz: number, w: number, d: number, y0: number, y1: number, mat: string, cap?: string) {
    // with a cap, the shaft stops under the cap so their top faces never share a plane
    this.box({ cx, cz, w, d }, y0, cap ? y1 - 0.25 : y1, mat, cap ? undefined : mat);
    if (cap) this.box({ cx, cz, w: w + 0.2, d: d + 0.2 }, y1 - 0.25, y1, cap, cap);
  }
  finial(x: number, y: number, z: number, h: number, mat: string) { this.cone(x, z, h * 0.12, y, y + h, mat, 6); }

  // ------------------------------------------------------------------ output
  finish(): THREE.Group {
    const g = new THREE.Group();
    for (const [key, b] of this.bufs) {
      if (!b.pos.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nrm, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
      geo.computeBoundingSphere();
      const m = new THREE.Mesh(geo, this.lib.get(key).mat);
      m.castShadow = !key.startsWith('clearGlass:'); m.receiveShadow = true;
      m.name = key;
      g.add(m);
    }
    return g;
  }
}
