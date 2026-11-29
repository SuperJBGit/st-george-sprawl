import type { Frame,Kit,V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { cawthraSteps as steps } from '../cawthraEntry';

const brick='brick:#925b4b,#8a7064',redStone='libraryStone:#b28e80,#927969';
const lintel='paint:#a68a72',wood='paint:#a09883';
const cream='paint:#e1dece',shadow='paint:#504b41',shingles='paint:#e4e0cd';
const slate='slate:#666961',glass='glass:#738684',leaded='glass:#738481',rail='paint:#313a33';
const gold='metal:#b79b52',eave=8.73,upperBase=4.62;
const westBody:V2[]=[[711.99,86.82],[726.31,86.88],[726.31,97.20],[725.51,97.20],[725.55,98.86],[720.45,98.94],[720.42,97.63],[713.43,97.66],[713.37,92.76],[711.92,92.72]];
function frame(k:Kit,a:V2,b:V2,n:V2,out=.065){
  const f=k.edge(...a,...b,n);return {...f,o:k.at(f,0,0,out)};
}
function face(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=0){
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function stroke(k:Kit,f:Frame,a:number,b:number,c:number,d:number,width:number,mat:string,depth:number){
  const length=Math.hypot(c-a,d-b);if(length<.00001)return;
  const dx=(d-b)*width/(2*length),dy=(a-c)*width/(2*length);
  k.quad(k.at(f,a+dx,b+dy,depth),k.at(f,c+dx,d+dy,depth),k.at(f,c-dx,d-dy,depth),k.at(f,a-dx,b-dy,depth),mat,f.n);
}
function casing(k:Kit,f:Frame,t:number,y:number,w:number,h:number,doubleHung=true,awning=false){
  k.boxF(f,t-.073,y-.08,w+.146,h+.16,.012,.147,wood);
  face(k,f,t,y,w,h,shadow,.155);face(k,f,t+.055,y+.056,w-.11,h-.112,glass,.168);
  if(doubleHung)face(k,f,t+.023,y+h*.49,w-.046,.060,wood,.187);
  if(awning){
    const lower=y+.10,top=y+h*.34;
    const a=k.at(f,t+.064,top,.176),b=k.at(f,t+w-.064,top,.176);
    const c=k.at(f,t+w-.064,lower,.34),d=k.at(f,t+.064,lower,.34);
    k.quad(a,b,c,d,'glass:#96a8a1',f.n);
    k.quad(c,d,k.at(f,t+.064,lower-.046,.34),k.at(f,t+w-.064,lower-.046,.34),wood,f.n);
  }
}
function glassBank(k:Kit,f:Frame,centre:number,y:number,w:number,h:number,num:number,transom=false){
  const left=centre-w/2,pitch=w/num;
  k.boxF(f,left-.08,y-.115,w+.16,.116,.016,.172,lintel);
  k.boxF(f,left-.09,y+h+.016,w+.18,.154,.023,.184,lintel);
  for(let i=0;i<num;i++){
    const t=left+i*pitch+.067,ww=pitch-.134;
    if(transom) {
      casing(k,f,t,y,ww,h-.64,true,true);casing(k,f,t,y+h-.49,ww,.43,false);
      face(k,f,t+.041,y+h-.457,ww-.082,.354,leaded,.173);
      const pitchX=(ww-.10)/3;
      for(let j=0;j<3;j++){
        const xx=t+.05+j*pitchX,cy=y+h-.28;
        for(const dir of [-1,1]){
          stroke(k,f,xx,cy,xx+pitchX/2,cy+dir*.159,.017,wood,.183);
          stroke(k,f,xx+pitchX/2,cy+dir*.159,xx+pitchX,cy,.017,wood,.183);
        }
      }
    }else casing(k,f,t,y,ww,h,true,true);
  }
}
function scallops(k:Kit,f:Frame,t:number,y:number,w:number,h:number){
  // Slender rounded courses tie the 2017 cream-painted upper oriel and gabled bay together.
  const count=Math.max(1,Math.round(w/.238)),pitch=w/count,rise=.16,rows=Math.floor(h/rise);
  for(let row=0;row<rows;row++){
    for(let i=0;i<=count;i++){
      const left=t+(i-(row%2)*.5)*pitch,right=left+pitch;
      if(left<t-.001 || right>t+w+.001)continue;
      const base=y+row*rise;
      const pts=[[left,base+.12],[left+.12*pitch,base+.055],[left+.34*pitch,base+.014],[left+.66*pitch,base+.014],[right-.12*pitch,base+.055],[right,base+.12]];
      for(let j=0;j<pts.length-1;j++)stroke(k,f,pts[j][0],pts[j][1],pts[j+1][0],pts[j+1][1],.014,'paint:#a39f8f',.020);
    }
  }
}
function cornice(k:Kit,f:Frame,y:number,deep=.18){
  k.boxF(f,0,y-.128,f.len,.070,.025,deep*.75,shadow);
  k.boxF(f,0,y-.054,f.len,.092,.027,deep,wood);
}
function brackets(k:Kit,f:Frame,count:number,y:number){
  for(let i=0;i<count;i++) {
    const t=(i+.5)*f.len/count-.085;
    k.boxF(f,t,y-.30,.17,.16,-.24,-.056,wood);
    k.boxF(f,t-.008,y-.19,.186,.071,-.31,-.024,wood);
    k.boxF(f,t-.015,y-.13,.20,.124,-.36,.029,lintel);
  }
}
function triangle(k:Kit,f:Frame,y:number,peak:number){
  const half=f.len/2;
  k.face([k.at(f,0,y,.015),k.at(f,f.len,y,.015),k.at(f,half,peak,.015)],cream,f.n);
  cornice(k,f,y,.145);
  for(const s of [-1,1]){
    const end=half+s*half;
    stroke(k,f,end,y,half,peak,.192,wood,.135);
    for(let j=1;j<10;j++){
      const u=j/10;
      k.boxF(f,end+(half-end)*u-.038,y+(peak-y)*u-.040,.076,.078,.14,.19,shadow);
    }
    for(const u of [.38,.68]) {
      const t=end+(half-end)*u;
      stroke(k,f,t,y+.047,t,y+(peak-y)*u-.085,.082,shadow,.109);
    }
  }
  stroke(k,f,half,y+.07,half,peak-.14,.090,shadow,.111);
  glassBank(k,f,half,y+.23,1.77,1.32,2);
}
function gabledFront(k:Kit){
  const f=frame(k,[711.78,86.76],[711.72,92.70],[-1,0]);
  const ground=frame(k,westBody[0],westBody[9],[-1,0],.032);
  face(k,ground,0,.037,ground.len,1.52,redStone);
  glassBank(k,ground,3.1,1.71,3.18,2.48,3,true);
  for(const [a,b,n] of [
    [[711.78,86.76],[711.72,92.70],[-1,0]],
    [[711.72,92.70],[713.40,92.75],[0,1]],
    [[714.14,86.76],[711.78,86.76],[0,-1]]
  ] as [V2,V2,V2][]){
    const side=frame(k,a,b,n,.05);
    face(k,side,0,upperBase,side.len,eave-upperBase,shingles);
    cornice(k,side,upperBase+.03,.19);cornice(k,side,eave,.22);
    scallops(k,side,0,upperBase+.13,side.len,.59);scallops(k,side,0,7.85,side.len,.70);
    for(const t of [.026,side.len-.111])k.boxF(side,t,upperBase+.12,.076,eave-upperBase-.25,.028,.089,wood);
    brackets(k,side,Math.max(2,Math.round(side.len/.85)),upperBase+.015);
    if(n[0]===0)casing(k,side,side.len*.5-.39,5.5,.78,2.30,true);
  }
  for(let i=0;i<3;i++)casing(k,f,1.02+i*1.24,5.46,1.13,2.26,true,true);
  triangle(k,f,eave,12.11);
  const r={cx:714.58,cz:89.73,w:6.00,d:6.05};
  k.gable(r,8.92,12.11,slate,undefined,.13);
}
const towerRing:V2[]=[[712.63,95.19],[712.57,96.65],[713.86,97.99],[715.54,98.00],[716.76,96.79],[716.78,95.13],[715.52,93.88],[713.97,94.22]];
const turretCentre:V2=[714.70,95.94];
function crest(k:Kit,f:Frame){
  const c=f.len*.5,y=8.53;
  const coords:V2[]=[[-.42,.31],[-.20,.31],[-.31,.53],[.30,.53],[.19,.31],[.42,.32],[.42,-.31],[.19,-.28],[.29,-.48],[-.28,-.48],[-.18,-.27],[-.42,-.31]];
  k.face(coords.map(([x,z])=>k.at(f,c+x,y+z,.057)),gold,f.n);
  k.face(coords.map(([x,z])=>k.at(f,c+x*.82,y+z*.82,.081)),shadow,f.n);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
    stroke(k,f,c+.155*Math.cos(a),y+.17*Math.sin(a),c+.155*Math.cos(b),y+.17*Math.sin(b),.032,gold,.105);
  }
}
function turret(k:Kit){
  const [cx,cz]=turretCentre;
  k.prism(towerRing,upperBase+.01,11.29,shingles);
  const horizontal=k.edge(0,0,1,0,[0,1]);
  k.face(towerRing.map(([x,z])=>k.at(horizontal,x,upperBase+.008,z)),shadow,k.at(horizontal,0,-1));
  for(let i=0;i<towerRing.length;i++){
    const a=towerRing[i],b=towerRing[(i+1)%towerRing.length],n:V2=[(a[0]+b[0])/2-cx,(a[1]+b[1])/2-cz];
    const f=frame(k,a,b,n,.037);
    if(i<=3 || i===7){
      k.boxF(f,.01,5.24,.097,5.92,.060,.118,wood);
      casing(k,f,.20,5.39,f.len-.40,2.47,true,true);
      casing(k,f,.165,9.26,f.len-.33,1.64,true);
      for(const y of [upperBase+.16,8.00])scallops(k,f,0,y,f.len,y<6?.55:1.12);
      brackets(k,f,3,upperBase+.011);
      if(i===1)crest(k,f);
    }
    for(const y of [upperBase+.07,5.27,7.99,9.13,11.28])cornice(k,f,y,y>11?.26:.105);
    const at=(v:V2,factor:number,y:number)=>k.at(horizontal,cx+(v[0]-cx)*factor,y,cz+(v[1]-cz)*factor);
    const rim=1.16;
    k.quad(at(a,1.005,11.19),at(b,1.005,11.19),at(b,rim,11.35),at(a,rim,11.35),shadow);
    k.quad(at(a,rim,11.35),at(b,rim,11.35),at(b,.82,12.28),at(a,.82,12.28),slate);
    k.face([at(a,.82,12.28),at(b,.82,12.28),k.at(horizontal,cx,16.31,cz)],slate);
  }
  k.ngon(cx,cz,.046,16.29,16.50,shadow,8,shadow);
}
function houseLetters(k:Kit,f:Frame,t:number,y:number,h:number){
  const color='paint:#d6b565',w=h*.78;
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
    stroke(k,f,t+w*.49+Math.cos(a)*w*.46,y+h*.50+Math.sin(a)*h*.30,t+w*.49+Math.cos(b)*w*.46,y+h*.50+Math.sin(b)*h*.30,.037,color,.102);
  }
  stroke(k,f,t+w*.49,y,t+w*.49,y+h,.039,color,.102);
  const x=t+w+.10;
  stroke(k,f,x,y,x,y+h,.042,color,.102);stroke(k,f,x,y+h*.47,x+w*.9,y+h,.040,color,.102);stroke(k,f,x+w*.28,y+h*.64,x+w,y,.042,color,.102);
  const s=x+w+.11;
  for(const [a,b,c,d] of [[1,1,0,1],[0,1,.58,.51],[.58,.51,0,0],[0,0,1,0]])
    stroke(k,f,s+a*w,y+b*h,s+c*w,y+d*h,.043,color,.102);
}
function number163(k:Kit,f:Frame,t:number,y:number){
  const glyph=[[[.06,.73],[.44,1],[.44,0]],[[.91,.93],[.55,1],[.17,.82],[.05,.39],[.16,.1],[.40,0],[.77,.04],[.92,.28],[.78,.52],[.34,.53],[.05,.37]],[[.05,.87],[.29,1],[.72,.99],[.94,.80],[.78,.60],[.41,.5],[.76,.47],[.98,.28],[.83,.07],[.47,0],[.09,.09]]];
  for(let i=0;i<3;i++){
    const x=t+i*.14,path=glyph[i];
    for(let j=1;j<path.length;j++)stroke(k,f,x+path[j-1][0]*.123,y+path[j-1][1]*.215,x+path[j][0]*.123,y+path[j][1]*.215,.019,gold,.119);
  }
}
function baseAndRoof(k:Kit){
  k.prism(westBody,.042,eave,brick);
  const mid=frame(k,[713.37,92.76],[713.43,97.66],[-1,0]);
  face(k,mid,0,.054,mid.len,1.52,redStone,.01);
  for(const y of [4.72,5.66,7.80])k.boxF(mid,0,y,mid.len,.117,.015,.092,wood);
  glassBank(k,mid,3.10,1.70,2.15,2.15,2,true);
  houseLetters(k,mid,.28,7.05,.39);number163(k,mid,4.45,2.37);
  // Hitchcock's 2017 street photograph shows a rimmed oval below the address.
  const plaqueOval = (radiusX: number, radiusY: number, depth: number) =>
    Array.from({ length: 20 }, (_, i) => {
      const angle = i * Math.PI / 10;
      return k.at(mid, 4.65 + radiusX * Math.cos(angle), 1.84 + radiusY * Math.sin(angle), depth);
    });
  k.face(plaqueOval(.184, .105, .017), gold, mid.n);
  k.face(plaqueOval(.163, .084, .023), 'metal:#675136', mid.n);
  const f=frame(k,[713.43,97.66],[720.42,97.63],[0,1],.045);
  face(k,f,0,.045,f.len,1.52,redStone);
  k.boxF(f,0,1.56,f.len,.123,.011,.076,lintel);
  casing(k,f,5.29,5.11,.63,2.44,true);
  // The 2011 south oblique resolves the stepped dark brick panel and a third chimney.
  const mark='brick:#433d37,#52463e';
  for(const [t,y,w,h] of [[3.19,5.74,.39,1.47],[3.57,6.86,.86,.35],[3.57,6.28,.53,.33],[2.96,6.11,.22,.17]])
    face(k,f,t,y,w,h,mark,.031);
  const stack={cx:718.73,cz:97.02,w:.90,d:.62};
  k.box(stack,8.87,13.54,brick);
  for(const [y,w,d,h] of [[12.90,1.03,.74,.15],[13.10,1.13,.80,.17],[13.29,1.22,.87,.23]]){
    k.box({...stack,w,d},y,y+h,brick,lintel);
  }
  for(const x of [718.50,718.95])k.ngon(x,97.02,.12,13.51,13.81,'paint:#ab7963',8,shadow);
  cornice(k,f,eave,.23);
  const mainRoof={cx:719.86,cz:92.22,w:13.23,d:10.88};
  k.hip(mainRoof,8.90,12.03,slate,.10);
  const side=frame(k,[720.13,98.94],[725.55,98.86],[0,1]);
  face(k,side,0,4.32,side.len,eave-4.32,brick);
  const west=frame(k,[720.11,97.45],[720.13,98.94],[-1,0]);
  face(k,west,0,4.28,west.len,eave-4.28,brick);
  casing(k,west,.19,5.15,1.10,2.10,true);
  k.boxF(west,-.086,7.67,west.len+.172,1.02,-.04,.22,shingles);
  const lip=frame(k,[719.85,97.45],[719.87,98.94],[-1,0]);
  scallops(k,lip,.018,7.76,lip.len-.04,.79);
  brackets(k,lip,3,7.68);cornice(k,lip,7.71,.13);cornice(k,lip,eave,.25);
  const g=frame(k,[720.13,98.94],[725.55,98.86],[0,1],.092);
  face(k,g,0,7.80,g.len,eave-7.80,shingles);
  k.gable({cx:722.83,cz:96.89,w:4.12,d:5.46,rot:Math.PI/2},8.88,11.48,slate,shingles,.16);
  cornice(k,g,eave,.22);
}
function porch(k:Kit){
  const s=steps,width=s.south-s.north,start=s.x+s.run*s.count;
  const door=frame(k,[720.46,97.60],[720.46,101.03],[-1,0],.025);
  k.box({cx:722.20,cz:99.39,w:3.45,d:3.42},.041,3.82,brick,shadow);
  face(k,door,0,.98,door.len,2.74,'paint:#624c3b');
  k.boxF(door,.08,.98,.112,2.45,.052,.192,wood);
  k.boxF(door,1.21,.98,.112,2.45,.052,.192,wood);
  k.boxF(door,.08,3.43,1.25,.13,.055,.19,wood);
  face(k,door,.20,1.01,1.0,2.37,'paint:#554234',.079);
  face(k,door,.26,1.55,.88,1.72,'glass:#303936',.096);
  k.boxF(door,.99,1.85,.049,.18,.108,.176,gold);
  casing(k,door,1.65,1.45,1.21,1.57,true);
  const canopy={cx:719.35,cz:99.30,w:2.34,d:3.58};
  k.box(canopy,3.75,3.91,wood,slate);
  for(const z of [97.54,99.24,101.04]){
    k.box({cx:718.24,cz:z,w:.132,d:.13},s.top,3.73,wood,wood);
    k.box({cx:718.32,cz:z,w:.38,d:.179},3.51,3.73,shadow,wood);
  }
  for(let i=0;i<s.count;i++){
    const up=.03+.156*(i+1);
    k.box({cx:s.x+s.run*(i+.5),cz:(s.north+s.south)/2,w:s.run-.003,d:width},.028,up,'concrete:#a29989','paint:#b3aa97');
  }
  k.box({cx:(start+720.47)/2,cz:99.31,w:720.47-start,d:3.45},.029,s.top,redStone,'paint:#b7ad9c');
  const edge=k.edge(s.x,s.south,720.41,s.south,[0,1]);
  for(let i=0;i<7;i++){
    const t=i*.30,up=t<s.count*s.run ? .03+.156*(1+Math.floor(t/s.run)):s.top;
    k.boxF(edge,t,up,.03,.77,-.016,.016,rail);
  }
  stroke(k,edge,0,.95,s.count*s.run,s.top+.78,.046,rail,.026);
  const side=k.edge(start,s.south,start,101.04,[-1,0]);
  for(let i=0;i<8;i++)k.boxF(side,i*side.len/8,s.top,.028,.775,-.015,.015,rail);
  k.boxF(side,0,s.top+.755,side.len,.046,-.023,.023,rail);
  const outer=k.edge(start,101.04,720.45,101.04,[0,1]);
  for(let i=0;i<8;i++)k.boxF(outer,i*outer.len/8,s.top,.028,.775,-.015,.015,rail);
  k.boxF(outer,0,s.top+.755,outer.len,.046,-.023,.023,rail);
}
function north(k:Kit){
  const f=frame(k,[711.94,86.78],[739.90,87.0],[0,-1],.16);
  const z=(x:number)=>x-711.94;
  face(k,f,0,.048,z(714.14),upperBase-.048,brick);
  face(k,f,z(714.14),.048,z(726.3)-z(714.14),8.65,brick);
  face(k,f,z(726.3),.048,z(737.0)-z(726.3),6.64,brick);
  face(k,f,0,.052,z(712.72),1.49,redStone,.016);
  face(k,f,z(726.4),.052,z(736.5)-z(726.4),1.49,'libraryStone:#968678,#827267',.016);
  k.boxF(f,z(726.4),1.53,z(736.5)-z(726.4),.085,.018,.09,lintel);
  cornice(k,{...f,len:z(728.1)},eave,.20);
  // Two substantial projecting chimney breasts and their corbelled caps are visible in the driveway view.
  for(const [x,top] of [[716.46,15.30],[721.83,14.55]]){
    const t=z(x)-.455;
    k.boxF(f,t,1.60,.91,top-1.60,-.52,.216,brick);
    k.boxF(f,t-.062,top-.60,1.034,.19,-.55,.278,lintel);
    k.boxF(f,t-.106,top-.40,1.122,.28,-.60,.315,brick);
    k.boxF(f,t-.13,top-.10,1.17,.115,-.63,.34,shadow);
    for(const px of [x-.245,x+.245])k.ngon(px,86.86,.105,top+.035,top+.35,'paint:#77726b',10,shadow);
  }
  // North face of the west bay and a second projecting box farther along the drive.
  const oriel=frame(k,[723.70,86.29],[726.48,86.31],[0,-1]);
  const prism:V2[]=[[723.70,86.29],[726.48,86.31],[726.46,86.97],[723.70,86.95]];
  k.prism(prism,4.06,8.62,shingles,slate);
  casing(k,oriel,.48,4.78,1.65,2.69,true);cornice(k,oriel,4.12,.14);brackets(k,oriel,5,4.06);
  const wall=frame(k,[726.55,86.91],[736.9,86.99],[0,-1],.205);
  for(const a of [1.26,3.48,5.81,8.12])casing(k,wall,a,1.95,.61,1.31,true);
  for(const a of [1.58,3.72,7.46])casing(k,wall,a,.41,.48,.56,false);
  // A small service canopy reads at grade beneath the projecting upper window.
  const service=frame(k,[725.50,86.9],[727.23,86.92],[0,-1],.215);
  face(k,service,.21,.08,1.02,2.32,'paint:#594a3e',.046);
  const a=k.at(service,-.09,3.0,.10),b=k.at(service,1.69,3.0,.10),c=k.at(service,1.69,2.74,1.08),d=k.at(service,-.09,2.74,1.08);
  k.quad(a,b,c,d,slate);
  for(const t of [.04,1.52]){
    const profile=[[.12,1.64],[.21,1.74],[.29,2.04],[.43,2.26],[.65,2.46],[.96,2.64],[1.04,2.74],[.12,2.94]];
    const a=profile.map(([d,y])=>k.at(service,t,y,d));
    const b=profile.map(([d,y])=>k.at(service,t+.094,y,d));
    k.face(a,wood);k.face(b,wood);
    for(let i=0;i<a.length;i++){const j=(i+1)%a.length;k.quad(a[i],a[j],b[j],b[i],wood);}
  }
}
const model:BuildingModel={
  name:'Phi Kappa Epsilon',overlay:true,
  facades:[
    {label:'St George gabled bay',a:[711.94,86.78],b:[711.84,92.73],photos:4},
    {label:'Lettered brick front and polygonal tower',a:[713.37,92.76],b:[713.43,97.66],photos:4},
    {label:'South return and elevated entrance',a:[713.43,97.66],b:[725.55,98.86],photos:3},
    {label:'North driveway wall, oriel and service canopy',a:[711.94,86.78],b:[739.90,87.00],photos:1}
  ],
  views:[{"cam": [702.8113, 1.6844, 100.9118], "look": [719.3958, 8.4702, 92.0289], "imageSize": [1000, 663], "fov": 89.9832, "label": "St George west front and entry, Hitchcock 2017", "ref": "map-pipeline/reference/photos/phi-kappa-epsilon/hitchcock-front-2017.jpg"}, {"cam": [705.1843, 1.568, 81.7729], "look": [719.6616, 9.198, 93.2703], "imageSize": [1000, 664], "fov": 83.4412, "label": "North drive looking southeast, Hitchcock 2017", "ref": "map-pipeline/reference/photos/phi-kappa-epsilon/hitchcock-north-2017.jpg"}, {"cam": [702.0341, 1.4357, 102.5747], "look": [718.1769, 8.0359, 92.7846], "imageSize": [993, 840], "fov": 59.12, "label": "St George west front before repainting, Snuffy 2012", "ref": "https://live.staticflickr.com/7121/7732886962_8afbd23a5d_b.jpg"}, {"cam": [700.3707, 1.6432, 109.5589], "look": [715.2879, 4.44, 96.5338], "imageSize": [630, 840], "fov": 52.7818, "label": "Southwest approach to porch, jonfholl 2011", "ref": "https://live.staticflickr.com/6220/6326574226_ec49c69405_b.jpg"}],
  build(k){baseAndRoof(k);gabledFront(k);turret(k);porch(k);north(k);}
};
export default model;
