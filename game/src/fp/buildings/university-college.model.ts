import { drawFacadeBays } from '../kit/facadeBays';
import type { BuildingModel, View } from '../kit/models';
import type { Frame, Kit } from '../kit/kit';

/*
 * University College (1856-59, Cumberland & Storm), Norman Romanesque Revival.
 * Plan from OSM/City footprint (game coords, south = +z). Elevation details from: the user's Front Campus
 * photo (south front, centred on tower), Parks Canada photos (south front; SW oblique with ivy wing;
 * tympanum close-up), Street View photosphere from Front Campus (Dec 2016).
 *
 * South front, west -> east: octagonal west tower (cone) | lower ivy-covered west block | west pavilion
 * (steep mansard, iron cresting) | 3 bays | gabled bay | TOWER (porch, paired arch window, blind arcade,
 * triple belfry, corbel table, parapet, stair turret with stone spire) | gabled bay | 3 bays | east pavilion
 * | east block | SE octagonal turret with spire. 3 storeys over a low plinth; round-arched windows with
 * buff sandstone voussoirs; string courses at each sill; polychrome banded slate roofs; tall chimneys.
 */
const WALL = 'rubble:#786e61,#a5957e', TRIM = 'ashlar:#c9bea2', ROOF = 'slateBand:#896f6a,#a39a84', ROOF_D = 'slate:#5d5f63';
const FRAME = 'paint:#ddd6c4', DOOR = 'paint:#5a3420', IRON = 'iron', SPIRE = 'slate:#4f5458';
// Heights scaled off the user's photo using the tower's 9.9 m width (143 px -> 14.4 px/m):
// eave ~12.5, ridge ~17, tower parapet ~28.5, spire ~35.5, pavilion mansard to ~20 (+cresting).
const EAVE = 12.5, RIDGE = 17;
// low basement lights, tall main-floor arches, upper-floor arches
const FLOORS = [{ y: 0.55, h: 1.25 }, { y: 2.7, h: 3.3 }, { y: 7.7, h: 3.0 }];
const COURSES = [2.35, 7.35, EAVE - 0.5];

// The footprint below the eaves reaches z=1047.0 here. Its wall used to hide the lower tower lights.
const tower = { cx: 879.45, cz: 1042.1, w: 9.9, d: 10 };
const porch = { cx: 879.45, cz: 1048.0, w: 7.4, d: 3.2 };
const southWalls: { a: number; b: number; z: number; bays: number; kind: 'pair' | 'single'; photoBays?: number }[] = [
  { a: 834.2, b: 848.3, z: 1045.0, bays: 3, kind: 'single' },     // west end block front
  { a: 848.3, b: 857.2, z: 1041.1, bays: 2, kind: 'pair' },       // west pavilion front
  { a: 857.2, b: 869.2, z: 1041.1, bays: 3, kind: 'pair' },       // range
  { a: 869.2, b: 874.5, z: 1044.0, bays: 1, kind: 'pair' },       // gabled bay W of tower
  { a: 884.4, b: 888.6, z: 1043.8, bays: 1, kind: 'pair' },       // gabled bay E of tower
  { a: 888.6, b: 901.7, z: 1040.6, bays: 3, kind: 'pair' },       // range
  { a: 901.7, b: 910.5, z: 1040.6, bays: 2, kind: 'pair' },       // east pavilion front
  { a: 913.3, b: 924.4, z: 1044.4, bays: 3, kind: 'single', photoBays: 1 }, // only the first whole bay fits the Front Campus view
];
const southFrontViews: View[] = [
  { label: 'Front Campus, south front centred on tower (user photo)', cam: [879.4, 0.8, 1205], look: [879.4, 13.5, 1042], fov: 27.5 },
  { label: 'Street View photosphere Dec 2016', lat: 43.6618858, lon: -79.39522, heading: 322.6, pitch: 11.3, fov: 80, eye: 1.7, ref: 'tool-results/mcp-Claude_Browser-blob-1795487209020-ju9suy.jpg' },
  { label: 'Parks Canada SE oblique from King\'s College Circle', cam: [899, 1.6, 1071], look: [860, 12, 1040], fov: 62, ref: 'scratchpad/refphotos/pc_91505.jpg' },
];
// Count registered photos of the elevation as a whole. Their fields of view overlap at the tower.
function southFront(west: number, east: number, z: number): NonNullable<BuildingModel['facades']>[number] {
  return { label: 'South front', a: [west, z], b: [east, z], photos: southFrontViews.length };
}

/** The portal steps back through successive arches to a timber door. All depths are estimates. */
function entrance(k: Kit) {
  const F = k.side(porch, '+z'), mid = F.len / 2, spring = 2.55;
  const orders = [
    { radius: 2.25, depth: 0, mat: 'ashlar:#c4af8d' },
    { radius: 1.93, depth: -0.15, mat: 'ashlar:#ac9577' },
    { radius: 1.62, depth: -0.34, mat: 'ashlar:#c8b493' },
    { radius: 1.31, depth: -0.59, mat: 'ashlar:#ab957b' },
    { radius: 1.02, depth: -0.85, mat: 'ashlar:#b6a184' },
  ];
  function contour(radius: number, depth: number) {
    const curve = [k.at(F, mid - radius, 0, depth)];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * i / 24;
      curve.push(k.at(F, mid - radius * Math.cos(a), spring + radius * Math.sin(a), depth));
    }
    curve.push(k.at(F, mid + radius, 0, depth));
    return curve;
  }
  for (const side of ['-x', '+x', '-z'] as const) {
    const wall = k.side(porch, side);
    k.quad(k.at(wall, 0, 0), k.at(wall, wall.len, 0), k.at(wall, wall.len, 4.9), k.at(wall, 0, 4.9), TRIM, wall.n);
  }
  k.face([k.at(F, 0, 0), ...contour(orders[0].radius, 0), k.at(F, F.len, 0),
    k.at(F, F.len, 4.9), k.at(F, 0, 4.9)], TRIM, F.n);
  for (let i = 0; i < orders.length - 1; i++) {
    const a = orders[i], b = orders[i + 1];
    const outer = contour(a.radius, a.depth), lip = contour(b.radius, a.depth), inner = contour(b.radius, b.depth);
    for (let j = 0; j < outer.length - 1; j++) {
      k.quad(outer[j], outer[j + 1], lip[j + 1], lip[j], a.mat, F.n);
      k.quad(lip[j], lip[j + 1], inner[j + 1], inner[j], b.mat);
    }
    // Rounded projecting moulding just inside the outer edge of each stone order.
    const rim = contour(a.radius - 0.04, a.depth);
    const crown = contour(a.radius - 0.10, a.depth + 0.055);
    const foot = contour(a.radius - 0.16, a.depth);
    for (let j = 0; j < rim.length - 1; j++) {
      k.quad(rim[j], rim[j + 1], crown[j + 1], crown[j], TRIM);
      k.quad(crown[j], crown[j + 1], foot[j + 1], foot[j], a.mat);
    }
  }
  const door = orders[orders.length - 1];
  const outerDoor = contour(door.radius, door.depth);
  const doorHead = outerDoor.slice(1, -1).map((point, i) => {
    const angle = Math.PI * i / 24;
    return point.clone().setY(spring + 0.22 * Math.sin(angle));
  });
  k.face([...outerDoor.slice(1, -1), ...doorHead.slice(1, -1).reverse()], 'ashlar:#ab9b7e', F.n);
  k.face([outerDoor[0], ...doorHead, outerDoor[outerDoor.length - 1]], DOOR, F.n);
  // South door panels and recessed bronze hardware in the lawn crop.
  for(const sign of [-1,1])for(const y of [.2,1.38]){
    const a=mid+(sign<0?-.84:.14);
    for(const t of [a,a+.65])k.boxF(F,t,y,.048,1.01,door.depth+.02,door.depth+.068,'paint:#79543a');
    for(const h of [y,y+.965])k.boxF(F,a,h,.698,.045,door.depth+.025,door.depth+.069,'paint:#79543a');
  }
  // A dark meeting stile and inset wooden panels give the two leaves a readable centre.
  k.boxF(F, mid - 0.025, 0.015, 0.05, spring + 0.18, door.depth, door.depth + 0.035, 'paint:#39271e');
  for (const offset of [-0.8, 0.18]) for (const bottom of [0.22, 1.40]) {
    k.boxF(F, mid + offset, bottom, 0.62, 0.94, door.depth, door.depth + 0.025, 'paint:#573727');
  }
  k.gable({ ...porch, rot: Math.PI / 2, w: porch.d, d: porch.w }, 4.9, 7.8, ROOF_D, TRIM, 0.15);
  // Staggered rows of small blind arches cover the sandstone field between portal and gable.
  // South lawn detail. Impost blocks and colonnettes terminate at the springing.
  for(const sign of [-1,1])for(const {depth,radius} of orders.slice(0,4)){
    const t=mid+sign*(radius-.135), q=k.at(F,t,0,depth+.02);
    k.ngon(q.x,q.z,.105,.19,spring-.22,'ashlar:#ad9574',8);
    for(const [y,h,w] of [[.01,.18,.28],[spring-.22,.13,.26],[spring-.09,.09,.30]])
      k.boxF(F,t-w/2,y,w,h,depth-.04,depth+.152,TRIM);
  }
  for(const dx of [-.16,.16])k.boxF(F,mid+dx-.025,.96,.05,.3,door.depth+.01,door.depth+.095,'metal:#987348');
  const pitch = 0.28, half = pitch / 2;
  for (let row = 0; row < 30; row++) {
    const y = spring + row * 0.185;
    for (let t = half + (row % 2) * half; t < F.len - half; t += pitch) {
      const near = Math.max(0, Math.abs(t - mid) - half);
      const ceiling = 7.8 - (Math.abs(t - mid) + half) * 2.9 / mid;
      if (y + half > ceiling - 0.14 || Math.hypot(near, y - spring) < orders[0].radius + 0.065) continue;
      for (let i = 0; i < 6; i++) {
        const point = (step: number, r: number, z: number) => k.at(F, t + r * Math.cos(step * Math.PI / 6), y + r * Math.sin(step * Math.PI / 6), z);
        k.quad(point(i, half, 0.008), point(i + 1, half, 0.008), point(i + 1, half - 0.038, 0.048), point(i, half - 0.038, 0.048), 'ashlar:#c3ac87', F.n);
      }
    }
  }
}

