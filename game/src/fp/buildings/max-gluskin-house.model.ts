import type { BuildingModel, View } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const oldBrick='brick:#985643,#946757', brick='brick:#a06d57,#b28d75';
const northBrick='brick:#98523e,#a7785e', stone='rubble:#676460,#887b70';
const cream='paint:#d7ccae', white='paint:#e2d7bd', buff='ashlar:#bfaa88';
const slate='slate:#727b79', metal='metal:#505758', recess='paint:#393d3a';
const wood='paint:#795039', rust=['paint:#b16339','paint:#ab5932','paint:#bb683c'];
const modernTop=14.13, oldEave=11.36, southTop=11.37;
function edge(k:Kit,a:V2,b:V2,n:V2){return k.edge(...a,...b,n);}
function shifted(f:Frame,d:number):Frame{return {...f,o:f.o.clone().addScaledVector(f.n,d)};}
function strip(k:Kit,f:Frame,t:number,y:number,w:number,h:number,depth:number,mat:string){
  k.boxF(f,t,y,w,h,depth-.045,depth,mat);
}
function sash(k:Kit,f:Frame,c:number,y:number,w:number,h:number,cols=1,rows=2,d=.08,trim=cream){
  const x=c-w/2,b=.061;
  laboratoryPane(k,f,x,y,w,h,d,y<4);
  for(const t of [x,x+w-b])strip(k,f,t,y,b,h,d+.074,trim);
  for(const yy of [y,y+h-b])strip(k,f,x+b,yy,w-2*b,b,d+.075,trim);
  for(let i=1;i<cols;i++) strip(k,f,x+w*i/cols-.018,y+b,.036,h-2*b,d+.053,trim);
  for(let i=1;i<rows;i++) strip(k,f,x+b,y+h*i/rows-.027,w-2*b,.054,d+.085,trim);
}
function historicLight(k:Kit,f:Frame,c:number,y:number,w:number,h:number,cols=1,rows=2){
  sash(k,f,c,y,w,h,cols,rows);
  k.boxF(f,c-w/2-.09,y-.13,w+.18,.13,0,.23,buff);
  strip(k,f,c-w/2-.07,y+h+.008,w+.14,.23,.058,oldBrick);
}
function masonry(k:Kit,f:Frame,height:number,mat=brick,base=.58){
  k.boxF(f,0,.025,f.len,base-.025,-.12,0,stone);
  k.boxF(f,0,base+.003,f.len,height-base-.003,-.12,0,mat);
}
function curtain(k:Kit,f:Frame,height:number,count:number,plinth:number){
  k.boxF(f,0,.025,f.len,plinth-.025,-.15,-.015,metal);
  const lines=[plinth,height*.32,height*.659,height-.08];
  laboratoryPane(k,f,.015,plinth,f.len-.03,height-plinth,.023,false);
  laboratoryPane(k,f,.016,plinth,f.len-.032,height*.273-plinth,.046,true);
  for(const y of [height*.273,height*.59])strip(k,f,.015,y,f.len-.03,.095,.158,'paint:#424b4c');
  for(let i=0;i<=count;i++)strip(k,f,Math.max(.002,Math.min(f.len-.064,f.len*i/count-.032)),plinth,.06,height-plinth,.116,metal);
  for(const y of lines)strip(k,f,.01,y,f.len-.02,.06,.131,metal);
  for(let i=0;i<count;i+=2){
    const w=f.len/count-.12;
    strip(k,f,f.len*i/count+.06,height*.59,w,height*.065,.035,'glass:#647e83');
  }
  k.boxF(f,0,height+.003,f.len,.075,-.18,.105,metal);
}
function spindles(k:Kit,f:Frame,t:number,w:number,y:number,h:number,count:number,d:number){
  for(let i=0;i<count;i++){
    const c=t+(i+.5)*w/count;
    strip(k,f,c-.028,y,.056,h,d,cream);
    strip(k,f,c-.053,y+h*.4,.106,h*.16,d+.015,cream);
  }
  k.boxF(f,t-.05,y+h,w+.10,.087,d-.12,d+.055,white);
}
function entryRail(k:Kit,f:Frame,t:number,dNear:number,dFar:number,landing:number){
  const top=landing+.88;
  for(const [d,base] of [[dNear,landing],[dFar,.12]]){
    k.boxF(f,t,base,.054,.90,d-.025,d+.025,metal);
  }
  for(const drop of [0,.49]){
    const pts=[[dNear,top-drop],[dFar,1.00-drop],[dFar,.94-drop],[dNear,top-.06-drop]];
    k.face(pts.map(([d,y])=>k.at(f,t+.059,y,d)),metal,f.u);
  }
}
function porch(k:Kit,f:Frame,c:number){
  const left=c-1.39,right=c+1.39,proj=1.75,floor=.79;
  strip(k,f,left+.26,floor,2.26,3.11,.05,wood);
  for(const x of [c-.82,c+.05]){
    strip(k,f,x,1.03,.77,.48,.11,'paint:#684635');
    sash(k,f,x+.38,1.65,.61,1.34,1,1,.12,wood);
  }
  strip(k,f,c-.84,3.17,1.68,.40,.12,recess);
  for(let i=0;i<9;i++){
    const x=c-.77+i*.173;
    for(const sign of [-1,1]){
      const a=sign>0?3.21:3.47,b=sign>0?3.47:3.21;
      k.face([[x,a],[x+.025,a],[x+.168,b],[x+.143,b]].map(([t,y])=>k.at(f,t,y,.19)),cream,f.n);
    }
  }
  for(let i=0;i<4;i++) k.boxF(f,left-.06,.035+i*.187,2.90,.185,.10,proj+1.33-i*.33,buff);
  k.boxF(f,left-.06,floor,2.90,.12,.090,proj+.12,buff);
  for(const x of [left,right]) {
    entryRail(k,f,x,proj+.18,proj+1.38,floor);
    const post=x-.10;
    k.boxF(f,post,.92,.20,3.32,proj-.20,proj+.025,cream);
    for(const [y,h,w] of [[.93,.69,.30],[1.57,.14,.35],[1.75,.12,.24],[2.04,.20,.27],[3.50,.12,.27],[4.10,.17,.33]])
      k.boxF(f,x-w/2,y,w,h,proj-.23,proj+.06,white);
    const sign=x===left?1:-1;
    const pts:V2[]=[[x,3.63],[x,4.33],[x+sign*.65,4.33],[x+sign*.59,4.21],[x+sign*.36,4.16],[x+sign*.17,4.01]];
    k.face(pts.map(([t,y])=>k.at(f,t,y,proj+.09)),cream,f.n);
  }
  k.boxF(f,left-.18,4.32,3.14,.14,-.04,proj+.16,cream);
  spindles(k,f,left,2.78,4.47,.24,16,proj+.06);
  k.boxF(f,left-.22,4.80,3.22,.23,-.04,proj+.27,white);
  k.boxF(f,left-.25,5.04,3.28,.085,-.05,proj+.30,slate);
}
function crowther(k:Kit){
  const f=edge(k,[678.42,565.83],[678.60,574.99],[1,0]);
  masonry(k,f,oldEave,oldBrick,.82);
  porch(k,f,2.44);historicLight(k,f,2.44,6.13,1.26,2.33);
  const bay:V2[]=[[678.54,569.77],[679.48,570.55],[679.53,573.68],[678.59,574.65]];
  for(let i=1;i<bay.length;i++){
    const g=edge(k,bay[i-1],bay[i],[1,0]);masonry(k,g,10.04,oldBrick,.98);
    const w=i===2?1.46:g.len*.62;
    historicLight(k,g,g.len/2,1.35,w,2.68);
    historicLight(k,g,g.len/2,6.02,w,2.53);
    k.boxF(g,0,5.13,g.len,.16,-.1,.12,oldBrick);
    k.boxF(g,0,10.07,g.len,.20,-.13,.16,cream);
    spindles(k,g,.02,g.len-.04,10.29,.76,Math.max(4,Math.round(g.len/.18)),.07);
  }
  k.hip({cx:674.23,cz:570.30,w:8.75,d:9.70,rot:-.015},oldEave+.02,14.51,slate,.22);
  // Open balcony under the front gable with a recessed back wall and protected underside.
  const balcony=shifted(f,.93);
  const L=k.at(balcony,3.95,11.40,.10),R=k.at(balcony,9.09,11.40,.10),P=k.at(balcony,6.52,14.72,.10);
  const back=(p:typeof P)=>p.clone().addScaledVector(f.n,-3.82);
  for(const end of [L,R]){
    k.quad(end,P,back(P),back(end),slate);
    k.quad(end,P,P.clone().setY(P.y-.16),end.clone().setY(end.y-.16),white,f.n);
  }
  k.face([back(L),back(R),back(P)],oldBrick,f.n);
  for(const t of [4.18,8.86])k.boxF(balcony,t,10.31,.14,1.25,-.07,.10,cream);
  for(const t of [4.75,8.19])k.boxF(balcony,t,11.48,.11,1.02,-.075,.075,cream);
  k.boxF(balcony,5.17,12.68,2.72,.13,-.07,.13,white);
  k.crossGable(f,1.14,2.50,oldEave+.09,13.08,cream,slate,white,2.35);
  sash(k,f,2.40,11.57,1.04,.79);
  k.boxF(f,.06,oldEave-.17,3.79,.18,-.13,.20,white);
}
function southWing(k:Kit){
  const street=edge(k,[678.14,582.10],[678.22,592.16],[1,0]);
  const south=edge(k,[678.22,592.16],[656.19,592.17],[0,1]);
  const garden=edge(k,[656.15,592.16],[656.12,581.33],[-1,0]);
  const inner=edge(k,[656.16,581.33],[669.35,581.24],[0,-1]);
  for(const f of [street,south,garden,inner]){
    masonry(k,f,southTop);
    k.boxF(f,0,10.78,f.len,.37,-.15,.14,buff);
    k.boxF(f,0,11.17,f.len,.22,-.14,.23,cream);
    const count=f===street?3:f===south?7:f===inner?4:3;
    for(let i=0;i<count;i++){
      const c=(i+.53)*f.len/count;
      if(f===garden&&i===1){
        strip(k,f,c-.63,.88,1.26,2.85,.08,wood);
        sash(k,f,c,1.90,.94,1.45,1,1,.15);
        for(let j=0;j<5;j++)k.boxF(f,c-1.03,.031+j*.17,2.06,.168,.09,1.66-j*.25,buff);
      }else historicLight(k,f,c,1.41,1.04,2.62,2,4);
      historicLight(k,f,c,6.72,1.04,2.66,2,4);
      for(const y of [4.12,9.48]) k.boxF(f,c-.113,y,.226,.42,.065,.15,buff);
    }
  }
}
function gardenGate(k:Kit){
  // ERA looks north along the open path between two short timber screens.
  const spans:[V2,V2,V2][]=[
    [[650.15,592.24],[652.14,592.20],[0,1]],
    [[652.14,592.16],[652.11,590.47],[1,0]],
    [[653.72,592.19],[656.12,592.15],[0,1]]
  ];
  for(const [a,b,n] of spans){
    const f=edge(k,a,b,n);
    for(const t of [.035,f.len-.10])k.boxF(f,t,.055,.065,1.65,-.10,-.03,metal);
    for(let i=0;i<10;i++)k.boxF(f,.016,.12+i*.157,f.len-.032,.139,-.026,.033,'paint:#a55e40');
  }
}
function courtWall(k:Kit,f:Frame,count:number,endBlade=false){
  const soffit=3.25,pitch=f.len/count;
  k.boxF(f,0,.028,f.len,.39,-.11,.045,buff);
  const base=shifted(f,.07);
  k.boxF(base,0,.42,f.len,soffit-.45,-.08,-.02,recess);
  for(let i=0;i<count*2;i++){
    const pitch=f.len/(count*2);
    laboratoryPane(k,base,i*pitch+.045,.47,pitch-.095,soffit-.54,.032,true);
    strip(k,base,i*pitch,.46,.045,soffit-.51,.135,metal);
  }
  k.boxF(f,0,soffit,f.len,.11,-.08,.46,recess);
  k.boxF(f,0,soffit+.12,f.len,modernTop-soffit-.12,-.085,.39,rust[0]);
  const face=shifted(f,.40);
  for(let i=0;i<count;i++){
    const start=i*pitch,glassW=pitch*.235,centre=start+pitch*.76;
    for(let j=0;j<3;j++){
      const w=pitch/3-.022;
      k.boxF(face,start+j*pitch/3+.01,soffit+.14,w,1.08,.007,.029,rust[(i+j)%3]);
      for(const [y,h] of [[4.52,4.11],[8.67,modernTop-8.70]])k.boxF(face,start+j*pitch/3+.01,y,w,h,.01,.032,rust[(i+2*j)%3]);
    }
    const x=centre-glassW/2;
    laboratoryPane(k,face,x,4.64,glassW,modernTop-4.69,.064,false);
    for(const t of [x,x+glassW-.055])strip(k,face,t,4.63,.055,modernTop-4.68,.15,metal);
    for(const y of [4.66,5.65,8.60,10.0])strip(k,face,x,y,glassW,.061,.16,metal);
    // One operable leaf beside a fixed light. The dark cheek shows the open angle.
    const mid=x+glassW*.49;
    strip(k,face,mid,4.70,.041,modernTop-4.77,.153,metal);
    k.face([k.at(face,mid+.05,5.73,.19),k.at(face,mid+.05,5.73,.53),
      k.at(face,mid+.05,8.55,.17)],recess,f.u);
    k.quad(k.at(face,mid+.05,5.73,.53),k.at(face,x+glassW-.035,5.73,.53),
      k.at(face,x+glassW-.035,8.55,.17),k.at(face,mid+.05,8.55,.17),'glass:#75949b',f.n);
    strip(k,face,mid+.032,5.67,glassW*.51-.053,.066,.55,metal);
    k.boxF(face,x-.02,4.61,glassW+.04,.052,.04,.26,metal);
  }
  if(endBlade){
    k.boxF(f,f.len-1.75,.035,1.78,modernTop+.90,.44,.70,rust[1]);
  }
  k.boxF(f,0,modernTop+.018,f.len,.105,-.17,.47,metal);
}
function northWing(k:Kit){
  const f=edge(k,[630.54,558.65],[676.20,558.38],[0,-1]);
  // Recess the lower middle opening behind a deep brick head.
  const lo=15.5,hi=23.6,head=3.28;
  k.boxF(f,0,.025,lo,head-.025,-.13,.38,northBrick);
  k.boxF(f,hi,.025,f.len-hi,head-.025,-.13,.38,northBrick);
  k.boxF(f,0,head+.005,f.len,modernTop-head,-.13,.38,northBrick);
  curtain(k,{...f,o:k.at(f,lo,0,.022),len:hi-lo},head-.12,5,.22);
  // Mask the backing with the two masonry cheek walls and their narrow ground lights.
  const front=shifted(f,.39);
  for(const t of [2.3,5.6,8.9,12.2,28.5,36.5]){
    sash(k,front,t,.6,.66,2.15,1,1,.1,metal);
  }
  for(const c of [3,6.3,9.6,12.9,19.1,22.4,25.7,29.0,32.3,38.6,42.35]){
    const w=1.24;
    laboratoryPane(k,front,c-w/2,4.07,w,modernTop-4.10,.04,false);
    for(const t of [c-w/2,c+w/2-.044])strip(k,front,t,4.07,.044,modernTop-4.10,.104,metal);
    for(const y of [4.10,5.30,8.21,10.03])strip(k,front,c-w/2,y,w,.047,.113,metal);
  }
  k.boxF(front,0,modernTop+.018,f.len,.10,-.19,.10,metal);
  const east=edge(k,[676.29,558.36],[676.35,565.51],[1,0]);
  curtain(k,east,modernTop,5,.85);
  k.boxF(east,east.len-1.91,.90,1.83,2.40,.127,.17,'paint:#abb1b1');
  const turned=edge(k,[676.35,565.51],[672.83,565.55],[0,1]);
  curtain(k,turned,modernTop,3,.85);
}
function recessedBridge(k:Kit,f:Frame){
  // Upper glass begins over the shadow line. Keep the full lower aperture in front of City backing.
  const head=3.89,top=11.47,up=shifted(f,.89);
  laboratoryPane(k,up,.01,head+.16,f.len-.02,top-head-.16,.031,false);
  for(let i=0;i<=5;i++)strip(k,up,Math.min(f.len-.061,i*f.len/5),head+.16,.055,top-head-.16,.13,metal);
  for(const y of [head+.18,6.90,7.65,top-.08])strip(k,up,0,y,f.len,.07,.14,metal);
  k.boxF(f,0,head,f.len,.16,-.028,1.04,metal);
  const back=shifted(f,.09);
  strip(k,back,.01,.24,f.len-.02,head-.25,.025,recess);
  for(let i=0;i<4;i++)sash(k,back,(i+.5)*f.len/4,.67,f.len/4-.065,3.1,1,1,.093,metal);
  for(const t of [.035,f.len-.28])k.boxF(f,t,.12,.23,head-.12,-.02,.95,metal);
  for(let i=0;i<4;i++)k.boxF(f,.33,.030+i*.15,f.len-.66,.148,-.018,1.92-i*.32,buff);
}
function bridgeAndHouseRear(k:Kit){
  recessedBridge(k,edge(k,[674.38,575.57],[674.46,582.05],[1,0]));
  recessedBridge(k,edge(k,[669.12,581.39],[669.11,577.26],[-1,0]));
  const reveals:[V2,V2,V2][]=[
    [[677.20,575.63],[674.38,575.68],[0,1]],[[674.47,582.02],[677.90,581.99],[0,-1]],
    [[669.13,577.29],[664.18,577.36],[0,1]],
    [[664.17,576.99],[659.18,577.06],[0,1]],[[659.16,576.33],[652.42,576.39],[0,1]],
    [[652.42,576.39],[652.31,569.47],[-1,0]]];
  for(const [i,[a,b,n]] of reveals.entries()){
    const f=edge(k,a,b,n);masonry(k,f,oldEave,oldBrick,1.01);
    const count=i===4?3:i===5?1:i>=2?2:1;
    for(let j=0;j<count;j++){
      const c=(j+.51)*f.len/count;
      historicLight(k,f,c,1.41,Math.min(1.08,f.len/count*.54),2.43);
      if(count!==3||j===1)historicLight(k,f,c,6.52,.94,2.04);
      // ERA's courtyard photograph shows paired cellar lights below the two outer sash bays.
      if (i === 4 && j !== 1) sash(k, f, c, .12, .88, .63, 2, 1);
    }
    k.boxF(f,0,oldEave+.012,f.len,.14,-.12,.18,cream);
  }
  k.hip({cx:660.7,cz:572.45,w:16.52,d:8.1,rot:-.01},oldEave+.18,14.1,slate,.17);
  const g=edge(k,[652.43,576.41],[659.18,576.34],[0,1]);
  k.crossGable(g,2.21,2.39,oldEave+.19,13.71,cream,slate,white,2.58);
  sash(k,g,3.40,oldEave+.32,1.31,1.08,2,2);
  k.chimney(653.91,570.43,.73,.86,12.02,15.18,oldBrick,buff);
  k.chimney(673.12,572.33,.75,.91,12.11,15.59,oldBrick,buff);
}
const labels={
 frontGlass:'St. George · glazed addition',glassReturn:'Glazed addition · south reveal',house:'St. George · Crowther bay, balcony and porch',
 bridge:'St. George · glazed link',bridgeN:'St. George link · north cheek',bridgeS:'St. George link · south cheek',courtBridge:'Courtyard · glazed link threshold',
 southEast:'St. George · south range three-axis face',south:'South garden · outer brick wall',
 north:'North boundary · brick and vertical glazing',westCourt:'Court · east face of west wing',
 northCourt:'Court · south face of north wing',rear:'Crowther rear · garden-facing brick',rearStep:'Crowther rear · stepped brick returns',rearWest:'Crowther rear · west face',
 garden:'South range · west garden entrance',gardenReturn:'South range · court-facing north wall',blade:'Garden mouth · west wing end blade',
};
const model:BuildingModel={
 name:'Max Gluskin House',overlay:true,
 facades:[
  {label:labels.frontGlass,a:[676.04,558.58],b:[676.10,565.31],photos:2},
  {label:labels.glassReturn,a:[676.10,565.31],b:[672.91,565.33],photos:1},
  {label:labels.house,a:[676.59,565.67],b:[677.11,575.45],photos:3},
  {label:labels.bridge,a:[674.18,575.50],b:[674.26,582.24],photos:2},
  {label:labels.bridgeN,a:[677.11,575.45],b:[674.18,575.50],photos:1},
  {label:labels.bridgeS,a:[674.26,582.24],b:[677.9,582.22],photos:1},
  {label:labels.courtBridge,a:[669.29,581.43],b:[669.31,577.08],photos:1},
  {label:labels.southEast,a:[677.9,582.22],b:[677.98,591.98],photos:1},
  {label:labels.south,a:[677.98,591.98],b:[656.4,591.93],photos:1},
  {label:labels.north,a:[630.66,558.86],b:[676.04,558.58],photos:2},
  {label:labels.westCourt,a:[640.91,568.14],b:[641.10,593.47],photos:3},
  {label:labels.northCourt,a:[640.91,568.14],b:[656.33,568.04],photos:2},
  {label:labels.rear,a:[652.5,576.2],b:[659.16,576.15],photos:2},
  {label:labels.rearWest,a:[652.5,569.66],b:[652.5,576.2],photos:1},
  {label:labels.rearStep,a:[659.16,577.06],b:[669.31,577.08],photos:2},
  {label:labels.gardenReturn,a:[656.4,581.48],b:[669.29,581.43],photos:1},
  {label:labels.garden,a:[656.4,591.93],b:[656.4,581.48],photos:2},
  {label:labels.blade,a:[641.10,593.47],b:[639.30,593.48],photos:1},
 ],
 views:registeredViews(),
 build(k){
  // Continue the photographed three-storey L up from the baked roof, retaining the
  // existing lower lane facade until a finished lane view resolves its openings.
  const cap:V2[]=[[630.72,558.92],[675.98,558.64],[676.03,565.24],[672.91,565.26],
    [672.91,568.00],[640.84,568.06],[641.03,593.40],[634.82,593.44],[634.81,590.39],[630.98,590.39]];
  k.prism(cap,11.28,modernTop-.025,northBrick,'concrete:#777b77');
  southWing(k);gardenGate(k);crowther(k);northWing(k);bridgeAndHouseRear(k);
  courtWall(k,edge(k,[641.12,568.32],[641.32,593.67],[1,0]),7,true);
  courtWall(k,edge(k,[641.12,568.32],[656.47,568.23],[0,1]),4);
  const end=edge(k,[641.32,593.67],[639.49,593.68],[0,1]);
  k.boxF(end,0,.034,end.len,modernTop+.89,-.11,.06,rust[1]);
 }
};
export default model;

