import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { wilsonPassage as passage } from '../wilsonPassage';

const brick='brick:#d1b799,#bba98f', archBrick='brick:#b9a082,#ae9d82';
const trim='concrete:#c5b9a3', sill='concrete:#aaa28d', coping='metal:#727b73';
const glass='glass:#38434a', sash='paint:#ece8d8', wood='paint:#473d31', dark='paint:#302d28';
const vault='stucco:#857d70', paver='concrete:#aaa7a0', copper='copper:#80af9f', gold='paint:#bcaa71';
const up=new Vector3(0,1,0), down=new Vector3(0,-1,0);
const source='../map-pipeline/reference/photos/sir-daniel-wilson-residence/';
const west:V2=[passage.westX,passage.westZ], east:V2=[west[0]+passage.length,west[1]+passage.drift];
const skew=-passage.drift/passage.length;

function front(k:Kit,c:V2,sign:number) {
  return k.edge(...c,c[0]+sign*skew,c[1]+sign,[-sign,skew*sign]);
}
function rect(x:number,y:number,w:number,h:number):V2[] {
  return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
}
function panel(k:Kit,f:Frame,shape:V2[],d:number,mat:string,holes:V2[][]=[]) {
  const at=([x,y]:V2)=>k.at(f,x,y,d);
  k.face(shape.map(at),mat,f.n,holes.map(h=>h.map(at)));
}
function bar(k:Kit,f:Frame,a:V2,b:V2,width:number,d:number,mat:string) {
  const dx=b[0]-a[0],dy=b[1]-a[1],s=width/(2*Math.hypot(dx,dy)), nx=-dy*s,ny=dx*s;
  panel(k,f,[[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]],d,mat);
}
type Opening={x:number;y:number;w:number;h:number;door?:boolean;vent?:boolean;depth?:number;plainSash?:boolean};
function hole(o:Opening) {return rect(o.x-o.w/2,o.y,o.w,o.h);}
function joinery(k:Kit,f:Frame,o:Opening,d=0) {
  const {x,y,w,h,door}=o, left=x-w/2, outline=hole(o);
  const recess=o.depth ?? (door?.16:.085);
  if(o.vent){
    panel(k,f,outline,d-.076,dark);
    for(let i=0;i<4;i++){
      const p=outline[i],q=outline[(i+1)%4];
      k.quad(k.at(f,...p,d),k.at(f,...q,d),k.at(f,...q,d-.076),k.at(f,...p,d-.076),sill,
        i===0?up:i===2?down:f.u.clone().multiplyScalar(i===1?-1:1));
    }
    k.boxF(f,left-.06,y-.055,w+.12,.05,d-.02,d+.055,sill);
    return;
  }
  for(let i=0;i<4;i++){
    const a=outline[i],b=outline[(i+1)%4];
    const hint=i===0?up:i===2?down:f.u.clone().multiplyScalar(i===1?-1:1);
    k.quad(k.at(f,...a,d),k.at(f,...b,d),k.at(f,...b,d-recess),k.at(f,...a,d-recess),trim,hint);
  }
  panel(k,f,rect(left-.071,y-.055,w+.142,h+.125),d+.009,door?trim:sash,[outline]);
  panel(k,f,outline,d-recess,door?wood:glass);
  if(door) {
    for(const t of [-.22,.22])for(const [lo,hh] of [[.17,.69],[.99,1.02]]){
      panel(k,f,rect(x+w*t-w*.175,y+lo,w*.35,hh),d-recess+.013,'paint:#655644');
      panel(k,f,rect(x+w*t-w*.14,y+lo+.045,w*.28,hh-.09),d-recess+.027,wood);
    }
    k.boxF(f,x+w*.27,y+.94,.08,.1,d-.13,d-.05,'metal:#a49669');
  } else if(o.plainSash) {
    panel(k,f,outline,d-recess+.025,sash,[rect(left+.046,y+.045,w-.092,h-.09)]);
    panel(k,f,rect(left+.046,y+h*.50,w-.092,.047),d-recess+.041,sash);
  } else {
    for(const t of [1/3,2/3])panel(k,f,rect(left+w*t-.011,y,.022,h),d-recess+.021,sash);
    for(const t of [.25,.50,.75])panel(k,f,rect(left,y+h*t-.018,w,t===.50?.053:.028),d-recess+.039,sash);
  }
  k.boxF(f,left-.11,y-.101,w+.22,.092,d-.04,d+.105,sill);
}
function archTop(x:number) {
  const a=passage.halfWidth,rise=passage.crown-passage.spring;
  const radius=(a*a+rise*rise)/(2*rise);
  return passage.crown-radius+Math.sqrt(radius*radius-x*x);
}
function archLine(offset=0) {
  return Array.from({length:25},(_,i):V2=>{
    const x=passage.halfWidth*(i/12-1);
    return [x*(1+offset/passage.halfWidth),archTop(x)+offset];
  });
}
function archRing(k:Kit,f:Frame) {
  const inner=archLine(),outer=archLine(.30);
  for(let i=0;i<inner.length-1;i++){
    // Narrow radial mortar beds terminate against the flat keystone.
    const shape=[inner[i],inner[i+1],outer[i+1],outer[i]];
    panel(k,f,shape,.021,i===11 || i===12?trim:archBrick);
    if(i!==11 && i!==12)bar(k,f,inner[i],outer[i],.014,.029,'paint:#b3a18a');
  }
}
function address(k:Kit,f:Frame) {
  panel(k,f,[[-.128,3.966],[.128,3.966],[.151,4.49],[-.151,4.49]],.034,trim);
  panel(k,f,rect(-.125,4.48,.25,.16),.038,'paint:#252c30');
  for(const [a,b] of [
    [[-.095,4.604],[-.018,4.604]],[[-.018,4.604],[-.076,4.50]],
    [[.008,4.605],[.084,4.605]],[[.084,4.605],[.079,4.561]],[[.079,4.561],[.025,4.559]],
    [[.079,4.56],[.086,4.511]],[[.086,4.511],[.008,4.509]]
  ] as [V2,V2][]) bar(k,f,a,b,.017,.044,sash);
}
function portico(k:Kit,f:Frame,street:boolean) {
  const half=street?5.83:2.84;
  const cuts:Opening[]=street?[
    {x:-3.97,y:.48,w:1.15,h:2.27,door:true},{x:3.97,y:.48,w:1.15,h:2.27,door:true},
    {x:-3.97,y:3.57,w:1.02,h:2.25},{x:3.97,y:3.57,w:1.02,h:2.25},
    {x:0,y:5.25,w:1.11,h:1.70},
    ...[-3.97,0,3.97].map(x=>({x,y:8.47,w:1.12,h:1.61}))
  ]:[];
  // The rear opening and first brick returns are visible from within the vault.
  // Only the documented outline of the repeated east temple front is carried up.
  const top=street?10.86:4.46;
  const outline:V2[]=[[-half,.04],[-1.72,.04],...archLine(),[1.72,.04],[half,.04],[half,top],[-half,top]];
  panel(k,f,outline,0,brick,cuts.map(hole)); cuts.forEach(o=>joinery(k,f,o));
  archRing(k,f);
  for(const t of [-2.50,2.50]){
    k.boxF(f,t-.23,.06,.46,top-.06,-.07,.065,brick);
    k.boxF(f,t-.236,.062,.472,.18,.067,.082,sill);
  }
  if(!street)return;
  address(k,f);
  for(const t of [-5.65,5.65])k.boxF(f,t-.17,.04,.34,10.81,-.10,.079,brick);
  for(const y of [7.716,10.86])k.boxF(f,-half-.09,y-.095,2*half+.18,.136,-.085,.145,trim);
  panel(k,f,[[-half,10.90],[half,10.90],[0,13.56]],0,brick);
  for(const side of [-1,1]){
    const a:V2=[0,13.56], b:V2=[side*5.96,10.86];
    bar(k,f,a,b,.16,.063,trim);
    k.quad(k.at(f,...a,.11),k.at(f,...b,.11),k.at(f,...b,-2.40),k.at(f,...a,-2.40),coping,up);
    k.quad(k.at(f,side*half,10.85),k.at(f,side*half,.06),k.at(f,side*half,.06,-.74),
      k.at(f,side*half,10.85,-.74),brick,f.u.clone().multiplyScalar(side));
  }
  // Central carved shield and outer scrolls. The coat of arms is too small
  // in the source for its internal heraldic devices to be resolved.
  panel(k,f,[[-.36,11.83],[.36,11.83],[.31,11.35],[0,11.14],[-.31,11.35]],.044,trim);
  for(const side of [-1,1])bar(k,f,[side*.38,11.77],[side*.48,11.44],.065,.061,sill);
}
function passageInterior(k:Kit,w:Frame) {
  const edge=archLine(), len=passage.length;
  const station=(t:number,y:number,s:number)=>k.at(w,t,y,-s);
  for(const sign of [-1,1]){
    const t=sign*passage.halfWidth,first=station(t,0,0),last=station(t,0,len);
    const f=k.edge(first.x,first.z,last.x,last.z,[-sign*skew,-sign]);
    const doors:Opening[]=[{x:len*.64,y:.47,w:1.05,h:2.20,door:true}];
    panel(k,f,rect(0,.06,len,passage.spring-.06),0,brick,doors.map(hole));
    doors.forEach(o=>joinery(k,f,o));
    for(const x of [2.35,5.41,9.93])k.boxF(f,x-.105,passage.floor,.21,passage.spring-passage.floor,-.015,.066,archBrick);
  }
  const stations=[0,.20,2.25,2.46,5.30,5.51,9.82,10.03,len-.22,len];
  for(let bay=1;bay<stations.length;bay++){
    const start=stations[bay-1], span=stations[bay]-start, rib=span<.30, count=rib?1:12;
    const flank=(i:number)=>passage.spring+(rib?0:.59*Math.sin(i*Math.PI/count));
    for(let i=0;i<count;i++){
      const s0=start+span*i/count,s1=start+span*(i+1)/count,h0=flank(i),h1=flank(i+1);
      for(let j=1;j<edge.length;j++){
        const [a,ay]=edge[j-1],[b,by]=edge[j];
        k.quad(station(a,Math.max(ay,h0),s0),station(b,Math.max(by,h0),s0),
          station(b,Math.max(by,h1),s1),station(a,Math.max(ay,h1),s1),rib?archBrick:vault,down);
      }
      if(!rib)for(const sign of [-1,1]){
        const t=passage.halfWidth*sign, normal=w.u.clone().multiplyScalar(-sign);
        const window=bay===4 || bay===6;
        k.quad(station(t,passage.spring,s0),station(t,passage.spring,s1),
          station(t,h1,s1),station(t,h0,s0),window?'paint:#42403b':archBrick,normal);
        if(window && (i===4 || i===8)){
          const tt=t-.013*sign;
          k.quad(station(tt,passage.spring,s0),station(tt,passage.spring,s0+.035),
            station(tt,h0,s0+.035),station(tt,h0,s0),wood,normal);
        }
      }
    }
  }
  const f=k.edge(...west,...east);
  for(const s of [3.43,8.82]){
    k.boxF(f,s-.13,3.785,.26,.125,-.11,.11,dark);
    k.boxF(f,s-.093,3.763,.186,.020,-.077,.077,'paint:#d5cbaa');
  }
  const floor=(t:number,s:number,y:number)=>station(t,y,s);
  k.quad(floor(-1.72,0,.46),floor(1.72,0,.46),floor(1.72,len,.46),floor(-1.72,len,.46),paver,up);
  // The axial view shows broad, staggered paving flags rather than long channels.
  const joint='paint:#76736e';
  for(let row=0;row<9;row++){
    const s0=row*len/9,s1=(row+1)*len/9;
    if(row)k.quad(floor(-1.72,s0,.466),floor(1.72,s0,.466),
      floor(1.72,s0+.012,.466),floor(-1.72,s0+.012,.466),joint,up);
    for(const t of (row%2===0?[-.56,.58]:[-1.12,.02,1.15]))
      k.quad(floor(t,s0+.012,.466),floor(t+.012,s0+.012,.466),floor(t+.012,s1,.466),floor(t,s1,.466),joint,up);
  }
  k.quad(floor(-1.72,len,.46),floor(1.72,len,.46),floor(1.72,len+3.2,.035),floor(-1.72,len+3.2,.035),paver,up);
  for(let j=0;j<3;j++){
    const d=-2.24+j*.747, y=.04+(j+1)*.14;
    k.quad(floor(-2.24,d,y),floor(2.24,d,y),floor(2.24,d+.747,y),floor(-2.24,d+.747,y),paver,up);
    k.quad(floor(-2.24,d,y-.14),floor(2.24,d,y-.14),floor(2.24,d,y),floor(-2.24,d,y),trim,w.n);
  }
  for(const side of [-1,1]){
    const t=side*2.52, p=station(t,0,0), q=station(t,0,-2.1);
    const gate=k.edge(p.x,p.z,q.x,q.z);
    for(const y of [.29,.41,1.96])k.boxF(gate,0,y,gate.len,.042,-.026,.026,'iron');
    for(let j=0;j<14;j++){
      const x=.04+j*.153;k.boxF(gate,x,.24,.026,1.74,-.018,.018,'iron');
      panel(k,gate,[[x-.009,1.985],[x+.035,1.985],[x+.013,2.073]],.019,'iron');
    }
    // The winter frontal and SimonP's portrait both show these masonry
    // gateposts, outside the open leaves and the three street steps.
    const tc=side*2.86, post=k.at(w,tc,0,2.42);
    k.box({cx:post.x,cz:post.z,w:.64,d:.64},.04,2.18,brick,trim);
    k.box({cx:post.x,cz:post.z,w:.73,d:.73},2.18,2.31,trim,trim);
    for(const [y,r] of [[2.31,.14],[2.39,.20],[2.51,.215],[2.64,.15],[2.74,.055]])
      k.ngon(post.x,post.z,r,y,y+.095,sill,10,sill);
    const a=Math.min(tc,side*8.1),b=Math.max(tc,side*8.1);
    for(const y of [.25,1.42])k.boxF(w,a,y,b-a,.037,2.405,2.44,dark);
    for(let t=a+.10;t<b;t+=.16)k.boxF(w,t,.14,.025,1.40,2.40,2.43,dark);
  }
}

