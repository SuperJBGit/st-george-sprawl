import * as THREE from 'three';
import { paintMotorLanes } from '../world/motorLanePaint';

// The existing 24 px/m walking window follows the player. A single static intermediate
// tile keeps painted details through the College junction legible down the north approach.
export function spadinaGroundDetail(terrain: THREE.Group) {
  const west=358, north=1292, width=65, height=165, ppm=12;
  const canvas=document.createElement('canvas');
  canvas.width=width*ppm; canvas.height=height*ppm;
  const ctx=canvas.getContext('2d')!;
  terrain.userData.paintGroundTile(ctx,west,north,width,height,ppm);
  ctx.save();
  ctx.setTransform(ppm,0,0,ppm,-west*ppm,-north*ppm);
  paintMotorLanes(ctx,terrain.userData.motorLanes ?? [],west,north,width,height);
  ctx.restore();
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=8;
  texture.name='Spadina intermediate ground';
  const maps=new Set<THREE.Texture>();
  for(const obj of terrain.children) {
    const mesh=obj as THREE.Mesh<THREE.PlaneGeometry,THREE.MeshStandardMaterial>;
    if(!mesh.geometry?.isBufferGeometry || !mesh.material?.map || !mesh.geometry.parameters)continue;
    const w=mesh.geometry.parameters.width, h=mesh.geometry.parameters.height;
    if(mesh.position.x+w/2>west && mesh.position.x-w/2<west+width &&
       mesh.position.z+h/2>north && mesh.position.z-h/2<north+height)maps.add(mesh.material.map);
  }
  const strength={value:1};
  terrain.userData.spadinaIntermediateStrength=strength;
  return {texture,maps,strength};
}

export const spadinaBaseLookup=`
  uniform sampler2D spadinaMap;
  uniform float spadinaStrength;
  vec4 spadinaBase(sampler2D base, vec2 uv, vec2 dx, vec2 dy) {
    vec2 metre=vDetailGround-vec2(358.,1292.);
    vec2 edge=min(metre,vec2(65.,165.)-metre);
    float blend=smoothstep(0.,2.,min(edge.x,edge.y))*spadinaStrength;
    if(blend<=0.)return textureGrad(base,uv,dx,dy);
    vec2 coord=vec2(metre.x/65.,1.-metre.y/165.);
    vec2 scale=vec2(1./65.,-1./165.);
    vec4 detail=textureGrad(spadinaMap,coord,dFdx(vDetailGround)*scale,dFdy(vDetailGround)*scale);
    if(blend>=1.)return detail;
    return mix(textureGrad(base,uv,dx,dy),detail,blend);
  }`;
