import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';
import { facadeInscription } from '../kit/facadeInscription';

const red='longBrick:#a8634e,#9f7869', darkBrick='brick:#966854,#947d69';
const stone='ashlar:#d7c7a9', trim='paint:#cbb99a', cream='concrete:#d5cbb9';
const metal='paint:#524d45', sash='paint:#393733', bronze='paint:#79644a';
const pane='glass:#405863', lowerGlass='glass:#314649', green='glass:#588880';
const up=new Vector3(0,1,0);
type Light={c:number,b:number,w:number,h:number,cols:number,rows:number,arch?:boolean,door?:boolean};
function light(c:number,b:number,w:number,h:number,cols=1,rows=1):Light {
  return {c,b,w,h,cols,rows};
}
function patch(k:Kit,f:Frame,pts:V2[],depth:number,material:string,holes:V2[][]=[]) {
  const points=(p:V2[])=>p.map(([t,y])=>k.at(f,t,y,depth));
  k.face(points(pts),material,f.n,holes.map(points));
}
function rect(a:number,b:number,y:number,h:number):V2[]{return [[a,y],[b,y],[b,h],[a,h]];}
function strip(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,mat:string) {
  patch(k,f,rect(a,b,y,h),d,mat);
}
function ledge(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,e:number,mat:string) {
  k.boxF(f,a,y,b-a,h-y,d,e,mat);
}
function band(k:Kit,f:Frame,a:number,b:number,y:number,h:number,back:number,front:number,mat:string,cuts:Light[]) {
  const intervals=cuts.filter(o=>o.b<h&&o.b+o.h>y).map(o=>[o.c-o.w/2,o.c+o.w/2]).sort((x,z)=>x[0]-z[0]);
  let start=a;
  for(const [l,r] of intervals){if(l>start)ledge(k,f,start,l,y,h,back,front,mat);start=Math.max(start,r);}
  if(start<b)ledge(k,f,start,b,y,h,back,front,mat);
}
function outline(k:Kit,o:Light){return k.outline(o.c-o.w/2,o.b,o.w,o.h,o.arch?'round':'rect');}

