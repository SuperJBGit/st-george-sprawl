import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';

const brick='brick:#be694b,#a47460', sandstone='ashlar:#b39a87,#988474';
const base='rubble:#ac9684,#867668', terra='brick:#b97855,#a46d52';
const wood='paint:#49413e', slate='slate:#575a61', tile='shingle:#a9594c';
const glass='glass:#545c5f';
const v=(x:number,y:number,z:number)=>new Vector3(x,y,z);
function wall(k:Kit,f:Frame,x:number,y:number,w:number,h:number,mat:string,d=0){
  k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
}
function sash(k:Kit,f:Frame,x:number,y:number,w:number,h:number,cols=1){
  k.window(f,x,y,w,h,{glass,frame:wood,panes:[cols,2],surround:wood,sw:.064,sill:sandstone});
}
function bay(k:Kit,f:Frame,start:number,width:number,top:number,divided=false){
  const corners=[[start,.02],[start+.65,.86],[start+width-.65,.86],[start+width,.02]];
  for(let i=1;i<corners.length;i++){
    const a=k.at(f,corners[i-1][0],0,corners[i-1][1]), b=k.at(f,corners[i][0],0,corners[i][1]);
    const n=f.n.clone().addScaledVector(f.u,i===1?-1:i===3?1:0);
    const edge=k.edge(a.x,a.z,b.x,b.z,[n.x,n.z]);
    wall(k,edge,0,.03,edge.len,top,brick);
    wall(k,edge,0,.05,edge.len,1.16,base,.014);
    for(const y of [1.28,4.7,5.55,8.55]) wall(k,edge,0,y,edge.len,.23,sandstone,.03);
    for(const y of [1.74,5.9]) {
      if(divided && i===2){
        const w=(edge.len-.66)/3;
        for(let j=0;j<3;j++) sash(k,edge,.15+j*(w+.18),y,w,2.58);
      } else {
        const w=divided?edge.len-.26:edge.len*(i===2?.59:.64),x=(edge.len-w)/2;
        sash(k,edge,x,y,w,2.50);
        k.boxF(edge,x-.13,y+2.51,w+.26,.22,.012,.124,sandstone);
      }
    }
    wall(k,edge,.12,4.99,edge.len-.24,.48,terra,.06);
  }
  k.face(corners.map(([t,d])=>k.at(f,t,top+.015,d)),slate,v(0,1,0));
}
function arch(k:Kit,f:Frame,mid:number,r:number,spring:number,back:number,front:number){
  const point=(a:number,rad:number,d:number)=>k.at(f,mid+rad*Math.cos(a),spring+rad*Math.sin(a),d);
  const voussoirs=17,outer=r+.37;
  for(let i=0;i<voussoirs;i++){
    const a=i*Math.PI/voussoirs,b=(i+1)*Math.PI/voussoirs;
    const seam=.006;
    k.quad(point(a,r,front-.05),point(a,outer,front-.05),point(b,outer,front-.05),point(b,r,front-.05),sandstone,f.n);
    k.quad(point(a+seam,r+.035,front),point(a+seam,outer-.032,front),point(b-seam,outer-.032,front),point(b-seam,r+.035,front),i%3===0?base:sandstone,f.n);
    k.quad(point(a,r,front),point(b,r,front),point(b,r,back),point(a,r,back),'ashlar:#78685b');
    k.quad(point(a,outer,front),point(b,outer,front),point(b,outer+.065,front-.04),point(a,outer+.065,front-.04),sandstone,f.n);
    k.quad(point(a,outer+.063,0),point(b,outer+.063,0),
      k.at(f,mid+(outer+.063)*Math.cos(b),5.66),k.at(f,mid+(outer+.063)*Math.cos(a),5.66),brick,f.n);
  }
}

