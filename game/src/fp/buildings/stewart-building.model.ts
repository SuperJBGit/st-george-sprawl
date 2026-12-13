import {Vector3} from 'three';
import type {Kit,Frame,V2,Shape} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
import {facadeInscription} from '../kit/facadeInscription';

const masonry='brick:#c9af92,#ccb49a', buff='brick:#cbb58d,#d1c2a8', stone='ashlar:#d7c6ac';
const copper='copper:#658579',iron='paint:#6f6b60',glass='paint:#60727a',board='paint:#aa9077';
type Opening={x:number,y:number,w:number,h:number,kind:'sash'|'round'|'blind'|'portal'|'loggia'|'board'};
type Kind=Opening['kind'];
const opening=(x:number,y:number,w:number,h:number,kind:Kind='sash'):Opening=>({x,y,w,h,kind});
const row=(n:number,start:number,end:number,y:number,w:number,h:number,kind:Kind='sash')=>
  Array.from({length:n},(_,i)=>opening(start+(i+.5)*(end-start)/n,y,w,h,kind));
const rect=(x:number,xx:number,z:number,zz:number)=>({cx:(x+xx)/2,cz:(z+zz)/2,w:xx-x,d:zz-z});
const arc=(o:Opening):Shape=>['round','blind','portal'].includes(o.kind)?'round':'rect';
function panel(k:Kit,f:Frame,top:number,holes:Opening[],mat=masonry,peak=top){
  const pts=(p:V2[],d:number)=>p.map(([x,y])=>k.at(f,x,y,d));
  const outline=(o:Opening,grow=0)=>k.outline(o.x-o.w/2,o.y,o.w,o.h,arc(o),grow);
  const rim:V2[]=[[0,.026],[f.len,.026],[f.len,top]];
  if(peak>top)rim.push([f.len/2,peak]);rim.push([0,top]);
  k.face(pts(rim,0),mat,f.n,holes.map(o=>pts(outline(o),0)));
  for(const o of holes){
    const portal=o.kind==='portal',loggia=o.kind==='loggia',blind=o.kind==='blind',blocked=o.kind==='board';
    const depth=portal?1.11:loggia?.84:blind?.11:.25;
    const loop=outline(o),back=pts(loop,-depth),front=pts(loop,0);
    const x=o.x-o.w/2,w=o.w,y=o.y,h=o.h;
    for(let i=0;i<loop.length;i++){
      const j=(i+1)%loop.length,n=f.u.clone().multiplyScalar(o.x-(loop[i][0]+loop[j][0])/2);
      n.y=y+h/2-(loop[i][1]+loop[j][1])/2;
      k.quad(front[i],front[j],back[j],back[i],portal||loggia?stone:mat,n);
    }
    k.face(back,portal?'paint:#4b4840':loggia?'paint:#474842':blind?mat:blocked?board:glass,f.n);
    if(portal || arc(o)==='round'){
      const width=portal?.36:.115;
      k.face(pts(outline(o,width),.105),portal?stone:mat,f.n,[pts(loop,.105)]);
      if(portal){
        for(const [grow,d] of [[.035,.248],[.205,.194]]){
          const a=outline(o,grow),b=outline(o,grow+.085);
          k.face(pts(b,d),stone,f.n,[pts(a,d)]);
          for(let i=1;i<a.length;i++){
            const j=(i+1)%a.length;
            k.quad(k.at(f,...a[i],d),k.at(f,...a[j],d),k.at(f,...a[j],.09),k.at(f,...a[i],.09),stone);
          }
        }
      }
    }
    if(!blind && !blocked && !portal && !loggia){
      k.boxF(f,x+.06,y+h*.57,w-.12,.071,-depth+.02,-depth+.11,'paint:#514d46');
      if(w>1.2)k.boxF(f,o.x-.039,y+.06,.078,h-(arc(o)==='round'?w*.24:.12),-depth+.016,-depth+.12,'paint:#666156');
    }
    if(portal){
      for(const s of [-1,1]){
        const left=o.x+s*.56-.49;
        k.face(pts(k.outline(left,y+.035,.98,2.31),-depth+.03),'paint:#575349',f.n);
        k.boxF(f,left+.13,y+.89,.72,.061,-depth+.04,-depth+.13,iron);
      }
    }
    if(!portal && !loggia)k.boxF(f,x-.08,y-.12,w+.16,.115,-.018,.16,stone);
  }
}
function dormer(k:Kit,f:Frame,t:number,w:number,base:number,peak:number){
  const front={...f,o:k.at(f,t-w/2,0,.19),len:w};
  const y=peak-1.66;
  // A freestanding dormer front stops at its roof sill, leaving the windows below visible.
  const r:V2[]=[[0,base],[w,base],[w,y],[w/2,peak],[0,y]];
  const win=k.outline(.37,base+.15,w-.74,peak-base-.83,'round');
  const pts=(a:V2[],d:number)=>a.map(([x,h])=>k.at(front,x,h,d));
  k.face(pts(r,0),masonry,front.n,[pts(win,0)]);
  const a=pts(win,0),b=pts(win,-.23);
  for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[i],a[j],b[j],b[i],stone);}
  k.face(b,glass,front.n);
  k.boxF(front,w/2-.080,base+.15,.16,peak-base-1.09,-.20,.005,stone);
  k.boxF(front,.39,base+1.37,w-.78,.095,-.20,.015,stone);
  for(const x of [0,w]){
    const low=k.at(front,x,y,.055),hi=k.at(front,w/2,peak+.09,.055);
    const behind=(p:Vector3)=>p.clone().addScaledVector(front.n,-3.25);
    k.quad(low,hi,behind(hi),behind(low),copper,new Vector3(0,1,0));
  }
}
function turret(k:Kit,x:number,z:number,r:number,base:number,apex:number,start:number,span:number){
  // Windowed facets on the exposed arc. The back of each turret intersects the main roof.
  const n=12;
  for(let i=0;i<n;i++){
    const a=start+i*span/n,b=start+(i+1)*span/n;
    const p:V2=[x+r*Math.cos(a),z+r*Math.sin(a)],q:V2=[x+r*Math.cos(b),z+r*Math.sin(b)];
    const f=k.edge(...p,...q,[Math.cos((a+b)/2),Math.sin((a+b)/2)]);
    const windows:Opening[]=[];
    if(i%2===0)for(const [y,h] of [[1.26,2.89],[5.39,2.65],[9.45,2.65],[13.54,2.61],[17.67,2.38]])windows.push(opening(f.len/2,y,f.len*.64,h));
    panel(k,f,base,windows);
    for(const y of [4.72,8.87,16.91,base-.42])k.boxF(f,0,y,f.len,.17,.025,.173,stone);
  }
  k.cone(x,z,r+.16,base,apex,copper,24);k.finial(x,apex,z,.55,iron);
}
function fireEscape(k:Kit,f:Frame,t:number,width:number,levels:number[]){
  // Stand the steel clear of the projecting stone sills.
  f={...f,o:k.at(f,0,0,.22)};
  for(let j=0;j<levels.length;j++){
    const y=levels[j];
    k.boxF(f,t,y,width,.15,.08,1.20,iron);
    k.boxF(f,t,y+.98,width,.075,1.11,1.19,iron);
    for(let m=0;m<7;m++)k.boxF(f,t+m*width/7,y+.16,.043,.82,1.11,1.18,iron);
    if(j+1>=levels.length)continue;
    const dy=levels[j+1]-y;
    for(let i=0;i<15;i++){const u=j%2?14-i:i;
      k.boxF(f,t+u*width/15,y+i*dy/15,width/15+.04,.085,.13,1.09,iron);
    }
  }
}
function building(k:Kit){
  const front=k.edge(1038.47,1459.28,1056.12,1459.25,[0,-1]);
  const axis=9.74,ends=[1.40,4.22,15.94];
  const frontWindows:Opening[]=[];
  for(const x of ends)for(const [y,h] of [[1.12,1.86],[4.45,2.24],[8.38,2.31],[12.58,2.32]])frontWindows.push(opening(x,y,1.35,h));
  for(const x of [axis-1.73,axis+1.73])frontWindows.push(opening(x,2.16,3.07,4.09,'portal'));
  frontWindows.push(opening(axis,7.63,6.93,2.70,'loggia'),...row(4,axis-3.38,axis+3.38,12.12,1.13,2.84,'round'));
  frontWindows.push(...row(8,.75,front.len-.75,16.37,1.04,2.06,'round'));
  panel(k,front,19.88,frontWindows);
  for(const y of [6.83,11.17,15.64,19.47])k.band(front,0,front.len,y,.20,.18,stone);
  const sign=k.edge(1056.12,1459.25,1038.47,1459.28,[0,-1]);
  facadeInscription(k,sign,'STEWART BUILDING',front.len-axis,10.42,.38,.107,'paint:#635a49',.402);
  for(const dx of [-1.17,1.17])k.boxF(front,axis+dx-.145,7.64,.29,2.69,-.18,.06,stone);
  const landingMin=axis-3.56,landingMax=axis+3.56;
  k.boxF(front,landingMin,.035,7.12,2.10,.05,2.61,buff);
  for(const sign of [-1,1]){
    const t=sign>0?landingMax:landingMin;
    for(let i=0;i<12;i++){
      const at=sign>0?t+i*.34:t-(i+1)*.34;
      k.boxF(front,at,.04,.337,2.02-i*.165,.12,2.44,stone);
    }
    const coords:V2[]=[[t,.035],[t+sign*4.17,.035],[t+sign*4.17,.60],[t,2.89]];
    const pts=coords.map(([a,y])=>k.at(front,a,y,2.66));
    k.face(pts,buff,front.n);
    k.quad(pts[2],pts[3],k.at(front,t,2.89,2.38),k.at(front,t+sign*4.17,.60,2.38),stone,new Vector3(0,1,0));
  }
  for(const x of [axis-3.48,axis+3.48])k.boxF(front,x-.10,2.13,.20,.77,2.40,2.64,stone);
  k.boxF(front,landingMin,2.87,7.12,.095,2.41,2.61,iron);
  for(const x of [axis-2.13,axis+2.13])dormer(k,front,x,3.45,18.64,24.06);
  const east=k.edge(1060.18,1462.39,1059.93,1487.03,[1,0]),eW:Opening[]=[];
  // The north end of City edge 29 begins 7.34 m along this longer facade frame.
  const first=7.34+1.77, pitch=5.341;
  for(let i=0;i<3;i++){
    const x=first+i*pitch,centre=x+.70;
    eW.push(opening(centre,.52,1.77,1.64),opening(centre,3.39,2.93,4.28,'round'),
      opening(x,9.188,1.101,2.432,i===0?'board':'sash'),
      opening(x+1.45,9.188,1.101,2.432,i===0?'board':'sash'));
    for(const dx of [-1.53,0,1.53])eW.push(opening(centre+dx,13.48,1.02,2.07,dx===0?'round':'blind'));
  }
  for(const x of [2.07,5.08])for(const y of [2.83,6.35,10.01,13.83])
    eW.push(opening(x,y,1.13,2.26,y===13.83?'round':'sash'));
  panel(k,east,18.45,eW);
  for(const y of [2.82,8.89,12.95,17.43])k.band(east,.015,east.len-.015,y,.19,.21,stone);
  for(let i=0;i<3;i++)dormer(k,east,first+.70+i*pitch,3.26,16.54,22.53);
  k.crossGable(east,.22,6.68,18.48,24.32,masonry,copper,stone,4.30);
  const west=k.edge(1038.94,1469.26,1039.03,1491.61,[-1,0]),wW:Opening[]=[];
  for(let i=0;i<6;i++){
    const x=(i+.5)*west.len/6;for(const [j,y] of [1.11,5.32,9.49,13.51].entries())
      wW.push(opening(x,y,1.29,2.33,i%4===0&&j%2===0?'board':'sash'));
  }
  panel(k,west,18.06,wW,buff);fireEscape(k,west,2.31,4.14,[1.02,5.20,9.38,13.45,17.37]);
  const wg=k.edge(1036.51,1461.44,1036.54,1469.26,[-1,0]);
  panel(k,wg,18.64,[opening(3.91,1.32,1.27,2.44,'board'),opening(3.91,6.07,1.38,2.55,'board'),opening(3.91,11.13,1.38,2.46,'board'),opening(3.91,17.02,.82,1.52,'board')],buff,22.04);
  panel(k,k.edge(1036.54,1469.26,1038.94,1469.26,[0,1]),18.04,[],buff);
  const rear=k.edge(1039.03,1491.61,1057.0,1491.29,[0,1]),sW:Opening[]=[];
  for(const x of [2.12,5.41,11.8,14.38])for(const y of [5.07,9.22,13.48])sW.push(opening(x,y,1.20,2.42));
  panel(k,rear,18.05,sW,buff);fireEscape(k,rear,8.86,4.39,[1.09,5.05,9.13,13.31]);
  k.crossGable(rear,2.53,6.83,18.06,21.79,buff,copper,stone,4.6);
  k.chimney(1047.38,1491.32,1.55,1.56,.17,23.20,buff,stone);
  k.chimney(1037.15,1465.58,.78,1.55,17.82,22.26,buff,stone);
  k.hip(rect(1038.86,1060.04,1459.42,1491.39),18.57,22.51,copper,.12);
  turret(k,1057.73,1461.62,2.76,21.37,25.55,Math.PI*1.00,Math.PI*1.52);
  turret(k,1038.68,1461.57,2.16,20.71,23.37,Math.PI*.56,Math.PI*1.05);
  turret(k,1058.65,1489.59,2.68,20.09,22.91,-Math.PI*.50,Math.PI*1.55);
  k.prism([[1029.40,1492.93],[1045.45,1492.90],[1045.46,1491.62],[1051.29,1491.60],[1051.33,1500.69],[1029.43,1500.74]],.035,5.90,buff,'flat:#7d7c73');
}
const model:BuildingModel={name:'Stewart Building',facades:[
    {label:"College Street main elevation",a:[1038.47,1459.28],b:[1056.12,1459.25],photos:1},
    {label:"College twin arches and loggia",a:[1044.03,1459.27],b:[1052.65,1459.25],photos:2},
    {label:"East arcade and three dormers",a:[1059.98,1469.73],b:[1059.93,1486.96],photos:1},
    {label:"West inset wall and stair",a:[1038.94,1469.26],b:[1039.03,1491.61],photos:1},
    {label:"South historic rear wall",a:[1039.03,1491.61],b:[1056.54,1491.28],photos:1},
    {label:"Low southwest wing roof edge",a:[1029.43,1500.74],b:[1051.33,1500.69],photos:1}
  ],views:[
    {label:"ERA College north",ref:"https://www.toronto.ca/legdocs/mmis/2025/pb/bgrd/backgroundfile-256422.pdf#page=13",imageSize:[652,613],cam:[1048,1.59,1431.2],look:[1048.3,11.23,1459.4],fov:50},
    {label:"Sullivan College entrance",ref:"https://homepages.bluffton.edu/~sullivanm/canada/toronto/stewart/5820.jpg",imageSize:[538,800],cam:[1043.4,1.58,1444.2],look:[1048.4,6.15,1459.4],fov:42},
    {label:"ERA east elevation",ref:"https://www.toronto.ca/legdocs/mmis/2025/pb/bgrd/backgroundfile-256422.pdf#page=13",imageSize:[556,417],cam:[1086.7,1.66,1477.9],look:[1060.3,11.53,1476.7],fov:68},
    {label:"ERA northwest chimney gable",ref:"https://www.toronto.ca/legdocs/mmis/2025/pb/bgrd/backgroundfile-256422.pdf#page=14",imageSize:[335,436],cam:[1024.8,1.58,1450.23],look:[1037.7,12.3,1464.5],fov:57},
    {label:"ERA inset west return",ref:"https://www.toronto.ca/legdocs/mmis/2025/pb/bgrd/backgroundfile-256422.pdf#page=14",imageSize:[320,436],cam:[1029.6,1.58,1465.33],look:[1038.94,8.4,1478.3],fov:69},
    {label:"ERA rear and southeast tower",ref:"https://www.toronto.ca/legdocs/mmis/2025/pb/bgrd/backgroundfile-256422.pdf#page=14",imageSize:[544,412],cam:[1072.72,1.69,1508.76],look:[1051.38,11.2,1491.33],fov:65}
  ],build:building};
export default model;
