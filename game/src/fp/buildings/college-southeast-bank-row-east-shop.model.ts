import type {Kit} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

// 257 and 259 College. World 1528, OSM 804457413. Retain unseen walls of unnamed part 2861.
const dark='paint:#282830',grey='paint:#575756',light='paint:#c5c4b9',buff='brick:#b2aa96';
const west='brick:#62616a',east='brick:#b6b9b9',white='paint:#faf8ed',red='paint:#ce2731',violet='paint:#712e90';
const glass='glass:#353d43',sky='glass:#7c8489',shade='glass:#53545b';
function build(k:Kit){
  const f=k.edge(430,1452.8,445,1453,[0,-1]);
  const box=(x:number,y:number,w:number,h:number,d:number,m:string,start=-.08)=>k.boxF(f,x,y,w,h,start,d,m);
  // Pier and lintel solids leave the east door open to the recessed threshold.
  box(0,0,8.84,8.22,.087,west,-1.48);
  box(8.84,0,4.21,7.72,.082,east,-1.465);
  box(13.05,3.14,1.73,4.58,.082,east,-1.45);
  box(14.78,3.14,.22,4.58,.082,east,-1.45);
  box(0,8.22,8.87,.11,.16,dark,-1.53);
  box(8.87,7.72,6.13,.093,.135,grey,-1.51);
  // Finish only the oversize City front behind the photographed parapet.
  // Remove these two backing finishes when the coordinator corrects part 2861.
  box(.002,7.85,8.838,2.49,-.84,west,-1.48);
  box(8.84,7.46,6.15,2.77,-.821,east,-1.43);
  box(0,4.07,8.81,.092,.155,dark);
  box(8.76,.012,.33,3.21,.188,buff,-.4);
  box(14.63,.006,.37,3.134,.154,buff,-1.51);
  box(13.05,.004,.15,3.136,.148,buff,-1.41);
  box(13.2,.003,1.43,.045,.16,grey,-1.43);
  box(13.2,3.085,1.43,.055,.146,light,-1.41);
  box(13.2,.042,1.43,3.043,-.759,buff,-1.45);
  box(13.26,3.05,1.25,.033,-.28,white,-.42);
  function sash(x:number,y:number,w:number,h:number,m:string,depth:number,n:number,split:number,tone:string){
    box(x,y,w,h,depth,m,depth-.23);
    for(let i=0;i<n;i++){
      const a=x+.062+i*(w-.068)/n,b=(w-.068)/n-.06;
      box(a,y+.072,b,split-.096,depth+.009,tone,depth-.005);
      if(split<h-.13)box(a,y+split+.028,b,h-split-.092,depth+.011,sky,depth-.008);
      if(i>0)box(a-.054,y+.035,.046,h-.07,depth+.047,m,depth-.04);
    }
    for(const t of [x,x+w-.056])box(t,y,.056,h,depth+.089,m,depth-.167);
    box(x,y+h-.061,w,.061,depth+.096,m,depth-.13);
    box(x-.023,y-.023,w+.046,.065,depth+.143,m,depth-.19);
  }
  for(const x of [.87,5.04]){
    sash(x,5.24,2.47,1.44,dark,.144,1,.53,shade);
    for(let j=1;j<4;j++)box(x+j*.61,5.27,.045,.49,.187,grey,.134);
  }
  for(const x of [9.59,12.12])sash(x,5.48,1.61,1.24,grey,.131,2,1.19,shade);
  sash(.39,.18,2.96,2.16,light,.179,1,.69,glass);
  sash(3.36,.045,1.95,2.32,light,.174,2,1.52,glass);
  sash(5.32,.16,1.55,2.2,light,.177,1,.67,glass);
  sash(7.19,.036,1.37,3.72,light,.169,1,2.25,glass);
  sash(13.27,.068,1.25,2.91,light,-.68,1,2.22,glass);
  for(const [x,d] of [[4.24,.25],[4.43,.25],[7.36,.25],[13.43,-.584]]){
    box(x,.91,.039,.43,d+.05,light,d);
    for(const y of [.93,1.29])box(x,y,.04,.031,d+.012,light,d-.083);
  }
  box(9.09,.02,3.96,.54,.165,light);
  sash(9.09,.556,3.96,2.53,light,.184,4,2.51,glass);
  for(let i=0;i<3;i++){
    const x=9.23+i*.99;
    box(x,.8,.72,1.66,.208,'paint:#765750',.192);
    box(x+.07,1.65,.58,.43,.215,'paint:#ad5638',.205);
    box(x+.1,2.18,.52,.053,.22,white,.21);
  }
  for(const [x,w] of [[.5,2.71],[5.44,1.3]]){
    box(x,.265,w,.62,.214,'paint:#d0b896',.19);
    box(x,.277,w,.049,.231,red,.213);
  }
  // Small paired meters just below the western display of 257.
  for(const x of [9.24,9.57,9.91])box(x,.012,.047,.48,.399,grey,.348);
  box(9.22,.45,.74,.049,.412,grey,.334);
  for(const x of [9.34,9.67])box(x,.238,.179,.155,.457,grey,.28);
  box(.08,2.355,7.04,1.34,.451,dark,.081);
  box(.13,2.613,1.48,.994,.473,white,.448);
  box(9.05,3.13,5.95,.075,.236,light);
  // Reading from the street, east is left.
  const alphabet:Record<string,string[]>={
    S:['300002323404'],H:['0004','3034','0232'],A:['04003034','0232'],W:['0004123430'],
    R:['0400303202','1234'],M:['0400113034'],X:['0034','3004'],T:['0030','1014'],
    C:['30000434'],O:['0004343000'],B:['00042433322202','00203122'],E:['30000434','0222'],L:['000434']
  };
  function lettering(word:string,right:number,y:number,step:number,h:number,d:number,m:string,r:number){
    for(const [i,c] of [...word].entries())for(const line of alphabet[c]??[]){
      for(let j=2;j<line.length;j+=2){
        const u=(p:number)=>right-step*(i+Number(line[p])*.25),v=(p:number)=>y-h*Number(line[p+1])*.25;
        const a=u(j-2),b=u(j),s=v(j-2),t=v(j),l=Math.hypot(b-a,t-s);
        if(!l)continue;
        const dx=(t-s)*r/l,dy=(a-b)*r/l;
        k.quad(k.at(f,a+dx,s+dy,d),k.at(f,b+dx,t+dy,d),k.at(f,b-dx,t-dy,d),k.at(f,a-dx,s-dy,d),m,f.n);
      }
    }
  }
  const lit="litSurface:#fff8ef";
  lettering('SHAWARMA',6.91,3.46,.65,.635,.466,lit,.085);
  lettering('SHAWARMA',6.91,3.46,.65,.635,.474,"litSurface:#dc1c28",.061);
  lettering('MAX',1.48,3.39,.421,.573,.491,dark,.037);
  lettering('TACO',13.57,3.76,.382,.374,.213,lit,.047);
  lettering('BELL',10.58,3.76,.361,.374,.213,lit,.047);
  function bell(x:number,y:number,d:number){
    const points=Array.from({length:16},(_,i)=>k.at(f,x+.431*Math.cos(i*Math.PI/8),y+.431*Math.sin(i*Math.PI/8),d));
    k.face(points,violet,f.n);
    k.face([[-.31,-.09],[-.205,.011],[-.134,.227],[.03,.258],[.201,.067],[.33,.022]].map(([a,b])=>k.at(f,x+a,y+b,d+.014)),lit,f.n);
    box(x-.074,y-.16,.145,.104,d+.029,white,d-.04);
  }
  bell(11.36,3.575,.244);
  // Projecting 257 panel, two faces and a metal rim.
  for(const sign of [8.935,9.061]){
    const blade=k.edge(430+sign,1452.91,430+sign,1451.95,[sign<9?-1:1,0]);
    const disc=Array.from({length:16},(_,i)=>k.at(blade,.54+.317*Math.cos(i*Math.PI/8),3.62+.317*Math.sin(i*Math.PI/8),.023));
    k.face(disc,violet,blade.n);
    k.face([[-.23,-.1],[-.126,.057],[-.047,.177],[.083,.154],[.174,-.031],[.22,-.099]].map(([a,b])=>k.at(blade,.54+a,3.62+b,.034)),white,blade.n);
    k.boxF(blade,.28,3.235,.51,.04,.024,.046,light);
  }
  for(const x of [1.34,2.37,5.79,6.38]){
    box(x,1.28,.45,.082,.206,grey,.19);
    box(x,1.61,.39,.119,.211,'paint:#9c7463',.204);
  }
  for(const x of [.62,1.47,2.34,5.53,6.14]){
    box(x,.39,.47,.245,.238,'paint:#9f5d46',.217);
    box(x,.674,.43,.051,.243,'paint:#958347',.221);
  }
  box(8.94,3.13,.115,.9,.963,dark,.083);
  box(2.95,4.16,.116,1.05,1.18,dark,.08);
  for(const side of [2.927,3.066]){
    box(side,4.21,.023,.52,1.137,white,.237);
    box(side,4.81,.024,.233,1.132,red,.241);
  }
}

