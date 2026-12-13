import { Vector3 } from 'three';
import type { Frame } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
const facades: NonNullable<BuildingModel['facades']> = [
  {
    "label": "St Joseph folded hoods",
    "a": [
      1387.64,
      912.23
    ],
    "b": [
      1437.3,
      911.06
    ],
    "photos": 1
  },
  {
    "label": "Sheltered library entrance",
    "a": [
      1387.64,
      912.23
    ],
    "b": [
      1420.1,
      911.47
    ],
    "photos": 1
  },
  {
    "label": "Northeast screen",
    "a": [
      1420.1,
      911.47
    ],
    "b": [
      1437.3,
      911.06
    ],
    "photos": 1
  },
  {
    "label": "West front return",
    "a": [
      1387.99,
      925.75
    ],
    "b": [
      1387.64,
      912.23
    ],
    "photos": 1
  },
  {
    "label": "West core crown",
    "a": [
      1387.99,
      925.75
    ],
    "b": [
      1388.54,
      947.11
    ],
    "photos": 1
  },
  {
    "label": "East wing",
    "a": [
      1437.3,
      911.06
    ],
    "b": [
      1437.55,
      925.01
    ],
    "photos": 1
  },
  {
    "label": "East service spine",
    "a": [
      1437.55,
      925.01
    ],
    "b": [
      1437.93,
      946.36
    ],
    "photos": 1
  },
  {
    "label": "East lane band",
    "a": [
      1437.93,
      946.36
    ],
    "b": [
      1438.17,
      959.93
    ],
    "photos": 1
  }
];
const model: BuildingModel = {name:"John M. Kelly Library - St. Michael’s College", overlay:true, facades, views:[
  {
    "label": "Leaf-off east approach",
    "cam": [
      1457,
      1.7,
      888
    ],
    "look": [
      1430,
      7.8,
      920
    ],
    "fov": 52,
    "imageSize": [
      1179,
      900
    ],
    "ref": "ref6.jpeg"
  },
  {
    "label": "St Joseph west forecourt",
    "cam": [
      1391,
      1.55,
      900
    ],
    "look": [
      1400,
      5.2,
      911
    ],
    "fov": 106,
    "imageSize": [
      500,
      375
    ],
    "ref": "ref3.webp"
  },
  {
    "label": "Entrance and soffit",
    "cam": [
      1395,
      1.7,
      903
    ],
    "look": [
      1405,
      4.3,
      911
    ],
    "fov": 86,
    "imageSize": [
      1366,
      1025
    ],
    "ref": "ref2.jpeg"
  },
  {
    "label": "West porch end",
    "cam": [
      1400,
      1.65,
      904
    ],
    "look": [
      1391,
      2.1,
      908
    ],
    "fov": 66,
    "imageSize": [
      1024,
      768
    ],
    "ref": "ref5.jpeg"
  },
  {
    "label": "Raking light on hoods",
    "cam": [
      1413,
      1.65,
      904
    ],
    "look": [
      1426,
      12,
      908
    ],
    "fov": 56,
    "imageSize": [
      1024,
      931
    ],
    "ref": "ref8.jpeg"
  }
],
  build(k) {
    const concrete='concrete:#b9afa0', shaded='concrete:#958b80', rib='concrete:#afa494';
    const glass='glass:#35414a', metal='paint:#413d39', cap='paint:#748781';
    const frames=facades.map(({a,b},i)=>k.edge(...a,...b,i===4?[-1,0]:undefined));
    const [N,,,W,WC,E,EC,L]=frames;
    // The City slab stays behind the storefront. Carry the upper drum out over it.
    function bank(F:Frame,start:number,end:number,count:number,d:number,base:number,rows:number,top:number) {
      const pitch=(end-start)/count, rise=(top-base-.48)/rows;
      const box=(x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>
        k.boxF(F,x,y,w,h,d+a,d+b,m);
      box(start,base,end-start,top-base,-.31,0,concrete);
      box(start-.025,top,end-start+.05,.105,-.12,.115,cap);
      for(let r=0;r<rows;r++){
        const y=base+r*rise;
        for(let i=0;i<count;i++){
          const x=start+i*pitch, c=x+pitch/2, w=pitch*.64;
          box(c-w/2,y+1.39,w,1.88,.006,.042,metal);
          box(c-w/2+.056,y+1.45,w-.112,1.76,.043,.061,glass);
          box(c-w/2-.012,y+1.26,w+.024,.13,.015,.19,shaded);
          box(c-pitch*.49,y+3.28,pitch*.98,.32,.004,.69,rib);
          for(const side of [-1,1]){
            const a=c+side*w/2-(side<0?.195:0);
            const point=(u:number,h:number,z:number)=>k.at(F,a+u,y+h,d+z);
            const left=[point(0,.74,.002),point(0,.74,.24),point(0,3.28,.69),point(0,3.28,.002)];
            const right=left.map(v=>v.clone().addScaledVector(F.u,.195));
            k.quad(left[0],left[1],left[2],left[3],rib,F.u.clone().negate());
            k.quad(right[0],right[1],right[2],right[3],rib,F.u);
            k.quad(left[1],right[1],right[2],left[2],concrete,F.n);
            k.quad(left[0],right[0],right[1],left[1],shaded,new Vector3(0,-1,0));
          }
          box(c-.027,y+.01,.054,1.19,.001,.024,rib);
        }
      }
    }
    const d=3.48, split=32.46;
    bank(N,-.44,N.len+.44,38,d,3.72,3,15.96);
    bank(E,-3.44,E.len,13,.48,3.724,3,15.965);
    bank(W,0,W.len+3.42,13,.47,3.728,3,15.97);
    // Close the overhang at the ends and cap the existing low City roof.
    k.boxF(N,-.15,3.54,N.len+.3,12.36,-.28,3.16,concrete);
    k.boxF(N,0,13.18,N.len,2.73,-13.8,-.29,concrete);
    k.boxF(N,-.39,3.5,N.len+.78,.21,-.03,3.44,shaded);
    for(let i=0;i<24;i++){
      const x=i*1.35;
      k.boxF(N,x,.22,1.346,3.26,.12,.23,i<5?shaded:'glass:#23282a');
      k.boxF(N,x,.23,.074,3.25,.24,.34,metal);
      k.boxF(N,x+.076,2.62,1.27,.097,.235,.32,metal);
      if(i>=5){
        k.boxF(N,x+.076,.22,1.27,.22,.24,.31,metal);
        if(i>=10&&i<14){
          k.boxF(N,x+.082,.46,1.24,2.14,.25,.3,'paint:#28302f');
          k.boxF(N,x+(i%2?.21:1.17),1.02,.044,.66,.3,.42,'paint:#bdb5a4');
        }
      }else for(let j=1;j<13;j++)k.boxF(N,x+j*.103,.24,.045,2.34,.231,.28,rib);
      if(i%2===0)k.boxF(N,x+.38,3.46,.24,.039,1.61,1.85,'paint:#fff0c7');
    }
    for(const x of [6.75,13.5,20.25,27,32.05]){
      k.boxF(N,x-.29,.217,.58,3.28,2.47,3.05,concrete);
      for(let j=0;j<8;j++)k.boxF(N,x-.27+j*.069,.225,.034,3.26,3.051,3.078,rib);
      k.boxF(N,x-.49,3.36,.98,.135,2.27,3.25,rib);
    }
    k.boxF(N,1.55,.012,30.87,.197,.02,4.21,'concrete:#938f88');
    k.boxF(N,1.56,.109,30.83,.103,4.211,4.25,'paint:#dfb553');
    const ramp=(x:number,z:number,y:number)=>k.at(N,x,y,z);
    k.quad(ramp(-.02,.3,.21),ramp(1.55,.3,.21),ramp(1.55,4.49,.016),ramp(-.02,4.49,.016),rib,new Vector3(0,1,0));
    // Mast brackets and blue wayfinding panels, no photographic texture.
    for(const x of [8.15,26.4]){
      k.boxF(N,x,3.91,.94,4.52,4.23,4.27,'paint:#163468');
      for(const h of [3.87,8.44])k.boxF(N,x-.04,h,1.02,.035,4.19,4.32,metal);
      for(const h of [3.93,8.34])k.boxF(N,x+.42,h,.076,.08,3.49,4.22,metal);
      const letters=['101101110101101','111100110100111','100100100100111','100100100100111','101101010010010'];
      letters.forEach((bits,i)=>[...bits].forEach((bit,j)=>{
        if(bit==='1')k.boxF(N,x+.58-(j%3)*.13,7.91-i*.78-Math.floor(j/3)*.11,.124,.104,4.271,4.28,'paint:#ede7d8');
      }));
    }
    // Close the upper core shoulders seen above the north parapet.
    const shoulder=k.edge(1387.99,925.75,1437.55,925.01);
    for(const start of [0,43.5]){
      k.boxF(shoulder,start,15.91,6.06,3.94,.13,.4,concrete);
      for(let j=0;j<7;j++)k.boxF(shoulder,start+.25+j*.83,15.94,.118,3.88,.41,.52,rib);
    }
    function screen(F:Frame,s:number,t:number,z:number){
      k.boxF(F,s,.004,t-s,3.48,.105,z-.37,shaded);
      k.boxF(F,s,2.78,t-s,.69,z-.36,z-.26,glass);
      const n=Math.ceil((t-s)/.112);
      for(let i=0;i<n;i++){
        const x=s+i*(t-s)/n, w=(t-s)/n;
        const p=(u:number,y:number,b:number)=>k.at(F,x+u,y,z+b);
        k.quad(p(0,.008,.19),p(w,.008,.19),p(w,2.78,-.04),p(0,2.78,-.04),i%2?rib:shaded,F.n);
        if(i%24===0)k.boxF(F,x,2.79,.058,.68,z-.24,z-.035,metal);
      }
    }
    screen(N,split,N.len+.42,3.45);
    screen(E,-3.39,E.len,.68);
    screen(EC,0,EC.len-4.1,.69);
    k.boxF(EC,EC.len-4.1,.01,4.1,3.43,.103,.21,shaded);
    k.boxF(EC,EC.len-2.89,.02,1.62,2.74,.22,.24,metal);
    for(const x of [EC.len-4.09,EC.len-.67])k.boxF(EC,x,.013,.65,3.45,.23,.88,concrete);
    for(const F of [EC,WC]){
      const y=F===EC?3.49:15.99;
      k.boxF(F,0,y,F.len,19.85-y,.11,.42,concrete);
      for(let x=.13;x<F.len-.16;x+=.83)k.boxF(F,x,y+.02,.134,19.81-y,.421,.575,rib);
      k.boxF(F,0,19.86,F.len,.09,.08,.51,cap);
    }
    screen(L,0,L.len,.67);
    k.boxF(L,0,3.496,L.len,4.17,.12,.41,shaded);
    bank(L,0,L.len,10,.475,7.67,1,11.88);
  }
};
export default model;
