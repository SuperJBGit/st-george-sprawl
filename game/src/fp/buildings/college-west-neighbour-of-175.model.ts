import {Vector3} from 'three';
import type {Kit,Frame} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

// College 177 and 179. City 2754, World 322. No clinic or west neighbor construction.
const red='brick:#e38563,#be7d60',brown='brick:#986657,#85615a',cream='paint:#e2d6b8',green='paint:#588065';
const buff='brick:#efd699,#ddc9aa',pink='brick:#dcbab0,#d0babb',annex='brick:#b79873,#b79b80',roof='slate:#594b45';
const white='paint:#efe6d6',glass='glass:#42403b',black='paint:#2d2926',iron='paint:#393737',concrete='concrete:#b4a38c';
const down=new Vector3(0,-1,0),up=new Vector3(0,1,0);
function tools(k:Kit,f:Frame){
  function panel(x:number,y:number,w:number,h:number,d:number,m:string){
    k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);
  }
  function box(x:number,y:number,w:number,h:number,a:number,b:number,m:string){
    k.boxF(f,x,y,w,h,a,b,m);
  }
  function line(x:number,y:number,u:number,v:number,width:number,d:number,m:string){
    const l=Math.hypot(x-u,y-v),dx=(v-y)*width/(2*l),dy=(x-u)*width/(2*l);
    k.quad(k.at(f,x+dx,y+dy,d),k.at(f,u+dx,v+dy,d),k.at(f,u-dx,v-dy,d),k.at(f,x-dx,y-dy,d),m,f.n);
  }
  function oval(x:number,y:number,w:number,h:number,d:number,m:string,n=10){
    k.face(Array.from({length:n},(_,i)=>k.at(f,x+Math.cos(i*2*Math.PI/n)*w/2,y+Math.sin(i*2*Math.PI/n)*h/2,d)),m,f.n);
  }
  return {panel,box,line,oval};
}


