import { facadeInscription } from '../kit/facadeInscription';
import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';

const brick = 'brick:#a85d4a,#995341', trim = 'paint:#efeadc';
const slate = 'shingle:#555353', sash = 'glass:#506364';
const west = (k: Kit, x: number, z: number) => k.edge(x,z,x,z+1,[-1,0]);

type Opening={f:Frame,t:number,y:number,w:number,h:number};

function rectangle(k:Kit,o:Opening,d=0){
  const {f,t,y,w,h}=o;
  return [k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d)];
}

// Cut the substrate itself. Project aperture corners onto the corresponding
// footprint plane so neither the City shell nor a thin strip of brick covers glass.
function shell(k:Kit,ring:V2[],low:number,high:number,mat:string,top:string,openings:Opening[]){
  const area=ring.reduce((sum,[x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    return sum+x*v-u*z;
  },0);
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length];
    const sign=Math.sign(area),f=k.edge(...a,...b,[sign*(b[1]-a[1]),sign*(a[0]-b[0])]);
    const holes:Vector3[][]=[];
    for(const o of openings){
      if(o.y<=low || o.y+o.h>=high || f.n.dot(o.f.n)<.999)continue;
      const points=rectangle(k,o);
      const local=points.map(p=>p.clone().sub(f.o));
      if(local.some(p=>Math.abs(p.dot(f.n))>.045 || p.dot(f.u)<-.001 || p.dot(f.u)>f.len+.001))continue;
      holes.push(local.map(p=>k.at(f,p.dot(f.u),p.y)));
    }
    k.face(rectangle(k,{f,t:0,y:low,w:f.len,h:high-low}),mat,f.n,holes);
  }
  k.face(ring.map(([x,z])=>new Vector3(x,high,z)),top,new Vector3(0,1,0));
}

function reveal(k:Kit,o:Opening,depth:number,mat:string){
  const face=rectangle(k,o),back=rectangle(k,o,-depth);
  const inward=[new Vector3(0,1,0),o.f.u.clone().negate(),new Vector3(0,-1,0),o.f.u];
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    k.quad(face[i],face[j],back[j],back[i],mat,inward[i]);
  }
}

function windowSash(k:Kit,openings:Opening[],f:Frame,t:number,y:number,w:number,h:number,cols=1,depth=.14){
  const o={f,t,y,w,h};openings.push(o);
  reveal(k,o,depth,'paint:#c6b9a9');
  const rim={f,t:t-.045,y:y-.045,w:w+.09,h:h+.09};
  k.face(rectangle(k,rim,.016),trim,f.n,[rectangle(k,o,.016)]);
  const pane={f,t:t+.047,y:y+.047,w:w-.094,h:h-.094};
  k.face(rectangle(k,o,-depth+.02),trim,f.n,[rectangle(k,pane,-depth+.02)]);
  k.face(rectangle(k,o,-depth),sash,f.n);
  for(let i=1;i<cols;i++)k.boxF(f,t+w*i/cols-.019,y+.045,.038,h-.09,-depth+.024,-depth+.052,trim);
  k.boxF(f,t+.046,y+h*.49,w-.092,.062,-depth+.055,-depth+.092,trim);
  k.boxF(f,t-.082,y-.13,w+.164,.10,-.007,.15,trim);
}

function curvedBay(k: Kit,openings:Opening[]) {
  // Three broad, flat glazing planes interrupt the curve. The belts follow the
  // ellipse continuously above and below them, as in SimonP's street view.
  const point=(part:number,offset=0):V2=>{
    const a=Math.PI*part/30;
    return [718.52-(1.83+offset)*Math.sin(a),909.14-(2.20+offset)*Math.cos(a)];
  };
  const stations=[0,1,2,8,9,10,11,12,18,19,20,21,22,28,29,30];

  for(const t of [2,12,22]){
    const a=point(t),b=point(t+6);
    const f=k.edge(...a,...b,[-(b[1]-a[1]),b[0]-a[0]]);
    for(const y of [1.20,4.79])windowSash(k,openings,f,.065,y,f.len-.13,2.46);
  }
  shell(k,stations.map(t=>point(t)),.03,8.10,brick,slate,openings);
  const belt=(profile:number[][])=>{
    for(let i=0;i<30;i++){
      const vertex=(t:number,y:number,d:number)=>{
        const [x,z]=point(t,d);
        return new Vector3(x,y,z);
      };
      for(let j=1;j<profile.length;j++){
        const [y,d]=profile[j-1],[top,out]=profile[j];
        k.quad(vertex(i,y,d),vertex(i+1,y,d),vertex(i+1,top,out),vertex(i,top,out),trim);
      }
    }
  };
  belt([[3.99,-.15],[3.99,.13],[4.08,.19],[4.33,.19],[4.36,.24],[4.43,.24],[4.43,-.15]]);
  belt([[7.68,-.15],[7.68,.10],[7.77,.17],[7.97,.17],[8.02,.27],[8.20,.27],[8.20,-.15]]);
}

