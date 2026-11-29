import { pointInRing } from '../world/types';
import type { V2 } from './kit/kit';

export const eastLandingHeight = 1.92;
export const eastStairRun = 6.29;
export const eastRim: [V2, V2] = [[674.565,1018.72],[674.28,961.68]];
export const eastLanding: V2[] = [[662.96,1018.72],eastRim[0],eastRim[1],
  [655.46,961.68],[655.49,970.20],[662.72,970.20]];
export const westRim: [V2,V2] = [[584.30,972.7],[584.40,1021.2]];
export const westDeck = {inner:-13.10, outer:.05, top:1.85, underside:.47};

// Eleven mapped steps. The two deep treads and the top landing follow the photographed profile.
const widths=[.33,.33,1.24,.33,.33,.33,1.69,.33,.33,.33,.72];
const scale=eastStairRun/widths.reduce((sum,w)=>sum+w,0);
const toeHeight=.025;
let edge=0;
export const eastTreads=widths.map((width,index)=>{
  const inner=edge;
  edge+=width*scale;
  const remaining=widths.length-index-1;
  return {inner,outer:edge,y:toeHeight+(eastLandingHeight-toeHeight)*remaining/widths.length};
});

function rimAxes([a,b]:[V2,V2],outward:1|-1) {
  const dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
  const ux=dx/len, uz=dz/len, sign=uz*outward>0 ? 1 : -1;
  return {x:a[0],z:a[1],ux,uz,nx:sign*uz,nz:-sign*ux,len};
}
const east=rimAxes(eastRim,1), west=rimAxes(westRim,-1);
const landingRing=eastLanding.flat();

export function sidneySmithWalkingHeight(x:number,z:number):number|undefined {
  if (z<961 || z>1022 || x<584 || x>682) return;
  if (pointInRing(landingRing,x,z)) return eastLandingHeight;
  for (const f of [east,west]) {
    const dx=x-f.x, dz=z-f.z, along=dx*f.ux+dz*f.uz;
    if (along<0 || along>f.len) continue;
    const depth=dx*f.nx+dz*f.nz;
    if (f===west) {
      if (depth>=westDeck.inner && depth<=westDeck.outer) return westDeck.top;
    } else if (depth>=0 && depth<=eastStairRun) {
      return eastTreads.find(tread=>depth<=tread.outer+1e-8)?.y;
    }
  }
}
