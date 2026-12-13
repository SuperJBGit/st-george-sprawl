import { concrete } from './trackConcrete';
import * as THREE from 'three';
import survey from './spadinaHarbord.data.json';
import { ASPHALT } from '../world/palette';
import { paintMotorLanes } from '../world/motorLanePaint';

const [west,north,east,south]=survey.bounds;
export const harbordCut:[number,number][]=[[west,north],[east,north],[east,south],[west,south]];
export const inHarbord=(x:number,z:number)=>x>=west && x<=east && z>=north && z<=south;

function surface(terrain:THREE.Group,rails:number[][]){
  const ppm=25,width=east-west,height=south-north;
  const base=document.createElement('canvas');
  base.width=Math.ceil(width*ppm);base.height=Math.ceil(height*ppm);
  const output=base.getContext('2d')!;
  terrain.userData.paintGroundTile(output,west,north,base.width/ppm,base.height/ppm,ppm);
  const layer=document.createElement('canvas');
  layer.width=base.width;layer.height=base.height;
  const c=layer.getContext('2d')!;
  c.setTransform(ppm,0,0,ppm,-west*ppm,-north*ppm);
  function path(points:number[][],close=false){
    c.beginPath();points.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z));if(close)c.closePath();
  }
  function fill(pts:number[][],colour:string){path(pts,true);c.fillStyle=colour;c.fill();}
  function line(pts:number[][],colour:string,w:number){path(pts);c.strokeStyle=colour;c.lineWidth=w;c.stroke();}
  c.fillStyle=ASPHALT;c.fillRect(west,north,width,height);
  paintMotorLanes(c,terrain.userData.motorLanes??[],west,north,width,height);
  const trackWest=381.15,trackEast=387.57;
  concrete(c,rails,west,north,width,height,ppm,false);
  // The four crossing envelopes are light paved bands with narrow borders.
  // The track slab retains its own surface where the two transverse bands cross it.
  for(const [side,w] of Object.entries(survey.crossings)){
    c.save();
    if(side==='north'||side==='south'){
      c.beginPath();c.rect(west,north,trackWest-west,height);c.rect(trackEast,north,east-trackEast,height);c.clip();
    }
    // Extend the paving into the corner clip by 4 cm to close a trace-rounding seam.
    const quad=w.quad.map(([x,z],i)=>[x+(side==='north'&&i%3===0?-.04:0),z]);
    fill(quad,'#a19c93');
    line([w.quad[0],w.quad[1]],'#d4d2c8',.105);
    line([w.quad[3],w.quad[2]],'#d4d2c8',.105);
    c.restore();
  }
  // Explicit stop bars, hatching and chevrons visible on the registered 2025 aerial.
  const plan=(pts:number[][])=>pts.map(([x,y])=>[350+x/10,810+y/10]);
  // Two asphalt repairs interrupt the western halves of the transverse paving.
  fill(plan([[239,223],[263,226],[263,252],[239,251]]),'#77757a');
  fill(plan([[225,404],[264,404],[264,435],[225,434]]),'#79767a');
  line(plan([[205,204],[318,204]]),'#e7e5db',.47);
  line(plan([[378,449],[483,454]]),'#e7e5db',.42);
  for(const [x,y] of [[317,422],[348,423],[379,424],[326,234],[375,234]]){
    c.fillStyle='#deddd3';c.fillRect(350+x/10-.23,810+y/10-1.25,.47,2.5);
  }
  for(const [x,y,dir] of [[240,270,-1],[284,270,-1],[411,269,-1],[463,269,-1],[246,383,1],[288,383,1],[422,383,1],[465,383,1]]){
    for(const offset of [-3,3])line(plan([[x+offset-dir*2.6,y-4],[x+offset+dir*2.6,y],[x+offset-dir*2.6,y+4]]),'#bebdb4',.115);
  }
  // Only trace rail pairs which actually enter the Harbord bounding box.
  for(const route of rails){
    for(let i=2;i<route.length;i+=2){
      const [x,z,u,v]=route.slice(i-2,i+2);
      if(Math.max(x,u)<west-1 || Math.min(x,u)>east+1 || Math.max(z,v)<north-1 || Math.min(z,v)>south+1)continue;
      const length=Math.hypot(u-x,v-z);if(!length)continue;
      for(const sign of [-1,1]){
        const dx=sign*.7475*(v-z)/length,dz=-sign*.7475*(u-x)/length;
        const points=[[x+dx,z+dz],[u+dx,v+dz]];
        line(points,'#484949',.15);line(points,'#b5b6b4',.070);
      }
    }
  }
  const backs={NW:[west,north],NE:[east,north],SW:[west,south],SE:[east,south]};
  for(const key of Object.keys(backs) as (keyof typeof backs)[]){
    const edge=survey.corners[key];
    c.save();path([...edge,backs[key]],true);c.clip();
    c.fillStyle='#bfb9ae';c.fillRect(west,north,width,height);
    for(let x=Math.floor(west);x<east;x+=1.8)line([[x,north],[x,south]],'#aaa59a',.027);
    for(let z=Math.floor(north);z<south;z+=1.8)line([[west,z],[east,z]],'#aaa59a',.027);
    line(edge,'#d0cabc',.31);c.restore();
  }
  for(const polygon of Object.values(survey.noses)){fill(polygon,'#b5afa0');line([...polygon,polygon[0]],'#d1cbbd',.10);}
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-in';
  for(const [x,y,dx,dy] of [[0,0,36,0],[base.width,0,-36,0],[0,0,0,36],[0,base.height,0,-36]]){
    const gradient=c.createLinearGradient(x,y,x+dx,y+dy);gradient.addColorStop(0,'transparent');gradient.addColorStop(1,'white');
    c.fillStyle=gradient;c.fillRect(0,0,base.width,base.height);
  }
  output.setTransform(1,0,0,1,0,0);output.drawImage(layer,0,0);
  const texture=new THREE.CanvasTexture(base);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=16;
  return texture;
}

export function buildSpadinaHarbord(terrain:THREE.Group,rails:number[][],grade:(x:number,z:number)=>number){
  const points=Float32Array.from(survey.vertices),uv=[];
  for(let i=0;i<points.length;i+=3){
    const x=points[i],z=points[i+2],edge=Math.min(x-west,east-x,z-north,south-z);
    if(edge<1.4)points[i+1]=THREE.MathUtils.lerp(grade(x,z)||.014,points[i+1],THREE.MathUtils.smoothstep(edge,0,1.4));
    uv.push((x-west)/(east-west),1-(z-north)/(south-north));
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(points,3));geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  geometry.setIndex(survey.indices);geometry.computeVertexNormals();geometry.computeBoundingBox();
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:surface(terrain,rails),roughness:.95,side:THREE.DoubleSide}));
  mesh.name='Spadina-Harbord crossing surfaces';mesh.receiveShadow=true;return mesh;
}
