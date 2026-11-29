import { LIGHT } from '../constants';
import { activeMotorLanes, hasMotorLanePaint, paintMotorLanes } from './motorLanePaint';
import { GRANITE_METRES, graniteTile } from './kingsCollegeGranite';
import { parkWalkColours } from './parkWalkMaterial';
import * as P from './palette';
import type { BStyle } from './palette';
import { bboxOf, type BBox, type World } from './types';

const MAJOR = new Set(['primary', 'secondary', 'tertiary', 'primary_link', 'secondary_link']);
const MAX_SHADOW = 34;

/**
 * Paints the static ground layer (grass, paths, roads, markings, tracks, building shadows and
 * footprints) for any rectangle of the world onto a 2D canvas. Buildings themselves are drawn
 * live in 2.5D by BuildingRenderer; here they only leave their footprint and shadow.
 */
export class MapPainter {
  private bbB: BBox[];
  private bbBShadow: BBox[];
  private bbR: BBox[];
  private bbP: BBox[];
  private bbG: BBox[];
  private bbRail: BBox[];
  private bbPaving: BBox[];
  private bbParkWalks: BBox[];
  private shadowCanvas: HTMLCanvasElement | null = null;

  readonly motorLanes;
  private readonly coveredRoads;
  constructor(private world: World, private styles: BStyle[], private motorLanesOnDeck = false) {
    this.motorLanes = activeMotorLanes(world.roads);
    this.coveredRoads = new Set(world.roads.filter(hasMotorLanePaint));
    this.bbB = world.buildings.map((b) => bboxOf(b.r[0]));
    this.bbBShadow = world.buildings.map((b, i) => {
      const bb = this.bbB[i];
      const len = Math.min(b.ht * 0.55, MAX_SHADOW);
      return [bb[0], bb[1], bb[2] + LIGHT.x * len, bb[3] + LIGHT.y * len];
    });
    this.bbR = world.roads.map((r) => bboxOf(r.p, r.w / 2 + 1));
    this.bbP = world.paths.map((p) => bboxOf(p.p, p.w / 2));
    this.bbG = world.greens.map((g) => bboxOf(g.r[0]));
    this.bbPaving = (world.circlePaving ?? []).map(r => bboxOf(r[0]));
    this.bbParkWalks = (world.queensParkWalks ?? []).map(patch => bboxOf(patch.r[0]));
    this.bbRail = world.rails.map((r) => bboxOf(r, 1));
  }

