import { drawTrinityPassage } from '../trinityGateway';
import { Vector3 } from 'three';
import { drawFacadeBays } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const stone='libraryStone:#81776c,#b8ad9e', dressed='ashlar:#aaa08f', coping='paint:#b4a790';
const buff='ashlar:#c7a67b', pale='paint:#d2b995', dark='ashlar:#57524b';
const slate='slate:#62645e', copper='copper:#75a89c', glass='glass:#394041', iron='paint:#393936';
const up=new Vector3(0,1,0);
const run=(label:string,a:V2,b:V2,photos:number)=>({label,a,b,photos});
const gate=run('Hoskin central gabled entrance',[948.13,777.04],[958.37,776.98],4);
const cheekW=run('Hoskin gatehouse west return',[948.11,774.06],[948.13,777.04],2);
const cheekE=run('Hoskin gatehouse east return',[958.37,776.98],[958.35,774.61],2);
const bays=[
  run('Hoskin west gabled pavilion',[918.83,773.80],[929.99,773.72],2),
  run('Hoskin west hall and oriel',[929.98,772.84],[942.81,772.75],3),
  run('Hoskin west gatehouse shoulder',[942.83,774.09],[948.11,774.06],3),
  run('Hoskin east gatehouse shoulder',[958.35,774.61],[963.47,774.58],3),
  run('Hoskin east residential bays',[963.46,773.15],[975.55,773.08],3),
  run('Hoskin east gabled pavilion',[975.57,775.43],[986.25,775.37],3),
  run('Hoskin eastern entrance bay',[986.22,772.75],[996.54,772.69],2)
];
function local(k:Kit,r:typeof gate,out:V2=[0,1],d=.48) {
  const f=k.edge(...r.a,...r.b,out);
  f.o.addScaledVector(f.n,d);
  return f;
}
function shifted(f:Frame,d:number):Frame {return {...f,o:f.o.clone().addScaledVector(f.n,d)};}
function panel(k:Kit,f:Frame,a:number,b:number,lo:number,hi:number,d:number,mat:string) {
  k.quad(k.at(f,a,lo,d),k.at(f,b,lo,d),k.at(f,b,hi,d),k.at(f,a,hi,d),mat,f.n);
}
function mullions(k:Kit,f:Frame,c:number,w:number,lo:number,h:number,n:number,rows=2) {
  const a=c-w/2,b=c+w/2;
  panel(k,f,a-.11,b+.11,lo-.10,lo+h+.13,.033,dressed);
  panel(k,f,a,b,lo,lo+h,.054,glass);
  k.boxF(f,a-.10,lo-.14,w+.2,.12,.029,.19,coping);
  k.boxF(f,a-.10,lo+h+.012,w+.2,.14,.031,.17,coping);
  for(let i=1;i<n;i++)k.boxF(f,a+w*i/n-.048,lo,.096,h,.061,.135,coping);
  for(let i=1;i<rows;i++)panel(k,f,a,b,lo+h*i/rows-.041,lo+h*i/rows+.041,.15,coping);
  for(let i=0;i<n;i++){
    const t=a+w*(i+.5)/n;
    panel(k,f,t-.016,t+.016,lo+.03,lo+h-.03,.068,iron);
  }
}
function pointedPair(k:Kit,f:Frame,c:number,y:number,w:number,h:number) {
  const pitch=w*.50;
  for(const s of [-1,1]){
    const t=c+s*pitch*.50;
    k.window(f,t-pitch*.44,y,pitch*.88,h,{shape:'pointed',sw:.095,surround:dressed,proj:.18,glass,frame:iron,panes:[1,2]});
  }
}
function gable(k:Kit,f:Frame,c:number,w:number,eave:number,peak:number,depth:number) {
  const l=c-w/2,r=c+w/2,p=(t:number,y:number,d=0)=>k.at(f,t,y,d);
  k.face([p(l,eave),p(r,eave),p(c,peak)],stone,f.n);
  for(const t of [l,r]){
    k.quad(p(t,eave),p(c,peak),p(c,peak,-depth),p(t,eave,-depth),slate,up);
    k.quad(p(t,eave-.09,.10),p(c,peak-.09,.10),p(c,peak+.12,.10),p(t,eave+.12,.10),dressed,f.n);
    k.quad(p(t,eave+.12,.10),p(c,peak+.12,.10),p(c,peak+.12,-.12),p(t,eave+.12,-.12),coping,up);
  }
}
function polygonBand(k:Kit,x:number,z:number,lower:number,lr:number,upper:number,ur:number,mat:string) {
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,b=a+Math.PI/4;
    const p=(angle:number,h:number,r:number)=>new Vector3(x+r*Math.cos(angle),h,z+r*Math.sin(angle));
    k.quad(p(a,lower,lr),p(b,lower,lr),p(b,upper,ur),p(a,upper,ur),mat,
      new Vector3(Math.cos((a+b)/2),0,Math.sin((a+b)/2)));
  }
}
function lancetsOnDrum(k:Kit,x:number,z:number,r:number,y:number,h:number,all:boolean) {
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,b=a+Math.PI/4,mid=(a+b)/2;
    if(!all && Math.sin(mid)<-.02)continue;
    const f=k.edge(x+r*Math.cos(a),z+r*Math.sin(a),x+r*Math.cos(b),z+r*Math.sin(b),[Math.cos(mid),Math.sin(mid)]);
    k.window(f,f.len*.19,y,f.len*.62,h,{shape:'pointed',surround:dressed,sw:.052,proj:.12,glass:'paint:#3e3c36'});
  }
}
function carvedSpike(k:Kit,f:Frame,t:number,base:number,height:number) {
  const p=k.at(f,t,0,.07),r=.14;
  k.ngon(p.x,p.z,r*1.2,base,base+height*.42,dressed,8);
  k.cone(p.x,p.z,r,base+height*.42,base+height*.90,coping,8);
  k.ngon(p.x,p.z,.105,base+height*.88,base+height*.97,dark,8);
  k.cone(p.x,p.z,.10,base+height*.97,base+height,dressed,8);
}
function pinnacle(k:Kit,x:number,z:number,r:number,start:number,tip:number,support=stone) {
  const neck=tip-3.72*r;
  k.ngon(x,z,r,start,neck,support,8);
  for(const v of [neck-1.3*r,neck-.20*r])k.ngon(x,z,r*1.08,v,v+.13*r,dark,8,dark);
  k.ngon(x,z,r*1.05,neck,neck+.13*r,dressed,8);
  if(r>.49){
    const foot=neck+.12*r;
    const profile=[[0,1.04],[.16,1.12],[.68,1.03],[1.36,.81],[2.13,.47],[2.72,.20],[3.02,.15]];
    for(let i=1;i<profile.length;i++)polygonBand(k,x,z,foot+profile[i-1][0]*r,profile[i-1][1]*r,
      foot+profile[i][0]*r,profile[i][1]*r,dark);
    lancetsOnDrum(k,x,z,r,neck-2.63*r,2.21*r,false);
    for(const s of [-1,1]){
      const px=x+s*.19*r;
      k.ngon(px,z,.16*r,tip-.37*r,tip-.19*r,dark,8);
    }
  }else k.cone(x,z,r*1.09,neck+.13*r,tip-.5*r,dark,8);
  k.ngon(x,z,.15*r,tip-.51*r,tip-.22*r,coping,8);
  k.ngon(x,z,.24*r,tip-.22*r,tip-.07*r,dark,8);
  k.cone(x,z,.18*r,tip-.07*r,tip,dark,8);
}
function lantern(k:Kit,x:number,z:number,r:number,top:number,main=false) {
  const h=main?2.75:2.03;
  const drum=top-h-1.06*r, sill=drum-1.6*r;
  k.ngon(x,z,r*.98,12.18,sill,main?stone:copper,8);
  if(main)lancetsOnDrum(k,x,z,r*.98,sill-3.27,2.98,true);
  k.ngon(x,z,r*1.025,sill-.28,sill+.10,main?dressed:copper,8);
  k.ngon(x,z,r*.85,sill+.11,drum,'paint:#33423e',8);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,px=x+r*.92*Math.cos(a),pz=z+r*.92*Math.sin(a);
    k.ngon(px,pz,r*.13,sill+.04,drum+.14,main?dressed:copper,8);
    k.cone(px,pz,r*.13,drum+.14,drum+.61,main?dark:copper,8);
  }
  k.ngon(x,z,r,drum,drum+.19,copper,8);
  k.dome(x,z,r*.97,drum+.19,h,copper,16,8);
  k.ngon(x,z,r*.095,drum+h+.17,top-.22,copper,8);
  k.cone(x,z,r*.17,top-.23,top,copper,8);
}
function tudor(c:number,w:number,lo:number,spring:number,rise:number):V2[] {
  const result:V2[]=[[c-w/2,lo],[c+w/2,lo]];
  for(let i=0;i<=20;i++){
    const a=i*Math.PI/20;
    result.push([c+w*.5*Math.cos(a),spring+rise*(.83*Math.sin(a)+.17*(1-Math.abs(Math.cos(a))))]);
  }
  return result;
}
function portal(k:Kit,f:Frame,c:number) {
  const lo=1.03,w=2.20,spring=3.19,rise=.70,face=1.29;
  const ring=(grow:number)=>tudor(c,w+grow*2,lo,spring,rise+grow);
  const p=(points:V2[],d:number)=>points.map(([x,y])=>k.at(f,x,y,d));
  k.face(p([[c-2.22,lo],[c+2.22,lo],[c+2.22,5.24],[c-2.22,5.24]],face),buff,f.n,[p(ring(.25),face)]);
  for(const [a,b,d] of [[.25,.15,1.32],[.15,.075,1.23],[.075,0,1.14]]){
    const outer=ring(a),inner=ring(b);
    for(let i=1;i<inner.length;i++){
      const j=(i+1)%inner.length;
      k.quad(...[outer[i],outer[j],inner[j],inner[i]].map(([t,y])=>k.at(f,t,y,d)) as [Vector3,Vector3,Vector3,Vector3],pale,f.n);
      k.quad(k.at(f,...inner[i],d),k.at(f,...inner[j],d),k.at(f,...inner[j],d-.12),k.at(f,...inner[i],d-.12),buff,f.n);
    }
  }
  const opening=ring(0);
  for(let i=1;i<opening.length;i++){
    const j=(i+1)%opening.length;
    k.quad(k.at(f,...opening[i],1.035),k.at(f,...opening[j],1.035),k.at(f,...opening[j],.14),k.at(f,...opening[i],.14),dressed,f.n);
  }
  k.face(p(opening,.13),'paint:#664628',f.n);
  panel(k,f,c-.024,c+.024,lo,spring+rise-.015,.152,iron);
  for(const s of [-1,1])for(const y of [1.66,2.83]){
    panel(k,f,c+s*.54-.32,c+s*.54+.32,y,y+.048,.166,iron);
    panel(k,f,c+s*.54-.045,c+s*.54+.045,y-.105,y+.145,.18,iron);
  }
  for(const s of [-1,1]){
    const x=c+s*2.17;
    const v=k.at(f,x,0,face-.02);
    k.ngon(v.x,v.z,.335,lo,10.71,buff,8);
    k.ngon(v.x,v.z,.39,10.71,10.90,pale,8,pale);
  }
  // Connect the deep dressed screen to the actual masonry behind it.
  k.boxF(f,c-3.24,.012,6.48,1.015,-.056,1.385,dressed);
  for(const s of [-1,1]){
    const t=c+2.21*s;
    k.quad(k.at(f,t,1.02),k.at(f,t,1.02,face),k.at(f,t,5.25,face),k.at(f,t,5.25),buff);
    const u=c+1.83*s;
    k.quad(k.at(f,u,5.21),k.at(f,u,5.21,1.12),k.at(f,u,9.27,1.12),k.at(f,u,9.27),buff);
    const hinge=c+s*.52;
    for(const y of [1.69,2.86]){
      for(let i=0;i<14;i++){
        const p=(a:number,r:number)=>k.at(f,hinge+r*Math.cos(a),y+.82*r*Math.sin(a),.208);
        const a=i*Math.PI/7,b=(i+1)*Math.PI/7;
        k.quad(p(a,.337),p(b,.337),p(b,.299),p(a,.299),iron,f.n);
      }
    }
    k.boxF(f,c+s*.105-.037,2.001,.074,.274,.16,.27,iron);
    for(let i=0;i<3;i++)k.boxF(f,c+s*2.17-.36,9.21+i*.55,.72,.10,1.21,1.61,pale);
    k.boxF(f,c+s*1.33-.094,5.27,.188,3.32,1.147,1.32,pale);
    for(let j=0;j<4;j++)panel(k,f,c+s*(j*.22+.15)-.009,c+s*(j*.22+.15)+.009,1.055,3.33,.145,'paint:#49321d');
    for(const y of [1.68,2.84]){
      const x=c+s*.52;
      for(const dx of [-1,1]){
        k.boxF(f,x+dx*.279-.022,y-.082,.044,.187,.162,.238,iron);
      }
    }
  }
  k.boxF(f,c-2.20,5.13,4.40,.095,-.03,1.381,pale);
  k.boxF(f,c-1.84,9.24,3.68,.118,-.03,1.313,dressed);
  const p0=c-1.83,p1=c+1.83;
  panel(k,f,p0,p1,5.24,9.27,face-.18,buff);
  mullions(k,shifted(f,face-.15),c,2.91,5.63,2.91,4,3);
  // The central shield sits above the projecting canted bay, between the two shafts.
  k.face([[c-.40,9.14],[c+.40,9.14],[c+.33,8.85],[c,8.66],[c-.33,8.85]].map(([t,y])=>k.at(f,t,y,1.43)),dressed,f.n);
  for(const s of [-1,1]){
    k.boxF(f,c+s*1.56-.105,4.04,.21,.35,face+.006,face+.20,dressed);
    const leaf=c+s*.54;
    for(const y of [1.65,2.82]){
      for(const dy of [-1,1])for(let i=0;i<5;i++){
        const a=i*Math.PI/9,b=(i+1)*Math.PI/9;
        const p=(angle:number,r:number)=>k.at(f,leaf+s*Math.cos(angle)*r,y+dy*Math.sin(angle)*r,.176);
        k.quad(p(a,.19),p(b,.19),p(b,.15),p(a,.15),iron,f.n);
      }
    }
  }
  for(const y of [5.20,8.68,9.25])k.boxF(f,p0-.12,y,p1-p0+.24,.18,face-.27,face+.09,pale);
  for(let i=0;i<7;i++){
    const d=1.38+i*.37;
    k.boxF(f,c-3.23,.02,6.46,(7-i)*.143,d,d+.37,dressed);
  }
  for(const s of [-1,1]){
    const v=k.at(f,c+s*3.49,0,3.41);
    k.ngon(v.x,v.z,.49,0,1.69,dark,8,dressed);
    k.ngon(v.x,v.z,.54,1.68,1.81,dressed,8);
    k.cone(v.x,v.z,.52,1.81,2.04,dark,8);
    const t=c+s*2.85;
    for(const step of [0,3,6]){
      const d=1.52+.37*step,h=1.03-.143*step;
      k.boxF(f,t-.022,h,.044,.77,d-.024,d+.024,iron);
    }
    const edge=(tt:number,y:number,d:number)=>k.at(f,tt,y,d);
    for(const side of [-1,1]){
      const tt=t+side*.025;
      k.quad(edge(tt,1.74,1.50),edge(tt,.88,3.76),edge(tt,.94,3.76),edge(tt,1.80,1.50),iron,f.u.clone().multiplyScalar(side));
    }
    k.quad(edge(t-.025,1.80,1.50),edge(t-.025,.94,3.76),edge(t+.025,.94,3.76),edge(t+.025,1.80,1.50),iron,up);
  }
}
function projectingBay(k:Kit,f:Frame,c:number,western:boolean) {
  const w=western?3.15:2.63;
  const pts=[k.at(f,c-w*.62,0,.04),k.at(f,c-w*.4,0,.57),k.at(f,c+w*.4,0,.57),k.at(f,c+w*.62,0,.04)];
  for(let i=0;i<3;i++){
    const p=pts[i],q=pts[i+1],b=k.edge(p.x,p.z,q.x,q.z,[f.n.x,f.n.z]);
    panel(k,b,0,b.len,.78,10.95,0,dressed);
    mullions(k,b,b.len/2,b.len*.82,1.59,2.13,i===1?3:1);
    if(western)mullions(k,b,b.len/2,b.len*.81,5.23,4.81,i===1?3:1,3);
    else for(const y of [5.49,8.58])mullions(k,b,b.len/2,b.len*.78,y,1.67,i===1?2:1);
    k.boxF(b,0,10.81,b.len,.17,-.02,.12,coping);
  }
  gable(k,f,c,w+1.22,11.12,12.96,1.12);
  carvedSpike(k,f,c,12.95,1.33);
}
function hoskin(k:Kit) {
  for(const [i,r] of bays.entries()){
    const f=local(k,r),c=f.len/2;
    const shoulder=i===2||i===3, end=i===0||i===5;
    const eave=shoulder?13.26:end?12.07:11.21;
    panel(k,f,-.06,f.len+.06,.04,eave,0,stone);
    // The uninterrupted sill used to run through the porch recess.
    if(i===6){
      k.boxF(f,0,.56,.78,.22,-.02,.135,dressed);
      k.boxF(f,3.61,.56,f.len-3.61,.22,-.02,.135,dressed);
    }else k.boxF(f,0,.56,f.len,.22,-.02,.135,dressed);
    k.boxF(f,0,eave-.13,f.len,.19,-.02,.15,coping);
    if(shoulder) {
      mullions(k,f,c,2.21,1.59,2.18,3);
      if(i===2) mullions(k,f,c,1.72,5.34,4.13,2,3);
      else for(const y of [5.52,9.54])mullions(k,f,c,1.89,y,1.84,3);
      const v=k.at(f,i===2?.17:f.len-.17,0,.08);
      pinnacle(k,v.x,v.z,.26,eave-.12,17.96,dark);
    } else if(end) {
      gable(k,f,c,7.78,12.06,15.92,7.3);
      carvedSpike(k,f,c,15.92,1.94);
      for(const sign of [-1,1]){
        const v=k.at(f,c+sign*3.91,0,.06);
        pinnacle(k,v.x,v.z,.68,.02,17.71);
      }
      if(i===5)pointedPair(k,f,c,12.72,1.61,1.16);
      // Mutovkin 2001 and Sandberg 2002 together resolve the upper stack
      // and show the lower mullions from the lawn side of the pavilion.
      if(i===0){
        const front=shifted(f,.79);
        const face={...front,o:k.at(front,c-2.19,0),len:4.38};
        residenceWall(k,face,.012,10.74,[{c:2.19,w:3.41,y:1.43,h:2.21,n:4},
          {c:2.19,w:3.56,y:5.27,h:4.37,n:4}],.24);
        for(const s of [-1,1]){
          const l=k.at(front,c+s*2.19,0),q=k.at(f,c+s*2.43,0);
          const cheek=k.edge(l.x,l.z,q.x,q.z,[s,1]);
          panel(k,cheek,0,cheek.len,.012,10.74,0,stone);
          const u=c+s*2.04;
          k.boxF(front,u-.14,.012,.28,10.63,-.044,.25,stone);
          k.boxF(front,u-.205,.04,.41,.65,-.049,.33,dressed);
          for(const y of [4.14,9.78])k.boxF(front,u-.192,y,.384,.12,-.061,.301,coping);
        }
        for(const y of [4.05,9.91,10.64])k.boxF(front,c-2.30,y,4.60,.15,-.85,.187,dressed);
        for(const [w,y] of [[4.71,10.76],[3.08,10.99],[2.26,11.19]]){
          k.boxF(front,c-w*.5,y,w,.218,-.863,.124,stone);
          k.boxF(front,c-w*.5-.06,y+.156,w+.12,.078,-.893,.164,copper);
        }
        mullions(k,shifted(f,.14),c,2.35,12.19,1.11,3,1);
      }
      if(i===5){
        const bay=shifted(f,.48);
        for(const y of [1.60,5.44])mullions(k,bay,c,3.09,y,2.21,3);
        for(const sign of [-1,1]){
          const t=c+sign*1.71;
          k.quad(k.at(f,t+sign*.43,.88),k.at(bay,t,.88),k.at(bay,t,7.96),k.at(f,t+sign*.43,7.96),stone,f.n);
        }
        panel(k,bay,c-1.71,c+1.71,.88,8.18,0,dressed);
        k.boxF(bay,c-1.82,7.99,3.64,.18,-.11,.14,coping);
        mullions(k,f,c,2.56,9.02,1.62,3);
      }
      lantern(k,(r.a[0]+r.b[0])/2,766.54,1.88,22.18);
    } else {
      const span=i===6?f.len:Math.min(13,f.len);
      k.quad(k.at(f,0,eave+.04,.18),k.at(f,span,eave+.04,.18),k.at(f,span,14.58,-6.32),k.at(f,0,14.58,-6.32),slate,up);
      if(i===6){
        const t=2.19,projection=1.45,door=shifted(f,projection);
        const roofBase=3.50,parapet=3.76;
        panel(k,f,t-1.35,t+1.35,.12,parapet,.091,'paint:#473b2e');
        k.boxF(door,t-1.405,3.125,2.81,.109,-.033,.112,dressed);
        for(const s of [-1,1])k.boxF(door,t+s*1.155-.06,2.67,.12,.98,-.021,.182,stone);
        k.boxF(door,t-.374,3.276,.748,.367,-.026,.125,dressed);
        panel(k,door,t-.263,t+.263,3.322,3.589,.14,stone);
        const opening=tudor(t,1.78,.25,2.44,.56);
        k.face(k.outline(t-1.33,.10,2.66,roofBase-.10).map(([x,y])=>k.at(door,x,y)),buff,door.n,
          [opening.map(([x,y])=>k.at(door,x,y))]);
        for(let i=0;i<opening.length;i++){
          const a=opening[i],b=opening[(i+1)%opening.length];
          k.quad(k.at(door,...a),k.at(door,...b),k.at(f,...b,.12),k.at(f,...a,.12),dark);
        }
        for(const s of [-1,1]){
          const at=t+s*1.33;
          k.quad(k.at(f,at,.10),k.at(door,at,.10),k.at(door,at,roofBase),k.at(f,at,roofBase),stone,f.u.clone().multiplyScalar(s));
          k.boxF(door,at-.14,.16,.28,2.22,-.03,.20,dressed);
          k.boxF(door,at-.18,.15,.36,.30,-.035,.24,buff);
          gable(k,door,at,.48,2.35,2.85,.23);
        }
        k.boxF(door,t-.92,.10,1.84,.14,-projection,.11,dressed);
        k.boxF(door,t-1.45,roofBase,2.90,parapet-roofBase,-projection,.24,coping);
        for(const at of [t-1.29,t-.64,t,t+.64,t+1.29])
          k.boxF(door,at-.09,parapet,.18,.26,-.01,.13,dressed);
        k.boxF(door,t-.29,parapet-.06,.58,.47,-.015,.15,dressed);
        for(const station of [4.86,8.10]){
          mullions(k,f,station,1.46,1.22,2.06,2);
          mullions(k,f,station,1.09,5.62,1.89,2);
          mullions(k,f,station,1.09,8.56,1.80,2);
        }
      }else{
        projectingBay(k,f,c,i===1);
        if(i===4) for(const t of [c-4.16,c+3.21]){
          const dormer=shifted(f,-2.92);
          panel(k,dormer,t-.64,t+.64,12.30,13.51,0,dressed);
          mullions(k,dormer,t,.98,12.46,.85,2,1);
          k.boxF(dormer,t-.74,13.53,1.48,.12,-.80,.14,slate);
        }
        for(const pos of [c-4.30,c+4.25]){
          mullions(k,f,pos,1.96,1.63,2.10,3);
          if(i===1)mullions(k,f,pos,1.58,5.37,3.80,2,3);
          else for(const y of [5.61,8.59])mullions(k,f,pos,1.69,y,1.69,2);
        }
      }
    }
  }
  // Return the shoulder masonry all the way to the next setback. The City
  // ring has narrow strips of generic windows between these front planes.
  for(const [i,j,sign] of [[0,1,1],[1,2,-1],[3,4,1],[4,5,-1],[5,6,1]]){
    const a=local(k,bays[i]),b=local(k,bays[j]);
    const p=k.at(a,a.len,0),q=k.at(b,0,0);
    const face=k.edge(p.x+.08*sign,p.z,q.x+.08*sign,q.z,[sign,0]);
    const h=i===1||i===3?13.28:12.11;
    panel(k,face,-.13,face.len+.13,.012,h,.015,stone);
    for(const u of [0,face.len])k.boxF(face,u-.104,.016,.218,h-.011,-.23,.045,stone);
  }
  const f=local(k,gate),c=f.len/2;
  panel(k,f,-.91,f.len+.91,.02,13.25,0,stone);
  for(const [r,n] of [[cheekW,[-1,0]],[cheekE,[1,0]]] as [typeof gate,V2][]){
    const b=local(k,r,n);panel(k,b,-.08,b.len+.45,.03,13.24,.01,stone);
  }
  gable(k,f,c,11.62,13.19,19.00,8.05);
  carvedSpike(k,f,c,18.99,4.16);
  for(const dir of [-1,1]){
    for(let i=1;i<15;i++){
      const t=c+dir*i*.37,y=19-i*.37;
      const a=k.at(f,t-.09,y-.11,.11),b=k.at(f,t+.09,y-.11,.11),d=k.at(f,t,y+.085,.15);
      k.face([a,b,d],coping,f.n);
    }
  }
  for(const sign of [-1,1]){
    const t=c+sign*5.86,v=k.at(f,t,0,.01);
    pinnacle(k,v.x,v.z,.76,.02,21.68);
    pointedPair(k,f,c+sign*1.04,13.93,1.52,1.61);
    mullions(k,f,c+sign*3.35,1.16,10.77,1.85,2);
  }
  mullions(k,f,c,1.91,10.77,1.85,3);
  // The close frontal photograph resolves a smaller arched wicket west of the
  // central entry and the two independent narrow lights on the east.
  recessedDoor(k,f,c-3.23,1.08,1.46,3.66,'paint:#705139');
  for(const t of [c+2.91,c+3.99])mullions(k,f,t,.50,1.48,2.04,1,2);
  portal(k,f,c);
  lantern(k,953.25,771.15,1.86,30.05,true);
}


