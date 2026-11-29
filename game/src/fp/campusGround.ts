import * as THREE from 'three';
import { bboxOf, type BBox, type World } from '../world/types';

// Older bakes have only geometry. The Front Campus lawn sits inside the larger park (1558376199).
const parcels: { wayId: number; legacyBounds: BBox; facility?: boolean }[] = [
  { wayId: 6146166, legacyBounds: [814.9, 1064, 956.2, 1213.3] },     // Front Campus lawn
  { wayId: 890559977, legacyBounds: [775.6, 822.6, 919.3, 836.8] },   // north verge
  { wayId: 890559978, legacyBounds: [775.9, 838.7, 791.5, 938.3] },   // west verge
  { wayId: 1567164497, legacyBounds: [804.6, 939.5, 914.7, 951.7] },  // south verge
  { wayId: 1422932041, legacyBounds: [787, 940.5, 802.5, 949.2] },    // SW verge
  { wayId: 890560465, legacyBounds: [789.9, 838.2, 919.6, 938.3], facility: true }, // Back Campus Fields
];

// U of T KPE identifies two synthetic hockey pitches with natural grass outside the facility.
// The bake gives their enclosure and the dividing footway (way 890559985), not turf corners.
// Centre a regulation field on each side of the walk. Runoffs and registration are estimates.
const walkMid = new THREE.Vector2(854.05, 888.1);
const walkAngle = -Math.atan2(1.3, 101.6);
const halfSpacing = 32;
const turfWidth = 59, turfLength = 97.4;

function ringPath(rings: number[][]) {
  const path = new Path2D();
  for (const r of rings) {
    path.moveTo(r[0], r[1]);
    for (let i = 2; i < r.length; i += 2) path.lineTo(r[i], r[i + 1]);
    path.closePath();
  }
  return path;
}

export function campusParcels(world: World) {
  const legacy = !world.greens.some(g => g.wayId !== undefined);
  return world.greens.flatMap(g => {
    if (g.parkLawn) return [{ bounds: bboxOf(g.r[0]), path: ringPath(g.r), facility: false }];
    if (!legacy && g.wayId === undefined) return [];
    const bounds = bboxOf(g.r[0]);
    const parcel = legacy
      ? parcels.find(p => p.legacyBounds.every((v, i) => Math.abs(v - bounds[i]) < 1))
      : parcels.find(p => p.wayId === g.wayId);
    return parcel ? [{ bounds, path: ringPath(g.r), facility: parcel.facility }] : [];
  });
}

/** Tag coverage in the spare alpha channel of the existing opaque ground texture. Each
 * subsequent path/curb/road/crossing paints opaque and thus removes detail under its ink. */
export function paintCampusParcel(ctx: CanvasRenderingContext2D, parcel: ReturnType<typeof campusParcels>[number]) {
  const [x0, z0, x1, z1] = parcel.bounds;
  ctx.save();
  ctx.clip(parcel.path, 'evenodd');
  if (parcel.facility) {
    ctx.fillStyle = '#aaa99e'; // paved apron
    ctx.fillRect(x0, z0, x1 - x0, z1 - z0);
    ctx.save();
    ctx.translate(walkMid.x, walkMid.y);
    ctx.rotate(walkAngle);
    ctx.beginPath();
    for (const offset of [-halfSpacing, halfSpacing]) {
      ctx.rect(offset - turfWidth / 2, -turfLength / 2, turfWidth, turfLength);
    }
    ctx.restore();
    ctx.clip();
  }
  // Clear before replacing so the alpha encodes coverage even where the park was already opaque.
  ctx.clearRect(x0, z0, x1 - x0, z1 - z0);
  ctx.fillStyle = parcel.facility ? 'rgba(70,145,80,0.5)' : 'rgba(122,151,76,0.5)';
  ctx.fillRect(x0, z0, x1 - x0, z1 - z0);
  ctx.restore();
}

/** Original material samples. One RGBA tile packs a lawn tuft, synthetic pile and smooth
 * tonal variation. All three channels are periodic and averaged by the hardware mip chain. */
