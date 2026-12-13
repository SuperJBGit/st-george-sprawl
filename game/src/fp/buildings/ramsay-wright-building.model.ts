import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Kit,Frame,V2} from '../kit/kit';

const brick='brick:#b69676,#a18b73', charcoal='longBrick:#626769,#676968';
const concrete='concrete:#c9c8be', trim='paint:#aeb7ba',roof='concrete:#74787a';
const glass='glass:#6a7980',green='copper:#679588';
const dialog='https://dialogdesign.ca/wp-content/uploads/projects/Ramsay-Wright-Image3-2600x1734.jpg';
const hrc='https://images.squarespace-cdn.com/content/v1/5685cc770ab377ae44d74ccc/1592576381711-57GKNWC267BN3XUE26VP/Abaco-Glass-Ramsay-Wright-Labs-Reno-3.jpg';
const huron='https://commons.wikimedia.org/wiki/File:Ramsay_Wright_Laboratories.JPG';
function skin(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=0){
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function lights(k:Kit,f:Frame,t:number,y:number,w:number,h:number,cols:number,z=.03,rows=1){
  k.window(f,t,y,w,h,{glass,frame:trim,panes:[cols,rows],surround:trim,sw:.06,sill:'',z});
}
function range(k:Kit,f:Frame,height:number,bays:number,columns:number,doorBay=-1,huronBand=false){
  const pitch=f.len/bays, belt=7.55;
  const bandSill=height-3.72,bandHead=height-2.18;
  skin(k,f,0,belt,f.len,(huronBand?bandSill:height)-belt,brick);
  if(huronBand){
    // SimonP's southwest view separates a shaded clerestory from the three sash rows.
    // The masonry above bridges over the fins. The slot turns the south corner.
    skin(k,f,0,bandHead,f.len,height-bandHead,brick);
    skin(k,f,0,bandSill,f.len,bandHead-bandSill,'paint:#736e61',-.36);
    k.quad(k.at(f,0,bandSill),k.at(f,f.len,bandSill),k.at(f,f.len,bandSill,-.36),
      k.at(f,0,bandSill,-.36),concrete,new Vector3(0,1,0));
    k.quad(k.at(f,0,bandHead),k.at(f,f.len,bandHead),k.at(f,f.len,bandHead,-.36),
      k.at(f,0,bandHead,-.36),brick,new Vector3(0,-1,0));
    const divisions=42;
    for(let i=0;i<divisions;i++){
      const t=(i+.48)*f.len/divisions;
      k.boxF(f,t,bandSill+.008,.14,bandHead-bandSill-.016,-.34,-.045,'concrete:#d5c5aa');
    }
  }
  for(let bay=0;bay<bays;bay++){
    const t=bay*pitch,depth=bay===doorBay?-1.32:-.30;
    skin(k,f,t,.015,pitch,7.548,charcoal,depth);
    lights(k,f,t+.27,5.95,pitch-.54,1.40,4,depth+.03);
    if(bay!==doorBay)lights(k,f,t+.28,1.16,pitch-.56,2.52,4,depth+.035,2);
    k.boxF(f,t+.015,.04,.35,7.50,-1.33,.12,concrete);
  }
  k.boxF(f,f.len-.29,.05,.28,7.48,-1.30,.115,concrete);
  // Pale plinth and capping under Huron and plaza curtain wall.
  if(doorBay<0)k.boxF(f,0,.018,f.len,.691,-.32,.011,concrete);
  else for(const [start,w] of [[0,pitch],[pitch*2,f.len-2*pitch]])k.boxF(f,start,.019,w,.685,-.318,.012,concrete);
  k.boxF(f,0,7.55,f.len,.16,-1.35,.10,concrete);
  for(let row=0;row<(huronBand?3:4);row++)for(let i=0;i<columns;i++){
    const spacing=f.len/columns,top=9.28+row*(huronBand?3.89:(height-11.45)/3);
    lights(k,f,(i+.19)*spacing,top,spacing*.60,1.57,1);
  }
  if(!huronBand) k.boxF(f,-.07,height+.015,f.len+.14,.20,-.60,.33,'paint:#4f5555');
}
function rail(k:Kit,f:Frame,t:number,d0:number,d1:number,y0:number,y1:number){
  for(const [d,y] of [[d0,y0],[d1,y1]])k.boxF(f,t,y,.045,.95,d,d+.045,trim);
  k.face([k.at(f,t,y0+.90,d0),k.at(f,t,y1+.90,d1),k.at(f,t,y1+.96,d1),k.at(f,t,y0+.96,d0)],trim);
}
function entry(k:Kit,f:Frame,start:number,width:number,level:number,back:number){
  lights(k,f,start+.12,level,width-.24,2.34,4,back+.045);
  lights(k,f,start+.13,level+2.42,width-.26,.49,4,back+.048);
  k.boxF(f,start-.12,level+3.00,width+.24,.22,back+.02,1.37,'metal:#90999b');
  for(const x of [start+.10,start+width-.18]) k.boxF(f,x,level+.045,.09,2.93,1.15,1.26,trim);
  k.boxF(f,start-.54,.025,width+1.08,level-.026,back-.01,1.62,concrete);
  const count=6;
  for(let i=0;i<count;i++) k.boxF(f,start-.77,.012,width+1.54,(count-i)*level/(count+1),1.65+i*.31,1.94+i*.31,concrete);
  for(const x of [start-.39,start+width/2,start+width+.38])rail(k,f,x,1.55,3.38,level,.22);
}
function plazaApproach(k:Kit,f:Frame){
  // DIALOG shows the upper walk behind the descending return and a common turn
  // at the far end. Widths and rise are fitted to the existing threshold.
  const near=12.73,turn=23.28,outer=3.53;
  const runs=[
    {d0:.11,d1:1.70,top:1.04,end:.57},
    {d0:1.81,d1:outer,top:.08,end:.57}
  ];
  const up=new Vector3(0,1,0);
  for(const {d0,d1,top,end} of runs){
    const at=(x:number,d:number,offset=0)=>k.at(f,x,top+(x-near)*(end-top)/(turn-near)+offset,d);
    k.quad(at(near,d0),at(turn,d0),at(turn,d1),at(near,d1),concrete,up);
    k.quad(at(near,d1),at(turn,d1),at(turn,d1,-.12),at(near,d1,-.12),concrete,f.n);
    k.quad(at(near,d0,-.12),at(turn,d0,-.12),at(turn,d1,-.12),at(near,d1,-.12),
      concrete,new Vector3(0,-1,0));
    k.quad(at(near,d0),at(turn,d0),at(turn,d0,-.12),at(near,d0,-.12),concrete,f.n.clone().negate());
    // Low concrete supports show through the open rails in the DIALOG approach.
    for(const x of [14.0,17.8,21.6]){
      const underside=at(x,(d0+d1)/2,-.12).y;
      if(underside>.04)k.boxF(f,x,.012,.21,underside-.012,d0+.30,d1-.30,concrete);
    }
    for(const d of [d0,d1]){
      for(const h of [.11,.87,1.0])
        k.quad(at(near,d,h),at(turn,d,h),at(turn,d,h+.037),at(near,d,h+.037),trim,f.n);
      for(let i=0;i<=48;i++){
        const x=near+(turn-near)*i/48;
        k.boxF(f,x,at(x,d).y,i%8===0?.039:.018,.998,d-.014,d+.014,trim);
      }
    }
  }
  k.boxF(f,turn,.448,1.68,.122,.11,outer,concrete);
  k.boxF(f,turn+.72,.012,.26,.436,.40,outer-.31,concrete);
  for(const d of [.11,outer]){
    k.boxF(f,turn,.57+.99,1.69,.047,d-.027,d+.025,trim);
    for(let i=1;i<=8;i++)k.boxF(f,turn+i*.207,.574,.025,.979,d-.016,d+.018,trim);
  }
  for(let i=0;i<=16;i++)k.boxF(f,turn+1.65,.575,.031,.978,.11+i*.21,.137+i*.21,trim);
  k.boxF(f,turn+1.65,1.558,.04,.044,.11,outer,trim);
  // Raised stair apron wraps the two outer treads in front of the narrower flight.
  for(let i=0;i<2;i++)
    k.boxF(f,5.32+i*.25,.018,8.47-i*.50,.115+i*.12,3.52-i*.31,3.82-i*.31,concrete);
  // Lined underside behind the canopy fascia, with recessed strip lights.
  const soffit='paint:#8c8982';
  for(let i=0;i<5;i++){
    const x=6.84+i*1.086;
    k.boxF(f,x,4.00,1.07,.033,-1.24,1.34,soffit);
    k.boxF(f,x+.49,3.984,.075,.012,-.57,.78,'paint:#ebe1c9');
  }
}
const north: V2=[590.16,893.40],turn:V2=[590.05,881.76],joint:V2=[648.41,892.96];
const ne:V2=[679.48,892.95],se:V2=[679.71,913.45],linkA:V2=[656.82,884.74],linkB:V2=[656.90,893.12];
const sw:V2=[570.35,919.36],nw:V2=[570,881.91];
function auditorium(k:Kit,outline:V2[]){
  const top=6.21;
  k.prism(outline,.015,top,brick,roof);
  const cap=outline.map(([x,z]):V2=>[659+(x-659)*.946,869.5+(z-869.5)*.935]);
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length,a=outline[i],b=outline[j],f=k.edge(...a,...b);
    skin(k,f,0,.045,f.len,1.06,concrete,.021);
    skin(k,f,0,top-.52,f.len,.49,'paint:#cacbc4',.036);
    const p=(xy:V2,y:number)=>new Vector3(xy[0],y,xy[1]);
    k.quad(p(a,top+.016),p(b,top+.016),p(cap[j],top+1.85),p(cap[i],top+1.85),green,f.n);
    if(Math.min(a[0],b[0])>668){
      for(let t=.18;t<f.len;t+=2.5)k.boxF(f,t,1.17,.11,4.4,-.04,.11,brick);
    }
  }
  k.face(cap.map(([x,z])=>new Vector3(x,top+1.86,z)),green,new Vector3(0,1,0));
}