const eastEnd = { label: 'East wing · southeast return', a: [924.4,1044.5], b: [924.6,1033.6], photos: 1 } as const;
const eastGable = { label: 'East wing · stair pavilion gable', a: [922.2,1026.9], b: [922.2,1015.9], photos: 3 } as const;
const eastLink = { label: 'East wing · Circle range south of Senate', a: [921.7,1015.9], b: [921.7,1001.8], photos: 3 } as const;
const senate = { label: 'East wing · Senate entrance', a: [921.85,1001.7], b: [921.85,995.1], photos: 2 } as const;
const northRange = { label: 'East wing · range north of Senate', a: [919.5,990], b: [919.2,966.7], photos: 2 } as const;
const drum = { label: 'East wing · octagonal stair, east facet', a: [926.5,1032.8], b: [926.5,1029.84], photos: 2 } as const;
const eastFaces = [eastEnd,drum,eastGable,eastLink,senate,northRange];
const stoneDark = 'ashlar:#746b5b', stoneLight = 'ashlar:#b6a68b', sashStone = 'paint:#c4b99e';
const windowGlass = 'glass:#42483c', eastStone = 'rubble:#625d54,#a99e8c';
function eastFrame(k:Kit, edge:typeof eastFaces[number], out=0.12) {
  const f=k.edge(edge.a[0],edge.a[1],edge.b[0],edge.b[1],[1,0]);
  return {...f,o:f.o.clone().addScaledVector(f.n,out)};
}
function along(f:Frame,z:number) { return (z-f.o.z)/f.u.z; }
function shoulder(k:Kit,f:Frame,c:number,sill:number,height:number,width:number) {
  const r=width/2, y=sill+height-r, outer=r+.20;
  for(let i=0;i<11;i++) {
    const pt=(rad:number,t:number)=>k.at(f,c+rad*Math.cos(t),y+rad*Math.sin(t),.251);
    const a=i*Math.PI/11+.012,b=(i+1)*Math.PI/11-.012;
    k.quad(pt(r+.015,a),pt(outer,a),pt(outer,b),pt(r+.015,b),i%3===0?'ashlar:#9e927d':stoneLight,f.n);
  }
}
// The shafts stand between separate lights, with a wider capital below each arch.
function light(k:Kit,f:Frame,c:number,sill:number,height:number,width:number,flat=false,glass=windowGlass) {
  k.window(f,c-width/2,sill,width,height,{shape:flat?'segmental':'round',frame:sashStone,
    glass,panes:[1,2],surround:stoneLight,sw:.135,proj:.235,sill:stoneDark});
  // Project the sash rails beyond the glass so the meeting rail is visible in raking light.
  const base=sill+.055,top=sill+height-(flat?.10:width*.5);
  for(const sign of [-1,1])
    k.boxF(f,c+sign*(width/2-.049)-.025,base,.050,top-base,.066,.11,sashStone);
  k.boxF(f,c-width*.46,sill+height*.47,width*.92,.05,.074,.13,FRAME);
  if(!flat) shoulder(k,f,c,sill,height,width);
}
function lights(k:Kit,f:Frame,c:number,sill:number,h:number,w:number,n:number,pitch:number,flat=false) {
  for(let i=0;i<n;i++) light(k,f,c+(i-(n-1)/2)*pitch,sill,h,w,flat);
  for(let i=1;i<n;i++){
    const t=c+(i-n/2)*pitch,y=sill+.18,top=sill+h-(flat?.24:w/2);
    k.ngon(k.at(f,t,0,.21).x,k.at(f,t,0,.21).z,.115,y,top-.18,stoneDark,8);
    k.boxF(f,t-.165,top-.18,.33,.16,.10,.36,stoneLight);
  }
}
function eastCourse(k:Kit,f:Frame,t0:number,t1:number,y:number) {
  k.boxF(f,t0,y,t1-t0,.12,.04,.25,stoneDark);
}
function stairTurret(k:Kit) {
  const cx=923.4,cz=1031.30,r=3.49,top=18.61;
  k.ngon(cx,cz,r,.01,top,WALL,8);
  k.ngon(cx,cz,r+.08,top,top+.14,TRIM,8);
  k.cone(cx,cz,r+.23,top+.14,25.01,ROOF_D,8);
  k.finial(cx,25.01,cz,1.0,IRON);
  const facet=(a:number)=>{
    const p=(s:number)=>[cx+r*Math.cos(a+s),cz+r*Math.sin(a+s)] as [number,number];
    return k.edge(...p(Math.PI/8),...p(-Math.PI/8),[Math.cos(a),Math.sin(a)]);
  };
  for(const [angle,sill] of [[Math.PI/4,12.0],[0,11.39],[-Math.PI/4,9.8]]){
    const f=facet(angle);
    light(k,f,f.len/2,sill,1.46,.70);
    lights(k,f,f.len/2,14.96,1.58,.48,2,.86);
    eastCourse(k,f,0,f.len,14.51);
    k.corbelTable(f,.08,f.len-.08,17.93,stoneLight,.43);
  }
  // East stair cheek projects beyond the octagon. The two staggered lower lights
  // belong to the stair flight, rather than a level pair of room windows.
  const f=eastFrame(k,drum,.31);
  const wall=[[-.98,.04],[f.len+.97,.04],[f.len+.97,6.45],[f.len+.37,6.90],
    [f.len+.37,8.12],[.30,8.89],[-.98,8.89]];
  k.face(wall.map(([t,y])=>k.at(f,t,y,.015)),WALL,f.n);
  for(let i=1;i<wall.length;i++){
    const [a,y]=wall[i],[b,h]=wall[(i+1)%wall.length];
    k.quad(k.at(f,a,y,.015),k.at(f,b,h,.015),k.at(f,b,h,-.73),k.at(f,a,y,-.73),WALL);
  }
  light(k,f,.48,5.35,1.73,.72,true);light(k,f,2.64,5.03,1.67,.72,true);
  k.boxF(f,-1.15,.06,f.len+2.31,1.40,-.33,.30,WALL);
  eastCourse(k,f,-1.14,f.len+1.15,1.46);
  const ne=facet(-Math.PI/4);
  k.window(ne,.69,.18,1.02,2.23,{shape:'segmental',glass:DOOR,surround:stoneDark,sw:.16,proj:.22});
}
function senateEntrance(k:Kit) {
  const f=eastFrame(k,senate,.32), c=along(f,999.40);
  const spring=3.38,base=.43;
  const outline=(r:number,d:number)=>[k.at(f,c-r,base,d),...Array.from({length:25},(_,i)=>{
    const a=Math.PI*i/24;return k.at(f,c-r*Math.cos(a),spring+r*Math.sin(a),d);
  }),k.at(f,c+r,base,d)];
  const rings=[[1.79,1.08],[1.59,.94],[1.44,.78],[1.27,.62],[1.12,.40],[.98,.20]];
  const surround=outline(rings[0][0],rings[0][1]);
  const shell=[k.at(f,c-2.14,base,1.08),...surround,k.at(f,c+2.14,base,1.08),
    k.at(f,c+2.14,5.50,1.08),k.at(f,c-2.14,5.50,1.08)];
  k.face(shell,WALL,f.n);
  for(const sign of [-1,1]){
    const t=c+sign*2.14;
    k.quad(k.at(f,t,base,1.08),k.at(f,t,5.50,1.08),k.at(f,t,5.50,.02),k.at(f,t,base,.02),WALL);
  }
  for(let i=0;i<rings.length-1;i++){
    const [r,d]=rings[i],[ri,di]=rings[i+1];
    const a=outline(r,d),b=outline(ri,d),v=outline(ri,di);
    for(let j=0;j<a.length-1;j++){
      k.quad(a[j],a[j+1],b[j+1],b[j],i%2?stoneDark:stoneLight,f.n);
      k.quad(b[j],b[j+1],v[j+1],v[j],i%2?stoneLight:stoneDark);
    }
  }
  k.face(outline(.98,.2),DOOR,f.n);
  k.boxF(f,c-.017,base,.034,3.4,.202,.24,'paint:#39271e');
  for(const sign of [-1,1])
    k.boxF(f,c+sign*1.70-.21,spring-.10,.42,.21,.72,1.16,stoneLight);
  k.boxF(f,c-2.20,5.50,4.40,.16,.05,1.15,stoneDark);
  k.boxF(f,c-2.18,5.66,4.36,.12,.04,1.19,stoneLight);
  for(let i=0;i<3;i++)k.boxF(f,c-2.13,.04,4.26,.13*(i+1),1.09+(2-i)*.30,1.38+(2-i)*.30,TRIM);
  light(k,f,along(f,998.50),6.71,3.31,1.14);
  light(k,f,along(f,998.45),12.14,2.09,.66);
  // The low rounded bay immediately north of the doorway catches the eye from
  // the Circle. Only its east-facing arc is exposed in the two photographs.
  const ax=920.30,az=994.92,rad=2.96;
  k.ngon(ax,az,rad,.035,5.43,WALL,16);
  k.ngon(ax,az,rad+.07,5.43,5.61,stoneLight,16);
  k.cone(ax,az,rad+.18,5.61,8.54,ROOF_D,16);
  for(const a of [-Math.PI/4,0,Math.PI/4]){
    const pt=(d:number):[number,number]=>[ax+rad*Math.cos(a+d),az+rad*Math.sin(a+d)];
    const bay=k.edge(...pt(Math.PI/16),...pt(-Math.PI/16),[Math.cos(a),Math.sin(a)]);
    light(k,bay,bay.len/2,2.10,2.33,.81);
  }
  // On the oblique the east and north faces each show three louvred openings.
  const atRoof={cx:918.3,cz:998.4,w:7.1,d:6.6};
  for(const side of ['+x','-z'] as const){
    const b=k.side(atRoof,side);
    for(const t of [-1.52,0,1.52]){
      const mid=b.len/2+t;
      k.window(b,mid-.47,17.45,.94,2.94,{shape:'round',glass:'paint:#322e29',surround:stoneLight,sw:.16,proj:.19});
      for(let j=0;j<10;j++)k.boxF(b,mid-.41,17.54+j*.23,.82,.085,.064,.13,stoneDark);
    }
    eastCourse(k,b,.1,b.len-.1,16.95);
    k.corbelTable(b,.10,b.len-.10,21.87,stoneLight,.52);
  }
}
function circleWing(k:Kit) {
  const end=eastFrame(k,eastEnd),g=eastFrame(k,eastGable),link=eastFrame(k,eastLink);
  const skin=(f:Frame,top:number)=>{
    k.quad(k.at(f,0,.035,-.025),k.at(f,f.len,.035,-.025),
      k.at(f,f.len,top,-.025),k.at(f,0,top,-.025),eastStone,f.n);
  };
  skin(end,12.46);skin(g,13.67);skin(link,12.47);
  for(const z of [1041.90,1035.87]){
    lights(k,end,along(end,z),2.16,2.95,.86,2,1.13);
    light(k,end,along(end,z),6.94,2.40,1.10);
  }
  for(const y of [1.91,6.66]) eastCourse(k,end,.02,end.len-.08,y);
  stairTurret(k);
  // The frontal winter plate establishes two lower pairs, three main arches
  // and four attic lights. The oblique establishes the narrow projecting cheek.

  k.crossGable(g,0,g.len,13.67,17.51,WALL,ROOF_D,stoneDark,5.2);
  for(const z of [1024.39,1018.98]) lights(k,g,along(g,z),1.91,2.85,.89,2,1.07,true);
  for(const z of [1024.34,1021.93,1019.29]) light(k,g,along(g,z),6.86,3.17,1.05);
  for(const [z,h] of [[1024.02,1.47],[1022.13,1.80],[1020.99,1.80],[1019.02,1.48]])
    light(k,g,along(g,z),12.72,h,.59);
  for(const y of [1.70,6.55,12.51])eastCourse(k,g,.03,g.len-.03,y);
  for(const z of [1013.57,1008.24,1003.35]){
    light(k,link,along(link,z),.32,1.22,1.08,true,'glass:#252729');
    lights(k,link,along(link,z),2.31,3.31,.76,2,1.03,true);
    lights(k,link,along(link,z),7.47,3.38,.93,2,1.29);
  }
  for(const y of [2.10,7.13])eastCourse(k,link,.02,link.len-.03,y);
  // Continue the roof to its actual east eave above the connector, behind the pavilion.
  k.quad(k.at(link,0,12.49,.14),k.at(link,link.len,12.49,.14),
    k.at(link,link.len,16.99,-6.6),k.at(link,0,16.99,-6.6),ROOF);
  k.corbelTable(link,.12,link.len-.12,12.21,stoneLight,.48);
  k.chimney(921.93,1005.52,.81,1.30,2.00,16.03,WALL,stoneDark);
  senateEntrance(k);
  const n=eastFrame(k,northRange);
  skin(n,12.46);
  // Counted from Penyalai, south to north: single, paired, single, triple.
  for(const [z,count] of [[989.99,1],[985.05,2],[980.57,1],[971.95,3]]){
    const t=along(n,z);
    lights(k,n,t,1.83,3.54,1.22,count,1.91,count===3);
    lights(k,n,t,7.32,3.07,1.32,count,2.01);
  }
  for(const y of [1.40,7.03])eastCourse(k,n,0,n.len-.10,y);
  k.corbelTable(n,.16,n.len-.15,12.17,stoneLight,.52);
}

const westApproachFace = {
  label: 'West wing · quadrangle passage and flanking bays',
  a: [830.00, 1018.00] as [number, number],
  b: [829.962, 1000.90] as [number, number],
  photos: 2,
};
const westViews: View[] = [
  {
    label: 'West wing passage from the northwest · ERA Architects, 2025',
    cam: [811.366, 2.823, 1007.715], look: [828.426, 5.731, 1017.739], fov: 80.389,
    imageSize: [969, 596],
    ref: 'https://www.toronto.ca/legdocs/mmis/2026/ph/bgrd/backgroundfile-264800.pdf#page=69',
  },
  {
    label: 'West wing passage from the southwest · ERA Architects, 2025',
    cam: [815.324, 1.755, 1025.836], look: [828.581, 6.661, 1011.687], fov: 72.618,
    imageSize: [969, 596],
    ref: 'https://www.toronto.ca/legdocs/mmis/2026/ph/bgrd/backgroundfile-264800.pdf#page=70',
  },
];