// Each opening pierces the masonry. Its jamb, head and sill share the pane outline.
function opening(k:Kit,f:Frame,o:Light,wallDepth:number,back:number,mat:string,fr:string,glass:string) {
  const line=outline(k,o),a=o.c-o.w/2,b=o.c+o.w/2,head=o.b+o.h;
  for(let j=0;j<line.length;j++){
    const p=line[j],q=line[(j+1)%line.length];
    k.quad(k.at(f,...p,back),k.at(f,...q,back),k.at(f,...q,wallDepth),k.at(f,...p,wallDepth),
      mat,f.u.clone().multiplyScalar(p[1]-q[1]).addScaledVector(up,q[0]-p[0]));
  }
  const baseSash=o.b<.6||o.arch;
  patch(k,f,line,back,baseSash?'paint:#3e5053':glass);
  if(baseSash)patch(k,f,line,back+.012,'clearGlass:#93a9ad');
  const frame=back+.055, spring=o.arch?head-o.w/2:head;
  for(let j=0;j<=o.cols;j++){
    const t=a+j*o.w/o.cols;
    strip(k,f,Math.max(a,t-.039),Math.min(b,t+.039),o.b,spring,frame,fr);
  }
  for(let j=0;j<=o.rows;j++){
    const y=j===0?o.b:j===o.rows?spring-.066:o.b+(spring-o.b)*(o.rows===2?.66:j/o.rows);
    strip(k,f,a,b,y,y+.065,frame+.014,fr);
  }
  if(o.door)for(const t of [o.c-.13,o.c+.13])ledge(k,f,t-.02,t+.02,o.b+.83,o.b+1.15,frame+.02,frame+.11,bronze);
}
function wall(k:Kit,f:Frame,a:number,b:number,y:number,h:number,lights:Light[],mat:string,depth=.65,back=.34,fr=sash,glass=pane) {
  patch(k,f,rect(a,b,y,h),depth,mat,lights.map(o=>outline(k,o)));
  for(const o of lights) opening(k,f,o,depth,back,mat,fr,glass);
}
function rim(k:Kit,f:Frame,a:number,b:number,top:number){
  ledge(k,f,a-.15,b+.15,top-.76,top-.47,.37,.85,trim);
  ledge(k,f,a-.27,b+.27,top-.47,top-.13,.36,1.08,cream);
  ledge(k,f,a-.30,b+.30,top-.13,top,-.05,1.14,metal);
}
const upperSill=10.676,top=21.55;
function historic(k:Kit,f:Frame,a:number,b:number,centres:number[],side:'college'|'huron'|'east',portal:number) {
  const openings:Light[]=[];
  for(const [i,c] of centres.entries()){
    openings.push(light(c,upperSill,3.355,3.306,3,2));
    for(const t of [c-.96,c+.96])openings.push(light(t,15.55,1.42,2.86,1,2));
    const atPortal=Math.abs(c-portal)<2.2;
    if(side==='college'&&atPortal){
      for(const t of [c-1.1,c,c+1.1])openings.push(light(t,7.82,.64,1.0));
    }else if(side==='east'){
      if(i===centres.length-1)openings.push(light(c,4.22,2.65,5.02,2,3));
      else if(i===1)openings.push(light(c+.40,8.25,.75,.83));
    }else if(!atPortal || side==='college'){
      for(const t of [c-.78,c+.78]){
        openings.push(light(t,4.32,1.06,1.81),light(t,7.34,1.04,1.53));
      }
    }
    if(!atPortal || side==='east')openings.push(light(c,.18,side==='east'?1.86:2.09,2.44,1,2));
  }
  if(side==='college')openings.push({...light(portal,1.57,2.24,4.48,2,1),arch:true,door:true});
  wall(k,f,a,b,.025,top-.48,openings,red);
  for(const o of openings.filter(o=>o.b>4 && !o.arch)){
    ledge(k,f,o.c-o.w/2-.055,o.c+o.w/2+.055,o.b-.135,o.b-.018,.652,.78,trim);
  }
  band(k,f,a,b,.035,.96,.654,.715,stone,openings);
  for(const y of [1.14,1.90,2.68,3.22])band(k,f,a,b,y,y+.07,.653,.762,darkBrick,openings);
  band(k,f,a,b,3.77,4.15,.652,.87,stone,openings);
  band(k,f,a,b,9.46,9.69,.652,.87,trim,openings);
  band(k,f,a,b,9.70,9.84,.66,.91,stone,openings);
  for(const c of centres){
    for(const y of [14.11,18.51])ledge(k,f,c-1.87,c+1.87,y,y+.14,.652,.84,trim);
    for(const s of [-1,1]){
      const t=c+s*1.95;
      ledge(k,f,t-.115,t+.115,9.85,18.49,.652,.81,red);
      ledge(k,f,t-.16,t+.16,18.495,18.68,.65,.89,trim);
    }
  }
  band(k,f,a,b,18.72,18.93,.652,.85,stone,[]);
  rim(k,f,a,b,top);
}
function arch(k:Kit,f:Frame,c:number) {
  const spring=4.93,inner=1.12,outer=2.21;
  // A stepped stone shoulder sits between the top plaque and the arch rings.
  const shoulder:V2[]=[[c-2.53,3.79],[c+2.53,3.79],[c+2.53,6.47],[c+1.73,6.47],
    [c+1.73,7.47],[c-1.73,7.47],[c-1.73,6.47],[c-2.53,6.47]];
  const springCut=k.outline(c-inner-.02,3.84,2*inner+.04,spring+inner+.02-3.84,'round');
  patch(k,f,shoulder,.93,stone,[springCut]);
  for(const side of [-1,1]){
    const t=c+side*2.32;
    ledge(k,f,t-.24,t+.24,6.10,6.51,.94,1.11,trim);
    ledge(k,f,t-.15,t+.15,5.81,6.09,.94,1.05,stone);
  }
  for(let i=0;i<23;i++){
    const a=Math.PI*i/23,b=Math.PI*(i+1)/23;
    const ring=(r:number,t:number):V2=>[c+r*Math.cos(t),spring+r*Math.sin(t)];
    patch(k,f,[ring(inner,a),ring(outer,a),ring(outer,b),ring(inner,b)],1.16,stone);
    patch(k,f,[ring(1.61,a+.013),ring(1.96,a+.013),ring(1.96,b-.013),ring(1.61,b-.013)],1.20,i%2?trim:'paint:#b6a68c');
    const p=ring(inner,a),q=ring(inner,b);
    k.quad(k.at(f,...p,.65),k.at(f,...q,.65),k.at(f,...q,1.16),k.at(f,...p,1.16),trim,f.u.clone().multiplyScalar(-Math.cos((a+b)/2)).addScaledVector(up,-Math.sin((a+b)/2)));
  }
  for(const s of [-1,1]){
    const t=c+s*1.68;
    ledge(k,f,t-.52,t+.52,1.52,4.92,.66,1.16,stone);
    ledge(k,f,t-.56,t+.56,3.89,4.14,1.17,1.32,trim);
    for(const dx of [-.19,.19])ledge(k,f,t+dx-.033,t+dx+.033,2.08,3.67,1.17,1.21,cream);
    const p=k.at(f,c+s*3.11,3.46,1.0);
    k.ngon(p.x,p.z,.082,3.46,4.18,metal,8);k.ngon(p.x,p.z,.21,4.17,4.47,'paint:#ede2bf',12);
  }
  ledge(k,f,c-1.60,c+1.60,7.22,7.73,.66,1.04,stone);
  ledge(k,f,c-1.72,c+1.72,7.74,7.89,.67,1.14,trim);
  ledge(k,f,c-1.18,c+1.18,3.37,3.63,.38,.94,stone);
  patch(k,f,k.outline(c-.90,3.68,1.80,2.08,'round'),.42,'paint:#463e33');
  patch(k,f,k.outline(c-.76,3.83,1.52,1.75,'round'),.445,'glass:#342d25');
  ledge(k,f,c-.043,c+.043,3.84,5.49,.448,.51,bronze);
  for(const side of [-1,1]){
    const t=c+side*.55;
    strip(k,f,t-.5,t+.5,1.58,3.34,.435,'paint:#73573b');
    strip(k,f,t-.37,t+.37,2.13,3.14,.448,'glass:#302f2a');
    ledge(k,f,t+.26,t+.30,2.30,2.59,.454,.53,bronze);
  }
  for(const t of [c-.99,c-.07,c+.07,c+.99])ledge(k,f,t-.047,t+.047,1.62,3.35,.402,.50,bronze);
  // The flight climbs eastward, parallel to College. Its south cheek carries the bench.
  const left=c-6.27,landing=c-2.11,end=c+2.35,near=.94,far=3.17;
  for(let i=0;i<10;i++){
    const a=left+(landing-left)*i/10,b=left+(landing-left)*(i+1)/10;
    ledge(k,f,a,b,.02,(i+1)*.157,near,far,cream);
  }
  ledge(k,f,landing,end,.02,1.572,near,far,cream);
  const cheek:V2[]=[[left,.015],[end,.015],[end,1.58],[landing,1.58]];
  patch(k,f,cheek,far+.12,cream);
  facadeInscription(k,f,'STUDENT COMMONS',c+.22,.91,.21,far+.13,metal,.24);
  ledge(k,f,c-1.65,end+.45,.43,.58,far+.13,far+.75,cream);
  for(const depth of [near+.02,far-.12]){
    for(const [a,b,y,h] of [[left,landing,.94,2.51],[landing,end,2.51,2.51]]){
      const p=k.at(f,a,y,depth),q=k.at(f,b,h,depth);
      k.quad(p,q,q.clone().addScaledVector(up,.046),p.clone().addScaledVector(up,.046),metal,f.n);
      if(depth>near+.1)patch(k,f,[[a,y-.84],[b,h-.84],[b,h-.05],[a,y-.05]],depth,'clearGlass:#81ada4');
    }
    for(const t of [left,landing-1.5,landing,end-.04]){
      const y=.15+Math.min(1,(t-left)/(landing-left))*1.42;
      ledge(k,f,t-.023,t+.023,y,y+.93,depth-.026,depth+.026,metal);
    }
  }
}
function glazedBox(k:Kit,f:Frame,a:number,b:number,base:number,head:number,depth:number,mat:string,divs:number){
  // Concealed backing and floor plates give the projecting glass volume its soffit and returns.
  ledge(k,f,a,b,base,base+.15,.66,depth+.06,cream);
  ledge(k,f,a,b,head-.12,head,.65,depth+.065,cream);
  const front=k.edge(...xz(k,f,a,depth),...xz(k,f,b,depth),[f.n.x,f.n.z]);
  const ends=[k.edge(...xz(k,f,a,.64),...xz(k,f,a,depth),[-f.u.x,-f.u.z]),
              k.edge(...xz(k,f,b,.64),...xz(k,f,b,depth),[f.u.x,f.u.z])];
  for(const face of [front,...ends]){
    const n=face===front?divs:2;
    if(mat===green){
      strip(k,face,0,face.len,base+.15,head-.12,-.17,'paint:#557c70');
      for(let j=0;j<n;j++){
        const x=face.len*(j+.55)/n;
        ledge(k,face,x-.052,x+.052,base+.16,head-.13,-.16,-.09,'paint:#a6bdb0');
      }
      strip(k,face,0,face.len,base+.15,head-.12,0,'clearGlass:#87b5a7');
    }else{
      strip(k,face,0,face.len,base+.15,head-.12,0,mat);
    }
    for(let i=0;i<=n;i++){
      const t=face.len*i/n;
      ledge(k,face,t-.026,t+.026,base+.16,head-.13,.008,.066,metal);
    }
    const mid=(base+head)/2;
    strip(k,face,0,face.len,mid-.045,mid+.045,.075,metal);
    if(mat===green)strip(k,face,0,face.len,base+.16,base+.43,.076,'paint:#668c80');
  }
}
function xz(k:Kit,f:Frame,t:number,d:number):V2 {const p=k.at(f,t,0,d);return [p.x,p.z];}
function porch(k:Kit,f:Frame,c:number) {
  const a=c-2.54,b=c+2.54;
  for(const t of [a,b-.63])ledge(k,f,t,t+.63,.026,3.47,.68,2.06,cream);
  const door={...light(c+.06,.04,3.70,2.75,4,1),door:true};
  // Give the opening positive masonry margins at both jambs.
  wall(k,f,a+.53,b-.51,.018,3.09,[door],cream,.92,.71,metal,lowerGlass);
  for(const t of [c-.75,c-.07,c+.07,c+.79])ledge(k,f,t-.038,t+.038,.07,2.75,.79,.85,trim);
  ledge(k,f,a,b,2.92,3.46,.94,2.18,cream);
  glazedBox(k,f,a,b,3.48,10.45,2.16,'glass:#68848c',3);
  for(const t of [a-4.4,a-2.2,a-.28])ledge(k,f,t-.025,t+.025,.03,.86,2.0,2.06,metal);
  ledge(k,f,a-4.5,a-.18,.80,.85,2.0,2.06,metal);
}
function stairTower(k:Kit) {
  const south=1406.46,north=1392.42,x=586.12,roof=24.55;
  const e=k.edge(x,south,x,north,[1,0]),s=k.edge(580.8,south,x,south,[0,1]),n=k.edge(x,north,580.8,north,[0,-1]);
  const entry={...light(8.56,.11,9.73,3.46,9,2),door:true};
  const windows=[entry,light(7.2,6.18,4.55,3.81,4,2),light(7.48,13.1,2.23,10.44,2,3),light(13.42,3.76,.72,19.77,1,5)];
  wall(k,e,0,e.len,.025,roof,windows,cream,.20,.055,'paint:#a39f90','glass:#587585');
  for(const f of [s,n]){
    const slot=f===s?light(2.62,.16,1.04,23.2,1,7):light(.63,3.82,.8,19.46,1,5);
    wall(k,f,-.06,f.len+.15,.025,roof,[slot],cream,.17,.035,metal,pane);
  }
  const west=k.edge(580.8,north,580.8,south,[-1,0]);
  strip(k,west,0,west.len,14.12,roof,.04,cream);
  k.face([[580.73,north-.17],[x+.20,north-.17],[x+.20,south+.17],[580.73,south+.17]].map(([a,b])=>new Vector3(a,roof,b)),'paint:#8f908b',up);
  for(const y of [3.73,6.06,10.10,13.02,17.6,21.5,24.43])band(k,e,.01,e.len-.01,y,y+.027,.204,.227,trim,windows);
  for(const t of [2.1,4.36,6.7,9.24,11.79]){const p=k.at(e,t,0,1.40);k.ngon(p.x,p.z,.095,.025,.81,metal,8);k.ngon(p.x,p.z,.096,.82,.98,cream,8);}
}
function rear(k:Kit) {
  const east=k.edge(586.26,1392.48,586.31,1381.12,[1,0]);
  const vents=[light(2.1,.19,1.43,2.1),light(4.18,.19,.96,2.1),light(7.45,.31,.86,1.22,3)];
  wall(k,east,0,east.len,.027,19.04,vents,darkBrick);
  const north=k.edge(586.31,1381.12,564.84,1380.99,[0,-1]), openings:Light[]=[];
  for(const c of [2.24,6.13,10.03,13.92,17.82]){
    openings.push(light(c,3.04,2.05,c>5&&c<15?3.65:2.92,2),light(c,8.16,2.0,2.68,2,2),
      light(c,12.02,1.99,2.58,2,2),light(c,16.04,1.74,1.42,2));
  }
  wall(k,north,0,north.len,2.61,19.035,openings,darkBrick);
  for(const y of [7.25,15.19,18.85])ledge(k,north,0,north.len,y,y+.18,.657,.84,trim);
}
function build(k:Kit) {
  const south=k.edge(551.78,1423.48,583.61,1423.67,[0,1]),west=k.edge(551.97,1380.18,551.78,1423.48,[-1,0]),
        east=k.edge(583.61,1423.67,583.95,1406.42,[1,0]);
  const c=13.48;
  historic(k,south,-.65,south.len+.65,Array.from({length:6},(_,i)=>3.88+i*4.801),'college',c);
  arch(k,south,c);glazedBox(k,south,22.03,south.len+.10,2.81,10.28,2.24,green,8);
  const hc=24.67;
  historic(k,west,3.05,west.len+.65,Array.from({length:8},(_,i)=>5.47+4.80*i),'huron',hc);
  porch(k,west,hc);
  historic(k,east,-.65,east.len+.22,[2.56,7.41,12.33],'east',-20);
  // Visible masonry arrises connect the offset wall faces around both corners.
  for(const [x,z,side] of [[551.78,1423.48,-1],[583.61,1423.67,1]]){
    const edge=k.edge(x+side*.65,z+.65,x+side*.65,z,[side,0]);
    strip(k,edge,0,edge.len,.03,top-.76,.012,red);
  }
  rear(k);stairTower(k);
  // Raise the parapet on the mapped main part; its inner courtyard outline stays open.
  const ring:V2[]=[[551.78,1423.48],[551.97,1380.18],[553.48,1380.19],[553.25,1386.4],
    [563.55,1386.69],[563.23,1397.11],[564.88,1397.12],[564.75,1406.86],[573.14,1407.11],
    [581.49,1407.35],[581.4,1406.38],[582.14,1406.41],[583.95,1406.42],[583.61,1423.67]];
  k.prism(ring,19.54,21.31,red,'paint:#99968d');
}

