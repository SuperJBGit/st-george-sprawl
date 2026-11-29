import * as THREE from 'three';
import type { SegmentGrid } from '../world/SegmentGrid';

type Point = [number, number];
type Vertex = [number, number, number];
type Station = readonly [x: number, y: number, z: number];

export interface ParkingRamp {
  readonly id: string;
  /** World-metre floor centreline, from the open mouth to the closed portal. */
  readonly axis: readonly Station[];
  readonly width: number;
  /** Exact transverse street deck breakpoints, measured left to right looking downhill.
   * Include fractions 0 and 1. Heights are absolute world Y; they taper to the next station. */
  readonly mouthProfile?: readonly (readonly [fractionFromLeft: number, y: number])[];
  readonly wallThickness?: number;
  readonly surfaceY?: number;
  readonly parapetHeight?: number;
  readonly doorHeight?: number;
  readonly longitudinalSeam?: boolean;
  /** Posted clearance above the portal sill, in metres. */
  readonly clearanceBarM?: number;
}

interface Row {
  floor: Vertex[];
  outerLeft: Vertex;
  outerRight: Vertex;
}
interface FloorTriangle {
  a: Vertex;
  b: Vertex;
  c: Vertex;
  det: number;
}
interface Layout {
  rows: Row[];
  footprints: Point[][];
  floor: FloorTriangle[];
  bounds: [number, number, number, number];
  doorHeight: number;
}

// Definitions describe static sites. Rendering, masks, collision and the height query
// all use these same mitered section edges, including the seam at the sill.
const cache = new WeakMap<ParkingRamp, Layout>();
const xz = ([x,,z]: Vertex): Point => [x,z];
const atHeight = ([x,,z]: Vertex, y: number): Vertex => [x,y,z];
const mix = (a: Vertex,b: Vertex,t: number): Vertex =>
  [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];

function layout(ramp: ParkingRamp): Layout {
  const existing = cache.get(ramp);
  if (existing) return existing;
  const {axis,width} = ramp;
  const thickness = ramp.wallThickness ?? .24, surface = ramp.surfaceY ?? .08;
  const parapet = ramp.parapetHeight ?? .28, doorHeight = ramp.doorHeight ?? ramp.clearanceBarM ?? 2.35;
  const invalid = (reason: string): never => { throw new Error('Parking ramp '+ramp.id+' — '+reason); };
  if (axis.length < 2 || !axis.every(s=>s.length===3 && s.every(Number.isFinite))) invalid('expected at least two finite XYZ stations');
  if (![width,thickness,surface,parapet,doorHeight].every(Number.isFinite) ||
      width<=0 || thickness<=0 || parapet<0 || doorHeight<=0) invalid('invalid ramp dimensions');
  if(ramp.clearanceBarM!==undefined && (!Number.isFinite(ramp.clearanceBarM) ||
    ramp.clearanceBarM<=0 || ramp.clearanceBarM>doorHeight)) invalid('clearance exceeds the shutter opening or is not positive');
  const profile = ramp.mouthProfile ?? [[0,axis[0][1]],[1,axis[0][1]]];
  if (profile.length<2 || profile[0][0]!==0 || profile[profile.length-1][0]!==1 ||
      !profile.every(([t,y],i)=>Number.isFinite(t) && Number.isFinite(y) && (!i || t>profile[i-1][0]))) {
    invalid('mouth profile must increase from 0 to 1 with finite heights');
  }
  const normals: Point[] = [];
  for (let i=1;i<axis.length;i++) {
    const dx=axis[i][0]-axis[i-1][0], dz=axis[i][2]-axis[i-1][2], length=Math.hypot(dx,dz);
    if (length<.001) invalid('coincident stations');
    normals.push([dz/length,-dx/length]);
  }
  const rows = axis.map(([x,y,z],i): Row => {
    const prev=normals[Math.max(0,i-1)], next=normals[Math.min(i,normals.length-1)];
    const denom=1+prev[0]*next[0]+prev[1]*next[1];
    if (denom<.001) invalid('axis reverses at station '+i);
    const mx=(prev[0]+next[0])/denom, mz=(prev[1]+next[1])/denom;
    const offset=(d: number,h: number): Vertex => [x+mx*d,h,z+mz*d];
    const floor=profile.map(([t,h])=>offset((.5-t)*width,i===0 ? h : y));
    const edge=width/2+thickness, top=surface+parapet;
    return {floor,outerLeft:offset(edge,Math.max(top,floor[0][1]+parapet)),
      outerRight:offset(-edge,Math.max(top,floor[floor.length-1][1]+parapet))};
  });
  // Split the final road surface into a short concrete sill and asphalt. The sill
  // continues the actual grade; there is no raised overlay in the driving surface.
  const end=rows[rows.length-1], previous=rows[rows.length-2];
  const last=axis[axis.length-1], penultimate=axis[axis.length-2];
  const length=Math.hypot(last[0]-penultimate[0],last[2]-penultimate[2]);
  const t=1-Math.min(.20/length,.25);
  const sill: Row={floor:previous.floor.map((v,i)=>mix(v,end.floor[i],t)),
    outerLeft:mix(previous.outerLeft,end.outerLeft,t),outerRight:mix(previous.outerRight,end.outerRight,t)};
  rows.splice(rows.length-1,0,sill);
  const footprints: Point[][]=[], floor: FloorTriangle[]=[];
  const bounds: Layout['bounds']=[Infinity,Infinity,-Infinity,-Infinity];
  const triangle=(a: Vertex,b: Vertex,c: Vertex)=>{
    const det=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
    if (det<=1e-10) invalid('section folds at a bend; lengthen the adjoining axes or narrow the ramp');
    floor.push({a,b,c,det});
  };
  for(let i=1;i<rows.length;i++) {
    const a=rows[i-1], b=rows[i];
    const footprint=[xz(a.outerLeft),xz(a.outerRight),xz(b.outerRight),xz(b.outerLeft)];
    for(let k=0;k<4;k++) {
      const [x,z]=footprint[k], q=footprint[(k+1)%4], r=footprint[(k+2)%4];
      if ((q[1]-z)*(r[0]-x)-(q[0]-x)*(r[1]-z)<=1e-10) invalid('outer retaining wall folds at a bend');
      bounds[0]=Math.min(bounds[0],x); bounds[1]=Math.min(bounds[1],z);
      bounds[2]=Math.max(bounds[2],x); bounds[3]=Math.max(bounds[3],z);
    }
    footprints.push(footprint);
    for(let j=1;j<a.floor.length;j++) {
      triangle(a.floor[j-1],a.floor[j],b.floor[j]);
      triangle(a.floor[j-1],b.floor[j],b.floor[j-1]);
    }
  }
  const result={rows,footprints,floor,bounds,doorHeight};
  cache.set(ramp,result);
  return result;
}

