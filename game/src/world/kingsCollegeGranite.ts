// Original material study of MVVA's multicolour granite. Course direction, unit sizes
// and mix of stones are illustrative. The geometry comes separately from the OSM bake.
export const GRANITE_METRES = 3.84;
let tile: HTMLCanvasElement | undefined;

export function graniteTile(): HTMLCanvasElement {
  if (tile) return tile;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const pixels = ctx.createImageData(size, size);
  const palette = [
    [183, 178, 169], [169, 164, 157], [193, 182, 164], [159, 151, 146],
    [175, 159, 150], [149, 150, 149], [183, 174, 166], [163, 163, 158],
  ];
  let seed = 4212296;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  // A 0.48 x 0.24 m running bond. Wrap the staggered end units across the texture seam.
  const slabs = Array.from({ length: 16 * 8 }, () => palette[Math.floor(random() * palette.length)]);
  for (let y = 0; y < size; y++) {
    const row = Math.floor(y / 32);
    for (let x = 0; x < size; x++) {
      const u = (x + (row % 2) * 32) % size;
      const stone = slabs[row * 8 + Math.floor(u / 64)];
      const grain = (random() - 0.5) * 13;
      const crystal = random();
      const fleck = crystal < 0.045 ? -22 : crystal > 0.96 ? 18 : 0;
      const joint = u % 64 === 0 || y % 32 === 0;
      const bevel = u % 64 === 1 || y % 32 === 1;
      const i = (y * size + x) * 4;
      for (let c = 0; c < 3; c++) {
        pixels.data[i + c] = joint ? 109 + grain : stone[c] + grain + fleck + (bevel ? 5 : 0);
      }
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  tile = canvas;
  return canvas;
}
