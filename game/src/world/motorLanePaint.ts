import data from './motorLanePaint.data.json';
import { registerHarbordPocket } from './spadinaHarbordPocket';
import { bboxOf, type Road } from './types';

export interface MotorLaneWay {
  street: string;
  wayId: number;
  /** Baked road axis in OSM order, clipped to the playable extent. X/Z metres. */
  axis: number[];
  deckWidth: number;
  forward: number;
  backward: number;
  tags: Partial<Record<string, string>>;
  features: { kind: 'centre' | 'divider' | 'turn-arrow'; pattern?: 'solid'; runs: number[][] }[];
}

export const motorLaneWays = (data.ways as MotorLaneWay[]).map(registerHarbordPocket);
/** Each open run is one continuous stroke (individual dashes included).
 * Turn-arrow runs are closed filled outlines. The map and deck use these same cuts. */
function wayFeatures(way: MotorLaneWay) {
  return way.features.map(({ kind, runs, pattern }) => ({
    street: way.street, wayId: way.wayId, kind, runs,
    options: {
      colour: kind === 'centre' ? 'yellow' : 'white',
      width: kind === 'turn-arrow' ? 0 : 0.10,
      pattern: pattern ?? (kind === 'centre' ? 'solid' : kind === 'divider' ? 'dashed' : 'filled'),
      deckWidth: way.deckWidth, forward: way.forward, backward: way.backward, tags: way.tags,
    },
  }));
}

// Key the fallback by the full current axis and width. A stale or reordered road
// record cannot silently claim a different way's paint.
const roadKey = (name: string | undefined, width: number, p: number[]) => [name, width, ...p].join('|');
const byAxis = new Map(motorLaneWays.map(w => [roadKey(w.street, w.deckWidth, w.axis), wayFeatures(w)]));
export const motorLaneFeatures = [...byAxis.values()].flat();
const bounds = new WeakMap(motorLaneFeatures.flatMap(f => f.runs.map(run => [run, bboxOf(run, .1)] as const)));
export const hasMotorLanePaint = (r: Road) => byAxis.has(roadKey(r.n, r.w, r.p));
export type MotorLaneFeature = (typeof motorLaneFeatures)[number];
export function activeMotorLanes(roads: Road[]) {
  return roads.flatMap(r => byAxis.get(roadKey(r.n, r.w, r.p)) ?? []);
}

export function paintMotorLanes(ctx: CanvasRenderingContext2D, features: MotorLaneFeature[], x: number, z: number, w: number, h: number) {
  for (const { kind, options, runs } of features) {
    ctx.fillStyle = ctx.strokeStyle = kind === 'centre' ? '#e9b83a' : '#e1e0d4';
    ctx.lineWidth = options.width || 0.1;
    ctx.beginPath();
    for (const p of runs) {
      const [west, north, east, south] = bounds.get(p)!;
      if (east < x || south < z || west > x+w || north > z+h) continue;
      ctx.moveTo(p[0],p[1]);
      for (let i=2; i<p.length; i+=2) ctx.lineTo(p[i],p[i+1]);
      if (kind === 'turn-arrow') ctx.closePath();
    }
    if (kind === 'turn-arrow') ctx.fill(); else ctx.stroke();
  }
}