function shaft(k:Kit,f:Frame,c:number,d:number,r:number,spring:number){
  const p=k.at(f,c,0,d);
  const block=(y:number,h:number,w:number,mat:string)=>k.boxF(f,c-w/2,y,w,h,d-w/2,d+w/2,mat);
  block(.05,1.03,r*2.68,base);
  for(const [y,top,rad] of [[1.085,1.19,r*1.34],[1.20,1.29,r*1.18],[1.30,2.72,r],
    [2.73,2.83,r*1.12],[2.84,2.93,r*1.27]]) k.ngon(p.x,p.z,rad,y,top,sandstone,16,sandstone);
  block(2.94,.16,r*2.75,sandstone);
  for(let i=0;i<9;i++){
    const a=2*Math.PI*i/9;
    const x=p.x+Math.cos(a)*r*1.32,z=p.z+Math.sin(a)*r*1.32;
    k.ngon(x,z,.047,2.96,3.085,'ashlar:#a78b76',6);
  }
  block(3.105,.073,r*3.02,sandstone);
  block(3.181,spring-3.181,r*3.17,sandstone);
}

function portal(k:Kit,f:Frame){
  const mid=2.14,r=1.27,spring=3.29,back=-2.58;
  arch(k,f,mid,r,spring,-.54,.21);
  // The north arch shares the corner pier with the street arch. Both open into
  // one porch. Continue each jamb behind the carved lip to its actual return.
  const p=k.at(f,0,0,-2.64),q=k.at(f,0,0,0);
  const side=k.edge(p.x,p.z,q.x,q.z,[-f.u.x,-f.u.z]);
  arch(k,side,1.36,.78,spring,-.44,.087);
  const sideHalf=.78+.37+.063;
  wall(k,side,0,spring,1.36-sideHalf,5.66-spring,brick);
  wall(k,side,1.36+sideHalf,spring,side.len-1.36-sideHalf,5.66-spring,brick);
  k.boxF(f,0,.015,.58,spring-.041,-.47,.014,brick);
  k.boxF(f,3.44,.02,.44,spring-.048,back,.01,brick);
  wall(k,side,0,.03,.56,spring-.03,brick);
  wall(k,side,2.16,.03,.48,spring-.03,brick);
  for(const sign of [-1,1]){
    shaft(k,f,mid+sign*(r+.22),.05,.185,spring);
    shaft(k,f,mid+sign*(r+.09),-.35,.143,spring);
  }
  shaft(k,side,.51,-.033,.147,spring);
  shaft(k,side,2.22,-.027,.143,spring);
  wall(k,f,.16,1.03,3.54,3.58,'brick:#5d3d32,#6f5044',back);
  k.boxF(f,3.39,1.025,.095,2.40,back+.02,-.48,'brick:#794735,#805d4c');
  k.quad(k.at(f,.24,4.18,back),k.at(f,3.61,4.18,back),k.at(f,3.61,4.18,-.58),k.at(f,.24,4.18,-.58),wood,v(0,-1,0));
  k.window(f,mid-.72,1.08,1.44,2.63,{z:back+.037,glass:'paint:#312922',surround:wood,sw:.095});
  for(const x of [mid-.60,mid+.055])for(const y of [1.38,2.27])
    k.boxF(f,x,y,.54,.70,back+.105,back+.135,'paint:#44342b');
  k.boxF(f,.20,1.011,3.42,.065,back+.012,.024,'paint:#795047');
  for(let i=0;i<6;i++){
    const depth=1.81-i*.302;
    k.boxF(f,mid-1.51,.016+i*.168,3.02,.166,-.006,depth,'paint:#ae816a');
    k.boxF(f,mid-1.525,.145+i*.168,3.05,.040,depth+.004,depth+.052,'paint:#bc927b');
  }
  const railT=mid+1.31;
  for(const d of [.19,1.55]) k.boxF(f,railT,1.0-d*.50,.043,.85,d,d+.045,wood);
  k.quad(k.at(f,railT,1.83,.17),k.at(f,railT,1.13,1.57),k.at(f,railT,1.18,1.57),k.at(f,railT,1.88,.17),wood);
}

