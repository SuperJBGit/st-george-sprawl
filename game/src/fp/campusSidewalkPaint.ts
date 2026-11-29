import paint from './campusSidewalkPaint.data.json';

const paths: Record<string, number[][]> = paint.paths;
const tiles = paint.tiles as [number, number, number[][], number[][]][];

function appendRings(path: Path2D, rings: number[][]) {
  for (const ring of rings) {
    path.moveTo(ring[0], ring[1]);
    for (let i = 2; i < ring.length; i += 2) path.lineTo(ring[i], ring[i + 1]);
    path.closePath();
  }
}

export function sidewalkPathRuns(p: number[]) {
  const key = [p[0], p[1], p[p.length - 2], p[p.length - 1]].map(v => Math.round(v * 10));
  return paths[[...key, p.length].join(',')];
}

export function sidewalkGroundPaint(x: number, z: number, w: number, h: number) {
  const curbClip = new Path2D(), overview = new Path2D();
  curbClip.rect(x - 1, z - 1, w + 2, h + 2);
  for (const [tx, tz, clear, inside] of tiles) {
    if (tx >= x + w || tz >= z + h || tx + 425 <= x || tz + 425 <= z) continue;
    appendRings(curbClip, clear);
    appendRings(overview, inside);
  }
  return { curbClip, overview };
}
