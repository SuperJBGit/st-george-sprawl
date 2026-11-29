import type { Frame, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const west: V2 = [-1, 0], north: V2 = [0, -1], south: V2 = [0, 1];
const brick = 'brick:#e1cea3,#b9a982', foundation = 'rubble:#8c806a,#9b8e74';
const cream = 'paint:#ddd5bc', sash = 'paint:#f1ede0', shutter = 'paint:#524239';
const green = 'paint:#345f55', slate = 'slate:#586161', zinc = 'paint:#626963';
const glass = 'glass:#525e5a', door = 'paint:#463329', rail = 'paint:#34352e';

const mainWest = { label: 'St. George upper sash and cornice', a: [741.06,1358.49] as V2, b: [741.18,1377.31] as V2, photos: 2 };
const bayNorth = { label: 'St. George bay, north splay', a: [738.49,1358.50] as V2, b: [737.42,1359.85] as V2, photos: 2 };
const bay = { label: 'St. George bay, straight front', a: [736.84,1359.85] as V2, b: [737.06,1364.47] as V2, photos: 2 };
const baySouth = { label: 'St. George bay, south splay', a: [737.66,1364.49] as V2, b: [738.61,1365.34] as V2, photos: 2 };
const entry = { label: 'St. George entrance and steps', a: [738.61,1365.34] as V2, b: [738.66,1370.44] as V2, photos: 2 };
const veranda = { label: 'St. George south veranda', a: [739.61,1370.43] as V2, b: [739.71,1379.54] as V2, photos: 2 };
const verandaEnd = { label: 'South veranda, visible west return', a: [739.71,1379.54] as V2, b: [743.21,1379.51] as V2, photos: 2 };
const mainNorth = { label: 'North shoulder of the street block', a: [741.06,1358.49] as V2, b: [746.90,1358.49] as V2, photos: 1 };
const northPorch = { label: 'St. George north covered porch', a: [738.46,1352.73] as V2, b: [738.49,1358.50] as V2, photos: 2 };

const southWall: V2 = [741.18,1377.31], northWall: V2 = [741.03,1352.72];
const upperRoof = { cx: 749.75, cz: 1367.90, w: 17.28, d: 18.82 };

export default {
  name: 'Cumberland House',
  facades: [mainWest, bayNorth, bay, baySouth, entry, veranda, verandaEnd, mainNorth, northPorch],
  views: [{
    label: 'St. George in winter, Daeva Trạc, 2023',
    ref: '../map-pipeline/reference/photos/cumberland-house/daeva-2023.jpg',
    cam: [707.15,1.56,1369.77], look: [746.93,4.47,1366.77], fov: 57.90, imageSize: [960,720],
  }, {
    label: 'Northwest bay and entry, SimonP',
    ref: '../map-pipeline/reference/photos/cumberland-house/simonp-west.jpg',
    cam: [727.24,3.14,1356.05], look: [759.92,8.78,1378.41], fov: 60.79, imageSize: [960,720],
  }, {
    label: 'West door and south splay, RENEW architect',
    ref: 'https://images.squarespace-cdn.com/content/v1/63b77dc66261ce39e1877ac8/18f3be0b-6af1-4bce-b250-92608f864cd0/Cumberland%2BHouse1.jpg',
    cam: [725.41,1.97,1367.45], look: [764.78,8.98,1368.36], fov: 63.68, imageSize: [680,679],
  }],
  build(k, { parts }) {
    // Plan at 33 St. George. Keep the City rear ring and mean height outside the documented west block.
    const city = parts[0];
    if (!city) throw Error('Missing Cumberland House City footprint');
    const ring: V2[] = [];
    for (let i=0; i<city.r[0].length; i+=2) ring.push([city.r[0][i],city.r[0][i+1]]);
    const lower: V2[] = [
      ...ring.slice(0,3), southWall, [741.13,1370.44], entry.b, entry.a, baySouth.a,
      bay.b, bay.a, bayNorth.b, bayNorth.a, northWall, ...ring.slice(14),
    ];
    const upper: V2[] = [
      ...ring.slice(0,3), southWall, mainWest.a, mainNorth.b, ...ring.slice(15),
    ];
    k.prism(lower,0,0.85,foundation);
    k.prism(lower,0.85,5.04,brick,zinc);
    k.prism(upper,5.04,city.h,brick,zinc);
    k.box(upperRoof,city.h,9.68,brick);
    k.box({ ...upperRoof, w: 17.58, d: 19.12 },9.68,9.84,cream);
    k.mansard(upperRoof,9.84,11.64,12.32,2.05,slate);

    function face(run: { a: V2; b: V2 }, outward = west) { return k.edge(...run.a,...run.b,outward); }
    function flat(f: Frame, x: number, y: number, w: number, h: number, d: number, mat: string) {
      k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
    }
    function cornice(f: Frame, y: number, color: string, depth: number) {
      k.boxF(f,0,y,f.len,0.11,0.02,depth*0.56,cream);
      k.boxF(f,0,y+0.24,f.len,0.12,0.02,depth,cream);
      k.boxF(f,0,y+0.37,f.len,0.17,0.03,depth+0.05,color);
      const n = Math.max(1, Math.round(f.len/0.50));
      for (let i=0; i<n; i++) k.boxF(f,(i+0.5)*f.len/n-0.07,y+0.12,0.14,0.11,0.05,depth*0.85,cream);
    }
    // Brackets drop below the frieze. The bay and doorway have paired supports at their piers.
    function bracket(f: Frame, t: number, y: number, width: number) {
      k.boxF(f,t-width/2,y-0.17,width,0.17,0.07,0.24,cream);
      k.boxF(f,t-width*0.38,y-0.30,width*0.76,0.13,0.06,0.18,cream);
      k.boxF(f,t-width*0.26,y-0.40,width*0.52,0.10,0.05,0.13,cream);
    }
    function window(f: Frame, center: number, y: number, w: number, h: number, panes: [number,number]) {
      k.window(f,center-w/2,y,w,h,{ glass, frame:sash, surround:cream, sw:0.075, sill:'ashlar:#a99b7e', panes });
    }
    const street = face(mainWest);
    cornice(street,9.32,rail,0.43);
    cornice(face(mainNorth,north),9.32,rail,0.42);
    for (const f of [street,face(mainNorth,north)]) {
      const count = Math.round(f.len/0.87);
      for (let i=0; i<count; i++) bracket(f,(i+0.5)*f.len/count,9.32,0.16);
    }
    for (const center of [3.17,6.52,9.62,12.78,16.08]) {
      window(street,center,5.55,1.17,2.50,[3,4]);
      for (const t of [center-1.12,center+0.69]) {
        k.boxF(street,t,5.56,0.43,2.47,0.009,0.056,shutter);
        for (let i=0; i<12; i++) flat(street,t+0.035,5.67+i*0.19,0.36,0.035,0.061,'paint:#66594e');
      }
    }
    k.chimney(744.42,1359.27,1.12,1.12,10.12,13.44,brick,cream);
    k.chimney(746.48,1370.55,1.12,1.22,11.02,14.39,brick,cream);
    k.ngon(746.37,1370.30,0.13,14.39,14.75,'brick:#8a5c46',8);
    k.ngon(744.59,1359.20,0.12,13.44,13.75,'brick:#8a5c46',8);
    // Two shallow arched dormer fronts peeking above the street cornice.
    for (const z of [1363.10,1368.36]) {
      const f = k.edge(742.15,z-0.78,742.15,z+0.78,west);
      k.window(f,0.15,10.12,1.25,0.92,{ shape:'round', glass, surround:cream, sw:0.15, panes:[2,1], frame:sash });
    }

    for (const [run, centers] of [[bayNorth,[0.85]],[bay,[1.41,3.17]],[baySouth,[0.60]]] as const) {
      const f = face(run);
      k.boxF(f,0,1.08,f.len,0.15,0.03,0.18,foundation);
      cornice(f,4.80,green,0.29);
      const straight = centers.length===2;
      for (const center of centers) window(f,center,1.39,straight ? 1.22 : 0.72,2.90,[3,4]);
      for (const t of [0.17,0.43,f.len-0.43,f.len-0.17]) bracket(f,t,4.80,0.15);
    }
    cornice(k.edge(...bayNorth.b,...bay.a,north),4.80,green,0.29);
    cornice(k.edge(...bay.b,...baySouth.a,south),4.80,green,0.29);
    const bayFront = face(bay);
    for (const t of [0.17,4.23]) {
      k.boxF(bayFront,t,1.18,0.20,3.49,0.056,0.21,cream);
      k.boxF(bayFront,t-0.08,4.49,0.36,0.27,0.045,0.28,cream);
    }
    const shaft = k.at(bayFront,2.27,0,0.15);
    k.ngon(shaft.x,shaft.z,0.105,1.46,3.95,'paint:#a19279',12);
    for (const [y,h,w] of [[1.18,0.28,0.34],[3.95,0.12,0.28],[4.07,0.12,0.38]]) {
      k.boxF(bayFront,2.27-w/2,y,w,h,0.03,0.30,cream);
    }
    const entrance = face(entry);
    const center = 2.64;
    cornice(entrance,4.68,green,0.34);
    k.boxF(entrance,0.02,4.58,entrance.len-0.04,0.10,0.025,0.38,cream);
    for (const t of [0.43,0.69,4.32,4.58]) bracket(entrance,t,4.68,0.16);
    k.boxF(entrance,center-0.74,0.87,1.48,2.76,0.03,0.092,door);
    for (const t of [center-0.57,center+0.06]) {
      for (const [y,h] of [[1.14,0.67],[2.05,1.12]]) {
        k.boxF(entrance,t,y,0.50,h,0.094,0.112,'paint:#574334');
      }
    }
    for (const t of [center-0.83,center+0.74]) k.boxF(entrance,t,0.87,0.09,3.20,0.02,0.14,sash);
    window(entrance,center,3.66,1.46,0.42,[1,1]);
    for (const t of [center-1.24,center+1.24]) window(entrance,t,0.96,0.51,3.02,[1,3]);
    for (const t of [0.52,4.38]) k.boxF(entrance,t,0.91,0.26,3.58,0.052,0.22,brick);
    for (let i=0; i<6; i++) {
      const d = i*0.30 + 0.12;
      k.boxF(entrance,center-1.12,0,2.24,(6-i)*0.145,d,d+0.30,'ashlar:#a09580');
    }
    for (const t of [center-1.04,center+1.04]) {
      for (const [d,y] of [[0.23,0.87],[0.90,0.51],[1.76,0.14]]) {
        k.boxF(entrance,t,y,0.045,0.85,d,d+0.05,rail);
      }
      k.quad(k.at(entrance,t,1.73,0.23),k.at(entrance,t,0.99,1.80),
        k.at(entrance,t,0.94,1.80),k.at(entrance,t,1.68,0.23),rail,entrance.u);
    }

    function porch(run: { a: V2; b: V2 }, outward: V2, depth: number, edge: number, roof: string,
      railFrom?: number, turn?: { edge: 'start' | 'end'; inset: number }) {
      const f = face(run,outward);
      const span = f.len;
      const up = k.at(f,0,1).sub(f.o);
      const start = turn?.edge === 'start', end = turn?.edge === 'end';
      const eaveA = start ? -0.19 : 0, eaveB = end ? span+0.19 : span;
      const innerA = start ? turn.inset : 0, innerB = end ? span-turn.inset : span;
      k.quad(k.at(f,eaveA,edge,0.19),k.at(f,eaveB,edge,0.19),
        k.at(f,innerB,edge+0.55,-depth),k.at(f,innerA,edge+0.55,-depth),roof,up);
      k.quad(k.at(f,eaveA,edge-0.11,0.18),k.at(f,eaveB,edge-0.11,0.18),
        k.at(f,innerB,edge-0.11,-depth),k.at(f,innerA,edge-0.11,-depth),cream,up.clone().negate());
      if (railFrom!==undefined) {
        for (let t=Math.max(innerA,eaveA)+0.22; t<Math.min(innerB,eaveB)-0.05; t+=0.49) {
          k.quad(k.at(f,t,edge+0.016,0.19),k.at(f,t+0.023,edge+0.016,0.19),
            k.at(f,t+0.023,edge+0.566,-depth),k.at(f,t,edge+0.566,-depth),cream,up);
        }
      }
      k.boxF(f,eaveA,edge-0.12,eaveB-eaveA,0.12,-0.02,0.19,cream);
      const deck = [k.at(f,0,0),k.at(f,span,0),k.at(f,innerB,0,-depth),k.at(f,innerA,0,-depth)];
      k.prism(deck.map(({ x,z }): V2 => [x,z]),0.52,0.77,foundation,foundation);
      const count = Math.max(1,Math.round(span/2.45));
      for (let i=0; i<=count; i++) {
        const t = 0.14+i*(span-0.28)/count;
        k.boxF(f,t-0.055,0.77,0.11,edge-0.94,-0.12,-0.01,cream);
        k.boxF(f,t-0.13,edge-0.43,0.26,0.17,-0.13,0.02,cream);
        if (railFrom!==undefined) {
          for (const sign of [-1,1]) {
            if ((i===0 && sign<0) || (i===count && sign>0)) continue;
            const x = t+sign*0.06;
            k.quad(k.at(f,x,edge-0.48,0),k.at(f,x+sign*0.15,edge-0.35,0),
              k.at(f,x+sign*0.35,edge-0.16,0),k.at(f,x+sign*0.20,edge-0.16,0),cream,f.n);
          }
        }
      }
      if (railFrom===undefined) return;
      k.boxF(f,railFrom,1.50,span-railFrom,0.06,-0.09,-0.01,cream);
      for (let t=railFrom+0.16; t<span-0.10; t+=0.28) {
        k.boxF(f,t,0.77,0.045,0.73,-0.08,-0.03,cream);
        k.boxF(f,t-0.024,0.97,0.093,0.27,-0.09,-0.022,cream);
      }
    }
    porch(veranda,west,1.64,3.75,zinc,0.14,{ edge:'end', inset:1.88 });
    porch(verandaEnd,south,1.88,3.75,zinc,0.19,{ edge:'start', inset:1.64 });
    const lowerSouth = k.edge(741.17,1370.50,741.18,1377.25,west);
    window(lowerSouth,3.0,0.90,1.45,2.63,[2,4]);
    porch(northPorch,west,2.49,5.09,green);
    window(k.edge(746.90,1353.0,746.90,1358.46,west),3.65,6.07,0.82,1.49,[2,2]);
  },
} satisfies BuildingModel;
