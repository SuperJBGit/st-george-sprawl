import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';
import { facadeInscription } from '../kit/facadeInscription';

const stone='libraryStone:#c3bdab,#a49e90', trim='stucco:#cabc9e', sash='paint:#e6dec8';
const wood='paint:#64472f', brass='metal:#c8a96a', slate='slate:#65727b';
const centre=243.18, eave=9.03, backX=677.51;
const warm='https://dutoronto.org/images/H1.webp', winter='https://dutoronto.org/images/snow.webp';
const reverse='https://jamesmccreath.ca/wp-content/uploads/2016/10/180_St.George-4.jpg';

function leadedLight(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d:number){
  laboratoryPane(k,f,t,y,w,h,d,y<4);
  for(const x of [t,t+w-.055])k.boxF(f,x,y,.055,h,d+.005,d+.087,sash);
  for(const yy of [y,y+h-.065])k.boxF(f,t+.055,yy,w-.11,.065,d+.008,d+.088,sash);
  for(let i=1;i<3;i++)k.boxF(f,t+w*i/3-.009,y+.065,.018,h-.13,d+.011,d+.024,'metal:#686b63');
  for(let i=1;i<7;i++)k.boxF(f,t+.055,y+h*i/7,w-.11,.018,d+.028,d+.040,'metal:#686b63');
  k.boxF(f,t-.045,y-.09,w+.09,.09,d-.02,d+.13,trim);
}
function bow(k:Kit,start:number,end:number){
  // Six window-bearing facets approximate each continuous swept bay.
  const points:V2[]=[];
  for(let i=0;i<=6;i++){
    const a=-1.08+2.16*i/6;
    points.push([backX+1.62*(Math.cos(a)-Math.cos(1.08))/(1-Math.cos(1.08)),
      (start+end)/2+(end-start)*Math.sin(a)/(2*Math.sin(1.08))]);
  }
  for(let i=1;i<points.length;i++){
    const f=k.edge(...points[i-1],...points[i],[1,0]);
    k.boxF(f,0,.025,f.len,eave-.025,-.075,0,stone);
    for(const [y,h] of [[1.46,1.92],[6.33,1.83]]){
      const w=f.len-.13;
      k.boxF(f,.028,y-.05,f.len-.056,h+.13,.016,.080,trim);
      leadedLight(k,f,(f.len-w)/2,y,w,h,.094);
    }
  }
}
function ball(k:Kit,x:number,z:number,y:number,r:number){
  const p=(a:number,b:number)=>k.rp({cx:x,cz:z,w:1,d:1,rot:0},r*Math.cos(b)*Math.cos(a),r*Math.cos(b)*Math.sin(a),y+r*Math.sin(b));
  for(let j=0;j<6;j++)for(let i=0;i<12;i++){
    const a=2*Math.PI*i/12,c=2*Math.PI*(i+1)/12,b=Math.PI*(j/6-.5),d=Math.PI*((j+1)/6-.5);
    if(j===0)k.face([p(a,b),p(c,d),p(a,d)],trim);
    else if(j===5)k.face([p(a,b),p(c,b),p(a,d)],trim);
    else k.quad(p(a,b),p(c,b),p(c,d),p(a,d),trim);
  }
}
function terrace(k:Kit,f:Frame){
  // Pierced stone rail with eight openings, narrow in the middle like the owner's photographs.
  const half=2.02,lo=5.49,hi=6.02,d=3.12;
  const at=(t:number,y:number,depth:number)=>k.at(f,t,y,depth);
  const border=[[-half,lo],[half,lo],[half,hi],[-half,hi]];
  const holes=Array.from({length:8},(_,i)=>{
    const c=-half+(i+.5)*2*half/8;
    return [[-.10,.05],[.10,.05],[.16,.13],[.12,.23],[.16,.34],[.12,.44],[-.12,.44],[-.16,.34],[-.12,.23],[-.16,.13]].map(([x,y])=>[c+x,lo+y]);
  });
  for(const depth of [d,d-.17])k.face(border.map(([x,y])=>at(x,y,depth)),trim,f.n,holes.map(loop=>loop.map(([x,y])=>at(x,y,depth))));
  for(const loop of holes)for(let i=0;i<loop.length;i++){
    const [a,b]=loop[i],[c,e]=loop[(i+1)%loop.length];k.quad(at(a,b,d),at(c,e,d),at(c,e,d-.17),at(a,b,d-.17),trim);
  }
  k.boxF(f,-half-.07,hi+.004,2*half+.14,.08,d-.23,d+.05,trim);
  for(const x of [-2.20,2.20]){
    k.boxF(f,x-.22,5.49,.44,.68,d-.35,d+.06,trim);
    k.boxF(f,x-.26,6.18,.52,.09,d-.39,d+.10,trim);
    const p=at(x,0,d-.14);ball(k,p.x,p.z,6.46,.195);
  }
}
function entry(k:Kit,f:Frame){
  k.boxF(f,-1.42,.027,2.84,eave-.027,-.14,0,trim);
  k.boxF(f,-.745,.68,1.49,2.76,.035,.085,wood);
  for(const x of [-.60,.045]){
    k.boxF(f,x,.86,.55,1.49,.089,.15,'paint:#795a41');
    leadedLight(k,f,x+.035,2.53,.48,.54,.10);
  }
  for(const x of [-.86,.77])k.boxF(f,x,.69,.09,2.90,.01,.17,trim);
  for(let i=0;i<4;i++)k.boxF(f,-1.85,.025+i*.16,3.7,.157,.19,4.30-i*.33,trim);
  for(const t of [-2.14,2.14]){
    const p=k.at(f,t,0,2.81);
    k.boxF(f,t-.32,.028,.64,.91,2.47,3.15,stone);
    k.boxF(f,t-.36,.945,.72,.11,2.44,3.19,trim);
    k.ngon(p.x,p.z,.265,1.06,4.32,trim,16,trim);
    for(const [y,h,r] of [[1.065,.12,.33],[4.25,.11,.33],[4.365,.10,.38]])
      k.ngon(p.x,p.z,r,y,y+h,trim,16,trim);
  }
  k.quad(k.at(f,-2.47,4.46,.045),k.at(f,-2.47,4.46,3.17),k.at(f,2.47,4.46,3.17),k.at(f,2.47,4.46,.045),wood);
  k.boxF(f,-2.47,4.48,4.94,.64,-.04,3.22,trim);
  k.boxF(f,-2.55,5.13,5.10,.14,-.08,3.31,trim);
  k.boxF(f,-2.62,5.28,5.24,.20,-.09,3.37,trim);
  k.boxF(f,-1.80,4.61,3.60,.38,3.225,3.254,'paint:#284775');
  facadeInscription(k,{...f,u:f.u.clone().negate()},'DELTA UPSILON',0,4.66,.255,3.270,brass,.27);
  const p=k.at(f,0,0,1.68);k.ngon(p.x,p.z,.09,4.18,4.45,wood,10);ball(k,p.x,p.z,4.10,.12);
  terrace(k,f);
  // The detached walk stair leads to a raised landing which descends toward the entry.
  const inner=6.08,run=.29,rise=.128,width=2.26;
  for(let i=0;i<3;i++){
    const outer=inner+(3-i)*run;
    k.boxF(f,-width/2,.027,width,(i+1)*rise,outer-run,outer,trim);
  }
  // The winter photograph shows solid cheeks flanking the lower three risers.
  for(const t of [-width/2-.16,width/2]){
    k.boxF(f,t,.027,.16,3*rise+.04,inner,inner+3*run,trim);
  }
  k.quad(k.at(f,-width/2,.025,4.31),k.at(f,width/2,.025,4.31),
    k.at(f,width/2,.027+3*rise,inner),k.at(f,-width/2,.027+3*rise,inner),trim);
}
const model:BuildingModel={
 name:'Delta Upsilon',overlay:true,
 facades:[
  {label:'St. George · twin limestone bows and central porch',a:[677.21,236.32],b:[677.28,250.02],photos:2},
  {label:'South · first limestone return',a:[677.28,250.02],b:[676.33,250.02],photos:2},
  {label:'North · first limestone return',a:[677.21,236.32],b:[676.26,236.28],photos:1}
 ],
 views:[
  {label:'Chapter · entrance in colour',cam:[693.8,1.72,237.25],look:[678.3,5.65,243.18],fov:64,imageSize:[1024,768],ref:warm},
  {label:'Chapter · winter approach',cam:[702.1,1.68,237.08],look:[678.2,5.67,243.18],fov:56,imageSize:[960,720],ref:winter},
  {label:'McCreath · south bow beyond Zeta Psi',cam:[698.2,1.70,277.1],look:[676.6,5.89,254.9],fov:63,imageSize:[900,600],ref:reverse},
  {label:'Chapter · porch and pierced terrace',cam:[686.1,1.65,243.42],look:[678.65,3.91,243.18],fov:81,imageSize:[820,610],ref:warm}
 ],
 build(k){
  const f=k.edge(backX,centre,backX,centre+1,[1,0]);
  bow(k,236.21,241.78);bow(k,244.58,250.15);entry(k,f);
  for(const [z,n] of [[236.21,-1],[250.15,1]]){
    const g=k.edge(backX,z,676.26,z,[0,n]);k.boxF(g,0,.027,g.len,eave-.027,-.07,.025,stone);
    k.ngon(676.94,z+n*.068,.043,.07,eave-.09,'metal:#635e53',8);
  }
  // East hip rises from a projecting rectangular soffit covering both bows.
  const rf=k.edge(679.68,235.77,679.68,250.60,[1,0]);
  const p=(z:number,h:number,x:number)=>k.at(rf,z,h,x-679.68);
  const a=p(0,9.18,679.68),b=p(rf.len,9.18,679.68),c=p(rf.len,9.18,656.00),d=p(0,9.18,656.00);
  const ridgeN=p(1.48,14.50,673.94),ridgeS=p(rf.len-1.48,14.50,673.94);
  k.quad(a,b,ridgeS,ridgeN,slate);k.quad(c,d,ridgeN,ridgeS,slate);
  k.face([a,ridgeN,d],slate);k.face([b,c,ridgeS],slate);
  k.boxF(f,-7.18,eave+.01,14.36,.18,-1.55,2.19,'paint:#645e52');
  const g=k.edge(678.73,240.61,678.73,245.75,[1,0]);
  k.boxF(g,0,9.89,g.len,2.0,-2.85,.07,trim);
  for(let i=0;i<5;i++)leadedLight(k,g,.12+i*1.00,10.02,.88,1.65,.093);
  for(const t of [0,g.len])k.face([k.at(g,t,9.89,.06),k.at(g,t,11.93,.06),k.at(g,t,13.48,-4.18),k.at(g,t,9.89,-4.18)],trim,g.u);
  k.quad(k.at(g,-.20,11.94,.27),k.at(g,g.len+.20,11.94,.27),k.at(g,g.len+.20,13.49,-4.18),k.at(g,-.20,13.49,-4.18),slate);
 }
};
export default model;
