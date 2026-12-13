import {Vector3} from 'three';
import type {Frame,Kit,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const roof=16.05, underside=5.04, seam='paint:#464541', glass='glass:#4c4134';
const blade='castPanel:#dfd5c5', panel='paint:#a5957d', stone='libraryStone:#ab9f89,#78736b';
const up=new Vector3(0,1,0),down=new Vector3(0,-1,0);
const pt=(p:V2,y:number)=>new Vector3(p[0],y,p[1]);
function surface(k:Kit,f:Frame,a:number,b:number,low:number,high:number,depth:number,material:string){
  k.quad(k.at(f,a,low,depth),k.at(f,b,low,depth),k.at(f,b,high,depth),k.at(f,a,high,depth),material,f.n);
}
function ring(raw:number[]):V2[]{return raw.filter((_,i)=>i%2===0).map((x,i)=>[x,raw[i*2+1]]);}
function station(points:V2[],s:number):V2{
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(s<=length)return [a[0]+(b[0]-a[0])*s/length,a[1]+(b[1]-a[1])*s/length];
    s-=length;
  }
  return points[points.length-1];
}
function lengthOf(points:V2[]){return points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-points[i][0],p[1]-points[i][1]),0);}
function bay(k:Kit,f:Frame,index:number,showBlade:boolean){
  const w=f.len,start=showBlade?.249:0;
  surface(k,f,0,w,underside,roof,-.032,seam);
  for(let j=0;j<2;j++){
    const low=j===0?underside+.085:10.31,high=j===0?10.25:roof-.12;
    const split=start+(w-start)*([.25,.58,.41,.18,.63][(index+j*2)%5]);
    surface(k,f,start+.012,split-.017,low,high,.022,panel);
    surface(k,f,split+.017,w-.019,low,high,.008,glass);
    k.boxF(f,split-.018,low,.036,high-low,.017,.099,seam);
    k.boxF(f,split+.017,low+(high-low)*.57,w-split-.036,.048,.012,.088,seam);
  }
  if(showBlade)for(const [a,b] of [[underside+.035,8.17],[8.192,12.02],[12.042,roof+.105]])
    k.boxF(f,0,a,.249,b-a,.108,.78,blade);
  k.boxF(f,start+.011,roof-.11,w-start-.025,.116,.015,.152,'paint:#aaa69b');
}
function finRun(k:Kit,points:V2[],count:number){
  const len=lengthOf(points);
  for(let i=0;i<count;i++){
    const a=station(points,len*i/count),b=station(points,len*(i+1)/count);
    bay(k,k.edge(...a,...b),i,true);
  }
}
function hoskinFins(k:Kit,f:Frame){
  const left=.16,pitch=1.58;
  for(let i=0;i<10;i++){
    const a=left+i*pitch,b=i===9?f.len:a+pitch;
    const p=k.at(f,a,0),q=k.at(f,b,0);bay(k,k.edge(p.x,p.z,q.x,q.z),i,true);
  }
  surface(k,f,0,left,underside,roof,0,panel);
}
function plinth(k:Kit,f:Frame,i:number){
  const w=f.len;
  if(w<2.7 || i===-1){surface(k,f,0,w,.025,underside+.005,0,stone);return;}
  const a=w*.085,b=w*(i%3===0?.91:.67),lo=i%3===0?.47:1.02,hi=underside-.53;
  // The masonry stops at the opening. Return the reveals to an inset glazed plane.
  surface(k,f,0,a,.025,underside+.005,0,stone);
  surface(k,f,b,w,.025,underside+.005,0,stone);
  surface(k,f,a,b,.025,lo,0,stone);
  surface(k,f,a,b,hi,underside+.005,0,stone);
  surface(k,f,a,b,lo,hi,-.24,'glass:#272820');
  for(const x of [a,b])k.quad(k.at(f,x,lo),k.at(f,x,hi),k.at(f,x,hi,-.25),k.at(f,x,lo,-.25),stone,x===a?f.u:f.u.clone().negate());
  k.quad(k.at(f,a,hi),k.at(f,b,hi),k.at(f,b,hi,-.25),k.at(f,a,hi,-.25),stone,down);
  k.boxF(f,a,lo-.068,b-a,.068,-.247,.073,'concrete:#bdb5a5');
  for(let x=a+1.32;x<b-.12;x+=1.32)k.boxF(f,x,lo+.10,.049,hi-lo-.20,-.235,-.165,seam);
}
function storefront(k:Kit,f:Frame,base:number,high:number,count:number,doors:boolean){
  if(doors){
    surface(k,f,0,f.len,base,high,-.39,'paint:#716550');
    surface(k,f,0,f.len,base+.24,high-.72,-.32,'paint:#524738');
    surface(k,f,0,f.len,high-.53,high-.42,-.29,'litSurface:#b5a081');
  }
  surface(k,f,0,f.len,base,high,0,doors?'clearGlass:#d6cabb':'glass:#292923');
  const pitch=f.len/count;
  for(let i=0;i<count;i++){
    const x=i*pitch;k.boxF(f,x+.012,base,.062,high-base,.014,.143,'paint:#494844');
    if(doors && (i===1||i===2)){
      surface(k,f,x+.10,x+pitch-.05,base+.07,base+2.46,.051,'clearGlass:#d6cabb');
      k.boxF(f,x+.1,base+2.45,pitch-.15,.066,.052,.161,'metal:#aaa095');
      k.boxF(f,x+pitch*.66,base+1.00,.045,.48,.15,.25,'metal:#b4b0a4');
    }
  }
  k.boxF(f,.012,base+2.57,f.len-.024,.086,.012,.158,seam);
}
function planPoint(k:Kit,f:Frame,s:number,depth:number):V2{const p=k.at(f,s,0,depth);return [p.x,p.z];}

