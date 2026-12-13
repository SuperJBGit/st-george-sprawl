import { Vector3 } from 'three';
import type { Kit, Frame, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

const stone='libraryStone:#b5a38c,#ac9c86', wingStone='libraryStone:#bdb4a2,#ada391', base='paint:#b4ad9d', cut='paint:#d5c9ad';
const plaque='paint:#bfa681', limestone='paint:#c9c7b3', light='paint:#dfdece', depth='paint:#a79f8d';
const sash='paint:#efeee4', glazing='glass:#48565b', darkGlass='glass:#37474b', green='paint:#3b5547';
const rail='metal:#434744', dark='paint:#544a42', slate='slate:#95999a', copper='metal:#66827b';
const up=new Vector3(0,1,0),surface=.60,back=.31;
type Hole={c:number,b:number,w:number,h:number,door?:boolean};
function rect(c:number,b:number,w:number,h:number):V2[]{return [[c-w/2,b],[c+w/2,b],[c+w/2,b+h],[c-w/2,b+h]];}
function sheet(k:Kit,f:Frame,p:V2[],d:number,key:string,holes:V2[][]=[]){
  const points=(q:V2[])=>q.map(([x,y])=>k.at(f,x,y,d));
  k.face(points(p),key,f.n,holes.map(points));
}
function face(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,key:string){
  sheet(k,f,[[a,y],[b,y],[b,h],[a,h]],d,key);
}
function block(k:Kit,f:Frame,c:number,y:number,w:number,h:number,start:number,end:number,key:string){
  k.boxF(f,c-w/2,y,w,h,start,end,key);
}
function relief(k:Kit,f:Frame,poly:V2[],start:number,end:number,key:string){
  sheet(k,f,poly,end,key);
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length],n=f.u.clone().multiplyScalar(b[1]-a[1]).addScaledVector(up,a[0]-b[0]);
    k.quad(k.at(f,...a,start),k.at(f,...b,start),k.at(f,...b,end),k.at(f,...a,end),key,n);
  }
}
function ellipse(cx:number,cy:number,w:number,h:number,n=16):V2[]{
  return Array.from({length:n},(_,i)=>[cx+w*Math.cos(i*2*Math.PI/n),cy+h*Math.sin(i*2*Math.PI/n)]);
}
function opening(k:Kit,f:Frame,o:Hole){
  const {c,b,w,h,door}=o,outline=rect(c,b,w,h),z=door?.28:back;
  const lip=surface+(door?.23:.052);
  sheet(k,f,rect(c,b-.13,w+.26,h+.26),lip,cut,[outline]);
  for(let i=0;i<4;i++){
    const a=outline[i],q=outline[(i+1)%4],n=f.u.clone().multiplyScalar(a[1]-q[1]).addScaledVector(up,q[0]-a[0]);
    k.quad(k.at(f,...a,z),k.at(f,...q,z),k.at(f,...q,lip),k.at(f,...a,lip),cut,n);
  }
  sheet(k,f,outline,z,door?green:(c%4>2?darkGlass:glazing));
  if(door){
    const half=w/2;
    for(const s of [-1,1]){
      const t=c+s*half/2;
      for(let j=0;j<3;j++){
        const y=b+.52+j*.83;sheet(k,f,ellipse(t,y,.31,.34),z+.029,'paint:#526b58',[ellipse(t,y,.257,.284)]);
      }
      block(k,f,c+s*.075,b+1.06,.03,.22,z+.035,z+.104,'metal:#a39170');
    }
    face(k,f,c-.02,c+.02,b,b+h,z+.046,rail);
  }else{
    const l=c-w/2,r=c+w/2;
    for(const t of [l,c-.035,r-.068])face(k,f,t,t+.068,b,b+h,z+.058,sash);
    for(const frac of [0,.35,.72,.75,.978])face(k,f,l,r,b+h*frac,b+h*frac+.044,z+.084,sash);
    block(k,f,c,b-.135,w+.29,.104,surface+.008,lip+.12,cut);
  }
}
function wall(k:Kit,f:Frame,b:number,top:number,openings:Hole[],key:string,plinth=true){
  const bands=plinth?[[b,1.78,base],[1.78,top,key]] as const:[[b,top,key]] as const;
  // Cut the door through the plinth by dividing the strips at its jambs.
  for(const [y,t,material] of bands){
    const door=openings.find(o=>o.door);
    const cuts=door?[0,door.c-door.w/2,door.c+door.w/2,f.len]:[0,f.len];
    for(let i=1;i<cuts.length;i++){
      let lo=y,hi=t;
      const a=cuts[i-1],e=cuts[i];
      if(door&&i===2){
        if(lo<door.b)hi=Math.min(t,door.b);
        else lo=Math.max(lo,door.b+door.h);
      }
      if(hi<=lo)continue;
      sheet(k,f,[[a,lo],[e,lo],[e,hi],[a,hi]],surface,material,openings.filter(o=>!o.door&&o.c>a&&o.c<e&&o.b>=lo&&o.b+o.h<=hi).map(o=>rect(o.c,o.b,o.w,o.h)));
    }
    if(plinth&&y===b){
      for(let i=1;i<cuts.length;i++)if(!door||i!==2){
        const a=cuts[i-1],e=cuts[i];block(k,f,(a+e)/2,1.738,e-a,.16,surface+.009,surface+.115,cut);
      }
    }
  }
  openings.forEach(o=>opening(k,f,o));
  block(k,f,f.len/2,top-.13,f.len,.14,surface+.005,surface+.12,dark);
}
// Four separate coats, arms and faces. Profiles follow the archive oblique
// and the current close-up. The bracket and shadows are actual geometry.
function figure(k:Kit,f:Frame,c:number,i:number){
  const baseY=3.46,lean=[-.07,.025,.065,-.04][i],coat=[.88,1.28,1.55,1.17][i];
  const part=(pts:V2[],d:number,e:number,key:string)=>relief(k,f,pts.map(([x,y])=>[c+x,baseY+y]),d,e,key);
  part([[-.35,-.30],[.32,-.30],[.49,.08],[.39,.25],[-.42,.25],[-.48,.09]],.62,1.12,depth);
  for(const s of [-1,1]){
    const x=s*.18;
    part([[x-.12,.24],[x+.10,.24],[x+.13,1.24],[x-.10,1.30]],.76,1.055,limestone);
    part([[x-.13,.19],[x+.14,.19],[x+.12,.35],[x-.10,.38]],.89,1.19,light);
  }
  part([[-.38,2.29],[-.20,2.48],[.15,2.48],[.36,2.27],[.36+.07*(i%2),coat],[.16,coat-.11],[-.08,coat+.04],[-.39,coat-.04]],.69,1.09,limestone);
  part([[lean-.17,2.40],[lean+.13,2.40],[lean+.23,2.60],[lean+.16,2.85],[lean-.025,2.92],[lean-.19,2.79],[lean-.22,2.60]],.84,1.14,light);
  part([[lean-.03,2.73],[lean+.10,2.63],[lean-.04,2.59]],1.145,1.22,limestone);
  for(const s of [-1,1]){
    const dx=i===1&&s<0?.20:0;
    part([[s*.29,2.33],[s*.42,2.19],[s*(.49+dx),1.57],[s*.32,1.49],[s*.24,1.79]],.82,1.12+.035*s,limestone);
  }

  const oval=(x:number,y:number,rx:number,ry:number,start:number,bulge:number,key:string)=>{
    const ring=ellipse(c+x,baseY+y,rx,ry,10);
    for(let j=0;j<ring.length;j++){
      const a=ring[j],b=ring[(j+1)%ring.length],p=k.at(f,...a,start),q=k.at(f,...b,start);
      k.face([p,q,k.at(f,c+x,baseY+y,start+bulge)],key,f.n);
    }
  };
  oval(lean,2.68,.170,.23,1.142,.119,limestone);
  oval(lean-.027,2.61,.060,.081,1.185,.095,light);
  oval(-.35,1.57,.098,.14,1.085,.082,light);
  oval(.36,1.56,.085,.13,1.15,.064,light);
  for(const x of [-.24,.055,.23]){
    part([[x,2.04],[x+.05,1.78],[x+.10,coat+.06],[x+.015,coat+.09]],1.092,1.108,depth);
  }
  part([[-.27,2.31],[.14,1.63],[.21,1.76],[-.14,2.39]],1.10,1.15,light);
}
function entrance(k:Kit,f:Frame,c:number){
  block(k,f,c,3.98,2.47,.20,.66,1.00,cut);
  relief(k,f,[[c-1.22,4.22],[c+1.22,4.22],[c,4.96]],.63,.98,cut);
  relief(k,f,[[c-1.02,4.28],[c+.99,4.28],[c,4.82]],.985,1.035,plaque);
  for(const s of [-1,1]){
    block(k,f,c+s*1.25,.82,.34,3.76,.65,1.34,cut);
    block(k,f,c+s*1.25,4.56,.43,.22,.69,1.42,limestone);
    block(k,f,c+s*1.25,4.80,.31,.13,.74,1.34,cut);
  }
  // The stone landing opens to a low sloping approach at its south end.
  const heights=[.79,.64,.49,.34,.19,.045];let prev=.28;
  for(const [i,y] of heights.entries()){
    const front=prev+(i===0?1.65:.35),a=c-2.47,b=c+2.47;
    k.quad(k.at(f,a,y,prev),k.at(f,b,y,prev),k.at(f,b,y,front),k.at(f,a,y,front),cut,up);
    face(k,f,a,b,heights[i+1]??.005,y,front,base);
    for(const s of [-1,1]){
      const t=s<0?a:b;k.quad(k.at(f,t,.005,prev),k.at(f,t,.005,front),k.at(f,t,y,front),k.at(f,t,y,prev),base,f.u.clone().multiplyScalar(s));
    }
    prev=front;
  }
  for(const t of [c-2.32,c,c+2.32]){
    for(const d of [1.16,2.20,3.48]){
      const y=.79-Math.max(0,d-1.93)*.425,p=k.at(f,t,y,d);k.ngon(p.x,p.z,.029,y-.08,y+.85,rail,6);
    }
    for(const [a,b,y,h] of [[1.12,1.93,1.64,1.64],[1.93,3.55,1.64,.95]]){
      const p=k.at(f,t,y,a),q=k.at(f,t,h,b);
      k.quad(p,q,q.clone().addScaledVector(up,.053),p.clone().addScaledVector(up,.053),rail,f.u);
      k.quad(p.clone().addScaledVector(up,.053),q.clone().addScaledVector(up,.053),q.clone().addScaledVector(up,.053).addScaledVector(f.u,.044),p.clone().addScaledVector(up,.053).addScaledVector(f.u,.044),rail,up);
    }
  }
  const t=c+2.48,run=5.08;
  k.quad(k.at(f,t,.782,.85),k.at(f,t,.782,1.87),k.at(f,t+run,.05,1.87),k.at(f,t+run,.05,.85),base,up);
  for(const z of [.85,1.87]){
    k.quad(k.at(f,t,.015,z),k.at(f,t+run,.015,z),k.at(f,t+run,.05,z),k.at(f,t,.782,z),base,z>1?f.n:f.n.clone().negate());
  }
}
function dormer(k:Kit,f:Frame,t:number,eave:number){
  const a=t-.72,b=t+.72,y=eave+.55,z=-.70;
  face(k,f,a,b,y,y+1.05,z,copper);
  face(k,f,a+.16,b-.16,y+.13,y+.87,z+.019,darkGlass);
  for(const x of [a+.09,b-.17])face(k,f,x,x+.075,y+.08,y+.92,z+.046,sash);
  block(k,f,t,y+.99,1.54,.14,z-.03,z+.12,copper);
  for(const x of [a,b])k.quad(k.at(f,x,y,z),k.at(f,x,y+1.05,z),k.at(f,x,y+.99,-1.95),k.at(f,x,y+.26,-1.95),copper,x===a?f.u.clone().negate():f.u);
  k.quad(k.at(f,a,y+1.14,z+.06),k.at(f,b,y+1.14,z+.06),k.at(f,b,y+1.08,-1.96),k.at(f,a,y+1.08,-1.96),dark,up);
}
function mainFront(k:Kit,f:Frame){
  // Rectified Archives of Ontario I0005726. The independently known
  // 29.20 m City edge fixes pitch and width; verticals use estimated eaves.
  const centres=Array.from({length:6},(_,i)=>3.168+i*4.605),holes:Hole[]=[];
  for(const [i,c] of centres.entries()){
    holes.push({c,b:6.37,w:1.323,h:2.294});
    if(i<5)holes.push({c,b:2.07,w:1.323,h:2.06});
    else holes.push({c,b:.82,w:1.72,h:3.10,door:true});
  }
  wall(k,f,.015,10.47,holes,stone);
  for(const c of centres.slice(0,5)){
    block(k,f,c,4.28,1.58,1.925,.606,.71,cut);
    face(k,f,c-.635,c+.635,4.40,6.12,.728,plaque);
  }
  for(const c of centres){
    const h=8.81;
    for(let j=0;j<7;j++){
      const step=Math.PI/7,a=j*step+.012,b=(j+1)*step-.012;
      const point=(angle:number,rx:number,ry:number):V2=>[c+rx*Math.cos(angle),h+ry*Math.sin(angle)];
      sheet(k,f,[point(a,.83,.22),point(a,.97,.49),point(b,.97,.49),point(b,.83,.22)],surface+.018,j%2?cut:plaque);
    }
  }
  for(let i=0;i<4;i++)figure(k,f,(centres[i]+centres[i+1])/2,3-i);
  entrance(k,f,centres[5]);
  for(const t of [5.94,11.63,17.34,22.94])dormer(k,f,t,10.47);
}
function roof(k:Kit){
  const p=(x:number,y:number,z:number)=>new Vector3(x,y,z);
  const slope=(points:Vector3[])=>k.face(points,slate,up);
  // Main hipped block. Ridge parallels Queen’s Park. The recessed crosswing
  // meets the south hip below its ridge.
  const a=p(1051.98,10.49,1145.11),b=p(1067.49,10.49,1145.22),c=p(1067.31,10.49,1176.69),d=p(1052.08,10.49,1176.69);
  const rn=p(1059.90,14.76,1151.22),rs=p(1059.90,14.76,1170.03);
  slope([a,b,rn]);slope([b,c,rs,rn]);slope([c,d,rs]);slope([d,a,rn,rs]);
  const p1=p(1038.92,9.16,1175.42),p2=p(1064.93,9.16,1175.25),p3=p(1065.44,9.16,1189.48),p4=p(1038.95,9.16,1189.48);
  const lo=p(1044.55,13.22,1182.06),hi=p(1059.85,13.22,1182.06);
  slope([p1,p2,hi,lo]);slope([p2,p3,hi]);slope([p3,p4,lo,hi]);slope([p4,p1,lo]);
}

