import type { Frame, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const east: V2 = [1,0], north: V2 = [0,-1];
const brick = 'brick:#907c67,#7b6c60', piers = 'brick:#958673,#807466';
const inset = 'brick:#685c50,#716252', stone = 'ashlar:#b5a58e';
const darkStone = 'ashlar:#756656', glass = 'glass:#4b5756', darkGlass = 'paint:#53605b', steel = 'paint:#35342f';
const pale = 'paint:#b9b8a6', bronze = 'paint:#54483a', copper = 'paint:#5a9f91';
const blue = 'paint:#304f6e', roof = 'paint:#535454';
const exhibit = 'https://exhibits.library.utoronto.ca/exhibits/show/engineering-buildings/engineering-annex/past-and-present-views';

function wall(label: string, a: V2, b: V2, out: V2, photos=2) { return { label, a, b, out, photos }; }
const eastUpper = wall('King’s College Road upper arches', [810.69,1350.22], [810.72,1361.12], east);
const eastBank = wall('King’s College Road visible industrial window bank', [810.65,1356.53], [810.69,1360.78], east);
const eastButtress = wall('King’s College Road north corner pier', [810.69,1350.22], [810.70,1352.09], east);
const entrance = wall('King’s College Road projecting entrance', [812.34,1352.96], [812.26,1355.61], east);
const entranceNorth = wall('Projecting entrance north splay', [810.70,1352.09], [812.34,1352.96], east);
const northLane = wall('North lane, exposed main range', [810.69,1350.22], [789.25,1350.36], north);
const top = 12.79;
const signs: Record<string,string> = {
  A:'010101111101101', C:'111100100100111', D:'110101101101110', E:'111100110100111',
  G:'111100101101111', I:'111010010010111', K:'101101110101101', L:'100100100100111',
  N:'101111111111101', O:'111101101101111', R:'110101110101101', S:'111100111001111',
  X:'101101010101101', '1':'010110010010111', "'":'010010000000000',
};

export default {
  name: 'Engineering Annex',
  facades: [eastUpper,eastBank,eastButtress,entrance,entranceNorth,northLane],
  views: [{
    label: 'King’s College Road and north lane, B Sutherland, 2011',
    ref: '../map-pipeline/reference/photos/engineering-annex/sutherland-2011.jpg',
    cam: [832.16,1.85,1346.28], look: [793.76,7.62,1355.85], fov: 48.66, imageSize: [1024,765],
  }, {
    label: 'King’s College Road entry, Muskan Sethi, 2018',
    ref: exhibit,
    cam: [830.13,0.98,1347.47], look: [792.61,8.47,1359.14], fov: 34.70, imageSize: [677,800],
  }],
  build(k,{ parts }) {
    const base = parts.find(part => part.h === 10.03);
    const main = parts.find(part => part.h === 10.88);
    if (!base || !main) throw Error('Missing Engineering Annex City parts');
    const ring = (part: typeof base) => {
      const points: V2[] = [];
      for (let i=0; i<part.r[0].length; i+=2) points.push([part.r[0][i],part.r[0][i+1]]);
      return points;
    };
    // The west roof step keeps the baked envelope. The shallow entrance has its own lower coping.
    const lower = ring(base);
    k.prism([...lower.slice(0,5),...lower.slice(8)],0,base.h,brick,roof);
    k.prism(ring(main),base.h,top,brick,roof);
    k.prism([entranceNorth.a,entrance.a,entrance.b,eastBank.a],0,9.12,brick,roof);

    function frame(run: typeof entrance, offset=0.026) {
      const f = k.edge(...run.a,...run.b,run.out);
      f.o.addScaledVector(f.n,offset);
      return f;
    }
    function panel(f: Frame,t: number,y: number,w: number,h: number,d: number, mat: string) {
      k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
    }
    function lintel(f: Frame,t: number,y: number,w: number,depth=0.14) {
      k.boxF(f,t,y,w,0.20,0.015,depth,stone);
    }
    function window(f: Frame,center: number,y: number,w: number,h: number,panes: [number,number],arched=false) {
      const start = center-w/2;
      k.window(f,start,y,w,h,{ shape:arched?'round':'rect', glass:arched?glass:darkGlass, frame:arched?pale:steel,
        surround:arched?stone:inset, sill:stone, sw:arched?0.078:0.12, proj:0.11, panes });
      if (arched) {
        k.boxF(f,start+0.025,y+h-w/2-0.032,w-0.05,0.057,0.077,0.117,pale);
        for (const z of [0.30,0.70]) {
          k.boxF(f,start+z*w-0.023,y+h-w/2,w*0.046,w*0.30,0.074,0.113,pale);
        }
      }
    }
    function roofFrieze(f: Frame,start: number,end: number) {
      k.boxF(f,start,12.58,end-start,0.18,0.025,0.175,piers);
      k.boxF(f,start,12.76,end-start,0.10,0.04,0.205,copper);
      const count = Math.max(1,Math.round((end-start)/0.43));
      const pitch = (end-start)/count;
      for (let i=0; i<count; i++) {
        const t = start+i*pitch;
        const arch = k.outline(t+0.035,11.73,pitch-0.07,0.44,'round');
        k.face(arch.map(([a,y])=>k.at(f,a,y,0.035)),inset,f.n);
        k.boxF(f,t+0.032,12.23,pitch*0.39,0.17,0.044,0.13,piers);
      }
    }
    const upper = frame(eastUpper);
    roofFrieze(upper,-0.026,upper.len);
    for (const y of [8.95,11.38]) lintel(upper,0,y,upper.len,0.11);
    for (const z of [1352.49,1353.81,1355.14,1358.12,1359.51]) {
      window(upper,z-1350.22,9.13,0.82,1.83,[3,3],true);
    }
    for (const t of [0.24,6.31]) {
      k.boxF(upper,t,9.21,0.28,2.64,0.02,0.20,piers);
      lintel(upper,t-0.09,11.80,0.46,0.23);
    }
    const buttress = frame(eastButtress);
    lintel(buttress,-0.026,7.68,buttress.len+0.026);

    const bank = frame(eastBank);
    window(bank,bank.len/2,5.77,3.73,2.01,[7,4]);
    for (const t of [1.59,2.76]) window(bank,t,1.70,0.78,2.64,[2,4]);
    for (const y of [4.72,8.07]) lintel(bank,0,y,bank.len,0.13);

    const door = frame(entrance);
    const splay = frame(entranceNorth);
    for (const f of [door,splay]) {
      k.boxF(f,0,0.02,f.len,0.56,0.015,0.15,darkStone);
      k.boxF(f,0,4.13,f.len,1.23,0.014,0.19,darkStone);
      k.boxF(f,-0.015,5.36,f.len+0.03,0.14,0.017,0.26,copper);
      lintel(f,0,7.92,f.len,0.19);
      k.boxF(f,0,8.96,f.len,0.18,0.015,0.18,copper);
    }
    const center = door.len/2;
    k.boxF(door,0.12,4.22,door.len-0.24,0.18,0.193,0.23,stone);
    for (const t of [0.18,door.len-0.38]) k.boxF(door,t,0.53,0.20,3.69,0.06,0.23,stone);
    k.boxF(door,center-0.69,0.54,1.38,2.56,0.025,0.10,bronze);
    panel(door,center-0.41,1.13,0.82,1.50,0.112,darkGlass);
    k.boxF(door,center-0.68,3.13,1.36,0.66,0.03,0.055,steel);
    panel(door,center-0.61,3.20,1.22,0.51,0.066,darkGlass);
    panel(door,0.30,4.49,door.len-0.60,0.67,0.201,blue);
    for (const [line,y,pitch] of [['ENGINEERING ANNEX',4.93,0.024],["11 KING'S COLLEGE RD",4.62,0.020]] as const) {
      const left = center+(line.length*4-1)*pitch/2;
      for (const [i,letter] of [...line].entries()) {
        const glyph = signs[letter];
        if (!glyph) continue;
        for (const [j,bit] of [...glyph].entries()) {
          if (bit==='1') panel(door,left-(4*i+j%3+1)*pitch,y+(4-Math.floor(j/3))*pitch,pitch,pitch,0.204,pale);
        }
      }
    }
    k.boxF(door,center-0.35,8.13,0.70,1.05,0.023,0.13,darkStone);
    window(door,center,5.59,door.len-0.47,2.13,[6,4]);
    window(splay,splay.len/2,1.39,0.91,2.50,[2,3]);
    window(splay,splay.len/2,5.56,0.99,2.11,[3,4]);
    for (let i=0; i<3; i++) {
      const d=0.10+i*0.29;
      k.boxF(door,0.09,0,door.len-0.18,(3-i)*0.18,d,d+0.29,stone);
    }
    for (const t of [0.27,door.len-0.27]) {
      k.boxF(door,t,0.54,0.045,0.79,0.15,0.20,steel);
      k.boxF(door,t,0.18,0.045,0.71,0.90,0.95,steel);
      k.quad(k.at(door,t,1.29,0.18),k.at(door,t,0.89,0.91),
        k.at(door,t,0.85,0.91),k.at(door,t,1.25,0.18),steel,door.u);
    }

    const lane = frame(northLane);
    roofFrieze(lane,-0.026,lane.len);
    for (const y of [0.68,4.69,8.93]) lintel(lane,-0.026,y,lane.len+0.026,0.11);
    for (const [i,center] of [3.80,9.35,14.87].entries()) {
      window(lane,center,5.26,2.57,2.56,[5,4]);
      window(lane,center,8.99,0.85,1.95,[3,3],true);
      if (i===0) {
        const w=1.79, t=center-w/2;
        panel(lane,t,1.35,w,2.57,0.051,bronze);
        for (let j=0; j<12; j++) k.boxF(lane,t,1.43+j*0.20,w,0.045,0.053,0.128,darkStone);
        lintel(lane,t-0.12,1.17,w+0.24);
      } else {
        window(lane,center,1.42,2.39,2.44,[4,4]);
      }
      k.boxF(lane,center+2.50,0.92,0.33,10.77,0.018,0.18,piers);
    }
  },
} satisfies BuildingModel;
