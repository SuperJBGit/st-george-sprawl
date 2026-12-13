import { Vector3 } from 'three';
import type { V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// The Level 1 plan encloses the old auditorium within the new lobby. City 751
// and the released Lawson ground plan locate opposite edges of this roof strip.
const lobby: V2[] = [[843.36,667.32],[843.35,656.85],[850.35,650.02],[859.98,650.05]];
const auditorium: V2[] = [[845.28,667.80],[845.24,656.00],[850.78,650.23],[859.98,650.289]];
const roofY = 3.88, auditoriumY = 4.38;
const weathering = 'paint:#79776e', roof = 'concrete:#bbb8a8';
const point = ([x,z]: V2, y: number) => new Vector3(x,y,z);

const model: BuildingModel = {
  name: 'George Ignatieff Theatre',
  overlay: true,
  facades: [{
    label: 'Auditorium northwest chamfer above the connected lobby',
    a: auditorium[1], b: auditorium[2], photos: 1
  }],
  views: [
  {
    "label": "Devonshire shared lobby in daylight",
    "ref": "https://images.adsttc.com/media/images/6aad/ee70/8d91/7901/8920/593d/large_jpg/trinity-college-lawson-centre-for-sustainability-mecanoo-plus-rdha_1.jpg?1789783703",
    "cam": [
      813,
      1.65,
      643.6
    ],
    "look": [
      838.7,
      7,
      644.3
    ],
    "fov": 62,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Devonshire shared lobby at dusk",
    "ref": "https://images.adsttc.com/media/images/6aad/ee70/d8c8/8201/89ac/d70a/large_jpg/trinity-college-lawson-centre-for-sustainability-mecanoo-plus-rdha_24.jpg?1789783713",
    "cam": [
      813.7,
      1.65,
      644
    ],
    "look": [
      838.7,
      6.6,
      644
    ],
    "fov": 62,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Level 1 plan | northwest auditorium joint",
    "ref": "https://images.adsttc.com/media/images/6aad/ed93/d8c8/8201/89ac/d700/large_jpg/level-1-4.jpg?1789783489",
    "imageSize": [
      662,
      598
    ],
    "cam": [
      853.95,
      66.4,
      658.295
    ],
    "look": [
      853.95,
      3.88,
      658.29
    ],
    "fov": 31.7
  },
  {
    "label": "Daylight crop | theatre approach and shared lobby bays",
    "ref": "https://images.adsttc.com/media/images/6aad/ee70/8d91/7901/8920/593d/large_jpg/trinity-college-lawson-centre-for-sustainability-mecanoo-plus-rdha_1.jpg?1789783703",
    "cam": [
      813,
      1.65,
      643.6
    ],
    "look": [
      839.3329,
      1.6321,
      652.3267
    ],
    "fov": 30.403,
    "imageSize": [
      965,
      515
    ]
  }
],
  build(k) {
    const strip = [...lobby, ...[...auditorium].reverse()];
    k.face(strip.map(p => point(p,roofY)), roof, new Vector3(0,1,0));
    k.face(strip.map(p => point(p,roofY-.14)), roof, new Vector3(0,-1,0));
    for (const i of [0,3]) {
      const a = lobby[i], b = auditorium[i];
      k.quad(point(a,roofY-.14),point(b,roofY-.14),point(b,roofY),point(a,roofY),weathering);
    }
    // Finish just the half metre of old masonry exposed above the lower lid.
    // The City walls continue below it and around the undocumented east court.
    const outer: V2[] = [[845.20,667.78],[845.16,655.97],[850.75,650.15],[859.98,650.209]];
    for (let i=0; i<outer.length-1; i++) {
      const a=outer[i], b=outer[i+1], f=k.edge(...a,...b);
      k.quad(point(a,roofY),point(b,roofY),point(b,auditoriumY),point(a,auditoriumY),'brick:#8d8577',f.n);
      k.quad(point(a,auditoriumY),point(b,auditoriumY),point(auditorium[i+1],auditoriumY),point(auditorium[i],auditoriumY),weathering,new Vector3(0,1,0));
    }
  }
};
export default model;
