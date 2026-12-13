import {Vector3} from 'three';
import type {Frame,Kit,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
import {facadeInscription} from '../kit/facadeInscription';
const pale='longBrick:#c7bba4,#c3b6a0',cream='ashlar:#d1c19c',white='paint:#c7c8b8',silver='metal:#a4ada6';
const red='brick:#d88973,#c27762',stone='ashlar:#ab9184',glass='glass:#405c61',aqua='paint:#547d78',ink='paint:#414946';
const up=new Vector3(0,1,0);
type PT=[number,number,number];
type Opening={x:number,y:number,w:number,h:number,depth:number,shape?:'round'|'louvers'|'arch',cols?:number,rows?:number,spandrel?:boolean,lite?:string,niche?:boolean};
const fwall=(k:Kit,a:V2,b:V2,n:V2)=>k.edge(...a,...b,n);
function pane(k:Kit,f:Frame,l:number,r:number,y:number,h:number,z:number,mat:string){
  k.quad(k.at(f,l,y,z),k.at(f,r,y,z),k.at(f,r,h,z),k.at(f,l,h,z),mat,f.n);
}
function slab(k:Kit,f:Frame,l:number,r:number,y:number,b:number,z:number,mat:string,down=false){
  k.quad(k.at(f,l,y,b),k.at(f,r,y,b),k.at(f,r,y,z),k.at(f,l,y,z),mat,down?up.clone().negate():up);
}
function cheek(k:Kit,f:Frame,x:number,y:number,h:number,b:number,z:number,mat:string){
  k.quad(k.at(f,x,y,b),k.at(f,x,y,z),k.at(f,x,h,z),k.at(f,x,h,b),mat);
}
function rect(l:number,r:number,b:number,h:number):V2[]{return [[l,b],[r,b],[r,h],[l,h]];}
function path(o:Opening):V2[]{
 if(o.shape==='arch')return [[o.x-o.w/2,o.y],[o.x+o.w/2,o.y],...Array.from({length:13},(_,j):V2=>[o.x+o.w/2*Math.cos(j*Math.PI/12),o.y+o.h*.32+o.h*.68*Math.sin(j*Math.PI/12)])];
 if(o.shape!=='round')return rect(o.x-o.w/2,o.x+o.w/2,o.y,o.y+o.h);
 return Array.from({length:24},(_,j)=>[o.x+Math.cos(j*Math.PI/12)*o.w*.5,o.y+o.h*.5*(1+Math.sin(j*Math.PI/12))]);
}
function pts(k:Kit,f:Frame,poly:V2[],z:number){return poly.map(([x,y])=>k.at(f,x,y,z));}
function sheet(k:Kit,f:Frame,poly:V2[],z:number,mat:string,holes:Opening[]=[]){
 k.face(pts(k,f,poly,z),mat,f.n,holes.map(o=>pts(k,f,path(o),z)));
}
function opening(k:Kit,f:Frame,o:Opening,z:number,mat:string){
 const line=path(o),b=z-o.depth,l=o.x-o.w/2,r=o.x+o.w/2,top=o.y+o.h;
 for(let i=0;i<line.length;i++){
  const a=line[i],c=line[(i+1)%line.length];
  k.quad(k.at(f,...a,z),k.at(f,...c,z),k.at(f,...c,b),k.at(f,...a,b),mat);
 }
 if(o.shape==='arch'){sheet(k,f,line,b,ink);return;}
 if(o.shape==='louvers'){
  for(const t of [1/3,2/3])pane(k,f,l+t*o.w-.035,l+t*o.w+.035,o.y,top,b+.079,silver);
  pane(k,f,l,r,o.y,top,b,ink);
  for(let y=o.y+.11;y<top;y+=.135)pane(k,f,l,r,y,y+.037,b+.063,silver);
 }else{
  if(o.niche){
   const iw=o.w*.70,low=o.y+.36,head=o.y+2.54;
   pane(k,f,l,r,head,top,b,stone);pane(k,f,l,r,o.y,low,b,stone);
   pane(k,f,l,o.x-iw/2,low,head,b,stone);pane(k,f,o.x+iw/2,r,low,head,b,stone);
   pane(k,f,o.x-iw/2,o.x+iw/2,low,head,b,o.lite??glass);
  }else sheet(k,f,line,b,o.lite??glass);
  if(o.shape==='round'){
   for(let j=0;j<24;j++){
    const rp=(i:number,s:number)=>k.at(f,o.x+s*Math.cos(i*Math.PI/12)*o.w*.5,o.y+o.h/2+s*Math.sin(i*Math.PI/12)*o.h*.5,z+.027);
    k.quad(rp(j,1),rp(j+1,1),rp(j+1,1.085),rp(j,1.085),white,f.n);
   }
   pane(k,f,o.x-.072,o.x+.072,o.y-.22,o.y+.02,z+.06,silver);
   return;
  }
  if(o.spandrel)pane(k,f,l,r,o.y,o.y+o.h*.35,b+.018,aqua);
  for(let i=1;i<(o.rows??1);i++){const y=o.y+i*o.h/(o.rows??1);pane(k,f,l,r,y-.029,y+.029,b+.057,silver);}
  for(let i=1;i<(o.cols??1);i++){const x=l+i*o.w/(o.cols??1);pane(k,f,x-.027,x+.027,o.y,top,b+.068,silver);}
  if(o.spandrel)pane(k,f,l,r,o.y+.35*o.h-.023,o.y+.35*o.h+.023,b+.049,silver);
 }
 k.boxF(f,l-.04,o.y-.071,o.w+.08,.067,z-.012,z+.155,'concrete:#a99f88');
}
function wall(k:Kit,f:Frame,l:number,r:number,y:number,h:number,z:number,mat:string,holes:Opening[]){
 sheet(k,f,rect(l,r,y,h),z,mat,holes);
 for(const o of holes)opening(k,f,o,z,mat);
}
function pier(k:Kit,f:Frame,x:number,w:number,y:number,h:number,b:number,z:number,mat:string){
 k.boxF(f,x,y,w,h-y,b,z,mat);
}
function rod(k:Kit,f:Frame,a:PT,b:PT,width:number,mat:string){
 const p=k.at(f,...a),q=k.at(f,...b),axis=q.clone().sub(p).normalize();
 const u=new Vector3().crossVectors(axis,Math.abs(axis.y)<.95?up:f.n).normalize().multiplyScalar(width/2);
 const v=new Vector3().crossVectors(axis,u).normalize().multiplyScalar(width/2);
 const ring=(c:Vector3,i:number)=>c.clone().addScaledVector(u,Math.cos(i*Math.PI/3)).addScaledVector(v,Math.sin(i*Math.PI/3));
 for(let j=0;j<6;j++)k.quad(ring(p,j),ring(p,j+1),ring(q,j+1),ring(q,j),mat,ring(p,j+.5).sub(p));
}
function glazing(k:Kit,f:Frame,l:number,r:number,y:number,h:number,z:number,cols:number,rows:number){
 pane(k,f,l,r,y,h,z,glass);
 for(let i=0;i<=cols;i++){const x=l+(r-l)*i/cols;pane(k,f,x-.045,x+.045,y,h,z+.095,silver);}
 for(let i=0;i<=rows;i++){const v=y+(h-y)*i/rows;pane(k,f,l,r,v-.038,v+.038,z+.075,silver);}
}
function roofFrame(k:Kit,f:Frame,l:number,r:number,h:number,z:number){
 for(let x=l;x<r-.8;x+=7.42){
  const end=Math.min(x+7.0,r);
  for(const xx of [x,end])rod(k,f,[xx,h,z],[xx,h+2.25,z],.052,silver);
  rod(k,f,[x,h+2.23,z],[end,h+2.23,z],.055,silver);
  rod(k,f,[x,h+.15,z],[end,h+2.18,z],.054,silver);
  rod(k,f,[x,h+1.26,z],[end,h+1.26,z],.062,silver);
  for(let i=0;i<6&&x+.45*i+1<end;i++)rod(k,f,[x+1+.45*i,h,z-.15],[x+1+.45*i,h+3.13,z-.15],.119,white);
 }
}
const pitch=1.809,width=0.666,upperSill=10.178,winHeight=2.483,lowerSill=6.31;
function willcocks(k:Kit){
 const east=fwall(k,[490.51,1062.30],[529.66,1062.29],[0,-1]);
 const west=fwall(k,[461.71,1063.20],[485.72,1063.20],[0,-1]);
 function run(f:Frame,l:number,r:number,n:number,p:number,first:number,z:number){
  const windows:Opening[]=[];
  for(let i=0;i<n;i++){
   const x=first+i*p;
   windows.push({x,y:14.36,w:1.24,h:1.24,depth:.34,shape:'round'});
   for(const y of [lowerSill,upperSill])windows.push({x,y,w:width,h:winHeight,depth:.33});
   if(i%2===0)windows.push({x,y:1.40,w:width+.04,h:3.08,depth:.45});
  }
  wall(k,f,l,r,.05,5.16,z,cream,windows.filter(o=>o.y<5));
  wall(k,f,l,r,13.51,17.50,z,pale,windows.filter(o=>o.shape==='round'));
  let from=l;
  for(let i=0;i<n;i++){
   const x=first+i*p,a=x-p*.39,b=x+p*.39;
   pane(k,f,from,a,5.16,13.51,z,pale);
   wall(k,f,a,b,5.16,13.51,z,cream,windows.filter(o=>o.x===x&&o.y>5&&o.y<13.51));
   from=b;
  }
  pane(k,f,from,r,5.16,13.51,z,pale);
  k.boxF(f,l,17.51,r-l,.11,z-.03,z+.13,white);
  slab(k,f,l,r,17.628,-.04,z+.13,white);
  roofFrame(k,f,l+.32,r-.29,17.65,z-.34);
 }
 run(east,0,east.len+.44,21,pitch,1.894,1.66);
 cheek(k,east,east.len+.44,-.08,17.50,-.1,1.66,pale);
 cheek(k,west,0,-.08,17.50,-.1,1.54,pale);
 run(west,0,15.03,8,1.83,1.06,1.54);
 // The pale projecting block on the west side of the glazed seam shelters the passage.
 const l=15.04,r=west.len+.29,z=1.55;
 const windows:Opening[]=[];
 for(const y of [5.8,9.45,13.08]){
  windows.push({x:l+2.45,y,w:3.75,h:2.90,depth:.28,cols:4,spandrel:true});
  windows.push({x:l+6.75,y,w:3.10,h:2.90,depth:.28,cols:3,spandrel:true});
 }
 wall(k,west,l,r,4.74,17.5,z,cream,windows);
 for(const [a,b] of [[l,l+.72],[r-.75,r]])wall(k,west,a,b,.05,4.74,z,cream,[]);
 slab(k,west,l+.72,r-.75,4.74,.10,z,stone,true);
 pane(k,west,l+.71,r-.74,-.11,4.75,.4,'paint:#302a25');
 for(const x of [l+.86,r-1.63])pier(k,west,x,.66,-.09,4.72,.30,.66,cream);
 k.boxF(west,l+.71,4.69,r-l-1.45,.29,.28,z+.08,stone);
 cheek(k,west,l+.72,.08,4.74,.12,z,cream);cheek(k,west,r-.75,.08,4.74,z,.12,cream);
 const joint=fwall(k,[485.76,1068.17],[490.50,1068.17],[0,-1]);
 glazing(k,joint,-.09,joint.len+.05,-.09,18.16,4.45,3,12);
 slab(k,joint,-.09,joint.len+.05,18.22,-.11,4.51,white);
 for(const x of [0,joint.len])cheek(k,joint,x,17.39,18.21,-.1,4.45,glass);
 cheek(k,east,-.051,-.08,17.51,-5.88,1.66,pale);cheek(k,west,r,.08,17.48,-4.39,z,cream);
 for(const h of [4.11,8.31,12.51,16.72])slab(k,joint,0,joint.len,h,4.48,4.65,white);
 const green=fwall(k,[463.8,1062.55],[485.7,1062.55],[0,-1]);
 glazing(k,green,.18,green.len-.18,17.73,20.54,.62,15,3);
 const pt=(x:number,y:number,z:number)=>k.at(green,x,y,z);
 k.quad(pt(.18,20.55,.62),pt(green.len-.18,20.55,.62),pt(green.len-.18,21.94,-1.78),pt(.18,21.94,-1.78),'glass:#789292',up);
 for(let i=0;i<=15;i++){const u=.18+i*(green.len-.36)/15;rod(k,green,[u,20.59,.65],[u,21.99,-1.78],.079,silver);}
 roofFrame(k,green,.4,green.len-.15,20.66,-1.85);
 for(let i=1;i<=13;i++){
  const a=.18+i*(green.len-.36)/15;
  for(const y of [18.27,19.33])pane(k,green,a-.102,a+.102,y,y+.081,.744,'paint:#ffdb99');
 }
 // Visible glazed return and eave structure above the passage.
 for(const x of [.18,green.len-.18]){
  cheek(k,green,x,17.73,20.55,-1.78,.62,'glass:#789292');
  for(const z of [-1.78,-.58,.62])rod(k,green,[x,17.73,z],[x,20.56,z],.074,silver);
  for(const y of [18.65,19.60,20.55])rod(k,green,[x,y,-1.78],[x,y,.62],.076,silver);
 }
 for(let x=1.05;x<green.len-.4;x+=2.85){
  rod(k,green,[x,17.79,.66],[x+1.19,20.48,.66],.045,silver);
  pane(k,green,x-.14,x+.14,19.20,19.26,.73,'paint:#dac69b');
 }
 const end=fwall(k,[529.66,1062.29],[529.71,1075.32],[1,0]),zEnd=.50;
 for(const a of [1.18,6.78]){
  k.boxF(end,a,-.083,5,1.97,.86,1.38,cream);
  k.boxF(end,a-.03,1.872,5.06,.115,.80,1.41,stone);
 }
 const endHoles:Opening[]=[2.62,6.68,10.67,14.51].map(y=>({x:11.51,y,w:.49,h:.55,depth:.28}));
 wall(k,end,-1.66,end.len,.04,5.70,zEnd,cream,endHoles.filter(o=>o.y<5));
 wall(k,end,-1.66,end.len,5.70,17.51,zEnd,pale,endHoles.filter(o=>o.y>5));
 cheek(k,end,end.len,-.09,17.5,-.22,zEnd,pale);
 const gable:V2[]=[[-1.66,17.513],[end.len,17.513],[end.len-1.60,20.82],[.80,20.82]];
 sheet(k,end,gable,zEnd,pale);
 for(let i=1;i<gable.length;i++){const a=gable[i],b=gable[(i+1)%gable.length];k.quad(k.at(end,...a,zEnd),k.at(end,...b,zEnd),k.at(end,...b,-.18),k.at(end,...a,-.18),cream);}
 for(const y of [3.65,7.68,11.79,15.79])pane(k,end,-1.65,end.len,y,y+.047,zEnd+.025,cream);
}
function huron(k:Kit){
 const f=fwall(k,[545.98,1075.83],[546.20,1138.21],[1,0]),z=.78;
 const n=22,p=2.43,x0=1.38,last=x0+(n-1)*p;
 const apertures:Opening[]=[];
 for(let i=0;i<n;i++){
  const x=x0+i*p;
  for(let j=0;j<5;j++)apertures.push({x,y:3.36+j*2.82,w:1.49,h:2.32,depth:.46,spandrel:true});
 }
 for(let i=0;i<n/2;i++)apertures.push({x:x0+p*(2*i+.5),y:.55,w:4.26,h:2.03,depth:.26,cols:4,spandrel:true});
 wall(k,f,-.10,last+1.15,.038,17.50,z,pale,apertures);
 for(let i=0;i<n;i++)pier(k,f,x0+i*p+.88,.14,3.17,17.36,z+.008,z+.17,cream);
 for(let j=0;j<6;j++)pane(k,f,-.09,last+1.14,2.91+j*2.82,3.13+j*2.82,z+.04,cream);
 slab(k,f,-.10,last+1.14,17.53,-.02,z+.15,cream);
 roofFrame(k,f,.15,last+.78,17.55,z-.39);
 const e=fwall(k,[545.98,1075.83],[533.02,1075.83],[0,-1]);
 wall(k,e,-.78,4.37,.055,17.5,.44,pale,[]);
 glazing(k,e,4.38,7.03,.23,20.35,.26,3,13);
 wall(k,e,7.045,e.len,.055,20.55,.45,pale,[]);
 slab(k,e,4.35,e.len,20.58,-.05,.62,cream);
 for(let i=0;i<3;i++)pier(k,e,4.39+i*1.27,.065,.25,20.34,.19,.46,silver);
 // Short sloping accessible approach at the glazed seam.
 cheek(k,f,last+1.15,-.11,17.50,-.15,z,pale);
 cheek(k,f,-.10,-.08,17.50,-.48,z,pale);
 for(const x of [4.37,7.04])cheek(k,e,x,.08,20.36,.235,.45,cream);
 const l=3.0,r=8.7;
 for(let j=0;j<27;j++){const x=l+j*.216,y=.09+.64*j*.216/(r-l);rod(k,e,[x,y,2.25],[x,y+.87,2.25],.025,silver);}
 k.quad(k.at(e,l,-.12,2.27),k.at(e,r,-.12,2.27),k.at(e,r,.73,2.27),k.at(e,l,.09,2.27),stone);
 cheek(k,e,r,-.08,.73,.76,2.27,stone);
 k.boxF(e,4.41,.01,2.57,.42,.315,.74,stone);
 glazing(k,e,4.5,6.94,.43,2.93,.37,2,2);
 k.quad(k.at(e,l,.09,.76),k.at(e,r,.73,.76),k.at(e,r,.73,2.27),k.at(e,l,.09,2.27),'concrete:#a9a79b',up);
 for(let i=0;i<=5;i++){const x=l+(r-l)*i/5,y=.09+.64*i/5;rod(k,e,[x,y,2.25],[x,y+.87,2.25],.042,silver);}
 rod(k,e,[l,.96,2.25],[r,1.60,2.25],.050,silver);
}
function bancroft(k:Kit){
 const f=fwall(k,[481.79,1155.26],[505.16,1155.26],[0,-1]),z=1.51;
 const left:Opening[]=[];
 for(const x of [1.66,5.0,7.56]){
  left.push({x,y:1.10,w:1.60,h:3.15,depth:.37,cols:2,rows:2});
  left.push({x,y:6.17,w:1.34,h:1.68,depth:.37});
 }
 wall(k,f,.035,9.07,.06,9.70,z,red,left);

 const right:Opening[]=[];
 for(const x of [16.8,21.1]){
  right.push({x,y:1.10,w:2.50,h:3.16,depth:.43,cols:2,rows:2});
  right.push({x,y:6.2,w:1.45,h:1.63,depth:.47});
 }
 wall(k,f,14.725,19.15,.06,9.70,z,red,right.filter(o=>o.x<19));
 wall(k,f,20.03,f.len,.06,9.70,z,red,right.filter(o=>o.x>20));
 glazing(k,f,19.16,20.02,.31,9.58,z-.16,1,6);
 cheek(k,f,19.15,.32,9.6,z-.16,z,red);cheek(k,f,20.03,.32,9.6,z,z-.16,red);
 for(const [a,b] of [[.035,9.07],[14.725,f.len]]){
  for(const y of [.83,5.36,9.38])pane(k,f,a,b,y,y+.13,z+.026,stone);
  slab(k,f,a,b,9.761,-.04,z+.065,stone);
 }
 for(const o of [...left,...right])k.boxF(f,o.x-o.w/2-.06,o.y+o.h+.007,o.w+.12,.18,z+.01,z+.075,cream);
 // The north spur steps back at the atrium. The metal/stone portal sits inside that glass.
 const a=9.08,b=14.72,c=11.84,bg=2.54,front=3.17,sill=.42;
 pane(k,f,a,b,-.09,.43,bg-.03,stone);
 glazing(k,f,a,b,4.52,11.38,bg,4,4);
 glazing(k,f,a,c-1.39,sill,4.49,bg,1,3);
 glazing(k,f,c+1.39,b,sill,4.49,bg,1,3);
 for(const x of [c-1.38,c+1.14])pier(k,f,x,.24,sill,4.56,bg-.12,front,stone);
 k.boxF(f,c-1.40,4.23,2.80,.32,bg-.13,front+.025,cream);
 glazing(k,f,c-1.13,c+1.13,sill,4.22,2.19,2,1);
 pane(k,f,c-1.13,c+1.13,3.51,3.59,2.26,silver);
 for(const x of [c-.17,c+.17])rod(k,f,[x,1.46,2.32],[x,1.87,2.32],.04,silver);
 slab(k,f,c-1.24,c+1.24,sill,2.17,front+.22,stone);
 for(let j=0;j<3;j++)k.boxF(f,c-1.53,.025,3.06,(j+1)*.13,front+.24+(2-j)*.31,front+.545+(2-j)*.31,stone);
 for(const x of [c-1.50,c+1.50])rod(k,f,[x,1.21,front+.24],[x,.86,front+1.16],.048,ink);
 for(const x of [a,b]){cheek(k,f,x,-.12,9.72,z-.06,bg,red);cheek(k,f,x,9.73,11.4,1.09,bg,glass);pier(k,f,x-.035,.07,.18,11.38,bg+.025,bg+.15,silver);}
 for(const x of [.035,f.len])cheek(k,f,x,-.1,9.7,-.24,z,red);
 for(const x of [c-1.50,c+1.50])for(const [h,t] of [[1.21,.24],[.86,1.16]])rod(k,f,[x,.07,front+t],[x,h,front+t],.048,ink);
 k.boxF(f,c-1.15,.389,2.3,.057,2.21,front+.28,'paint:#cf9b43');
 for(const x of [c-1.135,c+1.135])cheek(k,f,x,.42,4.24,2.17,front,stone);
 slab(k,f,c-1.15,c+1.15,4.218,2.17,front,stone,true);
 const sign=fwall(k,[500.16,1155.26],[498.80,1155.26],[0,-1]);
 // This shallow freestanding wayfinding panel faces north.
 k.boxF(sign,.10,-.08,1.50,3.32,2.40,2.49,'paint:#cbc4aa');
 facadeInscription(k,sign,'EARTH SCIENCES',.85,1.68,.082,2.502,ink,.083);
 facadeInscription(k,sign,'BANCROFT',.85,.64,.12,2.503,ink,.112);
}
function drum(k:Kit){
 const center:V2=[515.76,1165.40],rx=10.93,rz=13.41;
 const pt=(angle:number,y:number,out:number)=>{
  const a=angle*Math.PI/180;return new Vector3(center[0]+(rx+out)*Math.sin(a),y,center[1]-(rz+out)*Math.cos(a));
 };
 const arc=(a:number,b:number,lo:number,hi:number,out:number,mat:string)=>{
  const slices=Math.max(1,Math.ceil((b-a)/6));
  for(let j=0;j<slices;j++){
   const u=a+(b-a)*j/slices,v=a+(b-a)*(j+1)/slices,n=pt((u+v)/2,0,out).sub(new Vector3(center[0],0,center[1]));
   k.quad(pt(u,lo,out),pt(v,lo,out),pt(v,hi,out),pt(u,hi,out),mat,n);
  }
 };
 for(let i=-2;i<7;i++){
  const a=-158+i*29,b=a+29,left=a+3.0,right=b-3.0,outer=1.63;
  arc(a,b,-.12,5.40,.52,'paint:#816c5d');
  for(const y of [.72,1.04,1.34])arc(a+4.26,b-3.02,y,y+.045,.71,ink);
  for(const position of [a+4.3,a+14.5,b-3.1])arc(position,position+.33,.18,1.38,.72,ink);
  arc(a,a+4.25,-.1,5.42,outer,stone);arc(b-3.0,b,-.1,5.42,outer,stone);
  for(const edge of [a+4.25,b-3.0])k.quad(pt(edge,-.12,.48),pt(edge,-.12,outer),pt(edge,5.42,outer),pt(edge,5.42,.48),stone);
  for(let j=0;j<5;j++){const u=a+(b-a)*j/5,v=a+(b-a)*(j+1)/5;k.quad(pt(u,5.40,.15),pt(v,5.40,.15),pt(v,5.40,outer),pt(u,5.40,outer),stone,up.clone().negate());}
  arc(a,b,5.42,6.54,outer,stone);
  const openings=[[6.54,9.52],[10.92,13.52],[17.44,20.13]];
  let previous=6.54;
  for(const [y,h] of openings){
   if(y>previous)arc(a,b,previous,y,outer,red);
   arc(a,left,y,h,outer,red);arc(right,b,y,h,outer,red);
   const start=pt(left,0,outer),end=pt(right,0,outer),vec=pt((a+b)/2,0,outer);
   const f=fwall(k,[start.x,start.z],[end.x,end.z],[vec.x-center[0],vec.z-center[1]]);
   const op:Opening={x:f.len/2,y,w:f.len,h:h-y,depth:.29,cols:3,shape:y>17?'louvers':undefined};
   opening(k,f,op,0,red);
   for(const yy of [y,h])for(let j=0;j<4;j++){
    const u=left+(right-left)*j/4,v=left+(right-left)*(j+1)/4;
    k.quad(pt(u,yy,outer),pt(v,yy,outer),k.at(f,f.len*(j+1)/4,yy,-.02),k.at(f,f.len*j/4,yy,-.02),stone,yy===y?up:up.clone().negate());
   }
   previous=h;
  }
  arc(a,b,20.13,21.12,outer,red);
  for(let j=0;j<5;j++){
   const u=a+(b-a)*j/5,v=a+(b-a)*(j+1)/5;
   k.quad(pt(u,21.12,-.13),pt(v,21.12,-.13),pt(v,21.12,outer),pt(u,21.12,outer),stone,up);
  }
  for(const y of [5.78,6.21,10.24,14.15,15.50,16.19,21.14])arc(a,b,y,y+.067,outer+.055,stone);
 }
}

// Taylor, Architectural Record February 1991, printed pp.108–109.
// The plan locates these two ends. The banner photo does not identify this corner.
function geology(k:Kit){
 const f=fwall(k,[546.26,1155.25],[546.49,1219.54],[1,0]),z=1.04,L=f.len+1;
 const lights:Opening[]=[],bays:Opening[]=[],feet:Opening[]=[];
 for(let i=0;i<24;i++){
  const x=1.43+i*2.71;
  lights.push({x,y:14.24,w:1.35,h:1.35,depth:.31,shape:'round'});
  for(const y of [6.7,10.52])bays.push({x,y,w:1.1,h:2.23,depth:.34});
  if(![1,6,11,16,21].includes(i))feet.push({x,y:1.54,w:1.82,h:3.24,depth:.63});
  if(i>4&&i<22)feet.push({x,y:.075,w:1.11,h:.92,shape:'arch',depth:.26});
  if(i%2===0)pier(k,f,x+1.29,.22,5.42,15.1,z-.02,z+.046,pale);
 }
 wall(k,f,0,L,-.14,5.42,z,cream,feet);
 wall(k,f,0,L,5.42,13.55,z,cream,bays);
 wall(k,f,0,L,13.55,17.55,z,pale,lights);
 cheek(k,f,0,-.13,17.55,-.1,z,pale);
 for(const y of [5.16,9.75,13.42,17.34])k.boxF(f,0,y,L,.116,z-.03,z+.089,y>17?silver:stone);
 k.quad(k.at(f,0,17.55,z),k.at(f,L,17.55,z),k.at(f,L,20.68,-2.41),k.at(f,0,20.68,-2.41),white,up);
 slab(k,f,0,L,20.68,-11.39,-2.41,white);
  k.quad(k.at(f,0,17.55,-12.83),k.at(f,L,17.55,-12.83),k.at(f,L,20.68,-11.39),k.at(f,0,20.68,-11.39),white,up);
 sheet(k,fwall(k,[533.43,1155.25],[546.26,1155.25],[0,-1]),[[0,17.55],[13.87,17.55],[10.42,20.68],[1.44,20.68]],.055,white);
 roofFrame(k,f,1,L-1,20.67,-6.94);
 const g=fwall(k,[533.66,1219.54],[546.49,1219.54],[0,1]),w=g.len+1.044;
 wall(k,g,0,w,-.14,17.55,1,pale,[4.47,8.61,12.64,16.67].map(y=>({x:.98,y,w:.58,h:.57,depth:.24})));
 for(const y of [4.17,8.33,12.42,16.38])pane(k,g,.02,w,y,y+.055,1.025,cream);
 const top:V2[]=[[0,17.55],[w,17.55],[w-3.45,20.68],[1.44,20.68]];
 sheet(k,g,top,1,pale);
 cheek(k,g,0,-.14,17.55,-3.49,1,pale);
 for(let i=2;i<4;i++){const a=top[i],c=top[(i+1)%4];k.quad(k.at(g,...a,1),k.at(g,...c,1),k.at(g,...c,-.23),k.at(g,...a,-.23),pale);}
 // Low brick walls beside the end and the narrow grass verge, clear of path 751.
 for(const [a,c] of [[.07,5.83],[6.55,12.74]]){
  pier(k,g,a,c-a,-.09,1.39,1.13,1.58,cream);
  k.boxF(g,a-.025,1.388,c-a+.05,.094,1.09,1.62,'concrete:#bfb296');
 }
 k.boxF(f,4.6,-.068,58,.138,2.34,4.19,'litSurface:#637444');
 k.boxF(f,4.54,-.045,58.12,.132,2.22,2.335,'concrete:#afa99c');
}
function ursula(k:Kit){
 const g=fwall(k,[512.57,1225.12],[531.34,1225.11],[0,1]),w=g.len+.91,z=1.42;
 const side=fwall(k,[531.34,1225.11],[531.3,1216.13],[1,0]),holes:Opening[]=[];
 for(const y of [6.02,10.04,14.06])for(let i=0;i<5;i++){
  const x=4.39+i*3.34;
  holes.push({x,y,w:2.52,h:3.02,depth:.27,spandrel:true});
  pane(k,g,x-1.26,x+1.26,y+2.43,y+2.99,z-.23,aqua);
  k.boxF(g,x-1.33,y+3.015,2.66,.089,z-.015,z+.12,cream);
 }
 wall(k,g,2.41,w,5,17.64,z,red,holes);
 wall(k,side,-1.42,9.04,5,17.64,.91,red,[]);
 for(const y of [5.12,9.31,13.31,17.48]){
  k.boxF(g,2.41,y,w-2.41,.19,z-.024,z+.04,y>17?silver:stone);
  pane(k,side,-1.41,9,y,y+.19,.94,stone);
 }
 slab(k,g,2.41,w,17.69,-.16,z,white);
 slab(k,side,-1.4,9,17.701,-.11,.91,white);
 // City is solid behind the arcade. Line the recess, never imply a playable link.
 const shade='paint:#463a36';
 pane(k,g,2.41,w-.88,-.12,5.01,.17,shade);
 pane(k,side,-.14,9,-.12,5.01,.16,shade);
 slab(k,g,2.41,w,5,.15,z,stone,true);
 slab(k,side,-.145,9,5,.135,.91,stone,true);
 for(const x of [2.41,7.99,13.38,w-1.12]){
  pier(k,g,x,1.12,-.11,5.04,.094,z+.055,stone);
  k.boxF(g,x-.045,-.1,1.21,.33,.082,z+.11,ink);
 }
 cheek(k,g,2.41,5,17.64,-.1,z,red);
 cheek(k,side,9,-.08,17.64,-.16,.91,red);
}
function court(k:Kit){
 const f=fwall(k,[496.31,1208.44],[505.34,1206.65],[.2,1]);
 const gable:V2[]=[[0,9.77],[6.42,9.77],[6.42,10.14],[3.19,15.23],[0,10.14]];
 wall(k,f,0,6.42,-.12,9.77,.81,red,[]);
 const eye:Opening={x:3.19,y:11.82,w:.85,h:.85,depth:.26,shape:'round'};
 sheet(k,f,gable,.81,red,[eye]);opening(k,f,eye,.81,red);
 pane(k,f,3.163,3.217,11.82,12.67,.61,silver);pane(k,f,2.77,3.61,12.21,12.27,.63,silver);
 for(let i=1;i<5;i++){const a=gable[i],c=gable[(i+1)%5];k.quad(k.at(f,...a,.81),k.at(f,...c,.81),k.at(f,...c,-.39),k.at(f,...a,-.39),stone);}
 for(const y of [1.15,5.12,9.25])pane(k,f,0,6.41,y,y+.11,.84,stone);
 cheek(k,f,0,-.12,9.77,-.35,.81,red);cheek(k,f,6.42,-.12,9.77,.22,.81,red);
 glazing(k,f,6.42,8.5,.04,9.69,.25,2,6);
 pier(k,f,8.51,.72,-.14,10.52,-.25,1.05,stone);
 // Court understory and boulders, under the existing canopy.
 const shrub=fwall(k,[506.33,1177.95],[509.73,1180.34],[-.6,.8]);
 for(const [x,h] of [[0,.38],[.79,.77],[1.52,1.64],[2.17,.93],[2.88,.32]]){
  for(let j=0;j<3;j++){
   const u=x+.18+j*.22,depth=.27+(j%2)*.24,high=h*(.85+.36*(j%2));
   const v=(i:number,y:number,w:number)=>k.at(shrub,u+w*Math.cos(i*Math.PI/3),y,depth+w*Math.sin(i*Math.PI/3));
   for(let i=0;i<6;i++){
    const leaf=i===1||i===3?'litSurface:#637444':'litSurface:#486032';
    k.quad(v(i,-.05,.21),v(i+1,-.05,.21),v(i+1,.63*high,.35),v(i,.63*high,.35),leaf);
    k.quad(v(i,.63*high,.35),v(i+1,.63*high,.35),v(i+1,high,.06),v(i,high,.06),leaf);
   }
  }
 }
 const bed=fwall(k,[510.3,1180.38],[514.22,1181.16],[0,1]);
 for(const [x,h,z] of [[0,.27,.19],[.76,.38,.09],[1.44,.24,.26],[2.27,.34,.09],[3.1,.27,.18]]){
  k.boxF(bed,x,-.055,.74,h,z,z+.63,'litSurface:#486032');
 }
 for(const x of [.46,2.69])k.boxF(bed,x,-.08,.61,.48,.43,.96,'concrete:#988d79');
}
const model:BuildingModel={name:'Earth Sciences Centre',overlay:true,facades:[
  {
    "label": "Willcocks · measured porthole wing",
    "a": [
      490.51,
      1062.3
    ],
    "b": [
      529.66,
      1062.29
    ],
    "photos": 4
  },
  {
    "label": "Willcocks · east gabled cheek",
    "a": [
      529.66,
      1062.29
    ],
    "b": [
      529.71,
      1075.32
    ],
    "photos": 1
  },
  {
    "label": "Huron · north wing piers and glazed end",
    "a": [
      545.98,
      1075.83
    ],
    "b": [
      546.2,
      1138.21
    ],
    "photos": 1
  },
  {
    "label": "5 Bancroft · red brick and recessed entrance",
    "a": [
      481.79,
      1155.26
    ],
    "b": [
      505.16,
      1155.26
    ],
    "photos": 2
  },
  {
    "label": "Rotunda · southwest court bays",
    "a": [
      507.41,
      1174.03
    ],
    "b": [
      504.89,
      1166.75
    ],
    "photos": 2
  },
  {
    "label": "Ursula Franklin pale end and low retaining walls",
    "a": [
      533.66,
      1219.54
    ],
    "b": [
      546.49,
      1219.54
    ],
    "photos": 1
  },
  {
    "label": "Rotunda · northwest court bays",
    "a": [
      505.08,
      1162.53
    ],
    "b": [
      509.45,
      1154.44
    ],
    "photos": 2
  },
  {
    "label": "Rotunda · north entry bays",
    "a": [
      510.25,
      1153.81
    ],
    "b": [
      517.61,
      1152.21
    ],
    "photos": 2
  },
  {
    "label": "Willcocks · glazed passage and rooftop greenhouse",
    "a": [
      476.75,
      1063.2
    ],
    "b": [
      490.51,
      1062.3
    ],
    "photos": 3
  },
  {
    "label": "Willcocks · west porthole run",
    "a": [
      461.71,
      1063.2
    ],
    "b": [
      476.74,
      1063.2
    ],
    "photos": 2
  },
  {
    "label": "Huron geology portholes and basement arches",
    "a": [
      546.26,
      1155.25
    ],
    "b": [
      546.49,
      1219.54
    ],
    "photos": 1
  },
  {
    "label": "Ursula Franklin red east arcade",
    "a": [
      514.98,
      1225.12
    ],
    "b": [
      531.34,
      1225.11
    ],
    "photos": 1
  },
  {
    "label": "Carolinian library gable and glazed seam",
    "a": [
      496.31,
      1208.44
    ],
    "b": [
      505.34,
      1206.65
    ],
    "photos": 1
  },
  {
    "label": "Rotunda south court bays",
    "a": [
      512.06,
      1178
    ],
    "b": [
      518.9,
      1178.2
    ],
    "photos": 1
  }
],views:[
  {
    "label": "Willcocks · long porthole wall",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/EarthSciencesCentre1.jpg",
    "cam": [
      549.415,
      1.68,
      1039.958
    ],
    "look": [
      533.94,
      7.364,
      1051.283
    ],
    "fov": 52.949,
    "imageSize": [
      1000,
      763
    ]
  },
  {
    "label": "Huron · pale piers and return",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/EarthSciencesCentre2.jpg",
    "cam": [
      566.3,
      1.68,
      1051.4
    ],
    "look": [
      555.94,
      6.08,
      1066.88
    ],
    "fov": 50,
    "imageSize": [
      900,
      707
    ]
  },
  {
    "label": "Willcocks · jamb and porthole detail",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/EarthSciencesCentre3.jpg",
    "cam": [
      529.867,
      1.68,
      1041.653
    ],
    "look": [
      521.921,
      13.244,
      1055.905
    ],
    "fov": 50.124,
    "imageSize": [
      900,
      675
    ]
  },
  {
    "label": "Willcocks · greenhouse",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/EarthSciencesCentre4.jpg",
    "cam": [
      496,
      1.68,
      1049
    ],
    "look": [
      482,
      15.6,
      1061.3
    ],
    "fov": 43,
    "imageSize": [
      900,
      675
    ]
  },
  {
    "label": "Willcocks · link and passage",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/EarthSciencesCentre5.jpg",
    "cam": [
      488.4,
      1.68,
      1044.1
    ],
    "look": [
      486.7,
      11.4,
      1061.6
    ],
    "fov": 68,
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "Bancroft · two-storey arrival",
    "ref": "https://welsh.physics.utoronto.ca/media/images/Earth_Sciences_Building.2e16d0ba.original.fill-1200x450.jpg",
    "cam": [
      504.6,
      1.68,
      1145.8
    ],
    "look": [
      496.6,
      3.46,
      1153.75
    ],
    "fov": 84,
    "imageSize": [
      1068,
      400
    ]
  },
  {
    "label": "Bancroft · signed entrance",
    "ref": "https://cdn-s3.thevarsity.ca/2024/11/NEWS-Enviromental_School_Fossil_Fuels-ANTHONYGRECO_THEVARSITY-A-photo-of-the-School-of-Environment-at-U-of-T-located-at-5-Bancroft-Ave-1-web-1.jpg",
    "cam": [
      491.6,
      1.35,
      1145.7
    ],
    "look": [
      497.25,
      4.38,
      1153.5
    ],
    "fov": 76,
    "imageSize": [
      800,
      528
    ]
  },
  {
    "label": "Carolinian court · red drum",
    "ref": "https://ir.4sqi.net/img/general/original/508893471_JcxyVBCRrBsOTviiBlJ-htnKY5gZM7xDOHzlhyi9TZQ.jpg",
    "cam": [
      500.35,
      1.65,
      1184.95
    ],
    "look": [
      513.35,
      12,
      1168
    ],
    "fov": 70,
    "imageSize": [
      510,
      680
    ]
  },
  {
    "label": "Rejected location test for banner gable",
    "ref": "https://upload.wikimedia.org/wikipedia/commons/c/cf/Earth_Sciences_Centre.JPG",
    "cam": [
      538.309,
      1.68,
      1251.19
    ],
    "look": [
      538.224,
      7.115,
      1231.943
    ],
    "fov": 41.186,
    "imageSize": [
      512,
      680
    ]
  },
  {
    "label": "Taylor upper Huron and Ursula",
    "cam": [
      563.4,
      19.75,
      1240.4
    ],
    "look": [
      545.9,
      11.45,
      1220.8
    ],
    "fov": 71,
    "imageSize": [
      1110,
      900
    ],
    "ref": "https://usmodernist.org/AR/AR-1991-02.pdf#page=111"
  },
  {
    "label": "Taylor lower left Willcocks",
    "cam": [
      481,
      15.7,
      1029
    ],
    "look": [
      462,
      10.6,
      1063
    ],
    "fov": 51,
    "imageSize": [
      930,
      754
    ],
    "ref": "https://usmodernist.org/AR/AR-1991-02.pdf#page=111"
  },
  {
    "label": "Taylor lower right library arcade",
    "cam": [
      508.6,
      1.63,
      1223.6
    ],
    "look": [
      505.7,
      7.9,
      1207
    ],
    "fov": 57,
    "imageSize": [
      536,
      437
    ],
    "ref": "https://usmodernist.org/AR/AR-1991-02.pdf#page=111"
  }
],
 build(k){willcocks(k);huron(k);bancroft(k);drum(k);geology(k);ursula(k);court(k);}
};
export default model;