function house(k: Kit,openings:Opening[]) {
  const front=k.edge(720.98,911.42,721.11,920.77,[-1,0]);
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
  windowSash(k,openings,front,3.76,1.26,1.04,2.11);
  for(let i=0;i<4;i++) k.boxF(front,1.39,.025,2.17,.18*(4-i),2.63+i*.29,2.91+i*.29,'stone:#92877a');
  const gable=k.edge(719.25,905.68,730.26,905.54,[0,-1]);
  k.crossGable(gable,.2,5.12,7.92,10.91,trim,slate,trim,3.9);
  for (const y of [1.27,4.79]) {
    windowSash(k,openings,gable,1.77,y,1.20,2.08);
    windowSash(k,openings,k.edge(718.46,905.70,718.54,911.45,[-1,0]),.35,y,.76,2.06);
  }
  for(const y of [4.03,7.82]) k.boxF(gable,.05,y,6.2,.21,0,.14,trim);
  for(const z of [909.25,914.95]){
    const dormer=west(k,(z<911?718.34:720.55),z-1.05);

    windowSash(k,openings,dormer,.46,8.64,1.18,1.05,2,.085);
    const corners:V2[]=[[0,0],[2.1,0],[2.1,-2.45],[0,-2.45]].map(([t,d])=>{
      const p=k.at(dormer,t,0,d);
      return [p.x,p.z];
    });
    shell(k,corners,8.4,9.91,'siding:#cfcbbf','siding:#cfcbbf',openings);
    // Shallow segmental pediment in the face of each dormer.
    const points=[k.at(dormer,-.14,9.89,.11)];
    for(let i=0;i<=12;i++) points.push(k.at(dormer,-.14+i*2.38/12,9.96+.53*Math.sin(Math.PI*i/12),.11));
    points.push(k.at(dormer,2.24,9.89,.11));
    k.face(points,trim,dormer.n);
    // Give the cap a returned soffit and connect it to the dormer cheek.
    const back=points.map(p=>p.clone().addScaledVector(dormer.n,-.55));
    for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length;
      k.quad(points[i],points[j],back[j],back[i],trim);
    }
  }
  const streetGable=west(k,718.47,905.72);
  k.crossGable(streetGable,-.06,2.18,8.10,9.96,trim,slate,trim,3.1);
  curvedBay(k,openings);
}

