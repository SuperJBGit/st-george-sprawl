import {Vector3} from 'three';
import type {Frame, Kit, V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const brick='brick:#975f50,#80675a', limestone='concrete:#d8cab4', pale='paint:#e3d8c4';
const iron='metal:#393e3e', sash='paint:#dfdacb', glass='glass:#434a46', wood='paint:#453a32';
const up=new Vector3(0,1,0);
type Opening={x:number,y:number,w:number,h:number,arch?:boolean,door?:boolean,basement?:boolean};

function offset(f:Frame,d:number):Frame{return {...f,o:f.o.clone().addScaledVector(f.n,d)};}
function rail(k:Kit,f:Frame,a:number,b:number,y:number,d:number,h:number){
  for(const v of [.09,h])k.boxF(f,a,y+v,b-a,.042,d,d+.052,iron);
  const count=Math.ceil((b-a)/.133);
  for(let i=0;i<=count;i++)k.boxF(f,a+(b-a-.026)*i/count,y+.02,.026,h-.025,d+.008,d+.039,iron);
}
function outline(o:Opening):V2[]{
  const a=o.x-o.w/2,b=o.x+o.w/2,head=o.y+o.h;
  const pts:V2[]=[[a,o.y],[b,o.y],[b,head]];
  if(o.arch)for(let i=1;i<16;i++){
    const t=Math.PI*i/16;pts.push([o.x+.5*o.w*Math.cos(t),head+.48*o.w*Math.sin(t)]);
  }
  pts.push([a,head]);return pts;
}
function wall(k:Kit,f:Frame,top:number,openings:Opening[]){
  const front=(pts:V2[],d:number)=>pts.map(([x,y])=>k.at(f,x,y,d));
  const holes=openings.map(outline);
  k.face(front([[0,.018],[f.len,.018],[f.len,top],[0,top]],0),brick,f.n,holes.map(h=>front(h,0)));
  for(const [index,o] of openings.entries()){
    const a=o.x-o.w/2,b=o.x+o.w/2,head=o.y+o.h;
    const d=o.door?-.32:-.205,pts=holes[index],inner=front(pts,d),outer=front(pts,0);
    k.face(inner,o.door?wood:glass,f.n);
    const midpoint=k.at(f,o.x,o.y+o.h*.52,d/2);
    outer.forEach((p,i)=>{const j=(i+1)%outer.length;k.quad(p,outer[j],inner[j],inner[i],i===0?limestone:brick,midpoint.clone().sub(p));});
    if(o.arch){
      const tympanum:V2[]=[[b,head],...pts.slice(3)];
      k.face(front(tympanum,d+.021),limestone,f.n);
    }
    const frame=o.door?wood:sash;
    for(const x of [a+.015,b-.08])k.boxF(f,x,o.y+.01,.065,o.h-.02,d+.024,d+.095,frame);
    const cols=o.basement?4:o.door?3:3,rows=o.basement?2:o.door?4:6;
    for(let i=1;i<cols;i++)k.boxF(f,a+i*o.w/cols-.015,o.y+.04,.030,o.h-.08,d+.033,d+.072,frame);
    for(let i=1;i<rows;i++)k.boxF(f,a+.056,o.y+i*o.h/rows-.018,o.w-.112,i===rows/2?.067:.035,d+.078,d+.11,frame);
    if(o.door){
      for(const y of [o.y+.18,o.y+o.h*.67])k.boxF(f,a+.065,y,o.w-.13,.076,d+.107,d+.19,wood);
      const transomBase=o.y+o.h*.67+.09;
      k.quad(k.at(f,a+.07,transomBase,d+.019),k.at(f,b-.07,transomBase,d+.019),
        k.at(f,b-.07,head-.07,d+.019),k.at(f,a+.07,head-.07,d+.019),'glass:#776d58',f.n);
      const left=a+.11,width=o.w-.22;
      for(let i=0;i<2;i++){
        const x=left+i*(width/2);const leaf=o.y+o.h*.67;
        k.quad(k.at(f,x,o.y+.36,d+.016),k.at(f,x+width*.47,o.y+.36,d+.016),k.at(f,x+width*.47,leaf-.04,d+.016),k.at(f,x,leaf-.04,d+.016),glass,f.n);
      }
      k.boxF(f,o.x+.14,o.y+1.01,.033,.25,d+.129,d+.225,'metal:#ab9e84');
    }else{
      k.boxF(f,a-.10,o.y-.10,o.w+.20,.098,d+.006,.115,limestone);
      if(!o.basement)k.boxF(f,o.x-.105,head+(o.arch?.48*o.w:0)+.018,.21,.21,.012,.088,limestone);
    }
  }
}
function band(k:Kit,f:Frame,y:number,h:number,d:number,mat:string){
  k.boxF(f,.004,y,f.len-.008,h,.012,d,mat);
}
function eave(k:Kit,f:Frame){
  band(k,f,4.59,.115,.11,limestone);
  band(k,f,8.35,.12,.14,limestone);
  band(k,f,8.58,.16,.44,pale);
  for(let t=.11;t<f.len-.11;t+=.47)k.boxF(f,t,8.39,.10,.18,.078,.351,limestone);
  band(k,f,8.755,.09,.49,'metal:#bcb4a7');
}
function parapet(k:Kit,f:Frame){
  const holes=Array.from({length:6},(_,i)=>[1.43+i*3.11,2.70+i*3.11]);
  let start=0;
  for(const [a,b] of holes){
    k.boxF(f,start,8.853,a-start,.64,-.25,.008,brick);
    for(let i=0;i<6;i++){
      const p=k.at(f,a+.10+i*(b-a-.2)/5,0,-.107);
      for(const [y,h,r] of [[8.86,.10,.072],[8.965,.25,.047],[9.218,.18,.062],[9.40,.09,.074]])
        k.ngon(p.x,p.z,r,y,y+h,pale,8,pale);
    }
    start=b;
  }
  k.boxF(f,start,8.853,f.len-start,.64,-.25,.008,brick);
  k.boxF(f,0,9.50,f.len,.084,-.28,.043,limestone);
  const c=1.598+3*2.708;
  const crest:V2[]=[[c-1.65,9.59],[c+1.65,9.59],[c+1.45,9.74],[c+.95,9.83],[c+.59,9.99],[c-.6,9.99],[c-1.0,9.83],[c-1.47,9.74]];
  k.face(crest.map(([x,y])=>k.at(f,x,y,.018)),brick,f.n);
  k.boxF(f,c-.90,9.626,1.80,.20,.024,.068,limestone);
}
function entrance(k:Kit,f:Frame,c:number,primary:boolean){
  const w=primary?3.27:1.66,depth=primary?1.72:.53,landing=.76;
  for(let i=0;i<5;i++)k.boxF(f,c-w/2+.07,.026,w-.14,.143*(i+1),depth+1.09-i*.257,depth+1.34-i*.257,'concrete:#bcb3a4');
  k.boxF(f,c-w/2,landing-.125,w,.115,-.008,depth+.05,limestone);
  for(const side of [-1,1]){
    const x=c+side*(w/2-.19);
    k.boxF(f,x-.17,.045,.34,.823,.085,depth+.53,limestone);
    if(primary){
      const p=k.at(f,x,0,depth-.18);
      for(const [y,h,r] of [[.87,.23,.245],[1.105,2.47,.17],[3.58,.17,.223],[3.756,.12,.253]])
        k.ngon(p.x,p.z,r,y,y+h,limestone,20,limestone);
    }else k.boxF(f,x-.078,.88,.156,2.86,.035,.26,limestone);
  }
  const y=primary?3.89:3.76;
  k.boxF(f,c-w/2-.08,y,w+.16,primary?.32:.16,-.002,depth+.11,limestone);
  k.boxF(f,c-w/2-.13,y+(primary?.33:.17),w+.26,.12,-.012,depth+.16,pale);
  if(primary){
    const floor=y+.465;
    rail(k,f,c-w/2,c+w/2,floor,depth+.024,.73);
    for(const x of [c-w/2,c+w/2]){const a=k.at(f,x,0,.06),b=k.at(f,x,0,depth);rail(k,k.edge(a.x,a.z,b.x,b.z),0,depth-.06,floor,.012,.73);}
    const p=k.at(f,c,0,.73);k.ngon(p.x,p.z,.116,y-.177,y-.021,'paint:#dfd5ab',8,'paint:#dfd5ab');
  }
}
function patio(k:Kit){
  const f=k.edge(439.11,1098.2,439.22,1080.8),edge=offset(f,.34);
  const opens=Array.from({length:6},(_,i)=>({x:1.22+i*2.86,y:1.27,w:.85,h:1.87}));
  wall(k,edge,5.23,opens);
  const span=6.98,steel='metal:#615b53';
  k.boxF(edge,.01,.03,edge.len-.02,.085,.01,span+.05,'concrete:#a69b90');
  k.boxF(edge,.02,.121,edge.len-.04,.43,.05,.66,'brick:#855e4e,#8c7c6c');
  // The paired patio views show a continuous planted strip below the club sashes.
  for(let i=0;i<37;i++){
    const shrub=k.at(edge,.35+i*.46,0,.52+.07*Math.sin(i*1.7));
    const radius=.30+.06*Math.cos(i*1.3);
    k.dome(shrub.x,shrub.z,radius,.54,.95+.16*Math.sin(i*2.1),
      i%3===0?'paint:#42613a':'paint:#3c5435',7,3);
  }
  for(const [d,y] of [[.10,4.09],[span,2.84]])k.boxF(edge,.006,y,edge.len-.012,.15,d,d+.095,steel);
  for(let i=0;i<=6;i++){
    const t=.10+i*(edge.len-.23)/6;
    k.boxF(edge,t,.118,.102,2.715,span-.002,span+.092,steel);
    const face=(x:number)=>[k.at(edge,x,4.245,.11),k.at(edge,x,3.0,span+.11),k.at(edge,x,2.845,span+.11),k.at(edge,x,4.09,.11)];
    const a=face(t),b=face(t+.09);
    k.face(a,steel,edge.u);k.face(b,steel,edge.u.clone().negate());
    for(let j=0;j<4;j++)k.quad(a[j],a[(j+1)%4],b[(j+1)%4],b[j],steel,j===0?up:undefined);
    if(i<6){
      const end=t+(edge.len-.23)/6;
      k.quad(k.at(edge,t+.10,.71,span+.039),k.at(edge,end-.012,.71,span+.039),k.at(edge,end-.012,2.768,span+.039),k.at(edge,t+.10,2.768,span+.039),'clearGlass:#cad7d6',edge.n);
    }
  }
  for(let j=0;j<6;j++)k.boxF(edge,.15,3.96-j*.034,edge.len-.30,.038,.22+j*.105,.313+j*.105,'paint:#c1b9a8');
  for(const t of [.06,edge.len-.16]){
    const a=k.at(edge,t,0,.17),b=k.at(edge,t,0,span-.02),end=k.edge(a.x,a.z,b.x,b.z);
    k.boxF(end,.015,2.77,end.len-.03,.084,-.035,.058,steel);
    for(const x of [1.14,3.41,5.65])k.boxF(end,x,.127,.06,2.62,-.028,.036,steel);
    for(const [a,b] of [[.04,1.12],[1.22,3.38],[3.49,5.61],[5.73,end.len-.03]]){
      if(a<1 || a>3)k.quad(k.at(end,a,.19),k.at(end,b,.19),k.at(end,b,2.75),k.at(end,a,2.75),'clearGlass:#cbd8d6',end.n);
    }
  }
  for(let t=2.9;t<edge.len-1;t+=4.1){
    const c=k.at(edge,t,0,3.59);k.ngon(c.x,c.z,.083,.124,.83,iron,10);k.boxF(edge,t-.55,.835,1.10,.065,3.02,4.16,'metal:#a59e8f');
    for(const d of [2.47,4.61]){k.boxF(edge,t-.235,.52,.47,.064,d-.21,d+.21,iron);k.boxF(edge,t-.225,.59,.45,.43,d+(d<3?-.21:.17),d+(d<3?-.17:.21),iron);for(const x of [t-.2,t+.17])k.boxF(edge,x,.125,.032,.394,d-.018,d+.018,iron);}
  }
}
const model:BuildingModel={
 name:"Faculty Club",overlay:true,
 views:[{"ref":"https://upload.wikimedia.org/wikipedia/commons/9/9e/University_of_Toronto_Faculty_Club.JPG","label":"Leaf-off Willcocks northwest oblique","cam":[429.2,1.66,1053.4],"look":[448,4.65,1064.1],"fov":72,"imageSize":[1600,1200]},{"ref":"https://www.utoronto.ca/sites/default/files/2018-09-21-faculty-club-exterior-resized.jpg","label":"Main entrance in 2018","cam":[447.9,1.62,1056.2],"look":[448,3.25,1063.9],"fov":66,"imageSize":[750,500]},{"ref":"https://facultyclub.utoronto.ca/wp-content/uploads/2025/03/FC-1.png","label":"Historic northeast approach","cam":[462.6,1.67,1054.3],"look":[447.7,4.35,1064],"fov":72,"imageSize":[796,541]},{"ref":"https://facultyclub.utoronto.ca/wp-content/uploads/2025/02/120829_source_01-1024x683.jpg","label":"West patio toward the south","cam":[434.5,1.63,1081.35],"look":[435.5,2.2,1091.4],"fov":76,"imageSize":[1024,683]},{"ref":"https://pbs.twimg.com/media/FWci2LuXkAIsUHW?format=jpg&name=large","label":"Patio roof looking north","cam":[435.9,1.65,1096.2],"look":[434.7,2.92,1085.6],"fov":86,"imageSize":[2048,1536]},{"ref":"https://www.acotoronto.ca/images/buildings/Large/HD1sRifuAz.jpg","label":"ACO northeast cheek and portico","cam":[462.3,1.63,1048.3],"look":[448.2,4.55,1064.1],"fov":63,"imageSize":[900,732]}],
 facades:[{"label":"Willcocks seven-bay upper wall","a":[438.16,1063.78],"b":[457.81,1064],"photos":2},{"label":"Willcocks central portico","a":[446.31,1063.87],"b":[449.58,1063.91],"photos":2},{"label":"West historic sash return","a":[438.08,1072.22],"b":[438.16,1063.78],"photos":2},{"label":"East brick cheek","a":[457.81,1064],"b":[457.76,1068.8],"photos":2},{"label":"West covered patio","a":[439.11,1098.2],"b":[439.22,1080.8],"photos":2},{"label":"Willcocks parapet and balusters","a":[438.16,1063.78],"b":[457.81,1064],"photos":2},{"label":"Willcocks east stair and door","a":[455.11,1063.96],"b":[456.77,1063.99],"photos":2}],
 build(k){
   const front=offset(k.edge(438.16,1063.78,457.81,1064.00),.45);
   const bays=Array.from({length:7},(_,i)=>1.598+i*2.708);
   const openings:Opening[]=[];
   for(const [i,x] of bays.entries()){
     openings.push({x,y:4.907,w:i%2?1.22:1.065,h:1.805,arch:i%2===1});
     if(i===3 || i===6) openings.push({x,y:.755,w:i===3?1.65:.99,h:i===3?2.91:2.80,door:true});
     else{
       openings.push({x,y:1.37,w:1.11,h:2.02});
       openings.push({x,y:.18,w:1.01,h:.46,basement:true});
     }
   }
   wall(k,front,8.58,openings);
   eave(k,front);parapet(k,front);
   for(const i of [1,5])rail(k,front,bays[i]-.78,bays[i]+.78,4.84,.177,.62);
   entrance(k,front,bays[3],true);entrance(k,front,bays[6],false);
   const west=offset(k.edge(438.08,1072.22,438.16,1063.78),.43);
   wall(k,west,8.58,[{x:west.len-1.69,y:1.37,w:1.01,h:2.02},{x:west.len-1.69,y:4.91,w:1.065,h:1.805},{x:west.len-5.92,y:4.91,w:.94,h:1.805},{x:west.len-5.92,y:1.41,w:.90,h:1.88}]);
   eave(k,west);
   const east=offset(k.edge(457.81,1064.0,457.76,1068.8),.43);
   wall(k,east,8.58,[]);eave(k,east);
   k.boxF(east,3.49,5.01,.28,.25,.018,.21,'metal:#a69e90');
   // Join the offset facings around the two corners so the City atlas cannot appear in the reveal.
   for(const [a,b,w] of [[k.at(west,west.len,0),k.at(front,0,0),8.57],[k.at(front,front.len,0),k.at(east,0,0),8.57]] as const){
     const returnWall=k.edge(a.x,a.z,b.x,b.z);
     wall(k,returnWall,w,[]);eave(k,returnWall);
   }
   k.boxF(west,2.04,8.47,.56,1.62,-.95,-.16,brick);
   k.boxF(west,1.99,10.10,.66,.13,-1.01,-.10,'concrete:#969081');
   patio(k);
 }
};
export default model;
