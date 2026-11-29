import type { Frame, Kit, V2, WinOpts } from './kit';

export interface FacadeRun {
  label: string;
  a: V2;
  b: V2;
  out: V2;
  bays: number;
  sills: number[];
  pitch?: number;
  firstCenter?: number;
  // Zero-based row and bay indices. Reserve doors, end bays or occluded intervals.
  omit?: { row: number; bays: number[] }[];
}

export interface WindowPattern { width: number; height: number; options: WinOpts }

/** Build once in wall-local metres, then repeat only over the supplied measured runs. */
export function drawFacadeBays(k: Kit, runs: FacadeRun[],
  bay: (wall: Frame, center: number, sill: number, column: number, row: number) => void) {
  for (const run of runs) {
    const wall = k.edge(...run.a, ...run.b, run.out);
    const pitch = run.pitch ?? wall.len / run.bays;
    const first = run.firstCenter ?? (wall.len - (run.bays - 1) * pitch) / 2;
    const last = first + (run.bays - 1) * pitch;
    if (!Number.isSafeInteger(run.bays) || run.bays < 1 || !Number.isFinite(pitch) || pitch <= 0 ||
        !Number.isFinite(wall.len) || wall.len <= 0 || !Number.isFinite(first) || first < 0 || last > wall.len || !run.sills.length ||
        !run.sills.every(Number.isFinite) || !run.out.every(Number.isFinite) ||
        Math.abs(wall.u.z * run.out[0] - wall.u.x * run.out[1]) < 1e-6) {
      throw Error('Invalid measured bay layout for ' + run.label);
    }
    for (const cut of run.omit ?? []) {
      if (!Number.isInteger(cut.row) || cut.row < 0 || cut.row >= run.sills.length ||
          cut.bays.some(col => !Number.isInteger(col) || col < 0 || col >= run.bays)) {
        throw Error('Invalid omitted bay in ' + run.label);
      }
    }
    run.sills.forEach((sill, row) => {
      const omitted = new Set(run.omit?.filter(cut => cut.row === row).flatMap(cut => cut.bays));
      for (let col = 0; col < run.bays; col++) {
        if (!omitted.has(col)) bay(wall, first + col * pitch, sill, col, row);
      }
    });
  }
}

export function drawWindowFacades(k: Kit, pattern: WindowPattern, runs: FacadeRun[]) {
  if (!(Number.isFinite(pattern.width) && pattern.width > 0 && Number.isFinite(pattern.height) && pattern.height > 0))
    throw Error('Window pattern dimensions must be positive metres');
  drawFacadeBays(k, runs, (wall, center, sill) => {
    const x = center - pattern.width / 2;
    if (x < -.001 || x + pattern.width > wall.len + .001) throw Error('Window extends past the measured wall');
    k.window(wall, x, sill, pattern.width, pattern.height, pattern.options);
  });
}
