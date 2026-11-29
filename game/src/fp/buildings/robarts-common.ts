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
