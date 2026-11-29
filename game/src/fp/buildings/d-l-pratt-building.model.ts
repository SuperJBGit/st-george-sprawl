import type { BuildingModel, View } from '../kit/models';
import type { Kit, V2 } from '../kit/kit';

const oldBrick='brick:#a88c70,#aa9887';
const upperBrick='brick:#c0a398,#bcafa4';
const cap='stucco:#c4b6aa';
const dark='paint:#464444';
const glass='glass:#516265';
const sash='paint:#433f39';
const base='concrete:#bfb6a7';

const eastA:V2=[869.23,1367.72], eastB:V2=[869.30,1384.89];
const corner:V2[]=[[863.69,1364.25],[866.44,1364.22],[867.03,1364.48],
  [867.57,1364.82],[868.05,1365.24],[868.47,1365.73],[868.80,1366.27],
  [869.05,1366.87],[869.20,1367.49],eastA];

function street(k:Kit){
  const f=k.edge(...eastA,...eastB,[1,0]);
  f.o.copy(k.at(f,0,0,.20));
  k.boxF(f,0,.035,f.len,5.35,-.14,0,oldBrick);
  k.boxF(f,.012,.98,f.len-.024,.35,-.12,.13,base);
  k.boxF(f,0,5.05,f.len,.48,-.10,.105,dark);
  k.boxF(f,0,5.54,f.len,7.69,-.17,.28,upperBrick);
  k.boxF(f,0,13.24,f.len,3.97,-.17,.29,cap);
  k.boxF(f,0,17.245,f.len,.11,-.21,.33,base);
  const upper={...f,o:k.at(f,0,0,.30)};
  for(const c of [3.12,8.61,14.15]){
    for(const y of [6.52,10.38]){
      for(const shift of [-.765,.765])
        k.window(upper,c+shift-.54,y,1.08,1.76,{glass,frame:sash,panes:[1,1],surround:dark,sw:.065,sill:''});
    }
    k.window(upper,c-1.68,14.09,3.36,1.86,{glass,frame:sash,panes:[4,1],surround:dark,sw:.07,sill:''});
    for(const shift of [-.61,.61]){
      k.window(f,c+shift-.24,2.11,.48,2.15,{glass,frame:sash,panes:[1,2],surround:base,sw:.055,sill:''});
    }
    k.window(f,c-1.82,.17,3.64,.67,{glass,frame:sash,panes:[4,1],surround:dark,sw:.04,sill:''});
  }
}
function roundedCorner(k:Kit){
  // Offset the surveyed arc as a single polyline. Shared vertices keep the
  // glass, brick spandrels and pale top continuous at every change of tangent.
  const normals=corner.slice(1).map(([x,z],i)=>{
    const dx=x-corner[i][0],dz=z-corner[i][1],l=Math.hypot(dx,dz);
    return [dz/l,-dx/l] as V2;
  });
  const shell=corner.map(([x,z],i)=>{
    const n0=normals[Math.max(i-1,0)],n1=normals[Math.min(i,normals.length-1)];
    const dot=1+n0[0]*n1[0]+n0[1]*n1[1];
    return [x+.49*(n0[0]+n1[0])/dot,z+.49*(n0[1]+n1[1])/dot] as V2;
  });
  for(let i=0;i<shell.length-1;i++){
    const f=k.edge(...shell[i],...shell[i+1],normals[i]);
    const strip=(y:number,top:number,material:string)=>{
      k.quad(k.at(f,0,y),k.at(f,f.len,y),k.at(f,f.len,top),k.at(f,0,top),material,f.n);
    };
    strip(5.54,6.52,upperBrick);strip(6.52,8.44,glass);
    strip(8.44,10.38,upperBrick);strip(10.38,12.30,glass);
    strip(12.30,13.24,upperBrick);strip(13.24,14.09,cap);
    strip(14.09,15.95,glass);strip(15.95,17.34,cap);
    if(i%2===0) for(const [y,h] of [[6.52,1.92],[10.38,1.92],[14.09,1.86]])
      k.boxF(f,0,y,.055,h,.012,.057,sash);
  }
  // The older lower laboratory has square corners beneath the curved addition.
  const a=k.edge(863.69,1364.22,869.20,1364.22,[0,-1]);
  const b=k.edge(869.20,1364.22,...eastA,[1,0]);
  for(const [f,count] of [[a,2],[b,1]] as const){
    f.o.copy(k.at(f,0,0,.205));
    k.boxF(f,0,.035,f.len,5.0,-.16,0,oldBrick);
    k.boxF(f,.012,.98,f.len-.024,.35,-.12,.13,base);
    k.boxF(f,0,5.05,f.len,.46,-.10,.105,dark);
    for(let i=0;i<count;i++) k.window(f,(i+.5)*f.len/count-.24,2.12,.48,2.10,{glass,frame:sash,panes:[1,2]});
  }
  k.prism([[863.67,1364.00],[869.43,1364.01],[869.45,1367.71],[863.69,1367.70]],5.515,5.54,oldBrick,base);
}

