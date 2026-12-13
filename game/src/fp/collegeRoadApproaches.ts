import { curbFace,pavingPanel,type PavingProfile } from './collegePavingProfile';
import * as THREE from 'three';

type Point = [number,number];
export const approachCuts:Point[][]=[];
const axis=(z:number)=>z<1304.4 ? 881.49+(z-1310)*.009 :
  z<=1322.2 ? 881.49+(z-1310)*.005 : 881.551+(z-1322.2)*.0093;
function cut(z0:number,z1:number,left:number,right:number,leftEnd=left,rightEnd=right) {
  approachCuts.push([[left,z0],[right,z0],[rightEnd,z1],[leftEnd,z1]]);
}

type Finish = 'field'|'walk'|'trim'|'cobble'|'plaza'|'band';
const finishes:Record<Finish,[number,number,string]> = {
  field:[.205,.145,'#b4af9f'], walk:[.225,.15,'#bbb6a8'],trim:[.18,.88,'#696660'],
  cobble:[.168,.238,'#cbc7af'],plaza:[.22,.15,'#bdb1a2'],band:[.28,.15,'#88847d'],
};
function unitTexture() {
  // Sixteen modules each way give off-axis filtering a periodic sample beyond both borders.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d')!;let seed=932651;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  ctx.fillStyle='#c6c6c6';ctx.fillRect(0,0,512,512);
  for(let row=0;row<16;row++) for(let col=-1;col<16;col++){
    // Tile the first and last partial block with the same tone.
    const key=(col+16)%16;const n=235+((key*19+row*37+key*row*11)%21);
    ctx.fillStyle='rgb('+[n,n,n].join(',')+')';ctx.beginPath();
    ctx.roundRect(col*32+(row%2)*16+.58,row*32+.75,30.84,30.5,1.6);ctx.fill();
  }
  const pixels=ctx.getImageData(0,0,512,512);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=Math.min(255,Math.max(0,pixels.data[i]+(random()-.5)*5));
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=n;
  }
  ctx.putImageData(pixels,0,0);
  const tex=new THREE.CanvasTexture(canvas);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=8;return tex;
}

// The 2025 ortho shows continuous stone over the old road-profile test area.
// Share the exact Fleming station in the render, ground cut and contact surface.
const flemingNorth=1304.4,flemingSouth=1322.2;
const northStart=1267.30,northEnd=flemingNorth,southStart=flemingSouth,gateStart=1428.04,gateEnd=1437.58;
// Full widths only where photo and plan agree. Else keep the inner through-walk portions.
const limits=[-5.42,-3.48,-3.32,-2.94,-.357,-.252,0,.252,.357,2.93,3.31,3.53,5.80];
const finish:Finish[]=['walk','trim','cobble','field','trim','cobble','cobble','trim','field','cobble','trim','walk'];
const reaches=[[northStart,northEnd],[southStart,gateStart]];
for(const [a,b] of reaches)cut(a,b,axis(a)+limits[0],axis(a)+limits.at(-1)!,axis(b)+limits[0],axis(b)+limits.at(-1)!);
// Registered Fleming south-shoulder path. End at the exposed walk: the final stair is under trees.
// West through-walk adjoining the earlier Fleming material packet. The shared curb
// cap is on that mesh, so only the walk beyond the outer cap edge is added here.
cut(flemingNorth,flemingSouth,axis(flemingNorth)-5.42,axis(flemingNorth)-3.48,axis(flemingSouth)-5.42,axis(flemingSouth)-3.48);
const westApproach=[1329.25,1332.55];
const northWalk=[1287.2,1291.1];
cut(northWalk[0],northWalk[1],860.35,axis(northWalk[0])+limits[0],860.35,axis(northWalk[1])+limits[0]);
cut(...westApproach as [number,number],861.72,axis(westApproach[0])+limits[0],861.72,axis(westApproach[1])+limits[0]);
// Plan controls read at the inside edge of each pale gate plaza. Eastern splay tip under canopy.
const fan=[
 [gateStart,879.12,886.03],[1429.8,878.95,886.19],[1431.6,878.48,886.64],
 [1433.2,877.64,887.50],[1434.62,876.45,888.63],
 [1435.79,874.96,890.06],[1436.78,873.1,891.78],[gateEnd,870.54,893.85],
];
const plazaWest=867.94,plazaEast=895.0;
cut(gateStart,gateEnd,plazaWest,plazaEast);

