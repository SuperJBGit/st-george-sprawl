import { Vector3 } from 'three';
import type { Kit, Frame, V2 } from '../kit/kit';
import { facadeInscription } from '../kit/facadeInscription';
import type { BuildingModel, View } from '../kit/models';

const brickWest='brick:#966951,#9b816f', brickEast='brick:#ac7963,#a78978';
const field='paint:#d4d4cc', cool='paint:#c4c7c7', trim='metal:#828887', joint='paint:#939594';
const dark='paint:#454a4d', glass='glass:#526268', spandrel='paint:#505b60', mullion='paint:#40494a';
const shop='glass:#556967', light='glass:#67777a', soffit='paint:#a9aba7';
const up=new Vector3(0,1,0),down=new Vector3(0,-1,0);

function face(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,key:string){
  if(b-a<.001 || h-y<.001)return;
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,h,d),k.at(f,a,h,d),key,f.n);
}
function shelf(k:Kit,f:Frame,a:number,b:number,y:number,d:number,e:number,key:string,top:boolean){
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,y,e),k.at(f,a,y,e),key,top?up:down);
}
function jamb(k:Kit,f:Frame,t:number,y:number,h:number,d:number,e:number,left:boolean,key:string){
  k.quad(k.at(f,t,y,d),k.at(f,t,h,d),k.at(f,t,h,e),k.at(f,t,y,e),key,left?f.u:f.u.clone().negate());
}
function sill(k:Kit,f:Frame,a:number,b:number,y:number,d:number){
  face(k,f,a,b,y-.065,y,d+.07,trim);
  shelf(k,f,a,b,y,d-.20,d+.07,trim,true);
}
function curtain(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,bays:number,retail=false){
  const step=(b-a)/bays;
  for(let i=0;i<bays;i++){
    const t=a+i*step;
    face(k,f,t,t+step,y,h,d,i%6===2?light:shop);
    face(k,f,t,t+.060,y,h,d+.08,mullion);
    jamb(k,f,t+.060,y,h,d,d+.08,false,mullion);
  }
  face(k,f,b-.056,b,y,h,d+.082,mullion);
  for(const j of [y+.055,retail?y+(h-y)*.65:(y+h)/2,h-.11])
    face(k,f,a,b,j,j+.062,d+.105,mullion);
}
function slotBand(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,material:string,centres:number[],width:number,levels:number,depth:number){
  let start=a;
  for(const c of centres){
    const l=Math.max(a,c-width/2),r=Math.min(b,c+width/2);
    if(r<=l||l<start)continue;
    face(k,f,start,l,y,h,d,material);
    face(k,f,l,r,y,y+.17,d,material);
    face(k,f,l,r,h-.13,h,d,material);
    const back=d-depth;
    jamb(k,f,l,y+.17,h-.13,back,d,true,dark);
    jamb(k,f,r,y+.17,h-.13,back,d,false,dark);
    shelf(k,f,l,r,h-.13,back,d,soffit,false);
    sill(k,f,l,r,y+.17,d);
    for(let n=0;n<levels;n++){
      const lo=y+.17+(h-y-.30)*n/levels,hi=y+.17+(h-y-.30)*(n+1)/levels;
      face(k,f,l,r,lo,hi,back,glass);
      face(k,f,l,r,lo,lo+(hi-lo)*.22,back+.023,spandrel);
      face(k,f,l,r,lo+(hi-lo)*.54,lo+(hi-lo)*.54+.055,back+.054,mullion);
    }
    start=r;
  }
  face(k,f,start,b,y,h,d,material);
}
function brickFace(k:Kit,f:Frame,tall:boolean){
  const height=tall?29.50:21.20,d=.60,material=tall?brickEast:brickWest;
  const start=tall?8.05:8.21,count=4;
  const centre=[.130,.352,.596,.848].map(n=>n*f.len);
  const cuts=tall?[start,15.29,22.46,height]:[start,13.84,height];
  for(let g=1;g<cuts.length;g++){
    const c=centre.map((n,j)=>n+((g+j)%3-1)*.34);
    slotBand(k,f,0,f.len,cuts[g-1],cuts[g],d,material,c,tall?.82:.90,tall?2:2,.23);
  }
  face(k,f,0,f.len,height,height+.10,d+.04,trim);
  shelf(k,f,0,f.len,height+.10,-.04,d+.04,trim,true);
  shelf(k,f,0,f.len,start,.12,d,soffit,false);
  curtain(k,f,0,f.len,.08,4.36,.17,tall?8:7,true);
  face(k,f,0,f.len,4.36,4.67,.48,tall?spandrel:material);
  curtain(k,f,0,f.len,4.67,start,.20,tall?9:7);
  for(const t of [0,f.len]){
    jamb(k,f,t,start,height,-.04,d,t===0,material);
    jamb(k,f,t,.09,start,-.03,.19,t===0,mullion);
  }
  // Fixed display panes and a separate shop doorway are both visible under
  // the brick fronts. Keep the tenant fit-out independent of the envelope.
  const door=tall?f.len*.64:f.len*.15;
  for(const t of [door,door+1.05,door+2.10])face(k,f,t,t+.065,.09,2.45,.29,mullion);
  face(k,f,door,door+2.16,2.45,2.53,.29,mullion);
  for(const t of [door+.92,door+1.22])k.boxF(f,t,.91,.038,.43,.32,.40,trim);
  if(!tall){
    // Four projecting brick piers continue down into the mezzanine windows.
    for(let i=0;i<count;i++){
      const t=i*f.len/count;
      face(k,f,t,t+1.03,4.68,start,.60,material);
      jamb(k,f,t,4.68,start,.21,.60,false,material);
      jamb(k,f,t+1.03,4.68,start,.21,.60,true,material);
    }
  }
}
const north=(k:Kit,x:number,xx:number,z:number)=>k.edge(xx,z,x,z,[0,-1]);
function vestibule(k:Kit){
  const projection=north(k,457.0,462.56,1454.47);
  for(const [lo,hi] of [[.09,4.38],[4.62,8.08],[8.35,11.86],[12.12,15.88]]){
    curtain(k,projection,0,projection.len,lo,hi,.21,4,lo<1);
    face(k,projection,0,projection.len,hi,hi+.23,.31,spandrel);
  }
  shelf(k,projection,0,projection.len,16.11,-.08,.31,trim,true);
  const entry=north(k,462.56,465.07,1457.19);
  curtain(k,entry,0,entry.len,.04,4.57,.20,2,true);
  for(const t of [.04,1.23,2.41])face(k,entry,t,t+.074,.04,2.63,.37,trim);
  face(k,entry,.04,2.49,2.62,2.71,.37,trim);
  for(const t of [1.05,1.42])k.boxF(entry,t,.89,.042,.52,.37,.47,trim);
  const sign=north(k,457.1,465.05,1454.38);
  // The west part of this fascia sits over the glazed block. The eastern part
  // bridges the recessed, two-leaf entrance with a visible soffit.
  face(k,sign,0,sign.len,3.59,4.12,.30,dark);
  shelf(k,sign,0,2.49,3.59,-2.55,.30,soffit,false);
  shelf(k,sign,0,2.49,4.12,-2.55,.30,'paint:#555856',true);
  jamb(k,sign,2.49,3.59,4.12,-2.55,.30,false,dark);
  jamb(k,sign,0,3.59,4.12,-2.55,.30,true,trim);
  facadeInscription(k,sign,'CAMPUSONE',sign.len*.47,3.65,.40,.32,'litSurface:#78c9df',.45,.032);
  const cheek=k.edge(462.55,1454.47,462.56,1457.19,[1,0]);
  curtain(k,cheek,0,cheek.len,.08,3.56,.13,2,true);
  const upper=north(k,462.56,465.07,1457.19);
  curtain(k,upper,0,upper.len,4.15,15.86,.16,2);
}
function podium(k:Kit){
  brickFace(k,north(k,444.26,456.96,1454.81),false);
  brickFace(k,north(k,465.06,477.86,1454.72),true);
  vestibule(k);
  for(const [x,z0,z1,h,sign,mat] of [
    [444.26,1454.81,1457.81,21.2,-1,brickWest],[444.22,1457.81,1471.38,29.5,-1,brickWest],
    [477.86,1454.72,1457.68,29.5,1,brickEast],[465.06,1454.74,1457.75,29.5,-1,brickEast],
    [456.96,1454.81,1457.78,21.2,1,brickWest],
  ] as [number,number,number,number,number,string][]){
    const f=k.edge(x,z0,x,z1,[sign,0]);
    face(k,f,0,f.len,8.04,h,.51,mat);
    for(const t of [0,f.len])jamb(k,f,t,8.04,h,-.04,.51,t===0,mat);
    curtain(k,f,0,f.len,.08,8.01,.17,Math.max(1,Math.round(f.len/2)));
    shelf(k,f,0,f.len,8.04,.15,.51,soffit,false);
    shelf(k,f,0,f.len,h+.04,-.03,.52,trim,true);
  }
  const eastReturn=north(k,477.88,483.91,1457.66);
  slotBand(k,eastReturn,0,eastReturn.len,8.2,29.5,.45,field,[1.0,3.72],.70,7,.19);
  curtain(k,eastReturn,0,eastReturn.len,.1,8.19,.18,4);
  // Pale upper end visible above the roof of the separate 243 College building.
  const eastEnd=k.edge(483.91,1457.66,483.92,1471.14,[1,0]);
  slotBand(k,eastEnd,0,eastEnd.len,20.78,29.50,.68,field,[2.2,5.7,9.3],.76,3,.17);
  const westReturn=north(k,444.22,450.24,1457.81);
  face(k,westReturn,0,westReturn.len,21.24,29.5,.38,brickWest);
}
type Point=V2;
type PanelRun={a:Point;b:Point;n:Point;base:number;top:number;centres:number[];dark?:boolean};
const runs:PanelRun[]=[
  {a:[450.24,1457.79],b:[459.91,1457.77],n:[0,-1],base:21.23,top:72.9,centres:[.13,.43,.78]},
  {a:[459.92,1459.74],b:[465.09,1459.72],n:[0,-1],base:16.15,top:72.9,centres:[],dark:true},
  {a:[465.08,1457.75],b:[477.88,1457.68],n:[0,-1],base:29.52,top:72.9,centres:[.11,.35,.62,.88]},
  {a:[449.08,1461.95],b:[449.11,1467.18],n:[-1,0],base:29.53,top:72.9,centres:[.19,.67]},
  {a:[450.24,1457.79],b:[450.26,1461.94],n:[-1,0],base:29.53,top:72.9,centres:[.52]},
  {a:[450.29,1467.18],b:[450.31,1471.07],n:[-1,0],base:29.53,top:72.9,centres:[],dark:true},
  {a:[454.22,1471.35],b:[454.33,1495.39],n:[-1,0],base:10.66,top:77.9,centres:[.085,.211,.344,.485,.621,.765,.897]},
  {a:[446.53,1499.73],b:[446.58,1506.29],n:[-1,0],base:21.25,top:72.9,centres:[.28,.74]},
  {a:[454.33,1495.39],b:[454.35,1499.71],n:[-1,0],base:10.65,top:72.9,centres:[],dark:true},
  {a:[477.88,1457.68],b:[477.92,1471.16],n:[1,0],base:29.53,top:72.9,centres:[.68,.87]},
  {a:[474.09,1471.17],b:[474.23,1494.69],n:[1,0],base:10.65,top:77.9,centres:[.075,.195,.341,.488,.607,.735,.875]},
  {a:[484.06,1494.66],b:[484.26,1502.79],n:[1,0],base:21.25,top:72.9,centres:[.16,.57]},
  {a:[462.62,1467.64],b:[470.32,1467.61],n:[0,-1],base:72.95,top:77.9,centres:[.18,.51,.84]},
  {a:[459.91,1457.77],b:[459.92,1459.74],n:[1,0],base:16.15,top:72.9,centres:[],dark:true},
  {a:[465.08,1457.75],b:[465.09,1459.72],n:[-1,0],base:16.15,top:72.9,centres:[],dark:true},
  {a:[449.11,1467.18],b:[450.29,1467.18],n:[0,1],base:29.54,top:72.9,centres:[]},
  {a:[449.08,1461.95],b:[450.26,1461.94],n:[0,-1],base:29.54,top:72.9,centres:[]},
  {a:[446.53,1499.73],b:[454.35,1499.71],n:[0,-1],base:21.25,top:72.9,centres:[],dark:true},
  {a:[474.23,1494.69],b:[484.06,1494.66],n:[0,-1],base:21.25,top:72.9,centres:[],dark:true},
  {a:[450.31,1471.07],b:[454.22,1471.06],n:[0,1],base:29.54,top:72.9,centres:[],dark:true},
  {a:[474.09,1471.17],b:[477.92,1471.16],n:[0,1],base:29.54,top:72.9,centres:[],dark:true},

];
function tower(k:Kit){
  for(const [idx,r] of runs.entries()){
    const f=k.edge(...r.a,...r.b,r.n),height=r.top-r.base;
    if(r.dark){
      const rows=Math.round(height/2.93);
      for(let i=0;i<rows;i++){
        const lo=r.base+i*height/rows,hi=r.base+(i+1)*height/rows;
        curtain(k,f,0,f.len,lo,hi-.27,.59,Math.max(2,Math.round(f.len/1.32)));
        face(k,f,0,f.len,hi-.27,hi,.69,dark);
      }
    }else{
      const floors=Math.round(height/2.93);
      // Sets of two or three storeys share a slot. Offset the next set at
      // the head joints, as seen obliquely through the east and west shoulders.
      for(let floor=0,group=0;floor<floors;group++){
        const count=Math.min(floors-floor,[2,3,2,2][(group+idx)%4]);
        const lo=r.base+height*floor/floors,hi=r.base+height*(floor+count)/floors;
        const centres=r.centres.map((t,j)=>t*f.len+.31*([0,1,-1,1,0,-1][(group+2*j+idx)%6]));
        slotBand(k,f,0,f.len,lo,hi,.70,idx===8?cool:field,centres,.69,count,.17);
        for(let level=0;level<count;level++){
          const y=lo+(hi-lo)*level/count+.020;
          face(k,f,0,f.len,y,y+.021,.705,joint);
        }
        floor+=count;
      }
    }
    for(const t of [0,f.len])jamb(k,f,t,r.base,r.top,-.035,r.dark?.69:.70,t===0,r.dark?dark:cool);
    face(k,f,0,f.len,r.top,r.top+.085,.73,joint);
    shelf(k,f,0,f.len,r.top+.085,-.02,.73,trim,true);
  }
}

