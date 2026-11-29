import { Vector3 } from 'three';
import type { BuildingModel, ModelCtx } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';

const brick='brick:#bf8069,#a87b69', older='brick:#a66c55,#906b59';
const metal='metal:#babdbc', pane='glass:#697a80', dark='paint:#393c3c';
const wrap='siding:#558fb3', timber='paint:#28473c', roof='concrete:#868783';
function skin(k:Kit,f:Frame,t:number,y:number,w:number,h:number,m:string,d=0){
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),m,f.n);
}
function glass(k:Kit,f:Frame,t:number,y:number,w:number,h:number,cols:number,rows=1,z=.02){
  k.window(f,t,y,w,h,{z,glass:pane,frame:'paint:#747e80',panes:[cols,rows],surround:'paint:#788184',sw:.064,sill:''});
}
function oldShell(k:Kit,parts:ModelCtx['parts']){
  for(const part of parts){
    for(const ring of part.r){
      for(let i=0;i<ring.length;i+=2){
        const j=(i+2)%ring.length, [x,z]=ring.slice(i,i+2), [xx,zz]=ring.slice(j,j+2);
        const f=k.edge(x,z,xx,zz);
        // Preserve the City boundaries, opening only the two photographed outer arcade faces.
        if(Math.min(x,xx)>677.8 || (Math.min(z,zz)>649 && Math.min(x,xx)>643.39)) continue;
        skin(k,f,0,.008,f.len,part.h-.008,part.h===11.39?older:brick);
      }
    }
    for(let i=0;i<part.t.length;i+=6){
      const points=[0,2,4].map(j=>new Vector3(part.t[i+j],part.h+.007,part.t[i+j+1]));
      k.face(points,roof,new Vector3(0,1,0));
    }
  }
}
function eastRange(k:Kit){
  const f=k.edge(678.50,649.07,677.85,604.09,[1,0]);
  skin(k,f,0,3.66,f.len,7.24,brick);
  for(const y of [3.77,6.98,10.38]) k.boxF(f,.20,y,19.18,.15,.016,.077,older);
  skin(k,f,19.3,.015,f.len-19.3,3.65,brick);
  k.boxF(f,.02,3.52,19.25,.135,-2.38,.034,dark);
  skin(k,f,.06,.025,19.2,3.50,brick,-2.36);
  glass(k,f,1.7,.16,10.54,3.1,6,2,-2.33);
  glass(k,f,13.0,.30,2.15,2.91,2,2,-2.33);
  for(const t of [.12,6.24,12.38,15.20,18.96]) k.boxF(f,t,.01,.54,3.50,-2.35,.07,brick);
  for(const y of [4.05,7.48]){
    glass(k,f,.69,y,5.55,2.86,4);
    for(const t of [21.15,23.57,26.55,28.97,31.95,34.37,37.35,39.77])glass(k,f,t,y+.24,1.57,1.78,2);
  }
  for(const t of [20.8,23.24,26.2,28.64,31.6,34.04,37,39.44])glass(k,f,t,.94,1.69,1.79,2);
  for(const t of [6.56,12.77,19.6])k.boxF(f,t,3.69,.13,7.14,.01,.12,brick);
  k.boxF(f,0,10.93,f.len,.17,-.14,.12,metal);
  const north=k.edge(670.38,604.19,677.85,604.09,[0,-1]);
  skin(k,north,.16,.1,7.09,10.59,brick,.10);
  k.boxF(f,1.48,11.15,8.72,1.08,-4.67,-2.34,'siding:#a7aeb1');
}
function southRange(k:Kit){
  const f=k.edge(678.5,649.07,643.41,649.51,[0,1]);
  const spans=[[0,8.52,10.89],[8.52,18.8,8.54],[18.8,29.17,10.73],[29.17,f.len,8.54]];
  for(const [start,end,h] of spans)skin(k,f,start,3.68,end-start,h-3.68,brick,.026);
  k.boxF(f,.56,3.53,f.len-.56,.14,-2.41,.036,dark);
  skin(k,f,.38,.015,f.len-.38,3.52,brick,-2.38);
  for(const t of [2.7,7.8,13.05,18.57,24.07,29.6])glass(k,f,t,.28,3.12,2.85,3,2,-2.34);
  for(const t of [4.52,9.83,15.15,20.50,25.85,31.22,34.5])k.boxF(f,t,.018,.55,3.50,-2.36,.08,brick);
  for(const y of [4.09,7.48])glass(k,f,.74,y,4.15,2.84,3);
  const link=k.edge(643.42,649.51,647.53,649.46,[0,1]);
  glass(k,link,.10,2.62,3.88,5.10,3,2,.12);
  // The College's Sussex photograph shows two metal-framed leaves east of a fixed sidelight.
  glass(k,link,.10,.15,1.50,2.24,1,1,.08);
  const doorFrame = 'paint:#b5b7ac';
  for (const t of [1.73,2.86]) {
    k.window(link,t,.14,1.025,2.24,{z:.065,glass:'glass:#495d5d',frame:doorFrame,
      panes:[1,1],surround:doorFrame,sw:.045,sill:''});
    skin(k,link,t+.025,.15,.975,.43,doorFrame,.195);
  }
  for (const t of [2.65,2.96]) k.boxF(link,t,.93,.038,.29,.20,.25,metal);
  k.boxF(link,1.67,.085,2.27,.045,.04,.205,doorFrame);
  k.boxF(link,.01,2.48,4.08,.13,-.1,.68,metal);
}
function house(k:Kit){
  const f=k.edge(630.16,650.06,643.43,650.88,[0,1]);
  skin(k,f,0,.04,13.15,7.97,older,.18);
  skin(k,f,0,.055,13.15,1.11,'rubble:#938476,#756b62',.20);
  const front=k.edge(637.99,650.95,643.43,650.88,[0,1]);
  k.gable({cx:640.69,cz:646.2,w:9.55,d:5.49,rot:Math.PI/2},8.55,11.95,'slate:#505453',timber,.24);
  glass(k,front,1.87,9.0,1.61,1.17,2);
  const corners=[[.37,.10],[1.05,.91],[3.73,.91],[4.4,.10]];
  for(let i=1;i<corners.length;i++){
    const a=k.at(front,corners[i-1][0],0,corners[i-1][1]),b=k.at(front,corners[i][0],0,corners[i][1]);
    const face=k.edge(a.x,a.z,b.x,b.z,[i===1?-1:i===3?1:0,1]);
    skin(k,face,0,4.25,face.len,3.72,timber);
    glass(k,face,.12,4.99,face.len-.24,2.45,i===2?2:1);
    k.boxF(face,0,7.93,face.len,.20,-.14,.16,timber);
  }
  k.window(f,5.60,1.05,1.60,3.54,{shape:'round',glass:dark,surround:older,sw:.20,z:.22,sill:''});
  for(const t of [1.62,3.82,10.57])glass(k,f,t,1.36,1.27,2.47,1,2,.22);
  for(const t of [2.14,4.81])glass(k,f,t,4.93,1.24,2.42,1,2,.22);
  for(let i=0;i<5;i++) k.boxF(f,5.38,.016,2.08,.20*(i+1),1.44-i*.26,1.68-i*.26,'concrete:#a19b8e');
  for(const t of [5.36,7.47]){
    for(const d of [.22,1.28]) k.boxF(f,t,1.02-.66*d,.043,.77,d,d+.046,timber);
    k.face([k.at(f,t,1.66,.22),k.at(f,t,.96,1.28),k.at(f,t,1.02,1.28),k.at(f,t,1.72,.22)],timber);
  }
  k.boxF(front,3.91,8.60,.74,3.1,-4.11,-3.34,older);
}
function addition(k:Kit){
  // Diagram-derived positions. This visual model does not change the baked pedestrian footprint.
  const corners:V2[]=[[631,600],[647,602.7],[647,619.25],[646.9,624.21],[631.18,624.31]];
  k.prism(corners,.02,13.52,brick,roof);
  const lane=k.edge(...corners[0],...corners[4],[-1,0]);
  skin(k,lane,.02,.04,lane.len-.04,2.39,dark,.055);
  for(const t of [1.17,6.72,11.59,16.35])glass(k,lane,t,3.88,1.58,8.94,1,3,.08);
  glass(k,lane,20.84,1.06,2.32,10.68,2,3,.09);
  const north=k.edge(...corners[0],...corners[1],[0,-1]);
  skin(k,north,0,.05,north.len,2.39,dark,.055);
  glass(k,north,12.80,2.62,3.18,9.97,2,3,.07);
  k.boxF(north,1.02,13.56,13.82,1.19,-4.91,-.55,dark);
  k.boxF(north,1.10,14.78,13.70,2.95,-4.83,-.64,'siding:#b5b6b0');
  const court=k.edge(...corners[1],...corners[2],[1,0]);
  skin(k,court,0,.08,court.len,13.44,wrap,.06);
  for(const [y,h] of [[.26,2.73],[4.27,1.96],[7.68,2.16],[10.84,2.23]])glass(k,court,.24,y,court.len-.48,h,12,1,.09);
  k.boxF(court,.08,2.86,2.60,9.53,.12,.57,metal);
  glass(k,court,.16,3.03,2.43,9.15,2,3,.59);
  const link=k.edge(647.10,619.24,665.92,619.03,[0,-1]);
  k.boxF(link,0,.025,link.len,10.26,-3.83,0,wrap);
  for(const [y,h] of [[.22,2.65],[4.05,2.07],[7.47,2.12]])glass(k,link,.19,y,link.len-.42,h,12,1,.07);
  glass(k,link,15.31,2.97,3.11,7.08,3,3,.19);
}
const owner='https://innis.utoronto.ca/wp-content/uploads/';
const model:BuildingModel={name:'Innis College',overlay:false,
  facades:[
    {label:'St. George east range',a:[677.85,604.09],b:[678.5,649.07],photos:3},
    {label:'Sussex arcade and southeast return',a:[678.5,649.07],b:[643.41,649.51],photos:2},
    {label:'Victorian house front',a:[630.16,650.06],b:[643.43,650.88],photos:1},
    {label:'Sussex glazed link',a:[643.42,649.51],b:[647.53,649.46],photos:1},
    {label:'bpNichol Lane extension',a:[631,600],b:[631.18,624.31],photos:1},
    {label:'North end of western addition',a:[631,600],b:[647,602.7],photos:2},
    {label:'Innis Green west wing',a:[647,602.7],b:[647,619.25],photos:2},
    {label:'North face of courtyard link',a:[647.1,619.24],b:[665.92,619.03],photos:2}
  ],
  views:[
    {label:'Eriksson winter east elevation',cam:[707,1.65,628],look:[678,5.50,626.8],fov:78,imageSize:[960,720],ref:'https://commons.wikimedia.org/wiki/File:Innis_College_%2850737694691%29.jpg'},
    {label:'SimonP southeast corner',cam:[691,1.65,660],look:[676.1,5.68,644.9],fov:61,imageSize:[960,720],ref:'https://commons.wikimedia.org/wiki/File:Innis_College.JPG'},
    {label:'September overview from residence',cam:[727,26,624],look:[653,9.6,620],fov:61,imageSize:[1000,562],ref:owner+'2026-09-18-2-Sussex-Birds-Eye-from-Residence.jpg'},
    {label:'October Sussex arcade',cam:[646,1.68,654.3],look:[666,3.4,649.3],fov:82,imageSize:[1000,563],ref:owner+'2026-10-22-Construction-Site-Sussex-Avenue.jpg'},
    {label:'Sussex heritage front',cam:[649.5,1.7,662.5],look:[639.7,5.36,649.8],fov:77,imageSize:[1000,667],ref:owner+'About-Innis-College-Feature-1.jpg'},
    {label:'East entrance sidewalk',cam:[684.2,1.67,645.6],look:[678.2,3.49,631.1],fov:81,imageSize:[1000,667],ref:owner+'Find-Us.jpg'},
    {label:'bpNichol northwest corner',cam:[619.1,1.7,588.3],look:[634.1,8.25,604.3],fov:85,imageSize:[1000,563],ref:owner+'2026-10-22-Construction-Site-bpNichol-Lane.jpg'},
    {label:'October court and connecting range',cam:[658,1.7,596.6],look:[650.4,7.38,616.4],fov:87,imageSize:[1000,563],ref:owner+'2026-10-22-Construction-Site-Green.jpg'}
  ],build(k,{parts}){oldShell(k,parts);eastRange(k);southRange(k);house(k);addition(k);}
};
export default model;
