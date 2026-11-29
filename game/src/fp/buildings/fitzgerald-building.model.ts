import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';

type Run={ label:string; a:V2; b:V2; out:V2; photos:number };
const south:Run={label:'College · restored nine-bay block',a:[1030.02,1411.55],b:[1057.57,1411.24],out:[0,1],photos:4};
const addition:Run={label:'College · three-bay southeast addition',a:south.b,b:[1066.36,1411.14],out:[0,1],photos:2};
const west:Run={label:'Taddle Creek · historic portal and southwest wall',a:south.a,b:[1029.51,1372.29],out:[-1,0],photos:3};
// The OSM enclosure connects the southeast wing to the centre wing. City
// 898 occupies the other court, a full wing north of this photographed bay.
const court:Run={label:'South court · glass enclosure and square entrance',a:[1056.04,1400.28],b:[1055.90,1388.97],out:[1,0],photos:4};
const back:Run={label:'South court · masonry visible through glazing',a:[1044.90,1400.40],b:[1044.74,1389.02],out:[1,0],photos:3};
const courtWing:Run={label:'South court · north-facing College wing',a:[1044.9,1400.4],b:[1066.22,1400.17],out:[0,-1],photos:3};
const frontispiece:Run={label:'North court · blind arch and sash stack',a:[1045.03,1360.38],b:[1044.85,1355.63],out:[1,0],photos:1};
const wing:Run={label:'North court · south-facing wing',a:[1044.85,1355.63],b:[1056.34,1355.51],out:[0,1],photos:1};
const brick='brick:#80594e,#b9a098', quoin='brick:#926959,#b9a098';
const stone='paint:#c4b6a0', trim='paint:#d2c8b5', footing='ashlar:#b7b2a5', metal='metal:#444747';
const sash='paint:#c9c6b6',glass='paint:#56696b',door='paint:#24433c',dark='paint:#41423f';
const era='https://media.eraarch.ca/wp-content/uploads/2025/09/';
const photo=(suffix:string)=>era+suffix+'_StevenEvans.jpg';