function westApproach(k: Kit) {
  const { a, b } = westApproachFace;
  const f = k.edge(...a, ...b, [-1, 0]);
  const c = along(f, 1012.29);
  const side = (d: number): Frame => ({ ...f, o: k.at(f, 0, 0, d) });
  const wallDepth = .135, gableDepth = .37;
  const gableHalf = 2.56;
  const localStone = 'rubble:#a09580,#958982';
  const passageStone = 'rubble:#9d9079,#999083';
  const jamb = 'ashlar:#c8b99c';
  const darkerJamb = 'ashlar:#a39780';
  const paved = 'ashlar:#79756a';
  const portalBack = 'paint:#685644';

  const face = (points: [number, number][], depth: number, material: string,
    openings: [number, number][][] = []) => {
    const atDepth = (poly: [number, number][]) => poly.map(([t, y]) => k.at(f, t, y, depth));
    k.face(atDepth(points), material, f.n, openings.map(atDepth));
  };
  const rect = (start: number, y: number, end: number, top: number): [number, number][] =>
    [[start, y], [end, y], [end, top], [start, top]];
  const arch = (centre: number, bottom: number, radius: number, spring: number, rise = radius): [number, number][] => [
    [centre - radius, bottom],
    ...Array.from({ length: 17 }, (_, i): [number, number] => {
      const angle = Math.PI * i / 16;
      return [centre - radius * Math.cos(angle), spring + rise * Math.sin(angle)];
    }),
    [centre + radius, bottom],
  ];
  function sash(finish: number, centre: number, y: number, w: number, h: number, segmental: boolean) {
    const p = side(finish - .145);
    const topArc = segmental ? w * .15 : w / 2;
    k.window(p, centre - w / 2, y, w, h, {
      shape: segmental ? 'segmental' : 'round', frame: FRAME, panes: [2, 3],
      surround: jamb, glass: 'glass:#777768', sw: .135, proj: .235, sill: darkerJamb,
    });
    k.boxF(p, centre - w * .46, y + h * .52, w * .92, .055, .065, .102, FRAME);
    const spring = y + h - topArc;
    for (let i = 0; i < 9; i++) {
      const at = (angle: number, rim: number) =>
        k.at(f, centre - (w / 2 + rim) * Math.cos(angle), spring + (topArc + rim) * Math.sin(angle), finish + .098);
      const a = Math.PI * i / 9 + .013, b = Math.PI * (i + 1) / 9 - .013;
      k.quad(at(a, .074), at(b, .074), at(b, .191), at(a, .191), i % 3 ? jamb : darkerJamb, f.n);
    }
    return arch(centre, y + .005, w / 2, spring - .014, topArc);
  }

  const plain = [[], []] as [number, number][][][];
  const stack = (z: number, sideIndex: number, bottoms: number[], widths: number[], heights: number[]) => {
    const t = along(f, z);
    for (let i = 0; i < bottoms.length; i++) {
      plain[sideIndex].push(sash(wallDepth, t, bottoms[i], widths[i], heights[i], i !== 1));
    }
  };
  stack(1016.55, 0, [1.81, 5.33, 10.03], [1.14, 1.28, 1.10], [2.24, 2.93, 2.05]);
  stack(1006.53, 1, [4.95, 9.30], [1.04, .94], [2.54, 2.18]);
  stack(1002.68, 1, [1.95, 4.9, 9.0], [.86, .98, 1.02], [1.93, 2.49, 2.12]);
  for (const z of [1005.31, 1006.50, 1007.69]) {
    plain[1].push(sash(wallDepth, along(f, z), 1.90, .69, 2.01, false));
  }

  const plainRuns = [[0, c - gableHalf], [c + gableHalf, f.len]];
  plainRuns.forEach(([start, end], i) => {
    face(rect(start, .025, end, EAVE), wallDepth, localStone, plain[i]);
    for (const [y, height, depth] of [[.58, .15, .22], [1.76, .135, .25], [4.52, .14, .255],
      [8.63, .13, .26], [12.19, .095, .27], [12.365, .115, .32]]) {
      k.boxF(f, start + .035, y, end - start - .07, height, wallDepth - .03, depth, darkerJamb);
    }
  });
  for (const z of [1004.25, 1008.24, 1017.52]) {
    const t = along(f, z);
    k.boxF(f, t - .036, 1.05, .072, 11.12, .137, .223, 'metal:#56564c');
  }
  // The steep gable marks the passage. Keep the original west range and its
  // ridge behind it, and limit this gable to the photographed projection.
  const sideStart = c - gableHalf, sideEnd = c + gableHalf;
  const gableLights = [
    sash(gableDepth, c - .025, 5.74, .85, 1.97, false),
    sash(gableDepth, c + .025, 9.69, 1.03, 2.24, true),
  ];
  const spring = 2.31, threshold = .048;
  const orders = [
    { radius: 1.99, depth: .49, stone: darkerJamb },
    { radius: 1.81, depth: .57, stone: jamb },
    { radius: 1.65, depth: .49, stone: TRIM },
    { radius: 1.50, depth: .31, stone: darkerJamb },
    { radius: 1.36, depth: .17, stone: jamb },
  ];
  const silhouette = arch(c, threshold, orders[0].radius, spring);
  face([
    [sideStart, threshold], ...silhouette, [sideEnd, threshold], [sideEnd, EAVE], [sideStart, EAVE],
  ], gableDepth, passageStone, gableLights);
  for (const t of [sideStart, sideEnd]) {
    k.quad(k.at(f, t, threshold, wallDepth), k.at(f, t, threshold, gableDepth),
      k.at(f, t, EAVE, gableDepth), k.at(f, t, EAVE, wallDepth), passageStone);
  }
  k.crossGable(side(gableDepth - .02), sideStart, sideEnd - sideStart, EAVE, 15.72, passageStone, ROOF_D, darkerJamb, 6.5);
  for (let j = 0; j < silhouette.length - 1; j++) {
    k.quad(k.at(f, ...silhouette[j], gableDepth), k.at(f, ...silhouette[j + 1], gableDepth),
      k.at(f, ...silhouette[j + 1], .49), k.at(f, ...silhouette[j], .49), darkerJamb);
  }

  for (let i = 0; i < orders.length - 1; i++) {
    const step = orders[i], inner = orders[i + 1];
    const outer = arch(c, threshold, step.radius, spring), band = arch(c, threshold, inner.radius, spring);
    for (let j = 0; j < outer.length - 1; j++) {
      const p = (poly: [number, number][], index: number, d: number) => k.at(f, ...poly[index], d);
      k.quad(p(outer, j, step.depth), p(outer, j + 1, step.depth),
        p(band, j + 1, step.depth), p(band, j, step.depth), step.stone, f.n);
      k.quad(p(band, j, step.depth), p(band, j + 1, step.depth),
        p(band, j + 1, inner.depth), p(band, j, inner.depth), inner.stone);
    }
  }
  const back = arch(c, threshold, orders[orders.length - 1].radius, spring);
  face(back, -1.89, portalBack);
  // Barrel and jambs run continuously to a shadow stop before the shared collision volume.
  for(let i=0;i<back.length-1;i++){
    const a=back[i],b=back[i+1];
    const hint=k.at(f,c,1,0).sub(k.at(f,...a,0));
    k.quad(k.at(f,...a,.039),k.at(f,...a,-1.9),k.at(f,...b,-1.9),k.at(f,...b,.039),passageStone,hint);
  }
  for(const t of [c-1.355,c+1.23])k.boxF(f,t,.048,.125,2.15,-1.59,-1.39,darkerJamb);
  k.boxF(f,c-1.36,.017,2.72,.031,-1.91,.04,paved);
  for (let j = 0; j < back.length - 1; j++) {
    k.quad(k.at(f, ...back[j], .17), k.at(f, ...back[j + 1], .17),
      k.at(f, ...back[j + 1], .038), k.at(f, ...back[j], .038), paved);
  }
  k.boxF(f, c - 1.36, .023, 2.72, .026, .039, .65, paved);
  // Capitals and feet are separate from the arch rings so the shafts read in profile.
  for (const sign of [-1, 1]) {
    for (const [radius, depth] of [[1.68, .57], [1.43, .39]]) {
      const t = c + sign * radius, at = k.at(f, t, 0, depth);
      k.ngon(at.x, at.z, .082, .26, spring - .11, jamb, 10);
      k.boxF(f, t - .13, threshold, .26, .22, depth - .12, depth + .12, darkerJamb);
      k.boxF(f, t - .135, spring - .12, .27, .13, depth - .12, depth + .125, TRIM);
    }
    const t = c + sign * 1.93;
    k.boxF(f, t - .20, spring - .115, .40, .153, .34, .70, darkerJamb);
  }
  k.boxF(f, c - .25, 4.54, .50, .45, gableDepth - .03, .50, darkerJamb);
  k.boxF(f, c - .30, 4.97, .60, .095, gableDepth - .02, .55, jamb);
}


// University College whole-building pass. Adjacent runs share their recipes;
// the previously checked Front Campus, Circle and west portal work stays in place.
type UCWall = { label: string; a: [number, number]; b: [number, number]; out: [number, number]; photos: number };
const laidNorth: UCWall = { label: 'Laidlaw · Back Campus elevation', a: [906.3,958.8], b: [847.8,959.1], out: [0,-1], photos: 1 };
const laidEast: UCWall = { label: 'Laidlaw · east museum entrance', a: [906.3,966.5], b: [906.3,958.8], out: [1,0], photos: 1 };
const laidCourt: UCWall = { label: 'Laidlaw · Clark Quadrangle arcade', a: [848.10,981.20], b: [898.40,980.80], out: [0,1], photos: 3 };
const kitchenEast: UCWall = { label: 'Former kitchen · east wall', a: [819.70,952.50], b: [819.60,959.20], out: [1,0], photos: 1 };
const kitchenNorth: UCWall = { label: 'Former kitchen · north return', a: [819.70,952.50], b: [809.70,952.447], out: [0,-1], photos: 1 };
const westBeyond: UCWall = { label: 'West wing · north of quadrangle passage', a: [829.962,1000.90], b: [829.907,987.0], out: [-1,0], photos: 1 };
const westCloister: UCWall = { label: 'West wing · court cloister', a: [840.82,974.20], b: [841.40,1018.20], out: [1,0], photos: 2 };
const cloisterEnd: UCWall = { label: 'West cloister · low south pavilion court front', a: [844.00,1018.20], b: [844.00,1027.40], out: [1,0], photos: 2 };
const courtSouthW: UCWall = { label: 'Clark Quadrangle · north wall of West Hall', a: [845.50,1027.40], b: [869.60,1027.10], out: [0,-1], photos: 2 };
const courtCentre: UCWall = { label: 'Clark Quadrangle · rear stair pavilion', a: [869.60,1021.70], b: [887.90,1021.50], out: [0,-1], photos: 2 };
const courtSouthE: UCWall = { label: 'Clark Quadrangle · north wall of East Hall', a: [887.90,1026.90], b: [910.60,1026.80], out: [0,-1], photos: 2 };
const courtEastN: UCWall = { label: 'East wing · court wall near Laidlaw', a: [901.81,984.60], b: [901.90,988.20], out: [-1,0], photos: 1 };
const courtEastM: UCWall = { label: 'East wing · court wall north of covered entry', a: [904.20,988.20], b: [904.30,1003.80], out: [-1,0], photos: 1 };
const courtEastS: UCWall = { label: 'East wing · court wall south of covered entry', a: [902.80,1003.80], b: [903.0,1013.60], out: [-1,0], photos: 1 };
const croftLink: UCWall = { label: 'Chemistry entrance · south arcade beside Croft', a: [824.02,1047.30], b: [834.20,1047.40], out: [0,1], photos: 2 };
const bissell: UCWall = { label: 'Bissell House · garden-side south elevation', a: [799.20,969.00], b: [818.70,969.40], out: [0,1], photos: 1 };
const croftCentre: [number, number] = [816.00,1047.36];
const croftRadius = 7.94;
const croftPoint = (a: number): [number, number] =>
  [croftCentre[0] + croftRadius * Math.cos(a), croftCentre[1] + croftRadius * Math.sin(a)];
const croftFaces: UCWall[] = [[1,3],[3,5],[5,7],[7,9]].map(([a,b], i) => ({
  label: 'Croft Chapter House · outer drum segment ' + (i + 1),
  a: croftPoint(a * Math.PI / 12), b: croftPoint(b * Math.PI / 12),
  out: [Math.cos((a + b) * Math.PI / 24), Math.sin((a + b) * Math.PI / 24)], photos: 2,
}));
const croftNorth: UCWall={label:'Croft · north terrace arches',a:[816.1,1029.8],b:[832.3,1029.7],out:[0,-1],photos:2};
const wholeFaces = [croftNorth, laidNorth, laidEast, laidCourt, kitchenEast, kitchenNorth, westBeyond, westCloister, cloisterEnd,
  courtSouthW, courtCentre, courtSouthE, courtEastN, courtEastM, courtEastS, croftLink, bissell, ...croftFaces];
const ucPacket = '../map-pipeline/reference/photos/university-college/whole-building/';
const heritage = 'https://www.toronto.ca/legdocs/mmis/2026/ph/bgrd/backgroundfile-264800.pdf';
const wholeViews: View[] = [
  { label: 'Laidlaw north and east · ERA figure 3, 2025', cam: [915.34,1.46,952.61], look: [897.86,6.39,960.81],
    fov: 61.737, imageSize: [969,596], ref: heritage + '#page=68' },
  { label: 'Former kitchen, northwest wing from the northeast · ERA figure 4, 2025', cam: [832.117,1.618,943.407], look: [816.083,5.939,955.362],
    fov: 51.296, imageSize: [939,580], ref: heritage + '#page=68' },
  { label: 'Croft and chemistry arcade from the southeast · ERA figure 8, 2025', cam: [829.011,1.680,1093.168],
    look: [822.995,4.361,1074.094], fov: 39.422, imageSize: [939,578], ref: heritage + '#page=70' },
  { label: 'West cloister from the east terrace · ERA figure 9, 2025', cam: [892.7,1.7,982.9],
    look: [846.5,3.7,1007.7], fov: 66, imageSize: [969,596], ref: heritage + '#page=71' },
  { label: 'Laidlaw court arcade · ERA figure 10, 2025', cam: [900.830,1.79,1001.431],
    look: [886.606,2.95,987.424], fov: 72.920, imageSize: [939,578], ref: heritage + '#page=71' },
  { label: 'Clark Quadrangle east side · Jeff Hitchcock, 2015', cam: [857.0,1.65,1003.3],
    look: [900,5.5,993.2], fov: 79, imageSize: [960,636], ref: ucPacket + 'hitchcock-2015.jpg' },
  { label: 'Clark Quadrangle rear stair · Rémi Carreiro, 2009', cam: [873.1,1.7,983.0],
    look: [878.7,12.4,1023.1], fov: 70, imageSize: [960,960], ref: ucPacket + 'carreiro-2009.jpg' },
  { label: 'Bissell garden approach · ERA figure 5, 2025', cam: [795.5,1.65,989.2],
    look: [811.9,5.25,971], fov: 72, imageSize: [969,596], ref: heritage + '#page=69' },
  { label: 'Croft from the west · B Sutherland, 2011', cam: [782.989,1.702,1068.751], look: [801.837,5.097,1062.060],
    fov: 40.479, imageSize: [1024,765], ref: ucPacket + 'sutherland-2011.jpg' },
  { label: 'Copper lift and central stair from Clark Quadrangle · ERA gallery, 2025', cam: [857.650,1.670,1005.299],
    look: [871.987,5.981,1019.243], fov: 57.626, imageSize: [1050,764],
    ref: 'https://media.eraarch.ca/wp-content/uploads/2025/07/15170757/UofTQuad_MG0479_MinaM-scaled.jpg' },
];

const COURT_WALL = 'rubble:#8d7963,#ad987e';
const COURT_TRIM = 'ashlar:#b6a786';
const LAID_STONE = 'rubble:#bab39e,#c2bcae';
const LAID_BRICK = 'brick:#c4af83,#bbb091';
const REVEAL = 'paint:#514736';
const FRAME_GLASS = 'glass:#5f635b';

