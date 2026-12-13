import { concrete } from './trackConcrete';
import * as THREE from 'three';

// 2025 Toronto 8 cm ortho, registered crop (856,1428), 14 pixels/m.
// Ends against the existing gate cycle panel. There is no ladder here.
const left=867.94,right=895,top=1439.9,bottom=1456;
export const gateRoadCut:[number,number][]=[[left,top],[right,top],[right,bottom],[left,bottom]];
export const inGateRoad=(x:number,z:number)=>x>=left&&x<=right&&z>=top&&z<=bottom;
function paint(ground:THREE.Group,rails:number[][]){
  const w=right-left,h=bottom-top,ppm=40;
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(w*ppm);canvas.height=Math.ceil(h*ppm);
  const base=canvas.getContext('2d')!;
  ground.userData.paintGroundTile(base,left,top,canvas.width/ppm,canvas.height/ppm,ppm);
  const layer=document.createElement('canvas');
  layer.width=canvas.width;layer.height=canvas.height;
  const c=layer.getContext('2d')!;
  c.setTransform(ppm,0,0,ppm,-left*ppm,-top*ppm);
  const band=(z:number,d:number,col:string,x=left,length=w)=>{c.fillStyle=col;c.fillRect(x,z,length,d)};
  const line=(a:number[][],width:number,col:string)=>{
    c.beginPath();a.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  };
  const white='#ebe9de';
  band(top,h,'#605f60');
  band(top,.22,'#827f74',left,2.6);band(top,.22,'#827f74',893.85,1.15);
  concrete(c,rails,left,top,w,h,ppm,false);
  for(const x of [869.1,877.97,886.8,895.6])band(1442.79,.113,white,x,3.02);
  for(const x of [869.52,878.33,887.14])band(1449.25,.113,white,x,3.12);
  band(1445.89,.106,'#d7b864');
  for(const path of rails)for(const sign of [-1,1]){
    const pts=[];
    for(let j=0;j<path.length;j+=2){
      const a=Math.max(0,j-2),b=Math.min(path.length-2,j+2);
      const dx=path[b]-path[a],dz=path[b+1]-path[a+1],k=sign*.7475/(Math.hypot(dx,dz)||1);
      pts.push([path[j]+k*dz,path[j+1]-k*dx]);
    }
    line(pts,.155,'#393937');line(pts,.072,'#babbbb');
  }
  band(1452.06,.11,white);band(1452.54,.105,white);
  band(1452.65,1.58,'#658878',889.7);
  band(1454.22,.42,'#979287');band(1454.6,.05,'#484742');
  band(1454.65,1.35,'#b4ad9f');band(1454.65,.2,'#c9c2b2');
  for(let x=868.6;x<right;x+=2.01)line([[x,1454.65],[x,1456]],.028,'#888177');
  c.strokeStyle=white;c.lineWidth=.085;
  for(const x of [890.4,891.43]){
    c.beginPath();c.arc(x,1453.61,.236,0,Math.PI*2);c.stroke();
  }
  line([[890.4,1453.61],[890.63,1453.19],[891.02,1453.61],[890.4,1453.61]],.083,white);
  line([[891.02,1453.61],[891.27,1453.18],[890.63,1453.19]],.083,white);
  line([[891.43,1453.61],[891.22,1453.04],[891.45,1453.04]],.083,white);
  // Light aggregate variation, generated once. No aerial pixels enter the game.
  const grain=c.getImageData(0,0,layer.width,layer.height);
  let seed=5421;
  for(let i=0;i<grain.data.length;i+=4){
    seed=(1664525*seed+1013904223)>>>0;
    const tone=(seed>>>28)-7;
    for(let k=0;k<3;k++)grain.data[i+k]+=tone;
  }
  c.putImageData(grain,0,0);
  c.globalCompositeOperation='destination-in';
  for(const [a,b] of [[left,left+4.3],[right,right-4.3]]){
    const fade=c.createLinearGradient(a,0,b,0);fade.addColorStop(0,'transparent');fade.addColorStop(1,'white');
    c.fillStyle=fade;c.fillRect(left,top,w,h);
  }
  base.resetTransform();base.drawImage(layer,0,0);
  const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=12;
  return map;
}
export function gateRoad(ground:THREE.Group,rails:number[][],prior:(x:number,z:number)=>number){
  const xyz:number[]=[],uv:number[]=[],idx:number[]=[];
  // Estimated flat rail deck, draining away to the gutters. Duplicate the
  // curb station to carry the vertical face separately from travel grades.
  const rows=[[top,0],[1440.25,.021],[1442,.039],[1443.25,.051],[1448.8,.051],
    [1452.06,.025],[1454.22,.012],[1454.65,.009],[1454.65,.089],[1454.85,.089],[1455.35,.082],[bottom,0]];
  const n=136;
  rows.forEach(([z,y],j)=>{
    for(let i=0;i<=n;i++){
      const u=i/n,x=left+(right-left)*u,k=xyz.length/3;
      const m=THREE.MathUtils.smoothstep(Math.min(x-left,right-x,z-top,bottom-z),0,.82);
      xyz.push(x,THREE.MathUtils.lerp(prior(x,z),y,m),z);
      uv.push(u,1-(z-top)/(bottom-top));
      if(i&&j)idx.push(k-n-2,k-1,k-n-1,k-n-1,k-1,k);
    }
  });
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  g.computeVertexNormals();g.computeBoundingBox();
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:paint(ground,rails),roughness:.96}));
  mesh.receiveShadow=true;mesh.name='College at Alumni Gates';return mesh;
}
