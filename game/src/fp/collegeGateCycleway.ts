import * as THREE from 'three';
import {pavingPanel,type PavingProfile} from './collegePavingProfile';

// North-side westbound cycling crossing at the foot of King's College Road (City 2025).
const x0=867.94,x1=895,z0=1437.58,z1=1439.90;
export const gateCycleCut:[number,number][]=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
export function buildGateCycleway(profile:PavingProfile){
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=192;
  const c=canvas.getContext('2d')!;
  c.setTransform(canvas.width/(x1-x0),0,0,canvas.height/(z1-z0),0,0);
  const w=x1-x0,h=z1-z0;c.fillStyle='#67655f';c.fillRect(0,0,w,h);
  c.strokeStyle='#e6e3d8';c.lineWidth=.115;c.lineCap='butt';
  function line(points:number[][]){c.beginPath();points.forEach(([x,z],i)=>i?c.lineTo(x-x0,z-z0):c.moveTo(x-x0,z-z0));c.stroke();}
  for(const z of [1437.87,1439.54])for(let x=866.2;x<x1;x+=2.94)line([[x,z],[x+1.43,z-.003]]);
  for(const x of [874.55,878.61,882.63,886.67,890.70])for(const off of [0,.43])
    line([[x+.34+off,1438.17],[x-.38+off,1438.70],[x+.34+off,1439.19]]);
  line([[870.51,1438.70],[871.75,1438.23],[873.02,1438.70],[871.75,1439.18],[870.51,1438.70]]);
  // West-facing bicycle stencil inside the photographed western crop.
  c.save();c.translate(868.55-x0,1438.69-z0);c.rotate(Math.PI);c.lineWidth=.09;
  for(const cx of [-.53,.55]){c.beginPath();c.arc(cx,.14,.22,0,2*Math.PI);c.stroke();}
  c.beginPath();c.moveTo(-.53,.14);c.lineTo(-.31,-.22);c.lineTo(.02,.14);c.closePath();
  c.moveTo(.02,.14);c.lineTo(.32,-.2);c.lineTo(-.31,-.22);c.moveTo(.55,.14);c.lineTo(.29,-.35);c.lineTo(.14,-.35);c.stroke();c.restore();
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const xyz:number[]=[],uv:number[]=[],ids:number[]=[];
  pavingPanel(profile,z0,z1,x0,x1,x0,x1,(x,z,y)=>{const i=xyz.length/3;xyz.push(x,y,z);uv.push((x-x0)/w,1-(z-z0)/h);return i;},ids,false);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,roughness:.95}));
  m.name='College westbound cycling crossing at Alumni Gates';m.receiveShadow=true;return m;
}
