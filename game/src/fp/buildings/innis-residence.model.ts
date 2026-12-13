import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const brick='brick:#b56d56,#ba9481',claret='paint:#a15a5b',stone='ashlar:#d8cabc';
const alloy='metal:#a2a3a0',dark='paint:#444947',pewter='paint:#b4b4ad',light='paint:#d4d2c6';
const glass='glass:#525958',roof='siding:#c7c7be',shutter='paint:#b9c4bd';
const aco='https://www.acotoronto.ca/images/buildings/Large/InnisCollegeResidence';
// Successive corners of the street portion of City 565, north to south.
// The low historic glazing nose between points 13 and 14 is built separately.
const street:V2[]=[[720.68,583.61],[720.66,585.38],[717.73,585.31],[717.68,587.26],[715.82,587.24],
 [715.74,593.38],[714.94,593.37],[714.87,598.76],[716.29,598.78],[716.22,604.58],[715.41,604.57],[715.35,609.22],
 [716.29,609.23],[716.43,612.98],[716.48,616.69],[716.48,620.64],[715.33,620.63],[715.28,625.28],
 [716.26,625.29],[716.21,628.88],[716.87,628.89],[716.84,630.89],[715.61,630.87],[715.55,635.74],
 [716.23,635.75],[716.15,642.08],[718.29,642.11],[718.26,644.42],[721.24,644.46]];
