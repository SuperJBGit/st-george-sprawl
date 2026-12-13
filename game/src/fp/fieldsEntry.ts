import type {MassingPart} from './massing';
import type {SegmentGrid} from '../world/SegmentGrid';

export const entryWest=597.63,entryEast=602.68,doorZ=1410.54;
export const stairTop=[602.70,1382.16] as const;
export const stairDX=-.84,stairDZ=-.543,stairRun=4.16,landingY=1.34;
export function fieldsWalkHeight(x:number,z:number){
  const dx=x-stairTop[0],dz=z-stairTop[1];
  const along=dx*stairDX+dz*stairDZ,across=-dx*stairDZ+dz*stairDX;
  if(along>=0 && along<=stairRun && Math.abs(across)<.97)return landingY*(1-along/stairRun);
  if(x>=601.46 && x<=613.5 && z>=1381.96 && z<=1386.30)return landingY;
  return undefined;
}
export function fieldsDetailPart(p:MassingPart){
  const r=p.r[0];
  // City 972 and 975 cap the photographed glass turns. City 973 fills the canopy down to street grade.
  return !p.n && ((p.h===17.14 && r.length===6 && r[0]===593.29 && r[1]===1412.08) ||
    (p.h===10.88 && r.length===8 && r[0]===596.56 && r[1]===1417.25) ||
    (p.h===15.45 && r.length===8 && r[0]===618.04 && r[1]===1412.44));
}
export function addFieldsWalls(g:SegmentGrid,p:MassingPart){
  if(fieldsDetailPart(p))return true;
  if(p.n!=='Fields Institute for Research in Math Science')return false;
  if(p.h!==16.71)return true;
  const r=p.r[0];
  for(let i=0;i<r.length;i+=2){
    const j=(i+2)%r.length,ax=r[i],az=r[i+1],bx=r[j],bz=r[j+1];
    if(az<1411.7 || bz<1411.7 || Math.max(ax,bx)<=entryWest || Math.min(ax,bx)>=entryEast)g.add(ax,az,bx,bz);
    else if(ax!==bx){
      const zAt=(x:number)=>az+(bz-az)*(x-ax)/(bx-ax);
      if(ax>entryEast)g.add(ax,az,entryEast,zAt(entryEast));
      if(bx<entryWest)g.add(entryWest,zAt(entryWest),bx,bz);
    }
  }
  g.addPolyline([entryWest,1412.1,entryWest,doorZ,entryEast,doorZ,entryEast,1411.88],false);
  for(const x of [599.85,600.25])g.add(x,1414.78,x,1415.10);
  return true;
}
