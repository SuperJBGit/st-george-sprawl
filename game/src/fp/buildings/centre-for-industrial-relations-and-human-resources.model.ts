import type {Frame, Kit, V2} from '../kit/kit';
import {baileySteps} from '../baileyHouseEntry';
import type {BuildingModel} from '../kit/models';

const brick='brick:#ae6652,#9d796c', redStone='ashlar:#8e6a60', rock='rubble:#9a7669';
const wood='paint:#614e45', sashPaint='paint:#65594f', glass='glass:#54605c';
const coping='paint:#68554c', slate='slateBand:#696d72,#747878', copper='paint:#668078';
type Point=[number,number];

function wall(k:Kit,a:Point,b:Point,n:Point,offset=.22):Frame {
  const f=k.edge(...a,...b,n);
  return {...f,o:k.at(f,0,0,offset)};
}
function panel(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=.012) {
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function course(k:Kit,f:Frame,y:number,h:number,d:number,mat:string) {
  k.boxF(f,0,y,f.len,h,.023,d,mat);
}
function sash(k:Kit,f:Frame,t:number,y:number,w:number,h:number,light=false) {
  const join=y+h*.64;
  k.window(f,t,y,w,h,{glass:light?'glass:#69746b':glass,surround:wood,proj:.105,sw:.077,
    frame:sashPaint,panes:[1,1],sill:redStone});
  k.boxF(f,t,join,w,.076,.108,.167,sashPaint);
  k.boxF(f,t+w/2-.019,join+.075,.038,h*.36-.078,.11,.156,sashPaint);
  panel(k,f,t,join+h*.17,w,.034,sashPaint,.158);
}
function trim(k:Kit,f:Frame,low:number,top:number){
  panel(k,f,0,.055,f.len,low-.055,rock);
  panel(k,f,0,low,f.len,top-low,brick);
  course(k,f,low-.12,.15,.16,redStone);
}
function porch(k:Kit) {
  const f=wall(k,[716.42,518.42],[716.42,526.47],[-1,0],.16);
  // Stone basement and walkway open at the left end of the raised porch.
  k.boxF(f,2.23,.055,5.82,1.62,-1.88,.034,rock);
  for(const t of [2.83,4.49,6.15]) {
    k.window(f,t,.36,.93,.64,{glass:'glass:#353d38',frame:wood,panes:[3,1],sw:.11,surround:redStone,sill:redStone});
  }
  k.boxF(f,2.25,1.68,5.80,2.99,-1.88,.032,redStone);
  for(const t of [2.70,4.36,6.02])sash(k,f,t,2.11,1.20,2.34);
  k.boxF(f,2.24,1.56,5.81,.26,.071,.22,rock);
  k.boxF(f,0,4.71,f.len,.63,-1.98,.15,rock);
  k.boxF(f,-.04,5.35,f.len+.08,.195,-1.99,.23,redStone);
  k.boxF(f,-.06,5.545,f.len+.12,.055,-1.98,.265,copper);
  // Slightly proud rock-faced header blocks. The copper edge stays continuous.
  const joints=[0,1.14,2.25,3.68,4.82,6.05,7.13,f.len];
  for(let i=1;i<joints.length;i++){
    const left=joints[i-1]+.012,right=joints[i]-.012;
    k.boxF(f,left,4.73,right-left,.57,.154,i%2?.196:.182,rock);
  }
  const mouth=wall(k,[718.09,518.43],[718.09,520.77],[-1,0],.035);
  panel(k,mouth,0,.99,mouth.len,3.79,'paint:#554239');
  k.window(mouth,.22,1.20,1.81,3.24,{shape:'round',glass:'paint:#393230',sw:.17,surround:redStone,proj:.12});
  panel(k,mouth,.48,1.22,1.29,2.38,'paint:#4b4038',.16);
  panel(k,mouth,.59,2.02,1.06,1.37,'glass:#434c47',.18);
  const jamb=wall(k,[716.25,518.43],[718.11,518.43],[0,1],.03);
  panel(k,jamb,0,1.15,jamb.len,3.55,redStone);
  const lid={cx:717.18,cz:519.55,w:1.91,d:2.23};
  k.face(k.corners(lid,4.696),'paint:#4c3e37');
  const reveal=wall(k,[716.28,520.64],[718.49,520.64],[0,-1],.025);
  panel(k,reveal,0,1.12,reveal.len,3.59,redStone);
  // Seven separate risers ascend from the walk, with a sandstone side cheek.
  const step=baileySteps;
  for(let i=0;i<step.steps;i++)k.boxF(f,step.northZ-518.42,.045,step.width,(i+1)*step.rise,step.outer-(i+1)*step.run,step.outer-i*step.run,'concrete:#bbaca0');
  k.boxF(f,.10,.09,2.11,1.10,-2.18,.145,redStone);
  const col=k.at(f,2.14,0,.015);
  k.ngon(col.x,col.z,.21,1.17,4.46,redStone,12);
  for(const [r,y,h] of [[.30,1.17,.19],[.245,1.36,.13],[.27,4.39,.14],[.32,4.54,.15]])k.ngon(col.x,col.z,r,y,y+h,redStone,12);
  const cheek=wall(k,[716.42,526.47],[717.34,526.47],[0,1],.13);
  trim(k,cheek,1.63,5.34);course(k,cheek,5.35,.17,.20,copper);
}
function projectingBay(k:Kit) {
  const outline:V2[]=[[717.69,520.57],[716.91,521.08],[716.91,523.57],[717.69,524.12]];
  k.prismOut(outline,5.63,8.52,wood,wood);
  const faces=[
    wall(k,outline[0],outline[1],[-.6,-.8],.017),
    wall(k,outline[1],outline[2],[-1,0],.018),
    wall(k,outline[2],outline[3],[-.6,.8],.019)
  ];
  for(const [i,f] of faces.entries()) {
    if(i===1){sash(k,f,.28,5.82,1.93,2.42,true);windowUnit(k,f,.97,7.62);}
    else sash(k,f,.085,5.82,f.len-.17,2.42,true);
    course(k,f,8.46,.17,.18,wood);
  }
}
function crossRoof(k:Kit,f:Frame,ridgeT:number,depth:number,eave:number,ridge:number) {
  const a=k.at(f,-.12,eave,.06),b=k.at(f,f.len+.12,eave,.06),h=k.at(f,ridgeT,ridge,.06);
  const ai=k.at(f,-.12,eave,-depth),bi=k.at(f,f.len+.12,eave,-depth),hi=k.at(f,ridgeT,ridge,-depth);
  k.face([a,b,h],'shingle:#755247',f.n);
  k.quad(a,ai,hi,h,slate);k.quad(b,h,hi,bi,slate);
  for(const [u,v] of [[-.15,ridgeT],[f.len+.15,ridgeT]]) {
    k.quad(k.at(f,u,eave-.04,.12),k.at(f,v,ridge-.04,.12),k.at(f,v,ridge+.15,.12),k.at(f,u,eave+.15,.12),wood,f.n);
  }
}
function historicCore(k:Kit) {
  const front=wall(k,[717.66,518.12],[717.66,526.62],[-1,0],.17);
  panel(k,front,0,5.60,front.len,3.46,brick);
  crossRoof(k,front,4.32,6.43,8.96,14.08);
  const frontGable={...front,o:k.at(front,0,0,.078)};
  sash(k,frontGable,3.13,9.39,.96,1.42);
  sash(k,frontGable,4.27,9.39,.96,1.42);
  for(const t of [.18,.51,7.69,8.04])k.boxF(front,t,8.44,.17,.58,.055,.42,wood);
  course(k,front,8.85,.16,.39,wood);
  for(let i=0;i<25;i++)k.boxF(front,.12+i*.34,8.74,.11,.12,.13,.31,wood);
  for(const t of [.36,7.83]) {
    k.boxF(front,t,8.15,.22,.62,.12,.32,wood);
    k.boxF(front,t-.06,8.68,.34,.12,.11,.49,wood);
  }
  projectingBay(k);
  const sg=wall(k,[717.61,528.83],[730.52,528.83],[0,1],.11);
  panel(k,sg,2.19,5.70,9.02,3.23,brick,.026);
  k.boxF(sg,2.19,8.70,9.02,.18,.04,.21,wood);
  crossRoof(k,sg,6.30,12.35,8.94,14.48);
  const southGable={...sg,o:k.at(sg,0,0,.089)};
  sash(k,southGable,5.07,9.44,1.06,1.53);
  const stack={cx:724.10,cz:529.17,w:1.05,d:.86};
  k.box(stack,5.70,14.99,brick);
  k.box({...stack,w:1.18,d:.99},15,15.45,redStone,redStone);
  k.box({...stack,w:1.25,d:1.06},15.46,15.58,brick,brick);
  const sf=k.side(stack,'+z');
  for(const t of [.12,.44,.76]) k.boxF(sf,t,11.15,.12,3.68,.012,.105,'brick:#80473e,#996655');
}
function windowUnit(k:Kit,f:Frame,t:number,y:number) {
  k.boxF(f,t,y,.60,.39,.14,.46,'paint:#a8a599');
  panel(k,f,t+.064,y+.07,.47,.25,'paint:#696b64',.467);
  for(let i=0;i<4;i++)panel(k,f,t+.075,y+.092+.05*i,.45,.015,'paint:#a7a89b',.475);
}
function turret(k:Kit) {
  const poly:V2[]=[[717.36,525.64],[718.83,524.99],[720.75,525.67],[721.32,527.20],
    [720.93,528.73],[719.81,529.56],[718.48,529.54],[717.33,528.27]];
  const cx=719.24,cz=527.28;
  const expand=(n:number):V2[]=>poly.map(([x,z])=>[cx+(x-cx)*n,cz+(z-cz)*n]);
  k.prismOut(expand(1.071),.065,9.26,brick,undefined,[cx,cz]);
  k.prismOut(expand(1.096),5.30,5.49,redStone,undefined,[cx,cz]);
  k.prismOut(expand(1.103),9.17,9.34,wood,undefined,[cx,cz]);
  k.prismOut(expand(1.15),9.35,9.47,coping,undefined,[cx,cz]);
  const base=expand(1.15),f=k.edge(cx,cz,cx+1,cz,[0,1]);
  for(let i=0;i<base.length;i++) {
    const a=base[i],b=base[(i+1)%base.length];
    k.face([k.at(f,a[0]-cx,9.48,a[1]-cz),k.at(f,b[0]-cx,9.48,b[1]-cz),k.at(f,0,11.82,0)],slate);
  }
  const outer=expand(1.071);
  for(const [i,j] of [[7,0],[6,7],[5,6]]) {
    const a=outer[i],b=outer[j],dx=(a[0]+b[0])/2-cx,dz=(a[1]+b[1])/2-cz;
    const w=wall(k,a,b,[dx,dz],.022);
    const sw=Math.min(w.len-.28,1.02),t=(w.len-sw)/2;
    sash(k,w,t,2.15,sw,2.58);sash(k,w,t,6.04,sw,2.11,true);
    course(k,w,1.95,.17,.14,redStone);
    if(i===7)windowUnit(k,w,t+.11,7.67);
  }
}
function ranges(k:Kit){
  const north=wall(k,[717.67,515.45],[717.67,518.42],[-1,0],.25);
  trim(k,north,1.52,8.85);
  sash(k,north,.63,2.19,1.63,1.05);sash(k,north,.89,5.95,1.21,2.08);
  for(const y of [3.44,5.32,8.64])course(k,north,y,.14,.17,redStone);
  const passage=wall(k,[717.67,515.45],[722.74,515.46],[0,-1],.24);
  trim(k,passage,1.57,8.85);course(k,passage,8.64,.19,.17,wood);
  for(const [a,b] of [
    [[719.81,529.56],[719.82,534.09]],[[720.68,534.09],[720.68,536.62]]
  ] as [Point,Point][]) {
    const f=wall(k,a,b,[-1,0],.20);trim(k,f,1.48,5.56);
    for(const y of [1.86,4.96,5.40])course(k,f,y,.15,.17,redStone);
    if(f.len>3) {
      sash(k,f,.58,2.08,1.02,2.21);sash(k,f,2.31,2.08,1.02,2.21);
      windowUnit(k,f,2.63,3.93);
    }
  }
  const jog=wall(k,[719.82,534.09],[720.68,534.09],[0,1],.15);
  trim(k,jog,1.50,5.56);course(k,jog,5.39,.16,.17,redStone);
  const end=wall(k,[720.68,536.62],[728.94,536.62],[0,1],.19);
  trim(k,end,1.48,5.57);course(k,end,5.29,.27,.17,redStone);
  // Figure 28 shows a separate slender stack behind the low end of the range.
  const lowStack={cx:728.58,cz:536.08,w:.83,d:.72};
  k.box(lowStack,5.68,11.79,brick);
  k.box({...lowStack,w:.91,d:.81},9.03,9.25,redStone);
  k.box({...lowStack,w:.95,d:.86},11.80,12.08,brick,brick);
  k.box({...lowStack,w:1.04,d:.96},12.09,12.22,redStone,redStone);
  const top:V2[]=[[719.74,529.54],[728.88,529.54],[728.98,536.70],[720.59,536.70],[720.59,534.16],[719.74,534.16]];
  k.prismOut(top,5.58,5.68,coping,'paint:#74716d');
}
function frontGarden(k:Kit) {
  // The two grass panels flank the stone stair path shown in the leaf-off street view.
  for(const plot of [
    {cx:711.44,cz:516.87,w:9.25,d:2.72},
    {cx:711.49,cz:523.51,w:9.35,d:5.47},
    {cx:712.92,cz:528.02,w:12.21,d:3.46},
    {cx:713.26,cz:532.77,w:12.87,d:6.0}
  ])k.face(k.corners(plot,.083),'paint:#738455');
  for (const [a,b] of [[515.55,518.28],[520.76,536.29]]) {
    const f=wall(k,[706.75,a],[706.75,b],[-1,0],.01);
    for (const y of [.22,.68])k.boxF(f,0,y,f.len,.038,-.02,.025,'paint:#404744');
    const n=Math.ceil(f.len/.27);
    for(let j=0;j<=n;j++) {
      const t=j*f.len/n;
      k.boxF(f,t,.12,j%6===0?.053:.031,j%6===0?.77:.66,-.026,.028,'paint:#424845');
    }
  }
}
const model:BuildingModel={
 name:'Centre for Industrial Relations and Human Resources', overlay:true,
 // Each line follows one emitted surface. The header, glass, and attic have separate setbacks.
 facades:[
  {label:'Bailey House porch and west gable',a:[716.11, 518.42],b:[716.11, 526.47],photos:3},
  {label:'West stone sash group',a:[716.21, 518.42],b:[716.21, 526.47],photos:2},
  {label:'Projecting upper bay, west sash',a:[716.842, 521.08],b:[716.842, 523.57],photos:2},
  {label:'Recessed attic gable',a:[717.43, 518.12],b:[717.43, 526.62],photos:2},
  {label:'Polygonal bay, west facet',a:[717.12239, 528.33947],b:[717.15452, 525.52274],photos:2},
  {label:'Polygonal bay, southwest facet',a:[718.37267, 529.74879],b:[717.14102, 528.38862],photos:2},
  {label:'Low west annex, first range',a:[719.56, 529.56055],b:[719.57, 534.09055],photos:2},
  {label:'South passage cornice',a:[720.68, 536.98],b:[728.94, 536.98],photos:1},
  {label:'Northern front bay',a:[717.408, 515.45],b:[717.408, 518.42],photos:2},
  {label:'Polygonal bay, southern facet',a:[719.84939, 529.79387],b:[718.42496, 529.77245],photos:1},
  {label:'Low west annex, stepped end',a:[720.468, 534.09],b:[720.468, 536.62],photos:1},
 ],
 views:[
  {
    "cam": [
      675.843,
      1.658,
      538.47
    ],
    "look": [
      695.101,
      4.11,
      533.664
    ],
    "fov": 29.35,
    "imageSize": [
      900,
      653
    ],
    "label": "West frontage, Bob Krawczyk",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/8a9gRK5ttj.jpg"
  },
  {
    "cam": [
      703.989,
      1.8,
      537.301
    ],
    "look": [
      719.272,
      5.736,
      525.015
    ],
    "fov": 40.659,
    "imageSize": [
      637,
      850
    ],
    "label": "Southwest bay, SimonP 2009",
    "ref": "map-pipeline/reference/photos/centre-for-industrial-relations-and-human-resources/simonp-sw.jpg"
  },
  {
    "cam": [
      707.166,
      2.554,
      513.925
    ],
    "look": [
      726.94,
      5.036,
      512.237
    ],
    "fov": 97.132,
    "imageSize": [
      1060,
      616
    ],
    "label": "North passage and porch, City fig. 29 (2019)",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/te/bgrd/backgroundfile-156005.pdf#page=49"
  },
  {
    "cam": [
      700.178,
      1.684,
      539.411
    ],
    "look": [
      720.028,
      4.129,
      539.384
    ],
    "fov": 38.608,
    "imageSize": [
      558,
      746
    ],
    "label": "South passage, City fig. 28 (2020)",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/te/bgrd/backgroundfile-156005.pdf#page=48"
  }
],
 build(k){porch(k);historicCore(k);turret(k);ranges(k);frontGarden(k);}
};
export default model;
