import { curbFace,pavingPanel,type PavingProfile } from './collegePavingProfile';
import * as THREE from 'three';

// Rotated City coordinates. The east apron stops short of the tree pit.
// The earlier inspected road profile ends at z=1304.
const start = 1304.4, end = 1322.2;
const axis = (z: number) => 881.49 + (z - 1310) * .005;
type Strip = { left: number; right: number; north: number; south: number };
const fields: Strip[] = [
  { left: -3.48, right: 5.8, north: start, south: end },
  { left: 5.8, right: 10.34, north: 1307.39, south: 1317.39 },
];
export const collegeRoadCuts = fields.map(s => [
  [axis(s.north)+s.left,s.north], [axis(s.north)+s.right,s.north],
  [axis(s.south)+s.right,s.south], [axis(s.south)+s.left,s.south],
] as [number,number][]);

function pavingMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048; canvas.height = 2048;
  const c = canvas.getContext('2d')!;
  let seed = 24406;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296);
  const width = 14, length = 18;
  c.setTransform(canvas.width/width,0,0,canvas.height/length,3.5*canvas.width/width,0);
  // Short, slightly irregular tumbler courses, then the separately laid long edge stones.
  function blocks(left:number, right:number, top:number, bottom:number, w:number, h:number,
      rgb:number[], variation:number, gap:number, stagger=true) {
    c.save(); c.beginPath(); c.rect(left,top,right-left,bottom-top); c.clip();
    c.fillStyle = 'rgb('+rgb.map(n=>n-33).join(',')+')';
    c.fillRect(left,top,right-left,bottom-top);
    let row = 0;
    for (let z=top; z<bottom; z+=h,row++) {
      const offset = stagger && row%2 ? -.5*w : 0;
      for (let x=left+offset; x<right; x+=w) {
        const v = Math.round((random()-.5)*variation);
        c.fillStyle='rgb('+rgb.map(n=>n+v).join(',')+')';
        c.beginPath(); c.roundRect(x+gap/2,z+gap/2,w-gap,h-gap,Math.min(.014,gap)); c.fill();
      }
    }
    c.restore();
  }
  blocks(-3.5,10.5,0,length,.205,.145,[180,175,159],17,.008);
  for(const [a,b] of [[-3.32,-2.94],[2.93,3.31]]) blocks(a,b,0,length,.19,.23,[193,189,174],18,.008,false);
  blocks(-.252,.252,0,length,.168,.238,[203,199,175],28,.012,false);
  for(const [a,b] of [[-.357,-.252],[.252,.357],[-3.48,-3.32],[3.31,3.53]]) {
    blocks(a,b,0,length,b-a,.89,[104,101,96],10,.007,false);
  }
  blocks(3.53,5.8,0,length,.225,.15,[187,182,168],13,.008);
  const northEdge=1307.39-start, seam=1314.26-start, southEdge=1317.39-start;
  blocks(3.53,10.5,northEdge,seam,.22,.148,[184,176,161],14,.008);
  // The aerial shows a single pale inset with a straight transverse joint.
  // Its finish is unresolved. Keep the visible perimeter and avoid speculative sawcuts.
  c.fillStyle='#c0b3a6'; c.fillRect(3.53,seam,6.97,southEdge-seam);
  c.fillStyle='#968b81'; c.fillRect(3.53,seam,6.97,.022); c.fillRect(3.53,southEdge-.022,6.97,.022);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace; texture.anisotropy=8;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  return texture;
}

export function buildCollegeRoadPaving(profile:PavingProfile) {
  const xyz:number[]=[], uv:number[]=[], indices:number[]=[];
  function vertex(x:number,z:number,y:number){
    const i=xyz.length/3;xyz.push(x,y,z);uv.push((x-axis(z)+3.5)/14,1-(z-start)/18);return i;
  }
  for (const s of fields) {
    const offsets=[s.left,...[-3.32,0,3.31].filter(u=>u>s.left&&u<s.right),s.right];
    for(let j=1;j<offsets.length;j++){
      const a=offsets[j-1],b=offsets[j];
      pavingPanel(profile,s.north,s.south,axis(s.north)+a,axis(s.north)+b,axis(s.south)+a,axis(s.south)+b,
        vertex,indices,b<=-3.32 || a>=3.31);
    }
  }
  for(const west of [true,false])curbFace(profile,start,end,z=>axis(z)+(west?-3.32:3.31),west,vertex,indices);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:pavingMap(),roughness:.95}));
  mesh.name='King’s College Road · Fleming paving'; mesh.receiveShadow=true;
  return mesh;
}