/** Non-overlapping, open X/Z rings around the outer wall faces, clockwise in X/Z.
 * Straight runs are rectangular; bends share a miter. Each section includes the floor. */
export function parkingFootprints(ramps: readonly ParkingRamp[]): Point[][] {
  return ramps.flatMap(ramp=>layout(ramp).footprints.map(poly=>poly.map(([x,z]): Point=>[x,z])));
}

export function parkingHeightAt(ramps: readonly ParkingRamp[],x: number,z: number,base: number): number {
  for(const ramp of ramps) {
    const {bounds,floor}=layout(ramp);
    if(x<bounds[0] || z<bounds[1] || x>bounds[2] || z>bounds[3]) continue;
    for(const {a,b,c,det} of floor) {
      const dx=x-a[0], dz=z-a[2];
      const u=(dz*(c[0]-a[0])-dx*(c[2]-a[2]))/det;
      const v=(dx*(b[2]-a[2])-dz*(b[0]-a[0]))/det;
      if(u>=-1e-9 && v>=-1e-9 && u+v<=1+1e-9) return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
    }
  }
  return base;
}

/** Add before the caller finalizes the shared grid. The street mouth stays open. */
export function addParkingWalls(grid: SegmentGrid,ramps: readonly ParkingRamp[]) {
  const line=(a: Vertex,b: Vertex)=>grid.add(a[0],a[2],b[0],b[2]);
  for(const ramp of ramps) {
    const {rows}=layout(ramp), right=rows[0].floor.length-1;
    for(let i=1;i<rows.length;i++) {
      const a=rows[i-1], b=rows[i];
      line(a.floor[0],b.floor[0]); line(a.outerLeft,b.outerLeft);
      line(a.floor[right],b.floor[right]); line(a.outerRight,b.outerRight);
    }
    for(const r of [rows[0],rows[rows.length-1]]) {
      line(r.outerLeft,r.floor[0]); line(r.floor[right],r.outerRight);
    }
    const portal=rows[rows.length-1];
    line(portal.floor[0],portal.floor[right]);
  }
}