function ucFrame(k: Kit, wall: UCWall, depth = .13) {
  const f = k.edge(...wall.a, ...wall.b, wall.out);
  return { ...f, o: k.at(f, 0, 0, depth) };
}
function ucFace(k: Kit, f: Frame, path: [number,number][], d: number, material: string, holes: [number,number][][] = []) {
  const points = (ring: [number,number][]) => ring.map(([t,y]) => k.at(f,t,y,d));
  k.face(points(path), material, f.n, holes.map(points));
}
function ucRect(a: number, y: number, b: number, h: number): [number,number][] {
  return [[a,y],[b,y],[b,h],[a,h]];
}
function ucArch(c: number, r: number, y: number, spring: number): [number,number][] {
  return [[c-r,y], ...Array.from({length: 15}, (_,i): [number,number] => {
    const a = i * Math.PI / 14;
    return [c-r*Math.cos(a),spring+r*Math.sin(a)];
  }), [c+r,y]];
}
function ucOutline(k: Kit, f: Frame, t: number, sill: number, w: number, h: number,
  shape: 'rect' | 'segmental' | 'round' = 'round', material = COURT_TRIM) {
  k.window(f,t-w/2,sill,w,h,{shape, frame:FRAME, glass:FRAME_GLASS, panes:[2,3],
    surround:material, sw:.115, proj:.21, sill:material});
}
function ucBayRows(k: Kit, wall: UCWall, bays: number, sills: number[],
  recipe: (f:Frame, centre:number, y:number, row:number,col:number)=>void) {
  drawFacadeBays(k,[{...wall,bays,sills}],(f,c,y,col,row) => {
    recipe({...f,o:k.at(f,0,0,.13)},c,y,row,col);
  });
}
function ucCornice(k:Kit,f:Frame,height:number, material = COURT_TRIM) {
  k.boxF(f,0,height-.18,f.len,.18,-.11,.20,material);
  k.boxF(f,0,height,f.len,.10,-.14,.29,material);
  for(let t=.16;t<f.len-.13;t+=.63) k.boxF(f,t,height-.36,.14,.15,.01,.17,material);
}
function roundReveal(k:Kit,f:Frame,c:number,r:number,y:number,spring:number,front:number,back:number,
  trim:string,wide:number) {
  const outer = ucArch(c,r+wide,y,spring), inner=ucArch(c,r,y,spring);
  for(let i=0;i<inner.length-1;i++){
    const [a,ay]=inner[i], [b,by]=inner[i+1];
    k.quad(k.at(f,...outer[i],front+.03),k.at(f,...outer[i+1],front+.03),
      k.at(f,b,by,front+.03),k.at(f,a,ay,front+.03),trim,f.n);
    k.quad(k.at(f,a,ay,front+.03),k.at(f,b,by,front+.03),
      k.at(f,b,by,back),k.at(f,a,ay,back),trim);
  }
  return inner;
}
function laidlaw(k:Kit) {
  const roof = 14.18, north = ucFrame(k,laidNorth), east = ucFrame(k,laidEast), south=ucFrame(k,laidCourt);
  const pale='ashlar:#bcb29c', dark='ashlar:#938974';
  k.prism([[847.89,959.12],[906.24,958.91],[906.24,966.48],[898.36,966.51],[898.36,980.71],[848.13,981.02]],
    12.45,roof,LAID_STONE,'paint:#636264');
  ucFace(k,north, ucRect(0,.035,north.len,roof), .014, LAID_STONE);
  ucCornice(k,north,roof,pale);
  const body = {...laidNorth,a:[898.52,958.84] as [number,number]};
  ucBayRows(k,body,21,[.42,3.74,7.84],(f,c,y,row)=>{
    if(row===0)k.window(f,c-.77,y,1.54,1.16,{shape:'segmental',glass:'glass:#2a3337',frame:FRAME,panes:[2,1],surround:pale,sw:.092,proj:.23});
    if(row===1)k.window(f,c-.49,y,.98,1.83,{glass:FRAME_GLASS,surround:pale,sw:.13,proj:.24,sill:pale});
    if(row===2)ucOutline(k,f,c,y,1.36,3.46,'round',pale);
    if(row===0){
      k.boxF(f,c-.88,.25,1.76,.13,.01,.32,pale);
      k.boxF(f,c-.032,.44,.064,.99,.051,.12,IRON);
    }
  });
  for(const y of [1.87,7.46,11.93])k.boxF(north,0,y,north.len,.10,-.04,.065,dark);
  for(const c of [1.91,4.17]) for(const [y,w,h] of [[1.56,1.15,3.16],[6.23,1.05,3.13],[10.57,.84,2.51]]) {
    ucOutline(k,north,c,y,w,h,'round',pale);
  }
  for(const t of [.18,6.17])k.boxF(north,t,.07,.47,roof-.11,-.02,.18,pale);

  k.boxF(north,8.2,0,49.6,.16,.95,1.19,dark);
  for(let i=0;i<=28;i++) k.boxF(north,8.25+1.765*i,.16,.05,.74,1.04,1.10,IRON);
  for(const y of [.4,.88]) k.boxF(north,8.21,y,49.56,.045,1.04,1.10,IRON);
  const c=east.len/2-.09, y=.07, spring=3.22;
  const mouth=ucArch(c,1.42,y,spring);
  ucFace(k,east,[[0,y],...mouth,[east.len,y],[east.len,roof],[0,roof]],.30,LAID_STONE);
  for(const [r,d,width] of [[1.42,.35,.19],[1.26,.19,.17],[1.10,.02,.16]]) {
    roundReveal(k,east,c,r,y,spring,d,.01,pale,width);
  }
  ucFace(k,east,ucArch(c,1.43,y,spring),-.045,REVEAL);
  const leaf = 'paint:#332f28', panel = 'paint:#24231e';
  ucFace(k,east,ucArch(c,1.03,2.94,3.12),-.015,'paint:#534b3c');
  for (const side of [-1,1]) {
    const centre = c + side * .48;
    ucFace(k,east,ucRect(centre-.465,y,centre+.465,3.02),-.002,leaf);
    for (const base of [.26,1.48]) ucFace(k,east,ucRect(centre-.34,base,centre+.34,base+1.01),.012,panel);
    k.boxF(east,centre-side*.34-.018,1.19,.036,.23,.02,.07,'metal:#81775c');
  }
  k.boxF(east,c-1.02,2.97,2.04,.09,-.01,.08,dark);
  for(const t of [c-1.94,c+1.94]) k.boxF(east,t-.16,.05,.32,roof-.09,-.03,.43,pale);
  const entrances=[{y:6.00,h:3.2,ds:[-.95,.95]},{y:10.22,h:2.42,ds:[-1.12,0,1.12]}];
  const eastLights={...east,o:k.at(east,0,0,.27)};
  for(const row of entrances)for(const d of row.ds)ucOutline(k,eastLights,c+d,row.y,.90,row.h,'round',pale);
  ucCornice(k,east,roof,pale);

  // Arcade: stone arch soffits connect to the brick wall behind the original terrace line.
  const arcadeDepth=1.19, foot=1.04, head=3.51, count=13;
  const pitch=south.len/count;
  // The first span beside the ramp is blind brick with a recessed fire connection.
  k.boxF(south,0,.06,pitch,4.99,arcadeDepth-.025,arcadeDepth+.035,LAID_BRICK);
  k.boxF(south,.03,.07,pitch-.05,.66,arcadeDepth+.035,arcadeDepth+.07,pale);
  k.boxF(south,1.94,1.22,.57,.41,1.23,1.28,'paint:#37322f');
  for(const t of [2.04,2.2,2.36]) k.boxF(south,t,1.375,.10,.11,1.28,1.39,'metal:#81775c');
  let right=pitch;
  const slab=(a:number,b:number)=>k.boxF(south,a,.04,b-a,.991,-.02,arcadeDepth+.19,pale);
  for(let i=1;i<count;i++){
    const t=(i+.5)*pitch, r=pitch*.335, left=t-r;
    ucFace(k,south,ucRect(right,.04,left,5.10),arcadeDepth,LAID_BRICK);
    ucFace(k,south,[[left,5.10],...ucArch(t,r,foot,head).slice(1,-1),
      [t+r,5.10]],arcadeDepth,LAID_BRICK);
    roundReveal(k,south,t,r,foot,head,arcadeDepth,.15,pale,.20);
    ucFace(k,south,ucArch(t,r,foot,head),.13,'brick:#8d7754,#736344');
    // Vertical guards sit within the arches behind the ramp, clear of the through path.
    if(i<4){
      const span=2*r-.1;
      for(let j=0;j<=18;j++) k.boxF(south,t-r+.035+j*span/18,foot,.027,1.05,.96,1.0,IRON);
      k.boxF(south,t-r+.02,foot+1.05,2*r-.04,.047,.94,1.02,IRON);
    }
    if(i%4===1)k.boxF(south,t-.56,foot,1.12,2.32,.14,.175,'paint:#665037');
    else {
      k.boxF(south,t-.53,foot+.71,1.06,1.28,.14,.169,'paint:#383635');
      for(const off of [-.56,0,.53]) k.boxF(south,t+off,foot+.71,.04,1.28,.17,.235,FRAME);
      k.boxF(south,t-.6,foot+.62,1.2,.09,.16,.31,pale);
    }
    right=t+r;
  }
  ucFace(k,south,ucRect(right,.04,south.len,5.1),arcadeDepth,LAID_BRICK);
  slab(0,south.len);
  // The steps and raised stone edge attach to the built arcade terrace.
  const terrace = 4.63, stair = 4.25;
  const pitchLength=12.35, rampOuter=arcadeDepth+.24+1.34;
  for (const [t,len,depth] of [[0,pitchLength,rampOuter+.006],[pitchLength,south.len-pitchLength,arcadeDepth+.196]]) {
    k.boxF(south,t,.012,len,.922,depth,terrace,'ashlar:#a19b88');
    k.boxF(south,t,.936,len,.10,depth+.001,terrace+.038,pale);
  }
  k.boxF(south,6.34,.035,30.30,1.04,terrace+.055,terrace+.47,COURT_WALL);
  k.boxF(south,6.29,1.079,30.40,.092,terrace+.04,terrace+.49,pale);
  for(let t=6.50;t<36.50;t+=4.40) {
    k.boxF(south,t,1.176,.48,.29,terrace+.12,terrace+.40,dark);
    k.boxF(south,t-.07,1.472,Math.min(4.37,36.74-t),.11,terrace+.06,terrace+.46,pale);
  }
  for(const t of [1.87]){
    for(let step=0;step<6;step++) k.boxF(south,t,.021,stair,.168*(6-step),
      terrace+.046+step*.30,terrace+.346+step*.30,pale);
  }
  // Figure 10 shows the retaining wall turning toward the arcade beside the east steps.
  const lawnWall = 'rubble:#8e897a,#918d7c', apronStart=37.80, stairStart=49.10;
  const frontEdge=15.50, lawnCap=1.22;
  k.boxF(south,apronStart,.018,stairStart-apronStart,.99,terrace+.04,frontEdge,lawnWall);
  k.boxF(south,apronStart-.045,1.012,stairStart-apronStart+.09,.105,terrace+.042,frontEdge+.055,pale);
  for(let t=apronStart+.33;t<stairStart-.2;t+=1.93){
    k.boxF(south,t,1.122,.29,.30,frontEdge-.30,frontEdge-.07,dark);
    k.boxF(south,t-.22,1.425,Math.min(1.92,stairStart-t+.15),.087,frontEdge-.38,frontEdge-.03,pale);
  }
  const end=stairStart+.09;
  k.boxF(south,end,.019,stair,1.01,terrace+.045,frontEdge-2.05,lawnWall);
  for(let i=0;i<6;i++) k.boxF(south,end,.022,stair,(6-i)*.171,
    frontEdge-2.04+i*.34,frontEdge-1.70+i*.34,pale);
  k.boxF(south,stairStart-.09,1.118,.14,lawnCap-1.118,frontEdge-2.06,frontEdge+.03,pale);
  // The 2025 approach shows the ramp alongside the west end of the arcade.
  // The actual terminal wall beyond the photographed reveal is unmeasured.
  const rampWidth=1.34, run=pitchLength, nose=arcadeDepth+.24;
  const rampY=(t:number)=>.12+.92*t/run;
  const ramp=(t:number,y:number,d:number)=>k.at(south,t,y,d);
  k.quad(ramp(0,rampY(0),nose),ramp(run,rampY(run),nose),
    ramp(run,rampY(run),nose+rampWidth),ramp(0,rampY(0),nose+rampWidth),pale);
  for(const d of [nose+.06,nose+rampWidth-.065]){
    for(let i=0;i<=7;i++) {
      const t=i*run/7;
      k.boxF(south,t,rampY(t),.049,.86,d,d+.05,IRON);
    }
    k.quad(ramp(0,rampY(0)+.86,d),ramp(run,rampY(run)+.86,d),
      ramp(run,rampY(run)+.91,d),ramp(0,rampY(0)+.91,d),IRON);
  }
  for(const t of [0,run]){
    const height=rampY(t);
    k.boxF(south,t,.012,.025,height-.014,nose,nose+rampWidth,pale);
  }
  for(const d of [nose,nose+rampWidth]){
    const normal=south.n.clone().multiplyScalar(d===nose?-1:1);
    k.quad(ramp(0,.012,d),ramp(run,.012,d),ramp(run,rampY(run),d),ramp(0,rampY(0),d),pale,normal);
  }
  for(const t of [0,south.len]) {
    const p=(y:number,d:number)=>k.at(south,t,y,d);
    k.quad(p(5.09,-.15),p(roof,-.15),p(roof,arcadeDepth),p(5.09,arcadeDepth),LAID_BRICK,t===0?south.u.clone().negate():south.u);
  }
  k.quad(k.at(south,south.len,.04,.01),k.at(south,south.len,.04,arcadeDepth),k.at(south,south.len,5.1,arcadeDepth),k.at(south,south.len,5.1,.01),LAID_BRICK,south.u);
  k.quad(k.at(south,0,.05,arcadeDepth),k.at(south,0,5.1,arcadeDepth),
    k.at(south,0,5.1,.01),k.at(south,0,.05,.01),LAID_BRICK);
  ucFace(k,south,ucRect(0,5.10,south.len,roof),arcadeDepth,LAID_BRICK);
  const upper = {...laidCourt,
    a: [laidCourt.a[0],laidCourt.a[1]+arcadeDepth] as [number,number],
    b: [laidCourt.b[0],laidCourt.b[1]+arcadeDepth] as [number,number]};
  ucBayRows(k,upper,count,[6.26,10.16],(f,t,y)=>ucOutline(k,f,t,y,1.34,2.29,'rect',pale));
  ucCornice(k,{...south,o:k.at(south,0,0,arcadeDepth)},roof,pale);
}

