import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';

// Dewart House. City 49 southwest edge directed from the bow toward the west end.
const model:BuildingModel={
  name:'Windle House',overlay:true,
  facades:[
  {
    "label": "Elmsley front",
    "a": [
      1455.53,
      817.5
    ],
    "b": [
      1440.06,
      807.91
    ],
    "photos": 1
  },
  {
    "label": "West end",
    "a": [
      1440.06,
      807.91
    ],
    "b": [
      1444.96,
      800.09
    ],
    "photos": 1
  },
  {
    "label": "Angled wing",
    "a": [
      1460.62,
      815.874
    ],
    "b": [
      1456.52,
      815.61
    ],
    "photos": 1
  },
  {
    "label": "Portico",
    "a": [
      1447.88,
      812.76
    ],
    "b": [
      1440.06,
      807.91
    ],
    "photos": 1
  }
],
  views:[
  {
    "label": "Institute fall 2016",
    "ref": "fall.jpg",
    "cam": [
      1444,
      1.65,
      827
    ],
    "look": [
      1449,
      4.52,
      812
    ],
    "fov": 81,
    "imageSize": [
      1214,
      628
    ]
  },
  {
    "label": "City 2005 • entrance",
    "ref": "front.png",
    "cam": [
      1436,
      1.65,
      823
    ],
    "look": [
      1446,
      4.6,
      811
    ],
    "fov": 72,
    "imageSize": [
      1110,
      831
    ]
  },
  {
    "label": "City 2000 • west bay",
    "ref": "street.png",
    "cam": [
      1431,
      1.7,
      797.2
    ],
    "look": [
      1442,
      4.6,
      805
    ],
    "fov": 83,
    "imageSize": [
      1110,
      732
    ]
  },
  {
    "label": "Institute 2022 • porch",
    "ref": "porch.jpg",
    "cam": [
      1435,
      1.58,
      815
    ],
    "look": [
      1442,
      4,
      810
    ],
    "fov": 70,
    "imageSize": [
      1104,
      1055
    ]
  }
],
  build(k){
    const [F,W,E]=model.facades!.map(({a,b})=>k.edge(...a,...b));
    const brick='brick:#6c3c32,#9b7965',white='paint:#eadfca',cream='paint:#d7c9ab';
    const slate='shingle:#363432',glass='glass:#354044',iron='paint:#2b2524',red='paint:#8d4633';
    const up=new Vector3(0,1,0);
    const move=(f:Frame,d:number)=>({...f,o:f.o.clone().addScaledVector(f.n,d)});
    for(const f of [F,W,E]){
      k.boxF(f,0,.011,f.len,7.38,.04,.39,brick);
      k.boxF(f,-.013,7.4,f.len+.026,.177,.033,.624,iron);
    }
    const mid=k.at(F,F.len/2,0,-4.61);
    k.hip({cx:mid.x,cz:mid.z,w:18.93,d:9.92,rot:.555},7.72,10.92,slate,.47);
    k.hip({cx:1461.32,cz:811.08,w:10.19,d:9.89,rot:.064},7.64,10.26,slate,.4);
    k.pyramid({cx:1454.02,cz:804.8,w:4.99,d:4.37,rot:.52},7.49,10.63,slate);
    function shutter(f:Frame,x:number,y:number,h:number){
      k.boxF(f,x,y,.54,h,.423,.516,cream);
      for(let i=0;i<18;i++)k.boxF(f,x+.04,y+.079+i*(h-.14)/18,.46,.035,.517,.542,white);
      for(const u of [x,x+.497])k.boxF(f,u,y+.012,.043,h-.024,.544,.558,white);
    }
    function sash(f:Frame,x:number,y:number,w=1.1,h=1.98,z=.415,shutters=true){
      k.window(f,x-w/2,y,w,h,{surround:white,sw:.074,proj:.195,z,glass,frame:cream,panes:[1,2]});
      for(let i=1;i<4;i++)k.boxF(f,x-w/2+i*w/4-.014,y+h/2+.05,.028,h/2-.07,z+.096,z+.119,white);
      for(let i=1;i<3;i++)k.boxF(f,x-w/2+.016,y+h/2+i*h/6,w-.032,.026,z+.097,z+.12,white);
      if(shutters)for(const a of [x-w/2-.632,x+w/2+.092])shutter(f,a,y-.05,h+.1);
    }
    for(const x of [1.34,3.94,10.17,13.16,16.15])sash(F,x,4.91);
    for(const x of [6.94,13.37,16.26])sash(F,x,1.64,1.17,2.07);
    sash(E,2.17,4.8,1.13,1.91);
    sash(E,2.36,2.18,1.62,.74,.414,false);
    k.boxF(k.edge(1456.52,815.61,1455.53,817.5),0,.016,2.14,7.37,.105,.402,brick);
    // Each bay has its own plane for the cheek windows, continuous lip and underside.
    function bay(f:Frame,outline:number[][],bottom:number,top:number,mat:string,oriel=false){
      const pts=outline.map(([x,z])=>k.at(f,x,0,z));
      const at=(y:number)=>pts.map(p=>p.clone().addScaledVector(up,y));
      k.face(at(bottom),mat,up.clone().negate());
      k.face(at(top),slate,up);
      for(let i=1;i<pts.length;i++){
        const a=pts[i-1],b=pts[i],s=k.edge(a.x,a.z,b.x,b.z);
        k.boxF(s,0,bottom+.004,s.len,top-bottom-.011,-.08,0,mat);
        const y=oriel?4.91:1.54,h=oriel?1.98:2.09;
        k.boxF(s,-.012,y-.185,s.len+.024,.124,-.016,.184,white);
        k.boxF(s,-.016,top-.158,s.len+.032,.115,-.028,.201,cream);
        const n=Math.max(1,Math.round(s.len/1.01));
        for(let j=0;j<n;j++)sash(s,s.len*(j+.5)/n,y,s.len/n-.21,h,.011,false);
      }
    }
    bay(F,[[.2,.4],[.97,1.24],[2.08,1.57],[3.22,1.57],[4.33,1.24],[5.1,.4]],.024,4.37,brick);
    bay(F,[[5.76,.41],[6.29,1.12],[7.36,1.12],[7.92,.41]],4.13,7.42,white,true);
    bay(W,[[4.6,.42],[5.33,1.74],[8.09,1.74],[8.84,.42]],.025,3.96,brick);
    const wm=k.at(W,6.72,0,.97);
    k.hip({cx:wm.x,cz:wm.z,w:4.05,d:1.75,rot:-1.011},4.04,5.09,slate,.12);
    sash(W,6.69,5.18,1.13,1.66,.417,false);
    for(const [f,x,w,z] of [[W,2.09,1.79,1.02],[F,1.41,1.39,-3.68],[F,8.19,1.53,-3.82]] as const){
      k.boxF(f,x,.04,w,10.97,z-.86,z,brick);
      for(let i=0;i<3;i++)k.boxF(f,x-.056-i*.043,11.02+i*.124,w+.112+i*.086,.117,z-.951-i*.031,z+.06+i*.052,brick);
    }
    k.crossGable(move(W,.38),5.2,2.04,7.64,8.78,white,slate,white,2.2);
    for(let i=0;i<3;i++)sash(W,5.67+.53*i,7.699,.33,.45,.46,false);
    // Painted porch and recessed panelled entry.
    k.boxF(F,8.21,.018,9.84,1.003,.41,2.43,brick);
    k.boxF(F,8.18,1.025,9.92,.118,.398,2.49,red);
    k.boxF(F,8.06,4.01,10.08,.298,.413,2.62,white);
    k.boxF(F,7.98,4.315,10.24,.122,.35,2.73,iron);
    for(const x of [8.38,11.39,14.92,17.79]){
      const point=k.at(F,x,0,2.245);
      k.ngon(point.x,point.z,.118,1.32,3.86,white,16);
      for(const y of [1.148,3.861])k.boxF(F,x-.191,y,.382,.146,2.059,2.44,cream);
      k.boxF(F,x-.156,1.298,.312,.049,2.087,2.399,white);
    }
    // Stepped fascia over the stair bay and fanlight bars.
    k.boxF(F,8.12,4.045,3.48,.212,2.63,2.887,white);
    k.boxF(F,8.038,4.274,3.64,.107,2.74,2.94,iron);
    const c=9.87;
    k.boxF(F,c-1.08,1.145,2.16,2.47,.402,.535,white);
    k.boxF(F,c-.607,1.152,1.214,2.024,.54,.597,'paint:#985a34');
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)k.boxF(F,c+s*.267-.202,1.31+i*.575,.404,.46,.602,.644,'paint:#754228');
      k.boxF(F,c+s*.831-.154,1.59,.308,1.51,.54,.572,glass);
      for(let i=1;i<4;i++)k.boxF(F,c+s*.831-.15,1.59+i*.38,.3,.027,.575,.61,cream);
    }
    k.window(F,c-.717,3.224,1.434,.569,{shape:'segmental',z:.547,surround:white,glass,sw:.073,proj:.139});
    for(let i=-2;i<=2;i++){
      const a=k.at(F,c,3.247,.681), b=k.at(F,c+i*.249,3.752-Math.abs(i)*.103,.681);
      k.quad(a,b,b.clone().addScaledVector(F.u,.027),a.clone().addScaledVector(F.u,.027),cream,F.n);
    }
    for(let i=0;i<7;i++)k.boxF(F,c-1.24,.013+i*.161,2.48,.158,2.493,4.53-i*.296,red);
    for(const s of [-1,1]){
      const x=c+s*1.21;
      for(let j=0;j<4;j++)k.boxF(F,x,.177+j*.322,.044,.876,4.44-j*.592,4.482-j*.592,iron);
      const p=(z:number,y:number)=>k.at(F,x,y,z);
      k.quad(p(4.53,1.012),p(2.49,2.118),p(2.49,2.174),p(4.53,1.068),iron,F.n);
    }
  }
};
export default model;
