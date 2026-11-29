import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brick='brick:#a18a78,#c5b8a7', darkBrick='brick:#826957,#b2a496';
const stone='paint:#d2c7ad', white='paint:#e3decd', shadow='paint:#776e60';
const slate='slate:#929893', copper='copper:#6d877d', glass='glass:#5e605a', timber='paint:#443a30';
const westA:V2=[714.95,827.40],westB:V2=[715.68,893.81];
const eastEnd:V2=[766.82,826.90],eastShoulder:V2=[752.94,827.05];
const insetEast:V2=[752.96,829.01],insetWest:V2=[728.28,829.23];
const westShoulder:V2=[728.26,827.28];
const streetLabel='St George quadrangle entrance',hoskinLabel='Hoskin recessed wing',
  gableLabel='Hoskin east gable',returnLabel='East gable, Hoskin setback return',
  cornerLabel='Hoskin west gable at St George';
const station=(862.36-westA[1])*Math.hypot(westB[0]-westA[0],westB[1]-westA[1])/(westB[1]-westA[1]);

function panel(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,mat:string) {
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,h,d),k.at(f,a,h,d),mat,f.n);
}
function bar(k:Kit,f:Frame,a:number,b:number,c:number,e:number,w:number,d:number,mat:string) {
  const len=Math.hypot(c-a,e-b),dx=(e-b)*w/(2*len),dy=(a-c)*w/(2*len);
  k.quad(k.at(f,a+dx,b+dy,d),k.at(f,c+dx,e+dy,d),
    k.at(f,c-dx,e-dy,d),k.at(f,a-dx,b-dy,d),mat,f.n);
}
function ledge(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,mat:string) {
  k.boxF(f,a,y,b-a,h,d-.16,d,mat);
}
function sash(k:Kit,f:Frame,c:number,y:number,h:number,w:number,d:number,basement=false,pane=glass) {
  const a=c-w/2,b=c+w/2;
  panel(k,f,a-.078,b+.078,y-.09,y+h+.082,d,white);
  panel(k,f,a,b,y,y+h,d+.012,timber);
  panel(k,f,a+.045,b-.045,y+.045,y+h-.045,d+.025,pane);
  for(let i=1;i<3;i++) {
    const x=a+w*i/3;
    panel(k,f,x-.011,x+.011,y+.035,y+h-.035,d+.045,white);
  }
  const rows=basement?2:4;
  for(let i=1;i<rows;i++) {
    const yy=y+h*i/rows,breadth=i===rows/2?.037:.012;
    panel(k,f,a+.025,b-.025,yy-breadth,yy+breadth,d+.062,white);
  }
  ledge(k,f,a-.13,b+.13,y-.13,.08,d+.11,stone);
  if(!basement) {
    k.face([k.at(f,a-.045,y+h+.085,d),k.at(f,b+.045,y+h+.085,d),
      k.at(f,b+.15,y+h+.35,d),k.at(f,a-.15,y+h+.35,d)],darkBrick,f.n);
    k.face([k.at(f,c-.085,y+h+.086,d+.018),k.at(f,c+.085,y+h+.086,d+.018),
      k.at(f,c+.13,y+h+.36,d+.018),k.at(f,c-.13,y+h+.36,d+.018)],stone,f.n);
  }
}
function arc(k:Kit,f:Frame,c:number,spring:number,r:number,d:number,n=20) {
  return Array.from({length:n+1},(_,i)=>k.at(f,c-r*Math.cos(Math.PI*i/n),spring+r*Math.sin(Math.PI*i/n),d));
}
function rim(k:Kit,f:Frame,c:number,spring:number,ri:number,ro:number,d:number,segments:number,mat:string) {
  const a=arc(k,f,c,spring,ri,d,segments),b=arc(k,f,c,spring,ro,d,segments);
  for(let i=0;i<segments;i++) k.quad(a[i],a[i+1],b[i+1],b[i],mat,f.n);
}
function cornice(k:Kit,f:Frame,a:number,b:number,eave:number) {
  ledge(k,f,a,b,eave-.26,.13,.90,stone);
  ledge(k,f,a,b,eave-.10,.16,1.08,copper);
  for(let x=a+.17;x<b-.12;x+=.43)
    k.boxF(f,x,eave-.34,.12,.085,.69,.87,white);
}
function dormer(k:Kit,f:Frame,c:number,eave:number,ornate=false) {
  const d=1.02,w=ornate?1.62:1.27,lo=eave+.30,hi=lo+2.04;
  const p=(x:number,y:number,depth:number)=>k.at(f,c+x,y,depth);
  panel(k,f,c-w/2-.09,c+w/2+.09,lo-.09,hi+.11,d,white);
  for(const s of [-1,1])
    k.quad(p(s*(w/2+.09),lo-.09,d),p(s*(w/2+.09),hi+.11,d),
      p(s*(w/2+.09),hi+1.14,.54),p(s*(w/2+.09),lo-.09,.73),slate);
  sash(k,f,c,lo+.09,1.65,w-.31,d+.04);
  if(ornate) {
    for(const [r,z,mat] of [[w*.56,d+.08,stone],[w*.46,d+.10,white]] as const) {
      const curve=arc(k,f,c,hi+.08,r,z);
      for(const v of curve) v.y=hi+.08+(v.y-hi-.08)*.50;
      k.face([p(-r,hi+.05,z),...curve,p(r,hi+.05,z)],mat,f.n);
    }
    for(const side of [-1,1]) {
      const curve=[[.84,.03],[1.07,.12],[1.38,.04],[1.73,-.26],[2.06,-.59]];
      for(let i=1;i<curve.length;i++) {
        const [x,y]=curve[i-1],[xx,yy]=curve[i];
        bar(k,f,c+side*x,eave+y,c+side*xx,eave+yy,.12,1.14,stone);
      }
    }
  } else {
    k.quad(p(-w*.6,hi+.10,d+.06),p(w*.6,hi+.10,d+.06),
      p(w*.49,hi+1.17,.55),p(-w*.49,hi+1.17,.55),slate);
  }
}
function mansard(k:Kit,f:Frame,a:number,b:number,eave:number) {
  k.quad(k.at(f,a,eave,1.07),k.at(f,b,eave,1.07),
    k.at(f,b,13.75,.41),k.at(f,a,13.75,.41),slate,f.n);
  ledge(k,f,a,b,13.72,.09,.46,copper);
}
function westEntry(k:Kit,f:Frame) {
  const c=station-.18,front=.99,back=.43,r=1.11,spring=3.27,base=.54;
  const arr=(d:number,rad:number)=>[k.at(f,c-rad,base,d),...arc(k,f,c,spring,rad,d),k.at(f,c+rad,base,d)];
  const lip=arr(front,r),deep=arr(back,r-.065);
  // The door wall is perforated down to the landing. Both jambs and the
  // curved soffit connect to the deeply shaded fanlight and the paired leaves.
  const outer=[k.at(f,c-1.88,.06,front),k.at(f,c+1.88,.06,front),
    k.at(f,c+1.88,5.85,front),k.at(f,c-1.88,5.85,front)];
  k.face(outer,brick,f.n,[lip]);
  k.face(deep,timber,f.n);
  for(let i=0;i<lip.length-1;i++) k.quad(lip[i],lip[i+1],deep[i+1],deep[i],darkBrick);
  rim(k,f,c,spring,r,r+.28,front+.022,21,darkBrick);
  const inside=arc(k,f,c,spring,r+.014,front+.05,21),outside=arc(k,f,c,spring,r+.276,front+.05,21);
  for(let i=1;i<21;i++) {
    const a=inside[i],b=outside[i],offset=f.u.clone().multiplyScalar(.01);
    k.quad(a.clone().sub(offset),b.clone().sub(offset),b.clone().add(offset),a.clone().add(offset),shadow,f.n);
  }
  for(const sign of [-1,1]) ledge(k,f,c+sign*r-.18,c+sign*r+.18,spring-.08,.15,1.12,stone);
  k.face([k.at(f,c-.155,spring+r-.06,1.05),k.at(f,c+.155,spring+r-.06,1.05),
    k.at(f,c+.22,spring+r+.33,1.05),k.at(f,c-.22,spring+r+.33,1.05)],stone,f.n);
  const inner=.87;
  k.face(arc(k,f,c,spring-.16,inner,back+.02),'glass:#242723',f.n);
  rim(k,f,c,spring-.16,inner-.03,inner+.04,back+.052,20,white);
  for(let i=1;i<=5;i++) {
    const angle=Math.PI*i/6;
    bar(k,f,c+.26*Math.cos(angle),spring-.16+.26*Math.sin(angle),
      c+(inner-.025)*Math.cos(angle),spring-.16+(inner-.025)*Math.sin(angle),.027,back+.07,white);
  }
  rim(k,f,c,spring-.16,.245,.273,back+.081,16,white);
  for(const sign of [-1,1]){
    const x=c+sign*.45;
    panel(k,f,x-.42,x+.42,base+.07,spring-.2,back+.026,timber);
    sash(k,f,x,base+.60,1.67,.61,back+.049,true,'glass:#2d302a');
    panel(k,f,x-.04-sign*.29,x+.04-sign*.29,1.38,1.56,back+.13,stone);
  }
  for(let i=0;i<3;i++) k.boxF(f,c-1.29,.02+i*.17,2.58,.17,front-.15,front+1.02-i*.32,stone);
  for(const sign of [-1,1]){
    const x=c+sign*1.16;
    for(const d of [1.32,1.94]) k.boxF(f,x-.018,.34,.036,.90,d,d+.036,'iron');
    k.quad(k.at(f,x,1.25,1.32),k.at(f,x,1.08,1.98),k.at(f,x,1.12,1.98),k.at(f,x,1.29,1.32),'iron');
  }
  ledge(k,f,c-1.38,c+1.38,4.93,.20,1.37,stone);
  for(let i=0;i<8;i++) {
    const x=c-1.18+i*2.36/7;
    panel(k,f,x-.048,x+.048,5.13,5.79,1.27,stone);
    panel(k,f,x-.085,x+.085,5.23,5.42,1.30,white);
  }
  ledge(k,f,c-1.40,c+1.40,5.78,.13,1.37,stone);
}
function street(k:Kit) {
  const f=k.edge(...westA,...westB,[-1,0]),a=station-17.50,b=station+1.80;
  panel(k,f,a,station-2.06,.04,5.85,.68,brick);
  panel(k,f,station-2.06,b,5.75,8.86,.68,brick);
  panel(k,f,a,station-2.06,5.85,8.86,.68,brick);
  ledge(k,f,a,station-2.06,5.42,.27,.86,stone);
  const centres=[-15.885,-12.42,-8.755,-4.97];
  for(const t of centres) {
    const x=station+t,raised=t===centres[1],d=raised?.93:.715;
    if(raised) {
      panel(k,f,x-1.81,x+1.81,.13,8.79,.90,brick);
      ledge(k,f,x-1.82,x+1.82,5.44,.26,1.03,stone);
    }
    sash(k,f,x,2.28,2.41,1.21,d);
    sash(k,f,x,6.29,1.79,1.13,d);
    if(t!==centres[0]) sash(k,f,x,.11,1.00,1.04,d,true);
  }
  westEntry(k,f);
  sash(k,f,station-.18,6.33,1.69,1.05,.74);
  cornice(k,f,a,b,8.89);
  mansard(k,f,a,b,8.89);
  for(const t of [...centres,-.18]) dormer(k,f,station+t,8.94,t===centres[1]);
  // Both stack caps are visible above the doorway. Their near and far
  // corners give a 3.6 m east-west run and a much narrower street frontage.
  for(const [t,top] of [[-3.66,16.29],[2.65,16.38]]) {
    k.boxF(f,station+t,13.75,.89,top-13.94,-3.58,-.08,darkBrick);
    k.boxF(f,station+t-.095,top-.19,1.08,.19,-3.69,.045,stone);
  }
}

