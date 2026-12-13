import type {BuildingModel} from '../kit/models'

// World 2015. The low College face only. Keep 749, 1528 and City rear 2860 separate.
import type {Frame,V2} from "../kit/kit"
const digits:Record<string,number[]>={
 M:[17,27,21,21,17,17,17], A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],
 K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],N:[17,25,25,21,19,19,17],
 O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
};

// World 321 / OSM 62049194. City part 2753 extends north of its world proxy.
// No shared terrain, trees or collision changes. House 892 is across the open drive.
const model:BuildingModel={
 name:'College and Henry southeast corner',overlay:true,
 facades:[
  {label:'College paired storefronts and dormer',a:[841,1464.2],b:[852.1,1464.1],photos:3},
  {label:'Henry projecting gable and fire escape',a:[841,1464.2],b:[841.2,1477.5],photos:1},
  {label:'East entry stair',a:[852.1,1464.1],b:[852.2,1477.4],photos:2}
 ],
 views:[
  {
    "label": "August 2026, College",
    "cam": [
      846,
      2.5,
      1434.4
    ],
    "look": [
      846,
      3.92,
      1459
    ],
    "fov": 91,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=j6J1I3GIzxpsgjunO9LPrQ&heading=160&pitch=7&fov=86"
  },
  {
    "label": "July 2024, College",
    "cam": [
      848,
      2.5,
      1435
    ],
    "look": [
      848,
      4.54,
      1459
    ],
    "fov": 78,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=lgFGQV2h926uU1K-gjRsPg&heading=160&pitch=7&fov=75"
  },
  {
    "label": "Municipal winter north photograph",
    "cam": [
      846.4,
      2.25,
      1439
    ],
    "look": [
      846.4,
      5.82,
      1459
    ],
    "fov": 42,
    "imageSize": [
      860,
      818
    ],
    "ref": "https://www.toronto.ca/legdocs/mmis/2018/te/bgrd/backgroundfile-113309.pdf#page=19"
  },
  {
    "label": "Henry leaf off",
    "cam": [
      822,
      2.5,
      1488
    ],
    "look": [
      843,
      5.18,
      1477
    ],
    "fov": 99,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=PeiXnGokvnXtGoUSbRawTA&heading=54&pitch=6&fov=90"
  },
  {
    "label": "Drive and separate 67 Henry",
    "cam": [
      829,
      2.5,
      1484
    ],
    "look": [
      845,
      3.61,
      1498
    ],
    "fov": 83,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=PeiXnGokvnXtGoUSbRawTA&heading=119&pitch=4&fov=77"
  }
],
 build(k){
  function write(f:Frame,str:string,X:number,Y:number,W:number,H:number,D:number,M:string){
  const west=f===henry;
  const plane=(x:number,y:number,w:number,h:number,d:number,m:string)=>
    k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);

  function lettering(title:string,x:number,y:number,w:number,h:number,d:number,m:string) {
    const u=w/(title.length*6-1),v=h/7;
    for(let i=0;i<title.length;i++){
      const glyph=digits[title[i]];
      if(!glyph)continue;
      for(let row=0;row<7;row++){
        for(let j=0;j<5;j++){
          if(!(glyph[row]&(16>>j)))continue;
          const start=j;
          while(j<4 && glyph[row]&(8>>j))j++;
          plane(x+(west?(i*6+start)*u:w-(i*6+j+1)*u),y+v*(6-row),u*(j-start+1),v,d,m);
        }
      }
    }
  }

 lettering(str,X,Y,W,H,D,M);
  }
  const cream='litSurface:#e1ce9f',light='litSurface:#e6d6ae',blue='litSurface:#33466c',lip='litSurface:#536788',
    soot='paint:#222328',metal='paint:#292727',pane='litSurface:#53595c',slate='slate:#48474a',
    stone='rubble:#806758,#b6a18a',wood='paint:#493127',red='litSurface:#714139',white='litSurface:#f3eee2',
    cement='concrete:#afa798',green='litSurface:#226443',chilli='litSurface:#c7322e';
  const north=k.edge(840.23,1460.24,852.82,1460.01,[0,-1]);
  const henry=k.edge(840.23,1460.24,840.48,1473.19,[-1,0]);
  const rear=k.edge(841.5,1473.13,841.62,1479.63,[-1,0]);
  const box=(f:Frame,t:number,y:number,w:number,h:number,b:number,d:number,m:string)=>k.boxF(f,t,y,w,h,b,d,m);
  function solid(f:Frame,t:number,y:number,w:number,h:number,b:number,d:number,m:string){
    box(f,t,y,w,h,b,d,m);
    k.quad(k.at(f,t,y,b),k.at(f,t+w,y,b),k.at(f,t+w,y+h,b),k.at(f,t,y+h,b),m);
  }
  function ribbon(f:Frame,points:V2[],b:number,d:number,m:string){
    for(const z of [b,d])k.face(points.map(([x,y])=>k.at(f,x,y,z)),m);
    for(let i=0;i<points.length;i++){
      const a=points[i],c=points[(i+1)%points.length];
      k.quad(k.at(f,...a,b),k.at(f,...c,b),k.at(f,...c,d),k.at(f,...a,d),m);
    }
  }
  function rail(f:Frame,t:number,y:number,end:number,h:number,z:number,thick=.048){
    const n=Math.ceil((end-t)/.235);
    for(let i=0;i<=n;i++){
      const u=i/n,sz=i===0||i===n?thick*1.45:thick*.6;
      solid(f,t+(end-t)*u-sz/2,y+(h-y)*u,sz,.915,z,z+sz,metal);
    }
    for(const dy of [.09,.91])ribbon(f,[[t,y+dy],[end,h+dy],[end,h+dy+thick],[t,y+dy+thick]],z-.012,z+thick,metal);
  }
  function skin(f:Frame,w:number){
    box(f,0,.009,w,8.52,-.36,0,cream);
    box(f,0,.012,w,.51,.003,.062,stone);
    box(f,0,.53,w,.108,.004,.092,light);
    box(f,0,8.25,w,.26,.002,.19,blue);
  }
  function sash(f:Frame,c:number,y:number,w:number,h:number,rows=2,d=.01){
    box(f,c-w/2-.075,y-.059,w+.15,h+.135,d,d+.13,blue);
    box(f,c-w/2,y,w,h,d+.129,d+.139,pane);
    for(const t of [c-w/2,c+w/2-.034])box(f,t,y,.034,h,d+.14,d+.186,soot);
    for(let j=1;j<rows;j++)box(f,c-w/2,y+h*j/rows,w,.053,d+.141,d+.187,soot);
    box(f,c-w/2-.106,y-.103,w+.212,.104,d+.025,d+.23,blue);
    box(f,c-w/2-.095,y+h+.015,w+.19,.082,d+.02,d+.204,light);
  }
  function gable(f:Frame,c:number,y:number,w:number,h:number,d:number,decorated=true){
    const l=c-w/2,r=c+w/2;
    ribbon(f,[[l,y],[r,y],[c,y+h]],d-.51,d,decorated?cream:light);
    for(const x of [l,r]){
      const s=x===l?1:-1;
      ribbon(f,[[x-.14*s,y],[x+.07*s,y-.078],[c+.09*s,y+h],[c-.053*s,y+h+.18]],d-.56,d+.32,blue);
      ribbon(f,[[x-.12*s,y+.037],[x-.073*s,y-.012],[c,y+h+.11],[c-.04*s,y+h+.17]],d+.32,d+.344,lip);
      if(!decorated)continue;
      const t=x+s*w*.259;
      ribbon(f,[[x+.14*s,y+.14],[t,y+.14],[t,y-.78],[t-.18*s,y-.31],[t-.33*s,y-.13],[x+.14*s,y-.04]],d+.018,d+.22,blue);
      for(let i=0;i<5;i++)box(f,Math.min(x,t)+.15+i*(Math.abs(t-x)-.21)/5,y+.14,.039,.10+.123*(s>0?i:4-i),d+.02,d+.139,lip);
    }
    if(!decorated)return;
    ribbon(f,[[c-w*.193,y+h*.55],[c+w*.193,y+h*.55],[c,y+h-.13]],d+.012,d+.049,red);
    box(f,c-w*.228,y+h*.481,w*.456,.124,d+.055,d+.21,blue);
    for(let j=-5;j<=5;j++)box(f,c+j*w*.038-.032,y+h*.47,.064,.14,d+.213,d+.238,lip);
    for(const x of [c-.29,c+.29]){
      for(let i=0;i<7;i++){
        const a=i*Math.PI/4,b=a+.78;
        const point=(t:number,r:number):V2=>[x+r*Math.cos(t),y+h*.638+r*Math.sin(t)];
        ribbon(f,[point(a,.125),point(b,.125),point(b,.174),point(a,.174)],d+.064,d+.092,lip);
      }
      const disk:V2[]=Array.from({length:10},(_,i)=>[x+.094*Math.cos(i*.628),y+h*.638+.094*Math.sin(i*.628)]);
      ribbon(f,disk,d+.058,d+.097,blue);
    }
  }
  skin(north,north.len);
  skin(henry,henry.len);
  skin(rear,rear.len);
  const offset=k.edge(840.48,1473.19,841.55,1473.15,[0,1]);
  skin(offset,offset.len);
  // The bay splays register to the front offsets in the City outline.
  for(const c of [2.75,10.02]){
    solid(north,c-2.39,.026,4.78,8.45,-.07,.992,cream);
    box(north,c-2.38,.015,4.76,.48,.988,1.034,stone);
    const pts:V2[]=[[c-2.29,0],[c-2.16,1.12],[c-1.10,1.63],[c+1.1,1.63],[c+2.16,1.12],[c+2.29,0]];
    for(let i=1;i<pts.length;i++){
      const a=k.at(north,pts[i-1][0],0,pts[i-1][1]),b=k.at(north,pts[i][0],0,pts[i][1]);
      const face=k.edge(a.x,a.z,b.x,b.z,[0,-1]);
      skin(face,face.len);
      if(i>1&&i<5){
        sash(face,face.len/2,1.39,i===3?1.04:.55,2.30,1);
        sash(face,face.len/2,5.38,i===3?.96:.55,2.44,3);
      }
    }
    gable(north,c,8.43,4.64,3.53,1.69);
    box(north,c-1.02,8.26,2.04,2.01,1.67,1.73,cream);
    sash(north,c,8.69,1.06,1.35,2,1.75);
    const q=k.at(north,c,0,-.83);
    k.gable({cx:q.x,cz:q.z,w:4.94,d:4.47,rot:Math.PI/2-.018},8.53,11.94,slate,cream,.06);
  }
  // Centre dormer between the two bay gables.
  const mid=6.34;
  box(north,mid-1.28,8.33,2.56,1.69,-2.11,.48,blue);
  gable(north,mid,10,2.82,1.64,.5,false);
  ribbon(north,[[mid-1.22,10],[mid+1.22,10],[mid,11.43]],.516,.557,blue);
  for(let j=-5;j<=5;j++)box(north,mid+j*.172,10.05,.063,.24,.567,.628,lip);
  for(const t of [mid-.69,mid+.65]){
    ribbon(north,[[t,10.33],[t+.06,10.33],[mid+.03,11.38],[mid-.04,11.38]],.559,.621,lip);
  }
  for(const c of [mid-.58,mid+.58])sash(north,c,8.56,.89,1.28,2,.52);
  k.gable({cx:846.55,cz:1461.05,w:2.78,d:2.77,rot:Math.PI/2-.018},10.02,11.67,slate,blue,.04);
  box(north,4.81,8.05,3.16,.19,.05,.47,blue);
  box(north,4.85,7.96,3.05,.08,.04,.31,lip);
  for(const c of [5.57,7.19]){
    sash(north,c,5.37,.80,2.31,3);
    sash(north,c,.87,1.31,2.97,1,.032);
    box(north,c-.61,3.11,1.22,.085,.195,.23,metal);
    box(north,c-.55,1.01,1.1,2.05,.164,.187,'litSurface:#475459');
    box(north,c-.56,1.51,1.12,.085,.19,.24,metal);
    box(north,c-.56,2.84,1.12,.046,.19,.24,metal);
    box(north,c-.42,2.14,.38,.48,.193,.21,light);
    box(north,c-.42,2.55,.38,.08,.213,.23,chilli);
    box(north,c+.36,1.64,.049,.51,.20,.29,light);
  }
  for(const t of [.21,5.06,7.56,12.32]){
    solid(north,t,.045,.30,8.45,-.115,1.047,cream);
    solid(north,t-.015,.018,.33,.49,-.121,1.076,stone);
  }
  solid(north,-.06,.074,.67,8.43,-.153,.37,cream);
  solid(north,-.065,.069,.69,.505,-.16,.41,stone);
  // Four steps, a shared platform, and iron railings returning to the recessed doors.
  solid(north,3.71,.058,5.26,.79,-.023,.89,cement);
  for(let j=0;j<4;j++)solid(north,4.56,.007,3.53,.198*(4-j),.891+j*.285,1.173+j*.285,cement);
  for(const x of [4.52,8.15]){
    const a=k.at(north,x,0,.86),b=k.at(north,x,0,2.03);
    rail(k.edge(a.x,a.z,b.x,b.z),0,.82,1.28,.074,.01);
  }
  rail(north,3.74,.81,4.49,.81,.88);rail(north,8.18,.81,8.96,.81,.88);
  for(const [x,w,m] of [[.09,6.23,soot],[6.33,6.14,green]] as const){
    solid(north,x,3.90,w,1.37,-.015,1.96,m);
    solid(north,x+.04,3.852,w-.08,.046,.02,1.91,soot);
    for(const dx of [.41,w-.43])box(north,x+dx,3.835,.28,.017,1.40,1.61,white);
  }
  write(north,'DEAR SAIGON',6.53,4.52,5.74,.57,1.972,white);
  write(north,'VIETNAMESE NOODLE BAR',6.71,4.06,5.39,.254,1.974,white);
  write(north,'FAT',3.93,4.16,1.93,.91,1.983,chilli);
  write(north,'BASTARD',.50,4.63,3.21,.47,1.978,white);
  box(north,.48,4.04,3.32,.45,1.969,1.991,chilli);
  write(north,'BURRITO CO',.68,4.14,2.93,.235,1.997,white);
  // Hanging sign on the east edge and short west fascia return.
  solid(north,12.28,3.86,.08,1.64,1.76,2.78,green);
  const blade=k.edge(852.6,1458.2,852.61,1457.3,[1,0]);
  for(const y of [3.94,5.36])solid(blade,0,y,.91,.05,-.16,.02,white);
  solid(henry,-1.69,3.91,2.09,1.35,-.21,.012,soot);
  // Henry side: mural, hooded window, upper sash, two-storey projecting bay.
  gable(henry,4.51,8.5,9.04,3.08,.106,false);
  k.gable({cx:846.69,cz:1464.68,w:12.76,d:9.06,rot:-.018},8.50,11.62,slate,cream,.08);
  k.box({cx:850.6,cz:1464.77,w:.58,d:.82},10.65,12.6,'brick:#865044',soot);
  box(henry,.36,1.43,4.43,5.05,.019,.11,soot);
  write(henry,'FAT',1.57,4.12,1.87,.99,.14,white);
  write(henry,'BASTARD',.58,3.12,3.98,.79,.14,white);
  box(henry,.72,2.22,3.66,.72,.111,.142,chilli);
  write(henry,'BURRITO CO',.93,2.42,3.21,.35,.15,white);
  sash(henry,5.55,1.43,1.03,2.37,2,.17);
  ribbon(henry,[[4.77,3.94],[6.34,3.94],[5.55,4.41]],.01,.56,soot);
  sash(henry,5.55,5.55,.86,2.04);
  sash(henry,5.55,8.87,.55,1.36,1,.31);
  box(henry,4.64,1.26,1.81,.18,.023,.54,soot);
  box(henry,4.64,1.38,1.81,2.58,.028,.148,wood);
  const side=k.edge(839.10,1467.24,839.19,1471.51,[-1,0]);
  skin(side,side.len);
  for(const z of [1467.24,1471.51]){
    const s=k.edge(839.13,z,840.52,z,[0,z<1470?-1:1]);skin(s,s.len);
    sash(s,.68,5.53,.66,2.09);
  }
  for(const x of [1.14,3.03])sash(side,x,5.42,.87,2.33,2);
  sash(side,1.14,1.35,.88,2.42);
  sash(side,3.04,.91,1.09,2.91,1);
  gable(side,2.15,8.51,4.43,2.92,.14);
  sash(side,2.15,8.69,.97,1.04,2,.19);
  k.gable({cx:841.54,cz:1469.39,w:4.66,d:4.35},8.55,11.46,slate,cream,.09);
  solid(side,2.06,.029,2.05,.84,.03,1.51,wood);
  for(let i=0;i<4;i++)solid(side,.84+i*.3,.011,.294,.21*(i+1),.022,1.48,wood);
  rail(side,.82,.11,2.12,.87,1.49,.074);rail(side,2.13,.87,4.05,.87,1.49,.074);
  const edge=k.edge(839.2,1471.37,837.65,1471.37,[0,1]);rail(edge,.01,.86,1.45,.86,.011,.077);
  // Rear wall and metal fire escape. Leave the asphalt drive to 67 Henry clear.
  sash(henry,12.02,1.43,.88,2.24);
  sash(henry,12.02,5.49,.91,2.31);
  sash(rear,1.09,4.77,.99,2.64,1);
  sash(rear,3.96,5.39,.87,2.22);
  for(const [t,y] of [[.08,4.59],[2.73,2.26]]){
    solid(rear,t,y,2.18,.16,.04,1.56,metal);
    rail(rear,t,y+.17,t+2.15,y+.17,1.53);
    for(const x of [t+.07,t+2.08])solid(rear,x,.018,.086,y-.013,1.43,1.52,metal);
  }
  for(let i=0;i<11;i++){
    solid(rear,2.22+i*.219,4.49-i*.206,.212,.065,.23,.87,metal);
    solid(rear,4.87+i*.211,2.23-i*.209,.206,.063,.46,1.45,metal);
  }
  rail(rear,2.22,4.56,4.62,2.32,.89);
  rail(rear,4.86,2.32,7.15,.05,1.45);
  const east=k.edge(852.83,1460,852.94,1465.72,[1,0]);
  skin(east,east.len);
  for(let i=0;i<15;i++)solid(east,.26+i*.232,.04+i*.199,.228,.065,.045,.86,metal);
  rail(east,.27,.1,3.68,3.04,.842);
  solid(east,3.71,2.99,1.09,.13,.038,.88,metal);
  // April Henry drive tree. 2.34 m from path 1409. Leave the asphalt and road sign shared.
  const bark='paint:#65554a';
  k.ngon(837.65,1477.60,.53,.013,.072,stone,9,'paint:#635244');
  k.ngon(837.65,1477.60,.173,.05,4.73,bark,8);
  for(let i=0;i<7;i++){
    const a=i*2.4,dx=Math.cos(a),dz=Math.sin(a),base=3.24+i*.173;
    const limb=k.edge(837.65,1477.6,837.65+dx,1477.6+dz);
    ribbon(limb,[[0,base],[1.76,base+4.04],[1.76,base+4.16],[0,base+.32]],-.072,.072,bark);
    const x=837.65+1.48*dx,z=1477.6+1.48*dz;
    k.ngon(x,z,1.27,base+3.16,base+5.12,'paint:#476137',7);
    k.cone(x,z,1.27,base+5.11,base+7.48,'paint:#385038',7);
  }
  k.cone(837.65,1477.6,1.44,8.16,12.69,'paint:#476137',8);
  ribbon(east,[[.25,.027],[3.81,3.089],[3.81,2.88],[.25,.002]],.76,.852,metal);
  // Short green shrub on the tenant side only. Dental planter is across the stair.
  for(const [x,z,r,h] of [[839.94,1461.42,.31,.86],[839.98,1462.04,.35,.73]]){
    k.ngon(x,z,r,.018,h*.56,'paint:#476137',7);
    k.cone(x,z,r,h*.55,h,'paint:#385038',7);
  }
 }
};
export default model;