// The courtyard faces use the inner ring of City 756. On the opposite sides of
// the Quad, Strachan Hall has traceried hall windows and Henderson has residences.
const quadGate=run('Quadrangle south entrance and oriel',[958.76,758.77],[947.96,759.05],2);
const strachan=run('Strachan Hall courtyard windows',[926.95,743.81],[926.75,718.87],2);
const hallPortal=run('Strachan courtyard porch',[926.95,743.81],[926.92,737.91],2);
const henderson=run('Henderson Tower courtyard gateway',[967.43,721.46],[967.39,728.33],2);
const hendNorth=run('Henderson north residential bays',[968.67,704.67],[968.59,721.17],2);
const hendSouth=run('Henderson south residential bays',[968.13,728.60],[967.99,750.00],2);
const southQuadEast=run('Quadrangle south range, east of portal',[967.99,759.71],[958.77,759.97],2);
const southQuadWest=run('Quadrangle south range, west of portal',[947.98,760.89],[924.86,761.01],2);
const cosgraveWestEntry=run('Cosgrave House courtyard west entrance',[925.34,703.33],[928.62,703.35],1);
const cosgraveWest=run('Cosgrave House courtyard west bays',[928.62,705.15],[951.40,705.30],1);
const cosgraveEastEntry=run('Cosgrave House courtyard east entrance',[951.41,703.50],[954.80,703.53],1);
const cosgraveEast=run('Cosgrave House courtyard east bays',[954.79,704.58],[968.67,704.67],1);
const chapelRanges=[
  run('Chapel south blank wall toward Hoskin',[904.05,798.97],[909.10,798.94],1),
  run('Chapel apse southwest return',[909.10,799.37],[911.41,803.29],1),
  run('Chapel apse south window',[911.41,803.29],[916.71,803.32],1),
  run('Chapel apse southeast return',[916.71,803.32],[918.85,799.22],1),
];
const hallOriel=[
  run('Strachan oriel south return',[927.70,718.88],[929.62,717.83],2),
  run('Strachan oriel front',[929.62,717.83],[929.62,715.93],2)
];
const quadFaces=[quadGate,strachan,hallPortal,...hallOriel,henderson,hendNorth,hendSouth,southQuadEast,southQuadWest,
  cosgraveWestEntry,cosgraveWest,cosgraveEastEntry,cosgraveEast];