function wing(k:Kit,e:Frame,s:Frame,n:Frame){
  wall(k,e,.015,9.15,[3.30,8.55].map(c=>({c,b:5.64,w:1.43,h:2.02})),wingStone);
  for(const t of [3.55,8.65])dormer(k,e,t,9.15);
  wall(k,s,.015,9.15,[2.34,5.61,8.89].map(c=>({c,b:2.62,w:1.48,h:5.02})),wingStone);
  // Historical north-end triple stack. The archive locates the tall group;
  // the modern sources give no north access or ground-level service detail.
  const centre=n.len*.50;
  const holes:Hole[]=[];
  for(const c of [centre-1.71,centre,centre+1.71]){
    for(const [b,h] of [[2.06,2.12],[6.56,2.22]])holes.push({c,b,w:1.41,h});
    block(k,n,c,4.36,1.48,1.97,.608,.695,plaque);
  }
  wall(k,n,.015,10.47,holes,stone);
}
function join(k:Kit,a:Frame,b:Frame,h:number,key:string){
  const normal=a.n.clone().add(b.n);
  const strip=(lo:number,hi:number,d:number,mat:string)=>k.quad(k.at(a,a.len,lo,d),k.at(b,0,lo,d),k.at(b,0,hi,d),k.at(a,a.len,hi,d),mat,normal);
  strip(.015,1.78,surface,base);strip(1.78,h,surface,key);strip(1.738,1.898,surface+.115,cut);strip(h-.13,h+.01,surface+.12,dark);
}
function build(k:Kit){
  const f=k.edge(1066.81,1145.80,1066.63,1175,[1,0]);
  const jog=k.edge(1066.63,1175,1065.30,1175,[0,1]);
  const step=k.edge(1065.30,1175,1065.30,1175.97,[1,0]);
  const reveal=k.edge(1065.30,1175.97,1064.29,1176.01,[0,1]);
  const e=k.edge(1064.29,1176.01,1064.78,1188.86,[1,0]);
  const s=k.edge(1064.78,1188.86,1045,1188.885,[0,1]);
  const n=k.edge(1054.60,1145.70,1066.81,1145.80,[0,-1]);
  mainFront(k,f);wing(k,e,s,n);roof(k);
  wall(k,jog,.015,10.47,[],stone);wall(k,step,.015,10.47,[],stone);
  wall(k,reveal,.015,10.47,[],stone);
  // Main wing is taller than the jog. The exposed strip over the lower
  // eave is warm masonry in the oblique entrance photograph.
  const shoulder=k.edge(1064.29,1176.01,1052.95,1176.01,[0,1]);
  face(k,shoulder,0,shoulder.len,9.035,10.47,surface+.014,stone);
  block(k,shoulder,shoulder.len/2,10.345,shoulder.len,.136,.62,.73,dark);
  join(k,n,f,10.47,stone);join(k,f,jog,10.47,stone);
  join(k,jog,step,10.47,stone);join(k,step,reveal,10.47,stone);
  join(k,reveal,e,9.15,wingStone);join(k,e,s,9.15,wingStone);
}

