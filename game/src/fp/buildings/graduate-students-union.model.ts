import {Vector3} from 'three';
import type {Kit,Frame,V2} from '../kit/kit';
import type {BuildingModel,ModelCtx,View} from '../kit/models';
import {facadeInscription} from '../kit/facadeInscription';

const brick='longBrick:#a16c5e,#a18c79', quoin='longBrick:#a77465,#9d8072';
const white='paint:#e9e4d8', sill='ashlar:#cfc2ac';
const slate='slate:#454c52', coping='paint:#4b5051', dark='paint:#282c2b';
const glass='glass:#425254', wood='paint:#847465', up=new Vector3(0,1,0);
type Rect=[number,number,number,number];
const rect=([a,y,b,h]:Rect):V2[]=>[[a,y],[b,y],[b,h],[a,h]];
function patch(k:Kit,f:Frame,p:V2[],d:number,mat:string,holes:V2[][]=[]){
  const pts=(v:V2[])=>v.map(([t,y])=>k.at(f,t,y,d));
  k.face(pts(p),mat,f.n,holes.map(pts));
}
function surface(k:Kit,f:Frame,r:Rect,d:number,mat:string){
  patch(k,f,rect(r),d,mat);
}
function box(k:Kit,f:Frame,r:Rect,back:number,front:number,mat:string){
  k.boxF(f,r[0],r[1],r[2]-r[0],r[3]-r[1],back,front,mat);
}
function reveal(k:Kit,f:Frame,r:Rect,front:number,back:number,mat:string){
  const loop=rect(r);
  for(let i=0;i<4;i++){
    const p=loop[i],q=loop[(i+1)%4];
    k.quad(k.at(f,...p,front),k.at(f,...q,front),k.at(f,...q,back),k.at(f,...p,back),mat,
      f.u.clone().multiplyScalar(p[1]-q[1]).addScaledVector(up,q[0]-p[0]));
  }
}
function window(k:Kit,f:Frame,r:Rect,front:number,depth:number,cols:number,rows:number,trim=white,pane=glass){
  const [a,y,b,h]=r,back=front-depth;
  reveal(k,f,r,front,back,trim);
  surface(k,f,r,back-.013,pane===glass?'paint:#42504e':'paint:#403d35');
  surface(k,f,r,back,'clearGlass:#9aa5a3');
  for(let i=0;i<=cols;i++){
    const x=a+i*(b-a)/cols,w=(i===0||i===cols)?.070:.035;
    surface(k,f,[Math.max(a,x-w/2),y,Math.min(b,x+w/2),h],back+.032,trim);
  }
  for(let i=0;i<=rows;i++){
    const z=y+(h-y)*i/rows;
    surface(k,f,[a,Math.max(y,z-.019),b,Math.min(h,z+.019)],back+.043,trim);
  }
}
function prismAt(k:Kit,f:Frame,points:V2[],bottom:number,top:number,mat:string,lid=mat){
  const poly=points.map(([t,d]):V2=>{const p=k.at(f,t,0,d);return [p.x,p.z];});
  k.prism(poly,bottom,top,mat,lid);
  k.face(poly.map(([x,z])=>new Vector3(x,bottom,z)),mat,up.clone().negate());
}
const bayBase=1.758,bayHead=3.905,oriels=[2.562,6.732], half=1.385, doorCentre=10.60;
function oriel(k:Kit,f:Frame,c:number){
  // The glazed front and both chamfered sides have separate casing, muntins and reveals.
  const outline:V2[]=[[c-half,.028],[c-.57,.53],[c+.57,.53],[c+half,.028]];
  const flange=(grow:number):V2[]=>outline.map(([t,d])=>[t+Math.sign(t-c)*grow,d+(d>.05?grow:0)]);
  prismAt(k,f,flange(.065),bayBase-.13,bayBase,white);
  prismAt(k,f,flange(.035),bayHead,bayHead+.12,white);
  const top:V2[]=[[c-half+.12,.018],[c-.51,.36],[c+.51,.36],[c+half-.12,.018]];
  k.face(top.map(([x,d])=>k.at(f,x,bayHead+.25,d)),slate,up);
  for(let j=1;j<4;j++){
    const [l,dl]=outline[j-1],[r,dr]=outline[j];
    const p=k.at(f,l,0,dl),q=k.at(f,r,0,dr);
    const side=k.edge(p.x,p.z,q.x,q.z,[f.n.x,f.n.z]);
    const light:Rect=[.068,bayBase+.085,side.len-.068,bayHead-.085];
    patch(k,side,rect([0,bayBase,side.len,bayHead]),0,white,[rect(light)]);
    window(k,side,light,0,.078,3,4);
    const a=flange(.075)[j-1],b=flange(.075)[j];
    k.quad(k.at(f,a[0],bayHead+.12,a[1]),k.at(f,b[0],bayHead+.12,b[1]),
      k.at(f,top[j][0],bayHead+.25,top[j][1]),k.at(f,top[j-1][0],bayHead+.25,top[j-1][1]),slate,up);
  }
  for(const t of [c-.73,c+.73]){
    box(k,f,[t-.10,bayBase-.27,t+.10,bayBase-.13],0,.31,white);
    box(k,f,[t-.075,bayBase-.36,t+.075,bayBase-.27],0,.18,sill);
  }
  // Alternating brick headers above the slightly arched opening.
  for(let i=0;i<15;i++){
    const a=(i+.045)/15,b=(i+.955)/15;
    const pt=(u:number,outer:boolean):V2=>[c+(2*u-1)*(half+(outer?.09:0)),bayHead+.18+.16*Math.sin(u*Math.PI)+(outer?.22:0)];
    patch(k,f,[pt(a,false),pt(b,false),pt(b,true),pt(a,true)],.036,i%3?quoin:brick);
  }
}
function doorway(k:Kit,f:Frame){
  const c=doorCentre;
  reveal(k,f,[c-.82,.23,c+.82,3.27],0,-.235,white);
  const doorCut:Rect[]=[[c-.375,1.18,c+.375,2.24],...[-1,1].map((side):Rect=>{
    const x=c+side*.663;return [x-.075,1.18,x+.075,2.29];
  })];
  patch(k,f,rect([c-.82,.23,c+.82,2.44]),-.171,dark,doorCut.map(rect));
  for(const side of [-1,1]){
    const x=c+side*.663;
    window(k,f,[x-.075,1.18,x+.075,2.29],-.171,.089,1,1,dark);
    const t=c+side*1.01;
    box(k,f,[t-.145,.14,t+.145,3.28],.014,.28,white);
    for(const [y,h,w,proj] of [[.12,.24,.19,.32],[3.24,3.35,.19,.33],[3.35,3.42,.22,.36]]){
      box(k,f,[t-w,y,t+w,h],.015,proj,white);
    }
  }
  window(k,f,[c-.375,1.18,c+.375,2.24],-.174,.049,3,3,dark,'glass:#5a544d');
  box(k,f,[c-.475,.76,c-.444,1.23],-.18,-.104,'metal:#947d59');
  window(k,f,[c-.81,2.46,c+.81,3.23],-.082,.096,6,2);
  box(k,f,[c-.84,3.23,c+.84,3.42],-.16,.16,white);
  // The painted door has a solid lower panel below its glazed upper leaf.
  const lower:Rect=[c-.425,.34,c+.425,1.09];
  patch(k,f,rect(lower),-.121,'paint:#363a39',[rect([c-.364,.40,c+.364,1.025])]);
  surface(k,f,[c-.364,.40,c+.364,1.025],-.145,'paint:#303431');
  for(const x of [c-.27,c+.27])box(k,f,[x-.025,2.46,x+.025,3.23],-.14,-.04,white);
  for(const [y,h,w,d] of [[3.42,3.62,1.23,.32],[3.62,3.71,1.28,.39],[3.71,3.81,1.34,.445]]){
    box(k,f,[c-w,y,c+w,h],.014,d,white);
  }
  const crown=(u:number)=>3.81+.43*(1-u*u);
  for(let i=0;i<28;i++){
    const a=-1+2*i/28,b=-1+2*(i+1)/28;
    const pt=(u:number,dy:number):V2=>[c+1.34*u,crown(u)+dy];
    patch(k,f,[[c+1.34*a,3.795],[c+1.34*b,3.795],pt(b,0),pt(a,0)],.253,white);
    const inner=(u:number,dy:number):V2=>[c+1.24*u,3.805+.32*(1-u*u)+dy];
    patch(k,f,[inner(a,-.022),inner(b,-.022),inner(b,.034),inner(a,.034)],.32,sill);
    k.quad(k.at(f,...inner(a,.034),.320),k.at(f,...inner(b,.034),.320),k.at(f,...pt(b,-.020),.405),k.at(f,...pt(a,-.020),.405),white,f.n);
    patch(k,f,[pt(a,-.026),pt(b,-.026),pt(b,.083),pt(a,.083)],.424,white);
    k.quad(k.at(f,...pt(a,.083),.442),k.at(f,...pt(b,.083),.442),k.at(f,...pt(b,.083),0),k.at(f,...pt(a,.083),0),coping,up);
  }
  box(k,f,[c-.92,.035,c+.92,.135],.015,.70,sill);
  box(k,f,[c-.85,.138,c+.85,.227],-.23,.34,sill);
}
const g0=4.13,g1=9.16, crest=(u:number)=>7.12+1.06*(1-Math.cos(2*Math.PI*u))/2;
function gable(k:Kit,f:Frame){
  const outline:V2[]=[[g0,5.89],[g1,5.89]];
  for(let i=24;i>=0;i--){const u=i/24;outline.push([g0+(g1-g0)*u,crest(u)]);}
  const upper:Rect=[g0+.52,5.40,g1-.52,6.77];
  // The upper light crosses the main cornice, framed by two projecting brick posts.
  outline[0][1]=5.24;outline[1][1]=5.24;
  patch(k,f,outline,.073,brick,[rect(upper)]);
  patch(k,f,outline,-.28,brick);
  window(k,f,upper,.073,.17,9,3);
  for(const u of [1/3,2/3]){
    const t=upper[0]+(upper[2]-upper[0])*u;box(k,f,[t-.044,upper[1],t+.044,upper[3]],-.072,.047,white);
  }
  box(k,f,[upper[0]-.06,5.285,upper[2]+.06,5.395],.085,.248,sill);
  box(k,f,[g0+.39,6.78,g1-.39,7.02],.075,.106,sill);
  for(let j=0;j<24;j++){
    const a=j/24,b=(j+1)/24,t=g0+(g1-g0)*a,q=g0+(g1-g0)*b,y=crest(a),h=crest(b);
    k.quad(k.at(f,t,y,.112),k.at(f,q,h,.112),k.at(f,q,h+.083,.112),k.at(f,t,y+.083,.112),coping,f.n);
    k.quad(k.at(f,t,y+.083,.112),k.at(f,q,h+.083,.112),k.at(f,q,h+.083,-.29),k.at(f,t,y+.083,-.29),coping,up);
  }
  for(const c of [g0+.22,g1-.22]){
    for(const [y,h,w,d] of [[4.65,4.75,.12,.14],[4.75,4.86,.18,.21],[4.86,4.98,.22,.27],[4.98,5.18,.258,.29],[5.18,5.35,.27,.32],[5.35,7.37,.25,.22]]){
      box(k,f,[c-w,y,c+w,h],.079,d,quoin);
    }
    box(k,f,[c-.25,6.79,c+.25,7.04],.222,.238,sill);
    box(k,f,[c-.29,7.37,c+.29,7.44],-.28,.25,coping);
  }
}
function eave(k:Kit,f:Frame,a:number,b:number){
  box(k,f,[a,5.49,b,5.57],.013,.14,white);
  box(k,f,[a,5.84,b,5.97],-.08,.47,white);
  box(k,f,[a-.06,5.97,b+.06,6.05],-.13,.53,coping);
  const count=Math.max(2,Math.round((b-a)/.57));
  for(let i=0;i<count;i++){
    const c=a+(i+.5)*(b-a)/count;
    box(k,f,[c-.052,5.57,c+.052,5.84],.012,.16,white);
    box(k,f,[c-.065,5.72,c+.065,5.84],.161,.355,white);
  }
}
function patio(k:Kit,f:Frame){
  const timber='paint:#746557';
  // House-side return stops beside the walk up to the door.
  for(const [t0,d0,t1,d1] of [[.24,2.43,8.76,2.43],[8.76,2.43,8.76,.68]]){
    const p=k.at(f,t0,0,d0),q=k.at(f,t1,0,d1);const rail=k.edge(p.x,p.z,q.x,q.z,[0,1]);
    const count=Math.ceil(rail.len/.13);
    for(let i=0;i<count;i++)box(k,rail,[i*rail.len/count,.075,(i+.81)*rail.len/count,.89],-.025,.025,timber);
    box(k,rail,[0,.90,rail.len,1.01],-.058,.058,wood);
  }
  box(k,f,[1.38,.18,4.32,.86],2.47,2.50,wood);
  facadeInscription(k,f,'G S U  PUB',2.85,.49,.19,2.515,'paint:#e4c079',.23);
  box(k,f,[doorCentre-.94,.040,doorCentre+.94,.075],.70,2.78,'concrete:#b4aea5');
  const x=12.22;
  for(const t of [x-.56,x+.56])box(k,f,[t-.028,.018,t+.028,1.78],1.26,1.31,dark);
  box(k,f,[x-.55,.36,x+.55,1.77],1.25,1.331,'paint:#172948');
  facadeInscription(k,f,'1',x-.43,1.53,.136,1.342,white);
  const six:V2[]=[[x-.288,1.661],[x-.329,1.658],[x-.349,1.625],[x-.349,1.552],[x-.335,1.535],[x-.300,1.535],[x-.287,1.552],[x-.287,1.592],[x-.304,1.608],[x-.348,1.608]];
  for(let i=1;i<six.length;i++){
    const [a,b]=six[i-1],[c,d]=six[i],l=Math.hypot(c-a,d-b),dx=.007*(d-b)/l,dy=.007*(a-c)/l;
    patch(k,f,[[a+dx,b+dy],[c+dx,d+dy],[c-dx,d-dy],[a-dx,b-dy]],1.342,white);
  }
  facadeInscription(k,f,'BANCROFT',x-.30,1.434,.047,1.342,white);
  facadeInscription(k,f,'GRADUATE',x,.986,.082,1.342,white);
  facadeInscription(k,f,'STUDENTS UNION',x,.842,.082,1.342,white);
}
function gym(k:Kit,w:Frame){
  const cuts:V2[][]=[],rail='paint:#292b2a',grey='paint:#7c8380',yellow='paint:#deb84e',cream='paint:#cdc7ad';
  const plate=(x:number,y:number,l:number,h:number,d:number,p:number,m=rail)=>k.boxF(w,x,y,l,h,d,p,m);
  function bar(a:V2,b:V2,d:number,p:number,m=rail,width=.052){
    const [x,y]=a,[X,Y]=b,dx=X-x,dy=Y-y,L=Math.hypot(dx,dy),u=-dy*width/(2*L),v=dx*width/(2*L);
    const pts:V2[]=[[x-u,y-v],[X-u,Y-v],[X+u,Y+v],[x+u,y+v]];
    patch(k,w,pts,p,m);patch(k,w,pts.slice().reverse(),d,m);
    for(let i=0;i<4;i++){
      const [j,h]=pts[i],[l,t]=pts[(i+1)%4];
      k.quad(k.at(w,j,h,d),k.at(w,l,t,d),k.at(w,l,t,p),k.at(w,j,h,p),m,w.u.clone().multiplyScalar(t-h).addScaledVector(up,j-l));
    }
  }
  function sash(c:number,y:number,b:number,h:number,n=2,r=2){
    const a=c-b/2,opening:Rect=[a,y,a+b,y+h];
    cuts.push(rect(opening));window(k,w,opening,0,.157,n,r,cream);
    plate(a-.113,y-.14,b+.226,.137,-.151,.16,sill);
    for(let j=0;j<11;j++){
      const t=(j+.5)/11;plate(a-.023+j*(b+.046)/11,y+h+.104*4*t*(1-t),(b+.046)/11-.004,.183,.002,.037,quoin);
    }
  }
  const C=[11.55,16.064,20.578,25.092];
  for(const c of C)sash(c,4.59,2.027,2.423,c<12?4:2,c<12?5:2);
  for(const x of [9.24,13.58,18.12,22.63]){
    plate(x,.008,.51,7.831,-.01,.213,brick);
    for(const h of [7.13,7.54])plate(x-.043,h,.596,.095,.005,.268,quoin);
  }
  plate(9.063,7.824,18.871,.137,-.053,.677,wood);
  plate(9.037,7.968,18.946,.152,-.122,.752,rail);
  eave(k,w,.33,4.67);
  for(let j=0;j<22;j++)plate(.005,1.024+.219*j,j%2?.52:.386,.108,-.023,.085,quoin);
  plate(.017,.821,4.417,.166,-.01,.08,sill);
  sash(2.25,1.762,1.875,2.174,4,4);
  sash(2.304,.103,1.863,.696,2,1);
  sash(7.737,1.984,1.29,1.986,3,4);
  sash(7.51,5.25,1.51,1.974,3,3);
  const door=(x:number,y:number,b:number,h:number,m:string)=>{
    const opening:Rect=[x,y,x+b,y+h];cuts.push(rect(opening));
    reveal(k,w,opening,0,-.132,m);surface(k,w,opening,-.13,m);
    plate(x-.074,y+h,b+.148,.198,.004,.041,quoin);
    plate(x+.082,y+.949,.029,.25,-.114,-.043,grey);
  };
  door(6.009,1.05,1.024,2.912,cream);
  surface(k,w,[6.139,1.987,6.905,3.476],-.107,glass);
  surface(k,w,[6.237,2.31,6.789,2.979],-.096,cream);
  door(8.371,4.773,.827,2.435,cream);
  door(24.107,1.047,1.982,3.062,rail);
  plate(25.071,1.06,.049,3.038,-.126,-.072,grey);
  plate(14.761,.696,2.61,3.599,-.011,.052,'paint:#cbac80');
  for(const x of [14.786,17.269])plate(x,.732,.077,3.51,.054,.086,wood);
  for(const x of [11.4,16.71,20.71])plate(x,.044,1.102,.72,.011,.048,rail);
  for(const [x,y] of [[2.315,3.29],[7.113,5.508],[17.982,3.149],[21.51,3.121],[26.861,3.129]]){
    plate(x-.44,y,.88,.679,.021,.587,'paint:#b9b9b1');
    for(let j=0;j<7;j++)plate(x-.325+j*.102,y+.089,.051,.488,.588,.606,coping);
    plate(x+.219,y-.336,.057,.333,.038,.123,rail);
  }
  for(const [x,h] of [[.684,5.926],[9.122,7.831],[13.467,7.814],[27.483,7.779]])plate(x,.051,.066,h,.098,.198,x>13?yellow:rail);
  plate(10.733,2.301,2.775,.071,.131,.224,yellow);
  plate(10.74,.524,.061,1.777,.132,.22,yellow);
  // Separate sloping flights, with daylight under each tread.
  for(const [a,b,y,h,n] of [[1.015,4.223,.018,2.414,13],[5.387,8.366,2.414,4.773,12]]){
    const l=(b-a)/n,r=(h-y)/n;
    for(let j=0;j<n;j++)plate(a+j*l,y+r*(j+1)-.058,l-.006,.057,1.187,2.244);
    for(const d of [1.156,2.237]){
      for(const z of [0,.52,1.003])bar([a,y+z],[b,h+z],d,d+.053,rail,z?.045:.133);
      for(let j=0;j<=4;j++)plate(a+(b-a)*j/4,y+(h-y)*j/4,.039,1.021,d,d+.041);
    }
  }
  for(const [x,y] of [[4.218,2.414],[8.358,4.773]]){
    plate(x,y-.13,1.17,.128,x>6?.005:1.109,2.324);
    for(const d of [1.127,2.261]){
      for(const t of [x+.021,x+1.101])plate(t,.013,.064,y-.072,d,d+.068);
      for(const z of [.525,1.006])plate(x,y+z,1.167,.04,d,d+.047);
      for(const i of [0,1])bar([x+.044,.109+i*(y-.363)],[x+1.127,y-.254-i*(y-.363)],d+.069,d+.099,rail,.031);
    }
  }
  for(const [x,b,m] of [[5.862,1.273,rail],[24.005,2.188,grey]] as const){
    plate(x,.954,b,.092,.014,.666,m);
    for(let j=0;j<6;j++)plate(x,.89-j*.17,b,.045,.671+j*.258,.919+j*.258,m);
    for(const a of [x,x+b-.051]){
      for(let j=0;j<3;j++)plate(a,.971-j*.442,.052,1.076,.728+j*.724,.775+j*.724,m);
      plate(a,1.986,.048,.044,.003,.779,m);
      const frame=k.edge(...([k.at(w,a,0,.739).x,k.at(w,a,0,.739).z,k.at(w,a,0,2.218).x,k.at(w,a,0,2.218).z] as const));
      for(const z of [-.023,.023])patch(k,frame,[[0,1.985],[1.477,1.091],[1.477,1.154],[0,2.048]],z,m);
    }
  }
  for(const [x,b,p] of [[11.189,1.77,2.074],[14.155,7.991,1.335]]){
    plate(x,.018,b,.316,p,p+.133,sill);
    plate(x+.113,.02,b-.229,.021,.028,p,rail);
    for(const a of [x,x+b-.122]){
      plate(a,.014,.122,.312,.011,p,sill);
      plate(a+.028,1.198,.044,.042,.105,p+.089);
    }
    const n=Math.ceil(b/1.53);
    for(let j=0;j<=n;j++)plate(x+.031+(b-.116)*j/n,.316,.049,.914,p+.027,p+.079);
    for(const z of [.737,1.191])plate(x+.008,z,b-.022,.041,p+.034,p+.08);
  }
  for(const t of [11.48,16.031,20.53,25.063]){
    for(let j=0;j<7;j++)plate(t-1.075+j*.309,7.028+.132*Math.sin(Math.PI*j/6),.302,.133,.041,.08,quoin);
  }
  plate(10.73,2.28,2.829,.069,.229,.296,yellow);
  for(const a of [24.024,26.118]){
    for(let j=1;j<7;j++)plate(a,1.01,.035,.999,.095+j*.088,.125+j*.088,grey);
  }
  plate(5.998,2.168,1.034,.055,-.094,-.052,cream);
  plate(6.362,2.986,.368,.234,-.094,-.043,white);
  for(const t of [4.382,8.503])plate(t,2.414+(t>7?2.359:0),.044,1.04,2.234,2.307,rail);
  const sign=k.edge(448.18,1109.57,447.8,1137.31,[-1,0]);
  facadeInscription(k,sign,'EVERYONE WELCOME',sign.len-16.031,2.229,.137,.113,rail);
  facadeInscription(k,sign,'FREE POOL',sign.len-16.031,1.867,.138,.113,rail);
  surface(k,w,[1.339,1.846,2.149,2.808],-.085,white);
  for(const [i,z] of [['GSU',2.468],['PUB',2.109]] as const)facadeInscription(k,sign,i,sign.len-1.739,z,.214,-.051,rail);
  for(const c of C){
    for(const x of [c-1.021,c-.037,c+.956])plate(x,4.597,.072,2.414,-.134,-.059,cream);
    for(const z of [4.616,5.912,6.934])plate(c-.984,z,1.968,.071,-.113,-.048,cream);
  }
  for(const t of [18.622,22.671]){
    plate(t,5.582,.33,.244,.228,.451,coping);
    plate(t+.02,5.607,.287,.137,.453,.487,white);
  }
  for(const [x,b,m] of [[5.862,1.273,rail],[24.005,2.188,coping]] as const){
    for(const a of [x,x+b-.057]){
      for(let j=0;j<6;j++)plate(a,.762-j*.17,.056,.15,.662+j*.258,.932+j*.258,m);
      plate(a,.98,.043,1.036,.105,.151,m);
    }
  }
  plate(8.193,.016,.105,4.779,.095,.244,white);
  plate(14.891,.29,2.32,.379,.077,.227,rail);
  for(let j=0;j<14;j++)plate(14.962+.157*j,.325,.048,.302,.23,.268,grey);
  return cuts;
}
function build(k:Kit,{parts}:ModelCtx){
  const f=k.edge(447.8,1137.31,460.89,1137.52,[0,1]),L=f.len;
  const east=k.edge(460.89,1137.52,460.83,1109.12,[1,0]);
  const eastLight:Rect=[.65,3.15,1.73,4.74];
  const door:Rect=[doorCentre-.82,.23,doorCentre+.82,3.27];
  const baseLights:Rect[]=oriels.map(c=>[c-.91,.27,c+.91,.79]);
  const holes=[door,...baseLights,...oriels.map((c):Rect=>[c-half,bayBase,c+half,bayHead])].map(rect);
  patch(k,f,[[0,.02],[L,.02],[L,5.89],[g1,5.89],[g1,5.24],[g0,5.24],[g0,5.89],[0,5.89]],0,brick,holes);
  for(const light of baseLights){
    window(k,f,light,0,.16,1,1,dark);
    const [a,y,b,h]=light,c=(a+b)/2;
    for(let j=0;j<=10;j++){
      const angle=Math.PI*(j+.5)/11,dx=Math.cos(angle),dy=Math.sin(angle);
      const length=Math.min((b-a)/2/Math.abs(dx),(h-y)/dy);
      const t=c+length*dx,z=y+length*dy;
      patch(k,f,[[c-.011,y],[c+.011,y],[t+.012,z],[t-.012,z]],-.105,'paint:#7c827e');
    }
  }
  for(const [a,b] of [[0,door[0]-.08],[door[2]+.08,L]])box(k,f,[a,.82,b,1.0],.01,.053,sill);
  for(let i=0;i<22;i++){
    const y=1.02+i*.219,w=i%2?.45:.60;
    for(const x of [0,L-w])box(k,f,[x,y,x+w,y+.107],.012,.075,quoin);
  }
  for(const c of oriels)oriel(k,f,c);
  doorway(k,f);gable(k,f);eave(k,f,0,g0-.09);eave(k,f,g1+.09,L);patio(k,f);
  // City 1106 is continuous behind the photographed face. Retain its rear plan,
  // jog and nominal height; keep unlocated gym windows and ramp off the shell.
  const coords=parts[0].r[0],outline:V2[]=[];
  for(let i=0;i<coords.length;i+=2)outline.push([coords[i],coords[i+1]]);
  const frontToRear=4.7,rearHeight=parts[0].h,frontHeight=5.875;
  const west=k.edge(447.8,1137.31,448.18,1109.57,[-1,0]);
  for(const [side,cut] of [[east,[rect(eastLight)]],[west,gym(k,west)]] as [Frame,V2[][]][]){
    patch(k,side,[[0,.02],[side.len,.02],[side.len,rearHeight],[frontToRear+2,rearHeight],[frontToRear,frontHeight],[0,frontHeight]],0,brick,cut);
  }
  window(k,east,eastLight,0,.135,2,2,white);
  box(k,east,[.06,5.87,1.97,5.97],.018,.27,white);
  box(k,east,[.06,5.97,1.97,6.05],.018,.32,coping);
  const greyBar='metal:#777773';
  const rear=k.edge(448.18,1109.57,448.28,1104.79,[-1,0]);
  const rearN=k.edge(448.28,1104.79,456.06,1104.92,[0,-1]);
  const rearE=k.edge(456.06,1104.92,456,1109.04,[1,0]);
  const joint=k.edge(448.18,1109.57,456,1109.04,[0,-1]);
  const step=3.807,light:Rect=[1.59,1.167,3.592,3.279];
  patch(k,rear,rect([0,.004,rear.len,step]),0,brick,[rect(light)]);
  window(k,rear,light,0,.159,2,2,white);
  box(k,rear,[1.483,1.043,3.701,1.162],-.157,.149,sill);
  for(let j=0;j<17;j++){
    const b=-1.99+j*.246,x=Math.max(0,-b),t=Math.min(1.976,2.069-b);
    if(t-x>.009)patch(k,rear,[[1.603+x,1.186+x+b],[1.603+t,1.186+t+b],[1.603+t,1.205+t+b],[1.603+x,1.205+x+b]],.021,greyBar);
  }
  for(const side of [rearN,rearE])surface(k,side,[0,.003,side.len,step],0,brick);
  surface(k,joint,[0,.005,joint.len,rearHeight],0,brick);
  const blind=k.edge(456,1109.04,460.83,1109.12,[0,-1]);
  surface(k,blind,[0,.001,blind.len,rearHeight],0,brick);
  for(const side of [rear,rearN,rearE])box(k,side,[.001,3.77,side.len,3.908],-.029,.179,coping);
  k.face(outline.slice(0,4).map(([x,z])=>new Vector3(x,step,z)),slate,up);
  const gold='paint:#deb84e';
  box(k,rear,[.009,3.527,4.182,3.594],.053,.138,gold);
  box(k,rear,[4.123,.17,4.183,3.534],.053,.137,gold);
  for(const x of [3.971,4.523])box(k,rear,[x,.013,x+.135,1.234],.74,.89,gold);
  function bed(side:Frame,start:number,n:number,offset:number,y:number){
    for(let i=0;i<n;i++){
      const p=k.at(side,start+i*.451,y,offset+.06*Math.sin(i*4));
      k.ngon(p.x,p.z,.307+.026*Math.cos(i),y,y+.34+.115*Math.sin(i*2),['paint:#556738','paint:#425533','paint:#657844'][i%3],6);
    }
  }
  bed(rear,.08,9,.467,.016);bed(west,26.58,3,.516,.015);bed(west,22.63,3,.528,.02);
  bed(f,.642,18,2.307,.779);
  bed(f,4.74,8,2.507,.464);
  bed(f,.62,2,2.468,.426);
  box(k,f,[11.592,.008,12.179,1.028],1.693,2.338,coping);
  box(k,f,[11.578,1.022,12.196,1.107],1.685,2.35,'paint:#707879');
  box(k,f,[11.623,.834,12.149,.971],2.337,2.362,dark);
  bed(f,.54,2,2.464,.014);bed(f,4.73,9,2.431,.067);
  for(const x of [1.214,1.767])box(k,east,[x,.064,x+.108,2.287],.012,.119,dark);
  box(k,east,[.36,.03,.425,5.824],.021,.127,dark);
  box(k,east,[1.101,2.46,1.285,2.683],.054,.266,coping);
  const at=(side:Frame,t:number,y:number)=>k.at(side,t,y);
  for(const [a,b,y,h] of [[0,frontToRear,frontHeight,frontHeight],[frontToRear,frontToRear+2,frontHeight,rearHeight]]){
    k.quad(at(west,a,y),at(east,a,y),at(east,b,h),at(west,b,h),slate,up);
  }
  k.face([at(west,frontToRear+2,rearHeight),at(east,frontToRear+2,rearHeight),...[outline[0],outline[3],outline[4]].reverse().map(([x,z])=>new Vector3(x,rearHeight,z))],slate,up);
}

