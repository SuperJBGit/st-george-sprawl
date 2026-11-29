import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';

const brick = 'brick:#a85d4a,#995341', trim = 'paint:#efeadc';
const slate = 'shingle:#555353', sash = 'glass:#506364';
const west = (k: Kit, x: number, z: number) => k.edge(x,z,x,z+1,[-1,0]);

function windowSash(k: Kit, f: Frame, t: number, y: number, w: number, h: number, cols=1) {
  k.window(f,t,y,w,h,{glass:sash,frame:trim,panes:[cols,2],surround:trim,sw:.105,sill:trim});
}

function curvedBay(k: Kit) {
  const outline: V2[] = [];
  for (let j=0; j<=9; j++) {
    const angle=Math.PI*j/9;
    outline.push([718.52-1.44*Math.sin(angle),909.14-2.20*Math.cos(angle)]);
  }
  k.prism(outline,.03,8.10,brick,slate);
  for (let i=0;i<9;i++) {
    const a=outline[i], b=outline[i+1];
    const f=k.edge(...a,...b,[-(b[1]-a[1]),b[0]-a[0]]);
    for (const [y,h,d] of [[4.04,.35,.18],[7.77,.30,.21],[8.10,.16,.27]]) {
      k.boxF(f,-.015,y,f.len+.03,h,0,d,trim);
    }
    if ([1,4,7].includes(i)) {
      for(const y of [1.22,4.83]) windowSash(k,f,.04,y,f.len-.08,2.35);
    }
  }
}

function house(k: Kit) {
  const front=west(k,720.96,911.43);
  k.boxF(front,.06,.03,5.55,.76,0,2.62,'stone:#908679');
  k.boxF(front,.04,4.04,5.61,.40,0,2.67,trim);
  for (const t of [.11,5.29]) {
    k.boxF(front,t,.79,.23,3.22,2.34,2.59,trim);
    k.boxF(front,t,4.45,.23,2.83,2.34,2.59,trim);
    for(let j=0;j<9;j++) k.boxF(front,t,4.51+j*.112,.13,.063,.10,2.51,trim);
  }
  for(let j=0;j<9;j++) k.boxF(front,.17,4.51+j*.112,5.29,.063,2.52,2.60,trim);
  // SimonP's street photograph shows sky between the upper balcony rafters.
  k.boxF(front, .04, 7.28, 5.61, .23, 2.38, 2.70, trim);
  k.boxF(front, .04, 7.28, 5.61, .23, 0, .19, trim);
  for (let i = 0; i < 7; i++) {
    k.boxF(front, .16 + i * .83, 7.51, .13, .22, 0, 2.69, trim);
  }
  k.boxF(front,1.67,.80,1.55,2.66,0,.13,'wood:#45392f');
  windowSash(k,front,3.76,1.26,1.04,2.11);
  for(let i=0;i<4;i++) k.boxF(front,1.39,.025,2.17,.18*(4-i),2.63+i*.29,2.91+i*.29,'stone:#92877a');
  const gable=k.edge(719.25,905.68,730.26,905.54,[0,-1]);
  k.crossGable(gable,.2,5.12,7.92,10.91,trim,slate,trim,3.9);
  for (const y of [1.27,4.79]) {
    windowSash(k,gable,1.77,y,1.20,2.08);
    windowSash(k,west(k,718.47,905.73),.33,y,.76,2.06);
  }
  for(const y of [4.03,7.82]) k.boxF(gable,.05,y,6.2,.21,0,.14,trim);
  for(const z of [909.25,914.95]){
    const dormer=west(k,(z<911?718.34:720.55),z-1.05);
    k.boxF(dormer,0,8.40,2.1,1.51,-2.45,.02,'siding:#cfcbbf');
    windowSash(k,dormer,.46,8.64,1.18,1.05,2);
    // Shallow segmental pediment in the face of each dormer.
    const points=[k.at(dormer,-.14,9.89,.11)];
    for(let i=0;i<=12;i++) points.push(k.at(dormer,-.14+i*2.38/12,9.96+.53*Math.sin(Math.PI*i/12),.11));
    points.push(k.at(dormer,2.24,9.89,.11)); k.face(points,trim,dormer.n);
  }
  const streetGable=west(k,718.47,905.72);
  k.crossGable(streetGable,-.06,2.18,8.10,9.96,trim,slate,trim,3.1);
  curvedBay(k);
}

