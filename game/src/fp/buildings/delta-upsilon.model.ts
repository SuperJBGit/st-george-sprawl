import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';
import { facadeInscription } from '../kit/facadeInscription';

const stone='libraryStone:#c6bca5,#b6ab92', trim='stucco:#cabc9e', sash='paint:#e6dec8';
const wood='paint:#64472f', brass='metal:#c8a96a', slate='slate:#65727b';
const centre=243.18, eave=9.03, backX=677.51;
const warm='https://dutoronto.org/images/H1.webp', winter='https://dutoronto.org/images/snow.webp';
const reverse='https://jamesmccreath.ca/wp-content/uploads/2016/10/180_St.George-4.jpg';

function light(k: Kit, f: Frame, t: number, y: number, width: number, height: number, depth: number, leaded: boolean, frameMaterial = sash) {
  const rim = .059;
  laboratoryPane(k, f, t, y, width, height, depth, y < 5);
  for (const side of [t, t + width - rim]) k.boxF(f, side, y, rim, height, depth + .001, depth + .055, frameMaterial);
  for (const rail of [y, y + height - rim]) k.boxF(f, t + rim, rail, width - 2 * rim, rim, depth + .002, depth + .056, frameMaterial);
  if (leaded) {
    const came = 'metal:#6c695c';
    for (let i = 1; i < 4; i++) k.boxF(f, t + width * i / 4 - .007, y + rim, .014, height - 2 * rim, depth + .005, depth + .015, came);
    for (let i = 1; i < 9; i++) k.boxF(f, t + rim, y + height * i / 9 - .007, width - 2 * rim, .014, depth + .018, depth + .028, came);
  }
}

// Open from the front face to the sash seat. Each sloping lining catches light at a different angle.
function reveal(k: Kit, f: Frame, t: number, y: number, w: number, h: number, depth: number, bevel: number, material: string) {
  const rim = [[t,y],[t+w,y],[t+w,y+h],[t,y+h]];
  const seat = [[t+bevel,y+bevel],[t+w-bevel,y+bevel],[t+w-bevel,y+h-bevel],[t+bevel,y+h-bevel]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    k.quad(k.at(f,rim[i][0],rim[i][1],0), k.at(f,rim[j][0],rim[j][1],0),
      k.at(f,seat[j][0],seat[j][1],depth), k.at(f,seat[i][0],seat[i][1],depth), material);
  }
}

