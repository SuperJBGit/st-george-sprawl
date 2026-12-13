import {Vector3} from 'three';
import type {Kit, Frame, V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const sill='paint:#929c9b', mullion='paint:#4b5558', liner='paint:#343a3e';
const column='concrete:#d3cfbf', silver='paint:#788182';
const top=56.48, soffit=19.45;
const corners:V2[]=[[1067.78,1389.28],[1109.29,1388.86],[1109.85,1423.12],[1068.34,1423.72]];
const inner:V2[]=[[1070.83,1390.94],[1102.73,1390.61],[1103.23,1419.78],[1071.30,1420.10]];
const point=([x,z]:V2,y:number)=>new Vector3(x,y,z);
const face=(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,mat:string)=>
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,h,d),k.at(f,a,h,d),mat,f.n);
function tower(k:Kit,f:Frame,side:number){
  const cols=side%2===0?13:11, pitch=f.len/cols, floors=9, storey=(top-soffit)/floors;
  // On the photographed west elevation, the clear bands step toward the centre in successive floors.
  const leftEdge=[3,1,2,1,2,1,3,4,6];
  const coatings=['paint:#c0c7c7','paint:#b1bbbd','paint:#d1d4d3'];
  for(let j=0;j<floors;j++){
    const bottom=soffit+j*storey;
    for(let i=0;i<cols;i++){
      const a=i*pitch,b=(i+1)*pitch;
      const clear=side===3?i>=leftEdge[j]&&i<leftEdge[j]+5:side===1?i<6 && j<7:side===2?i>5&&i<9&&j<3:i>7;
      // Full-height opaque spandrels alternate with clearer horizontal strips.
      const field=coatings[side===3?1:j>6?2:0];
      face(k,f,a,b,bottom,bottom+storey*.47,0,field);
      face(k,f,a,b,bottom+storey*.47,bottom+storey*.81,0,clear?'glass:#697b80':field);
      face(k,f,a,b,bottom+storey*.81,bottom+storey,0,field);
      if(clear)face(k,f,a+.12,b-.1,bottom+storey*.51,bottom+storey*.78,.018,'clearGlass:#bcc9c7');
    }
    for(const h of [0,.47,.81])k.boxF(f,.015,bottom+h*storey,f.len-.03,h===0?.081:.044,.012,.084,mullion);
  }
  for(let i=1;i<cols;i++)k.boxF(f,i*pitch-.024,soffit+.06,.048,top-soffit-.08,.01,.072,'paint:#677477');
  k.boxF(f,.014,top-.16,f.len-.028,.18,.013,.107,sill);
}
function atrium(k:Kit,f:Frame,side:number){
  // The photographed doors are in the last east bay, immediately north of the southeast column.
  const nx=side%2===0?14:12,dx=f.len/nx;
  const tinted='fitzgeraldCourtGlass',start=f.len-8.12,end=f.len-2.21;
  if(side===0){face(k,f,0,f.len,.08,soffit-.08,0,'paint:#778486');return;}
  for(let i=0;i<nx;i++){
    const x=i*dx;
    if(side===3 && x>=dx*2){
      face(k,f,x,x+dx,.09,soffit-.08,0,'paint:#768184');
      continue;
    }
    if(side===1 && x+dx>start && x<end){
      if(x<start)face(k,f,x,start,.10,3.23,0,tinted);
      if(x+dx>end)face(k,f,end,x+dx,.10,3.23,0,tinted);
      face(k,f,x,x+dx,3.23,soffit-.05,0,tinted);
    }else face(k,f,x,x+dx,.10,soffit-.05,0,tinted);
    const base=side===1 && x>start && x<end?3.24:.12;
    k.boxF(f,x,base,.061,soffit-base-.10,-.10,.079,mullion);
  }
  const visible=side===3?dx*2:f.len;
  for(const y of [3.25,6.71,10.19,13.66,17.16])k.boxF(f,.014,y,visible-.028,.066,-.077,.070,mullion);
  k.boxF(f,.01,.055,f.len-.02,.13,-.06,.11,sill);
  if(side!==1)return;
  const pitch=(end-start)/4;
  for(let i=0;i<4;i++){
    const t=start+i*pitch;
    face(k,f,t+.035,t+pitch-.045,.15,3.04,-.31,'paint:#465655');
    face(k,f,t+.035,t+pitch-.045,.15,3.04,-.27,'clearGlass:#99b6b3');
    for(const x of [t,t+pitch-.049])k.boxF(f,x,.14,.047,2.91,-.299,-.16,sill);
    k.boxF(f,t+.04,1.07,pitch-.08,.058,-.20,-.085,'metal:#bdc0bb');
    k.boxF(f,t+(i%2===0?pitch-.22:.17),.93,.045,.50,-.16,-.06,'paint:#c3c8c4');
  }
  for(const x of [start-.11,end+.02])k.boxF(f,x,.08,.093,3.13,-.32,.06,mullion);
  k.boxF(f,start-.30,3.18,end-start+.60,.21,-.46,1.49,'paint:#d6d7d0');
}
function pod(k:Kit,cx:number,cz:number,y:number,rx:number,rz:number,height:number){
  const p=(i:number,j:number)=>{
    const a=i*Math.PI/14, lat=-Math.PI/2+j*Math.PI/12;
    const x=rx*Math.cos(a)*Math.cos(lat),z=rz*Math.sin(a)*Math.cos(lat);
    return new Vector3(cx+x,y+height*Math.sin(lat)+x*.10,cz+z);
  };
  for(let j=0;j<12;j++)for(let i=0;i<28;i++){
    const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);
    const normal=a.clone().add(c).multiplyScalar(.5).sub(new Vector3(cx,y,cz));
    k.face(j===0?[a,c,d]:j===11?[a,b,c]:[a,b,c,d],silver,normal);
  }
}
const model:BuildingModel={
  name:'Leslie Dan Pharmacy Building',
  facades:[
    {label:"Queen’s Park recessed lobby entrance", a:[1103.09,1411.86], b:[1103.23,1419.78], photos:2},
    {label:"Queen’s Park upper fritted glass", a:[1109.29,1388.86], b:[1109.85,1423.12], photos:1},
    {label:"College Street colonnade and soffit", a:[1068.34,1423.72], b:[1109.85,1423.12], photos:2},
    {label:"FitzGerald-facing upper glass", a:[1067.78,1389.28], b:[1068.34,1423.72], photos:1},
    {label:"Southwest exposed atrium corner", a:[1071.2,1414.9], b:[1071.3,1420.1], photos:1},
    {label:"Naylor upper northeast return", a:[1102.6,1388.93], b:[1109.29,1388.86], photos:1}
  ],views:[
    {label:"East plaza and approach", ref:"https://homepages.bluffton.edu/~sullivanm/canada/toronto/foster/5806.jpg", imageSize:[1000,679], cam:[1154,1.58,1413.65], look:[1103.4,12.5,1405.3], fov:45},
    {label:"East lobby four glazed leaves", ref:"https://homepages.bluffton.edu/~sullivanm/canada/toronto/foster/5807.jpg", imageSize:[1000,654], cam:[1133.5,1.62,1413.68], look:[1102.9,4.69,1410.60], fov:38},
    {label:"East elevation, Sullivan", ref:"https://homepages.bluffton.edu/~sullivanm/canada/toronto/foster/5805.jpg", imageSize:[536,800], cam:[1163.4,1.67,1408.71], look:[1108.6,27.6,1405.8], fov:42},
    {label:"Southeast corner from College", ref:"https://homepages.bluffton.edu/~sullivanm/canada/toronto/foster/5801.jpg", imageSize:[1000,604], cam:[1143.5,1.6,1455.8], look:[1091.5,16.9,1409.4], fov:58},
    {label:"Southwest reverse, FitzGerald in front", ref:"https://homepages.bluffton.edu/~sullivanm/canada/toronto/foster/5793.jpg", imageSize:[555,800], cam:[1015.1,1.72,1450], look:[1084,24.4,1408], fov:48},
    {label:"Queen’s Park underside, planning office", ref:"https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT586_20091018_PharmacyBldg_024-746x420.jpg", imageSize:[746,420], cam:[1124.2,1.65,1433.1], look:[1104.3,17.8,1416.5], fov:79},
    {label:"North return above Naylor", ref:"https://upload.wikimedia.org/wikipedia/commons/0/08/Leslie_L_Dan_Pharmacy_Building_in_Toronto.jpg", imageSize:[3456,2304], cam:[1119.2,1.66,1377.2], look:[1103.8,28.6,1394.8], fov:89},
    {label:"Queen’s Park arrival from north", ref:"https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT587_20091018_PharmacyBldg_025-746x420.jpg", imageSize:[746,420], cam:[1119.3,1.68,1386.6], look:[1105.5,8.7,1408.8], fov:78}
  ],
  build(k){
    for(let i=0;i<4;i++){
      const next=(i+1)%4,f=k.edge(...corners[i],...corners[next]);
      tower(k,f,i);
      atrium(k,k.edge(...inner[i],...inner[next]),i);
    }
    k.face(corners.map(p=>point(p,soffit)),liner,new Vector3(0,-1,0));
    k.face(corners.map(p=>point(p,top)),'flat:#81898a',new Vector3(0,1,0));
    const south=k.edge(...corners[3],...corners[2],[0,1]);
    // Underside joints span the slab; fine silver seams remain visible between outer columns.
    for(let i=1;i<14;i++)k.boxF(south,i*south.len/14,soffit-.041,.038,.035,-34.09,-.05,'paint:#626668');
    for(let j=1;j<11;j++)k.boxF(south,.10,soffit-.085,south.len-.20,.036,-j*3.09,-j*3.09+.035,'paint:#616567');
    const xs=[1069.63,1077.34,1085.05,1092.76,1100.47,1108.18];
    for(let i=0;i<xs.length;i++){
      const z=1422.58-i*.11;k.ngon(xs[i],z,.56,.036,soffit-.01,column,24);
      if(i===0||i===xs.length-1)for(let j=1;j<4;j++)k.ngon(xs[i]-.16*j,z-10.53*j,.56,.036,soffit-.01,column,24);
    }
    // Interior silhouette through the public atrium glass. The back-of-house area remains enclosed.
    k.box({cx:1084.2,cz:1397.7,w:17.4,d:10.5},.052,soffit-.13,'paint:#4c5457','paint:#52595a');
    k.face(inner.map(p=>point(p,.075)),'concrete:#a3aaa4',new Vector3(0,1,0));
    pod(k,1088.8,1410.4,12.85,6.82,4.65,2.31);
    pod(k,1095.0,1398.0,8.86,4.17,3.42,1.98);
  }
};
export default model;
