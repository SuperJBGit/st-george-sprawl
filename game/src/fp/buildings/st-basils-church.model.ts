import { Vector3 } from 'three';
import type { Frame, Kit, Shape, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const buff='longBrick:#b5a88e,#b0a48e', dress='ashlar:#bdaf95', ledge='concrete:#aea897';
const glass='glass:#293740', wood='paint:#534332', sash='metal:#524e46';
const slate='slate:#535766', copper='paint:#73a298', copperShade='metal:#5c887d';
const up=new Vector3(0,1,0);
const length=Math.hypot(12.25,46.75),nx=12.25/length,nz=-46.75/length;
// Church-local coordinates run east across the gable and north along the nave.
function site(e:number,n:number):V2{return [1477.63-nz*e+nx*n,804.71+nx*e+nz*n];}
function cross(k:Kit,n:number,l:number,r:number,south:boolean){
  return k.edge(...site(l,n),...site(r,n),south?[-nx,-nz]:[nx,nz]);
}
function side(k:Kit,e:number,l:number,r:number,west:boolean){
  return k.edge(...site(e,l),...site(e,r),west?[nz,-nx]:[-nz,nx]);
}
type Hole={x:number;y:number;w:number;h:number;depth:number;shape?:Shape;kind?:'pane'|'door'|'louvre'|'rose'|'blind';};
const rect=(l:number,r:number,b:number,t:number):V2[]=>[[l,b],[r,b],[r,t],[l,t]];
function face(k:Kit,f:Frame,outline:V2[],z:number,mat:string,holes:V2[][]=[]){
  const pts=(loop:V2[])=>loop.map(([x,y])=>k.at(f,x,y,z));
  k.face(pts(outline),mat,f.n,holes.map(pts));
}
function rod(k:Kit,f:Frame,a:V2,b:V2,z:number,width:number,mat:string){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),x=-dy/l*width/2,y=dx/l*width/2;
  face(k,f,[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]],z,mat);
}
function circle(x:number,y:number,r:number):V2[]{
  return Array.from({length:48},(_,i)=>[x+r*Math.cos(i*Math.PI/24),y+r*Math.sin(i*Math.PI/24)]);
}
function windows(k:Kit,f:Frame,outline:V2[],z:number,holes:Hole[],mat=buff){
  const loops=holes.map(o=>k.outline(o.x,o.y,o.w,o.h,o.shape??'pointed'));
  face(k,f,outline,z,mat,loops);
  holes.forEach((o,i)=>{
    const line=loops[i],back=z-o.depth,type=o.kind??'pane',mid=o.x+o.w/2;
    for(let j=0;j<line.length;j++){
      const a=line[j],b=line[(j+1)%line.length];
      k.quad(k.at(f,...a,z+.035),k.at(f,...b,z+.035),k.at(f,...b,back),k.at(f,...a,back),dress);
    }
    face(k,f,k.outline(o.x,o.y,o.w,o.h,o.shape??'pointed',type==='rose'?.23:.095),z+.035,dress,[line]);
    face(k,f,line,back,type==='rose'?'paint:#454f50':type==='door'?wood:type==='blind'?'ashlar:#a1957e':type==='louvre'?'paint:#313735':glass);
    const inner=k.outline(o.x+.046,o.y+.046,o.w-.092,o.h-.092,o.shape??'pointed');
    face(k,f,line,back+.023,sash,[inner]);
    if(type==='rose'){
      const radius=o.w*.447,cy=o.y+radius+.18;
      for(const rad of [radius,radius*.128])face(k,f,circle(mid,cy,rad),back+.096,dress,[circle(mid,cy,rad-(rad===radius?.145:.093))]);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,uv=(r:number):V2=>[mid+r*Math.cos(a),cy+r*Math.sin(a)];
        rod(k,f,uv(radius*.13),uv(radius-.072),back+.11,.13,dress);
        const end=uv(radius*.88);
        for(const sign of [-1,1])rod(k,f,uv(radius*.66),[end[0]-.26*sign*Math.sin(a),end[1]+.26*sign*Math.cos(a)],back+.112,.073,dress);
      }
    }else if(type==='door'){
      const spring=o.y+o.h-.8*o.w;
      face(k,f,k.outline(o.x+.06,spring,o.w-.12,o.h+o.y-spring-.07,'pointed'),back+.033,'glass:#333d41');
      rod(k,f,[o.x,spring],[o.x+o.w,spring],back+.077,.085,sash);
      rod(k,f,[mid,o.y],[mid,spring],back+.085,.043,'paint:#352e26');
      for(let j=1;j<10;j++)rod(k,f,[o.x+o.w*j/10,o.y+.06],[o.x+o.w*j/10,spring-.05],back+.046,.013,'paint:#40382d');
      for(const x of [mid-.18,mid+.18])k.boxF(f,x,o.y+1.02,.038,.24,back+.09,back+.14,sash);
    }else if(type==='louvre'){
      for(let y=o.y+.16;y<o.y+o.h-.8*o.w;y+=.23)
        k.boxF(f,o.x+.04,y,o.w-.08,.078,back+.04,back+.18,'paint:#454c49');
    }else if(type==='pane'){
      const h=o.y+o.h-(o.shape==='segmental'?.15:.80)*o.w;
      for(const t of [.42,.78])rod(k,f,[o.x+.04,o.y+(h-o.y)*t],[o.x+o.w-.04,o.y+(h-o.y)*t],back+.054,.051,sash);
      if(o.w>1.26)rod(k,f,[mid,o.y+.05],[mid,h],back+.068,.057,sash);
    }
    if(type!=='door')k.boxF(f,o.x-.075,o.y-.10,o.w+.15,.096,z+.043,z+.16,ledge);
  });
}
function pier(k:Kit,f:Frame,x:number,h:number,z:number,width=.67){
  for(const [low,top,proj] of [[.04,h*.38,.57],[h*.38+.14,h*.72,.40],[h*.72+.14,h,.24]]){
    k.boxF(f,x-width/2,low,width,top-low,z+.02,z+proj,buff);
    k.boxF(f,x-width/2-.036,top,width+.072,.138,z+.026,z+proj+.055,ledge);
  }
}
function portal(k:Kit,f:Frame,w:number,z:number,rise:number,peak:number){
  const doorWidth=w*.55;
  windows(k,f,[[0,.025],[w,.025],[w,peak-3.3],[w/2,peak],[0,peak-3.3]],z,[
    {x:(w-doorWidth)/2,y:rise,w:doorWidth,h:5.32,depth:.54,kind:'door'},
    {x:w*.42,y:7.20,w:w*.16,h:2.59,depth:.21}]);
  const door=k.outline((w-doorWidth)/2,rise,doorWidth,5.32,'pointed',.20);
  face(k,f,k.outline((w-doorWidth)/2,rise,doorWidth,5.32,'pointed',.34),z+.07,dress,[door]);
  for(const x of [.30,w-.30])pier(k,f,x,peak-3.12,z);
  k.boxF(f,.37,.035,w-.74,rise-.035,z+.18,z+.82,ledge);
  for(let j=0;j<6;j++) k.boxF(f,.38,.03,w-.76,(6-j)*rise/6-.029,z+.83+j*.29,z+1.105+j*.29,ledge);
  for(const x of [.55,w-.55]){
    const points=Array.from({length:4},(_,j)=>({z:z+.74+j*.57,y:rise*(1-j/3)}));
    for(const a of points)k.boxF(f,x-.025,a.y+.06,.05,.89,a.z-.025,a.z+.026,sash);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      k.quad(k.at(f,x,a.y+.90,a.z),k.at(f,x,b.y+.90,b.z),k.at(f,x,b.y+.956,b.z),k.at(f,x,a.y+.956,a.z),sash);
    }
  }
}
function nave(k:Kit){
  const f=cross(k,-1.43,0,11.64,true);
  const holes:Hole[]=[{x:4.78,y:12.80,w:6.0,h:6.61,depth:.39,kind:'rose'}];
  for(let i=0;i<4;i++)holes.push({x:5.14+i*1.46,y:7.98,w:.83,h:4.27,depth:.24,kind:'blind'});
  for(const x of [3.91,5.09,8.71,9.89])holes.push({x,y:3.28,w:.72,h:1.59,depth:.23});
  holes.push({x:6.26,y:.81,w:1.91,h:4.19,depth:.58,kind:'door'});
  windows(k,f,[[3.54,.03],[12.42,.03],[12.42,18.22],[8.02,23.86],[3.54,17.9]],.81,holes);
  const shoulder=cross(k,-.18,-.85,3.56,true);
  windows(k,shoulder,[[0,.03],[shoulder.len,.03],[shoulder.len,17.88],[0,12.48]],.36,[
    {x:1.16,y:5.37,w:1.09,h:5.04,depth:.27}]);
  const cheek=side(k,3.54,-2.24,-.53,true);
  face(k,cheek,rect(0,cheek.len,.03,17.88),.015,buff);
  pier(k,shoulder,.32,12.65,.36);
  for(const x of [3.77,11.30])pier(k,f,x,15.19,.81,.76);
  for(const y of [2.62,6.79,7.74])k.boxF(f,3.66,y,7.67,.15,.845,1.05,dress);
  k.boxF(f,6.00,.035,2.45,.78,.83,1.48,ledge);
  for(let i=0;i<5;i++)k.boxF(f,5.94,.03,2.57,(5-i)*.152,1.50+i*.30,1.79+i*.30,ledge);
  rod(k,f,[3.48,17.87],[8.02,23.99],.88,.18,dress);
  rod(k,f,[8.02,23.99],[12.47,18.16],.88,.18,dress);
  for(const [x,y] of [[6.93,20.04],[7.75,20.20],[8.57,20.04]])
    face(k,f,k.outline(x,y,.32,x===7.75?1.39:.9,'pointed'),.86,'paint:#666657');
  k.boxF(f,7.95,23.62,.105,.94,.806,.94,sash);k.boxF(f,7.72,24.13,.56,.082,.815,.95,sash);
  const center=site(8,23.65),r={cx:center[0],cz:center[1],w:50.05,d:16.40,rot:Math.atan2(nz,nx)};
  k.gable(r,12.90,23.43,slate,undefined,.22);
  const rear=cross(k,48.39,-.20,16.23,false);
  face(k,rear,[[0,12.48],[16.43,12.48],[8.2,23.44]],.08,buff);
  for(const x of [.29,16.08])pier(k,rear,x,12.43,.16,.60);
}
function sideRun(k:Kit,f:Frame,z:number,bays:number[],buttresses:number[],basements:number[],door?:[number,number]){
  const holes:Hole[]=[];
  for(const x of bays)for(const offset of [-1.32,.27])holes.push({x:x+offset,y:5.382,w:1.05,h:4.865,depth:.29});
  for(const x of basements)holes.push({x:x-.83,y:.22,w:1.66,h:2.08,shape:'segmental',depth:.32});
  if(door)holes.push({x:door[0],y:.20,w:door[1],h:2.23,shape:'segmental',depth:.30,kind:'door'});
  windows(k,f,rect(0,f.len,.03,12.82),z,holes);
  for(const x of buttresses)pier(k,f,x,11.35,z);
  k.boxF(f,0,12.70,f.len,.19,z+.045,z+.29,ledge);
}
function dormer(k:Kit,f:Frame,x:number,z:number){
  const b=14.03,w=1.28;
  windows(k,f,[[x-w/2,b],[x+w/2,b],[x+w/2,b+1.0],[x,b+1.83],[x-w/2,b+1]],z,[{x:x-.34,y:b+.10,w:.68,h:1.06,depth:.13}],slate);
  for(const sign of [-1,1]){
    const l=k.at(f,x+sign*.77,b+.92,z+.10),h=k.at(f,x,b+1.94,z+.10);
    k.quad(l,h,h.clone().addScaledVector(f.n,-1.68),l.clone().addScaledVector(f.n,-1.68),slate,up);
  }
}
function sides(k:Kit){
  const west=side(k,0,-1.52,48.36,true),south=side(k,16.32,4.03,16.93,false),north=side(k,16.19,37.96,48.1,false);
  const stations=[11.14,17.395,23.65,29.905,36.16,42.415];
  sideRun(k,west,.85,stations,[.34,8.06,14.32,20.56,26.81,33.06,39.31,45.56,49.53],stations.filter(x=>x!==23.65).concat(47.25),[22.79,1.63]);
  // Near the street, the gabled porch is south of the separate stone outbuilding in the 2017 oblique.
  const porch=side(k,-.85,.17,6.06,true);
  portal(k,porch,porch.len,1.06,.90,16.55);
  const peak=k.at(porch,porch.len/2,16.66,1.22);
  for(const x of [-.14,porch.len+.14]){
    const eave=k.at(porch,x,13.16,1.22);
    k.quad(eave,peak,peak.clone().addScaledVector(porch.n,-4.42),eave.clone().addScaledVector(porch.n,-4.42),slate,up);
  }
  for(const end of [0,porch.len])k.quad(k.at(porch,end,0,.006),k.at(porch,end,0,1.06),k.at(porch,end,13.25,1.06),k.at(porch,end,13.25,.006),buff);
  k.quad(k.at(west,22.48,2.79,.87),k.at(west,24.72,2.79,.87),
    k.at(west,24.72,2.62,2.24),k.at(west,22.48,2.62,2.24),slate,up);
  for(const x of [22.54,24.63])k.boxF(west,x,.045,.055,2.57,2.13,2.19,sash);
  for(const x of [11,20,29.6,39.1])dormer(k,west,x,-1.35);
  sideRun(k,south,.75,[3.10,9.11],[.35,6.16,12.48],[3.10,9.11]);
  sideRun(k,north,.81,[3.01],[.35,6.32,9.81],[3.01,8.09]);
  dormer(k,south,5.86,-1.34);dormer(k,north,4.34,-1.34);
  const off=side(k,19.94,34.08,38.04,false);
  sideRun(k,off,.61,[1.92],[.21,3.76],[1.92]);
  const joint=cross(k,28.72,19.95,27.88,false);
  face(k,joint,[[0,12.55],[7.93,12.55],[4.10,15.35]],.24,buff);
  const c=site(23.91,22.76);
  k.gable({cx:c[0],cz:c[1],w:11.86,d:8.08,rot:Math.atan2(nz,nx)},12.67,15.40,slate,undefined,.12);
}
function tower(k:Kit){
  const left=11.54,right=17.35,front=-1.74,back=4.39;
  const frames=[cross(k,front,left,right,true),side(k,right,front,back,false),cross(k,back,left,right,false),side(k,left,front,back,true)];
  for(const [i,f] of frames.entries()){
    const holes:Hole[]=[];
    for(const dx of [-1.99,.13])holes.push({x:f.len/2+dx,y:16.40,w:1.84,h:6.54,depth:.49,kind:'louvre'});
    for(let j=0;j<3;j++)holes.push({x:f.len/2-1.65+j*1.24,y:11.91,w:.81,h:2.72,depth:.25,kind:'blind'});
    if(i===0)holes.push({x:f.len/2-.49,y:4.38,w:.98,h:3.44,depth:.25});
    if(i===1)holes.push({x:f.len/2-1.42,y:.60,w:2.84,h:4.84,depth:.53,kind:'door'});
    windows(k,f,rect(-.83,f.len+.83,.04,25.10),.83,holes);
    for(const x of [-.01,f.len+.01])pier(k,f,x,23.84,.83,.6);
    for(const y of [10.95,15.23,23.60,24.89])k.boxF(f,-.84,y,f.len+1.68,.18,.87,1.05,dress);
  }
  const entry=frames[1],w=4.53,a=(entry.len-w)/2;
  const outline=[[a,0],[a+w,0],[a+w,5.14],[a+w/2,7.87],[a,5.14]] as V2[];
  windows(k,entry,outline,1.63,[{x:entry.len/2-1.32,y:.58,w:2.64,h:4.64,depth:.55,kind:'door'}]);
  for(const x of [a,a+w])k.quad(k.at(entry,x,.03,.87),k.at(entry,x,.03,1.63),k.at(entry,x,5.14,1.63),k.at(entry,x,5.14,.87),buff);
  for(let j=0;j<4;j++)k.boxF(entry,a+.46,.025,w-.92,(4-j)*.14,1.68+j*.30,1.96+j*.30,ledge);
  const cx=(left+right)/2,cn=(front+back)/2;
  const point=(r:number,h:number,a:number)=>{const [x,z]=site(cx+r*Math.cos(a),cn+r*Math.sin(a));return new Vector3(x,h,z)};
  const tiers=[[25.12,5.12],[26.38,4.26],[28.31,3.32],[31.48,2.37],[38.10,1.48],[38.58,1.35],[44.85,.17]];
  for(let j=1;j<tiers.length;j++)for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,b=a+Math.PI/4;
    const [lo,r]=tiers[j-1],[hi,r2]=tiers[j];
    k.quad(point(r,lo,a),point(r,lo,b),point(r2,hi,b),point(r2,hi,a),i%3?copper:copperShade,point(1,0,(a+b)/2).sub(point(0,0,0)));
  }
  for(const f of frames){
    const x=f.len/2;
    windows(k,f,[[x-.85,25.37],[x+.85,25.37],[x+.74,28.04],[x,29.43],[x-.74,28.04 ]],1.96,[{x:x-.34,y:25.75,w:.68,h:1.94,depth:.19,kind:'louvre'}],dress);
    const tip=k.at(f,x,29.52,2.02);
    for(const sign of [-1,1]){
      const a=k.at(f,x+sign*.83,28.01,2.02);
      k.quad(a,tip,tip.clone().addScaledVector(f.n,-1.83),a.clone().addScaledVector(f.n,-1.83),copper,up);
      k.quad(k.at(f,x+sign*.83,25.42,1.96),k.at(f,x+sign*.83,25.42,.26),k.at(f,x+sign*.83,28.00,.26),k.at(f,x+sign*.83,28.00,1.96),dress);
    }
    const vent=k.at(f,x,38.14,0);
    const radial=vent.clone().sub(point(0,38.14,0)).dot(f.n);
    face(k,f,rect(x-.27,x+.27,38.02,38.66),1.43-radial,'paint:#4d5554');
  }
  const [x,z]=site(cx,cn);
  k.box({cx:x,cz:z,w:.13,d:.14},44.82,46.14,metalCross,metalCross);
  k.box({cx:x,cz:z,w:1.14,d:.15,rot:Math.atan2(nx,-nz)},45.55,45.69,metalCross,metalCross);
}
const metalCross='metal:#414544';