function playhouseCourt(k:Kit,openings:Opening[],entry:Frame,caseWall:Frame,eastReturn:Frame) {
  const centre=4.01;
  const wood='paint:#e4dbc7', glass='glass:#463e30', plaque='paint:#56716a';
  // Narrow recessed glazed leaves under a three-part head and a projecting cornice.
  const doorway={f:entry,t:centre-.90,y:.035,w:1.80,h:2.51};
  openings.push(doorway);
  reveal(k,doorway,.225,wood);
  k.face(rectangle(k,doorway,-.226),'paint:#493f34',entry.n);
  for(const t of [centre-.88,centre+.015]){
    const leaf={f:entry,t,y:.045,w:.86,h:2.17};
    const light={f:entry,t:t+.075,y:.41,w:.71,h:1.59};
    k.face(rectangle(k,leaf,-.153),wood,entry.n,[rectangle(k,light,-.153)]);
    k.face(rectangle(k,light,-.187),glass,entry.n);
    k.boxF(entry,t+.41,.42,.037,1.57,-.182,-.155,wood);
    for(const y of [.87,1.52])k.boxF(entry,t+.077,y,.70,.037,-.151,-.133,wood);
  }
  for(const t of [centre-1.12,centre+.89])k.boxF(entry,t,.04,.225,2.53,.045,.247,trim);
  k.face(rectangle(k,{f:entry,t:centre-.885,y:2.23,w:1.77,h:.29},-.178),'glass:#776d56',entry.n);
  for(const off of [-.31,.30])k.boxF(entry,centre+off,2.24,.04,.27,-.172,-.13,wood);
  k.boxF(entry,centre-1.20,2.58,2.40,.43,.05,.30,trim);
  k.boxF(entry,centre-1.30,3.02,2.60,.105,.04,.38,trim);
  const oval=Array.from({length:24},(_,i)=>{
    const angle=2*Math.PI*i/24;
    return k.at(entry,centre+.94*Math.cos(angle),3.91+.39*Math.sin(angle),.092);
  });
  k.face(oval,plaque,entry.n);
  facadeInscription(k,entry,'UNIVERSITY',centre,3.99,.115,.099,trim,.128);
  facadeInscription(k,entry,'COLLEGE UNION',centre,3.76,.108,.099,trim,.113);
  for(const t of [1.04,5.86]){
    windowSash(k,openings,entry,t,.93,.89,1.45);
    windowSash(k,openings,entry,t,4.26,.89,1.66,2);
  }
  // The white display case stands on the short, forward wall east of the recess.
  const at=.43,width=2.72;
  const caseFace={...caseWall,o:k.at(caseWall,0,0,.24)};
  const lights=[at+.21,at+1.52].map(t=>({f:caseFace,t,y:.89,w:.99,h:.97}));
  k.boxF(caseWall,at,.035,width,2.71,.035,.067,trim);
  const board={f:caseFace,t:at,y:.035,w:width,h:2.71};
  k.face(rectangle(k,board),trim,caseFace.n,lights.map(o=>rectangle(k,o)));
  const outer=rectangle(k,board),back=rectangle(k,board,-.17);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;k.quad(outer[j],outer[i],back[i],back[j],trim);
  }
  for(const o of lights){
    reveal(k,o,.075,trim);
    k.face(rectangle(k,o,-.075),'glass:#39413d',caseFace.n);
    k.face(rectangle(k,{...o,t:o.t+.20,y:1.06,w:.42,h:.46},-.071),'paint:#c8c4b9',caseFace.n);
  }
  k.boxF(caseWall,at-.09,2.76,width+.18,.13,.045,.34,trim);
  facadeInscription(k,caseWall,'HELEN GARDINER PHELAN',at+width/2,2.41,.093,.258,'paint:#55554c',.105);
  facadeInscription(k,caseWall,'PLAYHOUSE',at+width/2,2.19,.123,.258,'paint:#55554c',.134);
  windowSash(k,openings,eastReturn,1.03,.78,1.06,1.78,2);
  const bed=k.edge(743.45,921.12,744.34,926.10,[-1,0]);
  k.boxF(bed,0,.036,bed.len,.43,-.28,.025,'paint:#cbc4b8');
  k.boxF(bed,-.018,.47,bed.len+.036,.079,-.31,.052,trim);
  k.boxF(caseWall,0,7.18,caseWall.len,.16,.043,.18,trim);
  windowSash(k,openings,caseWall,1.42,4.91,1.14,1.64,2);
  // Ivy borders the case and upper sash. The individual plants are approximate.
  for(const [start,end,low] of [[0,.38,.18],[.39,1.27,2.94],[1.28,2.67,3.04],[2.69,3.55,2.94]]){
    const top=start===1.28?4.65:7.24;
    const count=Math.ceil((end-start)/.17);
    for(let i=0;i<count;i++){
      const t=start+i*(end-start)/count;
      const bottom=low+.20*(1+Math.sin(13*t));
      k.quad(k.at(caseWall,t,bottom,.022),k.at(caseWall,t+(end-start)/count,bottom+.039,.022),
        k.at(caseWall,t+(end-start)/count,top,.022),k.at(caseWall,t,top,.022),'paint:#566044',caseWall.n);
    }
  }
  // Break the edges of the flat ivy mass with small, uneven leaf clusters.
  for(let i=0;i<100;i++){
    const t=(i*.9731%1)*3.56,y=.35+(i*.61803%1)*6.83;
    if((t>.30 && y<3.10) || (t>1.27 && t<2.67 && y>4.66))continue;
    const p=k.at(caseWall,t,y,.067);
    k.dome(p.x,p.z,.11+.04*(i%3),p.y,.13,i%2?'paint:#63704d':'paint:#4d5d3c',5,2);
  }
}

