import {Vector3} from 'three';
import type {Frame, Kit, V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const brick='longBrick:#bb715b,#c19981', stone='ashlar:#d0baa0', slate='slate:#9fa29b';
const timber='paint:#b48a54', sash='paint:#7a6b55', pane='paint:#819293', copper='copper:#9a7562';
type Bay={t:number;y:number;w:number;h:number;type:'window'|'door'|'cloister'|'lantern'};
const bay=(t:number,y:number,w:number,h:number,type:Bay['type']='window'):Bay=>({t,y,w,h,type});
const repeat=(n:number,f:Frame,y:number,w:number,h:number)=>Array.from({length:n},(_,i)=>bay((i+.5)*f.len/n-w/2,y,w,h));
function panel(k:Kit,f:Frame,height:number,bays:Bay[],mat=brick){
  const points=(p:V2[],depth:number)=>p.map(([t,y])=>k.at(f,t,y,depth));
  const outline=(b:Bay)=>k.outline(b.t,b.y,b.w,b.h,b.type==='door'?'segmental':'rect');
  k.face(points([[0,.025],[f.len,.025],[f.len,height],[0,height]],0),mat,f.n,bays.map(b=>points(outline(b),0)));
  for(const b of bays){
    const door=b.type==='door', modern=b.type!=='window', depth=door?.47:modern?.24:.20;
    const shape=outline(b),front=points(shape,0),back=points(shape,-depth);
    for(let i=0;i<front.length;i++){const j=(i+1)%front.length;
      const inward=f.u.clone().multiplyScalar(b.t+b.w/2-(shape[i][0]+shape[j][0])/2);inward.y=b.y+b.h/2-(shape[i][1]+shape[j][1])/2;
      k.quad(front[i],front[j],back[j],back[i],modern?timber:brick,inward);
    }
    const lantern=b.type==='lantern';
    k.face(back,door?'paint:#6b5339':lantern?'litSurface:#b09365':pane,f.n);
    if(lantern){
      k.face(points(k.outline(b.t+.07,b.y+b.h*.71,b.w-.14,b.h*.27),-depth+.012),'paint:#7b8d93',f.n);
      k.boxF(f,b.t+.055,b.y+b.h*.34,b.w-.11,.14,-depth+.014,-.15,'paint:#d1b491');
    }
    if(!door)k.face(points(k.outline(b.t+.09,b.y+.11,b.w-.18,b.h-.21),-depth+.025),'clearGlass:#abc1b9',f.n);
    const frame=modern?timber:sash, bars=door?4:b.type==='lantern'?1:b.w>2.15?3:2;
    for(let i=1;i<bars;i++)k.boxF(f,b.t+i*b.w/bars-.037,b.y+.04,.074,b.h-(door?.37:.07),-depth+.016,-depth+.09,frame);
    for(const level of door?[.32,.63,.83]:[.52]){
      k.boxF(f,b.t+.025,b.y+b.h*level,b.w-.05,.063,-depth+.019,-depth+.11,frame);
    }
    if(modern){
      for(const t of [b.t+.014,b.t+b.w-.09])k.boxF(f,t,b.y,.076,b.h*(door?.83:1),-depth+.016,-.045,frame);
    }
    k.boxF(f,b.t-.07,b.y-.10,b.w+.14,.096,-.02,.128,door?stone:modern?timber:stone);
  }
}
function steppedGable(k:Kit,f:Frame,t:number,width:number,eave:number,ridge:number,depth:number){
  // Stepped shoulders frame a shallow triangular top, with a dark coping and pitched roof behind it.
  const L=t-width/2,R=t+width/2,step=.29,shoulder=eave+.48;
  const rim:V2[]=[[L,eave-.91],[L,shoulder],[L+step,shoulder],[L+step,shoulder+.28],[L+step*2,shoulder+.28],[t,ridge],[R-step*2,shoulder+.28],[R-step,shoulder+.28],[R-step,shoulder],[R,shoulder],[R,eave-.91]];
  k.face(rim.map(([x,y])=>k.at(f,x,y,.18)),brick,f.n);
  for(let i=1;i<rim.length;i++){
    const [x,y]=rim[i-1],[xx,yy]=rim[i];
    k.quad(k.at(f,x,y,.24),k.at(f,xx,yy,.24),k.at(f,xx,yy,-.20),k.at(f,x,y,-.20),stone);
  }
  for(const sign of [-1,1]){const edge=t+sign*(width/2-.24);
    k.quad(k.at(f,edge,shoulder-.05,-.24),k.at(f,t,ridge-.13,-.24),k.at(f,t,ridge-.13,-depth),k.at(f,edge,shoulder-.05,-depth),slate,new Vector3(0,1,0));
  }
}
function library(k:Kit){
  const wall=k.edge(881.36,730.18,881.99,784.67,[-1,0]),n=13,pitch=wall.len/n;
  const bays:Bay[]=[];
  for(let i=0;i<n;i++)for(const [y,h] of [[4.60,1.57],[7.01,1.67]]){
    const wide=[1,6,11].includes(i),w=wide?2.58:2.40;
    const left=(i+.5)*pitch-w/2;
    if(wide)bays.push(bay(left,y,w,y>6?2.42:h));
    else for(const offset of [0,1.38])bays.push(bay(left+offset,y,1.02,h));
  }
  panel(k,wall,9.89,bays);
  for(const i of [1,6,11]){const mid=(i+.5)*pitch;steppedGable(k,wall,mid,5.48,10.27,12.39,4.8);
    for(const x of [mid-2.70,mid+2.48])k.boxF(wall,x,3.85,.21,5.61,.018,.223,brick);
    k.boxF(wall,mid-1.41,6.86,2.82,.14,-.01,.26,stone);
    for(const x of [mid-1.40,mid+1.26])k.boxF(wall,x,7.00,.14,2.44,-.01,.17,stone);
  }
  const low=k.edge(878.8,730.18,879.94,784.67,[-1,0]);
  const doors=Array.from({length:n},(_,i)=>bay((i+.5)*low.len/n-1.41,.18,2.82,i===6?2.94:2.83,i===6?'door':'cloister'));
  panel(k,low,3.82,doors);
  k.boxF(low,-.02,3.56,low.len+.04,.28,-.13,.18,copper);
  k.boxF(low,-.02,3.86,low.len+.04,.13,-2.99,.16,'flat:#797469');
  for(const [z,x,end] of [[730.18,878.8,881.36],[784.67,879.94,881.99]]){
    const endWall=k.edge(x,z,end,z,[0,z<750?-1:1]);
    panel(k,endWall,3.85,[]);
  }
  const mid=low.len*.5;
  k.boxF(low,mid-1.60,3.09,3.20,.15,-.07,.56,stone);
  for(let i=0;i<3;i++)k.boxF(low,mid-1.78,.023,3.56,.15-i*.042,.11+i*.27,.37+i*.27,stone);
  // The garden pool aligns with the library doors in four independent views.
  k.box({cx:862.4,cz:757.42,w:20.8,d:3.94},.065,.145,'concrete:#ab9f87','concrete:#ab9f87');
  k.box({cx:862.4,cz:757.42,w:20.52,d:3.66},.150,.178,'glass:#526c68','glass:#3d6464');
}
function lantern(k:Kit,f:Frame,entry:boolean){
  const count=Math.max(3,Math.round(f.len/1.44)), pitch=f.len/count;
  const glazing=Array.from({length:count},(_,i)=>bay(i*pitch+.092,1.08,pitch-.184,4.76,'lantern'));
  if(entry)glazing[count-1]=bay((count-1)*pitch+.08,.17,pitch-.17,2.83,'door');
  panel(k,f,7.45,glazing,copper);
  if(entry)k.boxF(f,f.len-pitch-.19,3.05,pitch+.33,.17,-.10,1.01,copper);
  k.boxF(f,.006,.058,f.len-.012,.90,.012,.095,'ashlar:#635c54');
  for(let i=0;i<=count;i++)k.boxF(f,Math.min(i*pitch,f.len-.07),.98,.069,6.98,-.03,.254,'paint:#594f46');
}
const model:BuildingModel={
  name:'Devonshire House',
  facades:[
    {label: 'Hoskin Street historic south wing', a:[845.66,798.39], b:[888.34,797.86], photos:1},
    {label: 'South House west lantern', a:[838.01,797.14], b:[837.85,786.32], photos:1},
    {label: 'Graham Library garden arcade and central entrance', a:[878.8,730.18], b:[879.94,784.67], photos:1},
    {label: 'South House garden connector at library joint', a:[870.2,784.8], b:[879.94,784.67], photos:1},
    {label: 'North House upper masonry and roof', a:[844.65,718.5], b:[887.52,717.96], photos:1},
    {label: 'East House Trinity-side upper roof and shoulders', a:[891.51,736.46], b:[892.14,779.18], photos:1}
  ],
  views:[
    {label:'Hoskin and Trinity chapel, south aerial', ref:"https://i.ytimg.com/vi/mzNqlKsvr4E/hq1.jpg", imageSize:[480,360], cam:[912,69,914], look:[908,3,765], fov:45},
    {label:'Payne, South House west lantern', ref:"https://thomaspaynearc.com/wp-content/uploads/Munk-1-Cropped.jpg", imageSize:[1811,1304], cam:[825,1.58,778.3], look:[838.8,4.65,791.5], fov:60},
    {label:'Payne, Graham Library across the pool', ref:"https://thomaspaynearc.com/wp-content/uploads/Munk-2.jpg", imageSize:[2200,1565], cam:[844.9,1.62,756.12], look:[879.5,5,756.12], fov:52},
    {label:'Munk School, southern garden junction', ref:"https://munkschool.utoronto.ca/sites/default/files/styles/landscape_3_2_600/public/assets/media/images/2022-04/Devonshire-exterior-w-reflecting-pool-3500x2333.jpg.jpg?itok=hpAUltDH", imageSize:[600,400], cam:[852.1,1.55,744.8], look:[878.95,4.7,768.2], fov:67},
    {label:'Trinity drone, north wing above Larkin', ref:"https://i.ytimg.com/vi/mzNqlKsvr4E/hq2.jpg", imageSize:[480,360], cam:[905,63,648], look:[907,4,760], fov:49},
    {label:'Trinity drone, eastern roofs', ref:"https://i.ytimg.com/vi/mzNqlKsvr4E/hq3.jpg", imageSize:[480,360], cam:[997,70,684], look:[911,4,755], fov:53},
    {label:'Winter courtyard, stu_spivack', ref:"https://upload.wikimedia.org/wikipedia/commons/3/34/Munkcentre.jpg", imageSize:[3008,2000], cam:[841.6,1.68,757.52], look:[879.5,5.37,756.35], fov:60},
    {label:'Paradiso, Graham Library entrance', ref:"https://upload.wikimedia.org/wikipedia/commons/8/81/JohnW.GrahamLibrary%2CTrinityCollege1.JPG", imageSize:[1600,1200], cam:[861.91,1.58,751.62], look:[879.53,4.59,755.8], fov:67}
  ],
  build(k,{parts}){
    const ring=parts.find(p=>p.h===11.27 && p.r[0][0]===837.27)?.r[0];
    if(!ring)throw Error('Devonshire City 749 envelope is missing');
    const poly:V2[]=Array.from({length:ring.length/2},(_,i)=>[ring[2*i],ring[2*i+1]]);
    // City ring edges follow the three linked wings anticlockwise around the open garden.
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],f=k.edge(...a,...b);
      if(i>=27 && i<=31)continue;
      if(i===23 || i===22 || i===24){lantern(k,f,i===24);continue;}
      const northLow=i===0||i===1||i>=39;
      const openings:Bay[]=[];
      if(i===20 || i===2 || i===11){
        const n=Math.round(f.len/4.1);
        for(const [y,h] of [[4.44,1.68],[7.15,1.81]])openings.push(...repeat(n,f,y,2.22,h));
        if(i===20)openings.push(...repeat(n,f,1.06,2.10,1.91));
      }
      if(i===26){
        for(let t=f.len-9.2;t<f.len-1.5;t+=2.87)openings.push(bay(t,.19,2.14,2.93,'cloister'));
        openings.push(bay(.81,1.01,1.67,1.94),bay(.72,4.55,2.04,1.72),bay(.72,7.08,2.04,1.90));
      }
      if([32,34,36,38].includes(i)){
        const n=Math.max(1,Math.round(f.len/3.80));
        openings.push(...repeat(n,f,4.53,2.10,1.60),...repeat(n,f,7.10,2.14,1.81));
        if(i===32)openings.push(...repeat(2,f,.22,2.48,2.85).map(b=>({...b,type:'cloister' as const})));
      }
      panel(k,f,northLow?6.91:9.79,openings);
      if(i===34)steppedGable(k,f,f.len/2,5.27,9.85,12.22,4.8);
      if([20,2].includes(i))for(const pct of [.14,.51,.86])steppedGable(k,f,f.len*pct,5.40,9.84,12.30,4.8);
      if(i===20 || i===2 || i===11)k.boxF(f,.035,9.51,f.len-.07,.16,-.02,.21,'paint:#4a4540');
      if(i===25){k.boxF(f,.01,3.13,f.len-.02,.23,-.14,1.02,copper);}
    }
    library(k);
    const northRoof={cx:866.17,cz:724.39,w:42.94,d:12.44,rot:-.0127};
    const southRoof={cx:866.74,cz:791.62,w:42.77,d:13.12,rot:-.0125};
    k.hip(northRoof,9.82,12.09,slate,.13);
    k.hip(southRoof,9.82,12.24,slate,.13);
    k.hip({cx:885.64,cz:757.64,w:55.97,d:10.34,rot:Math.PI/2-.0115},9.91,12.58,slate,.12);
    k.box({cx:841.05,cz:723.96,w:7.44,d:10.61},6.94,7.08,'paint:#736858',slate);
    k.box({cx:841.77,cz:791.67,w:7.42,d:10.52},7.47,7.58,copper,'flat:#756d60');
    for(const [x,z] of [[854,723.7],[874.7,723.4],[855.6,791.25],[876.5,791.11],[886.23,746.1],[886.49,770.9]])
      k.chimney(x,z,.84,1.40,10.94,13.51,brick,stone);
  }
};
export default model;
