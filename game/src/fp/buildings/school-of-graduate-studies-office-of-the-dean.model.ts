import type { BuildingModel, View } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const brick='brick:#915548,#aa7867', base='rubble:#73635d,#594f4b';
const sandstone='ashlar:#a58177', wood='paint:#d4c7ac', sash='paint:#e0d3bb';
const shadow='paint:#45413d', slate='slate:#737d81', eave=9.53;
const west='St. George · stone base and timbered gable bay', flank='Front bay · south cheek';
const entry='Shared approach · arched porch and glazed upper bay', side='South wall · masonry and projecting sash bays';
const shoulder='Wilson side · front roof shoulder and chimney';
function band(k:Kit,f:Frame,t:number,w:number,y:number,h:number,d:number,mat:string){
  k.boxF(f,t,y,w,h,d-.055,d,mat);
}
function light(k:Kit,f:Frame,c:number,y:number,w:number,h:number,cols=1,rows=2,d=.10,highTransom=false){
  laboratoryPane(k,f,c-w/2,y,w,h,d,y<5.0);
  for(let i=0;i<=cols;i++){
    const t=c-w/2+(w-.061)*i/cols;
    band(k,f,t,.061,y,h,d+.074,sash);
  }
  for(let i=0;i<=rows;i++){
    const fraction=rows===2 && i===1 && highTransom ? .75 : i/rows;
    band(k,f,c-w/2+.052,w-.104,y+(h-.062)*fraction,.062,d+.082,sash);
  }
  k.boxF(f,c-w/2-.075,y-.11,w+.15,.11,d-.10,d+.17,wood);
}
function body(k:Kit,f:Frame,upper=brick){
  k.boxF(f,0,.025,f.len,4.70,-.12,.03,base);
  k.boxF(f,0,4.73,f.len,eave-4.73,-.12,.03,upper);
  for(const [y,h,d] of [[.76,.21,.105],[4.47,.14,.145]])band(k,f,0,f.len,y,h,d,sandstone);
}
function framedBay(k:Kit,f:Frame,front:boolean){
  body(k,f);
  // Above the stone plinth a timber grid surrounds brick infill and the tall sash.
  for(const y of [4.72,5.01,5.62,8.78,9.27])band(k,f,-.035,f.len+.07,y,.15,.22,wood);
  const axes=front?[.18,.92,2.22,3.98,5.64,6.92,f.len-.18]:[.14,.61,f.len-.68,f.len-.16];
  for(const x of axes){
    band(k,f,x-.085,.17,4.86,4.54,.20,wood);
  }
  if(front){
    for(const c of [f.len*.40,f.len*.60])light(k,f,c,5.85,1.36,2.80);
    light(k,f,f.len*.49,1.11,3.21,2.66,3,2,.10,true);
  }else{
    light(k,f,f.len*.49,5.89,1.24,2.75);
    light(k,f,f.len*.49,1.15,1.09,2.65,1,2,.10,true);
  }
  for(let x=.09;x<f.len-.10;x+=.26)k.boxF(f,x,9.29,.112,.15,.22,.29,wood);
  k.boxF(f,-.09,9.48,f.len+.18,.17,-.13,.30,wood);
}
function frontGable(k:Kit,f:Frame){
  const half=f.len/2,peak=14.95;
  // A broad bargeboard flanks the recessed wood gable, including the glazing in its lower field.
  k.face([k.at(f,0,eave,.07),k.at(f,f.len,eave,.07),k.at(f,half,peak,.07)],wood,f.n);
  light(k,f,half,10.13,2.16,1.60,2,1,.13);
  const arch:V2[]=[[half-1.03,11.77]];
  for(let i=0;i<=12;i++){const a=Math.PI*i/12;arch.push([half-1.03*Math.cos(a),11.80+.45*Math.sin(a)]);}
  arch.push([half+1.03,11.77]);
  k.face(arch.map(([t,y])=>k.at(f,t,y,.165)),shadow,f.n);
  band(k,f,half-.037,.074,11.77,.52,.218,sash);
  for(const sign of [-1,1]){
    const x=half+sign*(half+.25);
    k.quad(k.at(f,x,9.49,.40),k.at(f,half,peak+.27,.40),
      k.at(f,half,peak-.15,.40),k.at(f,x+sign*-.34,9.49,.40),sash,f.n);
    k.quad(k.at(f,x,9.49,.40),k.at(f,half,peak+.27,.40),
      k.at(f,half,peak+.27,-.15),k.at(f,x,9.49,-.15),slate);
    for(let i=1;i<=8;i++){
      const t=i/10,xx=x+(half-x)*t,y=9.58+(peak-9.52)*t;
      k.face([[xx-.043,y],[xx,y+.10],[xx+.043,y],[xx,y-.10]].map(([a,b])=>k.at(f,a,b,.409)),sandstone,f.n);
    }
  }
  for(const y of [9.83,12.12])band(k,f,half-(peak-y)*.70,2*(peak-y)*.70,y,.075,.17,sash);
}
function archedFace(k:Kit,f:Frame,openings:number,d:number){
  const spring=2.54,rise=.55,top=3.76,bay=f.len/openings,pier=openings===1?.35:.23;
  for(let i=0;i<openings;i++){
    const a=i*bay+pier,b=(i+1)*bay-pier,mid=(a+b)/2;
    for(const [x,w] of [[i*bay,pier-.006],[b,pier-.008]]){
      k.boxF(f,x,.43,w,spring-.43,d-.45,d,base);
      band(k,f,x-.018,w+.036,2.40,.12,d+.045,sandstone);
    }
    const profile=(j:number):V2=>[mid-(b-a)*.5*Math.cos(Math.PI*j/12),spring+rise*Math.sin(Math.PI*j/12)];
    for(let j=0;j<12;j++){
      const [x,y]=profile(j),[xx,yy]=profile(j+1);
      // Project the arch ring slightly ahead of the masonry spandrel.
      k.quad(k.at(f,x,y,d+.056),k.at(f,xx,yy,d+.056),
        k.at(f,xx,yy+.145,d+.056),k.at(f,x,y+.145,d+.056),sandstone,f.n);
      k.quad(k.at(f,x,y,d),k.at(f,xx,yy,d),k.at(f,xx,top,d),k.at(f,x,top,d),sandstone,f.n);
      k.quad(k.at(f,x,y,d),k.at(f,xx,yy,d),k.at(f,xx,yy,d-.45),k.at(f,x,y,d-.45),base);
    }
    for(const [x,w] of [[i*bay,pier],[b,pier]])k.boxF(f,x,spring+.003,w,top-spring-.003,d-.45,d,sandstone);
  }
}
function porch(k:Kit){
  const x=721.88,z=1075.30,w=3.72,depth=2.53;
  const front=k.edge(x,z-w,x,z,[-1,0]), outer=k.edge(x,z,x+depth,z,[0,1]);
  const back=k.edge(x+depth-.14,z-w+.05,x+depth-.14,z-.14,[-1,0]);
  k.boxF(back,0,.36,back.len,3.34,-.18,.01,brick);
  k.boxF(back,.74,.425,1.55,2.77,-.02,.08,shadow);
  band(k,back,.82,1.39,.45,2.66,.11,'paint:#614535');
  for(const t of [.88,1.56])band(k,back,t,.55,.62,.85,.14,'paint:#503c30');
  band(k,back,.91,1.20,1.73,1.14,.145,'glass:#56594e');
  for(const t of [.90,1.49,2.07])band(k,back,t,.045,1.71,1.19,.17,'paint:#695344');
  band(k,back,.90,1.22,2.52,.05,.175,'paint:#695344');
  for(let i=0;i<3;i++)k.boxF(front,.24,.035+i*.135,w-.48,.132,-depth+.20,1.18-i*.38,sandstone);
  // Two through-arches expose the soffit beside the street entrance.
  for(const [f,n] of [[front,1],[outer,2]] as const){
    archedFace(k,f,n,.02);
    k.boxF(f,-.045,3.78,f.len+.09,.18,-.32,.16,wood);
    for(let t=.14;t<f.len-.09;t+=.25)k.boxF(f,t,3.64,.105,.12,-.03,.106,wood);
    k.boxF(f,0,3.98,f.len,2.80,-.2,.029,wood);
    const glassWidth=f.len-.46;
    k.quad(k.at(f,.23,4.97,.10),k.at(f,.23+glassWidth,4.97,.10),
        k.at(f,.23+glassWidth,6.30,.10),k.at(f,.23,6.30,.10),'glass:#56605c',f.n);
    k.boxF(f,-.065,6.59,f.len+.13,.13,-.27,.245,shadow);
    for(let i=0;i<=Math.ceil(glassWidth/.22);i++){
      const t=.22+glassWidth*i/Math.ceil(glassWidth/.22);
      band(k,f,t,.019,4.97,1.33,.139,'paint:#9a9786');
    }
    for(let i=0;i<=6;i++)band(k,f,.22,glassWidth+.04,4.97+1.33*i/6,.020,.146,'paint:#9a9786');
    for(const y of [4.14,4.77,6.43,6.69])band(k,f,-.025,f.len+.05,y,.09,.16,sash);
    for(let t=.26;t<f.len-.19;t+=.44)band(k,f,t,.045,4.21,.51,.116,sash);
  }
  k.quad(k.at(front,0,3.761,-depth),k.at(front,w,3.761,-depth),
    k.at(front,w,3.761,0),k.at(front,0,3.761,0),shadow);
  k.box({cx:x+depth/2,cz:z-w/2,w:depth+.08,d:w+.05,rot:0},3.77,3.82,wood,wood);
  k.gable({cx:x+depth/2,cz:z-w/2,w:w,d:depth,rot:Math.PI/2},6.84,8.95,slate,wood,.23);
  for(const t of [-.21,outer.len+.21]){
    k.quad(k.at(outer,t,6.60,.224),k.at(outer,outer.len/2,8.95,.224),
      k.at(outer,outer.len/2,8.76,.224),k.at(outer,t,6.41,.224),sash,outer.n);
  }
}
function southBays(k:Kit){
  const far=k.edge(723.12,1072.32,734.1,1072.24,[0,1]);
  body(k,far);
  for(const x of [5.52,7.05,8.56])light(k,far,x,1.52,1.05,1.24,1,2);
  for(const x of [5.65,7.52])light(k,far,x,5.48,1.18,2.14);
  const near:V2[]=[[728.16,1072.45],[728.72,1073.03],[730.30,1073.03],[730.93,1072.44]];
  for(let j=1;j<near.length;j++){
    const f=k.edge(...near[j-1],...near[j],[0,1]);
    k.boxF(f,0,4.81,f.len,3.26,-.22,.055,wood);
    light(k,f,f.len/2,5.21,f.len*.75,2.39);
    k.boxF(f,-.03,4.70,f.len+.06,.17,-.15,.15,wood);
    k.boxF(f,-.05,8.09,f.len+.10,.22,-.17,.185,sash);
  }

  const lower=k.edge(734.12,1073.81,740.20,1073.76,[0,1]);body(k,lower);
  const step=k.edge(734.09,1072.24,734.11,1073.80,[-1,0]);
  body(k,step);
  for(const f of [far,step,lower]){
    k.boxF(f,-.035,9.27,f.len+.07,.18,-.14,.24,shadow);
    k.boxF(f,-.055,9.46,f.len+.11,.12,-.17,.30,wood);
    k.quad(k.at(f,-.065,9.59,.32),k.at(f,f.len+.065,9.59,.32),
      k.at(f,f.len+.065,10.24,-1.23),k.at(f,-.065,10.24,-1.23),slate);
  }
  // ACO shows a low basement light cut into the masonry below the timber bay.
  const bay:V2[]=[[735.01,1073.84],[735.66,1074.33],[738.61,1074.30],[739.42,1073.81]];
  for(let j=1;j<bay.length;j++){
    const f=k.edge(...bay[j-1],...bay[j],[0,1]),w=f.len;
    if(j===2){
      const opening=.97, jamb=(w-opening)/2;
      k.boxF(f,0,.025,jamb,1.64,-.13,.035,base);
      k.boxF(f,w-jamb,.025,jamb,1.64,-.13,.035,base);
      k.boxF(f,jamb,.89,opening,.775,-.13,.035,base);
      k.boxF(f,jamb,.045,opening,.82,-.16,-.117,shadow);
      for(let i=1;i<=5;i++)band(k,f,jamb+opening*i/6,.033,.065,.79,-.068,wood);
      k.boxF(f,jamb-.09,.912,opening+.18,.14,-.06,.14,sandstone);
    }else{
      k.boxF(f,0,.025,w,1.64,-.13,.035,base);
    }
    k.boxF(f,0,1.68,w,7.45,-.09,.06,wood);
    k.boxF(f,-.03,1.62,w+.06,.19,-.07,.16,sandstone);
    light(k,f,w/2,1.99,w*.72,2.87,j===2?2:1,2,.115,true);
    k.boxF(f,-.025,4.98,w+.05,.21,-.105,.20,sash);
    band(k,f,.07,w-.14,5.30,.65,.135,wood);
    light(k,f,w/2,6.13,w*.78,2.66,j===2?2:1,1,.105);
    k.boxF(f,-.055,9.10,w+.11,.24,-.13,.24,wood);
    k.boxF(f,-.083,9.36,w+.166,.18,-.22,.29,shadow);
  }
  const bayCap:V2[]=[[734.85,1073.58],[735.52,1074.57],[738.73,1074.54],[739.62,1073.58]];
  const ridge=k.at(lower,3.13,10.30,-.92);
  for(let j=1;j<bayCap.length;j++){
    const f=k.edge(...bayCap[j-1],...bayCap[j],[0,1]);
    k.face([k.at(f,0,9.56),k.at(f,f.len,9.56),ridge],slate);
  }
}
const model:BuildingModel={
 name:'School of Graduate Studies - Office of the Dean',overlay:true,
 facades:[
  {label:west,a:[718.28,1063.91],b:[718.36,1072.01],photos:2},
  {label:flank,a:[718.36,1072.01],b:[721.15,1071.99],photos:2},
  {label:entry,a:[721.88,1071.58],b:[721.88,1075.30],photos:2},
  {label:side,a:[723.12,1072.10],b:[740.20,1073.58],photos:2},
  {label:shoulder,a:[720.75,1057.83],b:[731.91,1057.75],photos:1}
 ],
 views:registeredViews(),
 build(k){
  const g=k.edge(718.07,1063.76,718.15,1072.18,[-1,0]);
  const s=k.edge(718.15,1072.18,721.21,1072.17,[0,1]);
  framedBay(k,g,true);framedBay(k,s,false);frontGable(k,g);
  const setback=k.edge(721.14,1071.47,723.12,1071.46,[0,1]);body(k,setback);
  // West gable ridge runs east behind the bay.
  k.gable({cx:726.84,cz:1067.97,w:17.67,d:8.43,rot:0},eave,15.00,slate,undefined,.30);
  const eastEnd=k.edge(735.70,1063.75,735.70,1072.19,[1,0]);
  k.face([k.at(eastEnd,0,eave),k.at(eastEnd,eastEnd.len/2,15),k.at(eastEnd,eastEnd.len,eave)],brick,eastEnd.n);
  k.hip({cx:730.03,cz:1065.06,w:18.95,d:14.57,rot:0},eave+.01,14.37,slate,.19);
  k.hip({cx:737.13,cz:1067.30,w:10.21,d:10.90,rot:0},eave+.017,12.68,slate,.14);
  const sideDormer=k.edge(725.97,1072.26,730.39,1072.25,[0,1]);
  k.crossGable(sideDormer,.10,4.1,9.63,12.12,brick,slate,wood,3.05);
  const shoulderFace=k.edge(720.53,1057.68,720.33,1063.90,[-1,0]);
  k.boxF(shoulderFace,0,.025,shoulderFace.len,1.02,-.10,.03,base);
  k.boxF(shoulderFace,shoulderFace.len-1.25,1.05,1.25,3.67,-.10,.035,base);
  k.boxF(shoulderFace,shoulderFace.len-1.25,4.725,1.25,4.75,-.10,.035,brick);
  const returnFace=k.edge(718.28,1063.7,720.54,1063.69,[0,-1]);body(k,returnFace);
  for(const [x,z,h] of [[721.27,1058.44,18.45],[725.07,1068.00,17.30],[734.58,1071.90,14.40]]){
    k.chimney(x,z,.84,1.04,9.52,h,brick,brick);
    k.box({cx:x,cz:z,w:1.01,d:1.21,rot:0},h-.76,h-.47,brick);
    k.box({cx:x,cz:z,w:1.10,d:1.28,rot:0},h-.46,h-.20,brick);
  }
  for(const z of [1058.17,1058.71])
    k.box({cx:721.27,cz:z,w:.22,d:.22,rot:0},18.45,18.79,'brick:#846057,#a07669');
  const northEave=k.edge(720.75,1057.83,731.91,1057.75,[0,-1]);
  k.boxF(northEave,0,9.44,northEave.len,.15,-.16,.18,shadow);
  porch(k);southBays(k);
 }
};
export default model;
function registeredViews():View[]{return [
  {"label": "ACO · whole house and shared approach", "cam": [697.80, 1.74, 1091.09], "look": [718.60, 7.51, 1072.33], "fov": 44.9, "imageSize": [900, 695], "ref": "https://www.acotoronto.ca/images/buildings/Large/c7q13bie5P.jpg"},
  {"label": "SimonP · southwest porch and timber bay", "cam": [710.3, 1.66, 1082.9], "look": [722.2, 6.73, 1070.2], "fov": 57, "imageSize": [600, 800], "ref": "https://commons.wikimedia.org/wiki/File:School_of_Graduate_Studies.JPG"},
  {"label": "ACO · south porch and rear bay detail", "cam": [697.80, 1.74, 1091.09], "look": [723.0, 4.91, 1075.3], "fov": 25, "imageSize": [650, 480], "ref": "https://www.acotoronto.ca/images/buildings/Large/c7q13bie5P.jpg"},
  {label:'Landing eye · outer arch and soffit',cam:[720.12,2.13,1075.52],look:[724.55,2.21,1073.35],fov:78,imageSize:[960,720]},
  {label:'Wilson shoulder · public walk',cam:[710,1.70,1051.7],look:[723,9.3,1061.2],fov:67,imageSize:[960,720]},
  {label:'South walk · far bay sill',cam:[732.4,1.70,1078.9],look:[737.0,3.89,1073.85],fov:72,imageSize:[960,720]},
  {label:'Alumni House gap · east wall',cam:[752,1.70,1067],look:[745,3.2,1068],fov:68,imageSize:[960,720]},
];}