// April St George sequence. The Sidney Smith edge occludes the next bay.
// South frame starts at the eastern corner and runs west.
function southEnd(k:Kit,f:Frame,high:number){
 const span=9.71,base=7.55, pitch=1.256, width=.753;
 const dark='paint:#443e39',pale='paint:#e2dacc',metal='paint:#92897b';
 const panel=(x:number,y:number,w:number,h:number,m:string,d=0)=>skin(k,f,x,y,w,h,m,d);
 const box=(x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
 const at=(x:number,y:number,d:number)=>k.at(f,x,y,d);
 const vertical=(x:number,y:number,h:number,back:number,s:number,m:string)=>{
   k.quad(at(x,y,0),at(x,y,back),at(x,y+h,back),at(x,y+h,0),m,f.u.clone().multiplyScalar(s));
 };
 const horizontal=(x:number,y:number,w:number,back:number,s:number,m:string)=>{
   k.quad(at(x,y,0),at(x+w,y,0),at(x+w,y,back),at(x,y,back),m,new Vector3(0,s,0));
 };
 panel(span,.02,f.len-span,high-.02,brick);
 let last=base;
 for(let row=0;row<4;row++){
   const sill=[9.41,12.545,15.756,18.899][row],h=1.382;
   panel(0,last,span,sill-last,brick);
   let edge=0;
   for(let j=0;j<7;j++){
     const x=.935+j*pitch;
     panel(edge,sill,x-edge,h,brick);
     vertical(x,sill,h,-.16,1,brick);
     vertical(x+width,sill,h,-.16,-1,brick);
     horizontal(x,sill+h,width,-.16,-1,dark);
     horizontal(x,sill,width,-.16,1,trim);
     panel(x,sill,width,h,dark,-.161);
     panel(x+.034,sill+.049,width-.068,h-.115,row>1?'paint:#faf3e5':'glass:#4f5353',-.147);
     for(const t of [x+.006,x+width-.036])box(t,sill,.03,h,-.158,-.128,metal);
     box(x-.024,sill-.056,width+.048,.067,-.16,.047,trim);
     edge=x+width;
   }
   panel(edge,sill,span-edge,h,brick);
   last=sill+h;
 }
 panel(0,last,span,high-last,brick);
 // Transom above dark spandrel with two light concrete piers below.
 panel(0,.018,span,base-.018,charcoal,-.322);
 vertical(0,.018,base-.018,-.323,1,brick);
 vertical(span,.018,base-.018,-.323,-1,brick);
 horizontal(0,base,span,-.33,-1,concrete);
 box(0,.022,span,.87,-.329,.028,concrete);
 for(const [x,w] of [[.09,2.75],[3.41,4.39],[8.38,1.22]]){
   lights(k,f,x,1.24,w,2.20,w>3?3:w>2?2:1,-.284,2);
   lights(k,f,x,5.97,w,1.42,w>3?3:w>2?2:1,-.284);
   box(x,1.138,w,.077,-.296,-.082,trim);
 }
 for(const x of [2.949,7.92])box(x,.06,.378,7.47,-.337,.178,'concrete:#c3b39a');
 box(0,7.46,span,.106,-.413,.172,concrete);
 box(0,high-.145,span,.146,-.27,.132,pale);
 // Only the visible strip of louvres behind the coping.
 box(.46,high+.012,span-.46,1.08,-1.55,-.99,dark);
 for(let i=0;i<8;i++)box(.46,high+.094+i*.114,span-.46,.048,-1.003,-.918,'paint:#565353');
 for(let x=.49;x<span;x+=1.218)box(x,high+.026,.087,1.071,-1.026,-.889,metal);
 box(.371,high+1.08,span-.281,.123,-1.61,-.83,roof);
}


// The renewal photo shows a boulder beside the lawn walk and black lanterns
// beyond both stair rails. Keep the mapped rack, curb lights and mature tree.
function forecourt(k:Kit){
 const rock='concrete:#a78169',x=605.04,z=880.98;
 const v=(i:number,top=false)=>{
   const a=i*Math.PI/3,r=[1,.92,.89,1,.79,.88][i%6]*(top?.78:1);
   return new Vector3(x+.60*r*Math.cos(a),top?[.42,.38,.34,.41,.32,.39][i%6]:.017,z+.395*r*Math.sin(a));
 };
 for(let j=0;j<6;j++){
   k.quad(v(j),v(j+1),v(j+1,true),v(j,true),rock,new Vector3(Math.cos((j+.5)*Math.PI/3),0,Math.sin((j+.5)*Math.PI/3)));
   k.face([v(j,true),v(j+1,true),new Vector3(x+.037,.46,z-.08)],rock,new Vector3(0,1,0));
 }
 const iron='paint:#272d2d';
 for(const t of [595.72,603.64]){
   const depth=889.12;
   k.ngon(t,depth,.169,.03,.132,iron,8,iron);
   k.ngon(t,depth,.087,.132,.81,iron,8,iron);
   k.ngon(t,depth,.049,.81,3.24,iron,7,iron);
   k.ngon(t,depth,.146,3.205,3.645,'glass:#bcc3bf',6,iron);
   for(let i=0;i<6;i++)k.ngon(t+.148*Math.cos(i*Math.PI/3),depth+.148*Math.sin(i*Math.PI/3),.015,3.212,3.65,iron,4);
   k.cone(t,depth,.219,3.64,3.78,iron,6);
   k.ngon(t,depth,.032,3.777,3.88,iron,5,iron);
 }
}

// Small deciduous trees on the Huron lawn in SimonP's winter frame.
function huronTrees(k:Kit){
 const wood='paint:#584a3f';
 for(const [z,h] of [[891.2,2.46],[899.76,2.69],[908.73,2.57]]){
   const x=567.34;
   k.ngon(x,z,.087,.02,h+.61,wood,6,wood);
   for(let j=0;j<4;j++){
     const a=j*2.4+z,v=new Vector3(Math.cos(a),0,Math.sin(a));
     const centre=new Vector3(x,h+j*.21,z),tip=centre.clone().addScaledVector(v,.804);tip.y+=1.91;
     const p=(i:number,b:boolean)=>new Vector3(Math.cos(i*Math.PI/2),0,Math.sin(i*Math.PI/2)).multiplyScalar(b?.014:.052).add(b?tip:centre);
     for(let i=0;i<4;i++)k.quad(p(i,false),p(i+1,false),p(i+1,true),p(i,true),wood);
     const ring=(i:number)=>new Vector3(.94*Math.cos(i*Math.PI/3),.24,.94*Math.sin(i*Math.PI/3)).add(tip);
     for(let i=0;i<6;i++){
       const m=['paint:#556738','paint:#425533','paint:#657844'][j%3];
       k.face([ring(i),ring(i+1),tip.clone().add(new Vector3(0,1.79,0))],m,new Vector3(0,1,0));
       k.face([ring(i),ring(i+1),tip.clone().add(new Vector3(0,-1.15,0))],m,new Vector3(0,-1,0));
     }
   }
 }
}

const model:BuildingModel={
  name:'Ramsay Wright Building',overlay:false,
  facades:[
    {label:'South street bay',a:se,b:[670,913.52],photos:2},
    {label:'Harbord plaza and entry',a:north,b:joint,photos:2},
    {label:'Plaza cross-wing return',a:turn,b:north,photos:2},
    {label:'St. George tall end',a:ne,b:se,photos:2},
    {label:'North return of street bar',a:linkB,b:ne,photos:1},
    {label:'Recessed east entrance link',a:linkA,b:linkB,photos:2},
    {label:'Auditorium east wall',a:[675.34,860.21],b:[675.55,880.05],photos:1},
    {label:'Huron cross-wing',a:nw,b:sw,photos:1},
    {label:'Blind south shoulder',a:sw,b:[590.22,919.32],photos:1}
  ],
  views:[
    {label:'DIALOG renewed Harbord landing',cam:[601.1,1.7,870.7],look:[601.8,7.52,893.4],fov:71,imageSize:[1000,667],ref:dialog},
    {label:'HRCx east end, auditorium and recessed link',cam:[704.5,1.67,874.1],look:[675.4,8.75,884.1],fov:85,imageSize:[940,627],ref:hrc},
    {label:'SimonP Huron southwest approach',cam:[550,1.66,938],look:[575,11.50,910.4],fov:66,imageSize:[960,720],ref:huron},
    {label:'St. George north return looking into the link',cam:[704.5,1.67,874.1],look:[675.4,4.38,885.56],fov:57,imageSize:[940,627],ref:hrc},
    {label:'Harbord ramp return and entry soffit',cam:[601.1,1.7,870.7],look:[599.78,2.38,893.4],fov:26,imageSize:[1000,667],ref:dialog},
    {label:'Harbord ramp turn across the raised landing',cam:[601.1,1.7,870.7],look:[605.41,2.71,893.4],fov:54,imageSize:[1000,667],ref:dialog},
    {"label": "South April", "cam": [705, 2.5, 985], "look": [698.48, 0.08, 914], "fov": 46, "imageSize": [1000, 750], "ref": "../map-pipeline/reference/photos/ramsay-wright-building/kartaview-25081669.jpg"},
    {"label": "SE slit April", "cam": [704, 2.5, 967], "look": [697.28, 1.82, 914], "fov": 46, "imageSize": [1000, 750], "ref": "../map-pipeline/reference/photos/ramsay-wright-building/kartaview-25081670.jpg"},
    {"label": "South low", "cam": [673, 1.32, 929], "look": [674, 5.2, 913], "fov": 76, "imageSize": [810, 540]},
    {"label": "SE low", "cam": [685.55, 1.32, 926], "look": [676, 5.6, 910], "fov": 83, "imageSize": [810, 540]},
    {"label": "St George low", "cam": [687, 1.32, 894], "look": [677, 4, 910], "fov": 82, "imageSize": [810, 540]},
    {"label": "Pier", "cam": [675.4, 1.32, 916.3], "look": [676, 3.2, 913], "fov": 78, "imageSize": [810, 540]},
    {"label": "Slit", "cam": [683, 1.32, 905], "look": [679, 6, 903], "fov": 81, "imageSize": [810, 540]},
    {"label": "West limit", "cam": [668, 1.32, 920], "look": [677, 5, 913], "fov": 80, "imageSize": [810, 540]},
    {"label": "Coping", "cam": [684.31, 1.32, 929], "look": [675, 16, 913], "fov": 60, "imageSize": [810, 540]},
    {"label": "Huron south", "cam": [564, 1.32, 925], "look": [570, 5, 902], "fov": 83, "imageSize": [810, 540]},
    {"label": "Huron north", "cam": [564, 1.32, 875], "look": [570, 4, 907], "fov": 79, "imageSize": [810, 540]},
    {"label": "Plaza west", "cam": [591, 1.32, 883], "look": [606, 3, 893], "fov": 80, "imageSize": [810, 540]},
    {"label": "Plaza east", "cam": [620, 1.32, 880], "look": [600, 3, 893], "fov": 82, "imageSize": [810, 540]},
    {"label": "Canopy", "cam": [599, 1.32, 890], "look": [600, 3.5, 893], "fov": 87, "imageSize": [810, 540]},
    {"label": "Link", "cam": [664, 1.32, 888], "look": [657, 3, 889], "fov": 76, "imageSize": [810, 540]},
    {"label": "Hall", "cam": [683, 1.32, 855], "look": [671, 3, 880], "fov": 87, "imageSize": [810, 540]},
    {"label": "West shoulder", "cam": [565, 1.32, 924], "look": [581, 5, 919], "fov": 79, "imageSize": [810, 540]},
    {"label": "South step", "cam": [682, 1.32, 929], "look": [649, 5, 920], "fov": 81, "imageSize": [810, 540]},
  ],
  build(k,{parts}){
    const inner=parts.find(p=>p.h===21.87)!;
    const coords=inner.r[0],point=(i:number):V2=>[coords[i*2],coords[i*2+1]];
    auditorium(k,Array.from({length:20},(_,i)=>point(i+6)));
    const high=22.43,westH=25.55;
    const plaza=k.edge(...north,...joint,[0,-1]);range(k,plaza,high,9,32,1);
    entry(k,plaza,6.94,5.25,1.04,-1.32);
    // DIALOG's Harbord landing photo shows pale stiles and a broad middle rail on the glazed leaves.
    const doorStart = 7.06, doorWidth = 5.01, leafWidth = doorWidth / 4;
    for (let leaf = 0; leaf < 4; leaf++) {
      const x = doorStart + leaf * leafWidth;
      k.boxF(plaza, x + .02, 1.06, .075, 2.29, -1.114, -.91, trim);
      k.boxF(plaza, x + leafWidth - .095, 1.06, .075, 2.29, -1.114, -.91, trim);
      k.boxF(plaza, x + .098, 2.07, leafWidth - .196, .18, -1.112, -.901, trim);
      k.boxF(plaza, x + .098, 1.08, leafWidth - .196, .10, -1.112, -.9015, trim);
    }
    plazaApproach(k,plaza);forecourt(k);huronTrees(k);
    const side=k.edge(...turn,...north,[1,0]);range(k,side,westH,2,6);
    const west=k.edge(...nw,...sw,[-1,0]);range(k,west,westH,6,23,-1,true);
    const shoulder=k.edge(...sw,590.22,919.32,[0,1]);
    // The foremost sliver of the south wall shows a solid pale end panel
    // turning below the brick hood. World 55 hides most of the wall at grade.
    const returnWidth=1.55,bandSill=westH-3.72,bandHead=westH-2.18;
    skin(k,shoulder,returnWidth,.02,shoulder.len-returnWidth,westH-.02,brick);
    skin(k,shoulder,0,.02,returnWidth,bandSill-.02,brick);
    skin(k,shoulder,0,bandHead,returnWidth,westH-bandHead,brick);
    skin(k,shoulder,0,bandSill,returnWidth,bandHead-bandSill,'concrete:#c1ad95',-.09);
    k.boxF(shoulder,returnWidth-.052,bandSill+.008,.048,bandHead-bandSill-.016,-.10,-.001,brick);
    k.quad(k.at(shoulder,0,bandHead),k.at(shoulder,returnWidth,bandHead),
      k.at(shoulder,returnWidth,bandHead,-.10),k.at(shoulder,0,bandHead,-.10),brick,new Vector3(0,-1,0));
    k.quad(k.at(shoulder,0,bandSill),k.at(shoulder,returnWidth,bandSill),
      k.at(shoulder,returnWidth,bandSill,-.10),k.at(shoulder,0,bandSill,-.10),concrete,new Vector3(0,1,0));
    const cross=parts.find(p=>p.h===25.55)!.r[0];
    for(let i=1;i<cross.length/2-1;i++){
      const j=i*2,a:V2=[cross[j],cross[j+1]],b:V2=[cross[j+2],cross[j+3]];
      if(a[1]>919 || b[1]>919 || (a[0]===turn[0]&&a[1]===turn[1]))continue;
      const f=k.edge(...a,...b);skin(k,f,0,.04,f.len,westH-.04,brick);
    }
    const east=k.edge(...ne,...se,[1,0]),middle=east.len/2;
    for(const [t,w] of [[0,middle-1.14],[middle+1.13,middle-1.13]]){
      skin(k,east,t,.03,w,high-.03,brick);skin(k,east,t,.04,w,.75,concrete,.01);
    }
    for(const t of [middle-1.19,middle+1.12])k.boxF(east,t,.03,.07,high-.03,-.505,.045,brick);
    skin(k,east,middle-1.13,.03,2.25,high-.03,'paint:#665941',-.478);
    for(let y=.5;y<high-1;y+=3.74)lights(k,east,middle-1.08,y,2.11,2.99,2,-.405);
    // Pale slab noses sit behind the masonry, ahead of the slit glazing.
    for(let y=3.68;y<high-.30;y+=3.74)k.boxF(east,middle-1.117,y,2.224,.214,-.43,-.106,concrete);
    k.boxF(east,-.13,high+.022,east.len+.26,.20,-1.3,.43,'paint:#4f5555');
    range(k,k.edge(...linkB,...ne,[0,-1]),high,4,13);
    const link=k.edge(...linkA,...linkB,[1,0]);
    skin(k,link,0,.02,link.len,5.64,charcoal,-.25);
    lights(k,link,.06,1.05,link.len-.12,4.28,7,-.21,2);
    entry(k,link,2.18,4.04,.96,-.06);
    for(const t of [.017,link.len-.129])k.boxF(link,t,.024,.108,5.658,-.363,.046,trim);
    k.boxF(link,0,5.64,link.len,.23,-8.48,.65,concrete);
    const south=k.edge(...se,590.17,914.12,[0,1]);southEnd(k,south,high);
    const flat=(poly:V2[],y:number)=>k.face(poly.map(([x,z])=>new Vector3(x,y,z)),roof,new Vector3(0,1,0));
    flat([[578.65,893.56],ne,se,[579.18,913.84]],high+.011);
    const neck=k.edge(...joint,...linkB,[0,-1]);
    skin(k,neck,0,5.89,neck.len,high-5.89,brick);
    const linkWest=k.edge(648.35,886.15,...joint,[-1,0]);
    skin(k,linkWest,0,.04,linkWest.len,5.59,charcoal);
    const transition=k.edge(643.26,882.96,648.35,886.15,[-1,0]);
    skin(k,transition,0,.04,transition.len,5.60,brick);
    flat([[643.26,882.96],[656.82,884.74],linkB,joint,[648.35,886.15]],5.91);
    flat(Array.from({length:cross.length/2},(_,i):V2=>[cross[i*2],cross[i*2+1]]),westH+.013);
    const tower=parts.find(p=>p.h===35.24)!.r[0];
    k.prism(Array.from({length:tower.length/2},(_,i):V2=>[tower[i*2],tower[i*2+1]]),high+.025,35.24,brick,roof);
  }
};
export default model;