// Pixel stations are measured left to right in the two full-resolution winter
// hall crops. The camera looks south, so increasing image X decreases game X.
function northHall(k: Kit, wall: UCWall, east: boolean) {
  const face = ucFrame(k, wall, .29);
  const span = east ? 551 : 598;
  const station = (px: number) => face.len * (1 - px / span);
  const level = (py: number) => .25 + (385 - py) * (EAVE - .25) / 367;
  const holes: [number, number][][] = [];
  const trim = 'ashlar:#bfa988', dark = 'rubble:#746a60,#8a7a68';
  const windowAt = (px: number, top: number, foot: number, width: number, arched = true) => {
    const c = station(px), r = width / 2, y = level(foot), head = level(top), spring = head - r;
    const opening = arched ? ucArch(c,r,y,spring) : ucRect(c-r,y,c+r,head);
    const glassDepth = arched ? -.16 : -.14;
    holes.push(opening);
    if (arched) {
      roundReveal(k,face,c,r,y,spring,-.03,glassDepth,trim,.115);
      const outer = ucArch(c,r+.28,y,spring);
      const inner = ucArch(c,r+.12,y,spring);
      for (let i=1; i<inner.length-2; i++) {
        k.quad(k.at(face,...outer[i],.049),k.at(face,...outer[i+1],.049),
          k.at(face,...inner[i+1],.049),k.at(face,...inner[i],.049),trim,face.n);
      }
    } else {
      for (const offset of [-r-.105,r]) k.boxF(face,c+offset,y,.105,head-y,glassDepth,.055,trim);
      k.boxF(face,c-r-.105,head,width+.21,.16,glassDepth,.07,trim);
    }
    ucFace(k,face,opening,glassDepth,'glass:#575343');
    k.boxF(face,c-r-.12,y-.115,width+.24,.115,glassDepth,.135,trim);
    k.boxF(face,c-r,y+(head-y)*.53,width,.055,glassDepth+.003,glassDepth+.056,FRAME);
    for(const side of [-1,1]) {
      const edge = side<0 ? c-r : c+r-.055;
      k.boxF(face,edge,y,.055,(arched?spring:head)-y,glassDepth+.001,glassDepth+.047,FRAME);
    }
  };
  // Each raised masonry panel has the same openings as the wall beneath it.
  const panel = (left: number, right: number, bottom: number, top: number,
    finish: string, depth: number) => {
    const lo = station(right), hi = station(left);
    const inside = holes.filter(ring => ring.every(([x,y]) => x>lo && x<hi && y>bottom && y<top));
    ucFace(k,face,ucRect(lo,bottom,hi,top),depth,finish,inside);
  };
  if (east) {
    for (const px of [62,154,244,336,428,516]) {
      windowAt(px,79,144,1.04);
      windowAt(px,193,227,.51);
    }
    for (const px of [65,98,226,254,331,408,435]) windowAt(px,290,340,.56);
    for (const [l,r] of [[10,114],[193,282],[378,457]]) {
      panel(l,r,level(357),level(265),dark,.006);
      k.boxF(face,station(r),level(264),station(l)-station(r),.105,.009,.10,trim);
    }
    for (const py of [149,231]) k.boxF(face,0,level(py)-.14,face.len,.14,.012,.155,dark);
  } else {
    for (const px of [52,103,154,262,313,416,471,529]) windowAt(px,77,143,1.07);
    for (const px of [108,471]) windowAt(px,288,335,.69);
    for (const px of [247,287,327]) windowAt(px,287,338,.83,false);
    // The broad masonry fields have shallow moulded heads and no middle lights.
    for (const [left,right] of [[46,162],[230,354],[415,530]]) {
      const t = station(right), length = station(left)-t;
      panel(left,right,level(257),level(202),'rubble:#a79a83,#ae9986',.008);
      k.boxF(face,t,level(199),length,.16,.012,.18,trim);
      for (const edge of [t,t+length-.16]) k.boxF(face,edge,level(217),.16,.62,.012,.11,trim);
    }
    k.boxF(face,0,level(150)-.14,face.len,.14,.012,.155,dark);
  }
  // Dark foundation blocks stop below the lowest sills. Stone imposts and
  // a corbelled eave separate the upper lights from the roof in the snow view.
  panel(0,span,level(380),level(352),dark,.013);
  k.boxF(face,0,EAVE-.28,face.len,.18,.005,.18,trim);
  for (let t=.23; t<face.len-.22; t+=.59) k.boxF(face,t,EAVE-.46,.17,.18,.012,.13,trim);
  ucFace(k,face,ucRect(0,.04,face.len,EAVE),0,COURT_WALL,holes);
  k.boxF(face,0,.40,face.len,.25,.006,.11,dark);
}

function courtyard(k:Kit) {
  const f=ucFrame(k,westCloister), timber='paint:#d2bd95', timberDark='paint:#554d3c';
  const canopy=2.08, posts=22, pitch=f.len/posts;
  ucFace(k,f,ucRect(0,.04,f.len,EAVE), .012,COURT_WALL);
  ucFace(k,f,ucRect(.01,.29,f.len-.01,4.38),.026,'brick:#59463c,#493c32');
  ucBayRows(k,westCloister,10,[4.76,9.38],(f,t,y,row)=>ucOutline(k,f,t,y,1.08,row?1.84:2.35,'segmental'));
  k.quad(k.at(f,0,3.65,canopy+.23),k.at(f,f.len,3.65,canopy+.23),
    k.at(f,f.len,4.44,.02),k.at(f,0,4.44,.02),ROOF_D);
  k.quad(k.at(f,0,3.61,canopy+.24),k.at(f,f.len,3.61,canopy+.24),
    k.at(f,f.len,4.40,.03),k.at(f,0,4.40,.03),timberDark);
  k.boxF(f,0,3.48,f.len,.19,canopy-.15,canopy+.27,timberDark);
  // ERA MG0483. Raised planted strip, stopped either side of the gate and short of the north cross-walk.
  k.boxF(f,0,3.51,f.len,.095,canopy+.27,canopy+.31,timber);
  for(const [a,b] of [[8.7,35.72],[40.57,43.06]]){
    k.boxF(f,a,.005,b-a,.25,2.31,3.42,COURT_TRIM);
    k.boxF(f,a-.03,.255,b-a+.06,.07,3.22,3.47,'ashlar:#c9bea2');
    k.boxF(f,a,.255,b-a,.034,2.36,3.205,'paint:#483b2c');
    for(let i=0,t=a+.045;t<b-.14;i++,t+=.89){
      const w=Math.min(.89,b-t);
      k.boxF(f,t,.284,w,.42+.042*(i%3),2.42,3.17,i%2?'paint:#556738':'paint:#657844');
      k.boxF(f,t+.03,.683+.042*(i%3),w-.06,.14,2.48,3.12,'paint:#657844');
    }
  }
  // Two short returns beneath the roof. Keep the walk through the cloister open.
  for(const t of [0,f.len-.055]){
    k.boxF(f,t,3.39,.055,.15,.022,2.34,timber);
    k.quad(k.at(f,t,3.54,.03),k.at(f,t,4.43,.03),k.at(f,t,3.65,2.32),k.at(f,t,3.54,2.32),timber,t===0?f.u.clone().negate():f.u);
  }
  k.boxF(f,.02,.04,f.len-.04,.23,.02,canopy+.25,COURT_TRIM);
  for(let i=0;i<=posts;i++){
    const t=Math.max(.15,Math.min(f.len-.15,i*pitch)), pos=k.at(f,t,0,canopy);
    k.ngon(pos.x,pos.z,.119,.79,2.84,timber,8);
    k.boxF(f,t-.215,2.78,.43,.06,canopy-.2,canopy+.21,COURT_TRIM);
    k.boxF(f,t-.10,3.17,.2,.32,.06,canopy+.14,timber);
    k.boxF(f,t-.14,.27,.28,.28,canopy-.14,canopy+.14,COURT_WALL);
    for(const [rad,y,h] of [[.148,.82,.075],[.136,2.60,.055],[.167,2.655,.065],[.202,2.72,.064]])
      k.ngon(pos.x,pos.z,rad,y,y+h,'paint:#d8c79f',8);
    k.boxF(f,t-.235,2.97,.47,.075,canopy-.19,canopy+.19,timber);
    k.boxF(f,t-.16,.55,.32,.25,canopy-.18,canopy+.17,COURT_TRIM);
    k.boxF(f,t-.15,2.79,.30,.19,canopy-.15,canopy+.16,timber);
    for(const sign of [-1,1]){
      if((i===0&&sign<0)||(i===posts&&sign>0))continue;
      const brace:[number,number][]=[[t,3.05],[t+sign*.52,3.49],[t+sign*.71,3.49],[t+sign*.13,3.05]];
      for(const d of [canopy-.09,canopy+.09])ucFace(k,f,brace,d,timber);
      for(const i of [0,2]){
        const a=brace[i], b=brace[i+1];
        k.quad(k.at(f,...a,canopy-.09),k.at(f,...b,canopy-.09),k.at(f,...b,canopy+.09),k.at(f,...a,canopy+.09),timber);
      }
    }
    if(i<posts && Math.abs(k.at(f,t+pitch/2,0,0).z-1012.25)>2.9){
      k.boxF(f,t+.13,.28,pitch-.26,.55,canopy-.13,canopy+.14,COURT_WALL);
      k.boxF(f,t+.165,.83,pitch-.33,.092,canopy-.18,canopy+.19,COURT_TRIM);
    }
  }
  // MG0483 shows a few arched lights in shadow behind the paired collars.
  const deep={...f,o:k.at(f,0,0,.04)};
  for(const station of [12.2,16.1,20.1,24.08])ucOutline(k,deep,station,1.19,.85,1.85,'round',COURT_TRIM);
  const end=ucFrame(k,cloisterEnd);
  for(const [t,y,w,h] of [[2.1,1.74,1.25,2.6],[4.8,5.82,1.36,2.75],[4.8,9.33,1.03,2.14],[7.55,1.77,1.16,2.6]])
    ucOutline(k,end,t,y,w,h,'segmental');
  k.crossGable(end,2.1,5.30,EAVE,15.13,COURT_WALL,ROOF_D,COURT_TRIM,4.2);

  northHall(k,courtSouthE,true);
  northHall(k,courtSouthW,false);
  const rear=ucFrame(k,courtCentre), mid=rear.len/2;
  ucFace(k,rear,ucRect(mid-4.22,.04,mid+4.22,EAVE),.10,COURT_WALL);
  const rearFace={...rear,o:k.at(rear,0,0,.10)};
  lights(k,rearFace,mid,1.95,2.68,.78,2,1.06);
  for(const d of [-2.54,0,2.54])ucOutline(k,rearFace,mid+d,5.78,.92,2.58);
  // Historic stair bands and two-light lower hood in MG0479.
  for(const y of [.58,5.32,8.55])k.boxF(rear,mid-4.23,y,8.46,.145,.1,.32,COURT_TRIM);
  for(const t of [mid-4.24,mid+3.97])k.boxF(rear,t,0,.27,12.55,.1,.34,COURT_WALL);
  for(const t of [mid-1.31,mid,mid+1.31]){
    k.boxF(rear,t-.085,1.85,.17,1.98,.18,.37,COURT_TRIM);
    k.boxF(rear,t-.15,3.83,.30,.18,.18,.44,COURT_TRIM);
  }
  const entry=mid+4.91;
  roundReveal(k,rear,entry,.66,.10,2.40,.33,.06,COURT_TRIM,.21);
  ucFace(k,rear,ucArch(entry,.65,.10,2.40),.058,'paint:#3d3027');
  k.boxF(rear,entry-.020,.10,.04,2.25,.063,.108,FRAME);
  const circle=(radius:number)=>Array.from({length:24},(_,i):[number,number]=>{
    const a=i*Math.PI/12;
    return [mid+radius*Math.cos(a),11.25+radius*Math.sin(a)];
  });
  ucFace(k,rear,circle(1.04),.22,FRAME_GLASS);
  ucFace(k,rear,circle(1.27),.31,COURT_TRIM,[circle(1.04)]);
  for(const d of [-.48,0,.48]) k.boxF(rear,mid+d-.024,10.34,.048,1.84,.223,.273,IRON);
  k.crossGable(rearFace,mid-4.22,8.44,EAVE,16.6,COURT_WALL,ROOF_D,COURT_TRIM,4.5);

  for(const [wall,count] of [[courtEastN,1],[courtEastM,3],[courtEastS,2]] as const){
    const f=ucFrame(k,wall);
    ucFace(k,f,ucRect(0,.04,f.len,EAVE),.012,COURT_WALL);
    ucBayRows(k,wall,count,[.83,2.36,7.15],(f,t,y,row,col)=>{
      if(row===0)ucOutline(k,f,t,y,.78,.86,'segmental');
      else lights(k,f,t,y,row===1?2.57:2.96,.74,col===1?3:2,1.04,row===1);
    });
    for(const y of [1.89,6.89,11.25])k.boxF(f,0,y,f.len,.13,-.03,.23,COURT_TRIM);
  }
}

