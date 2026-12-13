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
  // Sussex street oblique shows the projecting lower sill folding to the plinth.
  const half=w*.28;
  k.quad(k.at(f,c-half,12.1,.52),k.at(f,c+half,12.1,.52),
    k.at(f,c+half-.04,10.5,1.03),k.at(f,c-half+.04,10.5,1.03),cast,f.n);
  for(const j of [-1,1]) {
    const t=c+j*half;
    k.face([k.at(f,t,12.1,.52),k.at(f,t-j*.04,10.5,1.03),k.at(f,t,10.5,.52)],stone,f.u.clone().multiplyScalar(j));
  }
  k.boxF(f,c-half,10.23,half*2,.27,.50,1.03,stone);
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
  // Fold the finish around both City end vertices before meeting the deep side fins.
  wall(k,f,f.len-.29,f.len+.94,.078,29.79,.74,-2.14);
  wall(k,f,-1.09,.17,.087,29.83,.73,-2.16);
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
  cheek(k,east,[678.32,709.38],[1,0],5.25,9.67,1.92,16.0);
  roofHouse(k,f);
}

// Outline strokes for the two lines of individually mounted lettering.
const glyphs: Record<string,string[]> = {
  '1':['011014','0424'],'4':['000222','2024'],'0':['0004343000'],G:['300004343212'],E:['30000434','0222'],
  A:['041024','0333'], C:['301010040434'], F:['300004','0222'], U:['000414243430'],
  L:['000434'], T:['0030','1410'], Y:['001230','1214'], O:['1030313334241404030110'],
  I:['1014'], N:['04003430'], R:['04002031322202','1224'], M:['0400123034'],
  S:['301001021233342404'], H:['0004','3034','0232'],
};
function wallLetters(k:Kit,f:Frame,words:string,right:number,bottom:number,height:number,depth=.663,ink=metal) {
  const at=(x:number,y:number)=>k.at(f,depth===.26?.12-x:x,y,depth);
  const unit=height/4,advance=unit*3.75;
  for(const [i,ch] of [...words].entries()) for(const path of glyphs[ch]??[]) {
    for(let j=2;j<path.length;j+=2) {
      const x0=right+(i-words.length)*advance+Number(path[j-2])*unit*.8;
      const x1=right+(i-words.length)*advance+Number(path[j])*unit*.8;
      const y0=bottom+height-Number(path[j-1])*unit,y1=bottom+height-Number(path[j+1])*unit;
      const len=Math.hypot(x1-x0,y1-y0);
      if(len===0) continue;
      const dx=(y1-y0)/len*Math.min(.022,height*.073),dy=(x0-x1)/len*Math.min(.022,height*.073);
      k.quad(at(x0+dx,y0+dy),at(x1+dx,y1+dy),
        at(x1-dx,y1-dy),at(x0-dx,y0-dy),ink,f.n);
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


// Material returns have depth even when viewed along the wall at ground level.
function wall(k:Kit,f:Frame,a:number,b:number,lo:number,hi:number,d:number,back=-.25) {
  k.boxF(f,a,lo,b-a,hi-lo,back,d,cast);
  for(let y=Math.ceil((lo+.05)/.69)*.69;y<hi-.06;y+=.69)
    panel(k,f,a,b,y,y+.032,d+.014,joint);
}
function screened(k:Kit,f:Frame,a:number,b:number,d:number,top:number) {
  k.boxF(f,a,.043,b-a,top-.043,-.17,d,rough);
  for(let t=a+.09;t<b-.06;t+=.17)panel(k,f,t,t+.04,.02,top,d+.028,cast);
  for(let y=2.60;y<top-.4;y+=3.78)k.boxF(f,a,y,b-a,.31,d+.005,d+.087,stone);
  k.boxF(f,(a+b)*.5-.087,.02,.174,top-.04,d+.014,d+.094,metal);
}
function inset(k:Kit,f:Frame,c:number,w:number,y:number,h:number,d:number,cols:number,rows:number) {
  light(k,f,c,w,y,y+h,d,cols,rows);
  for(const t of [c-w/2-.11,c+w/2])k.boxF(f,t,y,.11,h,d-.08,d+.22,stone);
  for(const a of [y-.1,y+h])k.boxF(f,c-w/2-.11,a,w+.22,.10,d-.085,d+.22,stone);
}

function shoulders(k:Kit) {
  const sign=k.edge(638.33,686.34,638.22,696.08,[-1,0]);
  wall(k,sign,-.44,sign.len+.12,.005,10.47,.74);
  k.boxF(sign,1.95,10.25,5.55,.241,.71,1.11,stone);
  k.boxF(sign,-.18,10.47,10.02,19.76,-.21,.34,stone);
  wall(k,sign,-.18,1.95,18.73,33,.95);
  wall(k,sign,7.5,sign.len+.12,18.73,33,.95);
  wall(k,sign,1.95,7.50,18.73,26.67,1.83,.36);
  for(const c of [3.30,6.11])inset(k,sign,c,1.79,19.3,6.66,1.88,1,3);
  wall(k,sign,1.95,7.5,26.67,30.02,.72);
  k.boxF(sign,1.94,30,5.57,2.26,-.2,.42,stone);
  light(k,sign,4.725,5.40,27.14,27.83,.80,5,1);
  inset(k,sign,4.725,5.17,30.12,2.08,.57,3,2);
  k.boxF(sign,1.94,32.22,5.57,.78,-2,.96,cast);
  const nw=k.edge(...west,638.33,686.34,[-.5,-.866]);
  wall(k,nw,-.1,4.88,.01,14,2.31);
  screened(k,nw,4.88,14.05,2.12,14);
  k.boxF(nw,14.4,.03,.54,32.89,-.26,2.24,stone);
  wall(k,nw,14.05,14.7,.01,14,2.31);
  screened(k,nw,14.7,nw.len-.75,1.06,31.78);
  wall(k,nw,nw.len-.75,nw.len+.73,.01,33,.97);
  k.boxF(nw,14.7,31.78,nw.len-14.7,1.22,-.19,1.06,cast);
  const e=k.edge(...east,678.32,709.38,[1,0]);
  wall(k,e,-.51,5.25,.01,16,1.92);
  screened(k,e,5.25,9.02,1.79,16);
  wall(k,e,9.02,9.67,.01,16,1.92);
  wall(k,e,9.29,11.16,.064,32.93,2.23,-1.24);
  wall(k,e,9.67,e.len+.27,.01,32.3,.30);
  screened(k,e,11.16,e.len-1.42,.56,29.9);
  inset(k,e,4.94,.42,.49,2.5,2.01,1,1);
  for(const c of [2.15,3.48])inset(k,e,c,1.08,3.88,3.03,2.01,1,1);
  k.quad(k.at(e,1.48,3.88,2.02),k.at(e,4.13,3.88,2.02),k.at(e,4.38,2.43,2.39),k.at(e,1.23,2.43,2.39),cast,e.n);
  k.boxF(e,1.23,.061,3.15,2.369,1.88,2.39,stone);
  const sw=k.edge(638.22,696.08,646.44,700.67,[-.49,.87]);
  wall(k,sw,-1.0,sw.len+.05,.01,30.38,.33);
  const turn=k.edge(646.44,700.67,646.77,710.15,[-1,.03]);
  wall(k,turn,-.06,turn.len+.53,.01,30.41,.31);
  const core=k.edge(646.77,710.15,652.84,713.64,[-.49,.87]);
  wall(k,core,-.35,core.len+.1,.01,30.41,.38);
  const south=k.edge(652.84,713.64,662.41,709.96,[.36,.93]);
  wall(k,south,-.10,south.len+.5,.01,30.41,.44);
  for(const c of [3.88,6.5])inset(k,south,c,1.03,23.9,1.12,.53,1,2);
  const court=k.edge(662.41,709.96,670.19,713.87,[-.45,.89]);
  wall(k,court,-.06,court.len+.16,.01,27.02,.31);
  const se=k.edge(670.19,713.87,678.32,709.38,[.48,.87]);
  wall(k,se,-.17,se.len+.29,.01,27,.20);
  // South sign sits below a pair of tall projecting lights, independently of the ramp sign.
  wall(k,se,-.30,1.40,.031,27.6,.66);
  wall(k,se,7.97,se.len+.26,.031,27.6,.66);
  k.boxF(se,1.36,3.54,6.61,6.77,.21,.40,rough);
  for(let t=1.43;t<7.94;t+=.154)panel(k,se,t,t+.034,3.54,10.31,.44,cast);
  wallLetters(k,se,'FACULTY OF INFORMATION',7.34,4.25,.265,.51);
  wallLetters(k,se,'ISCHOOL',3.63,3.88,.26,.51);
  k.quad(k.at(se,1.36,10.31,.4),k.at(se,7.97,10.31,.4),k.at(se,7.97,11.58,1.41),k.at(se,1.36,11.58,1.41),soffit,se.n.clone().setY(-1));
  wall(k,se,1.36,7.97,11.58,20.37,1.41,.21);
  for(const c of [3.16,6.22])inset(k,se,c,1.94,12.21,7.57,1.46,1,4);
  wall(k,se,1.36,7.97,.041,2.03,.82,.19);
  k.quad(k.at(se,1.36,3.54,.4),k.at(se,7.97,3.54,.4),k.at(se,7.97,2.03,.84),k.at(se,1.36,2.03,.84),stone,se.n);
}

function enclosedLink(k:Kit) {
  const f=k.edge(646.35,711.36,651.24,714.15,[-.496,.868]);
  const a=-1.6,b=16.89;
  // Boxed slab ends and down-facing soffits. Tie into the surveyed library face.
  for(const [lo,h,m] of [[9.88,1.17,stone],[13.81,.86,cast],[14.67,.28,metal]] as const)
    k.boxF(f,0,lo,f.len,h,a,b,m);
  k.boxF(f,.19,11.05,f.len-.38,2.76,a,b,metal);
  k.boxF(f,.32,.02,f.len-.64,9.86,a,b,soffit);
  for(const j of [0,f.len]){
    const side=localEdge(k,f,j,a,j,b);
    side.n.copy(f.u).multiplyScalar(j===0?-1:1);
    const n=side.len;
    light(k,side,n/2,n-.04,11.07,13.79,-.157,14,2);
    for(let i=1;i<14;i++)k.boxF(side,i*n/14-.047,11.05,.094,2.76,-.16,-.04,metal);
    for(const y of [10.14,10.88,14.28])panel(k,side,0,n,y,y+.036,.023,joint);
    for(const t of [0,n-.39])k.boxF(side,t,.052,.39,14.598,-.4,.09,stone);
    wall(k,side,.39,n-.39,.005,2.83,-.14,-.38);
    light(k,side,n/2,n-.8,2.83,9.85,-.275,15,2);
    for(let i=1;i<15;i++)k.boxF(side,.36+i*(n-.8)/15,2.84,.08,7,-.28,-.14,metal);
    if(!j){
      const mid=n*.54;
      light(k,side,mid,2.45,2.82,5.23,-.09,2,1);
      k.boxF(side,mid-1.32,5.23,2.64,.13,-.26,.02,metal);
      for(const x of [mid-.14,mid+.14])k.boxF(side,x,3.66,.035,.41,-.082,-.02,cast);
    }
  }
}

function entrance(k:Kit) {
  const f=k.edge(660.6,711.58,657.1,717.67,[.87,.5]);
  const deck=2.88;
  k.boxF(f,-1.41,.035,5.61,deck-.035,-2.33,3.57,rough);
  k.boxF(f,-1.40,deck+.027,5.5,7.093,-2.34,0,metal);
  light(k,f,1.35,5.38,deck,9.96,.03,5,3);
  wall(k,f,-1.61,-.56,deck,10.3,1.14,-1.86);
  light(k,f,2.22,1.22,deck,5.31,.12,1,1);
  k.boxF(f,1.59,5.31,1.26,.12,.036,.23,metal);
  k.boxF(f,1.61,3.74,.037,.49,.14,.21,cast);
  wall(k,f,.68,1.55,deck,10.3,.34,-1.84);
  panel(k,f,-.54,.66,deck,5.27,.1,'paint:#20232a');
  panel(k,f,-.475,.60,deck+.09,5.19,.115,'glass:#151b1f');
  k.boxF(f,-.55,5.27,1.21,.235,.08,.24,'paint:#202632');
  wallLetters(k,f,'140 ST GEORGE ST',.64,5.335,.077,.26,cast);
  k.boxF(f,.98,5.63,.29,.2,.34,.46,metal);
  k.boxF(f,.49,3.79,.032,.41,.14,.22,cast);
  k.boxF(f,-.53,3.95,1.16,.074,.144,.19,metal);
  // Faceted lower corridor between landing and bridge.
  const wing=k.edge(658.56,715.14,651.24,714.15,[0,1]);
  wall(k,wing,0,wing.len,.02,2.85,.15);
  k.boxF(wing,0,2.85,wing.len,7.10,-1.04,.04,metal);
  light(k,wing,wing.len/2,wing.len-.07,2.88,9.9,.084,6,2);
  k.boxF(wing,0,9.95,wing.len,.37,-1.6,.21,cast);
  for(let i=1;i<6;i++)k.boxF(wing,i*wing.len/6-.05,2.89,.10,7,.069,.21,metal);
  for(let i=0;i<16;i++){
    const d=3.57+.36*i;
    k.boxF(f,-1.39,.008,4.73,deck-.18*i-.032,d,d+.36,rough);
    k.boxF(f,-1.4,deck-.18*i-.04,4.75,.04,d+.003,d+.385,stone);
  }
  for(const t of [-1.27,.21,1.8,3.19]){
    for(let i=0;i<16;i+=3) k.boxF(f,t,deck-.18*i-.03,.047,1.01,3.64+i*.36,3.69+i*.36,metal);
    for(const offset of [0,.049]){
      const p=(i:number,h:number)=>k.at(f,t+offset,deck+.96-.18*i+h,3.57+i*.36);
      k.quad(p(0,0),p(16,0),p(16,.057),p(0,.057),metal,offset?f.u:f.u.clone().negate());
      if(!offset)k.quad(p(0,.057),p(16,.057),k.at(f,t+.049,deck+.057+.96-2.88,9.33),k.at(f,t+.049,deck+1.017,3.57),metal);

    }
    k.boxF(f,t,deck+.96,.049,.057,2.73,3.57,metal);
  }
  for(const t of [-1.65,3.35]){
    k.boxF(f,t,.073,.25,deck+.247,-.15,3.57,stone);
    for(let i=0;i<16;i++)k.boxF(f,t,.01,.25,deck+.31-i*.18,3.57+.36*i,3.93+.36*i,stone);
  }
}
function westRamp(k:Kit) {
  const f=k.edge(635.94,686.24,635.83,694.8,[-1,0]);
  // Low ramp parapet follows the inside of walk 266.
  for(let i=0;i<8;i++){
    const h=1.05+i*.148;
    k.boxF(f,i*1.07,.01,1.07,h,.02,.31,rough);
    k.boxF(f,i*1.07,.01,1.07,h-.83,-1.68,.02,stone);
  }
  for(const t of [.42,1.93,3.44]){
    k.boxF(f,t,.03,1.29,1.10,.32,.79,'paint:#287199');
    k.boxF(f,t-.025,1.13,1.34,.13,.32,.81,'paint:#398bc0');
    panel(k,f,t+.19,t+1.09,.75,.89,.834,metal);
  }
}

// Small clusters on the two documented turf edges only.
function planting(k:Kit) {
  function crown(x:number,z:number,r:number,y:number,h:number,mat:string) {
    const f=k.edge(x,z,x+1,z,[0,1]);
    const ring=(i:number,s:number,dy:number)=>k.at(f,s*r*Math.cos(i*Math.PI/3),y+dy,s*r*Math.sin(i*Math.PI/3));
    for(let i=0;i<6;i++){
      const n=f.o.clone().set(Math.cos((i+.5)*Math.PI/3),.2,Math.sin((i+.5)*Math.PI/3));
      k.quad(ring(i,.6,0),ring(i+1,.6,0),ring(i+1,1,h*.38),ring(i,1,h*.38),mat,n);
      k.face([ring(i,1,h*.38),ring(i+1,1,h*.38),k.at(f,.11,y+h,0)],mat,n);
    }
  }
  for(const [z,r] of [[700.85,.57],[701.73,.62],[702.6,.54],[703.39,.52]])
    crown(679.84,z,r,.025,r*1.63,'paint:#586342');
  // July Sussex reverse. Leave the bench and the walk clear of trunks.
  for(const [x,z,r,h] of [[645,675,2.24,4.47],[639,679,1.38,3.19]]){
    const f=k.edge(x,z,x+1,z,[0,1]);
    k.boxF(f,-.105,.004,.21,h,-.105,.105,'paint:#625143');
    panel(k,f,-.105,.105,.004,h,-.105,'paint:#625143');
    crown(x,z,r,h-1.39,r*1.69,'paint:#526738');
    crown(x+.62,z-.28,r*.78,h-.56,r*1.43,'paint:#5d7040');
    crown(x-.73,z+.42,r*.76,h-.82,r*1.38,'paint:#526738');
  }
  const t=k.edge(631,699,632,699,[0,1]);
  k.boxF(t,-.115,0,.23,4.0,-.12,.12,'paint:#665343');
  for(let i=0;i<4;i++)crown(631,699,1.39-i*.23,.56+i*.91,2.47,'paint:#405b37');
  crown(630.54,701.04,.94,.01,1.6,'paint:#77484b');
  crown(629.3,697.2,.53,.01,.59,rough);
  crown(680.53,690.55,.45,.01,.51,rough);
}

const model: BuildingModel = {
  name:'Claude T. Bissell Building',overlay:true,
  facades:[{label:'North Inforum window bays',a:east,b:west,photos:2},
    {label:'West ramp, signed concrete bay',a:[638.33,686.34],b:[638.22,696.08],photos:3},
    {"label":"East ribbed stair core","a":[678.49,688.73],"b":[678.32,709.38],"photos":2},
    {"label":"South court and 140 landing","a":[652.84,713.64],"b":[662.41,709.96],"photos":2},
    {"label":"West corridor to Robarts","a":[646.35,711.36],"b":[638.1,725.8],"photos":2},
    {"label":"East crossing soffit","a":[651.24,714.15],"b":[642.99,728.59],"photos":2},
    {"label":"Sussex west return","a":[656.35,675.9],"b":[638.33,686.34],"photos":2},
    {"label":"South stair splay","a":[670.19,713.87],"b":[678.32,709.38],"photos":2}],
  views:[
    {label:'Bissell · north elevation from above Sussex (LauraMeta)',cam:[705.067,39.567,567.574],
      look:[697.810,37.462,596.683],fov:34.808,imageSize:[960,628],
      ref:"north-laurameta-2026.jpg"},
    {label:'Bissell · projecting Inforum bays from the north lawn (B Sutherland)',cam:[682.293,12.067,673.022],
      look:[667.550,19.880,684.049],fov:60.367,imageSize:[960,717],
      ref:"inforum-sutherland-2011.jpg"},
    {label:'Bissell · approach to the west ramp (LauraMeta)',cam:[605.465,9.888,684.157],
      look:[624.326,10.687,690.762],fov:36.827,imageSize:[960,640],
      ref:"ramp-laurameta-2026.jpg"},
  {"label":"West shoulder","cam":[615,2.4,681],"look":[638,15,691],"fov":48,"imageSize":[720,960],"ref":"west-simonp-2009.jpg"},
  {"label":"Ribbed backing and crossing","cam":[632,9.22,687],"look":[639,11.6,696.15],"fov":69,"imageSize":[960,700],"ref":"link-laurameta-2025.jpg"},
  {"label":"St George stair","cam":[683.51,1.6,724.19],"look":[659,4.6,715.48],"fov":48,"imageSize":[960,640],"ref":"https://www.classfind.com/toronto/1080/bl1.jpg"},
  {"label":"Signed landing","cam":[663.62,4.47,714.41],"look":[660.5,4.39,712.19],"fov":85,"imageSize":[960,640],"ref":"https://www.classfind.com/toronto/1080/bl2.jpg"},
  {"label":"Reverse uphill","cam":[670.36,1.31,717.66],"look":[657,7.02,714.8],"fov":56,"imageSize":[720,960],"ref":"https://cdn-s3.thevarsity.ca/2012/10/Robarts-Remi-Carreiro.jpeg"},
  {"label":"Archival Sussex","cam":[552,31,649],"look":[624,26,725],"fov":50,"imageSize":[960,766],"ref":"https://features.library.utoronto.ca/robarts50/exhibit/architecture/assets/rWFytmZY4T/view-from-sussex-and-huron-2400x1914.jpg"},
  {"label":"Street 0","cam":[660.71,10.52,658.8],"look":[664.47,13.33,678.44],"fov":97,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=irlEaJlOk9q7uU0CUJSE3Q&heading=153&pitch=8&fov=87"},
  {"label":"Street 1","cam":[630.43,5.45,658.39],"look":[642.97,6.85,673.97],"fov":113,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=-k6MlzmJJH2l51v27NHShg&heading=125&pitch=4&fov=85"},
  {"label":"Street 2","cam":[699.77,2.5,694.88],"look":[679.79,6.39,695.88],"fov":119,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=0dZDejfFEfUecEE9ZdqgRQ&heading=251&pitch=11&fov=88"},
  {"label":"Street 3","cam":[697.12,2.5,690.96],"look":[677.14,6.39,691.96],"fov":108,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=KUFrgWcRX3AXOiitmFrw1Q&heading=251&pitch=11&fov=75"},
  {"label":"Street 4","cam":[682.46,1.68,733],"look":[664.5,4.14,724.18],"fov":113,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=lo-SZjtEtVX_xplJ1UT43g&heading=280&pitch=7&fov=87"},
  {"label":"NW","cam":[647,1.4,670],"look":[657,7,678],"fov":85,"imageSize":[960,600]},
  {"label":"NE","cam":[685,1.4,683],"look":[677,7,690],"fov":87,"imageSize":[960,600]},
  {"label":"West toe","cam":[630,1.35,681],"look":[638,6,693],"fov":78,"imageSize":[960,600]},
  {"label":"West turn","cam":[636,1.35,705],"look":[639,6,695],"fov":79,"imageSize":[960,600]},
  {"label":"Southwest joint","cam":[640,1.4,712],"look":[647,6,711],"fov":88,"imageSize":[960,600]},
  {"label":"West bearing","cam":[630.5,1.47,718.5],"look":[638.7,7,725],"fov":88,"imageSize":[960,600]},
  {"label":"East bearing","cam":[649,1.4,726],"look":[643.45,7.47,727.9],"fov":91,"imageSize":[960,600]},
  {"label":"East joint","cam":[657,1.4,718],"look":[652,7,714],"fov":89,"imageSize":[960,600]},
  {"label":"Underside","cam":[647,1.27,725],"look":[645,10.5,722.43],"fov":86,"imageSize":[960,600]},
  {"label":"Stair foot","cam":[671,1.4,718],"look":[661,4,712],"fov":82,"imageSize":[960,600]},
  {"label":"Court return","cam":[680,1.4,717],"look":[674,6,710],"fov":90,"imageSize":[960,600]},
  {"label":"South approach","cam":[686,1.5,730],"look":[664,7,714],"fov":85,"imageSize":[960,600]},
  {"label":"North approach","cam":[686,1.5,681],"look":[679,6,704],"fov":87,"imageSize":[960,600]},
  {"label":"West approach","cam":[621,1.5,690],"look":[639,6,699],"fov":85,"imageSize":[960,600]},
  ],
  build(k) { northElevation(k); signedWestBay(k); shoulders(k); enclosedLink(k); entrance(k); westRamp(k); planting(k); },
};
export default model;

