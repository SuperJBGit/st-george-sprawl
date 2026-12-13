import * as THREE from 'three';
import { buildCrossingPaint } from './collegeCrossings';
import { cutParkingGround } from './cutParkingGround';
import type { RoadMeshData } from './roads';

// Baked road-edge vertices bound the mouth and the subtle change in gutter bearing.
const north = [705.814, 1222.803], bend = [705.800, 1225.122], south = [705.705, 1227.602];
function gutterX(z: number) {
  const [a, b] = z <= bend[1] ? [north, bend] : [bend, south];
  return THREE.MathUtils.lerp(a[0], b[0], (z - a[1]) / (b[1] - a[1]));
}

// Z, cap height above datum, paved depth from gutter, height at ramp head.
// The source shows the lowered dark mouth south of the pole. Heights are estimates.
const rows = [
  [north[1], .029, .208, .027],
  [1223.28, .112, 3.48, .113],
  [1224.50, .112, 4.81, .113],
  [bend[1], .105, 4.80, .113],
  [1225.58, .029, 4.80, .109],
  [1226.88, .029, 4.82, .109],
  [1227.30, .047, 4.60, .105],
  [south[1], .029, .208, .027],
];

export function buildUrsulaEastLanding(roads: THREE.Group, data: RoadMeshData) {
  const tile = data.tiles.find(t => t.x0 <= north[0] && north[0] < t.x0 + t.w &&
    t.z0 <= bend[1] && bend[1] < t.z0 + t.h);
  if (!tile) return [];

  const positions: number[] = [], colors: number[] = [], indices: number[] = [];
  const concrete = new THREE.Color(0xbcb6a9), asphalt = new THREE.Color(0x837c76);
  const sections = rows.map(([z, top, depth, head], index) => {
    const x = gutterX(z);
    const end = index === 0 || index === rows.length - 1;
    const crest = Math.min(1.55, depth - .008);
    // End stations meet the existing narrow curb profile. The rear blends into
    // the mapped sidewalk, which is drawn 14 mm above local zero.
    return [[x, .025, z], [x+.024, top-Math.min(.018, (top-.025)*.45), z],
      [x+.046, top, z], [x+.20, top-.002, z], [x+crest, head, z],
      [x+depth, end ? 0 : .014, z]];
  });
  function quad(a: number[], b: number[], c: number[], d: number[], color: THREE.Color) {
    const first = positions.length / 3;
    for (const p of [a,b,c,d]) {
      positions.push(...p);
      colors.push(color.r, color.g, color.b);
    }
    indices.push(first, first+1, first+2, first, first+2, first+3);
  }
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i-1], b = sections[i];
    const darkMouth = rows[i-1][0] >= 1225.58 && rows[i][0] <= 1227.30;
    for (let j = 0; j < a.length-1; j++) {
      quad(a[j], b[j], b[j+1], a[j+1], darkMouth && j < 4 ? asphalt : concrete);
    }
    // Close the exposed garden-side edge between the narrow end and full landing.
    const p = a[a.length-1], q = b[b.length-1];
    quad(p, q, [q[0],0,q[2]], [p[0],0,p[2]], concrete);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  const slab = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96}));
  slab.receiveShadow = true;
  slab.name = 'Ursula Franklin east crossing landing';
  roads.add(slab);

  // Reproject the short missing ends of the two stripes on the original deck.
  // Crossing-local transverse coordinate -3.5 is the edge of the original paint.
  const crossing: [number,number,number,number] = [701.99,1225.13,1.59,14];
  const paint = buildCrossingPaint([crossing], {...data,tiles:[tile]});
  if (paint) {
    const [x,z,heading] = crossing, cs = Math.cos(heading), sn = Math.sin(heading);
    const local = (along: number, transverse: number): [number, number] =>
      [x+along*cs-transverse*sn, z+along*sn+transverse*cs];
    cutParkingGround(paint, [[local(-4,-3.5),local(4,-3.5),local(4,10),local(-4,10)]]);
    paint.name = 'Ursula Franklin east stripe tips';
    roads.add(paint);
  }
  return [geometry];
}
