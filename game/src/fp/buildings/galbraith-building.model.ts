import { facadeInscription } from '../kit/facadeInscription';
import { bay, ceiling, courtHeight, courtPoint, first, levels, northCheek, pierLine, rear, southCheek, tread } from '../galbraithCourt';
import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';

// City ring 854, its north step, and the contiguous south wall on part 856.
// Distances are game metres. Reference IDs and survey limits are in the model log.
const BRICK = 'brick:#c3ab88,#bdab92';
const INFILL = 'brick:#67584c,#716458';
const STONE = 'concrete:#ddd0b8';
const SILL = 'paint:#c9bcaa';
const METAL = 'paint:#706f67';
const SPANDREL = 'paint:#353637';
const SHADOW = 'paint:#3d3b38';
// Glass under a canopy transmits a dark interior. The kit's exposed-glass shader
// reflects the sky even in this recess, so use matte values for these backlit panes.
const RECESSED = ['paint:#69716b', 'paint:#555e58', 'paint:#737872'];
const PAVING = 'paint:#b7b2aa';
const GLASS = ['glass:#737d80', 'glass:#647175', 'glass:#7c8180'];
const SV = '../map-pipeline/reference/photos/galbraith-building/';
const EARTH = (lat: number, lon: number, alt: number, dist: number, heading: number, tilt: number) => ({ lat, lon, alt, dist, fov: 35, heading, tilt });

