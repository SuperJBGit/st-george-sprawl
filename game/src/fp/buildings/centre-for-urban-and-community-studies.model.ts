import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Kit,Frame,V2} from '../kit/kit';
import {cornerShop} from '../urbanStudiesEntry';

const brick='brick:#967c58', pier='brick:#846d4f', cap='paint:#bdac90';
const sash='metal:#777976', sill='concrete:#b6ada0', glass='glass:#657372';
const cream='paint:#d4c8a6', tile='concrete:#8a8680', dark='metal:#413f3a';
const up=new Vector3(0,1,0);
type Light={at:number;bottom:number;width:number;height:number;shop?:boolean;door?:boolean};

function rectangle(k:Kit,f:Frame,o:Light,d:number){
  const x=o.at-o.width/2, y=o.bottom;
  return [k.at(f,x,y,d),k.at(f,x+o.width,y,d),k.at(f,x+o.width,y+o.height,d),k.at(f,x,y+o.height,d)];
}
function drawWall(k:Kit,f:Frame,low:number,high:number,lights:Light[],material:string){
  const outline=[k.at(f,0,low),k.at(f,f.len,low),k.at(f,f.len,high),k.at(f,0,high)];
  k.face(outline,material,f.n,lights.map(o=>rectangle(k,f,o,0)));
  for(const o of lights){
    const x=o.at-o.width/2,y=o.bottom,w=o.width,h=o.height;
    const depth=o.shop?(o.door?.22:.11):.205;
    const mouth=rectangle(k,f,o,0),back=rectangle(k,f,o,-depth);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      const normal=[up,f.u.clone().negate(),up.clone().negate(),f.u][i];
      k.quad(mouth[i],mouth[j],back[j],back[i],i===0?sill:material,normal);
    }
    k.face(back,o.shop?'paint:#424a48':glass,f.n);
    // Roller shades sit inside the upper sash, behind the metal frame. Some panes
    // remain open to the sky, as in both dated street photographs.
    if(!o.shop){
      const variation=(Math.round(o.at*7)+Math.round(y*3))%6;
      if(variation!==1){
        const drop=[.61,.0,.48,.22,.57,.36][variation]*h;
        const pane={...o,width:w-.074,bottom:y+h-drop-.035,height:drop};
        k.face(rectangle(k,f,pane,-depth+.011),variation%2?'paint:#a6a397':'paint:#b5afa1',f.n);
      }
      if(y>9)k.boxF(f,o.at-.093,y+h+.025,.186,.25,.011,.084,cap);
    }
    const frame=o.shop?'paint:#8e9289':sash,at=-depth+.018;
    for(const u of [x,x+w-.035])k.boxF(f,u,y+.012,.035,h-.024,at,at+.044,frame);
    for(const v of [y+.012,y+h-.052])k.boxF(f,x+.04,v,w-.08,.039,at,at+.044,frame);
    if(o.shop){
      if(o.width>1.5)k.boxF(f,x+.04,y+h*.77,w-.08,.054,at+.087,at+.11,frame);
      const n=o.door?2:Math.max(1,Math.round(w/.95));
      for(let j=1;j<n;j++)k.boxF(f,x+w*j/n-.026,y+.056,.052,h-.112,at+.05,at+.083,frame);
      if(o.door)k.boxF(f,o.at-.105,y+.91,.042,.37,at+.116,at+.176,sill);
    }else{
      k.boxF(f,x+.04,y+h*.31,w-.08,.052,at+.047,at+.072,sash);
      k.boxF(f,o.at-.015,y+.06,.03,h*.31-.086,at+.076,at+.095,sash);
      k.boxF(f,x-.035,y-.075,w+.07,.074,-.025,.13,sill);
    }
  }
}
function band(k:Kit,f:Frame,start:number,end:number,y:number,h:number,out:number,mat:string){
  k.boxF(f,start,y,end-start,h,.008,out,mat);
}
function offices(k:Kit,f:Frame,centres:number[],breaks:number[],width:number,sills:number[],height:number){
  const holes=centres.flatMap(at=>sills.map(bottom=>({at,bottom,width,height})));
  drawWall(k,f,3.765,13.21,holes,brick);
  for(const [i,t] of breaks.entries()){
    const l=Math.max(.004,t-.185),right=Math.min(f.len-.004,t+.185),wid=right-l;
    k.boxF(f,l,4.06,wid,9.12,.009,.118,pier);
    k.boxF(f,l-.012,12.82,wid+.024,.56,.129,.195,cap);
    for(let j=0;j<3;j++)k.boxF(f,l+wid*(j+.5)/3-.018,12.91,.036,.40,.201,.219,sill);
    if(i<breaks.length-1){
      band(k,f,t+.20,breaks[i+1]-.20,13.078,.135,.071,cap);
    }
  }
  band(k,f,.012,f.len-.012,3.771,.072,.15,sill);
}
function shop(k:Kit,f:Frame,holes:Light[],base:string,retail:boolean){
  drawWall(k,f,0,3.765,holes,base);
  if(retail){
    band(k,f,.003,f.len-.003,2.86,.91,.24,cream);
    for(const [y,h,m] of [[3.58,.14,'paint:#427d66'],[3.36,.11,'paint:#bd7451'],[3.15,.115,'paint:#9e5347']] as const)
      band(k,f,.005,f.len-.005,y,h,.249,m);
  }else{
    band(k,f,.006,f.len-.006,2.84,.72,.15,'metal:#745951');
    band(k,f,.006,f.len-.006,3.59,.09,.19,cap);
  }
  for(const [a,b] of basePanels(f.len,holes))if(b-a>.024)band(k,f,a,b,.045,.48,.054,tile);
}
function basePanels(len:number,holes:Light[]){
  let last=.015;const runs:number[][]=[];
  for(const h of holes.filter(h=>h.bottom<.54).sort((a,b)=>a.at-b.at)){
    runs.push([last,h.at-h.width/2-.02]);last=h.at+h.width/2+.02;
  }
  runs.push([last,len-.015]);return runs;
}
function segment(k:Kit,f:Frame,start:number,end:number){
  const a=k.at(f,start,0),b=k.at(f,end,0);return k.edge(a.x,a.z,b.x,b.z,[f.n.x,f.n.z]);
}
const shopWindow=(at:number,width:number,bottom=.63,height=1.61):Light=>({at,width,bottom,height,shop:true});
const shopDoor=(at:number,width:number):Light=>({at,width,bottom:.055,height:2.45,shop:true,door:true});