export function makeGroundGrain() {
  const size = 256;
  let seed = 81741;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pixels = new Uint8Array(size * size * 4);
  const coarse = Array.from({ length: 64 }, () => random());
  const cell = (x: number, y: number) => coarse[(y & 7) * 8 + (x & 7)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = (y * size + x) * 4;
    const cx = x >> 5, cy = y >> 5, fx = smooth((x % 32) / 32), fy = smooth((y % 32) / 32);
    pixels[i] = 83 + random() * 72;
    // Staggered stitch rows and short, densely packed fibres.
    pixels[i + 1] = 79 + random() * 81 + 29 * Math.cos((x + ((y >> 2) & 1)) * Math.PI / 2);
    pixels[i + 2] = 255 * THREE.MathUtils.lerp(THREE.MathUtils.lerp(cell(cx, cy), cell(cx + 1, cy), fx),
      THREE.MathUtils.lerp(cell(cx, cy + 1), cell(cx + 1, cy + 1), fx), fy);
    pixels[i + 3] = 255;
  }
  // Individual pencil strokes are baked once. Wrap both endpoints through the tile edges.
  for (let i = 0; i < 5200; i++) {
    const x = random() * size, y = random() * size;
    const angle = random() * Math.PI * 2, length = 3 + random() * 7;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const shade = 52 + random() * 130;
    for (let j = 0; j < length; j++) {
      const u = Math.floor(x + dx * j) & 255, v = Math.floor(y + dy * j) & 255;
      pixels[(v * size + u) * 4] = shade + 32 * j / length;
    }
  }
  const tex = new THREE.DataTexture(pixels, size, size);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function campusGroundMaterial(map: THREE.Texture, grain: THREE.Texture) {
  const material = new THREE.MeshStandardMaterial({ map, roughness: 0.88 });
  material.name = 'Campus grass and turf';
  material.onBeforeCompile = shader => {
    shader.uniforms.uGroundGrain = { value: grain };
    shader.uniforms.uWalkMid = { value: walkMid };
    shader.uniforms.uAcross = { value: new THREE.Vector2(Math.cos(walkAngle), Math.sin(walkAngle)) };
    shader.uniforms.uHalfSpacing = { value: halfSpacing };
    shader.vertexShader = `
      varying vec2 vGroundMetres;
      uniform vec2 uWalkMid, uAcross;
    ` + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vec2 delta = (modelMatrix * vec4(position, 1.0)).xz - uWalkMid;
      vGroundMetres = vec2(dot(delta, uAcross), dot(delta, vec2(-uAcross.y, uAcross.x)));
    `);
    shader.fragmentShader = `
      varying vec2 vGroundMetres;
      uniform sampler2D uGroundGrain;
      uniform float uHalfSpacing;

      // Pixel coverage of a 75 mm line. Take derivatives before folding coordinates so
      // two pixels straddling a subpixel line cannot cancel its apparent screen width.
      float stripe(float distanceToLine, float pixel) {
        return clamp(0.5 + (0.0375 - abs(distanceToLine)) / pixel, 0.0, min(1.0, 0.075 / pixel));
      }

      // FIH 11-a-side field and equipment specifications, sections 1.1–1.4 (metres).
      float hockeyInk(vec2 p, vec2 pixel) {
        float end = 45.7 - p.y;
        vec2 inside = clamp(0.5 + (vec2(27.5, 45.7) - p) / pixel, 0.0, 1.0);
        float side = stripe(p.x - 27.4625, pixel.x) * inside.y;
        float transverse = max(stripe(end - 0.0375, pixel.y),
                               max(stripe(p.y, pixel.y), stripe(end - 22.8625, pixel.y))) * inside.x;
        vec2 fromPost = vec2(max(p.x - 1.83, 0.0), end);
        float radius = length(fromPost);
        float arcPixel = max(dot(abs(fromPost), pixel) / max(radius, 0.001), 0.001);
        float circle = stripe(radius - 14.5925, arcPixel) * inside.y;
        float spot = length(vec2(p.x, end - 6.475));
        float spotPixel = max(pixel.x, pixel.y);
        float dotInk = clamp(0.5 + (0.075 - spot) / spotPixel, 0.0, min(1.0, 0.15 / spotPixel));
        return max(max(side, transverse), max(circle, dotInk));
      }
    ` + shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      float coverage = clamp(2.0 * (1.0 - diffuseColor.a), 0.0, 1.0);
      diffuseColor.a = 1.0;
      vec2 dx = dFdx(vGroundMetres), dy = dFdy(vGroundMetres);
      if (coverage > 0.001) {
        vec2 p = abs(vec2(abs(vGroundMetres.x) - uHalfSpacing, vGroundMetres.y));
        // The apron and overpainted footways have zero coverage.
        bool turf = p.x < ${(turfWidth / 2 + 0.5).toFixed(1)} && p.y < ${(turfLength / 2 + 0.5).toFixed(1)};
        vec2 fine = textureGrad(uGroundGrain, vGroundMetres / 1.65, dx / 1.65, dy / 1.65).rg - 0.5;
        float broad = textureGrad(uGroundGrain, vGroundMetres / 37.0, dx / 37.0, dy / 37.0).b - 0.5;
        float variation = turf ? fine.g * 0.76 + broad * 0.045 : fine.r * 1.10 + broad * 0.20;
        diffuseColor.rgb *= 1.0 + coverage * variation;
        if (turf) {
          float ink = hockeyInk(p, max(abs(dx) + abs(dy), vec2(0.001)));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.80, 0.72) * (1.0 + fine.g * 0.29), coverage * ink);
        }
      }
    `);
  };
  return material;
}