const views:View[]=[
  {"label": "Knightstone, occupied College shops and residence entrance", "ref": "https://www.k-cap.com/wp-content/uploads/2018/09/CampusOne-Exterior-Cut2.jpg", "imageSize": [1712, 1080], "cam": [430, 16.2, 1418], "look": [462.8, 13.4, 1455], "fov": 70},
  {"label": "Knightstone, street glazing and stepped brick blocks", "ref": "https://www.k-cap.com/wp-content/uploads/2018/04/CampusOneExterior-1024x646.png", "imageSize": [1024, 646], "cam": [438, 14, 1412], "look": [462, 10.3, 1455], "fov": 58},
  {"label": "M. R. Victor, winter east approach beside 243 College", "ref": "https://cdn.skyrisecities.com/forum/attachments/tane_-8804-jpg.131980/", "imageSize": [1280, 681], "cam": [533, 1.7, 1439], "look": [481.6, 17.8, 1459.5], "fov": 42},
  {"label": "M. R. Victor, podium and north tower from the northeast", "ref": "https://cdn.skyrisecities.com/forum/attachments/tane_-8806-jpg.131982/", "imageSize": [1280, 853], "cam": [499.8, 1.75, 1435], "look": [469, 28, 1458.4], "fov": 70},
  {"label": "M. R. Victor, upper east wall above neighbouring roof", "ref": "https://cdn.skyrisecities.com/forum/attachments/tane_-8805-jpg.131981/", "imageSize": [1279, 764], "cam": [527, 2, 1438], "look": [474.1, 43, 1478], "fov": 31},
  {"label": "Miscreant, west tower from the Spadina approach", "ref": "https://cdn.skyrisecities.com/forum/attachments/dsc00113-jpg.136439/", "imageSize": [450, 600], "cam": [369, 1.7, 1437], "look": [463, 39, 1481], "fov": 54},
  {"label": "Miscreant, closer west wall and shoulders", "ref": "https://cdn.skyrisecities.com/forum/attachments/dsc00114-jpg.136440/", "imageSize": [450, 600], "cam": [382.5, 1.7, 1453], "look": [459, 36, 1484], "fov": 45},
];
export default {
  name: 'CampusOne', overlay:true, views,
  facades: [
    {"label": "College shops, stepped brick podium and recessed residence entrance", "a": [444.26, 1454.81], "b": [456.96, 1454.81], "photos": 2},
    {"label": "College shops, stepped brick podium and recessed residence entrance", "a": [457, 1454.47], "b": [462.56, 1454.47], "photos": 2},
    {"label": "College shops, stepped brick podium and recessed residence entrance", "a": [462.56, 1457.19], "b": [465.07, 1457.19], "photos": 2},
    {"label": "College shops, stepped brick podium and recessed residence entrance", "a": [465.06, 1454.72], "b": [477.86, 1454.72], "photos": 2},
    {"label": "College shops, stepped brick podium and recessed residence entrance", "a": [477.88, 1457.66], "b": [483.91, 1457.66], "photos": 2},
    {"label": "North tower shoulders and inset glass slot", "a": [450.24, 1457.79], "b": [459.91, 1457.77], "photos": 2},
    {"label": "North tower shoulders and inset glass slot", "a": [459.92, 1459.74], "b": [465.09, 1459.72], "photos": 2},
    {"label": "North tower shoulders and inset glass slot", "a": [465.08, 1457.75], "b": [477.88, 1457.68], "photos": 2},
    {"label": "North tower shoulders and inset glass slot", "a": [462.62, 1467.64], "b": [470.32, 1467.61], "photos": 2},
    {"label": "East tower panel field and College return", "a": [477.88, 1457.68], "b": [477.92, 1471.16], "photos": 2},
    {"label": "East tower panel field and College return", "a": [474.09, 1471.17], "b": [474.23, 1494.69], "photos": 2},
    {"label": "East tower panel field and College return", "a": [484.06, 1494.66], "b": [484.26, 1502.79], "photos": 2},
    {"label": "West tower and darker shoulder returns", "a": [449.08, 1461.95], "b": [449.11, 1467.18], "photos": 2},
    {"label": "West tower and darker shoulder returns", "a": [450.24, 1457.79], "b": [450.26, 1461.94], "photos": 2},
    {"label": "West tower and darker shoulder returns", "a": [454.22, 1471.35], "b": [454.33, 1495.39], "photos": 2},
    {"label": "West tower and darker shoulder returns", "a": [446.53, 1499.73], "b": [446.58, 1506.29], "photos": 2},
    {"label": "East tower panel field and College return", "a": [483.91, 1457.66], "b": [483.92, 1471.14], "photos": 2},
  ],
  build(k){podium(k);tower(k);}
} satisfies BuildingModel;
