import {Vector3} from 'three';
import type {Kit,Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const rock='rubble:#88867d',light='ashlar:#c8bda9',trim='paint:#c3b7a4';
const dark='paint:#484b46',lead='paint:#63645c',pane='glass:#555d5f',slate='slate:#666a69';
const up=new Vector3(0,1,0);
type Opening={u:number;y:number;w:number;shaft:number;rise:number;lights:number;door?:boolean;recess?:boolean};
const opening=(u:number,y:number,w:number,shaft:number,rise=0,lights=2):Opening=>({u,y,w,shaft,rise,lights});
function profile(t:number){
  const x=Math.min(1,Math.abs(t));return Math.sqrt(Math.max(0,1-Math.pow((x+.42)/1.42,2)))/Math.sqrt(1-Math.pow(.42/1.42,2));
}
function path(k:Kit,f:Frame,o:Opening,d:number){
  const x=o.u-o.w/2,top=o.y+o.shaft;
  const pts=[k.at(f,x,o.y,d),k.at(f,x+o.w,o.y,d)];
  if(o.rise)for(let i=0;i<=24;i++){const t=1-i/12;pts.push(k.at(f,o.u+t*o.w/2,top+o.rise*profile(t),d));}
  else pts.push(k.at(f,x+o.w,top,d),k.at(f,x,top,d));
  return pts;
}
function ribbon(k:Kit,f:Frame,a:V2,b:V2,w:number,d:number,material:string){
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<.0001)return;
  const h=-dy*w/(2*len),v=dx*w/(2*len);
  k.quad(k.at(f,a[0]+h,a[1]+v,d),k.at(f,b[0]+h,b[1]+v,d),k.at(f,b[0]-h,b[1]-v,d),k.at(f,a[0]-h,a[1]-v,d),material,f.n);
}
function tracery(k:Kit,f:Frame,o:Opening){
  const start=o.u-o.w/2,depth=o.recess?-.62:o.door?-.45:o.rise?-.32:-.20,arched=o.rise>0;
  const mouth=path(k,f,o,0),inner=path(k,f,o,depth);
  const centre=k.at(f,o.u,o.y+.51*(o.shaft+o.rise));
  for(let j=0;j<mouth.length;j++){const n=(j+1)%mouth.length;k.quad(mouth[j],mouth[n],inner[n],inner[j],j===0?light:rock,centre.clone().sub(mouth[j]));}
  if(o.recess){
    // The hedge frames a shaded plane in the west gable. Its threshold and use are unknown.
    k.face(inner,rock,f.n);return;
  }
  const glazing=arched&&f.n.z>.65?'paint:#434a46':pane;
  k.face(inner,o.door?'paint:#494337':glazing,f.n);
  const border=o.rise?.13:.085;
  for(const x of [start-border,start+o.w])k.boxF(f,x,o.y,border,o.shaft,.008,.082,light);
  k.boxF(f,start-border,o.y-.085,o.w+2*border,.084,-.04,.14,light);
  if(arched)for(let j=0;j<24;j++){
    const at=(i:number,offset:number,d:number)=>{const t=i/12-1;return k.at(f,o.u+t*(o.w/2+offset),o.y+o.shaft+(o.rise+offset)*profile(t),d);};
    k.quad(at(j,0,.085),at(j+1,0,.085),at(j+1,border,.085),at(j,border,.085),light,f.n);
    k.quad(at(j,border,.008),at(j+1,border,.008),at(j+1,border,.085),at(j,border,.085),light,f.n);
  }else k.boxF(f,start-.09,o.y+o.shaft+.003,o.w+.18,.11,.009,.11,light);
  if(o.door){
    k.boxF(f,o.u-.025,o.y+.02,.05,o.shaft,depth+.025,depth+.057,dark);
    return;
  }
  const n=o.lights,step=o.w/n,base=o.y,shoulder=base+o.shaft;
  const rail=arched&&o.shaft>2?o.shaft*.45:o.shaft*.56;
  k.boxF(f,start+.018,base+rail,o.w-.036,arched?.095:.058,depth+.10,-.11,arched?light:lead);
  for(let i=1;i<n;i++){
    const t=i*2/n-1,h=o.shaft+o.rise*profile(t)-.043;
    k.boxF(f,start+i*step-.054,base+.018,.108,h,depth+.028,-.087,light);
  }
  for(let j=0;j<n;j++){
    const mid=start+(j+.5)*step;
    // Two fine leading columns in each stone light, and larger horizontal saddle bars.
    for(let i=1;i<=2;i++){
      const x=start+(j+i/3)*step,t=(x-o.u)/(o.w/2);
      k.boxF(f,x-.009,base+.026,.018,o.shaft+o.rise*profile(t)-.083,depth+.012,depth+.028,lead);
    }
    const high=shoulder+o.rise*profile((mid-o.u)/(o.w/2));
    for(let y=base+.49;y<shoulder-.04;y+=.49)
      k.boxF(f,mid-step/2+.03,y,step-.06,.027,depth+.035,depth+.047,lead);
    if(!arched)continue;
    // Forked cusps in the pointed head of each light and below the lower transom.
    for(const side of [-1,1]){
      const x=mid+side*(step/2-.044),wallTop=shoulder+o.rise*profile((x-o.u)/(o.w/2));
      ribbon(k,f,[x,Math.min(shoulder-.09,wallTop-.08)],[mid+side*.10,high-.29],.066,-.081,trim);
      ribbon(k,f,[mid+side*.10,high-.29],[mid,high-.075],.06,-.081,trim);
      if(o.shaft>2){
        const fork=shoulder-.31,span=step*.44;
        ribbon(k,f,[mid+side*span,fork-.18],[mid+side*span*.67,fork+.005],.061,-.075,light);
        ribbon(k,f,[mid+side*span*.67,fork+.005],[mid+side*.083,fork+.092],.057,-.075,light);
        ribbon(k,f,[mid+side*.083,fork+.092],[mid,fork+.22],.053,-.075,light);
        ribbon(k,f,[x,base+rail-.22],[mid,base+rail-.015],.047,-.102,trim);
      }
    }
  }
}
function wall(k:Kit,f:Frame,lo:number,hi:number,holes:Opening[],stone=rock){
  const poly=[k.at(f,0,lo),k.at(f,f.len,lo),k.at(f,f.len,hi),k.at(f,0,hi)];
  k.face(poly,stone,f.n,holes.map(h=>path(k,f,h,0)));
  for(const h of holes)tracery(k,f,h);
}
function course(k:Kit,f:Frame,y:number,h:number,out:number,mat=light){
  k.boxF(f,.005,y,f.len-.01,h,.008,out,mat);
}
function buttress(k:Kit,f:Frame,t:number,w:number,top:number,tall=false){
  const stages=tall?[[.02,top*.43,.58],[top*.43+.014,top*.78,.41],[top*.78+.018,top-.09,.28]]:[[.02,top-.29,.36]];
  for(const [lo,hi,out] of stages){
    k.boxF(f,t-w/2,lo,w,hi-lo,.012,out,rock);
    k.quad(k.at(f,t-w/2,hi,out),k.at(f,t+w/2,hi,out),k.at(f,t+w/2,hi+.22,.10),k.at(f,t-w/2,hi+.22,.10),light,up);
  }
  if(tall){
    k.boxF(f,t-w/2-.055,top-.062,w+.11,.105,-.08,.35,light);
    const v=k.at(f,t,0,.105);
    k.gable({cx:v.x,cz:v.z,w:w+.16,d:.59,rot:Math.atan2(f.u.z,f.u.x)},top+.045,top+.39,light,light,.02);
  }
}
function roofPanel(k:Kit,list:V2[],ys:number[],mat=slate){
  k.face(list.map(([x,z],i)=>new Vector3(x,ys[i],z)),mat,up);
}
function guestGable(k:Kit,f:Frame,eave:number,peak:number){
  k.face([k.at(f,0,eave),k.at(f,f.len,eave),k.at(f,f.len/2,peak)],rock,f.n);
  for(const u of [0,f.len])ribbon(k,f,[u,eave+.01],[f.len/2,peak+.01],.15,.13,light);
}
function buildHall(k:Kit){
  const E=(a:V2,b:V2,out:V2)=>k.edge(...a,...b,out);
  const sw:V2=[1316.50,615.60],se:V2=[1344.93,615.16],nw:V2=[1316.52,604.42],ne:V2=[1344.26,604.50];
  const south=E(sw,se,[0,1]),north=E(nw,ne,[0,-1]);
  for(const [face,isSouth] of [[south,true],[north,false]] as const){
    const centers=Array.from({length:6},(_,i)=>isSouth?2.796+i*4.65:(i+.5)*face.len/6);
    const windows=centers.map(x=>opening(x,5.869,2.611,4.348,1.78,4));
    wall(k,face,0,14.15,windows);
    course(k,face,12.92,.16,.21);course(k,face,13.105,.99,.087,'ashlar:#c1b5a1');course(k,face,14.115,.13,.18);
    for(let j=0;j<=6;j++)buttress(k,face,Math.max(.28,Math.min(face.len-.28,(j===0?0:j===6?face.len:(centers[j]+centers[j-1])/2))),.43,14.61,true);
  }
  for(const [a,b,n] of [[nw,sw,[-1,0]],[se,ne,[1,0]]] as [V2,V2,V2][]){
    const f=E(a,b,n);wall(k,f,0,14.15,[]);guestGable(k,f,14.15,15.34);
  }
  const wc:V2=[1316.51,610.01],ec:V2=[1344.60,609.83];
  roofPanel(k,[nw,ne,ec,wc],[14.09,14.09,15.34,15.34]);roofPanel(k,[sw,se,ec,wc],[14.09,14.09,15.34,15.34]);
  const guestSW:V2=[1295.06,616.49],guestSE:V2=[1312.53,616.22],guestNW:V2=[1294.86,604.90],guestNE:V2=[1311.77,604.35];
  const gw=E(guestNW,guestSW,[-1,0]),gn=E(guestNW,guestNE,[0,-1]),gs=E(guestSW,guestSE,[0,1]);
  const doors=[opening(3.11,.075,1.55,1.98,.52,1),opening(7.09,.075,1.27,1.99,.58,1)];for(const o of doors)o.door=true;
  const westWindows=[1.55,4.95,8.60,12.52,15.44].map(t=>opening(t,5.63,1.22,1.78));
  wall(k,gs,0,8.66,[...westWindows,...doors,opening(10.45,2.14,.72,1.09,0,1),opening(14.56,1.95,1.20,1.73)]);
  wall(k,gn,0,8.66,[...Array.from({length:4},(_,i)=>opening(2.0+i*3.68,5.34,1.30,2.04)),opening(12.95,1.62,1.01,1.45)]);
  const shadedCorner=opening(8.17,.028,2.13,2.62,0,1);shadedCorner.recess=true;
  wall(k,gw,0,8.66,[shadedCorner,opening(5.75,5.20,1.12,2.08,.52,2)]);guestGable(k,gw,8.66,11.28);
  const midW:V2=[1294.96,610.70],midE:V2=[1312.15,610.28];
  roofPanel(k,[guestNW,guestNE,midE,midW],[8.68,8.68,11.28,11.28]);roofPanel(k,[guestSW,guestSE,midE,midW],[8.68,8.68,11.28,11.28]);
  course(k,gs,8.51,.16,.16);course(k,gn,8.51,.16,.16);
  const linkS=E(guestSE,sw,[0,1]),linkN=E(guestNE,nw,[0,-1]);
  wall(k,linkS,0,11.48,[]);wall(k,linkN,0,11.48,[opening(2.4,5.29,1.19,2.03)]);
  roofPanel(k,[guestNE,nw,sw,guestSE],[11.49,11.49,11.49,11.49]);
  // Tall oriel stands in front of the low guest wing at the west of the screen.
  const bay:V2[]=[[1312.54,616.51],[1312.61,619.89],[1313.27,620.71],[1315.83,620.66],[1316.6,619.89],[1316.51,616.51]];
  for(let i=0;i<bay.length-1;i++){
    const f=k.edge(...bay[i],...bay[i+1],i===0?[-1,0]:i===4?[1,0]:[0,1]);
    const h=i===2?[.26,.74].map(t=>opening(f.len*t,2.47,f.len*.382,6.32,.58,2)):
      i===1||i===3?[opening(f.len/2,2.47,f.len*.76,6.32,.48,1)]:[];
    wall(k,f,0,11.72,h);course(k,f,2.16,.17,.115);course(k,f,10.46,.18,.135);course(k,f,11.60,.17,.135);
  }
  roofPanel(k,bay,bay.map(()=>11.69),'paint:#666862');
  const screen:V2[]=[[1316.58,619.77],[1328.07,619.59],[1328.13,622.81],[1333.50,622.73],[1333.45,620.04],[1344.93,619.86]];
  for(let j=0;j<screen.length-1;j++){
    const f=k.edge(...screen[j],...screen[j+1],j===1?[-1,0]:j===3?[1,0]:[0,1]);const raised=j===2;
    const hi=raised?6.51:6.11;const openings:Opening[]=[];
    if(j===0||j===4){for(const t of [.255,.755])openings.push(opening(t*f.len,.30,1.72,1.08,0,3),opening(t*f.len,4.08,1.02,1.13));}
    if(raised){for(const t of [.21,.80])openings.push(opening(t*f.len,4.04,1.14,1.20));}
    wall(k,f,0,hi,openings);course(k,f,5.48,.12,.16);course(k,f,5.66,hi-5.66,.112);course(k,f,hi+.003,.102,.155);
    if(j!==1&&j!==3){for(const t of [0.035,.50,.965])buttress(k,f,t*f.len,.40,5.59);}
    if(raised){const tip=k.at(f,f.len/2,hi+.54);k.face([k.at(f,0,hi+.109),k.at(f,f.len,hi+.109),tip],light,f.n);for(const u of [0,f.len])ribbon(k,f,[u,hi+.13],[f.len/2,hi+.57],.115,.12,trim);}
  }
  for(const [a,b,n] of [[screen[0],sw,[-1,0]],[se,screen[5],[1,0]]] as [V2,V2,V2][]){const f=E(a,b,n);wall(k,f,0,6.11,[]);}
  roofPanel(k,[sw,se,screen[5],screen[4],screen[1],screen[0]],[6.03,6.03,6.03,6.03,6.03,6.03],'paint:#686a65');
  roofPanel(k,[screen[1],screen[2],screen[3],screen[4]],[6.04,6.46,6.46,6.04],'paint:#686a65');
  const endS=E([1344.93,616.15],[1348.75,616.09],[0,1]);
  wall(k,endS,0,10.18,[opening(1.87,.32,.92,1.02),opening(1.87,2.90,1.19,1.48),opening(1.84,6.47,1.36,1.93,.68,3)]);
  course(k,endS,10.10,.14,.13);
  for(const t of [0.08,1.57,3.04])k.boxF(endS,t,10.25,.66,.35,-.27,.11,light);
  const eN:V2=[1348.4,602.07],eS:V2=[1348.75,616.09],inN:V2=[1344.22,602.14],inS:V2=[1344.93,616.15];
  const endNorth=E(inN,eN,[0,-1]);wall(k,endNorth,0,10.18,[]);wall(k,E(eN,eS,[1,0]),0,10.18,[]);
  roofPanel(k,[inN,eN,eS,inS],[10.17,10.17,10.17,10.17],'paint:#737773');
  // Low screen continuation stops at the independently registered residence connector.
  const stripA:V2=[1348.85,619.80],stripB:V2=[1352.51,619.74];
  wall(k,E(stripA,stripB,[0,1]),0,5.94,[opening(1.83,2.42,1.11,1.06)]);
  for(const [a,b,n] of [[stripA,[1348.68,611.90],[-1,0]],[stripB,[1352.38,611.84],[1,0]]] as [V2,V2,V2][])wall(k,E(a,b,n),0,5.94,[]);
  roofPanel(k,[stripA,stripB,[1352.38,611.84],[1348.68,611.90]],[5.95,5.95,5.95,5.95]);
  k.chimney(1315.8,609.2,1.15,.92,10.2,16.0,rock,light);k.chimney(1304.6,609.8,.8,.95,10.1,11.94,rock,light);
}