const model:BuildingModel={name:"St. Basil's Church",overlay:true,facades:[
  {
    "label": "St. Joseph · principal gable and recessed entry",
    "a": [
      1477.2675,
      806.0933
    ],
    "b": [
      1488.5274,
      809.0437
    ],
    "photos": 4
  },
  {
    "label": "St. Joseph · bell tower and copper spire",
    "a": [
      1488.3521,
      809.3183
    ],
    "b": [
      1493.9723,
      810.791
    ],
    "photos": 7
  },
  {
    "label": "Drive · east tower entrance",
    "a": [
      1493.9723,
      810.791
    ],
    "b": [
      1495.5261,
      804.8612
    ],
    "photos": 3
  },
  {
    "label": "West nave · south bay run",
    "a": [
      1479.4043,
      797.9386
    ],
    "b": [
      1483.4853,
      782.3644
    ],
    "photos": 4
  },
  {
    "label": "West entrance · gabled stone portal",
    "a": [
      1476.8508,
      804.3301
    ],
    "b": [
      1478.3438,
      798.6325
    ],
    "photos": 3
  },
  {
    "label": "West nave · northern lancets",
    "a": [
      1483.4853,
      782.3644
    ],
    "b": [
      1489.8804,
      757.9584
    ],
    "photos": 3
  },
  {
    "label": "North gable · upper edge and buttress",
    "a": [
      1489.8804,
      757.9584
    ],
    "b": [
      1505.4419,
      762.5218
    ],
    "photos": 3
  },
  {
    "label": "East court · north nave and choir return",
    "a": [
      1505.4419,
      762.5218
    ],
    "b": [
      1502.6951,
      771.8606
    ],
    "photos": 4
  },
  {
    "label": "East drive · south nave lancets",
    "a": [
      1497.5233,
      793.1758
    ],
    "b": [
      1494.1283,
      804.712
    ],
    "photos": 4
  },
  {
    "label": "Odette junction · church roof only",
    "a": [
      1504.2438,
      781.8493
    ],
    "b": [
      1511.9053,
      784.0533
    ],
    "photos": 4
  }
],
 views:[
  {
    "label": "St. Joseph southwest · principal front",
    "cam": [
      1459.7864,
      1.65,
      825.4649
    ],
    "look": [
      1473.5921,
      11.7905,
      811.6601
    ],
    "fov": 47.499,
    "ref": "https://www.acotoronto.ca/images/buildings/Large/x4I0oAeaio.jpg",
    "imageSize": [
      695,
      1000
    ]
  },
  {
    "label": "St. Joseph southeast · tower and side porch",
    "cam": [
      1520.3948,
      1.64,
      862.435
    ],
    "look": [
      1511.1334,
      8.492,
      843.6926
    ],
    "fov": 26.605,
    "ref": "https://www.acotoronto.ca/images/buildings/Large/StBasilsChurch2.jpg",
    "imageSize": [
      590,
      1000
    ]
  },
  {
    "label": "Drive · east tower entrance",
    "cam": [
      1513.9622,
      1.7,
      819.9159
    ],
    "look": [
      1509.1683,
      15.7421,
      803.6728
    ],
    "fov": 105.43,
    "ref": "https://live.staticflickr.com/4470/36833109044_09472ae45f_b.jpg",
    "imageSize": [
      1000,
      663
    ]
  },
  {
    "label": "West entrance · stone stair and timber door",
    "cam": [
      1461.6314,
      1.65,
      805.2732
    ],
    "look": [
      1479.8212,
      8.111,
      794.7192
    ],
    "fov": 78.308,
    "ref": "https://live.staticflickr.com/4487/36833102144_3797b84477_b.jpg",
    "imageSize": [
      1000,
      663
    ]
  },
  {
    "label": "Scollard path · north nave looking south",
    "cam": [
      1480.0199,
      1.67,
      754.1651
    ],
    "look": [
      1488.1155,
      10.4445,
      772.644
    ],
    "fov": 93.455,
    "ref": "https://live.staticflickr.com/4508/37543078431_0a66225f6a_b.jpg",
    "imageSize": [
      1000,
      665
    ]
  },
  {
    "label": "Archive · garden and west window run",
    "cam": [
      1460.468,
      1.65,
      788.0146
    ],
    "look": [
      1473.997,
      3.2469,
      770.7398
    ],
    "fov": 56.199,
    "ref": "https://stmikes.utoronto.ca/wp-content/uploads/2024/07/10-PA5-12-8-USMC-Archives.jpg",
    "imageSize": [
      800,
      533
    ]
  },
  {
    "label": "Northeast lawn · rear gable edge and junction",
    "cam": [
      1557.7642,
      1.7,
      775.0535
    ],
    "look": [
      1538.0888,
      7.1347,
      783.2598
    ],
    "fov": 86.666,
    "ref": "https://live.staticflickr.com/4500/36833112754_c2bbf1128f_b.jpg",
    "imageSize": [
      1000,
      665
    ]
  },
  {
    "label": "Bay high reverse · roof and eastern bays",
    "cam": [
      1575.4376,
      22.5,
      810.1804
    ],
    "look": [
      1553.6753,
      24.3794,
      807.5589
    ],
    "fov": 95.266,
    "ref": "https://live.staticflickr.com/65535/52830144415_f5c9a8f919_b.jpg",
    "imageSize": [
      1000,
      667
    ]
  },
  {
    "label": "Southwest close · pointed rose and side entry",
    "cam": [
      1455.5663,
      1.66,
      829.7347
    ],
    "look": [
      1470.8066,
      11.5495,
      817.3279
    ],
    "fov": 40.309,
    "ref": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/St._Basil%27s_Church%2C_Toronto%2C_west_side.JPG/960px-St._Basil%27s_Church%2C_Toronto%2C_west_side.JPG",
    "imageSize": [
      750,
      1000
    ]
  }
],
 build(k){nave(k);sides(k);tower(k);}
};
export default model;
