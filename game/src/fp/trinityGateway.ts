import type { MassingPart } from './massing';
import type { SegmentGrid } from '../world/SegmentGrid';
import type { Kit } from './kit/kit';
import { clippedWallQuads } from './wilsonPassage';

// The authored Henderson jambs locate the court mouth. City rings locate the
// opposite wall. The level floor and vaulted passage depth are game estimates.
const west=967.18, east=981.19, centre=724.895, half=1.17, soffit=3.55;
export function isTrinityGatewayPart(p:MassingPart) {
  return p.n==='Trinity College' && [16.02,12.16,16.48,10.70].includes(p.h);
}
function opening(ax:number,az:number,bx:number,bz:number) {
  let lo=0,hi=1;
  for(const [a,b,min,max] of [[ax,bx,west-.35,east+.35],[az,bz,centre-half,centre+half]]){
    if(Math.abs(b-a)<1e-8){if(a<min || a>max)return;continue;}
    const t=(min-a)/(b-a),u=(max-a)/(b-a);
    lo=Math.max(lo,Math.min(t,u)); hi=Math.min(hi,Math.max(t,u));
  }
  if(hi-lo>1e-7)return [lo,hi];
}
export function trinityGatewayWall(ax:number,az:number,bx:number,bz:number,u0:number,u1:number,h:number,v1:number){
  const cut=opening(ax,az,bx,bz);
  return cut && clippedWallQuads(ax,az,bx,bz,u0,u1,h,v1,cut,soffit);
}
export function addTrinityWalls(grid:SegmentGrid,p:MassingPart){
  for(const ring of p.r)for(let i=0;i<ring.length;i+=2){
    const j=(i+2)%ring.length,ax=ring[i],az=ring[i+1],dx=ring[j]-ax,dz=ring[j+1]-az;
    const cut=opening(ax,az,ax+dx,az+dz);
    const span=(a:number,b:number)=>grid.add(ax+dx*a,az+dz*a,ax+dx*b,az+dz*b);
    if(!cut)span(0,1);
    else {if(cut[0]>0)span(0,cut[0]);if(cut[1]<1)span(cut[1],1);}
  }
  if(p.h===16.48)for(const z of [centre-half,centre+half])grid.add(west,z,east,z);
}
export function drawTrinityPassage(k:Kit){
  const f=k.edge(west,centre,east,centre,[0,1]);
  k.boxF(f,0,.015,f.len,.025,-half,half,'concrete:#817b72');
  k.boxF(f,0,soffit,f.len,.12,-half,half,'ashlar:#877a6a');
  for(const sign of [-1,1]){
    const z=centre+sign*half,wall=k.edge(west,z,east,z,[0,-sign]);
    k.quad(k.at(wall,0,.04),k.at(wall,wall.len,.04),k.at(wall,wall.len,soffit),k.at(wall,0,soffit),'ashlar:#978979',wall.n);
    // Grille leaves folded against the reveals in the playable open state.
    for(let i=0;i<7;i++)k.boxF(wall,.05+i*.16,.13,.026,2.95,.013,.039,'iron');
    for(const y of [.69,1.64,2.80])k.boxF(wall,.04,y,1.02,.045,.041,.062,'iron');
  }
}