function frame(k:Kit,r:Run,depth=.36){
  const f=k.edge(...r.a,...r.b,r.out);
  return {...f,o:k.at(f,0,0,depth)};
}
function face(k:Kit,f:Frame,polygon:V2[],depth:number,mat:string){
  k.face(polygon.map(([t,y])=>k.at(f,t,y,depth)),mat,f.n);
}
function strip(k:Kit,f:Frame,y:number,h:number,depth:number,mat:string){
  k.boxF(f,.006,y,f.len-.012,h,-.09,depth,mat);
}
function sashWindow(k:Kit,f:Frame,c:number,y:number,w:number,h:number,rows:number,ornate=false){
  k.window(f,c-w/2,y,w,h,{glass,frame:sash,panes:[3,rows],surround:stone,sw:.14,proj:.17,sill:trim});
  face(k,f,[[c-.086,y+h+.16],[c+.086,y+h+.16],[c+.149,y+h+.47],[c-.149,y+h+.47]],.097,trim);
  if(ornate) {
    k.boxF(f,c-w/2-.19,y+h+.16,w+.38,.23,.08,.25,stone);
    k.boxF(f,c-w/2-.25,y+h+.40,w+.50,.10,.075,.32,trim);
  }
}
function cornice(k:Kit,f:Frame,y:number){
  strip(k,f,y,.16,.23,stone);
  const n=Math.round(f.len/.40);
  for(let j=0;j<n;j++)k.boxF(f,(j+.22)*f.len/n,y+.165,.17,.13,.11,.32,stone);
  strip(k,f,y+.297,.19,.40,trim);
  strip(k,f,y+.493,.085,.47,stone);
}
function elevation(k:Kit,f:Frame,centres:number[],base:number,street:boolean,portal=-100){
  strip(k,f,.03,base-.03,.015,footing);
  strip(k,f,base+.012,14.35,.018,brick);
  const middle=base+5.12,upper=base+9.62;
  for(const [y,h,d] of [[base-.04,.16,.22],[middle-.12,.22,.16],[upper-.05,.12,.19],[base+13.36,.26,.21]]) strip(k,f,y,h,d,stone);
  cornice(k,f,upper+.09);
  for(const [i,c] of centres.entries()){
    const historicPortal=Math.abs(c-portal)<1.1;
    const ornate=street && f.len>20 && i>=2 && i<=6;
    if(!historicPortal) {
      sashWindow(k,f,c,base+.63,1.56,3.60,6,ornate);
      sashWindow(k,f,c,middle+.67,1.61,2.77,5);
    }
    sashWindow(k,f,c,upper+1.03,1.59,2.04,4);
    if(street && f.len>20 && i<4){
      const y=.13,w=i<2?1.42:1.61;
      k.window(f,c-w/2,y,w,base-.46,{glass:i<2?'glass:#718482':dark,frame:metal,panes:[1,1],surround:stone,sw:.10});
      if(i>=2){
        k.boxF(f,c-.54,.17,.83,2.26,.095,.14,'glass:#5c6966');
        k.boxF(f,c+.35,.17,.25,2.26,.097,.14,'glass:#78817a');
        k.boxF(f,c-.54,2.5,1.16,.20,.10,.14,'glass:#64726c');
        k.boxF(f,c+.18,.99,.034,.49,.152,.21,metal);
      }
    }else if(!historicPortal) {
      k.window(f,c-.64,base-1.76,1.28,1.25,{glass,frame:metal,panes:[3,2],surround:footing,sw:.085});
    }
    const parapet=base+13.78;
    // Dark recess behind short baluster groups above each opening.
    k.boxF(f,c-.71,parapet,1.42,.43,.045,.066,dark);
    for(let b=0;b<5;b++){
      const x=c-.62+b*.30;
      k.boxF(f,x,parapet+.025,.084,.36,.079,.16,trim);
      k.boxF(f,x-.024,parapet+.12,.131,.11,.17,.19,stone);
    }
  }
  strip(k,f,base+14.38,.14,.19,stone);
  for(const t of [.009,f.len-.59])for(let y=base+.32,j=0;y<base+13.24;y+=.43,j++){
    k.boxF(f,t,y,j%2?.51:.34,.385,.023,.083,quoin);
  }
}

function heritagePortal(k:Kit,f:Frame,c:number){
  const floor=2.88;
  const rises=15,rise=(floor-.03)/rises;
  for(let i=0;i<rises;i++) {
    const depth=.92+(rises-i)*.205;
    k.boxF(f,c-2.62,.03+i*rise,5.24,rise,-.03,depth,footing);
  }
  for(const side of [-1,1]){
    const t=c+side*2.40;
    for(let i=0;i<12;i++){
      const z=1.08+i*.255,top=floor+1.04-i*.244;
      k.boxF(f,t,top-.98,.037,.98,z,z+.039,metal);
    }
    const z0=1.08,z1=3.89;
    k.quad(k.at(f,t,floor+1.08,z0),k.at(f,t,floor-1.60,z1),k.at(f,t,floor-1.54,z1),k.at(f,t,floor+1.14,z0),metal);
    const p=c+side*1.49;
    k.boxF(f,p-.34,floor,.68,.32,.11,.76,stone);
    k.boxF(f,p-.26,floor+.33,.52,3.44,.13,.66,stone);
    for(let j=0;j<5;j++)k.boxF(f,p-.22+j*.10,floor+.44,.039,3.20,.67,.694,trim);
    k.boxF(f,p-.34,floor+3.78,.68,.40,.10,.80,trim);
  }
  k.window(f,c-.85,floor+.02,1.70,2.42,{z:.24,glass:door,frame:dark,panes:[2,1],surround:stone,sw:.11,proj:.18});
  for(const t of [c-.70,c+.11])for(let i=0;i<3;i++){
    k.boxF(f,t,floor+.29+i*.66,.58,.43,.342,.367,'paint:#335049');
    k.boxF(f,t+.047,floor+.33+i*.66,.49,.33,.374,.396,door);
  }
  const sy=floor+2.53,r=.84;
  const arc:V2[]=[[c-r,sy],[c+r,sy]];
  for(let j=1;j<=18;j++){const a=Math.PI*j/18;arc.push([c+r*Math.cos(a),sy+r*Math.sin(a)]);}
  face(k,f,arc,.18,'glass:#988257');
  for(let j=1;j<8;j++){
    const a=j*Math.PI/8,dx=r*Math.cos(a),dy=r*Math.sin(a);
    face(k,f,[[c-.015,sy],[c+.015,sy],[c+dx+.015,sy+dy],[c+dx-.015,sy+dy]],.205,metal);
  }
  k.boxF(f,c-1.93,floor+4.20,3.86,.32,.10,.84,stone);
  k.boxF(f,c-2.03,floor+4.53,4.06,.15,.08,.96,trim);
  // Curled broken pediment springing up beside the balcony.
  for(const side of [-1,1]){
    const outline:V2[]=[];
    for(let i=0;i<=12;i++){const u=i/12;outline.push([c+side*(1.97-.94*u),floor+4.69+.84*Math.sin(u*Math.PI/2)]);}
    face(k,f,[...outline,...outline.slice().reverse().map(([x,y]):V2=>[x,y+.17])],.80,stone);
  }
  sashWindow(k,f,c,floor+4.95,1.38,2.64,5);
  for(let j=0;j<12;j++)k.boxF(f,c-.88+j*.16,floor+4.69,.038,.77,.84,.89,metal);
  k.boxF(f,c-.94,floor+5.48,1.88,.065,.82,.91,metal);
  face(k,f,[[c-1.03,floor+7.84],[c,floor+8.43],[c+1.03,floor+7.84]],.23,trim);
}