const views:View[] = [
  {
    "label": "E1 wide front",
    "cam": [
      464,
      1.81,
      1144
    ],
    "look": [
      454,
      3.09,
      1137
    ],
    "fov": 58,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=xUZk5xRCX_Reu5wrVFvWzQ&heading=293&pitch=5&fov=59"
  },
  {
    "label": "Chan-Degroot | door and east oriel",
    "ref": "https://cdn-s3.thevarsity.ca/2026/03/NEWS-UTGSU_BOD-Justin_Chan-DegrootTHEVARSITY.web_.jpg",
    "cam": [
      458.48,
      2.18,
      1144.1
    ],
    "look": [
      458.35,
      1.73,
      1137.5
    ],
    "imageSize": [
      960,
      640
    ],
    "fov": 63.5
  },
  {
    "label": "Garcia Vidal | westward along the patio",
    "ref": "https://cdn-s3.thevarsity.ca/2026/02/NEWS-UTGSU_BOD-LucasGarciaVidalTHEVARSITY.WEB_.jpg",
    "cam": [
      465.677,
      1.044,
      1145.665
    ],
    "look": [
      457.488,
      2.748,
      1140.184
    ],
    "imageSize": [
      960,
      640
    ],
    "fov": 61.12
  },
  {
    "label": "E1 joint",
    "cam": [
      463,
      1.8,
      1143.72
    ],
    "look": [
      461.505,
      2.839,
      1136.48
    ],
    "fov": 47,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=xUZk5xRCX_Reu5wrVFvWzQ&heading=332&pitch=5&fov=59"
  },
  {
    "label": "W1",
    "cam": [
      443,
      2.04,
      1140.87
    ],
    "look": [
      448,
      2.842,
      1137.51
    ],
    "fov": 74,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=s08jzJMRHRTZtK9vqsOBkQ&heading=40&pitch=5&fov=83"
  },
  {
    "label": "W2",
    "cam": [
      441,
      2.34,
      1133
    ],
    "look": [
      448,
      2.87,
      1127.47
    ],
    "fov": 68,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=eKEJSOLXVL3y_aln3ZBwWQ&heading=40&pitch=5&fov=75"
  },
  {
    "label": "W3",
    "cam": [
      440.95,
      2.21,
      1124.24
    ],
    "look": [
      448,
      2.84,
      1117.89
    ],
    "fov": 67,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=vyoHxaxgoNLE0208Fpx-ig&heading=40&pitch=5&fov=75"
  },
  {
    "label": "W4",
    "cam": [
      441.93,
      2.25,
      1123.9
    ],
    "look": [
      448,
      3,
      1119.23
    ],
    "fov": 62,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=hYLsxZZz4FGRJ_wzUGrBeA&heading=40&pitch=5&fov=75"
  },
  {
    "label": "NW1",
    "cam": [
      440,
      2.22,
      1112.61
    ],
    "look": [
      448,
      2.924,
      1107.3
    ],
    "fov": 65,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=dH9KdMsG2B1eRYiNPnLftw&heading=40&pitch=5&fov=75"
  },
  {
    "label": "E1",
    "cam": [
      465,
      1.97,
      1144
    ],
    "look": [
      457.8,
      2.8,
      1137
    ],
    "fov": 73,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=xUZk5xRCX_Reu5wrVFvWzQ&heading=310&pitch=5&fov=77"
  },
  {
    "label": "S1",
    "cam": [
      456.68,
      1.97,
      1145.28
    ],
    "look": [
      454.53,
      2.902,
      1137.49
    ],
    "fov": 64,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=bap4eDSTkazVi9FWOgv8BQ&heading=338&pitch=6&fov=80"
  },
  {
    "label": "W3 measured",
    "cam": [
      437.54,
      2.47,
      1121.61
    ],
    "look": [
      448,
      3.68,
      1119.73
    ],
    "fov": 76,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=vyoHxaxgoNLE0208Fpx-ig&heading=60&pitch=5&fov=105"
  },
  {
    "label": "West stair",
    "cam": [
      440,
      2.26,
      1132.06
    ],
    "look": [
      448,
      3.42,
      1130.86
    ],
    "fov": 79,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=eKEJSOLXVL3y_aln3ZBwWQ&heading=59&pitch=5&fov=105"
  },
  {
    "label": "NW reverse",
    "cam": [
      437.941,
      2.33,
      1112.94
    ],
    "look": [
      448,
      3.23,
      1110.29
    ],
    "fov": 76,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=dH9KdMsG2B1eRYiNPnLftw&heading=67&pitch=5&fov=105"
  },
  {
    "label": "South into lane",
    "cam": [
      443,
      1.32,
      1140
    ],
    "look": [
      447,
      3,
      1129
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "North to lane",
    "cam": [
      443,
      1.32,
      1105
    ],
    "look": [
      447,
      3,
      1121
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Under fire stair",
    "cam": [
      445.97,
      1.32,
      1133.4
    ],
    "look": [
      447,
      4.9,
      1128.1
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Pub sill",
    "cam": [
      445.3,
      1.32,
      1130.56
    ],
    "look": [
      448,
      2.21,
      1130.74
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Front return",
    "cam": [
      445,
      1.32,
      1137
    ],
    "look": [
      448,
      4,
      1134.7
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Gym rise",
    "cam": [
      443,
      1.32,
      1111
    ],
    "look": [
      448,
      2.19,
      1112.5
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Well rail",
    "cam": [
      445.2,
      1.32,
      1123
    ],
    "look": [
      447.7,
      1.37,
      1117
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Barred light",
    "cam": [
      444,
      1.32,
      1106
    ],
    "look": [
      448,
      2,
      1107
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Rear projection",
    "cam": [
      447,
      1.32,
      1101
    ],
    "look": [
      452,
      3,
      1107
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "North closure",
    "cam": [
      459,
      1.32,
      1105
    ],
    "look": [
      454,
      3,
      1109
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "East joint",
    "cam": [
      461.77,
      1.32,
      1139
    ],
    "look": [
      460.8,
      2.6,
      1135.49
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "East approach",
    "cam": [
      465,
      1.32,
      1142
    ],
    "look": [
      456,
      2.49,
      1138
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "West approach",
    "cam": [
      442,
      1.32,
      1142
    ],
    "look": [
      457,
      2.48,
      1138
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Oriel underside",
    "cam": [
      451,
      1.32,
      1138.75
    ],
    "look": [
      450.6,
      2.37,
      1137.53
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Door head",
    "cam": [
      458.44,
      1.32,
      1140.45
    ],
    "look": [
      458.49,
      3.2,
      1137.52
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Eave and pier",
    "cam": [
      444.7,
      1.32,
      1119.98
    ],
    "look": [
      448,
      6.3,
      1118.8
    ],
    "fov": 81,
    "imageSize": [
      860,
      560
    ]
  }
];
const facades:BuildingModel["facades"] = [
  {
    "label": "Bancroft curved gable and paired oriels",
    "a": [
      447.8,
      1137.31
    ],
    "b": [
      460.89,
      1137.52
    ],
    "photos": 2
  },
  {
    "label": "16 Bancroft pediment and patio entrance",
    "a": [
      456.11,
      1137.44
    ],
    "b": [
      460.89,
      1137.52
    ],
    "photos": 2
  },
  {
    "label": "Upper brick cheek beside Bancroft Hall",
    "a": [
      460.89,
      1137.52
    ],
    "b": [
      460.88,
      1135.55
    ],
    "photos": 2
  },
  {
    "label": "Raised gable at the gym roof",
    "a": [
      451.93,
      1137.38
    ],
    "b": [
      456.96,
      1137.46
    ],
    "photos": 1
  },
  {
    "label": "West gym and steel stairs",
    "a": [
      447.8,
      1137.31
    ],
    "b": [
      448.18,
      1109.57
    ],
    "photos": 4
  },
  {
    "label": "West barred light",
    "a": [
      448.18,
      1109.57
    ],
    "b": [
      448.28,
      1104.79
    ],
    "photos": 1
  }
];
export default {name:"Graduate Students Union",views,facades,build} satisfies BuildingModel;
