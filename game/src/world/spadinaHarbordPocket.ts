import type { MotorLaneWay } from './motorLanePaint';

// Southbound Spadina at Glen Morris, traced on Toronto's 2025 8 cm orthophoto.
// The south limit meets the independently reviewed Harbord junction at z=826.5.
const entryDashes = [
  [378.58, 743.67, 378.56, 746.83],
  [378.54, 748.17, 378.50, 751.75],
  [378.50, 753.83, 378.42, 756.92],
  [378.42, 759.92, 378.42, 763.08],
  [378.34, 765.42, 378.33, 768.75],
  [378.33, 772.67, 378.33, 775.83],
  [378.33, 778.33, 378.33, 781.67],
  [378.33, 784.25, 378.33, 787.42],
];
const solidDivider = [378.31, 789.33, 378.30, 806, 378.25, 826.49];

// Original outline in metres. Southbound travel is +Z and the left turn is +X.
function leftArrow(x: number, z: number) {
  const outline = [[0,0],[.32,0],[.32,1.24],[.44,1.46],[.79,1.46],
    [.61,.88],[1.40,1.90],[.62,2.86],[.79,2.23],[.35,2.23],[.08,2.05],[0,1.74],[0,0]];
  return outline.flatMap(([dx,dz]) => [x+dx,z+dz]);
}

export function registerHarbordPocket(way: MotorLaneWay): MotorLaneWay {
  if (way.wayId !== 126713282 || way.street !== 'Spadina Avenue') return way;
  const features = way.features.map(feature => {
    if (feature.kind !== 'divider') return feature;
    // Only replace the median-side generic divider on this approach.
    const retained = feature.runs.filter(([x,z]) => x < 376 || z >= 826.5 || z < 740.6);
    return { ...feature, runs: [...retained, ...entryDashes] };
  });
  return { ...way, features: [...features,
    { kind: 'divider', pattern: 'solid', runs: [solidDivider] },
    { kind: 'turn-arrow', runs: [leftArrow(378.94,766.30), leftArrow(378.89,790.31), leftArrow(378.98,822.15)] },
  ] };
}