const views:View[]=[
  {
    "label": "Campus Events, raised entrance and green door",
    "ref": "https://campusevents.utoronto.ca/wp-content/uploads/2025/08/Canadiana-Gallery-U-of-T-1080x720.jpg",
    "imageSize": [
      1080,
      720
    ],
    "cam": [
      1076.4,
      1.6,
      1170.5
    ],
    "look": [
      1066.9,
      2.66,
      1172.04
    ],
    "fov": 61
  },
  {
    "label": "Campus Events, full southeast approach",
    "ref": "https://campusevents.utoronto.ca/wp-content/uploads/2025/08/Canadiana-Gallery-1080x720.jpg",
    "imageSize": [
      1080,
      720
    ],
    "cam": [
      1075.6,
      1.65,
      1191.8
    ],
    "look": [
      1066.1,
      4.96,
      1168.7
    ],
    "fov": 70
  },
  {
    "label": "Campus Events, four carved figures and paired sash",
    "ref": "https://campusevents.utoronto.ca/wp-content/uploads/2025/08/Canadiana-Gallery-St-George-Campus-1080x720.jpg",
    "imageSize": [
      1080,
      720
    ],
    "cam": [
      1074.5,
      1.64,
      1174.8
    ],
    "look": [
      1066.7,
      3.64,
      1161.2
    ],
    "fov": 64
  },
  {
    "label": "Archives of Ontario I0005725, southeast hip and Anatomy Lane return",
    "ref": "https://commons.wikimedia.org/wiki/File:The_Public_Archives_of_Ontario%27s_Sigmund_Samuel_Building_with_addition_at_Queen%27s_Park_Circle_%28I0005725%29.tif",
    "imageSize": [
      1080,
      863
    ],
    "cam": [
      1097,
      1.7,
      1198
    ],
    "look": [
      1060.7,
      6.05,
      1168.7
    ],
    "fov": 55
  },
  {
    "label": "Archives of Ontario I0005726, north end and Queen\u2019s Park frontage",
    "ref": "https://commons.wikimedia.org/wiki/File:The_Public_Archives_of_Ontario%27s_Sigmund_Samuel_Building_with_addition_at_Queen%27s_Park_Circle_%28I0005726%29.tif",
    "imageSize": [
      1080,
      859
    ],
    "cam": [
      1094,
      1.72,
      1136
    ],
    "look": [
      1061.6,
      6.55,
      1165.2
    ],
    "fov": 62
  }
];
export default {name:"Canadiana Gallery",overlay:true,views,facades:[
  {
    "label": "Queen\u2019s Park relief wall and dormers",
    "a": [
      1066.81,
      1145.8
    ],
    "b": [
      1066.66,
      1169.07
    ],
    "photos": 2
  },
  {
    "label": "Queen\u2019s Park raised entrance and steps",
    "a": [
      1066.66,
      1169.07
    ],
    "b": [
      1066.63,
      1175.0
    ],
    "photos": 2
  },
  {
    "label": "Recessed southeast wing and entrance jog",
    "a": [
      1064.29,
      1176.01
    ],
    "b": [
      1064.78,
      1188.86
    ],
    "photos": 2
  },
  {
    "label": "Anatomy Lane hipped return",
    "a": [
      1064.78,
      1188.86
    ],
    "b": [
      1045,
      1188.885
    ],
    "photos": 1
  },
  {
    "label": "North end triple sash group",
    "a": [
      1054.6,
      1145.7
    ],
    "b": [
      1066.81,
      1145.8
    ],
    "photos": 1
  },
  {
    "label": "Recessed southeast wing and entrance jog",
    "a": [
      1066.63,
      1175
    ],
    "b": [
      1065.3,
      1175
    ],
    "photos": 2
  },
  {
    "label": "Recessed southeast wing and entrance jog",
    "a": [
      1065.3,
      1175
    ],
    "b": [
      1065.3,
      1175.97
    ],
    "photos": 2
  },
  {
    "label": "Recessed southeast wing and entrance jog",
    "a": [
      1065.3,
      1175.97
    ],
    "b": [
      1064.29,
      1176.01
    ],
    "photos": 2
  }
],build} satisfies BuildingModel;