// A separate pitched surface for each wing follows its stepped perimeter.
// Project the eaves onto a short ridge; end edges form triangular hips.
function wing(k: Kit, ring: V2[], eave: number, peak: number, lo: number, hi: number, centreZ: number) {
  k.prism(ring,.02,eave,brick,slate);
  const ridge=(x:number)=>new Vector3(Math.min(hi,Math.max(lo,x)),peak,centreZ);
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i], [x2,z2]=ring[(i+1)%ring.length];
    const a=new Vector3(x,eave+.018,z), b=new Vector3(x2,eave+.018,z2);
    const c=ridge(x2), d=ridge(x);
    k.face(c.distanceToSquared(d)<.0001?[a,b,c]:[a,b,c,d],slate,new Vector3(0,1,0));
  }
}

const model: BuildingModel={
  name:'University College Union',overlay:false,
  facades:[
    {label:'St George curved bay and balcony porch',a:[718.46,905.70],b:[721.11,920.77],photos:1},
    {label:'Whitney side gable',a:[718.46,905.70],b:[725.45,905.61],photos:2},
    {label:'Back Campus southern sash group',a:[770.42,914.80],b:[770.53,921.46],photos:1}],
  views:[
    {label:'SimonP St George porch and curved bay',cam:[706.7,1.62,915.4],look:[718.82,5.66,910.35],fov:54,imageSize:[2304,3072],ref:'https://upload.wikimedia.org/wikipedia/commons/0/00/University_College_Union.JPG'},
    {label:'Back Campus across Morrison garden',cam:[800,1.65,947.7],look:[777,6.1,939],fov:76,imageSize:[750,420],ref:'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT546_20050923_MorrisonHallResidence_017.jpg'},
    {label:'Russell winter roofscape from Robarts',cam:[680,41,837],look:[731,21,942],fov:76,imageSize:[1800,1342],ref:'https://upload.wikimedia.org/wikipedia/commons/1/18/Hart_house_uc_backyard_u_of_t.jpg'}],
  build(k,{parts}){
    const raw=parts[0].r[0], p=(i:number):V2=>[raw[2*i],raw[2*i+1]];
    wing(k,[p(12),p(13),p(14),p(15),p(16),p(17),p(18),[735,903.28],p(11)],8.09,12.27,725,729.1,912.5);
    wing(k,[p(0),p(1),p(2),p(3),p(4),p(5),p(6),p(7),p(8),p(9),p(10),[735.035,914.52],[735.095,903.28],p(19),p(20)],7.29,10.64,745.4,762.4,912.30);
    house(k);
    const field=k.edge(...p(5),...p(6),[1,0]);
    // Irregular vine cover on the visible southern field bays. Keep the
    // sash visible and stop where the university photograph crops the wall.
    const vine='paint:#566044';
    for(let i=0;i<26;i++){
      const t=10.24+i*.29, bottom=3.47+.59*Math.sin(i*1.32)+.35*Math.sin(i*.68);
      const nextBottom=3.47+.59*Math.sin((i+1)*1.32)+.35*Math.sin((i+1)*.68);
      k.quad(k.at(field,t,bottom,.024),k.at(field,t+.29,nextBottom,.024),
        k.at(field,t+.29,7.25,.024),k.at(field,t,7.25,.024),vine,field.n);
    }
    for(const t of [11.7,15.90]){
      windowSash(k,field,t,4.57,.89,1.66,2);
      windowSash(k,field,t-.53,.87,2.02,2.46,3);
      k.boxF(field,t-.72,3.41,2.40,.15,0,.19,trim);
    }
  }
};
export default model;
