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
  for(const x of [c-w/2-.044,c+w/2])k.boxF(f,x,y,.044,h,.007,.176,brick);
  k.boxF(f,c-w/2,y+h-.016,w,.048,.008,.152,oldBrick);
  strip(k,f,c-w/2-.07,y+h+.008,w+.14,.23,.058,oldBrick);
}
function masonry(k:Kit,f:Frame,height:number,mat=brick,base=.58){
  k.boxF(f,0,.009,f.len,base-.009,-.12,0,stone);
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
  // Paired turned inner posts and cut-out fan over the double leaf.
  for(const x of [left+.29,right-.29]){
    k.boxF(f,x-.06,.93,.12,2.52,proj-.22,proj-.078,cream);
    for(const [y,w,h] of [[.94,.225,.63],[1.59,.23,.13],[1.74,.168,.16],[2.62,.157,.20],[2.84,.226,.091],[2.95,.179,.51]])
      k.boxF(f,x-w/2,y,w,h,proj-.29,proj-.035,white);
    k.boxF(f,x-.09,1.02,.18,.56,.05,proj-.26,cream);
    k.boxF(f,x-.11,1.58,.22,.07,.065,proj-.24,white);
  }
  for(let i=0;i<15;i++)for(const sign of [-1,1]){
    const x=left+.06+i*.177;
    const y=sign>0?4.49:4.766;
    k.quad(k.at(f,x,y,proj+.134),k.at(f,x+.032,y,proj+.134),k.at(f,x+.19,y+sign*.26,proj+.134),k.at(f,x+.158,y+sign*.26,proj+.134),white,f.n);
  }
  // Dark timber casing, stepped inset panels and brass pull.
  for(const x of [c-.866,c+.817])k.boxF(f,x,.953,.068,2.75,.06,.171,wood);
  for(const x of [c-.713,c+.165]){
    k.boxF(f,x,1.13,.55,.355,.102,.136,'paint:#513327');
    k.boxF(f,x+.048,1.174,.455,.265,.135,.161,wood);
    k.face([k.at(f,x,3.028,.148),k.at(f,x+.55,3.028,.148),k.at(f,x+.275,3.162,.148)],wood,f.n);
  }
  k.boxF(f,c+.65,1.64,.046,.32,.174,.257,buff);
  k.boxF(f,left-.18,4.32,3.14,.14,-.04,proj+.16,cream);
  spindles(k,f,left,2.78,4.47,.24,16,proj+.06);
  k.boxF(f,left-.22,4.80,3.22,.23,-.04,proj+.27,white);
  k.boxF(f,left-.25,5.04,3.28,.085,-.05,proj+.30,slate);
}
function crowther(k:Kit){
  const f=edge(k,[678.42,565.83],[678.60,574.99],[1,0]);
  masonry(k,f,oldEave,oldBrick,.82);
  // Terminate the projecting bay against the bridge-side brick cheek.
  const cheek=edge(k,[678.64,574.997],[676.94,575.022],[0,1]);
  masonry(k,cheek,oldEave-.014,oldBrick,.973);
  k.boxF(cheek,0,oldEave-.012,cheek.len,.138,-.17,.089,cream);
  const inner=edge(k,[677.253,574.98],[677.262,575.66],[1,0]);
  masonry(k,inner,oldEave-.024,oldBrick,.968);
  const north=edge(k,[678.48,565.79],[676.41,565.82],[0,-1]);
  masonry(k,north,oldEave-.036,oldBrick,.816);
  porch(k,f,2.44);historicLight(k,f,2.44,6.13,1.26,2.33);
  const bay:V2[]=[[678.54,569.77],[679.48,570.55],[679.53,573.68],[678.59,574.65]];
  for(let i=1;i<bay.length;i++){
    const g=edge(k,bay[i-1],bay[i],[1,0]);masonry(k,g,10.04,oldBrick,.98);
    const w=i===2?1.46:g.len*.62;
    if(i===2)sash(k,g,g.len/2,.14,1.26,.67,2,1);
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
  for(const [a,b] of [[L,P],[P,R]]){
    const under=(p:typeof P)=>p.clone().setY(p.y-.164);
    k.quad(under(a),under(b),back(under(b)),back(under(a)),cream);
  }
  for(const t of [4.18,8.86])k.boxF(balcony,t,10.31,.14,1.25,-.07,.10,cream);
  for(const t of [4.75,8.19])k.boxF(balcony,t,11.48,.11,1.02,-.075,.075,cream);
  for(let j=0;j<14;j++)k.boxF(balcony,5.23+j*.189,12.455,.057,.224,-.031,.04,white);
  k.boxF(balcony,5.18,12.375,2.7,.087,-.075,.09,cream);
  k.boxF(balcony,5.17,12.68,2.72,.13,-.07,.13,white);
  // Photographs show a door behind the rail and an open fan in the gable peak.
  k.boxF(f,4.74,10.22,3.49,2.31,.045,.254,oldBrick);
  sash(k,f,6.52,10.41,1.32,1.93,2,2,.312,cream);
  for(let j=-4;j<=4;j++){
    const x=6.52+j*.248,h=1.36-Math.abs(j)*.216;
    k.quad(k.at(balcony,6.502,12.82,.062),k.at(balcony,6.552,12.82,.062),
      k.at(balcony,x+.033,12.82+h,.062),k.at(balcony,x-.033,12.82+h,.062),white,balcony.n);
  }
  for(const x of [4.82,8.15]){
    k.boxF(balcony,x,10.32,.13,2.10,-.025,.132,white);
    for(const y of [10.91,11.63,12.18])k.boxF(balcony,x-.036,y,.205,.119,-.06,.166,cream);
  }
  for(const [x,w] of [[4.44,.74],[7.89,.72]])k.boxF(balcony,x,11.14,w,.087,-.094,.127,cream);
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
        // Landing at the door; flight descends south along the building.
        const landing=.86, outside=1.53, start=c-.81;
        strip(k,f,c-.54,landing,1.08,2.62,.08,wood);
        sash(k,f,c,landing+.64,.79,1.52,2,2,.15,wood);
        sash(k,f,c,landing+2.18,.90,.40,1,1,.15,wood);
        k.boxF(f,start,.029,1.66,landing-.029,.035,outside,buff);
        for(let j=0;j<4;j++)
          k.boxF(f,start-(j+1)*.31,.03,.31,landing-.03-(j+1)*.172,.035,outside,buff);
        const bar=(t:number,y:number,t2:number,y2:number,d:number)=>{
          k.quad(k.at(f,t,y,d),k.at(f,t2,y2,d),k.at(f,t2,y2+.047,d),k.at(f,t,y+.047,d),metal,f.n);
        };
        for(const [t,y] of [[start+.80,landing],[start,landing],[start-.62,.516],[start-1.24,.172]])
          k.boxF(f,t-.022,y,.044,.94,outside-.054,outside-.01,metal);
        for(const h of [.45,.90]){
          bar(start,landing+h,start+.80,landing+h,outside);
          bar(start-1.24,.172+h,start,landing+h,outside);
          k.boxF(f,start+.80,landing+h,.045,.05,.06,outside,metal);
        }
      }else historicLight(k,f,c,1.41,1.04,2.62,2,4);
      historicLight(k,f,c,6.72,1.04,2.66,2,4);
      for(const y of [4.12,9.48]) k.boxF(f,c-.113,y,.226,.42,.065,.15,buff);
    }
  }
}
function gardenGate(k:Kit){
  // ERA looks north along the open path between two short timber screens.
  const spans:[V2,V2,V2][]=[
    [[651.53,592.00],[652.14,592.00],[0,1]],
    [[652.14,591.99],[652.62,590.50],[1,0]],
    [[654.73,592.19],[656.12,592.15],[0,1]]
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
    strip(k,base,i*pitch+.045,.47,pitch-.095,soffit-.54,.032,'glass:#34484c');
    strip(k,base,i*pitch+.051,2.81,pitch-.106,.045,.067,recess);
    strip(k,base,i*pitch,.46,.045,soffit-.51,.135,metal);
  }
  k.boxF(f,0,soffit,f.len,.11,-.08,.46,recess);
  k.boxF(f,0,soffit+.12,f.len,modernTop-soffit-.12,-.085,.39,rust[0]);
  const face=shifted(f,.40);
  for(let i=0;i<count;i++){
    const start=i*pitch,glassW=pitch*.326,centre=start+pitch*.76;
    for(let j=0;j<3;j++){
      const w=pitch/3-.022;
      k.boxF(face,start+j*pitch/3+.01,soffit+.14,w,1.08,.007,.029,rust[(i+j)%3]);
      for(const [y,h] of [[4.52,4.11],[8.67,modernTop-8.70]])k.boxF(face,start+j*pitch/3+.01,y,w,h,.01,.032,rust[(i+2*j)%3]);
    }
    const x=centre-glassW/2;
    laboratoryPane(k,face,x,4.64,glassW,modernTop-4.69,.064,false);
    for(const t of [x,x+glassW-.055])strip(k,face,t,4.63,.055,modernTop-4.68,.15,metal);
    for(const y of [4.66,5.65,8.60,10.0])strip(k,face,x,y,glassW,.061,.16,metal);
    k.boxF(face,x-.02,4.61,glassW+.04,.052,.04,.26,recess);
    strip(k,face,x+glassW*.49,4.70,.041,modernTop-4.77,.153,metal);
    if(i!==1&&i!==4)continue;
    // One operable leaf beside a fixed light. The dark cheek shows the open angle.
    const mid=x+glassW*.49;

    k.face([k.at(face,mid-.023,5.73,.19),k.at(face,mid-.023,5.73,.53),
      k.at(face,mid-.023,8.55,.17)],recess,face.u);
    k.quad(k.at(face,x+.046,5.73,.161),k.at(face,x+.046,5.73,.53),k.at(face,mid-.023,5.73,.53),k.at(face,mid-.023,5.73,.161),recess);
    k.face([k.at(face,x+.046,5.73,.19),k.at(face,x+.046,5.73,.53),
      k.at(face,x+.046,8.55,.17)],recess,f.u);
    k.quad(k.at(face,x+.046,5.73,.53),k.at(face,mid-.023,5.73,.53),
      k.at(face,mid-.023,8.55,.17),k.at(face,x+.046,8.55,.17),'glass:#75949b',f.n);
    strip(k,face,x+.033,5.67,glassW*.51-.053,.066,.55,metal);

  }
  if(endBlade){
    k.boxF(f,f.len-1.75,.021,1.73,modernTop+.04,-.14,.70,rust[1]);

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
  k.boxF(f,lo,head-.11,hi-lo,.11,.074,.378,recess);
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
  curtain(k,east,modernTop,7,.48);
  for(const h of [3.49,8.22])k.boxF(east,0,h,east.len,1.05,.049,.099,metal);
  for(const h of [5.05,9.56,12.84])strip(k,east,0,h,east.len,.05,.154,metal);
  k.boxF(east,east.len-2.07,.49,1.99,2.96,.127,.17,'paint:#abb1b1');
  k.boxF(east,-.32,.012,.324,modernTop-.018,-.32,.018,northBrick);
  const infill=edge(k,[676.48,565.43],[676.51,565.92],[1,0]);
  k.boxF(infill,0,.007,infill.len,oldEave,-.37,.055,recess);
  k.boxF(east,east.len-2.042,.50,1.94,2.91,.168,.192,cream);
  k.boxF(east,0,.04,east.len,.39,-.084,.16,recess);
  for(const h of [3.47,8.22])k.boxF(east,.005,h,east.len-.01,1.05,.10,.142,recess);
  // Shadowed light beside the pale panel. The street photos do not establish a door.
  k.boxF(east,east.len-3.17,.437,1.055,3.02,.102,.128,recess);
  k.boxF(east,east.len-3.092,.52,.854,2.71,.131,.141,'glass:#25343c');
  k.boxF(east,.018,2.39,3.84,.064,.103,.138,recess);
  k.boxF(east,.018,2.46,3.84,.92,.105,.134,'glass:#9cb7b4');
  const joint=edge(k,[676.71,565.47],[676.728,565.873],[1,0]);
  k.boxF(joint,0,.008,joint.len,oldEave,-.41,.029,recess);
  for(let j=0;j<=7;j++)strip(k,east,j*(east.len-.048)/7,.47,.042,modernTop-.5,.179,recess);
  const turned=edge(k,[676.35,565.51],[672.83,565.55],[0,1]);
  curtain(k,turned,modernTop,3,.85);
  k.boxF(turned,0,.013,turned.len,modernTop-.014,-.24,-.074,recess);
}
function recessedBridge(k:Kit,f:Frame,court=false){
  // Upper glass begins over the shadow line. Keep the full lower aperture in front of City backing.
  const head=3.89,top=11.47,up=shifted(f,.89);
  k.boxF(f,.005,head+.038,f.len-.01,top-head-.038,-.045,.87,recess);
  k.boxF(f,0,top,f.len,.106,-.024,1.025,metal);
  laboratoryPane(k,up,.01,head+.16,f.len-.02,top-head-.16,.031,false);
  for(let i=0;i<=5;i++)strip(k,up,Math.min(f.len-.061,i*f.len/5),head+.16,.055,top-head-.16,.13,metal);
  for(const y of [head+.18,6.90,7.65,top-.08])strip(k,up,0,y,f.len,.07,.14,metal);
  k.boxF(f,0,head,f.len,.16,-.028,1.04,metal);
  if(court){
    // Station zero is the southern jamb, at the right in the HPA view.
    k.boxF(f,0,head+.22,f.len,.229,.931,1.02,recess);
    const sill=.77, jamb=1.30, back=shifted(f,.12);
    strip(k,back,0,.025,f.len,head-.027,.015,recess);
    k.boxF(f,2.058,.04,f.len-2.058,sill-.04,-.04,.79,oldBrick);
    k.boxF(f,2.058,sill,f.len-2.058,.08,-.04,.83,buff);
    sash(k,back,(f.len+jamb+.22)/2,sill+.09,f.len-jamb-.26,head-sill-.38,3,1,.092,metal);
    sash(k,back,.67,sill+.04,1.05,head-sill-.28,1,1,.10,metal);
    strip(k,back,.175,sill+.08,.055,.42,.23,metal);
    k.boxF(f,jamb,.03,.21,head-.03,.16,.82,'metal:#74766e');
    k.boxF(f,.03,sill+.04,.11,head-sill-.04,.16,.76,metal);
    k.boxF(f,.03,head-.22,f.len-.06,.215,.16,.85,'paint:#303533');
    const start=.23, width=1.82;
    k.boxF(f,.2,sill+.62,.046,.36,.192,.287,metal);
    k.boxF(f,start,.045,width,sill-.045,.16,.91,buff);
    for(let j=0;j<4;j++)
      k.boxF(f,start,.047,width,sill-.047-(j+1)*.151,.91+j*.29,.91+(j+1)*.29,buff);
    for(const t of [start+.02,start+width-.07]){
      entryRail(k,f,t,.90,2.09,sill);
      k.boxF(f,t,sill+.87,.055,.055,.27,.91,metal);
    }
    return;
  }
  const back=shifted(f,.09);
  strip(k,back,.01,.24,f.len-.02,head-.25,.025,recess);
  for(let i=0;i<4;i++)sash(k,back,(i+.5)*f.len/4,.67,f.len/4-.065,3.1,1,1,.093,metal);
  for(const t of [.035,f.len-.28])k.boxF(f,t,.12,.23,head-.12,-.02,.95,metal);
  for(let i=0;i<4;i++)k.boxF(f,.33,.030+i*.15,f.len-.66,.148,-.018,1.92-i*.32,buff);
}
function bridgeAndHouseRear(k:Kit){
  recessedBridge(k,edge(k,[674.38,575.57],[674.46,582.05],[1,0]));
  recessedBridge(k,edge(k,[669.12,581.39],[669.11,577.26],[-1,0]),true);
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
  for(const [x,z,d] of [[659.16,576.29,.81],[664.16,576.945,.44]]){
    const r=edge(k,[x-.015,z],[x-.012,z+d],[-1,0]);
    masonry(k,r,oldEave-.02,oldBrick,1.006);
    k.boxF(r,0,oldEave-.018,d,.138,-.139,.15,cream);
  }
  const g=edge(k,[652.43,576.41],[659.18,576.34],[0,1]);
  k.crossGable(g,2.21,2.39,oldEave+.19,13.71,cream,slate,white,2.58);
  sash(k,g,3.40,oldEave+.32,1.31,1.08,2,2);
  k.boxF(g,0,11.17,g.len,.216,-.05,.30,white);
  k.chimney(653.91,570.43,.73,.86,12.02,15.88,oldBrick,buff);
  k.chimney(673.12,572.33,.75,.91,12.11,15.59,oldBrick,buff);
}
// West face from bpNichol Lane. Stations increase southward.
// The final 2009 photograph stops at the top of the lower transoms.
function lane(k:Kit){
  const f=edge(k,[630.49,558.34],[630.76,590.65],[-1,0]);
  const head=3.17, sill=4.48, pitch=3.563, first=6.24, w=1.31;
  const dark='paint:#242326';
  k.boxF(f,0,.012,f.len,modernTop-.012,-.21,.004,northBrick);
  k.boxF(f,0,.018,4.84,head-.018,.005,.26,northBrick);
  const glass=shifted(f,.023);
  k.boxF(f,4.84,.025,f.len-4.84,.24,.01,.18,stone);
  k.boxF(f,4.84,.27,f.len-4.84,head-.27,.005,.013,recess);
  for(let i=0;i<15;i++){
    const t=4.84+i*(f.len-4.84)/15, width=(f.len-4.84)/15;
    strip(k,glass,t+.026,.29,width-.06,head-.355,.022,'glass:#324245');
    k.boxF(f,t,.27,.048,head-.27,.014,.113,dark);
  }
  k.boxF(f,f.len-.096,.266,.096,head-.266,.016,.249,dark);
  k.boxF(f,4.84,head-.084,f.len-4.84,.082,.016,.257,dark);
  k.boxF(f,0,head,f.len,sill-head,.006,.26,northBrick);
  let last=0;
  for(let j=0;j<8;j++){
    const x=first+pitch*j-w/2;
    k.boxF(f,last,sill,x-last,modernTop-sill,.005,.26,northBrick);
    laboratoryPane(k,f,x,sill,w,modernTop-sill-.022,.118,false);
    for(const t of [x,x+w/2-.018,x+w-.041])
      k.boxF(f,t,sill,.041,modernTop-sill,.08,.174,dark);
    for(const y of [sill+.032,5.51,8.46,10.36,12.87])
      strip(k,f,x+.008,y,w-.016,.045,.182,dark);
    k.boxF(f,x-.022,sill-.073,w+.044,.075,.068,.375,dark);
    last=x+w;
  }
  k.boxF(f,last,sill,f.len-last,modernTop-sill,.005,.26,northBrick);
  k.boxF(f,-.01,modernTop+.008,f.len+.056,.084,-.17,.325,dark);
  // Brick return with vent under the projecting weathering-steel enclosure.
  const ret=edge(k,[634.64,590.64],[630.52,590.67],[0,1]);
  k.boxF(ret,0,.013,ret.len,modernTop-.013,-.265,.019,northBrick);
  k.boxF(ret,0,modernTop+.004,ret.len,.09,-.14,.117,dark);
  k.boxF(ret,.37,3.54,1.14,.43,.021,.066,recess);
  for(let j=0;j<5;j++)k.boxF(ret,.38,3.55+j*.087,1.12,.032,.067,.127,dark);
  // The stepped plan is known. Continue the visible panel finish without inferring doors.
  const cheek=edge(k,[634.59,590.58],[634.61,593.565],[-1,0]);
  const toe=edge(k,[639.52,593.536],[634.59,593.57],[0,1]);
  for(const wall of [cheek,toe]){
    const count=wall===toe?5:3;
    k.boxF(wall,0,.011,wall.len,modernTop-.04,-.244,.024,'paint:#763d2b');
    for(let i=0;i<count;i++){
      const pitch=wall.len/count;
      for(const [y,h] of [[.02,3.29],[3.34,1.16],[4.53,4.10],[8.66,5.46]])
        k.boxF(wall,i*pitch+.005,y,pitch-.014,h,.012,.054,rust[(i+(y>8?1:0))%3]);
    }
    k.boxF(wall,0,modernTop+.01,wall.len,.086,-.18,.086,metal);
  }
}
function edgesAndBeds(k:Kit){
  // HPA N737 and both winter views. Leave the diagonal through the lawn and both trees clear.
  const concrete='concrete:#bcb8a9';
  for(const [x,z,x2,z2,h] of [[642.93,573.8,643.04,588.63,.54],[643.04,588.63,641.52,588.66,.525],
      [647.6,569.25,651.93,569.23,.45],[665.88,577.76,668.8,577.75,.39],
      [664.94,580.98,668.78,581.02,.35]]){
    const f=edge(k,[x,z],[x2,z2],[1,1]);
    k.boxF(f,0,.015,f.len,h,-.105,.105,concrete);
  }
  // SimonP: a low concrete upstand with a slender glass guard in front of the bay.
  // Retain the street-side clearance to the drive and the full width of the porch flight.
  const rail=edge(k,[680.60,570.41],[680.22,574.41],[1,0]);
  k.boxF(rail,0,.015,rail.len,.34,-.093,.09,concrete);
  k.boxF(rail,0,1.164,rail.len,.044,-.03,.036,metal);
  for(let j=0;j<=4;j++){
    const x=j*(rail.len-.034)/4;
    k.boxF(rail,x,.34,.034,.832,-.018,.025,metal);
    if(j!==4)k.boxF(rail,x+.036,.421,rail.len/4-.05,.036,-.025,.022,metal);
  }
  // Low clumps confined to the bed. The street and garden paths have different alignment.
  const leaves='paint:#62713f', seed='paint:#938249';
  function clump(x:number,z:number,r:number,h:number){
    for(let j=0;j<5;j++){
      const a=2.4*j+x*13,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
      const m=edge(k,[x+dz*.42,z-dx*.42],[x-dz*.42,z+dx*.42],[dx,dz]);
      const y=h*(.68+.31*Math.sin(a*4.6));
      k.face([k.at(m,0,.03,0),k.at(m,m.len,.03,0),k.at(m,m.len*.5,y,r)],j===3?seed:leaves,m.n);
      k.face([k.at(m,0,.03,0),k.at(m,m.len,.03,0),k.at(m,m.len*.5,y,-r*.83)],j===3?seed:leaves,m.n.clone().negate());
    }
  }
  for(let i=0;i<9;i++){
    clump(665.63+i*.34,577.95,.245,.70);
    clump(664.88+i*.337,580.93,.24,.62);
  }
  for(let i=0;i<9;i++)clump(660.62+.39*i,577.85,.277,.79);
  for(let i=0;i<8;i++)clump(661.19+.37*i,580.93,.285,.8);
  for(let i=0;i<9;i++)clump(680.93-.043*i,570.64+.42*i,.237,.65);
  for(let i=0;i<9;i++)clump(679.82+.13*Math.sin(i),564.01+i*.273,.35,.76);
  // Shallow planted slot on the courtyard side of the blade.
  for(let i=0;i<8;i++)clump(642.51,589.68+i*.323,.291,.51);
  for(let i=0;i<9;i++)clump(642.27+.13*Math.cos(i),586.16+i*.266,.29,.44);
  for(let i=0;i<6;i++)clump(650.65+i*.22,591.74,.205,.45);
}
const labels={
 lane:'bpNichol Lane · paired lights and recessed base',turn:'Lane · louvred brick return',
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
  {label:labels.lane,a:[630.66,558.86],b:[630.92,590.46],photos:1},
  {label:labels.turn,a:[630.92,590.46],b:[634.72,590.44],photos:1},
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
  lane(k);edgesAndBeds(k);
  const cap:V2[]=[[630.72,558.92],[675.98,558.64],[676.03,565.24],[672.91,565.26],
    [672.91,568.00],[640.84,568.06],[641.03,593.40],[634.82,593.44],[634.81,590.39],[630.98,590.39]];
  k.prism(cap,11.28,modernTop-.025,northBrick,'concrete:#777b77');
  southWing(k);gardenGate(k);crowther(k);northWing(k);bridgeAndHouseRear(k);
  courtWall(k,edge(k,[641.12,568.32],[641.32,593.57],[1,0]),7,true);
  courtWall(k,edge(k,[641.12,568.32],[656.47,568.23],[0,1]),4);
  const end=edge(k,[641.32,593.514],[639.49,593.524],[0,1]);
  // HPA Row5B shows the upper light, the shaded foot and a small exterior lamp
  // on the transverse face. Keep the slot in front of the baked end wall.
  k.boxF(end,-.71,.023,end.len+.71,modernTop+.028,-.119,.027,rust[1]);
  k.boxF(end,-.697,.032,1.36,4.42,.029,.066,rust[0]);
  k.boxF(end,.678,.026,1.182,3.27,.043,.08,recess);
  k.boxF(end,.718,.25,1.12,2.96,.081,.089,'glass:#233230');
  k.boxF(end,.659,3.27,1.183,.069,.056,.117,recess);
  k.boxF(end,-.692,3.31,1.338,.025,.063,.089,'paint:#763d2b');
  k.boxF(end,-.011,2.30,.245,.163,.064,.174,recess);
  k.boxF(end,.011,2.34,.201,.09,.174,.186,metal);
  const x=-.427,w=.93;
  k.boxF(end,x-.055,4.472,w+.111,modernTop-4.496,.029,.075,recess);
  laboratoryPane(k,end,x,4.534,w,modernTop-4.592,.081,false);
  for(const h of [5.65,8.64,10.04])strip(k,end,x,h,w,.042,.116,recess);
  k.boxF(end,x-.087,4.419,w+.175,.055,.052,.156,recess);
  for(const y of [4.397,8.643]){
    strip(k,end,.587,y,1.235,.026,.084,'paint:#763d2b');
    strip(k,end,-.685,y,.197,.026,.086,'paint:#763d2b');
  }
 }
};
export default model;

