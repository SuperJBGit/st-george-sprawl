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
function machinery(k:Kit,f:Frame){
  band(k,f,28.74,5.02,-.01,.12,shadow);
  for(let y=29.1;y<33.6;y+=.42) band(k,f,y,.076,.13,.20,'paint:#687781');
  band(k,f,33.74,.20,.13,.92,shadow);
  for(let x=1.2;x<f.len-.5;x+=7.05)k.boxF(f,x,28.75,.46,4.94,.22,.52,slab);
}
function lobby(k:Kit,f:Frame){
  const pitch=f.len/10;
  const glass='paint:#657775', darkGlass='paint:#465d5e', aluminium='paint:#859191';
  for(let i=0;i<10;i++){
    const x=i*pitch;
    for(const [y,h] of [[.14,3.20],[3.49,1.61],[5.26,4.23]]){
      k.boxF(f,x+.009,y,pitch-.018,h,.014,.105,(i%3===1 && y>5)?glass:darkGlass);
      k.boxF(f,x+.025,y+.01,.055,h-.02,.108,.18,aluminium);
    }
  }
  for(const y of [3.36,5.13,8.96])band(k,f,y,.09,.182,.24,steel);
  band(k,f,9.58,.21,-.07,1.02,shadow);
  const tread='paint:#898781', nosing='paint:#acaaa4';
  const level=.78, left=1.05, right=20.38, nose=6.95;
  k.boxF(f,left,.012,right-left,level-.012,-.08,nose,tread);
  for(let i=0;i<5;i++){
    const y=level-(i+1)*.13, d=nose+.007+i*.38;
    k.boxF(f,left+.006,.015,right-left-.012,y-.015,d,d+.373,tread);
    k.boxF(f,left+.021,y-.039,right-left-.042,.035,d+.375,d+.395,nosing);
  }
  // Glazed leaves are set back behind the canopy lip. Slim side panels close the vestibule returns.
  const start=5.25,w=5.82;
  for(let i=0;i<4;i++){
    const t=start+i*w/4;
    // The 2025 College view shows the illuminated recess through the four lights.
    // Keep its depth schematic and preserve the photographed outer door plane.
    const innerFinish=i===0 || i===3?'paint:#9b927f':'paint:#716d61';
    k.boxF(f,t+.016,level+.013,w/4-.032,2.48,.185,.196,innerFinish);
    k.boxF(f,t+.24,level+.11,.032,2.30,.201,.215,steel);
    k.quad(k.at(f,t+.016,level+.013,.36),k.at(f,t+w/4-.016,level+.013,.36),
      k.at(f,t+w/4-.016,level+2.493,.36),k.at(f,t+.016,level+2.493,.36),'clearGlass:#b9cccb',f.n);
    k.boxF(f,t+.022,level+.02,.049,2.48,.37,.422,steel);
    k.boxF(f,t+.04,level+.83,w/4-.08,.043,.43,.46,steel);
  }
  for(const t of [start+w/2-.21,start+w/2+.19]) k.boxF(f,t,level+.84,.039,.57,.47,.54,steel);
  k.boxF(f,start,level+2.52,w,.075,.22,.45,steel);
  k.boxF(f,start+.013,level+2.61,w-.026,.63,.17,.30,glass);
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
function projectingRoom(k:Kit,f:Frame,x:number,y:number,w:number){
  k.boxF(f,x,y,w,.22,.70,2.25,shadow);
  k.boxF(f,x+.015,y+.23,w-.03,7.80,.78,2.20,'glass:#4c6771');
  for(let i=0;i<5;i++) laboratoryPane(k,f,x+.10+i*(w-.16)/5,y+.35,(w-.16)/5-.13,7.30,2.205,true);
  for(let i=0;i<=5;i++)k.boxF(f,x+.024+i*(w-.09)/5,y+.28,.044,7.65,2.21,2.26,steel);
  k.boxF(f,x+.02,y+4,w-.04,.10,2.27,2.31,slab);
  k.boxF(f,x+.02,y+8.04,w-.04,.12,.77,2.26,steel);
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
 facades:[south,east,west,north,northEnd,atrium].map(({label,a,b,photos})=>({label,a,b,photos})),
 views:[
  {label:'Ben Rahn · College Street winter elevation',cam:[995.8,25,1452],look:[998.9,25.7,1389],fov:61,imageSize:[1505,1920],ref:arch+'Studio-ben-rahn.jpg'},
  {label:'Donnelly Communications · December 2025 entrance',cam:[999,1.74,1421],look:[1002,10.9,1389],fov:84,imageSize:[1750,1167],ref:'https://thedonnellycentre.utoronto.ca/sites/default/files/styles/scale_width_1750/public/assets/news/image/unnamed_0.jpg?itok=atmi2zvP'},
  {label:'Tom Arban · east upper glazing above FitzGerald',cam:[1142,37,1367],look:[1015.4,39.0,1360.7],fov:32,imageSize:[1525,1920],ref:arch+'T.Arban_07.jpg'},
  {label:'Terri Meyer Boake · projecting west glass room',cam:[966,13.5,1313],look:[994,53.5,1342],fov:48,imageSize:[400,300],ref:'https://www.tboake.com/sustain_casestudies/ccbr/ccbr_05/DSCN9045_resize.JPG'},
  {label:'Discovery Lane · northwest tower and bridge',cam:[980,9.5,1317],look:[995,41.9,1333],fov:74,imageSize:[700,522],ref:'https://torontobuildings.files.wordpress.com/2010/10/img_1034.jpg?w=700'},
 ],
 build(k){
   for(const w of [south,east,west,north,northEnd]){
     const f=frame(k,w), bays=w===south?12:w===east||w===west?31:w===north?5:7;
     glazing(k,f,w,33.98,59.76,6,bays); machinery(k,f);
     if(w===south){glazing(k,f,w,9.82,28.60,4,bays);lobby(k,f);}
     if(w===east)glazing(k,f,w,21.0,28.60,2,bays);
     if(w===west){projectingRoom(k,f,5.4,49.28,8.65);projectingRoom(k,f,30.5,35.20,10.30);}
   }
   const f=frame(k,atrium);
   glazing(k,f,atrium,.18,21.95,5,5); atriumReturns(k,f);
   corner(k,south,false,west,true);
   corner(k,south,true,east,true);
   corner(k,east,false,northEnd,true);
   corner(k,northEnd,false,north,true);
   corner(k,north,false,west,false);
   roof(k);
 }
};
export default model;


