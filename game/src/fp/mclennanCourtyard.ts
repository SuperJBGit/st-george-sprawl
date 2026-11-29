import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bboxOf, pointInRing, type World } from '../world/types';
import { leafTexture } from './graphics';

type Segment = { x: number; z: number; dx: number; dz: number; lengthSq: number; halfWidth: number };
type Plant = { x: number; y: number; z: number; radius: number; height: number; angle: number; colour: number };
type Planting = { outline: number[]; style: 'hedge' | 'grass' | 'perennial'; height: number };

function ellipse(x: number, z: number, rx: number, rz: number, rotation = 0) {
  const ring: number[] = [];
  const c = Math.cos(rotation), s = Math.sin(rotation);
  for (let i = 0; i < 20; i++) {
    const angle = i * 2 * Math.PI / 20;
    const u = rx * Math.cos(angle), v = rz * Math.sin(angle);
    ring.push(x + u * c - v * s, z + u * s + v * c);
  }
  return ring;
}

// Game metres registered to the 2024 City orthophoto and the upright ground
// controls in view 7. Summer heights and the outer growth of clumps are estimates.
const planting: Planting[] = [
  {
    style: 'hedge', height: 1.68,
    outline: [
      625.70,1115.20, 628.20,1115.80, 629.00,1120.20, 628.85,1130.70,
      628.65,1136.20, 628.67,1142.40, 628.43,1150.65, 628.53,1158.95,
      628.77,1162.72, 629.08,1166.64, 629.65,1169.33, 629.12,1171.16,
      625.58,1171.38, 625.52,1164.12, 625.54,1155.38, 625.58,1147.15,
      625.70,1138.10, 625.74,1128.50, 625.78,1120.12,
    ],
  },
  {
    style: 'perennial', height: .67,
    outline: [
      628.53,1135.48, 629.64,1134.91, 630.77,1136.02, 630.67,1139.70,
      630.43,1143.69, 631.53,1144.61, 632.16,1146.12, 632.13,1147.81,
      631.56,1148.79, 630.66,1148.93, 630.62,1153.14, 630.96,1157.98,
      630.39,1159.06, 629.16,1158.69, 628.93,1155.44, 628.91,1151.09,
      628.73,1146.64, 628.40,1142.77, 628.33,1139.08,
    ],
  },
  { style: 'grass', height: .67, outline: ellipse(631.56, 1165.13, 1.37, 4.67, -.06) },
  { style: 'grass', height: .64, outline: ellipse(637.93, 1159.11, 1.45, 2.12, -.16) },
  { style: 'perennial', height: .57, outline: ellipse(634.07, 1135.14, 1.27, 1.37, .12) },
  { style: 'perennial', height: .52, outline: ellipse(637.10, 1134.22, .82, 4.28, .03) },
  { style: 'perennial', height: .52, outline: ellipse(630.95, 1128.41, 1.70, 1.73, -.21) },
  { style: 'perennial', height: .45, outline: ellipse(632.71, 1119.98, .84, 2.34, .04) },
  { style: 'perennial', height: .42, outline: ellipse(636.70, 1122.40, 1.73, 1.69, -.16) },
];

function segment(ax: number, az: number, bx: number, bz: number, halfWidth: number): Segment {
  const dx = bx - ax, dz = bz - az;
  return { x: ax, z: az, dx, dz, lengthSq: dx * dx + dz * dz, halfWidth };
}

function pathSegments(points: number[], halfWidth: number, closed = false) {
  const edges: Segment[] = [];
  for (let i = 0; i < points.length - (closed ? 0 : 2); i += 2) {
    const j = (i + 2) % points.length;
    const edge = segment(points[i], points[i + 1], points[j], points[j + 1], halfWidth);
    if (edge.lengthSq > 0) edges.push(edge);
  }
  return edges;
}

function clears(x: number, z: number, radius: number, edges: Segment[]) {
  return edges.every(edge => {
    const tx = x - edge.x, tz = z - edge.z;
    const t = THREE.MathUtils.clamp((tx * edge.dx + tz * edge.dz) / edge.lengthSq, 0, 1);
    return (tx - t * edge.dx) ** 2 + (tz - t * edge.dz) ** 2 >= (radius + edge.halfWidth) ** 2;
  });
}