// One texel spans 5 mm. Grayscale data modulates the surface tint and supplies
// shallow relief; the two mixes have independent seeds and aggregate sizes.
const grainTileMetres=.64;
function rampSurface(concrete: boolean) {
  const size=128, pixels=new Uint8Array(size*size*4);
  let state=concrete ? 0x54b19f : 0xa5d071;
  const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296;};
  const values=Uint8Array.from({length:size*size},()=>concrete ? 207+random()*32 : 162+random()*75);
  const nibs=concrete ? 710 : 410;
  for(let i=0;i<nibs;i++) {
    const x=Math.floor(random()*size), y=Math.floor(random()*size);
    const value=concrete ? 138+random()*51 : 204+random()*49;
    values[y*size+x]=value;
    if(concrete) {
      values[y*size+(x+1)%size]=value+14;
      values[((y+1)%size)*size+x]=value+28;
    }
  }
  for(let i=0;i<values.length;i++) {
    pixels.fill(values[i],4*i,4*i+3);
    pixels[4*i+3]=255;
  }
  const grain=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
  grain.name=concrete ? 'Ramp concrete aggregate' : 'Ramp asphalt grain';
  grain.wrapS=grain.wrapT=THREE.RepeatWrapping;
  grain.repeat.setScalar(1/grainTileMetres);
  grain.generateMipmaps=true;
  grain.minFilter=THREE.LinearMipmapLinearFilter;
  grain.magFilter=THREE.LinearFilter;
  grain.needsUpdate=true;
  return new THREE.MeshStandardMaterial({color:concrete ? 0xb5afa2 : 0x505155,map:grain,
    bumpMap:grain,bumpScale:concrete ? .0025 : .0011,roughness:.95,side:THREE.DoubleSide});
}

function wallUVs(geometry: THREE.BufferGeometry) {
  const pos=geometry.getAttribute('position'), normal=geometry.getAttribute('normal');
  const uv=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i), z=pos.getZ(i);
    if(Math.abs(normal.getY(i))>.7) {
      uv[2*i]=x; uv[2*i+1]=z;
    } else {
      const nx=normal.getX(i), nz=normal.getZ(i), horizontal=Math.hypot(nx,nz)||1;
      uv[2*i]=(x*nz-z*nx)/horizontal;
      uv[2*i+1]=pos.getY(i);
    }
  }
  return new THREE.BufferAttribute(uv,2);
}