function registeredViews(): View[] {
  return [
    {"label":"Silence&Motion · St George winter front","cam":[699.55,1.72,564.25],"look":[677,5.59,573.16],"fov":75,"imageSize":[960,720],"ref":"https://farm4.static.flickr.com/3396/3230153731_cb0afc9494_o.jpg"},
    {"label":"ERA · Crowther porch","cam":[684.85,1.63,568.06],"look":[678.85,3.15,568.17],"fov":43.5,"imageSize":[620,834],"ref":"https://media.eraarch.ca/wp-content/uploads/2007/09/30145813/uoft-economics-3.png"},
    {"label":"HPA · street oblique","cam":[702.3,1.9,543.6],"look":[675.21,7.06,575.8],"fov":68,"imageSize":[1060,531],"ref":"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/688299715e3db6688efaf9fd_e5c9dd7a21968b510dc14a859aa5d67f_0604_header_image.avif"},
    {"label":"HPA N740 · north jamb and glass front","cam":[701.2,1.74,548.83],"look":[675.2,7.65,570.21],"fov":72,"imageSize":[960,720],"ref":"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/6850791a383f41d7a31e5d6f_de219086ca2765a2fcc3a26939be6ff4_0604_N740_jpg2.avif"},
    {"label":"Silence&Motion · winter steel corner","cam":[650.85,1.63,585.16],"look":[641.62,7.25,575.12],"fov":75,"imageSize":[960,720],"ref":"https://farm4.static.flickr.com/3535/3231002724_2ed42d561b_o.jpg"},
    {"label":"ERA · rear house and court entry","cam":[641.65,1.62,595.75],"look":[653.84,5.08,578.74],"fov":72,"imageSize":[880,640],"ref":"https://media.eraarch.ca/wp-content/uploads/2007/09/30145949/uoft-economics-5.png"},
    {"label":"HPA N731 · court bridge","cam":[656.71,1.54,579.61],"look":[669,5.38,579.1],"fov":47,"imageSize":[630,840],"ref":"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/6850791d9805dbf1017270ef_6dce484e5e582228f49f753729e9c7a1_0604_N731_jpg2.avif"},
    {"label":"ERA · garden mouth","cam":[653.44,1.67,597.71],"look":[653.75,4.42,576.23],"fov":40,"imageSize":[560,770],"ref":"https://media.eraarch.ca/wp-content/uploads/2007/09/30145851/uoft-economics-4.png"},
    {"label":"HPA Row5B · blade and garden","cam":[641.69,1.62,598.66],"look":[645.56,9.89,577.23],"fov":48,"imageSize":[560,840],"ref":"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/686e9a9422054e716a084bf8_355cdadf09b733c6d94b0c34fcc40ca6_MaxGluskinHouse_Row5B_xl.avif"},
    {"label":"Crowther and addition · Maxgluskinfront","cam":[699.44,1.71,567.6],"look":[677.9,7.45,566.55],"fov":50,"imageSize":[960,720],"ref":"https://2.bp.blogspot.com/_hAr4UcNoCRM/S9yRkgpFg7I/AAAAAAAAAI4/50ol0yoUVyE/s1600/Maxgluskinfront.jpg"},
    {"label":"HPA Row5A · awning and sill","cam":[644.48,1.99,576.57],"look":[641.58,5.86,574.64],"fov":24.5,"imageSize":[560,840],"ref":"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/686e9ab7c8ea4b6fe9b2fb2a_e5a734a47a18f8e9da8d6cc1d1707bc5_MaxGluskinHouse_Row5A_xl.avif"},
    {"label":"Silence&Motion · lane and vent","cam":[624.69,1.69,597.53],"look":[631.22,7.54,589.97],"fov":68,"imageSize":[1024,768],"ref":"https://farm4.static.flickr.com/3329/3230155291_3021c89db2_o.jpg"},
    {"label":"Silence&Motion · winter garden","cam":[641.57,1.63,595.53],"look":[652.84,6.27,577.63],"fov":68,"imageSize":[960,720],"ref":"https://farm4.static.flickr.com/3427/3231003252_c164bae226_o.jpg"},
    {"label":"SimonP · bay and porch from the south","cam":[689.16,1.61,582.16],"look":[678.3,6.44,571.45],"fov":55,"imageSize":[660,880],"ref":"https://upload.wikimedia.org/wikipedia/commons/a/a8/Max_Gluskin_House.JPG"},
    {"label":"HPA N737 · court retaining wall","cam":[643.87,1.63,590.08],"look":[647.78,5.43,568.14],"fov":57,"imageSize":[960,720],"ref":"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/6850791a3bf3afb62159e63a_982d569b31596e317d3f00f5e091a4f3_0604_N737_jpg2.avif"},
    {"label":"Lane from north","cam":[628.23,1.32,555.92],"look":[630.54,3.06,565.23],"fov":85,"imageSize":[860,550]},
    {"label":"Lane from south","cam":[627.77,1.33,594.03],"look":[630.56,3.42,586.55],"fov":86,"imageSize":[860,550]},
    {"label":"Northwest turn","cam":[627.7,1.26,555.63],"look":[631.28,3.85,559.51],"fov":91,"imageSize":[860,550]},
    {"label":"Lane window and head","cam":[627.75,1.31,585.22],"look":[630.7,3.97,586.2],"fov":87,"imageSize":[860,550]},
    {"label":"Brick louvre and toe","cam":[631.39,1.34,593.89],"look":[634.06,3.32,591.32],"fov":92,"imageSize":[860,550]},
    {"label":"South toe return","cam":[638.42,1.34,595.6],"look":[637.69,3.61,593.44],"fov":103,"imageSize":[860,550]},
    {"label":"Steel blade underside","cam":[643.55,1.27,594.63],"look":[641.24,3.02,592.49],"fov":91,"imageSize":[860,550]},
    {"label":"Court soffit","cam":[643.82,1.28,572.83],"look":[641.32,3.54,569.04],"fov":95,"imageSize":[860,550]},
    {"label":"North grade and glazing","cam":[679.22,1.32,555.55],"look":[674.77,3.41,558.28],"fov":86,"imageSize":[860,550]},
    {"label":"East from north","cam":[683.9,1.32,559.76],"look":[677.64,3.65,567.41],"fov":86,"imageSize":[860,550]},
    {"label":"East from south","cam":[684.25,1.35,593.21],"look":[677.96,3.21,583.47],"fov":91,"imageSize":[860,550]},
    {"label":"Front bridge underside","cam":[677.03,1.21,577.11],"look":[674.91,3.8,579.88],"fov":92,"imageSize":[860,550]},
    {"label":"House and glazed cheek","cam":[680.43,1.27,565.44],"look":[676.26,3.22,565.53],"fov":93,"imageSize":[860,550]},
    {"label":"Porch soffit","cam":[681.27,1.34,568.58],"look":[678.9,3.65,568.14],"fov":91,"imageSize":[860,550]},
    {"label":"Rear link soffit","cam":[665.55,1.26,579.05],"look":[669,3.42,579.43],"fov":91,"imageSize":[860,550]},
    {"label":"Rear steps","cam":[661.37,1.29,580.44],"look":[659.91,2.54,576.62],"fov":93,"imageSize":[860,550]},
    {"label":"Garden door and gate","cam":[652.94,1.33,592.35],"look":[656.14,2.78,586.4],"fov":83,"imageSize":[860,550]},
    {"label":"South service from west","cam":[653.33,1.31,594.54],"look":[662.88,3.56,592.12],"fov":85,"imageSize":[860,550]},
    {"label":"South service from east","cam":[681.87,1.31,594.79],"look":[672.93,3.45,591.98],"fov":88,"imageSize":[860,550]},
    {"label":"North head","cam":[644.88,1.36,553.7],"look":[647.9,2.77,558.63],"fov":91,"imageSize":[860,550]},
    {"label":"Lane sweep","cam":[627.77,1.35,576.47],"look":[630.42,2.86,578],"fov":91,"imageSize":[860,550]},
    {"label":"East gate to court","cam":[650.19,1.35,592.91],"look":[648,2.26,584.94],"fov":78,"imageSize":[860,550]}
  ];
}
