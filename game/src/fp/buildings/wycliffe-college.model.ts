import type { BuildingModel } from '../kit/models';
import type { Kit, Frame, V2, Shape } from '../kit/kit';

const brick = 'brick:#ba7057,#a87260';
const moulding = 'brick:#b86e52,#b27b63';
const sandstone = 'ashlar:#bb8064';
const foundation = 'rubble:#826f64,#69584d';
const coping = 'ashlar:#876951';
const sash = 'paint:#ded8bf';
const slate = 'slate:#657477';
const bronze = 'paint:#47372d';
const eaves = 13.28;
const college = 'https://wycliffecollege.ca/sites/default/files/';

function offset(f: Frame, distance: number): Frame {
  return { ...f, o: f.o.clone().addScaledVector(f.n, distance) };
}
function wall(k: Kit, a: V2, b: V2, normal: V2) {
  const f = offset(k.edge(...a, ...b, normal), .24);
  k.boxF(f, 0, .025, f.len, 2.17, -.18, 0, foundation);
  k.boxF(f, 0, 2.2, f.len, eaves - 2.2, -.19, 0, brick);
  for (const level of [2.16, 3.08, 7.12, 10.65, 13.04]) {
    k.boxF(f, .02, level, f.len - .04, .105, .014, .112, level < 2.2 ? coping : moulding);
  }
  return f;
}
function light(k: Kit, f: Frame, centre: number, base: number, width: number, height: number, shape: Shape='rect', columns=1) {
  k.window(f, centre - width/2, base, width, height, {
    shape, panes:[columns,2], glass:shape === 'round' && height>3 ? 'labGlassLow' : 'labGlassUpper', surround:shape === 'rect' ? coping : moulding,
    sill:coping, sw:shape === 'rect' ? .075 : .17, frame:sash, z:.15,
  });
  // Thin cream sash follows the rounded head independently of the masonry hood.
  const sashFrame=offset(f,.15);
  const inside=k.outline(centre-width/2,base,width,height,shape);
  const outside=k.outline(centre-width/2,base,width,height,shape,.053);
  const ring=(poly:V2[])=>poly.map(([x,y])=>k.at(sashFrame,x,y,.137));
  k.face(ring(outside),sash,sashFrame.n,[ring(inside)]);
}
function stack(k: Kit, f: Frame, t: number, arches=true, basement=true) {
  if (basement) light(k,f,t,.34,1.05,1.48,'segmental');
  light(k,f,t,3.31,1.44,2.92,arches?'round':'rect');
  light(k,f,t,7.52,1.30,2.47);
  light(k,f,t,10.97,1.17,1.75);
}
// Straight strokes in the local tangent plane of each voussoir, read from the sidewalk.
function archLetters(k: Kit, f: Frame, centre: number) {
  const glyphs: Record<string,string[]> = {
    W:['06 10 33 40 56'], Y:['06 33 56','33 30'], C:['56 16 05 01 10 50'],
    L:['06 00 50'], I:['26 20'], F:['00 06 56','03 43'], E:['56 06 00 50','03 43'],
    O:['16 46 55 51 40 10 01 05 16'], G:['56 16 05 01 10 50 53 33'],
  };
  const inscription='WYCLIFFE COLLEGE', radius=1.56;
  for(let i=0;i<inscription.length;i++){
    const angle=Math.PI*(.16+.68*i/(inscription.length-1));
    // On the north face the player's right points towards decreasing game x.
    const tx=centre+radius*Math.cos(angle), y=5.16+radius*Math.sin(angle);
    const point=(u:number,v:number)=>k.at(f,tx-u*Math.sin(angle)+v*Math.cos(angle),y+u*Math.cos(angle)+v*Math.sin(angle),1.161);
    for(const path of glyphs[inscription[i]]??[]){
      const coords=path.split(' ').map(code=>[(Number(code[0])-2.5)*.018,Number(code[1])*.019]);
      for(let j=1;j<coords.length;j++){
        const [a,b]=coords[j-1],[c,d]=coords[j],len=Math.hypot(c-a,d-b);
        const dx=(d-b)*.009/len,dy=(a-c)*.009/len;
        k.quad(point(a+dx,b+dy),point(c+dx,d+dy),point(c-dx,d-dy),point(a-dx,b-dy),'paint:#72503c',f.n);
      }
    }
  }
}
function hoskinPortal(k: Kit, host: Frame, centre: number) {
  const f=offset(host,.40), left=centre-2.53, right=centre+2.53;
  const inner=k.outline(centre-1.40,1.38,2.80,5.18,'round');
  const face=(points:V2[],z:number)=>points.map(([t,y])=>k.at(f,t,y,z));
  // The entrance arch is open all the way back to the door plane.
  const contour:V2[]=[[left,1.38],[left,7.18],[right,7.18],[right,1.38],...inner.slice(1),inner[0]];
  k.face(face(contour,1.08),moulding,f.n);
  for(let i=1;i<inner.length;i++){
    const a=inner[i],b=inner[(i+1)%inner.length];
    k.quad(k.at(f,...a,1.08),k.at(f,...b,1.08),k.at(f,...b,-.10),k.at(f,...a,-.10),sandstone);
  }
  const outer=k.outline(centre-1.40,1.38,2.80,5.18,'round',.27);
  k.face(face(outer,1.12),sandstone,f.n,[face(inner,1.12)]);
  // The cut stones and projecting capitals catch the light inside the recessed approach.
  const spring=5.16;
  for(let i=0;i<19;i++){
    const a=i*Math.PI/19+.009,b=(i+1)*Math.PI/19-.009;
    const ray=(angle:number,r:number)=>k.at(f,centre+Math.cos(angle)*r,spring+Math.sin(angle)*r,1.15);
    k.quad(ray(a,1.415),ray(b,1.415),ray(b,1.675),ray(a,1.675),i%3===0?'ashlar:#c99271':sandstone,f.n);
  }
  archLetters(k,f,centre);
  for(const t of [left,right]){
    k.quad(k.at(f,t,1.38,1.08),k.at(f,t,7.18,1.08),k.at(f,t,7.18,-.26),k.at(f,t,1.38,-.26),brick);
  }
  k.window(offset(f,-.15),centre-1.26,1.41,2.52,4.27,{shape:'round',glass:bronze,frame:'iron',panes:[2,2],surround:sandstone,sw:.095});
  const door=offset(f,-.02);
  k.boxF(door,centre-.86,1.44,1.72,2.83,.05,.15,bronze);
  for(const dx of [-.58,.06]){
    for(const y of [1.73,2.62])k.boxF(door,centre+dx,y,.51,.69,.16,.19,'paint:#5d4636');
    k.boxF(door,centre+dx,3.46,.51,.54,.16,.19,'labGlassLow');
  }
  k.boxF(door,centre-.92,4.31,1.84,.12,.11,.21,coping);
  for(const t of [left+.12,right-.96]){
    k.boxF(f,t,.035,.84,1.32,-.24,1.15,foundation);
    for(let j=0;j<3;j++)k.boxF(f,t+.10+j*.23,1.62,.10,2.63,1.09,1.17,sandstone);
    k.boxF(f,t-.04,4.24,.92,.27,1.095,1.25,sandstone);
  }
  k.boxF(f,left-.13,7.19,5.32,.24,-.24,1.32,coping);
  for(let i=0;i<=12;i++)k.boxF(f,left+.07+i*.406,7.44,.12,.64,.92,1.17,sandstone);
  k.boxF(f,left-.06,8.095,5.17,.17,.86,1.24,coping);
  for(let i=0;i<8;i++)k.boxF(f,centre-1.52,0.03+i*.17,3.04,.17,-.12,3.67-i*.355,coping);
  // Hoskin entrance photo, v1. The sloping stone cheeks flank the stair;
  // the thin black handrails rise separately above their inner edges.
  const foot = 3.67, head = 1.16;
  const vertical = f.u.clone().set(0, 1, 0);
  function slopedSolid(t: number, width: number, lowFoot: number, lowHead: number,
                       highFoot: number, highHead: number, material: string, cap = material) {
    const profile = (x: number) => [
      k.at(f, x, lowFoot, foot), k.at(f, x, lowHead, head),
      k.at(f, x, highHead, head), k.at(f, x, highFoot, foot),
    ];
    const a = profile(t), b = profile(t + width);
    k.face(a, material, f.u.clone().negate());
    k.face(b, material, f.u);
    k.quad(a[0], b[0], b[3], a[3], material, f.n);
    k.quad(a[1], a[2], b[2], b[1], material, f.n.clone().negate());
    k.quad(a[3], b[3], b[2], a[2], cap, vertical);
    k.quad(a[0], a[1], b[1], b[0], material, vertical.clone().negate());
  }
  for (const side of [-1, 1]) {
    const cheekCentre = centre + side * 1.72;
    slopedSolid(cheekCentre - .195, .39, .025, .025, .48, 1.65, foundation, coping);
    const railCentre = centre + side * 1.58;
    const ironwork = 'paint:#252321';
    for (const station of [.04, .50, .96]) {
      const depth = foot + station * (head - foot);
      const base = .48 + station * (1.65 - .48) - .035;
      k.boxF(f, railCentre - .018, base, .036, .64, depth - .018, depth + .018, ironwork);
    }
    slopedSolid(railCentre - .024, .048, 1.075, 2.245, 1.12, 2.29, ironwork);
  }
  k.boxF(f,left+.43,8.28,4.20,6.40,-.25,.19,brick);
  light(k,offset(f,.23),centre,8.55,1.94,1.66,'rect',2);
  light(k,offset(f,.23),centre,11.3,1.94,2.53,'rect',2);
  const hood=k.outline(centre-1.31,11.23,2.62,3.01,'round');
  const hoodOuter=k.outline(centre-1.31,11.23,2.62,3.01,'round',.135);
  k.face(face(hoodOuter,.54),sandstone,f.n,[face(hood,.54)]);
  for(const t of [left+.43,right-.69])k.boxF(f,t,8.29,.26,6.47,.21,.45,moulding);
  for(const t of [left+.27,right-.50])k.boxF(f,t,5.26,.12,1.45,1.09,1.14,sandstone);
  k.hip({cx:963.5,cz:840,w:4.5,d:3.75},14.7,15.82,slate,.10);
}
function hoskin(k:Kit) {
  const west=wall(k,[934.26,836.38],[944.57,836.58],[0,-1]);
  for(const t of [1.9,3.97,6.10,8.25])stack(k,west,t,false);
  k.hip({cx:939.34,cz:847.4,w:10.65,d:22.5},13.36,17.12,slate,.25);
  k.crossGable(west,3.04,4.16,13.31,16.73,brick,slate,moulding);
  for(const t of [4.54,5.66])light(k,west,t,13.48,.79,1.64,'round');
  const recess=wall(k,[944.57,836.58],[944.44,843.94],[1,0]);
  for(const t of [2,5.6])stack(k,recess,t,false,false);
  wall(k,[944.44,843.94],[946.76,843.99],[0,-1]);
  wall(k,[946.76,843.99],[946.85,839.02],[-1,0]);
  const front=wall(k,[946.85,839.02],[976.84,839.59],[0,-1]);
  const next=wall(k,[976.84,839.59],[995.66,839.32],[0,-1]);
  const portal=963.50-946.85;
  for(const x of [949.6,952.0,954.4,957.1,959.55,967.2,969.75,972.22,974.7])stack(k,front,x-946.85,x>958);
  for(const t of [1.7,4.65,7.56,10.42,13.38,16.22])stack(k,next,t);
  k.gable({cx:971.31,cz:844.45,w:49.3,d:10.42},13.35,17.52,slate,brick,.38);
  k.crossGable(front,2.25,9,13.32,18.34,brick,slate,moulding,5.05);
  light(k,front,6.74,13.50,.54,1.36,'round');
  k.crossGable(front,20.36,6.65,13.37,16.98,brick,slate,moulding,4.4);
  for(const t of [22.5,24.82])light(k,front,t,13.46,1,1.9,'round');
  for(const t of [3.2,8.9,14.6]) {
    k.crossGable(next,t-1.03,2.06,13.39,15.26,moulding,slate,coping,2.32);
    light(k,next,t,13.47,.93,1.03);
  }
  hoskinPortal(k,front,portal);
  const east=wall(k,[996.13,836.33],[1006.11,836.18],[0,-1]);
  const projecting=offset(east,.54);
  k.boxF(east,1.02,2.28,7.96,5.25,.02,.54,brick);
  for(const t of [2.38,4.09,5.8,7.51])light(k,projecting,t,3.37,1.14,3.15,'round');
  k.boxF(east,.95,7.55,8.10,.19,.03,.76,coping);
  for(let i=0;i<12;i++)k.boxF(east,1.14+i*.65,7.76,.32,.26,.39,.65,sandstone);
  for(const t of [3.05,4.98,6.91]){
    light(k,east,t,8.03,1.09,2.06);
    light(k,east,t,10.97,1.10,2.15,'round');
  }
  const side=wall(k,[1006.11,836.18],[1006.3,851.6],[1,0]);
  for(const t of [2.06,5.67,9.31,12.97]){
    k.boxF(side,t-1.15,3.05,2.30,3.80,.018,.51,moulding);
    light(k,offset(side,.52),t,3.52,1.99,2.65,'rect',3);
    light(k,side,t,7.6,1.48,2.13);
    light(k,side,t,10.8,1.32,2.07);
    k.crossGable(side,t-1.02,2.04,13.36,15.15,brick,slate,coping,1.88);
  }
  k.gable({cx:1001.14,cz:843.96,w:15.63,d:10.13,rot:Math.PI/2},13.34,18.1,slate,brick,.26);
  light(k,east,east.len/2,15.12,.30,1.05,'round');
  const field=wall(k,[934.26,836.38],[933.87,858.59],[-1,0]);
  for(const t of [5.41,7.06,14.95,16.61])stack(k,field,t,false,false);
  const fieldBay=offset(field,.43);
  k.boxF(field,9.46,2.24,3.32,11.03,.02,.43,brick);
  light(k,fieldBay,11.13,3.22,1.48,2.46,'round');
  for(const t of [10.62,11.70])light(k,fieldBay,t,7.54,.82,1.94);
  light(k,fieldBay,11.15,10.91,1.04,1.95);
  k.crossGable(fieldBay,9.46,3.32,13.32,15.78,brick,slate,moulding);
  for(const [x,z,h] of [[937.83,841.6,17.85],[936.5,853.1,17.44],[951.4,845.1,18.3]])k.chimney(x,z,.74,1.09,13.39,h,brick,moulding);
}
function chapel(k:Kit) {
  const cx=1024.01, cz=837.42, radius=4.80;
  const pitch=Math.PI/9;
  const vertices:V2[]=Array.from({length:10},(_,i)=>[cx-radius*Math.cos(i*pitch),cz-radius*Math.sin(i*pitch)]);
  const tip=k.edge(cx,cz,cx+1,cz);
  for(let i=0;i<9;i++){
    const a=vertices[i], b=vertices[i+1],f=k.edge(...a,...b,[Math.sin((i-4)*pitch),-Math.cos((i-4)*pitch)]);
    k.boxF(f,0,.025,f.len,2.13,-.03,0,foundation);
    k.boxF(f,0,2.16,f.len,7.90,-.03,0,brick);
    k.boxF(f,0,6.03,f.len,.09,0,.12,coping);
    if(i%2===0){
      light(k,f,f.len/2,6.10,.78,2.53,'round');
      k.boxF(f,f.len/2-.023,6.13,.046,2.42,.24,.29,'metal:#665e4e');
    }
    else{
      k.boxF(f,f.len/2-.24,.06,.48,5.52,.012,.37,moulding);
      k.boxF(f,f.len/2-.19,5.61,.38,1.76,.014,.23,sandstone);
      k.quad(k.at(f,f.len/2-.24,5.58,.37),k.at(f,f.len/2+.24,5.58,.37),
        k.at(f,f.len/2+.195,5.93,.23),k.at(f,f.len/2-.195,5.93,.23),coping);
    }
    for(const t of [.27,.89,1.46])k.boxF(f,t-.10,9.37,.20,.39,.01,.24,moulding);
    k.face([k.at(f,0,10.08,.06),k.at(f,f.len,10.08,.06),k.at(tip,0,13.87,-.47)],slate,tip.u.clone().set(0,1,0));
  }
  const east=wall(k,[1027.91,836.95],[1028.20,854.14],[1,0]);
  const west=wall(k,[1018.33,840.54],[1018.81,851.51],[-1,0]);
  for(const [f,stations] of [[east,[2.08,5.74,9.4,13.06]],[west,[3.85,6.9,9.95]]] as const){
    for(const t of stations){
      light(k,f,t,5.30,1.27,4.56,'round');
      const x=t-1.49;
      k.boxF(f,x-.22,.03,.44,3.14,.025,.73,foundation);
      k.boxF(f,x-.215,3.2,.43,4.27,.04,.62,brick);
      k.boxF(f,x-.20,7.51,.40,5.78,.03,.56,moulding);
      const peak=k.at(f,x,14.12,.67);
      for(const depth of [.06,.67]){
        k.face([k.at(f,x-.23,13.3,depth),k.at(f,x+.23,13.3,depth),k.at(f,x,14.12,depth)],brick,f.n);
      }
      for(const edge of [-.23,.23])k.quad(k.at(f,x+edge,13.3,.06),k.at(f,x+edge,13.3,.67),peak,k.at(f,x,14.12,.06),coping);
    }
    k.corbelTable(f,.05,f.len-.06,12.57,moulding,.71);
  }
  const bay=wall(k,[1016.91,837.11],[1016.97,840.56],[-1,0]);
  wall(k,[1016.97,840.56],[1018.33,840.54],[0,1]);
  k.crossGable(bay,.04,bay.len-.08,13.29,15.03,brick,slate,coping,2.66);
  // Stair on the sheltered south cheek of the projecting west gable.
  const stair=k.edge(1016.93,840.62,1018.30,840.60,[0,1]);
  for(let i=0;i<8;i++)k.boxF(stair,.06,.047+i*.202,1.24,.202,0,2.55-i*.285,coping);
  for(const t of [.04,1.34]){
    for(let i=0;i<4;i++)k.boxF(stair,t-.025,.17+i*.35,.05,.86,2.37-i*.53,2.42-i*.53,'iron');
    k.quad(k.at(stair,t,1.04,2.42),k.at(stair,t,2.39,.35),k.at(stair,t,2.45,.35),k.at(stair,t,1.10,2.42),'iron',stair.u);
  }
  const chapelFront=wall(k,[1016.91,837.11],[1027.91,836.95],[0,-1]);
  k.gable({cx:1022.56,cz:846.39,w:18.92,d:11.14,rot:Math.PI/2},13.37,17.07,slate,brick,.20);
  k.crossGable(chapelFront,1.45,9.49,13.42,17.41,brick,slate,coping,1.17);
}
const model:BuildingModel={
  name:'Wycliffe College', overlay:true,
  facades:[
    {label:'Hoskin · west pavilion and recessed brick range',a:[934.26,836.38],b:[995.66,839.32],photos:2},
    {label:'Hoskin · raised terracotta portal',a:[960.98,839.29],b:[966.02,839.39],photos:2},
    {label:'Hoskin · eastern gabled wing',a:[996.13,836.33],b:[1006.11,836.18],photos:2},
    {label:'Chapel lawn · college return',a:[1006.11,836.18],b:[1006.30,851.60],photos:1},
    {label:'Founders’ Chapel · north apse',a:[1019.21,837.42],b:[1028.81,837.42],photos:2},
    {label:'Founders’ Chapel · sign-side wall',a:[1027.91,836.95],b:[1028.20,854.14],photos:2},
    {label:'Founders’ Chapel · gabled west bay and windows',a:[1016.91,837.11],b:[1018.81,851.51],photos:1},
    {label:'Back Campus · west wall',a:[934.26,836.38],b:[933.87,858.59],photos:1},
  ],
  views:[
    {label:'Randy OHC · winter Hoskin approach',cam:[922,2.2,795],look:[951,8.0,837],fov:58,imageSize:[1120,625],ref:'randy-ohc-hoskin.jpg'},
    {label:'College · entrance and projecting balcony',cam:[954.5,1.7,818.7],look:[965.2,6.34,839.0],fov:53,imageSize:[1200,798],ref:college+'Wycliffe_Font_Entrance_edited_3.jpg'},
    {label:'B. Sutherland · chapel and east college wing',cam:[1047,2,813],look:[1015,7.5,842],fov:68,imageSize:[1024,765],ref:'sutherland-chapel.jpg'},
    {label:'College · chapel apse and west aisle',cam:[1005.6,1.7,826.4],look:[1021.7,7.96,841.2],fov:76,imageSize:[1057,705],ref:college+'Chapel%20_outdside.jpg'},
    {label:'College · east chapel beyond sign',cam:[1054.4,1.8,835.3],look:[1026,8.1,846.5],fov:68,imageSize:[1000,658],ref:college+'Wycliffe_Spring_Photo.JPG'},
    {label:'Jeff Hitchcock · east gable and projected arcade',cam:[1011.9,1.62,825.1],look:[998.3,8.23,836.8],fov:77,imageSize:[1023,667],ref:'hitchcock-east-gable.jpg'},
    {label:'U.S. Embassy · west pavilion detail crop',cam:[895.5,1.75,851.5],look:[934.1,8.7,842.8],fov:27,imageSize:[420,354],ref:'back-campus-field-crop.jpg'},
  ],
  build(k){hoskin(k);chapel(k);}
};
export default model;
