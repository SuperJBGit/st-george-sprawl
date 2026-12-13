import {Vector3} from 'three';
import {facadeInscription} from '../kit/facadeInscription';
import type {Frame, Kit, V2} from '../kit/kit';
import type {BuildingModel,View} from '../kit/models';

const brown='rubble:#a48a78,#807467', buff='rubble:#c4bbaa,#a59c8c';
const trim='ashlar:#9d8271', polished='paint:#ba9b80', pale='ashlar:#c9bba2';
const dark='paint:#494641', wood='paint:#705138', glass='clearGlass:#b0bcc1';
const roof='slate:#50565c', copper='slate:#92756c', iron='paint:#434742';
const up=new Vector3(0,1,0);
const westEnd:V2=[1267.34,677.40],eastEnd:V2=[1310.47,675.26];
type Light={c:number,y:number,w:number,h:number,arch:boolean,cols:number,kind:'sash'|'door'|'grille'};
function light(c:number,y:number,w:number,h:number,arch=false,cols=1,kind:Light['kind']='sash'):Light{return {c,y,w,h,arch,cols,kind};}
function quad(k:Kit,f:Frame,p:V2[],d:number,m:string,holes:V2[][]=[]){
  const pts=(v:V2[])=>v.map(([x,y])=>k.at(f,x,y,d));
  k.face(pts(p),m,f.n,holes.map(pts));
}
function rect(a:number,b:number,y:number,h:number):V2[]{return [[a,y],[b,y],[b,h],[a,h]];}
function band(k:Kit,f:Frame,a:number,b:number,y:number,h:number,back:number,front:number,m:string){
  k.boxF(f,a,y,b-a,h-y,back,front,m);
}
function shifted(k:Kit,f:Frame,a:number,b:number,d=0):Frame{
  const p=k.at(f,a,0,d),q=k.at(f,b,0,d);return k.edge(p.x,p.z,q.x,q.z,[f.n.x,f.n.z]);
}
function opening(k:Kit,o:Light){return k.outline(o.c-o.w/2,o.y,o.w,o.h,o.arch?'round':'rect');}
function jamb(k:Kit,f:Frame,line:V2[],front:number,back:number,m:string){
  for(let i=0;i<line.length;i++){
    const p=line[i],q=line[(i+1)%line.length];
    k.quad(k.at(f,...p,front),k.at(f,...q,front),k.at(f,...q,back),k.at(f,...p,back),m,
      f.u.clone().multiplyScalar(p[1]-q[1]).addScaledVector(up,q[0]-p[0]));
  }
}
function archStone(k:Kit,f:Frame,c:number,spring:number,r:number,width:number,back:number,depth:number,mat:string,count:number){
  const point=(radius:number,t:number):V2=>[c+radius*Math.cos(t),spring+radius*Math.sin(t)];
  for(let i=0;i<count;i++){
    const a=Math.PI*i/count,b=Math.PI*(i+1)/count;
    const p=point(r,a),q=point(r,b),s=point(r+width,a),t=point(r+width,b);
    const d=depth+(i%2)*.012;
    quad(k,f,[p,s,t,q],d,mat);
    if(width>.14){
      // Radial mortar joints and a bevel visible from the side of each voussoir.
      const bevel=.016/(r+width);
      quad(k,f,[p,s,point(r+width,a+bevel),point(r,a+bevel)],d+.012,'paint:#73675b');
    }
    k.quad(k.at(f,...p,d),k.at(f,...q,d),k.at(f,...q,back),k.at(f,...p,back),mat,
      f.u.clone().multiplyScalar(-Math.cos((a+b)/2)).addScaledVector(up,-Math.sin((a+b)/2)));
    k.quad(k.at(f,...s,back),k.at(f,...t,back),k.at(f,...t,d),k.at(f,...s,d),mat,up);
  }
}
function sash(k:Kit,f:Frame,o:Light,wall=0,depth=.21){
  const line=opening(k,o),d=wall-depth,l=o.c-o.w/2,r=o.c+o.w/2,h=o.y+o.h;
  jamb(k,f,line,wall,d,brown);quad(k,f,line,d-.016,o.kind==='door'?wood:o.kind==='grille'?dark:'paint:#56616a');
  if(o.kind!=='door')quad(k,f,line,d,glass);
  const spring=o.arch?h-o.w/2:h;
  for(let i=0;i<=o.cols;i++){
    const t=l+o.w*i/o.cols;
    const yt=o.arch?spring+Math.sqrt(Math.max(0,(o.w/2)**2-(t-o.c)**2)):h;
    quad(k,f,rect(Math.max(l,t-.031),Math.min(r,t+.031),o.y,yt),d+.049,dark);
  }
  const transom=o.arch?spring:o.y+o.h*.69;
  quad(k,f,rect(l,r,transom-.045,transom+.043),d+.061,dark);
  if(!o.arch && o.kind==='sash'){
    band(k,f,l-.10,r+.10,h+.008,h+.174,wall+.01,wall+.09,trim);
    if(o.h>2.5 && o.y>=7){
      // Alternating dressed jamb stones stand proud of the paler, rough field.
      for(let i=0;i<5;i++){
        const y=o.y+.12+i*(o.h-.33)/5,w=i%2?.19:.29;
        for(const [a,b] of [[l-w,l],[r,r+w]])band(k,f,a,b,y,y+.22,wall+.008,wall+.072,trim);
      }
    }
    for(let i=1;i<5;i++){const t=l+o.w*i/5;quad(k,f,rect(t-.013,t+.013,transom+.045,h),d+.032,dark);}
    for(const y of [transom+(h-transom)*.33,transom+(h-transom)*.67])quad(k,f,rect(l,r,y-.014,y+.014),d+.038,dark);
  }
  if(o.kind==='grille')for(let i=1;i<=6;i++){const t=l+o.w*i/7;quad(k,f,rect(t-.024,t+.024,o.y,h),wall-.035,iron);}
  if(o.arch && o.w>2.4){
    const split=o.y+o.h*.57;
    band(k,f,l,r,split-.07,split+.07,d+.04,wall+.032,trim);
    for(let i=1;i<o.cols;i++){
      const t=l+o.w*i/o.cols;band(k,f,t-.053,t+.053,o.y,split,d+.047,wall+.035,trim);
    }
  }
  if(o.arch)archStone(k,f,o.c,spring,o.w/2,.16,wall+.004,wall+.09,trim,11);
  band(k,f,l-.075,r+.075,o.y-.105,o.y-.013,wall+.004,wall+.16,trim);
}
function panel(k:Kit,f:Frame,outline:V2[],lights:Light[],mat:string,d=0){
  quad(k,f,outline,d,mat,lights.map(o=>opening(k,o)));for(const o of lights)sash(k,f,o,d);
}
function bodyWall(k:Kit,f:Frame,lower:number[],upper:number[],w=1.48,grilles=false){
  const bas=lower.map(c=>light(c,2.888,w,3.005));
  if(grilles)for(const c of lower.filter((_,i)=>i%2===0))bas.push(light(c,.49,1.02,.83,false,1,'grille'));
  panel(k,f,rect(0,f.len,.022,7.12),bas,brown);
  panel(k,f,rect(0,f.len,7.12,13.70),upper.map(c=>light(c,8.18,1.44,3.27)),buff);
  for(const [y,h,d,m] of [[1.60,1.76,.14,trim],[6.87,7.10,.16,trim],[7.24,7.36,.13,pale],[11.66,11.83,.13,trim],[13.43,13.67,.19,dark]] as [number,number,number,string][]){
    band(k,f,0,f.len,y,h,.007,d,m);
  }
}
function row(c:number,count:number,pitch:number){return Array.from({length:count},(_,i)=>c+(i-(count-1)/2)*pitch);}
function turret(k:Kit,p:Vector3,base:number,r:number,top:number,tip:number){
  k.ngon(p.x,p.z,r,base,top,buff,12);
  for(const [y,scale] of [[base+.07,1.11],[base+(top-base)*.45,1.04],[top-.21,1.12]]){
    k.ngon(p.x,p.z,r*scale,y,y+.14,trim,12,trim);
  }
  k.cone(p.x,p.z,r*1.12,top,tip,copper,12);
  k.ngon(p.x,p.z,r*.095,tip-.07,tip+.19,dark,7);
}
function gable(k:Kit,f:Frame,c:number,width:number,eave:number,apex:number,count:number,arched:boolean,depth:number){
  const half=width/2,shoulder=eave+(count===1?3.50:2.52),side=shifted(k,f,c-half,c+half,.16);
  const ws=count===1?width*.57:Math.min(1.68,width/(count*1.40));
  const lights=row(half,count,ws+.20).map(t=>light(t,eave+.18,ws,count===1?3.32:2.37,arched,count===1?3:1));
  if(width>8)for(const t of row(half,3,.79))lights.push(light(t,shoulder+.55,.46,.86));
  const shape:V2[]=[[0,eave],[width,eave],[width,shoulder],[half,apex],[0,shoulder]];
  panel(k,side,shape,lights,buff);
  const tri=[[0,shoulder],[half,apex],[width,shoulder]] as V2[];
  for(let i=1;i<3;i++){
    const p=tri[i-1],q=tri[i];
    k.quad(k.at(side,...p,.16),k.at(side,...q,.16),k.at(side,...q,-depth),k.at(side,...p,-depth),roof,up);
    quad(k,side,[p,q,[q[0],q[1]-.12],[p[0],p[1]-.12]],.172,dark);
  }
  for(const t of [0,width]){
    const pos=k.at(side,t,0);
    k.quad(k.at(side,t,eave),k.at(side,t,shoulder),k.at(side,t,shoulder,-depth),k.at(side,t,eave,-depth),buff,side.u.clone().multiplyScalar(t===0?-1:1));
    if(width>7)turret(k,pos,eave-.44,.24,shoulder+.37,shoulder+1.6);
  }
  band(k,side,-.06,width+.06,eave-.15,eave+.01,-.11,.19,trim);
}
function portal(k:Kit,f:Frame){
  const c=f.len/2,r=2.72,spring=2.52;
  const o=light(c,1.04,2*r,spring+r-1.04,true);
  const line=opening(k,o);
  quad(k,f,rect(0,f.len,.04,6.83),0,brown,[line]);jamb(k,f,line,0,-1.37,trim);
  quad(k,f,line,-1.47,'paint:#504a40');
  const door=light(c,1.05,2.04,2.82,false,2,'door');sash(k,f,door,-1.30,.075);
  for(const t of [c-1.09,c+1.09])band(k,f,t-.068,t+.068,1.04,3.89,-1.34,-1.22,wood);
  for(const t of [c-1.72,c+1.72]){
    quad(k,f,rect(t-.36,t+.36,1.64,3.34),-1.35,'paint:#51524a');
    quad(k,f,rect(t-.36,t+.36,1.64,3.34),-1.329,glass);
  }
  for(const t of [c-.5,c+.5]){
    for(const [y,h] of [[1.20,2.14],[2.32,3.26]]){
      band(k,f,t-.38,t+.38,y,h,-1.37,-1.327,wood);
      quad(k,f,rect(t-.31,t+.31,y+.08,h-.08),-1.311,'paint:#785740');
    }
  }
  band(k,f,c-1.13,c+1.13,3.83,3.99,-1.36,-1.20,wood);
  quad(k,f,rect(c-.79,c+.79,4.04,4.67),-1.342,'paint:#464b48');
  archStone(k,f,c,spring,r,.15,-.13,.19,polished,31);
  archStone(k,f,c,spring,r+.17,.33,.012,.29,trim,27);
  archStone(k,f,c,spring,r+.51,.095,.017,.343,polished,31);
  for(const x of [c-r-.28,c+r+.28]){
    const p=k.at(f,x,0,.05);k.ngon(p.x,p.z,.37,1.04,spring,polished,12);
    band(k,f,x-.52,x+.52,spring-.15,spring+.07,-.05,.52,trim);
    for(let j=0;j<7;j++){
      const y=3.01+j*.42;
      const t=x<c?x-.54:x+.54;
      quad(k,f,[[t,y-.14],[t+.14,y],[t,y+.14],[t-.14,y]],.073,pale);
    }
  }
  // A rope moulding, fluted outer pilasters and two small rosettes give
  // the spandrels their depth. Individual plant carvings remain schematic.
  for(let i=0;i<78;i++){
    const a=Math.PI*(i+.08)/78,b=Math.PI*(i+.94)/78;
    const point=(rad:number,t:number):V2=>[c+rad*Math.cos(t),spring+rad*Math.sin(t)];
    quad(k,f,[point(r+.015,a),point(r+.14,b-.007),point(r+.14,b),point(r+.015,a+.009)],.218,trim);
  }
  for(const sign of [-1,1]){
    const t=c+sign*(r+.88);
    band(k,f,t-.15,t+.15,spring+.12,5.55,0,.193,polished);
    for(const dx of [-.09,0,.09])band(k,f,t+dx-.012,t+dx+.012,spring+.15,5.53,.195,.209,trim);
    for(let j=0;j<8;j++){
      const x=c+sign*3.12,y=5.35,ang=j*Math.PI/4;
      const petal=(u:number,v:number):V2=>[x+u*Math.cos(ang)-v*Math.sin(ang),y+u*Math.sin(ang)+v*Math.cos(ang)];
      quad(k,f,[petal(.025,0),petal(.18,.076),petal(.32,0),petal(.18,-.076)],.116,pale);
    }
    for(let tier=0;tier<7;tier++){
      const x=c+sign*3.35,y=2.88+tier*.33;
      quad(k,f,[[x-.15,y],[x,y+.12],[x+.15,y],[x,y-.12]],.094,polished);
    }
  }
  band(k,f,0,f.len,6.10,6.49,.005,.153,trim);
  const motto='THE TRUTH SHALL MAKE YOU FREE',pitch=.212,bottom=6.18;
  facadeInscription(k,f,motto,c,bottom,.205,.166,'paint:#6e6258',pitch,.013);
  const x=c-(motto.length-.18)*pitch/2+motto.indexOf('K')*pitch;
  band(k,f,x,x+.013,bottom,bottom+.205,.157,.169,'paint:#6e6258');
  quad(k,f,[[x,bottom+.10],[x+.135,bottom+.204],[x+.154,bottom+.204],[x+.018,bottom+.10],[x+.15,bottom],[x+.13,bottom]],.170,'paint:#6e6258');
  band(k,f,0,f.len,6.49,6.72,-.03,.32,trim);
  for(let i=0;i<7;i++){
    const high=1.04*(i+1)/7;band(k,f,c-3.33,c+3.33,.016,high,(6-i)*.32,(7-i)*.32,sillStone);
  }
  for(const t of [c-3.41,c+3.41,c]){
    for(let i=0;i<3;i++){
      const d=.08+i*1.03,y=1.04-.45*d;band(k,f,t-.026,t+.026,y,y+.84,d,d+.048,iron);
    }
    k.quad(k.at(f,t,1.91,.06),k.at(f,t,1.91-.45*2.31,2.31),k.at(f,t,1.85-.45*2.31,2.31),k.at(f,t,1.85,.06),iron,f.u);
  }
  panel(k,f,rect(0,f.len,6.83,13.70),row(c,3,1.45).map(t=>light(t,8.18,1.19,3.26)),buff);
  gable(k,f,c,5.95,13.70,18.65,1,true,5.2);
}
const sillStone='ashlar:#bda993';
function tower(k:Kit){
  const corners:V2[]=[[1292.02,677.2],[1298.68,677.35],[1300.13,669.22],[1292.17,668.38]];
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4],f=k.edge(...a,...b,[((a[0]+b[0])/2)-1296.1,((a[1]+b[1])/2)-672.86]),c=f.len/2;
    if(i===0)bodyWall(k,f,row(c,3,1.37),row(c,3,1.35),1.10);
    else quad(k,f,rect(0,f.len,.04,13.70),0,buff);
    const upper=[light(c,15.25,2.35,4.11,true,2),light(c-2.15,15.31,.77,3.32,true),light(c+2.15,15.31,.77,3.32,true)];
    panel(k,f,rect(0,f.len,13.70,23.85),upper,buff);
    for(const [y,h] of [[13.83,14.06],[15.02,15.22],[20.08,20.34],[23.47,23.84]])band(k,f,0,f.len,y,h,.012,.22,trim);
    const crown=row(c,3,.84).map(t=>light(t,24.26,.62,1.89,true));
    panel(k,f,[[0,23.85],[f.len,23.85],[f.len,26.28],[c,29.08],[0,26.28]],crown,buff);
    const oculus:V2[]=[];
    for(let j=0;j<16;j++){const a=j*Math.PI/8;oculus.push([c+.33*Math.cos(a),27.25+.33*Math.sin(a)]);}
    quad(k,f,oculus,.045,dark);
    for(const t of [c-1.33,c+1.33]){
      const p=k.at(f,t,0,.08);
      k.ngon(p.x,p.z,.215,15.16,17.99,polished,10);
      band(k,f,t-.32,t+.32,17.98,18.22,.018,.33,trim);
    }
  }
  for(const [x,z] of corners)turret(k,new Vector3(x,0,z),6.92,.79,26.98,29.83);
  const base=corners.map(([x,z])=>new Vector3(x,26.18,z)),tip=new Vector3(1295.80,40.5,672.93);
  for(let i=0;i<4;i++)k.face([base[i],base[(i+1)%4],tip],copper,up);
  k.ngon(tip.x,tip.z,.11,40.42,41.20,'metal:#63877d',8);
}
function arcPoint(cx:number,cz:number,r:number,theta:number):V2{return [cx+r*Math.cos(theta),cz+r*Math.sin(theta)];}
function curvedBand(k:Kit,cx:number,cz:number,r:number,lo:number,hi:number,y:number,h:number,mat:string,n:number,lip=.08){
  for(let i=0;i<n;i++){
    const a=lo+(hi-lo)*i/n,b=lo+(hi-lo)*(i+1)/n,p=arcPoint(cx,cz,r,a),q=arcPoint(cx,cz,r,b);
    const f=k.edge(...p,...q,[Math.cos((a+b)/2),Math.sin((a+b)/2)]);
    band(k,f,0,f.len,y,h,-lip,0,mat);
  }
}
function eastPorch(k:Kit){
  const cx=1310.41,cz=661.94,r=4.59;
  // The public stair fans outside the three outer arch bays.
  for(let i=0;i<8;i++){
    const y=(i+1)*.145,outer=r+(8-i)*.255,inner=outer-.257;
    for(let j=0;j<18;j++){
      const a=-Math.PI/2+j*Math.PI/18,b=a+Math.PI/18;
      const p=arcPoint(cx,cz,outer,a),q=arcPoint(cx,cz,outer,b),s=arcPoint(cx,cz,inner,a),t=arcPoint(cx,cz,inner,b);
      const vec=([x,z]:V2,h:number)=>new Vector3(x,h,z);
      k.quad(vec(p,y),vec(q,y),vec(t,y),vec(s,y),sillStone,up);
      k.quad(vec(p,y-.146),vec(q,y-.146),vec(q,y),vec(p,y),trim,new Vector3(Math.cos(a),0,Math.sin(a)));
    }
  }
  for(let j=0;j<3;j++){
    const a=-Math.PI/2+j*Math.PI/3,b=a+Math.PI/3,p=arcPoint(cx,cz,r,a),q=arcPoint(cx,cz,r,b),f=k.edge(...p,...q,[Math.cos((a+b)/2),Math.sin((a+b)/2)]);
    const c=f.len/2,spring=3.32,rad=(f.len-.70)/2;
    const openingShape=opening(k,light(c,1.15,2*rad,spring+rad-1.15,true));
    const offset=(t:number)=>Math.sqrt(r*r-(t-c)*(t-c))-r*Math.cos(Math.PI/6);
    const curved=(t:number,y:number,rel=0)=>k.at(f,t,y,offset(t)+rel);
    const stations=[0,c-rad,...Array.from({length:18},(_,i)=>c-rad*Math.cos((i+1)*Math.PI/18)),f.len];
    for(let n=1;n<stations.length;n++){
      const l=stations[n-1],u=stations[n];
      const bottom=(t:number)=>n===1||n===stations.length-1?1.13:spring+Math.sqrt(Math.max(0,rad*rad-(t-c)*(t-c)));
      k.quad(curved(l,bottom(l)),curved(u,bottom(u)),curved(u,6.66),curved(l,6.66),brown,f.n);
      k.quad(curved(l,1.112),curved(u,1.112),k.at(f,u,1.112,-1.63),k.at(f,l,1.112,-1.63),sillStone,up);
      k.quad(curved(l,6.66),curved(u,6.66),k.at(f,u,6.66,-2),k.at(f,l,6.66,-2),trim,up);
      for(const [y,h] of [[6.66,6.76],[7.17,7.31]])k.quad(curved(l,y,.035),curved(u,y,.035),curved(u,h,.035),curved(l,h,.035),trim,f.n);
    }
    // The physical reveals bridge the curved outer stonework and a recessed plane.
    const boundary:V2[]=[[c-rad,1.15],[c+rad,1.15],...stations.slice(1,-1).reverse().map((t):V2=>[t,spring+Math.sqrt(Math.max(0,rad*rad-(t-c)*(t-c)))])];
    for(let n=1;n<boundary.length;n++){
      const p=boundary[n],q=boundary[(n+1)%boundary.length];
      k.quad(curved(...p),curved(...q),k.at(f,...q,-1.60),k.at(f,...p,-1.60),trim,
        f.u.clone().multiplyScalar(p[1]-q[1]).addScaledVector(up,q[0]-p[0]));
    }
    quad(k,f,openingShape,-1.68,'paint:#474238');
    for(let i=0;i<18;i++){
      const a=i*Math.PI/18,b=(i+1)*Math.PI/18;
      const point=(angle:number,radius:number)=>curved(c+radius*Math.cos(angle),spring+radius*Math.sin(angle),.063+(i%2)*.008);
      k.quad(point(a,rad),point(b,rad),point(b,rad+.19),point(a,rad+.19),pale,f.n);
    }
    if(j===1){
      const rear=shifted(k,f,0,f.len,-1.54);
      sash(k,rear,light(c,1.16,1.74,2.48,false,2,'door'),0,.06);
      for(const side of [-1,1])for(let tier=0;tier<3;tier++){
        const x=c+side*.43;band(k,rear,x-.27,x+.27,1.37+tier*.62,1.82+tier*.62,-.037,-.017,'paint:#826044');
      }
    }
    // Two staggered rows of dark recesses in the rounded balcony balustrade.
    for(let cell=0;cell<8;cell++){
      const l=f.len*cell/8,u=f.len*(cell+1)/8;
      for(let tier=0;tier<2;tier++){
        const y=6.76+tier*.21,shift=tier*.08,x=l+.10+shift,z=x+.19,h=y+.16;
        const strip=(a:number,b:number,low:number,high:number,d:number,mat:string)=>
          k.quad(curved(a,low,d),curved(b,low,d),curved(b,high,d),curved(a,high,d),mat,f.n);
        strip(l,x,y,y+.21,.027,trim);strip(z,u,y,y+.21,.027,trim);
        strip(x,z,y,h,-.065,dark);strip(x,z,h,y+.21,.027,trim);
      }
    }
  }
  for(let j=0;j<=3;j++){
    const [x,z]=arcPoint(cx,cz,r,-Math.PI/2+j*Math.PI/3);
    k.ngon(x,z,.50,1.15,1.70,brown,10,trim);
    k.ngon(x,z,.38,1.70,3.15,polished,14);
    k.ngon(x,z,.48,3.15,3.36,trim,12,trim);
  }
  // Eight-sided upper tower set back from the circular porch. Only exterior-facing
  // facets receive windows below the roof of the adjoining main building.
  const upperRad=3.36,baseAngle=-Math.PI/8,n=8;
  for(let i=0;i<n;i++){
    const a=baseAngle+i*Math.PI/4,b=a+Math.PI/4,p=arcPoint(cx,cz,upperRad,a),q=arcPoint(cx,cz,upperRad,b);
    const out:V2=[Math.cos((a+b)/2),Math.sin((a+b)/2)],f=k.edge(...p,...q,out),c=f.len/2;
    const outside=out[0]>-.1;
    panel(k,f,rect(0,f.len,7.39,12.18),outside?[light(c,7.75,1.67,2.58)]:[],trim);
    panel(k,f,rect(0,f.len,12.18,18.35),outside?[light(c,12.48,1.69,4.78,true)]:[],buff);
    if(outside){
      band(k,f,c-.77,c+.77,10.66,11.86,0,.087,pale);
      quad(k,f,[[c-.48,11.24],[c,11.60],[c+.48,11.24],[c,10.89]],.11,trim);
    }
    band(k,f,0,f.len,18.22,18.48,.012,.12,dark);
    panel(k,f,rect(0,f.len,18.48,21.53),row(c,3,.59).map(t=>light(t,18.75,.36,2.40,true)),pale);
    band(k,f,0,f.len,21.53,21.92,-.04,.19,dark);
    turret(k,new Vector3(p[0],0,p[1]),18.26,.22,22.07,23.39);
  }
  k.cone(cx,cz,3.70,21.87,32.27,copper,8);
  k.ngon(cx,cz,.12,32.25,32.84,'metal:#64897d',8);
}
function apse(k:Kit){
  const cx=1287.66,cz=644.82,r=5.70,lo=Math.PI,hi=2*Math.PI;
  for(let i=0;i<7;i++){
    const a=lo+(hi-lo)*i/7,b=lo+(hi-lo)*(i+1)/7,p=arcPoint(cx,cz,r,a),q=arcPoint(cx,cz,r,b);
    const f=k.edge(...p,...q,[Math.cos((a+b)/2),Math.sin((a+b)/2)]),c=f.len/2;
    const base=[light(c,2.76,1.43,2.94)];
    if(i%3===0)base.push(light(c,.34,1.04,1.07,false,1,'grille'));
    panel(k,f,rect(0,f.len,.035,7.04),base,brown);
    quad(k,f,rect(0,f.len,7.04,8.40),.012,buff);
    panel(k,f,rect(0,f.len,8.40,14.02),[light(c,8.74,1.82,4.59,true)],trim);
    for(let z=0;z<3;z++)for(let s=0;s<6;s++){
      if((s+z)%2===0)quad(k,f,rect(s*f.len/6,(s+1)*f.len/6,13.45+z*.18,13.63+z*.18),.063,pale);
    }
    for(const x of [0,f.len-.22])for(let n=0;n<5;n++){
      band(k,f,x,x+.22,8.79+n*.79,9.11+n*.79,.018,.085,pale);
    }
  }
  for(const [y,h,m] of [[1.60,1.76,trim],[6.87,7.10,trim],[8.29,8.48,trim],[14.02,14.39,dark]] as [number,number,string][]){
    curvedBand(k,cx,cz,r+.09,lo,hi,y,h,m,21);
  }
  k.cone(cx,cz,r+.16,14.39,17.92,roof,28);
  k.ngon(cx,cz,.12,17.90,18.39,'metal:#608178',8);
}
function southBay(k:Kit,f:Frame){
  const c=f.len/2;
  bodyWall(k,f,row(c,3,2.18),[],1.51);
  const pts:V2[]=[[.32,.09],[1.23,.78],[f.len-1.23,.78],[f.len-.32,.09]];
  for(let i=0;i<3;i++){
    const [a,d]=pts[i],[b,e]=pts[i+1],p=k.at(f,a,0,d),q=k.at(f,b,0,e),side=k.edge(p.x,p.z,q.x,q.z,[f.n.x,f.n.z]);
    panel(k,side,rect(0,side.len,7.45,12.44),i===1?row(side.len/2,3,2.28).map(t=>light(t,8.14,1.66,3.35)):[],buff);
    band(k,side,0,side.len,7.34,7.53,.007,.15,trim);
    band(k,side,0,side.len,12.42,12.64,.007,.18,trim);
    k.quad(k.at(side,0,7.43),k.at(side,side.len,7.43),k.at(f,b,7.06),k.at(f,a,7.06),trim,up.clone().negate());
    k.quad(k.at(side,0,12.63),k.at(side,side.len,12.63),k.at(f,b,12.9),k.at(f,a,12.9),trim,up);
  }
  gable(k,f,c,f.len-.54,13.70,20.29,3,true,7.0);
}
function build(k:Kit){
  const s=(p:V2,q:V2)=>k.edge(...p,...q,[0,1]), west=(p:V2,q:V2)=>k.edge(...p,...q,[-1,0]);
  const entrance=s([1282.41,677.0],[1292.02,677.2]),sw=s(westEnd,[1279.92,677.76]);
  southBay(k,sw);portal(k,entrance);tower(k);
  const se=s([1301.55,675.58],eastEnd);
  bodyWall(k,se,row(se.len/2,3,1.68),row(se.len/2,3,1.72),1.37);
  gable(k,se,se.len*.49,se.len-.27,13.70,19.35,1,true,5.8);
  const joints:[V2,V2][]=[[[1279.92,677.76],[1280.27,675.25]],[[1280.27,675.25],[1282.41,675.29]],[[1282.41,675.29],[1282.41,677]],[[1298.68,677.35],[1301.54,677.41]],[[1301.54,677.41],[1301.55,675.58]]];
  for(const [a,b] of joints){const f=k.edge(...a,...b);bodyWall(k,f,f.len>2?[f.len/2]:[],f.len>2?[f.len/2]:[],.93);}
  const eastSouth=k.edge(...eastEnd,1310.26,666.11,[1,0]);
  const eastNorth=k.edge(1310.44,657.75,1310.52,644.82,[1,0]);
  bodyWall(k,eastSouth,row(eastSouth.len/2,3,1.86),row(eastSouth.len/2,3,1.79),1.46,true);
  bodyWall(k,eastNorth,row(6.71,4,1.876),row(6.97,3,1.96),1.564,true);
  gable(k,eastSouth,eastSouth.len*.49,6.86,13.70,18.70,1,true,5.3);
  gable(k,eastNorth,eastNorth.len*.55,6.78,13.70,18.70,1,true,5.3);
  eastPorch(k);apse(k);
  // Two garden stretches meet the canted central bay at the mapped projections.
  const wS=west([1266.96,674.78],[1267.23,664.89]),wN=west([1267.72,657.67],[1268.09,644.06]);
  bodyWall(k,wS,row(wS.len/2,3,1.89),row(wS.len/2,3,1.91),1.42);
  bodyWall(k,wN,row(wN.len*.48,3,1.97),row(wN.len*.48,3,1.99),1.47);
  gable(k,wS,wS.len*.47,5.5,13.70,18.05,1,true,4.8);gable(k,wN,wN.len*.50,5.9,13.70,18.45,1,true,4.8);
  const bay=[ [1267.23,664.89],[1265.32,663.95],[1265.36,658.60],[1267.72,657.67] ] as V2[];
  for(let i=1;i<4;i++){
    const f=west(bay[i-1],bay[i]);
    bodyWall(k,f,i===2?row(f.len/2,2,1.78):[f.len/2],i===2?row(f.len/2,2,1.78):[f.len/2],i===2?1.35:.94);
    const count=Math.max(2,Math.round(f.len/.45));
    for(let j=0;j<count;j++){
      const p=k.at(f,(j+.5)*f.len/count,0,.036);
      k.ngon(p.x,p.z,.064,13.70,14.29,polished,8);
      k.ngon(p.x,p.z,.098,13.88,14.06,trim,8);
    }
    band(k,f,0,f.len,14.27,14.42,-.06,.19,trim);
  }
  const bc=west([1267.23,664.89],[1267.72,657.67]);
  gable(k,bc,bc.len/2,7.20,13.70,19.20,4,true,5.5);
  const corner=west(westEnd,[1266.96,674.78]);bodyWall(k,corner,[corner.len/2],[corner.len/2],1.02);
  // The north source resolves only the abutting upper lights. Keep the rest plain.
  const nw=k.edge(1268.09,644.06,1281.96,644.46,[0,-1]),ne=k.edge(1293.36,644.68,1310.52,644.82,[0,-1]);
  bodyWall(k,nw,[],[nw.len-1.31],1.43);bodyWall(k,ne,[],[1.22],1.43);
  // Close the eaves at the City's stepped footprint. Bridge the apse and
  // the round porch only at their necks, leaving their upper windows clear.
  const eaves:V2[]=[westEnd,[1279.92,677.76],[1280.27,675.25],[1282.41,675.29],[1282.41,677],[1298.68,677.35],[1301.54,677.41],[1301.55,675.58],eastEnd,[1310.26,666.11],[1307.20,665.55],[1305.10,663.1],[1305.10,660.8],[1307.2,658.39],[1310.44,657.75],[1310.52,644.82],[1293.36,644.68],[1281.96,644.46],[1268.09,644.06],[1267.72,657.67],[1265.36,658.60],[1265.32,663.95],[1267.23,664.89],[1266.96,674.78]];
  k.face(eaves.map(([x,z])=>new Vector3(x,13.694,z)),roof,up);
  k.hip({cx:1288.98,cz:660.66,w:43.06,d:32.64},13.73,23.84,roof,.12);
}

