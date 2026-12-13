import {facadeInscription} from '../kit/facadeInscription';
import {Vector3} from 'three';
import type {Frame,Kit,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const NW:V2=[550.43,1247.87],NE:V2=[582.75,1247.94],SE:V2=[582.74,1279.96];
const brick='brick:#c28b74,#b58a74',sideBrick='brick:#ad7a64,#b1886f';
const fascia='paint:#e0dac8',sash='metal:#9e9d91',rim='paint:#737573',dark='metal:#4f5350';
const stone='concrete:#b6b0a0',bronze='paint:#557f71',rise=19.97;
const up=new Vector3(0,1,0);
type Bay={x:number,y:number,w:number,h:number};
type Surface={first:number,pitch:number,width:number,height:number,interval:number,sill:number,count:number};
const north:Surface={
  "first": 7.874,
  "pitch": 2.046,
  "width": 1.485,
  "height": 3.498,
  "interval": 3.78,
  "sill": 4.842,
  "count": 9
},east:Surface={
  "first": 3.758,
  "pitch": 2.009,
  "width": 1.318,
  "height": 3.604,
  "interval": 3.78,
  "sill": 4.699,
  "count": 13
};
const panel=(k:Kit,f:Frame,l:number,r:number,y:number,h:number,z:number,mat:string)=>{
  k.quad(k.at(f,l,y,z),k.at(f,r,y,z),k.at(f,r,h,z),k.at(f,l,h,z),mat,f.n);
};
function shelf(k:Kit,f:Frame,l:number,r:number,y:number,b:number,z:number,mat:string,down=false){
  k.quad(k.at(f,l,y,b),k.at(f,r,y,b),k.at(f,r,y,z),k.at(f,l,y,z),mat,down?up.clone().negate():up);
}
function side(k:Kit,f:Frame,x:number,y:number,h:number,b:number,z:number,mat:string){
  k.quad(k.at(f,x,y,b),k.at(f,x,y,z),k.at(f,x,h,z),k.at(f,x,h,b),mat);
}
function loop(k:Kit,f:Frame,o:Bay,z:number){
  return [k.at(f,o.x-o.w/2,o.y,z),k.at(f,o.x+o.w/2,o.y,z),k.at(f,o.x+o.w/2,o.y+o.h,z),k.at(f,o.x-o.w/2,o.y+o.h,z)];
}
function ribbon(k:Kit,f:Frame,isNorth:boolean){
  const p=isNorth?north:east,z=isNorth?2.55:1.05,back=z-(isNorth?.155:.20),l=isNorth?-.15:-2.55,r=isNorth?f.len+1.05:f.len;
  const b=isNorth?4.45:8.31,mat=isNorth?brick:sideBrick,holes:Bay[]=[];
  for(let i=0;i<p.count;i++)for(let tier=isNorth?0:1;tier<4;tier++){
    const y=p.sill+tier*p.interval;
    if(y<b)continue;
    holes.push({x:p.first+i*p.pitch,y,w:p.width,h:p.height});
  }
  const wall={x:(l+r)/2,y:b,w:r-l,h:rise-b};
  k.face(loop(k,f,wall,z),mat,f.n,holes.map(o=>loop(k,f,o,z)));
  for(const o of holes){
    const a=o.x-o.w/2,c=o.x+o.w/2,top=o.y+o.h;
    side(k,f,a,o.y,top,back,z,mat);side(k,f,c,o.y,top,z,back,mat);
    shelf(k,f,a,c,top,back,z,mat,true);shelf(k,f,a,c,o.y,back,z+.065,sash);
    const rail=o.y+o.h*(isNorth?.315:.40);
    const tones=['glass:#617788','glass:#536b7b','glass:#586c79'];
    const index=Math.round((o.x-p.first)/p.pitch)+Math.round((o.y-p.sill)/p.interval);
    panel(k,f,a,c,rail,top,back,isNorth?tones[index%tones.length]:'glass:#58636b');
    panel(k,f,a,c,o.y,rail,back,isNorth?'glass:#3a4f61':'glass:#58636b');
    if(isNorth){
      for(const xx of [a-.036,c])panel(k,f,xx,xx+.036,o.y,top,z+.026,'paint:#b2afa2');
      panel(k,f,a-.036,c+.036,top,top+.041,z+.027,'paint:#aaa89c');
    }
    if(!isNorth)panel(k,f,a+.022,c-.022,o.y+.035,rail-.034,back+.012,'paint:#9a8b79');
    panel(k,f,a,c,rail-.028,rail+.028,back+.051,sash);
    for(const xx of [a,c-.041])panel(k,f,xx,xx+.041,o.y,top,back+.055,sash);
    panel(k,f,a,c,top-.037,top,back+.058,rim);
  }
  k.boxF(f,l,rise+.013,r-l,.175,z-.16,z+.21,fascia);
  shelf(k,f,l,r,rise-.032,-.04,z+.23,fascia,true);
  shelf(k,f,l,r,rise+.193,-.04,z+.22,'concrete:#a9a59b');
  side(k,f,r,b,rise,-.05,z,mat);
  if(isNorth){side(k,f,l,b,rise,-.05,z,mat);side(k,f,r,-.1,b,-.05,z,fascia);side(k,f,l,-.12,b,2.3,z,fascia);}
}
function member(k:Kit,f:Frame,a:[number,number,number],b:[number,number,number],radius:number,mat:string){
  const p=k.at(f,...a),q=k.at(f,...b),dir=q.clone().sub(p).normalize(),axis=Math.abs(dir.y)<.94?up:f.n;
  const u=new Vector3().crossVectors(dir,axis).normalize().multiplyScalar(radius),v=new Vector3().crossVectors(dir,u).normalize().multiplyScalar(radius);
  const circle=(end:Vector3,j:number)=>end.clone().addScaledVector(u,Math.cos(j*Math.PI/4)).addScaledVector(v,Math.sin(j*Math.PI/4));
  for(let i=0;i<8;i++)k.quad(circle(p,i),circle(p,i+1),circle(q,i+1),circle(q,i),mat,circle(p,i+.5).sub(p));
}
function rail(k:Kit,f:Frame,a:[number,number,number],b:[number,number,number]){
  const len=Math.hypot(b[0]-a[0],b[2]-a[2]),posts=Math.max(1,Math.ceil(len/1.24));
  const pos=(t:number,y:number):[number,number,number]=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+y,a[2]+(b[2]-a[2])*t];
  for(let i=0;i<=posts;i++)member(k,f,pos(i/posts,0),pos(i/posts,.91),.024,sash);
  for(const h of [.52,.91])member(k,f,pos(0,h),pos(1,h),.029,sash);
}
function sculpture(k:Kit,f:Frame){
  // AP1 front and Pulsifer oblique. Irregular cast screens with joined side projections.
  const oxidised='paint:#6a9785',shadow='paint:#294742';
  const cx=16.17;
  k.boxF(f,cx-1.45,-.09,2.9,.175,3.65,4.38,'concrete:#938f82');
  for(const [x,z,w,h] of [[-1.04,3.91,.46,1.52],[-.5,3.85,.62,1.86],[.05,4.13,.83,1.76],[.61,3.91,.63,1.6],[1.08,4.02,.39,1.47]]){
    const rings=[[.86,.27,.11],[1.01,.46,.14],[1.19,.41,.205],[h-.11,.5,.13],[h,.43,.14]];
    const pt=(i:number,j:number)=>{
      const [y,a,t]=rings[i],v=j*Math.PI/4,m=Math.cos(v),n=Math.sin(v);
      return k.at(f,cx+x*.94+a*w*m+.047*Math.sin(i+x*3),y+(i===4?.12*m*m-.045:.027*Math.sin(j+i)),z+t*n+.047*Math.cos(j*3+x));
    };
    for(let j=0;j<8;j++){
      for(let i=0;i<4;i++)k.quad(pt(i,j),pt(i,j+1),pt(i+1,j+1),pt(i+1,j),i===3?oxidised:bronze);
    }
    for(const i of [0,4])k.face(Array.from({length:8},(_,j)=>pt(i,j)),i===4?oxidised:shadow,i===4?up:up.clone().negate());
    for(const d of [-1,1]){
      const u=cx+x*.94+d*w*.28,v=z+d*.079;
      member(k,f,[u+.03*d,.076,v],[u,.82,v-.013],.031,bronze);
      member(k,f,[u,.81,v-.013],[u-.026*d,1.08,v],.054,shadow);
      if(Math.abs(x)<.7)member(k,f,[u,h-.15,v],[u+.018*d,h+.15,v],.026,oxidised);
    }
  }
  for(const [a,c,y] of [[-1.24,-.24,1.18],[-1.12,.02,1.32],[.12,1.28,1.21],[.24,1.37,1.43]]){
    member(k,f,[cx+a,y,4.11],[cx+c,y+.045,4.13],.055,oxidised);
  }
}
function corner(k:Kit){
  // U of T LSM AP.JPG, first three upper modules and the visibly glazed ground return only.
  const f=k.edge(...NW,550.42,1280.1,[-1,0]),left=-2.55,end=5.86,z=.49;
  const holes:Bay[]=[];
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)holes.push({x:.68+2.02*i,y:4.85+3.78*j,w:1.84,h:3.49});
  k.face(loop(k,f,{x:(left+end)/2,y:4.45,w:end-left,h:rise-4.45},z),sideBrick,f.n,holes.map(o=>loop(k,f,o,z)));
  for(const o of holes){
    const a=o.x-o.w/2,c=o.x+o.w/2,h=o.y+o.h;
    side(k,f,a,o.y,h,z-.16,z,sideBrick);side(k,f,c,o.y,h,z-.16,z,sideBrick);
    shelf(k,f,a,c,o.y,z-.16,z+.043,rim);shelf(k,f,a,c,h,z-.16,z,sideBrick,true);
    panel(k,f,a,c,o.y,h,z-.16,'glass:#849297');
    panel(k,f,o.x-.022,o.x+.022,o.y,h,z-.099,rim);
    panel(k,f,a,c,o.y+1.14,o.y+1.20,z-.105,sash);
  }
  side(k,f,left,4.45,rise,.14,z,brick);
  side(k,f,end,4.448,rise,-.04,z,sideBrick);
  k.boxF(f,left,rise+.011,end-left,.17,-.09,.75,fascia);
  k.boxF(f,left-.69,4.085,end-left+.69,.353,.07,.96,fascia);
  k.boxF(f,left,-.105,.31,4.19,.115,.48,fascia);
  glazedRun(k,f,left+.31,end-.12,10,.29,4.09,.28,true);
  k.boxF(f,left+.3,-.13,end-left-.31,.408,.05,.42,stone);
  k.boxF(f,end-.13,.19,.13,3.91,-.085,.45,fascia);
  for(let i=0;i<7;i++){
    const a=left+.25+i*1.11;
    k.boxF(f,a,-.03,1.06,.45+.08*(i%3),.61,1.26,'litSurface:#48552c');
    k.boxF(f,a+.09,.38,.78,.18+.05*(i%3),.68,1.18,'litSurface:#62703a');
  }
}
function glazedRun(k:Kit,f:Frame,l:number,r:number,n:number,y:number,h:number,z:number,opaqueBase:boolean){
  const w=(r-l)/n,bar=y+(opaqueBase?.38:.71)*(h-y);
  panel(k,f,l,r,y,h,z,opaqueBase?'glass:#7f8a88':'glass:#233b42');
  if(opaqueBase)panel(k,f,l,r,y,bar-.025,z+.011,'paint:#a9a69b');
  const trim=opaqueBase?sash:'paint:#545b57';
  for(let i=0;i<=n;i++)panel(k,f,l+i*w-.031,l+i*w+.031,y,h,z+.064,trim);
  panel(k,f,l,r,bar-.026,bar+.027,z+.077,trim);
  shelf(k,f,l-.06,r+.06,y-.019,z,z+.145,stone);
}
function entrance(k:Kit,f:Frame){
  const landing=.8,back=1.42,nose=3.25,edge=2.97;
  const trim='paint:#9eb6b6',clay='paint:#734941',grip='metal:#53534c';
  // The glazed central bay projects between two tile-lined recessed doors.
  for(const [a,c] of [[-.15,5.82],[26.65,f.len+1.05]]){
    k.boxF(f,a,-.12,c-a,.28,2.21,2.5,stone);
    k.boxF(f,a,.15,.35,3.96,2.14,2.53,fascia);
    k.boxF(f,c-.35,.15,.35,3.96,2.14,2.53,fascia);
    glazedRun(k,f,a+.35,c-.35,4,.17,4.1,2.33,true);
    panel(k,f,a+.35,c-.35,.18,.61,2.35,'paint:#484c46');
    panel(k,f,a+.35,c-.35,.61,.65,2.374,sash);
  }
  const a=11.01,c=21.46;
  k.boxF(f,a,-.12,c-a,.93,back-.05,2.94,'paint:#d2d0c2');
  glazedRun(k,f,a,c,8,.81,4.09,2.87,false);
  for(const u of [a,c]){
    side(k,f,u,.79,4.1,back,2.87,'glass:#253539');
    for(let j=0;j<3;j++)k.boxF(f,u-.024,.79,.048,3.27,back+.69*j,back+.69*j+.058,dark);
  }
  k.boxF(f,-.15,4.10,f.len+1.2,.33,.01,nose,fascia);
  k.boxF(f,-.15,4.448,f.len+1.2,.065,2.56,nose+.035,'metal:#a9a696');
  k.boxF(f,-.15,4.429,f.len+1.2,.019,-.07,2.54,brick);
  // AP2. Staggered block screen on the jambs and their outward returns.
  function screen(g:Frame,l:number,r:number,d:number){
    panel(k,g,l,r,.79,4.1,d,'paint:#686760');
    const cols=Math.round((r-l)/.162),w=(r-l)/cols;
    for(let j=0;j<8;j++)for(let i=0;i<cols;i++){
      const u=l+i*w,y=.823+j*.403+(i%2)*.058;
      panel(k,g,u+.009,u+w-.009,y,y+.355,d+.037+(i%2)*.016,fascia);
      shelf(k,g,u+.009,u+w-.009,y,d,d+.06,rim,true);
    }
  }
  for(const [x,outer,inner] of [[9.12,5.82,a],[23.35,26.65,c]]){
    const l=x-1.0,r=x+1.0,u=Math.min(outer,inner),v=Math.max(outer,inner),dir=inner>outer?1:-1;
    k.boxF(f,u,-.11,v-u,.91,back-.02,edge,stone);
    k.boxF(f,outer-(dir>0?.17:0),-.1,.17,4.19,back-.04,2.64,fascia);
    screen(f,dir>0?outer:r,dir>0?l:outer,back);
    screen(f,dir>0?r:inner,dir>0?inner:l,back);
    const start=k.at(f,outer,0,back),stop=k.at(f,outer,0,2.59);
    screen(k.edge(start.x,start.z,stop.x,stop.z,[dir,0]),0,1.17,.008);
    panel(k,f,l,r,.8,4.10,back,'glass:#233238');
    for(const t of [l,x-.023,r-.046])panel(k,f,t,t+.046,.8,4.09,back+.039,clay);
    for(const y of [.81,3.36,3.96])panel(k,f,l,r,y,y+(y<1?.224:.117),back+.041,clay);
    for(const t of [l+.055,x+.055]){
      for(const xx of [t,t+.77])k.boxF(f,xx,.97,.116,2.31,back+.03,back+.099,trim);
      for(const y of [1,3.16])panel(k,f,t,t+.88,y,y+.116,back+.105,trim);
      k.boxF(f,t+.104,1.96,.68,.05,back+.09,back+.137,sash);
    }
    for(const t of [x-.118,x+.118])k.boxF(f,t-.023,1.81,.046,.39,back+.11,back+.205,grip);
    k.boxF(f,x-.165,3.877,.33,.218,2.02,2.49,dark);
    k.boxF(f,x-.137,3.852,.274,.04,2.058,2.447,'paint:#e4dbb0');
    for(const t of [x-.87*dir,x-1.56*dir,x-2.18*dir,x+.61*dir])k.boxF(f,t-.072,4.061,.144,.045,2.16,2.306,'paint:#dfd2a6');
    for(let i=0;i<5;i++){
      const y=landing*(i+1)/5,z=edge+(5-i)*.28;
      k.boxF(f,x-2.12,-.05,4.24,y+.05,z-.278,z,'concrete:#b4ada0');
      k.boxF(f,x-2.12,y-.035,4.24,.032,z-.008,z+.029,stone);
    }
    for(const xx of [x-2.04,x,x+2.04]){
      for(let j=0;j<=10;j++){
        const t=j/10,z=edge+1.4*(1-t),y=.155+.641*t;
        member(k,f,[xx,y-.115,z],[xx,y+.913,z],.017,trim);
      }
      member(k,f,[xx,1.068,edge+1.4],[xx,1.709,edge],.032,grip);
      member(k,f,[xx,1.068,edge+1.4],[xx,1.068,edge+1.57],.027,grip);
      if(xx!==x){
        rail(k,f,[xx,.8,edge],[xx,.8,1.76]);
        for(let j=1;j<=6;j++)member(k,f,[xx,.795,edge-.174*j],[xx,1.704,edge-.174*j],.016,trim);
      }
    }
  }
  const start=f.len+.58,end=25.48;
  k.quad(k.at(f,start,.055,2.61),k.at(f,end,.805,2.61),k.at(f,end,.805,3.88),k.at(f,start,.055,3.88),stone,up);
  for(const z of [2.61,3.88])k.quad(k.at(f,start,-.13,z),k.at(f,end,-.13,z),k.at(f,end,.805,z),k.at(f,start,.055,z),stone);
  side(k,f,start,-.11,.055,2.61,3.88,stone);side(k,f,end,-.11,.805,2.61,3.88,stone);
  rail(k,f,[start,.055,3.88],[end,.805,3.88]);
  member(k,f,[start,.79,3.88],[end,1.54,3.88],.024,sash);
  // NW sign, short lawn and the isolated shrub strip keep the outer path open.
  k.boxF(f,.17,-.034,4.56,.097,2.58,3.51,'litSurface:#48552c');
  for(const x of [1.61,2.96])k.boxF(f,x,.036,.074,1.57,3.12,3.21,dark);
  k.boxF(f,1.69,.235,1.265,1.34,3.14,3.18,fascia);
  for(const y of [.43,1.408])panel(k,f,1.69,2.95,y,y+.021,3.19,rim);
  const sign=k.edge(553.745,1247.877,551.745,1247.872,[0,-1]);
  facadeInscription(k,sign,'ANTHROPOLOGY BUILDING',1,.847,.068,3.203,dark,.055,.008);
  sculpture(k,f);corner(k);
}
const model:BuildingModel={name:'Anthropology Building',overlay:true,facades:[
  {
    "label": "Ursula Franklin · four rows of upper glazing",
    "a": [
      550.43,
      1247.87
    ],
    "b": [
      582.75,
      1247.94
    ],
    "photos": 2
  },
  {
    "label": "Ursula Franklin · recessed entrance and forecourt",
    "a": [
      555.7,
      1247.881
    ],
    "b": [
      578.75,
      1247.931
    ],
    "photos": 2
  },
  {
    "label": "Steam Plant gap · upper east window grid",
    "a": [
      582.75,
      1247.94
    ],
    "b": [
      582.74,
      1279.96
    ],
    "photos": 2
  },
  {
    "label": "Huron northwest glazed strip and end frame",
    "a": [
      550.43,
      1247.87
    ],
    "b": [
      550.428,
      1253.54
    ],
    "photos": 1
  },
  {
    "label": "Huron first three upper modules",
    "a": [
      550.43,
      1247.9
    ],
    "b": [
      550.428,
      1253.53
    ],
    "photos": 1
  }
],views:[
  {
    "label": "Pulsifer · Ursula Franklin entrance",
    "cam": [
      586.06,
      1.68,
      1237.183
    ],
    "look": [
      568.997,
      8.125,
      1245.388
    ],
    "fov": 40.487,
    "imageSize": [
      615,
      820
    ],
    "ref": "https://upload.wikimedia.org/wikipedia/commons/1/11/Anthropology_Building.JPG"
  },
  {
    "label": "LSM northwest brick and Huron glazing",
    "ref": "https://lsm.utoronto.ca/images/Photos/Website/BuildingPhoto/AP.JPG",
    "cam": [
      545.275,
      1.65,
      1222.2
    ],
    "look": [
      556.883,
      6.4,
      1238.487
    ],
    "fov": 53.74,
    "imageSize": [
      800,
      590
    ]
  },
  {
    "label": "University · east upper bays from over the plant",
    "cam": [
      631.2585,
      56.1249,
      1113.9851
    ],
    "look": [
      632.3794,
      49.2894,
      1153.3807
    ],
    "fov": 45.7648,
    "imageSize": [
      1110,
      740
    ],
    "ref": "https://www.utoronto.ca/sites/default/files/2025-10/DJI_20250722141558_0038_D-crop.jpg"
  },
  {
    "label": "CIB · winter glimpse across the Steam Plant",
    "cam": [
      638.6682,
      1.25,
      1227.3766
    ],
    "look": [
      623.5198,
      18.1767,
      1260.301
    ],
    "fov": 80.7463,
    "imageSize": [
      960,
      820
    ],
    "ref": "https://cdn.cib-bic.ca/images/projects/_project960x820/UofT87182_2021-01-07-Steam-Plant.jpg"
  },
  {
    "label": "ClassFind north plinth and bronze group",
    "ref": "https://www.classfind.com/toronto/1080/ap1.jpg",
    "cam": [
      561.448,
      1.65,
      1234.751
    ],
    "look": [
      560.18,
      2.13,
      1254.69
    ],
    "fov": 103.1,
    "imageSize": [
      1170,
      780
    ]
  },
  {
    "label": "ClassFind west portal screens and underside",
    "ref": "https://www.classfind.com/toronto/1080/ap2.jpg",
    "cam": [
      559.54,
      1.65,
      1240.611
    ],
    "look": [
      559.565,
      2.79,
      1260.61
    ],
    "fov": 82.2,
    "imageSize": [
      900,
      600
    ]
  }
],
  build(k){const front=k.edge(...NW,...NE,[0,-1]);ribbon(k,front,true);entrance(k,front);ribbon(k,k.edge(...NE,...SE,[1,0]),false);}
};
export default model;
