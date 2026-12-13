import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import { facadeInscription } from '../kit/facadeInscription';
import type { BuildingModel } from '../kit/models';

const nw:V2=[942.30,1462.60],ne:V2=[1024.43,1462.00],sw:V2=[942.55,1490.09],se:V2=[1024.68,1489.49];
const limestone='ashlar:#c7bba7',granite='concrete:#9b9992',edge='paint:#c7c1b1';
const sash='paint:#635f57',glass='glass:#424e51',spandrel='paint:#454a4e',silver='metal:#a6aaa4',up=new Vector3(0,1,0);
function plane(k:Kit,f:Frame,l:number,r:number,y:number,h:number,z:number,mat:string){
  k.quad(k.at(f,l,y,z),k.at(f,r,y,z),k.at(f,r,h,z),k.at(f,l,h,z),mat,f.n);
}
function shelf(k:Kit,f:Frame,l:number,r:number,y:number,back:number,front:number,mat:string,top=true){
  k.quad(k.at(f,l,y,back),k.at(f,r,y,back),k.at(f,r,y,front),k.at(f,l,y,front),mat,top?up:up.clone().negate());
}
function jamb(k:Kit,f:Frame,t:number,y:number,h:number,a:number,b:number,mat:string){
  k.quad(k.at(f,t,y,a),k.at(f,t,y,b),k.at(f,t,h,b),k.at(f,t,h,a),mat);
}
function opening(k:Kit,f:Frame,l:number,r:number,y:number,h:number,recess:number,mat=glass,panelHeight=0){
  jamb(k,f,l,y,h,0,-recess,granite);jamb(k,f,r,y,h,0,-recess,granite);
  shelf(k,f,l,r,h,-recess,0,'paint:#706a61',false);
  shelf(k,f,l-.024,r+.024,y,-recess,.082,edge);
  plane(k,f,l,r,y,h,-recess,mat);
  if(panelHeight)plane(k,f,l+.023,r-.023,y+.014,y+panelHeight,-recess+.015,spandrel);
  for(const x of [l+.012,r-.059])plane(k,f,x,x+.045,y+.02,h-.02,-recess+.054,sash);
  plane(k,f,l+.02,r-.02,h-.074,h-.014,-recess+.056,sash);
  plane(k,f,l+.02,r-.02,y+.021,y+.076,-recess+.056,sash);
}
function rail(k:Kit,f:Frame,l:number,r:number,y:number,d:number){
  const count=Math.max(1,Math.ceil((r-l)/.86));
  for(let j=0;j<=count;j++)k.boxF(f,l+(r-l)*j/count-.018,y,.036,.86,d-.022,d+.022,silver);
  k.boxF(f,l-.042,y+.85,r-l+.084,.048,d-.027,d+.027,silver);
}
function entrance(k:Kit,f:Frame,a:number,b:number,ceiling:number){
  const threshold=.68,back=-1.61,cols=[a+(b-a)/3,a+2*(b-a)/3];
  shelf(k,f,a,b,ceiling,back,.64,granite,false);
  plane(k,f,a,b,ceiling,ceiling+.46,.64,limestone);
  shelf(k,f,a,b,ceiling+.46,-.04,.64,edge);
  jamb(k,f,a,.03,ceiling,-1.61,.63,granite);jamb(k,f,b,.03,ceiling,-1.61,.63,granite);
  plane(k,f,a,b,threshold,ceiling,back-1.15,'paint:#514a40');
  for(let j=0;j<7;j++)plane(k,f,a+1+j*(b-a)/7,a+1.36+j*(b-a)/7,5.81,6.04,back-1.12,'litSurface:#c8b78b');
  plane(k,f,a,b,threshold,ceiling,back,'fitzgeraldCourtGlass');
  for(const x of [a,b-.44])k.boxF(f,x,.04,.44,ceiling-.04,-.04,.59,granite);
  const n=12,pitch=(b-a)/n;
  for(let i=0;i<=n;i++)plane(k,f,a+i*pitch-.033,a+i*pitch+.033,threshold,ceiling,back+.084,silver);
  for(const y of [threshold+.10,3.19,4.03,6.51])plane(k,f,a,b,y,y+.084,back+.09,silver);
  for(let i=4;i<8;i++){
    const l=a+i*pitch+.13,r=l+pitch-.26;
    plane(k,f,l,r,threshold+.105,3.12,back+.096,'glass:#394447');
    for(const x of [l,r-.054])plane(k,f,x,x+.054,threshold+.11,3.12,back+.15,silver);
    plane(k,f,l,r,2.99,3.12,back+.153,silver);
    plane(k,f,l+.15,l+.19,1.37,2.02,back+.205,silver);
  }
  for(const x of cols){
    k.boxF(f,x-.28,threshold,.56,ceiling-threshold,-.09,.51,granite);
    k.boxF(f,x-.284,3.58,.568,ceiling-3.71,-.083,.526,'paint:#158bca');
    plane(k,f,x-.04,x+.044,4.81,6.74,.54,'paint:#e7eeef');
  }
  for(let i=0;i<8;i++)shelf(k,f,a+1.34+i*(b-a)/8,a+1.57+i*(b-a)/8,ceiling-.018,-.65,-.39,'litSurface:#ccbe94',false);
  for(const left of [a+2.12,b-4.26]){
    plane(k,f,left,left+2.14,threshold+.03,ceiling-.07,back+.062,'glass:#193450');
    const p=k.at(f,left+2.13,0,back+.12),q=k.at(f,left,0,back+.12);
    const sign=k.edge(p.x,p.z,q.x,q.z,[0,-1]);
    facadeInscription(k,sign,'DALLA LANA',1.07,3.36,.147,.02,'paint:#eff2ee');
  }
  const mid=(a+b)/2,half=(b-a)*.40;
  shelf(k,f,a,b,threshold,back,.98,granite);
  for(let j=0;j<4;j++){
    const y=threshold*(4-j)/4,d=.98+j*.355;
    plane(k,f,mid-half,mid+half,y-.17,y,d,granite);
    shelf(k,f,mid-half,mid+half,y,j===0?d:d-.355,d+.04,edge);
  }
  for(const [l,r] of [[a,mid-half],[mid+half,b]]){
    plane(k,f,l,r,.002,threshold,.979,granite);
    jamb(k,f,l,.003,threshold,-.07,.978,granite);
    jamb(k,f,r,.003,threshold,-.07,.978,granite);
  }
  for(const x of [mid-half,mid+half])for(let i=0;i<3;i++)
    jamb(k,f,x,.003,threshold*(3-i)/4,.98+i*.355,1.335+i*.355,granite);
  rail(k,f,a+.09,mid-half-.06,threshold,.89);rail(k,f,mid+half+.06,b-.09,threshold,.89);
  for(const x of [mid-half+.095,mid-.095,mid+half-.095]){
    const p=k.at(f,x,0,.82),q=k.at(f,x,0,2.20),st=k.edge(p.x,p.z,q.x,q.z);
    for(const t of [.07,.73,1.31])k.boxF(st,t,.68-.51*t/st.len,.032,.91,-.02,.02,silver);
    k.quad(k.at(st,0,1.55,-.022),k.at(st,st.len,1.04,-.022),k.at(st,st.len,1.09,.022),k.at(st,0,1.60,.022),silver);
  }
}
function directorySign(k:Kit,f:Frame,t:number){
  const center=k.at(f,t,0,2.03);
  const face=k.edge(center.x+.85,center.z-.23,center.x-.85,center.z+.23,[-.25,-1]);
  const w=face.len;
  for(const x of [.015,w-.074])k.boxF(face,x,.035,.062,2.23,-.046,.046,'paint:#393e3d');
  k.boxF(face,.11,.49,w-.22,1.35,-.06,.03,'paint:#cfcebf');
  k.boxF(face,.11,1.91,w-.22,.29,-.062,.031,'paint:#d5d4c9');
  facadeInscription(k,face,'TORONTO',w*.5,1.99,.10,.045,sash);
  facadeInscription(k,face,'155 COLLEGE STREET',w*.5,.529,.068,.052,sash,.055,.007);
  facadeInscription(k,face,'NURSING',w*.5,.783,.074,.053,sash);
  for(const [text,y] of [['HEALTH SCIENCES',1.55],['BUILDING',1.39],['DALLA LANA',1.12],['PUBLIC HEALTH',.96]] as const)
    facadeInscription(k,face,text,w*.5,y,.082,.045,sash,.070,.009);
}

