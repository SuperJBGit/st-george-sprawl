import {Vector3} from 'three';
import type {Frame, Kit, Shape, V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const stone = 'rubble:#928f80,#aaa89b';
const cut = 'limestone:#c7c3ad';
const glass = 'glass:#414b48';
const steel = 'metal:#534f46';
const oak = 'wood:#504032';
const up = new Vector3(0,1,0);

type Opening = {centre:number, sill:number, width:number, height:number, lights:number, shape:Shape, door?:boolean};
const rect = (centre:number,sill:number,width:number,height:number,lights:number):Opening =>
  ({centre,sill,width,height,lights,shape:'rect'});
const point = (centre:number,sill:number,width:number,height:number,lights:number):Opening =>
  ({centre,sill,width,height,lights,shape:'pointed'});
function moved(f:Frame,dist:number):Frame {return {...f,o:f.o.clone().addScaledVector(f.n,dist)};}
function wall(k:Kit,f:Frame,height:number,ops:Opening[],material=stone){
  const coords=(points:V2[],depth:number)=>points.map(([x,y])=>k.at(f,x,y,depth));
  const profiles=ops.map(o=>k.outline(o.centre-o.width/2,o.sill,o.width,o.height,o.shape));
  k.face(coords([[0,.018],[f.len,.018],[f.len,height],[0,height]],0),material,f.n,profiles.map(p=>coords(p,0)));
  for(const [i,o] of ops.entries()){
    const poly=profiles[i],a=o.centre-o.width/2,top=o.sill+o.height;
    const depth=o.door?-.61:-.21,half=o.width/2;
    const outer=coords(poly,0),inner=coords(poly,depth);
    const midpoint=k.at(f,o.centre,o.sill+o.height*.45,depth*.5);
    outer.forEach((v,j)=>{const n=(j+1)%outer.length;k.quad(v,outer[n],inner[n],inner[j],cut,midpoint.clone().sub(v));});
    k.face(inner,o.door?oak:glass,f.n);
    const ring=k.outline(a,o.sill,o.width,o.height,o.shape,o.door?.22:.11);
    k.face(coords(ring,.085),cut,f.n,[coords(poly,.085)]);
    for(let j=1;j<poly.length;j++){
      const n=(j+1)%poly.length;k.quad(outer[j],outer[n],k.at(f,...poly[n],.085),k.at(f,...poly[j],.085),cut,midpoint.clone().sub(outer[j]));
    }
    if(o.door){
      k.boxF(f,o.centre-.024,o.sill+.04,.048,o.height-.36,depth+.014,depth+.092,steel);
      for(const s of [-1,1]){
        for(let row=0;row<3;row++)k.boxF(f,o.centre+s*o.width*.228-o.width*.15,o.sill+.25+row*.67,o.width*.30,.47,depth+.025,depth+.074,'wood:#675341');
        k.boxF(f,o.centre+s*.15-.02,o.sill+.99,.04,.24,depth+.10,depth+.18,'metal:#afa380');
      }
      // The nested portal mouldings turn into the reveal and remain visible in oblique views.
      for(const [grow,station] of [[.083,-.19],[.065,-.39]]){
        const p=k.outline(a+grow,o.sill+.008,o.width-2*grow,o.height-grow,o.shape);
        k.face(coords(poly,station),cut,f.n,[coords(p,station)]);
      }
      continue;
    }
    const spring=o.shape==='pointed'?top-o.width*.8:top;
    for(let j=1;j<o.lights;j++){
      const x=a+o.width*j/o.lights;
      const head=o.shape==='rect'?top:spring+.92*Math.sqrt(Math.max(0,o.width**2-(Math.abs(x-o.centre)+half)**2));
      k.boxF(f,x-.047,o.sill+.01,.094,head-o.sill-.02,depth+.019,-.035,cut);
    }
    const rows=o.height>3.2?3:2;
    for(let j=1;j<rows;j++) k.boxF(f,a+.012,o.sill+(spring-o.sill)*j/rows,o.width-.024,.057,depth+.04,-.076,steel);
    if(o.shape==='pointed'){
      const crown=top-spring;
      for(let j=0;j<o.lights;j++){
        const x=a+o.width*(j+.5)/o.lights,pitch=o.width/o.lights;
        const h=crown*(1-Math.abs(x-o.centre)/(half+.08))*.8;
        const y=spring+.02;
        for(const side of [-1,1]){
          const b=x+side*(pitch*.43);
          k.quad(k.at(f,b,y,-.065),k.at(f,b+.032,y,-.065),k.at(f,x+.032,y+h,-.065),k.at(f,x,y+h,-.065),cut,f.n);
        }
      }
    }
    k.boxF(f,a-.15,o.sill-.092,o.width+.30,.087,-.11,.152,cut);
  }
  // Close the offset facing down each end and across its top, including parapets above the retained City roof.
  for(const [x,sign] of [[0,-1],[f.len,1]]){
    k.quad(k.at(f,x,.02,-.63),k.at(f,x,.02),k.at(f,x,height),k.at(f,x,height,-.63),
      material,f.u.clone().multiplyScalar(sign));
  }
  k.quad(k.at(f,0,height),k.at(f,f.len,height),k.at(f,f.len,height,-.63),
    k.at(f,0,height,-.63),material,up);
  k.boxF(f,.01,height+.012,f.len-.02,.105,-.21,.092,cut);
}
function masonryPier(k:Kit,f:Frame,x:number,h:number,width:number){
  for(const [base,stop,depth] of [[.02,h*.47,.37],[h*.47+.018,h*.73,.265],[h*.73+.018,h-.07,.16]])
    k.boxF(f,x-width/2,base,width,stop-base,.012,depth,stone);
}
function entrance(k:Kit,base:Frame,south:boolean){
  const c=base.len/2;
  const main=moved(base,.39),porch=moved(base,south?1.02:1.48);
  const height=south?13.35:14.88,porchTop=south?4.9:6.53;
  const opening=point(c,south?4.99:6.75,south?2.52:3.45,south?6.7:6.6,5);
  wall(k,main,height,[opening]);
  if(south){
    k.boxF(main,c-1.24,6.52,2.48,.78,-.151,-.035,cut);
    for(let j=1;j<5;j++)k.boxF(main,c-1.24+j*.496,6.54,.045,.73,-.030,.018,stone);
  }
  const w=south?3.63:4.49;
  const q0=k.at(porch,c-w/2,0),q1=k.at(porch,c+w/2,0);
  const front=k.edge(q0.x,q0.z,q1.x,q1.z);
  const door={...point(w/2,south?.76:.12,south?2.0:2.39,south?3.35:3.73,2),door:true};
  const ops:Opening[]=[door];if(!south)ops.push(rect(w/2,4.55,3.30,1.35,7));
  wall(k,front,porchTop,ops);
  const roof=[k.at(front,0,porchTop+.008),k.at(front,w,porchTop+.008),k.at(main,c+w/2,porchTop+.008),k.at(main,c-w/2,porchTop+.008)];
  k.face(roof,'roof:#67675e',up);
  for(const side of [-1,1]){
    const x=c+side*w/2;
    k.quad(k.at(main,x,.02),k.at(porch,x,.02),k.at(porch,x,porchTop),k.at(main,x,porchTop),stone,main.u.clone().multiplyScalar(side));
    masonryPier(k,main,side<0?.25:base.len-.25,height-.20,.45);
  }
  for(let j=0;j<4;j++)k.boxF(main,j*(base.len-.76)/3,height+.13,.76,.3,-.19,.06,cut);
  if(!south){
    k.boxF(front,.02,4.25,w-.04,.19,-.03,.22,cut);
    k.boxF(front,.02,6.22,w-.04,.17,-.03,.24,cut);
  }
  if(!south)for(let j=0;j<7;j++)k.boxF(front,j*(w-.34)/6,porchTop+.125,.34,.31,-.19,.07,cut);
  const steps=south?5:1;
  for(let j=0;j<steps;j++)k.boxF(front,.015,.021,w-.03,(steps-j)*(south?.145:.095),.015+j*.286,.289+j*.286,cut);
}

const model:BuildingModel={
  name:"Emmanuel College",overlay:true,
  views:[
  {
    "ref": "https://dalspace.library.dal.ca/bitstreams/0f9b896c-07d3-4b72-ae05-4ceaeb728505/download#page=9",
    "label": "Original west entrance plate",
    "cam": [
      1198,
      1.62,
      665.8
    ],
    "look": [
      1210.9,
      6.2,
      662.1
    ],
    "fov": 51,
    "imageSize": [
      508,
      737
    ]
  },
  {
    "ref": "https://digitalcollections.vicu.utoronto.ca/rsfilestore/1/0/2/4/7_b985fc9f1945124/10247scr_wm_41f3d207f9f2b12.jpg?v=1507645460",
    "label": "Queen\u2019s Park winter entrance",
    "cam": [
      1192,
      1.65,
      674.8
    ],
    "look": [
      1212,
      5.05,
      659
    ],
    "fov": 76,
    "imageSize": [
      850,
      567
    ]
  },
  {
    "ref": "https://digitalcollections.vicu.utoronto.ca/rsfilestore/1/2/5/4/2_f07f094a1fe4f6d/12542scr_wm_4fcd6e4d638265e.jpg?v=1528990521",
    "label": "Southwest historic return",
    "cam": [
      1186,
      1.7,
      727.1
    ],
    "look": [
      1221.3,
      5.8,
      684.2
    ],
    "fov": 49,
    "imageSize": [
      850,
      531
    ]
  },
  {
    "ref": "https://digitalcollections.vicu.utoronto.ca/rsfilestore/1/2/5/4/6_f41934b51761f12/12546scr_wm_b77a99f81c97a40.jpg?v=1528992856",
    "label": "East and south elevations, circa 1931",
    "cam": [
      1267,
      1.75,
      697
    ],
    "look": [
      1229,
      6.7,
      665
    ],
    "fov": 59,
    "imageSize": [
      850,
      635
    ]
  },
  {
    "ref": "https://emmanuel.utoronto.ca/assets/PDFs/autumn2018.pdf#page=4",
    "label": "Chapel windows from the garden, 2018",
    "cam": [
      1237.8,
      1.65,
      670.3
    ],
    "look": [
      1230.8,
      2.72,
      679.2
    ],
    "fov": 67,
    "imageSize": [
      812,
      525
    ]
  },
  {
    "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Emmanuel_College_(37284563590).jpg/1280px-Emmanuel_College_(37284563590).jpg",
    "label": "South entrance, September 2017",
    "cam": [
      1223,
      1.6,
      708.4
    ],
    "look": [
      1227.1,
      5.8,
      690.4
    ],
    "fov": 77,
    "imageSize": [
      1280,
      848
    ]
  },
  {
    "ref": "https://emmanuel.utoronto.ca/assets/Uploads/Vic-U-News/healing-garden-emmanuel-2.jpeg",
    "label": "Healing Garden, May 2025",
    "cam": [
      1234.9,
      1.6,
      677.5
    ],
    "look": [
      1231,
      2.5,
      650.5
    ],
    "fov": 78,
    "imageSize": [
      1200,
      640
    ]
  },
  {
    "ref": "https://upload.wikimedia.org/wikipedia/commons/2/2d/Emmanuel_College%2C_University_of_Toronto.jpg",
    "label": "Southwest approach, February 2007",
    "cam": [
      1205.6,
      1.65,
      705
    ],
    "look": [
      1221.6,
      6.4,
      690.3
    ],
    "fov": 70,
    "imageSize": [
      2048,
      1536
    ]
  }
],
  facades:[
  {
    "label": "West classroom and traceried bays",
    "a": [
      1213.26,
      658.96
    ],
    "b": [
      1213.49,
      639.01
    ],
    "photos": 2
  },
  {
    "label": "Queen\u2019s Park entrance and clerestory",
    "a": [
      1210.87,
      665.25
    ],
    "b": [
      1210.94,
      658.93
    ],
    "photos": 2
  },
  {
    "label": "West rectangular window stacks",
    "a": [
      1213.62,
      689.95
    ],
    "b": [
      1213.9,
      665.29
    ],
    "photos": 2
  },
  {
    "label": "East garden north classroom wall",
    "a": [
      1228.77,
      639.1
    ],
    "b": [
      1228.55,
      658.52
    ],
    "photos": 2
  },
  {
    "label": "East projecting stair bay",
    "a": [
      1231.48,
      658.56
    ],
    "b": [
      1231.4,
      664.81
    ],
    "photos": 2
  },
  {
    "label": "Chapel windows facing the garden",
    "a": [
      1231.19,
      680.9
    ],
    "b": [
      1242.5,
      680.7
    ],
    "photos": 2
  },
  {
    "label": "Chapel east terminal upper masonry",
    "a": [
      1243.8,
      681.6
    ],
    "b": [
      1243.53,
      690.34
    ],
    "photos": 2
  },
  {
    "label": "South chapel mullioned bays",
    "a": [
      1243.53,
      690.34
    ],
    "b": [
      1226.49,
      690.12
    ],
    "photos": 2
  },
  {
    "label": "South porch and stair",
    "a": [
      1224.8,
      692.59
    ],
    "b": [
      1221.05,
      692.55
    ],
    "photos": 2
  },
  {
    "label": "East garden recessed classrooms",
    "a": [
      1228.57,
      665.8
    ],
    "b": [
      1227.71,
      674.85
    ],
    "photos": 2
  }
],
  build(k){
    const face=(ax:number,az:number,bx:number,bz:number)=>moved(k.edge(ax,az,bx,bz),.34);
    const north=face(1213.26,658.96,1213.49,639.01);
    const tall:Opening[]=[];
    for(let i=0;i<4;i++){
      const x=2.1+4.69*i;
      tall.push(rect(x,1.99,2.56,4.42,4),point(x,7.73,2.46,4.35,3));
      tall.push(rect(x,.30,1.42,.80,2));
    }
    wall(k,north,12.65,tall);
    const west=face(1213.62,689.95,1213.9,665.29);
    const classrooms:Opening[]=[];
    for(let i=0;i<5;i++){
      const x=2.35+4.88*i;
      for(const [y,h] of [[.81,1.95],[4.31,2.05],[7.94,3.53]])
        classrooms.push(rect(x,y,i===0?1.66:2.68,h,i===0?2:4));
    }
    wall(k,west,12.65,classrooms);
    entrance(k,k.edge(1210.87,665.25,1210.94,658.93),false);
    for(const f of [face(1213.9,665.29,1210.87,665.25),face(1210.94,658.93,1213.26,658.96)])wall(k,f,14.70,[]);
    const east=face(1228.77,639.1,1228.55,658.52),groups:Opening[]=[];
    for(const y of [.764,3.858,7.329,9.895]){
      for(let j=0;j<3;j++)groups.push(rect(3.667+j*5.107,y,2.085,1.59,4));
      groups.push(rect(17.87,y,1.18,1.59,2));
    }
    wall(k,east,12.55,groups);
    const projection=face(1231.48,658.56,1231.4,664.81);
    const stair:Opening[]=[];
    for(const x of [1.32,3.17,5.03]){
      stair.push(rect(x,1.08,.96,1.39,2),rect(x,3.86,1.18,2.28,2),rect(x,7.16,1.18,4.01,2));
    }
    wall(k,projection,12.95,stair);
    for(const f of [face(1228.55,658.52,1231.48,658.56),face(1231.4,664.81,1228.69,664.77)])wall(k,f,12.88,[]);
    const court=face(1228.57,665.8,1227.71,674.85),courtOps:Opening[]=[];
    for(const x of [1.63,5.98]){
      for(const y of [.85,3.78,7.15,9.91])courtOps.push(rect(x,y,2.12,1.57,3));
    }
    wall(k,court,12.52,courtOps);
    wall(k,face(1227.71,674.85,1228.52,676.76),12.48,[]);
    wall(k,face(1228.52,676.76,1228.51,680.51),12.48,[rect(1.93,4.05,1.32,1.59,2),rect(1.93,7.33,1.32,1.59,2)]);
    const chapelNorth=face(1228.51,680.51,1243.7,680.9);
    const church:Opening[]=[];
    for(const x of [3.05,7.62,12.23]){
      church.push(rect(x,1.61,3.36,4.15,4));
    }
    wall(k,moved(chapelNorth,.54),12.55,church);
    wall(k,face(1243.7,680.00,1243.8,681.6),12.53,[]);
    const end=face(1243.8,681.6,1243.53,690.34);
    wall(k,end,12.56,[]);
    // The visible terminal is broad masonry in the southeast archive. Its lower door is unverified.
    for(const x of [.44,end.len-.44])masonryPier(k,end,x,12.38,.68);
    const south=face(1243.53,690.34,1226.49,690.12);
    const library:Opening[]=[];
    for(let i=0;i<5;i++){
      const x=1.43+3.54*i,w=i===4?1.31:1.87;
      library.push(rect(x,1.78,w,4.06,i===4?2:3),point(x,7.27,w,3.67,3));
      if(i<4)library.push(rect(x,.26,1.09,.70,2));
    }
    wall(k,south,12.06,library);
    entrance(k,k.edge(1224.8,692.59,1221.05,692.55),true);
    wall(k,face(1226.49,690.12,1224.80,690.11),12.11,[]);
    wall(k,face(1224.80,690.11,1224.80,692.59),13.30,[]);
    wall(k,face(1221.05,692.55,1221.03,690.41),13.30,[]);
    const sw=face(1221.03,690.41,1213.62,689.95);
    wall(k,sw,12.18,[rect(4.18,.82,1.36,1.97,2),rect(4.18,7.95,1.49,3.04,2)]);
    const oriel=moved(sw,.50),x=4.18;
    k.boxF(sw,x-.92,3.79,1.84,.22,-.005,.55,cut);
    k.boxF(sw,x-1.06,6.45,2.12,.20,-.005,.61,cut);
    const l=k.at(oriel,x-.93,0),r=k.at(oriel,x+.93,0);
    const wf=k.edge(l.x,l.z,r.x,r.z);
    k.boxF(sw,x-.93,4.045,1.86,2.38,-.004,.27,cut);
    k.window(wf,.20,4.50,1.45,1.51,{glass,frame:cut,panes:[2,2],surround:cut,sw:.12,proj:.12});
    for(const side of [-1,1]){
      const t=x+side*.93;
      k.quad(k.at(sw,t,4.045),k.at(oriel,t,4.045),k.at(oriel,t,6.43),k.at(sw,t,6.43),cut,sw.u.clone().multiplyScalar(side));
    }
  }
};
export default model;
