import { drawFacadeBays, type FacadeRun } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';
import { BRICK, DRESSED, EAVE, FACE, SILL, STONE, TRIM, closeReveal, glazing, plane, rect, wallbergPlinth } from './wallberg-building-facade';

// The 1950 Page & Steele first-floor plan identifies the openings in the City 866
// ring. Sethi shows the replacement sash, while the Alumni Gates oblique anchors
// the first two road-facing bays. The proposed roof stays out of this work.
const collegeEast: FacadeRun = {
  label: 'College Street · east range to King’s College Road',
  a: [837.54, 1423.13], b: [869.91, 1423.13], out: [0, 1],
  bays: 6, firstCenter: 3.07, pitch: 3.9, sills: [2.24, 6.43, 10.88],
};
const kingsCollege: FacadeRun = {
  label: 'King’s College Road · east elevation',
  a: [869.93, 1423.21], b: [869.97, 1403.74], out: [1, 0],
  bays: 3, firstCenter: 4.12, pitch: 5.50, sills: [2.24, 6.43, 10.88],
};
const pavilionReturns: { label: string; a: V2; b: V2 }[] = [
  { label: 'College Street · 200 pavilion east return', a: [771.21, 1425.22], b: [771.21, 1423.38] },
  { label: 'College Street · 184 pavilion east return', a: [837.55, 1424.99], b: [837.54, 1423.13] },
];

export const wallbergEastFacades: NonNullable<BuildingModel['facades']> = [
  ...pavilionReturns.map(run => ({ ...run, photos: 2 })),
  { label: collegeEast.label, a: collegeEast.a, b: collegeEast.b, photos: 3 },
  { label: kingsCollege.label, a: kingsCollege.a, b: kingsCollege.b, photos: 2 },
];

export const wallbergEastViews: View[] = [
  {
    label: 'Muskan Sethi · College southeast, 2018',
    cam: [880.215, 1.697, 1456.140], look: [865.522, 5.231, 1443.039], fov: 67.165,
    imageSize: [800, 533],
    ref: 'https://exhibits.library.utoronto.ca/files/fullsize/dda8baa40a4dd52181bd1619bb4cdb5a.jpg',
  },
  {
    label: 'University of Toronto Archives · southeast, circa 1949',
    cam: [888.040, .744, 1454.596], look: [872.048, 3.756, 1442.969], fov: 52.890,
    imageSize: [800, 514],
    ref: 'https://exhibits.library.utoronto.ca/files/fullsize/851e235ba68ba754ca7648f7ee2a1049.jpg',
  },
  {
    label: '松林 Ｌ · Alumni Gates and Wallberg’s east wall',
    cam: [894.968, 1.485, 1437.926], look: [884.858, 2.054, 1420.679], fov: 105.134,
    imageSize: [960, 640],
    ref: 'map-pipeline/reference/photos/wallberg-building/songlin-alumni-gates.jpg',
  },
];

const EAST_GLASS = 'paint:#3d5053';
const DARK_SASH = 'paint:#252d2c';
const REVEAL_HEAD = 'paint:#747063';

function cornerWindow(k: Kit, f: Frame, c: number, y: number, width: number, height: number) {
  const left = c - width / 2;
  const lip = .57, glass = .35;
  const inner = rect(left, y, width, height);
  const outer = rect(left - .13, y - .13, width + .26, height + .26);
  plane(k, f, outer, lip, TRIM, [inner]);
  closeReveal(k, f, inner, inner, lip, glass, DRESSED, REVEAL_HEAD);
  closeReveal(k, f, outer, outer, lip, FACE, TRIM, TRIM, 'trim');
  glazing(k, f, c, y, width, height, glass - .05, EAST_GLASS);
  k.boxF(f, left + .075, y + height * .50 - .075, width - .15, .15, .398, .435, DARK_SASH);
  k.boxF(f, left - .19, y - .145, width + .38, .118, .35, .685, SILL);
  k.boxF(f, left - .13, y - .027, width + .26, .045, .37, .62, TRIM);
}

function eastRange(k: Kit, run: FacadeRun, roadSide: boolean) {
  const f = k.edge(...run.a, ...run.b, run.out);
  const openings: V2[][] = [];
  const basement: number[] = [];
  const corner = { ...run, bays: 1, firstCenter: 28.05 };
  drawFacadeBays(k, roadSide ? [run] : [run, corner], (_f, c, y, col, row) => {
    const continuous = roadSide ? col === 0 : c === corner.firstCenter;
    const deepHead = continuous || (roadSide && col === 1 && row === 2);
    const width = continuous ? 2.53 : 2.43;
    const height = row === 0 ? 2.88 : 2.63;
    if (row === 0) basement.push(c);

    if (continuous && row < 2) {
      if (row === 0) {
        const bottom = 1.16;
        const top = run.sills[1] + 2.78;
        const left = c - width / 2 - .14;
        openings.push(rect(left, bottom, width + .28, top - bottom));
        const windows = [rect(c - width / 2, y, width, height),
          rect(c - width / 2, run.sills[1], width, 2.63)];
        plane(k, f, rect(left, bottom, width + .28, top - bottom), .427, DRESSED, windows);
        for (const x of [left, left + width + .20]) {
          k.boxF(f, x, bottom, .08, top - bottom, .42, .57, TRIM);
        }
      }
      cornerWindow(k, f, c, y, width, height);
      return;
    }

    const bottom = row === 0 && !roadSide ? 1.16 : y - .13;
    const left = c - width / 2 - .13;
    openings.push(rect(left, bottom, width + .26, y + height + .13 - bottom));
    if (bottom < y - .13) {
      k.boxF(f, left + .05, bottom, width + .16, y - bottom - .13, .40, .50, DRESSED);
      for (const x of [left, left + width + .18]) {
        k.boxF(f, x, bottom, .08, y - bottom - .15, .45, .57, TRIM);
      }
    }
    if (deepHead) cornerWindow(k, f, c, y, width, height);
    else glazing(k, f, c, y, width, height, FACE - .14, EAST_GLASS, TRIM);
  });

  const start = roadSide ? -.44 : -.06;
  const end = roadSide ? f.len - .03 : f.len + .53;
  plane(k, f, rect(start, 1.10, end - start, EAVE - 1.22), FACE, BRICK, openings);
  wallbergPlinth(k, f, basement, start, end - .04);

  const capStart = roadSide ? -.16 : start;
  const capEnd = roadSide ? end : f.len + .70;
  k.boxF(f, capStart, EAVE - .12, capEnd - capStart, .12, .31, .70, SILL);
  k.boxF(f, capStart, EAVE, capEnd - capStart, .075, .35, .65, TRIM);
}

export function buildWallbergEast(k: Kit) {
  eastRange(k, collegeEast, false);
  eastRange(k, kingsCollege, true);
  for (const [index, run] of pavilionReturns.entries()) {
    const f = k.edge(...run.a, ...run.b, [1, 0]);
    const start = index === 0 ? -.57 : -.46;
    const end = f.len - .045;
    const depth = index === 0 ? .51 : .34;
    plane(k, f, rect(start, 1.10, end - start, EAVE - 1.22), depth, BRICK);
    k.boxF(f, start + .045, .035, end - start - .09, 1.05, .16, depth + .035, STONE);
    if (index === 1) {
      // Bridge the slight skew between City part 866 and the checked straight 184 face.
      const outer = k.at(f, start, 1.10, depth);
      const checked = k.at(f, start, 1.10, 0).set(837.54, 1.10, 1425.47);
      k.quad(checked, outer, outer.clone().setY(15.18), checked.clone().setY(15.18), BRICK);
    }
  }
}