function streetBlock(k:Kit,ring:V2[]){
  const shell=ring.map(([x,z])=>new Vector3(x,13.205,z));
  k.face(shell,'paint:#555351',up);
  for(let i=1;i<8;i++){
    const f=k.edge(...ring[i],...ring[i+1]);drawWall(k,f,0,13.21,[],brick);
  }
  const west=k.edge(...ring[0],...ring[1]),south=k.edge(...ring[8],...ring[0]);
  // Photo-rectified west façade has double end groups and six triplets.
  const westPixels=[46,93,149,189,228,280,322,362,421,459,501,555,594,636,694,733,772,829,870,908,962,1007];
  const westCentres=westPixels.map(x=>(1-x/1050)*west.len);
  const westBreaks=[0,130,263,400,535,670,809,946,1050].map(x=>x*west.len/1050).reverse().map(x=>west.len-x);
  offices(k,west,westCentres,westBreaks,.805,[4.05,7.095,10.13],1.99);
  const first=1.866,pitch=5.047,width=1.007,level=3.929;
  const southCentres=Array.from({length:6},(_,i)=>[0,1,2].map(j=>first+i*pitch+j*1.30)).flat();
  offices(k,south,southCentres,[0,1,2,3,4,5,6].map(i=>i*south.len/6),width,[level,level+3.03,level+6.07],1.937);
  const wx=cornerShop.west,sz=cornerShop.south;
  const wFront=segment(k,west,wx,18.45);
  shop(k,wFront,[shopWindow(1.87,3.12),shopWindow(6.03,3.31),shopDoor(10.45,.91),shopWindow(12.36,1.39)],cream,true);
  const wEnd=segment(k,west,18.45,west.len);
  shop(k,wEnd,[shopDoor(1.27,1.22),shopWindow(3.52,2.65,.36,2.04),shopDoor(5.86,1.08),shopWindow(8.40,3.23,.31,2.05),shopDoor(11.24,1.34),shopWindow(13.54,1.60,.37,2.02)],'brick:#806d5e',false);
  const sEnd=segment(k,south,0,15.25);
  shop(k,sEnd,[shopDoor(1.09,1.05),shopWindow(3.16,2.58,.40,2.03),shopWindow(7.12,3.90,.40,2.03),shopDoor(11.18,1.85),shopWindow(13.77,2.07,.49,1.94)],'paint:#aea38a',false);
  // The coffee entry has its own narrow red header above the glazed opening.
  band(k,sEnd,10.03,12.53,3.05,.19,.179,'paint:#99483a');
  // Three shallow fabric awnings are visible east of the coffee entrance in 2018 and 2023.
  for(const [t,w] of [[1.81,2.72],[4.72,2.71],[7.62,2.10]]){
    const top=3.26,lip=2.78;const cloth='paint:#9c514d';
    k.quad(k.at(sEnd,t,top,.18),k.at(sEnd,t+w,top,.18),k.at(sEnd,t+w,lip,.84),k.at(sEnd,t,lip,.84),cloth,up);
    k.boxF(sEnd,t,lip-.13,w,.13,.805,.845,cloth);
  }
  const sFront=segment(k,south,15.25,south.len-sz);
  shop(k,sFront,[shopWindow(2.21,3.57),shopWindow(6.65,3.46),shopWindow(10.78,3.18)],cream,true);
  const wa=k.at(west,wx,0),sb=k.at(south,south.len-sz,0);
  const setback=k.edge(sb.x,sb.z,wa.x,wa.z,[-1,1]);
  drawWall(k,setback,0,2.90,[shopWindow(setback.len*.21,setback.len*.33,.22,2.27),shopDoor(setback.len*.67,setback.len*.50)],cream);
  for(const face of [segment(k,west,0,wx),segment(k,south,south.len-sz,south.len)]){
    shopFascia(k,face);
  }
  k.face([wa,sb,k.at(west,0,0)].map(p=>new Vector3(p.x,2.875,p.z)),cream,up.clone().negate());
  k.box({cx:406.77,cz:1423.26,w:.235,d:.235},.017,2.87,'concrete:#c4bdae');
}
function shopFascia(k:Kit,f:Frame){
  k.boxF(f,.001,2.88,f.len-.002,.885,-.17,.24,cream);
  k.boxF(f,.001,2.852,f.len-.002,.026,-.17,.246,dark);
  for(const [y,h,m] of [[3.58,.14,'paint:#427d66'],[3.36,.11,'paint:#bd7451'],[3.15,.115,'paint:#9e5347']] as const)
    band(k,f,.004,f.len-.004,y,h,.249,m);
}

