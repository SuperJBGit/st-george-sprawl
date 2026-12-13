import {Vector3} from 'three';
import type {Kit, Frame, V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const ceiling=7.25, crest=84.4;
const casing='paint:#899698', soffit='paint:#777d7a', bronze='paint:#475251';
const waterproof='concrete:#a09e90';
const up=new Vector3(0,1,0), down=new Vector3(0,-1,0);
const xyz=(p:V2,y:number)=>new Vector3(p[0],y,p[1]);
const face=(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,mat:string)=>
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,h,d),k.at(f,a,h,d),mat,f.n);
const glass=['intactMirror:#7599b3','intactMirror:#799db4','intactMirror:#7296b0','intactMirror:#7599ae'];
const spandrel=['intactMirror:#6f91a9','intactMirror:#7395ac','intactMirror:#7094aa','intactMirror:#7798ac'];

// Keep a continuous module across City curve vertices, which do not correspond to mullions.
function screen(k:Kit,f:Frame,station:number,pitch:number){
  const levels=38,dy=(crest-ceiling)/levels;
  let x=0;
  while(x<f.len-.0001){
    const col=Math.floor((station+x+.00001)/pitch);
    const end=Math.min(f.len,(col+1)*pitch-station);
    for(let j=0;j<levels;j++){
      const y=ceiling+j*dy;
      const palette=j%2?spandrel:glass;
      face(k,f,x,end,y,y+dy,0,palette[(col*13+Math.floor(j/2)*7)%4]);
    }
    if(Math.abs(station+x-col*pitch)<.0001)
      face(k,f,x,Math.min(end,x+.049),ceiling,crest,.028,casing);
    x=end;
  }
  for(let j=1;j<levels;j++){
    const y=ceiling+j*dy;
    face(k,f,0,f.len,y-.026,y+.026,.050,casing);
  }
  face(k,f,0,f.len,crest-.16,crest+.018,.070,'paint:#b6c0c2');
}
function west(k:Kit,f:Frame){
  const seams=[0,3.85,6.60,8.25,15.8,16.55,f.len];
  const finishes=['intactMirror:#7197ae','concrete:#cfb99c','glass:#4f6c79','concrete:#cfb99c',bronze,'intactMirror:#799eb6'];
  for(let i=0;i<seams.length-1;i++){
    const a=seams[i],b=seams[i+1],ribbed=i===1||i===3,d=ribbed?1.10:i===2?-.25:0;
    face(k,f,a,b,.02,crest,d,finishes[i]);
    if(ribbed){
      for(let x=a+.14;x<b-.07;x+=.215)
        k.boxF(f,x,.08,.050,crest-.12,d+.008,d+.085,'paint:#bdac91');
      for(const x of [a,b])k.quad(k.at(f,x,.02,-.25),k.at(f,x,.02,d+.11),k.at(f,x,crest,d+.11),k.at(f,x,crest,-.25),'paint:#a5947d',f.u);
    }else{
      for(let y=7.25;y<crest;y+=2.04)face(k,f,a,b,y,y+.052,d+.04,casing);
      for(let x=a+1.5;x<b;x+=1.5)face(k,f,x-.025,x+.025,.03,crest,d+.025,casing);
    }
  }
}
function stationCanopy(k:Kit){
  // Small TTC volumes 3159/3160 stay independent. A shallow barrel sits over the mapped entrance.
  const f=k.edge(1125.0,1457.01,1154.50,1456.91);
  const foot:V2[]=[[1117.91,1456.84],[1154.90,1456.72],[1154.92,1460.69],[1160.89,1460.67],[1160.91,1464.31],[1124.13,1464.85],[1124.11,1460.91],[1122.68,1459.10],[1117.92,1458.77]];
  k.prism(foot,.028,.16,waterproof,'concrete:#a7a69b');
  const room:V2[]=[[1125,1457.01],[1154.5,1456.91],[1154.51,1460.58],[1125.01,1460.68]];
  for(let j=0;j<4;j++){
    const side=k.edge(...room[j],...room[(j+1)%4]),count=j%2?2:9;
    face(k,side,0,side.len,.16,.49,0,waterproof);
    face(k,side,0,side.len,.49,2.08,0,'glass:#687c7c');
    face(k,side,0,side.len,2.08,2.27,.035,'paint:#b7b8ac');
    for(let i=0;i<count;i++)k.boxF(side,i*side.len/count,.48,.125,1.61,-.06,.065,casing);
  }
  const arch=(x:number,t:number)=>k.at(f,x,2.27+1.27*Math.sin(t),-1.85+1.79*Math.cos(t));
  for(let j=0;j<12;j++){
    const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
    k.quad(arch(0,a),arch(f.len,a),arch(f.len,b),arch(0,b),'glass:#849d9a',up);
    for(let i=0;i<8;i++){
      const x=.095+i*(f.len-.19)/7;
      const p=(dx:number,t:number)=>arch(x+dx,t).addScaledVector(up,.058);
      k.quad(p(-.047,a),p(.047,a),p(.047,b),p(-.047,b),'paint:#bfc2b9',up);
    }
  }
  k.boxF(f,.02,2.09,f.len-.04,.16,-3.67,-.02,'paint:#a5afaa');
}
const model:BuildingModel={
  name:'Intact Centre',
  facades:[
 {
  "label": "College upper glass and colonnade",
  "a": [
   1084.8,
   1457.5
  ],
  "b": [
   1122.25,
   1462.56
  ],
  "photos": 2
 },
 {
  "label": "University curve at College",
  "a": [
   1122.25,
   1462.56
  ],
  "b": [
   1120.81,
   1473.12
  ],
  "photos": 2
 },
 {
  "label": "University curve north sweep",
  "a": [
   1120.81,
   1473.12
  ],
  "b": [
   1121.76,
   1486.23
  ],
  "photos": 2
 },
 {
  "label": "University curve middle sweep",
  "a": [
   1121.76,
   1486.23
  ],
  "b": [
   1126.13,
   1501.38
  ],
  "photos": 2
 },
 {
  "label": "University curve southeast sweep",
  "a": [
   1126.13,
   1501.38
  ],
  "b": [
   1133.81,
   1515.17
  ],
  "photos": 2
 },
 {
  "label": "University curve south bend",
  "a": [
   1133.81,
   1515.17
  ],
  "b": [
   1144.4,
   1526.89
  ],
  "photos": 2
 },
 {
  "label": "University curve south terminal",
  "a": [
   1144.4,
   1526.89
  ],
  "b": [
   1159.47,
   1537.03
  ],
  "photos": 2
 },
 {
  "label": "Recessed College forecourt lobby",
  "a": [
   1093.05,
   1463.75
  ],
  "b": [
   1113.05,
   1466.45
  ],
  "photos": 1
 },
 {
  "label": "West ribbed pier and glass slot",
  "a": [
   1083.75,
   1475.17
  ],
  "b": [
   1084.47,
   1463
  ],
  "photos": 1
 }
],
  views:[
 {
  "label": "Queen’s Park approach — Payne, September 2024",
  "cam": [
   1169.3,
   1.7,
   1336.2
  ],
  "look": [
   1130,
   49.8,
   1486
  ],
  "fov": 46,
  "imageSize": [
   1500,
   1000
  ],
  "ref": "https://commons.wikimedia.org/wiki/File:Intact_Centre_Toronto,_September_30_2024.jpg"
 },
 {
  "label": "College and University — northeast oblique",
  "cam": [
   1174,
   1.68,
   1423
  ],
  "look": [
   1124,
   36,
   1488
  ],
  "fov": 75,
  "imageSize": [
   1500,
   1192
  ],
  "ref": "https://commons.wikimedia.org/wiki/File:700_University_Avenue.jpg"
 },
 {
  "label": "West pier and mirror-glass junction — Sokolov",
  "cam": [
   1076,
   1.65,
   1470.5
  ],
  "look": [
   1084,
   17,
   1473.4
  ],
  "fov": 83,
  "imageSize": [
   1320,
   885
  ],
  "ref": "https://commons.wikimedia.org/wiki/File:700_University_Avenue,_Toronto.jpg"
 }
],
  build(k,{parts}){
    const part=parts.find(p=>p.h===crest && p.r[0][0]===1081.66);
    if(!part)throw Error('Missing City 3195');
    const r=part.r[0];
    const vertex=(i:number):V2=>[r[2*i],r[2*i+1]];
    const frame=(i:number)=>k.edge(...vertex(i),...vertex(i+1));
    const inner=(i:number):V2=>{
      const [x,z]=vertex(i);
      const a=frame(Math.max(6,i-1)).n,b=frame(Math.min(42,i)).n;
      const n=a.clone().add(b).normalize();
      const depth=5.09/Math.max(.5,n.dot(a));
      return [x-depth*n.x,z-depth*n.z];
    };
    west(k,frame(5));
    let station=0;
    const northPitch=frame(6).len/25;
    for(let i=6;i<=42;i++){
      const f=frame(i),g=k.edge(...inner(i),...inner(i+1));
      if(i===7)station=0;
      const pitch=i===6?northPitch:1.498;
      screen(k,f,station,pitch);
      k.quad(xyz(vertex(i),ceiling),xyz(vertex(i+1),ceiling),xyz(inner(i+1),ceiling),xyz(inner(i),ceiling),soffit,down);
      const bottom=i===6?.64:.43;
      face(k,g,0,g.len,.014,bottom,0,waterproof);
      face(k,g,0,g.len,bottom,ceiling,0,'glass:#374f51');
      face(k,g,0,g.len,3.60,3.70,.054,bronze);
      const first=Math.ceil((station+.00001)/pitch)*pitch-station;
      for(let x=first;x<f.len-.02;x+=pitch){
        const q=x/f.len*g.len;
        face(k,g,q,Math.min(q+.068,g.len),bottom,ceiling,.07,bronze);
        const left=k.at(f,x,ceiling-.095),right=k.at(g,q,ceiling-.095);
        k.quad(left,right,right.clone().addScaledVector(g.u,.074),left.clone().addScaledVector(f.u,.074),'paint:#a5a7a0',down);
      }
      // The perimeter piers stand forward of the shadowed lobby.
      const spacing=7.50;
      for(let s=Math.ceil((station-1.7)/spacing)*spacing+1.7;s<station+f.len;s+=spacing){
        const p=k.at(f,s-station,0,-1.35);
        k.ngon(p.x,p.z,.64,.045,ceiling-.015,'concrete:#baaf97',20);
      }
      if(i===6){
        for(let j=0;j<3;j++)k.boxF(g,8.4+j*.25,.035,19.9-j*.50,.13*(j+1),.88+j*.36,2.08-j*.18,'concrete:#a19e91');
      }
      station+=f.len;
    }
    for(const i of [6,43]){
      const f=k.edge(...vertex(i),...inner(i));
      face(k,f,0,f.len,.025,ceiling,0,waterproof);
    }
    stationCanopy(k);
  }
};
export default model;