const portalCentre=614.84;
const shifted=(k:Kit,f:Frame,d:number):Frame=>({...f,o:k.at(f,0,0,d)});
function face(k:Kit,f:Frame,pts:V2[],d:number,m:string){
 k.face(pts.map(([x,y])=>k.at(f,x,y,d)),m,f.n);
}
function strip(k:Kit,f:Frame,y:number,h:number,d:number,m:string){
 k.boxF(f,.006,y,f.len-.012,h,-.05,d,m);
}
function sash(k:Kit,f:Frame,c:number,y:number,w:number,h:number,blind=false){
 const x=c-w/2;
 k.window(f,x,y,w,h,{glass,frame:dark,surround:dark,sw:.054,proj:.12,panes:[w>2.1?3:2,1],sill:'paint:#727875'});
 if(blind){
   const span=w*.57;
   k.boxF(f,x+.055,y+.11,span,h-.20,.103,.127,shutter);
 }
}
function streetBay(k:Kit,f:Frame,i:number){
 const projected=[6,10,16,22].includes(i),gable=i===6 || i===22;
 const base=1.04;
 strip(k,f,.03,base-.03,.008,stone);strip(k,f,base+.003,12.86-base,.015,brick);
 if(f.len<1.75)return;
 const broad=f.len>3.25;
 // Upper claret boxes overhang the lower brick bays. Both soffits face the sidewalk.
 const lowerDepth=gable?.73:.86, upperDepth=lowerDepth+.34;
 if(projected){
   k.boxF(f,.008,2.44,f.len-.016,6.73,.018,lowerDepth,brick);
   k.boxF(f,.008,9.18,f.len-.016,3.65,.018,upperDepth,claret);
   for(const [y,near,far] of [[2.435,.02,lowerDepth],[9.175,lowerDepth,upperDepth]]){
     k.quad(k.at(f,.01,y,near),k.at(f,f.len-.01,y,near),
       k.at(f,f.len-.01,y,far),k.at(f,.01,y,far),'paint:#685b53');
   }
 }
 for(let j=0;j<4;j++){
   const y=[.28,3.70,6.70,9.86][j], h=[2.10,1.87,1.86,1.82][j];
   const w=Math.min(f.len-.45,j===0?(gable?1.35:2.70):projected?f.len*.72:1.45);
   // The glazing reaches the outward corner of each projecting group.
   const x=projected && j>0 ? (i<13?f.len-w-.075:.075) : (f.len-w)/2;
   const backing=projected && j>0?shifted(k,f,j===3?upperDepth:lowerDepth):f;
   sash(k,backing,x+w/2,y,w,h,(i+j)%3===1 && j>0);
   if(j===0 && broad && !gable){
     for(let n=0;n<7;n++)k.boxF(f,x+.06,y+1.586+n*.069,w-.12,.021,.14,.173,pewter);
     for(let n=1;n<4;n++)k.boxF(f,x+w*n/4-.022,y+.01,.044,2.052,.175,.212,light);
     k.boxF(f,x+.053,y+1.507,w-.106,.076,.177,.227,light);
   }
   if(projected && j>0){
     const depth=j===3?upperDepth:lowerDepth;
     const end=i<13?f.len-.009:.009;
     const front=k.at(f,end,0,depth), rear=k.at(f,end,0,.04);
     const normal=end>1?1:-1;
     const turn=k.edge(front.x,front.z,rear.x,rear.z,[f.u.x*normal,f.u.z*normal]);
     face(k,turn,[[.035,y],[turn.len-.035,y],[turn.len-.035,y+h],[.035,y+h]],.018,glass);
   }
 }
 // The end returns show burgundy infill and a pale band across the middle pair.
 if(i===4 || i===24){
   const w=f.len*.69, x=(f.len-w)*.5;
   k.boxF(f,x,5.65,w,.64,.025,.135,stone);
   for(const y of [3.72,6.72])k.boxF(f,x+.04,y,.62,1.75,.033,.16,claret);
 }
 if(gable){
   const left=i===6?16.14:12.92,right=i===6?12.92:16.14;
   face(k,f,[[0,12.84],[f.len,12.84],[f.len,right],[0,left]],upperDepth+.007,claret);
   const a=k.at(f,0,left,upperDepth+.04),b=k.at(f,f.len,right,upperDepth+.04);
   k.quad(a,b,k.at(f,f.len,right,-4.6),k.at(f,0,left,-4.6),roof);
   const t=i===6?0:f.len,peak=Math.max(left,right);
   k.quad(k.at(f,t,12.84,upperDepth),k.at(f,t,peak,upperDepth),k.at(f,t,peak,-4.6),k.at(f,t,12.84,-4.6),brick);
   face(k,f,[[0,12.84],[f.len,12.84],[f.len,right],[0,left]],-4.6,brick);
   for(let n=0;n<5;n++){
     const w=f.len*(.61-.10*n),x=i===6?.12:f.len-.12-w;
     k.boxF(f,x,13.14+n*.34,w,.035,upperDepth+.015,upperDepth+.048,'paint:#713b43');
   }
 }
 if([10,16].includes(i)){
   const b=shifted(k,f,.87),st=i===10?15.57:13.35,en=i===10?13.35:15.57;
   const pts:V2[]=[[.10,12.90],[f.len-.10,12.90],[f.len-.10,en],[.10,st]];
   face(k,b,pts,.08,light);
   k.quad(k.at(b,.10,12.90,.08),k.at(b,f.len-.10,12.90,.08),k.at(b,f.len-.10,12.825,-2.85),k.at(b,.10,12.825,-2.85),light);
   face(k,b,pts,-2.85,pewter);
   k.quad(k.at(b,.10,st,.08),k.at(b,f.len-.10,en,.08),k.at(b,f.len-.10,en,-2.85),k.at(b,.10,st,-2.85),roof);
   for(const [t,y] of [[.10,st],[f.len-.10,en]])
     k.quad(k.at(b,t,12.90,.08),k.at(b,t,y,.08),k.at(b,t,y,-2.85),k.at(b,t,12.90,-2.85),pewter);
   face(k,b,[[.32,13.08],[f.len-.32,13.08],[f.len-.32,Math.max(13.11,en-.24)],[.32,Math.max(13.11,st-.24)]],.107,glass);
   for(let j=1;j<4;j++){
     const t=f.len*j/4,top=st+(en-st)*j/4;
     k.boxF(b,t,13.09,.044,Math.max(.03,top-13.30),.113,.15,alloy);
   }
 }
}
function entrance(k:Kit){
 const f=k.edge(715.10,portalCentre-2.55,715.10,portalCentre+2.55,[-1,0]),c=f.len/2;
 strip(k,f,.035,11.96,.013,brick);
 const spring=3.12,outer=2.49,inner=1.92;
 // A deep circular soffit and radial stone arch frame the vestibule.
 face(k,f,k.outline(c-inner,.09,inner*2,spring+inner-.09,'round'),.095,dark);
 const transom=k.outline(c-inner+.06,.20,inner*2-.12,spring+inner-.36,'round');
 k.face(transom.map(([t,y])=>k.at(f,t,y,.101)),'labGlassLow',f.n,[],p=>[(p.z-portalCentre)/8,p.y/4.7]);
 for(const sign of [-1,1]){
   const t=c+sign*inner-(sign<0?outer-inner:0);
   k.boxF(f,t,.045,outer-inner,1.63,.055,1.11,stone);
   k.boxF(f,t,1.677,outer-inner,spring-1.677,.055,1.108,pewter);
 }
 for(let j=0;j<32;j++){
   const a=j*Math.PI/32,b=(j+1)*Math.PI/32;
   const at=(r:number,t:number):V2=>[c+r*Math.cos(t),spring+r*Math.sin(t)];
   const p=at(inner,a),q=at(inner,b);
   face(k,f,[p,at(outer,a),at(outer,b),q],1.108,pewter);
   k.quad(k.at(f,...p,.104),k.at(f,...q,.104),k.at(f,...q,1.108),k.at(f,...p,1.108),alloy);
   const u=at(outer,a),v=at(outer,b);
   k.quad(k.at(f,...u,.055),k.at(f,...v,.055),k.at(f,...v,1.108),k.at(f,...u,1.108),pewter);
 }
 for(let j=0;j<4;j++){
   const x=c-1.83+j*.92;
   laboratoryPane(k,f,x,.13,.875,2.00,.135,true);
   k.boxF(f,x+.023,.14,.058,1.98,.15,.22,dark);
   k.boxF(f,x+.065,.15,.765,.27,.143,.172,dark);
   k.boxF(f,x+.055,2.02,.77,.13,.15,.177,dark);
   if(j===1 || j===2)k.boxF(f,x+.13,1.02,.64,.056,.22,.28,alloy);
 }
 // Low door heads, a glazed strip, then the deep lintel seen behind the arch.
 k.boxF(f,c-inner,2.17,inner*2,.095,.14,.25,dark);
 for(const t of [c-.92,c,c+.92])k.boxF(f,t-.025,2.27,.05,.47,.14,.205,dark);
 k.boxF(f,c-inner,2.75,inner*2,.34,.11,.82,'paint:#97958f');
 k.boxF(f,c-.035,3.14,.07,1.45,.14,.20,dark);
 k.boxF(f,c-1.83,3.56,3.66,.054,.14,.20,dark);
 k.boxF(f,c-.87,5.20,1.74,.58,.065,.082,glass);
 // The two drum storeys follow the measured City curve. Split the mullions
 // around the arc to keep the projecting underside and both rails continuous.
 const pts:V2[]=[];
 for(let i=0;i<=16;i++){
   const a=-Math.PI/2+i*Math.PI/16;
   pts.push([715.25-.97*Math.cos(a),portalCentre+1.94*Math.sin(a)]);
 }
 const body=pts.concat([[715.50,portalCentre+1.94],[715.50,portalCentre-1.94]]);
 k.prismOut(body,6.03,6.29,alloy,alloy);
 k.face(body.map(([x,z])=>k.at(f,z-portalCentre+c,6.03,715.10-x)),alloy,f.n.clone().set(0,-1,0));
 for(let i=0;i<16;i++){
   const b=k.edge(...pts[i],...pts[i+1],[-1,0]);
   for(const [y,h,m] of [[6.29,.44,pewter],[6.73,2.10,glass],[8.83,.59,pewter],
     [9.42,2.05,glass],[11.47,.55,pewter],[12.35,.10,alloy],[12.87,.11,alloy]] as const){
      if(m===glass){
        k.face([[0,y],[b.len,y],[b.len,y+h],[0,y+h]].map(([t,yy])=>k.at(b,t,yy,.014)),
          'labGlassUpper',b.n,[],p=>[(p.z-portalCentre)/9,(p.y-y)/h]);
      }else face(k,b,[[0,y],[b.len,y],[b.len,y+h],[0,y+h]],.014,m);
   }
   for(const y of [6.37,6.66,8.92,9.32,11.72,11.93])face(k,b,[[0,y],[b.len,y],[b.len,y+.030],[0,y+.030]],.033,dark);
   // Both curved window storeys have a transom above the short lower lights.
   for(const y of [7.15,9.85]){
     face(k,b,[[0,y],[b.len,y],[b.len,y+.045],[0,y+.045]],.040,dark);
   }
   if(i%3===0){
      k.boxF(b,.004,6.20,.036,5.78,.03,.076,dark);
      k.boxF(b,.008,12.02,.042,.84,.03,.07,alloy);
   }
 }
 for(const x of [c-.22,c+.22])k.boxF(f,x,5.09,.085,.94,.54,.64,alloy);
 k.boxF(f,c-.20,5.47,.42,.075,.65,.70,alloy);
 k.boxF(f,c-2.18,.027,4.36,.115,.10,1.26,stone);
}
function streetCorners(k:Kit){
 for(let i=1;i<street.length-1;i++){
   if(i===13 || i===14)continue;
   const here=street[i],previous=street[i-1],next=street[i+1];
   const edge=(a:V2,b:V2)=>k.edge(...a,...b,Math.abs(a[0]-b[0])<Math.abs(a[1]-b[1])?[-1,0]:[0,b[0]>a[0]?1:-1]);
   const f=edge(previous,here),g=edge(here,next);
   for(const [y,h,m] of [[.03,1.86,stone],[1.92,10.91,brick]] as const){
     k.quad(k.at(f,f.len,y,.45),k.at(g,0,y,.45),k.at(g,0,y+h,.45),k.at(f,f.len,y+h,.45),m);
   }
 }
}
function metallicWing(k:Kit,a:V2,b:V2,out:V2,y:number,top:number,n:number,accent=false){
 const f=shifted(k,k.edge(...a,...b,out),.42);
 strip(k,f,y,top-y,.014,light);
 const rows=Math.max(1,Math.round((top-y)/3)),rh=(top-y)/rows,pitch=f.len/n;
 for(let row=0;row<rows;row++){
   for(let i=0;i<n;i++){
     const c=(i+.5)*pitch,yy=y+row*rh+.46;
     if(accent && i===n-1)k.boxF(f,c-pitch*.48,y+row*rh+.021,pitch*.96,rh-.04,.04,.35,claret);
     const g=accent && i===n-1?shifted(k,f,.36):f;
     const w=Math.min(pitch*.70,2.25);
     laboratoryPane(k,g,c-w/2,yy,w,rh*.58,.067,false);
     k.boxF(g,c-.025,yy+.02,.05,rh*.58-.04,.079,.13,dark);
   }
   k.boxF(f,.011,y+(row+1)*rh-.16,f.len-.022,.044,.03,.065,alloy);
 }
}
// Innis event gallery. Stations increase south, toward photo left.
// The left and right brick frames correspond to the two projections on 565.
function quadLobby(k:Kit){
 const ash='ashlar:#d5c6b3',cream='paint:#ddd4c4',red='brick:#c27559,#ba856c';
 const umber='paint:#493d36',frame='paint:#3d3936',pane='paint:#a8b5ad',shade='paint:#394842';
 const rail='metal:#928778',panel='paint:#ae6353',teal='paint:#389782';
 const east=k.edge(731.47,607.1,731.25,622.32,[1,0]);
 const box=(t:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(east,t,y,w,h,a,b,m);
 function lightBay(f:Frame,x:number,y:number,w:number,h:number,z:number,n:number,material:string){
   k.boxF(f,x,y,w,h,z-.066,z,material);
   for(let j=0;j<=n;j++)k.boxF(f,x+.006+j*(w-.071)/n,y+.005,.055,h-.01,z+.001,z+.072,frame);
   for(const v of [y+.009,y+h-.073])k.boxF(f,x+.002,v,w-.006,.058,z+.003,z+.081,umber);
   k.boxF(f,x-.031,y-.068,w+.062,.044,z-.02,z+.235,rail);
 }
 // Shopfront is ahead of the City wall. A deeper reveal would conceal the door leaves.
 box(0,.016,15.222,3.795,.012,.093,shade);
 for(const t of [0,3.422,6.888,9.838,14.428]){
   const w=t===0?.55:t===14.428?.794:.496;
   box(t,.008,w,3.816,.095,.393,ash);
   box(t-.004,.012,w+.008,.416,.093,.428,'ashlar:#9f9287');
   box(t+.015,2.915,w-.03,.15,.098,.405,cream);
 }
 for(const [x,w,doors] of [[.555,2.863,false],[3.921,2.963,true],[7.388,2.445,true],[10.339,4.085,false]] as const){
   lightBay(east,x,.101,w,2.847,.127,doors?4:3,doors?'paint:#59665c':'paint:#566459');
   box(x,2.195,w,.097,.152,.246,frame);
   if(doors){
     const pitch=w/4;
     for(let j=0;j<4;j++){
       const t=x+j*pitch;
       box(t+.033,.119,pitch-.066,.138,.138,.206,umber);
       box(t+(j%2?.093:pitch-.113),.793,.032,.531,.19,.278,rail);
       box(t+pitch*.357,1.483,.173,.139,.135,.149,cream);
     }
     box(x,.018,w,.065,.177,.513,ash);
   }
 }
 box(0,2.96,15.22,.82,.098,.298,red);
 for(const x of [0,8.94]){
   const size=6.277;
   for(const a of [x,x+size-1.219])box(a,3.78,1.219,5.883,.019,.308,red);
   box(x+1.219,3.78,3.84,.241,.023,.309,red);
   box(x+1.219,5.839,3.84,1.006,.017,.276,ash);
   box(x+1.219,8.686,3.84,.977,.018,.311,red);
   box(x,9.663,size,.095,.014,.214,rail);
   for(const t of [x,x+size-1.209])box(t,9.758,1.209,1.848,.015,.201,ash);
   box(x,11.606,size,1.202,.012,.212,ash);
   box(x-.023,12.808,size+.046,.088,-.382,.264,cream);
   for(const [i,y] of [4.021,6.845,9.758].entries()){
     const h=i===0?1.818:i===1?1.841:1.848;
     lightBay(east,x+1.218,y,1.28,h,.092,2,i===1?pane:'paint:#9a9b98');
     lightBay(east,x+3.779,y,1.279,h,.093,2,i===0?shade:pane);
     box(x+2.498,y,1.281,h,.015,.168,panel);
     for(let j=1;j<6;j++)box(x+2.501,y+j*h/6,1.276,.024,.169,.186,'paint:#754339');
   }
 }
 // Sides of the real centre recess, closed to the projecting masonry.
 for(const x of [6.221,8.945])box(x,3.81,.056,8.994,-.721,.187,ash);
 const middle=k.edge(730.49,613.33,730.45,615.97,[1,0]);
 for(let j=0;j<3;j++){
   const y=3.79+2.829*j;
   lightBay(middle,-.026,y,2.686,2.242,.145,3,'paint:#728385');
   k.boxF(middle,-.023,y+2.242,2.681,.59,.062,.216,ash);
   k.boxF(middle,0,y+.433,2.631,.045,.189,.244,frame);
 }
 k.boxF(middle,-.021,12.28,2.68,.54,-.16,.22,ash);
 k.boxF(middle,-.068,12.822,2.79,.097,-.36,.273,cream);
 // Three sloping awning skins with closed ends, continuous front hem and underside.
 for(const [i,left] of [.097,4.909,10.037].entries()){
   const right=[4.891,10.018,15.12][i];
   const a=east;
   for(const y of [0,-.079]){
     k.quad(k.at(a,left,3.834+y,.29),k.at(a,right,3.834+y,.29),k.at(a,right,2.92+y,2.018),k.at(a,left,2.92+y,2.018),y? 'paint:#1f503f':teal);
   }
   for(const t of [left,right])k.quad(k.at(a,t,3.834,.29),k.at(a,t,2.92,2.018),k.at(a,t,2.841,2.018),k.at(a,t,3.755,.29),frame);
   if(i)k.quad(k.at(a,left-.032,3.858,.301),k.at(a,left+.024,3.858,.301),k.at(a,left+.024,2.944,2.018),k.at(a,left-.032,2.944,2.018),frame);
   box(left+.006,2.834,.043,.096,2.038,2.074,frame);
   box(left,2.684,right-left,.235,1.979,2.037,teal);
   box(left,2.903,right-left,.052,1.974,2.062,cream);
   box(left,3.797,right-left,.061,.239,.317,rail);
 }
 // Short stone and brick returns. No extrusion to either east tip.
 for(const side of [-1,1]){
   const north=side===-1;
   const wall=north?k.edge(730.75,601.08,730.68,607.1,[1,0]):k.edge(731.19,622.32,731.11,628.32,[1,0]);
   const x=north?2.44:1.07;
   k.boxF(wall,0,.017,6.018,1.006,-.166,.134,ash);
   k.boxF(wall,0,1.023,6.015,1.87,-.141,.166,red);
   // Opening beyond the canopy and punched upper window.
   lightBay(wall,x,.101,2.296,2.753,.181,3,shade);
   k.boxF(wall,0,2.893,6.018,8.813,-.149,.168,red);
   lightBay(wall,x,4.046,2.347,1.817,.188,2,shade);
   lightBay(wall,x,6.867,2.336,1.818,.189,2,pane);
   for(const y of [11.706,14.55,17.394]){
     k.boxF(wall,.001,y,6.015,.946,-.124,.129,ash);
     if(y<17)lightBay(wall,.062,y+.949,5.891,1.892,.158,4,pane);
   }
   const f=north?k.edge(731.41,601.09,739.64,601.206,[0,1]):k.edge(731.11,628.32,734.94,628.37,[0,-1]);
   k.boxF(f,-.04,.02,f.len+.04,.967,-.09,.119,ash);
   k.boxF(f,-.04,.987,f.len+.04,6.131,-.082,.138,red);
   lightBay(f,.674,1.067,1.833,1.864,.172,1,shade);
   if(north)lightBay(f,4.417,1.062,1.856,1.865,.181,1,pane);
   const cap=north?18.36:19.22;
   k.boxF(f,0,7.118,f.len,cap-7.118,-.12,.156,ash);
   for(let j=0;j<4;j++){
     const y=7.339+j*2.829;
     if(y+1.899>cap)break;
     lightBay(f,.043,y,f.len-.084,1.898,.19,north?4:2,pane);
     for(let t=0;t<3;t++)k.boxF(f,.003,y+1.964+t*.246,f.len-.006,.036,.157,.228,cream);
   }
   k.boxF(f,0,cap,f.len,.076,-.186,.237,cream);
 }
 // Photograph shows the approach through the centre, seating on either side.
 const timber='paint:#785f50';
 // Two globe lights on open standards and two low domed path lights.
 // No alteration of the ground, street inventory or collision.
 function ring(t:number,d:number,y:number,r:number,Y:number,R:number,m:string){
   const p=(j:number,h:number,a:number)=>k.at(east,t+a*Math.cos(j*Math.PI/4),h,d+a*Math.sin(j*Math.PI/4));
   for(let j=0;j<8;j++){
     const n=p(j+.5,0,1).sub(k.at(east,t,0,d));
     n.y=(r-R)/Math.max(.001,Y-y);
     k.quad(p(j,y,r),p(j+1,y,r),p(j+1,Y,R),p(j,Y,R),m,n);
   }
 }
 const iron='paint:#343435',diffuser='paint:#ece4ce';
 for(const [t,d] of [[-.64,5.721],[11.321,5.634]]){
   ring(t,d,.014,.213,.132,.175,iron);
   ring(t,d,.132,.175,.245,.083,iron);
   for(const j of [-1,1])box(t+j*.065-.017,.219,.035,3.552,d-.03,d+.031,iron);
   for(const h of [.432,3.254,3.61])box(t-.092,h,.184,.067,d-.059,d+.059,iron);
   ring(t,d,3.747,.092,3.928,.212,iron);
   ring(t,d,3.928,.212,4.096,.286,diffuser);
   ring(t,d,4.096,.303,4.138,.306,iron);
   ring(t,d,4.138,.285,4.295,.211,diffuser);
   ring(t,d,4.295,.211,4.36,.089,diffuser);
   ring(t,d,4.36,.089,4.373,.001,diffuser);
 }
 for(const [t,d] of [[6.67,6.727],[5.832,9.015]]){
   ring(t,d,.011,.171,.106,.086,iron);
   ring(t,d,.106,.086,.792,.076,iron);
   ring(t,d,.792,.089,.924,.129,diffuser);
   ring(t,d,.924,.15,1.012,.088,iron);
   ring(t,d,1.012,.088,1.049,.001,iron);
 }
 // Small sapling immediately beyond the southern bench, clear of all four doors.
 const T=15.48,D=5.328;
 ring(T,D,.018,.054,2.043,.036,'paint:#56443a');
 for(const [u,z,h] of [[-.42,-.12,2.068],[.37,.376,2.145],[0,-.114,2.553]]){
   ring(T+u,D+z,h-.357,.132,h,.796,'paint:#536940');
   ring(T+u,D+z,h,.796,h+.392,.37,'paint:#62804e');
   ring(T+u,D+z,h+.392,.37,h+.44,.003,'paint:#62804e');
 }
 for(const t of [1.86,13.073]){
   box(t-1.675,.007,3.36,.341,4.61,5.172,'concrete:#998d7c');
   for(const d of [4.57,4.78,4.99])box(t-1.712,.348,3.428,.085,d,d+.182,timber);
   const shift=t<5?2.914:0,extra=t<5?2.232:0;
   for(const u of [t+shift-.691,t+shift+.691]){
     box(u,.014,.084,.775,3.113+extra,3.235+extra,frame);
     box(u,.027,.082,.382,2.539+extra,3.964+extra,frame);
   }
   box(t+shift-1.198,.791,2.39,.082,2.843+extra,3.576+extra,timber);
   for(const d of [2.345,3.794])box(t+shift-1.175,.418,2.35,.078,d+extra,d+extra+.313,timber);
 }
 for(let i=0;i<5;i++){
   box(-2.937+i*.519,.026,.55,.511+i%2*.193,2.141,2.938,'paint:#456036');
 }
}
function streetDetails(k:Kit){
 const f=k.edge(709.03,619.99,709.03,621.42,[-1,0]),blue='paint:#14285c';
 for(const t of [0,1.375]){
   k.boxF(f,t,.018,.056,2.156,-.045,.046,dark);
   k.boxF(f,t-.083,.009,.232,.079,-.117,.137,alloy);
 }
 k.boxF(f,.059,.587,1.315,1.688,-.032,.042,blue);
 const glyph:Record<string,string>={
  '1':'010110010010111',I:'111010010010111',N:'101111111111101',S:'111100111001111',C:'111100100100111',
  O:'111101101101111',L:'100100100100111',E:'111100110100111',G:'111100101101111',
  R:'110101110101101',D:'110101101101110'
 };
 function line(text:string,y:number,u:number){
   for(const [j,c] of [...text].entries())if(glyph[c])for(let r=0;r<5;r++){
     const row=glyph[c].slice(3*r,3*r+3);
     for(const h of row.matchAll(/1+/g)){
       const t=.14+(j*4+(h.index??0))*u;
       face(k,f,[[t,y-r*u],[t+h[0].length*u,y-r*u],[t+h[0].length*u,y-(r+1)*u],[t,y-(r+1)*u]],.049,light);
     }
   }
 }
 line('111',2.164,.029);
 line('INNIS COLLEGE',1.613,.019);
 line('RESIDENCE',1.466,.019);
 k.boxF(f,.136,.702,.149,.158,.044,.056,light);
 for(const y of [1.897,1.964])k.boxF(f,.139,y,.217,.02,.043,.048,light);
 for(const t of [.154,.199,.244])k.boxF(f,t,.737,.022,.073,.057,.063,blue);
 for(const t of [.748,.792,.836])k.boxF(f,t,2.036,.028,.098,.044,.052,light);
 for(const v of [2.048,2.109])k.boxF(f,.911,v,.333,.018,.044,.052,light);
 for(const z of [607.21,608.37,620.77,622,623.23]){
    const h=k.edge(710.754,z,710.75,z+1.246,[-1,0]);
    for(const t of [.12,.85])k.boxF(h,t,.008,.041,.447,-.014,.04,'paint:#604e37');
    k.boxF(h,.039,.228,1.154,.6,-.232,.229,'paint:#3f5c39');
    k.boxF(h,.065,.828,1.09,.082,-.18,.205,'paint:#577344');
 }
 // Suspended rectangular marker between the curved bay and arch.
 const a=k.edge(713.785,614.586,713.785,615.228,[-1,0]);
 for(const t of [.016,.552])k.boxF(a,t,4.684,.043,1.682,-.461,.019,alloy);
 k.boxF(a,.066,4.731,.481,1.404,-.107,.028,'paint:#393931');
 for(const v of [4.91,5.048])k.boxF(a,.214,v,.236,.038,.029,.042,light);
 for(const z of [612.841,616.891]){
   const w=k.edge(713.968,z,713.97,z+.155,[-1,0]);
   k.boxF(w,.007,.032,.119,.7,-.091,.089,alloy);
 }
}

const model:BuildingModel={
 name:'Innis Residence',overlay:true,
 facades:[
  {"label":"Quad lobby east","a":[731.47,607.1],"b":[731.25,622.32],"photos":1},
  {"label":"Quad north return","a":[731.41,601.09],"b":[739.64,601.206],"photos":1},
  {"label":"Quad south return","a":[731.11,628.32],"b":[734.94,628.37],"photos":1},

 {label:'North end panel',a:[715.38,587.23],b:[715.3,593.37],photos:1},
 {label:'North gabled box',a:[713.78,593.35],b:[713.71,598.74],photos:1},
 {label:'North inner box',a:[714.12,604.55],b:[714.06,609.2],photos:1},
 {label:'Entrance arch west face',a:[713.99,612.35],b:[713.99,617.33],photos:3},
 {label:'South inner box',a:[714.04,620.62],b:[713.99,625.27],photos:1},
 {label:'South gabled box',a:[714.45,630.86],b:[714.39,635.73],photos:1},
 {label:'South end panel',a:[715.79,635.74],b:[715.71,642.07],photos:1},
 {label:'Southwest outer cheek',a:[718.25,644.87],b:[721.23,644.91],photos:1},
 {label:'St. George · stepped north block',a:street[0],b:street[13],photos:3},
 {label:'St. George · portal and curved stacked bay',a:[716.29,611.98],b:[716.48,617.64],photos:4},
 {label:'St. George · stepped south block',a:street[14],b:street[25],photos:3},
 {label:'Southwest · visible stepped cheek',a:street[25],b:street[28],photos:1},
 {label:'North tower · street-facing pale upper floors',a:[722.40,583.63],b:[722.60,600.95],photos:2},
 {label:'South tower · street-facing pale upper floors',a:[722.92,628.73],b:[723.07,645.41],photos:2},
 ],
 views:[
 {label:'Nanomed Dreams · May 2002 centre',cam:[691.1,3.4,614.5],look:[715.2,7.09,614.8],fov:40,imageSize:[1062,1051],ref:'https://commons.wikimedia.org/wiki/File:UniversityOfTorontoInnisCollegeResidence.jpg'},
 {label:'Krawczyk · south oblique',cam:[690.34,2.2,651.86],look:[719.63,11.01,625.65],fov:70,imageSize:[1000,672],ref:aco+'1.jpg'},
 {label:'Krawczyk · portal walking view',cam:[699.4,1.7,613.7],look:[715.0,6.5,614.8],fov:29,imageSize:[900,1552],ref:aco+'2.jpg'},
 {label:'Krawczyk · northern gable and flanking bays',cam:[696.8,2.15,604.7],look:[717.1,8.49,598.7],fov:69,imageSize:[900,738],ref:aco+'3.jpg'},
 {label:'University · low oblique past the entrance',cam:[704.89,1.55,623.49],look:[715.8,2.51,613.31],fov:46,imageSize:[600,800],ref:'https://ot.utoronto.ca/sites/default/files/styles/portrait_3_4_600/public/assets/images/innis-college-2.png?itok=9UjiaswZ'},
  {"label":"Innis owner Quad facing west","cam":[747.15,1.62,618.81],"look":[730.86,4.65,613.19],"fov":94,"imageSize":[1280,720],"ref":"https://innis.utoronto.ca/wp-content/uploads/Carousel-Innis-Residence-Quad-2-scaled.jpg"},
  {"label":"Awning from north","cam":[736.3,1.33,605.5],"look":[731.3,3.34,611.72],"fov":86,"imageSize":[960,600]},
  {"label":"Awning from south","cam":[736.2,1.32,623.83],"look":[731.35,3.141,617.11],"fov":88,"imageSize":[960,600]},
  {"label":"Soffit and door heads","cam":[733.39,1.34,613.55],"look":[731.62,2.9,614.54],"fov":95,"imageSize":[960,600]},
  {"label":"North Quad joint","cam":[735.63,1.4,608.38],"look":[731.25,5.11,601.84],"fov":92,"imageSize":[960,600]},
  {"label":"South Quad joint","cam":[735.58,1.36,621.66],"look":[731.48,4.87,627.71],"fov":94,"imageSize":[960,600]},
  {"label":"Recessed link","cam":[735.73,1.4,614.59],"look":[731.13,7.52,614.69],"fov":85,"imageSize":[960,600]},
  {"label":"St George north low","cam":[708.14,1.34,601.24],"look":[714.53,4.25,610.3],"fov":87,"imageSize":[960,600]},
  {"label":"St George south low","cam":[708.35,1.35,629.31],"look":[714.71,4.06,619],"fov":87,"imageSize":[960,600]},
  {"label":"Arch underside","cam":[711.79,1.34,613.8],"look":[714.78,4.43,615.27],"fov":89,"imageSize":[960,600]},
  {"label":"North box reveal","cam":[709.92,1.35,601.82],"look":[714.8,4.29,597.12],"fov":84,"imageSize":[960,600]},
  {"label":"Southwest turn","cam":[714.91,1.28,647.9],"look":[718.22,4.52,643.12],"fov":91,"imageSize":[960,600]},
  {"label":"Sign and hedge","cam":[705.66,1.42,622.67],"look":[709.33,1.57,620.22],"fov":70,"imageSize":[960,600]},
  {"label":"South bay underside","cam":[710.74,1.39,627.4],"look":[714.09,4.48,631.07],"fov":88,"imageSize":[960,600]},
 ],
 build(k){
  quadLobby(k);streetDetails(k);
  for(let i=0;i<street.length-1;i++){
    if(i===13)continue;
    const a=street[i],b=street[i+1],out:V2=Math.abs(a[0]-b[0])<Math.abs(a[1]-b[1])?[-1,0]:[0,b[0]>a[0]?1:-1];
    const f=shifted(k,k.edge(...a,...b,out),.43);
    if(i===1 || i===3 || i===25 || i===27){
      strip(k,f,.03,1.85,.013,stone);strip(k,f,1.89,10.93,.019,brick);
      if(i>=25)for(const y of [3.69,6.71,9.75])sash(k,f,f.len/2,y,f.len*.81,1.98);
    }else streetBay(k,f,i);
  }
  streetCorners(k);entrance(k);
  metallicWing(k,[722.40,583.63],[722.60,600.95],[-1,0],12.85,18.43,5);
  metallicWing(k,[722.92,628.73],[723.07,645.41],[-1,0],12.85,19.29,5,true);
  metallicWing(k,[723.07,645.41],[731.59,645.61],[0,1],12.85,19.29,3,true);
  metallicWing(k,[725.56,630.25],[725.64,642.11],[-1,0],19.29,24.21,3);
  metallicWing(k,[725.64,642.11],[734.35,642.12],[0,1],19.29,25.86,3);
  metallicWing(k,[725.3,587.52],[725.43,590.34],[-1,0],18.44,19.30,1);
  metallicWing(k,[725.43,590.34],[725.22,596.02],[-1,0],18.44,24.66,2);
  metallicWing(k,[724.12,595.51],[724.11,598.87],[-1,0],18.44,24.85,1);
  metallicWing(k,[724.11,598.87],[734.23,599.08],[0,1],18.44,24.85,3);
  metallicWing(k,[724.15,600.92],[723.84,607.55],[-1,0],12.85,18.43,2);
  metallicWing(k,[725.57,638.79],[725.64,642.11],[-1,0],24.24,25.87,1);
 }
};
export default model;