function oculus(k:Kit,f:Frame,c:number,y:number) {
  const points=(r:number,d:number)=>Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12;return k.at(f,c+r*Math.cos(a),y+r*Math.sin(a),d);
  });
  k.face(points(.46,.72),stone,f.n,[points(.35,.72)]);
  k.face(points(.35,.67),glass,f.n);
  panel(k,f,c-.025,c+.025,y-.34,y+.34,.74,white);
  panel(k,f,c-.34,c+.34,y-.022,y+.022,.76,white);
}
function gable(k:Kit,f:Frame,east:boolean) {
  const w=f.len,lo=.04,wall=.59,shoulder=9.12,top=east?17.90:16.22;
  // Dutch gable with two square-topped piers and a lowered horizontal centre.
  const outline:V2[]=[[0,lo],[w,lo],[w,shoulder],[w-.98,12.26],[w-.98,top],
    [w-4.10,top],[w-4.10,top-1.64],[4.10,top-1.64],[4.10,top],[1.06,top],[1.06,12.18],[0,shoulder]];
  // The winter crop reaches the top of the lower row on the west gable.
  // Preserve the City wall below it and behind the eastern tree branches.
  const exposed=east?outline:[
    [w*.43,2.00],[w,2.00],...outline.slice(2),[0,9.02],[w*.43,9.02],
  ];
  k.face(exposed.map(([x,y])=>k.at(f,x,y,wall)),brick,f.n);
  for(let i=2;i<outline.length-1;i++) {
    const [x,y]=outline[i],[xx,yy]=outline[i+1];
    k.quad(k.at(f,x,y,wall),k.at(f,xx,yy,wall),k.at(f,xx,yy,-.62),k.at(f,x,y,-.62),darkBrick);
    bar(k,f,x,y,xx,yy,.13,.70,stone);
  }
  ledge(k,f,east?0:w*.43,east?w+.61:w,5.37,.22,.73,stone);
  for(let i=0;i<5;i++) {
    const c=w*(.10+.20*i);
    if(east || i>1) sash(k,f,c,6.16,1.73,1.02,.67);
    if(i===2 && east) oculus(k,f,c,3.55);
    else if(east || i>2) sash(k,f,c,2.06,2.36,1.08,.67);
    else if(i===2) {
      // Russell shows the upper jambs of a taller opening. Its foot is cut off.
      panel(k,f,c-.64,c+.64,2.0,4.49,.67,white);
      panel(k,f,c-.53,c+.53,2.0,4.37,.70,timber);
      panel(k,f,c-.48,c+.48,3.94,4.27,.73,glass);
    }
    if(east && i>0 && i<4) sash(k,f,c,.23,.68,.96,.67,true);
  }
  for(const t of (east?[.16,.50,.84]:[.50,.84])) sash(k,f,w*t,10.33,1.36,.88,.67);
  const mid=w/2;
  ledge(k,f,mid-.94,mid+.94,12.56,.15,.79,stone);
  panel(k,f,mid-.80,mid+.80,12.71,13.48,.70,stone);
  for(const sign of [-1,1]) bar(k,f,mid+sign*1.02,13.44,mid,13.98,.11,.78,stone);
}
function hoskin(k:Kit) {
  const north:V2=[0,-1],g=k.edge(...eastEnd,...eastShoulder,north);
  gable(k,g,true);
  const turn=k.edge(...eastShoulder,...insetEast,[-1,0]);
  // Both north faces stand 0.59 m proud of their footprint lines. Carry the
  // west cheek between their actual faces and close the projecting gable end.
  const near=-.59,far=turn.len-.59;
  panel(k,g,g.len,g.len+.61,.04,9.12,.59,brick);
  panel(k,turn,near,far,.04,9.12,.61,brick);
  ledge(k,turn,near-.14,far,5.37,.22,.74,stone);
  k.quad(k.at(turn,near,9.12,.61),k.at(turn,far,9.12,.61),
    k.at(turn,far,13.75,.08),k.at(turn,near,13.75,.08),slate,turn.n);
  const f=k.edge(...insetEast,...insetWest,north),end=21.42;
  panel(k,f,0,end,.045,9.17,.59,brick);
  ledge(k,f,0,end,5.37,.22,.75,stone);
  // The inset Hoskin wall has six observed upper sashes. At ground level
  // the first bay has a basement door; the fifth has a raised tall doorway.
  for(const [i,x] of [1.76,5.32,8.88,12.44,16.00,19.56].entries()) {
    sash(k,f,x,6.12,1.82,1.02,.65);
    if(i===4) {
      panel(k,f,x-.68,x+.68,1.15,4.67,.65,white);
      panel(k,f,x-.57,x+.57,1.21,4.54,.69,timber);
      panel(k,f,x-.5,x+.5,4.05,4.46,.715,glass);
      k.boxF(f,x-1.03,1.05,2.06,.20,.54,1.68,stone);
      for(let j=0;j<6;j++) k.boxF(f,x-3.31+j*.38,.035,.38,.18+j*.20,.67,1.62,stone);
      bar(k,f,x-3.30,1.04,x-1.03,2.17,.045,1.61,'iron');
      for(const [t,y] of [[x-3.25,.22],[x-1.14,1.19]])
        panel(k,f,t-.021,t+.021,y,y+.88,1.61,'iron');
    } else sash(k,f,x,2.16,2.44,1.11,.65);
    if(i===0) {
      panel(k,f,x-.62,x+.62,.04,1.68,.66,stone);
      panel(k,f,x-.48,x+.48,.045,1.54,.70,timber);
      ledge(k,f,x-.66,x+.66,1.68,.13,.89,stone);
    } else if(i!==4) sash(k,f,x,.20,.87,.94,.65,true);
  }
  cornice(k,f,0,end,9.18);
  mansard(k,f,0,end,9.18);
  for(const x of [1.76,5.32,8.88,12.44,16,19.56]) dormer(k,f,x,9.18);
  // The west gable is independently visible in Russell's winter frame. The
  // lower left windows remain behind the branches in that view.
  gable(k,k.edge(...westShoulder,...westA,north),false);
}
const model:BuildingModel={
  name:'Whitney Hall',overlay:true,
  facades:[
    {label:streetLabel,a:westA,b:westB,photos:2},
    {label:hoskinLabel,a:insetEast,b:insetWest,photos:2},
    {label:returnLabel,a:eastShoulder,b:insetEast,photos:1},
    {label:gableLabel,a:eastEnd,b:eastShoulder,photos:1},
    {label:cornerLabel,a:westShoulder,b:westA,photos:2},
  ],
  views:[
    {label:'St George quadrangle entrance · Manuel Menal',cam:[687.451,2.012,834.394],look:[701.450,7.239,847.687],
      fov:48.740,imageSize:[960,720],ref:'https://commons.wikimedia.org/wiki/File:Whitney_Hall,_University_College,_University_of_Toronto.jpg'},
    {label:'Hoskin east gable and first two inset bays · SimonP',cam:[650.263,74.327,712.494],look:[659.696,66.997,728.534],
      fov:30.231,imageSize:[960,694],ref:'https://commons.wikimedia.org/wiki/File:Whitney_Hall.JPG'},
    {label:'Hoskin and St George northwest corner · Mike Russell',cam:[682.078,40.261,754.945],look:[685.860,38.271,774.483],
      fov:54.225,imageSize:[960,716],ref:'https://commons.wikimedia.org/wiki/File:Hart_house_uc_backyard_u_of_t.jpg'},
  ],
  build(k) { street(k); hoskin(k); },
};
export default model;

