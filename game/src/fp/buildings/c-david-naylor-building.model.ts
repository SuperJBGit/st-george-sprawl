import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

const field='ashlar:#a49e90', base='ashlar:#beb9a8', trim='paint:#c9c0ab';
const edge='paint:#d8cfb9', shadow='paint:#827d70', glass='glass:#494e4d';
const wood='paint:#302d2a', panel='paint:#423932', brass='metal:#ac9669', iron='metal:#454942';
const wall=.69, pane=.41, up=new Vector3(0,1,0);
type WallKind='portal'|'east'|'south'|'north';
type Aperture={t:number,y:number,w:number,h:number,arched:boolean,door:boolean};
function outline(k:Kit,o:Aperture,g=0){
  return k.outline(o.t-o.w/2,o.y,o.w,o.h,o.arched?'segmental':'rect',g);
}
function sheet(k:Kit,f:Frame,poly:V2[],depth:number,key:string,holes:V2[][]=[]){
  const pts=(p:V2[])=>p.map(([t,y])=>k.at(f,t,y,depth));
  k.face(pts(poly),key,f.n,holes.map(pts));
}
function rect(k:Kit,f:Frame,l:number,r:number,y:number,h:number,z:number,key:string){
  sheet(k,f,[[l,y],[r,y],[r,h],[l,h]],z,key);
}
function profile(k:Kit,f:Frame,poly:V2[],back:number,front:number,key:string){
  // Cap and visible edge faces. The back is buried in the stone below it.
  sheet(k,f,poly,front,key);
  for(let i=0;i<poly.length;i++){
    const a=poly[i], b=poly[(i+1)%poly.length];
    const n=f.u.clone().multiplyScalar(b[1]-a[1]).addScaledVector(up,a[0]-b[0]);
    k.quad(k.at(f,...a,back),k.at(f,...b,back),k.at(f,...b,front),k.at(f,...a,front),key,n);
  }
}
function block(k:Kit,f:Frame,l:number,r:number,b:number,t:number,z:number,depth:number,key:string){
  k.boxF(f,l,b,r-l,t-b,z,depth,key);
}
function light(k:Kit,f:Frame,o:Aperture){
  const {t,y,w,h,arched,door}=o,poly=outline(k,o),z=door?.38:pane,lip=wall+(door?.19:.075);
  const grow=door?.24:y<2?.08:.13;
  sheet(k,f,outline(k,o,grow),lip,trim,[poly]);
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length];
    const n=f.u.clone().multiplyScalar(a[1]-b[1]).addScaledVector(up,b[0]-a[0]);
    k.quad(k.at(f,...a,z),k.at(f,...b,z),k.at(f,...b,lip),k.at(f,...a,lip),trim,n);
  }
  sheet(k,f,poly,z,door?wood:glass);
  const l=t-w/2,r=t+w/2, top=y+h;
  if(door){
    const trans=top-.68;
    rect(k,f,l+.09,r-.09,trans,top-.09,z+.014,glass);
    for(let i=0;i<2;i++){
      const mid=l+(i+.5)*w/2;
      for(let j=0;j<4;j++){
        const bottom=y+.18+j*(trans-y-.22)/4,hh=(trans-y-.22)/4-.14;
        rect(k,f,mid-w*.19,mid+w*.19,bottom,bottom+hh,z+.035,panel);
        rect(k,f,mid-w*.155,mid+w*.155,bottom+.06,bottom+hh-.06,z+.058,wood);
      }
      block(k,f,t+(i?.085:-.13),t+(i?.125:-.09),y+1.02,y+1.28,z+.02,z+.108,brass);
    }
    rect(k,f,t-.026,t+.026,y,trans,z+.077,wood);
    rect(k,f,l,r,trans-.07,trans+.02,z+.085,wood);
    for(const sign of [-1,1]){
      const topRail:V2[]=[],bottomRail:V2[]=[];
      for(let i=0;i<=36;i++){
        const u=i/36, yy=trans+.31+sign*.22*Math.sin(u*3*Math.PI);
        topRail.push([l+.09+u*(w-.18),yy+.018]);bottomRail.unshift([l+.09+u*(w-.18),yy-.018]);
      }
      sheet(k,f,[...topRail,...bottomRail],z+.043+sign*.007,wood);
    }
    return;
  }
  for(let i=0;i<=3;i++){
    const x=l+i*w/3,half=i===0||i===3?.047:.021;
    const head=arched?top-w*.15*(1-Math.sin(Math.PI*i/3)):top;
    rect(k,f,Math.max(l,x-half),Math.min(r,x+half),y,head-.012,z+.041,wood);
  }
  const rows=y<2?2:4;
  for(let j=0;j<rows;j++){
    const yy=y+j*(h-(arched?w*.15:0))/rows;
    rect(k,f,l,r,yy,yy+(j===2?.072:.04),z+.063,wood);
  }
  block(k,f,l-.18,r+.18,y-.13,y-.028,wall+.015,lip+.112,edge);
}
function hood(k:Kit,f:Frame,c:number,y:number,w:number,curved=false){
  const arch:V2[]=[[c-w/2,y],[c+w/2,y]];
  const rise=curved?.77:.49;
  if(curved)for(let i=1;i<16;i++)arch.push([c+w/2*Math.cos(Math.PI*i/16),y+rise*Math.sin(Math.PI*i/16)]);
  else arch.push([c,y+rise]);
  profile(k,f,arch,wall+.05,wall+.275,trim);
  const outer=arch.slice(1).concat([arch[0]]);
  sheet(k,f,[...outer,...outer.slice().reverse().map(([t,h]):V2=>[t,h+.083])],wall+.33,edge);
  block(k,f,c-w/2-.04,c+w/2+.04,y-.11,y-.012,wall+.08,wall+.36,edge);
}
function baluster(k:Kit,f:Frame,t:number,b:number,z:number,scale:number){
  const rings=[[0,.088],[.08,.107],[.16,.06],[.34,.105],[.48,.086],[.64,.047],[.76,.088]];
  for(let j=1;j<rings.length;j++)for(let i=0;i<6;i++){
    const point=(i:number,j:number)=>{
      const a=Math.PI*i/3,r=rings[j][1]*scale;
      return k.at(f,t+Math.cos(a)*r,b+rings[j][0]*scale,z+Math.sin(a)*r);
    };
    const a=(i+.5)*Math.PI/3;
    k.quad(point(i,j-1),point(i+1,j-1),point(i+1,j),point(i,j),trim,f.u.clone().multiplyScalar(Math.cos(a)).addScaledVector(f.n,Math.sin(a)));
  }
}
function portal(k:Kit,f:Frame){
  const c=f.len/2;
  // Raised landing and steps, including the separate wide forecourt flight.
  const ys=[1.695,1.55,1.38,1.21,1.04,.87,.70,.53,.36,.20,.09];
  let rear=.37;
  for(let i=0;i<ys.length;i++){
    const front=rear+(i===0?1.20:i===8?1.32:.32),half=i>=8?2.9:2.32;
    const y=ys[i],lower=ys[i+1]??.015;
    k.quad(k.at(f,c-half,y,rear),k.at(f,c+half,y,rear),k.at(f,c+half,y,front),k.at(f,c-half,y,front),base,up);
    rect(k,f,c-half,c+half,lower,y,front,trim);
    for(const sign of [-1,1]){
      const x=c+sign*half;
      k.quad(k.at(f,x,.01,rear),k.at(f,x,.01,front),k.at(f,x,y,front),k.at(f,x,y,rear),base,f.u.clone().multiplyScalar(sign));
    }
    rear=front;
  }
  for(const s of [-1,1]){
    const t=c+s*2.28;
    for(let i=0;i<10;i++){
      const d=1.58+i*.253,y=1.72-i*.135,p=k.at(f,t,y,d);
      k.ngon(p.x,p.z,.029,y-.10,y+.78,iron,6);
    }
    for(const high of [.77,.36]){
      const p=(d:number,o:number)=>k.at(f,t,1.72+high-(d-1.56)*.534+o,d);
      k.quad(p(1.56,0),p(3.90,0),p(3.90,.064),p(1.56,.064),iron,f.u.clone().multiplyScalar(s));
      k.quad(p(1.56,.064),p(3.90,.064),p(3.90,.064).addScaledVector(f.u,-s*.05),p(1.56,.064).addScaledVector(f.u,-s*.05),iron,up);
    }
    const t0=c+s*1.78;
    block(k,f,t0-.22,t0+.22,1.74,5.46,wall+.04,1.40,trim);
    block(k,f,t0-.29,t0+.29,1.73,2.02,1.405,1.49,edge);
    for(let j=0;j<3;j++)block(k,f,t0-.25-j*.052,t0+.25+j*.052,5.42+j*.14,5.54+j*.14,1.41,1.58+j*.115,trim);
    const t1=c+s*1.49;
    block(k,f,t1-.20,t1+.20,6.98,10.19,wall+.06,1.04,trim);
    for(const off of [-.10,0,.10])rect(k,f,t1+off-.016,t1+off+.016,7.23,9.96,1.046,shadow);
    block(k,f,t1-.26,t1+.26,10.15,10.40,1.047,1.18,edge);
  }
  for(const [y,h,d,half] of [[5.83,.20,1.77,2.15],[6.04,.13,1.98,2.29],[6.18,.12,1.90,2.18],[6.91,.15,1.94,2.12]]){
    block(k,f,c-half,c+half,y,y+h,.74,d,edge);
  }
  for(const s of [-1,1])block(k,f,c+s*1.86-.22,c+s*1.86+.22,6.305,6.905,1.25,1.84,trim);
  for(let i=0;i<10;i++)baluster(k,f,c+(i-4.5)*.335,6.302,1.67,.8);
  hood(k,f,c,10.48,3.83,true);
  profile(k,f,[[c-.31,11.23],[c-.25,10.78],[c,10.53],[c+.25,10.78],[c+.31,11.23]],1.04,1.22,edge);
  profile(k,f,[[c-.18,11.13],[c-.14,10.83],[c,10.69],[c+.14,10.83],[c+.18,11.13]],1.225,1.27,shadow);
}
function elevation(k:Kit,f:Frame,kind:WallKind){
  const front=kind==='portal',north=kind==='north',n=front?3:kind==='east'?8:kind==='south'?6:5;
  const axes=Array.from({length:n},(_,i)=>f.len*(front?[.16,.50,.84][i]:(i+.52)/(n+.04)));
  const holes:Aperture[]=[];
  for(const [i,t] of axes.entries()){
    const main=front&&i===1;
    const lowerVisible=!north||i>=n-2;
    if(lowerVisible&&!main)holes.push({t,y:.38,w:1.15,h:1.27,arched:false,door:false});
    if(lowerVisible)holes.push({t,y:main?1.72:2.96,w:main?2.34:1.53,h:main?3.68:2.71,arched:!main,door:main});
    holes.push({t,y:main?7.08:7.02,w:main?1.84:1.52,h:main?3.16:2.80,arched:false,door:false});
    holes.push({t,y:11.91,w:1.42,h:1.94,arched:false,door:false});
  }
  const bands=[[.015,2.20],[2.20,14.66]];
  for(const [b,h] of bands){
    // Door passes the plinth course. Split the wall vertically into bays to
    // keep that full-height opening in a single polygon.
    for(let i=0;i<n;i++){
      const a=i?(axes[i]+axes[i-1])/2:0, e=i+1<n?(axes[i]+axes[i+1])/2:f.len;
      const mid=front&&i===1;
      if((mid&&b>1)||(north&&i<n-2&&b<1))continue;
      const y=mid?.015:north&&i<n-2?6.67:b,top=mid?14.66:h;
      sheet(k,f,[[a,y],[e,y],[e,top],[a,top]],wall,mid||b>1?field:base,
        holes.filter(o=>o.t===axes[i]&&o.y>=y&&o.y+o.h<=top).map(o=>outline(k,o)));
    }
  }
  holes.forEach(o=>light(k,f,o));
  for(const [i,t] of axes.entries()){
    if(front&&i===1)continue;
    if(!front&&(i>0&&i<n-1||north))hood(k,f,t,10.02,2.40);
    else block(k,f,t-1.08,t+1.08,9.99,10.19,wall+.03,wall+.24,trim);
    if(!north&&!front&&i>0&&i<n-1){
      for(const s of [-1,1])block(k,f,t+s*.99-.065,t+s*.99+.065,3.02,5.76,wall+.008,wall+.108,trim);
    }
  }
  {
    const breaks=north?[[(axes[n-3]+axes[n-2])/2,f.len]]:front?[[0,f.len/2-2.22],[f.len/2+2.22,f.len]]:[[0,f.len]];
    for(const [a,b] of breaks)block(k,f,a,b,2.18,2.34,wall+.005,wall+.18,edge);
  }
  for(let j=north?13:4;j<29;j++){
    const h=.49*j+.20;
    for(const s of [0,1]){
      if(north&&s===0||kind==='south'&&s===1)continue;
      const wide=j%2===0?.85:.57,l=s?f.len-wide:0;
      rect(k,f,l,l+wide,h,h+.47,wall+.025,trim);
    }
  }
  for(const [y,h,depth] of [[14.31,.12,.89],[14.55,.18,1.04],[14.76,.15,1.13]])
    block(k,f,0,f.len,y,y+h,wall+.004,depth,edge);
  const dentils=Math.floor(f.len/.40);
  for(let i=0;i<dentils;i++)block(k,f,(i+.17)*f.len/dentils,(i+.66)*f.len/dentils,14.435,14.545,.73,.96,trim);
  block(k,f,0,f.len,14.93,15.16,-.02,.72,trim);
  let start=0;
  for(const t of axes){
    const r=.61;
    block(k,f,start,t-r,15.17,15.65,-.02,.70,base);
    for(let j=0;j<4;j++)baluster(k,f,t+(j-1.5)*.29,15.169,.56,.63);
    start=t+r;
  }
  block(k,f,start,f.len,15.17,15.65,-.02,.70,base);
  block(k,f,0,f.len,15.66,15.80,-.07,.78,edge);
  if(front)portal(k,f);
}


