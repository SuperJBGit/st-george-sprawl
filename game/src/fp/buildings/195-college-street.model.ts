import type {Frame,Kit} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

// World 819. August 2026 retention only. City part 2966 needs coordinator binding.
// Dimensions in metres east of x797.72. The 195/193 sash bays are square, not splayed.
const red='brick:#e18b69,#bd765f',rose='brick:#dd927a,#c3745b',old='brick:#a96349,#8d543f';
const slate='slate:#57524d',fascia='paint:#8d674e',sill='paint:#81645b',timber='paint:#dcb58b';
const iron='paint:#434446',zinc='paint:#a4a69f',pale='paint:#d6c5a1';
function build(k:Kit){
  const n=k.edge(797.72,1460.45,809.62,1460.45,[0,-1]);
  const block=(f:Frame,x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>{
    k.boxF(f,x,y,w,h,a,b,m);
    // The rear of the wall is visible through the demolished footprint.
    k.quad(k.at(f,x,y,a),k.at(f,x+w,y,a),k.at(f,x+w,y+h,a),k.at(f,x,y+h,a),m,f.n.clone().negate());
  };
  const slab=(f:Frame,poly:number[][],a:number,b:number,m:string)=>{
    const points=(d:number)=>poly.map(([x,y])=>k.at(f,x,y,d));
    const u=points(a),v=points(b),middle=u.reduce((s,p)=>s.add(p),f.o.clone().set(0,0,0)).multiplyScalar(1/u.length);
    k.face(u,m,f.n.clone().negate());k.face(v,m,f.n);
    for(let i=0;i<u.length;i++){
      const j=(i+1)%u.length;
      k.quad(u[i],u[j],v[j],v[i],m,u[i].clone().add(u[j]).multiplyScalar(.5).sub(middle));
    }
  };
  const beam=(f:Frame,x:number,y:number,X:number,Y:number,w:number,a:number,b:number,m:string)=>{
    const q=w/(2*Math.hypot(X-x,Y-y)),u=(Y-y)*q,v=(x-X)*q;
    slab(f,[[x-u,y-v],[x+u,y+v],[X+u,Y+v],[X-u,Y-v]],a,b,m);
  };
  // Solid sill and lintel courses, separate jambs. Nothing spans the empty openings.
  function pair(f:Frame,x:number,w:number,h:number,base:number,head:number,edge:number,pier:number,m:string){
    block(f,x,.015,w,base-.015,-.322,.002,m);
    block(f,x,head,w,h-head,-.322,.002,m);
    for(const [t,dx] of [[x,edge],[x+(w-pier)/2,pier],[x+w-edge,edge]])
      block(f,t,base,dx,head-base,-.322,.002,m);
    const span=(w-2*edge-pier)/2;
    for(const t of [x+edge,x+(w+pier)/2]){
      block(f,t-.078,base-.104,span+.156,.115,-.304,.105,sill);
      block(f,t-.093,head+.004,span+.186,.144,-.008,.055,old);
      for(let i=0;i<7;i++)k.boxF(f,t-.05+i*(span+.10)/7,head+.018,.022,.115,.055,.064,red);
    }
  }
  pair(n,3.73,4.4,7.95,4.94,7.41,.50,.76,red);
  block(n,3.66,7.95,4.54,.191,-.39,.112,timber);
  block(n,3.66,4.77,4.54,.14,-.325,.145,pale);
  for(let t=3.88;t<8.1;t+=.375)k.boxF(n,t,8.017,.027,.034,.111,.131,iron);
  for(const [cx,m,s] of [[2.35,red,-1],[9.51,rose,1]] as const){
    const x=797.72+cx;
    const f=k.edge(x-1.38,1459.24,x+1.38,1459.24,[0,-1]);
    pair(f,0,2.76,8.54,5.1,7.58,.213,.336,m);
    block(f,0,8.54,.88,1.52,-.31,.002,m);
    block(f,1.88,8.54,.88,1.52,-.31,.002,m);
    slab(f,[[0,10.06],[2.76,10.06],[2.76,10.28],[1.38,12.23],[0,10.28]],-.315,.001,m);
    block(f,.795,8.452,1.17,.105,-.311,.086,sill);
    block(f,.642,10.46,1.476,.168,-.025,.149,timber);
    block(f,.08,8.176,2.60,.10,-.021,.039,old);
    for(const t of [.32,.64,1.02,1.86,2.14,2.53])block(f,t,4.132,.049,.148,.006,.065,pale);
    block(f,1.76,7.587,.147,.174,.037,.11,iron);
    block(f,.154,4.16,2.45,.063,-.01,.074,sill);
    for(const sign of [-1,1]){
      const side=k.edge(x+sign*1.38,1459.24,x+sign*1.38,1460.77,[sign,0]);
      block(side,0,.012,1.53,5.088,-.293,.002,m);
      block(side,0,7.58,1.53,2.687,-.293,.002,m);
      block(side,0,5.10,.34,2.48,-.213,.002,m);
      block(side,1.066,5.10,.464,2.48,-.293,.002,m);
      block(side,.279,5.01,.851,.10,-.287,.107,sill);
      block(side,.182,7.71,1.31,.122,-.032,.061,old);
      beam(f,1.38,12.24,1.38+sign*1.81,9.75,.167,-1.72,.354,slate);
      beam(f,1.38,12.16,1.38+sign*1.797,9.682,.172,.343,.425,fascia);
      beam(f,1.38,12.03,1.38+sign*1.65,9.747,.068,.356,.442,sill);
      block(side,.026,9.828,1.45,.103,-.04,.307,fascia);
      const a=1.38+sign*1.04;
      block(f,a,.015,.092,10.545,-1.68,-1.53,iron);
      for(const y of [4.75,5.70,8.25,8.94,10.10])block(f,a,y,.085,.097,-1.71,-.18,iron);
    }
    beam(f,.36,5.2,2.46,7.75,.091,-1.59,-1.49,iron);
    beam(f,2.46,5.18,.36,7.72,.082,-1.61,-1.515,iron);
    beam(f,2.42,8.29,.38,10.16,.095,-1.03,-.90,timber);
    block(f,.16,5.72,2.45,.071,-.763,-.667,timber);
    block(f,.14,8.96,2.48,.092,-1.44,-1.37,timber);
    // Short side remnant and raking tile edge at the cut, depth inferred from both obliques.
    const t=cx+s*1.38,w=s<0?t:11.9-t;
    block(n,s<0?0:t,0,w,8.79,-.34,.004,old);
    const q=k.edge(797.72+(s<0?0:11.9),1460.45,797.72+(s<0?0:11.9),1462.35,[s,0]);
    block(q,0,0,1.9,8.74,-.28,.006,old);
    slab(q,[[0,8.74],[1.90,8.74],[1.9,10.1]],-.285,.01,old);
    beam(q,-.17,8.72,1.96,10.23,.156,-w,.145,slate);
    block(q,1.758,.12,.097,9.73,.006,.091,timber);
    for(const y of [4.65,8.24])block(q,.016,y,1.86,.09,.007,.071,timber);
  }
  for(const t of [3.79,8.01])block(n,t,.03,.115,9.65,-.92,-.78,iron);
  block(n,3.74,9.542,4.52,.105,-.94,-.81,iron);
  block(n,5.88,7.92,.106,1.74,-.909,-.81,iron);
  for(const [x,u] of [[5.93,4.46],[5.93,7.46]])beam(n,x,9.55,u,8.02,.098,-.92,-.82,iron);
  beam(n,6.19,4.76,8.03,7.86,.094,-.919,-.82,iron);
  for(const t of [3.79,5.88,8.01])for(const y of [7.942,9.54]){
    block(n,t-.024,y,.17,.116,-.931,y>9?-.744:-.248,iron);
  }
  block(n,6.10,4.7,.194,.163,-.989,-.213,iron);
  // Timber hoarding and covered walk. Lamp 408 and path 826 lie north of the post feet.
  block(n,.007,.006,11.886,3.39,1.322,1.405,timber);
  block(n,0,3.396,11.90,.134,1.25,3.48,fascia);
  for(const d of [1.53,2.41,3.32])block(n,.008,3.234,11.886,.162,d,d+.091,iron);
  for(let i=0;i<5;i++){
    const t=.114+i*2.91;
    block(n,t,.019,.06,4.065,3.119,3.182,zinc);
    block(n,t-.059,.004,.178,.049,3.068,3.243,iron);
    block(n,t-.02,3.146,.10,.086,1.393,3.38,zinc);
    for(const y of [.96,2.802,3.566])block(n,t-.025,y,.113,.107,3.099,3.212,zinc);
  }
  for(const y of [.49,.99,1.78,2.833,3.604])block(n,.025,y,11.85,.044,3.181,3.234,zinc);
  // Poster colour fields only, no branding or inferred retail doors.
  const hues=['#46382b','#34302c','#cba159','#a45432','#f1e5ce','#424045','#756251','#446668','#d8c197','#9e4437','#4b626e','#393d38'];
  for(let i=0;i<12;i++){
    const t=.097+i*.976;
    k.boxF(n,t,.523,.955,2.331,1.406,1.429,'paint:'+hues[i]);
    k.boxF(n,t+.055,.75,.84,1.36,1.43,1.435,'paint:'+hues[(i+5)%12]);
    for(const y of [.622,1.882])k.boxF(n,t+.088,y,.696,.047,1.439,1.446,pale);
    for(let j=0;j<5;j++)k.boxF(n,t+.154,j*.098+.95,.24+j*.087,.041,1.436,1.442,j%2?pale:iron);
    for(const y of [2.26,2.44,2.62])k.boxF(n,t+.07,y,y>2.5?.63:.437,.073,1.43,1.44,i===4?iron:pale);
  }
}
const model:BuildingModel={name:'195 College Street',overlay:false,build,
  facades:[{"label":"Retained 193 and 195","a":[797.72,1459.24],"b":[809.62,1459.24],"photos":7},{"label":"Cut toward 197","a":[797.72,1460.45],"b":[797.72,1462.35],"photos":3},{"label":"Cut toward 191","a":[809.62,1460.45],"b":[809.62,1462.35],"photos":3}],
  views:[
    {"label":"College row","cam":[794.021,2.51,1444.453],"look":[794.296,4.362,1459.45],"fov":82,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/195-college-street/builder-review/ref0.jpg"},
    {"label":"Henry approach","cam":[814.874,2.51,1444.416],"look":[802.824,4.541,1453.349],"fov":80,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/195-college-street/builder-review/ref1.jpg"},
    {"label":"Both gables","cam":[794.021,2.51,1444.453],"look":[801.713,5.156,1457.33],"fov":70,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/195-college-street/builder-review/ref7.jpg"},
    {"label":"West oblique","cam":[794.021,2.51,1444.453],"look":[805.977,5.426,1453.512],"fov":66,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/195-college-street/builder-review/ref8.jpg"},
    {"label":"East bays","cam":[814.874,2.51,1444.416],"look":[806.782,5.155,1457.046],"fov":64,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/195-college-street/builder-review/ref9.jpg"},
    {"label":"195 verge","cam":[794.021,2.51,1444.453],"look":[800.42,8.854,1458.02],"fov":31,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/195-college-street/builder-review/ref10.jpg"},
    {"label":"193 cheek","cam":[814.874,2.51,1444.416],"look":[807.115,6.682,1457.253],"fov":30,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/195-college-street/builder-review/ref11.jpg"},
    {"label":"Rear clearance April","cam":[829.306,2.51,1484.97],"look":[815.136,5.156,1480.05],"fov":89,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/195-college-street/builder-review/ref6.jpg"},
    {"label":"West car","cam":[791,1.32,1453],"look":[801,5,1459],"fov":84,"imageSize":[840,560]},
    {"label":"East car","cam":[816,1.32,1453],"look":[807,5,1459],"fov":84,"imageSize":[840,560]},
    {"label":"Under west","cam":[798.1,1.32,1458],"look":[807,2.3,1458],"fov":84,"imageSize":[840,560]},
    {"label":"Under east","cam":[809,1.32,1458],"look":[800,2.3,1458],"fov":84,"imageSize":[840,560]},
    {"label":"195 sash","cam":[802.1,1.32,1455],"look":[800,6,1459],"fov":84,"imageSize":[840,560]},
    {"label":"193 sash","cam":[805,1.32,1455],"look":[807,6,1459],"fov":84,"imageSize":[840,560]},
    {"label":"Central brace","cam":[804,1.32,1454],"look":[804,7,1460],"fov":84,"imageSize":[840,560]},
    {"label":"West cut","cam":[797.3,1.32,1465],"look":[798.5,6,1460],"fov":84,"imageSize":[840,560]},
    {"label":"East cut","cam":[810,1.32,1465],"look":[809,6,1460],"fov":84,"imageSize":[840,560]},
    {"label":"Back of front","cam":[803,1.32,1472],"look":[804,6,1460],"fov":84,"imageSize":[840,560]},
    {"label":"195 soffit","cam":[799,1.32,1454],"look":[800,10,1459],"fov":84,"imageSize":[840,560]},
    {"label":"193 soffit","cam":[808,1.32,1454],"look":[807,10,1459],"fov":84,"imageSize":[840,560]},
  ]
};
export default model;
