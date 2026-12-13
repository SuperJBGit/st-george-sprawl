import type { Kit, Frame, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';
const lines=[
 ['College administration',1307.81,1473.22,1345.34,1473.04,3],
 ['West link and pavilion',1257.64,1473.32,1307.81,1473.71,2],
 ['East link and pavilion',1345.34,1473.04,1395.36,1472.39,2],
 ['High west arcade',1257.64,1490.59,1257.64,1473.32,1],
 ['East Tower entrance',1400.72,1472.44,1432.78,1471.79,2],
 ['Elizabeth ribbons',1430.95,1478.17,1432.5,1552.68,1],
 ['Tower south spine',1422.76,1555.12,1402.84,1555.5,1],
 ['Atrium court',1395.45,1498.14,1344.94,1498.49,2],
 ['South Tower north cap',1290.14,1502.06,1337.23,1498.42,2],
 ['East Tower College ribbons',1410.82,1478.55,1430.95,1478.17,2],
 ['East Tower west service wall',1395.99,1509.65,1395.55,1488.26,2],
 ['Elizabeth podium return',1432.78,1471.79,1433.09,1488.81,1],
 ['Tower southeast notch',1432.5,1552.68,1422.72,1552.86,1],
 ['College glass joint',1395.43,1476.56,1400.84,1476.51,2]
] as const;
const facades=lines.map(([label,x,z,X,Z,photos])=>({label,a:[x,z] as V2,b:[X,Z] as V2,photos}));
const views:View[]=[];
function camera(label:string,cam:[number,number,number],look:[number,number,number],fov:number,w=746,h=500){
 const i=views.length;
 views.push({label,cam,look,fov,imageSize:[w,h],...(i<7?{ref:'../map-pipeline/reference/photos/mars-discovery-district/builder-review/ref'+i+'.jpg'}:{})});
}
camera('College centre',[1326.6,1.65,1421],[1326.6,18.56,1473],63,712,560);
camera('West seam',[1231,1.7,1449],[1269,16,1474],76,713,560);
camera('April east approach',[1398,1.7,1431],[1359,18,1472],94,747,560);
camera('West oblique and tower',[1297,1.6,1436],[1331,16.5,1474],71,747,560);
camera('Elizabeth elevated',[1464,31,1608],[1413.5,43,1535],54,456,560);
camera('Court looking east',[1349,1.6,1501.2],[1395,3.25,1502.2],84,747,560);
camera('Roof facing east',[1306,27.55,1494],[1334,18.6,1480.2],73,437,560);
camera('Portico underside',[1325.4,1.18,1462],[1327,5,1470],84);
camera('East ramp',[1345,1.18,1465],[1325,4,1471],78);
camera('West ramp',[1306,1.18,1465],[1326,4,1471],82);
camera('West return below',[1254,1.18,1466],[1258,7,1479],95);
camera('West wing reverse',[1301,1.18,1466],[1276,4,1473],80);
camera('East wing',[1350,1.18,1465],[1377,4,1470],82);
camera('Vestibule west',[1399,1.18,1464],[1415,3,1472],91);
camera('Vestibule east',[1417,1.18,1467],[1411,3.8,1472],89);
camera('Elizabeth southbound',[1440,1.18,1474],[1432,6,1496],84);
camera('Elizabeth northbound',[1438,1.18,1554],[1431,6,1528],83);
camera('Court reverse',[1392,1.18,1501.2],[1353,4,1498],87);
camera('Cupola relief',[1311,22,1446],[1326,32,1475],36);
camera('East brick reverse',[1397,1.18,1467],[1381,4,1471],82);
camera('West brick approach',[1253,1.18,1464],[1278,4,1472],80);
camera('South corner',[1436,1.18,1559],[1419,8,1553],80);
camera('Ramp and inscription',[1326.5,1.18,1456],[1326.5,5,1470],70);
camera('West arcade close',[1256.17,19.9,1481.7],[1257.64,20.1,1481.8],150);
camera('Arcade north reveal',[1254.8,18.4,1476.2],[1257.64,20,1479.7],87);
const brick='brick:#c1986e,#bda382',dark='brick:#a7815b,#af9479',buff='concrete:#e0c298',stone='concrete:#e4cfab',
 frame='paint:#292929',glass='glass:#1a2428',blue='glass:#405965',al='paint:#c9ccca',tin='paint:#7d898b',green='paint:#899578';
function build(k:Kit,{parts}:Parameters<BuildingModel['build']>[1]){
 const edge=(i:number)=>k.edge(...facades[i].a,...facades[i].b);
 let f:Frame=edge(0);
 function b(x:number,y:number,w:number,h:number,d:number,e:number,m:string){
  if(w<.001||h<.001)return;
  k.boxF(f,x,y,w,h,d,e,m);
 }
 function at(x:number,y:number,d:number){return k.at(f,x,y,d)}
 function panel(x:number,y:number,w:number,h:number,d:number,m:string){
  k.quad(at(x,y,d),at(x+w,y,d),at(x+w,y+h,d),at(x,y+h,d),m,f.n);
 }
 function column(x:number,z:number,r:number,y:number,h:number,m:string){
  const p=at(x,y,z);k.ngon(p.x,p.z,r,y,y+h,m,16);
  for(const dy of [0,h-.25])k.ngon(p.x,p.z,r*1.31,y+dy,y+dy+.25,m,16);
 }
 function grid(x:number,y:number,w:number,h:number,d:number,n:number,rows:number,m=blue){
  panel(x,y,w,h,d,m);
  for(let i=0;i<=n;i++)b(x+.015+(w-.085)*i/n,y+.013,.055,h-.026,d+.002,d+.078,tin);
  for(let i=0;i<=rows;i++)b(x+.012,y+.012+(h-.094)*i/rows,w-.024,.07,d+.01,d+.095,al);
 }
 function band(y:number,h:number,d:number,m=buff){b(-d,y,f.len+2*d,h,-.04,d,m)}
 function cornice(y:number){
  band(y,.21,.81);band(y+.21,.17,1,stone);band(y+.38,.16,1.14);
  for(let u=.18;u<f.len-.16;u+=.43)b(u,y-.2,.16,.2,.62,.88,buff);
 }
 function swag(x:number,y:number){
  for(const dx of [-.19,.19])column(x+dx,.78,.124,y+1.76,.31,stone);
  for(let i=0;i<6;i++){
   const r=.18+.05*Math.cos(i*2.3);
   const knot=at(x,0,.79);
   k.ngon(knot.x,knot.z,r,y+i*.296,y+i*.296+.28,buff,8,buff);
   for(const dx of [-.14,.14]){
    const p=at(x+dx,y+i*.296,.91);
    k.cone(p.x,p.z,.113,p.y+.22,p.y-.05,stone,7);
   }
  }
 }
 function win(x:number,y:number,w:number,h:number,round=false,archMat=dark,cols=3){
  k.window(f,x-w/2,y,w,h,{shape:round?'round':'rect',z:.322,proj:.377,surround:archMat,sw:.14,glass:w>2?'paint:#161716':glass,frame:w>2?undefined:frame,panes:[cols,h>2?5:3],sill:buff});
  if(!round){
   for(const u of [-1,0,1])b(x+u*w*.43-.105,y+h+.009,.21,.29,.62,.75,buff);
  }else{
   for(let i=1;i<12;i++){
    const a=i*Math.PI/12;
    const p=(r:number,t:number)=>at(x+r*Math.cos(t),y+h-w/2+r*Math.sin(t),.711);
    k.quad(p(w/2,a-.011),p(w/2+.146,a-.011),p(w/2+.146,a+.011),p(w/2,a+.011),buff,f.n);
   }
  }
 }
 // Punch the masonry plane to retain the setback behind each surround.
 function punched(openings:[number,number,number,number,boolean][],base:number,top:number){
  const holes=openings.map(([x,y,w,h,r])=>k.outline(x-w/2,y,w,h,r?'round':'rect').map(([u,v])=>at(u,v,.61)));
  k.face([at(0,base,.61),at(f.len,base,.61),at(f.len,top,.61),at(0,top,.61)],brick,f.n,holes);
  for(const [x,y,w,h,r] of openings)win(x,y,w,h,r);
  for(const x of [0,f.len-.075])b(x,base,.075,top-base,-.11,.62,brick);
 }
 const ring=parts.find(p=>p.h===26.1)!.r[0];
 const wall=(i:number)=>k.edge(ring[2*i],ring[i*2+1],ring[(2*i+2)%ring.length],ring[(2*i+3)%ring.length]);
 for(const i of [17,18,19,20,21,22,23,24,25,26,27,28,29,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60]){
  f=wall(i);
  const l=f.len,main=i===29||i===43, link=i===27||i===45, end=[17,25,47,59].includes(i);
  if(l<4.5){
   if(i===53){grid(-.21,-.05,l+.42,20,.83,3,8);
    for(const y of [7.62,13.11,18.89])b(-.24,y,l+.48,.39,.82,1.13,frame);b(0,19.96,l,6.24,-.05,.61,brick)}
   else {
    if(i!==51&&i!==55)b(-.7,-.13,l+1.4,26.31,-.14,.635,brick);
    if(i===51||i===55){
     for(let j=0;j<9;j++)b(.14,j*.76+.49,l-.28,.24,.61,.71,buff);
     punched([[l/2,8.87,1.03,2.73,false],[l/2,13.5,1.03,2.73,false]],-.13,26.18);
     for(const u of [-.62,l-.11])b(u,-.16,.73,26.36,-.05,.653,brick);
     for(const y of [8.35,17.61,19.84])b(-.24,y,l+.48,.29,.58,.96,stone);
    }
   }
   continue;
  }
  const n=main?4:end?1:l<9?2:3;
  const openings:[number,number,number,number,boolean][]=[];
  for(let j=0;j<n;j++){
   const x=main?(i===29?2.8:2.4)+j*2.917:(j+.5)*l/n;
   openings.push([x,3.43,1.27,3.25,!link]);
   if(!link)openings.push([x,8.98,1.289,2.758,false],[x,13.515,1.289,3.04,false]);
   else openings.push([x,12.62,1.39,2.17,true],[x,15.95,1.21,1.27,false]);
   if(main||end)openings.push([x,19.07,1.3,1.87,true]);
   if(main)swag(x-1.38,19.28);
  }
  punched(openings,-.14,link?18.46:main||end?22.55:18.48);
  band(.01,.48,.73);band(8.08,.23,.78);band(8.31,.16,.88,stone);
  if(link){
   for(let j=0;j<31;j++)column(.15+j*(l-.3)/30,.81,.064,8.49,.83,stone);
   b(-.13,9.32,l+.26,.14,.63,.98,stone);
  }
  cornice(18.03);
  if(main||end)cornice(22.12);
  const start=main||end?22.66:18.57;
  if(!main&&!end&&!link){
   for(const u of [.1,l-.47])for(let j=0;j<9;j++)b(u,.64+j*.78,.38,.37,.61,.74,buff);
  }
  // Glazed clerestory in the College setback.
  grid(0,start,l,26.27-start,.31,Math.ceil(l/2.4),Math.ceil((26.27-start)/1.55),'glass:#708584');
  if(main||end) {
   for(let y=17.22;y<17.97;y+=.24)b(0,y,l,.069,.613,.76,buff);
   for(const x of [.29,l-.58])b(x,8.51,.29,9.46,.62,.74,brick);
  }
  for(const x of [0,l-.15])b(x,start,.15,26.28-start,-.02,.38,tin);
 }
 f=k.edge(1253.32,1477.97,1257.64,1477.92);
 grid(-.25,-.09,f.len+.49,13.57,.46,3,5);
 f=edge(3);
 b(f.len-.29,-.21,.98,26.41,-.18,.71,brick);
 const arches:[number,number,number,number,boolean][]=[5.55,8.61,11.67].map(x=>[x,18.44,2.34,3.4,true]);
 punched(arches,-.19,26.16);cornice(22.16);
 for(const x of [.26,3.22,13.51,16.45])b(x,1,.5,21,-.02,.8,dark);
 // Centre block with layered pediment, stone entry and accessible approaches.
 f=k.edge(1321.86,1471.09,1331.32,1471.03);
 const c=f.len/2;
 for(const x of [0,f.len-.17]){
  b(x-.16,-.12,.49,26.42,-2.66,.69,brick);
  panel(x-.16,-.12,.49,26.42,-2.66,brick);
 }
 punched([[c-1.29,19.29,.86,1.7,false],[c,19.29,.86,1.7,false],[c+1.29,19.29,.86,1.7,false]],18.48,26.31);
 for(const dx of [-4.35,3.83])b(c+dx,21.78,.52,4.7,.59,.77,brick);
 for(const dx of [-3.64,-2.83,2.83,3.64])swag(c+dx,19.36);
 for(const x of [0,f.len-3.04])b(x,-.22,3.04,18.7,-1.88,.62,brick);
 grid(3.04,2.13,f.len-6.08,16.35,.35,4,9,glass);
 for(const y of [7.82,12.39,17.63])b(2.81,y,3.85,.24,.32,1.04,frame);
 for(const dx of [-3.21,-2.16,2.16,3.21])b(c+dx-.19,7.63,.38,10.32,.42,.91,dark);
 cornice(18.04);
 function pediment(y:number){
  const p=(x:number,h:number,d:number)=>at(c+x,y+h,d);
  k.face([p(-4.36,0,.83),p(4.36,0,.83),p(0,2.43,.83)],dark,f.n);
  for(const s of [-1,1])for(const [dy,d] of [[0,.98],[.16,1.13],[.32,1.2]]){
   const e=s*4.52;
   k.quad(p(e,dy,d),p(0,2.5+dy,d),p(0,2.68+dy,d),p(e,dy+.18,d),buff,f.n);
   k.quad(p(e,dy,.58),p(0,2.5+dy,.58),p(0,2.5+dy,d),p(e,dy,d),stone);
  }
 }
 band(21.51,.28,.94);pediment(21.79);
 for(const [y,h,d] of [[6.87,.29,3.52],[7.16,.64,3.39],[7.8,.19,3.68],[7.99,.7,3.51]])b(c-3.75,y,7.5,h,-.56,d,stone);
 const font:Record<string,string>={'1':'26227','0':'75557',C:'74447',o:'00757',l:'62227',e:'02743',g:'07571',S:'74717',t:'27223','.':'00002'};
 [...'101 College St.'].forEach((ch,j)=>[...(font[ch]??'')].forEach((row,i)=>{
  for(let bit=0;bit<3;bit++)if(+row&(4>>bit))panel(c+1.42-j*.2-bit*.049,7.55-i*.059,.05,.06,3.393,frame);
 }));
 for(const x of [c-1.66,c+1.46])b(x,2.29,.2,4.52,.41,1.27,buff);
 b(c-1.66,6.55,3.32,.28,.45,1.29,stone);
 grid(c-1.45,2.28,2.9,2.84,.54,2,1,glass);
 for(const x of [c-.19,c+.19])b(x,3.19,.039,.78,.57,.74,al);
 for(const dx of [-3.02,-2.18,2.18,3.02])column(c+dx,2.82,.31,2.26,4.61,stone);
 b(c-3.65,-.17,7.3,2.43,-.83,4.13,buff);
 for(let i=0;i<14;i++)b(c-2.95,i*.161,5.9,.161,4.1,9.17-i*.36,stone);
 for(const dx of [-3.71,3.71]){
  b(c+dx-.65,-.15,1.3,4.96,6.61,8.04,dark);
  column(c+dx*.869,7.74,.061,2.15,3.71,frame);
  const globe=at(c+dx*.869,5.86,7.74);
  k.dome(globe.x,globe.z,.23,5.86,.24,stone,12,5);
  k.dome(globe.x,globe.z,.23,5.86,-.24,stone,12,5);
  b(c+dx-.73,4.81,1.46,.26,6.52,8.14,buff);
  b(c+dx-.74,-.18,1.48,.94,6.5,8.18,stone);
 }
 for(const dx of [-2.86,0,2.86]){
  for(let i=0;i<=7;i++)b(c+dx-.033,2.18-i*.311,.066,.92,4.28+i*.68,4.35+i*.68,frame);
  for(const x of [c+dx-.035,c+dx+.035])k.quad(at(x,3.08,4.23),at(x,.88,9.14),at(x,.96,9.14),at(x,3.16,4.23),frame);
 }
 for(const s of [-1,1]){
  const p=(u:number,h:number,z:number)=>at(c+s*(3.62+u),2.26-u*.104+h,z);
  for(const d of [1.54,4.04]){
   k.quad(p(0,0,d),p(21,0,d),p(21,.66,d),p(0,.66,d),buff);
   k.quad(p(0,.66,d),p(21,.66,d),p(21,.72,d+.13),p(0,.72,d+.13),stone);
   for(let j=0;j<=21;j++)b(c+s*(3.62+j)-.022,2.9-j*.104,.044,.38,d,d+.065,frame);
   k.quad(p(0,1,d),p(21,1,d),p(21,1.06,d),p(0,1.06,d),frame);
  }
  k.quad(p(0,0,1.54),p(0,0,4.04),p(21,0,4.04),p(21,0,1.54),buff);
  k.quad(p(0,0,4.04),p(21,0,4.04),at(c+s*24.62,-.12,4.04),at(c+s*3.62,-.12,4.04),dark);
 }

 for(const s of [-1,1]){
  const u=s<0?c-23.3:c+5.35;
  b(u,-.17,17.95,.4,4.55,5.88,buff);
  for(let j=0;j<29;j++){
   const p=at(u+.33+j*.613,0,5.24);
   k.ngon(p.x,p.z,.413,.23,1.02+.06*Math.sin(j*1.8),'paint:#35452b',7,'paint:#475832');
  }
 }
 const cx=1326.6, cz=1475.14;
 for(const [r,y,h,m] of [[4.47,26.12,1.15,brick],[4.61,27.27,.19,buff],[3.55,27.46,6.96,buff],[3.89,34.42,.35,stone],[3.66,34.77,1.24,green],[3.8,36.01,.25,frame]] as const)
  k.ngon(cx,cz,r,y,y+h,m,8,m);
 for(let j=0;j<4;j++){
  const a=j*Math.PI/2;
  const point=(x:number):V2=>[cx+Math.cos(a)*x+Math.sin(a)*3.28,cz+Math.sin(a)*x-Math.cos(a)*3.28];
  f=k.edge(...point(-1.45),...point(1.45));
  grid(.64,27.47,1.62,4.72,.065,4,9,glass);
  b(.58,32.28,1.73,.7,.01,.12,green);
  for(const x of [.19,2.41])b(x,27.44,.3,6.65,.02,.21,stone);
  for(const y of [33.07,33.38,34.17,35.88])b(-.14,y,3.18,.17,-.04,.35,buff);
  column(-.08,-.103,.31,27.46,6.96,buff);
  column(2.97,-.103,.31,27.46,6.96,buff);
  b(-.39,34.08,.62,.48,-.42,.19,stone);
  for(const y of [27.62,33.65,34.86,35.78])b(-.11,y,3.12,.122,-.25,.285,buff);
  for(const x of [-.22,2.76])b(x,26.98,.36,1.47,.58,1.15,stone);
  for(let m=0;m<=14;m++)b(.16+m*.18,27.45,.045,.92,.94,1,frame);
  b(.1,28.37,2.71,.072,.91,1.04,frame);
 }
 k.dome(cx,cz,3.38,36.26,3.05,'paint:#898698');
 for(let j=0;j<8;j++){
  const dome=(a:number,t:number)=>at(0,0,0).set(cx+3.41*Math.cos(a)*Math.cos(t),36.28+3.08*Math.sin(t),cz+3.41*Math.sin(a)*Math.cos(t));
  for(let i=0;i<12;i++){
   const a=j*Math.PI/4,t=i*Math.PI/24,u=t+Math.PI/24;
   k.quad(dome(a,t),dome(a+.024,t),dome(a+.024,u),dome(a,u),frame);
  }
 }
 // Curtain ribbons. Only the supported upper parts pass behind the podium.
 function tower(start:number,top:number,count:number,spine=0){
  const l=f.len, pitch=(top-start)/count;
  for(let i=0;i<count;i++){
   const y=start+pitch*i;
   grid(-.51,y,l+1.02,pitch*.68,.525,Math.ceil(l/1.78),2,i%4===1?'glass:#50636b':blue);
   b(-.67,y+pitch*.68,l+1.34,pitch*.32,-.1,.69,al);
   b(-.68,y+pitch*.73,l+1.36,.066,.68,.74,tin);
  }
  if(spine){
   const sx=f.len<21?-.72:l-spine;
   b(sx,start+.03,spine+.72,top-start-.04,.44,.82,al);
   for(let y=start+.86;y<top;y+=1.14)b(sx,y,spine+.73,.036,.82,.84,tin);
  }
  b(-.71,top,l+1.42,80.63-top,-.07,.75,al);
  for(let y=top+.55;y<80.52;y+=.77)b(-.71,y,l+1.42,.025,.75,.77,tin);
 }
 f=edge(5);tower(10.8,74.3,15);
 f=edge(6);tower(6.6,74.3,16,10.24);
 for(let i=0;i<10;i++)b(5.9,76.32+i*.164,4.17,.089,.76,.86,tin);
 f=edge(12);tower(6.6,74.3,16);
 f=k.edge(1422.72,1552.86,1422.76,1555.12);tower(6.6,74.3,16);
 f=edge(9);tower(14.91,74.3,14);
 f=k.edge(1410.88,1481.1,1410.82,1478.55);tower(14.91,74.3,14);
 f=k.edge(1401.09,1481.29,1410.88,1481.1);tower(14.91,74.3,14);
 f=k.edge(1401.23,1488.15,1401.09,1481.29);tower(14.91,74.3,14);
 f=k.edge(1395.55,1488.26,1401.23,1488.15);tower(14.91,74.3,14);
 f=edge(10);tower(25.8,74.3,12,6.24);
 // Pale cladding and thin punched bands above the College Wing.
 b(5.66,26.19,10.12,53.86,.48,.91,al);
 for(let j=0;j<11;j++)panel(6.04,29+j*4.04,9.17,.704,.935,blue);
 for(let j=0;j<13;j++)b(5.69,27.36+j*4.04,10.06,.037,.91,.93,tin);
 // Pale stone frame above the Elizabeth glazing and a short run of deep slots.
 f=edge(5);
 grid(10.1,3.92,64.37,6.94,.51,38,3);
 for(const y of [4.11,10.16])b(10.03,y,65.17,.83,-.23,1.49,stone);
 for(const x of [10.03,52.2,56.42,60.64,64.86,69.08,73.3])b(x,4.94,2.07,5.22,-.25,1.49,stone);
 grid(52.19,4.96,22.31,5.18,.82,10,2,glass);
 f=edge(11);grid(-.49,-.18,f.len+1,15.24,.48,9,6);
 b(1.06,3.63,15.98,1.05,-.03,1.24,buff);
 for(let i=0;i<4;i++)b(i*4.35+1.06,4.68,1.69,10.45,-.06,1.24,stone);
 f=edge(13);grid(-.44,-.21,f.len+.97,15.18,.48,4,6);
 f=k.edge(1400.84,1476.51,1400.72,1472.44);grid(-.45,-.17,f.len+.93,15.18,.5,3,6);
 f=edge(4);grid(-.53,-.16,f.len+1.06,15.24,.49,19,6);
 for(let i=0;i<5;i++)b(16.21+i*3.54,4.84,1.58,10.19,-.1,1.28,stone);
 b(16.21,3.81,16.32,1.03,-.11,1.28,stone);
 b(1.13,3.45,14.94,.27,.31,3.84,al);
 b(1.09,3.72,15.02,.12,.32,3.94,tin);
 for(let i=0;i<18;i++)b(1.28+i*.82,3.37,.057,.08,.57,3.76,tin);
 for(const x of [2.01,12.36]){
  grid(x,.03,2.53,2.67,.58,2,1,glass);
  for(const dx of [1.07,1.42])b(x+dx,.86,.034,.91,.6,.79,al);
 }
 for(let j=0;j<12;j++){
  const p=(a:number,y:number)=>at(8.49+1.87*Math.cos(a),y,.57+1.87*Math.sin(a));
  const a=j*Math.PI/12,e=a+Math.PI/12;
  k.quad(p(a,0),p(e,0),p(e,2.95),p(a,2.95),glass);
  k.quad(p(a,2.95),p(e,2.95),p(e,3.41),p(a,3.41),al);
  b(8.46+1.87*Math.cos(a),.01,.056,2.94,.55+1.87*Math.sin(a),.62+1.87*Math.sin(a),al);
 }
 for(let i=0;i<21;i++)b(.14,.51+i*.128,1.47,.052,.49,.65,tin);
 f=edge(7);grid(-.15,-.15,f.len+.37,26.39,.37,21,13,'glass:#374f4d');
 b(1.25,.02,37.76,.44,4.66,10.41,buff);
 b(1.14,.46,37.98,.082,4.59,10.49,stone);
 b(1.37,.54,37.52,.04,4.83,10.28,'paint:#614e39');
 b(0,-.11,f.len,.13,.3,7.06,'concrete:#bcb5a9');
 for(let j=0;j<44;j++){
   const p=at(1.87+j*.83,0,8.16+.23*Math.sin(j));
   k.ngon(p.x,p.z,.62,.59,1.06+.12*Math.cos(j*1.82),'paint:#36442f',8,'paint:#475832');
 }
 for(let i=1;i<19;i++)b(i*2.6,.021,.018,.006,.46,4.54,tin);
 for(let i=1;i<=5;i++)b(0,.021,f.len,.006,.51+i*.75,.524+i*.75,tin);
 f=k.edge(1395.99,1509.65,1395.74,1497.39);
 b(.14,-.14,11.9,25.95,-.12,.48,al);
 for(let i=0;i<14;i++)b(.19,.5+i*1.8,11.8,.026,.48,.51,tin);
 panel(4.82,.12,1.45,2.54,.55,glass);
 f=edge(8);grid(-.35,26.15,f.len+.81,18.01,2.11,29,10);
 b(-.34,44.16,f.len+.77,2.78,-1.35,2.24,al);
 for(let i=0;i<28;i++)b(1,44.29+i*.082,9.5,.033,2.24,2.3,tin);
 // Roof grid from the architect's elevated view.
 f=k.edge(1290.2,1498.2,1395.1,1497.6);
 b(0,26.17,f.len,.1,0,13.65,'glass:#7b9093');
 b(0,26.25,f.len,.23,13.63,13.87,tin);
 b(29.47,26.14,11.98,2.85,14.03,17.44,dark);
 for(let j=0;j<50;j++)b(j*2.13,26.27,.072,.072,.05,13.62,tin);
 for(let j=0;j<=7;j++)b(0,26.34,f.len,.043,j*1.83,.06+j*1.83,al);
}
export default {name:'MaRS Discovery District',overlay:true,facades,views,build} satisfies BuildingModel;