export function buildCollegeRoadApproaches(profile:PavingProfile) {
  const xyz:number[]=[],uv:number[]=[],colour:number[]=[],idx:number[]=[];
  function quad(z:number,v:number,l:number,r:number,le:number,re:number,kind:Finish) {
    if(r-l<1e-5 && re-le<1e-5)return;
    const [width,length,tint]=finishes[kind],c=new THREE.Color(tint);
    const midpoint=(l+r)/2-axis(z),walk=midpoint<=-3.32||midpoint>=3.31;
    pavingPanel(profile,z,v,l,r,le,re,(x,y,h)=>{
      const a=xyz.length/3;xyz.push(x,h,y);colour.push(c.r,c.g,c.b);
      uv.push((x-881)/(width*16),(y-1304.4)/(length*16));return a;
    },idx,walk);
  }
  quad(flemingNorth,flemingSouth,axis(flemingNorth)-5.42,axis(flemingNorth)-3.48,axis(flemingSouth)-5.42,axis(flemingSouth)-3.48,'walk');
  for(const [a,b] of reaches){
    for(let i=0;i<finish.length;i++)quad(a,b,axis(a)+limits[i],axis(a)+limits[i+1],axis(b)+limits[i],axis(b)+limits[i+1],finish[i]);
    for(const west of [true,false])curbFace(profile,a,b,z=>axis(z)+(west?-3.32:3.31),west,(x,z,h)=>{
      const i=xyz.length/3;xyz.push(x,h,z);colour.push(.15,.145,.135);uv.push(z/14,h);return i;
    },idx);
  }
  for(const [lo,hi,kind] of [[northWalk[0],1287.6,'band'],[1287.6,1290.7,'walk'],[1290.7,northWalk[1],'band']] as const)
    quad(lo,hi,860.35,axis(lo)+limits[0],860.35,axis(hi)+limits[0],kind);
  const [a,b]=westApproach;
  for(const [lo,hi,kind] of [[a,a+.46,'band'],[a+.46,b-.40,'walk'],[b-.40,b,'band']] as const) {
    quad(lo,hi,861.72,axis(lo)+limits[0],861.72,axis(hi)+limits[0],kind);
  }
  // Split at every transverse band edge and longitudinal stripe intersection, so the
  // dark granite, unit paving and curved edge share vertices in plan without overlays.
  const stations=[...new Set([...fan.map(p=>p[0]),1432.27,1433.91])].sort((a,b)=>a-b);
  function edges(z:number){
    const i=fan.findIndex(p=>p[0]>=z),p=fan[Math.max(0,i-1)],q=fan[i];
    const t=q[0]!==p[0]?(z-p[0])/(q[0]-p[0]):0;
    return [THREE.MathUtils.lerp(p[1],q[1],t),THREE.MathUtils.lerp(p[2],q[2],t)];
  }
  for(let i=1;i<stations.length;i++){
    const z=stations[i-1],v=stations[i],l=edges(z),u=edges(v);
    const transverse=z>=1432.27 && v<=1433.91;
    for(const [a,b,k] of [[plazaWest,872.05,'plaza'],[872.05,873.76,'band'],[873.76,880,'plaza']] as const){
      const x=Math.min(a,l[0]),y=Math.min(b,l[0]),xe=Math.min(a,u[0]),ye=Math.min(b,u[0]);
      quad(z,v,x,y,xe,ye,transverse?'band':k);
    }
    quad(z,v,l[0],l[0]+.19,u[0],u[0]+.19,'trim');
    quad(z,v,l[0]+.19,l[1]-.19,u[0]+.19,u[1]-.19,'field');
    quad(z,v,l[1]-.19,l[1],u[1]-.19,u[1],'trim');
    for(const [a,b,k] of [[885,891.28,'plaza'],[891.28,892.88,'band'],[892.88,plazaEast,'plaza']] as const){
      quad(z,v,Math.max(a,l[1]),Math.max(b,l[1]),Math.max(a,u[1]),Math.max(b,u[1]),transverse?'band':k);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colour,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:unitTexture(),vertexColors:true,roughness:.94}));
  mesh.name='King’s College Road · approaches and Alumni Gates';mesh.receiveShadow=true;return mesh;
}
