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
  const spring=2.54,rise=.55,top=3.76,bay=f.len/openings,pier=.35;
  for(let i=0;i<openings;i++){
    const a=i*bay+pier,b=(i+1)*bay-pier,mid=(a+b)/2;
    for(const [x,w] of [[i*bay,pier-.006],[b,pier-.008]]){
      k.boxF(f,x,.43,w,spring-.43,d-.45,d,base);
      band(k,f,x-.018,w+.036,2.40,.12,d+.045,sandstone);
    }
    const profile=(j:number):V2=>[mid-(b-a)*.5*Math.cos(Math.PI*j/12),spring+rise*Math.sin(Math.PI*j/12)];
    for(let j=0;j<12;j++){
      const [x,y]=profile(j),[xx,yy]=profile(j+1);
      k.quad(k.at(f,x,y,d),k.at(f,xx,yy,d),k.at(f,xx,top,d),k.at(f,x,top,d),sandstone,f.n);
      k.quad(k.at(f,x,y,d),k.at(f,xx,yy,d),k.at(f,xx,yy,d-.45),k.at(f,x,y,d-.45),base);
    }
    for(const [x,w] of [[i*bay,pier],[b,pier]])k.boxF(f,x,spring+.003,w,top-spring-.003,d-.45,d,sandstone);
  }
}
function porch(k:Kit){
  const x=721.88,z=1075.30,w=3.72,depth=4.12;
  const front=k.edge(x,z-w,x,z,[-1,0]), outer=k.edge(x,z,x+depth,z,[0,1]);
  const back=k.edge(x+depth-.14,z-w+.05,x+depth-.14,z-.14,[-1,0]);
  k.boxF(back,0,.36,back.len,3.34,-.18,.01,brick);
  band(k,back,.78,1.44,.48,2.68,.045,'paint:#77513e');
  light(k,back,1.50,1.82,.85,1.04,1,1,.093);
  for(let i=0;i<3;i++)k.boxF(front,.24,.035+i*.135,w-.48,.132,-depth+.20,1.18-i*.38,sandstone);
  // Two through-arches expose the soffit beside the street entrance.
  for(const [f,n] of [[front,1],[outer,2]] as const){
    archedFace(k,f,n,.02);
    k.boxF(f,-.045,3.78,f.len+.09,.18,-.32,.16,wood);
    for(let t=.14;t<f.len-.09;t+=.25)k.boxF(f,t,3.64,.105,.12,-.03,.106,wood);
    k.boxF(f,0,3.98,f.len,2.80,-.2,.029,wood);
    const glassWidth=f.len-.46;
    laboratoryPane(k,f,.23,4.97,glassWidth,1.33,.091,true);
    for(let i=0;i<=Math.ceil(glassWidth/.22);i++){
      const t=.22+glassWidth*i/Math.ceil(glassWidth/.22);
      band(k,f,t,.021,4.97,1.33,.139,wood);
    }
    for(let i=0;i<=6;i++)band(k,f,.22,glassWidth+.04,4.97+1.33*i/6,.020,.146,wood);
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
  const outlines:V2[][]=[
   [[728.16,1072.45],[728.72,1073.03],[730.30,1073.03],[730.93,1072.44]],
   [[735.01,1073.79],[735.66,1074.18],[738.61,1074.15],[739.42,1073.75]]];
  for(const [i,points] of outlines.entries()){
    for(let j=1;j<points.length;j++){
      const f=k.edge(...points[j-1],...points[j],[0,1]),w=f.len;
      if(i===1){body(k,f);light(k,f,w/2,1.23,w*.65,2.35);}
      k.boxF(f,0,4.81,w,3.26,-.22,.055,wood);
      if(w>.62)light(k,f,w/2,5.21,w*.75,2.39,w>2?2:1);
      k.boxF(f,-.03,4.70,w+.06,.17,-.15,.15,wood);
      k.boxF(f,-.05,8.09,w+.10,.22,-.17,.185,sash);
    }
  }
  const lower=k.edge(734.12,1073.81,740.2,1073.76,[0,1]);body(k,lower);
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
  for(const [x,z,h] of [[722.10,1059.07,15.42],[726.70,1068.95,16.32],[739.10,1071.32,13.19]]){
    k.chimney(x,z,.84,1.04,9.52,h,brick,brick);
    k.box({cx:x,cz:z,w:1.01,d:1.21,rot:0},h-.76,h-.47,brick);
    k.box({cx:x,cz:z,w:1.10,d:1.28,rot:0},h-.46,h-.20,brick);
  }
  porch(k);southBays(k);
 }
};
export default model;
function registeredViews():View[]{return [
  {"label": "ACO · whole house and shared approach", "cam": [698.4, 1.74, 1082.4], "look": [726.4, 7.42, 1068.8], "fov": 55, "imageSize": [900, 695], "ref": "https://www.acotoronto.ca/images/buildings/Large/c7q13bie5P.jpg"},
  {"label": "SimonP · southwest porch and timber bay", "cam": [710.3, 1.66, 1082.9], "look": [722.2, 6.73, 1070.2], "fov": 57, "imageSize": [600, 800], "ref": "https://commons.wikimedia.org/wiki/File:School_of_Graduate_Studies.JPG"},
  {"label": "ACO · south porch and rear bay detail", "cam": [709.4, 1.7, 1083.4], "look": [732.2, 4.98, 1072.2], "fov": 42, "imageSize": [650, 480], "ref": "https://www.acotoronto.ca/images/buildings/Large/c7q13bie5P.jpg"},
];}