const views: View[] = [
  {
    "label": "College elevation and six upper bays",
    "ref": "https://jrstudio.ca/wp-content/uploads/2022/04/UTSC-13_1920_Op.jpg",
    "cam": [
      567.65,
      6.3,
      1461.2
    ],
    "look": [
      567.68,
      10.77,
      1423.6
    ],
    "fov": 55,
    "imageSize": [
      1120,
      754
    ]
  },
  {
    "label": "College arch, lateral stair and glass cheek",
    "ref": "https://jrstudio.ca/wp-content/uploads/2022/04/UTSC-11_1920_Op.jpg",
    "cam": [
      557.8,
      1.67,
      1428.6
    ],
    "look": [
      565.5,
      3.91,
      1424.35
    ],
    "fov": 73,
    "imageSize": [
      864,
      900
    ]
  },
  {
    "label": "Southeast corner and six-storey east stair",
    "ref": "https://cdn.skyrisecities.com/forum/attachments/20210327_102139-jpg.308811/",
    "cam": [
      605.5,
      1.8,
      1454
    ],
    "look": [
      571,
      10.3,
      1417
    ],
    "fov": 58,
    "imageSize": [
      1120,
      840
    ]
  },
  {
    "label": "Huron bays looking south to the porch",
    "ref": "https://cdn.skyrisecities.com/forum/attachments/20210327_101855-jpg.308804/",
    "cam": [
      546.0,
      1.64,
      1394
    ],
    "look": [
      551.75,
      5.5,
      1405.1
    ],
    "fov": 68,
    "imageSize": [
      675,
      900
    ]
  },
  {
    "label": "Huron accessible entrance and mirrored porch",
    "ref": "https://cdn.skyrisecities.com/forum/attachments/20210327_101925-jpg.308806/",
    "cam": [
      543,
      1.66,
      1406.7
    ],
    "look": [
      551.83,
      4.85,
      1404.4
    ],
    "fov": 67,
    "imageSize": [
      675,
      900
    ]
  },
  {
    "label": "Fields passage looking north beside historic wing",
    "ref": "https://cdn.skyrisecities.com/forum/attachments/20210731_125526-jpg.339085/",
    "cam": [
      588.5,
      1.68,
      1418.6
    ],
    "look": [
      584.48,
      5.12,
      1408.5
    ],
    "fov": 72,
    "imageSize": [
      675,
      900
    ]
  },
  {
    "label": "East stair and grade entry looking north",
    "ref": "https://cdn.skyrisecities.com/forum/attachments/20210731_125546-jpg.339086/",
    "cam": [
      592.5,
      1.67,
      1408.2
    ],
    "look": [
      586,
      6.1,
      1397
    ],
    "fov": 67,
    "imageSize": [
      675,
      900
    ]
  },
  {
    "label": "North brick end and stair return looking south",
    "ref": "https://cdn.skyrisecities.com/forum/attachments/20210731_125637-jpg.339088/",
    "cam": [
      590.2,
      2.3,
      1380
    ],
    "look": [
      586,
      6.1,
      1395
    ],
    "fov": 66,
    "imageSize": [
      675,
      900
    ]
  },
  {
    "label": "North wing above the courtyard rail",
    "ref": "https://cdn.skyrisecities.com/forum/attachments/20210731_125641-jpg.339089/",
    "cam": [
      586.42,
      3.2,
      1374.8
    ],
    "look": [
      576.47,
      8.75,
      1381.02
    ],
    "fov": 73,
    "imageSize": [
      675,
      900
    ]
  }
];
export default {name:"Student Commons",overlay:true,views,facades:[
  {
    "label": "College Street six glazed upper bays",
    "a": [
      551.78,
      1423.48
    ],
    "b": [
      583.61,
      1423.67
    ],
    "photos": 2
  },
  {
    "label": "College Street projecting green glass box",
    "a": [
      573.81,
      1423.61
    ],
    "b": [
      583.61,
      1423.67
    ],
    "photos": 2
  },
  {
    "label": "Huron accessible entrance and reading porch",
    "a": [
      551.875,
      1402.3
    ],
    "b": [
      551.852,
      1407.4
    ],
    "photos": 1
  },
  {
    "label": "Huron historic window bays",
    "a": [
      551.957,
      1383.23
    ],
    "b": [
      551.78,
      1423.48
    ],
    "photos": 1
  },
  {
    "label": "Fields passage historic south wing",
    "a": [
      583.61,
      1423.67
    ],
    "b": [
      583.95,
      1406.42
    ],
    "photos": 2
  },
  {
    "label": "East stair and accessible passage doors",
    "a": [
      586.12,
      1406.46
    ],
    "b": [
      586.12,
      1392.42
    ],
    "photos": 2
  },
  {
    "label": "North wing blind passage end",
    "a": [
      586.26,
      1392.48
    ],
    "b": [
      586.31,
      1381.12
    ],
    "photos": 1
  },
  {
    "label": "Bahen courtyard rear upper window run",
    "a": [
      586.31,
      1381.12
    ],
    "b": [
      564.84,
      1380.99
    ],
    "photos": 1
  }
],build} satisfies BuildingModel;
