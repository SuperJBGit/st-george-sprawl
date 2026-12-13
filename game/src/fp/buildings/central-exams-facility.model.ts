import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { facadeInscription } from '../kit/facadeInscription';
const nw:V2=[941.50,1506.46],sw:V2=[942.61,1571.59],se:V2=[976.69,1571.18],ne:V2=[976.04,1506.05];
const brick='longBrick:#ad9169,#a29883',base='ashlar:#b8ac91',stone='ashlar:#c6b798',trim='paint:#d4c8ad';
const bronze='paint:#393c39',iron='paint:#313534',glass='glass:#506978',up=new Vector3(0,1,0);
type Hole = [number,number,number,number];
function rect(k:Kit,f:Frame,l:number,r:number,y:number,h:number,d:number){
  return [k.at(f,l,y,d),k.at(f,r,y,d),k.at(f,r,h,d),k.at(f,l,h,d)];
}
function panel(k:Kit,f:Frame,l:number,r:number,y:number,h:number,d:number,mat:string,holes:Hole[]=[]){
  k.face(rect(k,f,l,r,y,h,d),mat,f.n,holes.map(([a,b,c,e])=>rect(k,f,a,b,c,e,d)));
}
function side(k:Kit,f:Frame,x:number,y:number,h:number,a:number,b:number,mat:string){
  k.quad(k.at(f,x,y,a),k.at(f,x,y,b),k.at(f,x,h,b),k.at(f,x,h,a),mat);
}
function horizontal(k:Kit,f:Frame,l:number,r:number,y:number,a:number,b:number,mat:string,bottom=false){
  k.quad(k.at(f,l,y,a),k.at(f,r,y,a),k.at(f,r,y,b),k.at(f,l,y,b),mat,bottom?up.clone().negate():up);
}
function light(k:Kit,f:Frame,opening:Hole,face:number,depth:number,cols:number,mat=glass,dark=false){
  const [l,r,y,h]=opening,back=face-depth,frame=dark?'paint:#343b40':bronze;
  side(k,f,l,y,h,face,back,stone);side(k,f,r,y,h,back,face,stone);
  horizontal(k,f,l,r,h,back,face,base,true);horizontal(k,f,l-.08,r+.08,y,back,face+.13,trim);
  panel(k,f,l,r,y,h,back,mat);
  for(let i=0;i<=cols;i++){
    const x=l+.036+i*(r-l-.072)/cols;
    panel(k,f,x-.031,x+.031,y+.025,h-.022,back+.067,frame);
  }
  for(const fraction of dark?[.02,.46,.77,.98]:[.025,.70,.98]){
    const v=y+(h-y)*fraction;panel(k,f,l+.012,r-.012,v-.033,v+.033,back+.073,frame);
  }
  panel(k,f,l-.11,r+.11,h,h+.115,face+.086,stone);
  panel(k,f,l-.08,l,y,h,face+.064,stone);panel(k,f,r,r+.08,y,h,face+.064,stone);
}
function rail(k:Kit,f:Frame,l:number,r:number,y:number,d:number,h:number){
  const count=Math.ceil((r-l)/.135);
  for(let i=0;i<=count;i++){
    const x=l+(r-l)*i/count;
    k.boxF(f,x-.018,y,.036,h,d-.02,d+.02,iron);
  }
  for(const v of [.10,h-.13,h])k.boxF(f,l-.025,y+v,r-l+.05,.046,d-.038,d+.038,iron);
}

