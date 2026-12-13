import { ShapeUtils, Vector2 } from 'three';
import type { MassingPart } from './massing';

// Inner corners of World 2388. City 793 preserves the perimeter but roofs over this quadrangle.
export const hartHouseQuad = [962.8,913.3,962.9,934.3,1022.3,934.3,1022.2,913.3];

export function isHartQuadPart(part: MassingPart) {
  return part.n === 'Hart House' && part.h === 10.56 &&
    part.r[0][0] === 945.38 && part.r[0][1] === 921.57;
}

export function openHartQuad(part: MassingPart): MassingPart {
  // The three west gables rise from a lower inner eave. Their authored pitched
  // strip covers the extra 3.1 m between this roof boundary and the court wall.
  const roofOpening = [...hartHouseQuad];
  roofOpening[0] -= 3.10;
  roofOpening[2] -= 3.10;
  const rings = [part.r[0], roofOpening];
  const points = rings.map(ring => {
    const vertices: Vector2[] = [];
    for (let i = 0; i < ring.length; i += 2) vertices.push(new Vector2(ring[i], ring[i + 1]));
    return vertices;
  });
  const triangles = ShapeUtils.triangulateShape(points[0], [points[1]]);
  const vertices = points.flat();
  return {...part, r:rings, t:triangles.flatMap(tri => tri.flatMap(i => [vertices[i].x, vertices[i].y]))};
}

// Same local axes and tread dimensions as the three public Circle flights.
function station(x:number,z:number,ax:number,az:number,bx:number,bz:number) {
  const length=Math.hypot(bx-ax,bz-az), ux=(bx-ax)/length, uz=(bz-az)/length;
  return [(x-ax)*ux+(z-az)*uz, -(x-ax)*uz+(z-az)*ux];
}

export function hartCircleWalkingHeight(x:number,z:number):number|undefined {
  if(x<962 || x>1051 || z<947 || z>961)return;
  const [t,d]=station(x,z,1022.35,954.80,1049.65,954.67);
  if(t>=.025 && t<=27.27 && d>=-6.65 && d<=-.028)return .846;
  if(t>=11.24 && t<=15.56 && d>=-.028 && d<=1.725)
    return .025+.82*Math.max(1,5-Math.floor(Math.max(0,d-.025)/.34))/5;
  const [u,v]=station(x,z,969.96,955.64,974.23,955.61);
  if(u>=0 && u<=4.27 && v>=-1.50 && v<=-.055)return .035+1.49*(10-Math.min(9,Math.floor(u/.427)))/10;
  const [a,b]=station(x,z,963.07,956.08,969.98,955.96);
  if(a>=.43 && a<=6.48 && b>=.69 && b<=3.755)
    return .025+1.49*Math.max(1,9-Math.floor(Math.max(0,b-.715)/(3.04/9)))/9;
}
