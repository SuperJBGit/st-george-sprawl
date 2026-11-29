import type { MassingPart } from './massing';
import { SegmentGrid } from '../world/SegmentGrid';

// (x,z), metres. City west/east portal centres and the photo-scaled intrados.
export const wilsonPassage = { westX:717.34, westZ:1003.44, length:12.60, drift:-.14,
  halfWidth:1.72, spring:3.21, crown:3.96, floor:.46 };

// Full baked ring, in original vertex order, keyed by roof elevation.
// A later survey edits even a single corner and the cut no longer applies.
const sourceRings = new Map<number,number[]>([
  [8.10,[717.63,997.79,717.2,958.39,717.2,957.59,733.64,957.44,733.63,956.4,
    733.63,956.4,733.64,957,738.81,957,739.1,967.32,739.13,967.61,729.6,967.79,
    729.62,969.56,729.27,969.56,729.58,997.47,729.7,1009.14,730.01,1036.98,
    782.13,1036.5,782.26,1048.42,758.88,1048.64,718.19,1048.01,717.76,1009.13]],
  [11.30,[718.79,997.8,718.83,959.35,738.48,959.11,738.67,967.66,727.86,968,
    728.13,997.54,729.58,997.47,729.7,1009.14,727.85,1009.18,728.3,1038.72,
    781.04,1038.57,781.14,1047.3,719.46,1047.75,719.23,1009.26,717.76,1009.13,717.63,997.79]],
  [19.10,[725.46,1001.24,725.54,1005.36,721.56,1005.4,721.54,1001.36]]
]);
export function isWilsonPassagePart(p:MassingPart) {
  if(p.n!=='Sir Daniel Wilson Residence' || p.r.length!==1)return false;
  const ring=sourceRings.get(p.h);
  return !!ring && ring.length===p.r[0].length && ring.every((v,i)=>v===p.r[0][i]);
}

// Intersect an edge with the short clearance strip. Wall offsets must be
// applied before this test for rendering, but collision uses the survey rings.
function interval(ax:number,az:number,bx:number,bz:number) {
  const p=wilsonPassage, slope=p.drift/p.length;
  const side=(x:number,z:number)=>z-p.westZ-(x-p.westX)*slope;
  let a=0,b=1;
  for(const [u,v,min,max] of [[ax,bx,716.86,730.45],[side(ax,az),side(bx,bz),-1.80,1.80]]){
    if(Math.abs(v-u)<1e-9){if(u<min || u>max)return null;continue;}
    const s=(min-u)/(v-u),t=(max-u)/(v-u);
    a=Math.max(a,Math.min(s,t)); b=Math.min(b,Math.max(s,t));
  }
  return b-a>1e-7?[a,b]:null;
}

// Preserve the source wall above the vault and both lengths beside the mouth.
// Positions, UVs and vertex tint height still interpolate on the original edge.
export function wilsonWallQuads(ax:number,az:number,bx:number,bz:number,
  u0:number,u1:number,height:number,v1:number):number[][]|undefined {
  const cut=interval(ax,az,bx,bz);
  if(!cut)return;
  return clippedWallQuads(ax,az,bx,bz,u0,u1,height,v1,cut,4.02);
}

export function clippedWallQuads(ax:number,az:number,bx:number,bz:number,
  u0:number,u1:number,height:number,v1:number,cut:number[],lintel:number) {
  const vert=(t:number,y:number)=>[ax+t*(bx-ax),y,az+t*(bz-az),u0+t*(u1-u0),v1*y/height];
  const quads:number[][]=[];
  for(const [lo,hi,bottom] of [[0,cut[0],0],[cut[0],cut[1],lintel],[cut[1],1,0]]){
    if(hi-lo<1e-7)continue;
    quads.push(vert(lo,bottom),vert(hi,height),vert(hi,bottom),
      vert(lo,bottom),vert(lo,height),vert(hi,height));
  }
  return quads;
}

/** Add only the solid intervals of one of the three Wilson collision rings. */
export function addWilsonPassageWalls(g:SegmentGrid,p:MassingPart) {
  for(const r of p.r)for(let i=0;i<r.length;i+=2){
    const j=(i+2)%r.length,ax=r[i],az=r[i+1],bx=r[j],bz=r[j+1];
    const cut=interval(ax,az,bx,bz);
    const span=(a:number,b:number)=>g.add(ax+(bx-ax)*a,az+(bz-az)*a,ax+(bx-ax)*b,az+(bz-az)*b);
    if(!cut)span(0,1);
    else {if(cut[0]>0)span(0,cut[0]);if(cut[1]<1)span(cut[1],1);}
  }
  if(p.h===19.10){
    const {westX,westZ,length,drift,halfWidth}=wilsonPassage;
    for(const side of [-halfWidth,halfWidth])g.add(westX,westZ+side,westX+length,westZ+drift+side);
  }
}

// Pedestrians use the open intervals above. Cars still meet the original
// three City rings at both entrances. All other car collision uses the
// ordinary shared grid, including the unchanged portions of these rings.
export function makeWilsonCarBarrier(parts:MassingPart[]) {
  const grid=new SegmentGrid(8);
  for(const p of parts)if(isWilsonPassagePart(p))grid.addPolyline(p.r[0],true);
  grid.finalize();
  return (x:number,z:number) => x>=711 && x<=736 && z>=996 && z<=1011 ? grid : null;
}

export function wilsonWalkingHeight(x:number,z:number) {
  const p=wilsonPassage;
  const s=x-p.westX,t=z-p.westZ-s*p.drift/p.length;
  if(s< -2.24 || s>p.length+3.2 || Math.abs(t)>(s<0?2.24:p.halfWidth))return;
  if(s<0)return .04+.14*Math.min(3,1+Math.floor((s+2.24)/.747));
  if(s<=p.length)return p.floor;
  return p.floor-(p.floor-.035)*(s-p.length)/3.2;
}
