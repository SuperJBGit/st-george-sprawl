import {Vector3} from 'three';
import type {Frame} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

export default {
 name:'Ontario Institute for Studies in Education (University of Toronto)',
 facades:[{"label": "Bloor podium and sheltered approach", "a": [804.7, 406.9], "b": [837.4, 406.8], "photos": 5}, {"label": "West approach and tower", "a": [804.7, 406.9], "b": [804.1, 341.1], "photos": 2}, {"label": "Prince Arthur ramp and tower", "a": [800.1, 295.4], "b": [824.8, 295.2], "photos": 1}, {"label": "Bedford podium and stair", "a": [837.4, 406.8], "b": [837.8, 338.5], "photos": 3}],
 views:[
  {
    "label": "Winter Bloor",
    "ref": "https://commons.wikimedia.org/wiki/File:Oise_(4253465802).jpg",
    "cam": [
      820,
      1.65,
      458
    ],
    "look": [
      821,
      19,
      406
    ],
    "fov": 48,
    "imageSize": [
      720,
      960
    ]
  },
  {
    "label": "Renewed southwest",
    "ref": "https://arido.ca/arido-award-ontario-institute-for-studies-in-education-lobby-and-entrance/",
    "cam": [
      800.3,
      1.64,
      438
    ],
    "look": [
      817,
      20,
      405
    ],
    "fov": 46,
    "imageSize": [
      623,
      960
    ]
  },
  {
    "label": "Sign low",
    "ref": "https://commons.wikimedia.org/wiki/File:OISE_2,_Toronto,_Ontario,_Canada_(52987802232).jpg",
    "cam": [
      808.9,
      1.46,
      410.6
    ],
    "look": [
      809.3,
      11.5,
      407
    ],
    "fov": 84,
    "imageSize": [
      960,
      723
    ]
  },
  {
    "label": "University approach",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2026-04/surface-level-entrance-bloor-street-west.png",
    "cam": [
      811.4,
      1.58,
      421
    ],
    "look": [
      815.1,
      4.08,
      406
    ],
    "fov": 84,
    "imageSize": [
      960,
      646
    ]
  },
  {
    "label": "Evening west corner",
    "ref": "https://arido.ca/arido-award-ontario-institute-for-studies-in-education-lobby-and-entrance/",
    "cam": [
      801,
      1.58,
      419
    ],
    "look": [
      808.6,
      4.62,
      406.5
    ],
    "fov": 33,
    "imageSize": [
      640,
      960
    ]
  },
  {
    "label": "Inside west walk",
    "ref": "https://arido.ca/arido-award-ontario-institute-for-studies-in-education-lobby-and-entrance/",
    "cam": [
      809.27,
      2.12,
      403.68
    ],
    "look": [
      806.6,
      2.39,
      403.8
    ],
    "fov": 98,
    "imageSize": [
      960,
      852
    ]
  },
  {
    "label": "Southeast",
    "ref": "https://commons.wikimedia.org/wiki/File:Ontario_Institute_for_Studies_in_Education_(5769840303).jpg",
    "cam": [
      855,
      1.5,
      425
    ],
    "look": [
      831,
      12.6,
      408
    ],
    "fov": 61,
    "imageSize": [
      717,
      960
    ]
  },
  {
    "label": "Stadium",
    "ref": "https://commons.wikimedia.org/wiki/File:Varsity_Stadium,_U_of_T_St._George_(4448136129).jpg",
    "cam": [
      914,
      5.3,
      492
    ],
    "look": [
      837,
      8,
      404
    ],
    "fov": 49,
    "imageSize": [
      960,
      720
    ]
  },
  {
    "label": "Bedford visitor lot",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2026-04/east-parking-lot.png",
    "cam": [
      865,
      1.62,
      378.2
    ],
    "look": [
      837.4,
      9.8,
      379
    ],
    "fov": 68,
    "imageSize": [
      960,
      646
    ]
  },
  {
    "label": "Garage and west return",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2024-10/underground-lot-us.JPG",
    "cam": [
      803.35,
      1.64,
      274.66
    ],
    "look": [
      811.96,
      7.06,
      292.72
    ],
    "fov": 58,
    "imageSize": [
      960,
      682
    ]
  },
  {
    "label": "West low",
    "ref": "https://arido.ca/arido-award-ontario-institute-for-studies-in-education-lobby-and-entrance/",
    "cam": [
      798,
      1.18,
      410
    ],
    "look": [
      810,
      3.3,
      407
    ],
    "fov": 84,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "East low",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2026-04/surface-level-entrance-bloor-street-west.png",
    "cam": [
      834,
      1.18,
      410.5
    ],
    "look": [
      819,
      2.59,
      406
    ],
    "fov": 85,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Letter underside",
    "ref": "https://commons.wikimedia.org/wiki/File:OISE_2,_Toronto,_Ontario,_Canada_(52987802232).jpg",
    "cam": [
      807.92,
      0.77,
      409.9
    ],
    "look": [
      809,
      6.5,
      406.7
    ],
    "fov": 85,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "West entrance turn",
    "ref": "https://arido.ca/arido-award-ontario-institute-for-studies-in-education-lobby-and-entrance/",
    "cam": [
      807,
      1.65,
      405.1
    ],
    "look": [
      809.4,
      2.12,
      399
    ],
    "fov": 86,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "East steps",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2026-04/east-parking-lot.png",
    "cam": [
      843,
      1.18,
      384
    ],
    "look": [
      836.1,
      2,
      379
    ],
    "fov": 87,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Ramp crest",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2024-10/underground-lot-us.JPG",
    "cam": [
      811.48,
      1.2,
      286.73
    ],
    "look": [
      814.57,
      2.84,
      296.98
    ],
    "fov": 81,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Four folded lights",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2024-10/underground-lot-us.JPG",
    "cam": [
      807.2,
      1.62,
      282.9
    ],
    "look": [
      816.34,
      11.65,
      296.84
    ],
    "fov": 43,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "West approach along apron",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2024-10/underground-lot-us.JPG",
    "cam": [
      802.46,
      1.23,
      289.63
    ],
    "look": [
      808.14,
      2.39,
      296.89
    ],
    "fov": 78,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "East approach to ramp",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2024-10/underground-lot-us.JPG",
    "cam": [
      822.37,
      1.2,
      289.41
    ],
    "look": [
      815.02,
      2.89,
      297.03
    ],
    "fov": 86,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Cheek and soffit",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2024-10/underground-lot-us.JPG",
    "cam": [
      811.13,
      0.81,
      294.24
    ],
    "look": [
      815.26,
      4.83,
      298.42
    ],
    "fov": 78,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Dark return",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2024-10/underground-lot-us.JPG",
    "cam": [
      804.36,
      1.56,
      290.32
    ],
    "look": [
      805.62,
      2.15,
      297.14
    ],
    "fov": 77,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Pier roundel",
    "ref": "https://www.oise.utoronto.ca/home/sites/default/files/2024-10/underground-lot-us.JPG",
    "cam": [
      815.54,
      1.58,
      291.47
    ],
    "look": [
      816.45,
      2.59,
      296.57
    ],
    "fov": 53,
    "imageSize": [
      960,
      640
    ]
  }
],
 build(k){
  const warm='paint:#af9d83', joint='paint:#675a4a', rib='paint:#9e8c76', stone='paint:#d2ccbf';
  const white='paint:#ece7d7', silver='metal:#92908d', blue='glass:#2b3548', lobby='glass:#20282c', bronze='paint:#84513c';
  const black='paint:#393536', grey='paint:#afa899', cap='paint:#696663', red='paint:#c16a50', brick='brick:#9f5e49,#bc886d';
  const up=new Vector3(0,1,0), down=new Vector3(0,-1,0);
  const S=k.edge(805.25,407.25,837.65,407.25,[0,1]),W=k.edge(805.25,407.25,805.25,341,[-1,0]);
  const E=k.edge(837.65,407.25,837.65,340,[1,0]),N=k.edge(800.75,297.3,824.35,297.3,[0,-1]);
  function box(f:Frame,x:number,y:number,w:number,h:number,a:number,b:number,m:string){k.boxF(f,x,y,w,h,a,b,m)}
  function plate(f:Frame,x:number,y:number,w:number,h:number,d:number,m:string){
   k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);
  }
  function floor(f:Frame,x:number,y:number,w:number,a:number,b:number,m:string,top=false){
   k.quad(k.at(f,x,y,a),k.at(f,x+w,y,a),k.at(f,x+w,y,b),k.at(f,x,y,b),m,top?up:down);
  }
  // Stepped City parts. Leave the unsighted lower north walls as plain mass.
  k.prism([[785.62,296.71],[800.74,296.71],[800.74,340],[805.18,340.09],[805.18,342],[785.62,342]],.01,19.49,warm,cap);
  k.prism([[805.25,340],[837.65,340],[837.65,407.25],[805.25,407.25]],5.06,19.5,joint,cap);
  floor(S,0,5.06,S.len,-67.25,0,white);
  k.prism([[809.34,341],[835.3,341],[835.3,401.94],[809.34,401.94]],.012,5.055,joint);
  k.prism([[800.75,297.3],[824.35,297.3],[824.35,340.02],[800.75,340.02]],5.095,49.4,stone,cap);
  floor(N,0,5.095,N.len,-42.72,0,grey);
  k.prism([[800.75,305],[824.35,305],[824.35,339.98],[800.75,339.98]],.009,5.09,grey);
  k.prism([[809.35,340.04],[832.84,340.04],[832.84,401.26],[809.35,401.26]],19.51,49.4,stone,cap);
  k.prism([[816.33,339.8],[832.64,339.8],[832.85,352.42],[824.96,352.56],[824.98,358.85],[816.7,358.98]],49.41,54.5,grey,cap);
  // Paired folded lights, with a real diagonal sill and a central projecting blade.
  function tower(f:Frame,count:number,rows:number,base:number){
   const pitch=f.len/count,dy=(48.3-base)/rows;
   for(let j=0;j<count;j++){
    const x=j*pitch+.91,w=(pitch-1.82)/2;
    box(f,x-.92,base,.955,49.37-base,-.02,.624,stone);
    box(f,x+2*w-.036,base,.915,49.37-base,-.019,.622,stone);
    box(f,x-.10,48.31,w*2+.2,1.31,-.018,1.045,stone);
    box(f,x-.12,48.21,w*2+.24,.09,.12,1.071,grey);
    for(let i=0;i<rows;i++){
     if(f===N&&j===0&&i<4)continue;
     const y=base+i*dy;
     plate(f,j*pitch+.01,y+.015,.92,.024,.638,grey);
     for(let h=0;h<2;h++){
      const l=x+h*w,r=l+w,mid=l+w/2;
      const p=(t:number,v:number,d:number)=>k.at(f,t,y+dy*v,d);
      const lo=p(mid,.243,.81),hi=p(mid,.81,.81);
      for(const s of [l,r]){
       const a=p(s,.243,.126),b=p(s,.81,.126);
       k.quad(a,b,hi,lo,f===N?((i+j+h)%4===0?'glass:#54677c':'glass:#3e5063'):(i+j+h)%6===0?'glass:#4a5669':blue,f.n);
       k.face([p(s,0,.114),p(mid,0,.114),lo],stone,f.n);
       k.face([p(s,0,.114),lo,a],grey,f.n);
       k.quad(b,hi,p(mid,1,.114),p(s,1,.114),stone,f.n);
       k.quad(p(s,.242,.137),p(s,.265,.137),p(mid,.265,.822),p(mid,.242,.822),black,f.n);
       k.quad(p(s,.788,.137),p(s,.811,.137),p(mid,.811,.822),p(mid,.788,.822),black,f.n);
      }
      box(f,mid-.049,y+.198*dy,.098,.66*dy,.716,.931,stone);
      box(f,l-.023,y+.01,.046,dy-.02,.111,.19,grey);
     }
    }
   }
  }
  tower(k.edge(809.35,401.26,832.84,401.26,[0,1]),3,9,19.53);
  tower(k.edge(832.84,401.26,832.84,352.54,[1,0]),8,9,19.54);
  tower(k.edge(809.35,401.26,809.35,340.12,[-1,0]),10,9,19.54);
  tower(N,3,13,6.35);
  function panels(f:Frame,len:number,num:number){
   const pitch=len/num;
   for(let j=0;j<num;j++){
    const left=pitch*j+.19,w=pitch-.46;
    box(f,left,5.083,w,14.396,-.028,.292,warm);
    for(let m=1;m<3;m++)plate(f,left,5.07+m*4.786,w,.036,.304,joint);
    for(let i=0;i<w-.03;i+=.157){
     if(f===S)box(f,left+i,5.094,.028,14.361,.294,.323,rib);
     else plate(f,left+i,5.082,.038,14.391,.299,rib);
    }
    if(j<num-1){
     for(let a=0;a<3;a++)plate(f,left+w+.063,5.23+a*4.78,.19,4.128,.015,black);
    }
    floor(f,left,5.076,w,.002,.312,white);
   }
  }
  panels(S,S.len,4);panels(W,30.2,5);panels(E,61.67,10);
  function post(f:Frame,x:number,d:number,w:number){
   box(f,x,.019,w,5.039,d-.82,d,warm);
   for(let i=.009;i<w-.035;i+=.088)box(f,x+i,.036,.033,5.012,d+.002,d+.039,rib);
  }
  function glazing(f:Frame,x:number,w:number,d:number,pitch:number,y=.65){
   box(f,x,.013,w,y-.014,d-.07,d+.014,brick);
   plate(f,x,y,w,5.05-y,d+.017,lobby);
   const n=Math.round(w/pitch);
   for(let i=0;i<=n;i++)box(f,x+i*w/n-.027,y,.054,5.044-y,d+.022,d+.097,black);
   box(f,x,y+2.41,w,.106,d+.018,d+.134,black);
  }
  glazing(S,4.09,25.96,-5.281,1.62);
  glazing(W,5.34,12,-4.068,1.3);
  glazing(E,5.34,54,-2.33,1.4,.56);
  for(const x of [1.32,7.66,15.77,23.86,30.56])post(S,x,-.68,.824);
  for(let j=1;j<=4;j++)post(W,j*6.03,-.568,.71);
  for(let i=1;i<=9;i++)post(E,i*6.167,-.393,.698);
  box(S,.12,.003,32.18,.653,-5.313,-.012,brick);
  box(W,5.34,.016,11.98,.661,-4.087,-.004,brick);
  // Independent bronze-framed west lobby opening beneath the covered walk.
  function doors(f:Frame,t:number,y:number,d:number){
   box(f,t,y,2.51,2.493,d,d+.059,blue);
   for(const x of [t,t+1.196,t+2.422])box(f,x,y,.084,2.49,d+.06,d+.141,silver);
   for(const v of [y+.028,y+1.01,y+2.411])box(f,t+.014,v,2.48,.074,d+.142,d+.167,black);
   for(const x of [t+1.051,t+1.379])box(f,x,y+.879,.043,.574,d+.169,d+.249,silver);
  }
  doors(W,6.83,.673,-3.921);
  doors(E,26.46,.565,-2.189);
  box(E,24.78,.01,5.39,.548,-2.286,-1.061,brick);
  for(let i=0;i<4;i++)box(E,24.79,.012,5.38,.536-.13*i,-1.062+.306*i,-.757+.306*i,stone);
  for(let j=0;j<5;j++){
   for(const [x,w] of [[2.37,4.94],[17.18,6.11],[25.06,5.37]])box(S,x,.014,w,.641-.129*j,j*.264,j*.264+.261,brick);
  }
  function rail(f:Frame,x:number,w:number,a:number,b:number,d:number){
   const p=(t:number,y:number)=>k.at(f,t,y,d);
   k.quad(p(x,a),p(x+w,b),p(x+w,b+.059),p(x,a+.059),silver,f.n);
   for(let i=0;i<=5;i++)box(f,x+w*i/5,a+(b-a)*i/5-.849,.037,.865,d-.027,d+.029,silver);
  }
  const x0=8.16,L=7.99;
  const v=(u:number,d:number)=>k.at(S,x0+u,.659-u*.636/L,d);
  k.quad(v(0,0),v(L,0),v(L,1.287),v(0,1.287),grey,up);
  k.quad(v(0,1.287),v(L,1.287),k.at(S,x0+L,.015,1.287),k.at(S,x0,.015,1.287),stone,S.n);
  rail(S,x0,L,1.533,.901,1.259);
  for(const x of [2.51,7.17,17.24,23.1,25.13,30.28]){
   const a=k.edge(805.25+x,407.25,805.25+x,408.55,[1,0]);rail(a,0,1.27,1.51,.884,0);
  }
  // Tapered planted concrete cheeks are confined to the raised landing.
  for(const [x,w] of [[.1,2.16],[7.38,.75],[16.24,.83],[23.37,1.55],[30.69,1.57]]){
   box(S,x,.027,w,1.026,-.663,1.283,stone);
   box(S,x+.071,1.059,w-.142,.06,-.59,1.208,joint);
   for(let i=0;i<4;i++)k.dome(805.35+x+(w-.21)*i/3,407.56,.235,1.102,.257,'paint:#65713d',7,2);
   if(x===16.24||x===30.69)k.cone(805.25+x+w*.52,407.498,.552,1.107,3.45,'paint:#637530',10);
  }
  // The perforated copper screen is offset from the west doors.
  box(W,1.483,1.11,3.725,3.108,-1.074,-.831,bronze);
  for(let i=0;i<54;i++)plate(W,1.512+i*.068,1.124,.012,3.076,-.825,joint);
  // Thin inset light channels and trim around the first sheltered bay.
  for(const y of [-.34,-4.63])box(S,.35,4.988,7.42,.048,y,y+.072,white);
  for(const x of [.31,7.76])box(S,x,4.987,.066,.05,-4.604,-.31,white);
  const inside=W.n.clone().negate();
  const fold=(x:number,y:number)=>k.at(W,x,y,-1.086);
  const facet=(x:number,y:number)=>k.at(W,x,y,-1.098);
  k.quad(fold(1.483,1.11),fold(5.208,1.11),fold(5.208,4.218),fold(1.483,4.218),'paint:#b16f50',inside);
  k.face([facet(1.493,1.112),facet(3.06,3.33),facet(3.62,1.53)],'paint:#9f5c42',inside);
  k.face([facet(3.62,1.53),facet(5.15,4.13),facet(5.17,1.16)],'paint:#965037',inside);
  for(let t=0;t<55;t++){
   const x=1.5+t*.067;
   const q=(a:number,b:number)=>k.at(W,a,b,-1.114);
   k.quad(q(x,1.12),q(x+.01,1.12),q(x+.01,4.203),q(x,4.203),joint,inside);
  }
  box(W,1.493,.679,3.72,.426,-1.437,-1.066,stone);
  for(let m=0;m<9;m++)k.dome(806.544,402.34+.249*m,.18,1.107,.228,'paint:#637530',6,2);
  for(const [a,b,c,e] of [[1.51,1.17,3.06,3.33],[3.06,3.33,5.15,4.13],[3.06,3.33,3.62,1.53],[3.62,1.53,5.15,4.13],[1.51,2.54,3.62,1.53]]){
   const seam=(x:number,y:number)=>k.at(W,x,y,-1.15);
   k.quad(seam(a,b),seam(c,e),seam(c+.022,e-.016),seam(a+.022,b-.016),joint,inside);
  }
  // Rounded outline letters, with a deeper reveal around the front sign.
  const strokes:Record<string,number[][]>={
   O:[[1.22,0,2.78,0,3.56,.32,4,1.24,4,4.76,3.56,5.68,2.78,6,1.22,6,.44,5.68,0,4.76,0,1.24,.44,.32,1.22,0]],I:[[2,0,2,6]],S:[[4,5,3.36,5.83,2.61,6,1.26,6,.48,5.7,0,5,0,4.32,.46,3.78,3.55,2.19,4,1.7,4,.94,3.45,.26,2.81,0,1.2,0,.5,.31,0,1.1]],E:[[4,6,0,6,0,0,4,0],[0,3,3.5,3]],
   B:[[0,0,0,6,3,6,4,5,4,4,3,3,0,3],[3,3,4,2,4,1,3,0,0,0]],L:[[0,6,0,0,4,0]],R:[[0,0,0,6,3,6,4,5,4,4,3,3,0,3,4,0]],T:[[0,6,4,6],[2,6,2,0]],W:[[0,6,0,0,2,2,4,0,4,6]],
   '2':[[0,5,1,6,3,6,4,5,4,4,0,0,4,0]],'5':[[4,6,0,6,0,3,3,3,4,2,4,1,3,0,0,0]]
  };
  function text(f:Frame,msg:string,x:number,y:number,s:number,depth:number,thick:number,material:string,vertical=false){
   const pos=(i:number)=>msg==='OISE'?[0,4.28,8.52,14.55][i]:i*5.57;
   const pt=(i:number,u:number,v:number,z:number)=>vertical?k.at(f,x+s*v,y+s*(pos(i)+u),z):k.at(f,x+s*(pos(i)+u),y+s*v,z);
   for(const [i,c] of [...msg].entries())for(const path of strokes[c]??[])for(let j=2;j<path.length;j+=2){
    const a=path[j-2],b=path[j-1],u=path[j],v=path[j+1],scale=.65/Math.hypot(u-a,v-b),dx=(u-a)*scale,dy=(v-b)*scale;
    const corners=[[a-.48*dx-dy,b-.48*dy+dx],[u+.48*dx-dy,v+.48*dy+dx],[u+.48*dx+dy,v+.48*dy-dx],[a-.48*dx+dy,b-.48*dy-dx]];
    const top=depth+thick,points=corners.map(([l,h])=>pt(i,l,h,top));
    k.quad(points[0],points[1],points[2],points[3],material,f.n);
    if(thick>.08)for(let t=0;t<4;t++){
     const l=points[t],r=points[(t+1)%4],back=f.n.clone().multiplyScalar(-thick);
     k.quad(l,r,r.clone().add(back),l.clone().add(back),bronze,r.clone().sub(l).cross(f.n));
    }
   }
  }
  text(S,'OISE',1.126,5.855,.296,.329,.241,red);
  text(W,'OISE',1.66,1.567,.093,-.789,.034,white,true);
  box(S,8.06,3.04,7.694,.612,-5.14,-4.91,black);
  text(S,'252 BLOOR STREET WEST',9.006,3.216,.047,-4.908,.018,white);
  // Prince Arthur (OISE garage photo N3). The street ends at the ramp crest.
  // Keep the two lanes open at grade. The actual drop needs a terrain cut.
  const masonry='brick:#433339,#594145', shadow='paint:#282527', lining='paint:#71645b';
  const fascia='paint:#a47c65', precast='paint:#d8d5ce';
  box(N,8.56,5.103,14.986,1.235,-.18,.369,fascia);
  for(let i=1;i<8;i++)plate(N,8.56+i*1.88,5.106,.025,1.228,.381,joint);
  // A projecting fluted panel overlaps the first folded bay at the west end.
  box(N,-.058,5.081,8.723,14.416,-.633,1.47,warm);
  for(let j=0;j<86;j++){
   const x=-.042+j*.101;
   plate(N,x,5.09,.036,14.382,1.481,joint);
   if(j%3===0)box(N,x+.041,5.093,.036,14.384,1.455,1.515,grey);
  }
  for(const y of [9.877,14.69])plate(N,-.05,y,8.703,.034,1.523,joint);
  floor(N,0,5.072,8.654,-.007,1.486,lining);
  // The dark masonry turns into the recess. Only the edge of the brown
  // entrance screen is visible, so leave the door split and pulls unresolved.
  k.prism([[800.63,296.97],[804.46,296.97],[804.91,297.32],[804.91,300.81],
   [807.69,300.81],[807.69,305.27],[800.63,305.27]],.017,5.101,masonry);
  box(N,4.16,.022,2.94,3.57,-3.56,-3.282,shadow);
  box(N,4.251,.048,2.69,2.79,-3.304,-3.244,'paint:#663e2d');
  for(let i=0;i<23;i++)plate(N,4.29+i*.115,.058,.028,2.765,-3.228,joint);
  box(N,4.25,2.835,2.711,.084,-3.286,-3.206,cap);
  // Recessed dark side behind the broad west pier. Stop short of the ramp.
  box(N,6.64,.024,.27,5.06,-3.61,-.819,masonry);
  const jamb=k.edge(807.386,298.092,807.386,300.86,[-1,0]);
  plate(jamb,0,.02,2.747,5.068,.008,masonry);
  // Double-width supports and hairline split at the marked pier.
  for(const [x,w,front] of [[6.831,1.801,1.081],[14.843,1.852,.699],[21.779,1.803,.675]]){
   box(N,x,.02,w,5.086,-.85,front,precast);
   plate(N,x+w/2,.039,.022,5.04,front+.009,grey);
   plate(N,x+.021,.029,w-.042,.26,front+.006,grey);
   for(const offset of [3.14,6.65]){
    if(x<7)continue;
    const a=x+.17;
    k.prism([[800.75+a,297.3+offset],[801.64+a,297.3+offset],
     [801.64+a,298.47+offset],[800.75+a,298.47+offset]],.021,5.112,grey);
   }
  }
  plate(N,6.89,.014,16.72,5.073,-7.635,shadow);
  // Return the soffit to the fascia, including the joint between the bays.
  floor(N,8.576,5.09,15.032,-.016,.365,lining);
  floor(N,7.55,5.086,16.047,-7.63,-.016,lining);
  for(const x of [5.25,9.3,11.41,13.51,17.93,20.05]){
   for(const z of [-6.14,-4.39,-2.66,-.878]){
    if(x<6&&z<-3)continue;
    box(N,x,4.999,.523,.093,z,z+.249,cap);
    floor(N,x+.025,4.992,.469,z+.026,z+.223,'paint:#ffe2ad');
   }
  }
  // Two long cheek walls with separate dark rails. No transverse stop.
  for(const x of [7.029,22.391]){
   const a=800.75+x;
   k.prism([[a,292.72],[a+.353,292.72],[a+.353,303.48],[a,303.48]],.013,.788,cap,grey);
   k.prism([[a+.053,292.77],[a+.305,292.77],[a+.305,303.43],[a+.053,303.43]],.927,1.044,joint,joint);
   for(let j=0;j<6;j++)box(N,x+.09,.776,.18,.155,4.22-2.022*j,4.35-2.022*j,joint);
  }
  floor(N,7.398,.029,14.976,-7.621,4.561,cap,true);
  // Public parking roundel, tariff and two smaller notices on the west support.
  const ink='paint:#202a46';
  box(N,15.15,1.846,1.071,1.861,.705,.75,ink);
  k.face(Array.from({length:20},(_,i)=>k.at(N,15.69+.338*Math.cos(i*Math.PI/10),
   3.294+.338*Math.sin(i*Math.PI/10),.762)),white,N.n);
  for(const [x,y,w,h] of [[15.731,3.077,.09,.432],[15.53,3.43,.244,.08],[15.522,3.25,.247,.076],[15.477,3.285,.088,.18]])
   plate(N,x,y,w,h,.777,ink);
  for(const y of [2.82,2.64,2.11])plate(N,15.181,y,1.012,.047,.767,white);
  for(const x of [15.846,15.975])plate(N,x,2.205,.057,.332,.77,white);
  for(const [x,y,w,h,z] of [[15.43,1.13,.542,.62,.717],[7.939,2.04,.422,1.299,1.104],[7.05,1.899,.426,.252,1.107]]){
   box(N,x,y,w,h,z-.018,z,white);
   for(let j=0;j<4;j++)plate(N,x+.043,y+h*(.17+j*.204),w-.086,h*.068,z+.009,ink);
  }
  // Two square tubs in front of the west support, outside service road 779.
  const planterXs=[804.88,806.27];
  for(const x of planterXs){
   k.prism([[x,292.85],[x+1.34,292.85],[x+1.34,294.13],[x,294.13]],.016,.843,cap,joint);
   box(N,x-800.75,.12,1.34,.047,4.403,4.466,grey);
  }
  function northFlowers(){
   for(const x of planterXs)for(let i=0;i<5;i++){
    const cx=x+.138+i*.266;
    k.dome(cx,293.24,.371,.841,.262,'paint:#4a5145',7,2);
    if(i%2===0)k.dome(cx,292.846,.202,.519,.48,'paint:#3f3941',6,2);
    k.dome(cx,293.14,.094,1.064,.109,'paint:#b73b3a',6,2);
   }
  }
  northFlowers();
 }
} satisfies BuildingModel;