function roofSlope(k:Kit,f:Frame,eave:number,ridge:number,depth:number) {
  // The City infill is retained. The front strip masks the old upright window texture above the eave.
  const knee=Math.min(ridge-.04,Math.max(eave+.06,12.25));
  k.quad(k.at(f,0,eave,.25),k.at(f,f.len,eave,.25),k.at(f,f.len,knee,-.06),k.at(f,0,knee,-.06),slate,up);
  k.quad(k.at(f,0,knee,-.06),k.at(f,f.len,knee,-.06),k.at(f,f.len,ridge,-depth),k.at(f,0,ridge,-depth),slate,up);
  k.boxF(f,0,eave-.12,f.len,.15,-.018,.27,coping);
}
function recessedDoor(k:Kit,f:Frame,c:number,w:number,lo:number,hi:number,colour:string) {
  const rise=w*.30,spring=hi-rise;
  const inner=tudor(c,w,lo,spring,rise),outer=tudor(c,w+.40,lo,spring,rise+.21);
  const ring=(pts:V2[],d:number)=>pts.map(([x,y])=>k.at(f,x,y,d));
  k.face(ring(inner,.043),colour,f.n);
  for(let i=1;i<inner.length;i++){
    const j=(i+1)%inner.length;
    k.quad(k.at(f,...outer[i],.29),k.at(f,...outer[j],.29),k.at(f,...inner[j],.29),k.at(f,...inner[i],.29),buff,f.n);
    k.quad(k.at(f,...inner[i],.29),k.at(f,...inner[j],.29),k.at(f,...inner[j],.048),k.at(f,...inner[i],.048),dressed,f.n);
  }
}
function courtArch(k:Kit,f:Frame,c:number,width:number,lo:number,hi:number,lights:number) {
  const shoulder=hi-.31;
  const surround=tudor(c,width+.20,lo-.11,shoulder,hi-shoulder+.10);
  const opening=tudor(c,width,lo,shoulder,hi-shoulder);
  k.face(surround.map(([x,y])=>k.at(f,x,y,.035)),dressed,f.n);
  k.face(opening.map(([x,y])=>k.at(f,x,y,.056)),glass,f.n);
  for(let i=1;i<lights;i++)
    k.boxF(f,c-width/2+i*width/lights-.041,lo,.082,hi-lo-.09,.06,.145,coping);
  const transom=lo+(hi-lo)*.54;
  for(let i=0;i<lights;i++) {
    const left=c-width/2+i*width/lights;
    k.boxF(f,left+.045,transom-.034,width/lights-.09,.068,.061,.133,coping);
  }
  k.boxF(f,c-width/2-.12,lo-.12,width+.24,.105,.012,.165,coping);
}
function southCourtWestWindows(k:Kit,f:Frame) {
  for(const t of [1.79,5.23]) {
    courtArch(k,f,t,1.52,.98,3.36,2);
    mullions(k,f,t,1.66,5.05,3.75,3,3);
  }
  const center=11.32, half=2.05;
  const front=shifted(f,.77);
  panel(k,front,center-half,center+half,.09,4.56,0,stone);
  courtArch(k,front,center,1.85,1.00,3.44,3);
  k.boxF(front,center-half-.12,4.49,2*half+.24,.16,-.08,.18,copper);
  const upper=shifted(f,.52);
  panel(k,upper,center-half+.16,center+half-.16,4.65,9.95,0,stone);
  mullions(k,upper,center,2.56,5.04,4.37,3,4);
  k.boxF(upper,center-half+.05,9.68,2*half-.10,.15,-.02,.17,copper);
  for(const s of [-1,1]) {
    const t=center+s*half;
    const n=f.u.clone().multiplyScalar(s);
    for(const [plane,at,y,top] of [[front,t,.10,4.56],[upper,t-s*.16,4.65,9.95]] as const)
      k.quad(k.at(f,at,y),k.at(plane,at,y),k.at(plane,at,top),k.at(f,at,top),stone,n);
  }
  gable(k,upper,center,4.64,9.95,12.88,2.30);
  drawFacadeBays(k,[{...southQuadWest,out:[0,-1],bays:2,firstCenter:14.78,pitch:3.03,sills:[.98,5.13]}],
    (_,t,y,_column,row)=>{
      if(row===0)courtArch(k,f,t,1.52,y,3.26,2);
      else mullions(k,f,t,1.54,y,3.54,2,3);
    });
}
function southCourt(k:Kit) {
  const f=local(k,quadGate,[0,-1],.55),c=f.len*.51;
  panel(k,f,0,f.len,.035,13.25,0,stone);
  gable(k,f,c,8.86,13.20,17.22,7.6);
  for(const s of [-1,1]){
    const p=k.at(f,c+s*4.46,0,.06);
    pinnacle(k,p.x,p.z,.30,12.1,14.34);
    mullions(k,f,c+s*.87,1.05,12.20,1.30,2,1);
    for(const y of [5.05,8.68])mullions(k,f,c+s*2.82,1.12,y,1.53,2,1);
    mullions(k,f,c+s*2.78,1.13,.80,2.04,2);
  }
  const oriel=shifted(f,.90);
  for(const s of [-1,1]){
    const t=c+s*1.93;
    k.quad(k.at(f,t,4.1),k.at(f,t,4.1,.91),k.at(f,t,11.42,.91),k.at(f,t,11.42),dressed,f.u.clone().multiplyScalar(s));
  }
  panel(k,oriel,c-1.93,c+1.93,4.10,11.43,0,stone);
  for(const y of [5.06,8.82])mullions(k,oriel,c,3.0,y,y<6?2.22:1.75,5);
  for(const y of [4.1,8.60,11.26])k.boxF(oriel,c-2.03,y,4.06,.16,-.04,.20,coping);
  const door=shifted(f,1.20);
  panel(k,door,c-1.30,c+1.30,.05,4.09,0,dressed);
  recessedDoor(k,door,c,1.69,.20,3.30,'paint:#514432');
  panel(k,door,c-.019,c+.019,.22,3.17,.07,iron);
  k.boxF(door,c-1.53,3.91,3.06,.24,-1.23,.22,coping);
  for(const s of [-1,1])k.boxF(f,c+s*1.35-.17,.14,.34,3.73,-.03,1.36,buff);

  for(const r of [southQuadEast,southQuadWest]){
    const b=local(k,r,[0,-1]);
    panel(k,b,0,b.len,.06,9.89,0,stone);roofSlope(k,b,9.91,14.17,5.9);
    if(r===southQuadWest) southCourtWestWindows(k,b);
    else for(const t of [1.18,3.58,5.94,8.33]) {
      mullions(k,b,t,1.01,7.85,1.72,2,1);
      mullions(k,b,t,1.02,4.68,1.92,2,2);
      mullions(k,b,t,.90,.93,1.80,2);
    }
  }
}
function cosgraveCourt(k:Kit) {
  for(const r of [cosgraveWestEntry,cosgraveEastEntry]) {
    const f=local(k,r,[0,1]);
    const c=f.len*.5;
    panel(k,f,0,f.len,.012,10.76,0,stone);
    k.boxF(f,.02,9.77,f.len-.04,.18,-.08,.15,coping);
    mullions(k,f,c,f.len-.46,3.13,5.79,4,4);
    const threshold=r===cosgraveEastEntry?1.29:.73;
    panel(k,f,c-1.27,c+1.27,threshold,3.09,.048,dressed);
    for(const at of [c-.67,c+.67]) {
      panel(k,f,at-.55,at+.55,threshold+.042,3.00,.065,'paint:#524332');
      panel(k,f,at-.36,at+.36,threshold+.41,2.78,.082,glass);
    }
    for(const at of [.06,f.len-.24]) k.boxF(f,at,.08,.18,9.70,-.025,.13,dressed);
    for(let step=0;step<4;step++) {
      const a=c-1.40-step*.14,w=2*(c-a);
      const raise=r===cosgraveEastEntry?.55:0;
      k.boxF(f,a,.008,w,.74-step*.17+raise,.015+step*.37,.385+step*.37,dressed);
    }
  }
  for(const r of [cosgraveWest,cosgraveEast]) {
    const f=local(k,r,[0,1]);
    const west=r===cosgraveWest;
    panel(k,f,0,f.len,.06,10.76,0,stone);
    k.boxF(f,0,.53,f.len,.13,-.04,.12,dressed);
    k.boxF(f,0,10.48,f.len,.15,-.10,.17,coping);
    roofSlope(k,f,10.66,13.15,4.92);
    drawFacadeBays(k,[{...r,out:[0,1],bays:5,firstCenter:west?7.37:2.61,pitch:west?3.42:2.46,sills:[1.26,4.42]}],
      (_,t,y,column,row)=> {
        if(west || row===0 || column===4) mullions(k,f,t,1.21,y,1.41,2,1);
      });
    if(west) for(const t of [17.63,21.05]) {
      gable(k,f,t,2.06,10.60,12.24,1.85);
      mullions(k,f,t,1.12,7.51,1.43,2,1);
    }
  }
}
function chapelSouth(k:Kit) {
  const eave=12.41,roof=16.44;
  for(const [i,r] of chapelRanges.entries()) {
    const f=local(k,r,i===1?[-1,1]:i===3?[1,1]:[0,1],.23);
    panel(k,f,0,f.len,.04,eave,0,stone);
    k.boxF(f,0,.36,f.len,.28,-.05,.20,dressed);
    k.boxF(f,0,1.11,f.len,.13,-.02,.16,coping);
    k.boxF(f,0,eave-.45,f.len,.15,-.05,.16,coping);
    k.crenellate(f,eave-.30,.36,dressed,.47,.27,.17);
    if(i===0) {
      k.boxF(f,0,4.34,f.len,.17,-.02,.17,coping);
      roofSlope(k,f,eave+.025,15.18,4.49);
      continue;
    }
    const width=i===2?3.82:2.84;
    const t=(f.len-width)/2;
    const lights=i===2?4:3;
    k.window(f,t,1.40,width,9.28,{shape:'pointed',surround:dressed,sw:.18,
      proj:.21,glass:'glass:#343c44',sill:coping});
    panel(k,f,t+.05,t+width-.05,1.44,3.05,.113,dressed);
    for(let light=1;light<lights;light++) {
      const at=t+light*width/lights;
      k.boxF(f,at-.052,1.40,.104,7.28,.123,.165,coping);
    }
    for(let light=0;light<lights;light++) {
      const at=t+(light+.5)*width/lights;
              const pitch=width/lights;
        for(const u of [-1,1]){
          panel(k,f,at+u*pitch*.175-.012,at+u*pitch*.175+.012,3.07,7.64,.126,iron);
          const m=at+u*pitch*.37;
          k.quad(k.at(f,m,7.46,.17),k.at(f,at,8.05,.17),k.at(f,at,8.19,.17),k.at(f,m,7.61,.17),coping,f.n);
          k.quad(k.at(f,m,3.33,.168),k.at(f,at,3.01,.168),k.at(f,at,3.15,.168),k.at(f,m,3.48,.168),dressed,f.n);
        }
      const left=light===0?8.21:8.61,right=light===lights-1?8.21:8.61;
      k.quad(k.at(f,at-pitch*.42,left,.136),k.at(f,at,9.02,.136),
        k.at(f,at,9.14,.136),k.at(f,at-pitch*.42,left+.12,.136),coping,f.n);
      k.quad(k.at(f,at,9.02,.136),k.at(f,at+pitch*.42,right,.136),
        k.at(f,at+pitch*.42,right+.12,.136),k.at(f,at,9.14,.136),coping,f.n);
    }
    for(const at of [.045,f.len-.28]) {
      k.boxF(f,at,.54,.235,10.35,-.04,.31,dressed);
      k.boxF(f,at-.025,10.87,.285,.19,-.03,.36,coping);
    }
    k.face([k.at(f,0,eave+.07),k.at(f,f.len,eave+.07),new Vector3(914.13,roof,798.23)],slate,up);
  }
}
function hallCourt(k:Kit) {
  const f=local(k,strachan,[1,0]);
  const atZ=(z:number)=>(z-strachan.a[1])/f.u.z;
  panel(k,f,0,f.len,.03,8.62,0,stone);roofSlope(k,f,8.58,14.55,7.5);
  // A narrow upper light rises beside the pointed entrance porch.
  mullions(k,f,atZ(738.02),1.15,5.79,2.10,2,2);
  for(const z of [735.20,731.49,727.66,723.94,720.27]){
    const c=atZ(z);
    mullions(k,f,c,1.90,4.68,3.22,3,3);
    k.boxF(f,c-1.10,4.44,2.20,.16,-.02,.26,dressed);
    const b=c-1.54;
    k.boxF(f,b,.4,.42,7.89,-.03,.32,stone);
    k.boxF(f,b-.07,.46,.56,.35,-.04,.42,dressed);
    k.boxF(f,b-.05,4.26,.52,.17,-.03,.38,dressed);
  }
  const c=atZ(739.43),porch=shifted(f,.66);
  panel(k,porch,c-1.10,c+1.10,.77,3.68,0,stone);
  for(const s of [-1,1])k.quad(k.at(f,c+s*1.1,.78),k.at(porch,c+s*1.1,.78),k.at(porch,c+s*1.1,3.68),k.at(f,c+s*1.1,3.68),stone,f.u.clone().multiplyScalar(s));
  gable(k,porch,c,2.42,3.64,4.98,1.40);
  recessedDoor(k,porch,c,1.12,.85,3.05,'paint:#704a33');
  for(let i=0;i<5;i++)k.boxF(porch,c-.92,.015,1.84,(5-i)*.16,.31+i*.28,.584+i*.28,dressed);
  // Long balustrade and the break at the stair are visible in the winter view.
  const left=c+1.18,right=f.len+.10;
  k.boxF(f,left,.34,right-left,.25,.48,.88,dressed);
  k.boxF(f,left,1.31,right-left,.16,.46,.91,coping);
  for(let t=left+.15;t<right-.08;t+=.32)k.boxF(f,t,.585,.12,.72,.56,.78,dressed);
  // White louvred ridge ventilator on Strachan Hall, distinct from the copper gatehouse dome.
  const vx=919.37,vz=726.95;
  k.ngon(vx,vz,1.12,14.50,15.21,dressed,8);
  k.ngon(vx,vz,.97,15.21,17.19,'paint:#d5d4c9',8);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,b=a+Math.PI/4,mid=(a+b)/2;
    const side=k.edge(vx+.97*Math.cos(a),vz+.97*Math.sin(a),vx+.97*Math.cos(b),vz+.97*Math.sin(b),[Math.cos(mid),Math.sin(mid)]);
    panel(k,side,.17,side.len-.17,15.57,16.83,.018,'paint:#737978');
    for(let j=0;j<6;j++)panel(k,side,.15,side.len-.15,15.59+j*.2,15.65+j*.2,.041,'paint:#cfcec5');
  }
  k.ngon(vx,vz,1.01,17.19,17.36,coping,8);
  k.dome(vx,vz,.96,17.36,.89,'copper:#8eada4',16,6);
  k.cone(vx,vz,.22,18.20,18.86,'copper:#8eada4',8);
  for(const r of hallOriel){
    const b=local(k,r,[1,0],.48);
    panel(k,b,0,b.len,.04,12.19,0,stone);
    mullions(k,b,b.len/2,b.len*.86,2.70,6.09,r===hallOriel[1]?3:2,4);
    k.boxF(b,0,2.36,b.len,.15,-.015,.205,dressed);
  }
}
function hendersonCourt(k:Kit) {
  const f=local(k,henderson,[-1,0],.22),c=f.len*.5;
  // Part 755 is the narrow court-facing strip of the tower.
  panel(k,f,-.06,c-1.17,.03,3.55,0,stone);
  panel(k,f,c+1.17,f.len+.06,.03,3.55,0,stone);
  panel(k,f,-.06,f.len+.06,3.55,16.51,0,stone);
  k.boxF(f,0,14.91,f.len,.17,-.02,.18,coping);
  k.boxF(f,0,16.34,f.len,.14,-.02,.13,dressed);
  for(let i=0;i<5;i++)k.boxF(f,i*(f.len-.60)/4,16.51,.60,.53,-.20,.03,stone);
  for(const s of [-1,1]){
    for(const y of [6.1,11.9])mullions(k,f,c+s*1.08,.97,y,1.33,2,1);
    const t=c+s*(c-.22);
    k.boxF(f,t-.20,.20,.40,8.10,-.02,.34,stone);
    k.boxF(f,t-.26,4.16,.52,.20,-.015,.42,dressed);
  }
  mullions(k,f,c,2.94,8.60,1.77,5);
  drawTrinityPassage(k);
  k.boxF(f,c-1.55,3.62,3.10,.22,-.015,.24,dressed);
  for(const r of [hendNorth,hendSouth]){
    const b=local(k,r,[-1,0]);
    const openings:Light[]=[];roofSlope(k,b,9.32,12.87,5.20);
    // The two flanks have different entrances. Each station is measured along z.
    const groups=r===hendNorth?[[709.5,2],[713.89,2],[716.35,2],[719.35,3]]:[[729.77,1],[732.76,1],[735.91,3],[739.42,2]];
    for(const [z,lights] of groups){
      const t=(z-r.a[1])/b.u.z;
      if(z===729.77)recessedDoor(k,b,t,1.04,.36,2.25,'paint:#775632');
      else if(z===713.89)panel(k,b,t-.52,t+.52,1.20,3.22,.043,'paint:#775632');
      else openings.push({c:t,y:1.18,w:lights===3?1.73:1.09,h:1.44,n:lights});
      if(z!==713.89)for(const y of [4.63,7.53])openings.push({c:t,y,w:lights===3?1.77:1.17,h:1.41,n:lights});
    }
    residenceWall(k,b,.04,9.32,openings);
  }
}

