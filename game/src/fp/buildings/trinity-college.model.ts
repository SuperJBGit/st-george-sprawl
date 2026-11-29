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
    k.boxF(f,c-3.23,.02,6.46,(7-i)*.143,d,d+.365,dressed);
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
    k.boxF(f,0,.56,f.len,.22,-.02,.135,dressed);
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
      pointedPair(k,f,c,12.72,1.61,1.16);
      // The lower western pavilion sits behind the street trees in these photos.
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
        panel(k,f,t-1.35,t+1.35,.12,parapet,.09,'paint:#473b2e');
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
    panel(k,f,0,f.len,.06,10.76,0,stone);
    k.boxF(f,.02,9.77,f.len-.04,.18,-.08,.15,coping);
    mullions(k,f,c,f.len-.46,3.13,5.79,4,4);
    panel(k,f,c-1.27,c+1.27,.73,3.09,.048,dressed);
    for(const at of [c-.67,c+.67]) {
      panel(k,f,at-.55,at+.55,.79,3.00,.065,'paint:#524332');
      panel(k,f,at-.36,at+.36,1.19,2.78,.082,glass);
    }
    for(const at of [.06,f.len-.24]) k.boxF(f,at,.08,.18,9.70,-.025,.13,dressed);
    for(let step=0;step<4;step++) {
      const a=c-1.40-step*.14,w=2*(c-a);
      k.boxF(f,a,0,w,.74-step*.17,.07+step*.35,.42+step*.35,dressed);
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
    panel(k,b,0,b.len,.04,9.32,0,stone);roofSlope(k,b,9.32,12.87,5.20);
    // The two flanks have different entrances. Each station is measured along z.
    const groups=r===hendNorth?[[709.5,2],[713.89,2],[716.35,1],[719.35,2]]:[[729.77,1],[732.76,1],[735.91,3],[739.42,2]];
    for(const [z,lights] of groups){
      const t=(z-r.a[1])/b.u.z;
      if(z===729.77||z===713.89)recessedDoor(k,b,t,1.04,z===729.77?.36:1.26,z===729.77?2.25:3.21,'paint:#775632');
      else mullions(k,b,t,lights===3?1.73:1.09,1.18,1.44,lights);
      for(const y of [4.63,7.53])mullions(k,b,t,lights===3?1.77:1.17,y,1.41,lights);
    }
  }
}

const model: BuildingModel = {
  name:'Trinity College', overlay:true,
  facades:[gate,cheekW,cheekE,...bays,...quadFaces,...chapelRanges],
  views:[
    {label:'hoskin-2021', cam:[952.7159, 1.5585, 828.4057], look:[952.9105, 5.9654, 808.8983], fov:64.0322, imageSize:[960,640], ref:'../map-pipeline/reference/photos/trinity-college/hoskin-2021.jpg'},
    {label:'southeast-2023', cam:[976.3644, 1.6003, 801.6058], look:[966.064, 7.1459, 785.3839], fov:68.9034, imageSize:[960,720], ref:'../map-pipeline/reference/photos/trinity-college/southeast-2023.jpg'},
    {label:'southwest-2025', cam:[927.5721, 1.2137, 800.2974], look:[942.4981, 5.0016, 787.5355], fov:71.9856, imageSize:[960,723], ref:'../map-pipeline/reference/photos/trinity-college/southwest-2025.jpg'},
    {label:'quad-south-2016', cam:[948.9487, 2.0499, 716.2408], look:[949.7448, 6.3578, 735.7551], fov:57.0945, imageSize:[960, 720], ref:'../map-pipeline/reference/photos/trinity-college/quad-south-2016.jpg'},
    {label:'strachan-winter', cam:[961.7582, 1.788, 727.6225], look:[941.7594, 2.0072, 727.6414], fov:59.2743, imageSize:[960, 720], ref:'../map-pipeline/reference/photos/trinity-college/strachan-winter.jpg'},
    {label:'henderson-winter', cam:[938.2908, 1.6095, 721.7226], look:[958.2245, 3.0154, 722.5426], fov:62.5109, imageSize:[960, 720], ref:'../map-pipeline/reference/photos/trinity-college/henderson-winter.jpg'},
    {label:'portal-2021', cam:[953.0953,1.5715,815.8008], look:[953.1586,6.4280,796.3995], fov:26.4004, imageSize:[960,1566], ref:'../map-pipeline/reference/photos/trinity-college/portal-2021.jpg'},
    {label:'east-bay-2016 · Hoskin secondary porch', cam:[969.92,3,813.66], look:[972.90,4.76,793.96], fov:59.08, imageSize:[960,581], ref:'../map-pipeline/reference/photos/trinity-college/east-bay-2016.jpg'},
    {label:'east-door-2008 · Hoskin porch from the southeast', cam:[999.63,1.67,793.66], look:[986.94,5.18,778.61], fov:56.64, imageSize:[960,720], ref:'../map-pipeline/reference/photos/trinity-college/east-door-2008.jpg'},
    {label:'DSCF8441 · Cosgrave House from the south path', cam:[955.66,1.65,741.12], look:[955.56,4.67,705.00], fov:76.05, imageSize:[960,720], ref:'../map-pipeline/reference/photos/trinity-college/returns/cosgrave-2016.jpg'},
    {label:'Chapel and Hoskin west range (Sergei Mutovkin, 2001)', cam:[908.36,3.84,865.58], look:[915.41,5.23,836.45], fov:37.31, imageSize:[960,720], ref:'../map-pipeline/reference/photos/trinity-college/returns/chapel-hoskin-2001.jpg'}
  ],
  build(k) { hoskin(k); southCourt(k); hallCourt(k); hendersonCourt(k); cosgraveCourt(k); chapelSouth(k); }
};
export default model;
