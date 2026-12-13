import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';
const model: BuildingModel={
  name:'Brennan Hall',overlay:true,
  facades:[{"label":"South oriel and stair","a":[1430.76,791.51],"b":[1422.08,791.44],"photos":1},{"label":"South hall lights","a":[1450.05,790.42],"b":[1430.77,790.26],"photos":1},{"label":"West high gable","a":[1418.77,790.83],"b":[1418.85,778.13],"photos":1},{"label":"Student Services court","a":[1423.1,748.25],"b":[1438.09,733.19],"photos":1}],
  views:[{"label":"HP 2021 southwest","cam":[1408,1.65,803],"look":[1428,7.78,791],"fov":67,"ref":"south.png","imageSize":[787,542]},{"label":"Student Services court","cam":[1417.8,1.6,729],"look":[1430,3.05,741],"fov":71,"ref":"gow.jpg","imageSize":[750,406]}],
  build(k){
    const [S,H,W,N]=model.facades!.map(({a,b})=>k.edge(...a,...b));
    const brick='ashlar:#cbb292',sill='ashlar:#decca9',steel='paint:#5b5145',glass='glass:#354047',cap='paint:#789285';
    function panes(f:Frame,x:number,y:number,w:number,h:number,cols:number,rows:number,z:number){
      k.boxF(f,x,y,w,h,z,z+.051,glass);
      for(let i=0;i<=cols;i++)k.boxF(f,x+i*w/cols-.036,y+.012,.072,h-.024,z+.055,z+.146,steel);
      for(let j=0;j<=rows;j++)k.boxF(f,x+.014,y+j*h/rows-.036,w-.028,.072,z+.054,z+.148,steel);
    }
    function opening(f:Frame,x:number,y:number,w:number,h:number,z:number,cols=2,rows=3){
      panes(f,x-w/2,y,w,h,cols,rows,z+.079);
      for(const s of [-1,1])k.boxF(f,x+s*(w/2+.118)-.104,y-.045,.208,h+.094,z+.069,z+.377,brick);
      k.boxF(f,x-w/2-.242,y+h+.054,w+.484,.193,z+.068,z+.41,brick);
      k.boxF(f,x-w/2-.204,y-.177,w+.408,.127,z+.067,z+.48,sill);
    }

    function peak(f:Frame,y:number,h:number,d:number){
      const tip=k.at(f,f.len/2,y+h,d);
      const l=k.at(f,0,y,d),r=k.at(f,f.len,y,d);
      k.face([l,r,tip],brick,f.n);
      for(const x of [0,f.len]){
        const a=k.at(f,x,y,d+.09),b=k.at(f,f.len/2,y+h,d+.09);
        k.quad(a,b,k.at(f,f.len/2,y+h+.155,d+.09),k.at(f,x,y+.155,d+.09),sill,f.n);
      }
    }
    k.boxF(S,0,.01,S.len,13.08,-.23,.35,brick);
    const end=k.edge(1422.08,790.85,1418.77,790.83);
    k.boxF(end,-.145,.011,3.62,13.078,-.26,.302,brick);
    for(const y of [1.29,4.35,10.15]) k.boxF(end,-.11,y,3.571,.122,.31,.482,sill);
    k.boxF(S,S.len-.23,.017,.441,13.069,-.71,.392,sill);
    peak(S,13.08,4.45,.352);
    peak(W,13.08,4.04,.25);
    const slate='paint:#68696a';
    k.gable({cx:1434.3,cz:784.35,w:31.55,d:12.69,rot:.006},13.08,17.12,slate,brick,.167);
    k.gable({cx:1426.42,cz:788.19,w:7.29,d:8.73,rot:Math.PI/2+.008},13.08,17.53,slate,brick,.147);
    k.boxF(W,0,8.42,W.len,4.66,-.17,.248,brick);
    for(const x of [2.56,7.95])for(const s of [-.59,.59])opening(W,x+s,9.68,.67,2.11,.254,1,2);
    k.boxF(H,0,.02,H.len,13.062,-.36,.284,brick);
    for(const y of [3.67,9.64,12.85])k.boxF(H,.012,y,H.len-.02,.181,.291,.538,sill);
    for(let i=0;i<8;i++){
      const x=1.23+i*2.39;
      k.window(H,x,5.18,1.24,3.97,{shape:'round',glass,frame:steel,panes:[2,5],surround:sill,sw:.19,z:.301,proj:.31});
      opening(H,x,1.33,1.34,1.83,.29,2,2);
    }
    for(const x of [3.29,9.69,16.09]){
      k.boxF(H,x-1.48,10.19,2.96,2.14,.31,.759,sill);
      panes(H,x-1.284,10.39,2.568,1.722,4,2,.769);
      k.boxF(H,x-1.61,12.35,3.22,.167,.301,.976,cap);
    }
    const c=S.len/2;
    for(let i=-2;i<=2;i++)opening(S,c+i*1.34,11.16,.775,1.16,.368,1,2);
    for(const y of [4.43,5.59,9.96,10.64])k.boxF(S,.029,y,S.len-.058,.158,.374,.621,sill);
    // Canted bay around the stair axis
    const point=(u:number,z:number)=>k.at(S,c+u,0,z);
    for(const [u,v,z,q,n] of [[-3.64,-2.25,.42,1.84,2],[-2.25,2.25,1.84,1.84,4],[2.25,3.64,1.84,.42,2]]){
      const a=point(u,z),b=point(v,q),f=k.edge(a.x,a.z,b.x,b.z);
      k.boxF(f,0,5.64,f.len,4.91,-.56,.012,brick);
      for(const y of [5.78,9.49,10.44])k.boxF(f,-.04,y,f.len+.08,.137,.019,.171,sill);
      for(let i=0;i<n;i++){
        const w=f.len/n;
        panes(f,i*w+.147,6.15,w-.294,3.05,1,3,.035);
        k.boxF(f,i*w+.024,6.016,.105,3.29,.03,.232,sill);
      }
    }
    k.boxF(S,c-2.31,5.623,4.62,4.8,.356,1.313,brick);
    k.boxF(S,c-.511,4.706,1.022,.757,.42,.73,sill);
    k.boxF(S,c-.313,4.83,.626,.484,.732,.785,cap);
    // Pointed stone reveal
    panes(S,c-1.107,1.27,2.214,2.02,4,2,.412);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const z=.85+j*.165,r=1.13+j*.19;
        k.boxF(S,c+s*(r+.09)-.088,1.22,.176,2.072,.39,z,sill);
        const at=(i:number,t:number,d:number)=>k.at(S,c+s*(r+t)*(1-(i/16)**1.53),3.29+(1.028+j*.173+t*.94)*i/16,d);
        for(let i=0;i<16;i++){
          k.quad(at(i,0,z),at(i,.18,z),at(i+1,.18,z),at(i+1,0,z),sill,S.n);
          k.quad(at(i,0,z),at(i,0,.433),at(i+1,0,.433),at(i+1,0,z),brick,S.u.clone().multiplyScalar(-s));
          if(!j)k.quad(at(i,0,.441),at(i+1,0,.441),k.at(S,c,3.29+1.028*(i+1)/16,.441),k.at(S,c,3.29+1.028*i/16,.441),glass,S.n);
        }
      }
      k.boxF(S,c+s*.135-.031,1.94,.062,.57,.578,.649,steel);
    }
    for(let i=0;i<8;i++){
      k.boxF(S,c-1.88,.018,3.76,1.24-i*.155,.382,1.73+i*.34,sill);
      for(const s of [-1,1])k.boxF(S,c+s*2.168-.26,.017,.52,1.71-i*.151,1.396+i*.34,1.731+i*.34,brick);
    }
    for(const s of [-1,1])for(let i=0;i<3;i++)k.boxF(S,c+s*3.38-.918,.012,1.836,1.45-i*.38,.476,1.4+i*.617,brick);
    const pale='paint:#c8c5ba';
    k.boxF(N,0,.023,N.len,2.719,-.19,.291,pale);
    panes(N,2.38,.142,16.6,2.42,18,2,.31);
    for(const x of [5.07,10.57,16.07])k.boxF(N,x,.015,.446,2.701,.466,1.131,steel);
    for(const x of [11.92,12.16])k.boxF(N,x,.88,.046,.64,.472,.624,sill);
    k.boxF(N,-.07,2.743,N.len+.14,.384,-.16,2.321,pale);
    k.boxF(N,0,3.135,N.len,4.357,-.218,1.97,pale);
    for(let i=0;i<21;i++){
      const x=.66+i*.993;
      panes(N,x-.26,3.98,.52,2.943,1,2,1.982);
      k.boxF(N,x-.503,3.141,.193,4.33,1.981,2.357,pale);
      k.boxF(N,x-.31,3.16,.788,.747,1.988,2.294,pale);
      k.boxF(N,x-.31,6.999,.788,.484,1.988,2.309,pale);
    }
    k.boxF(N,-.102,7.501,N.len+.204,.297,-.66,2.43,cap);
  }
};
export default model;