const outerTower=run('Henderson east portal and tower',[978.77,721.22],[978.67,728.39],2);
const outerNorth=run('Whitaker east residence wall',[978.62,704.39],[978.76,721.06],1);
const outerSouth=run('Welch east residence wall',[981.17,728.42],[981.37,752.94],1);
const northEnd=run('Cosgrave northeast gabled end',[983.83,692.85],[983.93,704.35],2);
const northBack=run('Cosgrave–Seager north roof and upper bays',[903.56,693.36],[983.83,692.85],3);
const passLine=run('Henderson passage south reveal',[967.18,726.065],[981.19,726.065],2);

type Light={c:number,y:number,w:number,h:number,n:number};
function residenceWall(k:Kit,f:Frame,bottom:number,top:number,lights:Light[],depth=.24) {
  const rect=(a:number,b:number,lo:number,hi:number,d:number)=>
    [k.at(f,a,lo,d),k.at(f,b,lo,d),k.at(f,b,hi,d),k.at(f,a,hi,d)];
  const holes=lights.map(({c,y,w,h})=>rect(c-w/2,c+w/2,y,y+h,0));
  k.face(rect(0,f.len,bottom,top,0),stone,f.n,holes);
  for(const [i,{c,y,w,h,n}] of lights.entries()){
    const a=c-w/2,b=c+w/2,back=rect(a,b,y,y+h,-depth);
    for(let j=1;j<4;j++){
      const next=(j+1)%4;
      k.quad(holes[i][j],holes[i][next],back[next],back[j],j===2?dark:dressed);
    }
    panel(k,f,a,b,y,y+h,-depth,glass);
    k.boxF(f,a-.09,y-.12,w+.18,.12,-depth,.13,coping);
    panel(k,f,a-.09,b+.09,y+h,y+h+.105,.025,dressed);
    for(const pos of [a-.09,b])panel(k,f,pos,pos+.09,y,y+h,.021,dressed);
    for(let j=1;j<n;j++)k.boxF(f,a+w*j/n-.045,y,.09,h,-depth+.02,-.055,dressed);
    for(let j=0;j<n;j++)panel(k,f,a+(j+.5)*w/n-.014,a+(j+.5)*w/n+.014,y+.02,y+h-.02,-depth+.021,iron);
    panel(k,f,a+.02,b-.02,y+h*.61,y+h*.61+.038,-depth+.050,iron);
  }
}
function eastResidence(k:Kit) {
  for(const r of [outerNorth,outerSouth,northEnd]){
    const f=local(k,r,[1,0],.54),end=r===northEnd;
    const stations=end?[2.12,5.54,8.52]:r===outerNorth?[2.12,5.14,9.25,12.35,15.25]:[2.46,5.69,9.53,13.30,17.62,20.92];
    const lights:Light[]=[];
    for(const [i,c] of stations.entries())for(const [row,y] of [1.18,4.45,7.41].entries()){
      if(r===outerSouth && i>3)continue; // the photograph cuts off the farther south end
      lights.push({c,y,w:row===0 && i%3===0?1.13:1.62,h:1.53,n:2});
    }
    residenceWall(k,f,.05,10.73,lights);
    k.boxF(f,0,.5,f.len,.13,-.04,.13,dressed);
    if(end){
      gable(k,f,f.len*.5,f.len,10.74,15.05,5.70);
      mullions(k,f,f.len*.5,1.06,11.34,1.3,2,1);
    }else{
      roofSlope(k,f,10.70,14.06,4.31);
      for(const c of stations.filter((_,i)=>i%2===0)){
        const bay=shifted(f,.54);
        const frame={...bay,o:k.at(bay,c-.80,0,0),len:1.6};
        residenceWall(k,frame,10.75,12.06,[{c:.8,y:10.89,w:1.14,h:.99,n:2}],.21);
        gable(k,bay,c,1.78,12.07,12.91,1.47);
      }
    }
  }
  // City part 753 sets the upper tower. The lower City wing steps east over
  // the same opening; set the outer dressings at the actual playable mouth.
  const f=k.edge(981.64,721.16,981.64,728.63,[1,0]),c=724.895-721.16;
  const inner=tudor(c,2.34,.035,2.93,.61),outer=tudor(c,2.98,.035,2.93,.91);
  const arch=outer.slice(2);
  for(let i=1;i<arch.length;i++){
    const [a,ay]=arch[i-1],[b,by]=arch[i];
    k.quad(k.at(f,a,ay),k.at(f,b,by),k.at(f,b,4.56),k.at(f,a,4.56),stone,f.n);
  }
  panel(k,f,0,c-1.49,.035,4.56,0,stone);panel(k,f,c+1.49,f.len,.035,4.56,0,stone);
  for(let j=1;j<inner.length;j++){
    const v=(j+1)%inner.length;
    k.quad(k.at(f,...inner[j],.08),k.at(f,...inner[v],.08),k.at(f,...outer[v],.08),k.at(f,...outer[j],.08),dressed,f.n);
    k.quad(k.at(f,...inner[j],.08),k.at(f,...inner[v],.08),k.at(f,...inner[v],-.48),k.at(f,...inner[j],-.48),buff);
  }
  const lights:Light[]=[];
  for(const y of [5.25,8.56,11.91])for(const offset of [-1.24,1.24])
    lights.push({c:c+offset,y,w:1.26,h:1.53,n:2});
  residenceWall(k,f,4.56,16.43,lights,.30);
  for(const side of [0,f.len])k.quad(k.at(f,side,.035),k.at(f,side,16.43),k.at(f,side,16.43,-3.10),k.at(f,side,.035,-3.10),stone);
  k.boxF(f,0,15.14,f.len,.18,-.09,.16,coping);
  k.boxF(f,-.045,16.43,f.len+.09,.11,-3.13,.14,dressed);
  for(let i=0;i<5;i++)k.boxF(f,i*(f.len-.8)/4,16.54,.80,.60,-.31,.045,stone);
  k.boxF(f,.4,16.545,.76,1.41,-2.94,-2.18,stone);
  k.boxF(f,.31,17.955,.94,.16,-3.02,-2.09,dressed);
  panel(k,f,c-.36,c+.36,4.04,4.76,.085,dressed);
  panel(k,f,c-.24,c+.24,4.14,4.65,.099,dark);
}
function northExterior(k:Kit){
  const f=local(k,northBack,[0,-1],.56),lights:Light[]=[];
  // Five low dormers register on the near side of the stair break.
  northAtGrade(k,f);
  const stations=[2.54,6.18,9.82,13.46,17.10];
  for(const c of stations)lights.push({c,y:6.21,w:1.66,h:1.62,n:3});
  residenceWall(k,f,5.68,9.66,lights,.22);
  roofSlope(k,f,9.64,14.43,5.49);
  for(const c of stations){
    const bay=shifted(f,.045);
    const framed={...bay,o:k.at(bay,c-1.0,0,.57),len:2};
    residenceWall(k,framed,9.65,11.36,[{c:1,y:9.82,w:1.54,h:1.26,n:3}],.19);
    const frontBay=shifted(bay,.58);
    k.quad(k.at(frontBay,c-.98,11.33),k.at(frontBay,c+.98,11.33),k.at(bay,c+.98,11.9,-1.14),k.at(bay,c-.98,11.9,-1.14),slate,up);
    for(const t of [c-.97,c+.97])k.quad(k.at(frontBay,t,9.65),k.at(frontBay,t,11.33),k.at(bay,t,11.9,-1.14),k.at(bay,t,10.4,-1.14),dressed);

    k.boxF(frontBay,c-1.03,11.22,2.06,.14,-.21,.09,coping);
  }
}
function welchApproach(k:Kit){
  const f=local(k,hendNorth,[-1,0]),c=(713.89-hendNorth.a[1])/f.u.z;
  const landing=1.25;
  gardenBox(k,f,c-.92,.014,1.84,landing-.014,.017,1.76,dressed);
  for(let i=0;i<7;i++){
    const height=landing*(7-i)/8;
    gardenBox(k,f,c+.92+i*.34,.019,.34,height-.019,.15,1.78,dressed);
  }
  // Both vertical faces, terminal and cap return to the flight. The risers
  // descend parallel to the windows toward Henderson, clear of tree 1492.
  const stations=[[c-.92,1.89],[c+.90,1.89],[c+1.79,1.26],[c+2.08,1.26],[c+3.06,.66],[c+3.36,.66]];
  for(const [i,[t,y]] of stations.entries()){
    if(i===0 || i===stations.length-1)
      k.quad(k.at(f,t,.017,1.67),k.at(f,t,y,1.67),k.at(f,t,y,1.98),k.at(f,t,.017,1.98),stone);
    if(!i)continue;
    const [a,b]=stations[i-1];
    for(const d of [1.67,1.98])
      k.quad(k.at(f,a,.017,d),k.at(f,t,.017,d),k.at(f,t,y,d),k.at(f,a,b,d),stone);
    k.quad(k.at(f,a,b,1.635),k.at(f,t,y,1.635),k.at(f,t,y,2.015),k.at(f,a,b,2.015),coping,up);
    for(const d of [1.66,1.99])k.quad(k.at(f,a,b-.11,d),k.at(f,t,y-.11,d),k.at(f,t,y,d),k.at(f,a,b,d),dressed);
  }
  gardenBox(k,f,c-.99,.002,.24,1.78,-.036,1.674,stone);
  gardenBox(k,f,c-.93,1.81,1.84,.125,1.61,2.04,dressed);
  for(const z of [716.35,719.35]){
    const t=(z-hendNorth.a[1])/f.u.z;
    const b=shifted(f,.546),a={...b,o:k.at(b,t-.74,0),len:1.48};
    residenceWall(k,a,9.32,10.61,[{c:.74,y:9.49,h:.98,w:1.11,n:2}],.19);
    for(const x of [0,a.len])k.quad(k.at(a,x,9.32),k.at(a,x,10.61),k.at(a,x,10.61,-.85),k.at(a,x,9.32,-.85),dressed);
    k.boxF(a,-.11,10.57,1.70,.13,-1.02,.13,slate);
  }
  const left=c+1.18;
  k.boxF(f,left,2.88,f.len-left-.42,.104,-.02,.134,dressed);
  k.boxF(f,left-.067,.021,.066,9.14,.026,.105,copper);
  k.boxF(f,c-.635,3.19,1.27,.141,-.02,.15,dressed);
  for(const t of [c-.62,c+.52])k.boxF(f,t,1.19,.10,2.01,-.026,.15,dressed);
  k.boxF(f,c-.123,3.42,.246,.334,.021,.218,iron);
  panel(k,f,c-.079,c+.079,3.47,3.72,.231,glass);
  // The Welch photo shows an ochre panelled door below a projecting upper bay.
  panel(k,f,c-.45,c+.45,1.29,2.95,.052,'paint:#a5793f');
  for(const side of [-1,1])for(const y of [1.42,1.96,2.48])
    panel(k,f,c+side*.214-.151,c+side*.214+.151,y,y+.38,.062,'paint:#8e642f');
  const bay=shifted(f,.73);
  const frontFrame={...bay,o:k.at(bay,c-.82,0,0),len:1.64};
  residenceWall(k,frontFrame,4.21,9.07,[4.64,7.55].map(y=>({c:.82,y,w:1.35,h:1.36,n:2})),.22);
  for(const side of [-1,1]){
    const a=c+side*.82,b=c+side*1.14;
    const l=k.at(bay,a,0),q=k.at(f,b,0);
    const cheek=k.edge(l.x,l.z,q.x,q.z,[-1,side]);
    residenceWall(k,cheek,4.21,9.07,[4.64,7.55].map(y=>({c:cheek.len*.5,y,w:.52,h:1.36,n:1})),.11);
  }
  for(const [y,w,proj] of [[4.05,2.11,.655],[4.21,2.36,.79],[9.02,2.42,.82]]){
    k.boxF(f,c-w/2,y,w,.16,-.04,proj,dressed);
  }
  k.boxF(f,c-.51,3.91,1.02,.146,-.03,.49,dark);
  panel(k,f,c-.208,c+.208,3.81,4.15,.685,copper);
  k.face([[c-.14,4.12],[c+.14,4.12],[c+.11,3.93],[c,3.85],[c-.11,3.93]].map(([u,y])=>k.at(f,u,y,.697)),coping,f.n);
}

