import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brick='brick:#ac806b,#8e7467', rearBrick='brick:#7c5248,#70564c';
const stone='paint:#b2a99b', shadow='paint:#665e54', steel='metal:#7f827e';
const green='paint:#648578', glass='glass:#66787c', darkGlass='glass:#37454a';
const roof='concrete:#858480', cap='metal:#595e5a';
type Wall={label:string,a:V2,b:V2,n:V2,photos:number};
const wall=(label:string,a:V2,b:V2,n:V2,photos:number):Wall=>({label,a,b,n,photos});
const main=wall('Ursula Franklin boiler hall brick and tall glazing',[598.35,1251.02],[651.17,1251.12],[0,-1],4);
const low=wall('Low west street frontage',[588.60,1251.68],[595.97,1251.70],[0,-1],3);
const east=wall('Upper east brick return',[651.17,1251.12],[651.12,1263.00],[1,0],2);
const silhouette=wall('Raised rear roof and stack silhouette',[598.62,1266.99],[632.52,1267.16],[0,-1],3);
const high=21.02,frontRoof=16.87;
const frame=(k:Kit,s:Wall)=>k.edge(...s.a,...s.b,s.n);
type Aperture={u:number,w:number,y:number,h:number,d:number,kind:'bank'|'shop'|'inset'};
function panel(k:Kit,f:Frame,u:number,y:number,w:number,h:number,d=0){
  return [k.at(f,u,y,d),k.at(f,u+w,y,d),k.at(f,u+w,y+h,d),k.at(f,u,y+h,d)];
}
function lights(k:Kit,f:Frame,lo:number,hi:number,apertures:Aperture[],mat:string){
  k.face(panel(k,f,0,lo,f.len,hi-lo),mat,f.n,apertures.map(o=>panel(k,f,o.u,o.y,o.w,o.h)));
  for(const {u,y,w,h,d,kind} of apertures){
    const lip=kind==='bank'?.078:.02,trim=kind==='bank'?.112:.065;
    const mouth=panel(k,f,u,y,w,h,lip),back=panel(k,f,u,y,w,h,-d);
    const seat=panel(k,f,u-trim,y-trim,w+2*trim,h+2*trim,.001);
    const rim=panel(k,f,u-trim,y-trim,w+2*trim,h+2*trim,lip);
    k.face(rim,kind==='bank'?stone:shadow,f.n,[mouth]);
    for(let i=0;i<4;i++){
      const next=(i+1)%4;
      k.quad(rim[i],rim[next],seat[next],seat[i],stone);
      k.quad(mouth[i],mouth[next],back[next],back[i],i===2?shadow:stone);
    }
    if(kind==='bank'){
      const levels=[0,.13,.26,.41,.55,.69,.83,.94,1];
      const tint=['glass:#4b504b','glass:#555953','glass:#485152','glass:#697571','glass:#6e7c7b','glass:#526669'];
      const bay=Math.round((u-13.66)/2.84);
      for(let r=0;r<levels.length-1;r++)for(let col=0;col<2;col++){
        const split=w*.51,left=col?split:0,width=col?w-split:split;
        const tone=r<3?(r+col+bay)%3:3+(r+col+bay)%3;
        k.face(panel(k,f,u+left,y+levels[r]*h,width,h*(levels[r+1]-levels[r]),-d),tint[tone],f.n);
      }
    }else k.face(back,kind==='inset'?darkGlass:glass,f.n);
    k.face(panel(k,f,u,y,w,h,-d+.035),steel,f.n,[panel(k,f,u+.06,y+.06,w-.12,h-.12,-d+.035)]);
    if(kind==='bank'){
      // The white ventilating sash tier is lower than the midline of the tall window.
      const paneTops=[.13,.26,.41,.55,.69,.83,.94];
      for(const t of paneTops)k.boxF(f,u+.052,y+h*t,w-.104,t===.41?.078:.042,-d+.042,-d+.091,steel);
      k.boxF(f,u+w*.51-.022,y+.053,.044,h-.106,-d+.044,-d+.10,steel);
      for(const t of [.26,.76])k.boxF(f,u+w*t-.023,y+h*.264,.046,h*.14,-d+.052,-d+.102,stone);
      const sash=panel(k,f,u+.078,y+h*.268,w-.156,h*.139,-d+.114);
      k.face(sash,stone,f.n,[panel(k,f,u+.139,y+h*.268+.062,w-.278,h*.139-.124,-d+.114)]);
      // Several bays have small top-hung lights tipped out from the upper sash.
      const section=Math.floor((u-13.6)/2.84+.2);
      if([1,3,4,7,8].includes(section)){
        const left=u+.075,right=u+w-.075,head=y+h*.937,foot=head-.42;
        k.quad(k.at(f,left,head,-d+.065),k.at(f,right,head,-d+.065),k.at(f,right,foot,-d+.23),k.at(f,left,foot,-d+.23),darkGlass);
      }
      k.boxF(f,u-.14,y-.18,w+.28,.115,.018,.21,stone);
    } else if(kind==='shop'){
      k.face(panel(k,f,u+.073,y+.073,w-.146,h*.16,-d+.021),'paint:#8e9387',f.n);
      k.boxF(f,u+.064,y+h*.31,w-.128,.039,-d+.039,-d+.10,steel);
      k.boxF(f,u+w*.51,y+.065,.045,h-.13,-d+.040,-d+.086,steel);
      k.boxF(f,u+.065,y+h*.66,w-.13,.051,-d+.042,-d+.09,steel);
    }
  }
}
function street(k:Kit){
  const f=frame(k,main),holes:Aperture[]=[];
  for(let i=0;i<10;i++)holes.push({u:13.66+i*2.84,w:2.53,y:3.72,h:9.02,d:.245,kind:'bank'});
  holes.push({u:24.13,w:.98,y:.12,h:2.13,d:.16,kind:'inset'});
  for(const u of [.83,2.77,4.71])holes.push({u,w:1.69,y:.55,h:2.52,d:.21,kind:'shop'});
  lights(k,f,0,frontRoof,holes,brick);
  k.boxF(f,.47,3.25,6.38,.18,.008,.52,green);
  k.boxF(f,13.19,14.34,29.46,.48,.016,.61,green);
  k.boxF(f,13.21,14.28,29.42,.048,.027,.592,'paint:#394e49');
  k.boxF(f,.008,frontRoof-.014,f.len-.016,.13,.018,.105,cap);
  const office=frame(k,low);
  lights(k,office,0,9.44,[{u:3.89,w:2.69,y:.62,h:2.47,d:.18,kind:'shop'}],brick);
  k.boxF(office,3.66,3.24,3.38,.17,.015,.44,green);
}
function top(k:Kit,poly:V2[],y:number,mat=roof){
  k.face(poly.map(([x,z])=>new Vector3(x,y,z)),mat,new Vector3(0,1,0));
}
function edgeWall(k:Kit,a:V2,b:V2,bottom:number,height:number,material:string){
  const f=k.edge(...a,...b);k.face(panel(k,f,0,bottom,f.len,height-bottom),material,f.n);
}
function outline(k:Kit,poly:V2[],bottom:number,height:number,material:string,omit:number[]=[]){
  for(let i=0;i<poly.length;i++)if(!omit.includes(i))edgeWall(k,poly[i],poly[(i+1)%poly.length],bottom,height,material);
  top(k,poly,height);
}
function envelope(k:Kit){
  const lower:V2[]=[main.a,main.b,[651.1,1267.26],[598.62,1266.99],[598.08,1266.72]];
  outline(k,lower,0,frontRoof,brick,[0]);
  const rear:V2[]=[[598.62,1266.99],[632.52,1267.16],[632.55,1262.86],[636.37,1262.82],[636.22,1267.18],[644.79,1267.22],[648.43,1267.24],[651.84,1267.26],[651.86,1273.87],[622.39,1273.85],[611.17,1273.87],[598.63,1273.72]];
  for(let i=0;i<rear.length;i++){
    const at=rear[i],next=rear[(i+1)%rear.length];
    edgeWall(k,at,next,i<7?frontRoof:0,high,rearBrick);
  }
  top(k,rear,high);
  const back:V2[]=[[611.17,1273.87],[622.39,1273.85],[622.41,1289.58],[611.19,1289.57]];
  outline(k,back,0,16.73,rearBrick,[0]);
  const annex:V2[]=[low.a,low.b,[595.94,1270.42],[588.58,1270.79]];
  outline(k,annex,0,9.44,brick,[0]);
  for(const [cx,cz,w,d,ht] of [[646.70,1264.39,3.6,5.65,18.55],[637.94,1264.97,3.08,4.36,18.28]]){
    k.box({cx,cz,w,d},frontRoof+.015,ht,'metal:#818982',cap);
  }
  // The winter and summer street photos both show the paired dark housings at the roof edge.
  for(const [cx,w,d,ht] of [[638.25,3.96,2.26,18.1],[647.35,5.1,1.67,17.59]]){
    k.box({cx,cz:1253.54,w,d},frontRoof+.018,ht,'paint:#586664','paint:#7d8883');
    const housing=k.edge(cx-w/2,1253.54-d/2,cx+w/2,1253.54-d/2,[0,-1]);
    k.boxF(housing,.12,frontRoof+.17,w-.24,ht-frontRoof-.29,.012,.048,'paint:#485652');
    for(let u=.57;u<w-.34;u+=.83)k.boxF(housing,u,frontRoof+.19,.039,ht-frontRoof-.33,.058,.091,steel);
  }
  for(const [x,length] of [[599.2,9.6],[624.8,12.4],[642.4,8.1]]){
    const f=frame(k,main);
    for(let u=x-598.35;u<x-598.35+length;u+=1.9)k.boxF(f,u,frontRoof+.04,.032,.51,-.30,-.26,steel);
    k.boxF(f,x-598.35,frontRoof+.56,length,.026,-.30,-.26,steel);
  }
}
function stack(k:Kit){
  const x=607.80,z=1270.50,steps=40;
  const rings=[[high,3.12],[28,3.07],[52,2.70],[78.98,2.12],[79.35,2.15]];
  for(let j=0;j<rings.length-1;j++){
    const [y,r]=rings[j],[yy,rr]=rings[j+1];
    for(let i=0;i<steps;i++){
      const a=i*2*Math.PI/steps,b=(i+1)*2*Math.PI/steps;
      const p=(t:number,h:number,radius:number)=>new Vector3(x+Math.cos(t)*radius,h,z+Math.sin(t)*radius);
      k.quad(p(a,y,r),p(b,y,r),p(b,yy,rr),p(a,yy,rr),j===3?'concrete:#a4a69f':'concrete:#cccac0',new Vector3(Math.cos((a+b)/2),0,Math.sin((a+b)/2)));
    }
  }
  const ring:V2[]=Array.from({length:steps},(_,i)=>[x+2.15*Math.cos(i*2*Math.PI/steps),z+2.15*Math.sin(i*2*Math.PI/steps)]);
  top(k,ring,79.35,'paint:#635f58');
}