function light(k:Kit,f:Frame,c:number,y:number,w:number,h:number,color=white,d=.19){
  k.window(f,c-w/2,y,w,h,{glass,shape:'rect',frame:color,panes:[1,2],surround:color,sw:.075,proj:d,sill:''});
  k.boxF(f,c-w/2-.128,y-.117,w+.256,.115,.002,d+.058,concrete);
  k.boxF(f,c-w/2-.124,y+h+.073,w+.248,.116,-.014,d+.023,red);
}
function railing(k:Kit,f:Frame,t:number,w:number,h:number,d:number){
  for(const y of [h+.12,h+.89])k.boxF(f,t,y,w,.043,d,d+.038,iron);
  for(let x=t;x<t+w;x+=.147)k.boxF(f,x,h,.021,.92,d+.002,d+.024,iron);
}
function stair(k:Kit,f:Frame,x:number,w:number,count:number,step:number,tread:number,landing:number,metal=false){
  const h=count*step,m=metal?iron:concrete;
  k.boxF(f,x,metal?h-.105:.012,w,metal?.105:h-.012,.009,landing,m);
  for(let i=0;i<count;i++){
    const z=landing+tread*i,H=h-i*step;
    k.boxF(f,x,metal?H-.058:.006,w,metal?.058:H-.006,z,z+tread,m);
    k.boxF(f,x-.016,H-.047,w+.032,.048,z+tread-.002,z+tread+.031,metal?cream:m);
  }
  for(const t of [x+.038,x+w-.068]){
    const side=k.edge(k.at(f,t,0).x,k.at(f,t,0).z,k.at(f,t,0,1).x,k.at(f,t,0,1).z);
    for(let i=0;i<=count;i++)k.boxF(f,t,(count-i)*step,.039,.93,landing+i*tread,landing+i*tread+.043,iron);
    k.boxF(f,t,h+.88,.042,.055,.13,landing,iron);
    if(metal)for(const d of [.14,landing-.045])k.boxF(f,t,0,.058,h-.09,d,d+.055,iron);
    for(const offset of [0,.045])for(const H of (metal?[.92,-.04]:[.92])){
      const p=(a:number,b:number)=>k.at(side,a,b,offset);
      const end=landing+tread*count;
      k.quad(p(landing,h+H),p(end,H),p(end,H-.063),p(landing,h+H-.063),iron,side.n.clone().multiplyScalar(offset?1:-1));
    }
    k.quad(k.at(f,t,h+.923,landing),k.at(f,t+.045,h+.923,landing),k.at(f,t+.045,.923,landing+count*tread),k.at(f,t,.923,landing+count*tread),iron,up);
  }
}
// Enclose both cheeks and the soffit past the canted bay.
function hood(k:Kit,f:Frame,t:number,w:number,y:number,peak:number,m:string,cap:string,edge:string,d:number){
 const p=(a:number,h:number,z:number)=>k.at(f,t+a,h,z);
 const a=p(0,y,.02),b=p(w,y,.02),c=p(w/2,peak,.02);
 k.face([a,b,c],m,f.n);
 k.face([p(0,y,-d),p(w,y,-d),p(w/2,peak,-d)],m,f.n.clone().negate());
 k.quad(a,b,p(w,y,-d),p(0,y,-d),edge,down);
 for(const s of [-1,1]){
   const l=s<0?0:w,e=l+s*.155,v=y-.155*(peak-y)*2/w;
   const side=f.u.clone().multiplyScalar(s);
   if(w>3)k.quad(p(l,y,.02),p(l,y,-d),p(l,y-.16,-d),p(l,y-.16,.02),edge,side);
   const q=(r:number,z:number,h=0)=>p(r?w/2:e,(r?peak:v)+h,z);
   k.quad(q(0,.24),q(1,.24),q(1,-d),q(0,-d),edge,down);
   k.quad(q(0,.24,.14),q(1,.24,.14),q(1,-d,.14),q(0,-d,.14),cap,up);
   k.quad(q(0,.24),q(0,-d),q(0,-d,.14),q(0,.24,.14),edge,side);
   for(const z of [.24,-d])k.quad(q(0,z),q(1,z),q(1,z,.14),q(0,z,.14),edge,f.n.clone().multiplyScalar(z>0?1:-1));
 }
}
function front(k:Kit){
 const main=k.edge(867,1460.62,878.65,1460.62,[0,-1]),{box}=tools(k,main);
 k.box({cx:869.965,cz:1465,w:5.93,d:8.76},0,8.67,brown,roof);
 k.box({cx:875.79,cz:1465,w:5.72,d:8.76},0,8.67,red,roof);
 k.gable({cx:872.825,cz:1465,w:11.65,d:8.76},8.67,12.05,roof,brown,.156);
 for(const x of [867,878.65]){
   const s=x>870?1:-1;
   for(const j of [-1,1]){
    const p=(i:number,v:number)=>new Vector3(x+s*v,12.05-i*3.51,1465+j*i*4.54);
    k.quad(p(0,0),p(1,0),p(1,.156),p(0,.156),roof,down);
   }
 }

 k.chimney(877.77,1463.79,.53,.75,9.4,12.23,red,cream);
 for(const [c,m,trim] of [[9.26,red,green],[2.41,brown,'paint:#735449']] as const){
   const z=1459.38,x=867+c;
   const footprint:[number,number][]=[[x-1.95,1460.71],[x-.85,z],[x+.85,z],[x+1.95,1460.71]];
   k.prism(footprint,0,8.24,m,roof);
   const b=k.edge(x-.85,z,x+.85,z,[0,-1]);
   const color=c>5?white:'paint:#c8b9ae';
   for(const f of [b,k.edge(x-1.95,1460.71,x-.85,z,[-1,-1]),k.edge(x+.85,z,x+1.95,1460.71,[1,-1])]){
     if(c>5)light(k,f,f.len/2,1.34,f===b?.986:.68,2.25,color,.202);
     light(k,f,f.len/2,5.16,f===b?.99:.76,2.19,color,.205);
     for(const y of [4.38,4.56,7.86])k.boxF(f,-.012,y,f.len+.024,.077,-.029,.101,m);
     k.boxF(f,0,8.11,f.len,.118,-.02,.128,trim);
   }
   const g=k.edge(x-1.99,z-.012,x+1.99,z-.012,[0,-1]);
   hood(k,g,0,3.98,8.19,11.98,m,roof,trim,4.63);
   light(k,g,1.99,8.69,.964,1.28,color,.17);
   k.boxF(g,1.18,10.24,1.62,.086,.021,.191,trim);
   for(let a=1.27;a<2.8;a+=.205)k.boxF(g,a,10.32,.052,.273,.02,.131,trim);
   const art=tools(k,g);
   art.line(1.99,10.55,1.99,11.72,.088,.12,trim);
   for(const s of [-1,1]){
     art.line(1.99,11.57,1.99+s*.56,10.61,.07,.12,trim);
     art.oval(1.99+s*.216,10.82,.221,.229,.136,trim);
     art.oval(1.99+s*.216,10.82,.123,.131,.141,m);
     const a=1.99+s*1.78;
     k.boxF(g,a-.083,7.53,.166,.697,-1.194,.106,trim);
     k.boxF(g,a-.128,8.017,.254,.15,-1.197,.167,trim);
     k.boxF(g,a-.16,8.17,.32,.093,-1.215,.21,cream);
   }
 }
 // Paired dormer above the entrance, absent from the shop addition.
 const dorm=k.edge(871.64,1460.22,874.27,1460.22,[0,-1]);
 k.boxF(dorm,0,8.18,2.63,2.07,-2.87,.006,brown);
 hood(k,dorm,0,2.63,10.25,11.92,brown,roof,cream,3.67);
 for(const c of [.737,1.89])light(k,dorm,c,8.64,.827,1.37,cream);
 for(const c of [5.05,6.47])light(k,main,c,5.19,.85,2.12,cream);
 box(5.60,1.024,1.54,3.17,.02,.077,black);
 box(5.71,1.026,1.31,2.93,.07,.121,'paint:#544335');
 box(5.79,1.27,1.11,2.41,.12,.144,'paint:#352922');
 for(const y of [1.34,2.66])box(5.884,y,.914,1.02,.144,.178,'paint:#54392c');
 box(6.79,2.18,.063,.287,.178,.245,cream);
 const bay=k.edge(875.41,1459.38,877.11,1459.38,[0,-1]),a=tools(k,bay);
 a.panel(.401,1.419,.89,.799,.047,'paint:#baaf95');
 a.oval(.84,1.94,.225,.224,.058,brown);
 a.panel(.527,1.61,.638,.08,.061,red);
 a.panel(.535,3.17,.63,.175,.047,'paint:#ed503b');
 for(const t of [5.47,7.134])box(t,.02,.117,4.26,.01,.28,brown);
 box(5.48,4.04,1.77,.2,.01,.46,brown);
 stair(k,main,5.56,1.56,6,.173,.277,.611);
 // Cast-iron and copper rainwater leaders and offset at the bay.
 box(7.31,.15,.069,8.22,.09,.201,'paint:#bd7444');
 box(11.12,.17,.072,8.31,.017,.247,white);
 const pipe=k.edge(877.11,1459.38,878.21,1460.71,[1,-1]);
 k.boxF(pipe,.023,4.9,pipe.len,.067,.193,.263,white);
 k.boxF(pipe,0,4.89,.068,2.86,.203,.271,white);
 k.boxF(pipe,0,7.74,pipe.len,.078,.203,.27,white);
}
function cafe(k:Kit){
 const f=k.edge(866.98,1459.03,872.42,1459.03,[0,-1]),{box,oval,panel,line}=tools(k,f);
 const coffee='paint:#4e3228',gold='paint:#e5b34f';
 // Recessed vestibule on east side, fixed wall of glass on west.
 box(.11,.032,5.22,5.11,-1.65,-.619,'glass:#302d29');
 for(const t of [0,4.98]){
   box(t,.008,.46,5.13,-1.67,.068,cream);
   box(t-.015,0,.49,.57,-1.675,.102,'ashlar:#83715d');
   box(t+.04,.622,.088,3.03,.063,.132,white);
 }
 box(.415,3.65,4.60,1.56,-1.698,.068,cream);
 box(-.037,5.18,5.514,.127,-1.708,.167,cream);
 box(.458,.013,3.267,.49,-.62,.033,'ashlar:#8f7e69');
 box(.462,.502,3.26,.098,-.61,.092,concrete);
 box(.46,.60,3.26,3.05,-.63,-.118,'glass:#383836');
 for(const t of [.46,1.59,2.655,3.684])box(t,.60,.054,3.05,-.123,.047,black);
 for(const y of [.59,2.51,3.563])box(.462,y,3.26,.07,-.125,.046,black);
 for(const t of [3.73,4.908])box(t,.022,.077,3.61,-.64,-.01,black);
 box(3.72,.01,1.27,.097,-.62,.06,concrete);
 box(3.81,.105,1.10,2.59,-.619,-.542,'glass:#212626');
 box(3.812,2.71,1.093,.076,-.617,-.481,black);
 box(4.72,1.03,.043,.42,-.558,-.427,gold);
 for(let t=.68;t<4.89;t+=.49)box(t,3.53,.09,.056,-.109,-.023,'paint:#fff2c4');
 box(.78,3.952,3.904,.967,.076,.221,coffee);
 // Original low-poly fascia. Letters read east to west from College.
 const glyph:Record<string,string[]>={
 S:['111','100','111','001','111'],E:['111','100','110','100','111'],C:['111','100','100','100','111'],
 O:['111','101','101','101','111'],N:['1001','1101','1101','1011','1001'],D:['110','101','101','101','110'],
 U:['101','101','101','101','111'],P:['111','101','111','100','100']};
 let t=3.874;
 for(const ch of 'SECOND CUP'){
   if(ch===' '){t-=.13;continue;}
   const a=glyph[ch];
   for(let i=0;i<5;i++)for(let j=0;j<a[i].length;j++)if(a[i][j]==='1')panel(t-j*.079,4.589-i*.086,.08,.088,.232,gold);
   t-=(a[0].length+1)*.079;
 }
 oval(4.276,4.245,.447,.055,.233,gold);
 panel(4.132,4.314,.261,.182,.233,gold);
 oval(4.102,4.424,.145,.146,.235,gold);oval(4.102,4.424,.082,.08,.236,coffee);
 line(4.19,4.547,4.32,4.638,.029,.235,gold);line(4.32,4.638,4.21,4.701,.024,.235,gold);
 box(3.877,.922,.92,.47,-.54,-.511,'paint:#6e6252');
 for(let t=.72;t<3.58;t+=.36)panel(t,1.512,.229,.083,-.104,'paint:#a2967d');
 panel(.583,.72,1.09,1.47,-.092,'paint:#473329');
 oval(1.124,1.18,.78,.68,-.082,'paint:#926449');
 for(let i=0;i<3;i++)line(.757,1.72+i*.105,1.46,1.828+i*.105,.049,-.078,cream);
 // Sidewalk tables at the fixed glazing only.
 for(const x of [867.96,869.37]){
   k.ngon(x,1458.31,.377,.718,.761,black,10,black);
   k.ngon(x,1458.31,.042,.025,.72,iron,6);
   for(const dx of [-.43,.43]){
     const t=x+dx-866.98;
     box(t-.194,.416,.388,.044,.526,.915,iron);
     for(const d of [.554,.872])for(const a of [t-.152,t+.132])box(a,0,.03,.428,d,d+.03,black);
     for(const a of [t-.142,t,t+.142])box(a,.45,.029,.383,.528,.56,iron);
     box(t-.184,.82,.37,.039,.521,.571,black);
   }
 }
 const gate=k.edge(866.055,1459.53,866.979,1459.53,[0,-1]);
 k.boxF(gate,.012,0,.897,2.18,-.11,.025,'paint:#777c77');
 for(let t=.044;t<.90;t+=.099)k.boxF(gate,t,.12,.025,1.88,.02,.054,'paint:#989d96');
 k.boxF(gate,0,2.168,.942,.083,-.124,.092,iron);
}
function terrace(k:Kit){
 const f=k.edge(874.31,1457.73,878.54,1457.73,[0,-1]),{box,panel,oval}=tools(k,f);
 railing(k,f,0,4.2,.008,-.055);
 for(const x of [874.33,878.39])railing(k,k.edge(x,1457.74,x,1459.61,[1,0]),0,1.84,.01,.0);
 box(.076,.206,4.022,.702,-.021,.022,'paint:#d78d53');
 for(let i=0;i<8;i++){
   oval(.383+i*.477,.495,.317,.306,.029,cream);
   oval(.383+i*.477,.495,.211,.202,.031,i%2?'paint:#834536':'paint:#a6612f');
 }
 panel(1.32,.747,1.61,.053,.033,white);
 for(const [x,r,h] of [[875.27,.965,2.81],[877.42,1.06,2.87]]){
   const z=1458.42;
   k.ngon(x,z,.026,.019,h,black,6);
   k.ngon(x,z,.311,.75,.786,brown,8,brown);
   k.cone(x,z,r,h-.296,h,'paint:#ff484e',8);
   k.ngon(x,z,r,h-.351,h-.296,'paint:#df343a',8);
   for(let i=0;i<8;i++){
    const p=(j:number)=>new Vector3(x+r*Math.cos(j*Math.PI/4),h-.301,z+r*Math.sin(j*Math.PI/4));
    k.face([p(i),p(i+1),new Vector3(x,h-.006,z)],'paint:#982d31',down);
   }
 }
 // Twin round hanging signs, including edge depth and bracket.
 for(const x of [873.48,875.82]){
  const z=x<875?1459.43:1458.93;
  const sign=k.edge(x-.54,z,x+.54,z,[0,-1]),disk=x<875?sign:k.edge(x,z-.54,x,z+.54,[1,0]),s=tools(k,disk);
  tools(k,sign).box(.498,4.391,.084,.078,-1.236,.065,iron);
  tools(k,sign).box(.502,4.228,.074,.169,-.053,.048,iron);
  const point=(i:number,d:number)=>k.at(disk,.54+.5*Math.cos(i*Math.PI/10),3.815+.5*Math.sin(i*Math.PI/10),d);
  for(let j=0;j<20;j++)k.quad(point(j,-.138),point(j+1,-.138),point(j+1,.033),point(j,.033),iron,point(j,0).sub(k.at(disk,.54,3.815)));
  k.face(Array.from({length:20},(_,i)=>point(i,-.137)),white,x<875?sign.n.clone().negate():new Vector3(-1,0,0));
  s.oval(.54,3.815,1,1,.034,white,20);s.oval(.54,3.815,.887,.887,.043,'paint:#a43f29',20);
  s.oval(.54,3.815,.764,.764,.052,black,18);
  for(const t of [.4,.68])s.panel(t,3.69,.043,.249,.061,white);
  s.line(.42,3.94,.56,3.79,.042,.062,white);s.line(.56,3.79,.70,3.94,.042,.062,white);
 }
}

