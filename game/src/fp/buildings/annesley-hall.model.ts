import type {BuildingModel} from '../kit/models';
import type {Frame,V2} from '../kit/kit';
import {Vector3 as V} from 'three';
const model:BuildingModel={overlay:true,name:"Annesley Hall",
views:[
  {
    "ref": "https://commons.wikimedia.org/wiki/File:Annesley_Hall_-_view_from_Avenue_Road.JPG",
    "label": "Avenue entry",
    "cam": [
      1197,
      1.55,
      537
    ],
    "look": [
      1225,
      7,
      545
    ],
    "fov": 68,
    "imageSize": [
      2592,
      1944
    ]
  },
  {
    "ref": "https://commons.wikimedia.org/wiki/File:Annesley_Hall_-_viewed_from_Avenue_Road.JPG",
    "label": "Avenue south oblique",
    "cam": [
      1200,
      1.6,
      568
    ],
    "look": [
      1224,
      7,
      551
    ],
    "fov": 66,
    "imageSize": [
      2592,
      1944
    ]
  },
  {
    "ref": "https://commons.wikimedia.org/wiki/File:Annesley_Hall_-_south_view_from_Charles_Street_W.JPG",
    "label": "Charles turret",
    "cam": [
      1244,
      1.55,
      588
    ],
    "look": [
      1241,
      9.1,
      569
    ],
    "fov": 51,
    "imageSize": [
      1944,
      2592
    ]
  },
  {
    "ref": "https://commons.wikimedia.org/wiki/File:Annesley_Hall_-_view_from_Avenue_Road.JPG",
    "label": "Canopy crop",
    "cam": [
      1213,
      1.5,
      543
    ],
    "look": [
      1226,
      3,
      546
    ],
    "fov": 44,
    "imageSize": [
      2592,
      1944
    ]
  },
  {
    "ref": "https://commons.wikimedia.org/wiki/File:Annesley_Hall_-_viewed_from_Avenue_Road.JPG",
    "label": "Inner return",
    "cam": [
      1213,
      1.6,
      553
    ],
    "look": [
      1223,
      6,
      538
    ],
    "fov": 58,
    "imageSize": [
      2592,
      1944
    ]
  }
],
facades:[
  {
    "label": "Avenue entrance court",
    "a": [
      1226.39,
      538.56
    ],
    "b": [
      1226.55,
      554.77
    ],
    "photos": 2
  },
  {
    "label": "Charles turret and gable",
    "a": [
      1235.92,
      566.34
    ],
    "b": [
      1247.64,
      571.22
    ],
    "photos": 2
  }
],
 build(k){
 const brick='brick:#984f3c,#b66a4e',stone='ashlar:#d5bd91',white='paint:#f3e5cd',glass='glass:#344453',roof='slate:#454746',iron='metal:#242927';
 const west=(x:number,z:number)=>k.edge(x,z,x,z+10,[-1,0]);
 const south=(x:number,z:number)=>k.edge(x,z,x+10,z,[0,1]);
 function sash(f:Frame,t:number,y:number,w:number,h:number,n:number,d=0){
  const b=(u:number,v:number,W:number,H:number,a:number,c:number,m:string)=>k.boxF(f,t-w/2+u,y+v,W,H,d+a,d+c,m);
  b(0,0,w,h,-.04,.024,glass);
  b(-.14,-.14,w+.28,.14,-.06,.237,stone);b(-.12,h,w+.24,.15,-.05,.185,stone);
  const pitch=w/n;
  for(let j=0;j<=n;j++)b(j*pitch-.065,-.006,.13,h+.012,-.018,.142,white);
  for(let j=0;j<n;j++){
   b(j*pitch+pitch/2-.015,.01,.03,h-.02,.023,.063,white);
   for(const a of [.27,.52,.73,.88])b(j*pitch+.045,a*h,pitch-.09,a===.73?.095:.033,.019,.086,white);
  }
 }
 function crest(f:Frame,c:number,w:number,y:number,h:number){
  const half:V2[]=[[-.5,0],[-.5,.14]];
  for(let j=1;j<=10;j++){const u=j/10;half.push([-.5+.32*Math.sin(u*1.49),.14+.56*(1-Math.cos(u*1.49))]);}
  half.push([-.155,.68]);
  for(let j=0;j<=10;j++)half.push([-.155*Math.cos(j*Math.PI/20),.68+.32*Math.sin(j*Math.PI/20)]);
  const q=[...half,...half.slice(0,-1).reverse().map(([x,v]):V2=>[-x,v])].map(([x,v]):V2=>[c+x*w,y+v*h]);
  k.face(q.map(([t,v])=>k.at(f,t,v,.061)),brick,f.n);
  k.face(q.map(([t,v])=>k.at(f,t,v,-.32)),brick,f.n.clone().negate());
  for(let j=1;j<q.length;j++){
   const [a,b]=q[j-1],[u,v]=q[j];
   k.quad(k.at(f,a,b,.119),k.at(f,u,v,.119),k.at(f,u,v,-.33),k.at(f,a,b,-.33),stone,new V(0,1,0));
   k.quad(k.at(f,a,b,.121),k.at(f,u,v,.121),k.at(f,u,v-.108,.121),k.at(f,a,b-.108,.121),stone,f.n);
  }
  if(w>5){
   k.boxF(f,c-.17,y+.34*h,.34,1.17,.058,.092,iron);
   for(let i=0;i<8;i++)k.boxF(f,c-.18,y+.37*h+.125*i,.36,.044,.084,.15,white);
   for(const v of [y+.34*h,y+.34*h+1.17])k.boxF(f,c-.3,v,.6,.104,.055,.19,stone);
  }
 }
 function wall(f:Frame,w:number){
  k.boxF(f,0,0,w,12.23,-.58,0,brick);
  k.boxF(f,.012,.12,w-.024,.49,-.08,.121,stone);
 }
 const front=west(1226.22,538.4);
 wall(front,16.55);
 k.hip({cx:1235.13,cz:546.55,w:33.8,d:17.6,rot:Math.PI/2},12.22,15.43,roof,.16);
 for(const t of [1.67,4.89,11.67,14.9]){
  for(const y of [1.33,5.37,9.31])sash(front,t,y,1.94,y>9?2.14:2.59,2);
  crest(front,t,2.93,12.16,2.04);
 }
 const c=8.28;
 k.boxF(front,c-1.76,.61,3.52,3.77,-.15,.18,iron);
 for(const s of [-1,1]){
  k.boxF(front,c+s*.54-.515,.69,1.03,2.82,.171,.235,'paint:#724327');
  k.boxF(front,c+s*.54-.41,1.1,.82,1.98,.229,.26,'paint:#925835');
  k.boxF(front,c+s*1.39-.22,.8,.44,2.75,.174,.241,glass);
  k.boxF(front,c+s*1.78-.128,.56,.256,3.85,.13,.38,stone);
 }
 k.boxF(front,c-1.12,3.58,2.24,.56,.17,.26,glass);
 for(let i=0;i<4;i++)k.boxF(front,c-1.95-i*.058,.01,3.9+i*.116,.68-i*.16,.27+i*.46,.73+i*.46,stone);
 for(const t of [c-2.1,c+2.1])for(const d of [1.36,3.81]){
  const p=k.at(front,t,0,d);
  k.ngon(p.x,p.z,.084,0,4.62,iron,10);
  for(const y of [.01,4.22])k.ngon(p.x,p.z,.148,y,y+.25,iron,10,iron);
 }
 const canopy=(i:number,d:number,o:number)=>{const x=i/12-1;return k.at(front,c+2.56*x,4.47+.91*Math.max(0,1-2.24*x*x)**1.13+o,d);};
 for(let i=0;i<24;i++){
  for(const o of [0,-.14])k.quad(canopy(i,-.12,o),canopy(i+1,-.12,o),canopy(i+1,4.26,o),canopy(i,4.26,o),o?iron:'metal:#42655d',new V(0,o?-1:1,0));
  k.quad(canopy(i,4.26,0),canopy(i+1,4.26,0),canopy(i+1,4.26,-.14),canopy(i,4.26,-.14),iron,front.n);
 }
 for(const [x,z,w,levels] of [[1219.05,529.69,8.62,2],[1224.67,554.68,9.31,1]]){
  const f=west(x,z),t=w/2;
  wall(f,w);crest(f,t,w,12.217,4.33);
  k.gable({cx:x+5.15,cz:z+t,w:9.43,d:w-.47,rot:0},12.2,15.56,roof,brick,.06);
  const poly:V2[]=[[x+.15,z+t-3.12],[x-.98,z+t-2.38],[x-.98,z+t+2.38],[x+.15,z+t+3.12]];
  const h=.86+4.06*levels;
  k.prismOut(poly,.42,h,brick,stone);
  for(let i=0;i<3;i++){
   const [a,b]=poly[i],[u,v]=poly[i+1],bay=k.edge(a,b,u,v,[-1,i-1]);
   for(let j=0;j<levels;j++)sash(bay,bay.len/2,1.18+j*4.06,bay.len-.31,2.78,i===1?5:1);
   k.boxF(bay,.01,h-.13,bay.len-.02,.15,-.04,.16,stone);
  }
  if(levels===1)for(const offset of [-2.3,0,2.3])sash(f,t+offset,5.46,offset?1:1.87,2.52,offset?1:2);
  sash(f,t,9.24,4.23,2.22,4);
 }
 const ret=south(1219.17,538.63);wall(ret,7.04);
 for(const y of [1.29,5.32,9.35])sash(ret,3.14,y,1.94,2.33,2);
 const cheek=south(1224.78,564.02);wall(cheek,11.15);
 for(const t of [2.2,6.67,9.92])for(const y of [1.44,5.39,9.33])sash(cheek,t,y,1.73,2.21,2);
 const flank=west(1239.83,566.44);wall(flank,5.06);
 for(const y of [5.36,9.29])sash(flank,2.45,y,1.92,2.24,2);
 const end=south(1240,571.58);wall(end,7.72);crest(end,3.86,7.72,12.206,4.04);
 k.gable({cx:1243.86,cz:566.17,w:10.08,d:7.1,rot:Math.PI/2},12.22,15.52,roof,brick,.07);
 for(const t of [1.48,6.24])for(const y of [5.39,9.34])sash(end,t,y,1.32,2.04,1);

 k.ngon(1243.84,570.57,1.04,18.78,19.04,brick,4,stone,Math.PI/4);
 k.prismOut([[1243.14,570],[1244.55,570],[1244.55,571.15],[1243.14,571.15]],14.1,18.81,brick,stone);
 const tx=1237.86,tz=565.32;
 for(const [y,h,r,m] of [[0,11.77,2.39,brick],[11.77,12.16,2.57,stone],[12.16,14.37,1.81,brick],[14.37,14.68,2.05,iron]] as const)k.ngon(tx,tz,r,y,h,m,8,stone);
 for(const [f,t] of [[south(tx-2,tz+2.21),2],[west(tx-2.21,tz-2),2]] as const){
  for(const y of [1.19,5.17,9.12])sash(f,t,y,1.52,y<2?1.14:2.25,2);
  k.boxF(f,t-.96,4.71,1.92,.22,-.03,.37,stone);
 }
 for(let j=0;j<8;j++)for(let i=0;i<7;i++){
  const pt=(u:number,v:number)=>new V(tx+2*Math.cos(v*.211)*Math.cos(u*Math.PI/4+Math.PI/8),14.68+1.62*Math.sin(v*.211),tz+2*Math.cos(v*.211)*Math.sin(u*Math.PI/4+Math.PI/8));
  k.quad(pt(j,i),pt(j+1,i),pt(j+1,i+1),pt(j,i+1),roof,new V(0,1,0));
 }
 k.cone(tx,tz,.21,16.18,17.25,iron,8);
 }
};
export default model;