const model:BuildingModel={
  name:"Central Steam Plant",
  facades:[main,low,east,silhouette].map(({label,a,b,photos})=>({label,a,b,photos})),
  views:[
  {
    "label": "Ursula Franklin winter glazing",
    "ref": "https://cdn.cib-bic.ca/images/projects/_project960x820/UofT87182_2021-01-07-Steam-Plant.jpg",
    "imageSize": [
      960,
      820
    ],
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
    "fov": 80.7463
  },
  {
    "label": "Northwest street and office return",
    "ref": "https://upload.wikimedia.org/wikipedia/commons/b/b8/Central_Steam_Plant%2C_Toronto.JPG",
    "imageSize": [
      1150,
      863
    ],
    "cam": [
      585.8169,
      1.9264,
      1233.7207
    ],
    "look": [
      617.6341,
      9.8998,
      1256.6137
    ],
    "fov": 47.9814
  },
  {
    "label": "Northeast street oblique",
    "ref": "https://www.utoronto.ca/sites/default/files/2022-07-19-CIB-Event_2-crop.jpg",
    "imageSize": [
      1140,
      760
    ],
    "cam": [
      670.0926,
      1.8129,
      1223.2372
    ],
    "look": [
      642.6087,
      15.2399,
      1249.0123
    ],
    "fov": 68.8215
  },
  {
    "label": "Front roof and stack from the north",
    "ref": "https://www.utoronto.ca/sites/default/files/2025-10/DJI_20250722141558_0038_D-crop.jpg",
    "imageSize": [
      1110,
      740
    ],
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
    "fov": 45.7648
  }
],
  build(k){street(k);envelope(k);stack(k);}
};
export default model;