function westernReturns(k:Kit){
  const f=ucFrame(k,westBeyond);
  ucFace(k,f,ucRect(0,.035,f.len,EAVE),.011,'rubble:#a09580,#958982');
  ucBayRows(k,westBeyond,4,[1.92,4.96,9.11],(f,t,y,row)=>ucOutline(k,f,t,y,row===2?1.0:.91,row===0?1.75:2.32,row?'round':'segmental'));
  for(const y of [1.76,4.52,8.63,12.19])k.boxF(f,0,y,f.len,.13,-.03,.15,COURT_TRIM);
  const b=ucFrame(k,bissell);
  // Garden gable. Exposed short range under the lower roof in ERA fig 5.
  k.gable({cx:802.81,cz:965.72,w:7.26,d:6.99},3.51,7.24,ROOF_D,COURT_WALL,.14);
  k.chimney(804.64,966.45,.79,.85,5.15,9.54,COURT_WALL,COURT_TRIM);
  k.boxF(b,7.04,8.23,6.69,.13,-.06,.24,COURT_TRIM);
  for(const [t,y,w,h] of [[3.7,1.24,1.00,2.35],[6.1,1.24,.99,2.38],[8.3,4.27,.85,2.1],[10.0,4.32,1.18,2.4],[11.66,4.30,.73,2.3],[15.64,1.28,1.08,2.4]])
    ucOutline(k,b,t,y,w,h,'round');
  // Hedge conceals the porch foot in figure 5.
  const oak='paint:#bfa586';
  k.boxF(b,0,3.43,3.02,.17,-.13,2.04,oak);
  k.quad(k.at(b,0,3.62,2.12),k.at(b,3.1,3.62,2.12),k.at(b,3.1,5.44,-.14),k.at(b,0,5.44,-.14),ROOF_D);
  for(const t of [.17,2.75]){
    k.boxF(b,t,0,.16,3.44,1.72,1.90,oak);
    const r=k.edge(799.2+t,969.15+t*.02,799.2+t,971.25+t*.02,[1,0]);
    for(const offset of [0,.15])ucFace(k,r,[[.2,3.43],[.48,3.43],[1.78,2.29],[1.78,2.07]],offset,oak);
    for(const [a,y,h] of [[.20,3.43,2.07],[.48,3.43,2.29]])k.quad(k.at(r,a,y),k.at(r,1.78,h),k.at(r,1.78,h,.15),k.at(r,a,y,.15),oak);
  }
  k.crossGable(b,7.05,6.70,8.55,13.29,COURT_WALL,ROOF_D,COURT_TRIM,4.2);
}

function croft(k:Kit) {
  const [x,z]=croftCentre, r=croftRadius, eave=8.63, lantern=12.44, cap=15.05;
  const ring=(radius:number)=>Array.from({length:24},(_,i):[number,number]=>{
    const a=i*Math.PI/12;
    return [x+radius*Math.cos(a),z+radius*Math.sin(a)];
  });
  k.prism(ring(r),.025,eave,WALL);
  k.prism(ring(r+.08),1.18,1.38,COURT_WALL);
  k.prism(ring(r+.18),eave-.28,eave-.08,COURT_TRIM);
  k.prism(ring(r+.24),eave-.08,eave+.08,COURT_TRIM);
  const outer=ring(r+.29), inner=ring(4.21);
  const p=(a:[number,number],y:number)=>k.at(k.edge(a[0],a[1],a[0]+1,a[1]),0,y);
  for(let i=0;i<24;i++){
    const j=(i+1)%24;
    k.quad(p(outer[i],eave+.05),p(outer[j],eave+.05),p(inner[j],lantern),p(inner[i],lantern),ROOF_D);
    const a=i*Math.PI/12, b=(i+.45)*Math.PI/12;
    const rib=k.edge(...croftPoint(a),...croftPoint(b),[Math.cos(a),Math.sin(a)]);
    k.boxF(rib,.018,eave-.52,.18,.25,.06,.26,COURT_TRIM);
  }
  k.prism(ring(4.33),lantern,cap,'ashlar:#b9a785');
  k.prism(ring(4.57),cap-.13,cap+.065,COURT_TRIM);
  k.cone(x,z,4.75,cap+.07,18.23,ROOF_D,24);
  k.finial(x,18.23,z,.68,IRON);
  const tangent=(a:number,r:number,half:number)=>{
    const t=[-Math.sin(a),Math.cos(a)], cx=x+r*Math.cos(a),cz=z+r*Math.sin(a);
    return k.edge(cx-half*t[0],cz-half*t[1],cx+half*t[0],cz+half*t[1],[Math.cos(a),Math.sin(a)]);
  };
  const gableAngle = 1.677;
  for(const a of [Math.PI/6,gableAngle,Math.PI*5/6,Math.PI]){
    const f=tangent(a,r+.02,1.54);
    lights(k,f,f.len/2,4.54,2.43,.76,3,1.04);
  }
  for(const a of [0,Math.PI/3,2*Math.PI/3,Math.PI,4*Math.PI/3,5*Math.PI/3]){
    const f=tangent(a,4.35,1.19);
    lights(k,f,f.len/2,12.65,1.84,.52,3,.76);
  }
  const g=tangent(gableAngle,r+.22,2.55);
  k.crossGable(g,0,g.len,eave,12.57,WALL,ROOF_D,COURT_TRIM,4.7);
  for(const d of [-1.12,0,1.12]) light(k,g,g.len/2+d,8.79,d===0?2.70:2.11,.76,false);
  for(const d of [-.56,.56]) {
    const pos=k.at(g,g.len/2+d,0,.22);
    k.ngon(pos.x,pos.z,.12,8.82,10.41,COURT_TRIM,8);
    k.boxF(g,g.len/2+d-.17,10.41,.34,.21,.07,.36,stoneLight);
  }
  // Carved stack against the eastern drum shoulder in ERA figure 8.
  const stackX=823.91, stackZ=1047.40;
  for(const [rad,base,top] of [[.73,5.39,9.67],[.85,9.67,9.98],[.71,9.98,12.94],
    [.87,12.94,13.24],[.70,13.24,14.02],[.80,14.02,14.17],[.63,14.17,15.16]]) {
    k.ngon(stackX,stackZ,rad,base,top,WALL,8,ROOF_D);
  }
  // Terrace reverse, 2017. Heights and drop remain provisional.
  k.prism([[816.1,1029.8],[825.74,1029.71],[825.74,1039.48],[815.94,1039.47]],0,4.33,COURT_WALL,ROOF_D);
  const n=ucFrame(k,croftNorth,.17), cuts:[number,number][][]=[];
  const trim='ashlar:#b7a789';
  for(const [t,r,y,spring] of [[1.13,.62,1.04,3.21],[3.18,.62,1.04,3.21],[5.23,.62,1.04,3.21],[7.28,.62,1.04,3.21],
    [9.32,.77,.67,2.65],[11.39,.77,.15,2.65],[13.46,.77,.15,2.65],[15.42,.57,.25,2.42]]){
    const door=t===13.46||t===11.39||t===15.42;
    const cut=roundReveal(k,n,t,r,y,spring,.51,.04,trim,.14);
    cuts.push(cut);
    ucFace(k,n,cut,.035,door?'paint:#452e23':'glass:#263131');
    k.boxF(n,t-r-.05,y-.12,2*r+.1,.12,.041,.62,trim);
    if(!door)k.boxF(n,t-r,spring-.08,2*r,.08,.05,.135,FRAME);
    k.boxF(n,t-.032,y,.064,spring-y,.05,.12,door?DOOR:FRAME);
    if(door){
      for(const dx of [-r,r-.085])k.boxF(n,t+dx,y,.085,spring-y,.05,.16,DOOR);
      k.boxF(n,t-r,y,2*r,.57,.05,.14,DOOR);
      k.boxF(n,t+.12,y+.84,.042,.42,.13,.24,IRON);
    }else k.boxF(n,t-r,(spring+y)/2,2*r,.058,.05,.12,FRAME);
  }
  ucFace(k,n,ucRect(0,0,n.len,4.35),.51,COURT_WALL,cuts);
  for(const t of [0,n.len-.045])k.boxF(n,t,0,.045,4.35,-.22,.5,COURT_WALL);
  k.boxF(n,0,4.34,n.len,.19,-.19,.82,trim);
  k.quad(k.at(n,0,4.55,.85),k.at(n,14.6,4.55,.85),k.at(n,14.6,6.56,-2.3),k.at(n,0,6.56,-2.3),ROOF_D);
  k.quad(k.at(n,0,6.56,-2.3),k.at(n,9.66,6.56,-2.3),k.at(n,9.66,4.34,-9.87),k.at(n,0,4.34,-9.87),ROOF_D);
  // Return the soffit to the terrace beam and the end of the north window run to the low prism.
  k.quad(k.at(n,0,4.525,.86),k.at(n,0,4.525,-.2),k.at(n,14.56,4.525,-.2),k.at(n,14.56,4.525,.86),trim,n.n.clone().set(0,-1,0));
  k.boxF(n,0,0,.085,4.35,-.47,.51,COURT_WALL);
  const cheek=k.edge(816.1,1028.78,816,1039.47,[-1,0]);
  ucFace(k,cheek,[[0,4.33],[0,4.55],[3.15,6.56],[10.69,4.33]],0,COURT_WALL);
  k.boxF(n,.01,0,14.51,.034,.54,2.04,COURT_TRIM);
  for(let i=0;i<=6;i++)k.boxF(n,.15+i*1.26,.034,.057,.9,.95,1.01,IRON);
  k.boxF(n,.12,.93,7.7,.065,.94,1.02,IRON);
  // The narrow return continues above the low roof in the 140 degree reverse.
  k.boxF(n,14.65,0,1.46,.13,.63,1.01,trim);
  // March 2017 terrace. Taller eave and raised head at the four west lights.
  k.boxF(n,0,4.51,8.37,1.34,-2.13,.48,COURT_WALL);
  k.boxF(n,-.03,5.85,8.48,.18,-2.12,.65,trim);
  for(const t of [1.13,3.18,5.23,7.28])k.boxF(n,t-.76,.78,1.52,.135,.49,.68,COURT_TRIM);
  // Facing the terrace, the narrow side door is immediately beside a return with two tall arched sashes.
  const west=k.edge(832.33,1027.92,832.49,1018.12,[-1,0]);
  k.boxF(west,0,.02,west.len,10.96,-.24,.24,COURT_WALL);
  const wall={...west,o:k.at(west,0,0,.25)};
  for(const t of [1.45,3.86]){
    ucOutline(k,wall,t,1.13,1.34,3.07);
    k.boxF(west,t-.82,.91,1.64,.185,.23,.54,trim);
  }
  for(const y of [.72,4.79])k.boxF(west,0,y,5.24,.13,.23,.42,COURT_TRIM);
  ucOutline(k,wall,1.45,5.32,1.04,2.2,'segmental');
  k.boxF(n,14.53,4.47,1.68,5.88,-1.32,.54,COURT_WALL);
  ucOutline(k,{...n,o:k.at(n,0,0,.55)},15.37,5.66,.82,2.46);
  k.boxF(n,14.48,10.35,1.78,.17,-1.39,.67,trim);
  const lower=ucFrame(k,croftLink), H=5.44, depth=.60;
  for(let i=0;i<5;i++){
    const t=lower.len/5*(i+.5);
    const sill=i===4?.14:.96;
    const hole=roundReveal(k,lower,t,.73,sill,2.54,depth,.047,COURT_TRIM,.16);
    if (i<4) k.boxF(lower,t-.735,.037,1.47,.91,.048,depth+.04,COURT_WALL);
    ucFace(k,lower,hole,.045,i===4?DOOR:REVEAL);
    const edge=i*lower.len/5;
    if (i>0) {
      const pos=k.at(lower,edge,0,depth+.12);
      k.ngon(pos.x,pos.z,.146,.96,2.37,COURT_TRIM,8);
      k.boxF(lower,edge-.21,2.37,.42,.20,depth-.01,depth+.31,stoneLight);
    }
    ucFace(k,lower,ucRect(edge,.045,t-.73,4.02),depth,COURT_WALL);
    ucFace(k,lower,ucRect(t+.73,.045,edge+lower.len/5,4.02),depth,COURT_WALL);
  }
  ucFace(k,lower,ucRect(0,3.27,lower.len,H),depth,COURT_WALL);
  k.quad(k.at(lower,-.15,H,depth+.27),k.at(lower,lower.len+.10,H,depth+.27),
    k.at(lower,lower.len+.1,8.44,-3.25),k.at(lower,-.15,8.44,-3.25),ROOF_D);
  for(let i=0;i<3;i++){
    const t=1.62+i*2.43;
    const dormer={...lower,o:k.at(lower,0,0,-.47)};
    ucOutline(k,dormer,t,6.50,.65,.96,'round');
    k.crossGable(dormer,t-.62,1.24,7.52,8.32,COURT_WALL,ROOF_D,COURT_TRIM,1.50);
  }
}