const tallRows:[[number,number],[number,number],[number,number],[number,number]]=[[.25,1.88],[2.89,5.94],[7.19,9.59],[10.78,13.02]];
const westGroups=[[25.15,26.89,28.44,29.99],[32.99,34.52,36.05],[39.01,40.56,42.11],[45.06,46.61,48.16],[51.30,52.85,54.4],[57.63,59.17,60.71,62.25]];
const southGroups=[[2.34,3.76,5.18,6.60],[9.45,11.02,12.59],[15.58,17.16,18.74],[21.55,23.13,24.71],[27.54,29.05,30.56,32.07]];
const modern:Hole=[16.62,21.52,.10,4.71],old:Hole=[27.47,29.41,.10,2.76];
function letters(k:Kit,f:Frame,text:string,x:number,y:number,h:number,z:number){
  const right=f.n.clone().cross(up).dot(f.u)<0?1:-1;
  const ff=right>0?f:{...f,o:k.at(f,f.len,0,0),u:f.u.clone().negate()};
  facadeInscription(k,ff,text,right>0?x:f.len-x,y,h,z,iron,h*.77);
}
function numeral(k:Kit,f:Frame,x:number,y:number,h:number,n:number,z:number){
  const paths=n===2?[[0,.88],[.21,1],[.65,.98],[.77,.75],[.66,.55],[.03,.03],[.78,.03]]:[[.8,.98],[.05,.98],[.05,.54],[.55,.58],[.78,.44],[.77,.20],[.53,.03],[.05,.05]];
  for(let i=1;i<paths.length;i++){
    const [a,b]=paths[i-1],[c,d]=paths[i],len=Math.hypot(c-a,d-b),dx=(d-b)/len*.052,dy=(a-c)/len*.052;
    k.quad(k.at(f,x+(a+dx)*h,y+(b+dy)*h,z),k.at(f,x+(c+dx)*h,y+(d+dy)*h,z),k.at(f,x+(c-dx)*h,y+(d-dy)*h,z),k.at(f,x+(a-dx)*h,y+(b-dy)*h,z),iron,f.n);
  }
}
function rosette(k:Kit,f:Frame,x:number,y:number,r:number,z:number){
  for(let i=0;i<8;i++){
    const angle=Math.PI*i/4;
    const point=(t:number,u:number)=>k.at(f,x+r*(t*Math.cos(angle)-u*Math.sin(angle)),y+r*(t*Math.sin(angle)+u*Math.cos(angle)),z);
    k.quad(point(.10,0),point(.55,.17),point(.94,0),point(.55,-.17),'paint:#9d8d75',f.n);
  }
}
function industrial(k:Kit,f:Frame,groups:number[][],doors:Hole[],face:number,west:boolean,l:number,r:number){
  const windows:Hole[]=[],panels:Hole[]=[];
  for(const xs of groups)for(const x of xs)for(const [y,h] of tallRows){
    if(doors.some(([a,b,lo,hi])=>x+.52>a-.13&&x-.52<b+.13&&h>lo&&y<hi))continue;
    if(west&&x<31&&y<2.8)continue;
    windows.push([x-.54,x+.54,y,h]);
  }
  for(const o of windows){
    const [a,b,y]=o;
    light(k,f,o,face,.31,2,glass,true);
    if(y>2)panel(k,f,a-.045,b+.045,y-.105,y-.018,face+.028,base);
    if(y>7 && groups.some(xs=>xs.length>3 && xs.includes((a+b)/2))){
      const x=(a+b)/2;panels.push([x-.13,x+.13,y-.86,y-.48]);
    }
  }
  const all=[...windows,...doors];
  panel(k,f,l,r,.03,14.05,face,brick,all);
  for(const [v,h] of [[1.94,2.24],[2.68,2.88]]){
    let start=l;
    for(const [a,b,y,top] of [...doors].sort((a,b)=>a[0]-b[0])){
      if(v>=top||h<=y)continue;
      panel(k,f,start,a-.012,v,h,face+.036,stone);start=b+.012;
    }
    panel(k,f,start,r,v,h,face+.036,stone);
  }
  for(const [a,b,y,h] of panels)panel(k,f,a,b,y,h,face+.04,base);
  for(const xs of groups){
    for(let i=0;i<xs.length-1;i++){
      const a=xs[i]+.58,b=xs[i+1]-.58;
      panel(k,f,a,b,3.03,14.14,face+.115,brick);
      side(k,f,a,3.03,14.13,face,face+.115,brick);side(k,f,b,3.03,14.13,face+.115,face,brick);
      panel(k,f,a-.027,b+.027,13.96,14.18,face+.14,stone);
    }
  }
  panel(k,f,l,r,14.05,14.16,face-.015,base);horizontal(k,f,l,r,14.16,-.04,face+.09,base);
}
function parapet(k:Kit,f:Frame,groups:number[][],face:number){
  for(const xs of groups){
    const l=xs[0]-.77,r=xs[xs.length-1]+.77,ornate=xs.length>=4;
    const top=ornate?14.49:14.33;
    k.boxF(f,l,14.17,r-l,top-14.17,face-.24,face+.046,brick);
    k.boxF(f,l-.028,top+.012,r-l+.056,.098,face-.26,face+.083,stone);
    for(let i=0;i<xs.length-1;i++){
      const x=(xs[i]+xs[i+1])/2;
      k.boxF(f,x-.112,top+.113,.224,.13,face-.21,face+.122,base);
    }
    if(ornate)for(const x of [l+.28,r-.28]){
      panel(k,f,x-.23,x+.23,top-.26,top-.02,face+.063,base);
      rosette(k,f,x,top-.14,.092,face+.073);
    }
  }
}
function carvedDoor(k:Kit,f:Frame,o:Hole,face:number,numbered:boolean){
  const [l,r,y,h]=o,z=face-.48,c=(l+r)/2;
  side(k,f,l,y,h,face+.16,z,base);side(k,f,r,y,h,z,face+.16,base);
  horizontal(k,f,l,r,h,z,face+.16,base,true);horizontal(k,f,l-.16,r+.16,y,z,face+.22,trim);
  panel(k,f,l,r,y,h,z,numbered?'paint:#6a4631':'paint:#794c38');
  for(const x of [l+.11,c+.07]){
    const width=(r-l)/2-.18;
    if(numbered){
      panel(k,f,x,x+width,y+1.25,h-.28,z+.029,'glass:#465259');
      for(const xx of [x+width/2])panel(k,f,xx-.025,xx+.025,y+1.25,h-.28,z+.062,bronze);
      panel(k,f,x,x+width,y+1.83,y+1.88,z+.063,bronze);
    }
    panel(k,f,x+.16,x+.19,1.07,1.36,z+.09,trim);
    if(numbered){
      for(let i=0;i<2;i++){
        const u=x+.035+i*width*.5;
        panel(k,f,u,u+width*.40,y+.18,y+.88,z+.018,'paint:#705239');
      }
    }
  }
  panel(k,f,c-.019,c+.019,y,h,z+.035,bronze);
  const jamb=numbered?.28:.21;
  for(const x of [l-jamb,r])k.boxF(f,x,y,jamb,h-y+.28,face+.012,face+.17,stone);
  k.boxF(f,l-jamb-.05,h+.29,r-l+2*jamb+.10,.32,face+.02,face+.22,stone);
  k.boxF(f,l-jamb-.12,h+.613,r-l+2*jamb+.24,.088,face+.025,face+.31,'paint:#657b72');
  if(numbered){
    k.boxF(f,l-jamb-.021,h+.01,r-l+2*jamb+.042,.276,face+.027,face+.202,stone);
    const fh=.15,zz=face+.229;
    [2,5,5].forEach((n,i)=>numeral(k,f,c-.78+i*.138,h+.36,fh,n,zz));
    letters(k,f,'MCCAUL ST',c+.24,h+.36,fh,zz);
    for(const x of [l-.47,r+.47]){
      panel(k,f,x-.14,x+.14,h-.30,h+.04,face+.077,stone);
      rosette(k,f,x,h-.12,.13,face+.084);
    }
    for(const x of [l-.12,r+.12])rosette(k,f,x,h+.44,.072,zz);
    panel(k,f,l+.012,r-.012,h-.22,h-.025,z+.085,'paint:#805739');
  }
}
function accessible(k:Kit,f:Frame){
  const [l,r,y,h]=modern,face=.78,back=.22;
  side(k,f,l,y,h,face,back,brick);side(k,f,r,y,h,back,face,brick);horizontal(k,f,l,r,h,back,face,stone,true);
  const split=3.05;
  panel(k,f,l,r,split,h,back-.14,'paint:#7d7360');
  for(const x of [l+.27,l+2.55,r-.29])panel(k,f,x,x+.08,split+.03,h-.03,back-.105,bronze);
  panel(k,f,l,r,split,h,back,'fitzgeraldCourtGlass');
  for(const x of [l+.06,(l+r)/2,r-.06])panel(k,f,x-.037,x+.037,split,h,back+.056,iron);
  k.boxF(f,l-.04,h,r-l+.08,.30,face-.02,face+.045,stone);
  for(const [a,b] of [[l+.07,l+.37],[r-.22,r+.42]]){
    k.boxF(f,a,.085,b-a,split-.085,back+.08,face+.96,iron);
  }
  k.boxF(f,l+.061,split-.14,r-l+.38,.15,back+.07,face+.978,iron);
  for(const x of [l+1.07,r-1.02])horizontal(k,f,x-.075,x+.075,split-.145,face+.24,face+.39,trim,true);
  const a=l+.38,b=r-.23;
  panel(k,f,a,b,y,split-.14,back-.143,'paint:#655d4e');
  const bay=(b-a)/4;
  for(let i=0;i<4;i++){
    const l0=a+i*bay;
    panel(k,f,l0+.08,l0+bay-.08,y+.16,split-.37,back-.122,i%2?'paint:#716859':'paint:#585549');
    panel(k,f,l0+.13,l0+.18,y+.11,split-.27,back-.095,'paint:#3d4140');
  }
  panel(k,f,a,b,y,split-.14,back,'fitzgeraldCourtGlass');
  for(let i=0;i<=4;i++){
    const x=a+(b-a)*i/4;
    panel(k,f,x-.047,x+.047,y,split-.14,back+.081,'paint:#282c2d');
    if(i===2 || i===3){
      k.boxF(f,x-.145,1.00,.039,.53,back+.107,back+.19,'metal:#b7b4a8');
      for(const v of [1.03,1.47])k.boxF(f,x-.132,v,.069,.033,back+.073,back+.184,'metal:#b7b4a8');
    }
  }
  panel(k,f,a,b,y+.025,y+.145,back+.089,bronze);
  panel(k,f,a,b,split-.28,split-.15,back+.085,bronze);
  horizontal(k,f,a,b,.083,back,face+.77,'concrete:#aca99b');
  k.boxF(f,l-.46,.04,.33,.49,.78,1.11,base);
}
function west(k:Kit,f:Frame){
  const face=.78,cut=22.87;
  industrial(k,f,westGroups,[old],face,true,cut,f.len);
  parapet(k,f,westGroups.slice(1),face);
  const windows:Hole[]=[];
  for(const [l,r] of [[1.03,5.51],[7.59,13.12],[16.62,21.52]]){
    for(const [y,h] of [[7.28,9.44],[10.58,12.74]])windows.push([l,r,y,h]);
    if(l<16)for(let i=0;i<3;i++){const step=(r-l)/3;windows.push([l+i*step+.10,l+(i+1)*step-.16,2.72,6.05]);}
  }
  for(const [y,h] of [[.22,2.16],[2.94,5.96],[7.19,9.59],[10.78,13.02]])windows.push([21.81,22.68,y,h]);
  panel(k,f,0,cut,.03,14.05,face,brick,[...windows,modern]);
  for(const o of windows)light(k,f,o,face,.34,o[1]-o[0]>4?6:1);
  for(const [l,r] of [[0,16.58],[21.56,21.78]])for(const [y,h] of [[2.20,2.37],[2.56,2.70]])panel(k,f,l,r,y,h,face+.035,stone);
  accessible(k,f);carvedDoor(k,f,old,face,true);
  panel(k,f,24.54,25.76,1.99,2.68,face+.085,'paint:#36688d');const plaque={...f,o:k.at(f,0,0,.094)};
  facadeInscription(k,plaque,'UNIVERSITY OF TORONTO',25.15,2.48,.060,face,'paint:#dfdfcf',.048);
  facadeInscription(k,plaque,'MCCAUL',25.15,2.07,.063,face,'paint:#dfdfcf',.05);
  // The west tower is separate from the smaller roof boxes behind it.
  const l=22.65,r=26.01,cy=15.38,rad=.46,cx=25.15;const circ=(d:number,radius:number)=>Array.from({length:32},(_,i)=>k.at(f,cx+radius*Math.cos(2*Math.PI*i/32),cy+radius*Math.sin(2*Math.PI*i/32),d));
  k.face(rect(k,f,l,r,14.055,17.85,face+.021),brick,f.n,[circ(face+.021,rad)]);
  k.face(circ(face-.39,rad),'glass:#3a4b52',f.n);
  const inner=circ(face-.39,rad),outer=circ(face+.021,rad);
  for(let i=0;i<32;i++){const j=(i+1)%32;k.quad(inner[i],inner[j],outer[j],outer[i],base);}
  panel(k,f,cx-rad,cx+rad,cy-.023,cy+.023,face-.33,bronze);
  panel(k,f,cx-.018,cx+.018,cy-rad,cy+rad,face-.325,bronze);
  for(let i=0;i<28;i++){
    const a=i*2*Math.PI/28,b=a+2*Math.PI/28-.019;
    const p=(angle:number,r:number)=>k.at(f,cx+r*Math.cos(angle),cy+r*Math.sin(angle),face+.037);
    k.quad(p(a,rad+.012),p(b,rad+.012),p(b,rad+.175),p(a,rad+.175),'brick:#987e57',f.n);
  }
  for(const x of [l,r])side(k,f,x,14.06,17.85,-5.55,face+.021,brick);
  panel(k,f,l,r,14.06,17.85,-5.55,brick);horizontal(k,f,l-.04,r+.04,17.86,-5.59,face+.09,base);
  const sign=k.at(f,13.74,0,1.49);const sf={...f,o:sign,len:1.18};
  for(const x of [0,1.15])k.boxF(sf,x,.04,.035,2.02,0,.05,bronze);
  k.boxF(sf,0,.56,1.18,1.43,-.015,.056,'paint:#d2cfc2');letters(k,sf,'EXAM CENTRE',.59,1.18,.091,.063);
  const xx=.59-((11-.18)/2-1)*.091*.77;
  for(const flip of [0,1]){
    const l=xx,r=xx+.051,lo=1.18,hi=lo+.091;
    k.quad(k.at(sf,l,flip?hi:lo,.068),k.at(sf,r,flip?lo:hi,.068),k.at(sf,r+.006,flip?lo:hi,.068),k.at(sf,l+.006,flip?hi:lo,.068),iron,sf.n);
  }
}
// Intersect the offset wall planes at each street corner in the baked footprint.
function streetCorner(k:Kit,west:Frame,westEnd:number,side:Frame,sideDepth:number){
  const westDepth=.78;
  const t=westEnd+(sideDepth-westDepth*west.n.dot(side.n))/west.u.dot(side.n);
  const sideStart=k.at(west,t,0,westDepth).sub(side.o).dot(side.u);
  return {westEnd:t,sideStart};
}
function lane(k:Kit,f:Frame,start:number){
  const face=.60,end=26.2,holes:Hole[]=[];
  for(const x of [2.36,5.08,8.28,12.98,16.15,20.43,23.46]){
    holes.push([x-.74,x+.74,2.46,7.02],[x-.85,x+.85,9.10,12.6]);
  }
  panel(k,f,start,end,.03,14.05,face,brick,holes);
  for(const o of holes){
    light(k,f,o,face,.32,1,'glass:#3f5154');
    if(o[2]<3){
      panel(k,f,o[0]+.027,o[1]-.027,5.63,6.99,face-.20,iron);
      for(let v=5.66;v<6.96;v+=.146)panel(k,f,o[0]+.03,o[1]-.03,v,v+.051,face-.16,bronze);
    }
  }
  for(const x of [3.78,9.86,14.5,18.87,22.0]){
    panel(k,f,x-.28,x+.28,2.44,13.85,face+.13,brick);side(k,f,x-.28,2.44,13.85,face,face+.13,brick);
  }
  for(const y of [2.12,8.21])panel(k,f,0,end,y,y+.17,face+.043,stone);
  side(k,f,end,.03,14.05,-.035,face,brick);
  k.quad(k.at(f,0,14.05,0),k.at(f,start,14.05,face),k.at(f,end,14.05,face),k.at(f,end,14.05,0),base,up);
  k.boxF(f,.22,.06,end-.44,1.62,face+.07,face+2.09,'concrete:#a19883');
  rail(k,f,.32,end-.42,1.69,face+2.02,.98);
}
const model:BuildingModel={
  name:'Central Exams Facility',overlay:true,facades:[
  {
    "label": "McCaul · industrial sash",
    "a": [
      941.5,
      1506.46
    ],
    "b": [
      942.61,
      1571.59
    ],
    "photos": 4
  },
  {
    "label": "McCaul · loading bay and 255 doors",
    "a": [
      941.77,
      1522.71
    ],
    "b": [
      942.03,
      1536.23
    ],
    "photos": 4
  },
  {
    "label": "Orde · south doors and sash",
    "a": [
      942.61,
      1571.59
    ],
    "b": [
      976.69,
      1571.18
    ],
    "photos": 2
  },
  {
    "label": "North · raised lane walk",
    "a": [
      941.5,
      1506.46
    ],
    "b": [
      967.7,
      1506.15
    ],
    "photos": 2
  },
  {
    "label": "McCaul · round-window tower",
    "a": [
      941.81,
      1529.11
    ],
    "b": [
      941.76,
      1532.4
    ],
    "photos": 3
  }
],views:[
  {
    "label": "University · two McCaul entrances",
    "ref": "https://orientation.engsci.utoronto.ca/wp-content/uploads/2026/06/ExamCentre.jpg",
    "cam": [
      924.65,
      1.68,
      1527.828
    ],
    "look": [
      944.504,
      4.028,
      1528.37
    ],
    "fov": 59.74,
    "imageSize": [
      1000,
      450
    ]
  },
  {
    "label": "University · west entry oblique",
    "ref": "https://orientation.engsci.utoronto.ca/wp-content/uploads/2024/08/EX.jpeg",
    "cam": [
      924.126,
      1.68,
      1512.452
    ],
    "look": [
      939.234,
      6.853,
      1524.493
    ],
    "fov": 55.792,
    "imageSize": [
      800,
      596
    ]
  },
  {
    "label": "ACO · whole McCaul elevation",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/TorontoBoardSupplyBldg1.jpg",
    "cam": [
      921.932,
      1.68,
      1584.227
    ],
    "look": [
      934.669,
      6.303,
      1569.516
    ],
    "fov": 57.707,
    "imageSize": [
      1000,
      655
    ]
  },
  {
    "label": "SimonP · Orde and McCaul in January",
    "ref": "https://upload.wikimedia.org/wikipedia/commons/5/5c/Exam_Centre.JPG",
    "cam": [
      923.486,
      1.68,
      1590.264
    ],
    "look": [
      939.163,
      5.006,
      1578.298
    ],
    "fov": 38.753,
    "imageSize": [
      1100,
      956
    ]
  },
  {
    "label": "ACO · carved 255 McCaul door",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/TorontoBoardSupplyBldg2.jpg",
    "cam": [
      936.0,
      1.68,
      1535.364
    ],
    "look": [
      955.822,
      3.942,
      1533.955
    ],
    "fov": 40.73,
    "imageSize": [
      900,
      684
    ]
  },
  {
    "label": "ACO · circular tower light",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/TorontoBoardSupplyBldg3.jpg",
    "cam": [
      924.65,
      1.68,
      1531.646
    ],
    "look": [
      940.657,
      13.54,
      1533.41
    ],
    "fov": 30.482,
    "imageSize": [
      900,
      772
    ]
  },
  {
    "label": "Transportation · north retaining walk",
    "ref": "https://transportation.utoronto.ca/wp-content/uploads/parking-lot-155-college-st.png",
    "cam": [
      940.62,
      1.72,
      1500.0
    ],
    "look": [
      962,
      3.5,
      1500.7
    ],
    "fov": 76,
    "imageSize": [
      1100,
      550
    ]
  },
  {
    "label": "University news · accessible entrance",
    "ref": "https://www.utoronto.ca/sites/default/files/Exam%20centre%20%28for%20web%20embed%29.jpg",
    "cam": [
      938.99,
      1.68,
      1519.7
    ],
    "look": [
      941.94,
      2.14,
      1524.55
    ],
    "fov": 80,
    "imageSize": [
      1100,
      733
    ]
  }
],
  build(k){
    const w=k.edge(...nw,...sw,[-1,0]),s=k.edge(...sw,...se,[0,1]);
    const n=k.edge(...nw,...ne,[0,-1]);
    const northJoin=streetCorner(k,w,0,n,.60),southJoin=streetCorner(k,w,w.len,s,.72);
    west(k,w);
    const doors:Hole[]=[[10.48,11.56,.085,2.48],[22.60,23.67,.085,2.48]];
    industrial(k,s,southGroups,doors,.72,false,southJoin.sideStart,s.len);
    parapet(k,s,southGroups,.72);
    for(const door of doors)carvedDoor(k,s,door,.72,false);
    side(k,s,s.len,.035,14.16,-.04,.72,brick);
    panel(k,w,w.len,southJoin.westEnd,.03,14.05,.78,brick);
    panel(k,w,northJoin.westEnd,0,.03,14.05,.78,brick);
    k.quad(k.at(w,northJoin.westEnd,14.05,.78),k.at(w,0,14.05,0),k.at(w,22.65,14.05,0),k.at(w,22.65,14.05,.78),base,up);
    lane(k,n,northJoin.sideStart);
  }
};
export default model;