const model:BuildingModel={name:'Burwash Dining Hall',
  facades:[
  {
    "label": "Quad six great hall tracery bays",
    "a": [
      1316.5,
      615.6
    ],
    "b": [
      1344.93,
      615.16
    ],
    "photos": 2
  },
  {
    "label": "Kitchen screen west wall",
    "a": [
      1316.58,
      619.77
    ],
    "b": [
      1328.07,
      619.59
    ],
    "photos": 2
  },
  {
    "label": "Kitchen screen raised middle",
    "a": [
      1328.13,
      622.81
    ],
    "b": [
      1333.5,
      622.73
    ],
    "photos": 2
  },
  {
    "label": "Kitchen screen east wall",
    "a": [
      1333.45,
      620.04
    ],
    "b": [
      1344.93,
      619.86
    ],
    "photos": 2
  },
  {
    "label": "Quad tall southwest oriel",
    "a": [
      1312.61,
      620.71
    ],
    "b": [
      1316.6,
      620.64
    ],
    "photos": 2
  },
  {
    "label": "Quad west wing arched doors",
    "a": [
      1295.06,
      616.49
    ],
    "b": [
      1311.67,
      616.23
    ],
    "photos": 2
  },
  {
    "label": "Quad smaller east gable",
    "a": [
      1344.93,
      616.15
    ],
    "b": [
      1348.75,
      616.09
    ],
    "photos": 2
  },
  {
    "label": "Charles great hall masonry and tracery",
    "a": [
      1321.18,
      604.32
    ],
    "b": [
      1344.26,
      604.5
    ],
    "photos": 2
  },
  {
    "label": "Charles guest room wing",
    "a": [
      1294.86,
      604.9
    ],
    "b": [
      1311.74,
      605.01
    ],
    "photos": 2
  },
  {
    "label": "Guest room west gable",
    "a": [
      1295.06,
      616.49
    ],
    "b": [
      1294.86,
      604.9
    ],
    "photos": 1
  }
],
  views:[
  {
    "cam": [
      1358.84581,
      1.65,
      668.16619
    ],
    "look": [
      1350.17006,
      4.4526,
      650.36516
    ],
    "fov": 39.50175,
    "ref": "https://live.staticflickr.com/514/18215566258_251afc2e64_b.jpg",
    "label": "Zug55 | Victoria Quad six hall bays and kitchens",
    "imageSize": [
      1024,
      768
    ]
  },
  {
    "cam": [
      1352.25202,
      1.65,
      664.69354
    ],
    "look": [
      1344.18347,
      4.43987,
      646.60722
    ],
    "fov": 53.1711,
    "ref": "https://dalspace.library.dal.ca/bitstreams/c658d6c2-51c7-4fba-987e-8e9d02682c69/download",
    "label": "RAIC 1925 | leaf-off southern elevation",
    "imageSize": [
      987,
      472
    ]
  },
  {
    "cam": [
      1384.33862,
      1.65,
      585.18043
    ],
    "look": [
      1366.65142,
      2.46726,
      594.48069
    ],
    "fov": 43.55999,
    "ref": "https://digitalcollections.vicu.utoronto.ca/rsfilestore/1/2/5/4/9_0939460a40eff48/12549scr_wm_2ad4b2d8a1803c9.jpg?v=1528994176",
    "label": "Victoria University stereo | Charles Street buttresses",
    "imageSize": [
      372,
      360
    ]
  },
  {
    "cam": [
      1280.45019,
      1.65,
      592.48983
    ],
    "look": [
      1296.96685,
      5.3319,
      603.15019
    ],
    "fov": 53.12534,
    "ref": "https://www.acotoronto.ca/images/buildings/Large/BurwashHall1.jpg",
    "label": "Krawczyk | west guest gable and Charles return",
    "imageSize": [
      1000,
      655
    ]
  },
  {
    "cam": [
      1324.7,
      1.65,
      593.4
    ],
    "look": [
      1329.16,
      9.1,
      604.41
    ],
    "fov": 43.5,
    "ref": "https://live.staticflickr.com/3656/3455124742_5c47193620_b.jpg",
    "label": "Loozrboy | close north tracery type",
    "imageSize": [
      1024,
      769
    ]
  }
],
  build:buildHall
};
export default model;