function returns(k:Kit){
  const south=k.edge(869.30,1384.89,862.20,1384.88,[0,1]);
  south.o.copy(k.at(south,0,0,.24));
  k.boxF(south,0,.04,south.len,5.36,-.14,0,oldBrick);
  k.boxF(south,0,5.41,south.len,7.85,-.12,.12,upperBrick);
  k.boxF(south,0,13.27,south.len,3.94,-.12,.12,cap);
  const face={...south,o:k.at(south,0,0,.14)};
  for(const y of [6.60,10.38,14.1]){
    for(const c of [2.20,5.78]) k.window(face,c-1.02,y,2.04,1.82,{glass,frame:sash,panes:[2,1],surround:dark,sw:.07,sill:''});
  }
  // Recess sits behind the ramp and beside the projecting tower. The
  // photographs show a dark entrance bay but do not resolve its leaf count.
  k.boxF(south,3.55,1.03,2.65,2.43,.018,.062,dark);
  const tower=k.edge(862.20,1384.88,862.25,1392.04,[1,0]);
  const end=k.edge(862.25,1392.04,858.49,1392.16,[0,1]);
  for(const f of [tower,end]){
    f.o.copy(k.at(f,0,0,.17));
    k.boxF(f,0,.035,f.len,17.17,-.075,0,upperBrick);
    k.boxF(f,0,17.244,f.len,.09,-.09,.052,cap);
  }
  const ramp=k.edge(869.15,1385.40,863.03,1385.39,[0,1]);
  // Return ramp in local coordinates. Close the sides against the plinth,
  // then use the same incline for every baluster and the handrails.
  const y=(t:number)=>.10+.84*t/ramp.len;
  const smooth='concrete:#c0b7a8', rail='paint:#d6d4c6';
  for(const z of [.64,2.06]){
    k.quad(k.at(ramp,0,.055,z),k.at(ramp,ramp.len,.055,z),k.at(ramp,ramp.len,y(ramp.len),z),k.at(ramp,0,y(0),z),smooth);
    for(let i=0;i<=12;i++){
      const t=ramp.len*i/12;
      k.boxF(ramp,t-.025,y(t),.05,.89,z-.024,z+.024,rail);
    }
    for(const dy of [.45,.87]){
      k.quad(k.at(ramp,0,y(0)+dy,z),k.at(ramp,ramp.len,y(ramp.len)+dy,z),k.at(ramp,ramp.len,y(ramp.len)+dy+.046,z),k.at(ramp,0,y(0)+dy+.046,z),rail);
    }
  }
  k.quad(k.at(ramp,0,y(0),.64),k.at(ramp,ramp.len,y(ramp.len),.64),k.at(ramp,ramp.len,y(ramp.len),2.06),k.at(ramp,0,y(0),2.06),smooth);
  k.boxF(ramp,ramp.len+.012,.045,.67,.895,-.44,2.065,smooth);
  k.boxF(south,3.23,.045,3.02,.897,.10,1.13,smooth);
  for(let i=0;i<5;i++) k.boxF(south,3.43,.044+i*.177,1.96,.176,1.14,2.72-i*.31,smooth);
  const northWalls:V2[][]=[[[866.44,1364.22],[863.69,1364.25]],[[863.69,1364.25],[863.69,1365.18]],[[863.69,1365.18],[860.07,1365.18]],[[860.07,1365.18],[860.07,1363.26]],[[860.07,1363.26],[856,1363.26]]];
  for(const [i,[a,b]] of northWalls.entries()){
    const f=k.edge(...a,...b,[0,-1]);
    if(i===1||i===3)f.n.set(i===1?-1:1,0,0);
    f.o.copy(k.at(f,0,0,.28));
    if(i>0){
      k.boxF(f,0,.04,f.len,4.99,-.12,0,oldBrick);
      k.boxF(f,.01,5.05,f.len-.02,.47,-.10,.097,dark);
      k.boxF(f,0,5.54,f.len,11.68,-.10,.02,upperBrick);
      if(f.len>2.5) {
        k.window(f,f.len/2-.25,2.1,.50,2.14,{glass,frame:sash,panes:[1,2]});
        for(const level of [6.52,10.38,14.09]) k.window(f,f.len/2-.96,level,1.92,1.76,{glass,frame:sash,panes:[2,1],surround:dark,sw:.055,sill:''});
      }
    }
  }
  const alley=k.edge(816.98,1356.98,816.996,1363.14,[-1,0]);
  alley.o.copy(k.at(alley,0,0,.18));
  k.boxF(alley,0,.04,alley.len,4.90,-.10,0,'brick:#895c49,#a18270');
  k.boxF(alley,.012,4.39,alley.len-.024,.43,.014,.17,dark);
  k.boxF(alley,3.39,3.04,.28,.19,.02,.24,base);
}

const views:View[]=[
  {label:'Sethi winter northeast street oblique',cam:[888.3593,1.65,1355.9327],look:[873.2878,5.9117,1365.7740],fov:62.4125,imageSize:[800,533],ref:'https://exhibits.library.utoronto.ca/files/fullsize/6792ef0bb1cdc47b3914b7bc834a211d.jpg'},
  {label:'SimonP southeast street oblique',cam:[885.6756,1.65,1407.1569],look:[874.3259,5.5116,1393.1861],fov:47.7035,imageSize:[696,800],ref:'https://commons.wikimedia.org/wiki/File:D.L._Pratt_Building.JPG'},
  {label:'Parking approach to Pratt',cam:[882,1.65,1393.8],look:[861.4,3.1,1391.7],fov:82,imageSize:[1024,397],ref:'https://transportation.utoronto.ca/wp-content/uploads/parking-6-kings-rd-D-L-Pratt-building-1024x397.png'},
  {label:'Annex passage toward the north',cam:[815.21,2.35,1363.14],look:[815.18,5.8,1353.14],fov:78,imageSize:[800,775],ref:'../sandford-fleming-building/st_2024-08_h344_p22_1.jpg'}
];
const model:BuildingModel={
 name:'D. L. Pratt Building',overlay:true,views,
 facades:[{label:'King’s College Road straight frontage',a:eastA,b:eastB,photos:2},{label:'Accessible entrance south return',a:[869.30,1384.89],b:[862.20,1384.88],photos:2},{label:'Annex passage west brick fragment',a:[816.98,1356.98],b:[816.996,1363.14],photos:1}],
 build(k){street(k);roundedCorner(k);returns(k);}
};
export default model;