function rear(k:Kit){
 const wall=k.edge(867.77,1478.31,878.01,1478.31,[0,1]);
 const f=k.edge(867.54,1482.65,873.09,1482.65,[0,1]);
 const {box,line}=tools(k,f);
 for(const [x,m] of [[867.77,pink],[872.89,buff]] as const){
   k.box({cx:x+2.56,cz:1473.835,w:5.12,d:8.95},0,8.32,m,roof);
   const left=x<872;
   for(const z of [1469.36,1478.31])k.face([new Vector3(x,8.32,z),new Vector3(x+5.12,8.32,z),new Vector3(872.89,11.1,z)],m,new Vector3(0,0,z<1470?-1:1));
   const e=left?867.61:878.17;
   const p=(i:number,j:number,b=0)=>new Vector3(i?872.89:e,(i?11.10:8.23)+b,j?1478.53:1469.25);
   for(const h of [0,.128])k.quad(p(0,0,h),p(0,1,h),p(1,1,h),p(1,0,h),roof,h?up:down);
   for(const j of [0,1])k.quad(p(0,j),p(1,j),p(1,j,.128),p(0,j,.128),cream,new Vector3(0,0,j?1:-1));
   k.quad(p(0,0),p(0,1),p(0,1,.128),p(0,0,.128),roof,new Vector3(left?-1:1,0,0));
 }
 for(const c of [4.24,6.58,8.79])light(k,wall,c,5.23,.838,2.43,c<5?'paint:#83645b':white);
 light(k,wall,8.79,2.02,1.037,2.394,cream);
 for(let a=8.19;a<9.42;a+=.124)k.boxF(wall,a,1.93,.031,2.56,.225,.253,iron);
 for(const y of [1.99,3.1,4.42])k.boxF(wall,8.16,y,1.27,.046,.246,.28,iron);
 k.boxF(wall,8.35,1.023,.85,.89,.01,.179,white);
 k.boxF(wall,5.99,1.08,1.23,2.66,.006,.096,iron);
 k.boxF(wall,6.074,1.12,1.064,2.479,.092,.127,'paint:#453b2e');
 k.boxF(wall,5.93,3.79,1.34,.85,.016,.063,brown);
 stair(k,wall,5.93,1.432,6,.18,.241,.441);
 k.box({cx:870.315,cz:1480.46,w:5.55,d:4.38},0,4.54,annex,roof);
 box(-.052,4.39,5.654,.234,-4.407,.095,iron);
 box(3.399,1.24,1.11,2.39,.005,.098,black);
 box(3.472,1.26,.97,2.32,.094,.124,'paint:#1c3336');
 box(3.525,2.139,.043,.221,.12,.189,cream);
 stair(k,f,3.254,1.375,7,.18,.224,.616,true);
 box(1.736,2.934,.93,.654,.004,.078,black);
 for(let t=1.742;t<2.67;t+=.108)box(t,2.901,.028,.743,.076,.147,iron);
 for(const [t,w,y] of [[1.55,1.30,3.588],[1.756,.91,2.851],[3.214,1.46,3.629]])box(t,y,w,.121,.007,.126,brown);
 box(3.029,.08,.046,4.526,.019,.122,iron);
 box(2.88,2.432,.176,.266,.114,.20,concrete);
 line(0,3.682,2.88,4.359,.076,.142,white);
 line(2.88,4.359,2.926,4.652,.077,.143,white);
 box(.846,3.872,.435,.205,.003,.042,iron);
 box(.982,4.55,1.828,.821,-1.57,-.432,'paint:#9c9f94');
 box(1.324,5.368,.57,.267,-1.31,-.612,iron);
 for(let t=1.14;t<2.73;t+=.185)box(t,4.68,.071,.441,-.45,-.398,iron);
 const east=k.edge(878.65,1460.62,878.65,1469.38,[1,0]);
 k.boxF(east,.028,0,2.91,8.674,.004,.025,'brick:#ce9068,#c89370');
 k.boxF(east,.061,0,2.68,2.63,.031,.046,'paint:#ad5c40');
 for(const t of [.472,1.144])tools(k,east).oval(t,1.74,.543,.613,.055,cream);
}
function tree(k:Kit) {
  const x=873.88,z=1454.43,bark='paint:#55493a';
  k.box({cx:x,cz:z,w:.72,d:.71},.04,.145,bark);
  k.ngon(x,z,.183,.083,5.33,bark,7,bark);
  const p=(a:number,y:number,r:number)=>new Vector3(x+r*Math.cos(a),y,z+r*Math.sin(a));
  for(let i=0;i<7;i++){
    const a=i*2.4,h=2.65+i*.43,dist=1.81-i*.165;
    const tip=p(a,h+2.82,dist);
    for(let j=0;j<4;j++){
      const q=(idx:number,high:boolean)=>p(idx*Math.PI/2,high?h+2.82:h,high ? .034:.108)
        .add(high?new Vector3(tip.x-x,0,tip.z-z):new Vector3());
      k.quad(q(j,false),q(j+1,false),q(j+1,true),q(j,true),bark);
    }
    const foliage=['paint:#425533','paint:#556738','paint:#657844'][i%3];
    const ring=(j:number,upper:boolean)=>p(j*Math.PI/3+a,h+(upper?4.94:2.76),upper ? 1.36:1.53)
      .add(new Vector3(tip.x-x,0,tip.z-z));
    for(let j=0;j<6;j++){
      const normal=new Vector3(Math.cos(a+(j+.5)*Math.PI/3),0,Math.sin(a+(j+.5)*Math.PI/3));
      k.face([ring(j,false),ring(j+1,false),p(a,h+1.63,dist)],foliage,down);
      k.quad(ring(j,false),ring(j+1,false),ring(j+1,true),ring(j,true),foliage,normal);
      k.face([ring(j,true),ring(j+1,true),p(a,h+6.17,dist)],foliage,up);
    }
  }
}
const model:BuildingModel={name:'College west neighbour of 175',overlay:false,build(k){front(k);cafe(k);terrace(k);rear(k);tree(k);},
  facades:[{"label":"College terrace and 177","a":[872.42,1459.38],"b":[878.62,1459.38],"photos":9},{"label":"179 cafe","a":[867,1459.54],"b":[872.42,1459.54],"photos":5},{"label":"Clinic cheek","a":[878.65,1460.62],"b":[878.65,1469.38],"photos":3},{"label":"West gate side","a":[866.98,1459.55],"b":[867.01,1469.18],"photos":2},{"label":"Lane brick","a":[867.81,1478.31],"b":[878.01,1478.31],"photos":4},{"label":"Lane extension","a":[867.54,1482.65],"b":[873.09,1482.65],"photos":3}],
  views:[
    {"label":"177 College","cam":[877.283,3.04,1446.133],"look":[876.459,4.202,1461.111],"fov":79,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref0.jpg"},
    {"label":"October leaf drop","cam":[881.035,3.04,1442.904],"look":[880.211,4.202,1457.882],"fov":75,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref1.jpg"},
    {"label":"Clinic side","cam":[888.59,3.04,1446.059],"look":[875.712,3.672,1452.881],"fov":84,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref2.jpg"},
    {"label":"Rear April","cam":[870.601,3.36,1498.62],"look":[871.528,3.8569999999999998,1483.681],"fov":71,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref4.jpg"},
    {"label":"Gate context","cam":[866.954,3.04,1446.192],"look":[858.332,3.672,1457.657],"fov":81,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref5.jpg"},
    {"label":"East rear April","cam":[870.601,3.36,1498.62],"look":[878.384,4.122,1486.062],"fov":86,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref6.jpg"},
    {"label":"June canopy","cam":[872.711,3.36,1499.151],"look":[880.494,4.122,1486.592],"fov":75,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref7.jpg"},
    {"label":"West seam","cam":[866.954,3.04,1446.192],"look":[868.651,5.005,1461.013],"fov":70,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref8.jpg"},
    {"label":"Cafe","cam":[877.283,3.04,1446.133],"look":[871.386,3.937,1459.925],"fov":60,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref9.jpg"},
    {"label":"Glass and chairs","cam":[877.283,3.04,1446.133],"look":[871.146,2.36,1459.82],"fov":37,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref10.jpg"},
    {"label":"Gable close","cam":[888.59,3.04,1446.059],"look":[878.719,7.234,1456.4830000000002],"fov":33,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref11.jpg"},
    {"label":"Side gate","cam":[866.954,3.04,1446.192],"look":[863.443,5.276,1460.909],"fov":42,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref12.jpg"},
    {"label":"Rear doors","cam":[870.601,3.36,1498.62],"look":[870.4820000000001,2.542,1483.624],"fov":32,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref13.jpg"},
    {"label":"Patio","cam":[877.283,3.04,1446.133],"look":[876.459,2.622,1461.111],"fov":39,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref14.jpg"},
    {"label":"Upper front","cam":[881.035,3.04,1442.904],"look":[875.868,6.1,1456.986],"fov":63,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref15.jpg"},
    {"label":"Clinic gap","cam":[888.59,3.04,1446.059],"look":[881.283,3.937,1458.2890000000002],"fov":49,"imageSize":[900,600],"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/ref16.jpg"},
    {"label":"City leaf-off","cam":[873.45,1.57,1440],"look":[873.54,5.75,1460],"imageSize":[590,500],"fov":49,"ref":"../map-pipeline/reference/photos/college-west-neighbour-of-175/builder-review/city1.jpg"},
    {"label":"West low","cam":[861,1.32,1450],"look":[874,3.7,1459],"fov":80,"imageSize":[820,540]},
    {"label":"East low","cam":[886,1.32,1451],"look":[872,4,1459],"fov":80,"imageSize":[820,540]},
    {"label":"West return","cam":[865.9,1.32,1456],"look":[867.7,5,1463],"fov":80,"imageSize":[820,540]},
    {"label":"East return","cam":[879.21,1.32,1456],"look":[877.4,4,1463],"fov":80,"imageSize":[820,540]},
    {"label":"Cafe sill","cam":[869.9,1.32,1456.3],"look":[870.38,1.65,1459.12],"fov":80,"imageSize":[820,540]},
    {"label":"Stair","cam":[872.51,1.32,1457.4],"look":[873.2,2.07,1460.79],"fov":80,"imageSize":[820,540]},
    {"label":"Umbrellas","cam":[876.13,1.32,1456.5],"look":[876.1,2.6,1459],"fov":80,"imageSize":[820,540]},
    {"label":"Verge","cam":[877.8,1.32,1456],"look":[876.19,10.3,1459.47],"fov":80,"imageSize":[820,540]},
    {"label":"Lane west","cam":[862,1.32,1488],"look":[875,3,1479],"fov":80,"imageSize":[820,540]},
    {"label":"Lane east","cam":[880,1.32,1488],"look":[869,3,1480],"fov":80,"imageSize":[820,540]},
    {"label":"Landing","cam":[871.6,1.32,1485.4],"look":[871,1.57,1482],"fov":80,"imageSize":[820,540]},
    {"label":"Rear side","cam":[874.41,1.32,1483.37],"look":[873.02,2.4,1479],"fov":80,"imageSize":[820,540]},
    {"label":"Rear grilles","cam":[877.2,1.32,1481.04],"look":[876,2.15,1478.3],"fov":80,"imageSize":[820,540]},
    {"label":"Gable west","cam":[869,1.32,1455.3],"look":[869.36,9,1460],"fov":80,"imageSize":[820,540]},
    {"label":"Gate","cam":[866.07,1.32,1457.6],"look":[866.87,2,1460],"fov":80,"imageSize":[820,540]},
  ]
};
export default model;