const model:BuildingModel={
 name:'Jackman Law Building',
 facades:[{"label":"Queens Park arc at north tip","a":[1133.51,729.01],"b":[1119.39,737.04],"photos":2},{"label":"Queens Park central stone and fins","a":[1119.39,737.04],"b":[1107.65,744.7],"photos":2},{"label":"Queens Park turning bays","a":[1107.65,744.7],"b":[1095.49,755.38],"photos":2},{"label":"Queens Park south sweep","a":[1095.49,755.38],"b":[1076.92,776.47],"photos":2},{"label":"Queens Park recessed public entrance","a":[1124.91,720.57],"b":[1125.34,723.52],"photos":2},{"label":"Flavelle glazed link fascia","a":[1119.13,717.8],"b":[1123.37,720.2],"photos":2},{"label":"West court stone wall and fins","a":[1064.99,767.18],"b":[1084.25,742.51],"photos":2},{"label":"Hoskin cantilever and ribbon glazing","a":[1076.92,776.47],"b":[1064.99,767.18],"photos":2},{"label":"Campus Forum threshold","a":[1084.25,742.51],"b":[1081.7,740.53],"photos":2},{"label":"Setback upper glazing","a":[1113.95,736.36],"b":[1089.88,756.36],"photos":2}],
 views:[
 {
  "label": "Hoskin end and west passage",
  "cam": [
   1057.6,
   1.72,
   785.8
  ],
  "look": [
   1065.5,
   6.6,
   769.6
  ],
  "fov": 76,
  "imageSize": [
   2000,
   1333
  ],
  "ref": "https://images.adsttc.com/media/images/5832/5f1c/e58e/cef8/7b00/0403/large_jpg/_TH_0601__2.jpg?1479696148"
 },
 {
  "label": "Queens Park pedestrian entrance",
  "cam": [
   1142.8,
   1.68,
   733.9
  ],
  "look": [
   1128.7,
   5.1,
   729.6
  ],
  "fov": 78,
  "imageSize": [
   1600,
   1151
  ],
  "ref": "https://images.squarespace-cdn.com/content/v1/660aece8bddffd25d391f3ae/5f944f3c-562e-4b0f-9ba2-c3293d42a065/scott-norsworthy-jackman-law-04.jpg"
 },
 {
  "label": "Park-side crescent oblique",
  "cam": [
   1154.8,
   1.7,
   754.8
  ],
  "look": [
   1108.2,
   8.1,
   745.1
  ],
  "fov": 87,
  "imageSize": [
   1600,
   900
  ],
  "ref": "https://images.squarespace-cdn.com/content/v1/660aece8bddffd25d391f3ae/3eddce5f-0b4c-4122-bd8e-bded91a84072/scott-norsworthy-jackman-law-02.jpg"
 },
 {
  "label": "Forum passage to Hoskin",
  "cam": [
   1076.2,
   2.05,
   740.9
  ],
  "look": [
   1065.5,
   5.1,
   755
  ],
  "fov": 72,
  "imageSize": [
   1600,
   1090
  ],
  "ref": "https://images.squarespace-cdn.com/content/v1/660aece8bddffd25d391f3ae/e428497c-3997-496e-8b62-70fe84ef099f/scott-norsworthy-jackman-law-09.jpg"
 },
 {
  "label": "Hoskin undercroft detail",
  "cam": [
   1077.5,
   1.64,
   785.4
  ],
  "look": [
   1066.7,
   6.1,
   767.6
  ],
  "fov": 66,
  "imageSize": [
   1280,
   1600
  ],
  "ref": "https://images.squarespace-cdn.com/content/v1/660aece8bddffd25d391f3ae/d2352c97-8e01-4ff9-b8ca-26473b2f3e9c/scott-norsworthy-jackman-law-07.jpg"
 },
 {
  "label": "Campus route to Forum",
  "cam": [
   1052.5,
   1.72,
   778.7
  ],
  "look": [
   1074.5,
   5.1,
   755.4
  ],
  "fov": 71,
  "imageSize": [
   2509,
   1881
  ],
  "ref": "https://cdn.prod.website-files.com/67dad124930e6770d64e9036/6850632201cc16abd22d3cc6_1306_N142_jpg2.jpg"
 },
 {
  "label": "Queens Park soffit at dusk",
  "cam": [
   1140.8,
   1.68,
   730.7
  ],
  "look": [
   1128.8,
   4.55,
   730.4
  ],
  "fov": 83,
  "imageSize": [
   750,
   420
  ],
  "ref": "https://updc.utoronto.ca/wp-content/uploads/2018/04/bh-qpentrance-night-690-750x420.jpg"
 },
 {
  "label": "East wall and roof band, Patar Knight",
  "cam": [
   1162.7,
   1.85,
   748.4
  ],
  "look": [
   1107.2,
   7.75,
   745.8
  ],
  "fov": 76,
  "imageSize": [
   500,
   208
  ],
  "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d6/Jackman_Hall_Law_Building_%28cropped%29.jpg/500px-Jackman_Hall_Law_Building_%28cropped%29.jpg"
 },
 {
  "label": "Street plinth and projecting fins",
  "cam": [
   1139.3,
   1.7,
   739
  ],
  "look": [
   1128,
   6.7,
   732
  ],
  "fov": 66,
  "imageSize": [
   1859,
   2480
  ],
  "ref": "https://cdn.prod.website-files.com/67dad124930e6770d64e9036/68506317ccf0c0cc4c866017_1306_N138_jpg2.jpg"
 },
 {
  "cam": [
   1076.7,
   1.69,
   749.58
  ],
  "look": [
   1078.42,
   3.77,
   739.71
  ],
  "fov": 86,
  "label": "Ciampini court",
  "imageSize": [
   1280,
   686
  ],
  "ref": "https://torontolife.mblycdn.com/tl/resized/2016/10/w1280/GCiampini_JackmanLaw-8180.jpg"
 },
 {
  "cam": [
   1072.88,
   1.67,
   754.63
  ],
  "look": [
   1078.54,
   3.39,
   746.41
  ],
  "fov": 70,
  "label": "Phoon threshold",
  "imageSize": [
   768,
   512
  ],
  "ref": "https://cdn-s3.thevarsity.ca/2021/04/NEWS-IHRP_hiring_scandal_conclusion-MICHAEL_PHOONTHE_VARSITY-jackman_law_building-web-768x512.jpg"
 },
 {
  "cam": [
   1073.7,
   1.6,
   753.16
  ],
  "look": [
   1079.8,
   5.47,
   745.24
  ],
  "fov": 102,
  "label": "Faculty autumn",
  "imageSize": [
   1600,
   640
  ],
  "ref": "https://jackmanlaw.utoronto.ca/sites/default/files/styles/content_header_2560_1340_75/public/2025-09/20241106_132543_2.jpg?h=71a4d20f&itok=HROGaOYC"
 },
 {
  "cam": [
   1076.6,
   1.32,
   749.7
  ],
  "look": [
   1083,
   2.54,
   741.6
  ],
  "fov": 74,
  "label": "Court south",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1080.55,
   1.32,
   742.92
  ],
  "look": [
   1083.3,
   2.62,
   742.1
  ],
  "fov": 82,
  "label": "Court north",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1081.6,
   1.32,
   743.45
  ],
  "look": [
   1082.73,
   3.31,
   741.92
  ],
  "fov": 82,
  "label": "Soffit and letters",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1080.3,
   1.32,
   744.6
  ],
  "look": [
   1083.35,
   3.29,
   744.05
  ],
  "fov": 82,
  "label": "West reveals",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1076.3,
   1.32,
   747.4
  ],
  "look": [
   1080.9,
   5,
   746.81
  ],
  "fov": 79,
  "label": "Bracket beds",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1074.8,
   1.32,
   750.1
  ],
  "look": [
   1064,
   3.4,
   767
  ],
  "fov": 82,
  "label": "Hoskin outbound",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1062.7,
   1.32,
   773.6
  ],
  "look": [
   1072,
   3.2,
   770.9
  ],
  "fov": 78,
  "label": "South west",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1079.62,
   1.32,
   775.48
  ],
  "look": [
   1071,
   3.13,
   770
  ],
  "fov": 83,
  "label": "South east",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1071,
   1.32,
   772
  ],
  "look": [
   1071.6,
   3.29,
   769.1
  ],
  "fov": 89,
  "label": "Undercroft",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1120,
   1.32,
   740.7
  ],
  "look": [
   1130,
   3.42,
   730
  ],
  "fov": 87,
  "label": "Street south",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1137.89,
   1.32,
   725
  ],
  "look": [
   1126,
   3,
   724
  ],
  "fov": 81,
  "label": "Street north",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1129.5,
   1.32,
   725.2
  ],
  "look": [
   1125,
   2,
   722.4
  ],
  "fov": 83,
  "label": "Stair return",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1130,
   1.32,
   727.4
  ],
  "look": [
   1128,
   5,
   728.5
  ],
  "fov": 88,
  "label": "Blade underside",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1135,
   1.32,
   734.94
  ],
  "look": [
   1131,
   1.57,
   731
  ],
  "fov": 82,
  "label": "Inscription",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1083.2,
   1.32,
   695.4
  ],
  "look": [
   1108,
   4,
   715
  ],
  "fov": 66,
  "label": "Terrace visibility",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1119.3,
   1.32,
   738.5
  ],
  "look": [
   1121,
   6,
   719
  ],
  "fov": 76,
  "label": "Link visibility",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1079.91,
   1.32,
   742.8
  ],
  "look": [
   1082.8,
   1.61,
   741.4
  ],
  "fov": 82,
  "label": "Recess and jambs",
  "imageSize": [
   816,
   544
  ]
 },
 {
  "cam": [
   1128.51,
   1.32,
   722.1
  ],
  "look": [
   1125.19,
   1.94,
   722
  ],
  "fov": 85,
  "label": "Street step end",
  "imageSize": [
   816,
   544
  ]
 }
],
 build(k,{parts}){
   const main=parts.find(p=>p.h===roof),upper=parts.find(p=>p.h===20);
   if(!main||!upper)throw Error('Missing registered Jackman City geometry');
   const r=ring(main.r[0]),arc=r.slice(8,25).filter((_,i)=>i!==3);
   const end=k.edge(...r[24],...r[25]),west=k.edge(...r[25],...r[26]);
   const north=k.edge(...r[6],...r[8]);
   k.face(r.map(p=>pt(p,roof)),'flat:#777a76',up);
   k.face(r.map(p=>pt(p,underside)),'paint:#a19786',down);
   finRun(k,arc,47);hoskinFins(k,end);finRun(k,[r[25],r[26]],20);
   finRun(k,[r[26],r[0]],17);
   // A narrow mirrored terminal faces Flavelle, behind the last street blade.
   storefront(k,north,underside+.01,roof,18,false);
   for(let j=0;j<6;j++){
     const f=k.edge(...r[j],...r[j+1]);surface(k,f,0,f.len,.025,roof,0,'paint:#89857b');
   }
   // The upper terminal cantilevers over a recessed entrance. End the stone plinth at its jamb.
   const portal=k.edge(1124.25,723.65,1127.04,731.89);
   // The wide bay under the prow is the room window. A separate stair on its north side serves the door.
   surface(k,portal,0,portal.len,.025,1.36,0,stone);
   surface(k,portal,0,portal.len,1.36,underside,-.18,'paint:#655b49');
   surface(k,portal,0,portal.len,1.36,underside,.01,'clearGlass:#b6aa96');
   for(let x=.03;x<portal.len;x+=1.46)k.boxF(portal,x,1.36,.069,underside-1.36,.024,.142,seam);
   k.boxF(portal,.04,1.36,portal.len-.08,.11,-.05,.24,'metal:#a39784');
   const streetDoor=k.edge(1124.91,720.57,1125.34,723.52);
   storefront(k,streetDoor,.855,3.36,4,true);
   // Full backing from grade to the raised east landing and behind both stair cheeks.
   surface(k,streetDoor,0,streetDoor.len,.004,.869,-.163,stone);
   surface(k,streetDoor,0,streetDoor.len,.857,3.38,-.442,seam);
   k.boxF(streetDoor,.02,3.38,streetDoor.len-.04,.46,.05,.82,'concrete:#c4bbac');
   for(let i=0;i<5;i++)k.boxF(streetDoor,.21,.026,streetDoor.len-.42,.165*(i+1),2.32-i*.33,2.64-i*.33,'concrete:#c7bfb2');
   k.boxF(streetDoor,.21,.032,streetDoor.len-.42,.81,.04,.989,'concrete:#c2b9aa');
   for(const x of [0,streetDoor.len-.18])k.boxF(streetDoor,x,.031,.18,1.13,.07,2.73,'concrete:#d1c9bc');
   for(let i=0;i<4;i++){
     const p=k.at(portal,.84+i*1.9,0,1.42);
     k.ngon(p.x,p.z,.094,underside-.071,underside-.043,'litSurface:#fff0cb',12,'litSurface:#fff0cb');
   }
   const front=k.edge(...r[8],...r[9]);
   // The photographed lettering appears on both approach faces. x decreases to the reader's right.
   function inscription(f:Frame,c:number,y:number,h:number,d:number){
     const glyph:Record<string,string>={
       J:'001001001101111',A:'010101111101101',C:'111100100100111',K:'101101110101101',
       M:'1000111011101011000110001',N:'10011101101110011001',L:'100100100100111',
       W:'1000110001101011101110001',B:'110101110101110',U:'101101101101111',I:'111010010010111',
       D:'110101101101110',G:'111100101101111',' ':'000000000000000'
     };
     const pitch=h/5,letters=Array.from('JACKMAN LAW BUILDING',l=>glyph[l]);
     let x=c+(letters.reduce((n,v)=>n+v.length/5+1,0)-1)*pitch/2;
     for(const bits of letters){
       const n=bits.length/5;
       for(let row=0;row<5;row++){
         for(let i=0;i<n;i++){
           if(bits[row*n+i]!=='1')continue;
           let end=i+1;
           while(end<n && bits[row*n+end]==='1')end++;
           surface(k,f,x-end*pitch,x-i*pitch,y+(4-row)*pitch,y+(5-row)*pitch,d,'paint:#2d2924');
           i=end-1;
         }
       }
       x-=(n+1)*pitch;
     }
   }
   // Keep clear of walks 2115 / 2167. Low planted strip from the Norsworthy and N138 views.
   const cap='concrete:#cec3aa', iron='paint:#36332f';
   k.boxF(front,.62,.023,5.50,1.095,2.34,2.85,stone);
   k.boxF(front,.57,1.115,5.6,.085,2.306,2.894,cap);
   k.boxF(front,.74,.556,5.26,.507,2.84,2.881,cap);
   inscription(front,3.37,.679,.257,2.894);
   k.boxF(front,.735,.013,5.338,.132,2.846,3.641,'paint:#584938');
   k.boxF(front,.645,.015,5.517,.162,3.635,3.73,cap);
   for(const t of [.64,6.072])k.boxF(front,t,.012,.091,.16,2.826,3.634,cap);
   for(const j of [0,1,2,3,4,5,6,7,8,9,10]){
     const p=k.at(front,1.011+j*.471,0,3.167+(j%2)*.143);
     k.ngon(p.x,p.z,.233,.115,.243+.041*(j%3),'paint:#556738',6,'paint:#657844');
   }
   // The open triangular undercroft narrows to a pair of returned stone jambs.
   function closure(a:V2,b:V2,bottom:number,high:number,mat:string){
     const f=k.edge(...a,...b);
     surface(k,f,0,f.len,bottom,high,0,mat);
     surface(k,k.edge(...b,...a),0,f.len,bottom,high,.027,mat);
   }
   closure([1125.34,723.52],[1124.25,723.65],.01,underside,stone);
   closure([1123.37,720.2],[1124.91,720.57],.016,3.85,stone);
   surface(k,streetDoor,0,streetDoor.len,3.345,underside,-.054,seam);
   for(const t of [.035,streetDoor.len-.14])k.boxF(streetDoor,t,.823,.112,2.571,-.23,.162,iron);
   k.boxF(streetDoor,0,3.335,streetDoor.len,.052,-.123,.809,iron);
   for(let j=0;j<5;j++)k.boxF(streetDoor,.213,.165*(j+1)+.006,streetDoor.len-.426,.032,2.602-j*.33,2.663-j*.33,cap);
   for(let i=0;i<4;i++){
     const p=k.at(portal,.65+i*1.51,0,2.48);
     k.ngon(p.x,p.z,.084,underside-.063,underside-.022,'litSurface:#fff0cb',10,'litSurface:#fff0cb');
   }

   const total=lengthOf(arc),lower:V2[]=[[1127.04,731.89]];
   for(let s=9.3;s<total-4.9;s+=5.3){
     const a=station(arc,s),b=station(arc,s+.5);lower.push(planPoint(k,k.edge(...a,...b),0,-.58));
   }
   lower.push(planPoint(k,end,.23,-3.5));
   for(let i=1;i<lower.length;i++)plinth(k,k.edge(...lower[i-1],...lower[i]),i);
   // The southern end shows three distinct depths: fin noses, ribbon behind its stone rim,
   // then a second undercut down to the ground-floor glass.
   const rearA=planPoint(k,end,.23,-3.5),rearB=planPoint(k,end,end.len-.24,-3.5);
   const recess=k.edge(...rearA,...rearB);storefront(k,recess,.017,underside+.014,9,false);
   k.boxF(end,.14,2.22,end.len-.28,.67,-3.46,-.30,stone);
   k.boxF(end,.17,2.90,end.len-.34,.43,-3.44,-.43,'paint:#a19077');
   surface(k,end,.79,end.len-.79,3.331,underside+.004,-1.02,'glass:#22231e');
   for(let x=1.97;x<end.len-.80;x+=2.41)k.boxF(end,x,3.36,.044,underside-3.45,-.99,-.92,seam);
   for(const x of [.16,end.len-.82])k.boxF(end,x,3.41,.62,1.60,-3.46,-.32,stone);
   const innerW=planPoint(k,west,3.53,-.54),outerW=planPoint(k,west,west.len,-.54);
   plinth(k,k.edge(...rearB,...innerW),0);
   const wf=k.edge(...innerW,...outerW);
   for(let i=0;i<5;i++)plinth(k,k.edge(...planPoint(k,wf,wf.len*i/5,0),...planPoint(k,wf,wf.len*(i+1)/5,0)),[1,-1,-1,-1,0][i]);
   // Preserve the hidden low City shells. Dress the exposed edges at their mapped positions.
   const low=k.edge(1119.13,717.8,1123.37,720.2);
   surface(k,low,0,low.len,.12,7.64,.24,'glass:#465957');
   for(let x=.08;x<low.len;x+=1.12)k.boxF(low,x,.14,.05,7.46,.25,.34,seam);
   k.boxF(low,.015,7.64,low.len-.03,.38,.215,.41,'paint:#918e84');
   // The SW Forum end abuts retained City 778. Offset the backing enough to isolate its atlas.
   const passage=k.edge(1084.25,742.51,1081.70,740.53);
   const entry=k.edge(...planPoint(k,passage,0,.102),...planPoint(k,passage,passage.len,.102));
   const w=entry.len,mid=w/2;
   surface(k,entry,0,w,.005,11.735,-.056,'paint:#35302c');
   surface(k,entry,.048,w-.048,.066,2.985,.02,'glass:#363835');
   for(const x of [.048,mid-1.009,mid-.04,mid+.929,w-.119]){
     k.boxF(entry,x,.025,.073,2.995,-.028,.146,iron);
   }
   for(const t of [mid-.928,mid+.037]){
     for(const y of [.097,2.34])k.boxF(entry,t,y,.893,.093,-.011,.136,'metal:#827764');
     k.boxF(entry,t,1.478,.893,.036,.025,.124,seam);
   }
   for(const t of [mid-.143,mid+.114]){
     k.boxF(entry,t,.907,.034,.652,.195,.237,'metal:#aeaa98');
     for(const y of [.926,1.526])k.boxF(entry,t,y,.036,.031,.022,.217,iron);
   }
   k.boxF(entry,.05,2.432,w-.10,.078,-.022,.153,iron);
   k.boxF(entry,.025,.021,w-.05,.061,-.05,.275,'metal:#998d76');
   // Closed dark bed, slim corner legs, pale folded nose and letter band. Ciampini and Phoon.
   for(const t of [-.017,w-.079]){
     k.boxF(entry,t,0,.096,3.066,-.073,.241,seam);
     k.boxF(entry,t,.011,.083,2.949,1.313,1.41,iron);
     k.boxF(entry,t,2.91,.092,.104,.206,1.408,iron);
   }
   k.boxF(entry,-.063,2.971,w+.126,.109,-.04,1.497,iron);
   k.boxF(entry,-.093,3.077,w+.186,.482,-.035,1.54,'paint:#c1b5a0');
   k.boxF(entry,-.11,3.548,w+.22,.06,-.032,1.58,cap);
   inscription(entry,mid,3.224,.166,1.555);
   for(const x of [.517,w-.517]){
     const p=k.at(entry,x,0,1.012);
     k.ngon(p.x,p.z,.06,2.946,2.972,'litSurface:#f0deb1',8,'litSurface:#f0deb1');
   }
   surface(k,entry,.018,w-.018,3.592,11.385,.032,'glass:#2e3632');
   for(const x of [.015,w-.091])k.boxF(entry,x,3.592,.075,7.795,-.046,.122,seam);
   for(const y of [5.827,8.003,10.196])k.boxF(entry,.078,y,w-.156,.047,.036,.114,'metal:#a29986');
   k.boxF(entry,0,11.374,w,.37,-.082,.134,'metal:#c2b9aa');
   // Continue the end jamb into the stone cheek and close the short wing beyond the last glass.
   closure(outerW,[1084.25,742.51],.006,underside,stone);
   k.boxF(entry,-.104,1.082,.19,1.111,.23,.417,'paint:#8b2434');
   k.boxF(entry,-.083,1.812,.145,.164,.405,.431,'paint:#415c77');
   for(const y of [.466,4.48])k.boxF(wf,wf.len-5.112,y,4.741,.082,-.13,.088,cap);
   // West reveal brackets. The long top return sits below the projecting limestone noses.
   k.boxF(west,3.485,4.914,west.len-3.48,.108,-.556,.121,iron);
   for(let i=3;i<20;i++){
     const t=west.len*i/20+.066;
     k.boxF(west,t,4.594,.108,.334,-.56,-.418,iron);
     k.boxF(west,t,4.806,.116,.116,-.443,.626,iron);
     k.boxF(west,t,4.91,.116,.19,.408,.554,iron);
   }
   // The sign-side reveal returns onto the solid cheek without filling the opening.
   for(const x of [wf.len-5.073,wf.len-.494])k.boxF(wf,x,.456,.062,4.052,-.248,.036,iron);
   // End the two undercuts against masonry at the Hoskin corners.
   for(const t of [.2,end.len-.23]){
     k.boxF(end,t-.05,2.19,.115,2.836,-3.554,-.34,stone);
     k.boxF(end,t-.08,.012,.178,2.185,-3.707,-3.418,stone);
   }
   k.boxF(end,.213,3.286,end.len-.456,.07,-3.48,-1.007,iron);
   k.boxF(end,.099,2.149,end.len-.21,.069,-3.523,-.281,'paint:#706453');
   const attic=ring(upper.r[0]);
   for(let i=0;i<attic.length;i++){
     const f=k.edge(...attic[i],...attic[(i+1)%attic.length]);
     surface(k,f,0,f.len,roof+.008,20,0,'glass:#667b81');
     for(let x=.06;x<f.len-.06;x+=1.33)k.boxF(f,x,roof+.02,.049,3.89,.012,.075,seam);
     surface(k,f,0,f.len,19.88,20.015,.096,'paint:#969b98');
   }
   k.face(attic.map(p=>pt(p,20.01)),'flat:#757974',up);
 }
};
export default model;
