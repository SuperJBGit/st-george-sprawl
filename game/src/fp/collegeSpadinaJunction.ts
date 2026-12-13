import { concrete } from './trackConcrete';
import * as THREE from 'three';
import { ASPHALT } from '../world/palette';
import survey from './collegeSpadina.data.json';
import {paintMotorLanes} from '../world/motorLanePaint';

const [west,north,east,south]=survey.bounds;
export const junctionCut: [number,number][]=[[west,north],[east,north],[east,south],[west,south]];
export const insideJunction=(x:number,z:number)=>x>=west&&x<=east&&z>=north&&z<=south;

function outline(ctx:CanvasRenderingContext2D,points:number[][],closed=true){
  ctx.beginPath();points.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));
  if(closed)ctx.closePath();
}
function blend(a:number[],b:number[],t:number){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}

function surfaceTexture(terrain:THREE.Group,rails:number[][]){
  const ppm=24,w=east-west,h=south-north;
  const canvas=document.createElement('canvas');
  canvas.width=Math.ceil(w*ppm);canvas.height=Math.ceil(h*ppm);
  const ctx=canvas.getContext('2d')!;
  terrain.userData.paintGroundTile(ctx,west,north,canvas.width/ppm,canvas.height/ppm,ppm);
  const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
  const c=layer.getContext('2d')!;
  c.setTransform(ppm,0,0,ppm,-west*ppm,-north*ppm);
  c.fillStyle=ASPHALT;c.fillRect(west,north,w,h);
  concrete(c,rails,west,north,w,h,ppm,false);
  paintMotorLanes(c,terrain.userData.motorLanes??[],west,north,w,h);
  function photoPoint(x:number,y:number){return [353+x/12,1405+y/12];}
  function mark(points:number[][],colour:string){
    outline(c,points.map(([x,y])=>photoPoint(x,y)));c.fillStyle=colour;c.fill();
  }
  // The east and southwest cycle-lane panels end at their own white stop lines.
  mark([[644,275],[709,276],[709,336],[647,334]],'#648675');
  mark([[63,318],[147,320],[149,385],[63,384]],'#648675');
  const bars=[[[644,275],[651,275],[654,335],[647,335]],[[142,320],[148,320],[150,385],[144,385]],
    [[316,36],[319,36],[320,84],[317,83]],[[476,550],[560,572],[559,577],[475,555]]];
  bars.forEach(p=>mark(p,'#deded8'));
  // Texture filtering integrates the narrow stripes at distant and grazing sightlines.
  for(const [side,{quad,count}] of Object.entries(survey.crossings)){
    const [a,b,c0,d]=quad;
    const span=(t:number)=>[blend(a,b,t),blend(d,c0,t)];
    const strip=(t0:number,t1:number)=>{const l=span(t0),r=span(t1);outline(c,[l[0],r[0],r[1],l[1]]);c.fill();};
    c.fillStyle='#eeede5';
    for(let i=0;i<count;i++)strip((i+.18)/count,(i+.67)/count);
    // The parallel edge lines on the north and south crossings follow the skew.
    if(side==='north'||side==='south'){
      c.lineWidth=.095;c.strokeStyle='#e7e5dd';
      outline(c,[a,b],false);c.stroke();outline(c,[d,c0],false);c.stroke();
    }
  }
  // Draw the unchanged OSM routes above the paint, keeping the flangeway legible.
  for(const line of rails){
    for(const sign of [-1,1]){
      const rail:number[][]=[];
      for(let j=0;j<line.length;j+=2){
        const a=Math.max(0,j-2),b=Math.min(line.length-2,j+2);
        const dx=line[b]-line[a],dz=line[b+1]-line[a+1],length=Math.hypot(dx,dz)||1;
        rail.push([line[j]+sign*.7475*dz/length,line[j+1]-sign*.7475*dx/length]);
      }
      c.strokeStyle='#44454a';c.lineWidth=.148;outline(c,rail,false);c.stroke();
      c.strokeStyle='#babebe';c.lineWidth=.070;c.stroke();
    }
  }
  const cornerBack={NW:[west,north],NE:[east,north],SW:[west,south],SE:[east,south]};
  for(const key of Object.keys(cornerBack) as (keyof typeof cornerBack)[]){
    const edge=survey.corners[key];
    c.save();outline(c,[...edge,cornerBack[key]]);c.clip();
    c.fillStyle='#bfb9ae';c.fillRect(west,north,w,h);
    c.lineWidth=.026;c.strokeStyle='#979389';
    for(let x=Math.floor(west);x<east;x+=1.75){outline(c,[[x,north],[x,south]],false);c.stroke();}
    for(let z=Math.floor(north);z<south;z+=1.75){outline(c,[[west,z],[east,z]],false);c.stroke();}
    c.lineJoin='round';c.strokeStyle='#cfcabe';c.lineWidth=.38;outline(c,edge,false);c.stroke();
    // The dark warning strip follows the curved apron in the aerial. Truncate
    // at the two landing mouths; pole shadows do not establish pads farther along the block.
    const ports=Object.values(survey.crossings).flatMap(w=>w.ends.map((k,i)=>({k,p:w.mouths[i]}))).filter(p=>p.k===key);
    c.beginPath();
    for(const {p} of ports){c.moveTo(p[0]+3.4,p[1]);c.arc(p[0],p[1],3.4,0,Math.PI*2);}
    c.clip();
    outline(c,edge,false);c.lineWidth=1.48;c.strokeStyle='#79746c';c.stroke();
    c.lineWidth=.29;c.strokeStyle='#c6c0b3';c.stroke();
    c.restore();
  }
  for(const pts of Object.values(survey.noses)){
    outline(c,pts);c.fillStyle='#bdb7a8';c.fill();c.lineWidth=.15;c.strokeStyle='#d3cbb9';c.stroke();
  }
  // Match the unmodified painter around the perimeter of the study.
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';
  for(const [x,y,x1,y1] of [[0,0,72,0],[canvas.width,0,canvas.width-72,0],[0,0,0,45],[0,canvas.height,0,canvas.height-45]]){
    const g=c.createLinearGradient(x,y,x1,y1);g.addColorStop(0,'transparent');g.addColorStop(1,'white');
    c.fillStyle=g;c.fillRect(0,0,canvas.width,canvas.height);
  }
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(layer,0,0);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=16;texture.name='College-Spadina crossing paint and landings';return texture;
}

export function buildCollegeSpadinaJunction(ground:THREE.Group,rails:number[][],previousHeight:(x:number,z:number)=>number){
  const position=Float32Array.from(survey.vertices),uv:number[]=[];
  for(let i=0;i<position.length;i+=3){
    const x=position[i],z=position[i+2];
    const edge=Math.min(x-west,east-x,z-north,south-z);
    if(edge<1.8){
      const outside=previousHeight(x,z);
      position[i+1]=THREE.MathUtils.lerp(outside || .014,position[i+1],THREE.MathUtils.smoothstep(edge,0,1.8));
    }
    uv.push((x-west)/(east-west),1-(z-north)/(south-north));
  }
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position',new THREE.BufferAttribute(position,3));
  geom.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geom.setIndex(survey.indices);
  geom.computeVertexNormals();geom.computeBoundingBox();
  const mesh=new THREE.Mesh(geom,new THREE.MeshStandardMaterial({map:surfaceTexture(ground,rails),roughness:.96,side:THREE.DoubleSide}));
  mesh.name='College-Spadina surveyed intersection';mesh.receiveShadow=true;return mesh;
}
