import type { Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { FrontSide, Mesh, MeshStandardMaterial } from 'three';

// Part 2 is the five-storey pavilion within the Robarts Library bake. Coordinates
// follow its south and Huron roof edges. The east spur is the separate link.
const SOUTH_WEST: V2 = [568.59, 787.19];
const SOUTH_FOLD: V2 = [571.96, 789.99];
const SOUTH_EAST: V2 = [580.41, 792.03];
const SERVICE: V2 = [585.82, 789.01];
const HURON_END: V2 = [568.06, 751.98];
export const commonFacades: NonNullable<BuildingModel['facades']> = [
  { label: 'Robarts Common, south corner fold', a: SOUTH_WEST, b: SOUTH_FOLD, photos: 2 },
  { label: 'Robarts Common, south entrance and stacked study rooms', a: SOUTH_FOLD, b: SOUTH_EAST, photos: 2 },
  { label: 'Robarts Common, south metal-clad return', a: SOUTH_EAST, b: SERVICE, photos: 2 },
  { label: 'Robarts Common, north Huron curtain and diagonal', a: [568.03,734.66], b: HURON_END, photos: 2 },
  { label: 'Robarts Common, northwest folded glass', a: [571.05,720.87], b: [568.56,728.27], photos: 2 },
  { label: 'Robarts Common, Huron glazing between the folds', a: [568.56,728.27], b: [568.03,734.66], photos: 2 },
  { label: 'Robarts Common, Huron undercroft', a: [568.03,734.66], b: [568.10,771.02], photos: 2 },
  { label: 'Robarts Common, Huron glazing south of the link', a: SOUTH_WEST, b: HURON_END, photos: 1 },
];

const FRAME = 'paint:#252b2b', CAP = 'paint:#726f65', CLADDING = 'paint:#464440';
const GLASS = 'glass:#a9bab7', SKY = 'paint:#77837d', SHADE = 'paint:#3c4748';
const WOOD = 'paint:#a99c80', ROOM = 'paint:#64706a', SOFFIT = 'paint:#4f5853';
const SILL = 5.35, ROOF = 23.28;
const FLOORS = [SILL, 9.86, 14.37, 18.88, ROOF];
const lerp = (a: number, b: number, u: number) => a + (b-a)*u;

/** Bilinear patch between the lower and upper folded edges. All adjoining patches
 * share their station at every storey. Returns and caps use the same vertices. */
function curtain(k: Kit, bottomA: V2, bottomB: V2, topA: V2, topB: V2,
  out: V2, pushA: V2, pushB: V2, lights: number, south: boolean, southRoom=false) {
  const f = k.edge(...topA, ...topB, out);
  const at = (u: number, y: number, depth: number) => {
    const v = (y-SILL)/(ROOF-SILL);
    const x = lerp(lerp(bottomA[0],bottomB[0],u),lerp(topA[0],topB[0],u),v);
    const z = lerp(lerp(bottomA[1],bottomB[1],u),lerp(topA[1],topB[1],u),v);
    return f.o.clone().set(x+depth*lerp(pushA[0],pushB[0],u), y,
      z+depth*lerp(pushA[1],pushB[1],u));
  };
  function patch(left: number, right: number, lo: number, hi: number, depth: number, mat: string) {
    k.quad(at(left,lo,depth), at(right,lo,depth), at(right,hi,depth), at(left,hi,depth), mat, f.n);
  }
  // A shallow interior stands between the glazed skin and the intact City
  // extrusion. Each floor has a slab edge, underside, recessed room and rail.
  patch(0,1,SILL,ROOF,0,south ? ROOM : SHADE);
  for (let row=0; row<4; row++) {
    const lo=FLOORS[row], hi=FLOORS[row+1];
    patch(0,1,lo+.09,lo+.29,.42,SKY);
    k.quad(at(0,lo+.09,.42),at(1,lo+.09,.42),at(1,lo+.09,.03),at(0,lo+.09,.03),FRAME);
    k.quad(at(0,lo+.29,.42),at(1,lo+.29,.42),at(1,lo+.29,.02),at(0,lo+.29,.02),SKY);
    patch(0,1,hi-1.26,hi-.34,.025,SOFFIT);
    k.quad(at(0,hi-.34,.60),at(1,hi-.34,.60),at(1,hi-.34,.025),at(0,hi-.34,.025),SOFFIT);
    if(!south){
      // The frontal and winter oblique separate the interior balustrades, timber
      // columns and slab soffits from the dark, full-height outside mullions.
      const groups=Math.max(1,Math.round(f.len/6.3));
      for(let j=0;j<groups;j++){
        const l=j/groups,r=(j+1)/groups,w=r-l;
        const z=lerp(bottomA[1],bottomB[1],(l+r)/2);
        const amber=(row===0 && z<744)||(row===2 && z>757);
        const wall=amber?'litSurface:#9e8b68':row%2?'litSurface:#84979c':'litSurface:#74878c';
        patch(l,r,lo+.30,hi-.35,.054,wall);
        patch(l+.045*w,r-.12*w,lo+.61,lo+1.38,.19,amber?'litSurface:#b7a47c':'litSurface:#9da8a2');
        patch(l+.045*w,r-.12*w,lo+1.40,lo+1.465,.26,'paint:#555f60');
        patch(l+.21*w,l+.25*w,lo+.31,hi-.35,.125,'litSurface:#bbafa0');
        patch(l+.27*w,r-.16*w,hi-.80,hi-.69,.20,'litSurface:#d2c7ac');
        patch(l,r,hi-.60,hi-.35,.24,'litSurface:#a3aba6');
      }
    }
    if (southRoom) {
      patch(.29,.87,lo+.30,lo+1.67,.28,WOOD);
      k.quad(at(.29,lo+.30,.28),at(.29,lo+1.67,.28),at(.24,lo+1.78,.04),at(.24,lo+.30,.04),CAP);
      k.quad(at(.29,lo+1.67,.28),at(.87,lo+1.67,.28),at(.87,lo+1.78,.04),at(.24,lo+1.78,.04),SKY);
      // Rear columns and the far wall of the room remain visible above the
      // balustrade. The western facet sees the bright side of the same assembly.
      for(const u of [.16,.89]) patch(u,u+.013,lo+.30,hi-.34,.11,SKY);
      patch(0,1,lo+.89,lo+.93,.50,FRAME);
      for (let j=1; j<8; j++) patch(j/8-.002,j/8+.002,lo+.29,lo+.89,.49,CAP);
      for(const u of [.37,.71]) patch(u,u+.032,hi-.86,hi-.83,.07,WOOD);
    } else if (south) {
      patch(.08,.93,lo+.48,hi-1.23,.035,SKY);
      patch(.70,.78,lo+.30,hi-.34,.12,ROOM);
    }
    for (const y of [lo+.08,lo+.68,hi-1.52]) patch(0,1,y,y+.073,.82,FRAME);
  }
  patch(0,1,SILL+.09,ROOF-.16,.73,GLASS);
  if (south) {
    // The two inclined facets share one plumb glazing grid. Clip each vertical
    // at the leaning arris instead of fanning every mullion toward the corner.
    const uAt=(x: number,y: number) => {
      const v=(y-SILL)/(ROOF-SILL), a=lerp(bottomA[0],topA[0],v), b=lerp(bottomB[0],topB[0],v);
      return Math.max(0,Math.min(1,(x-a)/(b-a)));
    };
    for (let x=569.57; x<580.2; x+=1.54) {
      let lo=SILL, hi=ROOF;
      if (topA[0]!==bottomA[0]) hi=Math.min(hi,SILL+(ROOF-SILL)*(x-bottomA[0])/(topA[0]-bottomA[0]));
      if (topB[0]!==bottomB[0]) lo=Math.max(lo,SILL+(ROOF-SILL)*(x-bottomB[0])/(topB[0]-bottomB[0]));
      if (hi<=lo || x<Math.min(bottomA[0],topA[0]) || x>Math.max(bottomB[0],topB[0])) continue;
      k.quad(at(uAt(x-.041,lo),lo,.87),at(uAt(x+.041,lo),lo,.87),
        at(uAt(x+.041,hi),hi,.87),at(uAt(x-.041,hi),hi,.87),FRAME,f.n);
    }
  } else {
    for (let i=1; i<lights; i++) patch(i/lights-.042/f.len,i/lights+.042/f.len,SILL,ROOF,.87,FRAME);
  }
  for(const [l,r] of [[0,.08/f.len],[1-.08/f.len,1]]) {
    patch(l,r,SILL,ROOF,.89,FRAME);
    k.quad(at(l,SILL,.73),at(l,ROOF,.73),at(l,ROOF,.89),at(l,SILL,.89),FRAME);
  }
  patch(0,1,SILL,SILL+.09,.91,CAP);
  patch(0,1,ROOF-.16,ROOF,.91,CAP);
  k.quad(at(0,SILL,.91),at(1,SILL,.91),at(1,SILL,-.25),at(0,SILL,-.25),CLADDING);
  k.quad(at(0,ROOF,.91),at(1,ROOF,.91),at(1,ROOF,-.25),at(0,ROOF,-.25),CAP);
}

// Backing stations along the outer City rim. The glazing and its structural
// rails sit forward of this line. Huron runs towards increasing z to the south.
const huronStations: V2[] = [
  [570.50,720.87],[568.01,728.27],[567.48,734.66],[567.51,751.98],[567.56,777.60],[568.04,787.48]
];
function huronX(z:number) {
  const i=huronStations.findIndex((p,index)=>index>0 && z<=p[1]);
  const j=i<0?huronStations.length-1:i,a=huronStations[j-1],b=huronStations[j];
  return lerp(a[0],b[0],(z-a[1])/(b[1]-a[1]));
}
function huronStructure(k:Kit) {
  const edge=(z0:number,z1:number,offset=0)=>k.edge(huronX(z0)-offset,z0,huronX(z1)-offset,z1,[-1,0]);
  // Each photo-visible diagonal passes behind the outside glazing bars.
  // Split at the folded rim so its return follows the curtain around the turn.
  const diagonal=(za:number,ya:number,zb:number,yb:number)=>{
    const zs=[za,...huronStations.map(p=>p[1]).filter(z=>z>za && z<zb),zb];
    for(let i=1;i<zs.length;i++){
      const a=zs[i-1],b=zs[i],f=edge(a,b);
      const y0=lerp(ya,yb,(a-za)/(zb-za)),y1=lerp(ya,yb,(b-za)/(zb-za));
      const width=.108*Math.hypot(f.len,y1-y0)/f.len;
      const c=[k.at(f,0,y0-width,.635),k.at(f,f.len,y1-width,.635),
        k.at(f,f.len,y1+width,.635),k.at(f,0,y0+width,.635)];
      k.face(c,'paint:#555854',f.n);
      k.quad(c[0],c[1],k.at(f,f.len,y1-width,.39),k.at(f,0,y0-width,.39),'paint:#363e40');
      k.quad(c[3],c[2],k.at(f,f.len,y1+width,.39),k.at(f,0,y0+width,.39),'paint:#909692');
    }
  };
  diagonal(720.98,SILL+.22,728.27,ROOF-.18);
  diagonal(728.27,ROOF-.18,747.0,SILL+.22);
  diagonal(747.0,SILL+.22,787.30,ROOF-.18);
  // The north and south plinths flank a dark setback under the stack of floors.
  const ends=[720.96,728.27,734.66,751.98,771.02,777.60,787.40];
  for(let i=1;i<ends.length;i++){
    const a=ends[i-1],b=ends[i],f=edge(a,b),recess=a>=734.66 && b<=771.02;
    const depth=recess?-.27:.17,back=k.at(f,0,0,depth);
    const wall={...f,o:back};
    k.face(k.outline(0,.025,f.len,SILL-.04).map(pt=>k.at(wall,...pt,0)),recess?'paint:#3c4243':'litSurface:#625d58',f.n);
    k.quad(k.at(f,0,SILL-.013,depth),k.at(f,f.len,SILL-.013,depth),
      k.at(f,f.len,SILL-.013,.908),k.at(f,0,SILL-.013,.908),'paint:#5a5b58');
    if(!recess){
      const n=Math.ceil(f.len/1.22);
      for(let j=1;j<n;j++)k.boxF(wall,j*f.len/n,.09,.027,SILL-.21,.013,.030,FRAME);
    } else {
      for(let z=Math.ceil((a-734.66)/8)*8+734.66;z<b;z+=8)
        k.boxF(wall,z-a+.10,.05,.20,SILL-.10,.013,.26,'paint:#62655e');
    }
  }
  for(const z of [734.66,771.02]){
    const f=edge(z,z+.25);
    k.quad(k.at(f,0,.03,-.27),k.at(f,0,.03,.17),k.at(f,0,SILL-.014,.17),k.at(f,0,SILL-.014,-.27),CLADDING);
  }
  // Public-side retaining wall rises and steps down around the opening.
  const curb=(z0:number,z1:number,y0:number,y1:number,d:number)=>{
    const f=edge(z0,z1,d),w=.28;
    const p=(t:number,y:number,off:number)=>k.at(f,t,y,off);
    const finish='concrete:#a89e8f';
    for(const off of [0,w])k.quad(p(0,.045,off),p(f.len,.045,off),p(f.len,y1,off),p(0,y0,off),finish);
    k.quad(p(0,y0,0),p(f.len,y1,0),p(f.len,y1,w),p(0,y0,w),'concrete:#c4bbae');
    for(const [t,y] of [[0,y0],[f.len,y1]])k.quad(p(t,.045,0),p(t,.045,w),p(t,y,w),p(t,y,0),finish);
  };
  curb(734.8,746.20,1.39,1.50,2.65);curb(746.25,759.10,1.80,1.80,2.59);
  curb(759.16,770.85,1.38,1.05,2.46);
}
function entrance(k: Kit) {
  const f=k.edge(569.40,790.39,580.18,792.44,[0,1]);
  const pane=(x: number,y: number,w: number,h: number,d: number,mat: string) =>
    k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
  pane(0,.10,f.len,SILL-.10,.09,SHADE);
  pane(0,3.18,f.len,.78,.14,SOFFIT);
  // Two revolving vestibules between the side entrance leaves. Each drum has
  // a partial glazed arc, bronze head, open mouth and recessed door wings.
  function revolving(center: number) {
    const radius=.99;
    const p=(a: number,y: number,d=0)=>k.at(f,center+radius*Math.cos(a),y,.16+(.50+d)*Math.sin(a));
    for (let i=0; i<12; i++) {
      const a=i*Math.PI/12, b=(i+1)*Math.PI/12;
      k.quad(p(a,2.81),p(b,2.81),p(b,3.14),p(a,3.14),CAP,f.n);
      k.face([k.at(f,center,2.81,.16),p(b,2.81),p(a,2.81)],SOFFIT);
      if (i<3 || i>=9) k.quad(p(a,.13),p(b,.13),p(b,2.79),p(a,2.79),GLASS,f.n);
    }
    pane(center-.91,.14,1.82,2.62,.12,SOFFIT);
    for (const dx of [-.69,.69]) {
      k.quad(k.at(f,center,.15,.46),k.at(f,center+dx,.15,.19),
        k.at(f,center+dx,2.77,.19),k.at(f,center,2.77,.46),GLASS,f.n);
      k.boxF(f,center+dx-.028,.14,.056,2.66,.20,.25,CAP);
      k.quad(k.at(f,center,1.13,.49),k.at(f,center+dx,1.13,.26),
        k.at(f,center+dx,1.18,.26),k.at(f,center,1.18,.49),CAP,f.n);
    }
    k.boxF(f,center-.035,.14,.07,2.67,.46,.54,CAP);
  }
  revolving(f.len*.43);
  revolving(f.len*.69);
  for (const center of [f.len*.17,f.len*.89]) {
    pane(center-.52,.15,1.04,2.64,.13,ROOM);
    pane(center-.56,.14,1.12,2.73,.17,GLASS);
    for (const dx of [-.58,.54]) k.boxF(f,center+dx,.13,.045,2.78,.19,.25,CAP);
    pane(center-.58,2.87,1.16,.055,.26,CAP);
    pane(center+.32,1.03,.04,.39,.27,CAP);
    pane(center-.43,1.04,.88,.054,.23,CAP);
  }
  for (let i=0; i<=8; i++) k.boxF(f,i*(f.len-.06)/8,3.15,.06,2.02,.12,.21,CAP);
  for (const y of [3.16,4.16,5.16]) pane(0,y,f.len,.075,.25,CAP);
  k.boxF(f,0,5.24,f.len,.10,.14,.42,CLADDING);
}

export function buildRobartsCommon(k: Kit) {
  // The tall arris on the south glass leans toward Huron at its foot. The long
  // curtain and the adjoining two south planes meet on shared physical lines.
  const corner: V2=[568.04,787.48], foldFoot: V2=[569.65,790.30];
  const foldHead: V2=[571.86,790.57], right: V2=[580.38,792.88];
  const streetCorner: V2=[-.93,.49], fold: V2=[-.49,.90], jamb: V2=[-.05,1];
  curtain(k,corner,foldFoot,corner,foldHead,[-.64,.77],streetCorner,fold,3,true);
  curtain(k,foldFoot,right,foldHead,right,[-.24,.97],fold,jamb,5,true,true);
  const shoulder: V2=[567.56,777.60], end: V2=[567.51,751.98];
  curtain(k,corner,shoulder,corner,shoulder,[-1,.04],streetCorner,[-1,.02],6,false);
  curtain(k,shoulder,end,shoulder,end,[-1,0],[-1,.02],[-1,0],16,false);
  for(let i=0;i<3;i++){
    const a=huronStations[i],b=huronStations[i+1];
    curtain(k,a,b,a,b,[-1,0],[-1,0],[-1,0],Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.58)),false);
  }
  huronStructure(k);
  entrance(k);
  // The opaque panelled service end turns back toward the concrete tower.
  const f=k.edge(...right,586.31,789.38,[.53,.85]);
  k.quad(k.at(f,0,.10,-.04),k.at(f,f.len,.10,-.04),k.at(f,f.len,ROOF,-.04),k.at(f,0,ROOF,-.04),CLADDING,f.n);
  const cols=4, pitch=f.len/cols;
  for (let i=0; i<cols; i++) {
    const top=lerp(23.10,20.94,(i+.5)/cols);
    for (let y=.10; y<top; y+=2.72) {
      const h=Math.min(2.72,top-y)-.026;
      if(h>0) k.boxF(f,i*pitch+.014,y,pitch-.028,h,0,.065,CLADDING);
    }
  }
  // Kit batches by material key. Give just this model's finished glass batch
  // alpha blending and retain the environment map supplied by the current
  // renderer. A single front-facing pass covers every Common pane and door.
  const finish=k.finish.bind(k);
  k.finish=()=>{
    const group=finish(), pane=group.getObjectByName(GLASS);
    if (pane instanceof Mesh && pane.material instanceof MeshStandardMaterial) {
      const skin=pane.material.clone();
      skin.transparent=true;
      skin.opacity=.31;
      skin.depthWrite=false;
      skin.side=FrontSide;
      skin.metalness=.12;
      skin.roughness=.16;
      skin.envMapIntensity=.82;
      pane.material=skin;
      pane.castShadow=false;
    }
    return group;
  };
}
