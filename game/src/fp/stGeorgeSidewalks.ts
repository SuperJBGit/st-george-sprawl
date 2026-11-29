import * as THREE from 'three';
import { sidewalkZones } from './stGeorgeSidewalks.data';

// Six metres of fine broomed concrete. Four transverse sawcuts repeat with a
// slightly wider filled joint every sixth metre. Locations are a finish estimate.
function slabTexture() {
  const width = 128, height = 1024;
  const pixels = new Uint8Array(width * height * 4);
  let seed = 87319;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed >>> 24) / 255 - .5;
  }
  for (let y = 0; y < height; y++) {
    const t = y % 256;
    const distance = Math.min(t, 256 - t);
    const seal = y < 128 || y >= height - 128;
    const joint = distance < (seal ? 2 : 1) ? -51 : distance < 3 ? -16 : distance === 3 ? 6 : 0;
    const broom = 3 * noise() + [1, -1, 2, 0][Math.floor(y / 256)];
    for (let x = 0; x < width; x++) {
      const v = broom + joint + 12 * noise();
      const i = 4 * (y * width + x);
      pixels[i] = 191 + v; pixels[i+1] = 183 + v; pixels[i+2] = 171 + v; pixels[i+3] = 255;
    }
  }
  const texture = new THREE.DataTexture(pixels, width, height);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/** Single opaque surface with the mapped planting openings. Edge tones share
 * vertices within each finish, an atlas and a draw call with the main slabs. */
export function stGeorgeSidewalks() {
  const positions: number[] = [], colours: number[] = [], uv: number[] = [], indices: number[] = [];
  const finishes = [0xffffff, 0xf4f1ed, 0xf7f4f0, 0xbfbab5].map(c => new THREE.Color(c));
  sidewalkZones.forEach(({ xz, tri }, zone) => {
    const first = positions.length / 3;
    const tint = finishes[zone];
    for (let i = 0; i < xz.length; i += 2) {
      const x = xz[i], z = xz[i+1];
      positions.push(x, .014, z);
      colours.push(tint.r, tint.g, tint.b);
      // Local metre axes along the frontage, continuous through the edge finishes.
      uv.push((x - 700 - .014 * (z - 1279)) / .80, (z - 1279 + .014 * (x - 700) + .37) / 6);
    }
    for (const i of tri) indices.push(first + i);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const surface = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({
    map: slabTexture(), vertexColors: true, roughness: .96,
  }));
  surface.name = 'St. George Street sidewalks at Bahen and Galbraith';
  surface.receiveShadow = true;
  return surface;
}

