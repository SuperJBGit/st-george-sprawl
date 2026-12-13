import { Vector3 } from 'three';
import type { Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// Stations follow the outside of the City outline; the shared court crosses
// many short survey edges within a single photographed room bay.
function wall(k:Kit, points:V2[]) {
  const distance=[0],normals:V2[]=[];
  for(let i=1;i<points.length;i++){
    const dx=points[i][0]-points[i-1][0],dz=points[i][1]-points[i-1][1],length=Math.hypot(dx,dz);
    distance.push(distance[i-1]+length);normals.push([dz/length,-dx/length]);
  }
  const mitres=points.map((_,i):V2=>{
    const a=normals[Math.max(0,i-1)],b=normals[Math.min(i,normals.length-1)],scale=1+a[0]*b[0]+a[1]*b[1];
    return [(a[0]+b[0])/scale,(a[1]+b[1])/scale];
  });
  const len=distance[distance.length-1];
  function at(t:number,y:number,d:number){
    const j=distance.findIndex((u,i)=>i>0 && u>=t),i=j<0?points.length-2:j-1;
    const u=(t-distance[i])/(distance[i+1]-distance[i]);
    const coord=(n:number)=>points[i][n]*(1-u)+points[i+1][n]*u+d*(mitres[i][n]*(1-u)+mitres[i+1][n]*u);
    return new Vector3(coord(0),y,coord(1));
  }
  function strip(a:number,b:number,lo:number,hi:number,d0:number,d1:number,mat:string){
    if(b-a<.001)return;
    const ts=[a,...distance.filter(t=>t>a+.0001 && t<b-.0001),b];
    for(let i=1;i<ts.length;i++){
      const l=ts[i-1],r=ts[i];
      k.quad(at(l,lo,d0),at(r,lo,d0),at(r,hi,d1),at(l,hi,d1),mat, lo===hi ? new Vector3(0,d1>d0 && mat===deep?-1:1,0) : at(l,0,1).sub(at(l,0,0)));
    }
  }
  const face=(a:number,b:number,lo:number,hi:number,d:number,mat:string)=>strip(a,b,lo,hi,d,d,mat);
  function jamb(t:number,lo:number,hi:number,front:number,back:number,mat:string){
    k.quad(at(t,lo,front),at(t,hi,front),at(t,hi,back),at(t,lo,back),mat);
  }
  return {len,at,face,jamb,strip};
}
type Wall=ReturnType<typeof wall>;
const brick='brick:#a77660,#998475',tan='concrete:#cabba0',trim='concrete:#d4c8af';
const bronze='paint:#4a4540',glass='glass:#303a39',deep='paint:#504b45',wood='paint:#a47b4e';
const front=1.04,roof=14.03;
function recessed(w:Wall,a:number,b:number,lo:number,hi:number,d:number,depth:number,finish=glass,split=.54){
  const back=d-depth;
  w.jamb(a,lo,hi,d,back,tan);w.jamb(b,lo,hi,d,back,tan);
  w.strip(a,b,hi,hi,d,back,deep);w.strip(a-.035,b+.035,lo,lo,back,d+.10,trim);
  w.face(a,b,lo,hi,back,finish);
  for(const t of [a+.012,a+(b-a)*split,b-.072])w.face(t,t+.06,lo+.01,hi-.01,back+.038,bronze);
  w.face(a+.01,b-.01,hi-.065,hi-.01,back+.045,bronze);
  w.face(a+.01,b-.01,lo+.015,lo+.070,back+.045,bronze);
}
function ribbons(w:Wall,a:number,b:number,bays:number,court=false){
  const pitch=(b-a)/bays,levels=[6.12,8.89,11.65],sh=1.15;
  let y=4.88;
  for(const [level,lo] of levels.entries()){
    w.face(a,b,y,lo-.074,front,brick);w.face(a,b,lo-.074,lo,front+.025,trim);
    for(let i=0;i<bays;i++){
      const r=a+(i+1)*pitch, pier=court?.22:.17;
      // The photographed end bay has a continuous pale panel between two short lights.
      const toeEnd=5.56;
      if(court && i===0){
        recessed(w,0,toeEnd,lo,lo+sh,front,.31);
        w.face(.55,toeEnd-1.02,lo+.035,lo+sh-.055,front-.276,'concrete:#c3b091');
      }
      const l=court?Math.max(toeEnd,a+i*pitch):a+i*pitch;
      if(l>=r)continue;
      w.face(l,l+pier,lo,lo+sh,front,tan);
      const start=l+pier;
      recessed(w,start,r-.018,lo,lo+sh,front,court?.31:.235);
      if(court && (i+level)%4===1)w.face(start+.065,start+(r-start)*.32,lo+.08,lo+sh-.10,front-.255,'paint:#967660');
    }
    w.face(a,b,lo+sh,lo+sh+.085,front+.035,trim);y=lo+sh+.085;
  }
  w.face(a,b,y,roof-.11,front,brick);w.face(a,b,roof-.11,roof,front+.035,trim);
  w.strip(a,b,roof,roof,front+.035,-.47,'paint:#8b8880');
}
function huronEntrance(k:Kit,w:Wall,x:number){
  const base=w.at(x,0,0),f=k.edge(base.x,base.z,base.x+.14,base.z+46.03);
  // Six front risers turn into the south approach. Keep the eastern nosing
  // west of x547.16, short of the 2.4 m walk. Landing depth is provisional.
  const silver='metal:#a5a8a9',porch='concrete:#ded7c8',dark='paint:#252529';
  const box=(a:number,y:number,s:number,h:number,b:number,d:number,m:string)=>k.boxF(f,a,y,s,h,b,d,m);
  const top=1.008,step=.168;
  box(-1.19,.012,2.38,.993,.028,.168,brick);
  box(-1.189,top,2.378,2.762,.036,.151,dark);
  for(const j of [-1,1]){
    const t=j*.468;
    box(t-.448,top+.027,.896,2.432,.152,.196,'paint:#97582b');
    box(t-.443,top+.042,.887,.218,.198,.218,bronze);
    box(t-j*.214-.069,1.766,.138,1.506,.197,.226,bronze);
    box(t-j*.214-.048,1.791,.096,1.46,.227,.231,'glass:#734f38');
    box(j*.096-.014,1.868,.028,.417,.219,.274,silver);
    for(const y of [1.875,2.224])box(j*.096-.017,y,.034,.025,.194,.25,silver);
    box(j*1.045-.098,top+.01,.196,2.574,.154,.173,'glass:#292b2b');
  }
  box(-1.18,3.481,2.36,.285,.156,.217,bronze);
  // Brick side reveals and narrow concrete frame on the north.
  box(-1.273,1.014,.084,2.758,.149,1.049,tan);
  box(1.187,1.017,.132,2.756,.146,1.053,brick);
  box(-1.478,1.015,.201,3.483,.609,1.131,trim);
  box(-1.486,3.755,3.019,.154,.131,2.267,porch);
  box(-1.521,3.909,3.118,.505,.105,2.286,trim);
  box(-1.539,4.414,3.156,.064,.095,2.31,porch);
  for(const a of [-.923,.681]){
    box(a,3.694,.391,.06,1.681,2.043,dark);
    box(a+.026,3.618,.337,.076,1.703,2.023,'paint:#fff6c9');
  }
  // Stroke runs on both fascias. Local right points north on the east face.
  const glyph:Record<string,string[]>={
    '3':['1111','0001','0001','0111','0001','0001','1111'],
    '0':['0110','1001','1001','1001','1001','1001','0110'],
    H:['1001','1001','1001','1111','1001','1001','1001'],
    U:['1001','1001','1001','1001','1001','1001','0110'],
    R:['1110','1001','1001','1110','1010','1001','1001'],
    O:['0110','1001','1001','1001','1001','1001','0110'],
    N:['1001','1101','1101','1011','1011','1001','1001'],
    S:['0111','1000','1000','0110','0001','0001','1110'],
    T:['1111','0110','0110','0110','0110','0110','0110']
  };
  for(const side of [false,true]){
    const size=side?.0196:.047;
    let start=side?0:1.337;
    for(const ch of '300 HURON ST'){
      if(ch===' '){start-=size*2;continue;}
      glyph[ch].forEach((row,j)=>{
        for(const hit of row.matchAll(/1+/g)){
          const r=start-(hit.index??0)*size,l=r-size*hit[0].length,y=3.987+(6-j)*.048;
          if(side)box(1.598,y,.037,.0478,1.097-r,1.097-l,dark);
          else box(l,y,r-l,.0478,2.287,2.321,dark);
        }
      });
      start-=size*5.4;
    }
  }
  const left=-3.639,right=1.202;
  for(let i=0;i<6;i++){
    const hi=top-step*i,edge=.604+.229*i,stop=right+.304*i;
    box(left-.014*i,hi-step,stop-left+.014*i,step-.003,.183,edge,'concrete:#9d9d98');
    box(left-.014*i-.01,hi-.034,stop-left+.014*i+.023,.034,.175,edge+.022,trim);
  }
  function rail(a:number,d:number,b:number,q:number){
    const p=w.at(x+a,0,d),r=w.at(x+b,0,q),u=k.edge(p.x,p.z,r.x,r.z);
    for(const t of [0,.5,1]){
      const y=top-.84*t;
      k.boxF(u,t*u.len-.017,y-.033,.034,.967 ,-.019,.019,silver);
    }
    for(const h of [.47,.925]){
      const l=top+h;
      for(const z of [-.019,.019])k.quad(k.at(u,0,l,z),k.at(u,u.len,l-.84,z),k.at(u,u.len,l-.799,z),k.at(u,0,l+.041,z),silver);
      for(const v of [0,.041])k.quad(k.at(u,0,l+v,-.019),k.at(u,u.len,l-.84+v,-.019),k.at(u,u.len,l-.84+v,.019),k.at(u,0,l+v,.019),silver);
    }
  }
  for(const a of [-3.534,-1.466,.917])rail(a,.592,a,1.737);
  rail(1.183,.556,2.701,1.685);
  rail(1.154,.338,2.67,.393);
  box(2.785,.009,1.178,.863,.182,1.127,tan);
  box(2.767,.872,1.21,.058,.177,1.173,trim);
  box(-2.411,1.942,.249,.326,.633,.691,porch);
  box(1.606,1.838,.259,.342,1.046,1.071,porch);
  // Small tree north of the stair in ACO 2. Trunk clear of walk 769.
  const tree=k.edge(546.902,992.21,546.902,993.21);
  k.boxF(tree,-.093,.011,.186,3.158,-.099,.099,'paint:#544635');
  function foliage(cx:number,cy:number,cz:number,a:number,b:number,c:number,material:string){
    const point=(j:number,l:number)=>{
      const angle=j*Math.PI/4+.21*l,scale=[.39,.92,1,.62][l];
      return new Vector3(cx+a*Math.sin(angle)*scale,cy+[-.94,-.52,.23,.81][l]*b,cz+c*Math.cos(angle)*scale);
    };
    for(let j=0;j<8;j++){
      for(let l=0;l<3;l++){
        const p=point(j,l),q=point(j+1,l),r=point(j+1,l+1),t=point(j,l+1);
        const n=p.clone().sub(new Vector3(cx,cy,cz));
        k.face([p,q,r],material,n);k.face([p,r,t],material,n);
      }
      for(const l of [0,3])k.face([point(j,l),point(j+1,l),new Vector3(cx,cy+(l===0?-b:b),cz)],material,new Vector3(0,l===0?-1:1,0));
    }
  }
  foliage(547.484,4.83,992.246,1.072,2.456,1.714,'paint:#536940');
  foliage(547.657,4.35,993.406,1.198,1.745,1.13,'paint:#62804e');
  foliage(547.419,4.044,991.244,.948,1.524,1.068,'paint:#536940');
  // The small stone at the side landing is inside the rack line.
  foliage(546.836,.317,1006.68,.266,.302,.397,'paint:#85817c');
  // Small clipped shrubs in the planted strip, clear of path 769.
  for(const [t,s] of [[-5.443,1.147],[-7.348,1.46],[-10.35,1.141],[-13.39,1.36]]){
    box(t,.063,s,.721,.689,1.464,'paint:#354934');
    box(t+.087,.784,s-.162,.193,.734,1.362,'paint:#56633b');
  }
}
function street(k:Kit,w:Wall,isHuron:boolean){
  const a=isHuron?2.95:.36,b=w.len-(isHuron?3.44:.45),door=b-1.76;
  ribbons(w,a,b,isHuron?12:11);
  for(const [l,r] of [[0,a],[b,w.len]]){
    w.face(l,r,isHuron&&l===b?1.008:.03,15.03,front,brick);
    if(isHuron&&l===b)w.face(door+2.768,r,.016,1.009,front,brick);w.strip(l,r,15.03,15.03,front,-.45,tan);
    w.jamb(l,.03,15.03,front,-.44,brick);w.jamb(r,.03,15.03,front,-.44,brick);
  }
  w.face(a,b,4.53,4.88,front,tan);
  w.strip(a,b,4.529,4.529,.302,front,deep);
  w.jamb(a,.033,4.528,.312,front,brick);
  w.jamb(b,.032,4.526,.306,front,brick);
  if(isHuron){
    const l=a+3.55,r=door-1.43;
    w.face(a,l,.02,4.53,.59,brick);w.face(l,door-3.71,.02,2.68,.62,brick);
    w.face(door-3.71,r,1.012,2.68,.62,brick);
    w.face(door-3.71,r,.013,1.012,.169,brick);
    w.strip(door-3.71,r,1.011,1.011,.163,.622,trim);
    w.jamb(door-3.71,.014,1.011,.154,.622,brick);
    const count=9,pitch=(r-l)/count;
    for(let i=0;i<count;i++){
      const t=l+i*pitch;
      w.face(t,t+.20,2.68,4.53,.67,tan);
      recessed(w,t+.20,t+pitch-.018,2.68,4.35,.67,.27);
      w.face(t+.20,t+pitch,4.35,4.53,.67,tan);
    }
    w.face(r,door-1.19,1.001,4.53,front,tan);w.face(door+1.19,b,1.005,4.53,front,brick);
    w.face(door-1.19,door+1.19,3.78,4.53,front,tan);
    for(let j=0;j<count;j++){
      const t=l+j*pitch;
      w.face(t+.219,t+pitch-.033,4.043,4.312,.453,bronze);
      w.face(t+.217,t+pitch-.044,2.795,2.845,.467,trim);
    }
    w.face(r,door-1.19,.012,1.002,.166,tan);
    w.face(door+1.19,door+2.78,.011,1.009,.167,brick);
    w.face(b,door+2.78,1.006,1.029,front+.003,brick);
    w.strip(door+1.19,door+2.78,1.007,1.007,.136,front,deep);
    w.jamb(r,1.009,4.521,.599,front,trim);
    huronEntrance(k,w,door);
  }else{
    const start=b-9.6;
    w.face(a,start,.02,4.53,.62,brick);w.face(start,b,.02,1.15,.42,brick);
    for(let i=0;i<3;i++){
      const t=start+i*3.2;
      w.face(t,t+.45,1.15,4.53,.72,tan);
      recessed(w,t+.45,t+3.18,1.15,4.47,.72,.40);
    }
    w.jamb(start,1.13,4.48,.401,.729,trim);
  }
}
function corner(k:Kit,a:Wall,b:Wall,height:number){
  const end=a.at(a.len,0,front),start=b.at(0,0,front),origin=b.at(0,0,0);
  const tip=end.clone().add(start).sub(origin),up=new Vector3(0,height,0);
  for(const [l,r] of [[end,tip],[tip,start]])
    k.quad(l,r,r.clone().add(up),l.clone().add(up),brick,l.clone().sub(origin));
  k.face([end.clone().add(up),tip.clone().add(up),start.clone().add(up)],tan,up);
}
// The low wall and planted bank screen the lower openings in the two court obliques.
function courtBank(k:Kit) {
  const bank=wall(k,[[501.2,973.05],[498.8,973.24],[496.37,973.86],[494.12,974.53]]);
  bank.face(0,bank.len,.012,.94,.0,tan);
  for(let i=0;i<6;i++)bank.face(.36+i*1.192,.38+i*1.192,.031,.934,.009,deep);
  for(const t of [0,bank.len])bank.jamb(t,.014,.861,-.211,-2.521,tan);
  bank.face(0,bank.len,.016,.862,-2.52,tan);
  bank.strip(0,bank.len,.94,.94,.05,-.21,trim);
  bank.strip(0,bank.len,.935,.862,-.21,-2.52,'paint:#737d43');
  for(const t of [0,bank.len]){
    bank.jamb(t,.04,.94,0,-.21,tan);
    k.face([bank.at(t,.861,-.21),bank.at(t,.935,-.21),bank.at(t,.862,-2.52)],'paint:#737d43');
  }
}
function court(w:Wall){
  const n=Math.round(w.len/3.64),pitch=w.len/n;
  ribbons(w,0,w.len,n,true);
  w.face(0,w.len,4.53,4.88,front,trim);w.strip(0,w.len,4.53,4.53,.18,front,deep);
  for(let i=0;i<n;i++){
    const b=(i+1)*pitch,fin=.26,t=Math.max(5.56,i*pitch);
    if(i===0){
      w.face(0,5.56,.045,4.53,.19,brick);
      w.jamb(0,.041,4.526,.192,-.302,brick);
      w.jamb(5.56,.042,4.526,.765,.191,tan);

    }
    if(t>=b)continue;
    w.face(t,t+fin,.055,4.53,.78,tan);
    w.jamb(t,.055,4.53,.78,.27,tan);w.jamb(t+fin,.055,4.53,.78,.27,tan);
    const l=t+fin,r=b-.016;
    if(i===23){
      // Photograph shows the court door behind the fin line, opposite the berm.
      const left=l+.38,right=r-.32;
      recessed(w,left,right,.58,3.31,.77,.53,wood,.5);
      for(const u of [left+.15,(left+right)/2+.08])
        w.face(u,u+(right-left)*.39,1.50,3.10,.285,glass);
      w.face(l,left,.055,4.53,.47,brick);w.face(right,r,.055,4.53,.47,brick);
      w.face(left,right,3.31,4.53,.60,brick);
      w.strip(left-.10,right+.10,.58,.58,.23,1.22,trim);
      for(let j=0;j<4;j++){
        const y=.58-j*.145,d=1.22+j*.31;
        w.face(left-.10,right+.10,y-.145,y,d,tan);
        for(const edge of [left-.10,right+.10])w.jamb(edge,y-.145,y-.002,d,.212,tan);
        if(j<3)w.strip(left-.10,right+.10,y-.145,y-.145,d,d+.31,trim);
      }
    }else if(i<3){
      w.face(l,r,.055,4.53,.27,brick);
    }else if(i===11){
      w.face(l,r,.034,4.53,.431,brick);
      w.jamb(r,.034,4.523,.431,.202,brick);
    }else if(i>=27 && i<=29){
      // Norsworthy reverse and the University courtyard photograph show a longer glazed base.
      w.face(l,r,.034,.892,.402,tan);
      recessed(w,l,r,.892,3.934,.719,.378,glass,.48);
      w.face(l,r,3.934,4.53,.491,brick);
      w.face(l+.02,r-.02,1.673,1.857,.619,tan);
      w.strip(l,r,1.675,1.675,.346,.62,deep);
    }else if(i%5===0){
      const edge=l+.44;
      recessed(w,edge,r-.18,.45,3.96,.62,.32);
      w.face(l,edge,.055,4.53,.49,brick);w.face(r-.18,r,.055,4.53,.49,brick);
      w.face(edge,r-.18,.055,.45,.49,tan);w.face(edge,r-.18,3.96,4.53,.49,brick);
    }else{
      const panelEnd=l+(r-l)*.68;
      w.face(l,panelEnd,.055,4.53,.43,brick);
      w.jamb(panelEnd,.055,4.53,.43,.22,brick);
      for(const [lo,hi] of [[.36,1.34],[2.55,3.76]])recessed(w,panelEnd+.002,r,lo,hi,.49,.26);
      for(const [lo,hi] of [[.055,.36],[1.34,2.55],[3.76,4.53]])w.face(panelEnd+.002,r,lo,hi,.49,tan);
    }
  }
}
const huron:V2[]=[[545.22,962.55],[545.36,1008.58]],classic:V2[]=[[494.59,954.73],[532.11,954.9]];
const ac='https://tobuilt.acontario.ca/images/buildings/Large/NewCollegeWetmore';
const owner='https://ncsummer.utoronto.ca/wp-content/uploads/2012/10/IMG_';
const tsa='https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/wetmore-wilson-hall-university-toronto-';
const scott='-toronto-society-architects-scott-norsworthy.jpg';
const model:BuildingModel={
 name:'Wetmore Hall',overlay:true,
 facades:[
   {label:'Huron · residential ribbons',a:huron[0],b:huron[1],photos:3},
   {label:'Huron · stair and wood entrance',a:[545.33,999.22],b:[545.36,1006.51],photos:2},
   {label:'Classic · stepped northeast frontage',a:classic[0],b:classic[1],photos:2},
   {label:'Court · south toe return',a:[519.32,1025.91],b:[513.76,1025.90],photos:2},
   {label:'Court · west-facing residential flank',a:[513.76,1025.90],b:[519.58,1004.32],photos:3},
   {label:'Court · convex east arm',a:[527.02,995.95],b:[532.49,982],photos:2},
   {label:'Court · south-facing head',a:[522.04,971.52],b:[504.49,966.81],photos:3},
   {label:'Court · planted western bend',a:[490.79,968.89],b:[484.76,972.36],photos:2}
 ],
 views:[
  {label:'ACO · Huron brick window bands and stair door',ref:ac+'2.jpg',imageSize:[900,640],cam:[568.88,1.66,996.51],look:[545.7,7.46,996.84],fov:73},
  {label:'University of Toronto · northeast around Huron and Classic',ref:owner+'0015.jpg',imageSize:[960,720],cam:[554.2,1.7,943.2],look:[535.7,7.4,965.2],fov:65},
  {label:'ACO · Classic setback and taller Huron pier',ref:ac+'1.jpg',imageSize:[1000,594],cam:[561,1.7,947],look:[539.85,7.36,968],fov:70},
  {label:'SimonP · leaf-off south toe and fins',ref:'https://upload.wikimedia.org/wikipedia/commons/5/50/Wetmore_Hall.JPG',imageSize:[720,960],cam:[507.8,1.65,1030.73],look:[516.6,6.69,1022.71],fov:78},
  {label:'ACO · curved court brick panels and inset lights',ref:ac+'4.jpg',imageSize:[720,960],cam:[520.21,1.65,996.8],look:[527.06,5.4,993.05],fov:49},
  {label:'Scott Norsworthy · along the court to the planted head',ref:tsa+'01'+scott,imageSize:[990,742],cam:[517.93,1.65,994.01],look:[516.59,5.97,972.1],fov:91},
  {label:'SimonP · winter concave court and paired lower lights',ref:'https://upload.wikimedia.org/wikipedia/commons/0/04/New_College%2C_Toronto.JPG',imageSize:[960,720],cam:[504,1.7,983],look:[501,5.7,966.5],fov:79},
  {label:'University of Toronto · recessed court opening and berm',ref:owner+'0023.jpg',imageSize:[960,720],cam:[495.8,1.7,981.5],look:[506.6,4.21,968.1],fov:66},
  {label:'Scott Norsworthy · reverse along the grassy berm',ref:tsa+'02'+scott,imageSize:[990,742],cam:[487.61,1.65,980.3],look:[498.6,4.43,971.8],fov:79},
  {"label":"Rodrigues 300 Huron","cam":[559.4,1.62,1015.3],"look":[545.5,5.52,1006.94],"fov":79,"imageSize":[1200,830],"ref":"https://www.newcollege.utoronto.ca/wp-content/uploads/300-Huron-St-with-Fall-tree_1200x830.png"},
  {"label":"North approach","cam":[550.11,1.36,994.41],"look":[546.43,2.389,1003.42],"fov":85,"imageSize":[960,600]},
  {"label":"South approach","cam":[550.5,1.37,1010.3],"look":[546,2.71,1003.3],"fov":83,"imageSize":[960,600]},
  {"label":"South face lettering","cam":[547.93,1.4,1006.9],"look":[546.74,3.92,1004.5],"fov":81,"imageSize":[960,600]},
  {"label":"Soffit pair","cam":[547.73,1.32,1003.43],"look":[545.95,3.59,1003.4],"fov":90,"imageSize":[960,600]},
  {"label":"Lower jamb","cam":[547.59,1.31,1001],"look":[545.61,1.93,1003.46],"fov":77,"imageSize":[960,600]},
  {"label":"Huron south turn","cam":[549.78,1.35,1011.23],"look":[545.3,4.17,1007.9],"fov":87,"imageSize":[960,600]},
  {"label":"Classic east return","cam":[540,1.4,949.9],"look":[532,4.56,957],"fov":86,"imageSize":[960,600]},
  {"label":"Huron north turn","cam":[549.56,1.32,956.6],"look":[544,5.09,962],"fov":85,"imageSize":[960,600]},
  {"label":"Toe blade","cam":[518.75,1.42,1032.75],"look":[516.99,4.63,1025.4],"fov":83,"imageSize":[960,600]},
  {"label":"Convex flank","cam":[510.76,1.39,1004.94],"look":[519,3.54,1001],"fov":91,"imageSize":[960,600]},
  {"label":"Court entry","cam":[506.92,1.41,977.44],"look":[505.29,3.27,968.14],"fov":88,"imageSize":[960,600]},
  {"label":"Bank edge","cam":[493,1.4,981],"look":[493,2,974],"fov":91,"imageSize":[960,600]},
  {"label":"Northeast undercroft","cam":[536,1.37,956.52],"look":[532,2.43,959.15],"fov":85,"imageSize":[960,600]},
  {"label":"Window reveals","cam":[548.92,1.42,997],"look":[546,4.04,995],"fov":81,"imageSize":[960,600]}
 ],
 build(k,{parts}){
   const east=wall(k,huron),north=wall(k,classic);
   street(k,east,true);street(k,north,false);
   const shoulder=wall(k,[[545.36,1008.58],[543.68,1008.59]]);
   const end=east.at(east.len,0,front),turn=shoulder.at(0,0,.584),tip=new Vector3(end.x,0,turn.z);
   const up=new Vector3(0,15.03,0);
   for(const [l,r] of [[end,tip],[tip,turn]])k.quad(l,r,r.clone().add(up),l.clone().add(up),brick);
   k.face([end.clone().add(up),tip.clone().add(up),turn.clone().add(up)],tan,up);
   shoulder.face(0,shoulder.len,.015,15.03,.584,brick);
   shoulder.jamb(shoulder.len,.015,15.03,.584,-.1,brick);
   shoulder.strip(0,shoulder.len,15.03,15.03,.584,-.12,tan);
   const pier=wall(k,[[538.78,962.52],[545.22,962.55]]);
   pier.face(0,pier.len,.035,15.03,1.04,brick);pier.strip(0,pier.len,15.03,15.03,1.04,-.42,tan);
   const jog=wall(k,[[532.11,954.9],[532.09,961.27]]);
   corner(k,pier,east,15.03);corner(k,north,jog,roof);
   ribbons(jog,0,jog.len,2);jog.face(0,jog.len,.04,4.53,.40,deep);
   jog.face(0,jog.len,4.53,4.88,front,trim);
   jog.strip(0,jog.len,4.53,4.53,.374,front,deep);
   jog.jamb(0,.022,4.53,.391,front,trim);
   jog.jamb(jog.len,.022,14.03,.21,front,brick);
   for(let i=0;i<3;i++)recessed(jog,.19+2*i,2.08+2*i,1.11,4.403,.677,.197);
   jog.face(0,jog.len,.043,1.111,.579,brick);
   jog.face(0,jog.len,1.11,4.53,.434,deep);
   // ACO photographs 1 and 2 show an ivy-topped wall below the corner.
   const bed=k.edge(538.27,957.43,546.69,957.46);
   k.boxF(bed,0,.018,8.42,1.032,-.36,.006,brick);
   k.boxF(bed,-.023,1.05,8.466,.068,-.375,.038,tan);
   for(let j=0;j<11;j++)k.boxF(bed,j*.749,.944+(j%3)*.057,.764,.321,-.449,.071,'paint:#475b34');
   const endBed=k.edge(546.69,957.46,546.656,962.958);
   k.boxF(endBed,0,.014,5.49,1.031,-.351,.006,brick);
   k.boxF(endBed,0,1.045,5.49,.078,-.389,.043,tan);
   k.boxF(endBed,.02,1.079,5.41,.179,-.406,.063,'paint:#435934');
   // Across the short recessed north connector the stock wall otherwise shows a false vertical window strip.
   // Opaque panels and shallow dark lights at the Classic return.
   for(const y of [6.12,8.89,11.65]){
     jog.face(.249,2.192,y+.04,y+1.097,.859,'concrete:#cabfa9');
     jog.face(3.457,4.531,y+.056,y+1.103,.869,'concrete:#cbbfac');
   }
   for(let j=0;j<6;j++)k.boxF(bed,.38+1.084*j,.027,1.045,.583,-.023,.496,'paint:#354934');
   k.boxF(endBed,1.31,.497,1.79,.364,.012,.049,'concrete:#b7b2a2');
   const link=wall(k,[[532.09,961.31],[538.78,961.34]]);
   link.face(0,link.len,.035,4.52,.22,brick);
   link.face(0,link.len,4.52,12.20,.24,brick);
   link.strip(0,link.len,12.20,12.20,.24,-.32,trim);
   const pierReturn=wall(k,[[538.78,961.34],[538.78,962.52]]);
   pierReturn.face(0,pierReturn.len,.035,15.03,.28,brick);
   const part=parts.find(p=>p.h===13.69 && p.r[0][0]===437.62);
   if(!part)throw Error('Wetmore court needs City part 1080');
   const ring=part.r[0],curve:V2[]=[];
   for(let i=42;i<114;i++)curve.push([ring[2*i],ring[2*i+1]]);
   court(wall(k,curve));courtBank(k);
   const blade=wall(k,[[520.69,1023.92],[519.18,1029.12],[518.39,1028.89],[519.32,1025.91]]);
   blade.face(0,blade.len,.025,15.58,.15,brick);blade.face(5.41,6.19,.04,15.58,.177,tan);
   blade.strip(0,blade.len,15.58,15.58,.15,-.15,tan);
 }
};
export default model;