function turret(k:Kit,x:number,z:number,r:number,open:boolean){
  const h=open?9.38:12.85,segments=32;
  k.ngon(x,z,r,0,h,brick,segments,slate);
  for(const [y,height,extra,mat] of [[.02,1.28,.04,base],[4.6,.25,.07,sandstone],[8.25,.24,.075,sandstone],[h-.55,.49,.09,terra]] as const)
    k.ngon(x,z,r+extra,y,y+height,mat,segments);
  if(!open) {
    k.ngon(x,z,r+.027,1.32,4.54,base,segments);
    for(const y of [1.37,1.86,2.36,2.86,3.37,3.88,4.38])
      k.ngon(x,z,r+.041,y,y+.049,sandstone,segments);
    for(const y of [4.83,8.49,12.74]) k.ngon(x,z,r+.11,y,y+.12,wood,segments);
    for(const y of [4.93,8.54,12.20])k.ngon(x,z,r+.035,y,y+.49,'shingle:#b7654c',segments);
  }
  for(const angle of (open?[.3,1.23,2.10]:[.95,1.96,2.96,4.06])){
    const normal:V2=[Math.cos(angle),Math.sin(angle)],tx=-normal[1],tz=normal[0];
    const cx=x+r*normal[0],cz=z+r*normal[1];
    const f=k.edge(cx-tx*.65,cz-tz*.65,cx+tx*.65,cz+tz*.65,normal);
    for(const y of (open?[5.52]:[1.70,5.45,9.0])) sash(k,f,.06,y,1.17,2.45);
  }
  const crown=open?11.78:h+.06;
  if(open){
    k.ngon(x,z,r+.12,h+.02,h+.25,wood,segments);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      k.ngon(x+(r-.22)*Math.cos(a),z+(r-.22)*Math.sin(a),.093,h+.26,crown,wood,8);
    }
  }
  k.ngon(x,z,r+.17,crown+.015,crown+.21,wood,segments);
  if(open) k.dome(x,z,r+.20,crown+.23,2.45,tile,32,8);
  else k.cone(x,z,r+.23,crown+.22,16.7,tile,32);
  const tip=open?crown+2.53:16.45;
  k.cone(x,z,.29,tip,tip+.77,'copper:#78a99d',16);
}
function veranda(k:Kit){
  const f=k.edge(742.35,787.70,742.38,791.22,[1,0]);
  wall(k,f,0,1.11,f.len,7.51,'brick:#724637,#815948',-2.67);
  k.window(f,1.66,1.19,1.15,2.23,{z:-2.61,glass:'paint:#302b29',frame:wood,panes:[1,2]});
  const curve=(s:number)=>.11+.46*Math.sin(s/f.len*Math.PI);
  for(const y of [1.10,4.91,8.58]){
    const outline:V2[]=[];
    for(let i=0;i<=10;i++){
      const u=f.len*i/10,p=k.at(f,u,0,curve(u));
      outline.push([p.x,p.z]);
    }
    for(const u of [f.len,0]){const p=k.at(f,u,0,-2.64);outline.push([p.x,p.z]);}
    k.prism(outline,y,y+.18,wood,wood);
    k.face(outline.map(([x,z])=>v(x,y,z)),wood,v(0,-1,0));
    if(y>8)continue;
    for(const u of [.13,1.77,3.33]){
      const d=curve(u)-.15;
      k.boxF(f,u-.082,y+.19,.164,3.40,d-.08,d+.08,wood);
      for(const h of [.26,2.73,3.18]) k.boxF(f,u-.118,y+h,.236,.104,d-.11,d+.11,wood);
    }
    const height=y<2?.92:.83;
    for(let j=0;j<10;j++){
      const a=f.len*j/10,b=f.len*(j+1)/10;
      if(y<2 && a<1.36)continue; // Stair arrival between the first two posts.
      const panel=(h:number,size:number)=>k.quad(k.at(f,a,y+h,curve(a)),k.at(f,b,y+h,curve(b)),
        k.at(f,b,y+h+size,curve(b)),k.at(f,a,y+h+size,curve(a)),wood,f.n);
      panel(height+.18,.11);
      if(y>2){panel(.27,.10);panel(.67,.10);}
      const pitch=(b-a)/2;
      for(const u of [a+pitch*.5,a+pitch*1.5])
        k.boxF(f,u-.022,y+.20,.044,height-.02,curve(u)-.034,curve(u)+.011,wood);
    }
  }
  // The 2019 photograph shows the stair descending alongside the south wall of
  // the east wing. Leave the planting and the area behind the door at site grade.
  for(let i=0;i<7;i++){
    const d=(7-i)*.255;
    k.boxF(f,.16,.025+i*.151,1.19,.15,.11,.12+d,wood);
  }
  for(const u of [.16,1.31]){
    for(let i=0;i<=6;i++){
      const d=.26+i*.255,y=1.05-i*.15;
      k.boxF(f,u,y,.057,.76,d,d+.058,wood);
    }
    k.quad(k.at(f,u,1.86,.24),k.at(f,u,.94,1.83),k.at(f,u,1.01,1.83),k.at(f,u,1.93,.24),wood);
  }
}

