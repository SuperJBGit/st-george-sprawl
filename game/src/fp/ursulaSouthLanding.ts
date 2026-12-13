import * as THREE from 'three';
import { ASPHALT } from '../world/palette';
import type { RoadMeshData } from './roads';

// X, photographed gutter Z, landing depth, reveal, and ramp-head height in metres.
// The outer rows blend into the two open ends of the baked curb.
const rows = [
  [688.746, 1239.88, .30, .004, .029],
  [689.00, 1239.94, 1.87, .015, .089],
  [689.28, 1239.99, 2.56, .004, .095],
  [690.45, 1240.20, 2.44, .004, .095],
  [690.77, 1240.29, 2.40, .006, .097],
  [691.237, 1240.44, 2.26, .024, .103],
  [691.90, 1240.68, 2.08, .073, .113],
  [692.86, 1241.12, 1.70, .084, .113],
  [693.545, 1241.46, .29, .004, .029],
];

// The game road is triangulated through this middle vertex. Keep the existing
// deck, paint and centre-line profile, adding pavement only outside the deck.
function deckEdge(x: number) {
  const a = x <= 691.237 ? [688.746,1239.258] : [691.237,1239.400];
  const b = x <= 691.237 ? [691.237,1239.400] : [693.545,1239.378];
  return THREE.MathUtils.lerp(a[1], b[1], (x-a[0])/(b[0]-a[0]));
}

export function buildUrsulaSouthLanding(roads: THREE.Group, data: RoadMeshData) {
  if (!data.tiles.some(tile => tile.x0 <= 691 && tile.x0+tile.w > 691 &&
      tile.z0 <= 1241 && tile.z0+tile.h > 1241)) return [];
  const positions: number[] = [], colours: number[] = [], indices: number[] = [];
  const gutter = new THREE.Color(ASPHALT);
  const concrete = new THREE.Color(0xc3bbb0);
  const inset = new THREE.Color(0x94766b);
  const bank = rows.map(([x,z,depth,reveal,head],i) => {
    const end = i===0 || i===rows.length-1;
    const toe = end ? .014 : .025;
    const cap = toe+reveal;
    // Vary the width of the first pale strip and coloured inset with the
    // depth available at the garden-side ends. The existing walk is at .014.
    const apron = Math.min(1, depth/1.40);
    return [[x,.025,deckEdge(x)], [x,toe,z], [x,cap,z+.035*apron],
      [x,cap-.001,z+.24*apron], [x,head,z+.88*apron],
      [x,head,z+1.18*apron], [x,.014,z+depth]];
  });
  for (let i=1; i<bank.length; i++) {
    const a=bank[i-1], b=bank[i];
    for (let j=0; j+1<a.length; j++) {
      const darkPad=j===3 && rows[i-1][0]>=689.00 && rows[i][0]<=690.77;
      const colour=j===0 ? gutter : darkPad ? inset : concrete;
      const base=positions.length/3;
      for (const point of [a[j],a[j+1],b[j+1],b[j]]) {
        positions.push(...point);
        colours.push(colour.r,colour.g,colour.b);
      }
      indices.push(base,base+1,base+2,base,base+2,base+3);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97}));
  mesh.name='Ursula Franklin south landing of west crossing';
  mesh.receiveShadow=true;
  roads.add(mesh);
  return [geo];
}