function college(k:Kit,f:Frame){
  const n=44,pitch=f.len/n,a=13*pitch,b=25*pitch,openingHead=7.81;
  for(const [l,r] of [[0,a],[b,f.len]]){
    const count=Math.round((r-l)/pitch/2),w=(r-l)/count;
    plane(k,f,l,r,.025,.73,-.16,granite);
    for(let i=0;i<count;i++){
      const x=l+i*w;
      plane(k,f,x,x+.17,.73,3.42,0,granite);
      opening(k,f,x+.17,x+w,.73,3.42,.30,'labGlassLow');
    }
    plane(k,f,l,r,3.42,3.87,0,limestone);
  }
  entrance(k,f,a,b,openingHead);directorySign(k,f,a-1.2);
  for(let row=0;row<5;row++){
    const y=3.87+row*4.14,top=y+4.14;
    for(let i=0;i<n;i++){
      if(row===0 && i>=13 && i<25)continue;
      const l=i*pitch,r=l+pitch,pi=.235;
      const short=(i%3===1 && row!==1) || (row===4 && i%7===3);
      const sill=y+(short?.81:.16),head=top-(short?.56:.21);
      plane(k,f,l,r,y,sill,0,limestone);plane(k,f,l,r,head,top,0,limestone);
      plane(k,f,l,l+pi,sill,head,0,limestone);plane(k,f,r-.134,r,sill,head,0,limestone);
      const glazes=['glass:#46545b','glass:#566068','glass:#333e46','glass:#535856'];
      opening(k,f,l+pi,r-.134,sill,head,short?.36:.47,glazes[(i*7+row*3)%4],short?.36:.68);
    }
  }
  plane(k,f,0,f.len,24.57,26.38,0,limestone);
  k.boxF(f,0,26.38,f.len,.115,-.12,.10,edge);
}
function relief(k:Kit,f:Frame){
  // Original shallow linework for the visible teaching figure and bird.
  const paths:V2[][]=[
    [[.57,.70],[.42,.79],[.37,.89],[.48,.98],[.58,1.00],[.63,.94],[.63,.85]],
    [[.63,.85],[.80,.79],[.91,.74],[.94,.65],[.92,.25],[.84,.17]],
    [[.47,.68],[.47,.49],[.35,.47],[.25,.55],[.21,.61]],
    [[.11,.41],[.27,.39],[.37,.42],[.51,.40],[.58,.45]],
    [[.13,.26],[.29,.32],[.42,.31],[.55,.28],[.76,.29]],
    [[.39,.27],[.45,.19],[.32,.15]],[[.40,.13],[.42,.07],[.89,.07]],
    [[.10,.41],[.08,.49],[.13,.60],[.16,.66],[.12,.65]],[[.17,.57],[.21,.55],[.25,.53]]
  ];
  // Norsworthy west detail. The hand lines, lower book edges and bird
  // sit inside the relief perimeter. Keep the incisions shallow.
  for(let i=0;i<4;i++){
    paths.push([[.182,.58-i*.026],[.246,.56-i*.026],[.305,.53-i*.026]]);
    paths.push([[.372+i*.012,.361-i*.024],[.453+i*.015,.378-i*.024]]);
  }
  paths.push([[.094,.39],[.29,.343],[.381,.386]],[[.167,.431],[.217,.468],[.20,.505]],[[.217,.59],[.29,.573],[.36,.544]],[[.126,.604],[.168,.61],[.183,.665]]);
  plane(k,f,1.64,2.86,.38,1.13,-.062,'paint:#a8a59e');
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5,b=a+Math.PI/5;
    const x=(a:number)=>2.24+.226*Math.cos(a),y=(a:number)=>.747+.24*Math.sin(a);
    k.quad(k.at(f,x(a),y(a),-.039),k.at(f,x(b),y(b),-.039),k.at(f,x(b),y(b)+.021,-.039),k.at(f,x(a),y(a)+.021,-.039),sash,f.n);
  }
  const w=3.70,h=4.22,c=1.30,y=4.34;
  for(let i=0;i<3;i++){
    const y=.609+i*.08;
    plane(k,f,2.092,2.392,y,y+.018,-.031,sash);
    plane(k,f,2.114+i*.106,2.146+i*.106,.971,1.028,-.025,sash);
  }
  for(const path of paths)for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],x=c+a[0]*w,z=y+a[1]*h,dx=(b[0]-a[0])*w,dy=(b[1]-a[1])*h,len=Math.hypot(dx,dy);
    const u=dy/len*.023,v=-dx/len*.023;
    k.quad(k.at(f,x+u,z+v,.064),k.at(f,x+dx+u,z+dy+v,.064),k.at(f,x+dx-u,z+dy-v,.064),k.at(f,x-u,z-v,.064),'paint:#a09483',f.n);
  }
}
function flank(k:Kit,f:Frame,west:boolean){
  plane(k,f,0,f.len,.04,3.51,-.085,granite);
  shelf(k,f,0,f.len,3.51,-.086,.001,granite,false);
  jamb(k,f,0,.04,3.51,-.087,0,granite);
  jamb(k,f,f.len,.04,3.51,-.087,0,granite);
  const stations=west?[8.85,12.87,16.89,20.91]:[8.2,11.75,15.5];
  const levels=west?[8.20,12.26]:[4.66,8.23,12.29],cut=west?f.len:17.10;
  let prev=3.51;
  for(const y of levels){
    const head=y+1.87;
    plane(k,f,0,cut,prev,y,0,limestone);
    let last=0;
    for(const x of stations){
      plane(k,f,last,x-.68,y,head,0,limestone);opening(k,f,x-.68,x+.68,y,head,.41,glass,.31);last=x+.68;
    }
    plane(k,f,last,cut,y,head,0,limestone);prev=head;
  }
  plane(k,f,0,cut,prev,26.38,0,limestone);
  if(cut<f.len)plane(k,f,cut,f.len,3.51,26.38,0,limestone);
  k.boxF(f,0,26.38,f.len,.11,-.09,.11,edge);
  if(west)relief(k,f);
}
function frontage(k:Kit,f:Frame){
  const stone='paint:#a39e92',soil='paint:#544a3c',leaf='paint:#415731';
  // Beds stop short of directory, cycle rack and stair rails.
  for(const [a,b] of [[.95,21.64],[48.81,81.42]]){
    k.boxF(f,a,.003,b-a,.245,-.08,1.69,stone);
    k.boxF(f,a+.11,.248,b-a-.22,.03,.07,1.55,soil);
    k.boxF(f,a+.18,.28,b-a-.36,.79,.22,.99,leaf);
    k.boxF(f,a+.17,1.07,b-a-.34,.105,.201,1.01,'paint:#607043');
  }
  // Norsworthy College view and Payne east oblique. Crown diameters estimated.
  for(const t of [2.5,10.1,17.98,52.12,60.53,68.68,77.1]){
    const p=k.at(f,t,0,1.35);
    k.ngon(p.x,p.z,.119,.25,4.27,'paint:#6c5845',7);
    const crown=(x:number,z:number,h:number,r:number,m:string)=>{
      k.ngon(x,z,r*.74,h-1.45,h-.71,m,8,m);
      k.ngon(x,z,r,h-.71,h+.71,m,9,m);
      k.ngon(x,z,r*.72,h+.71,h+1.36,m,8,m);
    };
    crown(p.x,p.z,t===17.98?4.02:4.91,t===17.98?1.32:2.18,t<40?'paint:#577538':'paint:#49672f');
    crown(p.x-.94,p.z+.1,4.79,1.59,'paint:#517037');
    crown(p.x+1.23,p.z-.24,4.24,1.23,'paint:#537437');
    crown(p.x+.71,p.z-.22,5.57,1.03,'paint:#637e3c');
  }
  const west=k.edge(...nw,...sw,[-1,0]);
  k.boxF(west,5.02,.007,6.32,.129,-.11,.65,stone);
  for(let i=0;i<17;i++){
    const p=k.at(west,5.23+i*.369,0,.272);
    k.ngon(p.x,p.z,.271,.135,.32+.125*Math.cos(i*3.2)**2,leaf,6,'paint:#647342');
  }
}
function rear(k:Kit,f:Frame){
  // The modern parking photo and construction reverse agree only on the
  // near part. The two bridge shells are independent world features.
  const clear=33.19,n=5,w=clear/n,wall='castPanel:#b5ae9f';
  for(let i=0;i<n;i++){
    const l=i*w,r=l+w;
    plane(k,f,l,l+.42,.035,8.42,.19,granite);
    jamb(k,f,l+.42,.035,8.42,-.13,.19,granite);
    if(i===0 || i===3){
      plane(k,f,l+.42,r,.035,3.37,0,'brick:#948e80,#a09687');
      plane(k,f,r-1.05,r-.15,.07,2.34,.036,'paint:#bbb8ac');
      for(let j=0;j<5;j++)plane(k,f,l+.81,l+1.97,2.49+j*.135,2.56+j*.135,.047,spandrel);
    }else{
      plane(k,f,l+.42,r,.035,.70,0,wall);opening(k,f,l+.42,r-.11,.70,2.22,.27);
      plane(k,f,r-.11,r,.70,2.22,0,wall);plane(k,f,l+.42,r,2.22,3.37,0,wall);
    }
    plane(k,f,l+.42,r,3.37,4.13,.10,wall);
    for(let j=0;j<3;j++){
      const l0=l+.42+(r-l-.42)*j/3,r0=l+.42+(r-l-.42)*(j+1)/3;
      plane(k,f,l0,l0+.09,4.13,6.25,0,sash);opening(k,f,l0+.09,r0,4.13,6.25,.25,'labGlassLow');
    }
    plane(k,f,l+.42,r,6.25,8.42,0,wall);
  }
  const pitch=clear/17;
  for(let j=0;j<4;j++)for(let i=0;i<17;i++){
    const l=i*pitch,r=l+pitch,y=8.42+j*4.12,head=y+3.54;
    plane(k,f,l,r,y,y+.43,0,limestone);plane(k,f,l,r,head,y+4.12,0,limestone);
    plane(k,f,l,l+.24,y+.43,head,0,limestone);opening(k,f,l+.24,r,y+.43,head,.32,glass,.49);
  }
  // A shallow glazed landing on this wall aligns to world 736. Its bridge
  // span and the second crossing are separately owned city objects.
  const port=14.04,width=2.86;
  plane(k,f,port,port+width,7.60,10.82,.28,'glass:#48565b');
  for(const x of [port,port+width*.5,port+width-.072])
    k.boxF(f,x,7.60,.072,3.22,.31,.40,sash);
  for(const y of [7.60,8.68,10.76])k.boxF(f,port,y,width,.075,.29,.43,edge);
  // Willis, RAIC February 1962 pp. 44 and 46. Maintain the west floor
  // datums. Undocumented current service infills remain neutral.
  plane(k,f,0,clear,24.90,26.38,0,limestone);
  const limit=f.len-1.05,span=limit-clear;
  for(let i=0;i<7;i++){
    const a=clear+i*span/7,b=a+span/7;
    k.boxF(f,a,.005,.42,8.415,-.17,.19,granite);
    const l=a+.42;
    plane(k,f,l,b,.004,3.36,-.14,i%3===0?'castPanel:#928c82':'brick:#91897b,#a59e92');
    jamb(k,f,b,.004,3.36,-.14,0,granite);
    shelf(k,f,l,b,3.347,-.14,.105,granite,false);
    k.boxF(f,l,3.36,b-l,.754,-.067,.105,wall);
    plane(k,f,l,b,4.10,4.15,-.01,wall);
    jamb(k,f,l,4.103,4.13,-.067,.001,granite);
    shelf(k,f,l,b,4.127,-.26,.001,granite);
    for(let j=0;j<4;j++){
      const t=l+(b-l)*j/4,r=t+(b-l)/4;
      plane(k,f,t,t+.072,4.13,6.25,0,sash);
      opening(k,f,t+.072,r,4.13,6.25,.25,'labGlassLow');
    }
    plane(k,f,l,b,6.25,8.42,0,wall);
    k.boxF(f,l,6.253,b-l,.104,-.045,.104,edge);
    k.boxF(f,l,8.27,b-l,.147,-.026,.096,limestone);
  }
  for(let j=0;j<4;j++)for(let i=0;i<25;i++){
    const a=clear+i*span/25,b=a+span/25,y=8.42+j*4.12;
    const short=(i%3===1 && j!==0);
    const sill=y+(short?.91:.43),head=y+(short?3.27:3.54);
    plane(k,f,a,b,y,sill,0,limestone);
    plane(k,f,a,b,head,y+4.12,0,limestone);
    plane(k,f,a,a+.24,sill,head,0,limestone);
    opening(k,f,a+.24,b,sill,head,.32,i%4===1?'glass:#566161':glass,short?.28:.56);
  }
  plane(k,f,clear,limit,24.90,26.38,0,limestone);
  plane(k,f,limit,f.len,.003,26.38,0,wall);
  // Near lane only. Shallow kerb and guards in the Transportation view.
  k.boxF(f,.1,.005,18.85,.117,-.03,.81,granite);
  for(const t of [6.98,13.71,18.33]){
    const p=k.at(f,t,0,.62);
    k.ngon(p.x,p.z,.084,.12,1.02,'paint:#e2b637',8,edge);
  }
  for(const t of [5.94,12.44,18.83]){
    k.boxF(f,t,3.52,.23,.21,.08,.32,spandrel);
    k.boxF(f,t+.015,3.534,.20,.067,.31,.353,silver);
  }
}
function roof(k:Kit,f:Frame){
  const pos=(u:number,y:number,v:number)=>k.at(f,u,y,-v);
  const corners=(a:number,b:number,c:number,d:number,y:number)=>[pos(a,y,c),pos(b,y,c),pos(b,y,d),pos(a,y,d)];
  function box(a:number,b:number,c:number,d:number,lo:number,hi:number,mat:string,base=false){
    const l=corners(a,b,c,d,lo),h=corners(a,b,c,d,hi);
    for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(l[i],l[j],h[j],h[i],mat);}
    k.face(h,mat,up);if(base)k.face(l,mat,up.clone().negate());
  }
  k.face(corners(0,f.len,0,27.49,26.387),'paint:#83857d',up);
  const back=2.47;
  box(1.68,f.len-1.68,back,25.22,26.40,29.37,'glass:#4e6160');
  const post=(u:number,v:number)=>box(u-.135,u+.135,v-.135,v+.135,26.41,29.41,'paint:#dedbd0');
  for(let i=0;i<13;i++){const u=.71+i*(f.len-1.42)/12;post(u,.43);post(u,27.05);}
  for(let i=1;i<4;i++)for(const u of [.71,f.len-.71])post(u,.43+i*26.62/4);
  for(let i=1;i<40;i++)plane(k,f,i*f.len/40-.032,i*f.len/40+.032,26.48,29.28,-back+.03,sash);
  box(-.50,f.len+.50,-.53,28.00,29.42,29.82,'paint:#d5d3c2',true);
  box(-.52,f.len+.52,-.55,28.02,29.824,30.00,'paint:#899f93');
  box(16.86,65.28,3.88,23.98,30.012,32.60,'paint:#535d57');
  for(let i=0;i<61;i++){
    const u=16.88+i*.80;
    box(u,u+.185,3.11,3.92,30.027,32.59,'paint:#e1e2d5');
  }
  box(16.73,65.41,3.09,24.03,32.60,32.76,'paint:#9ca99c');
}

