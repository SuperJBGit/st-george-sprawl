import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Kit,Frame,V2} from '../kit/kit';
import {porches,porchPoint,columnStations,type Porch} from '../flavellePorches';

const brick='brick:#a86654',trim='paint:#dfd5bd',stone='paint:#b9a689',roof='slate:#555966';
const glass='glass:#3c4541',sash='paint:#c9c2ae',wood='paint:#614638',copper='metal:#86a196';
const up=new Vector3(0,1,0);
type Aperture={u:number;y:number;w:number;h:number;rise?:number;door?:boolean;blind?:boolean;fanOnly?:boolean;lights?:number};
const opening=(u:number,y:number,w:number,h:number,rise=0,lights=2):Aperture=>({u,y,w,h,rise,lights});
function points(k:Kit,f:Frame,o:Aperture,d:number){
  const x=o.u-o.w/2, y=o.y, spring=y+o.h-(o.rise??0);
  const ps:V2[]=[[x,y],[x+o.w,y]];
  if(o.rise){for(let j=0;j<=18;j++){const a=Math.PI*j/18;ps.push([o.u+o.w*.5*Math.cos(a),spring+o.rise*Math.sin(a)]);}}
  else ps.push([x+o.w,y+o.h],[x,y+o.h]);
  return ps.map(([u,v])=>k.at(f,u,v,d));
}
function bar(k:Kit,f:Frame,a:V2,b:V2,width:number,d:number,mat:string){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]),du=(a[1]-b[1])*width/(2*len),dy=(b[0]-a[0])*width/(2*len);
  k.quad(k.at(f,a[0]-du,a[1]-dy,d),k.at(f,b[0]-du,b[1]-dy,d),k.at(f,b[0]+du,b[1]+dy,d),k.at(f,a[0]+du,a[1]+dy,d),mat,f.n);
}
function glazed(k:Kit,f:Frame,o:Aperture){
  const {u,y,w,h}=o, rise=o.rise??0, left=u-w/2,right=u+w/2, spring=y+h-rise;
  const pavilion=rise>.7&&o.lights===3;
  const d=o.door?-.34:o.fanOnly?-.11:rise?-.25:-.19;
  const fr=points(k,f,o,0),back=points(k,f,o,d),hint=k.at(f,u,y+h/2,0);
  for(let i=0;i<fr.length;i++){const j=(i+1)%fr.length;k.quad(fr[i],fr[j],back[j],back[i],i===0?stone:brick,hint.clone().sub(fr[i]));}
  k.face(back,o.blind?trim:o.door?wood:pavilion?'paint:#403e38':glass,f.n);
  if(!o.fanOnly){
    for(const x of [left-.074,right])k.boxF(f,x,y,.074,h-rise,.012,.07,o.door?stone:sash);
    if(!o.blind){
      const n=o.lights??2;
      const bottom=y+.034,plain=spring-bottom,transom=o.door?.78:.64;
      for(let j=1;j<n;j++)k.boxF(f,left+w*j/n-.025,bottom,.05,Math.max(.018,plain-.015),d+.012,d+.058,sash);
      for(const t of o.door?[transom]:[.31,transom,.84])k.boxF(f,left+.015,bottom+plain*t,w-.03,t===transom?.064:.032,d+.064,d+.091,sash);
    }
  }
  k.boxF(f,left-.085,y-.074,w+.17,.073,-.038,.125,stone);
  if(pavilion){
    for(const x of [left-.18,right+.085])k.boxF(f,x,y-.08,.09,h-rise+.12,.015,.145,stone);
    k.boxF(f,left-.16,y-.14,w+.32,.12,.018,.195,stone);
    k.boxF(f,left+.012,spring-.42,w-.024,.105,d+.095,d+.13,sash);
    for(const side of [left-.19,right-.01])k.boxF(f,side,spring-.06,.20,.095,.035,.19,wood);
    for(let j=0;j<18;j++){
      const rim=(n:number,s:number,d:number)=>k.at(f,u+(w/2+s)*Math.cos(n*Math.PI/18),spring+(rise+s)*Math.sin(n*Math.PI/18),d);
      k.quad(rim(j,.145,.15),rim(j+1,.145,.15),rim(j+1,.198,.15),rim(j,.198,.15),stone,f.n);
      k.quad(rim(j,.198,.016),rim(j+1,.198,.016),rim(j+1,.198,.15),rim(j,.198,.15),stone,f.n);
    }
  }
  if(rise){
    const rr=w/2,sw=o.fanOnly?.10:.14;
    for(let j=0;j<18;j++){
      const a=Math.PI*j/18,b=Math.PI*(j+1)/18,vec=(t:number,ofs:number,depth:number)=>k.at(f,u+(rr+ofs)*Math.cos(t),spring+(rise+ofs)*Math.sin(t),depth);
      k.quad(vec(a,0,.081),vec(b,0,.081),vec(b,sw,.081),vec(a,sw,.081),stone,f.n);
      k.quad(vec(a,sw,.013),vec(b,sw,.013),vec(b,sw,.081),vec(a,sw,.081),stone,f.n);
    }
    k.boxF(f,left-.046,spring-.029,w+.092,.061,d+.100,.097,sash);
    for(let j=1;j<=5;j++){
      const a=Math.PI*j/6;bar(k,f,[u,spring+.025],[u+(rr-.035)*Math.cos(a),spring+(rise-.035)*Math.sin(a)],.026,d+.035,sash);
    }
    for(let j=0;j<16;j++){const a=Math.PI*j/16,b=Math.PI*(j+1)/16;bar(k,f,[u+rr*.50*Math.cos(a),spring+rise*.50*Math.sin(a)],[u+rr*.50*Math.cos(b),spring+rise*.50*Math.sin(b)],.025,d+.043,sash);}
    k.boxF(f,u-.09,y+h-.015,.18,.205,.088,.143,trim);
  }else{
    k.boxF(f,left-.08,y+h+.006,w+.16,.11,.011,.094,stone);
    if(!o.blind)k.boxF(f,u-.083,y+h+.119,.166,.12,.015,.111,stone);
  }
}
function wall(k:Kit,f:Frame,lo:number,hi:number,holes:Aperture[],mat=brick){
  const quad=[k.at(f,0,lo),k.at(f,f.len,lo),k.at(f,f.len,hi),k.at(f,0,hi)];
  k.face(quad,mat,f.n,holes.map(o=>points(k,f,o,0)));for(const o of holes)glazed(k,f,o);
}
function course(k:Kit,f:Frame,y:number,h:number,project:number,mat=trim){
  k.boxF(f,.004,y,f.len-.008,h,.003,project,mat);
}
function dentils(k:Kit,f:Frame,y:number){
  const n=Math.floor(f.len/.34);for(let i=0;i<n;i++)k.boxF(f,(i+.5)*f.len/n-.068,y,.136,.11,.021,.161,trim);
}
function crown(k:Kit,f:Frame,y:number){
  course(k,f,y-.39,.12,.14,stone);course(k,f,y-.20,.13,.21);course(k,f,y-.065,.095,.285);
}
function column(k:Kit,x:number,z:number,base:number,top:number,garden:boolean){
  const levels=[[.0,.49],[.11,.49],[.16,.45],[.24,.46],[.29,.414],[.42,.388],[top-base-1.0,.324],[top-base-.84,.35],[top-base-.75,.34],[top-base-.62,.38],[top-base-.26,.47],[top-base-.17,.50],[top-base-.06,.48]];
  const n=32;
  for(let j=1;j<levels.length;j++){
    const [y0,r0]=levels[j-1],[y1,r1]=levels[j];
    for(let i=0;i<n;i++){
      const p=(index:number,y:number,r:number)=>{const a=2*Math.PI*index/n;return new Vector3(x+r*Math.cos(a),base+y,z+r*Math.sin(a));};
      const a=2*Math.PI*(i+.5)/n;
      k.quad(p(i,y0,r0),p(i+1,y0,r0),p(i+1,y1,r1),p(i,y1,r1),j<5?stone:trim,new Vector3(Math.cos(a),0,Math.sin(a)));
    }
  }
  if(!garden)for(let i=0;i<12;i++){const a=i*Math.PI/6;
    const xx=x+.385*Math.cos(a),zz=z+.385*Math.sin(a);
    k.ngon(xx,zz,.078,top-.64,top-.31,stone,5);
    k.ngon(x+.42*Math.cos(a),z+.42*Math.sin(a),.095,top-.37,top-.24,trim,7);
  }
  k.box({cx:x,cz:z,w:1.02,d:1.02},top-.06,top,trim);
}
function gable(k:Kit,f:Frame,eave:number,ridge:number,back:number,lunette=false){
  const apex=f.len/2;
  const outline=[k.at(f,0,eave),k.at(f,f.len,eave),k.at(f,apex,ridge)];
  const hole=opening(apex,eave+.21,f.len*.205,(ridge-eave)*.38,(ridge-eave)*.37);hole.fanOnly=true;
  k.face(outline,brick,f.n,lunette?[points(k,f,hole,0)]:[]);
  if(lunette)glazed(k,f,hole);
  for(const end of [0,f.len]){
    k.quad(k.at(f,end,eave+.033,.16),k.at(f,apex,ridge+.033,.16),k.at(f,apex,ridge+.033,-back),k.at(f,end,eave+.033,-back),roof,up);
    bar(k,f,[end,eave+.075],[apex,ridge+.075],.205,.175,trim);
    bar(k,f,[end,eave-.095],[apex,ridge-.095],.083,.116,stone);
  }
}
function porch(k:Kit,p:Porch,garden:boolean){
  const f=k.edge(...p.a,...p.b),a=porchPoint(p,0,-p.depth),b=porchPoint(p,1,-p.depth),back=k.edge(...a,...b);
  const slab=(s:number,d:number,lo:number,hi:number)=>k.prismOut([porchPoint(p,-.012,s),porchPoint(p,1.012,s),porchPoint(p,1.012,d),porchPoint(p,-.012,d)],lo,hi,stone,stone);
  slab(-p.depth,.79,.012,.085);slab(-p.depth,.41,.086,.17);
  const upper: Aperture[]=[.16,.39,.65,.86].map(t=>opening(t*back.len,5.92,1.02,2.18));
  const door=opening(back.len*.50,.172,1.79,2.97);door.door=true;
  const left=opening(back.len*.16,.27,1.23,2.97);left.blind=!garden;
  wall(k,back,0,p.eave,[left,door,opening(back.len*.84,.28,1.18,2.96),...upper]);
  // Carved door surround: two jambs, a broad lintel and the arched centre panel.
  for(const side of [-1,1])k.boxF(back,door.u+side*1.11-.12,.18,.24,3.36,.017,.20,stone);
  k.boxF(back,door.u-1.37,3.56,2.74,.23,.02,.24,stone);
  const boss=opening(door.u,3.80,1.46,.54,.51);k.face(points(k,back,boss,.19),stone,back.n);
  for(const t of columnStations){const [x,z]=porchPoint(p,t,-.30);column(k,x,z,.17,p.eave-1.37,garden);}
  k.boxF(f,-.075,p.eave-1.37,f.len+.15,1.35,-p.depth,.12,trim);
  crown(k,f,p.eave);dentils(k,f,p.eave-.31);gable(k,f,p.eave+.031,p.ridge,p.depth+2.4,true);
}
function roofFace(k:Kit,xy:V2[],ys:number[],mat=roof){
  k.face(xy.map(([x,z],i)=>new Vector3(x,ys[i],z)),mat,up);
}
function dormer(k:Kit,face:Frame,center:number,y:number,width:number,depth:number){
  const a=k.at(face,center-width/2,y),b=k.at(face,center+width/2,y),f=k.edge(a.x,a.z,b.x,b.z,[face.n.x,face.n.z]);
  wall(k,f,y,y+1.23,[opening(width/2,y+.13,width*.61,.89)],trim);
  for(const t of [0,width])k.quad(k.at(f,t,y),k.at(f,t,y+1.23),k.at(f,t,y+1.23,-depth),k.at(f,t,y,-depth),stone,f.u);
  for(let j=0;j<12;j++){
    const at=(i:number,d:number)=>{const a=Math.PI*i/12;return k.at(f,width/2+(width/2+.10)*Math.cos(a),y+1.25+.52*Math.sin(a),d);};
    k.quad(at(j,.13),at(j+1,.13),at(j+1,-depth),at(j,-depth),copper,up);
  }
}
function house(k:Kit,pts:V2[]){
  const edge=(i:number)=>k.edge(...pts[i],...pts[(i+1)%pts.length]);
  const eave=9.35,annex=5.45,arched=[34,35],porchEdges=[5,6,7,8,9,29,30,31];
  for(let i=0;i<pts.length;i++){
    if(porchEdges.includes(i))continue;
    const f=edge(i);let hi=eave,lo=0;const holes:Aperture[]=[];
    if(arched.includes(i)){
      hi=annex;
      const pitch=i===35?2.389:1.98,first=i===35?1.442:1.12,width=i===35?1.366:1.385;
      for(let j=0;j<4;j++)holes.push(opening(first+j*pitch,1.304,width,1.922+.76,.76,3));
    }else if(i===36||i===0)hi=annex;
    else if(i===28||i===32){
      holes.push(opening(f.len*.50,.35,1.07,2.94),opening(f.len*.5,5.82,1.11,2.32));
    }else if(i===26){
      holes.push(opening(f.len*.5,3.54,1.95,4.36,1.02,2));
    }else if(i===10||i===16){
      const count=i===10?1:2;
      for(let j=0;j<count;j++)for(const y of [.90,5.73])holes.push(opening((j+.5)*f.len/count,y,1.03,2.06));
    }else if(i>=12&&i<=14){
      for(const y of [1.04,5.71])holes.push(opening(f.len*.5,y,.70,1.97,0,1));
    }else if(i===23){
      holes.push(opening(f.len*.70,5.82,1.02,1.94));
    }
    wall(k,f,lo,hi,holes);
    if(f.len>.50){
      if(arched.includes(i))for(let j=0;j<=4;j++){
        const t=j===0?.014:j===4?f.len-.275:(holes[j-1].u+holes[j].u)*.50-.14;
        k.boxF(f,t,.20,.26,2.95,.008,.093,brick);
        k.boxF(f,t-.023,3.16,.306,.10,.019,.118,wood);
      }
      if(hi===annex){course(k,f,hi-.72,.15,.13);course(k,f,hi-.095,.12,.115,'metal:#535957');}
      else crown(k,f,hi);
    }
    if(i===26){
      for(const side of [.26,f.len-.26])k.boxF(f,side-.14,3.20,.28,5.56,.012,.18,stone);
      k.boxF(f,.06,3.02,f.len-.12,.17,.018,.19,stone);gable(k,f,eave+.03,11.65,3.72);
    }
    if(i===23||i===26||i===32)
      for(const end of [.025,f.len-.29])for(let j=0;j<9;j++)k.boxF(f,end,1.02+j*.92,.27,.29,.014,.085,stone);
  }
  for(const [i,p] of porches.entries()){
    porch(k,p,i===1);
    const a=porchPoint(p,0,-p.depth),b=porchPoint(p,1,-p.depth);
    const adjoining=i===0?[pts[29],pts[32]]:[pts[5],pts[10]];
    for(const [v,end] of [[adjoining[0],a],[b,adjoining[1]]])if(Math.hypot(v[0]-end[0],v[1]-end[1])>.018)
      wall(k,k.edge(...v,...end),0,p.eave,[]);
  }
  const f=edge(33);
  const outer=[k.at(f,.11,0),k.at(f,.45,0,.71),k.at(f,f.len-.45,0,.71),k.at(f,f.len-.11,0)];
  for(let i=0;i<3;i++){
    const a=outer[i],b=outer[i+1],o=k.edge(a.x,a.z,b.x,b.z,[f.n.x,f.n.z]);
    wall(k,o,5.19,8.17,[opening(o.len/2,5.85,o.len*.75,1.89,0,i===1?2:1)],trim);
    course(k,o,5.28,.17,.075);course(k,o,8.05,.15,.10);
  }
  roofFace(k,outer.map(p=>[p.x,p.z]),outer.map(()=>8.21),copper);
  k.face(outer.map(p=>new Vector3(p.x,5.188,p.z)),trim,up.clone().negate());
  // The lower projection fronts the oriel behind the return of the Rowell Room.
  k.boxF(f,.08,.038,f.len-.16,2.81,.014,.84,brick);
  k.boxF(f,.03,2.86,f.len-.06,.13,.018,.93,stone);
  const ledge=k.at(f,.17,0,.847),end=k.at(f,f.len-.16,0,.847),lf=k.edge(ledge.x,ledge.z,end.x,end.z,[f.n.x,f.n.z]);
  k.boxF(lf,lf.len*.54,1.02,.59,.97,.005,.047,sash);
  k.boxF(lf,lf.len*.54+.055,1.08,.48,.83,.053,.066,glass);

  // The roof over the north wing and the angled roof over the entrance meet at
  // the ridge junction visible in the orthophoto; each boundary has its own pitch.
  const nw:V2=[1091.52,682.16],ne=pts[23],sw:V2=[1091.53,708.38],se=pts[2];
  const northRidge:V2=[1097.49,687.43],join:V2=[1097.55,701.68];
  roofFace(k,[nw,ne,northRidge],[eave,eave,13.22]);
  roofFace(k,[nw,northRidge,join,sw],[eave,13.22,13.22,eave]);
  roofFace(k,[sw,join,se],[eave,13.22,eave]);
  roofFace(k,[ne,pts[24],join,northRidge],[eave,eave,13.22,13.22]);
  const northEnd=edge(20);
  gable(k,northEnd,eave+.031,11.95,6.12);
  roofFace(k,[pts[12],pts[13],pts[14],pts[15],pts[16],pts[11]],[eave+.018,eave+.018,eave+.018,eave+.018,eave+.018,eave+.018]);
  const annexBack:V2=[1121.44,718.04],gableFront=k.edge(...pts[34],...annexBack,[1,.5]);
  const ridgeEnd:V2=[(pts[34][0]+annexBack[0])/2,(pts[34][1]+annexBack[1])/2];
  const gableLight=opening(gableFront.len*.50,10.06,.62,1.08,.30,1);
  const gableHoles=[opening(gableFront.len*.50-.85,10.05,.51,.74,0,1),gableLight,opening(gableFront.len*.50+.85,10.05,.51,.74,0,1)];
  wall(k,gableFront,annex,eave,[opening(gableFront.len*.29,5.92,1.09,2.08),opening(gableFront.len*.67,5.92,1.09,2.08)]);
  const gp=[k.at(gableFront,0,eave),k.at(gableFront,gableFront.len,eave),k.at(gableFront,gableFront.len/2,13.22)];
  k.face(gp,brick,gableFront.n,gableHoles.map(o=>points(k,gableFront,o,0)));
  for(const o of gableHoles)glazed(k,gableFront,o);
  for(const t of [0,gableFront.len])bar(k,gableFront,[t,eave+.02],[gableFront.len/2,13.25],.19,.10,trim);
  roofFace(k,[pts[24],pts[25],pts[28],pts[29],pts[32],pts[33],pts[34],ridgeEnd,join],[eave,eave,eave,eave,eave,eave,eave,13.22,13.22]);
  roofFace(k,[join,ridgeEnd,annexBack,pts[1],se],[13.22,13.22,eave,eave,eave]);
  // Flat pavilion lid meets the brick end gable. The Forum meets the opposite wall.
  roofFace(k,[pts[34],pts[35],pts[36],annexBack],[annex+.028,annex+.028,annex+.028,annex+.028],'paint:#706a61');
  for(const [x,z,width,d,y] of [[1097.35,684.55,.92,1.51,15.72],[1094.47,690.92,1.16,1.40,16.21],[1095.12,700.23,1.24,1.47,17.4],[1103.81,706.38,1.04,1.42,15.88],[1118.74,704.36,1.08,1.26,15.65]])
    k.chimney(x,z,width,d,10.05,y,brick,'brick:#a37463');
  const dormerEdge=k.edge(1092.53,696.50,1092.53,682.18,[-1,0]);
  dormer(k,dormerEdge,4.92,9.64,2.62,1.56);dormer(k,dormerEdge,9.25,9.66,1.42,1.48);
  const south=k.edge(1118.2,715.01,1105.01,707.65,[-.48,.88]);
  dormer(k,south,3.15,9.82,1.48,1.47);dormer(k,south,8.08,9.82,1.48,1.47);
}