export default {
  name: 'Galbraith Building',
  overlay: true,
  facades: [
    { label: 'W face (St George St)', a: [726.43, 1284.2], b: [727.13, 1344.23], photos: 6 },
    { label: 'North inner entrance cheek', a: courtPoint(northCheek,pierLine), b: courtPoint(northCheek,rear), photos: 2 },
    { label: 'South inner entrance cheek', a: courtPoint(southCheek,pierLine), b: courtPoint(southCheek,rear), photos: 2 },
    { label: 'N face (Galbraith Rd lane)', a: [799.1, 1277.97], b: [741.43, 1278.53], photos: 3 },
    { label: 'N return (stair glazing)', a: [741.5, 1284.06], b: [726.43, 1284.2], photos: 2 },
    { label: 'W return (service door)', a: [741.43, 1278.53], b: [741.5, 1284.06], photos: 2 },
    { label: 'S face (lane by Cumberland House)', a: [727.13, 1344.23], b: [780.88, 1343.68], photos: 1 },
  ],
  views: [
    { label: 'SV W Apr 2014 (leafless) h74 p17', lat: 43.6597503, lon: -79.3966878, heading: 74.34, pitch: 17.09, fov: 75, eye: 2.5, ref: SV + 'st_2014-04_h74_p17_1.jpg' },
    { label: 'SV W Aug 2026 h73 p32', lat: 43.6597556, lon: -79.3966486, heading: 73, pitch: 32, fov: 75, eye: 2.5, ref: SV + 'st_2026-08_h73_p32_1.jpg' },
    { label: 'SV N Oct 2020 h164 p25', lat: 43.6603458, lon: -79.3960036, heading: 164, pitch: 25, fov: 75, eye: 2.5, ref: SV + 'st_2020-10_h164_p25_1.jpg' },
    { label: 'SV S Aug 2025 h342 p25', lat: 43.6594372, lon: -79.3957294, heading: 342, pitch: 25, fov: 75, eye: 2.5, ref: SV + 'st_2025-08_h342_p25_1.jpg' },
    { label: 'Earth from W', earth: EARTH(43.659959, -79.395968, 121.7, 155, 73, 72), ref: SV + 'earth/pane_from-W_h73_t72.jpg' },
    { label: 'Earth from N', earth: EARTH(43.659959, -79.395968, 121.7, 230, 162, 65), ref: SV + 'earth/pane_from-N_h162_t65.jpg' },
    { label: 'Earth from S', earth: EARTH(43.659959, -79.395968, 121.7, 330, 355, 58), ref: SV + 'earth/pane_from-S_h355_t58.jpg' },
    { label: 'Earth from NW', earth: EARTH(43.66005989, -79.39628271, 131.28104103, 125.1585614, 134.99912731, 57.9986666), ref: SV + 'earth/pane_from-NW_h134.999_t57.9987.jpg' },
    { label: 'St George entrance', cam: [703.7, 1.85, 1313.9], look: [725.8, 8.7, 1312.8], fov: 81 },
    { label: 'Northwest corner, Sutherland 5770384438', cam: [693.65, 1.73, 1264.47], look: [740.54, 9.43, 1301.11], fov: 55.98, ref: SV + 'web/northwest-2011.jpg' },
    { label: 'Galbraith Road infill', cam: [772.2, 2, 1267.85], look: [769, 10.1, 1278.25], fov: 78 },
    { label: 'Cumberland House lane', cam: [767.8, 1.8, 1363.5], look: [767.6, 9.1, 1343.8], fov: 71 },
    { label: 'Ozimek frontal, west forecourt', cam: [698.145,1.917,1312.745], look: [717.929,4.847,1312.635], fov: 66.64, imageSize: [1500,1001] },
    { label: 'Ozimek close oblique, north cheek', cam: [713.946,1.624,1316.307], look: [731.356,.855,1306.494], fov: 69.48, imageSize: [1500,1004] },
    { label: 'St George sidewalk', cam: [710,1.70,1312.3], look: [725.35,3.8,1312.3], fov: 80, imageSize: [1280,850] },
    { label: 'Inside arcade, south cheek and rear screen', cam: [728.4,2.56,1310.3], look: [732,2.95,1319], fov: 83, imageSize: [1280,850] },
  ],
  build(k) {
    // The City shell remains behind the innermost glass. Give the strip windows actual
    // masonry reveals and carry the entry columns to the ground in front of the door screen.
    function panel(f: Frame, a: number, b: number, lo: number, hi: number, depth: number, mat: string) {
      k.quad(k.at(f, a, lo, depth), k.at(f, b, lo, depth), k.at(f, b, hi, depth), k.at(f, a, hi, depth), mat, f.n);
    }
    function solid(f: Frame, a: number, b: number, lo: number, hi: number, back: number, front: number, mat: string) {
      k.boxF(f, a, lo, b - a, hi - lo, back, front, mat);
    }
    function sash(f: Frame, a: number, b: number, lo: number, hi: number, depth: number, tone: number, panes = GLASS) {
      panel(f, a, b, lo, hi, depth, panes[tone % panes.length]);
      const bar = 0.045;
      for (const x of [a, b - bar]) panel(f, x, x + bar, lo, hi, depth + 0.027, METAL);
      for (const y of [lo, lo + (hi - lo) * 0.18, hi - bar]) {
        panel(f, a + bar, b - bar, y, y + bar, depth + 0.027, METAL);
      }
    }
    function court(f:Frame) {
      const up=f.n.clone().set(0,1,0), down=up.clone().negate();
      const at=(s:number,h:number,d:number)=>k.at(f,s,h,d);
      const granite='paint:#514f4c', bronze='paint:#8b8174';
      const floor=courtHeight(5);
      function flat(a:number,b:number,d:number,e:number,h:number,mat:string,under=false) {
        k.quad(at(a,h,d),at(b,h,d),at(b,h,e),at(a,h,e),mat,under?down:up);
      }
      function side(s:number,d:number,e:number,lo:number,hi:number,positive:boolean,mat:string) {
        k.quad(at(s,lo,d),at(s,hi,d),at(s,hi,e),at(s,lo,e),mat,positive?f.u:f.u.clone().negate());
      }
      // Only the exposed height difference has a granite face at a shared edge.
      for(const [r,row] of levels.entries()) for(const [c,level] of row.entries()) {
        const a=first+c*bay,b=a+bay,d=pierLine+r*tread,e=d+tread,h=courtHeight(level);
        flat(a,b,d,e,h,PAVING);
        // Broad cut pavers with narrow joints, aligned to each terrace.
        for(let j=1;j<4;j++){
          const seam=a+(b-a)*j/4;
          flat(seam-.007,seam+.007,d,e,h+.004,'paint:#918c85');
        }
        const left=courtHeight(row[c-1]??-0.3),right=courtHeight(row[c+1]??-0.3);
        const outer=courtHeight(levels[r+1]?.[c]??-0.3);
        if(left<h) side(a,d,e,left,h,false,granite);
        if(right<h) side(b,d,e,right,h,true,granite);
        if(outer<h) panel(f,a,b,outer,h,e,granite);
      }
      flat(first,first+4*bay,rear,pierLine,floor,PAVING);
      flat(northCheek,southCheek,rear,1.32,ceiling,STONE,true);
      for(const [s,inward] of [[northCheek,true],[southCheek,false]] as const)
        side(s,rear,.22,floor,ceiling,inward,'stucco:#d1bf9f');
      // Kit boxes omit the hidden rear face. These three freestanding piers expose it.
      for(let i=1;i<=3;i++){
        const c=first+i*bay;
        k.quad(at(c-.285,floor,.22),at(c+.285,floor,.22),at(c+.285,ceiling,.22),at(c-.285,ceiling,.22),STONE,f.n.clone().negate());
      }
      facadeInscription(k,f,'GALBRAITH BUILDING',first+2*bay,3.17,.14,rear+.09,SILL,.17);
      for(let i=0;i<4;i++){
        const a=i===0?northCheek:first+i*bay, b=i===3?southCheek:first+(i+1)*bay;
        const mid=(a+b)/2;
        flat(mid-.085,mid+.085,rear+.1,1.24,ceiling-.035,SILL,true);
        flat(mid+.48,mid+.76,-1.85,-1.52,ceiling-.052,SHADOW,true);
        const doors=i===1||i===2, sill=doors?floor:floor+.48;
        panel(f,a,b,floor,ceiling,rear,SHADOW);
        if(!doors) solid(f,a,b,floor,sill,rear+.01,rear+.48,granite);
        panel(f,a,b,3.06,3.44,rear+.055,SPANDREL);
        for(let j=0;j<4;j++){
          const l=a+j*(b-a)/4,r=l+(b-a)/4;
          panel(f,l+.034,r-.034,sill+.055,3.05,rear+.04,['paint:#817567','paint:#6f695f','paint:#746b60'][(i+j)%3]);
          panel(f,l+.034,r-.034,3.46,ceiling-.05,rear+.04,['glass:#64574a','glass:#534a43','glass:#584f45'][(i+j)%3]);
          panel(f,l,l+.035,sill,ceiling-.02,rear+.07,bronze);
          if(doors && (j===1 || j===2)){
            panel(f,l+.04,r-.04,1.76,1.94,rear+.08,SPANDREL);
            panel(f,l+.04,r-.04,floor+.045,floor+.22,rear+.075,METAL);
            const x=j===1?r-.15:l+.11;
            solid(f,x,x+.035,1.65,2.15,rear+.075,rear+.15,SILL);
          }
        }
      }
    }
    const top = 19.52, halfPier = 0.285;
    // A structural bay goes from pier to pier. The two narrow sashes each hug
    // their nearest pier, leaving one uninterrupted masonry field at the centre.
    function framedWall(f: Frame, bays: number, rows: number[], face: 'west' | 'north' | 'south') {
      const pitch = (f.len - 2 * halfPier) / bays;
      const head = (i: number) => halfPier + i * pitch;
      const nose = face === 'west' ? 1.48 : 0.96;
      if (face === 'west') court(f);
      for (let i = 0; i <= bays; i++) {
        const p = head(i);
        solid(f, p - halfPier, p + halfPier, face === 'west' && i >= 4 && i <= 8 ? courtHeight(5) : 0.035, top, 0.22, nose, STONE);
      }
      for (let i = 0; i < bays; i++) {
        const a = head(i) + halfPier, b = head(i + 1) - halfPier;
        const entry = face === 'west' && i >= 4 && i < 8;
        const strip = face === 'north' ? 0.86 : 0.92;
        const base = rows[0];
        const curtain = face === 'north' ? 0.37 : 0.43;
        if (entry) {
          // Fascia panels between the projecting piers.
          panel(f,a,b,ceiling,rows[1],nose-.16,SHADOW);
          for(let j=0;j<3;j++) panel(f,a+j*(b-a)/3+.015,a+(j+1)*(b-a)/3-.015,ceiling+.018,rows[1]-.03,nose-.13,SPANDREL);
        } else if (face === 'north') {
          solid(f, a, b, 0.035, 1.38, 0.24, 0.56, INFILL);
          solid(f, a + strip, b - strip, 1.38, base, 0.25, 0.72, BRICK);
          for (const [j, x] of [a, b - strip].entries()) {
            panel(f, x, x + strip, 1.38, base, curtain, INFILL);
            // Lower service openings on the inherited lane elevation. Its dark
            // infill remains continuous wherever the strip was bricked up.
            if (j === 0) for (const y of [3.55, 8.1]) sash(f, x + 0.055, x + strip - 0.055, y, y + 1.45, curtain + 0.04, i);
          }
        } else {
          solid(f, a, b, 0.04, 0.43, 0.23, 0.66, STONE);
          const glassHead = base - (face === 'south' ? 0.40 : 0.12);
          solid(f, a, b, glassHead, base, 0.27, nose - 0.16, SHADOW);
          const shoulder = face === 'west' && (i===2 || i===3 || i===8 || i===9);
          const lights = shoulder ? 4 : 3;
          for (let j = 0; j < lights; j++) {
            const module = (b - a) / lights;
            sash(f, a + j * module, a + (j + 1) * module, 0.43, glassHead, 0.29, i + j, RECESSED);
            if(shoulder) panel(f,a+j*module,a+j*module+.065,.43,glassHead,.37,SILL);
          }
        }
        for (let row = entry ? 1 : 0; row < rows.length; row++) {
          const lo = rows[row], hi = rows[row + 1] ?? top;
          solid(f, a, b, lo, lo + 0.17, 0.21, nose - 0.13, SILL);
          solid(f, a + strip, b - strip, lo + 0.17, hi, 0.26, face === 'west' ? 1.01 : 0.73, BRICK);
          for (const [j, x] of [a, b - strip].entries()) {
            const paneLo = lo + 0.17 + (hi - lo) * 0.17, paneHi = hi - (hi - lo) * 0.19;
            panel(f, x, x + strip, lo + 0.17, paneLo, curtain + 0.04, SPANDREL);
            sash(f, x, x + strip, paneLo, paneHi, curtain, 2 * i + row * (i % 2 + 1) + j);
            panel(f, x, x + strip, paneHi, hi, curtain + 0.04, SPANDREL);
            // Three individual sash units visible above the west entrance (2011).
            if (face === 'west' && ((i === 7 && j === 0 && row >= 2) || (i === 7 && j === 1 && row === 3))) {
              solid(f, x + 0.08, x + strip - 0.08, paneLo + 0.07, paneLo + 0.42, curtain, nose + 0.08, SILL);
              for (let slat = 0; slat < 4; slat++) {
                const y = paneLo + 0.105 + slat * 0.07;
                panel(f, x + 0.13, x + strip - 0.13, y, y + 0.030, nose + 0.095, METAL);
              }
            }
          }
        }
      }
      solid(f, 0, f.len, top + 0.015, top + 0.22, 0.12, nose + 0.035, SILL);
    }

    const west = k.edge(726.43, 1284.2, 727.13, 1344.23, [-1, 0]);
    const north = k.edge(799.1, 1277.97, 741.43, 1278.53, [0, -1]);
    const south = k.edge(727.13, 1344.23, 780.88, 1343.68, [0, 1]);
    framedWall(west, 13, [1.63, 6.50, 10.85, 15.18], 'west');
    framedWall(north, 13, [10.7, 14.5], 'north');
    framedWall(south, 13, [3.7, 7.8, 11.65, 15.4], 'south');

    // The northwest corner turns twice. Sutherland's oblique shows a broad
    // brick wall, a tall mullioned stair strip, then a roller door on the short step.
    const ret = k.edge(741.5, 1284.06, 726.43, 1284.2, [0, -1]);
    solid(ret, 0.79, 1.03, 0.045, top - 0.12, 0.25, 0.80, STONE);
    const stairEnd = 3.15;
    panel(ret, 1.03, stairEnd, 0.045, top - 0.12, 0.35, GLASS[1]);
    for (const t of [1.74, 2.44]) panel(ret, t, t + 0.075, 0.08, top - 0.12, 0.405, METAL);
    for (const y of [2.45, 5.55, 8.80, 11.97, 15.07, 18.20]) {
      panel(ret, 1.03, stairEnd, y, y + 0.12, 0.445, METAL);
    }
    solid(ret, stairEnd, ret.len - 0.14, 0.045, top - 0.12, 0.24, 0.72, BRICK);
    panel(ret, 6.02, 6.63, 10.24, 11.81, 0.75, SHADOW);
    for (let y = 10.30; y < 11.79; y += 0.16) panel(ret, 6.05, 6.60, y, y + 0.055, 0.78, METAL);
    panel(ret, ret.len - 0.14, ret.len + 0.70, 0.045, top - 0.12, 0.35, SPANDREL);
    for (const y of [2.6, 7.45, 11.8, 16.1]) sash(ret, ret.len - 0.14, ret.len + 0.70, y, y + 2.55, 0.40, 1);
    solid(ret, ret.len + 0.70, ret.len + 1.41, 0.045, top - 0.12, -0.005, 0.83, STONE);
    solid(ret, 0, ret.len + 1.41, top - 0.12, top + 0.21, 0.15, 0.86, SILL);

    const loading = k.edge(741.43, 1278.53, 741.5, 1284.06, [-1, 0]);
    solid(loading, 0, loading.len, 3.76, top - 0.09, 0.22, 0.73, BRICK);
    solid(loading, 0, 0.57, 0.045, 3.76, 0.22, 0.81, STONE);
    solid(loading, loading.len - 0.65, loading.len, 0.045, 3.76, 0.22, 0.77, BRICK);
    panel(loading, 0.57, loading.len - 0.65, 0.045, 3.76, 0.35, METAL);
    for (let y = 0.63; y < 3.76; y += 0.53) panel(loading, 0.57, loading.len - 0.65, y, y + 0.035, 0.38, SHADOW);
    solid(loading, 0, loading.len, top - 0.09, top + 0.20, 0.24, 0.86, SILL);
  },
} satisfies BuildingModel;
