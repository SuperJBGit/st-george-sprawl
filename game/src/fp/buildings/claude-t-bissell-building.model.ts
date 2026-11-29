import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const east: V2 = [678.49,688.73], west: V2 = [656.35,675.90];
const north: V2 = [.501,-.865];
const stone = 'concrete:#c6bfb2', cast = 'paint:#cfc7b9', joint = 'paint:#968c80';
const soffit = 'concrete:#8e8475', rough = 'concrete:#9c968a';
const glass = 'glass:#35434a', metal = 'paint:#4a4944', roof = 'paint:#a49e95';

function panel(k:Kit,f:Frame,t:number,end:number,y:number,top:number,d:number,mat:string) {
  k.quad(k.at(f,t,y,d),k.at(f,end,y,d),k.at(f,end,top,d),k.at(f,t,top,d),mat,f.n);
}
function slab(k:Kit,f:Frame,a:number,b:number,d0:number,d1:number,y:number,mat:string) {
  k.face([k.at(f,a,y,d0),k.at(f,b,y,d0),k.at(f,b,y,d1),k.at(f,a,y,d1)],mat,f.o.clone().set(0,1,0));
}
function localEdge(k:Kit,f:Frame,a:number,da:number,b:number,db:number) {
  const p=k.at(f,a,0,da),q=k.at(f,b,0,db);
  return k.edge(p.x,p.z,q.x,q.z,[f.n.x,f.n.z]);
}
function courses(k:Kit,f:Frame,a:number,b:number,lo:number,hi:number,d:number) {
  panel(k,f,a,b,lo,hi,d,cast);
  for(let y=Math.ceil((lo+.05)/.69)*.69;y<hi-.06;y+=.69)
    panel(k,f,a,b,y,y+.035,d+.025,joint);
}
function light(k:Kit,f:Frame,c:number,w:number,y:number,top:number,d:number,cols:number,rows:number) {
  const a=c-w/2,b=c+w/2, lip=.062;
  panel(k,f,a,b,y,top,d,metal);
  panel(k,f,a+lip,b-lip,y+lip,top-lip,d+.012,glass);
  for(let i=1;i<cols;i++) {
    const x=a+i*w/cols;
    panel(k,f,x-.036,x+.036,y+lip,top-lip,d+.028,metal);
  }
  for(let i=1;i<rows;i++) {
    const h=y+(top-y)*i/rows;
    panel(k,f,a+lip,b-lip,h-.035,h+.035,d+.042,metal);
  }
}

// The north double-height Inforum windows sit in five chamfered projections.
// Their inclined undersides run back to the paired lights on levels 2 and 3.
function bay(k:Kit,f:Frame,c:number,w:number) {
  const l=c-w/2,r=c+w/2, shoulder=w*.42, nose=w*.255;
  const base=.46, front=1.77, back=.69;
  panel(k,f,l,r,10.50,29.10,base,stone);
  const pier=.28;
  courses(k,f,l,l+pier,10.55,28.64,.91);
  courses(k,f,r-pier,r,10.55,28.64,.91);
  for(const [lo,hi] of [[12.10,14.70],[15.76,17.40],[26.82,28.45]]) {
    const span=w*.56;
    light(k,f,c,span,lo,hi,.52,2,1);
    // Side reveals end on the proud pier faces at each window.
    for(const s of [-1,1]) {
      const x=c+s*span/2,px=c+s*(w/2-pier);
      k.quad(k.at(f,x,lo,.525),k.at(f,px,lo,.90),k.at(f,px,hi,.90),k.at(f,x,hi,.525),stone,f.n);
    }
  }
  const a=[c-shoulder,c-nose,c+nose,c+shoulder],ds=[back,front,front,back];
  const p=(i:number,y:number,d=ds[i])=>k.at(f,a[i],y,d);
  for(let i=0;i<3;i++) {
    if(i!==1) k.quad(p(i,18.62),p(i+1,18.62),p(i+1,26.46),p(i,26.46),stone,f.n);
    k.quad(p(i,18.62),p(i+1,18.62),p(i+1,17.41,back),p(i,17.41,back),soffit,f.n.clone().setY(-1));
    k.quad(p(i,26.46),p(i+1,26.46),p(i+1,26.77,back),p(i,26.77,back),stone,f.n);
  }
  const opening=w*.37,left=c-opening/2,right=c+opening/2;
  const rect=(a:number,b:number,lo:number,hi:number,d:number)=>[
    k.at(f,a,lo,d),k.at(f,b,lo,d),k.at(f,b,hi,d),k.at(f,a,hi,d)];
  const lip=rect(left,right,19.55,25.32,front);
  const inner=rect(left+.045,right-.045,19.60,25.27,front-.115);
  k.face(rect(c-nose,c+nose,18.62,26.46,front),stone,f.n,[lip]);
  for(let i=0;i<4;i++) {
    const j=(i+1)%4;
    k.quad(lip[i],lip[j],inner[j],inner[i],soffit);
  }
  light(k,f,c,opening-.09,19.60,25.27,front-.115,1,4);
}