function formerKitchen(k: Kit) {
  const east=ucFrame(k,kitchenEast,.025), north=ucFrame(k,kitchenNorth,.025);
  const stone='rubble:#aa997b,#aa967b', slate='slate:#636572';
  // Only the two exterior walls occupy this notch. The other edges join the high wing.
  for (const face of [east,north]) {
    ucFace(k,face,ucRect(0,.025,face.len,5.23),0,stone);
    k.boxF(face,0,4.99,face.len,.12,-.05,.25,'paint:#514b3d');
    for(let t=.22;t<face.len;t+=.58) k.boxF(face,t,4.84,.115,.16,-.03,.19,'paint:#615745');
  }
  for (const t of [1.46,2.80,3.97,5.07]) ucOutline(k,east,t,3.20,.68,.91,'round',COURT_TRIM);
  for (const t of [1.55,3.19,8.12,9.36]) ucOutline(k,north,t,t<4?3.20:3.55,.68,.91,'round',COURT_TRIM);
  const join=k.edge(819.60,959.20,824.45,959.20,[0,-1]);
  for(const t of [.67,2.44,4.06]) ucOutline(k,join,t,4.91,1.01,1.62,'round',COURT_TRIM);
  k.boxF(join,0,4.69,join.len,.16,.011,.13,COURT_TRIM);
  const roof={cx:814.69,cz:955.82,w:9.99,d:6.76,rot:.0053};
  k.mansard(roof,5.20,9.07,9.28,2.46,slate,slate);
  const monitor={...roof,w:3.38,d:1.44};
  k.box(monitor,9.14,10.31,stone);
  k.hip(monitor,10.31,10.93,slate,.12);
  const mf=k.side(monitor,'+x');
  ucOutline(k,mf,.72,9.39,.52,.74,'round',COURT_TRIM);
  k.chimney(814.37,952.65,.78,.91,3.88,10.38,stone,COURT_TRIM);
}

function courtyardLift(k: Kit) {
  // The exposed north and west sides meet above a three-light stone base.
  const front=k.edge(871.17,1021.09,873.65,1021.09,[0,-1]);
  const flank=k.edge(871.17,1021.09,871.17,1023.12,[-1,0]);
  const copper='paint:#654653', panels=['paint:#93677d','paint:#865b74','paint:#75465b'], glass='glass:#37444b', foot=4.15, top=17.28;
  for(const wall of [front,flank]){
    ucFace(k,wall,ucRect(0,.04,wall.len,foot),.011,COURT_WALL);
    ucFace(k,wall,ucRect(0,foot,wall.len,top),.005,copper);
    const tile=.47;
    for(let col=0;col*tile<wall.len;col++){
      const a=col*tile, b=Math.min(wall.len,a+tile);
      for(let y=foot+(col%2)*.37-.74;y<top;y+=.74){
        const lo=Math.max(y,foot), hi=Math.min(y+.733,top);
        if(hi-lo<.03) continue;
        const material=panels[(col+Math.round((y-foot)/.74)+3)%3];
        k.quad(k.at(wall,a+.014,lo,.046),k.at(wall,b-.012,lo+.014,.099),
          k.at(wall,b-.012,hi,.014),k.at(wall,a+.014,hi,.014),material,wall.n);
      }
    }
  }
  const pent=k.edge(871.17,1021.09,873.65,1021.09,[0,-1]);
  k.quad(k.at(pent,-.11,foot,-.1),k.at(pent,2.59,foot,-.1),
    k.at(pent,2.59,foot-.24,.42),k.at(pent,-.11,foot-.24,.42),ROOF_D);
  for(const t of [.47,1.23,1.99]) ucOutline(k,front,t,1.68,.55,1.70,'round',COURT_TRIM);
  const link=k.edge(871.19,1023.14,869.66,1024.84,[-1,-1]);
  // MG0479. The low stone cheek runs under the glazing. Fold the upper skin back into the stair.
  const east=k.edge(873.65,1021.09,873.65,1023.2,[1,0]);
  const south=k.edge(873.65,1023.2,871.17,1023.12,[0,1]);
  for(const f of [east,south]){
    ucFace(k,f,ucRect(0,.01,f.len,foot),0,COURT_WALL);
    ucFace(k,f,ucRect(0,foot,f.len,top),0,copper);
  }
  k.box({cx:872.41,cz:1022.14,w:2.52,d:2.14},top-.03,top+.07,copper,ROOF_D);
  for(const f of [link,flank,front]){
    k.boxF(f,0,.01,f.len,.55,.005,.074,'rubble:#524c43,#64584c');
    k.boxF(f,0,.56,f.len,.105,.004,.13,COURT_TRIM);
  }
  k.boxF(link,-.06,.014,link.len+.11,3.47,-.16,.004,COURT_WALL);
  k.boxF(link,-.06,3.46,link.len+.12,.11,-.08,.134,ROOF_D);
  k.boxF(link,-.02,13.19,link.len+.04,.12,-.12,.16,ROOF_D);
  k.boxF(k.edge(873.62,1021.64,874.46,1021.64,[0,-1]),0,.01,.84,12.43,-.09,.015,COURT_WALL);
  k.quad(k.at(pent,-.11,foot-.275,.42),k.at(pent,2.59,foot-.275,.42),k.at(pent,2.59,foot-.035,-.1),k.at(pent,-.11,foot-.035,-.1),ROOF_D);
  k.boxF(pent,-.11,foot-.29,2.7,.061,.41,.448,IRON);
  ucFace(k,link,ucRect(0,3.48,link.len,13.21),.013,glass);
  for (const y of [4.38,7.55,10.58,13.18]) k.boxF(link,0,y,link.len,.09,-.01,.07,IRON);
  k.boxF(link,link.len*.53,3.48,.066,9.68,-.02,.06,IRON);
}

function remainingWingFaces(k:Kit) {
  laidlaw(k);
  courtyard(k);
  westernReturns(k);
  croft(k);
  formerKitchen(k);
  courtyardLift(k);
}