function passageDressings(k:Kit){
  // Continue the arch soffit between the dressed rings without changing
  // the shared passage floor, door clearance or collision.
  const arc=tudor(724.895,2.34,.045,2.96,.57);
  for(let i=2;i<arc.length-1;i++){
    const point=(x:number,j:number)=>new Vector3(x,arc[j][1],arc[j][0]);
    k.quad(point(967.24,i),point(967.24,i+1),point(967.93,i+1),point(967.93,i),dressed,up.clone().negate());
  }
  // Two views locate different faces of the inner opening: stone toward the
  // quad, brick spandrels and pale voussoirs toward the passage.
  for(const inside of [false,true]){
    const x=inside?968.04:967.12,f=k.edge(x,721.40,x,728.39,inside?[1,0]:[-1,0]);
    const c=724.895-721.40,inner=tudor(c,2.34,.045,2.96,.57),outer=tudor(c,2.76,.045,2.96,.80);
    for(let i=1;i<inner.length;i++){
      const j=(i+1)%inner.length;
      k.quad(k.at(f,...inner[i],.04),k.at(f,...inner[j],.04),k.at(f,...outer[j],.04),k.at(f,...outer[i],.04),dressed,f.n);
      if(i>=2 && j!==0){
        k.quad(k.at(f,...outer[i]),k.at(f,...outer[j]),k.at(f,outer[j][0],4.12),k.at(f,outer[i][0],4.12),inside?'brick:#795d50,#82786b':stone,f.n);
      }
      if(i>=2 && j!==0)k.quad(k.at(f,...inner[i],.04),k.at(f,...inner[j],.04),k.at(f,...inner[j],-.13),k.at(f,...inner[i],-.13),buff);
    }
    if(!inside){
      k.boxF(f,c-1.59,3.90,3.18,.12,-.035,.14,coping);
      panel(k,f,c-.34,c+.34,4.14,4.69,.04,dressed);
      panel(k,f,c-.21,c+.21,4.22,4.58,.067,dark);
      k.face([[c-.14,4.54],[c+.14,4.54],[c+.121,4.32],[c,4.233],[c-.121,4.32]].map(([t,y])=>k.at(f,t,y,.082)),coping,f.n);
      for(const s of [-1,1]){
        k.boxF(f,c+s*1.335-.095,.023,.19,3.836,-.012,.135,dressed);
        k.boxF(f,c+s*1.375-.152,2.82,.304,.201,.03,.213,coping);
      }
    }
  }
}
function ashleyWindow(k:Kit){
  const f=local(k,cosgraveWestEntry,[0,1]),c=f.len*.50,y=3.72;
  const bronze='paint:#453c34',offset=.25;
  // Hammered-metal outline and open tail against the lower sash.
  const body:V2[]=[[-.14,.13],[-.25,.31],[-.14,.28],[-.03,.21],[.08,.24],[.12,.45],[.20,.53],[.21,.61],[.25,.56],[.28,.58],[.28,.51],[.35,.47],[.27,.45],[.24,.31],[.22,.20],[.14,.09],[-.02,.06]];
  k.face(body.map(([t,h])=>k.at(f,c+t,y+h,offset)),bronze,f.n);
  for(const [t,h] of [[-.03,.17],[.058,.18],[.08,.259]]){
    k.face([[t-.065,h],[t+.052,h+.085],[t+.032,h-.05]].map(([u,v])=>k.at(f,c+u,y+v,.263)),
      t<0?'paint:#a1532c':'paint:#246b69',f.n);
  }
  // Separate comb, eye, loose tail loops and slatted bronze support.
  for(let i=0;i<3;i++){
    const u=c+.16+i*.039;
    k.face([k.at(f,u,y+.545,.272),k.at(f,u+.022,y+.655,.272),k.at(f,u+.063,y+.535,.272)],bronze,f.n);
  }
  panel(k,f,c+.249,c+.268,y+.512,y+.529,.278,pale);
  for(let i=0;i<5;i++)k.boxF(f,c-.19+.103*i,y-.036,.042,.071,.318,.364,'paint:#756050');
  for(let plume=0;plume<5;plume++){
    let prev=k.at(f,c-.06,y+.18,offset);
    for(let i=1;i<=12;i++){
      const a=i*Math.PI*1.64/12;
      const p=k.at(f,c-.22+(.165+plume*.018)*Math.cos(a),y+.33+(.183+plume*.035)*Math.sin(a),offset+.009*plume);
      k.quad(prev,p,p.clone().addScaledVector(up,.017),prev.clone().addScaledVector(up,.017),bronze,f.n);prev=p;
    }
  }
  k.boxF(f,c-.22,y-.05,.54,.09,.16,.34,dark);
  for(const t of [c-.045,c+.07])k.boxF(f,t,y,.027,.12,offset-.01,offset+.02,bronze);
}

