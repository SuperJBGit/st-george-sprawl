import type {Kit,Frame} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

// August 2026 retention at 197 and 199 College. Coordinator must bind the
// obsolete unnamed City part 2990 to this name for the open apertures.
const brick='brick:#e58c65,#c27256',burnt='brick:#d97f5d,#c67250',stone='paint:#dec9a7',steel='paint:#504e49',inner='paint:#5b382b';
const metal='paint:#b7baad',wood='paint:#b8926b',green='paint:#628473',pale='paint:#ccc3ad';
function build(k:Kit){
  const n=k.edge(785,1460.33,796.8,1460.33,[0,-1]);
  // A beam with four longitudinal faces and closed ends in the local elevation.
  function member(f:Frame,x:number,y:number,X:number,Y:number,r:number,b:number,d:number,m:string){
    const len=Math.hypot(X-x,Y-y),a=(Y-y)*r/len,c=(x-X)*r/len;
    const pts=(z:number)=>[[x-a,y-c],[x+a,y+c],[X+a,Y+c],[X-a,Y-c]].map(([u,v])=>k.at(f,u,v,z));
    const p=pts(b),q=pts(d);
    k.face(p,m,f.n.clone().negate()); k.face(q,m,f.n);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      k.quad(p[i],p[j],q[j],q[i],m,p[i].clone().add(p[j]).multiplyScalar(.5).sub(k.at(f,(x+X)/2,(y+Y)/2,b)));
    }
  }
  function aperture(f:Frame,a:number,w:number,y:number,h:number,sill:number,head:number,margin:number,m:string){
    const opening=w-2*margin;
    // No backing plane, both jambs and intrados have real thickness.
    k.boxF(f,a,y,w,sill-y,-.306,.002,m);
    for(const t of [a,a+w-margin])k.boxF(f,t,sill,margin,head-sill,-.305,0,m);
    k.boxF(f,a,head,w,y+h-head,-.307,.004,m);
    k.boxF(f,a+margin-.073,sill-.086,opening+.146,.101,-.282,.125,stone);
    k.boxF(f,a+margin-.048,head+.016,opening+.096,.133,.006,.071,burnt);
  }
  for(const [t,m] of [[1.89,brick],[9.91,burnt]] as const){
    const f=k.edge(785+t-1.147,1459.29,785+t+1.147,1459.29,[0,-1]);
    aperture(f,0,f.len,.028,8.55,5.15,7.54,.594,m);
    aperture(f,0,f.len,8.55,1.97,8.49+.164,9.992,.694,m);
    for(const s of [-1,1]){
      const side=k.edge(785+t+1.147*s,1459.29,785+t+1.86*s,1460.33,[s,-1]);
      aperture(side,0,side.len,.019,8.56,5.137,7.562,.311,m);
      k.boxF(side,0,8.579,side.len,.562,-.319,.03,m);
      k.boxF(side,-.04,9.14,side.len+.114,.125,-.355,.19,stone);
      // Outer cheeks and the short surviving eave over the splayed lights.
      const top=k.edge(785+t+1.147*s,1459.29,785+t+1.147*s,1460.3,[s,0]);
      k.boxF(top,0,8.61,top.len,1.92,-.162,.007,m);
      member(n,t,12.26,t+s*2.205,9.105,.109,-.27,1.415,t<4?pale:green);
      member(n,t,12.119,t+s*2.15,9.051,.077,1.197,1.42,steel);
      member(n,t,12.351,t+s*2.255,9.154,.034,-.32,1.54,steel);
    }
    // Close narrow triangular cheeks directly under the two folded verges.
    for(const s of [-1,1]){
      const wing=(d:number)=>[k.at(f,1.147+s*1.14,9.067,d),k.at(f,1.147+s*2.148,9.067,d),k.at(f,1.147+s*1.14,10.568,d)];
      const front=wing(-.26),back=wing(-.529);
      k.face(front,m,f.n);k.face(back,m,f.n.clone().negate());
      for(let j=0;j<3;j++){
        const q=(j+1)%3;
        k.quad(front[j],front[q],back[q],back[j],inner,front[j].clone().add(front[q]).multiplyScalar(.5).sub(k.at(f,1.147+s*1.5,9.54,-.26)));
      }
    }
    const tri=(d:number)=>[k.at(f,-.12,10.52,d),k.at(f,f.len+.12,10.52,d),k.at(f,f.len/2,12.203,d)];
    const p=tri(.003),q=tri(-.29);
    k.face(p,m,f.n);k.face(q,m,f.n.clone().negate());
    for(let i=0;i<3;i++){
      const j=(i+1)%3;
      k.quad(p[i],p[j],q[j],q[i],inner,p[i].clone().add(p[j]).multiplyScalar(.5).sub(k.at(f,f.len/2,11,.003)));
    }
    for(const x of [.041,2.174])k.boxF(f,x,8.585,.107,1.726,-.415,.018,m);
    k.boxF(f,.418,10.171,1.458,.203,-.025,.146,stone);
    k.boxF(f,.523,8.437,1.248,.089,-.013,.102,stone);
    k.boxF(f,.367,7.602,1.56,.127,.01,.08,burnt);
    for(const a of [.105,2.046])k.boxF(f,a,5.046,.137,2.83,-.018,.061,burnt);
    // Full-height interior scaffold visible through the empty windows.
    for(const a of [.128,2.094]){
      k.boxF(f,a,4.98,.082,5.668,-1.183,-1.016,steel);
      for(const y of [5.023,8.128,10.282])k.boxF(f,a-.019,y,.12,.098,-1.16,-.129,steel);
    }
    for(const y of [5.91,6.94,8.19,9.33])k.boxF(f,.116,y,2.061,.066,-1.084,-1.01,steel);
    member(f,.177,5.21,2.14,7.85,.051,-1.14,-1.088,steel);
    if(t<4)member(f,.177,8.41,2.14,10.53,.044,-1.081,-1.009,wood);
  }
  for(const t of [3.75,5.9])aperture(n,t,2.15,.032,7.91,4.94,7.31,.523,brick);
  k.boxF(n,3.724,7.942,4.356,.195,-.334,.135,stone);
  k.boxF(n,3.713,4.812,4.378,.142,-.312,.158,stone);
  for(const x of [.032,3.684,7.996,11.667]){
    const f=k.edge(785+x,1460.33,785+x,1461.35,[x<5.9?-1:1,0]);
    k.boxF(f,0,.015,f.len,8.71,-.133,.131,brick);
    k.boxF(n,x,3.29,.082,6.21,-.588,-.398,steel);
  }
  k.boxF(n,3.646,9.456,4.496,.098,-.538,-.395,steel);
  member(n,3.68,7.968,5.023,9.49,.049,-.669,-.549,steel);
  member(n,6.709,9.49,8.028,7.968,.049,-.67,-.546,steel);
  for(const x of [3.69,7.925]){
    k.boxF(n,x,7.931,.125,1.619,-.046,.048,steel);
    for(const y of [7.962,9.465])k.boxF(n,x-.01,y,.145,.089,-.672,.024,steel);
  }
  for(const x of [3.696,5.374])for(const y of [5.036,7.266])k.boxF(n,x,y,.139,.12,-.669,-.209,steel);
  member(n,3.678,5.03,5.418,7.347,.057,-.645,-.537,steel);
  // Dated sidewalk shed confined to the property edge. No posts in path 826.
  k.boxF(n,0,.012,11.8,3.361,1.232,1.369,wood);
  k.boxF(n,-.04,3.373,11.88,.167,1.131,3.386,wood);
  for(const d of [1.43,2.31,3.28])k.boxF(n,-.06,3.211,11.92,.162,d,d+.092,steel);
  for(let i=0;i<=4;i++){
    const t=.06+i*2.914;
    k.boxF(n,t,.006,.056,4.105,3.171,3.239,metal);
    k.boxF(n,t-.063,.002,.182,.044,3.108,3.298,steel);
    k.boxF(n,t-.041,3.113,.138,.098,1.364,3.335,metal);
    for(const y of [1.12,2.82,3.594])k.boxF(n,t-.021,y,.099,.093,3.137,3.286,metal);
  }
  for(const y of [1.141,2.844,3.616])k.boxF(n,0,y,11.8,.046,3.219,3.259,metal);
  for(const x of [.04,3.81,7.82,11.59])k.boxF(n,x,0,.099,3.364,1.374,1.432,wood);
  const colors=['#30847d','#525164','#c48943','#40374c','#874943','#265c87','#315177','#4d6684','#795145','#594851','#847660','#263932'];
  for(let i=0;i<12;i++){
    const x=.089+i*.972;
    k.boxF(n,x,.53,.948,2.233,1.37,1.391,'paint:'+colors[i]);
    for(const [y,w] of [[.74,.61],[.89,.67],[2.49,.714]])k.boxF(n,x+.112,y,w,.044,1.392,1.401,pale);
    k.boxF(n,x+.132,1.149,.667,.933,1.392,1.402,'paint:'+colors[(i+5)%12]);
  }
}