const model:BuildingModel={name:'Flavelle House',facades:[
  {
    "label": "Drive portico and historic doorway",
    "a": [
      1117.63,
      695.59
    ],
    "b": [
      1127.38,
      700.89
    ],
    "photos": 4
  },
  {
    "label": "Drive north shoulder arched gable",
    "a": [
      1106.65,
      691.8
    ],
    "b": [
      1111.88,
      694.65
    ],
    "photos": 4
  },
  {
    "label": "Drive north adjoining sashes",
    "a": [
      1111.1,
      696.08
    ],
    "b": [
      1115.92,
      698.71
    ],
    "photos": 3
  },
  {
    "label": "Rowell Room southeast four fanlights",
    "a": [
      1133.47,
      713.08
    ],
    "b": [
      1128.62,
      721.95
    ],
    "photos": 3
  },
  {
    "label": "Rowell Room northeast return",
    "a": [
      1126.29,
      709.17
    ],
    "b": [
      1133.47,
      713.08
    ],
    "photos": 3
  },
  {
    "label": "Drive oriel and low projecting return",
    "a": [
      1127.61,
      706.77
    ],
    "b": [
      1126.29,
      709.17
    ],
    "photos": 2
  },
  {
    "label": "North wing upper lawn gable",
    "a": [
      1092.34,
      679.35
    ],
    "b": [
      1099.13,
      679.36
    ],
    "photos": 2
  },
  {
    "label": "West garden portico and entry wall",
    "a": [
      1085.1,
      708.44
    ],
    "b": [
      1085.09,
      696.49
    ],
    "photos": 2
  },
  {
    "label": "West lawn sash wall",
    "a": [
      1091.52,
      689.39
    ],
    "b": [
      1091.52,
      682.15
    ],
    "photos": 2
  },
  {
    "label": "House roof above the Forum",
    "a": [
      1118.79,
      717.04
    ],
    "b": [
      1103.63,
      708.51
    ],
    "photos": 2
  },
  {
    "label": "Rowell Room end gable above the seam",
    "a": [
      1126.29,
      709.17
    ],
    "b": [
      1121.44,
      718.04
    ],
    "photos": 3
  }
],views:[
  {
    "cam": [
      1136.67671,
      1.65,
      684.32781
    ],
    "look": [
      1121.46675,
      5.31944,
      696.78544
    ],
    "fov": 52.60019,
    "label": "Thomas1313 | portico, doorway and north shoulder",
    "imageSize": [
      1024,
      683
    ],
    "ref": "https://commons.wikimedia.org/wiki/File:2020-09-09_Holwood_House_(Toronto)_005.jpg"
  },
  {
    "cam": [
      1139.9363,
      1.65,
      681.45061
    ],
    "look": [
      1125.50717,
      3.79411,
      695.13283
    ],
    "fov": 56.39002,
    "label": "Sutherland | leaf-off drive frontage",
    "imageSize": [
      1024,
      765
    ],
    "ref": "https://commons.wikimedia.org/wiki/File:Faculty_of_Law,_University_of_Toronto.jpg"
  },
  {
    "cam": [
      1144.55793,
      1.65,
      706.07841
    ],
    "look": [
      1125.66159,
      4.79816,
      711.82451
    ],
    "fov": 61.79871,
    "label": "Thomas1313 | arched room and oriel return",
    "imageSize": [
      960,
      640
    ],
    "ref": "https://commons.wikimedia.org/wiki/File:2020-09-09_Holwood_House_(Toronto)_006.jpg"
  },
  {
    "cam": [
      1047.42208,
      1.65,
      715.45157
    ],
    "look": [
      1067.31026,
      0.66976,
      713.58093
    ],
    "fov": 71.31978,
    "label": "Leaf-off lawn | west porch and sash bay",
    "imageSize": [
      960,
      720
    ],
    "ref": "https://commons.wikimedia.org/wiki/File:Behind_Faculty_of_Law,_U_of_T.JPG"
  },
  {
    "cam": [
      1048.64377,
      4.37,
      707.5605
    ],
    "look": [
      1066.77989,
      7.0320800000000006,
      699.56086
    ],
    "fov": 59.21853,
    "label": "City Heritage Planning | 2020 west garden porch",
    "imageSize": [
      488,
      258
    ],
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=55"
  },
  {
    "cam": [
      1117.14554,
      1.65,
      660.7492
    ],
    "look": [
      1109.53305,
      6.2167,
      678.67113
    ],
    "fov": 110.13716,
    "label": "McDonald | Music-side north roof and lawn",
    "imageSize": [
      1024,
      679
    ],
    "ref": "https://www.flickr.com/photos/rfmcdonald/5840677001/"
  },
  {
    "cam": [
      1139.26842,
      1.65,
      732.46123
    ],
    "look": [
      1120.37027,
      5.91351,
      727.49307
    ],
    "fov": 72.98185,
    "label": "Norsworthy | modern entry and exposed house seam",
    "imageSize": [
      1024,
      737
    ],
    "ref": "https://images.squarespace-cdn.com/content/v1/660aece8bddffd25d391f3ae/5f944f3c-562e-4b0f-9ba2-c3293d42a065/scott-norsworthy-jackman-law-04.jpg"
  },
  {
    "label": "2025 City orthophoto | roof breaks and approach axis",
    "cam": [
      1112,
      907,
      697.001
    ],
    "look": [
      1112,
      7,
      697
    ],
    "fov": 6.105765029584857,
    "ref": "https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2025_color_8cm/MapServer",
    "imageSize": [
      960,
      740
    ]
  },
  {
    "cam": [
      1152.642,
      1.65,
      695.05427
    ],
    "look": [
      1133.94679,
      5.71121,
      700.88483
    ],
    "fov": 62.29563,
    "label": "Krawczyk | snow view of east gables",
    "imageSize": [
      1000,
      622
    ],
    "ref": "https://www.acotoronto.ca/images/buildings/Large/FlavelleHouse1.jpg"
  },
  {
    "cam": [
      1139.68673,
      1.65,
      695.37557
    ],
    "look": [
      1123.79463,
      9.51188,
      704.62933
    ],
    "fov": 77.25598,
    "label": "Faculty of Law | portico entablature from below",
    "imageSize": [
      1024,
      410
    ],
    "ref": "https://www.jackmanlaw.utoronto.ca/sites/default/files/styles/content_header_2560_1340_75/public/assets/image/2024/Flavelle-banner-0A1A5363.jpg?h=c2f7ca61&itok=A-T3ILif"
  },
  {
    "cam": [
      1143.57959,
      1.65,
      732.75975
    ],
    "look": [
      1130.84608,
      10.88059,
      720.40442
    ],
    "fov": 57.36063,
    "label": "Faculty of Law | four outer fanlights at Jackman",
    "imageSize": [
      600,
      600
    ],
    "ref": "https://www.jackmanlaw.utoronto.ca/sites/default/files/styles/square_1_1_600/public/assets/image/2024/Jackman_banner.jpg?h=1a639646&itok=-UpTABgg"
  },
  {
    "cam": [
      1070.2,
      4.37,
      707.0
    ],
    "look": [
      1089.2,
      6.2,
      701.5
    ],
    "fov": 71.3,
    "label": "Garden porch from the public lawn | closer 2004 comparison",
    "imageSize": [
      960,
      720
    ],
    "ref": "https://commons.wikimedia.org/wiki/File:Behind_Faculty_of_Law,_U_of_T.JPG"
  }
],
  build(k,{parts}){
    const part=parts.find(p=>p.h===17.4 && p.r[0][0]===1118.97);
    if(!part)throw Error('Flavelle City outline missing');
    const ring=part.r[0],pts:V2[]=Array.from({length:ring.length/2},(_,i)=>[ring[i*2],ring[i*2+1]]);
    house(k,pts);
  }
};
export default model;
