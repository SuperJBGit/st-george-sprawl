import { drawFacadeBays } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

const masonry = 'brick:#635d50,#6f6759';
const paleConcrete = 'concrete:#b5a88c';
const darkGlass = 'glass:#384443';
const sash = 'paint:#b0b5b3';
export const extensionLabBaseGlass = 'glass:#293535';

const eastWing = { a: [620.76, 1170.64] as V2, b: [620.50, 1114.73] as V2 };
const courtBase = {
  label: 'Undergraduate wing, lower courtyard glazing and infill',
  a: eastWing.a, b: [620.612, 1138.69] as V2, photos: 3,
};
const southBase = {
  label: 'Undergraduate wing, lower St. George return',
  a: [612.52, 1170.67] as V2, b: eastWing.a, photos: 1,
};
const serviceFlank = {
  label: 'St. George service approach, east block concrete base',
  a: [625.269, 1190.35] as V2, b: [625.248, 1200.40] as V2, photos: 1,
};

export const extensionFacades: NonNullable<BuildingModel['facades']> =
  [courtBase, southBase, serviceFlank];

export const extensionViews: View[] = [
  {
    label: 'Low-wing service approach (Matthew Gerry, Physics gallery)',
    cam: [629.25, 1.28, 1209.18], look: [630.09, 4.78, 1189.51], fov: 52.82,
    imageSize: [2016, 1512],
    ref: 'https://www.physics.utoronto.ca/media/images/Matthew_Gerry.original.jpg',
  },
  {
    label: 'Undergraduate wing service walk at eye height',
    cam: [624.26, 1.65, 1169.5], look: [621.25, 2.83, 1152.0], fov: 74,
    imageSize: [1200, 800],
  },
  {
    label: 'Undergraduate wing lower corner from the St. George approach',
    cam: [626.5, 1.65, 1175.6], look: [618.9, 2.9, 1167.8], fov: 72,
    imageSize: [1200, 800],
  },
];

function lowerFrame(k: Kit, wall: { a: V2; b: V2 }, out: V2, depth: number): Frame {
  const frame = k.edge(...wall.a, ...wall.b, out);
  return { ...frame, o: k.at(frame, 0, 0, depth) };
}

function lowerLight(k: Kit, wall: Frame, t: number, width: number) {
  // Align the jamb with the existing lower transom and keep the glass behind
  // the projecting concrete grid. The lower glass has only one crossbar.
  k.boxF(wall, t + 0.032, 0.23, width - 0.064, 1.74, 0.042, 0.057, darkGlass);
  for (const x of [t, t + width / 2 - 0.016, t + width - 0.034]) {
    k.boxF(wall, x, 0.22, 0.034, 1.77, 0.060, 0.089, sash);
  }
  for (const y of [0.22, 1.08, 1.96]) {
    k.boxF(wall, t + 0.036, y, width - 0.072, 0.032, 0.061, 0.083, sash);
  }
}

export function buildMcLennanWingExtension(k: Kit): void {
  const east = lowerFrame(k, eastWing, [1, 0], 0.24);
  const pitch = east.len / 7;
  drawFacadeBays(k, [{ ...courtBase, out: [1, 0], bays: 4, firstCenter: pitch / 2, pitch, sills: [0.22] }],
    (_, center) => {
      const left = center - pitch / 2 + 0.43;
      const right = center + pitch / 2 - 0.43;
      lowerLight(k, east, left, 0.98);
      lowerLight(k, east, right - 0.91, 0.91);
      k.boxF(east, left + 1.04, 0.055, right - left - 2.02, 0.13, 0.018, 0.06, paleConcrete);
    });
  const south = lowerFrame(k, southBase, [0, 1], 0.26);
  k.boxF(south, 0.44, 0.055, south.len - 2.18, 0.13, 0.02, 0.06, paleConcrete);

  const service = lowerFrame(k, serviceFlank, [1, 0], 0.46);
  // The photographed bare masonry meets a proud concrete cap. Retain the
  // building body and avoid inferring the service space behind the lower edge.
  k.boxF(service, 0, 0.47, service.len, 0.13, 0.132, 0.245, paleConcrete);
  k.boxF(service, 0, 0.60, service.len, 0.10, 0.004, 0.130, masonry);
}