function glassCourt(k:Kit){
  const f=frame(k,court,.22),h=12.25,n=7,b=frame(k,back);
  strip(k,b,.04,3.06,.01,footing);
  strip(k,b,3.12,14.50,.01,brick);
  for(let i=0;i<4;i++){
    const c=(i+.5)*b.len/4;
    k.window(b,c-.64,.36,1.28,2.35,{glass,frame:metal,surround:stone,panes:[2,2]});
    k.window(b,c-.79,5.04,1.58,2.9,{shape:'round',glass,frame:sash,surround:stone,sw:.135,panes:[2,3]});
    sashWindow(k,b,c,9.45,1.55,2.30,4);
  }
  for(const y of [4.74,8.52,12.46])strip(k,b,y,.16,.19,stone);
  const portal=f.len*.36;
  k.boxF(f,.10,3.36,f.len-.20,.92,-8.25,-7.01,'paint:#946b42');
  for(let i=0;i<n;i++){
    const t=i*f.len/n,w=f.len/n;
    k.boxF(f,t,.08,.085,h,-.15,.14,metal);
    for(const [y,height] of [[.10,4.34],[4.54,3.33],[7.97,4.20]]){
      face(k,f,[[t+.09,y],[t+w-.02,y],[t+w-.02,y+height],[t+.09,y+height]],.04,'clearGlass:#92afad');
    }
    const end=t+w-.012;
    k.quad(k.at(f,t+.02,h,-.09),k.at(f,end,h,-.09),k.at(f,end,h+1.5,-10.5),k.at(f,t+.02,h+1.5,-10.5),'clearGlass:#b9c9c4');
    k.quad(k.at(f,t,h,-.09),k.at(f,t,h-.16,-.09),k.at(f,t,h+1.34,-10.5),k.at(f,t,h+1.5,-10.5),stone);
  }
  for(const y of [4.45,7.89,h])strip(k,f,y,.10,.16,metal);
  k.boxF(f,portal-1.35,.07,2.70,3.13,.18,1.18,stone);
  k.window(f,portal-.92,.12,1.84,2.49,{z:1.20,glass,frame:metal,panes:[2,1],surround:dark,sw:.076});
  k.boxF(f,portal-.99,2.71,1.98,.17,1.205,1.27,glass);
  const cheek=frame(k,courtWing);
  elevation(k,cheek,centres(cheek.len,7),3.09,false);
}

