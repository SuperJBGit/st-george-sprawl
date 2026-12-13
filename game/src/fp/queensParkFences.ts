import * as THREE from 'three';
import type {SegmentGrid} from '../world/SegmentGrid';
type Run=[number,number,number,number];
export const runs:Run[]=[[1181.34,800.08,1181.47,793.55],[1181.47,793.55,1185.48,793.47],[1185.48,793.47,1185.35,800]];

// Museum Station south entrance only. Survey and open approaches in findings.md.
export function queensFences(walls:SegmentGrid,height:(x:number,z:number)=>number){
 const group=new THREE.Group();group.name='Queen park railings';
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
 // The long cheeks meet the headwall at the two northern posts.
 for(const [i,[x,z,X,Z]] of runs.entries()){
  const d=Math.hypot(X-x,Z-z),u=(X-x)/d,v=(Z-z)/d;
  walls.add(x,z,X,Z);
  const along=(a:number,b:number,y:number,Y:number,w:number,c:number)=>
   bar(x+a*u,z+a*v,x+b*u,z+b*v,y,Y,w,c);
  const bays=i===1?3:5;
  const start=i===1?-.216:i===2?.216:0,end=i===1?d+.216:i===0?d-.216:d;
  along(start,end,-.06,.162,.43,0xa29e94);
  for(let j=0;j<bays*2;j++)
   along(start+j*(end-start)/(2*bays)+.004,start+(j+1)*(end-start)/(2*bays)-.004,.162,.236,.46,j%2?0xcecdc6:0xc4c5c2);
  const a=i===0?.44:0,b=i===2?d-.44:d;
  along(a,b,1.246,1.302,.056,iron);
  along(a,b,1.155,1.185,.032,iron);
  for(let j=0;j<=bays;j++){
   const t=a+(b-a)*j/bays;
   if(!j||j<bays||i===2){
    along(t-.03,t+.03,.234,1.31,.06,iron);
    along(t-.058,t+.058,.235,.26,.116,iron);
   }
   if(j===bays)continue;
   const count=Math.round((b-a)/bays/.119);
   for(let k=1;k<count;k++){
    const m=t+(b-a)*k/(count*bays);
    along(m-.012,m+.012,.25,1.16,.024,iron);
   }
  }
 }
 // Level representation pending a separate below-grade station cut.
 // Cover the narrow mapped spur between the kerbs without altering terrain.
 bar(1183.475,793.55,1183.345,800.06,-.02,.044,3.63,0xb4b1a9);
 bar(1183.368,798.78,1183.36,799.2,.044,.049,3.56,0x727170);
 for(let j=0;j<5;j++){
  const z=798.82+j*.08;
  bar(1181.6,z+.035,1185.13,z-.035,.049,.053,.022,0x969492);
 }
 // Sign fixed to the inside face. No gate across the south landing.
 bar(1182.35,793.58,1184.6,793.535,.745,1.14,.062,0x161820);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=90;
 const ctx=canvas.getContext('2d')!;
 ctx.fillStyle='#161820';ctx.fillRect(0,0,512,90);
 ctx.font='bold 32px sans-serif';ctx.fillStyle='#e8474b';ctx.fillText('TTC',24,57);
 ctx.fillStyle='white';ctx.fillText('M U S E U M',141,57);
 ctx.beginPath();ctx.arc(446,45,24,0,Math.PI*2);ctx.fillStyle='#f8c942';ctx.fill();
 ctx.fillStyle='#17191d';ctx.fillText('1',437,57);
 const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.25,.395),new THREE.MeshBasicMaterial({map}));
 sign.rotation.y=.02;sign.position.set(1183.476,.9425,793.592);group.add(sign);
 const frame=new THREE.BufferGeometry();frame.setIndex(ix);
 frame.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 frame.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));frame.computeVertexNormals();
 const mesh=new THREE.Mesh(frame,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76}));
 mesh.name='Posts, rails and footings';mesh.receiveShadow=true;group.add(mesh);
 return group;
}
