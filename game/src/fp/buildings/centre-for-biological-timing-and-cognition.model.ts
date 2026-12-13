import {Vector3} from 'three';
import type {Frame,Kit,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const nw:V2=[572.21,919.73],sw:V2=[571.94,935.45],se:V2=[616.81,935.23];
const white='paint:#f3f4eb',shadow='paint:#4e5757',aluminium='metal:#a5ada8',up=new Vector3(0,1,0);
const edge=1.64,head=17.46,under=5.16;
function face(k:Kit,f:Frame,a:number,b:number,y:number,h:number,z:number,mat:string){
  k.quad(k.at(f,a,y,z),k.at(f,b,y,z),k.at(f,b,h,z),k.at(f,a,h,z),mat,f.n);
}
function ledge(k:Kit,f:Frame,a:number,b:number,y:number,d:number,z:number,mat:string,down=false){
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,y,z),k.at(f,a,y,z),mat,down?up.clone().negate():up);
}
function cheek(k:Kit,f:Frame,x:number,y:number,h:number,z:number,d:number,mat:string){
  k.quad(k.at(f,x,y,z),k.at(f,x,h,z),k.at(f,x,h,d),k.at(f,x,y,d),mat);
}
function panels(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,n:number){
  const w=(b-a)/n;
  face(k,f,a,b,y,h,d-.028,shadow);
  for(let i=0;i<n;i++)face(k,f,a+i*w+.012,a+(i+1)*w-.012,y+.012,h-.012,d,i===0?'paint:#dae2df':white);
}
type Run = { pitch:number; width:number; first:number };
const lowerRun:Run={pitch:1.736,width:1.616,first:1.506};
const upperRun:Run={pitch:1.731,width:1.607,first:1.514};
function band(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,n:number,ribbon:boolean,run?:Run){
  const back=d-(ribbon?.081:.44),edges=[a];
  if(run){
    // Marks run from the south corner northwards; the model frame runs southwards.
    for(let i=6;i>=0;i--)edges.push(b-run.first+run.width/2-i*run.pitch);
  }else{
    for(let i=1;i<n;i++)edges.push(a+(b-a)*i/n);
  }
  edges.push(b);
  ledge(k,f,a,b,y,back,d+.036,aluminium);
  ledge(k,f,a,b,h,back,d+.013,aluminium,true);
  cheek(k,f,a,y,h,back,d,shadow);cheek(k,f,b,y,h,back,d,shadow);
  for(let i=0;i<edges.length-1;i++){
    const x=edges[i],r=edges[i+1];
    if(ribbon){
      const low=y+(h-y)*[.24,.16,.22,.10,.27][i%5];
      face(k,f,x,r,y,h,back-.095,'paint:#667371');
      face(k,f,x+.035,r-.032,low,h-.021,back-.055,['paint:#c3cdca','paint:#b7c3c0','paint:#d0d5cd','paint:#acbbb7'][i%4]);
      face(k,f,x,r,y,h,back,'clearGlass:#deebe6');
      if(i<Math.ceil((edges.length-1)*.69)){
        const v=y+(h-y)*.46;
        face(k,f,x,r,v-.028,v+.028,back+.041,aluminium);
      }
    }else face(k,f,x,r,y,h,back,'glass:#4b5955');
    const rail=run?(run.pitch-run.width)/2:.052;
    face(k,f,x+.004,x+rail,y,h,back+.054,shadow);
    if(i<edges.length-2)face(k,f,r-rail,r-.002,y,h,back+.054,shadow);
  }
  face(k,f,b-.038,b-.004,y,h,back+.057,shadow);
}
function rail(k:Kit,f:Frame,a:number,b:number,d:number,rise:(u:number)=>number){
  const n=Math.ceil((b-a)/1.03);
  for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n;
    k.boxF(f,x-.018,rise(x),.036,.92,d-.018,d+.018,aluminium);
  }
  for(const h of [.49,.91]){
    const v=(x:number,y:number)=>k.at(f,x,rise(x)+h+y,d+.021);
    k.quad(v(a,0),v(b,0),v(b,.032),v(a,.032),aluminium,f.n);
  }
}
function west(k:Kit,f:Frame){
  const n=f.len+.32,slot=1.95,join=3.66;
  for(const [y,h] of [[under+.42,7.954],[10.006,12.483],[16.300,head]]){
    panels(k,f,0,slot,y,h,edge-.27,2);panels(k,f,slot,join,y,h,edge,1);
    panels(k,f,join,n,y,h,edge,7);
    cheek(k,f,slot,y,h,edge-.27,edge,white);
  }
  for(const [y,h] of [[7.954,10.006],[12.483,16.300]]){
    band(k,f,0,slot,y,h,edge-.27,2,false);
    band(k,f,slot,join,y,h,edge,1,true);
    band(k,f,join,n,y,h,edge,8,true,y<11?lowerRun:upperRun);
  }
  face(k,f,0,n,under,under+.42,edge-.01,shadow);
  ledge(k,f,0,n,under,.05,edge,shadow,true);
  ledge(k,f,0,n,head,.01,edge+.028,white);
  face(k,f,0,6.86,.07,.79,.52,'concrete:#bcbcb1');
  for(const [a,b] of [[0,1.24],[1.24,2.44],[2.44,3.74],[3.74,4.84],[4.84,6.86]]){
    face(k,f,a,b,.79,under,.48,a>3.7?'paint:#444b43':'paint:#535652');
    face(k,f,a+.025,b-.025,.85,under-.04,.56,'fitzgeraldCourtGlass');
    for(const x of [a+.018,b-.04])face(k,f,x,x+.028,.79,under,.62,bronze);
  }
  const l=4.81,r=6.81;
  for(const x of [l+.009,l+.965,r-.055])k.boxF(f,x,.75,.046,3.02,.61,.70,bronze);
  face(k,f,l,r,3.72,3.79,.69,bronze);face(k,f,l,r,.75,.82,.69,bronze);
  k.boxF(f,l+1.17,1.52,.032,.50,.65,.75,aluminium);
  face(k,f,6.86,n,.04,under,.51,'brick:#696963,#706e64');
  face(k,f,n-2.22,n,.07,2.07,.80,'concrete:#b0ada2');ledge(k,f,n-2.22,n,2.07,.51,.80,'concrete:#b4b1aa');
  cheek(k,f,n-2.22,.07,2.07,.51,.80,'concrete:#aaa89d');
  // The public entry route rises toward the glazed bank in the photo.
  const a=5.12,b=n-.36,grade=(x:number)=>.13+.66*(b-x)/(b-a);
  const p=(x:number,d:number,y=0)=>k.at(f,x,grade(x)+y,d);
  k.quad(p(a,.71),p(b,.71),p(b,1.86),p(a,1.86),'concrete:#b5b3a9',up);
  k.quad(p(a,1.86),p(b,1.86),k.at(f,b,0,1.86),k.at(f,a,0,1.86),'concrete:#a29e95',f.n);
  for(const d of [.77,1.79])rail(k,f,a+.08,b-.11,d,grade);
  ledge(k,f,l-.09,a,.79,.56,1.87,'concrete:#bab8ad');
}
const bronze='paint:#525c5b';
function south(k:Kit,f:Frame){
  const l=-edge,wrap=1.40,end=4.74,front=.32;
  for(const [y,h] of [[under+.42,7.954],[10.006,12.483],[16.300,head]])panels(k,f,l,wrap,y,h,front,2);
  for(const [y,h] of [[7.954,10.006],[12.483,16.300]])band(k,f,l,wrap,y,h,front,2,true);
  face(k,f,l,wrap,under,under+.42,front-.012,shadow);
  ledge(k,f,l,wrap,under,.025,front,shadow,true);
  face(k,f,wrap,end,4.78,head-.08,front+.055,'paint:#575959');
  for(let y=4.84;y<head-.09;y+=.089)face(k,f,wrap+.012,end-.012,y,y+.022,front+.067,'paint:#606060');
  cheek(k,f,wrap,4.78,head-.08,front,front+.055,shadow);cheek(k,f,end,4.78,head-.08,-.02,front+.055,shadow);
  ledge(k,f,wrap,end,4.78,-.014,front+.055,shadow,true);
  face(k,f,-.80,end,.07,2.07,.255,'concrete:#aaa89e');face(k,f,-.51,end,2.07,under,.190,'brick:#696963,#706e64');
  cheek(k,f,end,.07,2.07,-.008,.255,'concrete:#aaa89e');
  cheek(k,f,end,2.07,4.78,-.008,.190,'brick:#696963,#706e64');
  ledge(k,f,-.80,end,2.07,.18,.255,'concrete:#b4b1aa');
}
const model:BuildingModel={
  name:'Centre for Biological Timing and Cognition',overlay:true,facades:[
  {
    "label": "Huron · entrance and glazing bands",
    "a": [
      572.21,
      919.73
    ],
    "b": [
      571.94,
      935.45
    ],
    "photos": 1
  },
  {
    "label": "Huron · sheltered grade entrance",
    "a": [
      572.21,
      919.73
    ],
    "b": [
      572.09,
      926.7
    ],
    "photos": 1
  },
  {
    "label": "South · first curtain-wall return",
    "a": [
      571.94,
      935.45
    ],
    "b": [
      576.68,
      935.437
    ],
    "photos": 1
  }
],views:[
  {
    "label": "SimonP · Huron and Ramsay Wright",
    "cam": [
      538.951,
      1.68,
      949.604
    ],
    "look": [
      552.809,
      6.61,
      936.052
    ],
    "fov": 48.845,
    "imageSize": [
      1050,
      788
    ],
    "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Ramsay_Wright_Laboratories.JPG/960px-Ramsay_Wright_Laboratories.JPG"
  },
  {
    "label": "SimonP · sheltered Huron entrance crop",
    "cam": [
      538.951,
      1.68,
      949.604
    ],
    "look": [
      555.966,
      2.822,
      939.155
    ],
    "fov": 23.741,
    "imageSize": [
      1000,
      599
    ],
    "ref": "map-pipeline/reference/photos/centre-for-biological-timing-and-cognition/huron-entry-crop.jpg"
  },
  {
    "label": "SimonP · upper glazing and return crop",
    "cam": [
      538.951,
      1.68,
      949.604
    ],
    "look": [
      555.39,
      7.241,
      939.662
    ],
    "fov": 23.768,
    "imageSize": [
      1000,
      871
    ],
    "ref": "map-pipeline/reference/photos/centre-for-biological-timing-and-cognition/upper-return-crop.jpg"
  }
],
  build(k){
    const f=k.edge(...nw,...sw,[-1,0]);west(k,f);
    // Close the exterior at the seam and turn the pale curtain wall onto the lane.
    cheek(k,f,0,under,head,-.01,edge-.27,white);
    south(k,k.edge(...sw,...se,[0,1]));
  }
};
export default model;
