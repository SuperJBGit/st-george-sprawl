import * as THREE from 'three';
import type { SegmentGrid } from '../world/SegmentGrid';
import { painted } from './light-fixtures';

// College-facing row. Toronto 2025 south ortho, origin (856,1300), 10 px/m.
// The west caps anchor the spacing. Reflect under the east canopy about the
// road fan at x882.575. Heights from the Elias+ axial view, not a survey.
const row=1427.24;
const sides=[-1,1].map(sign=>({
  sign, inner:882.575+sign*4.255, middle:882.575+sign*10.105, outer:882.575+sign*15.705,
}));
const large=1.56, small=1.14;

function inscription(crest:boolean) {
  const canvas=document.createElement('canvas');
  canvas.width=crest?256:1024; canvas.height=crest?384:128;
  const c=canvas.getContext('2d')!;
  c.fillStyle=c.strokeStyle=crest?'#77746c':'#100f10';
  if(!crest) {
    c.textAlign='center'; c.textBaseline='middle';
    c.font='75px "Times New Roman",serif';
    c.fillText('UNIVERSITY',270,68,464); c.fillText('TORONTO',791,68,402);
    c.font='italic 49px Georgia,serif'; c.fillText('of',545,67);
  } else {
    // Shallow incised shield, book and tree. No invented motto.
    c.lineWidth=6;
    c.stroke(new Path2D('M38 146 H218 V220 Q218 277 128 316 Q38 277 38 220 Z M38 198 H218 M128 146 V65 M87 224 L128 234 L169 224 V260 L128 271 L87 260 Z M128 234 V271'));
    for(const [x,y,r] of [[128,42,25],[99,68,27],[157,68,27],[128,82,25]]) {
      c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.stroke();
    }
    for(const x of [74,128,182]) c.fillRect(x-8,164,16,16);
    c.stroke(new Path2D('M18 309 Q128 379 238 309 M35 333 Q128 392 221 333'));
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace; map.anisotropy=8;
  return new THREE.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.86});
}

export function buildAlumniGates(walls:SegmentGrid) {
  const group=new THREE.Group();
  group.name='Alumni Gates · College frontage';
  const splitFace=new Set<THREE.BufferGeometry>();
  const stone:[THREE.BufferGeometry,number][]=[];
  const iron:typeof stone=[];
  const shield=inscription(true), name=inscription(false);
  function box(parts:typeof stone, colour:number,x:number,y:number,z:number,w:number,h:number,d:number) {
    parts.push([new THREE.BoxGeometry(w,h,d).translate(x,y,z),colour]);
  }
  function solid(x:number,z:number,w:number,d:number) {
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;
    walls.addPolyline([a,c,b,c,b,e,a,e],true);
  }
  function label(material:THREE.Material,x:number,y:number,z:number,w:number,h:number) {
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),material);
    m.position.set(x,y,z); group.add(m);
  }
  function pier(x:number,tall:boolean) {
    const w=tall?large:small, h=tall?7.44:5.55;
    solid(x,row,w,w);
    const courses=tall?[0,1.06,1.54,2.56,3.58,4.60,5.08,6.85,7.32]
      :[0,.98,1.43,2.41,3.39,3.85,4.85,5.43];
    box(stone,0x867f74,x,h/2,row,w-.045,h,w-.045);
    for(let i=1;i<courses.length;i++) {
      const base=i===1?-.08:courses[i-1];
      const top=courses[i]-([2,4,courses.length-2].includes(i) ? .026 : .013);
      const rough=i<=2;
      const block=new THREE.BoxGeometry(w,top-base,w,rough?12:1,rough?7:1,rough?12:1);
      if(rough) {
        // Rock-faced lower courses. Keep all arrises at the collision envelope.
        const p=block.attributes.position;
        for(let n=0;n<p.count;n++) {
          const a=p.getX(n),b=p.getY(n),d=p.getZ(n);
          if(Math.abs(b)>(top-base)/2-.001 || Math.min(Math.abs(a),Math.abs(d))>w/2-.001) continue;
          const chip=.011*(1+Math.sin(87*a+147*b+61*d+x));
          if(Math.abs(a)>w/2-.001) p.setX(n,a-Math.sign(a)*chip);
          if(Math.abs(d)>w/2-.001) p.setZ(n,d-Math.sign(d)*chip);
        }
        block.computeVertexNormals();
        splitFace.add(block);
      }
      stone.push([block.translate(x,(top+base)/2,row),rough?0xc8bfb0:i%2?0xe1dbce:0xded7ca]);
    }
    box(stone,0xbab2a5,x,h-.12,row,w+.032,.048,w+.032);
    box(stone,0xeae4d7,x,h-.048,row,w+.082,.096,w+.082);
    if(tall) label(shield,x,5.96,row+w/2+.005,.49,.76);
  }
  for(const {sign,inner,middle,outer} of sides) {
    pier(inner,true); pier(middle,false); pier(outer,false);
    const x=(middle+outer)/2, span=Math.abs(outer-middle)-small;
    // Keep the entire inner walk open. The seat runs only below the trellis.
    const z=row+.29;
    solid(x,z,span,.52);
    box(stone,0x897f70,x,.175,z,span,.44,.435);
    for(let i=0;i<5;i++){
      const cx=x+(i-2)*span/5;
      box(stone,0xcac3b3,cx,.17,z,span/5-.008,.44,.46);
      box(stone,0xded8c9,cx+(i===0?-.003:i===4?.003:0),.443,z,span/5-.006+(i===0||i===4 ? .006 : 0),.10,.52);
    }
    const metal=0x393739;
    box(iron,metal,x,4.35,row,span,.55,.265);
    box(iron,0x686568,x,4.35,row+.137,span-.11,.445,.02);
    label(name,x,4.35,row+.15,span-.22,.436);
    // Box return, soffit reveals, two open lower rails and hanging web.
    for(const face of [-1,1]) {
      box(iron,0x262427,x,4.06,row+face*.107,span,.045,.042);
      box(iron,0x514d4b,x,4.633,row+face*.122,span,.04,.052);
    }
    for(const y of [3.62,3.12]) box(iron,metal,x,y,row,span,.042,.053);
    for(let i=-3;i<=3;i++) {
      const cx=x+sign*i*span/7;
      box(iron,metal,cx,3.585,row,.035,.995,.05);
      box(iron,0x272529,cx,4.056,row,.063,.043,.245);
    }
  }
  for(const [parts,title,metalness] of [[stone,'Limestone and seating',0],[iron,'Alumni ironwork',.52]] as const){
    const geometry=painted(parts);
    // Slight mineral variation with deeper shadows on split faces.
    let offset=0;
    const tint=geometry.getAttribute('color');
    for(const [part] of parts){
      const pos=part.getAttribute('position');
      if(splitFace.has(part)) for(let i=0;i<pos.count;i++){
        const j=offset+i;
        const grain=.90+.095*Math.sin(99*pos.getX(i)+157*pos.getY(i)+111*pos.getZ(i));
        tint.setXYZ(j,tint.getX(j)*grain,tint.getY(j)*grain,tint.getZ(j)*grain);
      }
      offset+=pos.count;
    }
    const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({vertexColors:true,roughness:metalness ? .51 : .91,metalness}));
    mesh.name=title; mesh.castShadow=mesh.receiveShadow=true; group.add(mesh);
  }
  return group;
}
