import * as THREE from 'three';
import type { Frame, Kit } from './kit';
import type { KitMat } from './materials';

// Original diffuse/reflective glazing, shared by the lab ribbons. The long
// texture traverses several panes; the mullions remain separate geometry.
export function laboratoryGlassMaterial(low: boolean, aniso: number, env: THREE.Texture | null): KitMat {
  const canvas=document.createElement('canvas');
  canvas.width=768; canvas.height=128;
  const ctx=canvas.getContext('2d')!;
  const w=canvas.width, h=canvas.height;
  const sky=ctx.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,low ? '#454b43' : '#3e5660');
  sky.addColorStop(.18,low ? '#717669' : '#7193a3');
  sky.addColorStop(.62,low ? '#b2b5a3' : '#98b9c7');
  sky.addColorStop(1,low ? '#717c73' : '#829ca5');
  ctx.fillStyle=sky; ctx.fillRect(0,0,w,h);
  // Low-level glass catches planting and the pale horizon; upper ribbons
  // catch mostly sky. Keep the treatment soft enough for oblique views.
  for(let i=0;i<2;i++) {
    const yBase=low ? .54+i*.20 : .89+i*.06;
    ctx.fillStyle=low ? ['rgba(59,72,46,.23)','rgba(35,54,37,.38)'][i] : 'rgba(65,87,91,.12)';
    ctx.beginPath(); ctx.moveTo(0,h);
    for(let x=0;x<=w;x+=2) {
      const a=2*Math.PI*x/w;
      const crowns=.10*Math.sin(3*a+i)+.06*Math.cos(7*a)+.045*Math.sin(23*a+.8*i)+.022*Math.cos(67*a);
      ctx.lineTo(x,h*(yBase+crowns*(low ? 1 : .35)));
    }
    ctx.lineTo(w,h); ctx.closePath(); ctx.fill();
  }
  for(let i=0;i<8;i++) {
    const x=(i+.29)*w/8;
    const y=low ? 43+(i%3)*5 : 25+(i%2)*4;
    ctx.fillStyle=low ? 'rgba(255,237,183,.60)' : 'rgba(224,237,224,.75)';
    ctx.fillRect(x,y,low ? 13 : 22,2.5);
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=THREE.RepeatWrapping;
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=aniso;
  const mat=new THREE.MeshStandardMaterial({map:texture,emissiveMap:texture,
    emissive:0xffffff,emissiveIntensity:.23,metalness:.06,roughness:.27,envMap:env,
    envMapIntensity:.22,side:THREE.DoubleSide});
  return {mat,tile:1};
}

export function laboratoryPane(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d:number,low:boolean) {
  const points=[k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d)];
  k.face(points,low ? 'labGlassLow' : 'labGlassUpper',f.n,[],p=>[
    ((p.x-f.o.x)*f.u.x+(p.z-f.o.z)*f.u.z)/19.2, (p.y-y)/h,
  ]);
}