const model:BuildingModel={
  name:"Health Sciences Building",
  facades:[
    {"label": "College · five office window rows", "a": [942.3, 1462.6], "b": [1024.43, 1462.0], "photos": 4},
    {"label": "College · portal and stairs", "a": [966.57, 1462.423], "b": [988.97, 1462.259], "photos": 3},
    {"label": "McCaul · punched limestone flank", "a": [942.3, 1462.6], "b": [942.55, 1490.09], "photos": 2},
    {"label": "McCaul · shallow teaching relief", "a": [942.331, 1466.0], "b": [942.366, 1469.8], "photos": 2},
    {"label": "Stewart drive · east limestone return", "a": [1024.43, 1462.0], "b": [1024.68, 1489.49], "photos": 2},
    {"label": "South · service bands beside McCaul", "a": [942.55, 1490.09], "b": [975.74, 1489.85], "photos": 2},
    {"label":"South rear upper bays","a":[975.74,1489.85],"b":[1024.68,1489.49],"photos":2}
  ],
  views:[
    {"label": "Norsworthy · College Street front", "cam": [987.512, 1.68, 1427.5], "look": [984.462, 8.568, 1446.027], "fov": 86.498, "imageSize": [1100, 593], "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/12/dalla-lana-03-toronto-society-architects-scott-norsworthy.jpg"},
    {"label": "Norsworthy · McCaul corner", "cam": [913.379, 1.68, 1432.883], "look": [929.283, 7.383, 1443.587], "fov": 66.444, "imageSize": [1100, 734], "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/12/dalla-lana-04-toronto-society-architects-scott-norsworthy.jpg"},
    {"label": "Norsworthy · McCaul teaching relief", "cam": [929.361, 1.68, 1473.503], "look": [946.647, 7.013, 1464.974], "fov": 39.33, "imageSize": [796, 960], "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/12/dalla-lana-06-toronto-society-architects-scott-norsworthy.jpg"},
    {"label": "RAIC · original glass entrance", "cam": [971.2, 1.67, 1446.8], "look": [977.8, 4.87, 1463], "fov": 70, "imageSize": [1000, 765], "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/cb0a5019-90a5-4fe5-ad32-b312bbbbdc4e/content#page=44"},
    {"label": "Commons · east flank beside Stewart", "cam": [1043.455, 1.68, 1440.343], "look": [1027.962, 7.899, 1451.357], "fov": 65.69, "imageSize": [1100, 786], "ref": "https://commons.wikimedia.org/wiki/File:UofT_Health_Sciences_Building,_October_12_2026.jpg"},
    {"label": "University · stairs and glazing, April 2020", "cam": [962.8, 1.68, 1457.2], "look": [974.98, 3.65, 1462.9], "fov": 93, "imageSize": [1100, 733], "ref": "https://healthypopulationsnetwork.utoronto.ca/sites/default/files/styles/scale_width_1750/public/assets/news/image/UofT86668_2020-04-09-COVID-Donated%20Beds%20%288%29-lpr.jpg?itok=LOEvwFCe"},
    {"label": "University Transportation · south service way", "cam": [939.8, 1.7, 1499], "look": [961, 3.47, 1492.3], "fov": 81, "imageSize": [1100, 550], "ref": "https://transportation.utoronto.ca/wp-content/uploads/parking-lot-155-college-st.png"},
    {"label": "Willis southeast", "cam": [1021, 1.58, 1497.25], "look": [996, 9.1, 1486.3], "fov": 61, "imageSize": [1010, 764], "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/cb0a5019-90a5-4fe5-ad32-b312bbbbdc4e/content#page=44"},
    {"label": "Low east service", "cam": [1026, 1.14, 1494.5], "look": [1015, 3.4, 1489.6], "fov": 86, "imageSize": [900, 600], "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/cb0a5019-90a5-4fe5-ad32-b312bbbbdc4e/content#page=44"},
    {"label": "Low west service", "cam": [976, 1.2, 1495], "look": [989, 3.7, 1489.8], "fov": 82, "imageSize": [900, 600], "ref": "https://transportation.utoronto.ca/wp-content/uploads/parking-lot-155-college-st.png"},
    {"label": "Bridge landing below", "cam": [961, 0.82, 1492.5], "look": [958, 8.25, 1490], "fov": 90, "imageSize": [900, 600], "ref": "https://transportation.utoronto.ca/wp-content/uploads/parking-lot-155-college-st.png"},
    {"label": "East portal", "cam": [993, 1.2, 1457], "look": [982, 3, 1462.2], "fov": 88, "imageSize": [900, 600], "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/12/dalla-lana-03-toronto-society-architects-scott-norsworthy.jpg"},
    {"label": "West portal", "cam": [963, 1.22, 1456.8], "look": [971, 2.3, 1462.4], "fov": 90, "imageSize": [900, 600], "ref": "https://healthypopulationsnetwork.utoronto.ca/sites/default/files/styles/scale_width_1750/public/assets/news/image/UofT86668_2020-04-09-COVID-Donated%20Beds%20%288%29-lpr.jpg?itok=LOEvwFCe"},
    {"label": "Inside portico", "cam": [978, 0.88, 1460.5], "look": [977.5, 5.1, 1463.8], "fov": 96, "imageSize": [900, 600], "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/cb0a5019-90a5-4fe5-ad32-b312bbbbdc4e/content#page=44"},
    {"label": "Relief and crest", "cam": [932.2, 1.58, 1466.1], "look": [942.35, 4.13, 1465.82], "fov": 73, "imageSize": [900, 600], "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/12/dalla-lana-06-toronto-society-architects-scott-norsworthy.jpg"},
    {"label": "South reveals", "cam": [1006, 1.45, 1496], "look": [1000, 11, 1489.7], "fov": 76, "imageSize": [900, 600], "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/cb0a5019-90a5-4fe5-ad32-b312bbbbdc4e/content#page=44"}
  ],
  build(k){
    const street=k.edge(...nw,...ne,[0,-1]);
    frontage(k,street);college(k,street);flank(k,k.edge(...nw,...sw,[-1,0]),true);
    flank(k,k.edge(...ne,...se,[1,0]),false);rear(k,k.edge(...sw,...se,[0,1]));roof(k,street);
  }
};
export default model;