// Only the lengths of the cheeks that appear above the trees and neighbouring roof.
function cheek(k:Kit,a:V2,b:V2,out:V2,shaft:number,far:number,d:number,lo:number) {
  const f=k.edge(...a,...b,out);
  courses(k,f,0,shaft,lo,35.13,d);
  slab(k,f,0,shaft,d-2.3,d,35.13,cast);
  const inner=localEdge(k,f,0,d-2.3,0,d);
  panel(k,inner,0,inner.len,lo,35.13,0,stone);
  const end=localEdge(k,f,shaft,d,shaft,d-2.3);
  panel(k,end,0,end.len,lo,35.13,0,stone);
  const last=far-.65;
  panel(k,f,shaft,last,lo,31.80,d-.19,rough);
  for(let x=shaft+.19;x<last;x+=.20) panel(k,f,x,x+.047,lo,31.80,d-.15,joint);
  const split=shaft+(last-shaft)*.58;
  panel(k,f,split-.10,split+.10,lo,31.80,d-.10,metal);
  for(let y=lo+2.85;y<31.6;y+=3.78) panel(k,f,shaft,last,y,y+.31,d-.085,cast);
  courses(k,f,last,far,lo,33.0,d);
  courses(k,f,shaft,last,31.80,33.0,d);
  slab(k,f,shaft,far,d-2.0,d,33.0,stone);
}

function roofHouse(k:Kit,f:Frame) {
  // Exposed facets of the small service penthouse above the south core.
  const corners:V2[]=[[5,-21.3],[7.2,-18.7],[18.4,-18.7],[21.4,-21.3],
    [20.5,-25.2],[16.9,-27.0],[8.3,-27.0],[5.4,-25.1]];
  const top=37.14,base=33.10;
  for(let i=0;i<4;i++) {
    const [a,d]=corners[i],[b,e]=corners[i+1];
    const face=localEdge(k,f,a,d,b,e);
    const width=face.len;
    panel(k,face,0,width,base,top,0,stone);
    panel(k,face,0,width,top-.35,top,.08,cast);
    if(i===1) {
      panel(k,face,width*.32,width*.65,base+.12,base+1.90,.035,metal);
      for(const x of [.04,.73]) {
        const left=width*x,right=left+width*.21;
        panel(k,face,left,right,base+.70,base+1.75,.048,cast);
        for(let y=base+.79;y<base+1.73;y+=.16) panel(k,face,left+.06,right-.06,y,y+.045,.070,joint);
      }
    }
  }
  k.face(corners.map(([t,d])=>k.at(f,t,top,d)),roof,f.o.clone().set(0,1,0));
}