// Wrap the exposed corner between adjacent offset faces. Each profile uses
// its own depth so the stone cap and plinth meet the wall on both sides.
function corner(k:Kit,a:Frame,b:Frame){
  const normal=a.n.clone().add(b.n).normalize();
  const stitch=(y:number,h:number,d:number,key:string)=>{
    const p=k.at(a,a.len,y,d),q=k.at(b,0,y,d);
    k.quad(p,q,q.clone().setY(h),p.clone().setY(h),key,normal);
  };
  stitch(.015,2.20,wall,base);
  stitch(2.20,14.66,wall,trim);
  for(let j=4;j<29;j++)stitch(.49*j+.20,.49*j+.67,wall+.026,j%2===0?edge:trim);
  for(const [y,h,d] of [[2.18,2.34,.87],[14.31,14.43,.89],[14.55,14.73,1.04],[14.76,14.91,1.13],[14.93,15.16,.72],[15.17,15.65,.70],[15.66,15.80,.78]]){
    stitch(y,h,d,edge);
    const p=k.at(a,a.len,h,d),q=k.at(b,0,h,d);
    k.face([p,q,k.at(b,0,h,-.012),k.at(a,a.len,h,-.012)],edge,up);
  }
}

const views:View[]=[
  {
    "label": "Eckert, summer Queen\u2019s Park forecourt and both shoulders",
    "ref": "https://commons.wikimedia.org/wiki/File:Naylor_Building,_University_of_Toronto,_Canada.jpg",
    "imageSize": [
      1200,
      800
    ],
    "cam": [
      1124,
      1.72,
      1326.5
    ],
    "look": [
      1104.7,
      7.22,
      1347.8
    ],
    "fov": 63
  },
  {
    "label": "Daderot, steps and projecting entrance balcony",
    "ref": "https://commons.wikimedia.org/wiki/File:Tanz_Neuroscience_Building_-_University_of_Toronto,_Canada_-_DSC01479.JPG",
    "imageSize": [
      1200,
      803
    ],
    "cam": [
      1128,
      1.7,
      1331
    ],
    "look": [
      1105.9,
      7.3,
      1350.1
    ],
    "fov": 58
  },
  {
    "label": "Wintle, winter east elevation and Pharmacy return",
    "ref": "https://live.staticflickr.com/8370/8387606361_db1b664333_b.jpg",
    "imageSize": [
      1024,
      683
    ],
    "cam": [
      1136.6,
      1.72,
      1399.7
    ],
    "look": [
      1105.0,
      7.85,
      1368.0
    ],
    "fov": 51
  },
  {
    "label": "Temerty Medicine, snow at the east shoulder",
    "ref": "https://temertymedicine.utoronto.ca/sites/default/files/assets/news/image/IMG_2153.jpeg",
    "imageSize": [
      1200,
      900
    ],
    "cam": [
      1123.1,
      1.7,
      1354.2
    ],
    "look": [
      1108.7,
      6.64,
      1352.2
    ],
    "fov": 75
  },
  {
    "label": "Department of Medicine, door and carved balcony",
    "ref": "https://deptmedicine.utoronto.ca/sites/default/files/Naylor_cropped.jpg",
    "imageSize": [
      1200,
      757
    ],
    "cam": [
      1116.2,
      1.7,
      1334.2
    ],
    "look": [
      1104.05,
      5.77,
      1347.05
    ],
    "fov": 57
  }
];
export default {
  name:"C. David Naylor Building", overlay:true, views,
  facades:[
  {
    "label": "Queen\u2019s Park chamfer, carved balcony and raised entrance",
    "a": [
      1098.04,
      1341.67
    ],
    "b": [
      1109.68,
      1352.57
    ],
    "photos": 4
  },
  {
    "label": "East wall, pedimented sash and basement plinth",
    "a": [
      1109.68,
      1352.57
    ],
    "b": [
      1109.59,
      1379.29
    ],
    "photos": 2
  },
  {
    "label": "South return above Pharmacy approach",
    "a": [
      1109.59,
      1379.29
    ],
    "b": [
      1092.94,
      1379.24
    ],
    "photos": 1
  },
  {
    "label": "North upper return toward Medical Sciences",
    "a": [
      1081.62,
      1341.24
    ],
    "b": [
      1098.03,
      1341.16
    ],
    "photos": 1
  }
],
  build(k){
    const portal=k.edge(1098.04,1341.67,1109.68,1352.57,[0.684, -0.73]);
    elevation(k,portal,'portal');
    const east=k.edge(1109.68,1352.57,1109.59,1379.29,[1, 0]);
    elevation(k,east,'east');
    const south=k.edge(1109.59,1379.29,1092.94,1379.24,[0, 1]);
    elevation(k,south,'south');
    const north=k.edge(1081.62,1341.24,1098.03,1341.16,[0, -1]);
    elevation(k,north,'north');
    corner(k,north,portal);
    corner(k,portal,east);
    corner(k,east,south);
  }
} satisfies BuildingModel;
