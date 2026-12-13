import type { BuildingModel } from '../kit/models';
import type { Kit,Frame } from '../kit/kit';

type P=[number,number];
const edges:[string,P,P,P][]=[
 ['College jewel box',[1220.9,1474.92],[1251.13,1474.54],[0,-1]],
 ['Jewel box west return',[1220.9,1474.92],[1221.34,1492.17],[-1,0]],
 ['University lobby and screen',[1221.34,1492.17],[1222.62,1556.6],[-1,0]],
 ['College tower',[1222.44,1479.56],[1255.05,1479.15],[0,-1]],
 ['University tower',[1222.44,1479.56],[1223.47,1550.89],[-1,0]],
 ['South tower west block',[1223.47,1550.89],[1255.81,1550.16],[0,1]],
 ['South tower east block',[1263.67,1558.16],[1283.67,1557.86],[0,1]],
 ['Exposed east return',[1283.67,1557.86],[1282.96,1505.45],[1,0]],
 ['Upper setback behind heritage',[1253.82,1505.87],[1282.96,1505.45],[0,-1]],
 ['Hospital lane podium',[1222.71,1562.81],[1241.93,1562.57],[0,1]],
 ['Receiving approach',[1241.94,1563.65],[1263.67,1563.38],[0,1]],
 ['Recess beside brick wing',[1251.19,1477.60],[1254.35,1477.55],[0,-1]],
 ['College east cheek',[1255.05,1479.15],[1255.34,1505.85],[1,0]],
 ['Service corner return',[1222.62,1556.6],[1222.71,1562.81],[-1,0]],
 ['Lane bridge west glazing',[1263.18,1558],[1263.18,1575],[-1,0]],
 ['South step',[1263.61,1550.1],[1263.67,1558.16],[-1,0]],
 ['South inner shoulder',[1255.81,1550.16],[1263.61,1549.98],[0,1]],
];
const mull='metal:#566b70', light='paint:#d7d4bf', cap='metal:#abb2af', dark='paint:#263236';
const low='glass:#476968',sky='glass:#7397bb', cool='glass:#5b899f', shade='glass:#263e48';
function skin(k:Kit,f:Frame,t:number,w:number,y:number,h:number,d:number,mat:string){
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function grid(k:Kit,f:Frame,t:number,w:number,y:number,h:number,z:number,glass:string,rows:number,upper=false){
  const n=Math.max(1,Math.round(w/(upper?1.66:1.338))), pitch=w/n, step=h/rows;
  const metal=upper?'metal:#728c9b':mull;
  skin(k,f,t,w,y,h,z,glass);
  for(let i=0;i<=n;i++){
    const a=t+(w-.05)*i/n;
    if(upper)skin(k,f,a,.042,y,h,z+.032,metal);
    else k.boxF(f,a,y,.052,h,z+.008,z+.135,'paint:#50646a');
    if(i<n && (i%5===2||i%7===4))skin(k,f,t+pitch*i+.06,pitch-.12,y+.06,h-.12,z+.012,
      upper?(glass===sky?'glass:#7091b4':'glass:#598399'):glass===cool?'glass:#608ba0':glass===shade?'glass:#2a4249':'glass:#446365');
  }
  for(let i=0;i<rows;i++){
    const a=y+i*step;
    skin(k,f,t,w,a,upper?.49:.22,z+.023,upper?'glass:#7096ac':'glass:#3e5555');
    if(upper)skin(k,f,t,w,a+.49,.07,z+.046,metal);
    else k.boxF(f,t,a+.22,w,.064,z+.013,z+.148,metal);
    skin(k,f,t,w,a+step*.72,.04,z+.042,metal);
  }
}
function screen(k:Kit,f:Frame,t:number,w:number,z:number){
  k.boxF(f,t,6.36,w,1.13,z-.98,z,'litSurface:#b3966b');
  k.boxF(f,t,7.5,w,6.43,z-.97,z-.74,'glass:#5f766a');
  for(let i=0;i<Math.ceil(w/2.7);i++)k.boxF(f,t+i*2.7,7.5,.056,6.64,z-.73,z-.12,mull);
  for(let i=0;i<29;i++) k.boxF(f,t,7.58+i*.218,w,.048,z-.235,z-.04,i%5===0?'litSurface:#d5b186':'litSurface:#b79265');
  k.boxF(f,t,14.02,w,.17,z-.9,z+.04,cap);
  for(let i=0;i<w-.5;i+=2.7)k.boxF(f,t+i,14.2,.053,.42,z-.47,z-.35,cap);
  k.boxF(f,t,14.61,w,.043,z-.47,z-.36,cap);
  k.boxF(f,t,6.34,w,.042,z-1.52,z+.02,'paint:#e2dfd3');
}
function tower(k:Kit,f:Frame,a:number,b:number,y:number,h:number,depth:number,mat:string){
  // Stock City datum remains behind the insulated glass. Cap projections on all sides.
  k.boxF(f,a,y,b-a,h,.395,depth-.04,dark);
  grid(k,f,a,b-a,y,h,depth,mat,Math.max(1,Math.round(h/4.43)),true);
  for(const t of [a-.022,b-.028]) k.boxF(f,t,y+.012,.049,h-.024,.363,depth+.01,cool);
  k.boxF(f,a,y-.148,b-a,.143,.29,depth+.04,dark);
}
function build(k:Kit){
  const frames=edges.map(([,a,b,n])=>k.edge(...a,...b,n));
  const [north,corner,west,nt,wt,st,se,east,back,south,dock,link,cheek,tail,bridge,step,shoulder]=frames;
  for(const f of [north,corner]){
    grid(k,f,-.48,f.len+.48,0,5.23,.48,low,2);
    grid(k,f,-.75,f.len+.75,5.23,10.88,.75,'glass:#637e85',3);
    k.boxF(f,-.76,5.12,f.len+.76,.1,-.08,.76,cap);
    k.boxF(f,-.76,16.12,f.len+.76,.11,-.28,.76,mull);
    k.boxF(f,0,0,f.len,.15,.27,.62,dark);
  }
  // Close the jewel box returns. Narrow seam stops at the retained wing.
  k.boxF(north,north.len-.1,.009,.1,16.12,-3.16,.74,mull);
  const jamb=k.edge(1251.13,1474.54,1251.19,1477.6,[1,0]);
  grid(k,jamb,-.76,jamb.len+.3,0,16.1,.46,shade,4);
  k.boxF(jamb,-.74,.008,.74,16.095,-.13,.451,mull);
  grid(k,link,0,link.len,.01,16.1,.57,shade,4);
  // City 3240 projects in front of the adjacent 3236 glass. Seal just this lip and the soffit.
  const seam=k.edge(1254.35,1477.55,1254.38,1478.39,[1,0]);
  grid(k,seam,-.59,1.46,.05,16.055,.08,shade,4);
  for(const u of [.57,1.43,2.29,3.15,4.01,4.87]) k.boxF(link,u,.8,.039,.69,.84,.97,cap);
  k.boxF(link,.23,1.03,5.0,.052,.86,.92,cap);
  k.boxF(link,.08,3.3,5.84,.05,1.86,1.89,'litSurface:#9d9886');
  k.boxF(link,.03,13.45,link.len-.06,.095,.58,.78,cap);
  k.boxF(link,0,16.13,link.len,.1,-.22,.65,dark);
  // College seam and the horizontal banding of the glazed return.
  k.boxF(link,.08,3.3,5.84,.42,.6,1.85,cap);
  for(const x of [.16,1.02,1.88,2.74,3.6,4.46]) k.boxF(link,x,0,.83,3.26,.73,.78,shade);
  for(const x of [.16,1.02,1.88,2.74,3.6,4.46,5.32])k.boxF(link,x,.01,.055,3.18,.79,.91,light);
  // Two stepped blue projections around the transparent western fold.
  // The corner overhang sits above the low transparent volume. The west cut-out is high at the south end.
  for(const f of [nt,wt]){
    tower(k,f,-.74,f===wt?26.94:f.len+.74,16.25,8.16,.74,low);
    const fold=f===nt?16.7:46.5;
    tower(k,f,-2.05,fold,24.51,43.66,2.05,sky);
    if(f===wt){
      tower(k,f,fold,f.len,24.51,31.02,2.05,sky);
      tower(k,f,fold,f.len,55.63,12.54,.74,low);
    }else tower(k,f,fold,f.len,24.51,43.66,.74,cool);
    tower(k,f,-2.05,f.len,68.28,17.38,2.05,sky);
    // Staggered white frit bars in B+H 0722. Lengths vary within storey bands.
    for(let j=0;j<13;j++)for(let i=1;i*1.55<f.len;i++){
      const x=i*1.55, y=26+j*4.46;
      if((f===nt && x>fold && y<68)||(f===wt && x>fold && y>54 && y<68))continue;
      if((i*37+j*19+i*j*7)%17<(f===nt?7:6))
        skin(k,f,x,y%2>.8?.23:.19,y,(i+j)%3?2.48:3.42,2.14,'litSurface:#e0e8eb');
    }
  }
  // Seal the setback over the southwest louvres. The City shoulder steps twice.

  const sw=k.edge(1222.31,1550.59,1222.5,1559.87,[-1,0]);
  grid(k,sw,0,sw.len,14.28,4.16,.48,shade,1);
  k.boxF(sw,0,16.09,sw.len,.12,-.52,.51,dark);
  const cornerSeal=k.edge(1222.5,1559.87,1222.71,1562.81,[-1,0]);
  grid(k,cornerSeal,-.16,cornerSeal.len+.93,14.27,4.16,.65,shade,1);
  k.boxF(cornerSeal,-.15,18.46,cornerSeal.len+.92,.12,-1.44,.69,mull);
  k.boxF(sw,0,18.45,sw.len,.13,-1.68,.56,mull);
  grid(k,st,-.61,st.len+.61,16.09,2.33,.75,shade,1);
  // Southwest photo shows blue glass to the edge of the screened high podium.
  tower(k,wt,26.2,wt.len-.08,16.31,8.1,2.045,sky);
  tower(k,st,-2.04,st.len+.64,18.55,36.98,2.02,sky);
  tower(k,st,-.67,st.len+.64,55.65,12.51,.7,low);
  tower(k,st,-2.04,st.len+.64,68.29,17.37,2.02,sky);
  tower(k,cheek,-.65,cheek.len+.64,16.32,69.32,.68,cool);
  for(let i=1;i<20;i++)for(let j=0;j<14;j++){
    const y=20.5+j*4.55;
    if(y>53&&y<68)continue;
    if((i*19+j*13+i*j*5)%23<5)skin(k,st,1.55*i,.185,y,2.84,2.11,'litSurface:#d7e3ed');
  }
  for(const f of [se,east,back,step,shoulder]){
    tower(k,f,-.68,f.len+.67,18.54,76.93,.69,cool);
    for(let i=0;i<16;i++)skin(k,f,-.68,f.len+1.35,19+i*4.52,.79,.762,'paint:#25384a');
  }
  // B+H southwest view confirms an enclosed glazed link above the lane. Approximate bearing at the City inset.
  k.boxF(bridge,0,25.46,bridge.len,.38,-4.08,.17,dark);
  k.boxF(bridge,0,25.85,bridge.len,4.91,-4.0,-.07,shade);
  grid(k,bridge,0,bridge.len,25.86,4.88,0,cool,1);
  k.boxF(bridge,0,30.77,bridge.len,.19,-4.06,.08,cap);
  for(let i=0;i<17;i++) k.boxF(bridge,i,25.39,.046,.065,-4.05,.09,mull);
  const coreN=k.edge(1232.19,1487.25,1253.52,1486.98,[0,-1]);
  const coreW=k.edge(1232.19,1487.25,1233.21,1550.67,[-1,0]);
  const coreE=k.edge(1253.52,1486.98,1253.82,1505.87,[1,0]);
  const coreS=k.edge(1233.21,1550.67,1263.61,1549.98,[0,1]);
  for(const f of [coreN,coreW,coreE,coreS])grid(k,f,-.62,f.len+1.24,85.66,9.81,.62,cool,2,true);
  // The southwest photo shows a full-height padded glass band above the low west block.
  const door=8.0,width=6.62,end=door+width;
  grid(k,west,0,door,0,5.32,.63,low,2);
  grid(k,west,0,door,5.32,10.8,1.16,low,3);
  k.boxF(west,0,5.23,door,.085,.21,1.16,mull);
  k.boxF(west,door-.08,5.32,.08,10.8,.3,1.16,mull);
  grid(k,west,door,width,0,16.16,.44,'glass:#384a47',6);
  grid(k,west,door,width,16.17,1.03,1.20,'glass:#344745',1);
  k.boxF(west,door,17.2,width,.17,.17,1.24,cap);
  grid(k,west,end,west.len-end,0,16.14,.66,'glass:#617d69',4);
  for(const x of [door+.12,end-.21])k.boxF(west,x,0,.085,16.16,.5,.85,cap);
  for(const y of [3.39,5.67,8.44,11.31,14.2]){
    k.boxF(west,door+.14,y,width-.31,.105,.59,.7,'metal:#707770');
    for(let i=0;i<4;i++)skin(k,west,door+.56+i*1.44,.51,y+.32,.048,.63,'litSurface:#aa9d75');
  }
  k.boxF(west,door+.22,2.65,width-.43,.61,.57,1.6,light);
  k.boxF(west,door+.22,2.59,width-.43,.055,.57,1.59,cap);
  for(let i=0;i<4;i++){
    const t=door+1.25+i*1.02;
    k.boxF(west,t,0,1,2.53,.59,.63,shade);
    for(const off of [0,.94])k.boxF(west,t+off,.01,.056,2.51,.635,.74,cap);
    for(const y of [.08,.98,2.42])k.boxF(west,t,y,1,.069,.635,.73,cap);
    k.boxF(west,t+(i%2?.14:.83),.78,.036,.58,.738,.84,light);
  }
  k.boxF(west,door-.04,0,.74,6.45,.86,1.65,cap);
  k.boxF(west,door,0,.66,2.39,1.653,1.69,dark);
  screen(k,west,end,west.len-end,1.75);
  k.boxF(west,end,7.51,.77,8.7,1.05,1.81,'litSurface:#b79e7e');
  // The west pier carries the vertical MaRS wordmark in the plaza photograph.
  const paths=[[[0,0],[4,0],[2,2],[4,4],[0,4]],[[2,0],[3,1],[3,3],[2,4],[0,4],[0,1],[1.5,1],[1.5,4]],[[0,0],[4,0],[4,3],[3,4],[2,3],[2,0],[0,4]],[[.4,0],[0,1],[0,3],[1,4],[2,3],[2,1],[3,0],[4,1],[4,4]]];
  paths.forEach((path,j)=>{
    for(let i=1;i<path.length;i++){
      const [u,v]=path[i-1],[x,y]=path[i];
      const len=Math.hypot(x-u,y-v),dx=(v-y)*.17/len,dy=(x-u)*.17/len;
      const pt=(a:number,b:number)=>k.at(west,door+.54-a*.11,3.42+j*.565+b*.104,1.661);
      k.quad(pt(u+dx,v+dy),pt(x+dx,y+dy),pt(x-dx,y-dy),pt(u-dx,v-dy),mull,west.n);
    }
  });
  // Plaque, sign and door frames in the two public entrance photos.
  k.boxF(west,door+.38,2.73,width-.76,.43,1.602,1.62,'litSurface:#898880');
  for(const x of [2.87,3.02,3.17])k.boxF(west,door+x,2.88,.055,.15,1.63,1.65,light);
  // Reuse the same vertical lettering at the subway marker.
  for(const [j,path] of paths.entries())for(let i=1;i<path.length;i++){
    const [u,v]=path[i-1],[x,y]=path[i],l=Math.hypot(x-u,y-v);
    const dx=(v-y)*.17/l,dy=(x-u)*.17/l;
    const pt=(a:number,b:number)=>k.at(north,north.len-3.32+a*.2,7.12+j*1.4+b*.285,1.97);
    k.quad(pt(u+dx,v+dy),pt(x+dx,y+dy),pt(x-dx,y-dy),pt(u-dx,v-dy),mull,north.n);
  }
  k.boxF(north,north.len-3.58,0,1.32,13.67,1.36,1.95,light);
  k.boxF(north,north.len-3.59,0,1.36,3.18,1.96,2.02,dark);
  k.boxF(north,north.len-3.48,2.66,1.14,.16,2.03,2.05,'paint:#a6262b');
  // Southwest leaf and blue wayfinding blade visible in the PHO driveway photograph.
  for(const x of [3.51,4.52]){
    k.boxF(tail,x,.01,.99,2.6,.8,.83,shade);
    for(const dx of [0,.935])k.boxF(tail,x+dx,.02,.052,2.58,.84,.91,cap);
    for(const y of [.14,1,2.51])k.boxF(tail,x,y,.98,.067,.84,.92,light);
  }
  k.boxF(tail,2.26,0,1.03,3.3,2.18,2.47,'paint:#175498');
  for(const [x,y,w,h] of [[2.51,2.55,.06,.3],[2.56,2.81,.14,.04],[2.69,2.69,.045,.13],[2.56,2.67,.14,.035],[2.8,2.65,.29,.043]]){
    k.boxF(tail,x,y,w,h,2.51,2.52,'litSurface:#c3cad3');
  }
  for(const y of [2,2.52,2.96])k.boxF(tail,2.36,y,.79,.036,2.48,2.5,light);
  for(const sign of [-1,1])for(let i=0;i<5;i++)k.boxF(tail,3.07-i*.028,2.64+sign*i*.028,.034,.037,2.53,2.54,'litSurface:#c3cad3');
  grid(k,tail,0,tail.len+.77,0,16.12,.66,low,4);
  screen(k,tail,0,tail.len+1.7,1.75);
  grid(k,south,-.65,south.len+.1,0,6.35,.76,low,2);
  screen(k,south,-1.75,south.len+1.9,1.72);
  grid(k,south,0,south.len,14.28,4.13,.71,shade,1);
  k.boxF(south,0,18.43,south.len,.14,-3.71,.73,mull);
  // Recesses in front of the City boundary. Keep traffic lanes unoccupied.
  const reveal=k.edge(1241.93,1562.57,1241.94,1563.65,[-1,0]);
  k.boxF(reveal,.16,.01,1.89,16.042,-.23,.15,'paint:#b2b1ac');
  k.boxF(south,-.66,14.29,.72,4.1,-.49,.74,mull);
  k.boxF(south,south.len-.35,.02,.64,6.31,.06,.91,cap);
  k.boxF(dock,0,5.68,dock.len,10.41,-.46,1.92,'paint:#babbb6');
  for(const [a,w] of [[0,2.25],[8.3,1.02],[14.4,1.02],[20.34,1.38]]) k.boxF(dock,a,0,w,5.66,-.23,1.92,'paint:#b2b1ac');
  for(const [a,w] of [[2.25,6.05],[9.32,5.08],[15.42,4.92]]){
    skin(k,dock,a,w,0,5.68,.32,'paint:#1b2225');
    k.boxF(dock,a+.02,4.42,w-.04,1.18,.33,.59,'paint:#585751');
    k.boxF(dock,a+.04,.03,w-.08,4.36,.33,.35,'paint:#3e4140');
    for(const u of [.19,w-.42])k.boxF(dock,a+u,.05,.21,4.34,.41,.64,'paint:#646561');
    k.boxF(dock,a+.22,3.94,w-.44,.39,.4,.61,'paint:#686862');
    for(let i=0;i<3;i++)k.boxF(dock,a+.52+i*1.63,5.61,.71,.043,.44,1.45,'paint:#faf7de');
  }
  for(const t of [2.31,8.13,9.38,14.23,15.48,20.17]){
    k.boxF(dock,t,0,.11,5.56,.33,.75,'paint:#76746d');
    k.boxF(dock,t,.22,.12,.89,.76,.82,'paint:#cba95c');
  }
  k.boxF(dock,9.63,0,.91,2.32,.38,.51,mull);
  // Suspended utility runs and the bay number over the first service opening.
  for(const x of [4.44,11.24,17.41]){
    k.boxF(dock,x,4.96,.055,.65,1.19,1.25,dark);
    k.boxF(dock,x-.13,4.85,.32,.11,1.14,1.28,'paint:#b6934b');
  }
  k.boxF(dock,4.83,4.39,.71,.94,.62,.67,'paint:#bbb7aa');
  for(const y of [4.52,4.81,5.10])k.boxF(dock,5.03,y,.29,.07,.68,.7,dark);
  k.boxF(dock,5.31,4.52,.06,.65,.71,.73,dark);
  for(const x of [3,6,10.6,13.6,16.8,19.3])k.boxF(dock,x,5.46,.28,.12,.95,1.22,'litSurface:#fffbd4');
  k.boxF(dock,1.27,.61,.76,2.19,1.95,2.01,'paint:#215993');
  k.boxF(dock,1.18,.02,1.35,.14,1.94,2.41,'paint:#e1b649');
}

const model:BuildingModel={ name:'MaRS Phase 2',overlay:true,build,
  facades:edges.map(([label,a,b])=>({label,a,b,photos:1})),
  views:[
    {"label":"University and College","cam":[1176,1.65,1432],"look":[1224,26,1473],"fov":69,"imageSize":[760,480],"ref":"https://realestate.utoronto.ca/wp-content/uploads/2026/04/MaRS_Still-exterior-corner-760x480.jpg"},
    {"label":"Plaza doors","cam":[1188,1.65,1504],"look":[1222,8.15,1504],"fov":49,"imageSize":[760,480],"ref":"https://realestate.utoronto.ca/wp-content/uploads/2026/06/2_20181025-MaRS-042-ECom-760x480.jpg"},
    {"label":"Brick seam","cam":[1262,1.62,1464],"look":[1250,27.5,1478],"fov":97,"imageSize":[760,480],"ref":"https://realestate.utoronto.ca/wp-content/uploads/2026/04/MaRS_Exterior_Still-north-760x480.jpg"},
    {"label":"Hospital lane","cam":[1209,2.1,1569],"look":[1249,5,1563],"fov":90,"imageSize":[900,600]},
    {"label":"Receiving recess","cam":[1238,1.63,1573.9],"look":[1253,3.1,1564],"fov":58,"imageSize":[567,368],"ref":"https://www.publichealthontario.ca/-/media/Documents/D/2014/directions-shipping-dock-clinical-samples.pdf?hash=AC547C29976E0FE518069530EE3567C9&rev=e8402672ac6840ac8cb33fdd9503a88f&sc_lang=en#page=1"},
    {"label":"South envelope, construction","cam":[1168,1.6,1610],"look":[1249,45,1551],"fov":77,"imageSize":[900,600]},
    {"label":"Upper return behind heritage","cam":[1364,1.7,1434],"look":[1266,48,1506],"fov":66,"imageSize":[900,600]},
    {"label":"College from east","cam":[1253,1.5,1464],"look":[1224,5,1475],"fov":88,"imageSize":[900,600]},
    {"label":"College return","cam":[1210,1.45,1469],"look":[1227,6,1475],"fov":87,"imageSize":[900,600]},
    {"label":"West from south","cam":[1213,1.5,1542],"look":[1222,5,1497],"fov":83,"imageSize":[900,600]},
    {"label":"West from north","cam":[1212,1.5,1482],"look":[1221,5,1516],"fov":83,"imageSize":[900,600]},
    {"label":"Under screen","cam":[1220,1.45,1520],"look":[1222,6,1531],"fov":85,"imageSize":[900,600]},
    {"label":"Dock reverse","cam":[1262,1.4,1570],"look":[1241,4,1564],"fov":85,"imageSize":[900,600]},
    {"label":"Plaza underside","cam":[1218,1.5,1500],"look":[1222,2.7,1504],"fov":94,"imageSize":[900,600]},
    {"label":"North link reverse","cam":[1243,1.6,1469],"look":[1252,4,1477],"fov":83,"imageSize":[900,600]},
    {"label":"Corner underside","cam":[1213,1.5,1468],"look":[1222,25,1480],"fov":89,"imageSize":[900,600]},
    {"label":"Southwest corner and bridge","cam":[1208,1.6,1574],"look":[1220,7.76,1560],"fov":87,"imageSize":[920,801],"ref":"https://bharchitects.com/wp-content/uploads/2017/03/BH_MaRS_0917-e1573662065593.jpg"},
    {"label":"North skyline","cam":[1210,1.7,1241],"look":[1253,41,1480],"fov":26,"imageSize":[910,910],"ref":"https://bharchitects.com/wp-content/uploads/2017/03/MaRS_Story4-1920x1920.jpg"},
    {"label":"Northwest full height","cam":[1183,1.7,1439],"look":[1225,26,1473],"fov":61,"imageSize":[920,920],"ref":"https://bharchitects.com/wp-content/uploads/2017/03/BH_MaRS_1745-960x960.jpg"},
    {"label":"Southwest dusk angle","cam":[1199,1.6,1576],"look":[1225,24,1553],"fov":63,"imageSize":[920,920],"ref":"https://bharchitects.com/wp-content/uploads/2017/03/BH_MaRS_1942-960x960.jpg"},
    {"label":"Old and new seam","cam":[1255.6,1.55,1437],"look":[1254.4,12.6,1477],"fov":40,"imageSize":[900,900],"ref":"https://bharchitects.com/wp-content/uploads/2017/03/BH_MaRS_1711-960x960.jpg"},
    {"label":"East glazing above heritage","cam":[1320,1.65,1434],"look":[1321,14,1476],"fov":106,"imageSize":[1100,550],"ref":"https://smithandandersen.com/sites/default/files/styles/1280px_wide/public/2022-05/MaRS-ParcelB_BannerSize_2270x1335.jpg?itok=ZaWOMJQ2"},
    {"label":"Screen wrap","cam":[1209,1.65,1573],"look":[1220,8.1,1562],"fov":68,"imageSize":[900,900],"ref":"https://bharchitects.com/wp-content/uploads/2017/03/MaRS_Story2-1920x1920.jpg"},
    {"label":"Upper frit detail","cam":[1210,1.7,1570],"look":[1222,61.1,1526],"fov":17,"imageSize":[850,850],"ref":"https://bharchitects.com/wp-content/uploads/2017/03/BH_MaRS_0722-960x960.jpg"},
    {"label":"PHO driveway","cam":[1214,1.55,1569],"look":[1222,2.03,1556.5],"fov":53,"imageSize":[566,356],"ref":"https://www.publichealthontario.ca/-/media/Documents/D/2014/directions-shipping-dock-clinical-samples.pdf?hash=AC547C29976E0FE518069530EE3567C9&rev=e8402672ac6840ac8cb33fdd9503a88f&sc_lang=en#page=1"},
  ]
};
export default model;
