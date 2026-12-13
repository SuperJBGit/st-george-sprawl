import type {BuildingModel} from '../kit/models';
import type {Frame,V2} from '../kit/kit';
import {Vector3 as V} from 'three';
const model:BuildingModel={name:"Soldiers' Tower west arcade",
views:[
  {
    "ref": "https://www.veterans.gc.ca/sites/default/files/35091-005a.jpg",
    "label": "MacDonald front",
    "cam": [
      934,
      1.6,
      954.8
    ],
    "look": [
      920,
      2.95,
      954.8
    ],
    "fov": 46,
    "imageSize": [
      400,
      274
    ]
  },
  {
    "ref": "https://defygravitycampaign.utoronto.ca/wp-content/uploads/2024/10/landmark_rg.jpg",
    "label": "Landmark plaza",
    "cam": [
      939,
      1.6,
      969
    ],
    "look": [
      921,
      3,
      952
    ],
    "fov": 66,
    "imageSize": [
      960,
      630
    ]
  },
  {
    "ref": "https://www.veterans.gc.ca/sites/default/files/35091-005b.jpg",
    "label": "Inscription return",
    "cam": [
      922,
      1.55,
      957.9
    ],
    "look": [
      918.65,
      2,
      958.75
    ],
    "fov": 57,
    "imageSize": [
      400,
      598
    ]
  },
  {
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=T2qtjpVF6cGalKbtyRf7kw&heading=85",
    "label": "Garden",
    "cam": [
      910.45,
      2.4,
      950.31
    ],
    "look": [
      916.5,
      3,
      954
    ],
    "fov": 86,
    "imageSize": [
      1280,
      800
    ]
  },
  {
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=lKFPYkTAJLo1mqtdPaCUzw&heading=158",
    "label": "Scace Walk",
    "cam": [
      920.75,
      2.4,
      939.21
    ],
    "look": [
      922.7,
      2,
      948.3
    ],
    "fov": 55,
    "imageSize": [
      1280,
      800
    ]
  },
  {
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=9O8gMrW1ppm8p3H6o4qbXQ&heading=350",
    "label": "Reverse",
    "cam": [
      920.95,
      2.4,
      963.64
    ],
    "look": [
      922.7,
      2,
      948.3
    ],
    "fov": 38,
    "imageSize": [
      1280,
      800
    ]
  },
  {
    "ref": "https://defygravitycampaign.utoronto.ca/wp-content/uploads/2024/10/landmark_rg.jpg",
    "label": "UC gateway crop",
    "cam": [
      930,
      1.6,
      966
    ],
    "look": [
      919,
      3,
      963.85
    ],
    "fov": 44,
    "imageSize": [
      300,
      300
    ]
  }
],
facades:[
  {
    "label": "Memorial Screen plaza",
    "a": [
      920.9,
      948.4
    ],
    "b": [
      920.9,
      961.3
    ],
    "photos": 3
  },
  {
    "label": "Garden back",
    "a": [
      916.41,
      949.63
    ],
    "b": [
      916.56,
      961.66
    ],
    "photos": 1
  },
  {
    "label": "Scace connector",
    "a": [
      920.9,
      948.3
    ],
    "b": [
      926.5,
      948.3
    ],
    "photos": 2
  },
  {
    "label": "UC gate",
    "a": [
      919.1,
      961.3
    ],
    "b": [
      919.1,
      966.3
    ],
    "photos": 1
  }
],
 build(k){
 const stone='libraryStone:#837d6c,#938c7c', cut='ashlar:#c7bba0', rim='concrete:#dbd0b7', dark='paint:#413c34', shade='concrete:#958b76';
 const east=k.edge(920.9,948.35,920.9,961.35,[1,0]);
 function block(x:number,z:number,w:number,l:number,y:number,h:number,m=stone){
   k.prismOut([[x,z],[x+w,z],[x+w,z+l],[x,z+l]],y,h,m,cut);
 }
 const core:V2[]=[[916.56,961.66],[916.41,949.63],[918.87,948.31],[918.69,961.45]];
 k.prismOut(core,0,6.48,stone,cut);
 k.prismOut(core,6.48,6.74,cut,rim);
 // Full depth pointed soffit with stepped archivolts on the two portal faces.
 function arch(f:Frame,c:number,r:number,s:number,h:number,top:number,depth:number,both=false){
  function path(extra:number):V2[]{
   const w=r+extra,a=h+extra-s,R=(w*w+a*a)/(2*w),end=Math.atan2(a,R-w);
   const half:V2[]=Array.from({length:11},(_,i)=>[c-w+R*(1-Math.cos(end*i/10)),s+R*Math.sin(end*i/10)]);
   return [...half,...half.slice(0,-1).reverse().map(([x,y]):V2=>[2*c-x,y])];
  }
  const q=path(0);
  for(const d of both?[0,-depth]:[0]){
   const sign=d===0?1:-1;
   k.face([...q.map(([x,y])=>k.at(f,x,y,d)),k.at(f,c+r,top,d),k.at(f,c-r,top,d)],stone,f.n.clone().multiplyScalar(sign));
   for(const [a,b,u,v,m] of [[0,.075,0,.095,cut],[.075,.12,.095,.04,shade],[.12,.2,.04,.155,rim],[.2,.23,.155,0,cut]] as const){
    const A=path(a),B=path(b);
    for(let i=1;i<A.length;i++) k.quad(k.at(f,...A[i-1],d+sign*u),k.at(f,...A[i],d+sign*u),k.at(f,...B[i],d+sign*v),k.at(f,...B[i-1],d+sign*v),m,f.n.clone().multiplyScalar(sign));
   }
  }
  for(let i=1;i<q.length;i++) k.quad(k.at(f,...q[i-1],0),k.at(f,...q[i],0),k.at(f,...q[i],-depth),k.at(f,...q[i-1],-depth),shade,new V(0,-1,0));
 }
 for(const z of [948.35,960.3])block(918.66,z,2.24,1.05,0,6.39);
 for(const c of [2.7,6.5,10.3]){
  arch(east,c,1.65,3.03,5.57,6.39,2.22);
  k.boxF(east,c-1.82,.06,3.64,5.57,-2.28,-2.16,cut);
  for(let i=0;i<35;i++)for(let j=0;j<3;j++)
   k.boxF(east,c-1.51+j*1.06,.53+i*.087,.92-.035*((i+j)%4),.018,-2.163,-2.151,shade);
  if(c===6.5){
   k.face([[0,3.87],[-.31,4.14],[-.31,4.55],[.31,4.55],[.31,4.14]].map(([x,y])=>k.at(east,c+x,y,-2.11)),shade,east.n);
   for(const u of [-.71,.71])k.boxF(east,c+u-.095,4.13,.19,.21,-2.17,-2.09,dark);
  }
  for(const side of [-1,1])for(const depth of [-.21,-1.08,-1.93]){
   for(let j=0;j<10;j++){
    const pt=(i:number,o:number)=>k.at(east,c+side*(1.63-1.63*(1-Math.cos(i*.15708))),3.02+2.47*Math.sin(i*.15708),depth+(-1.08-depth)*i/10+o);
    k.quad(pt(j,-.047),pt(j,.047),pt(j+1,.047),pt(j+1,-.047),cut,new V(0,-1,0));
   }
  }
 }
 for(const t of [.8,4.6,8.4,12.2]){
  if(t>1&&t<12)block(918.72,948.35+t-.25,2.18,.5,3.03,6.39);
  for(const x of [920.65,918.91]){
   const z=948.35+t;
   for(const [y,h,r] of [[0,.14,.345],[.14,.29,.296],[2.86,2.96,.306],[2.96,3.055,.34]])k.ngon(x,z,r,y,h,cut,12,rim);
   k.ngon(x,z,.21,.29,2.86,cut,12);
   for(let i=0;i<6;i++)k.ngon(x+.181*Math.cos(i*Math.PI/3),z+.181*Math.sin(i*Math.PI/3),.084,.28,2.87,rim,8);
  }
 }
 block(918.63,948.26,2.42,13.18,6.39,6.75,cut);
 k.boxF(east,-.12,6.06,13.24,.12,-.07,.19,rim);
 k.boxF(east,-.14,6.69,13.28,.11,.14,.24,rim);
 const back=k.edge(916.41,949.63,916.56,961.66,[-1,0]);
 k.boxF(back,4.2,1.25,1.17,.69,-.05,.08,dark);
 k.boxF(back,4.25,1.3,1.07,.59,.079,.1,shade);
 k.boxF(back,7.1,.24,.88,.51,-.03,.035,dark);
 for(let i=0;i<8;i++)k.boxF(back,7.14+.1*i,.24,.024,.51,.031,.062,shade);

 const north=k.edge(920.9,948.3,926.5,948.3,[0,-1]);
 arch(north,1.85,1.13,2.22,2.91,3.74,.8,true);
 block(920.89,948.3,.73,.8,0,3.74);
 block(923.88,948.3,2.64,.8,0,3.74);
 block(920.8,948.21,5.75,.98,3.74,3.96,cut);
 for(const t of [.47,2.98]){
  k.boxF(north,t+.01,0,.23,3.28,-.04,.1,cut);
  block(920.91+t,949.06,.23,.13,0,3.27,cut);
 }
 k.boxF(north,.46,3.27,2.79,.16,-.02,.14,rim);
 k.boxF(north,3.76,.04,1.15,2.2,-.01,.03,dark);
 for(let i=0;i<7;i++)k.boxF(north,3.8+i*.15,.08,.138,2.12,.028,.05,'paint:#654e39');
 k.boxF(north,3.64,2.24,1.39,.2,-.01,.17,cut);
 const gate=k.edge(919.6,961.3,919.6,966.3,[1,0]);
 arch(gate,2.55,1.65,2.64,4.85,5.16,1.04,true);
 for(const [z,l] of [[961.36,.84],[965.5,.8]]){
  block(918.56,z,1.04,l,0,5.16);
  block(919.59,z+.055,.48,.68,0,1.18);
  block(919.56,z+.076,.39,.63,1.18,4.47,cut);
  k.gable({cx:919.755,cz:z+.39,w:.45,d:.71,rot:0},4.47,5.1,cut,stone,.03);
 }
 k.gable({cx:919.08,cz:963.83,w:1.04,d:4.94,rot:0},5.16,6.42,cut,stone,.08);
 }
};
export default model;
