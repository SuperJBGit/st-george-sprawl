import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { facadeInscription } from '../kit/facadeInscription';

const ne: V2 = [921.81,1500.69], se: V2 = [922.44,1524.58], sw: V2 = [914.26,1524.76];
const workshopWest: V2 = [883.80,1518.85], workshopEast: V2 = [914.26,1518.73];
const brick = 'brick:#99594c,#ab8573', laneBrick = 'brick:#824d4a,#99776c';
const cutStone = 'concrete:#a99d85', metal = 'paint:#aaa79c', dark = 'paint:#393735';
const glass = 'paint:#48545a';
type Opening = [number,number,number,number];

function rectangle(k:Kit,f:Frame,[t,y,w,h]:Opening,d:number) {
  return [[t,y],[t+w,y],[t+w,y+h],[t,y+h]].map(([x,v])=>k.at(f,x,v,d));
}
function panel(k:Kit,f:Frame,r:Opening,d:number,mat:string,holes:Opening[]=[]) {
  k.face(rectangle(k,f,r,d),mat,f.n,holes.map(h=>rectangle(k,f,h,d)));
}
function atDepth(k:Kit,f:Frame,d:number):Frame { return {...f,o:k.at(f,0,0,d)}; }

function factoryWindow(k:Kit,f:Frame,t:number,y:number,w:number,h:number,lights:number,blind=false) {
  k.window(f,t,y,w,h,{surround:cutStone,sw:.09,proj:.13,frame:metal,panes:[lights,1],
    glass:blind?'paint:#aaaba1':glass,sill:cutStone});
  panel(k,f,[t+.02,y+.47,w-.04,.056],.118,metal);
  if(w>3) for(let i=1;i<lights*2;i+=2) {
    panel(k,f,[t+w*i/(lights*2)-.024,y+.012,.048,.45],.095,metal);
  }
}
function pocket(k:Kit,f:Frame,r:Opening,face:number,door:boolean) {
  const [t,y,w,h]=r,back=.205;
  const rear=rectangle(k,f,r,back),rim=rectangle(k,f,r,face);
  for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(rear[i],rear[j],rim[j],rim[i],i===2?dark:cutStone);}
  panel(k,f,r,back,door?'paint:#45433b':'paint:#3f3f35');
  if(door) {
    const dw=Math.min(1.16,w-.25),x=t+(w-dw)*.5;
    panel(k,f,[x,y+.10,dw,2.15],back+.015,'paint:#79786f');
    panel(k,f,[x+.065,y+.23,dw-.13,1.91],back+.035,'glass:#374646');
    panel(k,f,[x+.08,y+.81,dw-.16,.08],back+.052,metal);
    k.boxF(f,t+.10,y+.02,w-.20,.091,back+.065,face-.025,cutStone);
  } else if (w>3) {
    const tone=['paint:#76745c','paint:#666952','paint:#707365'];
    for(let i=0;i<3;i++)panel(k,f,[t+w*i/3+.055,y+.06,w/3-.11,h-.12],back+.032,tone[i]);
    for(let i=1;i<3;i++)panel(k,f,[t+w*i/3-.055,y+.03,.11,h-.06],back+.064,dark);
  }
}
function street(k:Kit,f:Frame) {
  const face=.38;
  const northShop:Opening=[2.43,.44,5.69,3.00];
  const storefront:Opening=[11.78,.46,5.46,2.89];
  const middleDoor:Opening=[9.62,.13,1.76,3.19],southDoor:Opening=[18.74,.14,2.43,3.21];
  const openings=[northShop,storefront,middleDoor,southDoor];
  panel(k,f,[0,.06,f.len,19.18],face,brick,openings);
  for(const r of [northShop,storefront])pocket(k,f,r,face,false);
  for(const r of [middleDoor,southDoor])pocket(k,f,r,face,true);
  for(const [a,b] of [[2.38,8.17],[9.55,17.31]]) {
    k.boxF(f,a,3.46,b-a,.36,face+.009,face+.09,'paint:#3e3b39');
  }
  panel(k,f,[18.63,3.42,2.66,.39],face+.025,cutStone);
  for(const r of [northShop,storefront])panel(k,f,[r[0],.08,r[2],.34],face+.015,cutStone);
  const upper=atDepth(k,f,face);
  // The floor above the storefront has three punched bays in the north
  // group and four in the middle. The three floors above use ribbons instead.
  for(const [a,w,n] of [[2.64,5.47,3],[9.61,7.50,4],[18.63,1.80,1]]) {
    const bay=w/n;
    for(let j=0;j<n;j++)factoryWindow(k,upper,a+j*bay+.10,5.16,bay-.20,1.78,1);
  }
  for(const y of [8.47,12.03,15.66]) {
    factoryWindow(k,upper,2.67,y,5.66,2.07,3);
    factoryWindow(k,upper,9.67,y,7.41,2.07,4);
    factoryWindow(k,upper,18.66,y,1.52,1.98,1);
  }
  for(const [t,y] of [[4.12,15.72],[11.10,15.72],[15.53,8.54]]) {
    k.boxF(upper,t,y+.02,.62,.42,.15,.48,'metal:#807e72');
    for(let j=0;j<3;j++)panel(k,upper,[t+.07,y+.09+j*.09,.48,.035],.496,'paint:#4e514b');
  }
  // A painted corner guard and two low posts are visible in the snow
  // and leaf-off photographs. Both cars mask the shop threshold.
  const yellow='paint:#cda337';
  k.boxF(f,.25,.13,.26,3.76,face+.02,face+.14,yellow);
  for(const station of [2.35,3.35]) {
    const loc=k.at(f,station,0,.86);
    k.ngon(loc.x,loc.z,.068,.035,1.05,yellow,8,yellow);
  }
  k.boxF(f,-.015,19.25,f.len+.03,.16,.08,face+.10,dark);
}
function signedLane(k:Kit,f:Frame) {
  const face=.30;
  panel(k,f,[0,3.76,13.42,15.46],face,laneBrick);
  panel(k,f,[0,.065,3.12,3.68],face,laneBrick,[[.49,.135,2.27,3.38]]);
  pocket(k,f,[.49,.135,2.27,3.38],face,false);
  const wash=atDepth(k,f,face);
  panel(k,wash,[.12,5.90,5.89,13.21],.026,'brick:#c2a8a1,#937c75');
  // Faded sign recorded by Toronto Journey and Kraler. The letterforms, broken
  // ring and patches are independently drawn in wall coordinates.
  const ink='paint:#685957';
  for(let j=0;j<34;j++) {
    if([4,9,21,27].includes(j))continue;
    const a=j*2*Math.PI/34,b=(j+1)*2*Math.PI/34;
    const point=(r:number,q:number)=>k.at(wash,3.04+r*Math.cos(q),16.37+r*Math.sin(q),.046);
    k.quad(point(1.53,a),point(1.53,b),point(1.40,b),point(1.40,a),ink,wash.n);
  }
  facadeInscription(k,wash,'IB',3.03,15.69,1.39,.071,ink,.93,.093);
  facadeInscription(k,wash,'INGRAM',3.02,13.75,.82,.065,ink,.86,.065);
  facadeInscription(k,wash,'BELL',3.00,12.60,.83,.062,ink,.89,.069);
  // The farther upper bay clears Communications House only in the 2022 view.
  for(const y of [5.51,9.06,12.60,16.13]) {
    k.window(wash,6.61,y,1.38,1.68,{shape:'segmental',surround:laneBrick,sw:.115,
      proj:.155,glass,frame:metal,panes:[1,1],sill:cutStone});
    panel(k,wash,[6.66,y+.41,1.28,.068],.112,metal);
  }
  k.window(wash,11.27,16.13,1.37,1.68,{shape:'segmental',surround:laneBrick,sw:.115,
    proj:.155,glass,frame:metal,sill:cutStone});
  k.boxF(f,0,19.25,13.45,.16,.08,.39,dark);
}
function workshop(k:Kit,f:Frame) {
  // The main street block cuts off the open 2009 sightline at about 21.5 m.
  const end=21.50,fac=atDepth(k,f,.27),concrete='concrete:#a59a86';
  panel(k,fac,[0,.06,end,18.48],0,'brick:#967464,#b29c85');
  const centres=[1.51,5.12,9.28,13.52,18.05];
  const widths=[2.48,3.58,3.72,3.84,4.14];
  for(const t of [.04,3.05,7.05,11.37,15.62,20.32])panel(k,fac,[t,.12,.43,18.37],.055,concrete);
  for(const y of [3.58,7.35,11.04,14.70,18.27])panel(k,fac,[0,y,end,.29],.081,concrete);
  for(const [i,c] of centres.entries()) {
    const w=widths[i];
    for(const [y,h] of [[5.12,1.92],[9.01,1.89],[12.96,1.39],[16.66,1.27]]) {
      factoryWindow(k,fac,c-w/2,y,w,h,w<3?2:3,y===9.01);
    }
    if(i!==3)factoryWindow(k,fac,c-w/2+.14,2.00,w-.28,1.13,w<3?2:3);
  }
  k.boxF(f,0,18.56,end,.15,-.09,.40,dark);
}
const model:BuildingModel={
  name:'256 McCaul St',overlay:true,
  facades:[
    {label:'McCaul street wall and two entrances',a:ne,b:se,photos:4},
    {label:'South cheek of street block',a:se,b:sw,photos:1},
    {label:'Workshop south wall, visible bays',a:workshopWest,b:[905.30,1518.77],photos:1},
    {label:'Northern painted sign and upper openings',a:ne,b:[908.39,1500.79],photos:3}
  ],
  views:[
  {
    "cam": [
      937.781,
      1.572,
      1490.879
    ],
    "look": [
      923.918,
      7.724,
      1503.916
    ],
    "fov": 48.615,
    "imageSize": [
      555,
      740
    ],
    "label": "Northeast corner, Toronto Journey 2019",
    "ref": "https://www.torontojourney416.com/wp-content/uploads/2025/06/ingram-bell-ghost-sign-2019-768x1024.jpg"
  },
  {
    "cam": [
      939.987,
      1.739,
      1547.158
    ],
    "look": [
      927.321,
      6.676,
      1532.488
    ],
    "fov": 50.078,
    "imageSize": [
      800,
      600
    ],
    "label": "Southeast workshop, SimonP 2009",
    "ref": "map-pipeline/reference/photos/256-mccaul-st/simonp-south-2009.jpg"
  },
  {
    "cam": [
      938.579,
      1.655,
      1499.094
    ],
    "look": [
      923.045,
      8.275,
      1509.812
    ],
    "fov": 74.957,
    "imageSize": [
      800,
      533
    ],
    "label": "McCaul snow frontage, Muskan Sethi 2018",
    "ref": "https://exhibits.library.utoronto.ca/files/fullsize/a6f5487ee5e798eef90e9a648df8d2cc.jpg"
  },
  {
    "cam": [
      937.398,
      1.677,
      1465.173
    ],
    "look": [
      928.449,
      5.579,
      1482.628
    ],
    "fov": 41.673,
    "imageSize": [
      800,
      600
    ],
    "label": "Ghost sign above Communications House, Toronto Journey 2022",
    "ref": "https://www.torontojourney416.com/wp-content/uploads/2025/06/ingram-bell-ghost-sign-2022-1024x768.jpg"
  }
],
  build(k){
    const east=k.edge(...ne,...se,[1,0]),north=k.edge(...ne,886.54,1500.94,[0,-1]);
    const south=k.edge(...se,...sw,[0,1]),inner=k.edge(...workshopWest,...workshopEast,[0,1]);
    street(k,east);signedLane(k,north);workshop(k,inner);
    panel(k,south,[0,.055,south.len,19.17],.26,brick);
    panel(k,south,[.07,.081,south.len-.14,.43],.279,cutStone);
    k.boxF(south,0,19.244,south.len,.148,.095,.345,dark);
    k.boxF(south,4.61,.65,.092,6.27,.27,.416,'metal:#786b5c');
    // Shorter brick return in front of the workshop, SimonP southeast view.
    const jog=k.edge(914.23,1523.96,912.01,1524.02,[0,1]);
    panel(k,jog,[0,.08,jog.len,15.64],.255,brick);
    for(const y of [3.56,7.33,11.02,14.69])panel(k,jog,[0,y,jog.len,.26],.273,cutStone);
    // Cap the photographed street block above the lower City extrusion.
    const slab:V2[]=[[921.66,1500.90],[922.17,1524.24],[914.55,1524.38],[914.07,1501.02]];
    k.prism(slab,15.76,19.18,brick,'stucco:#716f6a');
    const turret={cx:915.94,cz:1522.48,w:3.11,d:3.67,rot:-.020};
    k.box(turret,19.19,21.98,brick,'paint:#737473');
    k.box(turret,22.0,22.12,dark,'paint:#716d66');
    for(const [f,g] of [[east,north],[east,south]]) {
      const atEnd=g===south;
      const a=k.at(f,atEnd?f.len:0,.05,.38),b=k.at(g,0,.05,atEnd?.26:.30);
      const edge=k.edge(a.x,a.z,b.x,b.z,[1,atEnd?1:-1]);
      panel(k,edge,[0,.055,edge.len,19.18],0,brick);
      panel(k,edge,[0,19.25,edge.len,.145],.015,dark);
    }
  }
};
export default model;