// A separate pitched surface for each wing follows its stepped perimeter.
// Project the eaves onto a short ridge; end edges form triangular hips.
function wing(k: Kit, ring: V2[], eave: number, peak: number, lo: number, hi: number, centreZ: number,openings:Opening[]) {
  shell(k,ring,.02,eave,brick,slate,openings);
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
    {label:'Playhouse court recessed doorway and sash',a:[734.94,914.52],b:[743.11,914.42],photos:1},
    {label:'Playhouse court display case and upper sash',a:[743.21,920.83],b:[746.9,920.78],photos:1},
    {label:'St George curved bay and balcony porch',a:[718.46,905.70],b:[721.11,920.77],photos:1},
    {label:'Whitney side gable',a:[718.46,905.70],b:[725.45,905.61],photos:2},
    {label:'Back Campus southern sash group',a:[770.42,914.80],b:[770.53,921.46],photos:1}],
  views:[
    {label:'SimonP St George porch and curved bay',cam:[706.7,1.62,915.4],look:[718.82,5.66,910.35],fov:54,imageSize:[2304,3072],ref:'https://upload.wikimedia.org/wikipedia/commons/0/00/University_College_Union.JPG'},
    {label:'Back Campus across Morrison garden',cam:[800,1.65,947.7],look:[777,6.1,939],fov:76,imageSize:[750,420],ref:'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT546_20050923_MorrisonHallResidence_017.jpg'},
    {label:'Russell winter roofscape from Robarts',cam:[680,41,837],look:[731,21,942],fov:76,imageSize:[1800,1342],ref:'https://upload.wikimedia.org/wikipedia/commons/1/18/Hart_house_uc_backyard_u_of_t.jpg'},
    {label:'Playhouse entrance from Morrison walk, University College',cam:[740.083,1.65,930.14],look:[741.747,2.887,920.357],fov:79.63,imageSize:[600,400],ref:'https://www.uc.utoronto.ca/sites/default/files/styles/scale_width_content_600/public/assets/images/UC%20Union%20Helen%20Gardiner%20Phelan%20Playhouse%20-%20outside%20-%20web.jpg?itok=JDRRFkVj'}],
  build(k,{parts}){
    const raw=parts[0].r[0], p=(i:number):V2=>[raw[2*i],raw[2*i+1]];
    const openings:Opening[]=[];
    house(k,openings);
    playhouseCourt(k,openings,k.edge(...p(11),...p(10),[0,1]),k.edge(...p(9),...p(8),[0,1]),k.edge(...p(7),...p(6),[0,1]));
    const field=k.edge(...p(5),...p(6),[1,0]);
    // Irregular vine cover on the visible southern field bays. Keep the
    // sash visible and stop where the university photograph crops the wall.
    const vine='paint:#566044';
    for(let i=0;i<26;i++){
      const t=10.24+i*.29, bottom=3.47+.59*Math.sin(i*1.32)+.35*Math.sin(i*.68);
      const nextBottom=3.47+.59*Math.sin((i+1)*1.32)+.35*Math.sin((i+1)*.68);
      const crossesGlass=[11.7,15.90].some(left=>t<left+.99 && t+.29>left-.10);
      const patch=(a:number,b:number,c:number,d:number)=>k.quad(k.at(field,t,a,.024),
        k.at(field,t+.29,b,.024),k.at(field,t+.29,d,.024),k.at(field,t,c,.024),vine,field.n);
      if(crossesGlass){
        patch(bottom,nextBottom,4.40,4.40);
        patch(6.35,6.35,7.25,7.25);
      }else patch(bottom,nextBottom,7.25,7.25);
    }
    for(const t of [11.7,15.90]){
      windowSash(k,openings,field,t,4.57,.89,1.66,2);
      windowSash(k,openings,field,t-.53,.87,2.02,2.46,3);
      k.boxF(field,t-.72,3.41,2.40,.15,0,.19,trim);
    }
    wing(k,[p(12),p(13),p(14),p(15),p(16),p(17),p(18),[735,903.28],p(11)],8.09,12.27,725,729.1,912.5,openings);
    wing(k,[p(0),p(1),p(2),p(3),p(4),p(5),p(6),p(7),p(8),p(9),p(10),[735.035,914.52],[735.095,903.28],p(19),p(20)],7.29,10.64,745.4,762.4,912.30,openings);
  }
};
export default model;