function bow(k: Kit, start: number, end: number) {
  const points: V2[] = [];
  for (let i = 0; i <= 6; i++) {
    const angle = -1.08 + 2.16 * i / 6;
    points.push([backX + 1.62 * (Math.cos(angle) - Math.cos(1.08)) / (1 - Math.cos(1.08)),
      (start + end) / 2 + (end - start) * Math.sin(angle) / (2 * Math.sin(1.08))]);
  }
  for (let i = 1; i < points.length; i++) {
    const f = k.edge(...points[i-1], ...points[i], [1,0]);
    const border = .075, bevel = .045, depth = -.148;
    const width = f.len - 2 * border;
    let base = .025;
    for (const [sill, head] of [[1.99,4.52],[6.22,8.39]]) {
      k.boxF(f, 0, base, f.len, sill - base, -.065, 0, stone);
      for (const t of [0, f.len - border]) k.boxF(f, t, sill, border, head - sill, -.065, 0, trim);
      reveal(k, f, border, sill, width, head - sill, depth, bevel, trim);
      light(k, f, border + bevel, sill + bevel, width - 2 * bevel, head - sill - 2 * bevel, depth, true);
      k.boxF(f, border - .013, sill - .068, width + .026, .06, .002, .091, trim);
      base = head;
    }
    k.boxF(f, 0, base, f.len, eave - base, -.065, 0, stone);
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
  // The chapter front shows one timber leaf with two square lights and two tall inset panels.
  const left = -.735, doorWidth = 1.47, floor = .67, doorTop = 3.47, seat = -.141;
  for (const t of [-1.42, -left]) k.boxF(f,t,.027,1.42 + left,doorTop-.027,-.14,0,trim);
  k.boxF(f,-1.42,doorTop,2.84,eave-doorTop,-.14,0,trim);
  k.boxF(f,left,.027,doorWidth,floor-.027,-.14,0,trim);
  reveal(k,f,left,floor,doorWidth,doorTop-floor,seat,.052,'paint:#6e5138');
  const leaf = 'paint:#654229', panel = 'paint:#745438';
  k.boxF(f,-.683,floor+.052,1.366,.25,seat-.03,seat,leaf);
  for (const [t,w] of [[-.683,.135],[-.074,.148],[.548,.135]]) k.boxF(f,t,.972,w,2.32,seat-.031,seat,leaf);
  for (const [y,h] of [[2.255,.22],[3.014,.278]]) k.boxF(f,-.548,y,1.096,h,seat-.016,seat-.004,leaf);
  k.boxF(f,-.683,3.292,1.366,.126,seat-.016,seat-.004,leaf);
  for (const t of [-.548,.074]) {
    k.boxF(f,t,.972,.474,1.283,seat-.045,seat-.032,panel);
    for (const x of [t,t+.44]) k.boxF(f,x,.972,.034,1.283,seat-.03,seat+.008,wood);
    for (const y of [.972,2.21]) k.boxF(f,t+.034,y,.406,.044,seat-.031,seat+.009,wood);
    light(k,f,t,2.475,.474,.539,seat-.035,false,wood);
  }
  k.boxF(f,-.13,2.30,.26,.067,seat+.008,seat+.032,brass);
  k.boxF(f,-.623,1.90,.045,.22,seat+.006,seat+.053,brass);
  for(let i=0;i<4;i++)k.boxF(f,-1.85,.025+i*.16,3.7,.157,.19,4.30-i*.33,trim);
  for(const t of [-2.14,2.14]){
    const p=k.at(f,t,0,2.81);
    k.boxF(f,t-.32,.028,.64,.91,2.47,3.15,stone);
    k.boxF(f,t-.36,.945,.72,.11,2.44,3.19,trim);
    k.ngon(p.x,p.z,.265,1.06,4.32,trim,16,trim);
    for(const [y,h,r] of [[1.065,.12,.33],[4.25,.11,.33],[4.365,.10,.38]])
      k.ngon(p.x,p.z,r,y,y+h,trim,16,trim);
  }
  for(let i=0;i<20;i++) {
    const t=-2.45+i*.245;
    k.boxF(f,t,4.437,.237,.019,.05,3.16,i%3===0?'paint:#704d34':wood);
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
  {label:'Chapter · entrance in colour',cam:[695.7,1.72,243.68],look:[678.6,5.58,243.18],fov:59,imageSize:[1024,768],ref:warm},
  {label:'Chapter · winter approach',cam:[702.1,1.68,237.08],look:[678.2,5.67,243.18],fov:56,imageSize:[960,720],ref:winter},
  {label:'McCreath · south bow beyond Zeta Psi',cam:[698.2,1.70,277.1],look:[676.6,5.89,254.9],fov:63,imageSize:[900,600],ref:reverse},
  {label:'Chapter · porch and pierced terrace',cam:[686.1,1.65,243.42],look:[678.65,3.91,243.18],fov:81,imageSize:[820,610],ref:warm},
  {label:'Porch from clear north tread, supplementary detail',cam:[682.61,1.93,241.95],look:[677.57,2.38,243.18],fov:69,imageSize:[880,660],ref:warm},
  {label:'Lower bow reveal from the approach',cam:[683.66,1.80,242.84],look:[678.76,3.55,239.40],fov:57,imageSize:[880,660],ref:warm},
  {label:'Detached stair, north side of approach',cam:[685.83,1.62,239.13],look:[682.96,.82,243.21],fov:65,imageSize:[880,660],ref:winter}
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
  const dormerSill=10.35, dormerHead=11.77, dormerRim=.048, dormerWidth=.87;
  k.boxF(g,0,9.89,g.len,dormerSill-9.89,-.09,0,trim);
  k.boxF(g,0,dormerHead,g.len,11.89-dormerHead,-.09,0,trim);
  let pier=0;
  for(let i=0;i<5;i++) {
    const edge=.12+i;
    k.boxF(g,pier,dormerSill,edge-pier,dormerHead-dormerSill,-.09,0,trim);
    reveal(k,g,edge,dormerSill,dormerWidth,dormerHead-dormerSill,-.084,dormerRim,trim);
    light(k,g,edge+dormerRim,dormerSill+dormerRim,dormerWidth-2*dormerRim,dormerHead-dormerSill-2*dormerRim,-.084,false);
    k.boxF(g,edge+.424,dormerSill+dormerRim,.02,dormerHead-dormerSill-2*dormerRim,-.08,-.052,sash);
    k.boxF(g,edge+dormerRim,dormerSill+.71,dormerWidth-2*dormerRim,.024,-.049,-.025,sash);
    pier=edge+dormerWidth;
  }
  k.boxF(g,pier,dormerSill,g.len-pier,dormerHead-dormerSill,-.09,0,trim);
  for(const t of [0,g.len])k.face([k.at(g,t,9.89,.06),k.at(g,t,11.93,.06),k.at(g,t,13.48,-4.18),k.at(g,t,9.89,-4.18)],trim,g.u);
  k.quad(k.at(g,-.20,11.94,.27),k.at(g,g.len+.20,11.94,.27),k.at(g,g.len+.20,13.49,-4.18),k.at(g,-.20,13.49,-4.18),slate);
 }
};
export default model;