  /** detail=false is the cheap overview style used by the minimap. */
  paint(ctx: CanvasRenderingContext2D, x0: number, y0: number, w: number, h: number, ppm: number, detail: boolean,
        opts: { buildings?: boolean; shadows?: boolean; texturePaving?: boolean; beforePaths?: (ctx: CanvasRenderingContext2D) => void;
          pathRuns?: (points: number[]) => number[][] | undefined; curbClip?: Path2D } = {}) {
    const drawBuildings = opts.buildings ?? true, drawShadows = opts.shadows ?? true;
    const W = this.world;
    const vis = (b: BBox) => b[2] >= x0 && b[0] <= x0 + w && b[3] >= y0 && b[1] <= y0 + h;
    ctx.setTransform(ppm, 0, 0, ppm, -x0 * ppm, -y0 * ppm);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.fillStyle = P.GROUND;
    ctx.fillRect(x0, y0, w, h);

    // grass and sports fields
    W.greens.forEach((g, i) => {
      if (!vis(this.bbG[i])) return;
      ctx.fillStyle = g.k === 'pitch' ? P.PITCH : P.PARK;
      this.ringsPath(ctx, g.r);
      ctx.fill('evenodd');
    });
    opts.beforePaths?.(ctx);

    // sidewalks and footpaths
    ctx.strokeStyle = P.PATH;
    W.paths.forEach((p, i) => {
      if (p.circlePaving || !vis(this.bbP[i])) return;
      ctx.lineWidth = Math.max(p.w, detail ? 0 : 2 / ppm);
      for (const points of opts.pathRuns?.(p.p) ?? [p.p]) {
        this.linePath(ctx, points);
        ctx.stroke();
      }
    });

    W.queensParkWalks?.forEach((patch, i) => {
      if (!vis(this.bbParkWalks[i])) return;
      ctx.fillStyle = parkWalkColours[patch.surface];
      this.ringsPath(ctx, patch.r);
      ctx.fill('evenodd');
    });

    // Opaque stone cuts out the lawn shader under the paving, including coincident footways.
    W.circlePaving?.forEach((rings, i) => {
      if (!vis(this.bbPaving[i])) return;
      ctx.fillStyle = '#aea59b';
      if (detail && ppm >= 6 && opts.texturePaving !== false) {
        const tile = graniteTile();
        const pattern = ctx.createPattern(tile, 'repeat')!;
        pattern.setTransform(new DOMMatrix().scale(GRANITE_METRES / tile.width));
        ctx.fillStyle = pattern;
      }
      this.ringsPath(ctx, rings);
      ctx.fill('evenodd');
    });

    // roads: all curbs first, then all asphalt, so intersections merge cleanly
    const roads = W.roads.map((r, i) => (vis(this.bbR[i]) ? r : null)).filter((r) => r !== null);
    if (detail) {
      ctx.save();
      if (opts.curbClip) ctx.clip(opts.curbClip, 'evenodd');
      ctx.strokeStyle = P.CURB;
      for (const r of roads) { ctx.lineWidth = r.w + 1.4; this.linePath(ctx, r.p); ctx.stroke(); }
      ctx.restore();
    }
    for (const r of roads) {
      ctx.strokeStyle = r.k === 'service' ? P.SERVICE : P.ASPHALT;
      ctx.lineWidth = Math.max(r.w, detail ? 0 : 2.5 / ppm);
      this.linePath(ctx, r.p);
      ctx.stroke();
    }

    if (detail) {
      // lane markings
      ctx.lineCap = 'butt';
      for (const r of roads) {
        if (this.coveredRoads.has(r)) continue;
        const twoWay = !r.o;
        if (MAJOR.has(r.k) && twoWay) {
          ctx.strokeStyle = P.YELLOW_LINE; ctx.lineWidth = 0.22; ctx.setLineDash([]);
          this.offsetLine(ctx, r.p, 0.18); ctx.stroke();
          this.offsetLine(ctx, r.p, -0.18); ctx.stroke();
          const lanes = r.l ?? 0;
          if (lanes >= 4) {
            ctx.strokeStyle = P.WHITE_LINE; ctx.lineWidth = 0.18; ctx.setLineDash([3, 6]);
            const off = r.w / 4;
            this.offsetLine(ctx, r.p, off); ctx.stroke();
            this.offsetLine(ctx, r.p, -off); ctx.stroke();
          }
        } else if (r.o && (r.l ?? 1) >= 2) {
          ctx.strokeStyle = P.WHITE_LINE; ctx.lineWidth = 0.18; ctx.setLineDash([3, 6]);
          this.linePath(ctx, r.p); ctx.stroke();
        } else if (r.k === 'residential' || r.k === 'unclassified') {
          ctx.strokeStyle = 'rgba(233,233,228,0.35)'; ctx.lineWidth = 0.15; ctx.setLineDash([2, 7]);
          this.linePath(ctx, r.p); ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      if (!this.motorLanesOnDeck) paintMotorLanes(ctx, this.motorLanes, x0, y0, w, h);
      // streetcar tracks: two rails per track
      ctx.strokeStyle = P.RAIL; ctx.lineWidth = 0.16;
      W.rails.forEach((rail, i) => {
        if (!vis(this.bbRail[i])) return;
        for (const off of [-0.72, 0.72]) { this.offsetLine(ctx, rail, off); ctx.stroke(); }
      });
      ctx.lineCap = 'round';
    }

    if (detail && drawShadows) {
      // building shadows: sweep each footprint along the light, onto a separate canvas so overlaps don't stack
      const sc =this.getShadowCanvas(ctx.canvas.width, ctx.canvas.height);
      const sx = sc.getContext('2d')!;
      sx.setTransform(1, 0, 0, 1, 0, 0);
      sx.clearRect(0, 0, sc.width, sc.height);
      sx.setTransform(ppm, 0, 0, ppm, -x0 * ppm, -y0 * ppm);
      sx.fillStyle = '#000';
      W.buildings.forEach((b, i) => {
        if (b.s === 0 || !vis(this.bbBShadow[i])) return;
        const len = Math.min(b.ht * 0.55, MAX_SHADOW);
        const steps = Math.max(2, Math.min(14, Math.ceil(len / 1.2)));
        for (let k = 0; k <= steps; k++) {
          const t = (k / steps) * len;
          sx.save(); sx.translate(LIGHT.x * t, LIGHT.y * t);
          this.ringsPath(sx, [b.r[0]]); sx.fill();
          sx.restore();
        }
      });
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 0.27;
      ctx.drawImage(sc, 0, 0);
      ctx.restore();
    }

    // footprints: wall base colour in detail mode (the 2.5D walls cover them), roof colour in the overview
    if (drawBuildings) W.buildings.forEach((b, i) => {
      if (!vis(this.bbB[i])) return;
      const st = this.styles[i];
      ctx.fillStyle = P.css(detail ? P.shade(st.wall, 0.55) : st.roof);
      ctx.globalAlpha = b.s === 0 ? 0.5 : 1;
      this.ringsPath(ctx, b.r);
      ctx.fill('evenodd');
      if (!detail) { ctx.strokeStyle = P.css(st.edge); ctx.lineWidth = 1 / ppm; ctx.stroke(); }
    });
    ctx.globalAlpha = 1;

    // subway stations
    for (const s of W.stations) {
      if (s.x < x0 - 6 || s.x > x0 + w + 6 || s.y < y0 - 6 || s.y > y0 + h + 6) continue;
      ctx.beginPath(); ctx.arc(s.x, s.y, detail ? 2.6 : 9, 0, Math.PI * 2);
      ctx.fillStyle = '#f2c200'; ctx.fill();
      ctx.lineWidth = detail ? 0.4 : 2 / ppm; ctx.strokeStyle = '#222'; ctx.stroke();
    }
  }

  private getShadowCanvas(w: number, h: number) {
    if (!this.shadowCanvas || this.shadowCanvas.width !== w || this.shadowCanvas.height !== h) {
      this.shadowCanvas = document.createElement('canvas');
      this.shadowCanvas.width = w; this.shadowCanvas.height = h;
    }
    return this.shadowCanvas;
  }

  private ringsPath(ctx: CanvasRenderingContext2D, rings: number[][]) {
    ctx.beginPath();
    for (const r of rings) {
      ctx.moveTo(r[0], r[1]);
      for (let i = 2; i < r.length; i += 2) ctx.lineTo(r[i], r[i + 1]);
      ctx.closePath();
    }
  }

  private linePath(ctx: CanvasRenderingContext2D, p: number[]) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  }

  /** Polyline offset sideways by `off` metres (mitre-free approximation, good enough for paint). */
  private offsetLine(ctx: CanvasRenderingContext2D, p: number[], off: number) {
    ctx.beginPath();
    const n = p.length / 2;
    for (let k = 0; k < n; k++) {
      const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1);
      let dx = p[2 * b] - p[2 * a], dy = p[2 * b + 1] - p[2 * a + 1];
      const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
      const x = p[2 * k] - dy * off, y = p[2 * k + 1] + dx * off;
      if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
  }
}