const northLow=run('Seager north recessed base and stair bay',[903.56,693.36],[925.11,693.22],2);
const northCentral=run('Cosgrave buttressed north lights',[927.26,693.21],[946.21,693.09],2);
const eastLow=run('Hoskin east paired foundation grilles',[996.48,765.27],[996.54,772.69],1);
const chapelLawn=run('Chapel lawn transept and pointed lights',[918.77,789.95],[918.83,773.80],2);

// Brown's snow view separates the low row of dormers from the taller
// buttressed bays also visible edge-on in the field photograph.
function northAtGrade(k:Kit,f:Frame) {
  const span=(a:number,b:number,depth=0)=>({...f,o:k.at(f,a,0,depth),len:b-a});
  const lower:Light[]=[];
  for(const c of [2.54,6.18,9.82,17.10,20.74]){
    lower.push({c,y:1.70,h:1.68,w:1.81,n:3});
  }
  residenceWall(k,span(0,21.96),.016,5.68,lower);
  k.boxF(f,0,.021,21.96,1.16,-.085,.044,'ashlar:#867c6e');
  k.boxF(f,0,1.15,21.96,.15,-.04,.143,coping);
  // Shallow projecting stair stack. Fence and snow interrupt the foot.
  const t=13.46,bay=span(t-1.64,t+1.64,.82);
  residenceWall(k,bay,.013,8.57,[{c:1.64,y:3.64,w:1.72,h:3.34,n:3}],.28);
  for(const j of [0,bay.len]){
    k.quad(k.at(bay,j,.013),k.at(bay,j,8.56),k.at(bay,j,8.56,-.86),k.at(bay,j,.013,-.86),stone);
    k.boxF(bay,j-.109,.025,.218,8.52,-.077,.16,dressed);
  }
  k.boxF(bay,-.18,8.50,bay.len+.36,.21,-.91,.22,coping);
  gable(k,bay,1.64,3.55,8.71,9.42,1.23);
  const cap=span(21.96,22.0);
  panel(k,cap,0,cap.len,.018,5.68,0,stone);
  for(const [i,c] of [23.7,27.1,30.55,34.01,37.48,40.95].entries()){
    // Truncate the lower sequence before the distant foreshortened break.
    const offset=1.70,b=span(c-offset,c+offset,.48);
    residenceWall(k,b,.017,12.27,[{c:offset,w:1.74,y:1.34,h:1.92,n:3},
      {c:offset,w:1.69,y:5.19,h:1.82,n:3},{c:offset,w:1.65,y:9.18,h:1.79,n:3}],.26);
    for(const j of [0,3.40]){
      k.quad(k.at(b,j,.017),k.at(b,j,12.27),k.at(b,j,12.27,-.54),k.at(b,j,.017,-.54),stone);
    }
    if(!i)k.boxF(b,-.165,.011,.31,12.36,-.53,.28,stone);
    k.boxF(b,3.236,.013,.355,12.42,-.605,.32,stone);
    k.boxF(b,3.177,12.36,.465,.17,-.63,.37,coping);
    k.boxF(b,.01,12.18,3.38,.13,-.05,.118,dressed);
    gable(k,b,offset,3.40,12.29,13.66,2.36);
  }
  for(const [u,z] of [[0,-.71],[42.65,-.51]]){
    k.quad(k.at(f,u,.015),k.at(f,u,9.66),k.at(f,u,9.66,z),k.at(f,u,.015,z),stone);
  }
}