const views:View[] = [
  {
    "label": "Herr2ck | south entry and tower shoulder",
    "ref": "https://blogger.googleusercontent.com/img/a/AVvXsEjdbSv7fEKhcoa57Rn9_3_36zPOGdGfYV7PslSukd-IYOPmCDEqmcinEsb5yzCzRsmgbDstL68ElJfv2tGik5eRo9mHJVccZqLzA9VDTxaidMEkCO8yaTetaPE08ayB2EDyrCbGqbEftUIveM5AbgGV6fGK6AB72Ib3MQz8pnn0ZL3g91IZlMx_X8Koi3rr=w1200",
    "cam": [
      1284.505,
      1.458,
      690.56
    ],
    "look": [
      1286.228,
      6.879,
      682.335
    ],
    "fov": 93.05,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "R Prazeres | southwest pavilion and spire",
    "ref": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Old_Victoria_College_UofT_DSCF2970.jpg/960px-Old_Victoria_College_UofT_DSCF2970.jpg",
    "cam": [
      1251.5,
      1.66,
      694.3
    ],
    "look": [
      1284.0,
      13.2,
      666.4
    ],
    "fov": 68,
    "imageSize": [
      900,
      675
    ]
  },
  {
    "label": "Allingham | winter southeast",
    "ref": "https://victorianweb.org/art/architecture/romanesque/1b.jpg",
    "cam": [
      1311,
      1.62,
      698.5
    ],
    "look": [
      1293.8,
      9.5,
      675.7
    ],
    "fov": 48,
    "imageSize": [
      600,
      808
    ]
  },
  {
    "label": "Herr2ck | east entrance and window groups",
    "ref": "https://blogger.googleusercontent.com/img/a/AVvXsEi8a7f_gTDlkTfQGJdUp2_HorcMCDZJ7tgG3u-Fy6SRRZzY9RrN-Z6fLKNYD-rnMIWGjNTOz0ZiAEHwkSqiorTw9UowYiy84pqYobHGt4xum1Nt2cZnSqE59FnSLkaxU-bO1hW8pskmI3sot6lZ0USCNfXfx0-2JTXfEG96qosks52EC_NakxNj_9NwFgRJ=w1200",
    "cam": [
      1338.0,
      1.73,
      654.9
    ],
    "look": [
      1310,
      8.0,
      660.7
    ],
    "fov": 59,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Herr2ck | curved entry arches",
    "ref": "https://blogger.googleusercontent.com/img/a/AVvXsEhCXQvQvTM-igG6JljtWetoqltHGZxmdjkQ9NmIM_Fyiu1uDYfV3YvNfk0S-nn6A2YebR5N-hMUAGZ7BVdhFFxkyiHb1Ye7A1o080Wjnx3ELFf4ML2FUlzDoPtUUfQV8kFsIIO5BBurqdCKzSS_X-CartHxiRoqX_cQ55RcG1vSKMVlsldDJ6F-NQdSSxDL=w1200",
    "cam": [
      1322.8,
      1.72,
      661.56
    ],
    "look": [
      1313.6,
      3.3,
      661.79
    ],
    "fov": 68,
    "imageSize": [
      900,
      600
    ]
  },
  {
    "label": "Herr2ck | chapel apse and north seam",
    "ref": "https://blogger.googleusercontent.com/img/a/AVvXsEjP31TIAbtclll497oB__F8skPDhMoHPLW4lRPv0rAs3KydT2dp60qbmqsTZ1SBofm0j52FjKWZD1A6F94ArOZZ27bGdsrr4W1B4P7ujUn0EyBly4YGyDywZ_if7pNTaIgGxRMBeERq4i-lJPPk0am2qpyIfQGhALC-cagVutjkycEmkfNf9zCW2EOgMjU-=w1200",
    "cam": [
      1289.55,
      1.82,
      604.9
    ],
    "look": [
      1287.68,
      8.45,
      642.3
    ],
    "fov": 24.7,
    "imageSize": [
      590,
      885
    ]
  },
  {
    "label": "Herr2ck | west garden elevation",
    "ref": "https://blogger.googleusercontent.com/img/a/AVvXsEhmdtsIVkuJSLvAd9mki6zgi_Iu3Dh4dtgxx6tndXKb6ReEZv8bhd5Qab10gqVKvDi3y0HkVcng_HPkNyprtPXuoqlUjZhqq-n2pJTY01u_VyzuRDn2vzf4zr_fwU8bimNzyyBJsmUhT3kAh04tpXrvE0d1vjVNQg06-tzDjarRCfijwbVjr33lwCrpUPOv=w1200",
    "cam": [
      1245.8,
      1.7,
      667
    ],
    "look": [
      1267.5,
      8.9,
      660.8
    ],
    "fov": 83,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Herr2ck | principal arch and doors",
    "ref": "https://blogger.googleusercontent.com/img/a/AVvXsEgFt_19jaNiND4r57BBxXTinXYJmuMtNOECzgxtsCLTgieOopPJiuRPDLOhO-CYdNDnl9cCWsxtJvew3SheGkYvEdRcPR8wfMSrIMulAaegCYX5cuGFFg0V-xh34-jPdJFM0VR-FambbBkQAK95SF0UsgN-3wZgExnd4GHpFYgMZXcke_ROhZ27kmsCaIlG=w1200",
    "cam": [
      1287.143,
      1.512,
      689.627
    ],
    "look": [
      1287.381,
      6.179,
      680.787
    ],
    "fov": 46.71,
    "imageSize": [
      590,
      885
    ]
  }
];
const facades:BuildingModel["facades"] = [
  {
    "label": "Garden entrance arch and steps",
    "a": [
      1282.41,
      677.0
    ],
    "b": [
      1292.02,
      677.2
    ],
    "photos": 2
  },
  {
    "label": "Southwest gabled pavilion",
    "a": [
      1267.34,
      677.4
    ],
    "b": [
      1279.92,
      677.76
    ],
    "photos": 1
  },
  {
    "label": "Southeast gabled pavilion",
    "a": [
      1301.55,
      675.58
    ],
    "b": [
      1310.47,
      675.26
    ],
    "photos": 1
  },
  {
    "label": "Main tower and four corner turrets",
    "a": [
      1292.02,
      677.2
    ],
    "b": [
      1298.68,
      677.35
    ],
    "photos": 2
  },
  {
    "label": "East circular porch and pointed roof",
    "a": [
      1310.26,
      666.11
    ],
    "b": [
      1310.44,
      657.75
    ],
    "photos": 2
  },
  {
    "label": "East wall south of circular porch",
    "a": [
      1310.47,
      675.26
    ],
    "b": [
      1310.26,
      666.11
    ],
    "photos": 1
  },
  {
    "label": "East northern four-light ground group",
    "a": [
      1310.44,
      657.75
    ],
    "b": [
      1310.52,
      644.82
    ],
    "photos": 1
  },
  {
    "label": "North chapel apse",
    "a": [
      1293.36,
      644.68
    ],
    "b": [
      1281.96,
      644.46
    ],
    "photos": 1
  },
  {
    "label": "North wall beside the apse",
    "a": [
      1281.96,
      644.46
    ],
    "b": [
      1278.68,
      644.37
    ],
    "photos": 1
  },
  {
    "label": "West garden wall and projecting bay",
    "a": [
      1267.34,
      677.4
    ],
    "b": [
      1268.09,
      644.06
    ],
    "photos": 2
  }
];
export default {name:"Victoria College",views,facades,build} satisfies BuildingModel;
