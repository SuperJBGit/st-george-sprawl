import * as THREE from 'three';
import type { Kit } from './kit/kit';

// An original needle spray on an alpha-tested card. The same small texture is
// reused on the whorls of the blue spruce visible in both exterior photographs.
export function keystoneSpruceMaterial(aniso:number) {
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=160;
  const ctx=canvas.getContext('2d')!;
  ctx.lineCap='round';
  let seed=186;
  function jitter(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function twig(x:number,y:number,a:number,b:number,w:number,colour:string) {
    ctx.strokeStyle=colour;ctx.lineWidth=w;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
  }
  twig(3,80,250,80,3.6,'#6c7060');
  const colours=['#527263','#739382','#93a999','#607e70','#839b90'];
  for(let i=0;i<39;i++)for(const side of [-1,1]){
    const x=3+i*5.94,span=13+51*Math.sin(Math.PI*(.14+.82*i/39));
    const dx=(.47+jitter()*.40)*span,dy=side*span*(.68+.30*jitter());
    const y=79+jitter()*3;
    twig(x,y,x+dx,y+dy,2.6,'#637668');
    for(let j=0;j<15;j++){
      const u=(j+.3)/15,xx=x+dx*u,yy=y+dy*u;
      for(const next of [-1,1]){
        const reach=4.2+(1-u)*9+jitter()*3;
        twig(xx,yy,xx+reach*(1+.23*next),yy+side*reach*(next*.76+.25),
          1.8+jitter()*.8,colours[Math.floor(jitter()*colours.length)]);
      }
    }
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=aniso;
  return {tile:1,mat:new THREE.MeshStandardMaterial({map:texture,alphaTest:.34,roughness:1,metalness:0,side:THREE.DoubleSide})};
}

export function buildKeystoneSpruce(k:Kit) {
  const x=679.09,z=221.49,top=20.54;
  k.cone(x,z,.253,.047,top-.10,'paint:#73695b',11);
  const random=(n:number)=>{const t=Math.sin(n*127.9+42.1)*43758.5453;return t-Math.floor(t);};
  for(let level=0;level<32;level++){
    const y=2.06+level*.582,fraction=(y-2.06)/(top-2.06);
    const r=(2.82*Math.pow(1-fraction,.66)+.065)*(level<3?.82+.06*level:1);
    const count=13-Math.floor(5*fraction);
    for(let i=0;i<count;i++){
      const seed=31*level+i,angle=(i+.37*random(seed)+level*.232)*2*Math.PI/count;
      const facingSouth=Math.max(0,Math.sin(angle));
      const opening=1-facingSouth*(y<8.7?.47:.23);
      const reach=r*opening*(.76+.39*random(seed+7));
      const root=new THREE.Vector3(x,y+.23*random(seed+2),z);
      const stem=new THREE.Vector3(Math.cos(angle)*reach,-.16*reach-.10,Math.sin(angle)*reach);
      const tip=root.clone().add(stem),len=stem.length(),u=stem.clone().normalize();
      const side=new THREE.Vector3(-Math.sin(angle),0,Math.cos(angle));
      const up=new THREE.Vector3().crossVectors(side,u).normalize();
      for(const tilt of [-.69,.77]){
        const v=side.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(up,Math.sin(tilt));
        const w=reach*(.30+.06*random(seed+5))+.046;
        const points=[root.clone().addScaledVector(v,-w),tip.clone().addScaledVector(v,-w),
          tip.clone().addScaledVector(v,w),root.clone().addScaledVector(v,w)];
        k.face(points,'keystoneSpruce',undefined,[],p=>{
          const delta=p.clone().sub(root);
          return [delta.dot(u)/len,.5+delta.dot(v)/(2*w)];
        });
      }
    }
  }
}