// Rumi's sign obscures the ground line. The two short grilles, paired
// transomed lights and battered corner piers are the registration controls.
function hoskinEnd(k:Kit) {
  const f=local(k,eastLow,[1,0],.47);
  const lights:Light[]=[];
  for(const c of [2.17,4.71])for(const [y,h] of [[.21,.85],[2.44,2.06],[6.12,1.61]]){
    lights.push({c,y,h,w:1.04,n:2});
    if(y<1) for(let i=1;i<6;i++)panel(k,f,c-.5,c+.5,y+i*.137,y+i*.137+.018,-.179,dressed);
  }
  residenceWall(k,f,.012,7.98,lights,.235);
  for(const t of [.38,6.22]){
    const p=k.at(f,t,0,.02);
    k.ngon(p.x,p.z,.54,.01,5.53,stone,8,coping);
    k.ngon(p.x,p.z,.45,5.53,8.03,stone,8,coping);
    k.ngon(p.x,p.z,.565,5.46,5.63,dark,8,coping);
  }
  for(const j of [0,f.len])k.quad(k.at(f,j,.012),k.at(f,j,7.98),k.at(f,j,7.98,-.55),k.at(f,j,.012,-.55),stone);
  k.boxF(f,.01,5.46,f.len-.02,.13,-.04,.125,dark);
  // The small light rectangular plaque below the transoms has no legible copy.
  k.boxF(f,3.39,1.82,.392,.51,.012,.096,dressed);
  for(const y of [1.98,2.08,2.18])panel(k,f,3.45,3.71,y,y+.018,.106,dark);
  k.boxF(f,-.01,7.93,f.len+.02,.115,-.55,.08,stone);
  k.boxF(f,-.04,.015,f.len+.07,.098,-.07,.145,dressed);
  const b=local(k,bays[6]);
  k.quad(k.at(f,f.len,.01),k.at(f,f.len,7.99),k.at(b,b.len-.033,7.99),k.at(b,b.len-.033,.01),stone);
  // The porch photo shows an additional side light and low sash near the corner.
  const a=k.at(b,3.52,0,.09),p=k.at(b,3.52,0,1.42);
  const face=k.edge(a.x,a.z,p.x,p.z,[1,0]);
  mullions(k,face,.66,.76,1.22,1.58,2);
}

// Sandberg 2002, seen from the east lawn. The scaffold limits the last light.
function chapelLawnSide(k:Kit) {
  const side=k.edge(921.22,789.94,921.18,784.52,[1,0]);
  const transept=shifted(side,.44);
  const wall=local(k,run('lawn',[918.92,784.53],[918.83,773.80],1),[1,0],.46);
  const near=local(k,run('apse cheek',[918.85,799.22],[918.77,789.95],1),[1,0],.46);
  for(const b of [near,transept,wall]){
    const count=b===transept?1:b===near?2:3;
    const top=b===transept?13.85:12.48;
    panel(k,b,0,b.len,.012,top,0,stone);
    for(const y of b===transept?[top-.28]:[.46,2.98,top-.28])k.boxF(b,-.041,y,b.len+.082,.155,-.074,.147,dressed);
    for(let j=0;j<count;j++){
      const w=b===transept?2.95:2.34,t=(j+.5)*b.len/count-w/2;
      const y=b===transept?5.33:4.08,h=b===transept?6.75:6.84;
      k.window(b,t,y,w,h,{shape:'pointed',surround:dressed,sw:.15,proj:.27,
        glass:'glass:#283334',sill:coping,panes:[3,3],frame:coping});
      for(const s of [-1,1]){
        const u=t+w/2+s*w*.32,mid=t+w/2;
        k.quad(k.at(b,u,y+h-w*.53,.158),k.at(b,mid,y+h-.59,.158),
          k.at(b,mid,y+h-.46,.158),k.at(b,u,y+h-w*.53+.13,.158),coping,b.n);
      }
      for(let light=0;light<3;light++){
        const mid=t+(light+.5)*w/3;
        const crown=y+h-(light===1?.455:1.247);
        for(const s of [-1,1]){
          const u=mid+s*w*.131;
          k.quad(k.at(b,u,crown-.56,.17),k.at(b,mid,crown-.07,.17),k.at(b,mid,crown+.036,.17),k.at(b,u,crown-.434,.17),dressed,b.n);
        }
        for(let j=1;j<3;j++){
          const u=t+(light+j/3)*w/3;
          panel(k,b,u-.013,u+.013,y+.028,crown-.44,.128,iron);
        }
      }
      if(j>0)k.boxF(b,j*b.len/count-.156,.023,.313,top-.34,-.03,.235,stone);
    }
    if(b!==transept){
      roofSlope(k,b,top,16.46,4.79);
    } else {
      gable(k,b,b.len/2,b.len,top,15.32,3.96);
      const c=b.len/2;
      // The lower belt stops at the jambs.
      recessedDoor(k,b,c,1.9,.12,3.66,'paint:#533a29');
      panel(k,b,c-.80,c+.80,1.89,3.05,.061,glass);
      for(const u of [c-.50,c,c+.50])k.boxF(b,u-.041,1.87,.082,1.19,.041,.124,dressed);
      k.boxF(b,c-.83,1.82,1.66,.10,.039,.134,coping);
      for(const s of [-1,1]){
        k.boxF(b,c+s*1.60-.24,.015,.48,4.33,-.021,.50,stone);
        k.boxF(b,c+s*1.60-.31,.029,.62,.48,-.04,.63,dressed);
      }
      k.boxF(b,c-2.01,4.21,4.02,.24,-.047,.63,dressed);
    }
  }
  for(const [a,b] of [[near,transept],[transept,wall]]) {
    const p=k.at(a,a.len,0),q=k.at(b,0,0),face=k.edge(p.x,p.z,q.x,q.z,[0,b===wall?-1:1]);
    panel(k,face,-.018,face.len+.018,.012,13.87,.05,stone);
    for(const t of [0,face.len])k.boxF(face,t-.215,.018,.43,13.63,-.24,.218,stone);
    k.boxF(face,0,.33,face.len,.24,-.04,.242,dressed);
    k.boxF(face,0,12.26,face.len,.16,-.02,.13,dressed);
  }
}

// Free-standing stone and iron have a visible reverse in the gardens.
function gardenBox(k:Kit,f:Frame,t:number,y:number,w:number,h:number,back:number,front:number,material:string) {
  k.boxF(f,t,y,w,h,back,front,material);
  k.quad(k.at(f,t,y,back),k.at(f,t+w,y,back),k.at(f,t+w,y+h,back),k.at(f,t,y+h,back),material,f.n.clone().negate());
}

function hoskinGarden(k:Kit){
  // The lawn is flat in City. End the shallow wall on each side of the
  // mapped centre path and split the iron fence for the crossing walk.
  for(const side of [-1,1]){
    const front=k.edge(953.05+side*3.39,795.28,953.05+side*17.66,795.38,[0,1]);
    gardenBox(k,front,0,.012,front.len,.57,-.32,0,'ashlar:#a59883');
    gardenBox(k,front,-.027,.567,front.len+.055,.116,-.356,.052,coping);
    for(let i=1;i<4;i++)panel(k,front,.015,front.len-.016,i*.139,i*.139+.017,.011,dark);
    const rail=k.edge(953.19+side*3.48,781.56,953.04+side*3.50,794.94,[-side,0]);
    for(const [a,b] of [[0,3.83],[6.23,rail.len]]){
      for(const y of [.116,.493])gardenBox(k,rail,a,y,b-a,.043,-.037,.037,iron);
      const count=Math.ceil((b-a)/.188);
      for(let j=0;j<=count;j++){
        const t=a+(b-a)*j/count;
        gardenBox(k,rail,t-.014,.026,.028,j%8?.55:.66,-.016,.016,iron);
      }
    }
  }
  // The low east apron wall stops north of the landing. No ground or stair
  // cut against the level game walk. The rail / drop needs integration.
  const low=k.edge(993.01,775.92,993.06,781.49,[1,0]);
  gardenBox(k,low,0,.016,low.len,.64,-.25,.012,'concrete:#948e81');
  gardenBox(k,low,-.043,.65,low.len+.084,.103,-.30,.066,dressed);
  const run=k.edge(989.73,781.53,993.06,781.49,[0,1]);
  gardenBox(k,run,0,.017,run.len,.63,-.245,.013,'concrete:#948e81');
  gardenBox(k,run,-.04,.653,run.len+.08,.104,-.305,.062,dressed);
}

function northStairs(k:Kit){
  for(const r of [cosgraveWestEntry,cosgraveEastEntry]){
    const f=local(k,r),c=f.len*.5,east=r===cosgraveEastEntry;
    for(const [i,dir] of [-1,1].entries()){
      const depth=east?(i?1.07:1.82):(i?1.82:1.17);
      const cheek=shifted(f,depth+.04);
      const t=i?f.len:0;
      const inside=t-dir*.102;
      k.quad(k.at(f,inside,.018),k.at(cheek,inside,.018),k.at(cheek,inside,10.75),k.at(f,inside,10.75),stone,f.u.clone().multiplyScalar(-dir));
      k.boxF(cheek,inside-.125,.026,.25,10.55,-.156,.04,dressed);
      gardenBox(k,f,c+dir*1.211-.064,.726,.128,2.32,-.02,.291,dressed);
      gardenBox(k,f,c+dir*.081-.018,1.55,.036,.41,.092,.156,iron);
    }
    gardenBox(k,f,c-1.30,2.978,2.60,.174,-.02,.30,dressed);
    gardenBox(k,f,0,.02,f.len,.69,-.06,.218,stone);
    if(!east)continue;
    // Broad lower stair and two planted coping walls flank the upper flight.
    for(let i=0;i<4;i++){
      const w=4.76+i*.18;
      gardenBox(k,f,c-w/2,.011,w,.54-.135*i,2.25+i*.36,2.61+i*.36,dressed);
    }
    gardenBox(k,f,c-2.36,.019,4.72,.55,1.46,2.25,dressed);
    for(const dir of [-1,1]){
      const u=c+dir*2.63;
      gardenBox(k,f,u-.17,.002,.34,.78,2.16,3.72,stone);
      gardenBox(k,f,u-.218,.769,.436,.147,2.108,3.76,coping);
      const start=dir===1?u+.14:u-5.67;
      gardenBox(k,f,start,.014,5.53,.34,2.42,3.60,dark);
      gardenBox(k,f,start-.044,.348,5.62,.088,3.32,3.67,dressed);
    }
  }
}

