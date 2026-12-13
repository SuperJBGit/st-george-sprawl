import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { courtFloor, courtOverlook, graduateFloorRects, harbordSteps } from '../graduateCourt';

const charcoal='paint:#77726b', shadow='paint:#3b3936', ledge='paint:#a39d92';
const light='paint:#e6e5df', silver='paint:#c5c7c5', joint='paint:#969b99';
const yellow='paint:#c99a20', steel='metal:#575c5e', paleSteel='metal:#bcc5c3';
const glasses=['glass:#283333','glass:#42504a','glass:#354844','glass:#222c2c'];
const edge=(k:Kit,a:V2,b:V2,n:V2,out=.32)=>{
  const f=k.edge(...a,...b,n);return {...f,o:k.at(f,0,0,out)};
};
function panel(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=0){
  if(w<=.001 || h<=.001)return;
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function stroke(k:Kit,f:Frame,x:number,y:number,u:number,v:number,w:number,mat:string,d:number){
  const dx=u-x,dy=v-y,l=Math.hypot(dx,dy);
  if(l<.0001)return;
  const a=-dy*w/(2*l),b=dx*w/(2*l);
  k.quad(k.at(f,x+a,y+b,d),k.at(f,u+a,v+b,d),k.at(f,u-a,v-b,d),k.at(f,x-a,y-b,d),mat,f.n);
}
const glyph:Record<string,string>={
 A:'002440 1232',D:'00042443412300',E:'4404040040 0232',F:'000444 0232',
 G:'433414040301103040424222',H:'0004 4044 0242',I:'1434 2420 1030',
 N:'00044044',O:'1030414344341404030110',R:'00043444433202 2240',
 S:'43341404030312424140301001',T:'0444 2420',U:'040110304144',V:'042044',Y:'042244 2220'
};
function letters(k:Kit,f:Frame,str:string,t:number,y:number,w:number,h:number,mat:string,d:number,slant=0){
  const pitch=w/str.length;
  for(let i=0;i<str.length;i++)for(const path of (glyph[str[i]]??'').split(' ')){
    const point=(j:number)=>[t+(i+Number(path[j])*.17)*pitch+Number(path[j+1])*slant/4,y+Number(path[j+1])*h/4] as const;
    for(let j=0;j+3<path.length;j+=2)stroke(k,f,...point(j),...point(j+2),Math.min(h*.079,pitch*.129)*(str==="GRADUATE HOUSE"?1.61:1),mat,d);
  }
}
function roundRail(k:Kit,f:Frame,t:number,length:number,y:number,depth:number,radius:number) {
  const ring=(station:number)=>Array.from({length:10},(_,i)=>{
    const angle=2*Math.PI*i/10;
    return k.at(f,station,y+radius*Math.sin(angle),depth+radius*Math.cos(angle));
  });
  const a=ring(t),b=ring(t+length);
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length;
    const outward=a[i].clone().add(a[j]).multiplyScalar(.5).sub(k.at(f,t,y,depth));
    k.quad(a[i],b[i],b[j],a[j],steel,outward);
  }
  k.face(a,steel,f.u.clone().negate());
  k.face(b,steel,f.u);
}
function grille(k:Kit,f:Frame,t:number,y:number,w:number,h:number,count:number,offset:number){
  panel(k,f,t,y,w,h,shadow,offset);
  const pitch=w/count;
  for(let i=0;i<count;i++)panel(k,f,t+i*pitch+.048,y+.045,pitch-.097,h-.09,glasses[i%4],offset+.023);
}
function storefront(k:Kit,f:Frame,groups:number){
  panel(k,f,0,.04,f.len,3.03,shadow);
  const pitch=f.len/groups;
  for(let i=0;i<groups;i++){
    grille(k,f,i*pitch+.10,.18,pitch-.20,2.71,2,.045);
    panel(k,f,i*pitch+.12,2.18,pitch-.24,.072,steel,.078);
    k.boxF(f,i*pitch+.023,.04,.11,2.99,.07,.28,charcoal);
  }
}
function ribBank(k:Kit,f:Frame,height:number,stores:boolean,cafeDoor=false) {
  if(cafeDoor){
    const left=8.33,right=9.56;
    for(const [t,end,n] of [[0,left,6],[right,f.len,5]]) {
      const ff={...f,o:k.at(f,t,0,0),len:end-t};
      storefront(k,ff,n);
    }
    k.boxF(f,left-.055,.06,.057,2.89,-.136,.12,paleSteel);
    k.boxF(f,right,.06,.057,2.89,-.136,.12,paleSteel);
    k.boxF(f,left,2.66,right-left,.20,-.136,.12,paleSteel);
    grille(k,f,left,.085,right-left,2.56,1,-.126);
    panel(k,f,left+.042,1.11,right-left-.084,.064,steel,-.081);
    k.boxF(f,right-.15,1.0,.043,.37,-.071,.024,paleSteel);
    for(const x of [left+.024,right-.065])k.boxF(f,x,.076,.041,2.586,-.109,.059,'paint:#bbbdb9');
    for(const y of [.056,.546,1.12,2.0,2.58])k.boxF(f,left,y,right-left,.043,-.132,.084,'paint:#bbbdb9');
  } else if(stores)storefront(k,f,Math.max(2,Math.round(f.len/3.0)));
  else panel(k,f,0,.03,f.len,3.04,charcoal);
  const pitch=2.93;
  for(let i=0,y=3.09;y<height-.1;i++,y+=pitch){
    const h=Math.min(pitch,height-y);
    panel(k,f,0,y,f.len,h,shadow);
    const a=Math.min(h,1.02);panel(k,f,0,y,f.len,a,charcoal,.04);
    if(h>1.2){
      const groups=Math.max(1,Math.round(f.len/5.3)),bay=f.len/groups;
      for(let j=0;j<groups;j++){
        const gap=(i+j)%3===0?.91:.31;
        grille(k,f,j*bay+gap,y+1.04,bay-gap-.12,Math.min(.80,h-1.09),3,.035);
      }
    }
    if(h>1.95)panel(k,f,0,y+1.94,f.len,h-1.94,charcoal,.044);
    for(const dy of [.03,1.83])if(dy+.12<h)k.boxF(f,0,y+dy,f.len,.122,.055,.43,ledge);
  }
  k.boxF(f,0,height-.006,f.len,.128,.05,.39,ledge);
}
function west(k:Kit){
  const north=edge(k,[405.76,764.43],[405.77,773.98],[-1,0]);
  const middle=edge(k,[406.82,773.98],[406.84,800.46],[-1,0]);
  const south=edge(k,[406.84,807.80],[406.85,825.85],[-1,0]);
  ribBank(k,north,20.38,true);ribBank(k,middle,20.38,true);
  ribBank(k,south,15.52,true,true);
  panel(k,south,0,15.66,south.len,4.73,shadow);
  grille(k,south,.25,16.9,south.len-.50,.90,11,.039);
  const jog=edge(k,[405.77,773.98],[406.82,773.98],[0,1]);
  panel(k,jog,0,.03,jog.len,20.35,charcoal);
  for(const [a,b,n] of [
    [[406.84,800.46],[415.94,800.47],[0,1]],
    [[415.95,808.50],[406.84,807.80],[0,-1]]
  ] as [V2,V2,V2][]) {
    const f=edge(k,a,b,n,.32);panel(k,f,0,.03,f.len,15.50,yellow);
    for(let j=1;j<5;j++)panel(k,f,0,j*3.05,f.len,.018,'paint:#b28a25',.008);
  }
  const end=edge(k,[415.92,764.44],[405.76,764.43],[0,-1],.25);
  panel(k,end,0,.06,end.len,20.29,yellow);
  // Glazed seam at the head of the north Spadina bank in the elevated architectural photograph.
  const cafe=edge(k,[406.84,807.80],[406.85,825.85],[-1,0],.37);
  // End at the planter, clear of the glass door axis.
  // Slatted enclosure at the edge of the café terrace, visible independently of the seasonal umbrellas.
  for(let j=0;j<11;j++)k.boxF(cafe,4.10,.10+j*.092,3.846,.064,1.62,1.71,'paint:#97744a');
  k.boxF(cafe,4.10,.10,.07,1.05,.47,1.62,'paint:#755934');
  const seam=edge(k,[405.76,764.46],[405.76,766.26],[-1,0],.46);
  for(let i=0;i<6;i++)grille(k,seam,0,.25+i*3.19,seam.len,3.06,2,.02);
}