const model:BuildingModel={name:"199 College Street",overlay:false,build,
  facades:[{"label":"Retained gables 197 and 199","a":[785,1459.29],"b":[796.8,1459.29],"photos":2},{"label":"Theory edge","a":[785,1460.33],"b":[785,1461.35],"photos":1},{"label":"195 edge","a":[796.8,1460.33],"b":[796.8,1461.35],"photos":1}],
  views:[
  {"label":"August retained front","cam":[794.1,2.51,1443.62],"look":[795.43,3.69,1463.62],"fov":109,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=yBULHVqm0YXV5JHHf2lziw&heading=161&pitch=5&fov=82"},
  {"label":"August Theory junction","cam":[794.1,2.51,1444.1],"look":[774.84,5.82,1451.28],"fov":111,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=yBULHVqm0YXV5JHHf2lziw&heading=238&pitch=10&fov=80"},
  {"label":"West low","cam":[781.9,1.39,1454],"look":[789,5.8,1459],"fov":98,"imageSize":[960,600]},
  {"label":"East low","cam":[799.5,1.41,1454.5],"look":[792,5.6,1459],"fov":96,"imageSize":[960,600]},
  {"label":"West reveal","cam":[783.18,1.41,1458],"look":[786.8,6.7,1459.77],"fov":87,"imageSize":[960,600]},
  {"label":"East reveal","cam":[797.5,1.32,1458],"look":[794.87,6.68,1459.9],"fov":92,"imageSize":[960,600]},
  {"label":"Walk west","cam":[785.34,1.41,1457.92],"look":[792,2.13,1458],"fov":91,"imageSize":[960,600]},
  {"label":"Walk east","cam":[796.17,1.37,1458.16],"look":[789,2.42,1457.88],"fov":95,"imageSize":[960,600]},
  {"label":"Centre lintel","cam":[791,1.38,1455],"look":[790.6,6.17,1460],"fov":85,"imageSize":[960,600]},
  {"label":"Gable eave","cam":[788.1,1.27,1453.8],"look":[786.9,9.5,1459],"fov":90,"imageSize":[960,600]},
  {"label":"East eave","cam":[794.37,1.3,1453.85],"look":[795.07,9.6,1459.31],"fov":87,"imageSize":[960,600]},
  {"label":"Lane clearance","cam":[782.31,1.36,1466],"look":[785,5.02,1459.55],"fov":89,"imageSize":[960,600]},
  {"label":"195 gap","cam":[797.38,1.33,1464],"look":[796.35,5.02,1459.55],"fov":81,"imageSize":[960,600]},
  ]
};
export default model;
