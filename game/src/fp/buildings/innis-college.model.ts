import { Vector3 } from 'three';
import type { BuildingModel, ModelCtx } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { facadeInscription } from '../kit/facadeInscription';

const brick='brick:#bf8069,#a87b69', older='brick:#a66c55,#906b59';
const metal='metal:#babdbc', pane='glass:#697a80', dark='paint:#393c3c';
const wrap='paint:#4787b3', timber='paint:#28473c', roof='concrete:#868783';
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
        if(Math.max(x,xx)<631 && Math.min(z,zz)>624.29 && Math.max(z,zz)>634)continue;
        // Preserve the City boundaries, opening only the two photographed outer arcade faces.
        if(Math.min(x,xx)>677.8 || (Math.min(z,zz)>649 && Math.min(x,xx)>643.39)) continue;
        skin(k,f,0,.008,f.len,part.h-.008,part.h===11.39?older:brick);
      }
    }
    for(let i=0;i<part.t.length;i+=6){
      const points=[0,2,4].map(j=>new Vector3(part.t[i+j],part.h+.007,part.t[i+j+1]));
      // Clip the old roof edge inside the new envelope. The City west step extends
      // out through the new south shoulder if its original roof tip is left in place.
      if(part.h===8.54)for(const p of points){
        if(p.x<631&&p.z>634&&p.z<635)p.x=631.32;
        if(p.x<631&&p.z>649)p.x=630.24;
      }
      k.face(points,roof,new Vector3(0,1,0));
    }
  }
}
// Looking north from the St. George sidewalk, the short flight rises along the
// frontage. The door plane is back at the inner ends of the masonry piers.
function stGeorgeEntry(k:Kit,f:Frame){
  const tread='concrete:#b3aba0', jamb='paint:#939791';
  const left=12.95, right=15.12, reveal=-2.30;
  k.boxF(f,12.20,.023,6.69,.459,-2.35,3.96,tread);
  for(const [t,level] of [[11.52,.166],[11.86,.324]]){
    k.boxF(f,t,.027,.335,level-.027,-2.345,3.955,tread);
  }
  k.boxF(f,left,.486,right-left,.035,reveal-.035,reveal+.19,jamb);
  for(const t of [left,left+1.10]){
    k.window(f,t+.045,.54,1.00,2.00,{z:reveal,glass:'glass:#465453',surround:jamb,sw:.036,sill:''});
    skin(k,f,t+.056,1.23,.977,.17,jamb,reveal+.123);
    k.boxF(f,t+.057,.542,.974,.11,reveal+.114,reveal+.133,jamb);
  }
  k.window(f,left+.045,2.65,right-left-.09,.70,{z:reveal,glass:'glass:#6c7672',
    frame:jamb,panes:[2,1],surround:jamb,sw:.043,sill:''});
  for(const t of [left+1.04,left+1.16])k.boxF(f,t,1.117,.045,.462,reveal+.128,reveal+.209,metal);
  const railDepth=3.68;
  for(const [t,base] of [[11.67,.17],[12.99,.484]]){
    k.boxF(f,t,base,.046,.86,railDepth,railDepth+.046,dark);
  }
  const railEnds=[[11.65,1.02],[12.38,1.335],[13.04,1.335]];
  for(let i=1;i<railEnds.length;i++){
    const [a,h]=railEnds[i-1], [b,hh]=railEnds[i];
    const section=(depth:number)=>[k.at(f,a,h,depth),k.at(f,b,hh,depth),k.at(f,b,hh+.04,depth),k.at(f,a,h+.04,depth)];
    k.face(section(railDepth),dark); k.face(section(railDepth+.046),dark);
    k.face([k.at(f,a,h+.04,railDepth),k.at(f,b,hh+.04,railDepth),k.at(f,b,hh+.04,railDepth+.046),k.at(f,a,h+.04,railDepth+.046)],dark);
  }
}
function eastRange(k:Kit){
  const f=k.edge(678.50,649.07,677.85,604.09,[1,0]);
  skin(k,f,0,3.66,f.len,7.24,brick);
  for(const y of [3.77,6.98,10.38]) k.boxF(f,.20,y,19.18,.15,.016,.077,older);
  skin(k,f,19.3,.015,f.len-19.3,3.65,brick);
  k.boxF(f,.02,3.52,19.25,.135,-2.38,.034,dark);
  skin(k,f,.06,.025,19.2,3.50,brick,-2.36);
  k.boxF(f,19.21,.008,.144,3.506,-2.363,.021,brick);
  k.boxF(f,.004,3.503,2.45,.026,-2.434,.03,seam);
  for(const y of [4.12,7.48])for(const t of [21.15,23.57,26.55,28.97,31.95,34.37,37.35,39.77]){
    for(const x of [t-.135,t+1.64]) k.boxF(f,x,y,.064,1.967,.013,.177,brick);
    k.boxF(f,t-.143,y-.055,1.859,.079,.024,.213,older);
  }
  glass(k,f,1.7,.16,10.54,3.1,6,2,-2.33);
  stGeorgeEntry(k,f);
  for(const t of [.12,6.24,12.38,15.20,18.96]) k.boxF(f,t,.01,.54,3.50,-.49,.07,brick);
  facadeInscription(k,f,'INNIS',13.79,5.64,.326,.167,'paint:#f8f8ef',.229,.037);
  facadeInscription(k,f,'COLLEGE',13.79,5.22,.326,.167,'paint:#f8f8ef',.229,.037);
  for(const t of [12.38,15.20,18.96])k.boxF(f,t,.491,.54,3.016,-1.035,-.501,brick);
  for(const y of [4.05,7.48]){
    glass(k,f,.69,y,5.55,2.86,4);
    for(const t of [21.15,23.57,26.55,28.97,31.95,34.37,37.35,39.77])glass(k,f,t,y+.24,1.57,1.78,2);
  }
  for(const t of [20.8,23.24,26.2,28.64,31.6,34.04,37,39.44])glass(k,f,t,.94,1.69,1.79,2);
  for(const t of [6.56,12.77,19.6])k.boxF(f,t,3.69,.13,7.14,.01,.12,brick);
  k.boxF(f,0,10.93,f.len,.17,-.14,.12,metal);
  const north=k.edge(670.38,604.19,677.85,604.09,[0,-1]);
  skin(k,north,.16,.1,7.09,10.59,brick,.10);
  k.boxF(f,.74,12.486,6.53,.142,-3.56,-.73,metal);
  for(const x of [1.42,3.91])k.boxF(f,x,12.64,.24,.393,-2.21,-1.93,dark);
  k.boxF(f, .78,10.905,6.45,1.575,-3.48,-.83,'siding:#a7aeb1');
}
function southRange(k:Kit){
  const f=k.edge(678.5,649.07,643.41,649.51,[0,1]);
  const spans=[[0,8.52,10.89],[8.52,18.8,8.54],[18.8,29.17,10.73],[29.17,f.len,8.54]];
  for(const [start,end,h] of spans)skin(k,f,start,3.68,end-start,h-3.68,brick,.026);
  k.boxF(f,.56,3.53,f.len-.56,.14,-2.41,.036,dark);
  skin(k,f,.38,.015,f.len-.38,3.52,brick,-2.38);
  for(const t of [2.7,7.8,13.05,18.57,24.07,29.6])glass(k,f,t,.28,3.12,2.85,3,2,-2.34);
  for(const t of [4.52,9.83,15.15,20.50,25.85,31.22,34.5])k.boxF(f,t,.018,.55,3.50,-2.36,.08,brick);
  k.boxF(f,.082,3.668,4.77,.13,-.21,.121,older);
  for(const y of [4.09,7.48])glass(k,f,.74,y,4.15,2.84,3);
  for(const y of [3.78,3.974,4.167])k.boxF(f,5.12,y,25.68,.063,.032,.126,older);
  const link=k.edge(643.42,649.51,647.53,649.46,[0,1]);
  k.boxF(link,.007,.024,4.088,8.386,-.07,.052,dark);
  k.boxF(link,0,7.88,4.11,.146,-.32,.247,metal);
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
  k.boxF(front,.38,4.139,4.03,.146,-.06,.948,timber);
  k.boxF(front,.16,8.216,4.49,.114,-.149,.99,timber);
  for(const h of [8.55,8.673])k.boxF(front,-.12,h,5.68,.086,-.119,.309,timber);
  for(let i=0;i<23;i++)k.boxF(front,.075+i*.23,8.438,.084,.106,.13,.275,timber);
  for(const y of [1.17,4.08,4.31,7.87])k.boxF(f,.01,y,13.149,.082,.181,.255,older);
  const corners=[[.37,.10],[1.05,.91],[3.73,.91],[4.4,.10]];
  for(let i=1;i<corners.length;i++){
    const a=k.at(front,corners[i-1][0],0,corners[i-1][1]),b=k.at(front,corners[i][0],0,corners[i][1]);
    const face=k.edge(a.x,a.z,b.x,b.z,[i===1?-1:i===3?1:0,1]);
    skin(k,face,0,4.25,face.len,3.72,timber);
    glass(k,face,.12,4.99,face.len-.24,2.45,i===2?2:1);
    for(const y of [4.38,4.535,7.482,7.721])k.boxF(face,0,y,face.len,.067,.005,.123,timber);
    for(const t of [.015,face.len-.068])k.boxF(face,t,4.37,.053,3.537,.006,.158,timber);
    k.boxF(face,0,7.93,face.len,.20,-.14,.16,timber);
  }
  k.window(f,5.60,1.05,1.60,3.54,{shape:'round',glass:dark,surround:older,sw:.20,z:.22,sill:''});
  for(const t of [1.62,3.82,10.57,2.14,4.81]){
    const y=t===2.14||t===4.81?4.93:1.36;
    k.boxF(f,t-.084,y-.119,1.43,.091,.183,.406,'ashlar:#907763');
  }
  for(const x of [5.294,7.387])k.boxF(f,x,1.05,.13,2.61,.208,.35,older);
  for(let j=0;j<12;j++){
    const rim=(i:number,r:number)=>k.at(f,6.40+r*Math.cos(i*Math.PI/12),3.756+r*Math.sin(i*Math.PI/12),.373);
    k.quad(rim(j,.985),rim(j+1,.985),rim(j+1,1.111),rim(j,1.111),older,f.n);
  }
  // Dark arch has a timber back and a small glazed fan above the spring.
  k.boxF(f,5.78,1.103,1.235,2.495,.297,.367,'paint:#52352e');
  k.boxF(f,5.73,3.603,1.34,.092,.311,.414,timber);
  for(let j=0;j<10;j++){
    const p=(i:number)=>k.at(f,6.4+.61*Math.cos(i*Math.PI/10),3.72+.60*Math.sin(i*Math.PI/10),.363);
    k.face([k.at(f,6.4,3.72,.363),p(j),p(j+1)],'glass:#3d4b45',f.n);
  }
  for(const t of [1.62,3.82,10.57])glass(k,f,t,1.36,1.27,2.47,1,2,.22);
  for(const t of [2.14,4.81])glass(k,f,t,4.93,1.24,2.42,1,2,.22);
  for(let i=0;i<5;i++) k.boxF(f,5.38,.016,2.08,.20*(i+1),1.44-i*.26,1.68-i*.26,'concrete:#a19b8e');
  for(const t of [5.36,7.47]){
    for(const d of [.22,1.28]) k.boxF(f,t,1.02-.66*d,.043,.77,d,d+.046,timber);
    k.face([k.at(f,t,1.66,.22),k.at(f,t,.96,1.28),k.at(f,t,1.02,1.28),k.at(f,t,1.72,.22)],timber);
  }
  for(const sign of [-1,1]){
    for(const h of [8.26,8.44]){
      const pts=[[2.41,h+1.12],[2.41,h+1.23],[2.41+sign*2.28,h+.11],[2.41+sign*2.28,h]];
      k.face(pts.map(([x,y])=>k.at(front,x,y,.977)),timber,front.n);
    }
  }
  for(const x of [.388,1.031,3.702,4.363]){
    k.boxF(front,x,7.88,.114,.361,.204,.381,timber);
  }
  k.boxF(front,3.91,8.60,.74,3.1,-4.11,-3.34,older);
}
function addition(k:Kit){
  // Diagram-derived positions. This visual model does not change the baked pedestrian footprint.
  const corners:V2[]=[[631,600],[647,602.7],[647,619.25],[646.9,624.21],[631.18,624.31]];
  k.prism(corners,.02,13.52,brick,roof);
  const lane=k.edge(...corners[0],...corners[4],[-1,0]);
  skin(k,lane,.02,.04,lane.len-.04,2.39,'concrete:#76716a',.055);
  starter(k,lane,.003,lane.len-.003,.092);
  k.boxF(lane,.004,2.447,lane.len-.008,.11,.012,.147,seam);
  k.boxF(lane,.004,13.516,lane.len-.008,.084,-.12,.084,seam);
  glass(k,lane,1.12,2.47,.59,10.68,1,2,.08);
  for(const t of [6.72,11.59,16.35]){
    glass(k,lane,t,3.88,1.58,8.94,1,3,.08);
    for(const x of [t-.153,t+1.645])k.boxF(lane,x,3.796,.091,9.11,.015,.221,laneBrick);
    k.boxF(lane,t-.155,12.913,1.89,.076,.003,.222,laneBrick);
  }
  glass(k,lane,20.84,1.06,2.32,10.68,2,3,.09);
  const north=k.edge(...corners[0],...corners[1],[0,-1]);
  skin(k,north,0,.05,north.len,2.39,'concrete:#746e64',.055);
  starter(k,north,-.10,north.len-.01,.094);
  k.boxF(north,-.080,.619,.13,1.824,-.095,.069,'paint:#746d64');
  k.boxF(north,.02,.635,north.len-.026,1.791,.031,.068,'paint:#716b61');
  k.boxF(lane,.06,.634,lane.len-.122,1.792,.031,.068,'paint:#716b61');
  k.boxF(north,-.06,2.543,.12,10.979,-.054,.01,laneBrick);
  k.boxF(north,-.064,2.447,north.len+.08,.104,-.11,.145,seam);
  k.boxF(north,-.055,13.525,north.len+.071,.081,-.154,.095,seam);
  for(let j=0;j<9;j++)k.boxF(north,1.075,13.624+j*.122,13.71,.037,-.551,-.442,seam);
  glass(k,north,12.80,2.62,3.18,9.97,2,3,.07);
  k.boxF(north,1.02,13.56,13.82,1.19,-4.91,-.55,dark);
  k.boxF(north,1.10,14.78,13.70,2.95,-4.83,-.64,'siding:#c4c4bd');
  for(let j=0;j<12;j++)k.boxF(north,1.12+j*1.234,14.803,.035,2.882,-.64,-.594,metal);
  k.boxF(north,1.046,17.74,13.827,.109,-4.91,-.56,metal);
  const court=k.edge(...corners[1],...corners[2],[1,0]);
  skin(k,court,0,.08,court.len,13.44,wrap,.06);
  for(const [y,h] of [[.26,2.73],[4.27,1.96],[7.68,2.16]])glass(k,court,.24,y,court.len-.48,h,12,1,.09);
  // October Green photograph and September overview both show blue sheathing
  // behind narrow fixing channels above the two finished ribbon windows.
  const bankStart=2.77, bankEnd=court.len-.30;
  k.boxF(court,bankStart,13.515,bankEnd-bankStart,2.37,-4.20,.062,wrap);
  const stud='metal:#9faeaf';
  for(const y of [10.93,14.69]){
    k.boxF(court,bankStart+.12,y,bankEnd-bankStart-.28,.091,.072,.173,stud);
  }
  const studPitch=(bankEnd-bankStart-.42)/16;
  for(let i=0;i<=16;i++){
    k.boxF(court,bankStart+.19+i*studPitch,11.03,.053,3.64,.074,.155,stud);
  }
  k.boxF(court,bankStart-.018,15.90,bankEnd-bankStart+.06,.115,-4.25,.168,'metal:#445667');
  k.boxF(court,.08,2.86,2.60,9.53,.12,.57,metal);
  glass(k,court,.16,3.03,2.43,9.15,2,3,.59);
  const link=k.edge(647.10,619.24,665.92,619.03,[0,-1]);
  k.boxF(link,0,.025,link.len,11.52,-3.83,0,wrap);
  for(const [y,h] of [[.22,2.65],[4.05,2.07],[7.47,2.12]])glass(k,link,.19,y,link.len-.42,h,12,1,.07);
  k.boxF(link,-.113,.019,.151,11.42,-3.826,.021,dark);
  k.boxF(link,link.len-.03,.025,.814,11.48,-3.837,.025,wrap);
  k.boxF(link,15.23,2.784,3.28,.158,-.202,.344,seam);
  glass(k,link,15.31,2.97,3.11,7.08,3,3,.19);
}
const seam='paint:#29292a',baseCourse='ashlar:#6d737b',laneBrick='brick:#b56551,#a46c5d';
function starter(k:Kit,f:Frame,start:number,end:number,front:number){
  // Only the first dark courses were installed in the 22 November detail.
  for(let j=0;j<3;j++)
    k.boxF(f,start,.016+j*.191,end-start,.182,front-.10,front,baseCourse);
  k.boxF(f,start,.588,end-start,.022,front-.075,front+.005,'paint:#929386');
}
function southLane(k:Kit){
  // The registered plane is approximate. The November reverse shows the full shoulder
  // above the unfinished base, with a narrower, recessed joint at the historic range.
  const wall=k.edge(630.56,624.34,630.39,640.14,[-1,0]);
  const head=2.61,sill=3.74,top=11.94,h=13.49;
  k.boxF(wall,0,head,wall.len,h-head,-10.79,-.26,laneBrick);
  k.boxF(wall,0,head-.087,wall.len,.086,-.59,.04,seam);
  k.boxF(wall,0,head,wall.len,sill-head,-.268,0,laneBrick);
  k.boxF(wall,0,top,wall.len,h-top,-.267,0,laneBrick);
  k.boxF(wall,0,h+.008,wall.len,.094,-10.81,.067,roof);
  let prev=0;
  for(let i=0;i<4;i++){
    const x=3.263+2.594*i-.531;
    k.boxF(wall,prev,sill,x-prev,top-sill,-.273,0,laneBrick);
    skin(k,wall,x,sill,1.062,top-sill,'glass:#576568',-.241);
    for(const t of [x,x+.998]) k.boxF(wall,t,sill,.064,top-sill,-.248,-.161,seam);
    for(const y of [sill,top-.093]) k.boxF(wall,x+.04,y,.985,.093,-.232,-.166,seam);
    k.boxF(wall,x,sill-.032,1.062,.036,-.253,.016,older);
    prev=x+1.062;
  }
  k.boxF(wall,prev,sill,wall.len-prev,top-sill,-.268,0,laneBrick);
  for(const t of [1.86,8.94,12.91])k.boxF(wall,t,2.94,.114,.16,.008,.099,seam);
  // Close the photographed changes in plane without guessing service doors.
  const toe=k.edge(630.64,624.32,630.59,640.16,[-1,0]);
  k.boxF(toe,0,.011,toe.len,head-.091,-.51,.011,'concrete:#736e65');
  starter(k,toe,0,toe.len,.048);
  const fold=k.edge(630.55,624.32,631.3,624.23,[0,-1]);
  k.boxF(fold,0,.014,fold.len,h-.028,-.145,.006,laneBrick);
  const joint=k.edge(630.525,640.095,630.54,641.53,[-1,0]);
  // Dark closure from lower backing to the recessed joint and the retained sash wall.
  k.boxF(joint,.003,.014,.105,2.502,-.162,.068,dark);
  k.boxF(joint,joint.len-.138,.018,.14,8.526,.019,.457,older);
  k.boxF(joint,0,.015,joint.len,12.795,-1.86,.018,seam);
  for(const [y,b] of [[.61,1.82],[2.54,1.57],[4.23,3.16],[7.51,3.09],[10.72,2.04]])
    skin(k,joint,.066,y,joint.len-.132,b,'glass:#5f7074',.041);
  k.boxF(joint,joint.len-.11,8.55,.115,4.26,-1.89,.019,seam);
  k.boxF(joint,0,12.81,joint.len,.094,-1.89,.115,metal);
  k.boxF(wall,wall.len-.04,.021,.051,head-.108,-1.11,-.048,dark);
  const house=k.edge(630.087,641.475,630.202,650.051,[-1,0]);
  const corner=k.edge(630.075,641.478,631.092,641.457,[0,-1]);
  k.boxF(corner,0,.018,corner.len,8.535,-.19,.01,older);
  k.boxF(house,0,.009,house.len,8.547,-.27,.022,older);
  for(const [y,b,material] of [[.021,1.11,'rubble:#938476,#756b62'],[1.15,.14,'ashlar:#a18d7b'],[3.42,.149,older],[4.13,.082,older],[4.35,.12,older],[8.21,.22,timber]] as const)
    k.boxF(house,.002,y,house.len-.004,b,.023,.089,material);
  // The photograph crops the upper opening and the rest of the wall.
  for(const y of [1.89,5.29]){
    const w=.98;
    skin(k,house,.86,y,w,1.52,'glass:#332f2e',.041);
    for(let j=0;j<=4;j++)k.boxF(house,.854+j*.24,y,.029,1.52,.043,.089,seam);
    k.boxF(house,.775,y-.115,1.16,.106,.026,.166,older);
    k.boxF(house,.836,y+1.485,1.04,.074,.026,.11,timber);
  }
  k.boxF(house,.003,8.445,house.len-.006,.184,-.14,.19,timber);
}
function site(k:Kit){
  const grey='paint:#444a48',stone='concrete:#aaa292',green='paint:#526535';
  // The Sussex sign stands between the timber bay and the public walk.
  const sign=k.edge(640.52,653.71,642.48,653.65,[0,1]);
  k.boxF(sign,0,.59,sign.len,2.61,-.082,.04,grey);
  k.boxF(sign,.07,.673,sign.len-.14,2.437,.042,.07,'paint:#e3e3df');
  for(const t of [.017,sign.len-.064]){
    k.boxF(sign,t,.025,.052,3.212,-.068,.097,grey);
    k.boxF(sign,t-.069,.012,.19,.108,-.162,.169,stone);
  }
  for(const y of [1.03,2.831])k.boxF(sign,.035,y,sign.len-.07,.036,.069,.108,grey);
  facadeInscription(k,sign,'INNIS COLLEGE',.98,1.826,.104,.089,grey,.106,.012);
  facadeInscription(k,sign,'TORONTO',.98,2.926,.098,.089,grey,.091,.011);
  // The shared alphabet lacks 2, X and V. Draw just those strokes on the address line.
  const glyph=(x:number,steps:number[][])=>{
    for(let j=1;j<steps.length;j++){
      const [u,v]=steps[j-1],[p,q]=steps[j],L=Math.hypot(p-u,q-v);
      const dx=(q-v)*.005/L,dy=(u-p)*.005/L;
      k.quad(k.at(sign,x+u+dx,.793+v+dy,.096),k.at(sign,x+p+dx,.793+q+dy,.096),
        k.at(sign,x+p-dx,.793+q-dy,.096),k.at(sign,x+u-dx,.793+v-dy,.096),grey,sign.n);
    }
  };
  glyph(.242,[[0,.074],[.025,.102],[.065,.088],[.064,.063],[0,0],[.071,0]]);
  facadeInscription(k,sign,'SUSSE',.629,.793,.10,.096,grey,.096,.011);
  glyph(.879,[[0,0],[.069,.101]]);glyph(.879,[[0,.101],[.069,0]]);
  facadeInscription(k,sign,'A',1.081,.793,.10,.096,grey,.096,.011);
  glyph(1.14,[[0,.10],[.034,0],[.073,.10]]);
  facadeInscription(k,sign,'ENUE',1.425,.793,.10,.096,grey,.096,.011);
  const green2='paint:#627449';
  function bush(x:number,z:number,r:number,h:number){
    const ring:V2[]=Array.from({length:7},(_,j)=>[x+r*Math.cos(.8976*j),z+r*.79*Math.sin(.8976*j)]);
    k.prism(ring,.065,h*.72,green,green);
    k.prism(ring.map(([u,v])=>[x+(u-x)*.79,z+(v-z)*.79]),h*.714,h,green2,green2);
  }
  const east=k.edge(678.22,629.86,678.13,611.48,[1,0]);
  for(const [a,b] of [[1.5,6.5],[7.11,13.21],[13.91,18.31]]){
    k.boxF(east,a,.009,b-a,.39,1.65,1.87,stone);
    for(const t of [a,b-.164])k.boxF(east,t,.017,.164,.37,.24,1.644,stone);
    for(let j=0;j<4;j++)bush(679.18,629.86-a-(b-a)*(j+.5)/4,.58,.88+j%2*.155);
  }
  for(let i=0;i<5;i++)bush(631.68+i*.675,651.28,.493,.72+(i%3)*.14);
  for(let i=0;i<3;i++)bush(638.52+i*.45,652.3,.327,.56);
  // One photographed deciduous tree in the Sussex lawn. No trunk at this
  // location in the street data. No extra tree on the lane or east walk.
  const x=633.28,z=653.68;
  const poly=(x:number,z:number,r:number):V2[]=>Array.from({length:8},(_,i)=>[x+r*Math.cos(.7854*i),z+r*Math.sin(.7854*i)]);
  k.prism(poly(x,z,.176),.014,4.86,'paint:#61503f');
  for(const [dx,dz,y,r] of [[0,0,5.12,1.99],[-1.31,.05,4.32,1.22],[1.21,.23,4.56,1.26],[.28,-.06,6.64,1.61],[1.37,-.28,6.08,1.26],[-1.44,.21,5.71,1.355],[.18,-.73,4.51,1.46],[-.35,.75,5.09,1.57]]){
    const ring=poly(x+dx,z+dz,r),mat=dx>0?green2:green;
    for(let i=0;i<8;i++){
      const a=ring[i],b=ring[(i+1)%8],A=new Vector3(a[0],y,a[1]),B=new Vector3(b[0],y,b[1]);
      k.face([A,new Vector3(x+dx,y+1.36,z+dz),B],mat);
      k.face([B,new Vector3(x+dx*.6,y-1.03,z+dz),A],mat);
    }
  }
}
const owner='https://innis.utoronto.ca/wp-content/uploads/';
const model:BuildingModel={name:'Innis College',overlay:false,
  facades:[
    {label:'bpNichol Lane south shoulder and lights',a:[630.73,624.38],b:[630.18,640.17],photos:1},
    {label:'Victorian lane return beside joint',a:[630.04,641.48],b:[630.16,650.06],photos:1},
    {label:'St. George east range',a:[677.85,604.09],b:[678.5,649.07],photos:3},
    {label:'St. George recessed entrance',a:[676.013,636.154],b:[675.981,633.984],photos:2},
    {label:'Sussex arcade and southeast return',a:[678.5,649.07],b:[643.41,649.51],photos:2},
    {label:'Victorian house front',a:[630.16,650.06],b:[643.43,650.88],photos:1},
    {label:'Sussex glazed link',a:[643.42,649.51],b:[647.53,649.46],photos:1},
    {label:'bpNichol Lane extension',a:[631,600],b:[631.18,624.31],photos:1},
    {label:'North end of western addition',a:[631,600],b:[647,602.7],photos:2},
    {label:'Innis Green west wing',a:[647,602.7],b:[647,619.25],photos:2},
    {label:'North face of courtyard link',a:[647.1,619.24],b:[665.92,619.03],photos:2}
  ],
  views:[
    {label:'Eriksson winter east elevation',cam:[707,1.65,628],look:[678,5.50,626.8],fov:78,imageSize:[960,720],ref:'https://commons.wikimedia.org/wiki/File:Innis_College_(50737694691).jpg'},
    {label:'SimonP southeast corner',cam:[692.23,1.61,660.17],look:[677.1,5.59,644.29],fov:64,imageSize:[960,720],ref:'https://commons.wikimedia.org/wiki/File:Innis_College.JPG'},
    {label:'September overview from residence',cam:[727,26,624],look:[653,9.6,620],fov:61,imageSize:[1000,562],ref:owner+'2026-09-18-2-Sussex-Birds-Eye-from-Residence.jpg'},
    {label:'October Sussex arcade',cam:[646,1.68,654.3],look:[666,3.4,649.3],fov:82,imageSize:[1000,563],ref:owner+'2026-10-22-Construction-Site-Sussex-Avenue.jpg'},
    {label:'Sussex heritage front',cam:[646.1,1.18,660.33],look:[637.85,4.94,650.97],fov:81,imageSize:[1000,667],ref:owner+'About-Innis-College-Feature-1.jpg'},
    {label:'East entrance sidewalk',cam:[681.86,1.37,641.61],look:[678.48,3.24,634.63],fov:68.2,imageSize:[1000,667],ref:owner+'Find-Us.jpg'},
    {label:'bpNichol northwest corner',cam:[620.18,1.72,586.98],look:[632.7,8.27,603.77],fov:80,imageSize:[1000,563],ref:owner+'2026-10-22-Construction-Site-bpNichol-Lane.jpg'},
    {label:'October court and connecting range',cam:[662.43,2.23,599.69],look:[657.38,6.12,608.51],fov:97.1,imageSize:[1000,563],ref:owner+'2026-10-22-Construction-Site-Green.jpg'}
,
    {"label":"Batman29 · 14 November lane reverse","cam":[625.46,1.64,646.26],"look":[630.31,6.78,636.21],"fov":79,"imageSize":[960,720],"ref":"https://urbantoronto.ca/forum/attachments/img_3087-jpg.778548/"},
    {"label":"22 November · northwest cap and reveal","cam":[626.89,1.63,594.88],"look":[632.93,1.21,598.56],"fov":69,"imageSize":[960,720],"ref":"https://urbantoronto.ca/forum/attachments/img_3724-jpg.780684/"},
    {"label":"22 November · dark starter courses","cam":[629.79,1.24,599.17],"look":[630.92,0.74,600.15],"fov":54,"imageSize":[590,785],"ref":"https://urbantoronto.ca/forum/attachments/img_3729-jpg.780685/"},
    {"label":"Lane from the south","cam":[627.52,1.31,650.02],"look":[629.99,3.02,640.81],"fov":81,"imageSize":[860,530]},
    {"label":"Lane from the north","cam":[627.09,1.32,621.97],"look":[630.51,3.5,630.63],"fov":86,"imageSize":[860,530]},
    {"label":"Under lane shoulder","cam":[627.89,1.32,637.21],"look":[630.41,3.06,635.14],"fov":89,"imageSize":[860,530]},
    {"label":"Glass joint and sash","cam":[628.12,1.32,642.71],"look":[630.57,3.55,640.44],"fov":91,"imageSize":[860,530]},
    {"label":"New lane offset","cam":[627.35,1.34,627.7],"look":[631,2.91,623.92],"fov":91,"imageSize":[860,530]},
    {"label":"Cap from lane","cam":[627.68,1.3,606.19],"look":[630.81,2.49,601.53],"fov":83,"imageSize":[860,530]},
    {"label":"Cap from garden","cam":[650.24,1.37,599.37],"look":[645.26,3.03,602.25],"fov":87,"imageSize":[860,530]},
    {"label":"Green and link underside","cam":[650.64,1.36,615.22],"look":[647.42,3.38,619.47],"fov":91,"imageSize":[860,530]},
    {"label":"Eastern link joint","cam":[661.09,1.37,615.89],"look":[666.36,3.25,619.23],"fov":91,"imageSize":[860,530]},
    {"label":"St George from north","cam":[682.84,1.3,607.25],"look":[678.64,2.65,621.44],"fov":88,"imageSize":[860,530]},
    {"label":"St George from south","cam":[683.3,1.32,647.59],"look":[677.9,3.09,636.25],"fov":84,"imageSize":[860,530]},
    {"label":"Entry reveal and sign","cam":[681.31,1.36,639.2],"look":[678.23,4.08,635.24],"fov":86,"imageSize":[860,530]},
    {"label":"Door soffit","cam":[679.97,1.28,634.97],"look":[676.45,3.12,635.09],"fov":93,"imageSize":[860,530]},
    {"label":"Southeast corner underside","cam":[680.86,1.27,651.73],"look":[677.95,3.04,648.41],"fov":90,"imageSize":[860,530]},
    {"label":"Arcade from east","cam":[674.9,1.33,651.81],"look":[665.54,2.73,648.12],"fov":79,"imageSize":[860,530]},
    {"label":"Arcade from west","cam":[648.9,1.33,651.18],"look":[659.14,2.78,648.47],"fov":84,"imageSize":[860,530]},
    {"label":"Sussex link doors","cam":[646.29,1.26,652.47],"look":[645.59,2.28,649.35],"fov":81,"imageSize":[860,530]},
    {"label":"Timber bay underside","cam":[641.12,1.34,653.36],"look":[640.64,4.13,650.8],"fov":92,"imageSize":[860,530]},
    {"label":"Sussex from west","cam":[629.64,1.32,656.99],"look":[637,4.4,650.74],"fov":88,"imageSize":[860,530]},
    {"label":"House at lane corner","cam":[627.76,1.31,652.37],"look":[631.45,3.25,648.16],"fov":83,"imageSize":[860,530]},
    {"label":"Heritage arch and stair","cam":[635.72,1.31,654.53],"look":[636.41,2.92,650.5],"fov":77,"imageSize":[860,530]}
  ],build(k,{parts}){oldShell(k,parts);southLane(k);site(k);eastRange(k);southRange(k);house(k);addition(k);}
};
export default model;