function ballroomBase(k:Kit,ring:V2[]){
  const left=733.78,right=735.20,sill=.22,head=1.06,backZ=802.01;
  const zAt=(x:number)=>{
    const i=ring.findIndex(([u,z],j)=>j>5 && z>801.7 && u>=x && ring[(j+1)%ring.length][0]<=x);
    const [ax,az]=ring[i],[bx,bz]=ring[i+1];
    return az+(bz-az)*(x-ax)/(bx-ax);
  };
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],f=k.edge(...a,...b);
    const crossesBow=a[1]>801.7 && b[1]>801.7 && a[0]>b[0];
    const cuts=[0,1];
    if(crossesBow)for(const x of [left,right]){
      const t=(x-a[0])/(b[0]-a[0]);if(t>0 && t<1)cuts.push(t);
    }
    cuts.sort((x,y)=>x-y);
    for(let j=1;j<cuts.length;j++){
      const u=cuts[j-1],w=cuts[j]-u,x=a[0]+(b[0]-a[0])*(u+w/2);
      if(crossesBow && x>left && x<right){
        wall(k,f,u*f.len,.01,w*f.len,sill-.01,base,.012);
        wall(k,f,u*f.len,head,w*f.len,1.36-head,base,.012);
      }else wall(k,f,u*f.len,.01,w*f.len,1.35,base,.012);
    }
    wall(k,f,0,1.30,f.len,.09,sandstone,.04);
    for(const y of [.29,.59,.91]) {
      if(crossesBow && b[0]<right && a[0]>left) continue;
      wall(k,f,0,y,f.len,.036,'ashlar:#8b7868',.026);
    }
  }
  const f=k.edge(left,backZ,right,backZ,[0,1]);
  k.window(f,.045,sill+.045,right-left-.09,head-sill-.09,{glass:'paint:#413d37',frame:wood,panes:[4,1]});
  for(const x of [left,right]){
    const z=zAt(x)+.016;
    k.quad(v(x,sill,z),v(x,head,z),v(x,head,backZ),v(x,sill,backZ),sandstone);
  }
  const frontLeft=zAt(left)+.027,frontRight=zAt(right)+.027;
  for(const y of [sill,head])
    k.quad(v(left,y,backZ),v(right,y,backZ),v(right,y,frontRight),v(left,y,frontLeft),sandstone);
}