function registeredViews(): View[] {
  return [
    {label:"ACO · south street range and Crowther House",cam:[697.3, 2.0, 601.5],look:[675.2, 6.3, 579.1],fov:66,imageSize:[900, 485],ref:"https://www.acotoronto.ca/images/buildings/Large/MaxGluskin3.jpg"},
    {label:"ERA · Crowther porch",cam:[685.1, 1.65, 568.18],look:[678.9, 3.0, 568.2],fov:43,imageSize:[590, 790],ref:"https://media.eraarch.ca/wp-content/uploads/2007/09/30145813/uoft-economics-3.png"},
    {label:"HPA · completed glass addition and house",cam:[701.5, 2, 545],look:[675.2, 6.4, 569.4],fov:65,imageSize:[1060, 531],ref:"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/688299715e3db6688efaf9fd_e5c9dd7a21968b510dc14a859aa5d67f_0604_header_image.avif"},
    {label:"Dewees · north parking area, June 2008",cam:[641, 1.9, 551.4],look:[652.4, 6.35, 558.8],fov:75,imageSize:[840, 640],ref:"https://www.economics.utoronto.ca/public/index/EconomicsRenovationProject.pdf#page=13"},
    {label:"ACO · inside corner of weathering-steel wings",cam:[650.6, 1.65, 578.2],look:[641.9, 7.3, 570.2],fov:84,imageSize:[900, 675],ref:"https://www.acotoronto.ca/images/buildings/Large/MaxGluskin6.jpg"},
    {label:"ERA · court toward Crowther rear and 1960 range",cam:[649.4, 1.65, 588.4],look:[655.8, 5.4, 574.9],fov:71,imageSize:[880, 640],ref:"https://media.eraarch.ca/wp-content/uploads/2007/09/30145949/uoft-economics-5.png"},
    {label:"HPA · court face of the glazed link",cam:[657.1, 1.65, 579.7],look:[669.0, 4.5, 579.3],fov:53,imageSize:[570, 760],ref:"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/6850791d9805dbf1017270ef_6dce484e5e582228f49f753729e9c7a1_0604_N731_jpg2.avif"},
    {label:"ERA · south garden mouth looking north",cam:[651.28, 1.65, 596.7],look:[655.57, 3.92, 576.11],fov:48,imageSize:[560, 770],ref:"https://media.eraarch.ca/wp-content/uploads/2007/09/30145851/uoft-economics-4.png"},
    {label:"ACO · west-wing blade at garden mouth",cam:[649.7, 1.65, 597.9],look:[641.06, 6.62, 589.54],fov:62,imageSize:[600, 800],ref:"https://www.acotoronto.ca/images/buildings/Large/MaxGluskin7.jpg"},
    {label:"Dewees · October 2008 completed east front",cam:[699.9, 1.9, 568.2],look:[676.95, 7.4, 567.0],fov:49,imageSize:[840, 650],ref:"https://www.economics.utoronto.ca/public/index/EconomicsRenovationProject.pdf#page=14"},
    {label:"HPA · operable leaf and steel reveals",cam:[644.65, 1.82, 573.6],look:[641.56, 6.30, 574.81],fov:33,imageSize:[560, 840],ref:"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/686e9ab7c8ea4b6fe9b2fb2a_e5a734a47a18f8e9da8d6cc1d1707bc5_MaxGluskinHouse_Row5A_xl.avif"},
  ];
}