function courtPlanting(k:Kit){
  // Low clusters only, using the survey for every canopy tree.
  const shrub=(x:number,z:number,y:number,r:number,h:number)=>{
    k.ngon(x,z,r*.86,y,y+h*.48,'paint:#394d30',7);
    polygonBand(k,x,z,y+h*.43,r*.88,y+h*.79,r*.73,'paint:#465b35');
    k.cone(x,z,r*.76,y+h*.77,y+h,'paint:#54633b',8);
  };
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){
      shrub(953.12+side*(3.69+i*.734),706.97,.354,.461,.45+(i%3)*.099);
    }
    for(let i=0;i<16;i++){
      const x=953.04+side*(4.24+i*.84);
      shrub(x,794.51,.036,.52,.95+(i%3)*.096);
      // Two rows are visible along the outer toe in both approach photos.
      const z=795.78+Math.sin(i*2.9)*.094;
      k.ngon(x,z,.33,.017,.201,'paint:#485d32',6,'paint:#697344');
      const sx=x+side*.389;
      k.ngon(sx,z+.13,.217,.015,.188,'paint:#485d32',5,'paint:#697344');
      if(i%3!==0) k.ngon(x-.034,z,.164,.19,.248,i%2?'paint:#8f3830':'paint:#b89848',6,i%2?'paint:#ad4737':'paint:#cbb55a');
    }
  }
  shrub(966.60,722.97,.018,.37,.79);
  for(const [x,z,r] of [[922.47,788.62,.64],[922.51,789.48,.65],[922.38,790.41,.58],[922.42,791.32,.56]])shrub(x,z,.018,r,1.03);
  shrub(991.73,776.43,.012,.768,1.58);
  shrub(993.66,775.52,.015,.52,.84);
}

const model: BuildingModel = {
  name:'Trinity College', overlay:true,
  facades:[gate,cheekW,cheekE,...bays,...quadFaces,...chapelRanges,outerTower,outerNorth,outerSouth,northEnd,northBack,passLine,northLow,northCentral,eastLow,chapelLawn],
  views:[
    {"label": "hoskin-2021", "cam": [952.7159, 1.5585, 828.4057], "look": [952.9105, 5.9654, 808.8983], "fov": 64.0322, "imageSize": [960, 640], "ref": "../map-pipeline/reference/photos/trinity-college/hoskin-2021.jpg"},
    {"label": "southeast-2023", "cam": [976.3644, 1.6003, 801.6058], "look": [966.064, 7.1459, 785.3839], "fov": 68.9034, "imageSize": [960, 720], "ref": "../map-pipeline/reference/photos/trinity-college/southeast-2023.jpg"},
    {"label": "southwest-2025", "cam": [927.5721, 1.2137, 800.2974], "look": [942.4981, 5.0016, 787.5355], "fov": 71.9856, "imageSize": [960, 723], "ref": "../map-pipeline/reference/photos/trinity-college/southwest-2025.jpg"},
    {"label": "quad-south-2016", "cam": [948.9487, 2.0499, 716.2408], "look": [949.7448, 6.3578, 735.7551], "fov": 57.0945, "imageSize": [960, 720], "ref": "../map-pipeline/reference/photos/trinity-college/quad-south-2016.jpg"},
    {"label": "strachan-winter", "cam": [961.7582, 1.788, 727.6225], "look": [941.7594, 2.0072, 727.6414], "fov": 59.2743, "imageSize": [960, 720], "ref": "../map-pipeline/reference/photos/trinity-college/strachan-winter.jpg"},
    {"label": "henderson-winter", "cam": [938.2908, 1.6095, 721.7226], "look": [958.2245, 3.0154, 722.5426], "fov": 62.5109, "imageSize": [960, 720], "ref": "../map-pipeline/reference/photos/trinity-college/henderson-winter.jpg"},
    {"label": "portal-2021", "cam": [953.0953, 1.5715, 815.8008], "look": [953.1586, 6.428, 796.3995], "fov": 26.4004, "imageSize": [960, 1566], "ref": "../map-pipeline/reference/photos/trinity-college/portal-2021.jpg"},
    {"label": "east-bay-2016 · Hoskin secondary porch", "cam": [969.92, 3, 813.66], "look": [972.9, 4.76, 793.96], "fov": 59.08, "imageSize": [960, 581], "ref": "../map-pipeline/reference/photos/trinity-college/east-bay-2016.jpg"},
    {"label": "east-door-2008 · Hoskin porch from the southeast", "cam": [999.63, 1.67, 793.66], "look": [986.94, 5.18, 778.61], "fov": 56.64, "imageSize": [960, 720], "ref": "../map-pipeline/reference/photos/trinity-college/east-door-2008.jpg"},
    {"label": "DSCF8441 · Cosgrave House from the south path", "cam": [955.66, 1.65, 741.12], "look": [955.56, 4.67, 705], "fov": 76.05, "imageSize": [960, 720], "ref": "../map-pipeline/reference/photos/trinity-college/returns/cosgrave-2016.jpg"},
    {"label": "Chapel and Hoskin west range (Sergei Mutovkin, 2001)", "cam": [908.36, 3.84, 865.58], "look": [915.41, 5.23, 836.45], "fov": 37.31, "imageSize": [960, 720], "ref": "../map-pipeline/reference/photos/trinity-college/returns/chapel-hoskin-2001.jpg"},
    {"label": "Hałas · Henderson exterior and east wings", "cam": [1029, 1.59, 720.2], "look": [981, 6.29, 714.1], "fov": 53, "imageSize": [1024, 768], "ref": "https://live.staticflickr.com/1350/1057011308_adaabaa427_b.jpg"},
    {"label": "Doublespace · north dormers from Lawson", "cam": [952.18, 1.64, 677.21], "look": [911, 5.87, 675.09], "fov": 73.8, "imageSize": [960, 425], "ref": "https://www.metalocus.es/sites/default/files/styles/mopis_fullslider_desktop/public/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_06_p.jpg"},
    {"label": "Hałas · north field tangent", "cam": [915.4, 1.64, 686.4], "look": [953.5, 4.05, 681.23], "fov": 48.6, "imageSize": [960, 720], "ref": "https://live.staticflickr.com/3133/3237513395_5412f8de6d_b.jpg"},
    {"label": "TrinityStudentArchivist · passage toward Strachan", "cam": [971.47, 1.47, 724.91], "look": [967, 2.03, 724.91], "fov": 56.2, "imageSize": [720, 768], "ref": "https://upload.wikimedia.org/wikipedia/commons/a/a6/Trinity_College%2C_Toronto%2C_in_Winter.jpg"},
    {"label": "Hałas · Welch stair cheek and oriel", "cam": [959.84, 1.59, 716.49], "look": [968, 5.15, 717.72], "fov": 53.8, "imageSize": [576, 768], "ref": "https://live.staticflickr.com/111/259833444_bb3eb308b3_b.jpg"},
    {"label": "Hałas · Henderson courtyard arch", "cam": [960.2, 1.58, 724.04], "look": [967.8, 2.8, 724.89], "fov": 63, "imageSize": [576, 768], "ref": "https://live.staticflickr.com/92/259832962_6578c69544_b.jpg"},
    {"label": "Hałas · north court entrance", "cam": [952.12, 1.6, 733.04], "look": [952.71, -4.1, 704], "fov": 43.2, "imageSize": [960, 720], "ref": "https://live.staticflickr.com/3259/3238355682_971a60d1cf_b.jpg"},
    {"label": "Arban · whole north–south court axis", "cam": [948.3, 1.7, 706.8], "look": [951.6, 4.8, 758], "fov": 76, "imageSize": [960, 402], "ref": "https://images.squarespace-cdn.com/content/v1/58811ba703596e4e5107e3a4/1529635474059-XFM6KSJY9UNHD32MGE8G/gh3-trinity-college-3.jpg"},
    {"label": "Hałas · Ashley Gate rooster and divided sash", "cam": [926.92, 2.25, 709.35], "look": [926.95, 4.22, 703.85], "fov": 18, "imageSize": [568, 768], "ref": "https://live.staticflickr.com/3257/3238359852_9bc31fe364_b.jpg"},
    {"label": "Brown 2019 - north field west to east", "ref": "https://commons.wikimedia.org/wiki/File:Trinity_College_North_Wing_in_Winter.jpg", "cam": [895.42, 1.63, 683.51], "look": [928.42, 9.42, 690.1], "fov": 68.4, "imageSize": [960, 541]},
    {"label": "Rumi 2026 - above Taddle Creek sign", "ref": "https://commons.wikimedia.org/wiki/File:Chapel_of_Trinity_College,_Toronto1.jpg", "cam": [1009.24, 1.57, 769.82], "look": [997.02, 3.99, 770.88], "fov": 55, "imageSize": [960, 640]},
    {"label": "Sandberg 2002 - lawn elevation", "ref": "https://commons.wikimedia.org/wiki/File:Trinity_College_Chapel_Exterior.jpg", "cam": [940.6, 1.44, 795.34], "look": [919.41, 6.51, 780.3], "fov": 68.5, "imageSize": [960, 643]},
    {"label": "North two flights and planter cheeks", "ref": "builder-review/findings.md", "cam": [955.12, 1.52, 724.25], "look": [953.16, 3.83, 704], "fov": 52.9, "imageSize": [960, 718]},
    {"label": "Welch return beneath the oriel", "ref": "https://live.staticflickr.com/111/259833444_bb3eb308b3_b.jpg", "cam": [963.8, 1.57, 717.21], "look": [968.07, 3.55, 715.03], "fov": 73, "imageSize": [727, 960]},
    {"label": "Henderson vault looking out to the hall", "ref": "https://upload.wikimedia.org/wikipedia/commons/a/a6/Trinity_College%2C_Toronto%2C_in_Winter.jpg", "cam": [969.94, 1.23, 725.32], "look": [967.42, 2.45, 724.85], "fov": 91, "imageSize": [880, 938]},
    {"label": "Hoskin stair and hinge detail", "ref": "../map-pipeline/reference/photos/trinity-college/portal-2021.jpg", "cam": [953.22, 1.42, 789.7], "look": [953.24, 3.84, 778.05], "fov": 48, "imageSize": [820, 960]},
    {"label": "East porch soffit from lawn", "ref": "../map-pipeline/reference/photos/trinity-college/east-door-2008.jpg", "cam": [993.12, 1.26, 780.29], "look": [988.23, 3.75, 774.0], "fov": 54, "imageSize": [960, 730]},
    {"label": "North dormer and low-light detail", "ref": "https://commons.wikimedia.org/wiki/File:Trinity_College_North_Wing_in_Winter.jpg", "cam": [900.9, 1.48, 683.63], "look": [914.87, 4.05, 692.62], "fov": 62, "imageSize": [960, 530]}
  ],
  build(k) { hoskin(k); southCourt(k); hallCourt(k); hendersonCourt(k); cosgraveCourt(k); chapelSouth(k); eastResidence(k); northExterior(k); welchApproach(k); passageDressings(k); ashleyWindow(k);
    hoskinEnd(k); chapelLawnSide(k); northStairs(k); hoskinGarden(k);
    courtPlanting(k);
  }
};
export default model;