const model:BuildingModel={name:"Centre for Urban and Community Studies",
  facades:[
  {
    "label": "Spadina shopfronts and triplet sash bays",
    "a": [
      406.52,
      1423.52
    ],
    "b": [
      406.76,
      1390.2
    ],
    "photos": 3
  },
  {
    "label": "College coffee entry and six triplet bays",
    "a": [
      437.67,
      1423.81
    ],
    "b": [
      406.52,
      1423.52
    ],
    "photos": 4
  },
  {
    "label": "Southwest recessed retail threshold",
    "a": [
      406.52,
      1423.52
    ],
    "b": [
      408.85,
      1423.54
    ],
    "photos": 3
  }
],
  views:[
  {
    "cam": [
      378.10544,
      1.65,
      1444.55709
    ],
    "look": [
      393.27396,
      5.59025,
      1432.13169
    ],
    "fov": 52.36235,
    "label": "Wynne | southwest corner and both street fronts",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/21fbeaab.jpg",
    "imageSize": [
      900,
      598
    ]
  },
  {
    "cam": [
      436.14509,
      1.65,
      1450.79432
    ],
    "look": [
      430.84641,
      4.50873,
      1431.72205
    ],
    "fov": 75.83089,
    "label": "Geo Swan | College storefront panorama",
    "ref": "https://upload.wikimedia.org/wikipedia/commons/e/e9/NE_corner_of_Spadina_and_College_-abcdefg.png",
    "imageSize": [
      1500,
      543
    ]
  },
  {
    "cam": [
      406.30845,
      1.65,
      1440.01384
    ],
    "look": [
      425.89838,
      1.92586,
      1435.99411
    ],
    "fov": 84.50343,
    "label": "Canmenwalker | College eastbound and coffee doors",
    "ref": "https://upload.wikimedia.org/wikipedia/commons/c/c2/College_St_near_Spadina_Ave_2023.jpg",
    "imageSize": [
      1467,
      1100
    ]
  },
  {
    "cam": [
      381.49371,
      1.65,
      1439.37395
    ],
    "look": [
      396.98788,
      6.23895,
      1427.58955
    ],
    "fov": 60.09441,
    "label": "CBRE | alternate oblique of the recessed corner",
    "ref": "https://www.altusinsite.com/download.php?file=spaces%2F765125%2Fdoc%2F1.pdf",
    "imageSize": [
      900,
      555
    ]
  },
  {
    "cam": [
      344.78344,
      1.65,
      1434.18722
    ],
    "look": [
      363.8881,
      3.77176,
      1428.66361
    ],
    "fov": 63.12411,
    "label": "TorontoJourney416 | westward station looking east",
    "ref": "https://www.torontojourney416.com/wp-content/uploads/2025/08/college-st-spadina-ave-1909-2025-tt-669x1024.jpg",
    "imageSize": [
      669,
      512
    ]
  }
],
  build(k,{parts}){
    const ring=parts.find(p=>p.r[0][0]===406.52)?.r[0];
    if(!ring)throw Error('Missing 455 Spadina City ring');
    streetBlock(k,Array.from({length:ring.length/2},(_,i)=>[ring[i*2],ring[i*2+1]]));
  }
};
export default model;