function northElevation(k:Kit) {
  const f=k.edge(...east,...west,north);
  const start=2.20,pitch=4.12,end=start+5*pitch;
  courses(k,f,0,f.len,.06,10.50,.53);
  // Continuous concrete behind the cheek joints. The two City skins under
  // these joints otherwise appear as vertical brick strips in both cameras.
  panel(k,f,0,f.len,10.50,29.15,.40,stone);
  for(let i=0;i<5;i++) bay(k,f,start+(i+.5)*pitch,pitch);
  // The two end lights turn away from the principal wall, visible as narrow facets.
  for(const [a,da,b,db] of [[-.02,-.92,start,.68],[end,.68,f.len+.04,-1.60]]) {
    const corner=localEdge(k,f,a,da,b,db);
    bay(k,corner,corner.len/2,corner.len);
  }
  courses(k,f,0,f.len,28.52,30.0,1.08);
  slab(k,f,0,f.len,-2.25,1.08,30.0,roof);
  const setback=-2.25;
  light(k,f,f.len/2,f.len-1.05,29.94,32.10,setback,18,1);
  courses(k,f,0,.54,30,32.15,setback+.10);
  courses(k,f,f.len-.54,f.len,30,32.15,setback+.10);
  panel(k,f,0,f.len,32.03,33.26,-.52,stone);
  slab(k,f,0,f.len,setback,-.52,32.03,soffit);
  const roofPlan:V2[]=[[0,-.52],[f.len,-.52],[f.len,-15.0],[21.1,-25.5],[8.2,-27.2],[.1,-16.0]];
  k.face(roofPlan.map(([t,d])=>k.at(f,t,33.26,d)),roof,f.o.clone().set(0,1,0));
  cheek(k,west,[638.33,686.34],[-.50,-.866],4.88,14.7,2.31,14.00);
  cheek(k,east,[678.32,709.38],[1,0],5.25,9.67,1.55,16.0);
  roofHouse(k,f);
}

// Outline strokes for the two lines of individually mounted lettering.
const glyphs: Record<string,string[]> = {
  A:['041024','0333'], C:['301010040434'], F:['300004','0222'], U:['000414243430'],
  L:['000434'], T:['0030','1410'], Y:['001230','1214'], O:['1030313334241404030110'],
  I:['1014'], N:['04003430'], R:['04002031322202','1224'], M:['0400123034'],
  S:['301001021233342404'], H:['0004','3034','0232'],
};
function wallLetters(k:Kit,f:Frame,words:string,right:number,bottom:number,height:number) {
  const unit=height/4,advance=unit*3.75;
  for(const [i,ch] of [...words].entries()) for(const path of glyphs[ch]??[]) {
    for(let j=2;j<path.length;j+=2) {
      const x0=right+(i-words.length)*advance+Number(path[j-2])*unit*.8;
      const x1=right+(i-words.length)*advance+Number(path[j])*unit*.8;
      const y0=bottom+height-Number(path[j-1])*unit,y1=bottom+height-Number(path[j+1])*unit;
      const len=Math.hypot(x1-x0,y1-y0);
      if(len===0) continue;
      const dx=(y1-y0)/len*.022,dy=(x0-x1)/len*.022;
      k.quad(k.at(f,x0+dx,y0+dy,.663),k.at(f,x1+dx,y1+dy,.663),
        k.at(f,x1-dx,y1-dy,.663),k.at(f,x0-dx,y0-dy,.663),metal,f.n);
    }
  }
}

