import {Vector3} from 'three';
import type {Frame,Kit,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const nw:V2=[607.12,1458.11],ne:V2=[624.66,1458.30],se:V2=[624.46,1481.30];
const up=new Vector3(0,1,0),brick='longBrick:#a39685,#b2a48e',stone='ashlar:#c2b7a1';
const lightStone='paint:#cfc7b2',sash='paint:#ded7c7',dark='paint:#393d39',copper='paint:#70877b',face=.78;
type Aperture={x:number;y:number;width:number;height:number;arch?:boolean;door?:boolean;basement?:boolean};
const point=(k:Kit,f:Frame,x:number,y:number,z:number)=>k.at(f,x,y,z);
function panel(k:Kit,f:Frame,l:number,r:number,y:number,h:number,z:number,mat:string){
  k.quad(point(k,f,l,y,z),point(k,f,r,y,z),point(k,f,r,h,z),point(k,f,l,h,z),mat,f.n);
}
function shelf(k:Kit,f:Frame,l:number,r:number,y:number,b:number,z:number,mat:string,down=false){
  k.quad(k.at(f,l,y,b),k.at(f,r,y,b),k.at(f,r,y,z),k.at(f,l,y,z),mat,down?up.clone().negate():up);
}
function side(k:Kit,f:Frame,x:number,y:number,h:number,b:number,z:number,mat:string){
  k.quad(k.at(f,x,y,b),k.at(f,x,y,z),k.at(f,x,h,z),k.at(f,x,h,b),mat);
}
function outline(o:Aperture,thick=0):V2[]{
  const rad=o.width/2+thick,top=o.y+o.height,head=top-o.width/2;
  const line:V2[]=[[o.x-rad,o.y-thick],[o.x+rad,o.y-thick]];
  if(!o.arch)return [...line,[o.x+rad,top+thick],[o.x-rad,top+thick]];
  for(let i=0;i<=20;i++)line.push([o.x+rad*Math.cos(i*Math.PI/20),head+rad*Math.sin(i*Math.PI/20)]);
  return line;
}
function at(k:Kit,f:Frame,shape:V2[],z:number){return shape.map(([x,y])=>k.at(f,x,y,z));}
function opening(k:Kit,f:Frame,o:Aperture,wall:number){
  const {x,y,width:w,height:h}=o,l=x-w/2,r=x+w/2;
  const depth=o.arch?.42:o.basement?.26:.30,back=wall-depth;
  const path=outline(o),proj=wall+(o.arch?.115:o.basement?.025:.088);
  const outer=outline(o,o.arch?.168:o.basement?.063:.145);
  k.face(at(k,f,outer,proj),stone,f.n,[at(k,f,path,proj)]);
  for(let j=1;j<path.length;j++){
    const a=path[j],b=path[(j+1)%path.length];k.quad(k.at(f,...a,proj),k.at(f,...b,proj),k.at(f,...b,back),k.at(f,...a,back),stone);
  }
  k.face(at(k,f,path,back),o.arch?'glass:#5b6767':o.basement?'glass:#414a44':'glass:#58646b',f.n);
  const spring=y+h-w/2,glassTop=o.arch?spring:y+h;
  for(const xx of [l+.04,r-.04])panel(k,f,xx-.028,xx+.028,y,glassTop,back+.046,sash);
  for(let i=1;i<(o.arch?3:2);i++){
    const xx=l+i*w/(o.arch?3:2);panel(k,f,xx-.018,xx+.018,y+.02,glassTop,back+.049,sash);
  }
  for(let i=1;i<=(o.arch?5:1);i++){
    const v=o.arch?y+(spring-y)*i/5:y+h*.46;
    panel(k,f,l,r,v-.021,v+.021,back+.057,sash);
  }
  if(!o.arch && !o.basement){
    const c=y+h*.46;
    panel(k,f,l,r,c-.047,c+.051,back+.071,sash);
    for(const xx of [l-.03,r-.036])panel(k,f,xx,xx+.064,y-.012,y+h+.012,back+.09,sash);
  }
  if(o.arch){
    for(const sign of [-1,1]){
      const p=(dx:number,dy:number)=>k.at(f,x+dx*sign,spring+dy,back+.079);
      k.quad(p(.012,.01),p(.037,.012),p(w*.33,w*.354),p(w*.31,w*.375),sash,f.n);
    }
    panel(k,f,l,r,spring-.035,spring+.055,back+.078,lightStone);
    k.boxF(f,x-.12,y+h-.04,.24,.29,wall+.122,wall+.205,stone);
    for(const xx of [l+.085,r-.20])k.boxF(f,xx,y-.28,.115,.25,wall+.055,wall+.255,stone);
  }
  k.boxF(f,l-.09,y-.095,w+.18,.09,wall+.011,wall+(o.arch?.315:.19),stone);
}
function cutWall(k:Kit,f:Frame,l:number,r:number,y:number,h:number,z:number,holes:Aperture[],mat:string){
  k.face(at(k,f,[[l,y],[r,y],[r,h],[l,h]],z),mat,f.n,holes.map(o=>at(k,f,outline(o),z)));
}
function shaft(k:Kit,f:Frame,x:number,b:number,h:number,dist:number,radius:number){
  const levels=[[b,radius*1.17],[b+.14,radius*1.10],[b+.25,radius],[h-.31,radius*.88],[h-.18,radius],[h-.095,radius*1.15]];
  for(let a=1;a<levels.length;a++)for(let i=0;i<18;i++){
    const p=(j:number,y:number,r:number)=>k.at(f,x+Math.cos(j*Math.PI/9)*r,y,dist+Math.sin(j*Math.PI/9)*r);
    const [y,ra]=levels[a-1],[v,rb]=levels[a];
    k.quad(p(i,y,ra),p(i+1,y,ra),p(i+1,v,rb),p(i,v,rb),stone,p(i+.5,0,1).sub(k.at(f,x,0,dist)));
  }
  k.boxF(f,x-radius*1.3,h-.09,radius*2.6,.17,dist-radius*1.22,dist+radius*1.22,stone);
}
function crest(k:Kit,f:Frame,x:number,y:number,z:number,width:number){
  const pts:V2[]=[[-.47,.48],[-.23,.51],[0,.63],[.22,.52],[.47,.48],[.38,-.13],[.20,-.38],[0,-.48],[-.25,-.35],[-.4,-.06]];
  k.face(at(k,f,pts.map(([a,b])=>[x+a*width,y+b*width]),z),lightStone,f.n);
}
function portal(k:Kit,f:Frame,c:number,o:Aperture,formal:boolean){
  const y=o.y,top=y+o.height,w=o.width,l=c-w/2,r=c+w/2,back=face-.45;
  side(k,f,l,y,top,back,face+.12,stone);side(k,f,r,y,top,face+.12,back,stone);
  shelf(k,f,l,r,top,back,face+.10,stone,true);
  panel(k,f,l,r,y,top,back,'paint:#302e2a');
  for(let i=0;i<2;i++){
    const x=l+.09+i*w/2;
    panel(k,f,x,x+w/2-.18,y+.65,y+2.43,back+.025,'glass:#354346');
    k.boxF(f,x+(i?.14:w/2-.25),y+.86,.037,.39,back+.04,back+.16,'metal:#b1a68b');
  }
  panel(k,f,c-.032,c+.032,y,y+2.51,back+.061,dark);
  panel(k,f,l+.08,r-.08,y+2.80,top-.14,back+.027,'glass:#63716b');
  for(const v of [y+2.55,y+2.72])panel(k,f,l,r,v,v+.10,back+.079,lightStone);
  for(const x of [l-.14,r])k.boxF(f,x,y,.14,o.height+.12,face+.016,face+.18,stone);
  const cap=formal?6.72:6.55,extend=formal?1.32:.65,boxw=formal?4.32:3.92;
  const steps=formal?6:4,tread=formal?.29:.28;
  for(let i=0;i<steps;i++){
    const dist=face+extend+(steps-i)*tread,lev=y*(i+1)/steps;
    k.boxF(f,c-boxw/2,lev-y/steps,boxw,y/steps,dist-tread+.007,dist,'concrete:#a9a496');
    shelf(k,f,c-boxw/2,c+boxw/2,lev+.008,dist-tread+.004,dist+.018,stone);
  }
  shelf(k,f,c-boxw/2,c+boxw/2,y,back,face+extend,stone);
  for(const x of [c-boxw/2+.09,c+boxw/2-.09]){
    for(let i=0;i<=steps;i+=2){
      const lev=y*(i+1)/(steps+1),dist=face+extend+(steps-i)*tread;
      k.boxF(f,x-.018,lev,.036,.82,dist-.022,dist+.022,dark);
    }
    const p=(i:number,v:number)=>k.at(f,x,y*(i+1)/(steps+1)+.81+v,face+extend+(steps-i)*tread);
    k.quad(p(0,0),p(steps,0),p(steps,.045),p(0,.045),dark);
  }
  for(const sign of [-1,1]){
    const xx=c+sign*(boxw/2-.38);
    if(formal)shaft(k,f,xx,y,cap,face+extend-.27,.22);
    else k.boxF(f,xx-.14,y,.28,cap-y-.06,face+.045,face+.315,stone);
  }
  k.boxF(f,c-boxw/2,cap,boxw,.29,face+.02,face+extend+.105,stone);
  k.boxF(f,c-boxw/2-.14,cap+.31,boxw+.28,.145,face+.022,face+extend+.23,copper);
  shelf(k,f,c-boxw/2,c+boxw/2,cap-.014,face,face+extend+.10,stone,true);
  if(formal){
    for(const sign of [-1,1]){
      const p=(x:number,y:number)=>k.at(f,c+x*sign,y,face+extend+.17);
      k.quad(p(.28,cap+.36),p(1.84,cap+.36),p(1.56,cap+.49),p(.45,cap+.62),stone,f.n);
    }
    crest(k,f,c,cap+.57,face+extend+.19,.48);
  }
  if(!formal)k.boxF(f,c-.115,top+.08,.23,.29,face+.21,face+.53,'metal:#5b5951');
}
function cornice(k:Kit,f:Frame,l:number,r:number){
  for(const [y,h,z,mat] of [[11.27,.15,.20,stone],[11.43,.076,.245,copper],[13.59,.18,.15,stone],[13.81,.24,.30,stone],[14.08,.14,.46,lightStone],[14.25,.09,.51,copper],[15.02,.12,.085,stone]] as const)
    k.boxF(f,l,y,r-l,h,face+.012,face+z,mat);
  for(let x=l+.2;x<r-.1;x+=.42)k.boxF(f,x,13.965,.112,.113,face+.205,face+.415,stone);
}
function street(k:Kit,f:Frame,college:boolean){
  const w=f.len,c=w/2;
  // Ross has a wider central interval than the two outer spacings.
  const axes=college?[w*.214,c,w*.786]:[2.864,6.868,11.48,16.092,w-2.864];
  const apertures:Aperture[]=[];
  for(const [i,x] of axes.entries()){
    const outer=i===0||i===axes.length-1;
    apertures.push({x,y:outer?11.562:11.605,width:outer?.976:1.126,height:outer?1.59:1.559});
    apertures.push({x,y:7.48,width:1.28,height:2.31});
    if(i!==Math.floor(axes.length/2)){
      apertures.push({x,y:2.03,width:1.68,height:3.97,arch:true});
      apertures.push({x,y:.32,width:1.26,height:.86,basement:true});
    }
  }
  const door:Aperture={x:c,y:college?1.18:.94,width:1.88,height:college?4.08:4.20,door:true};
  const l=-.78,r=w+(college?.78:0);
  for(const [a,b] of [[l,c-door.width/2],[c+door.width/2,r]]){
    cutWall(k,f,a,b,.025,1.60,face,apertures.filter(o=>o.basement && o.x>a && o.x<b),'ashlar:#b1a58d');
  }
  panel(k,f,c-door.width/2,c+door.width/2,.025,door.y,face,'ashlar:#b1a58d');
  const large=[...apertures.filter(o=>!o.basement),{...door,y:1.601,height:door.y+door.height-1.601}];
  cutWall(k,f,l,r,1.601,15.10,face,large,brick);
  for(const a of apertures)opening(k,f,a,face);
  for(const [a,b] of [[l,c-door.width/2],[c+door.width/2,r]])k.boxF(f,a,1.59,b-a,.16,face+.025,face+.19,stone);
  portal(k,f,c,door,college);
  for(const u of [-1,1])crest(k,f,c+u*(college?2.65:2.32),9.52,face+.093,.57);
  if(college){
    const y=10.47;
    for(let i=0;i<24;i++){
      const p=(j:number,r:number)=>k.at(f,c+Math.cos(j*Math.PI/12)*r,y+Math.sin(j*Math.PI/12)*r*1.25,face+.186);
      k.quad(p(i,.36),p(i+1,.36),p(i+1,.47),p(i,.47),stone,f.n);
    }
    for(const sign of [-1,1]){
      const p=(x:number,y:number)=>k.at(f,c+sign*x,y,face+.15);
      k.quad(p(.39,10.69),p(1.17,10.33),p(1.17,10.49),p(.39,10.84),stone,f.n);
    }
  }
  cornice(k,f,l+.012,r-.012);
  shelf(k,f,l,r,15.105,-.035,face+.09,baseMat);
  panel(k,f,l,r,14.31,15.10,-.036,brick);
  if(college)side(k,f,l,.025,15.10,-.055,face,brick);
  else side(k,f,r,.025,15.10,-.055,face,brick);
}
const baseMat='paint:#938c78';
function westFragment(k:Kit){
  const f=k.edge(607.94,1460.55,607.76,1480.53,[-1,0]);
  const a:Aperture[]=[];
  for(const x of [1.54,5.19])for(const offset of [-.46,.46]){
    for(const [y,h] of [[7.78,1.98],[11.49,1.63]])a.push({x:x+offset,y,width:.65,height:h});
  }
  cutWall(k,f,0,7.09,7.20,15.04,.54,a,brick);
  for(const win of a)opening(k,f,win,.54);
  // Only the crown of this lower west light clears the service equipment in the photograph.
  const x=5.19,base=4.62,head=6.10,r=.63,centre=head-r,wall=.54,glass=wall-.35;
  const crown:V2[]=[[x-r,base],[x+r,base]];
  for(let j=0;j<=20;j++)crown.push([x+r*Math.cos(j*Math.PI/20),centre+r*Math.sin(j*Math.PI/20)]);
  panel(k,f,x-.98,x-r,base,7.20,wall,brick);
  panel(k,f,x+r,x+.98,base,7.20,wall,brick);
  for(let j=2;j<crown.length-1;j++){
    const [u,y]=crown[j],[v,h]=crown[j+1];
    k.quad(k.at(f,u,y,wall),k.at(f,v,h,wall),k.at(f,v,7.20,wall),k.at(f,u,7.20,wall),brick,f.n);
  }
  k.face(at(k,f,crown,glass),'glass:#485458',f.n);
  for(let j=1;j<crown.length;j++){
    const a=crown[j],b=crown[(j+1)%crown.length];
    k.quad(k.at(f,...a,wall),k.at(f,...b,wall),k.at(f,...b,glass),k.at(f,...a,glass),brick);
  }
  panel(k,f,x-r,x+r,centre-.024,centre+.027,glass+.06,sash);
  panel(k,f,x-.023,x+.023,base,centre,glass+.05,sash);
  side(k,f,7.09,7.2,15.04,-.025,.54,brick);
  const near=k.edge(...nw,607.10,1460.54,[-1,0]);panel(k,near,-.77,near.len,7.20,15.04,.61,brick);
  for(const y of [11.27,14.10])k.boxF(near,-.74,y,near.len+.74,.16,.615,.85,stone);
}
const model:BuildingModel={name:'Gage Building',overlay:true,facades:[
  {
    "label": "College · three-bay ceremonial front",
    "a": [
      607.12,
      1458.11
    ],
    "b": [
      624.66,
      1458.3
    ],
    "photos": 2
  },
  {
    "label": "College · raised columned portal",
    "a": [
      613.65,
      1458.18
    ],
    "b": [
      618.12,
      1458.23
    ],
    "photos": 2
  },
  {
    "label": "Ross · five-bay east elevation",
    "a": [
      624.66,
      1458.3
    ],
    "b": [
      624.46,
      1481.3
    ],
    "photos": 3
  },
  {
    "label": "Ross · central entrance",
    "a": [
      624.58,
      1467.55
    ],
    "b": [
      624.54,
      1472.11
    ],
    "photos": 2
  },
  {
    "label": "West · two exposed sash stacks",
    "a": [
      607.94,
      1460.55
    ],
    "b": [
      607.876,
      1467.64
    ],
    "photos": 1
  }
],views:[
  {
    "label": "Amos · Ross Street elevation",
    "cam": [
      650.428,
      1.68,
      1469.259
    ],
    "look": [
      631.184,
      7.128,
      1469.174
    ],
    "fov": 50.674,
    "imageSize": [
      900,
      600
    ],
    "ref": "https://www.acotoronto.ca/images/buildings/Large/992af69d.jpg"
  },
  {
    "label": "Amos · College Street portal",
    "cam": [
      627.981,
      1.68,
      1431.332
    ],
    "look": [
      620.088,
      6.046,
      1449.182
    ],
    "fov": 50.676,
    "imageSize": [
      900,
      600
    ],
    "ref": "https://www.acotoronto.ca/images/buildings/Large/7d4fc926.jpg"
  },
  {
    "label": "Winter · College and Ross elevations",
    "cam": [
      637.757,
      1.68,
      1430.279
    ],
    "look": [
      627.333,
      5.097,
      1447.002
    ],
    "fov": 41.531,
    "imageSize": [
      808,
      860
    ],
    "ref": "https://upload.wikimedia.org/wikipedia/commons/1/13/Gage_Building.JPG"
  },
  {
    "label": "ACO · Oddfellows and Gage west fragment",
    "cam": [
      591.911,
      1.68,
      1429.23
    ],
    "look": [
      591.599,
      9.376,
      1447.688
    ],
    "fov": 52.903,
    "imageSize": [
      733,
      960
    ],
    "ref": "https://www.acotoronto.ca/images/buildings/Large/YdIO11zunG.jpg"
  }
],
  build(k){street(k,k.edge(...nw,...ne,[0,-1]),true);street(k,k.edge(...ne,...se,[1,0]),false);westFragment(k);}
};
export default model;
