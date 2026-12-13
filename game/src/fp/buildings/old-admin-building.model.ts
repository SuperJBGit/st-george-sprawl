import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { facadeInscription } from '../kit/facadeInscription';

const nw: V2 = [984.23,1499.18], ne: V2 = [1005.29,1498.99];
const eastEnd: V2 = [1005.47,1510.78], sw: V2 = [984.52,1526.26];
const brick='brick:#81664d', base='ashlar:#aca08c', stone='ashlar:#bbab91';
const trim='paint:#c8b99b', iron='metal:#383934', bronze='paint:#5d5548';
const copper='metal:#567d78', glass='glass:#49575a', up=new Vector3(0,1,0);
type Hole = [number,number,number,number];
function rect(k:Kit,f:Frame,l:number,r:number,y:number,h:number,d:number){
  return [k.at(f,l,y,d),k.at(f,r,y,d),k.at(f,r,h,d),k.at(f,l,h,d)];
}
function panel(k:Kit,f:Frame,l:number,r:number,y:number,h:number,d:number,mat:string,holes:Hole[]=[]){
  k.face(rect(k,f,l,r,y,h,d),mat,f.n,holes.map(([a,b,c,e])=>rect(k,f,a,b,c,e,d)));
}
function side(k:Kit,f:Frame,x:number,y:number,h:number,a:number,b:number,mat:string){
  k.quad(k.at(f,x,y,a),k.at(f,x,y,b),k.at(f,x,h,b),k.at(f,x,h,a),mat);
}
function horizontal(k:Kit,f:Frame,l:number,r:number,y:number,a:number,b:number,mat:string,bottom=false){
  k.quad(k.at(f,l,y,a),k.at(f,r,y,a),k.at(f,r,y,b),k.at(f,l,y,b),mat,bottom?up.clone().negate():up);
}
function light(k:Kit,f:Frame,opening:Hole,face:number,depth:number,cols:number,mat=glass,dark=false){
  const [l,r,y,h]=opening,back=face-depth,frame=dark?iron:bronze;
  side(k,f,l,y,h,face,back,stone);side(k,f,r,y,h,back,face,stone);
  horizontal(k,f,l,r,h,back,face,base,true);horizontal(k,f,l-.08,r+.08,y,back,face+.13,trim);
  panel(k,f,l,r,y,h,back,mat);
  for(let i=0;i<=cols;i++){
    const x=l+.036+i*(r-l-.072)/cols;
    panel(k,f,x-.031,x+.031,y+.025,h-.022,back+.067,frame);
  }
  for(const fraction of dark?[.02,.46,.77,.98]:[.025,.70,.98]){
    const v=y+(h-y)*fraction;panel(k,f,l+.012,r-.012,v-.033,v+.033,back+.073,frame);
  }
  panel(k,f,l-.11,r+.11,h,h+.115,face+.086,stone);
  panel(k,f,l-.08,l,y,h,face+.064,stone);panel(k,f,r,r+.08,y,h,face+.064,stone);
}
function rail(k:Kit,f:Frame,l:number,r:number,y:number,d:number,h:number){
  const count=Math.ceil((r-l)/.135);
  for(let i=0;i<=count;i++){
    const x=l+(r-l)*i/count;
    k.boxF(f,x-.018,y,.036,h,d-.02,d+.02,iron);
  }
  for(const v of [.10,h-.13,h])k.boxF(f,l-.025,y+v,r-l+.05,.046,d-.038,d+.038,iron);
}
function pediment(k:Kit,f:Frame,mid:number,y:number,width:number,rise:number,z:number){
  const p=(x:number,v:number,d:number)=>k.at(f,x,v,d);
  const l=mid-width/2,r=mid+width/2;
  k.face([p(l,y,z),p(r,y,z),p(mid,y+rise,z)],stone,f.n);
  for(const [a,b,ay,by] of [[l,mid,y,y+rise],[mid,r,y+rise,y]]){
    k.quad(p(a,ay,z+.10),p(b,by,z+.10),p(b,by+.105,z+.10),p(a,ay+.105,z+.10),trim,f.n);
    k.quad(p(a,ay+.105,z+.10),p(b,by+.105,z+.10),p(b,by+.105,z-.42),p(a,ay+.105,z-.42),copper,up);
  }
}
function column(k:Kit,f:Frame,x:number){
  const y0=7.53,y1=17.58,w=1.76;
  const courses=[[y0,.55],[7.71,.49],[7.85,.45],[8.04,.42],[16.92,.35],[17.09,.39],[17.19,.44],[17.37,.46]];
  for(let j=1;j<courses.length;j++){
    const [a,ra]=courses[j-1],[b,rb]=courses[j];
    for(let i=0;i<24;i++){
      const p=(i:number,y:number,r:number)=>k.at(f,x+Math.cos(i*Math.PI/12)*r,y,w+Math.sin(i*Math.PI/12)*r);
      k.quad(p(i,a,ra),p(i+1,a,ra),p(i+1,b,rb),p(i,b,rb),stone,p(i+.5,0,1).sub(k.at(f,x,0,w)));
    }
  }
  k.boxF(f,x-.59,7.535,1.18,.14,w-.53,w+.53,stone);
  k.boxF(f,x-.54,17.38,1.08,y1-17.38,w-.48,w+.48,trim);
  for(const sign of [-1,1]){
    const cx=x+sign*.40;
    for(let j=0;j<18;j++){
      const pt=(j:number,offset:number)=>{const th=j*.36,rad=.153-j*.006;return k.at(f,cx+Math.cos(th)*rad,17.30+Math.sin(th)*rad+offset,w+.55);};
      k.quad(pt(j,0),pt(j+1,0),pt(j+1,.033),pt(j,.033),base,f.n);
    }
  }
}
function north(k:Kit,f:Frame){
  const w=f.len,c=w/2,front=1.45,back=.62,inner:[number,number]=[4.26,w-4.26];
  const doorway:Hole=[c-1.22,c+1.22,2.46,6.68];
  const low:Hole[]=[2.02,6.35,w-6.35,w-2.02].map(x=>[x-.72,x+.72,3.98,6.68]);
  panel(k,f,0,w,.05,7.39,front,brick,[doorway,...low]);
  panel(k,f,0,w,.05,3.72,front+.026,base,[[doorway[0],doorway[1],2.46,3.719]]);
  for(const o of low)light(k,f,o,front,.37,2);
  // Rusticated horizontal joints terminate cleanly at the five openings.
  for(let y=3.87;y<7.36;y+=.325){
    let start=0;
    for(const [a,b,lo,hi] of [...low,doorway].sort((a,b)=>a[0]-b[0])){
      if(y+.047<=lo||y>=hi)continue;
      panel(k,f,start,a-.013,y,y+.047,front+.039,bronze);start=b+.013;
    }
    panel(k,f,start,w,y,y+.047,front+.039,bronze);
  }
  light(k,f,doorway,front,.88,4,'glass:#3d4442',true);
  rail(k,f,c-1.11,c+1.11,2.48,front+.078,.89);
  for(const x of [c-1.73,c+1.37]){
    k.boxF(f,x,2.21,.36,4.77,front+.057,front+.39,stone);
    k.boxF(f,x-.06,6.86,.48,.30,front+.08,front+.48,trim);
  }
  k.boxF(f,c-1.72,2.14,3.44,.23,front+.072,front+.47,base);
  k.boxF(f,c-1.96,7.12,3.92,.28,front+.09,front+.59,stone);
  pediment(k,f,c,7.405,4.03,.82,front+.67);
  for(const x of [c-2.42,c+2.09])panel(k,f,x,x+.33,4.04,4.71,front+.08,iron);
  for(const [a,b] of [[0,inner[0]],[inner[1],w]]){
    const cx=(a+b)/2,lights:Hole[]=[[cx-.71,cx+.71,8.38,11.58],[cx-.71,cx+.71,13.12,16.35]];
    panel(k,f,a,b,7.39,17.65,front,brick,lights);lights.forEach(o=>light(k,f,o,front,.34,2));
  }
  side(k,f,inner[0],7.39,17.64,front,back,brick);side(k,f,inner[1],7.39,17.64,back,front,brick);
  const bays:Hole[]=[];const pitch=(inner[1]-inner[0])/3;
  for(let i=0;i<3;i++){
    const l=inner[0]+i*pitch+.34,r=inner[0]+(i+1)*pitch-.34;
    bays.push([l,r,7.97,11.81],[l,r,12.81,16.44]);
    panel(k,f,l-.10,r+.10,11.86,12.66,back+.07,iron);
    if(i!==1)rail(k,f,l-.07,r+.07,7.67,front+.04,.74);
  }
  panel(k,f,inner[0],inner[1],7.39,17.65,back,brick,bays);
  bays.forEach(o=>light(k,f,o,back,.34,4,'glass:#455054',true));
  k.boxF(f,-.12,7.39,w+.24,.135,.18,front+.18,trim);
  horizontal(k,f,inner[0],inner[1],17.64,back,2.14,base,true);
  for(let i=0;i<4;i++)column(k,f,inner[0]+i*pitch);
  k.boxF(f,-.10,17.67,w+.20,.49,.19,front+.29,stone);
  k.boxF(f,-.19,18.18,w+.38,.29,.20,front+.36,trim);
  k.boxF(f,-.27,18.49,w+.54,.18,.21,front+.44,stone);
  const textF={...f,o:k.at(f,w,0,0),u:f.u.clone().negate()};
  facadeInscription(k,textF,'THE BOARD OF EDUCATION',c,17.78,.22,front+.302,iron,.31);
  const attic:Hole[]=[2.05,5.70,7.22,9.73,11.24,13.75,15.26,w-2.05].map(x=>[x-.52,x+.52,19.49,21.42]);
  panel(k,f,0,w,18.67,23.30,1.42,brick,attic);attic.forEach(o=>light(k,f,o,1.42,.24,2));
  k.boxF(f,-.12,23.31,w+.24,.23,.16,1.58,stone);
}
function east(k:Kit,f:Frame){
  const start=-1.445,end=f.len,z=.58;
  panel(k,f,start,end,.055,3.72,z,base);
  const bays:Hole[]=[];
  for(const x of [2.07,6.25,8.19,10.12])for(const [y,h] of [[4.03,6.66],[8.38,11.58],[13.12,16.35],[19.48,21.40]]){
    bays.push([x-.57,x+.57,y,h]);
  }
  panel(k,f,start,end,3.72,22.84,z,brick,bays);bays.forEach(o=>light(k,f,o,z,.33,2));
  for(const [y,h,proj] of [[7.39,.135,.18],[17.67,.49,.36],[18.18,.29,.47],[18.49,.18,.59],[22.85,.23,.26]]){
    k.boxF(f,start+.012,y,end-start-.023,h,z-.22,z+proj,stone);
  }
}
function corners(k:Kit,f:Frame){
  // The photographed cladding returns to the retained City shell at both ends.
  for(const [y,h,d,mat] of [[.055,3.72,1.476,base],[3.72,18.67,1.45,brick],[18.67,23.30,1.42,brick]] as const){
    panel(k,f,f.len,f.len+.584,y,h,d,mat);
    side(k,f,0,y,h,d,-.08,mat);
    if(y>18)side(k,f,f.len+.584,y,h,1.42,1.45,mat);
  }
  horizontal(k,f,0,f.len+.584,23.30,-.02,1.42,stone);
  const end=k.edge(...ne,...eastEnd,[1,0]);
  side(k,end,end.len,.055,22.84,.58,-.03,brick);
  horizontal(k,end,-1.445,end.len,22.84,-.04,.58,stone);
}
function atticRoof(k:Kit,f:Frame){
  const a=4.30,b=f.len-4.30;
  const point=(x:number,y:number,z:number)=>k.at(f,x,y,z);
  k.quad(point(a,23.56,1.33),point(b,23.56,1.33),point(b-.46,26.63,.67),point(a+.46,26.63,.67),copper,f.n);
  k.quad(point(b,23.56,1.33),point(b,23.56,-10.55),point(b-.46,26.63,-9.80),point(b-.46,26.63,.67),copper,f.u);
  k.quad(point(a,23.56,-10.55),point(a,23.56,1.33),point(a+.46,26.63,.67),point(a+.46,26.63,-9.80),copper,f.u.clone().negate());
  k.quad(point(b,23.56,-10.55),point(a,23.56,-10.55),point(a+.46,26.63,-9.80),point(b-.46,26.63,-9.80),copper,f.n.clone().negate());
  panel(k,f,a,b,22.61,23.56,-10.55,copper);
  panel(k,f,a,b,22.61,23.56,1.33,copper);
  for(const x of [a,b])side(k,f,x,22.61,23.56,-10.55,1.33,copper);
  horizontal(k,f,a+.46,b-.46,26.63,-9.80,.67,'metal:#66716a');
  for(const x of [a+2.13,(a+b)/2,b-2.13]){
    const l=x-.87,r=x+.87;
    panel(k,f,l,r,23.86,26.61,1.53,'metal:#537571',[[l+.12,r-.12,24.10,26.37]]);
    light(k,f,[l+.12,r-.12,24.10,26.37],1.53,.14,2);
    for(const u of [l,r])side(k,f,u,23.86,26.61,1.53,.62,copper);
    horizontal(k,f,l-.10,r+.10,26.652,.692,1.65,copper);
  }
  // Two east-facing attic lights sit behind the ridge seen in the NE oblique.
  const e=k.edge(...ne,...eastEnd,[1,0]);
  const ep=(u:number,y:number,z:number)=>k.at(e,u,y,z);
  k.quad(ep(2.45,23.09,.45),ep(9.06,23.09,.45),ep(8.55,26.27,-.53),ep(2.99,26.27,-.53),copper,e.n);
  for(const end of [2.45,9.06]){
    const inset=end<3?2.99:8.55;
    k.quad(ep(end,23.09,.45),ep(end,23.09,-4.77),ep(inset,26.27,-4.77),ep(inset,26.27,-.53),copper);
  }
  horizontal(k,e,2.99,8.55,26.27,-4.77,-.53,copper);
  for(const u of [3.96,7.08]){
    const z=.57;
    panel(k,e,u-.75,u+.75,23.64,25.85,z,copper,[[u-.57,u+.57,23.86,25.61]]);
    light(k,e,[u-.57,u+.57,23.86,25.61],z,.13,2);
    horizontal(k,e,u-.85,u+.85,25.87,z-1.12,z+.09,copper);
    for(const x of [u-.75,u+.75])side(k,e,x,23.64,25.85,z,z-1.06,copper);
  }
}
const model:BuildingModel={
  name:'Old Admin Building',overlay:true,
  facades:[
  {
    "label": "North · ceremonial colonnade",
    "a": [
      984.23,
      1499.18
    ],
    "b": [
      1005.29,
      1498.99
    ],
    "photos": 4
  },
  {
    "label": "North · raised portal",
    "a": [
      992.81,
      1499.1
    ],
    "b": [
      996.71,
      1499.07
    ],
    "photos": 3
  },
  {
    "label": "East · sash and rusticated base",
    "a": [
      1005.29,
      1498.99
    ],
    "b": [
      1005.47,
      1510.78
    ],
    "photos": 1
  },
  {
    "label": "North · copper attic and dormers",
    "a": [
      988.53,
      1499.14
    ],
    "b": [
      1001,
      1499.03
    ],
    "photos": 3
  },
  {
    "label": "West · upper arrival rail",
    "a": [
      984.279,
      1503.75
    ],
    "b": [
      984.315,
      1507.12
    ],
    "photos": 1
  }
],
  views:[
  {
    "label": "ACO · northeast lane",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/RXE0MaXEb2.jpg",
    "cam": [
      1028.354,
      1.68,
      1489.867
    ],
    "look": [
      1011.715,
      8.594,
      1498.548
    ],
    "fov": 44.35,
    "imageSize": [
      707,
      960
    ]
  },
  {
    "label": "ACO · raised north portal",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/TorontoBoardAdmin2.jpg",
    "cam": [
      994.544,
      1.68,
      1490.48
    ],
    "look": [
      994.834,
      9.674,
      1508.811
    ],
    "fov": 78.621,
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "ACO · columns and flank",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/TorontoBoardAdmin3.jpg",
    "cam": [
      1003.67,
      1.68,
      1490.48
    ],
    "look": [
      994.673,
      13.872,
      1503.534
    ],
    "fov": 75.667,
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "Greg · open north colonnade",
    "ref": "https://live.staticflickr.com/1887/43727592904_32e1862c66_b.jpg",
    "cam": [
      994.974,
      1.68,
      1490.48
    ],
    "look": [
      994.809,
      15.087,
      1505.32
    ],
    "fov": 110.522,
    "imageSize": [
      1023,
      549
    ]
  },
  {
    "label": "University Transportation · McCaul approach",
    "ref": "https://transportation.utoronto.ca/wp-content/uploads/parking-lot-155-college-st.png",
    "cam": [
      939.8,
      1.7,
      1499
    ],
    "look": [
      961,
      3.47,
      1492.3
    ],
    "fov": 81,
    "imageSize": [
      1100,
      550
    ]
  }
],
  build(k){
    const f=k.edge(...nw,...ne,[0,-1]);
    north(k,f);corners(k,f);east(k,k.edge(...ne,...eastEnd,[1,0]));atticRoof(k,f);
    const west=k.edge(...nw,...sw,[-1,0]);
    k.boxF(west,4.60,1.42,3.31,.22,.06,1.27,base);
    rail(k,west,4.64,7.84,1.65,1.19,.87);
  }
};
export default model;
