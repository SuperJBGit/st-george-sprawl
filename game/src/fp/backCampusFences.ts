import * as THREE from 'three';
import type {SegmentGrid} from '../world/SegmentGrid';
type Run=[number,number,number,number];
export const runs:Run[]=[[793,839.6,847.7,839.25],[860,839.2,913.8,838.9],[918.6,839.2,919.15,888.7],[919.2,894.5,919.5,934.3],[919.5,934.3,917.25,937.45],[917.25,937.45,857.15,937.83],[850.2,937.86,791.7,938.18],[791.7,938.18,791.34,905.8],[851.35,841.3,851.79,873.8],[856.53,841.3,856.9,873.8],[852,903.1,852.27,935.95],[857,903.1,857.34,935.95]];
export const nets:Run[]=[[800.8,839.55,842.4,839.28],[867.2,839.16,908.4,838.93],[801.3,938.13,842.9,937.9],[867.3,937.76,908.8,937.5]];

// One opaque batch for the load-bearing frames. One repeated cutout for
// the close pickets and upper scrolls, a separate fine net on the end lines.
export function fieldFences(walls:SegmentGrid,height:(x:number,z:number)=>number){
 const group=new THREE.Group();group.name='Back Campus field fences';
 const p:number[]=[],rgb:number[]=[],ix:number[]=[];
 function bar(x:number,z:number,X:number,Z:number,bottom:number,top:number,width:number,col:number){
  const d=Math.hypot(X-x,Z-z),u=(X-x)/d,v=(Z-z)/d,r=width/2;
  const colour=new THREE.Color(col);
  const a=height(x,z),b=height(X,Z);
  const corners=[[x-v*r,a,z+u*r],[X-v*r,b,Z+u*r],[X+v*r,b,Z-u*r],[x+v*r,a,z-u*r]];
  for(const ids of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7],[3,2,1,0]]){
   const k=p.length/3;
   for(const i of ids){
    const [cx,h,cz]=corners[i%4];p.push(cx,h+(i<4?bottom:top),cz);rgb.push(colour.r,colour.g,colour.b);
   }
   ix.push(k,k+1,k+2,k,k+2,k+3);
  }
 }
 const iron=0x252932;
 function screen(net:boolean,lines:Run[]){
  if(!lines.length)return;
  const pos:number[]=[],uv:number[]=[],indices:number[]=[];
  const cv=document.createElement('canvas');cv.width=cv.height=512;
  const ctx=cv.getContext('2d')!;
  ctx.fillStyle=ctx.strokeStyle=net?'#4c514e':'#282b2c';
  if(net){
   for(let i=0;i<512;i+=32){ctx.fillRect(i,0,2,512);ctx.fillRect(0,i,512,2)}
  }else{
   for(let j=0;j<512;j+=64){
    ctx.fillRect(j+26,0,12,512);
    ctx.lineWidth=5;
    for(const s of [-1,1]){
     ctx.beginPath();ctx.arc(j+32+s*16,29,13,0,Math.PI*2);ctx.stroke();
    }
   }
  }
  for(const [x,z,X,Z] of lines){
   const len=Math.hypot(X-x,Z-z),count=Math.ceil(len/(net?8.1:2.44)),slices=net?count*6:count;
   if(!net){
    walls.add(x,z,X,Z);
    bar(x,z,X,Z,-.03,.082,.177,0xb0aaa0);
    for(const h of [.112,1.033,1.166])bar(x,z,X,Z,h,h+.041,.052,iron);
   }
   for(let i=0;i<=slices;i++){
    const t=i/slices,a=x+t*(X-x),b=z+t*(Z-z),h=height(a,b);
    const high=net?4.96-.39*Math.sin(Math.PI*(i%6)/6):1.18;
    if(!net||i%6===0){
     const r=net?.061:.041;
     bar(a-r,b,a+r,b,0,net?5.02:1.284,2*r,net?0x9fa7a5:iron);
     if(!net)bar(a-.057,b,a+.057,b,1.284,1.32,.114,iron);
    }
    if(net&&i){
     const y0=pos[pos.length-2],y1=h+high;
     const ax=pos[pos.length-3],az=pos[pos.length-1];
     const k=p.length/3;
     for(const [xx,yy,zz] of [[ax,y0,az],[a,y1,b],[a,y1+.024,b],[ax,y0+.024,az]]){
      p.push(xx,yy,zz);rgb.push(.035,.042,.036);
     }
     ix.push(k,k+1,k+2,k,k+2,k+3,k+2,k+1,k,k+3,k+2,k);
    }
    const k=pos.length/3;
    pos.push(a,h+(net?1.19:.14),b,a,h+high,b);
    const u=net?t*len/1.43:t*count*2;
    uv.push(u,0,u,net?(high-1.19)/1.43:1);
    if(i)indices.push(k-2,k-1,k,k,k-1,k+1);
   }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices);
  const map=new THREE.CanvasTexture(cv);map.wrapS=map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,alphaTest:net?0:.32,transparent:net,depthWrite:!net,side:THREE.DoubleSide}));
  mesh.material.forceSinglePass=true;
  mesh.name=net?'End netting':'Pickets';group.add(mesh);
 }
 screen(false,runs);screen(true,nets);
 const frame=new THREE.BufferGeometry();frame.setIndex(ix);
 frame.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 frame.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));frame.computeVertexNormals();
 const mesh=new THREE.Mesh(frame,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76}));
 mesh.name='Posts, rails and footings';mesh.receiveShadow=true;group.add(mesh);
 return group;
}
