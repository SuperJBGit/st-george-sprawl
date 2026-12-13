import { Vector3 } from 'three';
import type { Kit, Frame, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const stone='longBrick:#cfbf9f,#ac9d80', cream='stucco:#d6c6a6', copper='paint:#675253';
const sill='concrete:#b9b2a5', metal='paint:#bcc3c3', dark='paint:#473d39';
const pane='paint:#435353', translucent='paint:#94a3a5', roof='flat:#777571';
const up=new Vector3(0,1,0), down=new Vector3(0,-1,0);
const wall=(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,m:string)=>
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,h,d),k.at(f,a,h,d),m,f.n);
function glazing(k:Kit,f:Frame,x:number,end:number,y:number,top:number,depth:number,count:number){
  const pitch=(end-x)/count;
  for(let i=0;i<count;i++){
    const t=x+i*pitch;
    wall(k,f,t,t+pitch,y,top,depth,i%4===2?translucent:pane);
    if(i%4!==2)wall(k,f,t+.07,t+pitch-.07,y+.10,top-.11,depth+.018,'clearGlass:#8f9f9d');
    k.boxF(f,t,y,.055,top-y,depth+.01,depth+.10,metal);
  }
  k.boxF(f,end-.045,y,.045,top-y,depth+.013,depth+.095,metal);
  k.boxF(f,x,y+(top-y)*.74,end-x,.07,depth+.013,depth+.105,metal);
  k.boxF(f,x,y,end-x,.08,depth+.013,depth+.10,metal);
}
function punctured(k:Kit,f:Frame,base:number,top:number,holes:[number,number,number,number][],m:string,depth:number){
  const rect=(a:number,b:number,y:number,h:number,d:number)=>[k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,h,d),k.at(f,a,h,d)];
  k.face(rect(0,f.len,base,top,0),m,f.n,holes.map(([t,y,w,h])=>rect(t,t+w,y,y+h,0)));
  for(const [t,y,w,h] of holes){
    const outer=rect(t,t+w,y,y+h,0),inner=rect(t,t+w,y,y+h,-depth);
    for(let j=0;j<4;j++)k.quad(outer[j],outer[(j+1)%4],inner[(j+1)%4],inner[j],sill);
    if(w<.45)k.face(inner,'paint:#383a36',f.n);
    else{
      glazing(k,f,t,t+w,y,y+h,-depth,w>5?7:2);
      k.boxF(f,t-.07,y-.105,w+.14,.10,-.008,.115,sill);
    }
  }
}
function block(k:Kit,x:number,xx:number,z:number,zz:number,y:number,h:number,m:string){
  k.box({cx:(x+xx)/2,cz:(z+zz)/2,w:xx-x,d:zz-z},y,h,m,roof);
}
function harbord(k:Kit){
  const f=k.edge(510.5,828.7,526,828.5,[0,1]);
  punctured(k,f,.38,4.21,[[.40,1.0,2.84,2.08],[3.78,1.0,2.77,2.08],[7.26,1.0,2.30,2.08],[10.23,1.0,2.16,2.08],[12.96,1.0,2.10,2.08]],stone,.21);
  k.boxF(f,-.035,.075,f.len+.07,.30,-.07,.19,sill);
  const west=k.edge(510.5,828.7,510.32,817.58,[-1,0]);
  wall(k,west,0,west.len,.07,4.20,0,stone);
  const head=k.edge(515.68,828.49,526.0,828.36,[0,1]);
  punctured(k,head,4.22,7.57,[[.88,4.64,8.62,2.68]],cream,.185);
  const ret=k.edge(515.68,828.49,515.65,819.35,[-1,0]);
  glazing(k,ret,0,ret.len,4.28,7.45,0,7);
  const side=k.edge(526,828.5,527.2,825.1,[1,.2]);
  wall(k,side,0,side.len,.05,4.18,0,stone);
  glazing(k,side,0,side.len,4.23,7.52,0,3);
  block(k,510.55,515.57,819.25,828.37,.05,4.15,stone);
  const entry=k.edge(527.2,825.10,531.8,825.20,[0,1]);
  glazing(k,entry,0,entry.len,.095,7.57,-.32,5);
  for(const t of [.48,1.38,2.28,3.18]){
    k.boxF(entry,t,.10,.075,2.23,-.29,-.19,'paint:#9a7956');
    k.boxF(entry,t,2.28,.9,.10,-.29,-.19,'paint:#9a7956');
  }
  for(let i=0;i<18;i++){
    const t=i*entry.len/18,u=(i+1)*entry.len/18;
    const h=(a:number)=>3.07-.19*Math.sin(2*Math.PI*a/entry.len);
    k.quad(k.at(entry,t,h(t),.61),k.at(entry,u,h(u),.61),k.at(entry,u,h(u)+.23,.61),k.at(entry,t,h(t)+.23,.61),dark,entry.n);
    k.quad(k.at(entry,t,h(t),.61),k.at(entry,u,h(u),.61),k.at(entry,u,h(u),-.01),k.at(entry,t,h(t),-.01),sill,down);
  }
  for(const [x,xx,z,h] of [[515.12,525.73,827.08,12.48],[525.77,531.31,824.33,11.17],[531.34,537.30,825.37,11.21]]){
    block(k,x,xx,817.66,z,7.72,h,cream);
    const upper=k.edge(x,z,xx,z,[0,1]);
    glazing(k,upper,.40,upper.len-.43,8.03,h-.85,.038,Math.round(upper.len/1.42));
    k.boxF(upper,-.045,h-.14,upper.len+.09,.15,.01,.14,metal);
  }
}
function huron(k:Kit){
  const curve:V2[]=[];
  // The south bow joins the tall projecting Huron light at its eastern end.
  for(let i=0;i<=14;i++){
    const a=Math.PI*(1-i/14);
    curve.push([534.70+2.90*Math.cos(a),825.26+4.53*Math.sin(a)]);
  }
  for(let i=0;i<curve.length-1;i++){
    const [x,z]=curve[i],[xx,zz]=curve[i+1];
    const f=k.edge(x,z,xx,zz,[(x+xx)/2-534.7,(z+zz)/2-825.15]);
    const holes:[number,number,number,number][]=[];
    if(i%2===0)for(const y of [.87,1.85,2.83,3.51])holes.push([f.len/2-.092,y+(i%4===0?.08:-.14),.184,.22]);
    punctured(k,f,.17,4.13,holes,cream,.115);
    k.boxF(f,0,4.14,f.len,.21,.015,.19,dark);
    glazing(k,f,0,f.len,4.37,7.63,.065,1);
    wall(k,f,0,f.len,4.40,4.86,.168,translucent);
  }
  const forward=k.edge(539.60,825.40,539.60,822.20,[1,0]);
  glazing(k,forward,0,forward.len,.13,7.61,.01,3);
  wall(k,forward,.08,forward.len-.08,3.52,4.46,.119,translucent);
  for(const y of [2.58,3.43,4.49,6.92])k.boxF(forward,.03,y,forward.len-.06,.07,.126,.22,metal);
  for(const t of [0,forward.len-.115])k.boxF(forward,t,.10,.115,7.57,.13,.295,metal);
  for(const [z,inside] of [[825.4,537.60],[822.2,537.63]]){
    const ret=k.edge(inside,z,539.60,z,[0,z>823?1:-1]);
    glazing(k,ret,0,ret.len,.14,7.61,.012,2);
  }
  const rear=k.edge(537.63,822.10,537.9,815.7,[1,0]);
  wall(k,rear,0,rear.len,.04,8.06,0,cream);
  glazing(k,rear,1.04,2.31,1.25,7.28,.025,1);
}
function canopy(k:Kit){
  const plan:V2[]=[[510.45,831.52],[538.64,831.52],[540.05,831.36],[541.19,830.62],[541.85,829.25],[541.85,820.30],[541.38,819.57],[539.91,819.31],[510.45,819.31]];
  const circle:V2[]=Array.from({length:36},(_,i)=>[529.45+1.45*Math.cos(i*Math.PI/18),828.44+1.45*Math.sin(i*Math.PI/18)]);
  const vents:V2[][]=Array.from({length:6},(_,i)=>{
    const z=820.06+i*1.16;return [[539.49,z],[541.54,z],[541.54,z+.99],[539.49,z+.99]];
  });
  const holes=[circle,...vents], y=7.69,h=8.43;
  const at=(p:V2,height:number)=>new Vector3(p[0],height,p[1]);
  for(const [height,mat,normal] of [[y,'paint:#d2c6b0',down],[h,roof,up]] as const)
    k.face(plan.map(p=>at(p,height)),mat,normal,holes.map(a=>a.map(p=>at(p,height))));
  for(const ring of [plan,...holes]){
    for(let i=0;i<ring.length;i++){
      const a=ring[i],b=ring[(i+1)%ring.length];
      k.quad(at(a,y),at(b,y),at(b,h),at(a,h),copper);
    }
  }
  k.face(circle.map(p=>at(p,h-.12)),'clearGlass:#b5caca',up);
  const edge=k.edge(510.45,831.52,538.64,831.52,[0,1]);
  for(const yy of [7.81,8.21])k.boxF(edge,.03,yy,edge.len-.06,.042,.015,.072,dark);
  for(const [x,z] of [[510.70,831.21],[539.31,830.14],[540.57,820.09]])k.ngon(x,z,.105,.065,y-.015,'paint:#55565b',12);
}
const model:BuildingModel={
  name:"The Wolland Centre for Jewish Campus Life (Hillel)",facades:[
  {
    "label": "Harbord limestone base",
    "a": [
      510.5,
      828.7
    ],
    "b": [
      526,
      828.5
    ],
    "photos": 2
  },
  {
    "label": "Harbord recessed glazed entry",
    "a": [
      527.2,
      825.1
    ],
    "b": [
      531.8,
      825.2
    ],
    "photos": 2
  },
  {
    "label": "Harbord copper canopy",
    "a": [
      510.45,
      831.52
    ],
    "b": [
      538.64,
      831.52
    ],
    "photos": 2
  },
  {
    "label": "Huron rounded bay, street arc",
    "a": [
      531.8,
      825.2
    ],
    "b": [
      534.7,
      829.8
    ],
    "photos": 2
  },
  {
    "label": "Huron projecting glass bay",
    "a": [
      539.6,
      825.4
    ],
    "b": [
      539.6,
      822.2
    ],
    "photos": 2
  },
  {
    "label": "Huron open canopy return",
    "a": [
      541.85,
      829.25
    ],
    "b": [
      541.85,
      820.3
    ],
    "photos": 2
  }
],views:[
  {
    "label": "Tallon, Harbord street oblique",
    "cam": [
      518.8,
      1.62,
      852.4
    ],
    "look": [
      526,
      5.61,
      827.5
    ],
    "fov": 63,
    "imageSize": [
      1080,
      609
    ],
    "ref": "https://cdn-s3.thevarsity.ca/2017/01/COMMENT_3rd_worst_university_for_Jewish_students-EMMA_TALLONTHE_VARSITY-Wolfond_Centre_Hillel_U_of_T-e1574652754972.jpeg"
  },
  {
    "label": "Hillel Ontario, Harbord elevation",
    "cam": [
      522.6,
      1.64,
      848.2
    ],
    "look": [
      520.6,
      4.61,
      827.6
    ],
    "fov": 60,
    "imageSize": [
      1600,
      1200
    ],
    "ref": "https://aws-hillel-on.s3.ca-central-1.amazonaws.com/media/2023/12/04184140/UofT-16.jpg"
  },
  {
    "label": "Sharma, winter Huron oblique",
    "cam": [
      551.8,
      1.47,
      829.8
    ],
    "look": [
      537,
      5.38,
      823.8
    ],
    "fov": 62,
    "imageSize": [
      960,
      720
    ],
    "ref": "https://cdn-s3.thevarsity.ca/2023/03/Comment_Letter-To-The-Editor_Khushi-SharmaTHE-VARSITY-Hillel-Office-web.jpg"
  }
],
  build(k){
    // City 85 retains the known landward shell along the unseen rear and lane.
    k.prism([[510.25,817.58],[516.04,817.57],[536.73,817.51],[536.74,819.88],[537.51,819.94],[537.50,824.78],[515.68,824.78],[515.65,820.02],[510.30,820.02]],.035,9.43,cream,roof);
    harbord(k);huron(k);canopy(k);
  }
};
export default model;