function roofTerrace(k:Kit){
  const r={cx:1039.78,cz:1380.3,w:5.04,d:17.8,rot:-.01};
  k.box(r,20.56,23.66,'glass:#77969f',metal);
  for(const side of ['-x','+x','-z','+z'] as const){
    const f=k.side(r,side),n=Math.round(f.len/1.42);
    for(let i=0;i<n;i++)k.boxF(f,i*f.len/n+.02,20.6,.038,2.99,.013,.049,metal);
    k.boxF(f,.01,22.20,f.len-.02,.057,.016,.057,metal);
  }
}

const centres=(length:number,count:number)=>Array.from({length:count},(_,i)=>(i+.5)*length/count);
const model:BuildingModel={
 name:'Fitzgerald Building',overlay:true,
 facades:[south,addition,west,court,back,courtWing,frontispiece,wing].map(({label,a,b,photos})=>({label,a,b,photos})),
 views:[
  {label:'Evans · restored College ground entrance',cam:[1037.4,1.70,1442],look:[1037.6,8.1,1411.4],fov:52,imageSize:[900,654],ref:photo('18103751/Fitzgerald_MG_2191')},
  {label:'Evans · original Taddle Creek portal',cam:[1018.2,4.8,1386.65],look:[1029.68,6.0,1386.65],fov:39,imageSize:[436,654],ref:photo('18103748/Fitzgerald_MG_2172_HDR')},
  {label:'Evans · southwest return from College',cam:[1016.3,1.75,1430],look:[1034.6,8.25,1408.0],fov:64,imageSize:[778,654],ref:photo('18103736/Fitzgerald_MG_1331_32')},
  {label:'Evans · glazed east court and entrance cube',cam:[1066.4,2.14,1389.0],look:[1056,6.15,1394.9],fov:84,imageSize:[900,654],ref:photo('18103803/Fitzgerald_MG_2366_HDR')},
  {label:'Evans · open north court',cam:[1062.3,3.3,1370.8],look:[1049,9.7,1356.1],fov:67,imageSize:[900,654],ref:photo('18103743/Fitzgerald_MG_1560_HDR')},
 ],
 build(k){
   for(const [run,bays,base] of [[south,9,3.48],[addition,3,3.08]] as const){
     const f=frame(k,run); elevation(k,f,centres(f.len,bays),base,true);
   }
   const w=frame(k,west),c=24.95;
   elevation(k,w,[2.0,5.1,8.2,11.3,14.4,17.5,21.89,c,28.01,32.4,35.5,38.1],3.48,false,c);
   const s=frame(k,south);
   for(const [y,h,d,mat] of [[.03,3.41,.016,footing],[3.46,14.37,.018,quoin],[3.44,.16,.22,stone],
     [8.48,.22,.16,stone],[13.17,.16,.23,stone],[13.48,.19,.40,trim],[17.86,.14,.19,stone]] as const){
     k.quad(k.at(w,0,y,d),k.at(s,0,y,d),k.at(s,0,y+h,d),k.at(w,0,y+h,d),mat);
   }
   heritagePortal(k,w,c);
   const a=frame(k,wing);
   elevation(k,a,centres(a.len,4),3.30,false);
   const n=frame(k,frontispiece),mid=n.len/2;
   strip(k,n,1.44,18.62,.014,brick);
   k.boxF(n,mid-.91,3.14,1.82,14.34,.04,.11,stone);
   for(const y of [4.5,9.04,13.42])k.window(n,mid-.67,y,1.34,2.80,{z:.12,glass,frame:sash,panes:[3,4],surround:trim,sw:.10});
   face(k,n,k.outline(mid-.88,16.83,1.76,1.32,'round'),.14,trim);
   glassCourt(k);
   roofTerrace(k);
   const pent=frame(k,{...south,a:[1039.54,1407.4],b:[1044.6,1407.34]});
   strip(k,pent,18.01,3.16,.02,brick);
   for(const x of [1.24,3.83]) sashWindow(k,pent,x,18.69,1.00,1.44,3);
   strip(k,pent,21.20,.19,.20,metal);
 }
};
export default model;