// Glen Morris. City part 1054 remains solid at the back of this recess.
// DSCN4187 fixes the lane end at the left of the street view.
function glen(k:Kit){
 const f=edge(k,[449.92,762],[409.40,763.36],[0,-1],.98);
 const pale='paint:#d7d8d4',tile='ashlar:#aba89f',trim='paint:#b4b9b8';
 const box=(x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
 const face=(x:number,y:number,w:number,h:number,m:string,d:number)=>panel(k,f,x,y,w,h,m,d);
 const end=36.3;
 // Closed cheeks at both ends of the thin cladding build-up.
 box(0,.026,end,11.672,-1.028,-.896,shadow);
 for(const x of [0,end-.096])box(x,.028,.096,11.66,-.968,.021,pale);
 const foot=9.88;
 box(foot,.024,end-foot,3.392,-.94,-.071,pale);
 box(foot,.053,end-foot,.204,-.119,.054,tile);
 // Operable lights tilt out from a continuous darker face.
 function ribbon(x:number,y:number,w:number,h:number,n:number,d:number){
   const p=w/n;
   grille(k,f,x,y,w,h,n,d);
   for(let i=0;i<=n;i++)box(x+i*p-.027,y,.054,h,d-.018,d+.061,trim);
   for(const a of [y-.05,y+h])box(x-.036,a,w+.072,.057,d-.022,.041,trim);
   for(let i=2;i<n-1;i+=6){
     const u=x+i*p+.05,v=u+p-.096;
     const a=k.at(f,u,y+.06,d+.181),b=k.at(f,v,y+.06,d+.181);
     const c=k.at(f,v,y+h-.061,d+.05),e=k.at(f,u,y+h-.061,d+.05);
     k.quad(a,b,c,e,glasses[2],f.n);
     box(u,y+.021,v-u,.061,d+.029,d+.231,paleSteel);
     for(const t of [u,v])k.face([k.at(f,t,y+.06,d+.034),k.at(f,t,y+.06,d+.181),k.at(f,t,y+h-.061,d+.05)],steel);
   }
 }
 ribbon(foot+.18,1.24,end-foot-.46,.696,14,-.037);
 // Sealed reveal and equipment at the service aperture, no driveable cut.
 box(.02,.04,4.46,3.335,-.942,-.84,'paint:#17181a');
 for(const x of [.108,4.349])box(x,.025,.087,3.175,-.85,.013,charcoal);
 box(.117,2.685,4.224,.111,-.86,-.32,steel);
 box(.086,.018,4.36,.091,-.869,.088,shadow);
 box(4.49,.033,5.391,3.37,-.93,-.81,tile);
 box(4.44,.04,.209,3.36,-.88,-.27,tile);
 box(9.738,.042,.161,3.354,-.87,.008,tile);
 box(.054,3.214,9.81,.18,-.89,.06,shadow);
 box(5.16,.114,1.047,2.358,-.811,-.729,'paint:#967967');
 for(const x of [5.047,6.208])box(x,.136,.106,2.373,-.82,-.699,trim);
 for(const x of [5.01,6.43])box(x,1.004,.085,.126,-.808,-.701,steel);
 for(const x of [7.298,7.876,8.43])box(x,.905,.165,.045,-.221,-.181,steel);
 box(5.26,1.105,.051,.273,-.723,-.642,paleSteel);
 box(4.628,.044,5.19,.086,-.87,.201,tile);
 for(const x of [7.52,8.318]){
   box(x,2.16,.341,.42,-.831,-.761,shadow);
   for(let i=0;i<5;i++)box(x,2.181+i*.081,.341,.023,-.776,-.728,trim);
 }
 box(7.004,.125,1.827,.85,-.839,-.238,'paint:#7c7975');
 for(let i=0;i<3;i++)face(7.124+i*.56,.704,.43,.159,shadow,-.225);
 // Deep recess and flush pale bands separated by paired horizontal joints.
 for(const [y,top] of [[3.39,4.68],[5.563,7.236],[8.11,9.846]]){
   box(.07,y,end-.16,top-y,-.9,.006,pale);
   box(.069,y+.144,end-.138,.051,.004,.074,joint);
   for(let x=1.57;x<end;x+=1.533)face(x,y,.012,top-y,trim,.012);
 }
 for(const y of [4.68,7.236,9.846]){
   const d=y>9?-.389:-.108;
   for(const [a,b,n] of [[.68,12.59,6],[13.12,25.9,7],[26.48,35.88,5]])ribbon(a,y,b-a,.88,n,d);
   for(const [a,w] of [[.085,.59],[12.59,.53],[25.90,.58],[35.88,.36]])box(a,y,w,.88,-.903,.012,pale);
 }
 box(.055,10.72,end-.123,.959,-.97,-.367,charcoal);
 for(const x of [12.668,26.024])box(x,3.36,.328,8.391,-.943,.189,silver);
 box(-.145,11.184,27.883,.647,-1.121,.931,silver);
 box(-.14,11.091,27.87,.09,-1.1,.903,shadow);
 for(let x=.584;x<27.65;x+=1.17)box(x,11.19,.013,.633,.929,.946,joint);
 // Extend the glazed and pale panels only to the documented western seam.
 box(end-.052,.041,4.276,4.362,-.953,-.419,tile);
 box(end-.052,4.36,4.276,5.622,-.919,-.737,charcoal);
 // Low hedge bed at ribbon, outside service access and clear of path 173.
 box(12.62,.02,8.86,.148,.067,.943,tile);
 for(let i=0;i<12;i++)box(12.709+i*.727,.166,.739,.48+.057*(i%3),.156,.858,i%2?'paint:#425533':'paint:#556738');
 k.ngon(441.72,759.417,.468,.027,.273,'concrete:#af9080',6,'concrete:#c09f8c');
 k.cone(441.72,759.417,.468,.273,.459,'concrete:#b39c8b',6);
}


// Service details on the apron, short of path 173. One ring around its stem.
function landingDetails(k:Kit){
 const u=k.edge(443.48,760.38,444.48,760.38,[0,-1]);
 k.boxF(u,.471,0,.055,1.06,-.026,.026,steel);
 const point=(i:number,d:number,h:number)=>k.at(u,.5+h*Math.cos(i*Math.PI/8),.55+h*Math.sin(i*Math.PI/8),d);
 for(let j=0;j<16;j++){
   for(const d of [-.021,.021])k.quad(point(j,d,.335),point(j+1,d,.335),point(j+1,d,.298),point(j,d,.298),paleSteel);
   k.quad(point(j,.021,.335),point(j+1,.021,.335),point(j+1,-.021,.335),point(j,-.021,.335),steel);
 }
 k.box({cx:445.33,cz:760.51,w:.162,d:1.55},.018,.29,ledge,light);
 // Three small raised timber blocks at court ledges. Do not add another court tree.
 for(const [x,z] of [[433.421,781.20],[433.421,786.61],[433.421,792.04]]){
   k.box({cx:x,cz:z,w:.436,d:.456},courtFloor+.189,courtFloor+.49,'paint:#956b43','paint:#b38960');
 }
}

function cafePlanters(k:Kit){
 const f=edge(k,[406.84,807.8],[406.85,825.85],[-1,0],.37);
 // Slatted planter and perpendicular end seen in DSCN4251. Retain clear doorway.
 for(const [t,w,a,b] of [[4.16,3.79,.57,1.58],[9.98,1.381,.452,2.18]]){
   k.boxF(f,t,.064,w,.936,a,b,'paint:#5d4232');
   for(let i=0;i<10;i++){
     const y=.078+i*.094;
     k.boxF(f,t-.021,y,w+.042,.068,b,b+.04,'paint:#ad7148');
     for(const s of [t-.045,t+w])k.boxF(f,s,y,.041,.07,a,b+.016,'paint:#9d613c');
   }
   for(let i=.16;i<w-.07;i+=.301)k.boxF(f,t+i-.118,.992,.289,.18+.061*Math.sin(i*17),a+.077,b-.08,i>.6?'paint:#556738':'paint:#425533');
 }
 for(const t of [7.24,8.068,9.75,10.64])k.boxF(f,t,2.976,.224,.044,.287,.524,'paint:#fff2d4');
}

function northConnector(k:Kit) {
  // The NW oblique exposes one stacked window and the outer part of the sloped metal eave.
  const f=edge(k,[421.96,762.93],[409.40,763.36],[0,-1],.28);
  panel(k,f,0,9.89,f.len,1.77,silver);
  const t=421.96-413.22;
  panel(k,f,t-.22,4.46,3.08,5.86,charcoal,.038);
  for(const y of [4.61,7.26])grille(k,f,t,y,2.54,2.47,2,.095);
  for(const y of [6.09,8.83])panel(k,f,t,y,2.54,.38,'paint:#74908b',.136);
  const x0=405.84,x1=422.04;
  const e=k.edge(x0,763.49,x1,762.93,[0,-1]);
  const xyz=(t:number,y:number,d:number)=>k.at(e,t,y,d);
  const a=xyz(0,10.91,1.03),b=xyz(e.len,13.93,1.03),
    c=xyz(e.len,13.93,-4.48),d=xyz(0,10.91,-.32);
  k.quad(a,b,c,d,silver);
  k.quad(xyz(0,10.35,1.03),xyz(0,10.35,-.32),xyz(e.len,13.37,-4.48),xyz(e.len,13.37,1.03),shadow);
  k.quad(a,b,xyz(e.len,13.37,1.03),xyz(0,10.35,1.03),joint,e.n);
  k.quad(a,d,xyz(0,10.35,-.32),xyz(0,10.35,1.03),light);
  k.quad(b,c,xyz(e.len,13.37,-4.48),xyz(e.len,13.37,1.03),light);
}
function cantilever(k:Kit){
  const first=777.92,last=841.32,glassEnd=836.95;
  const f=k.edge(404.30,first,404.30,last,[-1,0]);
  const len=f.len,glassLen=glassEnd-first,height=5.02,bottom=14.98;
  // Two inclined glass surfaces, thin mullions and transverse beams. The end is open to the street below.
  const raked=(t:number,y:number,w:number,h:number,mat:string,d:number)=>{
    const off=(v:number)=>d+.45*(v-bottom)/height;
    k.quad(k.at(f,t,y,off(y)),k.at(f,t+w,y,off(y)),k.at(f,t+w,y+h,off(y+h)),k.at(f,t,y+h,off(y+h)),mat,f.n);
  };
  const pitch=glassLen/37;
  for(let i=0;i<37;i++) {
    const t=i*pitch;raked(t,bottom,pitch-.045,height,'graduateCorniceGlass',.0);
    raked(t,bottom,.072,height,'paint:#d4daca',.046);
    if(i%2===0)k.boxF(f,t,bottom+.08,.093,.12,-2.60,-.04,steel);
  }
  for(let i=0;i<5;i++)raked(0,bottom+i*height/4,glassLen,.078,'paint:#ccd5c5',.055);
  k.boxF(f,0,bottom+height+.085,len,.55,-2.70,.56,'paint:#b5b7ac');
  k.boxF(f,0,bottom-.18,glassLen,.157,-2.64,.03,steel);
  for(let t=glassLen+.08;t<len;t+=.41)k.boxF(f,t,bottom-.12,.043,.069,-2.67,.07,steel);
  k.boxF(f,glassLen,bottom-.14,len-glassLen,.102,-2.62,-2.47,steel);
  k.boxF(f,glassLen,bottom-.15,len-glassLen,.103,-.05,.07,steel);
  const back={...f,o:k.at(f,0,0,-2.54)};
  for(let i=0;i<37;i++){
    panel(k,back,i*pitch,bottom+.12,pitch-.055,height-.21,'clearGlass:#7d9f8a');
    panel(k,back,i*pitch,bottom+.12,.046,height-.21,'paint:#67726a',.024);
  }
  panel(k,back,825.0-first,bottom+2.36,10.10,2.65,'paint:#a6aca7',-.052);
  // Lettering is carried by the sloped street-side glazing; the final O hangs in the open frame.
  letters(k,f,'UNIVERSITY OF TORONT',.93,bottom+.61,glassLen-1.61,3.94,'paint:#454b3d',.52,.33);
  for(const t of [glassLen,glassLen+2.13,len-.15]){
    k.boxF(f,t,bottom,.09,height,-.10,.015,steel);
    k.boxF(back,t,bottom,.10,height,-.07,.07,steel);
    k.boxF(f,t,bottom+.06,.10,.09,-2.72,.04,steel);
  }
  stroke(k,back,glassLen,bottom+.08,len-.11,bottom+height-.1,.10,steel,.078);
  for(const y of [bottom+.31,bottom+height-.60])k.boxF(f,glassLen-.22,y,len-glassLen+.47,.091,-.09,.075,steel);
  const c=840.73-first,cy=17.08;
  for(const y of [15.19,19.02])k.boxF(f,c-.055,y,.11,.086,-2.61,.055,steel);
  for(let i=0;i<40;i++){
    const P=(j:number,inner:boolean,d:number)=>{const a=j*Math.PI/20;
      return k.at(f,c+(inner?.59:1.08)*Math.cos(a),cy+(inner?1.50:2.12)*Math.sin(a),d-1.73);};
    k.quad(P(i,false,.15),P(i+1,false,.15),P(i+1,true,.15),P(i,true,.15),'paint:#595849',f.n);
    k.quad(P(i,false,.15),P(i,false,-.22),P(i+1,false,-.22),P(i+1,false,.15),steel);
    k.quad(P(i,true,.15),P(i+1,true,.15),P(i+1,true,-.22),P(i,true,-.22),steel);
  }
}
type Cut=[number,number,number,number]; // left, right, sill, head in the wall's local frame
function metalField(k:Kit,f:Frame,t:number,end:number,low:number,high:number,openings:Cut[]) {
  const cuts=[low,high,...openings.flatMap(q=>q.slice(2)).filter(y=>y>low&&y<high)].sort((a,b)=>a-b);
  for(let j=0;j<cuts.length-1;j++) {
    const y=cuts[j],yt=cuts[j+1];
    if(yt-y<.01)continue;
    const holes=openings.filter(q=>q[2]<yt && q[3]>y).sort((a,b)=>a[0]-b[0]);
    let start=t;
    const sheet=(a:number,b:number)=>{
      if(b-a<.02)return;
      panel(k,f,a,y,b-a,yt-y,silver);
      // Folded aluminium has a shallow bright lip and shaded underside at each pitch.
      for(let g=Math.ceil((y+.012)/.172)*.172;g<yt-.035;g+=.172){
        k.quad(k.at(f,a,g,.02),k.at(f,b,g,.02),k.at(f,b,g+.052,.087),k.at(f,a,g+.052,.087),light);
        k.quad(k.at(f,a,g+.052,.087),k.at(f,b,g+.052,.087),k.at(f,b,g+.086,.02),k.at(f,a,g+.086,.02),joint);
      }
    };
    for(const q of holes){sheet(start,Math.min(end,q[0]));start=Math.max(start,q[1]);}
    sheet(start,end);
  }
}
function south(k:Kit){
  const west=edge(k,[406.85,825.85],[421.30,827.38],[0,1]);
  ribBank(k,west,20.36,true);
  const behind=edge(k,[421.30,826.38],[434.73,826.38],[0,1]);
  ribBank(k,behind,20.36,false);
  const east=edge(k,[434.73,827.31],[448.31,827.31],[0,1]);
  ribBank(k,east,27.82,false);
  for(const t of [1.14,4.75,8.44])grille(k,east,t,1.12,2.51,1.15,2,.14);
  const f=edge(k,[421.57,830.13],[448.31,830.17],[0,1],.38);
  const cuts:Cut[]=[
    [.52,1.39,22.82,26.74],[2.51,6.62,24.23,26.62],[8.71,12.57,5.95,22.21],
    [3.40,6.85,15.80,16.63],[1.77,3.02,12.95,13.53],[.08,4.45,4.77,5.20],
    [13.61,16.90,24.15,24.48],[14.99,17.89,26.43,26.81],
    [13.79,16.96,19.34,19.80],[15.12,17.48,21.73,22.18],[19.52,21.64,21.76,22.19],
    [14.91,17.96,16.79,17.29],[20.60,21.62,19.29,19.78],[15.08,18.24,13.86,14.32],
    [14.97,17.78,11.12,11.56],[19.92,22.13,11.14,11.54],[24.16,25.55,11.13,11.52]
  ];
  metalField(k,f,0,14.62,2.84,27.91,cuts);
  metalField(k,f,14.62,f.len,10.84,27.88,cuts);
  for(const x of [.11,12.71,14.58,20.08,25.4]){
    const bot=x>14.7?10.86:2.80;
    k.boxF(f,x,bot,.075,27.85-bot,-.025,.105,'paint:#a9adab');
  }
  k.boxF(f,-.25,27.89,f.len+.34,.18,-.23,.127,light);
  k.boxF(f,-.48,21.04,.56,.32,-2.96,.047,light);
  k.boxF(f,-.48,15.91,.55,.32,-2.96,.047,light);
  // The opening is a slot through an independent screen. Floor beams and street light pass between it and the ribbed backing.
  for(const y of [5.56,10.69,15.91,21.04,27.35])
    k.boxF(f,8.70,y,3.88,.19,-.62,-.09,steel);
  for(const x of [.38,6.48,12.96])k.boxF(f,x,.03,.37,2.79,-1.12,-.14,'paint:#b5b3a8');
  for(const d of [.134,.198,.225])letters(k,f,'GRADUATE HOUSE',2.07,3.30,5.84,.573,shadow,d);
  for(const x of [2.204,4.80,7.254])k.boxF(f,x,3.41,.077,.24,.03,.207,steel);
  k.boxF(f,.08,4.718,4.39,.051,-.272,.188,steel);
  k.boxF(f,.079,5.204,4.402,.055,-.262,.182,paleSteel);
  k.boxF(behind,3.27,.69,3.13,2.35,.04,.22,shadow);
  grille(k,behind,3.41,.77,2.85,2.15,3,.259);
  const h=harbordSteps;
  for(let i=0;i<h.count;i++){
    const w=(h.east-h.west)/h.count;
    k.box({cx:h.west+(i+.5)*w,cz:(h.north+h.south)/2,w:w-.003,d:h.south-h.north},.008,.16*(i+1),ledge,light);
  }
  k.box({cx:(h.east+435.35)/2,cz:(h.north+h.south)/2,w:435.35-h.east,d:h.south-h.north},.01,.644,charcoal,light);
  k.boxF(f,2.05,.016,13.36,.52,.88,1.17,'paint:#b8b7b1');
  roundRail(k,f,2.08,13.34,.875,1.006,.067);
  for(const x of [2.12,5.20,8.55,11.74,15.29])k.boxF(f,x,.48,.053,.342,.980,1.033,steel);
}
function lane(k:Kit){
  const f=edge(k,[448.31,830.07],[448.27,766.97],[1,0],.36);
  // The first ~22 m is the portion in the University view above the house roofs.
  const openings:Cut[]=[];
  for(const [i,y] of [11.12,13.86,16.79,19.34,21.73,24.15,26.43].entries()){
    for(const [a,b] of (i%2===0?[[.45,3.97],[6.04,13.34],[16.32,20.0]]:[[.70,5.40],[7.84,13.47],[17.03,21.33]])){
      if(i===3 && a>5 && a<15)continue;
      openings.push([a,b,y,y+.61]);
      grille(k,f,a,y,b-a,.61,Math.max(2,Math.round((b-a)/1.17)),-.139);
    }
  }
  openings.push([6.04,13.34,14.80,20.40]);
  grille(k,f,6.04,14.80,7.30,5.60,5,-.143);
  for(const y of [16.58,18.55])panel(k,f,6.04,y,7.30,.09,'paint:#383e40',-.098);
  metalField(k,f,0,22.05,10.83,27.90,openings);
  const distant:Cut[]=[];
  for(const [y,groups] of [[21.83,[[22.9,25.65],[27.0,29.5]]],[24.27,[[22.9,26.4],[28.1,30.74]]],[26.43,[[22.8,25.45],[27.34,30.1]]]] as [number,number[][]][]){
    for(const [a,b] of groups){distant.push([a,b,y,y+.57]);grille(k,f,a,y,b-a,.57,3,-.13);}
  }
  metalField(k,f,22.05,31.0,21.28,27.90,distant);
  for(let x=.10;x<22;x+=2.95)k.boxF(f,x,10.88,.037,16.96,.019,.104,silver);
  // Boake DSCN4176. Rectify the far end against the 63 m return.
  // Keep the lower enclosure plain behind neighbouring roofs.
  const groups:Cut[]=[];
  for(const [y,row] of [
   [21.78,[[31.87,36.8],[40.13,50.68]]],
   [24.21,[[31.02,37.6],[38.47,48.55],[51.06,60.73]]],
   [26.37,[[32.09,39.34],[40.8,43.39],[45.03,53.82],[55.02,59.27]]]
  ] as [number,number[][]][]){
    for(const [a,b] of row){
      groups.push([a,b,y,y+.581]);
      grille(k,f,a,y,b-a,.581,Math.round((b-a)/1.18),-.135);
      for(const p of [a-.027,b])k.boxF(f,p,y,.027,.59,-.154,.021,joint);
      for(const h of [y-.036,y+.579])k.boxF(f,a,h,b-a,.034,-.153,.034,paleSteel);
    }
  }
  metalField(k,f,31,f.len,21.43,27.90,groups);
  for(let t=31.19;t<f.len;t+=3.05)k.boxF(f,t,10.91,.042,16.88,.018,.113,silver);
  // Continuous screen finish below the skyline is documented in the project account and design model.
  // The lower service floor remains on the City shell. No hidden sash positions are reconstructed here.
  metalField(k,f,22.05,31.0,10.84,21.28,[]);
  metalField(k,f,31.0,f.len,10.84,21.43,[]);
  panel(k,f,0,.07,3.44,10.72,'paint:#b3b3ac');
  k.boxF(f,31.0,27.81,f.len-31.0,.115,.041,.145,silver);
  // The unglazed north termination of the tall slab is visible above the low roof in Arban 03.
  const n=edge(k,[448.27,766.97],[434.69,766.96],[0,-1]);
  panel(k,n,0,13.30,n.len,14.56,'paint:#57524e');
  k.boxF(n,0,27.83,n.len,.13,.02,.14,light);
  // The solid terminal panel also closes the seam between the two outward-offset skins.
  const turn=k.edge(448.62,766.97,448.27,766.65);
  panel(k,turn,0,11.69,turn.len,16.19,silver);
  // The pale low wing turns onto the lane before meeting the slab.
  const cheek=k.edge(450.01,761.01,450.01,765.33,[1,0]);
  panel(k,cheek,0,.036,cheek.len,11.663,charcoal);
  for(const y of [3.32,6.12,8.75,11.32])k.boxF(cheek,0,y,cheek.len,.118,-.19,.089,silver);
  const heel=k.edge(450.01,765.33,443.86,765.97,[0,1]);
  panel(k,heel,0,.025,heel.len,11.67,charcoal,.035);
  // West-facing upper part of the east slab rises above Spadina and the east court wall.
  const w=edge(k,[434.69,766.96],[434.70,778.40],[-1,0]);
  courtBays(k,w,11.75,27.89,3);
}
function courtBays(k:Kit,f:Frame,y0:number,top:number,count:number){
  const pitch=f.len/count,levels=Math.max(1,Math.round((top-y0)/4.18)),dy=(top-y0)/levels;
  for(let i=0;i<levels;i++){
    const y=y0+i*dy,sill=y+.43,head=y+dy-.44;
    panel(k,f,0,y,f.len,.43,light);
    panel(k,f,0,head,f.len,y+dy-head,light);
    for(let j=0;j<count;j++){
      const t=j*pitch,w=pitch*.80,left=t+(pitch-w)/2;
      panel(k,f,t,sill,left-t,head-sill,light);
      panel(k,f,left+w,sill,t+pitch-left-w,head-sill,light);
      for(const x of [left,left+w])k.quad(k.at(f,x,sill,0),k.at(f,x,head,0),k.at(f,x,head,-.22),k.at(f,x,sill,-.22),joint);
      k.quad(k.at(f,left,sill,0),k.at(f,left+w,sill,0),k.at(f,left+w,sill,-.22),k.at(f,left,sill,-.22),joint);
      k.quad(k.at(f,left,head,0),k.at(f,left+w,head,0),k.at(f,left+w,head,-.22),k.at(f,left,head,-.22),shadow);
      k.boxF(f,left,head-.263,w,.064,-.172,.387,steel);
      k.boxF(f,left,sill+1.428,w,.066,-.166,.018,steel);
      grille(k,f,left,sill,w,head-sill,3,-.21);
      panel(k,f,left,sill+.70,w,.67,'paint:#609186',-.156);
      panel(k,f,left,sill+1.40,w,.075,steel,-.12);
    }
  }
}
function courtyard(k:Kit){
  const floor=courtFloor,bench='paint:#8c7963';
  for(const [x,z,xx,zz] of graduateFloorRects){
    k.box({cx:(x+xx)/2,cz:(z+zz)/2,w:xx-x,d:zz-z},floor-.13,floor+.016,shadow,'paint:#cfcdc4');
  }
  // Close the exposed soil faces where the sunken floor steps around the south block.
  // These follow the surveyed-in-game floor cut. No rear openings are evidenced.
  const southEdges: [V2,V2,V2][] = [
    // Return behind the overlook: two short sides of the floor cut meet the saved south wall.
    [[409.28,808.02],[416.07,808.02],[0,-1]],
    [[416.07,808.02],[416.07,809.03],[1,0]],
    [[416.07,809.03],[429.35,809.03],[0,-1]],
    [[429.35,809.03],[429.35,817.42],[1,0]],
    [[429.35,817.42],[434.73,817.42],[0,-1]],
  ];
  for (const [a,b,n] of southEdges) {
    const wall=k.edge(...a,...b,n);
    panel(k,wall,0,floor,wall.len,-floor+.025,charcoal,.007);
  }
  const grout='paint:#aaa9a3';
  for(let z=779.81;z<808;z+=1.42)k.box({cx:425.32,cz:z,w:18.47,d:.016},floor+.023,floor+.031,grout,grout);
  for(let x=417.18;x<434.2;x+=1.40)k.box({cx:x,cz:793.44,w:.013,d:29.44},floor+.0315,floor+.038,grout,grout);
  // The reflecting strip and narrow stepping slabs abut the east bank.
  k.box({cx:432.68,cz:793.38,w:3.65,d:28.48},floor+.020,floor+.059,shadow,'glass:#667466');
  for(let j=0;j<5;j++)k.box({cx:433.49,cz:781.18+5.44*j,w:2.28,d:1.40},floor+.07,floor+.18,joint,light);
  const east=edge(k,[434.70,778.40],[434.72,817.37],[-1,0],.57);
  const north=edge(k,[416.03,778.93],[434.70,778.40],[0,1],.49);
  const west=edge(k,[415.95,800.47],[415.93,778.65],[1,0],.55);
  const base=(f:Frame,count:number)=>{
    panel(k,f,0,floor+.025,f.len,1.13,shadow);
    panel(k,f,0,floor+1.156,f.len,1.39-(floor+1.156),light);
    for(let j=0;j<count;j++)grille(k,f,j*f.len/count+.18,-1.16,f.len/count-.36,.66,3,.036);
    panel(k,f,0,.00,f.len,.74,light,.08);
    k.boxF(f,0,1.14,f.len,.20,.045,.23,light);
  };
  base(north,3);base(east,7);base(west,5);
  courtBays(k,north,1.39,10.32,3);
  courtBays(k,east,1.39,27.87,7);
  const glasswall=(f:Frame)=>{
    panel(k,f,0,1.39,f.len,3.42,light);
    grille(k,f,.1,2.31,f.len-.2,.61,Math.max(3,Math.round(f.len/1.17)),.065);
    for(let i=0;i<4;i++){
      grille(k,f,0,4.82+2.16*i,f.len,2.15,Math.max(3,Math.round(f.len/1.43)),.078);
      k.boxF(f,0,4.79+2.16*i,f.len,.135,.04,.29,steel);
    }
    courtBays(k,f,13.49,20.42,Math.max(2,Math.round(f.len/4.25)));
  };
  glasswall(west);
  const extension=edge(k,[415.93,778.65],[415.92,764.64],[1,0],.56);
  courtBays(k,extension,12.01,20.40,3);
  const bridge=edge(k,[416.26,808.50],[415.95,800.47],[1,0],.55);
  for(let i=0;i<4;i++){
    const y=4.82+2.16*i;
    for(let j=0;j<6;j++){
      panel(k,bridge,j*bridge.len/6,y,bridge.len/6-.054,2.12,'graduateCorniceGlass',.086);
      panel(k,bridge,j*bridge.len/6,y,.055,2.12,steel,.141);
    }
    k.boxF(bridge,0,y,bridge.len,.12,-1.99,.18,steel);
    k.boxF(bridge,0,y+1.49,bridge.len,.055,-.04,.16,steel);
  }
  k.boxF(bridge,0,4.52,bridge.len,.30,-2.20,.28,charcoal);
  k.boxF(bridge,0,13.43,bridge.len,.19,-2.20,.27,steel);
  const o=courtOverlook;
  k.box({cx:(o.west+o.east)/2,cz:(o.north+o.south)/2,w:o.east-o.west,d:o.south-o.north},floor+.02,.043,charcoal,ledge);
  const rail=edge(k,[o.east,o.south],[o.east,o.north],[1,0],.031);
  k.boxF(rail,-.04,.055,rail.len+.08,.70,-.17,.0,light);
  roundRail(k,rail,0,rail.len,1.067,-.060,.078);
  for(let i=0;i<=4;i++)k.boxF(rail,i*(rail.len-.05)/4,.75,.048,.29,-.086,-.033,steel);
  // Thin raised trough beside the overlook, seen edge-on from the yellow passage.
  k.boxF(rail,.14,.035,rail.len-.28,.69,.035,.31,charcoal);
  k.boxF(rail,.14,.733,rail.len-.28,.05,.025,.33,ledge);
  for(let i=0;i<16;i++){
    const p=k.at(rail,.32+i*(rail.len-.64)/15,0,.18);
    k.dome(p.x,p.z,.145,.785,.15+.04*(i%3),'paint:#6e724d',7,3);
  }
  // Permanent square planting bed and the tree visible in both daylight court frames.
  k.box({cx:423.30,cz:782.34,w:1.61,d:1.64},floor+.026,floor+.171,joint,'paint:#6c624f');
  k.ngon(423.30,782.34,.128,floor+.175,1.27,'paint:#796851',8);
  for(const [x,z,y,r] of [[423.18,782.28,.65,1.18],[423.68,782.41,1.34,.95],[423.1,782.3,2.07,.82]])
    k.dome(x,z,r,y,r*1.38,'paint:#78845b',9,4);
  for(const [x,z] of [[423.3,788.6],[420.9,796.2],[425.1,801.5]]) {
    k.ngon(x,z,.055,floor+.033,floor+.69,steel,8);
    k.ngon(x,z,.51,floor+.70,floor+.766,'paint:#b8b7ae',16,'paint:#c9c8be');
    for(const s of [-1,1]){
      k.box({cx:x+s*.78,cz:z,w:.38,d:.38},floor+.41,floor+.46,steel,light);
      k.box({cx:x+s*.95,cz:z,w:.043,d:.36},floor+.46,floor+.80,paleSteel);
      k.ngon(x+s*.78,z,.043,floor+.034,floor+.40,steel,6);
    }
  }
  // Wide concrete seat on the photographed west planter.
  k.boxF(west,.15,floor+.22,west.len-.3,.47,.25,1.30,joint);
  k.boxF(west,.12,floor+.73,west.len-.24,.15,.23,1.35,bench);
  // Soil, planting and the narrow seat follow the long edge in Arban 14 and 15.
  k.boxF(west,.15,floor+.89,west.len-.30,.14,.23,1.02,'paint:#605c49');
  for(let j=0;j<32;j++){
    const p=k.at(west,.52+j*(west.len-1.04)/31,0,.63);
    k.dome(p.x,p.z,.34,floor+1.035,.25+.07*(j%3),'paint:#6e724d',7,3);
  }
  // The north court eave has a shallow gabled head over the low bank.
  // Short exposed seam at the far northeast inner corner joins two different white banks.
  const join=k.edge(434.12,778.43,434.70,778.89);
  panel(k,join,0,floor+.04,join.len,3.70,shadow);
  panel(k,join,0,1.35,join.len,9.0,light);
  const crest=k.at(north,north.len*.51,11.76);
  k.face([k.at(north,0,10.34),k.at(north,north.len,10.34),crest],light,north.n);
  const backL=k.at(north,0,10.39,-11.54),backR=k.at(north,north.len,10.39,-11.54),ridge=k.at(north,north.len*.51,11.81,-11.54);
  k.quad(k.at(north,0,10.39),crest,ridge,backL,silver);
  k.quad(crest,k.at(north,north.len,10.39),backR,ridge,silver);
}
function roofHousing(k:Kit){
  // The dark upper volumes behind the western cornice in the elevated project photograph.
  for(const [a,b,n,low,high] of [
    [[422.90,815.84],[428.87,816.47],[0,-1],20.46,27.86],
    [[422.13,823.26],[422.90,815.84],[-1,0],20.46,27.86],
    [[434.72,816.91],[442.63,816.92],[0,-1],27.94,31.07],
    [[428.04,823.89],[428.22,822.19],[-1,0],27.93,31.06],
    [[428.22,822.19],[434.73,822.88],[0,-1],27.94,31.06]
  ] as [V2,V2,V2,number,number][]){
    const f=edge(k,a,b,n,.38);
    panel(k,f,0,low,f.len,high-low,'paint:#53504c');
    panel(k,f,0,high-.18,f.len,.14,'paint:#686660',.022);
  }
}
const model:BuildingModel={
  name:'Graduate House', overlay:true,
  facades:[
    {label:"Glen Morris ribbons",a:[409.4,763.36],b:[449.92,762],photos:3},
    {label:"Service recess",a:[440.04,762.33],b:[449.92,762],photos:2},
    {label:"Far lane slots",a:[448.27,766.97],b:[448.29,799.07],photos:2},
    {label:"Spadina north precast bank",a:[405.76, 766.26],b:[405.77, 773.98],photos:1},
    {label:"Spadina middle precast bank",a:[406.82, 773.98],b:[406.84, 800.46],photos:1},
    {label:"Spadina café bank and glazed entry",a:[406.84, 807.8],b:[406.85, 825.85],photos:1},
    {label:"South-facing yellow wall of the Spadina opening",a:[406.84, 800.46],b:[415.94, 800.47],photos:1},
    {label:"Signed Spadina glass and steel end",a:[404.3, 777.92],b:[404.3, 841.32],photos:1},
    {label:"Harbord west precast ground and room bank",a:[406.85, 825.85],b:[421.3, 827.38],photos:1},
    {label:"Harbord corrugated screen, deep slot and landing",a:[421.57, 830.13],b:[436.19, 830.15],photos:1},
    {label:"Harbord east screen above lower precast wing",a:[436.19, 830.15],b:[448.31, 830.17],photos:1},
    {label:"East lane upper screen south portion",a:[448.31, 830.07],b:[448.3, 808.02],photos:1},
    {label:"East lane upper screen beyond first tree gap",a:[448.3, 808.02],b:[448.29, 799.07],photos:1},
    {label:"Glen Morris connector window beside west yellow return",a:[410.63, 763.32],b:[413.23, 763.23],photos:1},
    {label:"Glen Morris sloping outer canopy",a:[405.84, 763.49],b:[422.04, 762.93],photos:1},
    {label:"Tall slab north termination above low connector",a:[434.69, 766.96],b:[448.27, 766.97],photos:1},
    {label:"Court north connector",a:[416.03, 778.93],b:[434.7, 778.4],photos:1},
    {label:"Court east window wall near the connector",a:[434.7, 778.4],b:[434.71, 800.16],photos:1},
    {label:"Court west glass and opaque base",a:[415.93, 778.65],b:[415.95, 800.47],photos:1},
    {label:"Glass bridge and lookout at western cut",a:[415.95, 800.47],b:[416.26, 808.5],photos:1},
    {label:"Court glazed west wall and overlook",a:[415.94, 778.65],b:[415.95, 800.47],photos:1},
    {label:"East lane upper screen",a:[448.3, 799],b:[448.31, 818],photos:1}
  ],
  views:[
  {
    "cam": [
      374.737,
      1.635,
      888.012
    ],
    "look": [
      386.023,
      4.044,
      871.677
    ],
    "fov": 67.128,
    "imageSize": [
      1050,
      788
    ],
    "label": "Spadina island looking northeast, OldYorkGuy 2014",
    "ref": "map-pipeline/reference/photos/graduate-house/oldyorkguy-2014.jpg"
  },
  {
    "cam": [
      424.193,
      2.139,
      855.952
    ],
    "look": [
      427.441,
      9.532,
      837.654
    ],
    "fov": 69.011,
    "imageSize": [
      860,
      624
    ],
    "label": "Harbord screen from the south, Mary Ann Sullivan",
    "ref": "https://homepages.bluffton.edu/~sullivanm/canada/toronto/graduate/5790.jpg"
  },
  {
    "cam": [
      503.345,
      1.671,
      850.613
    ],
    "look": [
      485.268,
      5.866,
      843.154
    ],
    "fov": 47.828,
    "imageSize": [
      750,
      420
    ],
    "label": "Harbord east of lane looking northwest, University 2005",
    "ref": "https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT397_20051104_GraduateHouse_003-1.jpg"
  },
  {
    "cam": [
      351.682,
      19.955,
      721.664
    ],
    "look": [
      365.254,
      18.874,
      736.314
    ],
    "fov": 46.749,
    "imageSize": [
      860,
      682
    ],
    "label": "Spadina and Glen Morris looking southeast, Tom Arban",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-03-toronto-society-architects-tom-arban.jpg"
  },
  {
    "cam": [
      432.713,
      4.718,
      808.481
    ],
    "look": [
      424.255,
      3.746,
      790.383
    ],
    "fov": 98.72,
    "imageSize": [
      860,
      575
    ],
    "label": "Court looking north to the low connector, Tom Arban",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-14-toronto-society-architects-tom-arban.jpg"
  },
  {
    "cam": [
      415.936,
      2.258,
      805.464
    ],
    "look": [
      425.622,
      2.034,
      787.967
    ],
    "fov": 96.822,
    "imageSize": [
      860,
      427
    ],
    "label": "Court from yellow cut looking northeast, Tom Arban",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-15-toronto-society-architects-tom-arban-scaled.jpg"
  },
  {
    "cam": [
      452,
      1.53,
      836.88
    ],
    "look": [
      433.8,
      7.1,
      834.6
    ],
    "fov": 38,
    "imageSize": [
      547,
      690
    ],
    "label": "Harbord sidewalk looking west at the cantilever and steps, Tom Arban",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-09-toronto-society-architects-tom-arban.jpg"
  },
  {
    "cam": [
      378.598,
      1.925,
      851.52
    ],
    "look": [
      392.478,
      8.072,
      838.499
    ],
    "fov": 63.179,
    "imageSize": [
      859,
      690
    ],
    "label": "Southwest crossing looking northeast along signed cornice, Tom Arban",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-01-toronto-society-architects-tom-arban.jpg"
  },
  {
    "cam": [
      411.635,
      15.298,
      839.787
    ],
    "look": [
      425.7,
      3.28,
      830.5
    ],
    "fov": 31,
    "imageSize": [
      860,
      685
    ],
    "label": "Raised view of Harbord landing, Tom Arban",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-13-toronto-society-architects-tom-arban.jpg"
  },
  {
    "cam": [
      483.1,
      1.65,
      848.28
    ],
    "look": [
      466,
      7,
      836
    ],
    "fov": 76,
    "imageSize": [
      860,
      418
    ],
    "label": "Harbord east after dark, Arban",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-18-toronto-society-architects-tom-arban-scaled.jpg"
  },
  {
    "cam": [
      398.69,
      1.685,
      826.146
    ],
    "look": [
      407.536,
      11.671,
      811.245
    ],
    "fov": 67.527,
    "imageSize": [
      430,
      690
    ],
    "label": "West sidewalk and glazed caf\u00e9, Arban",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-16-toronto-society-architects-tom-arban.jpg"
  },
  {
    "cam": [
      462,
      23,
      848
    ],
    "look": [
      431,
      14,
      817
    ],
    "fov": 83,
    "imageSize": [
      820,
      518
    ],
    "label": "Design-model supplement, east bar from southeast, Teeple Architects",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/graduate-house-university-toronto-22-toronto-society-architects-teeple-architects.jpg"
  },
  {
    "label": "Glen Morris looking southwest",
    "cam": [
      461,
      1.64,
      741
    ],
    "look": [
      431,
      10.8,
      763
    ],
    "fov": 69,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4187_resize.JPG"
  },
  {
    "label": "Connector sash",
    "cam": [
      438.3,
      1.66,
      755
    ],
    "look": [
      434,
      7.31,
      762
    ],
    "fov": 72,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4191_resize.JPG"
  },
  {
    "label": "Connector west approach",
    "cam": [
      418,
      1.59,
      758.7
    ],
    "look": [
      428,
      2.86,
      762.2
    ],
    "fov": 68,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4195_resize.JPG"
  },
  {
    "label": "Service reveal",
    "cam": [
      442.9,
      1.6,
      754.8
    ],
    "look": [
      442.9,
      1.66,
      762
    ],
    "fov": 62,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4190_resize.JPG"
  },
  {
    "label": "Far lane from NE",
    "cam": [
      517,
      1.67,
      743
    ],
    "look": [
      448,
      12.25,
      793
    ],
    "fov": 60,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4176_resize.JPG"
  },
  {
    "label": "East bar reverse",
    "cam": [
      480,
      1.65,
      850
    ],
    "look": [
      450,
      10.6,
      829
    ],
    "fov": 65,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4302_resize.JPG"
  },
  {
    "label": "Landing",
    "cam": [
      425,
      1.6,
      848
    ],
    "look": [
      426,
      3.12,
      830
    ],
    "fov": 47,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4248_resize.JPG"
  },
  {
    "label": "Raised letters",
    "cam": [
      426.3,
      1.61,
      844
    ],
    "look": [
      426.1,
      4.16,
      830
    ],
    "fov": 41,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4249_resize.JPG"
  },
  {
    "label": "Spadina opening",
    "cam": [
      372,
      1.61,
      809
    ],
    "look": [
      406,
      9,
      786
    ],
    "fov": 81,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4221_resize.JPG"
  },
  {
    "label": "Cafe planters",
    "cam": [
      400.46,
      1.56,
      819.04
    ],
    "look": [
      406,
      1.64,
      816.21
    ],
    "fov": 71,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4251_resize.JPG"
  },
  {
    "label": "Court north",
    "cam": [
      418.6,
      -0.79,
      796.4
    ],
    "look": [
      428.3,
      4.37,
      779
    ],
    "fov": 74,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4261_resize.JPG"
  },
  {
    "label": "Hoods",
    "cam": [
      423.5,
      -0.8,
      797
    ],
    "look": [
      434,
      8,
      791
    ],
    "fov": 44,
    "imageSize": [
      800,
      600
    ],
    "ref": "https://www.tboake.com/gallery2/grad-house/DSCN4272_resize.JPG"
  },
  {
    "label": "North low west",
    "cam": [
      407,
      1.32,
      746
    ],
    "look": [
      432,
      5,
      762
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "North low east",
    "cam": [
      456,
      1.32,
      753
    ],
    "look": [
      429,
      4,
      763
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Service west",
    "cam": [
      435,
      1.32,
      757
    ],
    "look": [
      444,
      1.9,
      762
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Service soffit",
    "cam": [
      445.6,
      1.32,
      759.56
    ],
    "look": [
      442,
      2.02,
      762
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "North ribbon",
    "cam": [
      431,
      1.32,
      759
    ],
    "look": [
      429,
      7,
      763
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Lane north",
    "cam": [
      451.8,
      1.32,
      757
    ],
    "look": [
      448,
      12,
      779
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Lane south",
    "cam": [
      453,
      1.32,
      832
    ],
    "look": [
      448,
      14,
      800
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Screen west",
    "cam": [
      419,
      1.32,
      834
    ],
    "look": [
      428,
      3,
      830
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Screen east",
    "cam": [
      439,
      1.32,
      837
    ],
    "look": [
      425,
      3,
      830
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Signed underside",
    "cam": [
      401,
      1.32,
      837
    ],
    "look": [
      404,
      17,
      835
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Cafe north",
    "cam": [
      403,
      1.32,
      811
    ],
    "look": [
      406,
      2,
      816
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Cafe south",
    "cam": [
      403,
      1.32,
      825
    ],
    "look": [
      406,
      2,
      816
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Notch north",
    "cam": [
      400,
      1.32,
      794
    ],
    "look": [
      408,
      6,
      805
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Notch south",
    "cam": [
      402,
      1.32,
      811
    ],
    "look": [
      409,
      4,
      803
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Closure",
    "cam": [
      424,
      -1.06,
      785
    ],
    "look": [
      422,
      1,
      810
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Court east",
    "cam": [
      429,
      -1.06,
      799
    ],
    "look": [
      434,
      6,
      791
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Eave",
    "cam": [
      410.2,
      1.32,
      758.5
    ],
    "look": [
      412,
      10,
      762
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "East return",
    "cam": [
      449,
      1.32,
      760
    ],
    "look": [
      449,
      6,
      766
    ],
    "fov": 84,
    "imageSize": [
      800,
      600
    ]
  }
],
  build(k){west(k);south(k);lane(k);northConnector(k);glen(k);cafePlanters(k);landingDetails(k);cantilever(k);courtyard(k);roofHousing(k);}
};
export default model;