function signedWestBay(k:Kit) {
  const f=k.edge(638.33,686.34,638.22,696.08,[-1,0]);
  const left=1.95,right=7.50,base=11.50,head=17.64;
  // The close-up shows raised aggregate ribs behind the lettering and a
  // splayed base below. The low concrete ramp wall crosses it in the wide view.
  panel(k,f,left,right,base,head,.51,rough);
  for(let x=left+.04;x<right-.04;x+=.163) panel(k,f,x,x+.033,base,head,.573,cast);
  courses(k,f,0,left,8.1,18.73,.94);
  courses(k,f,right,f.len,8.1,18.73,.94);
  k.quad(k.at(f,left,10.47,1.11),k.at(f,right,10.47,1.11),
    k.at(f,right,base,.51),k.at(f,left,base,.51),stone,f.n);
  k.quad(k.at(f,left,head,.51),k.at(f,right,head,.51),
    k.at(f,right,18.73,1.83),k.at(f,left,18.73,1.83),soffit,f.n.clone().setY(-1));
  for(const t of [left,right]) k.quad(k.at(f,t,base,.51),k.at(f,t,base,.94),
    k.at(f,t,head,.94),k.at(f,t,head,.51),stone);
  wallLetters(k,f,'FACULTY OF INFORMATION',right-.28,12.37,.228);
  wallLetters(k,f,'ISCHOOL',right-.28,12.03,.245);
}

function enclosedLink(k:Kit) {
  // Surveyed ends of the lower passage from OSM way 1227523308. The upper
  // crossing is above it. The west approach photograph resolves seven lights.
  const f=k.edge(646.35,711.36,651.24,714.15,[-.496,.868]);
  // The OSM passage lies 1.26 m ahead of the City south-core wall.
  const start=-1.38, end=start+9.18;
  const side=localEdge(k,f,0,start,0,end);
  side.n.copy(f.u).negate();
  const span=side.len;
  panel(k,side,0,span,17.42,18.47,0,stone);
  light(k,side,span/2,span,18.47,20.51,0,7,2);
  panel(k,side,0,span,20.51,21.20,0,stone);
  panel(k,side,0,span,21.20,21.46,0,metal);
  slab(k,f,0,f.len,start,end,21.46,roof);
  slab(k,f,0,f.len,start,end,17.42,soffit);
  light(k,side,span/2,span,10.95,16.35,-.22,8,2);
  panel(k,side,0,span,10.39,10.95,-.22,stone);
  // Lower entrance in the west photograph. Two glazed leaves under their own
  // header, offset from the larger vertical lights of the enclosed corridor.
  const middle=span*.55,doorW=2.45;
  light(k,side,middle,doorW,10.95,13.28,-.135,2,1);
  panel(k,side,middle-doorW/2-.09,middle+doorW/2+.09,13.28,13.43,-.105,metal);
  for(const x of [middle-.14,middle+.14]) panel(k,side,x-.022,x+.022,11.77,12.13,-.074,cast);
}

const model: BuildingModel = {
  name:'Claude T. Bissell Building',overlay:true,
  facades:[{label:'North Inforum window bays',a:east,b:west,photos:2},
    {label:'West ramp, signed concrete bay',a:[638.33,686.34],b:[638.22,696.08],photos:3}],
  views:[
    {label:'Bissell · north elevation from above Sussex (LauraMeta)',cam:[705.067,39.567,567.574],
      look:[697.810,37.462,596.683],fov:34.808,imageSize:[960,628],
      ref:'https://commons.wikimedia.org/wiki/File:Bissel_Building-Ariel_View.jpg'},
    {label:'Bissell · projecting Inforum bays from the north lawn (B Sutherland)',cam:[682.293,12.067,673.022],
      look:[667.550,19.880,684.049],fov:60.367,imageSize:[960,717],
      ref:'https://commons.wikimedia.org/wiki/File:ISchool_(5770239216).jpg'},
    {label:'Bissell · approach to the west ramp (LauraMeta)',cam:[605.465,9.888,684.157],
      look:[624.326,10.687,690.762],fov:36.827,imageSize:[960,640],
      ref:'https://commons.wikimedia.org/wiki/File:Exterior2_IMG_3790.jpg'},
  ],
  build(k) { northElevation(k); signedWestBay(k); enclosedLink(k); },
};
export default model;