const model: BuildingModel = {
  name: 'University College',
  views: [...southFrontViews, {
    label: 'South front from the southwest lawn, May 2026 (estimated camera)',
    cam: [825.95, 1.6, 1170.22], look: [881.09, 19.99, 1042.86], fov: 29.93,
    imageSize: [1024,683], ref: '../map-pipeline/reference/photos/university-college/web/south-front-2026-original.jpg',
  }, {
    label: 'East stair turret and gabled pavilion · Tiffany.anne.t, 2011',
    cam: [946.022, 1.831, 1035.450], look: [927.705, 9.026, 1031.883], fov: 66.815,
    imageSize: [960, 720], ref: '../map-pipeline/reference/photos/university-college/web/east-stair-2011.jpg',
  }, {
    label: 'East wing and Senate entrance from the Circle · Fitri Penyalai, 2018',
    cam: [949.537, 0.652, 959.457], look: [935.131, 4.180, 972.874], fov: 62.949,
    imageSize: [960, 720], ref: '../map-pipeline/reference/photos/university-college/web/senate-2018.jpg',
  }, ...westViews, ...wholeViews, {
    label: 'Doublespace for Studio KSA, Clark Quadrangle winter hall elevations',
    cam: [875.62503,1.7,982.38384], look: [876.00448,9.05727,1000.97757], fov: 84.99154,
    imageSize: [1024,768], ref: 'https://images.squarespace-cdn.com/content/v1/5ed69beb350a914ac27a60f5/1665605198264-OWUFN8F9XVJ5YMJR6WUP/231-KSARC%2BUniversity%2BCollege.jpg',
  }, {
    label: 'ERA figure 1, Front Campus south elevation, 2025',
    cam: [877.91925,1.65,1170.00162], look: [878.32808,3.68892,1150.11002], fov: 44.44855,
    imageSize: [1024,632], ref: heritage + '#page=67',
  },
    {"label":"Croft terrace","cam":[826.6,1.55,1022.1],"look":[828.24,2.79,1030],"fov":98,"imageSize":[900,600],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.6626183,-79.3962035&heading=176&pitch=4&fov=85"},
    {"label":"Croft gable","cam":[826.6,1.55,1022.1],"look":[831.86,2.61,1028.42],"fov":98,"imageSize":[900,600],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.6626183,-79.3962035&heading=140&pitch=4&fov=85"},
    {"label":"Laidlaw low lights","cam":[887.76,2.42,952.52],"look":[886.05,3.01,959],"fov":85,"imageSize":[900,600],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.6633703,-79.3957118&heading=179&pitch=4&fov=85"},
    {"label":"Back Campus reverse","cam":[865.84,1.55,939.17],"look":[865.77,3.04,959],"fov":85,"imageSize":[900,600],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.6634378,-79.396022&heading=164&pitch=4&fov=85"},
    {"label":"Circle lower bays","cam":[934.53,1.55,1013.62],"look":[922,3.12,1013.4],"fov":97,"imageSize":[900,600],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.6628555,-79.3949025&heading=253&pitch=4&fov=85"},
    {"label":"Arcade ramp","cam":[846.95,2.13,985.03],"look":[854.4,1.7,981.3],"fov":68,"imageSize":[990,720],"ref":"https://media.eraarch.ca/wp-content/uploads/2025/07/15170748/UofTQuad_MG0457_MinaM-scaled.jpg"},
    {"label":"Cloister braces","cam":[846.9,1.37,1005.9],"look":[843.23,1.72,990],"fov":58,"imageSize":[990,720],"ref":"https://media.eraarch.ca/wp-content/uploads/2025/07/15170804/UofTQuad_MG0483_MinaM-scaled.jpg"},
    {"label":"North terrace reverse","cam":[817,1.55,1024],"look":[828,2.65,1029],"fov":82,"imageSize":[900,600]},
    {"label":"Laidlaw curb","cam":[854,1.55,954],"look":[865.77,3.04,959],"fov":85,"imageSize":[900,600]},
    {"label":"Circle reverse","cam":[931,1.55,1001],"look":[922,2.65,1015],"fov":82,"imageSize":[900,600]},
    {"label":"Arcade reverse","cam":[890,1.55,987],"look":[864,2.65,982],"fov":82,"imageSize":[900,600]},
    {"label":"Cloister underside","cam":[842.35,1.55,985],"look":[842,2.65,1004],"fov":82,"imageSize":[900,600]},
    {"label":"Porch","cam":[801,1.55,976],"look":[802,2.65,969],"fov":82,"imageSize":[900,600]},
    {"label":"Porch reverse","cam":[808,1.55,974],"look":[801,2.65,970],"fov":82,"imageSize":[900,600]},
    {"label":"Portal west","cam":[873,1.27,1053],"look":[879.4,2.4,1049],"fov":79,"imageSize":[810,540]},
    {"label":"Portal east","cam":[884,1.27,1053],"look":[879.4,2.6,1049],"fov":79,"imageSize":[810,540]},
    {"label":"Orders","cam":[879.6,1.27,1051],"look":[879.4,3.8,1049],"fov":79,"imageSize":[810,540]},
    {"label":"Front west","cam":[839,1.27,1052],"look":[874,6,1044],"fov":79,"imageSize":[810,540]},
    {"label":"Front east","cam":[917,1.27,1053],"look":[884,6,1044],"fov":79,"imageSize":[810,540]},
    {"label":"Senate steps","cam":[930,1.27,990],"look":[921,3,998],"fov":79,"imageSize":[810,540]},
    {"label":"Turret return","cam":[931,1.27,1047],"look":[921,4,1034],"fov":79,"imageSize":[810,540]},
    {"label":"Laidlaw door","cam":[912,1.27,966],"look":[906,3,962],"fov":79,"imageSize":[810,540]},
    {"label":"Kitchen return","cam":[824,1.27,949],"look":[817,3,956],"fov":79,"imageSize":[810,540]},
    {"label":"West gate","cam":[825,1.27,1011],"look":[830,3,1012],"fov":79,"imageSize":[810,540]},
    {"label":"West gate reverse","cam":[827,1.27,1016],"look":[830,2,1012],"fov":79,"imageSize":[810,540]},
    {"label":"Croft link","cam":[829,1.27,1056],"look":[823,4,1049],"fov":79,"imageSize":[810,540]},
    {"label":"Croft underside","cam":[823,1.27,1027],"look":[828,4,1029],"fov":79,"imageSize":[810,540]},
    {"label":"Copper foot","cam":[870,1.27,1018],"look":[873,3,1022],"fov":79,"imageSize":[810,540]},
    {"label":"Lift west","cam":[868,1.27,1021],"look":[871,5,1024],"fov":79,"imageSize":[810,540]},
    {"label":"Arcade soffit","cam":[856,1.27,982.78],"look":[853,4,982],"fov":79,"imageSize":[810,540]},
    {"label":"Cloister north","cam":[845.85,1.27,983],"look":[843,2.2,997],"fov":79,"imageSize":[810,540]},
    {"label":"East court","cam":[898,1.27,1009],"look":[905,3,997],"fov":79,"imageSize":[810,540]},
    {"label":"West range recess","cam":[854,1.27,1046],"look":[848,3,1041],"fov":79,"imageSize":[810,540]},
    {"label":"East range recess","cam":[896,1.27,1047],"look":[908,4,1040],"fov":79,"imageSize":[810,540]},
    {"label":"Terrace return","cam":[898,1.27,998],"look":[896,2,992],"fov":79,"imageSize":[810,540]},
    {"label":"South stair","cam":[884,1.27,1018],"look":[878,4,1022],"fov":79,"imageSize":[810,540]},
    {"label":"Croft tangent","cam":[804,1.27,1049],"look":[812,4,1043],"fov":79,"imageSize":[810,540]},
    {"label":"Senate reverse","cam":[930,1.27,1006],"look":[920,2,996],"fov":79,"imageSize":[810,540]},
  ],
  facades: [
    ...wholeFaces,
    // Review bounds for existing details in views 9, 16 and 17. Croft uses the chord through the outer lights.
    { label: 'Joining wing, two upper lights', a: [821.53,959.20], b: [824.26,959.20], photos: 1 },
    { label: 'Croft southwest drum group', a: [809.927,1052.475], b: [808.534,1050.062], photos: 1 },
    { label: 'Lift, north base and copper', a: [871.17,1021.09], b: [873.65,1021.09], photos: 1 },
    { label: 'Lift, west return upper cladding', a: [871.17,1021.09], b: [871.17,1023.12], photos: 1 },
    westApproachFace,
    ...eastFaces.map(({label,a,b,photos})=>({label,a:[a[0],a[1]] as [number,number],b:[b[0],b[1]] as [number,number],photos})),
    ...[porch, tower].map(({ cx, cz, w, d }) => ({
      ...southFront(cx - w / 2, cx + w / 2, cz + d / 2), photos: southFrontViews.length + 1,
    })),
    ...southWalls.map(({ a, b, z, bays, photoBays = bays }) => southFront(a, a + (b - a) * (photoBays / bays), z)),
  ],
  build(k, ctx) {
    // ---- walls: the real footprint, extruded to the eave
    const ring = ctx.world.buildings.find((b) => b.n === 'University College')!.r[0];
    const poly: [number, number][] = [];
    for (let i = 0; i < ring.length; i += 2) {
      const x=ring[i],z=ring[i+1];
      // The footprint includes the projecting stair and semicircular bay at
      // ground level. Their independent walls and roofs supply these volumes.
      if (i / 2 >= 12 && i / 2 <= 25) continue;
      // The low former kitchen occupies only the northeast corner of the northwest wing.
      if(x===816.1 && z===1029.8){
        // Stop the high west range at its existing hip. The terrace has a low independent roof.
        poly.push([825.70,1039.36],[825.70,1029.71]);
        continue;
      }
      if (x===819.7 && z===952.5) {
        poly.push([809.70,952.447],[809.70,959.20]);
        continue;
      }
      // Recess for the photographed copper shaft and glazed link beside the rear stair.
      if (x===869.6 && z===1021.7) {
        poly.push([869.60,1024.91],[874.39,1024.91],[874.39,1021.65]);
        continue;
      }
      if (x>919.4 && z>990 && z<995.21) {
        poly.push([919.55,z]);
        if(z===995.2) poly.push([921.6,z]);
      } else if (x>922.25 && z>=1026.9 && z<1033.61) {
        if(z===1026.9 && x===923.7) poly.push([922.21,z]);
        if(z===1033.6) poly.push([922.22,1033.6],[924.60,1034.45]);
      } else poly.push([x,z]);
    }
    // Split off the garden range under the two distinct roof heights visible in figure 5.
    const garden=poly.findIndex(([x,z])=>x===818.7&&z===969.4);
    const endGarden=poly.findIndex(([x,z])=>x===799.3&&z===964.7);
    const lower=poly.slice(garden,endGarden+1);
    lower.push([799.36,962.35],[818.7,962.35]);
    poly.splice(garden+1,endGarden-garden,[818.7,962.35],[799.36,962.35]);
    k.prism(lower,0,3.51,WALL,ROOF_D);
    k.prism([[806.43,962.36],[818.69,962.36],[818.69,969.39],[806.43,969.13]],3.51,8.55,WALL,ROOF_D);
    k.gable({cx:812.56,cz:965.86,w:12.28,d:7.02},8.55,12.11,ROOF_D,COURT_WALL,.12);
    k.chimney(815.18,965.45,1.25,.86,10.2,13.9,COURT_WALL,TRIM);
    // Recess only the photographed west threshold. Leave the unsurveyed inner passage closed.
    const gate=poly.findIndex(([x,z])=>x===830&&z===1012.3);
    poly.splice(gate,2,[829.99,1013.8],[832.09,1013.8],[832.09,1010.77],[829.99,1010.77]);
    k.prism(poly, 0, EAVE, WALL, ROOF_D);

    // ---- roofs (gables along each range, hips on the end blocks)
    k.gable({ cx: 878.5, cz: 1034, w: 69, d: 14 }, EAVE, RIDGE, ROOF, WALL);
    k.gable({ cx: 836.5, cz: 1000, w: 58, d: 13, rot: Math.PI / 2 }, EAVE, RIDGE, ROOF, WALL);
    k.gable({ cx: 911.5, cz: 995.2, w: 57.8, d: 15, rot: Math.PI / 2 }, EAVE, RIDGE, ROOF, WALL);
    k.hip({ cx: 836.1, cz: 1038, w: 20.8, d: 18 }, EAVE, RIDGE - 1, ROOF);
    k.hip({ cx: 918.3, cz: 1036.15, w: 17.35, d: 12.2, rot: Math.PI / 2 }, EAVE, RIDGE, ROOF);
    // ridge cresting on the main range
    k.cresting(k.rp({ cx: 878.5, cz: 1034, w: 69, d: 14 }, -25, 0, RIDGE), k.rp({ cx: 878.5, cz: 1034, w: 69, d: 14 }, 25, 0, RIDGE), 0.5, IRON);

    // ---- mansard pavilions (City data: flat tops ~24 m at x 850.7 and 907.3)
    for (const px of [852.75, 906.1]) {
      const r = { cx: px, cz: 1034.5, w: 8.9, d: 13.5 };
      k.box(r, EAVE - 0.1, EAVE + 0.4, TRIM);                       // stone eave course
      k.mansard(r, EAVE + 0.4, 20.0, 20.6, 1.55, ROOF, ROOF_D);
      const c = k.corners({ ...r, w: r.w - 3.1, d: r.d - 3.1 }, 20.0);
      for (let i = 0; i < 4; i++) k.cresting(c[i], c[(i + 1) % 4], 0.9, IRON);
      for (const q of c) k.finial(q.x, 20.0, q.z, 1.6, IRON);
      // two small gabled dormers on the south slope
      const F = k.side(r, '+z');
      for (const t of [2.6, 6.3]) {
        const Fd: Frame = { ...F, o: F.o.clone().addScaledVector(F.n, -0.9) };
        k.boxF(Fd, t - 0.55, EAVE + 2.6, 1.1, 1.6, 0, 0.75, TRIM);
        k.window(Fd, t - 0.35, EAVE + 2.8, 0.7, 1.15, { shape: 'round', frame: FRAME, panes: [1, 2], surround: TRIM, sw: 0.08, proj: 0.8 });
        k.crossGable({ ...Fd, o: Fd.o.clone().addScaledVector(Fd.n, 0.8) }, t - 0.65, 1.3, EAVE + 4.2, EAVE + 5.1, TRIM, ROOF_D, undefined, 1.0);
      }
      k.chimney(px - 5.2, 1031, 1.0, 1.7, EAVE, 22.5, WALL, TRIM);
    }
    // main-range chimneys
    for (const x of [860, 866.5, 892.5, 899]) k.chimney(x, 1032, 0.9, 1.5, RIDGE - 2.5, RIDGE + 2.0, WALL, TRIM);

    // ---- south facade: courses, plinth and windows, per segment
    for (const s of southWalls) {
      const F = k.edge(s.a, s.z, s.b, s.z, [0, 1]);
      for (const y of COURSES) k.band(F, 0, F.len, y, 0.28, 0.1, TRIM);
      k.boxF(F, 0, 0, F.len, .44, 0, 0.12, TRIM);                    // plinth
      k.corbelTable(F,.1,F.len-.1,11.78,TRIM,.6);
      k.boxF(F,0,6.89,F.len,.16,-.01,.185,COURT_WALL);
      const slot = F.len / s.bays;
      for (let b = 0; b < s.bays; b++) {
        for (let f = 0; f < 3; f++) {
          const { y, h } = FLOORS[f];
          if (f === 0) {                                     // low basement lights
            const w = s.kind === 'pair' ? 1.6 : 0.9;
            k.window(F, b * slot + (slot - w) / 2, y, w, h, { shape: 'segmental', frame: FRAME, panes: [2, 1], surround: TRIM, sw: 0.14, proj: 0.21, recess:.16 });
          } else if (s.kind === 'pair') {
            const w = Math.min(2.3, slot - 0.9);
            k.arcadedWindow(F, b * slot + (slot - w) / 2, y, w, h, 2, { frame: FRAME, panes: [1, 3], surround: TRIM, sw: 0.22, proj: 0.14 });
          } else {
            const w = Math.min(1.05, slot - 1.2);
            k.window(F, b * slot + (slot - w) / 2, y, w, h, { shape: 'round', frame: FRAME, panes: [2, 3], surround: TRIM, sw: 0.22, proj: 0.14, keystone: true });
          }
        }
      }
    }
    // cross gables over the bays flanking the tower (zig-zag trim reads as a light coping)
    k.crossGable(k.edge(869.2, 1044.0, 874.5, 1044.0, [0, 1]), 0, 5.3, EAVE, EAVE + 3.4, WALL, ROOF, TRIM, 4);
    k.crossGable(k.edge(884.4, 1043.8, 888.6, 1043.8, [0, 1]), 0, 4.2, EAVE, EAVE + 3.0, WALL, ROOF, TRIM, 4);

    // Front Campus reveals on the short setbacks between the arches.
    for(const [x,z,end,n] of [[847,1041.07,1045,1],[869.2,1041,1044,-1],[888.6,1040.6,1043.8,1],[913.3,1040.6,1044.4,-1]]){
      const f=k.edge(x,z,x,end,[n,0]);
      for(const y of COURSES) k.boxF(f,0,y,f.len,.28,-.045,.104,TRIM);
      k.boxF(f,0,0,f.len,.44,-.04,.121,TRIM);
    }
    // ---- the tower
    const T = tower;
    const TOP = 27.4;   // parapet top ~28.5
    k.box(T, 0, TOP, WALL, ROOF_D);
    for (const s of ['+z', '-z', '+x', '-x'] as const) {
      const F = k.side(T, s);
      k.boxF(F, -0.05, 0, 0.85, TOP - 1.2, 0, 0.55, WALL);                 // corner buttresses
      k.boxF(F, F.len - 0.8, 0, 0.85, TOP - 1.2, 0, 0.55, WALL);
      for (const y of [COURSES[0], COURSES[1], 17.6, 19.7]) k.band(F, 0.8, F.len - 0.8, y, 0.28, 0.12, TRIM);
      // belfry: triple round-arched louvred openings under one arch, on every face
      if (s === '+z') {
        const width = 1.48, height = 3.15;
        for (const center of [3.24, 4.95, 6.66]) {
          k.window(F, center - width / 2, 20.3, width, height, { shape: 'round', glass: 'paint:#322d26', surround: TRIM, sw: 0.11, proj: 0.22 });
          for (let y = 0.2; y < height - 0.05; y += 0.22) {
            const archY = Math.max(0, y + 0.07 - (height - width / 2));
            const half = Math.sqrt((width / 2) ** 2 - archY ** 2) - 0.045;
            k.boxF(F, center - half, 20.3 + y, half * 2, 0.07, 0.065, 0.15, 'paint:#756b59');
          }
        }
      } else {
        k.arcadedWindow(F, 2.15, 20.3, 5.6, 3.0, 3, { glass: 'paint:#3b3a37', surround: TRIM, sw: 0.32, proj: 0.2, tympanum: TRIM });
      }
      if(s==='+z'){
        for(const t of [2.36,4.095,5.805,7.54]){
          k.boxF(F,t-.11,20.14,.22,2.49,.09,.31,COURT_TRIM);
          k.boxF(F,t-.165,22.63,.33,.18,.085,.35,TRIM);
        }
        for(const t of [.06,F.len-1.34]){
          k.boxF(F,t,26.34,1.28,2.51,-.4,.57,WALL);
          k.boxF(F,t-.045,28.85,1.37,.18,-.47,.63,TRIM);
        }
      }
      // blind arcade frieze
      for (let i = 0; i < 7; i++) k.window(F, 1.25 + i * 1.07, 18.05, 0.72, 0.95, { shape: 'round', glass: 'paint:#57534d', surround: TRIM, sw: 0.08, proj: 0.1 });
      k.corbelTable(F, 0, F.len, TOP - 0.7, TRIM, 0.62);
      k.boxF(F, 0, TOP, F.len, 1.1, -0.45, 0.25, WALL);                   // plain parapet
      k.boxF(F, -0.1, TOP + 1.1, F.len + 0.2, 0.18, -0.5, 0.3, TRIM);      // coping
      if (s !== '+z') k.arcadedWindow(F, 3.1, 10.0, 3.7, 3.6, 2, { frame: FRAME, panes: [1, 3], surround: TRIM, sw: 0.25, proj: 0.15 });
    }
    // south face: paired arched window over the porch
    const Ts = k.side(T, '+z');
    k.arcadedWindow(Ts, 2.55, 9.9, 4.8, 3.8, 2, { frame: FRAME, panes: [1, 2], surround: TRIM, sw: 0.3, proj: 0.18 });
    // stair turret on the NE corner with a slim stone spire (photo: tip ~35.5 m)
    k.ngon(884.2, 1037.8, 1.45, TOP - 4, TOP + 2.2, WALL, 8, ROOF_D);
    k.cone(884.2, 1037.8, 1.6, TOP + 2.2, 35.5, SPIRE, 8);
    k.finial(884.2, 35.5, 1037.8, 0.9, IRON);

    // ---- entrance porch: projecting gabled block with a deep Norman doorway
    const P = porch;
    entrance(k);
    const Pf = k.side(P, '+z');
    for (const t of [0, 7.4]) {            // pinnacles at the porch corners
      const q = k.at(Pf, t, 0, 0);
      k.ngon(q.x, q.z, 0.68, 0, 5.65, TRIM, 8);
      k.ngon(q.x, q.z, 0.73, 5.65, 5.85, TRIM, 8);
      k.cone(q.x, q.z, 0.76, 5.85, 6.65, 'slate:#969d9b', 8);
    }

    // ---- end towers and turrets (City data heights)
    k.box({ cx: 918.3, cz: 998.4, w: 7.1, d: 6.6 }, 0, 22.5, WALL, ROOF_D);           // east tower
    k.pyramid({ cx: 918.3, cz: 998.4, w: 7.1, d: 6.6 }, 22.5, 33.5, SPIRE);
    circleWing(k);
    westApproach(k);
    remainingWingFaces(k);
  },
};
export default model;
