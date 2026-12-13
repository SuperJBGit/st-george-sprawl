import { outsideCrossing, paintBands, paintBoarding } from './stopPaving';
import { bboxOf } from '../world/types';
import { boundaries, symbols } from './collegeCycleways.data';

const runs = boundaries.filter(row => outsideCrossing(row[3])).map(([, , style, points]) => ({ style, points, box: bboxOf(points, .2) }));

/** Paint after MapPainter.paint and before paintCrossings on the 3D ground canvases. */
export function paintCollegeCycleways(ctx: CanvasRenderingContext2D, x0: number, z0: number,
  w: number, h: number, ppm: number) {
  paintBoarding(ctx,x0,z0,w,h,ppm);
  ctx.save();
  ctx.setTransform(ppm, 0, 0, ppm, -x0 * ppm, -z0 * ppm);
  paintBands(ctx,x0,z0,w,h);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#e0dfd3';
  for (const { style, points, box } of runs) {
    if (box[2] < x0 || box[0] > x0+w || box[3] < z0 || box[1] > z0+h) continue;
    ctx.lineWidth = style === 'track' ? .14 : .18;
    ctx.setLineDash(style === 'advisory' ? [1.2, 1.8] : []);
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i+1]);
    ctx.stroke();
  }

  ctx.setLineDash([]);
  ctx.lineWidth = .105;
  ctx.lineCap = 'round';
  for (const [x, z, heading] of symbols) {
    if (x < x0-2 || x > x0+w+2 || z < z0-2 || z > z0+h+2) continue;
    ctx.save();
    ctx.translate(x,z);
    ctx.rotate(heading);
    ctx.beginPath();
    for (const wheel of [-.75,.35]) {
      ctx.moveTo(wheel+.255,.13);
      ctx.arc(wheel,.13,.255,0,Math.PI*2);
    }
    ctx.moveTo(-.75,.13); ctx.lineTo(-.44,-.26); ctx.lineTo(-.20,.13); ctx.closePath();
    ctx.moveTo(-.20,.13); ctx.lineTo(.14,-.20); ctx.lineTo(-.44,-.20);
    ctx.moveTo(.35,.13); ctx.lineTo(.10,-.39); ctx.lineTo(-.04,-.39);
    ctx.moveTo(-.56,-.31); ctx.lineTo(-.34,-.31);
    ctx.moveTo(.92,-.33); ctx.lineTo(1.28,0); ctx.lineTo(.92,.33);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
