import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Kit, Frame} from '../kit/kit';

// Place index 1183, 252 College. Anonymous City 146 sits ahead of the
// world ring. Keep every tread north of the College path edge at Z1423.83.
const wall='paint:#b8af9d', light='paint:#d7d0bb', dark='paint:#53493e', roof='paint:#413f43';
const brick='brick:#935443',oak='paint:#ad6135', iron='metal:#272524', stone='concrete:#a49b8b';
const glass='glass:#3d423f', board='paint:#ad875e';
const p=(x:number,y:number,z:number)=>new Vector3(x,y,z);
function build(k:Kit){
 const box=(x:number,z:number,w:number,d:number,a:number,b:number,m:string)=>k.box({cx:x,cz:z,w,d},a,b,m,m);
 const beam=(a:Vector3,b:Vector3,r:number,m:string)=>{
   const v=b.clone().sub(a).normalize(), u=v.clone().cross(Math.abs(v.y)>.97?p(0,0,1):p(0,1,0)).normalize().multiplyScalar(r);
   const w=v.clone().cross(u);
   const end=(o:Vector3)=>Array.from({length:7},(_,i)=>o.clone().addScaledVector(u,Math.cos(i*2*Math.PI/7)).addScaledVector(w,Math.sin(i*2*Math.PI/7)));
   const s=end(a),e=end(b);
   s.forEach((q,i)=>{const j=(i+1)%7;k.quad(q,s[j],e[j],e[i],m,q.clone().sub(a))});
   k.face(s,m,v.clone().negate());k.face(e,m,v);
 };
 const south=(z:number)=>k.edge(438,z,450,z,[0,1]);
 const win=(f:Frame,t:number,y:number,w:number,h:number,g=glass,rows=2)=>{
   k.window(f,t,y,w,h,{glass:g,surround:light,frame:dark,sw:.086,proj:.18,sill:light,panes:[1,rows]});
   k.boxF(f,t-.13,y-.085,w+.26,.082,.01,.23,stone);
 };
 // West projecting gable, shallow angled lower bay and paired attic lights.
 box(440.68,1419.05,3.98,3.62,.03,8.89,wall);
 box(444.42,1420.35,9.63,.58,.02,8.82,wall);
 box(449.415,1415.76,.65,9.82,.02,8.85,wall);
 const face=south(1420.86);
 k.crossGable(face,.64,4.10,8.85,12.09,wall,roof,dark,6.2);
 k.gable({cx:444.24,cz:1415.94,w:10.86,d:9.45},8.84,11.76,roof,wall,.16);
 const east=k.edge(449.74,1410.85,449.74,1420.67,[1,0]);
 k.crossGable(east,.98,5.34,8.84,11.98,wall,roof,dark,4.57);
 for(const x of [1.31,2.65]){
   win(face,x,5.65,.96,1.91);
   k.boxF(face,x,7.01,.96,.048,.063,.126,light);
   k.boxF(face,x+.465,7.07,.034,.49,.065,.116,light);
 }
 for(let j=0;j<4;j++)k.boxF(face,1.45+j*.52,9.96,.04,.26,.06,.13,dark);
 for(const x of [1.66,2.73])win(face,x,9.02,.81,.68);
 for(let i=0;i<12;i++)k.boxF(face,1.05+i*.28,7.85,.105,.22,.03,.15,light);
 for(const y of [7.72,8.09,9.86])k.boxF(face,y>9?1.49:1,y,y>9?2.4:3.42,.083,.02,.215,light);
 for(const i of [2.28,3.66])win(east,i,5.66,.93,1.86);
 win(east,3.13,9.11,.86,.96);
 k.chimney(448.28,1417.87,.59,.75,8.5,13.00,brick,dark);
 const bay=[[438.7,1420.87],[439.24,1421.33],[441.38,1421.33],[441.98,1420.87]];
 for(let i=1;i<bay.length;i++){
  const [a,b]=bay[i-1],[c,d]=bay[i],f=k.edge(a,b,c,d,[0,1]);
  for(const [lo,hi,m] of [[.03,1.32,stone],[1.32,4.65,wall],[4.65,4.86,dark]] as const) k.boxF(f,0,lo,f.len,hi-lo,-.54,0,m);
  win(f,.13,1.78,f.len-.26,2.18,i===2?board:glass,i===2?1:2);
 }
 // Faceted upper bow below the conical roof.
 const bx=445.55,bz=1420.01;
 k.ngon(bx,bz,1.73,5.16,8.81,wall,10,wall,0);
 k.ngon(bx,bz,1.84,8.82,8.99,dark,16,roof);
 k.cone(bx,bz,1.89,8.99,11.65,roof,20);
 for(const a of [Math.PI*.3,Math.PI*.7]){
   const x=bx+1.68*Math.cos(a),z=bz+1.68*Math.sin(a),dx=.5*Math.sin(a),dz=-.5*Math.cos(a);
   win(k.edge(x-dx,z-dz,x+dx,z+dz,[0,1]),.12,5.74,.76,2.14);
 }
 // Porch back wall, boarded window, glass insert in the east leaf.
 const porch=south(1420.64);
 win(porch,4.87,1.83,2.04,2.07,'paint:#c1b9a3',1);
 win(porch,7.33,1.88,.71,2.03,'paint:#837767',1);
 k.boxF(porch,8.43,1.42,1.37,2.65,0,.085,dark);
 k.boxF(porch,8.52,1.46,1.18,2.48,.088,.124,'paint:#716b60');
 const door=south(1420.769);
 win(door,8.69,2.31,.81,1.36,glass,1);
 for(const x of [8.74,9.41])k.boxF(door,x,2.48,.044,1.07,.063,.135,dark);
 box(447.21,1421.42,.21,.22,4.39,4.45,dark);
 box(447.21,1421.42,.14,.15,4.36,4.385,light);
 k.boxF(porch,8.57,2.37,.06,.27,.16,.24,iron);
 for(const y of [1.63,1.97])k.boxF(porch,8.68,y,.87,.24,.13,.16,dark);
 // Return of the original deck. Modern CAMH path limits the visible strip.
 box(449.55,1418.58,.54,3.62,4.49,4.955,light);
 box(449.54,1418.58,.59,3.66,4.969,5.083,wall);
 for(const z of [1416.87,1419.82]){
  k.ngon(449.695,z,.128,1.56,4.49,oak,12,oak);
  for(const y of [1.525,4.39])k.ngon(449.69,z,.141,y,y+.065,dark,10,light);
  box(449.63,z,.36,.49,.04,1.55,stone);
 }
 box(445.61,1421.30,8.11,1.43,.07,1.45,stone);
 box(443.91,1422.03,2.18,.054,.43,.45,light);
 for(let j=0;j<11;j++)box(442.93+j*.19,1422.036,.13,.04,.55,1.015,iron);
 box(445.61,1421.26,8.38,1.77,4.48,4.975,light);
 box(445.61,1421.26,8.53,1.89,4.97,5.09,wall);
 for(let i=0;i<30;i++)box(441.6+i*.27,1421.34,.012,1.45,4.46,4.476,stone);
 for(const x of [442.23,445.54,449.05]){
   box(x,1421.72,1.04,.78,.39,1.91,x===445.54?brick:'brick:#b79b83');
   box(x,1421.72,1.13,.84,1.92,2.06,light);
   for(const dx of [-.234,.234]){
    k.ngon(x+dx,1421.73,.174,2.06,4.48,oak,14,oak);
    for(const y of [2.07,2.17,4.34,4.423])k.ngon(x+dx,1421.73,.205,y,y+.052,dark,14,oak);
   }
 }
 const guard=(f:Frame,len:number,y:number,h:number,n:number)=>{
  for(const q of [.08,h])k.boxF(f,0,y+q,len,.04,-.024,.024,iron);
  for(let i=0;i<=n;i++)k.boxF(f,i*len/n-.015,y,.03,h+.066,-.018,.018,iron);
 };
 guard(k.edge(441.59,1422.01,449.71,1422.01,[0,1]),8.12,5.09,1.12,44);
 guard(k.edge(449.77,1416.89,449.77,1422.01,[1,0]),5.12,5.09,1.12,29);
 guard(k.edge(442.77,1422.03,444.98,1422.03,[0,1]),2.21,1.45,.69,14);
 for(let i=0;i<13;i++){
  const x=442.84+i*.169;
  k.ngon(x,1422.02,.055,1.46,1.86,dark,7);
  k.ngon(x,1422.02,.078,1.60,1.76,oak,7);
 }
 const sign=south(1422.145);
 ['abged','afgcd','abged'].forEach((s,i)=>{
   const x=8.98+i*.196;
   for(let j=0;j<3;j++)k.boxF(sign,x,4.817-j*.116,.14,.025,.017,.039,iron);
   for(const l of s)if('bfec'.includes(l))k.boxF(sign,x+('bc'.includes(l)?.117:0),'bf'.includes(l)?4.715:4.595,.024,.103,.017,.039,iron);
 });
 box(445.9,1422.18,.48,.15,4.71,4.90,dark);
 box(445.9,1422.27,.39,.036,4.75,4.86,light);
 // Two separate flights and the low garden boundary. No ground mesh edits.
 const flight=(z:number,w:number,hi:number,n:number,t:number,h:number)=>{
   for(let j=0;j<n;j++)box(447.25,z+t*(j+.5),w,t-.003,.016,hi-j*h,light);
   for(const x of [447.25-w*.45,447.25+w*.45]){
    const a=p(x,hi+.82,z),b=p(x,hi+.82-n*h,z+n*t);
    for(const q of [a,b])beam(q.clone().add(p(0,-.86,0)),q,.026,iron);
    beam(a,b,.032,iron);
   }
 };
 flight(1422.02,2.52,1.31,5,.182,.168);
 box(447.22,1423.077,3.14,.287,.018,.47,stone);
 flight(1423.23,1.43,.47,3,.19,.15);
 box(442.68,1422.43,7.4,1.63,.021,.29,'paint:#77634e');
 box(448.81,1423.44,1.52,.52,.02,.25,'paint:#806956');
 for(const [x,w] of [[442.66,7.55],[448.86,1.63]])box(x,1423.37,w,.23,.025,.38,stone);
 box(449.65,1422.79,.14,1.54,.021,.4,stone);
 box(438.91,1421.18,.16,4.42,.02,.37,stone);
 for(let i=0;i<9;i++)k.ngon(438.31,1418.38+i*.52,.42,.06,1.04+.09*Math.cos(i),'paint:#405137',7,'paint:#47593b');
 // One forecourt tree, separate from the street tree in the sidewalk.
 const bark='paint:#54473c';
 k.ngon(444.13,1422.79,.35,.27,1,bark,10);
 beam(p(444.13,.76,1422.79),p(443.9,6.35,1422.72),.25,bark);
 for(let i=0;i<8;i++){
  const a=i*2.4,t=p(443.9,5.27+i*.19,1422.72),q=p(443.8+Math.cos(a)*2.31,9.39+i*.49,1422.76+Math.sin(a)*1.16);
  beam(t,q,.094,bark);
  for(const dx of [-1,1]){
    const b=q.clone().add(p((.67+.34*Math.cos(i))*dx,1.19+.5*Math.sin(i),.5*dx));
    beam(q,b,.039,bark);
    for(const s of [-1,1])beam(b,b.clone().add(p(.77*s,.58+.32*Math.sin(i*s),dx*.39)),.019,bark);
    const twig=t.clone().lerp(q,.68);
    beam(twig,twig.clone().add(p(1.15*dx,.44+.15*i,.64*dx)),.033,bark);
  }
  // Street canopy begins
  const leaf=i%2?'paint:#506936':'paint:#607c40';
  k.dome(q.x,q.z,1.84,q.y,1.72,leaf,8,3);
  k.dome(q.x,q.z,1.84,q.y,-1.39,leaf,8,3);
  const tx=q.x+Math.cos(a)*1.46,tz=q.z+Math.sin(a);
  k.dome(tx,tz,1.1,q.y-.21,.86,leaf,6,2);
  k.dome(tx,tz,1.1,q.y-.21,-.84,leaf,6,2);
  // Street canopy ends
 }
}
const model:BuildingModel={name:'R. Gilmour House',overlay:true,build,
 facades:[{label:'College gable and numbered porch',a:[437.9,1415.2],b:[448,1415.3],photos:4},
 {label:'East gable and porch return',a:[448,1415.3],b:[447.95,1409],photos:2},
 {label:'West gable edge at shop gap',a:[437.9,1415.2],b:[437.88,1413.9],photos:1}],
 views:[
 {
  "label": "April front",
  "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=seE4WSgDLMdjXeApWcwoLA&heading=323&pitch=4&fov=78",
  "cam": [
   448,
   2.6,
   1446.2
  ],
  "look": [
   441.9,
   4.95,
   1421
  ],
  "fov": 78,
  "imageSize": [
   1280,
   720
  ]
 },
 {
  "label": "April west",
  "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=hHk1PbPhH-swDE8mDqsplg&heading=25&pitch=3&fov=76",
  "cam": [
   421,
   2.54,
   1431
  ],
  "look": [
   434,
   3.68,
   1421
  ],
  "fov": 76,
  "imageSize": [
   1280,
   720
  ]
 },
 {
  "label": "September front",
  "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=Zfs8K5zSGFjA2x6iWE8JlQ&heading=323&pitch=4&fov=75",
  "cam": [
   449.3,
   2.55,
   1444.5
  ],
  "look": [
   444.2,
   4.69,
   1421
  ],
  "fov": 75,
  "imageSize": [
   1280,
   720
  ]
 },
 {
  "label": "Green 1966",
  "ref": "https://www.rasc.ca/sites/default/files/styles/xxl__800x800_/public/arimages/252CollegeSt-19661025.jpg?itok=C98YKzS8",
  "cam": [
   457,
   1.55,
   1440
  ],
  "look": [
   445.8,
   6.46,
   1418
  ],
  "fov": 52,
  "imageSize": [
   1000,
   670
  ]
 },
 {
  "label": "Winter archive",
  "ref": "https://www.rasc.ca/sites/default/files/styles/xxl__800x800_/public/arimages/1960s-252college.jpg?itok=WRKQn1oQ",
  "cam": [
   451.2,
   1.53,
   1437
  ],
  "look": [
   443.8,
   6.5,
   1420
  ],
  "fov": 40,
  "imageSize": [
   775,
   1000
  ]
 },
 {
  "label": "Porch soffit",
  "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=seE4WSgDLMdjXeApWcwoLA&heading=323&pitch=4&fov=78",
  "cam": [
   447.27,
   1.42,
   1425.55
  ],
  "look": [
   446.65,
   3.65,
   1421
  ],
  "fov": 82,
  "imageSize": [
   960,
   760
  ]
 },
 {
  "label": "West low",
  "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=hHk1PbPhH-swDE8mDqsplg&heading=25&pitch=3&fov=76",
  "cam": [
   436.4,
   1.4,
   1426.4
  ],
  "look": [
   443,
   2.9,
   1421.6
  ],
  "fov": 85,
  "imageSize": [
   1024,
   720
  ]
 },
 {
  "label": "East low",
  "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=seE4WSgDLMdjXeApWcwoLA&heading=323&pitch=4&fov=78",
  "cam": [
   452.5,
   1.4,
   1425
  ],
  "look": [
   446.7,
   2.9,
   1421
  ],
  "fov": 86,
  "imageSize": [
   1024,
   720
  ]
 },
 {
  "label": "Gable and guard",
  "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=seE4WSgDLMdjXeApWcwoLA&heading=323&pitch=4&fov=78",
  "cam": [
   445,
   1.57,
   1432
  ],
  "look": [
   444.3,
   7.9,
   1420
  ],
  "fov": 59,
  "imageSize": [
   970,
   790
  ]
 }
]};
export default model;
