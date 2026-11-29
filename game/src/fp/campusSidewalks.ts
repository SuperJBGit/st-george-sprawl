import * as THREE from 'three';
import tiles from './campusSidewalks.data.json';

function concreteTexture() {
  // A repeat is three metres across and six along the road. Mipmaps filter the
  // estimated sawcuts at shallow angles. The mapped edge is mesh geometry.
  const size = 256;
  const pixels = new Uint8Array(size * size * 4);
  let seed = 89341;
  for (let y = 0; y < size; y++) {
    const phase = y % 64;
    const joint = phase === 0 ? 34 : phase === 1 ? 9 : 0;
    for (let x = 0; x < size; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const grain = (seed >>> 24) / 28 - 4.5 - joint;
      const i = 4 * (y * size + x);
      pixels[i] = 193 + grain;
      pixels[i + 1] = 186 + grain;
      pixels[i + 2] = 175 + grain;
      pixels[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(pixels, size, size);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function campusSidewalks() {
  const group = new THREE.Group();
  group.name = 'City campus sidewalk polygons';
  const material = new THREE.MeshLambertMaterial({ map: concreteTexture(), vertexColors: true });
  for (const tile of tiles as [number, number, number[], number[]][]) {
    const [x0, z0, vertices, indices] = tile;
    const position = [], normal = [], colour = [], uv = [];
    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i] / 100, z = vertices[i + 1] / 100, finish = vertices[i + 2];
      position.push(x, .014, z);
      normal.push(0, 1, 0);
      const tint = finish % 2 ? .79 : 1;
      colour.push(tint, tint, tint);
      const eastWest = finish >= 2;
      uv.push((eastWest ? z + z0 : x + x0) / 3, (eastWest ? x + x0 : z + z0) / 6);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colour, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(indices);
    geometry.computeBoundingSphere();
    const mesh = new THREE.Mesh(geometry, material);
    const halfTile = 106.25;
    mesh.position.set(-halfTile, 0, -halfTile);
    mesh.receiveShadow = true;
    const lod = new THREE.LOD();
    lod.position.set(x0 + halfTile, 0, z0 + halfTile);
    lod.addLevel(mesh, 0);
    lod.addLevel(new THREE.Object3D(), 385, .08);
    group.add(lod);
  }
  return group;
}