function randomSource(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function leafSpray() {
  const planes = Array.from({ length: 4 }, (_, i) => {
    const plane = new THREE.PlaneGeometry(1.78, 1.42);
    plane.rotateX(i % 2 ? -.34 : .38);
    plane.rotateY(i * Math.PI / 4);
    return plane;
  });
  const merged = mergeGeometries(planes)!;
  planes.forEach(plane => plane.dispose());
  return merged;
}

// Model the blades as curved, tapered ribbons, with no extra alpha texture.
function grassTuft() {
  const positions: number[] = [], colours: number[] = [];
  const random = randomSource(123);
  for (let i = 0; i < 13; i++) {
    const angle = i * 2.399963, dx = Math.cos(angle), dz = Math.sin(angle);
    const height = (i % 3 === 0 ? .46 : .72) + .32 * random();
    const width = .040 + .053 * random();
    const base = .07 + .17 * random(), spread = .85 + .38 * random();
    const droop = .14 + .36 * random();
    const at = (u: number, w: number) => {
      const outward = base + spread * u * (.38 + .62 * u);
      const lift = height * Math.sin(u * (Math.PI / 2 + droop * 1.83));
      return [dx * outward - dz * w, lift, dz * outward + dx * w];
    };
    const a = at(0, -width), b = at(0, width);
    const c = at(.36, -.89 * width), d = at(.36, .89 * width);
    const e = at(.69, -.61 * width), f = at(.69, .61 * width);
    const g = at(1, 0);
    positions.push(...a, ...b, ...c, ...b, ...d, ...c, ...c, ...d, ...e,
      ...d, ...f, ...e, ...e, ...f, ...g);
    for (const shade of [.37, .39, .65, .39, .70, .65, .65, .70, .96, .70, .97, .96, .96, .97, 1.12]) {
      colours.push(shade, shade, shade);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function addGrassSoil(group: THREE.Group, accepts: (x: number, z: number, radius: number) => boolean) {
  const positions: number[] = [], colours: number[] = [];
  const brown = new THREE.Color(0x493e29), turf = new THREE.Color(0x50532d);
  for (const bed of planting.filter(plant => plant.style === 'grass')) {
    const [a, b, c, d] = bboxOf(bed.outline);
    const x = (a + c) / 2, z = (b + d) / 2;
    if (!accepts(x, z, .13)) continue;
    const rim = Array.from({ length: bed.outline.length / 2 }, (_, index) => {
      const dx = bed.outline[index * 2] - x, dz = bed.outline[index * 2 + 1] - z;
      let inside = 0, outside = 1;
      for (let n = 0; n < 12; n++) {
        const t = (inside + outside) / 2;
        if (accepts(x + t * dx, z + t * dz, .13)) inside = t;
        else outside = t;
      }
      return [inside * dx, inside * dz];
    });
    function vertex([dx, dz]: number[], fraction: number, y: number, colour: THREE.Color) {
      positions.push(x + dx * fraction, y, z + dz * fraction);
      colours.push(colour.r, colour.g, colour.b);
    }
    for (let i = 0; i < rim.length; i++) {
      const left = rim[i], right = rim[(i + 1) % rim.length];
      vertex(left, 0, .078, brown);
      vertex(right, .85, .031, brown);
      vertex(left, .85, .031, brown);
      vertex(left, .85, .031, brown);
      vertex(right, .85, .031, brown);
      vertex(right, 1, .014, turf);
      vertex(left, .85, .031, brown);
      vertex(right, 1, .014, turf);
      vertex(left, 1, .014, turf);
    }
  }
  if (!positions.length) return;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.computeVertexNormals();
  const soil = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  soil.name = 'Foreground bed soil and turf edges';
  soil.receiveShadow = true;
  group.add(soil);
}

function addPlants(group: THREE.Group, name: string, plants: Plant[],
  geometry: THREE.BufferGeometry, material: THREE.Material, shadows = false) {
  if (!plants.length) {
    geometry.dispose();
    material.dispose();
    return;
  }
  const mesh = new THREE.InstancedMesh(geometry, material, plants.length);
  const transform = new THREE.Object3D();
  const colour = new THREE.Color();
  plants.forEach((plant, index) => {
    transform.position.set(plant.x, plant.y, plant.z);
    transform.rotation.y = plant.angle;
    transform.scale.set(plant.radius, plant.height, plant.radius);
    transform.updateMatrix();
    mesh.setMatrixAt(index, transform.matrix);
    mesh.setColorAt(index, colour.setHex(plant.colour));
  });
  mesh.name = name;
  mesh.castShadow = shadows;
  mesh.receiveShadow = true;
  mesh.computeBoundingBox();
  mesh.computeBoundingSphere();
  group.add(mesh);
  return mesh;
}

export function buildMcLennanCourtyard(world: World): THREE.Group {
  const group = new THREE.Group();
  group.name = 'McLennan courtyard landscaping';
  const lawn = world.greens.find(green => pointInRing(green.r[0], 634, 1150));
  if (!lawn) return group;

  const walks = world.paths.flatMap(path => {
    const [minX, minZ, maxX, maxZ] = bboxOf(path.p, path.w / 2);
    return maxX < 624 || minX > 641 || maxZ < 1111 || minZ > 1174
      ? [] : pathSegments(path.p, path.w / 2);
  });
  const hardEdges = [...walks, ...lawn.r.flatMap(ring => pathSegments(ring, 0, true))];
  const isLawn = (x: number, z: number) => pointInRing(lawn.r[0], x, z) &&
    !lawn.r.slice(1).some(ring => pointInRing(ring, x, z));

  const random = randomSource(73211);
  const pick = (palette: number[]) => palette[Math.floor(random() * palette.length)];
  const hedgeColours = [0x9eb478, 0x91a670, 0xc1ce9b, 0xb9cc85, 0xb7c692];
  const leafColours = [0xb9cc8b, 0xa3ba86, 0xd2d9a0, 0x8dac83, 0xbccc8d];
  const grassColours = [0x5e813d, 0x75964c, 0x92ad62, 0x4a732d, 0xa7bc74];
  const bloomColours = [0xd89d3d, 0xf0bf4e, 0xcc7155, 0xc9849c, 0xdbaeb5, 0xe1d5b6];
  const sprays: Plant[] = [], tufts: Plant[] = [], flowers: Plant[] = [];
  const accepts = (x: number, z: number, radius: number) => isLawn(x, z) && clears(x, z, radius, hardEdges);

  for (const bed of planting) {
    const [minX, minZ, maxX, maxZ] = bboxOf(bed.outline);
    const hedge = bed.style === 'hedge', grass = bed.style === 'grass';
    const step = hedge ? .91 : grass ? .345 : .49;
    for (let z = minZ + step * .4; z < maxZ; z += step) {
      for (let x = minX + step * .4; x < maxX; x += step) {
        const px = x + (random() - .5) * step * .82, pz = z + (random() - .5) * step * .82;
        const radius = step * (.57 + random() * .32);
        if (!pointInRing(bed.outline, px, pz) ||
            !accepts(px, pz, radius * (hedge ? 1 : 1.51) + .14)) continue;
        const height = bed.height * (.78 + .30 * random()), angle = random() * Math.PI * 2;
        const place = { x: px, z: pz, radius, height, angle };
        if (hedge) {
          for (const [side, level] of [[-.40, .37], [.13, .29], [.39, .47], [-.29, .64], [.29, .74], [-.05, .87]]) {
            const x = px + radius * side, z = pz + Math.sin(angle + level * 8) * radius * .32;
            const reach = radius * (1.05 + random() * .31);
            if (!accepts(x, z, reach + .14)) continue;
            sprays.push({ ...place, x, z, y: height * level, radius: reach,
              height: height * .47, angle: angle + level * 6, colour: pick(hedgeColours) });
          }
        } else {
          const mound = grass ? .031 + .022 * random() : .018;
          tufts.push({ ...place, y: mound, colour: pick(grassColours) });
          if (!grass && random() < .76) {
            sprays.push({ ...place, y: height * .48, height: height * .69, colour: pick(leafColours) });
          }
          if (!grass && random() < .64) {
            for (let n = 0; n < 3; n++) {
              const offset = (random() - .5) * radius;
              const size = .023 + random() * .047;
              flowers.push({ x: px + offset, y: height * (.75 + .35 * random()), z: pz - offset,
                radius: size, height: size * .51, angle, colour: pick(bloomColours) });
            }
          }
        }
      }
    }
  }

  addGrassSoil(group, accepts);
  const map = leafTexture();
  const leaves = addPlants(group, 'Hedge and perennial leaf sprays', sprays, leafSpray(),
    new THREE.MeshStandardMaterial({ map, alphaTest: .4, side: THREE.DoubleSide, roughness: 1 }), true);
  if (leaves) leaves.customDepthMaterial = new THREE.MeshDepthMaterial({
    map, alphaTest: .4, depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide,
  });
  addPlants(group, 'Grass and perennial tufts', tufts, grassTuft(),
    new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, vertexColors: true }));
  addPlants(group, 'Summer flower heads', flowers, new THREE.CircleGeometry(1, 6).rotateX(-Math.PI / 3),
    new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }));
  return group;
}

