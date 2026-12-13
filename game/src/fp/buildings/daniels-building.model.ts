import { Vector3 } from 'three';
import type { Kit, Frame, Rect, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brick='longBrick:#c7b899,#ae9d85', stone='ashlar:#dfcbae', darkStone='concrete:#ab987e';
const slate='slate:#62636b', iron='paint:#394247', glass='paint:#262c30';
const panel='concrete:#96989b', fin='paint:#757a7e', seam='paint:#4d5358';
const UP=new Vector3(0,1,0);
const westHall:Rect={cx:357.35,cz:1237.805,w:19.2,d:8.55};
const eastHall:Rect={cx:414.025,cz:1238.125,w:17.45,d:11.55};
const westHouse:Rect={cx:359.495,cz:1254.9,w:25.68,d:8.29,rot:Math.PI/2};
const eastHouse:Rect={cx:409.205,cz:1255.775,w:23.67,d:8.29,rot:Math.PI/2};
const entryTower:Rect={cx:384.405,cz:1266.84,w:5.94,d:5.92};
const southRange:Rect={cx:384.365,cz:1257.01,w:41.49,d:16.97};
const centralRange:Rect={cx:384.365,cz:1259.64,w:15.47,d:16.03};

const facades:NonNullable<BuildingModel['facades']>=[
  {label:'South tower, ceremonial arch and louvres',a:[381.435,1269.80],b:[387.375,1269.80],photos:3},
  {label:'South College frontage, west paired bays',a:[363.62,1265.495],b:[376.63,1265.495],photos:2},
  {label:'South College frontage, east paired bays',a:[392.10,1265.495],b:[405.11,1265.495],photos:2},
  {label:'West residence, doors and gabled dormers',a:[355.35,1242.06],b:[355.35,1267.74],photos:2},
  {label:'West dining gable',a:[347.75,1233.53],b:[347.75,1242.08],photos:2},
  {label:'East lecture gable and oculus',a:[422.75,1243.90],b:[422.75,1232.35],photos:4},
  {label:'East residence and stair tower',a:[413.35,1267.61],b:[413.35,1243.94],photos:2},
  {label:'East public portal, glass threshold',a:[413.57,1231.87],b:[413.57,1226.35],photos:3},
  {label:'West public portal, glass threshold',a:[359.90,1227.82],b:[359.90,1232.96],photos:2},
  {label:'East addition, folded precast panels',a:[414.70,1206.80],b:[414.70,1216.80],photos:3},
  {label:'West addition, folded precast panels',a:[358.70,1207.10],b:[358.60,1227.80],photos:2},
  {label:'North curtain wall and gallery cut',a:[414.70,1206.80],b:[358.70,1207.10],photos:2},
  {label:'West dining hall, exposed south return',a:[347.75, 1242.08],b:[355.35, 1242.08],photos:1},
  {label:'East lecture hall, exposed south return',a:[413.83, 1243.9],b:[422.75, 1243.9],photos:1},
  {label:'East roof shoulder and clerestory',a:[414.70,1216.80],b:[416.85,1225.45],photos:3},
];
function face(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d:number,mat:string) {
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function outlineFace(k:Kit,f:Frame,pts:V2[],depth:number){
  return pts.map(([t,y])=>k.at(f,t,y,depth));
}
// Carve the exposed wall and line the opening from its head down to the sill.
function recessed(k:Kit,f:Frame,holes:V2[][],c:number,y:number,w:number,h:number,
    shape:'pointed'|'rect'='pointed',depth=.28,door=false){
  const opening=k.outline(c-w/2,y,w,h,shape);
  holes.push(opening);
  const inset=outlineFace(k,f,opening,-depth),lip=outlineFace(k,f,opening,.105);
  k.face(outlineFace(k,f,k.outline(c-w/2,y,w,h,shape,.125),.105),stone,f.n,[lip]);
  for(let i=0;i<opening.length;i++){
    const j=(i+1)%opening.length;
    k.quad(lip[i],lip[j],inset[j],inset[i],i===0?darkStone:'paint:#887965');
  }
  k.face(inset,door?'paint:#242022':'paint:#293237',f.n);
  const clear=k.outline(c-w/2+.065,y+.09,w-.13,h-.18,shape);
  k.face(outlineFace(k,f,clear,-depth+.022),door?'paint:#383437':'paint:#34434a',f.n);
  if(!door&&w>.55){
    const light=k.outline(c-w/2+.12,y+h*.58,w-.24,h*.42-.13,shape);
    k.face(outlineFace(k,f,light,-depth+.042),'paint:#596166',f.n);
  }
  k.boxF(f,c-w/2-.10,y-.145,w+.20,.13,-.012,.245,stone);
  for(const level of (door?[.61]:[.34,.66]))
    k.boxF(f,c-w/2+.07,y+h*level,w-.14,.05,-depth+.03,-depth+.08,iron);
  if(door)k.boxF(f,c-.035,y+.05,.07,h*.79,-depth+.04,-depth+.09,iron);
}
function hood(k:Kit,f:Frame,c:number,y:number,w:number,h:number){
  const ring=k.outline(c-w/2,y,w,h,'pointed');
  const outer=k.outline(c-w/2,y,w,h,'pointed',.17);
  for(let i=2;i<ring.length-1;i++){
    k.quad(k.at(f,...ring[i],.255),k.at(f,...ring[i+1],.255),
      k.at(f,...outer[i+1],.255),k.at(f,...outer[i],.255),stone,f.n);
  }
}
function coping(k:Kit,f:Frame,eave:number,peak:number){
  const c=f.len/2;
  for(const [a,b,ya,yb] of [[0,c,eave,peak],[c,f.len,peak,eave]])
    k.quad(k.at(f,a,ya,.13),k.at(f,b,yb,.13),k.at(f,b,yb+.15,.13),k.at(f,a,ya+.15,.13),stone,f.n);
}
function sash(k:Kit,f:Frame,t:number,y:number,w:number,h:number,pointed=true){
  k.window(f,t-w/2,y,w,h,{shape:pointed?'pointed':'rect',glass,frame:iron,
    surround:stone,sw:.115,proj:.20,sill:darkStone,panes:[1,2]});
}
function pair(k:Kit,f:Frame,c:number,y:number,h:number,w=.82){
  for(const sign of [-1,1])sash(k,f,c+sign*(w+.24)/2,y,w,h);
  if(y<8)hood(k,f,c,y-.015,2*w+.35,h+.58);
}
function course(k:Kit,f:Frame,y:number,depth=.13){
  k.boxF(f,.02,y,f.len-.04,.15,.015,depth,stone);
}
function dormer(k:Kit,f:Frame,t:number,w:number,eave:number,peak:number){
  k.crossGable(f,t-w/2,w,eave,peak,brick,slate,stone,2.7);
}
function courseAndPlinth(k:Kit,f:Frame){
  face(k,f,0,.035,f.len,.67,.02,darkStone);
  for(const y of [.73,4.48,8.30])course(k,f,y);
}
function roofed(k:Kit,r:Rect,eave:number,ridge:number){
  k.box(r,.02,eave,brick);
  k.gable(r,eave+.015,ridge,slate,brick,.09);
}
function residence(k:Kit,r:Rect,west:boolean){
  roofed(k,r,10.65,16.65);
  const f=k.side(r,west?'+z':'-z');
  courseAndPlinth(k,f);
  const south=k.side(r,'+x');courseAndPlinth(k,south);
  for(const y of [1.04,5.05]) for(const t of [.25,.50,.75])sash(k,south,south.len*t,y,.95,2.89);
  pair(k,south,south.len/2,10.04,2.95,.84);
  coping(k,south,10.65,16.65);
  sash(k,south,south.len/2,13.43,.44,1.66);
  const chimney=k.rp(r,west?1.20:-2.1,0,0);
  const stack={cx:chimney.x,cz:chimney.z,w:.83,d:.66};
  k.box(stack,15.62,18.35,brick);
  k.box({...stack,w:1.02,d:.84},18.37,18.64,stone,stone);
  const centers=west?[.083,.23,.394,.542,.745,.875]:[.105,.25,.47,.64,.80,.93];
  for(const [i,fraction] of centers.entries()){
    const c=f.len*fraction,major=west?i===3:i===2;
    dormer(k,f,c,major?3.35:1.94,10.65,major?15.0:12.95);
    if(major){
      k.boxF(f,c-1.58,.09,.25,9.97,.02,.35,stone);
      k.boxF(f,c+1.33,.09,.25,9.97,.02,.35,stone);
      pair(k,f,c,9.55,2.80);pair(k,f,c,5.0,2.70);
      k.window(f,c-.77,.14,1.54,3.47,{shape:'pointed',glass:'paint:#3d3731',surround:stone,proj:.38,sw:.23,frame:iron,panes:[2,1]});
      k.boxF(f,c-1.31,3.70,2.62,.21,.04,.45,stone);
    }else{
      for(const y of [1.13,5.05,9.42]){
        if((i===1||i===2)&&y<9)pair(k,f,c,y,2.63,.67);
        else sash(k,f,c,y,.92,y>9?2.25:2.61);
      }
    }
  }
}
function hall(k:Kit,r:Rect,west:boolean){
  const eave=west?10.62:10.43,peak=west?17.6:18.05;
  const g=k.side(r,west?'-x':'+x'),back=k.side(r,west?'+x':'-x');
  const holes:V2[][]=[];
  for(const side of ['-z','+z'] as const){
    const f=k.side(r,side),cuts:V2[][]=[];
    // Only the portions between the projecting gable and the residence are exposed.
    const exposed=west?(side==='-z'?[.63,.83]:[.10,.29]):(side==='-z'?[.12,.31]:[.70,.89]);
    for(const fraction of exposed){
      const c=f.len*fraction;
      const rectangular=!west&&side==='-z';
      for(const y of [1.06,5.11])
        recessed(k,f,cuts,c,y,rectangular?1.20:.98,rectangular?2.24:2.79,rectangular?'rect':'pointed');
      if(side==='+z'){
        dormer(k,f,c,1.85,eave,12.75);
        sash(k,f,c,9.68,.66,1.76);
      }
    }
    const rect:V2[]=[[0,.02],[f.len,.02],[f.len,eave],[0,eave]];
    k.face(outlineFace(k,f,rect,0),brick,f.n,cuts.map(p=>outlineFace(k,f,p,0)));
    courseAndPlinth(k,f);
  }
  face(k,back,0,.02,back.len,eave-.02,0,brick);
  k.face([k.at(back,0,eave),k.at(back,back.len,eave),k.at(back,back.len/2,peak)],brick,back.n);
  k.gable(r,eave+.013,peak,slate,undefined,.10);
  if(west){
    for(const c of [.335,.50,.665])for(const y of [1.04,5.19]){
      recessed(k,g,holes,g.len*c,y,1.04,2.93);
      hood(k,g,g.len*c,y-.015,1.21,3.14);
    }
    for(const c of [.24,.445,.555,.76])recessed(k,g,holes,g.len*c,9.85,.74,1.94);
    recessed(k,g,holes,g.len/2,13.92,1.10,1.29,'rect',.19);
    for(let i=0;i<8;i++)k.boxF(g,g.len/2-.51,14.00+i*.142,1.02,.071,-.14,-.05,iron);
  }else{
    for(const c of [.207,.34,.66,.793]){
      const t=g.len*c;
      recessed(k,g,holes,t,1.40,.94,2.30,'rect');
      recessed(k,g,holes,t,5.82,1.05,2.65);
      k.boxF(g,t-.53,3.82,1.06,1.88,.014,.06,'longBrick:#aa9981,#9f8d78');
      for(const side of [-1,1])k.boxF(g,t+side*.55-.048,1.22,.096,5.32,.07,.19,stone);
    }
    const circle:V2[]=Array.from({length:32},(_,i)=>[g.len*.5+.76*Math.cos(i*Math.PI/16),10.86+.76*Math.sin(i*Math.PI/16)]);
    holes.push(circle);
    const rim=outlineFace(k,g,circle,.16),inner=outlineFace(k,g,circle,-.27);
    k.face(inner,'paint:#252931',g.n);
    for(let i=0;i<32;i++)k.quad(rim[i],rim[(i+1)%32],inner[(i+1)%32],inner[i],darkStone);
    const outer:V2[]=circle.map(([x,y])=>[g.len*.5+(x-g.len*.5)*1.20,10.86+(y-10.86)*1.20]);
    k.face(outlineFace(k,g,outer,.16),stone,g.n,[rim]);
    for(const off of [-.42,0,.42])recessed(k,g,holes,g.len*.5+off,14.20,.27,off===0?1.62:1.06);
    for(const a of [.08,g.len-.08]){
      const p=k.at(g,a,0,.055);
      k.boxF(g,a-.35,.07,.70,.52,-.25,.51,stone);
      k.boxF(g,a-.25,.60,.50,3.68,-.14,.37,stone);
      k.boxF(g,a-.20,4.31,.40,3.87,-.10,.27,stone);
      k.boxF(g,a-.29,4.18,.58,.19,-.03,.43,stone);
      k.ngon(p.x,p.z,.40,.04,12.02,brick,8);
      k.ngon(p.x,p.z,.47,11.98,12.22,stone,8);
      k.cone(p.x,p.z,.43,12.23,14.83,'paint:#736e70',8);
    }
  }
  const outline:V2[]=[[0,.02],[g.len,.02],[g.len,eave],[g.len/2,peak],[0,eave]];
  k.face(outlineFace(k,g,outline,0),brick,g.n,holes.map(p=>outlineFace(k,g,p,0)));
  face(k,g,0,.035,g.len,.65,.014,darkStone);
  for(const y of (west?[.74,4.46,8.54]:[.76,5.34,13.81])){
    const inset=y>eave?(y-eave)/(peak-eave)*g.len/2:0;
    k.boxF(g,inset+.04,y,g.len-2*inset-.08,.135,.015,.16,stone);
  }
  coping(k,g,eave,peak);
}
function tower(k:Kit,r:Rect,main:boolean){
  const cornice=main?25.67:18.36, apex=main?37.7:26.3;
  for(const side of ['+z','-z','+x','-x'] as const){
    const f=k.side(r,side);
    if(main&&side==='+z'){
      const holes:V2[][]=[];
      recessed(k,f,holes,f.len/2,.16,2.35,4.23,'pointed',.48,true);
      const rect:V2[]=[[0,.05],[f.len,.05],[f.len,cornice],[0,cornice]];
      k.face(outlineFace(k,f,rect,0),brick,f.n,holes.map(p=>outlineFace(k,f,p,0)));
    }else face(k,f,0,.07,f.len,cornice-.07,0,brick);
  }
  for(const side of ['+z','-x','+x','-z'] as const){
    const f=k.side(r,side),c=f.len/2;
    for(const y of (main?[14.72,15.51,20.42,24.8]:[12.12,17.56]))
      k.boxF(f,-.055,y,f.len+.11,.18,.045,.31,stone);
    for(const sign of [-1,1]){
      const u=c+sign*f.len*.175, y=main?16.02:13.03,w=main?1.36:1.04,h=main?6.62:3.91;
      k.window(f,u-w/2,y,w,h,{shape:'pointed',glass:'paint:#343436',surround:stone,sw:.18,proj:.29});
      for(let j=0;j<(main?10:6);j++)k.boxF(f,u-w*.44,y+.18+j*(main?.46:.39),w*.88,.135,.09,.25,'paint:#81796e');
      hood(k,f,u,y-.02,w+.18,h+.18);
    }
  }
  for(const side of ['+x','-x','+z','-z'] as const){
    const f=k.side(r,side);
    const count=main?12:9;
    for(let j=0;j<count;j++)k.boxF(f,.08+j*(f.len-.12)/count,cornice-1.00,.21,.57,.055,.32,stone);
    k.boxF(f,-.15,cornice-.45,f.len+.30,.28,.10,.44,stone);
    if(!main){
      dormer(k,f,f.len/2,2.48,cornice+.34,22.53);
      sash(k,f,f.len/2,19.14,.54,1.64);
    }
  }
  const crown={...r,w:r.w+.77,d:r.d+.75};
  k.box(crown,cornice+.01,cornice+.34,'paint:#544f4c',slate);
  const top=k.side(r,'+z');
  if(main){
    for(const side of [-1,1])k.boxF(top,top.len/2+side*1.48-.13,.08,.26,3.14,.07,.65,stone);
    const porch={...top,o:top.o.clone().addScaledVector(top.n,.64)};
    hood(k,porch,porch.len/2,.10,2.55,4.42);
    const c=porch.len/2;
    for(const [a,b,ya,yb] of [[c-1.71,c,3.53,5.70],[c,c+1.71,5.70,3.53]]){
      k.quad(k.at(porch,a,ya),k.at(porch,b,yb),k.at(top,b,yb+.12),k.at(top,a,ya+.12),slate,UP);
      k.quad(k.at(porch,a,ya),k.at(porch,b,yb),k.at(porch,b,yb-.25),k.at(porch,a,ya-.25),stone,porch.n);
    }
    sash(k,top,r.w/2,6.2,1.75,2.49);
    for(const off of [-.98,0,.98])sash(k,top,r.w/2+off,11.04,.69,2.46);
    for(const p of k.corners(r,cornice+.36,-.20)){
      k.ngon(p.x,p.z,.33,cornice+.36,cornice+1.06,stone,4);
      k.cone(p.x,p.z,.40,cornice+1.07,cornice+3.12,slate,4);
    }
    k.hip({...r,w:r.w-.42,d:r.d-.44},cornice+.37,30.25,slate,0);
    const lantern={...r,w:2.87,d:2.85};
    k.box(lantern,28.71,31.83,'paint:#77a49b');
    for(const s of ['+z','-z','+x','-x'] as const){
      const f=k.side(lantern,s);
      for(const t of [.18,.5,.82])k.window(f,f.len*t-.30,29.44,.60,1.75,{shape:'pointed',glass:'paint:#283737'});
    }
    k.hip(lantern,31.85,apex,slate,.16);
  }else k.hip(r,cornice+.37,apex,slate,.09);
}
function heritage(k:Kit){
  roofed(k,southRange,10.46,16.0);
  roofed(k,centralRange,13.03,19.2);
  const long=k.side(southRange,'+z');
  for(const x of [365.47,369.75,374.03,394.61,398.89,403.17]){
    const c=x-(southRange.cx-southRange.w/2);
    for(const y of [1.23,5.35,9.65])pair(k,long,c,y,y>9?2.16:2.82,.83);
    dormer(k,long,c,2.94,10.46,13.46);
  }
  for(const [a,b] of [[0,13.0],[28.49,long.len]])for(const y of [.76,4.64,8.55])
    k.boxF(long,a,y,b-a,.17,.024,.15,stone);
  const middle=k.side(centralRange,'+z');
  for(const c of [2.27,middle.len-2.27]){
    for(const y of [1.22,5.36,10.70])pair(k,middle,c,y,2.97,.90);
    dormer(k,middle,c,3.46,13.03,16.54);
  }
  residence(k,westHouse,true);residence(k,eastHouse,false);
  hall(k,westHall,true);hall(k,eastHall,false);
  tower(k,entryTower,true);tower(k,{cx:411.315,cz:1245.69,w:5,d:4.50},false);
}

type End = [number,number];
function foldedSide(k:Kit,a:End,b:End,nx:number,nz:number,h0:number,h1:number,count:number,aboveEntry=false){
  const f=k.edge(...a,...b,[nx,nz]),pitch=f.len/count,slot=pitch*.16;
  const h=(t:number)=>h0+(h1-h0)*t/f.len;
  const band=(t:number,u:number,lo:number,hi:number,d:number,e:number,mat:string)=>
    k.quad(k.at(f,t,lo*h(t),d),k.at(f,u,lo*h(u),e),k.at(f,u,hi*h(u),e),k.at(f,t,hi*h(t),d),mat,f.n);
  for(let i=0;i<count;i++){
    const t=i*pitch;
    band(t,t+pitch,aboveEntry?.215:.002,1,-.22,-.22,'paint:#37404a');
    for(const [lo,hi] of [[.018,.205],[.215,.480],[.491,.724],[.735,.998]]){
      const start=t+slot,rib=(pitch-slot)/4;
      if(lo<.1){
        if(!aboveEntry)band(t+.04,t+pitch-.05,lo,hi,-.13,-.13,'concrete:#848483');
        continue;
      }
      for(let j=0;j<4;j++){
        const u=start+j*rib;
        band(u,u+rib*.82,lo,hi,.08,.17,'paint:#b7b6b8');
        band(u+rib*.82,u+rib,lo,hi,.17,.08,'paint:#9b9b9e');
      }
      band(start-.003,start,lo,hi,-.22,.08,seam);
      band(t+pitch-.003,t+pitch,lo,hi,.08,-.22,seam);
      band(t+.05,start-.04,lo+.02,hi-.018,-.205,-.205,'clearGlass:#81909c');
    }
    band(t,t+pitch,.998,1.009,.35,.35,fin);
  }
  if(aboveEntry){
    const height=3.30;
    k.quad(k.at(f,0,height,.12),k.at(f,f.len,height,.12),k.at(f,f.len,height,-3.30),k.at(f,0,height,-3.30),'concrete:#b8b4aa',UP.clone().negate());
    face(k,f,0,.09,f.len,3.18,-3.30,'paint:#383b3c');
    face(k,f,.035,.12,f.len-.07,3.09,-2.70,'clearGlass:#838683');
    for(let t=.12;t<f.len-.05;t+=1.16)k.boxF(f,t,.10,.068,3.17,-2.68,-2.56,iron);
  }
}
function portal(k:Kit,x:number,z:number,length:number,sign:number){
  const west=sign<0,outer=west?3.10:4.15;
  const f=k.edge(x,z,x,z+length,[sign,0]);
  const p=(t:number,y:number,d:number)=>k.at(f,t,y,d);
  const plane=(t:number,u:number,y:number,h:number,d:number,mat:string)=>face(k,f,t,y,u-t,h-y,d,mat);
  const glassDepth=-1.08,back=-2.25,highT=west?-.27:length+.04,lowT=west?length+.06:-5.10;
  const highY=west?6.22:4.60,lowY=west?3.90:3.24;
  plane(-.02,length+.02,.045,4.75,back,'paint:#373635');
  for(let i=0;i<4;i++){
    const t=i*length/4;
    plane(t+.10,t+length/4-.10,.20,2.70,back+.04,i%2?'paint:#51524e':'paint:#262729');
  }
  plane(.015,length-.015,.055,4.65,glassDepth,'clearGlass:#65717a');
  for(const t of [.035,.22*length,.49*length,.76*length,length-.095])
    k.boxF(f,t,.04,.08,4.62,glassDepth+.01,glassDepth+.15,iron);
  for(const y of [.10,2.53,3.36])plane(.03,length-.03,y,y+.085,glassDepth+.17,iron);
  for(const t of [length*.44,length*.53])k.boxF(f,t,.97,.039,.53,glassDepth+.18,glassDepth+.25,'paint:#a29680');
  const p0=p(highT,highY,outer),p1=p(lowT,lowY,outer);
  const p2=p(lowT,lowY+.16,glassDepth-.06),p3=p(highT,highY+.16,glassDepth-.06);
  const lower=(v:Vector3)=>v.clone().addScaledVector(UP,-.33);
  k.quad(p0,p1,p2,p3,'concrete:#d2cec6',UP);
  k.quad(lower(p0),lower(p1),lower(p2),lower(p3),'concrete:#c6bdb1',UP.clone().negate());
  k.quad(p0,p1,lower(p1),lower(p0),'paint:#d1ccc1',f.n);
  for(const [t,y] of [[highT,highY],[lowT,lowY]])
    k.quad(p(t,y,outer),p(t,y+.16,glassDepth-.06),p(t,y-.17,glassDepth-.06),p(t,y-.33,outer),stone);
  if(west){
    k.quad(p(highT,.05,outer),lower(p0),lower(p3),p(highT,.05,glassDepth-.06),'concrete:#c6bfb5');
    plane(highT-.32,highT,.06,highY,outer,'paint:#c9c1b3');
  }
  for(const [t,out] of [[.02,1],[length-.02,-1]])
    k.quad(p(t,.05,glassDepth),p(t,4.60,glassDepth),p(t,4.60,.12),p(t,.05,.12),seam,f.u.clone().multiplyScalar(out));
  const top=(t:number)=>(west?16.1:15.75)+2.05*t/length;
  k.quad(p(0,4.68,-.04),p(length,4.68,-.04),p(length,top(length),-.04),p(0,top(0),-.04),'paint:#343940',f.n);
  for(let t=.10;t<length-.10;t+=.31){
    k.quad(p(t,4.68,-.03),p(t,top(t),-.03),p(t,top(t),.36),p(t,4.68,.36),'paint:#787c80',f.u);
    plane(t,t+.07,4.68,top(t),.36,'paint:#999c9f');
  }
}
function northGallery(k:Kit){
  const a=358.70,b=414.70,length=b-a;
  const p=(x:number,y:number,d:number)=>new Vector3(x,y,1207.10-.30*(x-a)/length+d);
  const n=new Vector3(0,0,-1);
  const rect=(x:number,xx:number,y:number,yy:number,d:number,m:string)=>
    k.quad(p(x,y,d),p(xx,y,d),p(xx,yy,d),p(x,yy,d),m,n);
  const top=(x:number)=>15.65+1.89*Math.abs(2*(x-a)/length-1);
  // The photographed north rooms are visible behind the glass and slab edges.
  const back=4.20;
  for(const [x,xx] of [[a+.16,(a+b)/2],[(a+b)/2,b-.16]])
    k.quad(p(x,.12,back),p(xx,.12,back),p(xx,top(xx)-.31,back),p(x,top(x)-.31,back),'paint:#827e70',n);
  for(let i=0;i<12;i++){
    const x=a+.24+i*(length-.50)/12,xx=x+(length-.60)/12-.10;
    for(const [y,hi] of [[7.55,11.05],[11.62,15.47]])
      rect(x,xx,y,hi,back-.16,i%4===0?'paint:#aca491':'litSurface:#928972');
  }
  rect(a+23.2,b-23.2,.20,6.79,back-.25,'litSurface:#b9a377');
  for(const x of [a+24.1,a+27.8,a+31.5])rect(x,x+.11,.16,6.78,back-.29,iron);
  for(const y of [3.45,7.23,11.34]){
    k.quad(p(a+.12,y,.26),p(b-.12,y,.26),p(b-.12,y,back),p(a+.12,y,back),'paint:#c9c0a7',UP);
    rect(a+.12,b-.12,y-.17,y,.24,'paint:#575852');
  }
  for(let i=0;i<18;i++){
    const x=a+1+i*3.05;
    rect(x,x+.16,7.53,16.40,back-.03,iron);
    rect(x+.23,x+1.35,8.05,8.19,back-.08,'litSurface:#d8c99d');
  }
  for(let i=0;i<48;i++){
    const x=a+length*i/48,xx=a+length*(i+1)/48;
    const inset=i>=18&&i<30?1.76:.12;
    rect(x,xx,.045,7.28,inset,inset>1?'clearGlass:#877e69':'clearGlass:#606960');
    rect(x,x+.064,.065,7.26,inset-.043,iron);
    for(const y of [2.78,5.58])rect(x,xx,y,y+.074,inset-.06,fin);
    k.quad(p(x,7.29,.075),p(xx,7.29,.075),p(xx,top(xx),.075),p(x,top(x),.075),
      'clearGlass:#83918f',n);
    for(const y of [7.32,11.28,15.34])rect(x,xx,y,y+(y===15.34?.08:.22),-.12,iron);
    rect(x,x+.145,7.29,top(x),-.17,iron);
    k.quad(p(x,7.3,-.17),p(x,top(x),-.17),p(x,top(x),.068),p(x,7.3,.068),fin,new Vector3(-1,0,0));
    k.quad(p(x,top(x),-.07),p(xx,top(xx),-.07),p(xx,top(xx)+.17,-.07),p(x,top(x)+.17,-.07),fin,n);
  }
  const l=a+length*18/48,r=a+length*30/48;
  k.quad(p(l,7.28,.12),p(r,7.28,.12),p(r,7.28,1.76),p(l,7.28,1.76),'paint:#9e9586',new Vector3(0,-1,0));
  for(const x of [l,r])k.quad(p(x,.04,.12),p(x,.04,1.76),p(x,7.28,1.76),p(x,7.28,.12),panel,new Vector3(x===l?1:-1,0,0));
  // The banks wrap the two ends of the sunken gallery; the inner flanks
  // taper to the central paving. Sample the low slopes along both directions.
  for(const [lo,hi] of [[a,l],[r,b]]){
    const bank=(u:number,v:number)=>{
      const x=lo+(hi-lo)*u,z=1206.66-(1-v)*12.66;
      const crest=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.53);
      return new Vector3(x,.10+6.44*crest*Math.sin(v*Math.PI*.49),z);
    };
    for(let i=0;i<12;i++)for(let j=0;j<5;j++){
      const A=bank(i/12,j/5),B=bank((i+1)/12,j/5),C=bank((i+1)/12,(j+1)/5),D=bank(i/12,(j+1)/5);
      k.face([A,B,C],'paint:#778361',UP);k.face([A,C,D],'paint:#778361',UP);
    }
  }
}
function addition(k:Kit){
  foldedSide(k,[414.70,1206.80],[414.70,1216.80],1,0,17.48,15.23,3);
  foldedSide(k,[414.70,1216.80],[416.85,1225.45],.97,-.24,15.23,14.94,3,true);
  foldedSide(k,[416.85,1225.45],[414.65,1226.35],.38,.92,14.94,16.10,2,true);
  foldedSide(k,[358.70,1207.10],[358.60,1227.80],-1,-.005,18.35,15.65,6);
  portal(k,414.65,1226.35,5.52,1);
  portal(k,358.82,1227.82,5.14,-1);
  northGallery(k);
  const p=(x:number,y:number,z:number)=>new Vector3(x,y,z);
  const h=(x:number,z:number)=>14.88+1.68*Math.abs((x-386.70)/28)+Math.max(0,1-(z-1207.18)/10)*(.77+.21*Math.abs((x-386.70)/28));
  const at=(x:number,z:number)=>p(x,h(x,z),z);
  // Three paired triangular rooflights. Their high edges face the inner trough;
  // each terminates on the deck before the precast parapet.
  for(const [outer,inner] of [[358.70,386.70],[414.70,386.70]]){
    const inset=outer+(inner-outer)*.16,near=inner+(outer-inner)*.07;
    for(let j=0;j<3;j++){
      const z0=1207.18+j*6.33,z1=z0+6.33;
      k.quad(at(outer,z0),at(inner,z0),at(inner,z1),at(outer,z1),'paint:#959b9f',UP);
      const foot0=at(inset,z0+.45),foot1=at(inset,z1-.48);
      const t0=at(near,z0+.55),t1=at(near,z1-.48);
      for(const v of [foot0,foot1,t0,t1])v.y+=.075;
      const peak=t1.clone().addScaledVector(UP,3.08);
      k.face([foot0,peak,foot1],'paint:#dee1e0',UP);
      k.face([foot0,t0,peak],'paint:#c9cfd2',UP);
      k.face([t0,t1,peak],'paint:#687d85');
      k.face([foot1,t1,peak],'paint:#66737a');
    }
  }
  k.face([at(414.70,1216.80),p(416.85,14.94,1225.45),at(414.70,1226.17)],'paint:#979b9d',UP);
  // The pale approach passes beneath the east cantilever and along the historic return.
  k.face([p(412.05,.125,1225.88),p(415.14,.125,1215.34),p(429.55,.072,1217.25),p(435.10,.066,1227.25),p(432.70,.07,1234.86),p(423.27,.10,1234.86),p(422.66,.115,1231.96),p(412.05,.125,1231.96)],'concrete:#c7c3bc',UP);
  for(const [x,z,w,d,h] of [[423.81,1237.77,1.92,9.18,.16],[423.39,1237.77,1.08,9.03,.29]]){
    k.box({cx:x,cz:z,w,d},.035,h,'concrete:#aaa499','concrete:#c7c2b7');
  }
  // Close the northern parapet returns between the glass ends and the roof.
  for(const x of [358.70,414.70]){
    k.face([p(x,18.12,1207.13),at(x,1210.03),at(x,1207.18)],fin);
  }
  k.box({cx:386.69,cz:1229.48,w:50.65,d:6.61},.04,14.38,panel,'paint:#838e72');
  k.box({cx:385.86,cz:1241.07,w:40.71,d:16.50},.06,12.60,brick,'paint:#8e9475');
  for(const x of [367.15,378.42,389.69,401.00]){
    k.box({cx:x,cz:1240.12,w:.57,d:14.33},12.61,12.84,'paint:#b8b7ac','paint:#d1cfc4');
  }
  // Louvered plant screens are visible above the east and west bays in v5 and v8.
  for(const x of [361.35,410.8]){
    const f=k.edge(x,1214.95,x,1224.88,[x<386?-1:1,0]);
    for(const y of [17.21,19.00])k.boxF(f,0,y,f.len,.11,-.11,.09,seam);
    for(let t=.05;t<f.len;t+=.32)
      k.boxF(f,t,16.55,.095,2.71,-.19,.06,'paint:#53575a');
  }
}
const model:BuildingModel={
  name:'Daniels Building',
  facades,
  views:[
  {
    "label": "Daniels ceremonial south, restored frontage",
    "imageSize": [
      1200,
      900
    ],
    "cam": [
      385.29,
      2.02,
      1364.05
    ],
    "look": [
      384.83,
      6.8,
      1334.05
    ],
    "fov": 40.61,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/galleries/south_face-web_0.jpg"
  },
  {
    "label": "MacCallum, southwest residence and tower, 2016",
    "imageSize": [
      1368,
      922
    ],
    "cam": [
      336.2,
      1.23,
      1292.08
    ],
    "look": [
      357.76,
      7.23,
      1271.22
    ],
    "fov": 71.87,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/galleries/nov-16-6.dan-163-9.jpg"
  },
  {
    "label": "MacCallum, west dining gable and residence bays, 2016",
    "imageSize": [
      2609,
      1679
    ],
    "cam": [
      311.06,
      1.45,
      1245.38
    ],
    "look": [
      341.02,
      6.6,
      1243.74
    ],
    "fov": 65.7,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/galleries/nov-16-5.dan-164-1a.jpg"
  },
  {
    "label": "West completed plaza, wedge entrance and dining gable",
    "imageSize": [
      1800,
      1350
    ],
    "cam": [
      325.89,
      1.6,
      1232.74
    ],
    "look": [
      355.47,
      11.35,
      1227.75
    ],
    "fov": 62.83,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/galleries/750.018_0.jpg"
  },
  {
    "label": "Horner, east portal and lecture gable",
    "imageSize": [
      1166,
      778
    ],
    "cam": [
      450.83,
      1.6,
      1230.38
    ],
    "look": [
      420.86,
      12.85,
      1228.9
    ],
    "fov": 77.57,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/news/22_daniels_exterior_jh_copy.jpg"
  },
  {
    "label": "East elevated plaza, historic return and folded wall",
    "imageSize": [
      1230,
      778
    ],
    "cam": [
      453.01,
      9.63,
      1217.19
    ],
    "look": [
      423.27,
      10.87,
      1221.07
    ],
    "fov": 97.9,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/galleries/750.007_edit-web.jpg"
  },
  {
    "label": "MacCallum, lecture gable and secondary spire, 2016",
    "imageSize": [
      1295,
      921
    ],
    "cam": [
      447.62,
      3.73,
      1261.4
    ],
    "look": [
      420.17,
      8.94,
      1249.29
    ],
    "fov": 67.76,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/galleries/nov-16-2.dan-164-12.jpg"
  },
  {
    "label": "North gallery at dusk, University completed view",
    "imageSize": [
      1800,
      1350
    ],
    "cam": [
      386.12,
      2.02,
      1153.86
    ],
    "look": [
      386.46,
      8.29,
      1183.85
    ],
    "fov": 57.62,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/programs/750.138.jpg"
  },
  {
    "label": "Hadal, folded roof from the east, May 2023",
    "imageSize": [
      960,
      702
    ],
    "cam": [
      533.4,
      55.77,
      1212.63
    ],
    "look": [
      503.73,
      47.26,
      1217.1
    ],
    "fov": 58.85,
    "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Daniels_Building_at_One_Spadina_Crescent_Toronto_May_27_2023.jpg/960px-Daniels_Building_at_One_Spadina_Crescent_Toronto_May_27_2023.jpg"
  },
  {
    "label": "Muraz, roof folds from the north",
    "imageSize": [
      1102,
      826
    ],
    "cam": [
      392.54,
      90.26,
      1038.38
    ],
    "look": [
      391.54,
      85.71,
      1068.36
    ],
    "fov": 79.38,
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/news/michaelmuraz-facultyofarchitecture01-1102px_0.jpg"
  }
  ,{"label":"East plaza pedestrian approach, Haydenmlh September 2020","ref":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/East_Side_of_1_Spadina_Crescent.jpg/960px-East_Side_of_1_Spadina_Crescent.jpg","imageSize":[960,640],"cam":[441.2,1.7,1215.8],"look":[415.5,13.69,1225.57],"fov":80.93}
  ,{"label":"East plaza, closer pedestrian junction check","ref":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/East_Side_of_1_Spadina_Crescent.jpg/960px-East_Side_of_1_Spadina_Crescent.jpg","imageSize":[960,640],"cam":[435.6,1.7,1214.7],"look":[413.6,10.37,1233.16],"fov":87}
],
  build(k){heritage(k);addition(k);}
};
export default model;