const model:BuildingModel={name:"College southeast bank row east shop",overlay:true,build,
  facades:[{"label":"259 College","a":[430,1452.8],"b":[438.84,1452.918],"photos":3},{"label":"257 College","a":[438.84,1452.918],"b":[445,1453],"photos":3}],
  views:[
  {"label":"April near east","cam":[441.25,2.02,1441.1],"look":[430.53,2.85,1458],"fov":110,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=iR6PV1AQzDxoMV0h9XJqWA&heading=194&pitch=3&fov=80"},
  {"label":"April across College","cam":[415.5,2.5,1430.1],"look":[415.75,2.76,1450.1],"fov":103,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=8eU-yQM5Cnqwr_4_NCwH7w&heading=164&pitch=2&fov=73"},
  {"label":"September across College","cam":[416.3,2.5,1429.45],"look":[416.86,3.16,1449.45],"fov":105,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=S7oLnT9vQuKGmmEYrOFUOw&heading=164&pitch=2&fov=75"},
  {"label":"West approach","cam":[426,1.42,1449],"look":[434,2.8,1453],"fov":83,"imageSize":[960,600]},
  {"label":"East approach","cam":[449,1.42,1449.6],"look":[441,2.7,1453],"fov":86,"imageSize":[960,600]},
  {"label":"257 recess","cam":[442.85,1.4,1451],"look":[444,2.4,1453],"fov":93,"imageSize":[960,600]},
  {"label":"Meter and portal","cam":[437.4,1.3,1450],"look":[439.05,1.65,1453],"fov":82,"imageSize":[960,600]},
  {"label":"259 entrance","cam":[436,1.36,1450.1],"look":[434.75,2.1,1453],"fov":87,"imageSize":[960,600]},
  {"label":"West seam","cam":[432,1.4,1450],"look":[430,4.6,1453],"fov":93,"imageSize":[960,600]},
  {"label":"East return","cam":[445.78,1.34,1451],"look":[444.76,4,1453.2],"fov":100,"imageSize":[960,600]},
  {"label":"259 projecting sign","cam":[431.2,1.4,1451.4],"look":[433.5,4.1,1452.5],"fov":89,"imageSize":[960,600]},
  {"label":"Upper sash and canopy","cam":[441,1.3,1449.86],"look":[440,5.2,1453],"fov":82,"imageSize":[960,600]},
  {"label":"257 blade underside","cam":[440,1.4,1451],"look":[439,3.4,1452.6],"fov":94,"imageSize":[960,600]},
  {"label":"Rear conditions","cam":[443,1.44,1481],"look":[441,4.5,1477],"fov":88,"imageSize":[960,600]},
  ]
};
export default model;
