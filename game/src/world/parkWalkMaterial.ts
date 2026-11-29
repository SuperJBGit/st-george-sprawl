import type { ParkWalkSurface } from './types';

// Material families follow mapped surface tags. Units, aggregate and colours are visual estimates.
export const parkWalkColours: Record<ParkWalkSurface, string> = {
  asphalt: '#686967', concrete: '#b3afa3', fine_gravel: '#b9a585', paving_stones: '#a89a89',
};
export const parkWalkTileMetres = 3.2;

export function parkWalkTile(surface: ParkWalkSurface): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const ctx = cv.getContext('2d')!;
  ctx.fillStyle = parkWalkColours[surface];
  ctx.fillRect(0, 0, cv.width, cv.height);
  let seed = 1907;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  if (surface === 'paving_stones') {
    // Two-to-one rectangular units. Continue the running bond across both tile seams.
    ctx.fillStyle = '#93897a';
    ctx.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 16; row++) {
      for (let col = 0; col < 8; col++) {
        const v = Math.floor(random() * 15);
        ctx.fillStyle = `rgb(${162 + v} ${151 + v} ${137 + v})`;
        const x = col * 32 + (row % 2) * 16;
        ctx.fillRect(x + 0.7, row * 16 + 0.7, 31, 15);
        if (x + 32 > 256) ctx.fillRect(x - 256 + 0.7, row * 16 + 0.7, 31, 15);
      }
    }
  } else if (surface === 'concrete') {
    ctx.fillStyle = '#939086';
    for (const i of [0,128]) {
      ctx.fillRect(i, 0, 1, 256);
      ctx.fillRect(0, i, 256, 1);
    }
  }
  const data = ctx.getImageData(0, 0, 256, 256);
  const amplitude = surface === 'fine_gravel' ? 34 : surface === 'asphalt' ? 22 : 11;
  for (let i = 0; i < data.data.length; i += 4) {
    const grain = (random() - 0.5) * amplitude;
    data.data[i] += grain;
    data.data[i + 1] += grain;
    data.data[i + 2] += grain;
  }
  ctx.putImageData(data, 0, 0);
  return cv;
}
