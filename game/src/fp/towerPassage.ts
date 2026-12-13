import type { SegmentGrid } from '../world/SegmentGrid';
import type { MassingPart } from './massing';

// Soldiers' Tower model: centre X 925.10 + 5.94, 1.95 m clear each
// side up to the 2.91 m spring. Follow the skew rear face and keep the
// solid flanks, projecting buttresses and both reveals for camera and actors.
export function towerPassage(g:SegmentGrid,p:MassingPart) {
  if(p.n!=="Soldiers' Tower" || p.h!==30.93)return false;
  const r=p.r[0];
  if(r.length!==14 || r[2]!==927.02 || r[4]!==934.59)return false;
  const centre=931.04, slope=(r[5]-r[3])/(r[4]-r[2]);
  const rear=r[3]+(centre-r[2])*slope;
  for(const sign of [-1,1]){
    const x=centre+sign*1.95,z=rear+sign*1.95*slope;
    const edge=sign<0?926.5:935.7;
    // Low memorial plinths project 370 mm into the lining at wheel height.
    const lip=x-sign*.37;
    g.addPolyline([x,z,x,z+.26,lip,z+.26,lip,950.14,x,950.14,x,950.4],false);
    g.add(x,950.4,edge,950.4);
    const i=sign<0?2:4;
    g.add(x,z,r[i],r[i+1]);
    const j=sign<0?0:r.length-2;
    g.add(edge,950.4,r[j],r[j+1]);
    // Lower ashlar projections on either side of the clear span.
    for(const north of [false,true]){
      const mid=centre+sign*((sign<0)!==north?3.75:3.9);
      const face=north?rear+slope*(mid-centre):950.4;
      const tip=face+(north?-1:1)*1.63;
      g.addPolyline([mid-.89,face,mid-.89,tip,mid+.89,tip,mid+.89,face],true);
    }
  }
  g.addPolyline(r.slice(0,4),false);
  g.addPolyline(r.slice(4),false);
  return true;
}