// A bay is laid out in the local frame of the wall that owns it. The bay
// centres, wider end spacing, sill heights and branches screening each bank
// come from the corresponding street or courtyard exposure.
type BankOptions = {
  openings?: Opening[];
  roofOnly?: boolean;
  hipStart?: boolean;
  entrance?: number;
};

function sashBank(k:Kit,f:Frame,len:number,centres:number[],dormers:number[],
  ground:number,wallTop:number,roofRise:number,options:BankOptions={}) {
  const cuts=options.openings ?? centres.flatMap(x=>[{x,y:ground,w:1.12,h:1.95},{x,y:ground+3.36,w:1.10,h:1.83}]);
  if(!options.roofOnly){
    panel(k,f,rect(0,.09,len,wallTop-.09),0,brick,cuts.map(hole));
    cuts.filter(o=>o.x!==options.entrance).forEach(o=>joinery(k,f,o));
  }
  k.boxF(f,0,wallTop-.16,len,.20,-.07,.11,trim);
  // Part 1883 has an upright outer rim all the way to the mansard crest.
  // The slate folds back to that rim instead of passing through its windows.
  const nose=.88, crown=.028, crest=wallTop+roofRise;
  const startPoint=(y:number,d:number)=>k.at(f,options.hipStart?-d:0,y,d);
  k.quad(startPoint(wallTop+.033,.085),k.at(f,len,wallTop+.033,.085),
    k.at(f,len,wallTop+.033,nose),startPoint(wallTop+.033,nose),trim,down);
  k.quad(startPoint(wallTop+.033,nose),k.at(f,len,wallTop+.033,nose),
    k.at(f,len,crest,crown),startPoint(crest,crown),'slate:#758078',f.n);
  k.quad(startPoint(crest,crown),k.at(f,len,crest,crown),k.at(f,len,crest,-1.74),
    startPoint(crest,-1.74),coping,up);
  const flashing='paint:#676e68';
  for(const x of dormers){
    const bottom=wallTop+.41,top=wallTop+2.55,d=.90;
    const light={x,y:bottom+.09,w:1.10,h:1.72};
    panel(k,f,rect(x-.73,bottom,1.46,top-bottom),d+.13,flashing,[hole(light)]);
    joinery(k,f,light,d+.13);
    for(const side of [-1,1]){
      const t=x+side*.73;
      k.quad(k.at(f,t,bottom,d+.13),k.at(f,t,top,d+.13),k.at(f,t,top,.24),k.at(f,t,bottom,.74),'slate:#747d74',
        f.u.clone().multiplyScalar(side));
    }
    k.quad(k.at(f,x-.79,top,d+.17),k.at(f,x+.79,top,d+.17),
      k.at(f,x+.79,top+.06,.23),k.at(f,x-.79,top+.06,.23),flashing,up);
  }
}
// The 2006 northwest view shows the five outer bays and both sides of the
// gabled break. The 2008 oblique supplies the entrance and basement lights.
function entryOpenings(x:number,north:boolean):Opening[]{
  return [{x,y:north?.78:1.24,w:1.04,h:north?2.30:2.07,door:true},
    {x,y:north?3.78:4.04,w:1.00,h:north?2.32:2.16}];
}
function subsidiary(k:Kit,f:Frame,x:number,north:boolean) {
  const d=.22, w=2.12;
  const openings=entryOpenings(x,north);
  panel(k,f,rect(x-w/2,.10,w,7.77),d,brick,openings.map(hole));
  openings.forEach(o=>joinery(k,f,o,d));
  for(const sign of [-1,1]){
    const t=x+sign*w/2;
    k.quad(k.at(f,t,.10,0),k.at(f,t,7.87,0),k.at(f,t,7.87,d),k.at(f,t,.10,d),brick,f.u.clone().multiplyScalar(sign));
    k.boxF(f,t-.11,.11,.22,7.62,d+.008,d+.07,archBrick);
  }
  k.boxF(f,x-.64,openings[0].y-.165,1.28,.135,d+.023,d+.32,trim);
  // The central window rises through two separate pediments, one at the
  // eave and one over the wall dormer. The regular shed dormer is omitted.
  const dormer={x,y:8.27,w:.99,h:1.86}, face=1.02;
  panel(k,f,rect(x-.76,7.88,1.52,2.72),face,brick,[hole(dormer)]);
  joinery(k,f,dormer,face);
  for(const side of [-1,1]){
    const t=x+side*.76;
    k.quad(k.at(f,t,7.88,face),k.at(f,t,10.60,face),k.at(f,t,10.60,.15),k.at(f,t,7.88,.78),'slate:#747d74',f.u.clone().multiplyScalar(side));
  }
  for(const [half,base,rise,depth] of [[1.30,7.77,.53,1.09],[.83,10.57,.48,1.05]]){
    panel(k,f,[[x-half,base],[x+half,base],[x,base+rise]],depth,brick);
    for(const side of [-1,1]){
      const end=x+side*half;
      bar(k,f,[end,base],[x,base+rise],.095,depth+.025,trim);
      k.quad(k.at(f,end,base,depth+.06),k.at(f,x,base+rise,depth+.06),
        k.at(f,x,base+rise,.14),k.at(f,end,base,.14),coping,up);
    }
  }
  // A shallow swag is legible in both northwest frames.
  for(const side of [-1,1])bar(k,f,[x+side*.31,7.12],[x,6.91],.063,d+.09,trim);
}
function streetFence(k:Kit,w:Frame,lo:number,hi:number) {
  // The long runs begin at the ends of the previously reviewed gate rail.
  k.boxF(w,lo,.055,hi-lo,.165,2.34,2.50,sill);
  for(const y of [.30,1.42])k.boxF(w,lo,y,hi-lo,.036,2.405,2.44,dark);
  const count=Math.floor((hi-lo)/.16);
  for(let i=0;i<count;i++){
    const t=lo+(i+.5)*(hi-lo)/count;
    k.boxF(w,t,.22,.024,1.32,2.40,2.43,dark);
  }
}
function streetRange(k:Kit,w:Frame,start:number,end:number,axes:number[],entry:number,slots:number[],north:boolean) {
  const a=k.at(w,start,0,-.05),b=k.at(w,end,0,-.05);
  const f=k.edge(a.x,a.z,b.x,b.z,[w.n.x,w.n.z]);
  const centres=axes.map(t=>t-start), portal=entry-start;
  const openings:Opening[]=centres.flatMap(x=>[
    {x,y:north?2.05:2.27,w:1.12,h:1.90},{x,y:north?5.23:4.98,w:1.10,h:1.83}]);
  openings.push(...entryOpenings(portal,north));
  for(const t of slots)openings.push({x:t-start,y:north?.82:1.04,w:.65,h:.30,vent:true});
  sashBank(k,f,f.len,centres,centres,2.05,7.83,3.64,{openings,hipStart:north,entrance:portal});
  k.boxF(f,0,1.38,f.len,.058,-.025,.024,archBrick);
  subsidiary(k,f,portal,north);
  if(north){
    // Only the roof is visible over the entrance link to Morrison. Both
    // dormers and the hip are seen on the north plane in Lil_Zebra.
    const r=k.edge(a.x,a.z,a.x+6.12,a.z-.068,[0,-1]);
    sashBank(k,r,r.len,[],[2.90,5.22],0,7.83,3.64,{roofOnly:true,hipStart:true});
  }
}
// The ACO southwest view fixes the blank corner pier and the separate window axes on each face.
function southwestRooms(k:Kit,w:Frame) {
  const end=k.at(w,28.55,0,-.05),corner=k.at(w,46.03,0,-.05);
  const street=k.edge(corner.x,corner.z,end.x,end.z,[w.n.x,w.n.z]);
  const side=k.edge(corner.x,corner.z,corner.x+8.52,corner.z-.078,[0,1]);
  for(const [f,axes] of [[street,[4.99,8.11,11.20,14.30]],[side,[2.74,5.74]]] as const){
    const openings=axes.flatMap(x=>[{x,y:2.27,w:1.12,h:1.90,depth:.15},{x,y:4.98,w:1.10,h:1.83,depth:.15}]);
    sashBank(k,f,f.len,[],[...axes],0,7.83,3.64,{hipStart:true,openings});
  }
}
function tower(k:Kit) {
  const cx=723.53,cz=1003.32;
  const r={cx,cz,w:4.36,d:4.38,rot:-.011};
  k.box(r,11.32,19.53,trim);
  for(const [y,w,h,mat] of [[13.58,4.72,.15,coping],[14.90,4.55,.13,trim],[19.41,4.74,.18,coping]] as const)
    k.box({cx,cz,w,d:w,rot:-.011},y,y+h,mat,mat);
  function circle(x:number,y:number,radius:number):V2[] {
    return Array.from({length:48},(_,i)=>[x+radius*Math.cos(i*Math.PI/24),y+radius*Math.sin(i*Math.PI/24)]);
  }
  for(const side of ['-x','+x','+z','-z'] as const){
    const f=k.side(r,side),x=f.len/2,y=17.44;
    panel(k,f,circle(x,y,1.24),.023,gold);panel(k,f,circle(x,y,1.205),.034,'paint:#596e75');
    for(let j=0;j<60;j++){
      const a=j*Math.PI/30,rad=(j%5===0?.92:1.135), tick=(r:number):V2=>[x+r*Math.sin(a),y+r*Math.cos(a)];
      bar(k,f,tick(rad),tick(1.163),j%5===0?.035:.012,.047,gold);
    }
    bar(k,f,[x,y],[x+.91,y-.22],.064,.067,dark);bar(k,f,[x,y],[x-.11,y-.58],.080,.083,dark);
    panel(k,f,circle(x,y,.080),.099,gold);
  }
  k.ngon(cx,cz,1.83,19.59,20.50,copper,12,copper,Math.PI/12);
  const profile=[[1.85,20.50],[1.77,20.93],[1.56,21.42],[1.16,21.93],[.66,22.39],[.13,22.62]];
  const meridian=(r:number,y:number,a:number)=>new Vector3(cx+r*Math.cos(a),y,cz+r*Math.sin(a));
  for(let i=0;i<12;i++)for(let j=1;j<profile.length;j++){
    const a=Math.PI*(i+.5)/6,b=a+Math.PI/6,[r0,y0]=profile[j-1],[r1,y1]=profile[j];
    k.quad(meridian(r0,y0,a),meridian(r0,y0,b),meridian(r1,y1,b),meridian(r1,y1,a),copper,up);
  }
  k.ngon(cx,cz,.12,22.62,22.88,coping,8,coping);k.ngon(cx,cz,.026,22.88,23.72,'iron',6);
  k.box({cx,cz,w:.68,d:.027},23.32,23.37,'iron','iron');
}
function courtBow(k:Kit,wall:Frame,x:number,width:number,depth:number) {
  const half=width/2,cheek=Math.min(.49,width*.19);
  const outline=[[x-half,0],[x-half+cheek,depth],[x+half-cheek,depth],[x+half,0]];
  for(let j=1;j<outline.length;j++){
    const a=k.at(wall,outline[j-1][0],0,outline[j-1][1]),b=k.at(wall,outline[j][0],0,outline[j][1]);
    const f=k.edge(a.x,a.z,b.x,b.z,[wall.n.x,wall.n.z]);
    const n=j===2?2:1;
    const lights=Array.from({length:n},(_,i)=>({x:(i+.5)*f.len/n,y:1.44,w:f.len/n-.12,h:1.99}));
    panel(k,f,rect(0,.14,f.len,3.58),0,brick,lights.map(hole));
    lights.forEach(o=>joinery(k,f,o));
    k.boxF(f,0,3.64,f.len,.12,-.02,.075,trim);
  }
  const roof=outline.map(([t,d])=>k.at(wall,t,3.78,d));
  const ridge=k.at(wall,x,4.05,.025);
  for(let i=1;i<roof.length;i++)k.face([roof[i-1],roof[i],ridge],'copper:#758b80',up);
}
function courtEntry(k:Kit,f:Frame,x:number,stairs=false) {
  const lintel={x,y:3.00,w:.98,h:.33};
  panel(k,f,hole(lintel),-.036,glass);
  k.boxF(f,x-.55,2.953,1.10,.055,-.048,.041,sash);
  k.boxF(f,x-.67,3.37,1.34,.12,-.04,.085,trim);
  k.boxF(f,x-.72,.58,1.44,.10,.07,.36,sill);
  if(stairs){
    for(let j=0;j<3;j++){
      const d=.365+j*.285;
      k.boxF(f,x-.76,.04,1.52,.47-.15*j,d,d+.277,paver);
    }
    for(const sign of [-1,1]){
      const a=k.at(f,x+sign*.67,0,.26),b=k.at(f,x+sign*.67,0,1.19);
      const rail=k.edge(a.x,a.z,b.x,b.z);
      bar(k,rail,[0,1.49],[rail.len,.97],.055,.015,dark);
      k.boxF(rail,0,.68,.032,.80,-.014,.014,dark);
      k.boxF(rail,rail.len-.036,.21,.032,.77,-.014,.014,dark);
    }
  }
}
function eastClockBlock(k:Kit,f:Frame){
  // The October photograph resolves windows beside the courtyard arch.
  // The street's pair of panelled doors belongs on the opposite face.
  for(const sign of [-1,1]){
    const x=sign*3.97,o={x,y:1.58,w:1.10,h:1.95};
    panel(k,f,rect(sign<0?-5.83:2.84,.09,2.99,4.37),0,brick,[hole(o)]);
    joinery(k,f,o);
  }
  const northLights=[{x:3.97,y:4.71,w:1.12,h:1.82},{x:3.97,y:8.17,w:1.08,h:1.66}];
  panel(k,f,rect(-5.83,4.46,11.66,6.37),0,brick,northLights.map(hole));
  northLights.forEach(o=>joinery(k,f,o));
  for(const x of [-5.65,5.65])k.boxF(f,x-.14,.12,.28,10.69,-.018,.066,brick);
  for(const y of [7.64,10.77])k.boxF(f,-5.88,y,11.76,.13,-.08,.10,trim);
  panel(k,f,[[-5.83,10.86],[5.83,10.86],[0,13.56]],0,brick);
  for(const side of [-1,1]){
    bar(k,f,[0,13.56],[side*5.93,10.86],.14,.075,trim);
    k.quad(k.at(f,0,13.56,.10),k.at(f,side*5.93,10.86,.10),
      k.at(f,side*5.93,10.86,-1.78),k.at(f,0,13.56,-1.78),coping,up);
  }
}
function northCourt(k:Kit,f:Frame) {
  const a=k.at(f,5.83,0,0),b=k.at(f,33.74,0,0);
  const wall=k.edge(a.x,a.z,b.x,b.z,[1,0]);
  const entrance=13.94-5.83;
  const lights:Opening[]=[20.16,23.08,27.43,30.05,32.62].map(t=>({x:t-5.83,y:1.37,w:1.02,h:1.78}));
  lights.push({x:entrance,y:.78,w:.98,h:2.18,door:true},{x:entrance,y:3.00,w:.98,h:.33});
  panel(k,wall,rect(0,.09,wall.len,4.05),0,brick,lights.map(hole));
  lights.forEach(o=>joinery(k,wall,o));
  const upper=[13.94,20.16,23.08,27.43,30.05,32.62].map(t=>({x:t-5.83,y:4.79,w:1.06,h:1.81,depth:.14,plainSash:true}));
  for(const dx of [-.39,.39])upper.push({x:9.76-5.83+dx,y:4.79,w:.70,h:1.81,depth:.14,plainSash:true});
  panel(k,wall,rect(0,4.14,wall.len,3.68),0,brick,upper.map(hole));
  upper.forEach(o=>joinery(k,wall,o));
  // On the university oblique the shed dormers repeat above the occupied upper row.
  const dormers=[9.76,13.94,16.75,20.16,23.08,27.43,30.05,31.77].map(t=>t-5.83);
  sashBank(k,wall,wall.len,[],dormers,0,7.83,3.64,{roofOnly:true});
  courtEntry(k,wall,entrance);courtBow(k,wall,9.76-5.83,3.24,.45);
  // Only a jamb and part of the next sill emerge immediately left of the
  // trunk. Leave the unseen light on its existing backing.
  k.boxF(wall,16.75-5.83,1.39,.09,1.73,.013,.059,sash);
  k.boxF(wall,16.70-5.83,1.31,.45,.075,.017,.10,sill);
  // The short anonymous City strip 1878 fills the indentation of named
  // part 1876 at the same eave height. Its outer arris, rather than the
  // internal seam, is the photographed wall. Morrison begins at x739.1.
  const ret=k.edge(729.60,969.89,739.08,969.81,[0,1]);
  const axis=8.17,cuts=[{x:axis,y:1.38,w:1.04,h:1.79},{x:axis,y:4.80,w:1.06,h:1.77},
    {x:4.83-.58,y:4.80,w:.50,h:1.77,depth:.14},{x:4.83,y:4.80,w:.54,h:1.77,depth:.14},
    {x:4.83+.58,y:4.80,w:.50,h:1.77,depth:.14}];
  sashBank(k,ret,ret.len,[],[8.23],1.40,7.82,3.62,{openings:cuts});
  courtBow(k,ret,4.83,2.92,.47);
}
function courtyard(k:Kit) {
  const corner:V2=[730.39,1036.55];
  const back=k.edge(...corner,730.155,1009.13,[1,0]);
  const rear=[1.51,4.95,8.39,13.78,17.15,20.65];
  const rearCuts:Opening[]=rear.flatMap(x=>[{x,y:1.34,w:1.12,h:1.95},{x,y:4.70,w:1.10,h:1.83}]);
  const southDoor=21.94;
  rearCuts.push({x:southDoor,y:.78,w:.98,h:2.18,door:true},{x:southDoor,y:3.00,w:.98,h:.33});
  sashBank(k,back,back.len,rear,rear,1.34,7.82,3.66,{openings:rearCuts});
  courtEntry(k,back,southDoor);courtBow(k,back,24.18,2.93,.45);
  const wing=k.edge(...corner,782.13,1036.02,[0,-1]);
  // In Heath's diagonal the close repetitions on the left belong to the
  // south wing. Two projecting bays interrupt its lower sash row.
  // The official lawn view faces the three bows of this south wing.
  // Its right-hand return is the main block, followed in reverse by Heath.
  const roofAxes=[2.10,5.50,8.94,12.35,15.80,19.20,22.63,26.02,29.44,32.88,36.20,39.80,43.13,46.35,49.52];
  const ordinary=[7.55,14.66,18.56,22.63,30.78,37.70,46.70,49.52];
  const sideCuts:Opening[]=ordinary.flatMap(x=>[{x,y:1.40,w:1.12,h:1.95},{x,y:4.76,w:1.10,h:1.83}]);
  for(const x of [3.68,34.35]){
    for(const [offset,width] of [[-.88,.52],[0,1.08],[.88,.52]]){
      sideCuts.push({x:x+offset,y:4.76,w:width,h:1.83});
    }
  }
  for(const x of [10.85,26.38]){
    sideCuts.push({x,y:.78,w:.98,h:2.18,door:true},{x,y:3.00,w:.98,h:.33},{x,y:4.76,w:1.10,h:1.83});
  }
  sideCuts.push({x:41.95,y:4.76,w:1.10,h:1.83});
  sashBank(k,wing,wing.len,[],roofAxes,1.40,7.82,3.66,{openings:sideCuts});
  courtEntry(k,wing,10.85,true);courtEntry(k,wing,26.38,true);
  courtBow(k,wing,3.68,3.42,.36);
  // The guide resolves a rectangular stack above the southwest corner.
  // Its setback on the roof is an estimate from the silhouette.
  k.box({cx:729.36,cz:1039.10,w:.90,d:.72,rot:-.011},11.42,14.62,archBrick,trim);
  k.box({cx:729.36,cz:1039.10,w:1.01,d:.83,rot:-.011},14.64,14.81,sill,sill);
  for(const [x,w,d] of [[34.35,4.0,.61],[41.95,4.50,.66]]){
    const pts=[[x-w/2,0],[x-w/2+.48,d],[x+w/2-.48,d],[x+w/2,0]];
    for(let j=1;j<pts.length;j++){
      const a=k.at(wing,pts[j-1][0],0,pts[j-1][1]),b=k.at(wing,pts[j][0],0,pts[j][1]);
      const f=k.edge(a.x,a.z,b.x,b.z,[wing.n.x,wing.n.z]),light={x:f.len/2,y:1.12,w:f.len*.79,h:2.61};
      panel(k,f,rect(0,.12,f.len,4.02),0,brick,[hole(light)]);joinery(k,f,light);
      k.boxF(f,0,3.90,f.len,.17,-.06,.095,trim);
    }
    k.face(pts.map(([t,d])=>k.at(wing,t,4.14,d)),coping,up);
  }
}
const model:BuildingModel={
  name:'Sir Daniel Wilson Residence',overlay:true,
  views:[
    {label:'73 St George, street mouth and vaulted passage',ref:source+'west-arch-sokolov.jpg',imageSize:[960,682],cam:[710.343,1.715,1003.581],look:[730.339,4.059,1003.181],fov:49.792},
    {label:'Winter St George temple front and lower storeys',ref:source+'west-winter-spivack.jpg',imageSize:[960,638],cam:[677.534,1.636,1003.811],look:[697.346,6.295,1006.551],fov:55.187},
    {label:'St George oblique, tower return and rooms',ref:source+'west-oblique-menal.jpg',imageSize:[960,720],cam:[649.352,1.977,1032.055],look:[666.993,5.387,1022.633],fov:35.851},
    {label:'Southwest courtyard corner and south wing from the UC path',ref:source+'court-heath.jpg',imageSize:[960,640],cam:[805.171,1.651,1032.509],look:[785.171,3.138,1032.581],fov:26.991},
    {label:'Quad mouth, west towards the street at eye height',imageSize:[960,640],cam:[735.7,1.70,1003.26],look:[717.34,2.05,1003.44],fov:62},
    {label:'Walking under the vault towards the quadrangle',imageSize:[960,640],cam:[719.20,2.11,1003.42],look:[730.0,3.15,1003.30],fov:76},
    {label:'St George northwest approach, north roof return and west entrances',ref:source+'northwest-lil-zebra.jpg',imageSize:[960,640],cam:[683.366,1.086,888.665],look:[689.422,3.145,907.726],fov:23.952},
    {label:'Sidney Smith approach, long north bank registered to both ends',ref:source+'west-oblique-menal.jpg',imageSize:[960,720],cam:[667.942,3.214,1029.173],look:[684.517,7.067,1017.981],fov:44.680},
    {label:'Autumn quadrangle path, east clock block and north-wing junction',ref:'https://live.staticflickr.com/4133/5087415587_51e5a3896c_b.jpg',imageSize:[1024,680],cam:[780.309,1.719,994.170],look:[760.328,2.073,993.291],fov:58.086},
    {label:'Winter south-wing path, bedroom sashes and southwest inside corner',ref:'https://live.staticflickr.com/5176/5484695386_71008f406c_b.jpg',imageSize:[1024,680],cam:[790.341,1.618,1031.124],look:[770.419,2.536,1029.356],fov:74.625},
    {label:'Convocation guide, south wing from the west edge of the quadrangle',ref:'https://www.utoronto.ca/sites/default/files/2024-10/wilson-quad.png',imageSize:[540,298],cam:[735.382,2.076,1007.499],look:[743.218,5.874,1025.900],fov:78.944},
    {label:'ACO southwest oblique, street range and first two south stacks',ref:'https://tobuilt.acontario.ca/images/buildings/Large/SirDanielWilson3.jpg',imageSize:[1000,437],cam:[697.4,1.65,1069.7],look:[713.0,5.70,1049.4],fov:62},
    {label:'University College courtyard, upper bedroom sashes beyond the arch',ref:'https://www.uc.utoronto.ca/sites/default/files/assets/banners/branding/Sir%20Dans%20Quad.png',imageSize:[1168,400],cam:[733.317,1.302,1012.525],look:[711.294,6.850,1002.074],fov:132.513}
  ],
  facades:[
    {label:'St George bedrooms at the southwest hip',a:[718.01,1031.99],b:[718.20,1049.01],photos:2},
    {label:'Outer south wall, first two bedroom stacks',a:[718.20,1049.01],b:[726.72,1048.932],photos:1},
    {label:'Courtyard clock block, east face',a:[729.58,997.47],b:[729.70,1009.14],photos:2},
    {label:'South court door and bow beside the clock block',a:[729.76,1014.40],b:[729.70,1009.14],photos:2},
    {label:'East-facing north rooms inside the quadrangle',a:[729.58,997.47],b:[729.27,969.56],photos:1},
    {label:'North wing south-facing courtyard return',a:[729.60,969.56],b:[739.08,969.48],photos:1},
    {label:'St George north residential range',a:[717.20,957.59],b:[717.63,997.79],photos:3},
    {label:'North end above the Morrison link',a:[717.20,957.59],b:[723.32,957.53],photos:1},
    {label:'St George south subsidiary entrance',a:[717.96,1027.76],b:[718.01,1031.99],photos:1},
    {label:'South wing courtyard doorways and west bow',a:[730.01,1036.98],b:[762.15,1036.68],photos:3},
    {label:'South wing near end on the quadrangle',a:[775.42,1036.56],b:[782.13,1036.50],photos:1},
    {label:'St George temple front and open arch',a:[717.63,997.79],b:[717.76,1009.13],photos:4},
    {label:'St George bedroom bays south of the arch',a:[717.76,1009.13],b:[717.96,1028.20],photos:2},
    {label:'Main block east wall, southwest courtyard',a:[730.01,1036.98],b:[729.77,1014.83],photos:1},
    {label:'South wing north return along the quad',a:[730.01,1036.98],b:[775.04,1036.57],photos:1}
  ],
  build(k){
    const w=front(k,west,1);portico(k,w,true);portico(k,front(k,east,-1),false);passageInterior(k,w);
    streetRange(k,w,-45.85,-5.83,[-40.60,-37.45,-34.34,-31.25,-28.00,-22.40,-19.75,-16.84,-14.40,-11.50,-8.18],
      -24.47,[-40.60,-34.34,-28.00,-16.84],true);
    streetRange(k,w,5.83,28.55,[7.30,10.45,13.30,16.45,19.32,22.18,27.46],
      25.12,[10.45,16.45,22.18,27.46],false);
    streetFence(k,w,-24.58,-8.105);streetFence(k,w,8.105,28.55);
    southwestRooms(k,w);tower(k);courtyard(k);
    const inner=front(k,east,-1);eastClockBlock(k,inner);northCourt(k,inner);
  }
};
export default model;