function chimneys(k:Kit){
  for(const [x,z,bottom,top] of [[723.9,790.4,9.8,15.48],[734.6,790.8,9.8,14.96],[738.9,797.7,5.88,15.54]]){
    const f=k.edge(x,z,x+.87,z,[0,1]);
    k.boxF(f,0,bottom,.87,top-bottom,-.91,0,brick);
    for(const y of [top-1.81,top-.32]) k.boxF(f,-.06,y,.99,.19,-.97,.08,terra);
  }
}
const model:BuildingModel={
  name:'Newman Centre',overlay:false,
  facades:[
    {label:'St. George arched porch and canted bay',a:[717.74,780.12],b:[717.77,789.35],photos:2},
    {label:'Hoskin gabled bay',a:[725.73,795.97],b:[730.79,796.02],photos:2},
    {label:'Hoskin ballroom basement opening',a:[733.78,802.01],b:[735.20,802.01],photos:1},
    {label:'Hoskin small pediment',a:[723.10,794.25],b:[724.92,794.27],photos:2},
    {label:'Southwest turret south-facing sash',a:[719.58,795.99],b:[718.39,795.50],photos:2},
    {label:'Ballroom east cheek',a:[739.35,798.83],b:[739.47,801.23],photos:2},
    {label:'Church-side east return',a:[749.03,787.70],b:[749.00,783.9],photos:1},
    {label:'Church drive veranda and stair',a:[742.35,787.70],b:[742.38,791.22],photos:2}
  ],
  views:[
    {label:'Thomas1313 west doorway',cam:[707.4,1.65,780.1],look:[718,4.15,784.8],fov:67,imageSize:[1000,667],ref:'door.jpg'},
    {label:'abdallahh leaf-off Hoskin elevation',cam:[726.3,1.70,822.4],look:[730.0,7.85,792.0],fov:64,imageSize:[1000,664],ref:'hoskin.jpg'},
    {label:'OHT west gable and turret',cam:[695,1.65,785.4],look:[719,7.7,785.5],fov:60,imageSize:[900,578],ref:'https://acotoronto.ca/images/buildings/Large/BC1l6IQIV1.jpg'},
    {label:'Krawczyk ballroom and church-side veranda',cam:[752.6,1.67,815.7],look:[738.4,7.66,790.9],fov:66,imageSize:[900,550],ref:'https://acotoronto.ca/images/buildings/Large/gkmwAReZPo.jpg'},
    {label:'Arban elevated gap at Rotman',cam:[696,19,751],look:[722,11.5,754],fov:103,imageSize:[650,433],ref:'https://www.architecturalrecord.com/ext/resources/archives/features/GDGB/2014/images/Joseph-L-Rotman-School-of-Management-KPMB-Architects-1.webp'},
    {label:'GoginkLobabi south ballroom',cam:[742,1.7,819],look:[733.1,6.58,793],fov:67,imageSize:[960,539],ref:'south-2017.jpg'},
    {label:'Pjposullivan church-side reverse',cam:[754.1,1.68,810.8],look:[754.5,5.85,790.5],fov:83,imageSize:[960,720],ref:'church-2015.jpg'},
    {label:'Good Old Pete southwest turret',cam:[716.8,1.65,802.5],look:[723.6,7.64,793.4],fov:82,imageSize:[960,720],ref:'southwest-2023.jpg'},
    {label:'West porch from the north jamb',cam:[710.6,1.85,777.6],look:[718.1,2.96,782.5],fov:65,imageSize:[1000,667],ref:'door.jpg'},
    {label:'Church drive return, owner porch photograph',cam:[750.5,1.66,795.7],look:[742.5,3.3,789.1],fov:47,imageSize:[600,730],ref:'https://www.newmantoronto.com/uploads/5/8/2/4/58246443/torch_fall2019_website.pdf#page=10'},
    {label:'Ballroom lower masonry from Hoskin',cam:[738.2,1.65,810.4],look:[734.32,1.70,801.82],fov:66,imageSize:[960,539],ref:'south-2017.jpg'}
  ],
  build(k,{parts}){
    const ring=parts[0].r[0],p=(i:number):V2=>[ring[i*2],ring[i*2+1]];
    const main=[p(0),p(1),p(2),p(3),[739.18,787.74],[739.08,795.7],p(35),p(36),p(37),p(38),p(56),p(57),p(58),p(59),p(60),p(61),p(62),p(63),p(64)] as V2[];
    for(let i=0;i<main.length;i++){
      const a=main[i],b=main[(i+1)%main.length],f=k.edge(...a,...b);
      if(a[0]===p(58)[0]&&a[1]===p(58)[1]) continue;
      if(a[0]===p(59)[0] && a[1]===p(59)[1]){
        wall(k,f,0,5.66,f.len,3.38,brick);
        continue;
      }
      wall(k,f,0,0,f.len,9.04,brick);
      wall(k,f,0,.02,f.len,1.19,base,.019);
      if(Math.min(a[1],b[1])>793.9)for(const y of [1.32,4.61,5.5,8.47])wall(k,f,0,y,f.len,.17,sandstone,.032);
    }
    k.face(main.map(([x,z])=>v(x,9.045,z)),slate,v(0,1,0));
    k.gable({cx:733.46,cz:783.08,w:31.08,d:9.43},9.08,13.91,slate,terra);
    k.gable({cx:728.48,cz:791.24,w:9.62,d:6.85,rot:Math.PI/2},9.09,13.64,slate,terra);
    const west=k.edge(...p(59),...p(58),[-1,0]);
    wall(k,west,0,.02,.44,9.03,brick);
    wall(k,west,3.84,.02,west.len-3.84,9.03,brick);
    wall(k,west,.44,5.66,3.40,3.39,brick);
    sash(k,west,1.38,6.19,1.49,2.29);
    // Shadowed attic loggia below the street gable. The rear sash is behind two timber posts.
    wall(k,west,.48,9.29,5.23,1.56,wood,.34);
    k.window(west,2.10,9.49,1.87,1.09,{z:.36,glass,frame:wood,panes:[2,1]});
    k.boxF(west,.44,9.12,5.34,.18,.35,.83,terra);
    for(const t of [1.17,4.93])k.boxF(west,t,9.31,.15,1.58,.66,.82,wood);
    k.boxF(west,.48,10.91,5.23,.16,.34,.85,wood);
    k.hip({cx:725.8,cz:788.5,w:13.7,d:11.1},9.20,13.20,slate,.15);
    portal(k,west);bay(k,west,4.32,4.58,8.99);
    const south=k.edge(...p(36),...p(35),[0,1]);
    bay(k,south,.17,4.72,9.06,true);
    // The straight gable end is slightly ahead of the angled survey wall below.
    // Place the three attic lights on that face so its brick cannot cross the glazing.
    const attic = k.edge(725.73,791.24+9.62/2,730.79,791.24+9.62/2,[0,1]);
    sash(k,attic,1.52,10.12,2.48,1.00,3);
    const lower=k.edge(...p(38),...p(37),[0,1]);
    sash(k,lower,1.16,5.73,1.14,1.79);
    k.boxF(lower,.97,1.48,1.48,2.71,.015,.13,terra);
    k.boxF(lower,.85,4.20,1.72,.17,.02,.26,wood);
    k.face([k.at(lower,.81,4.38,.24),k.at(lower,1.72,5.04,.24),k.at(lower,2.63,4.38,.24)],wood,lower.n);
    for(const u of [.81,2.63]){
      k.quad(k.at(lower,u,4.38,.32),k.at(lower,1.72,5.04,.32),
        k.at(lower,1.72,5.04,-.11),k.at(lower,u,4.38,-.11),slate,v(0,1,0));
    }
    const east=k.edge(...p(1),...p(2),[1,0]);
    k.boxF(east,4.62,5.48,3.74,3.48,-.02,.46,wood);
    k.window(east,4.82,5.85,3.31,2.54,{z:.47,glass,frame:wood,panes:[3,2],surround:wood,sw:.07});
    sash(k,east,4.26,10.05,1.6,1.33,2);
    const cheek=k.edge(...p(3),...p(2),[0,1]);
    for(const t of [.91,3.89])for(const y of [2.8,6.53])sash(k,cheek,t,y,1.02,.94);
    const ballroom=[p(18),...Array.from({length:17},(_,i)=>p(i+19)),[730.80,795.61]] as V2[];
    k.prism(ballroom,1.36,5.89,brick,slate);
    ballroomBase(k,ballroom);
    for(let i=0;i<ballroom.length-1;i++){
      const a=ballroom[i],b=ballroom[i+1],f=k.edge(...a,...b);

      for(const y of [5.23,5.73])wall(k,f,0,y,f.len,.13,wood,.03);
      if(i>=6 && i<=14) {
        wall(k,f,-.02,2.60,f.len+.04,.16,sandstone,.057);
        wall(k,f,-.02,4.37,f.len+.04,.19,sandstone,.058);
        if(i%2===0)sash(k,f,.045,2.82,Math.max(.32,f.len-.09),1.48);
        else wall(k,f,.01,2.82,f.len-.02,1.48,sandstone,.033);
      }
      if(f.len>2.15 && i<16)sash(k,f,.55,2.76,Math.min(1.35,f.len-.8),1.52);
    }
    turret(k,719.88,793.55,2.36,false);turret(k,739.42,793.23,2.21,true);

    const lowWest=k.edge(...p(34),...p(35),[-1,0]);
    for(const t of [1.45,2.34,3.23])sash(k,lowWest,t,2.82,.69,1.48);
    veranda(k);chimneys(k);
  }
};
export default model;
