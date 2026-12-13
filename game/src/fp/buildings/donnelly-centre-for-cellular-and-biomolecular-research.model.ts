import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { laboratoryPane } from '../kit/laboratoryGlass';

type Wall = {label:string; a:V2; b:V2; out:V2; photos:number};
const south:Wall={label:'College forecourt · glass tower and vestibule',a:[994.12,1388.83],b:[1015.57,1388.73],out:[0,1],photos:3};
const east:Wall={label:'Queen’s Park · coloured laboratory glazing',a:[1015.18,1331.96],b:south.b,out:[1,0],photos:2};
const west:Wall={label:'West · fritted glass and projecting rooms',a:[993.72,1330.35],b:[994.11,1388.15],out:[-1,0],photos:3};
const north:Wall={label:'Discovery Lane · west half of dark north grid',a:west.a,b:[1002.56,1330.31],out:[0,-1],photos:1};
const northEnd:Wall={label:'Discovery Lane · stepped north grid',a:[1002.57,1332.02],b:east.a,out:[0,-1],photos:1};
const atrium:Wall={label:'College court · glazed Rosebrugh atrium end',a:[986.60,1387.90],b:[994.11,1387.84],out:[0,1],photos:2};
const steel='paint:#a6b4b8', shadow='paint:#35444b', slab='paint:#86989d', plant='paint:#a0a5aa';
const colours=['#93a95a','#516e7f','#d6c47e','#896d5f','#adc6b7','#5c758a','#b99761','#9dbbc6'];
const arch='https://behnisch.com/assets/135_The-Donnelly-Center/135_The-Donnelly-Center_Behnisch-Architekturbuero_';
function frame(k:Kit,w:Wall){const f=k.edge(...w.a,...w.b,w.out);return {...f,o:k.at(f,0,0,.34)}}
function band(k:Kit,f:Frame,y:number,h:number,near:number,far:number,mat:string){
  k.boxF(f,.005,y,f.len-.01,h,near,far,mat);
}
function glazing(k:Kit,f:Frame,wall:Wall,base:number,top:number,rows:number,bays:number){
  const rowHeight=(top-base)/rows, pitch=f.len/bays;
  const front=wall===south?1.03:.79;
  const isNorth=wall===north || wall===northEnd;
  for(let j=0;j<rows;j++){
    const y=base+j*rowHeight;
    for(let i=0;i<bays;i++){
      const x=i*pitch;
      const garden=wall===south && base>30 && ((i<3 && j>=3 && j<=4)||(i>=9 && j<2));
      const depth=garden ? .24 : front;
      if(isNorth) k.boxF(f,x+.012,y+.024,pitch-.024,rowHeight-.04,depth-.09,depth,'glass:#293d4c');
      else laboratoryPane(k,f,x+.012,y+.024,pitch-.024,rowHeight-.04,depth,wall===west || garden);
      if(garden && (i===2 || i===9)) k.boxF(f,i===2?x+pitch-.12:x,y+.024,.09,rowHeight-.08,.25,front,shadow);
      if(wall===east){
        const hash=Math.imul((i+1)*73856093 ^ (j+7)*19349663,0x45d9f3b);
        const c=colours[((hash ^ hash>>>16)>>>0)%colours.length];
        k.boxF(f,x+.045,y+.29,pitch-.09,.84,front+.011,front+.039,'paint:'+c);
      } else if(wall===west){
        // Screen-printed glazing reads as a blue-grey lower field at street distance.
        k.boxF(f,x+.04,y+.30,pitch-.08,1.03,front+.011,front+.035,'paint:#819b9e');
      }
      k.boxF(f,x+.013,y+.06,.047,rowHeight-.13,depth+.046,depth+.099,isNorth?shadow:steel);
      if(wall===south) k.boxF(f,x+.08,y+rowHeight*.66,pitch-.14,.05,front+.106,front+.15,slab);
    }
    band(k,f,y+.054,.15,front+.018,front+.128,slab);
  }
  band(k,f,top-.02,.16,front-.06,front+.15,steel);
}
function machinery(k:Kit,f:Frame,westFace=false){
  band(k,f,28.74,5.02,-.01,.12,westFace?'paint:#b8b9b2':shadow);
  for(let y=29.1;y<33.6;y+=.42) band(k,f,y,.076,.13,.20,westFace?'paint:#9aa3a4':'paint:#687781');
  band(k,f,33.74,.20,.13,.92,shadow);
  for(let x=1.2;x<f.len-.5;x+=7.05)k.boxF(f,x,28.75,.46,4.94,.22,.52,slab);
}
function lobby(k:Kit,f:Frame){
  const pitch=f.len/10;
  const aluminium='paint:#859191',glass='clearGlass:#b8cac9';
  // The camera sees a two-storey lobby behind one continuous outer screen.
  // The wall backing stays just in front of the baked City shell.
  const start=5.25,w=5.82,level=.78,outer=.39;
  k.boxF(f,0,.074,f.len,9.49,-.047,-.035,'paint:#aaa694');
  for(let i=0;i<10;i++){
    const x=i*pitch;
    for(const [y,h] of [[.14,3.19],[3.48,1.63],[5.25,4.25]]){
      const back=y>5?'paint:#c0b8a5':i<5?'paint:#b6a88e':'paint:#94988b';
      k.boxF(f,x+.008,y,pitch-.016,h,.004,.019,back);
      k.boxF(f,x+.18,y+.13,.075,h-.19,.029,.097,aluminium);
      if(y>5)k.boxF(f,x+.24,y+h-.24,pitch-.49,.057,.034,.103,'litSurface:#dbcba5');
      // Leave the entrance clear of a second pane in front of the door lights.
      const limits=y<5?[[x,Math.min(x+pitch,start)],[Math.max(x,start+w),x+pitch]]:[[x,x+pitch]];
      for(const [l,r] of limits)if(r-l>.045){
        k.quad(k.at(f,l+.01,y,outer),k.at(f,r-.01,y,outer),k.at(f,r-.01,y+h,outer),k.at(f,l+.01,y+h,outer),glass,f.n);
      }
      if(x<start || x>start+w || y>5)k.boxF(f,x+.025,y+.01,.055,h-.02,outer+.008,outer+.094,aluminium);
    }
  }
  for(let i=0;i<8;i++)k.boxF(f,12.6+i*.56,1.18+i*.29,.55,.11,.042,.166,'paint:#b4b0a2');
  for(const y of [3.36,5.13,8.96])band(k,f,y,.083,.49,.54,steel);
  band(k,f,9.58,.21,-.07,1.02,shadow);
  const tread='concrete:#99968d', nosing='concrete:#b4b2a7';
  const left=1.05,right=20.38,nose=4.14;
  k.boxF(f,left,.023,right-left,level-.023,-.08,nose,tread);
  const strip=(x0:number,x1:number,d0:number,d1:number,y0:number,y1:number,mat:string)=>{
    k.quad(k.at(f,x0,y0,d0),k.at(f,x1,y0,d0),k.at(f,x1,y1,d1),k.at(f,x0,y1,d1),mat);
  };
  // Two offset flights across parallel paths meet the broad top landing.
  for(const [lo,hi,offset] of [[2.12,10.05,0],[10.12,13.48,2.21]]){
    if(offset)k.boxF(f,lo,.024,hi-lo,level-.024,nose+.006,nose+offset,tread);
    for(let i=0;i<5;i++){
      const y=level-(i+1)*.13,d=nose+offset+.009+i*.38;
      k.boxF(f,lo+.008,.016,hi-lo-.016,y-.016,d,d+.374,tread);
      k.boxF(f,lo+.017,y-.033,hi-lo-.034,.028,d+.375,d+.397,nosing);
    }
  }
  const ramp0=14.34,ramp1=18.04,rampEnd=16.0;
  strip(ramp0,ramp1,nose+.008,rampEnd,level,.065,tread);
  for(const u of [ramp0,ramp1]){
    const at=(d:number,y:number)=>k.at(f,u,y,d);
    k.quad(at(nose+.009,.025),at(rampEnd,.025),at(rampEnd,.065),at(nose+.009,level),'concrete:#86847c');
    for(const h of [.54,.98])k.quad(at(nose+.009,level+h),at(rampEnd,.065+h),
        at(rampEnd,.105+h),at(nose+.009,level+h+.04),aluminium);
    for(let j=0;j<=5;j++){
      const t=j/5; k.boxF(f,u-.017,level+(.065-level)*t,.036,.995,nose+.015+(rampEnd-nose-.08)*t,nose+.055+(rampEnd-nose-.08)*t,steel);
    }
  }
  // Original planting-bed geometry beside the public paths. Heights follow grade.
  for(const [a,b,c,d] of [[.26,2.03,4.2,12.2],[10.45,13.37,8.48,15.85],[18.2,20.35,4.24,15.8]]){
    k.boxF(f,a,.027,b-a,.12,c,d,'concrete:#918e81');
    k.boxF(f,a+.082,.148,b-a-.164,.04,c+.084,d-.084,'paint:#646f51');
  }
  // Glazed leaves are set back behind the canopy lip. Slim side panels close the vestibule returns.

  for(let i=0;i<4;i++){
    const t=start+i*w/4;
    // The 2025 College view shows the illuminated recess through the four lights.
    // Keep its depth schematic and preserve the photographed outer door plane.
    const innerFinish=i===0 || i===3?'paint:#9b927f':'paint:#716d61';
    k.boxF(f,t+.016,level+.013,w/4-.032,2.48,.048,.062,innerFinish);
    k.boxF(f,t+.24,level+.11,.032,2.30,.201,.215,steel);
    k.quad(k.at(f,t+.016,level+.013,.36),k.at(f,t+w/4-.016,level+.013,.36),
      k.at(f,t+w/4-.016,level+2.493,.36),k.at(f,t+.016,level+2.493,.36),'clearGlass:#b9cccb',f.n);
    k.boxF(f,t+.022,level+.02,.049,2.48,.37,.422,steel);
    k.boxF(f,t+.04,level+.83,w/4-.08,.043,.43,.46,steel);
  }
  for(const t of [start+w/2-.21,start+w/2+.19]) k.boxF(f,t,level+.84,.039,.57,.47,.54,steel);
  k.boxF(f,start,level+2.52,w,.075,.22,.45,steel);
  k.quad(k.at(f,start,level+2.61,.355),k.at(f,start+w,level+2.61,.355),
    k.at(f,start+w,level+3.24,.355),k.at(f,start,level+3.24,.355),glass,f.n);
  // Fixed overlights fill the strip between the door transom and the floor beam.
  k.quad(k.at(f,start,level+3.26,.39),k.at(f,start+w,level+3.26,.39),
    k.at(f,start+w,5.11,.39),k.at(f,start,5.11,.39),glass,f.n);
  for(const t of [start-.14,start+w+.04])k.boxF(f,t,level+.01,.094,3.25,.13,.74,shadow);
  k.boxF(f,start-.64,level+3.29,w+1.28,.22,.12,2.81,shadow);
  for(const t of [start+.55,start+w-1.6])k.boxF(f,t,level+3.267,1.02,.018,1.46,1.58,'paint:#d4d0bc');
  for(const t of [left+.13,right-.18]){
    for(let d=.85;d<nose;d+=1.42)k.boxF(f,t,level+.012,.042,1.0,d,d+.043,steel);
    for(const y of [level+.53,level+1.03])k.boxF(f,t-.008,y,.057,.044,.77,nose,steel);
  }
  for(const x of [1.03,12.12,20.03]){
    const p=k.at(f,x,0,.56);k.ngon(p.x,p.z,.18,level+.012,9.55,slab,12);
  }
}
function forecourtBirches(k:Kit,f:Frame){
  const bark='wood:#c6c2b3';
  const limb=(x:number,z:number,y:number,dx:number,dz:number,h:number,r:number,tip:number)=>{
    for(let j=0;j<7;j++){
      const a=j*2*Math.PI/7,b=(j+1)*2*Math.PI/7;
      const p=(angle:number,t:number)=>{
        const radius=r+(tip-r)*t;
        return k.at(f,x+t*dx+radius*Math.cos(angle),y+h*t,z+t*dz+radius*Math.sin(angle));
      };
      k.quad(p(a,0),p(b,0),p(b,1),p(a,1),bark);
    }
  };
  for(const [x,z] of [[1.0,7.6],[1.38,10.8],[11.81,13.65],[19.16,9.6]]){
    for(const [dx,dz,h] of [[-.57,.14,5.7],[.42,.34,6.8],[.19,-.41,5.1]]){
      limb(x,z,.17,dx,dz,h,.092,.046);
      for(const sign of [-1,1]){
        limb(x+dx,z+dz,.17+h,sign*.64,dz*.75,1.8,.046,.012);
        const c=k.at(f,x+dx+sign*.63,.17+h+1.62,z+dz*1.75);
        k.dome(c.x,c.z,.66,c.y,.82,'paint:#657447',8,3);
      }
    }
  }
}
// Level 6 link in U of T's existing-site report, above the low City 909/911 connector.
// Only the enclosed link is authored here. The independent MSB and Rosebrugh shells retain their faces.
const bridge:Wall={label:'Discovery Lane · glazed level six link',a:[993.46,1315.52],b:[993.57,1330.35],out:[-1,0],photos:1};
const laneEnd:Wall={label:'Discovery Lane · historic upper return on City 60',a:[985.92,1326.87],b:[993.69,1326.83],out:[0,-1],photos:1};
function laneHistoricEnd(k:Kit){
  const f=frame(k,laneEnd),width=6.22;
  // Only the high masonry beside the link appears above the lane in the source.
  // The neighbouring historic wall west of this edge belongs to Rosebrugh.
  const masonry='brick:#7e6a58,#705f53', trim='ashlar:#8f8171';
  const apertures=[.59,2.71,4.83].map(t=>k.outline(t,16.75,.99,2.12,'round'));
  const on=(p:V2)=>k.at(f,...p,.036);
  k.face(k.outline(.016,12.98,width,8.89).map(on),masonry,f.n,apertures.map(path=>path.map(on)));
  for(const [i,path] of apertures.entries()){
    const t=.59+i*2.12;
    k.face(path.map(p=>k.at(f,...p,-.144)),'glass:#4e504c',f.n);
    for(const [j,p] of path.entries()){
      const q=path[(j+1)%path.length];
      k.quad(on(p),on(q),k.at(f,...q,-.144),k.at(f,...p,-.144),trim);
    }
    k.boxF(f,t+.46,16.78,.045,1.94,-.131,-.092,'paint:#52483d');
    k.boxF(f,t+.035,18.08,.92,.049,-.124,-.079,'paint:#52483d');
    k.boxF(f,t-.045,16.67,1.08,.077,.022,.11,trim);
  }
  for(const y of [15.87,20.45,21.6])k.boxF(f,.01,y,width,.12,.041,.144,trim);
}
function laneBridge(k:Kit){
  const westFace=k.edge(...bridge.a,...bridge.b,bridge.out);
  const width=3.08,deck=18.32,head=21.42,frame='paint:#aeb7b6';
  k.boxF(westFace,-.02,deck,westFace.len+.04,.28,-width-.035,.04,'paint:#3c4648');
  k.boxF(westFace,-.017,head,westFace.len+.034,.14,-width-.022,.022,frame);
  for(const d of [0,-width]){
    const n=d===0?1:-1,pitch=westFace.len/8;
    const box=(t:number,y:number,w:number,h:number,a:number,b:number,mat:string)=>
      k.boxF(westFace,t,y,w,h,Math.min(d+n*a,d+n*b),Math.max(d+n*a,d+n*b),mat);
    for(let i=0;i<8;i++){
      const t=i*pitch;
      box(t+.014,deck+.31,pitch-.028,head-deck-.33,-.09,-.053,'glass:#789398');
      box(t+.014,deck+.35,pitch-.028,.34,-.041,-.023,'paint:#84999b');
      box(t+.018,deck+.29,.056,head-deck-.29,-.021,.055,frame);
    }
    for(const y of [deck+.74,head-.15])box(.01,y,westFace.len-.02,.06,-.009,.076,frame);
  }
}
function atriumReturns(k:Kit,f:Frame){
  // Bridge the set-out from the projected curtain glass back to the actual City corners.
  const left=k.at(f,0,0,.79),right=k.at(f,f.len,0,.79);
  const joins=[
    k.edge(986.34,1388.58,left.x,left.z,[-1,1]),
    k.edge(right.x,right.z,994.14,1389.44,[1,0]),
    k.edge(994.14,1389.44,994.14,1390.24,[-1,0]),
    k.edge(994.14,1390.24,994.48,1390.24,[0,1])
  ];
  for(const g of joins){
    k.boxF(g,0,.025,g.len,22.04,-.035,.014,shadow);
    for(let i=0;i<5;i++){
      const y=.18+i*(21.95-.18)/5;
      k.boxF(g,.008,y+.10,g.len-.016,4.12,.019,.044,'paint:#708995');
      k.boxF(g,.005,y+.05,g.len-.01,.095,.048,.083,slab);
    }
  }
}
function collegeHistoricEnd(k:Kit,f:Frame){
  const brick='brick:#846f59,#796753',cut='ashlar:#999181',back='glass:#4e504c';
  const openings:{t:number;y:number;round:boolean}[]=[];
  for(const y of [2.45,7.28,12.19,16.72])for(const t of [1.13,4.79])openings.push({t,y,round:y>16});
  const toWorld=(p:V2)=>k.at(f,...p,.76);
  const paths=openings.map(({t,y,round})=>k.outline(t,y,1.03,2.39,round?'round':'rect'));
  k.face(k.outline(.01,.12,f.len-.24,20.23).map(toWorld),brick,f.n,paths.map(path=>path.map(toWorld)));
  for(const [i,path] of paths.entries()){
    const {t,y}=openings[i];
    k.face(path.map(p=>k.at(f,...p,.55)),back,f.n);
    for(const [j,p] of path.entries()){
      const q=path[(j+1)%path.length];
      k.quad(k.at(f,...p,.76),k.at(f,...q,.76),k.at(f,...q,.55),k.at(f,...p,.55),cut);
    }
    k.boxF(f,t+.47,y+.025,.053,2.18,.566,.602,'paint:#594c40');
    k.boxF(f,t+.025,y+1.46,.98,.059,.57,.62,'paint:#594c40');
    k.boxF(f,t-.065,y-.103,1.16,.10,.72,.87,cut);
  }
  for(const y of [15.99,19.77,20.17])k.boxF(f,0,y,f.len-.22,.12,.74,.89,cut);
  for(let i=0;i<5;i++){
    const a=i*(f.len-.24)/5,b=(i+1)*(f.len-.24)/5;
    k.quad(k.at(f,a,20.38,.78),k.at(f,b,20.38,.78),k.at(f,b,22.12,-1.12),
      k.at(f,a,22.12,-1.12),'glass:#788c90');
    k.quad(k.at(f,a,20.39,.79),k.at(f,a+.043,20.39,.79),k.at(f,a+.043,22.14,-1.13),k.at(f,a,22.14,-1.13),steel);
  }
  // Back the short roof and upper strip over the top of the retained City mass.
  k.boxF(f,.006,20.34,f.len-.244,1.72,-.24,-.16,'paint:#7a807c');
  k.boxF(f,f.len-.214,.135,.207,21.81,.72,.805,shadow);
}
function westRibbon(k:Kit,f:Frame) {
  const base=22.02,height=6.48,count=31,pitch=f.len/count,lip=.81;
  band(k,f,base+.008,height-.016,.10,.12,shadow);
  for(let i=0;i<count;i++){
    const t=pitch*i,d=i<3||i>=27?.42:.61;
    k.boxF(f,t+.008,base+.035,pitch-.016,height-.07,d-.09,d-.012,'glass:#53676b');
    if(i>=3 && i<27)laboratoryPane(k,f,t+.024,base+.085,pitch-.045,height-.17,d,false);
    k.boxF(f,t+.009,base+.02,.049,height-.04,d+.008,d+.075,steel);
    k.boxF(f,t+.062,base+4.18,pitch-.075,.066,d+.015,d+.075,steel);
  }
  band(k,f,base-.12,.15,.11,lip,steel);
  band(k,f,base+height-.025,.15,.10,lip,slab);
}
function projectingRoom(k:Kit,f:Frame,x:number,y:number,w:number,h:number,front:number,panes:number){
  const lip=front+.055,pitch=(w-.16)/panes;
  k.boxF(f,x,y,w,.22,.70,lip,shadow);
  k.boxF(f,x+.015,y+.245,w-.03,h-.38,.78,front-.005,'glass:#4c6771');
  for(let i=0;i<panes;i++)laboratoryPane(k,f,x+.10+i*pitch,y+.35,pitch-.10,h-.55,front,true);
  for(let i=0;i<=panes;i++)k.boxF(f,x+.024+i*(w-.09)/panes,y+.28,.044,h-.49,front+.007,lip,steel);
  const rows=Math.max(2,Math.round(h/4.2));
  for(let row=1;row<rows;row++){
    const railY=y+h*row/rows;
    k.boxF(f,x+.022,railY,w-.044,.09,front+.063,front+.102,slab);
    for(const end of [x+.004,x+w-.029])k.boxF(f,end,railY,.025,.08,.90,front-.012,shadow);
  }
  k.boxF(f,x+.021,y+h-.105,w-.042,.105,.77,lip,steel);
}
function corner(k:Kit,w:Wall,atEnd:boolean,v:Wall,otherEnd:boolean){
  const f=frame(k,w),g=frame(k,v);
  const t=atEnd?f.len:0,s=otherEnd?g.len:0;
  const join=(y:number,h:number,d1:number,d2:number,material:string)=>{
    k.quad(k.at(f,t,y,d1),k.at(g,s,y,d2),k.at(g,s,y+h,d2),k.at(f,t,y+h,d1),material);
  };
  join(28.74,5.02,.12,.12,shadow);
  for(let row=0;row<6;row++){
    const h=(59.76-33.98)/6,y=33.98+row*h;
    join(y+.025,h-.045,w===south?1.03:.79,v===south?1.03:.79,'glass:#566c77');
    join(y+.054,.15,w===south?1.155:.915,v===south?1.155:.915,slab);
  }
}
function roof(k:Kit){
  // Long screen with radiused ends. The College frame fixes its narrow end.
  const pts:V2[]=[],x=1004.6,r=7.5;
  for(const [z,start] of [[1380,0],[1341,Math.PI]]){
    for(let j=0;j<=18;j++){const a=start+j*Math.PI/18;pts.push([x+r*Math.cos(a),z+r*Math.sin(a)]);}
  }
  k.prismOut(pts,59.98,66.88,plant,plant);
  for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length],f=k.edge(...a,...b);
    for(let t=.18;t<f.len;t+=.46)k.boxF(f,t,60.13,.038,6.55,.012,.034,slab);
  }
}
const model:BuildingModel={
 name:'Donnelly Centre for Cellular and Biomolecular Research',overlay:true,
 facades:[
   ...[south,east,west,north,northEnd,atrium,bridge,laneEnd].map(({label,a,b,photos})=>({label,a,b,photos})),
   {label:'West · lower glazed tier above Rosebrugh',a:west.a,b:west.b,photos:2},
   {label:'West · lower northern projecting room',a:[993.793,1341.20],b:[993.872,1352.90],photos:2},
   {label:'West · broad southern projecting room',a:[993.924,1360.60],b:[994.046,1378.70],photos:2},
 ],
 views:[
  {label:'Ben Rahn · College Street winter elevation',cam:[995.8,25,1452],look:[998.9,25.7,1389],fov:61,imageSize:[1505,1920],ref:arch+'Studio-ben-rahn.jpg'},
  {label:'Donnelly Communications · December 2025 entrance',cam:[999,1.74,1421],look:[1002,10.9,1389],fov:84,imageSize:[1750,1167],ref:'https://thedonnellycentre.utoronto.ca/sites/default/files/styles/scale_width_1750/public/assets/news/image/unnamed_0.jpg?itok=atmi2zvP'},
  {label:'Tom Arban · east upper glazing above FitzGerald',cam:[1142,37,1367],look:[1015.4,39.0,1360.7],fov:32,imageSize:[1525,1920],ref:arch+'T.Arban_07.jpg'},
  {label:'Terri Meyer Boake · projecting west glass room',cam:[966,13.5,1313],look:[994,53.5,1342],fov:48,imageSize:[400,300],ref:'https://www.tboake.com/sustain_casestudies/ccbr/ccbr_05/DSCN9045_resize.JPG'},
  {label:'Discovery Lane · northwest tower and bridge',cam:[978.693,1.72,1314.215],look:[987.628,12.564,1319.466],fov:50.247,imageSize:[700,522],ref:'https://torontobuildings.files.wordpress.com/2010/10/img_1034.jpg?w=700'},
  {label:'Behnisch booklet p7 · west broadside above Rosebrugh',cam:[828,43,1337],look:[994,44.5,1375.4],fov:35.8,imageSize:[910,1050],ref:'https://behnisch.com/assets/Publications/Donnelly-Center/toronto_booklet.pdf#page=7'},
  {label:'Behnisch booklet p10 · northwest approach and three room returns',cam:[969.6,1.72,1323],look:[992,44.1,1344],fov:38,imageSize:[910,1050],ref:'https://behnisch.com/assets/Publications/Donnelly-Center/toronto_booklet.pdf#page=10'},
 ],
 build(k){
   for(const w of [south,east,west,north,northEnd]){
     const f=frame(k,w), bays=w===south?12:w===east||w===west?31:w===north?5:7;
     glazing(k,f,w,33.98,59.76,6,bays); machinery(k,f,w===west);
     if(w===south){glazing(k,f,w,9.82,28.60,4,bays);lobby(k,f);}
     if(w===east)glazing(k,f,w,21.0,28.60,2,bays);
     if(w===west){
       westRibbon(k,f);
       projectingRoom(k,f,5.4,49.28,8.65,8.16,2.205,5);
       projectingRoom(k,f,10.85,34.05,11.70,8.96,2.27,6);
       projectingRoom(k,f,30.25,42.90,18.10,12.25,2.32,10);
     }
   }
   const f=frame(k,atrium);
   collegeHistoricEnd(k,f); atriumReturns(k,f);
   corner(k,south,false,west,true);
   corner(k,south,true,east,true);
   corner(k,east,false,northEnd,true);
   corner(k,northEnd,false,north,true);
   corner(k,north,false,west,false);
   forecourtBirches(k,frame(k,south));laneBridge(k);laneHistoricEnd(k);roof(k);
 }
};
export default model;


