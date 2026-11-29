import type { Frame, Kit } from './kit';

// Original straight-stroke capitals in façade coordinates, oriented by the wall frame.
const strokes: Record<string,string[]> = {
  W:['06 14 22 30 41 56 64 70 84 96'], A:['00 46 80','22 62'],
  L:['06 00 70'], B:['00 06 55 64 53 03','53 72 61 50 00'],
  E:['76 06 00 70','03 63'], R:['00 06 56 74 53 03','43 80'],
  G:['75 56 26 05 01 20 60 72 73 43'], M:['00 06 43 86 80'],
  O:['20 01 05 26 56 75 71 50 20'], I:['30 36'],
  U:['06 01 20 50 71 76'], D:['00 06 46 75 71 40 00'],
  N:['00 06 80 86'], '1':['14 36 30'], '8':['25 36 56 65 54 34 23 22 31 51 62 63 54 34 25'],
  C:['75 56 26 05 01 20 60 71'], H:['00 06','03 73','70 76'], P:['00 06 56 74 53 03'],
  S:['75 56 26 05 14 63 72 61 20 01'], T:['06 86','46 40'], Y:['06 43 86','43 40'],
  F:['00 06 76','03 63'], '4':['51 56 12 72'],
};
export function facadeInscription(k: Kit, f: Frame, text: string, centre: number, bottom: number,
  height: number, depth: number, material: string, pitch = height * .85, strokeWidth = height * .066) {
  const start = centre - (text.length - .18) * pitch / 2;
  for (const [index,letter] of [...text].entries()) {
    for (const path of strokes[letter] ?? []) {
      const points = path.split(' ').map(code => [start + index*pitch + Number(code[0])*pitch/10,
        bottom + Number(code[1])*height/6]);
      for (let i=1; i<points.length; i++) {
        const [x,y] = points[i-1], [u,v] = points[i], length = Math.hypot(u-x,v-y);
        const dx = (v-y)*strokeWidth/(2*length), dy = (x-u)*strokeWidth/(2*length);
        k.quad(k.at(f,x+dx,y+dy,depth),k.at(f,u+dx,v+dy,depth),
          k.at(f,u-dx,v-dy,depth),k.at(f,x-dx,y-dy,depth),material,f.n);
      }
    }
  }
}