export function buildParkingRamps(ramps: readonly ParkingRamp[]): THREE.Group {
  const group=new THREE.Group();
  group.name='Parking ramps';
  const material=(color: number)=>new THREE.MeshStandardMaterial({color,roughness:.90,side:THREE.DoubleSide});
  const asphalt=rampSurface(false), concrete=rampSurface(true), steel=material(0x56616a);
  const seamed=asphalt.clone();
  // A 22 mm dark joint in the road finish. Filter its edge as it recedes.
  seamed.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      float seamDistance = abs(vMapUv.x * ${grainTileMetres});
      float seamPixel = max(fwidth(seamDistance), 0.001);
      float seam = 1.0 - smoothstep(0.011 - seamPixel, 0.011 + seamPixel, seamDistance);
      diffuseColor.rgb *= 1.0 - 0.44 * seam;`);
  };
  for(const ramp of ramps) {
    const {rows,floor,doorHeight}=layout(ramp), right=rows[0].floor.length-1;
    const site=new THREE.Group(); site.name=ramp.id; group.add(site);
    const road: number[]=[], roadUV: number[]=[], walls: number[]=[], shutter: number[]=[];
    const floorUV=new Map<Vertex,Point>();
    let distance=0;
    let lastCentre: Vertex | undefined;
    for(const row of rows) {
      const left=row.floor[0], centre=mix(left,row.floor[right],.5);
      if(lastCentre) distance+=Math.hypot(centre[0]-lastCentre[0],centre[2]-lastCentre[2]);
      for(const v of row.floor) floorUV.set(v,[Math.hypot(v[0]-left[0],v[2]-left[2])-
        Math.hypot(centre[0]-left[0],centre[2]-left[2]),distance]);
      lastCentre=centre;
    }
    const quad=(out: number[],a: Vertex,b: Vertex,c: Vertex,d: Vertex)=>out.push(...a,...b,...c,...a,...c,...d);
    const sillStart=floor.length-2*right;
    for(let i=0;i<floor.length;i++) {
      const {a,b,c}=floor[i];
      (i<sillStart ? road : walls).push(...a,...b,...c);
      if(i<sillStart) for(const v of [a,b,c]) roadUV.push(...floorUV.get(v)!);
    }
    for(const side of [0,right]) {
      const outer=(row: Row)=>side===0 ? row.outerLeft : row.outerRight;
      for(let i=1;i<rows.length;i++) {
        const a=rows[i-1], b=rows[i];
        const ao=outer(a), bo=outer(b);
        const af=a.floor[side], bf=b.floor[side], at=atHeight(af,ao[1]), bt=atHeight(bf,bo[1]);
        quad(walls,af,bf,bt,at);
        quad(walls,at,bt,bo,ao);
        quad(walls,ao,bo,atHeight(bo,bf[1]),atHeight(ao,af[1]));
      }
      for(const row of [rows[0],rows[rows.length-1]]) {
        const o=outer(row), f=row.floor[side];
        quad(walls,f,atHeight(f,o[1]),o,atHeight(o,f[1]));
      }
    }
    const end=rows[rows.length-1], l=end.floor[0], r=end.floor[right];
    const cap=Math.max(l[1]+doorHeight+.14,end.outerLeft[1],end.outerRight[1]);
    const head=l[1]+doorHeight;
    // Shallow folds across the door give it a readable closed face at the end of the drive.
    const prior=ramp.axis[ramp.axis.length-2], last=ramp.axis[ramp.axis.length-1];
    const length=Math.hypot(last[0]-prior[0],last[2]-prior[2]);
    const forwardX=(last[0]-prior[0])/length, forwardZ=(last[2]-prior[2])/length;
    const folds=Math.max(1,Math.round((head-l[1])/.18));
    for(let i=0;i<folds;i++) {
      const lo=l[1]+(head-l[1])*i/folds, hi=l[1]+(head-l[1])*(i+1)/folds;
      const ridge=(p: Vertex): Vertex=>[p[0]-.018*forwardX,lo+(hi-lo)*.8,p[2]-.018*forwardZ];
      quad(shutter,atHeight(l,lo),atHeight(r,lo),ridge(r),ridge(l));
      quad(shutter,ridge(l),ridge(r),atHeight(r,hi),atHeight(l,hi));
    }
    // Short portal lintel within the cut. The closed shutter is the end of travel.
    const lipDepth=Math.min(.22,length*.25);
    const lip=(p: Vertex,y: number): Vertex=>[p[0]-lipDepth*forwardX,y,p[2]-lipDepth*forwardZ];
    const lipTop=head+.14;
    quad(walls,atHeight(l,head),atHeight(r,head),lip(r,head),lip(l,head));
    quad(walls,lip(l,head),lip(r,head),lip(r,lipTop),lip(l,lipTop));
    quad(walls,lip(l,lipTop),lip(r,lipTop),atHeight(r,lipTop),atHeight(l,lipTop));
    if(cap>lipTop) quad(walls,atHeight(l,lipTop),atHeight(r,lipTop),atHeight(r,cap),atHeight(l,cap));
    if(ramp.clearanceBarM!==undefined) {
      const height=.14, depth=.07, setback=lipDepth+depth;
      const beam=new THREE.Mesh(new THREE.BoxGeometry(ramp.width,height,depth),material(0xf6c622));
      beam.name=ramp.id+' clearance bar '+ramp.clearanceBarM.toFixed(2)+' m';
      beam.position.set(last[0]-setback*forwardX,l[1]+ramp.clearanceBarM+height/2,last[2]-setback*forwardZ);
      beam.rotation.y=Math.atan2(forwardX,forwardZ);
      beam.castShadow=true; beam.receiveShadow=true; site.add(beam);
    }
    for(const [name,verts,mat] of [['Road',road,ramp.longitudinalSeam ? seamed : asphalt],['Retaining walls and sill',walls,concrete],
      ['Closed shutter',shutter,steel]] as const) {
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
      geo.computeVertexNormals();
      if(verts===road) geo.setAttribute('uv',new THREE.Float32BufferAttribute(roadUV,2));
      if(verts===walls) geo.setAttribute('uv',wallUVs(geo));
      const mesh=new THREE.Mesh(geo,mat); mesh.name=ramp.id+' '+name;
      mesh.castShadow=true; mesh.receiveShadow=true; site.add(mesh);
    }
  }
  return group;
}
