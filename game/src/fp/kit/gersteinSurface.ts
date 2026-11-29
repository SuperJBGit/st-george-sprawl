import * as T from 'three';

// Independently drawn surface art for the dated Gerstein entrance views.
export function gersteinSurface(kind: string, aniso: number, env: T.Texture | null) {
  const banner = kind === 'gerstein-banner';
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = banner ? 1024 : 512;
  const ctx = canvas.getContext('2d')!;
  const {width:w,height:h} = canvas;
  if (banner) {
    const fabric = ctx.createLinearGradient(0,0,w,75);
    for (const [x,colour] of [[0,'#4b4a80'],[.19,'#8d88ad'],[.37,'#686497'],[.68,'#524e86'],[.94,'#776c95'],[1,'#474476']] as const)
      fabric.addColorStop(x,colour);
    ctx.fillStyle=fabric;ctx.fillRect(0,0,w,h);
    ctx.strokeStyle='#cecaca';ctx.lineWidth=4;
    ctx.beginPath();ctx.ellipse(192,248,101,123,0,0,Math.PI*2);ctx.stroke();
    for (const radius of [28,65]) {
      ctx.beginPath();ctx.ellipse(192,248,radius,123,0,0,Math.PI*2);ctx.stroke();
    }
    for (const y of [210,255,294]) {
      ctx.beginPath();ctx.moveTo(100,y);ctx.quadraticCurveTo(194,y+36,285,y);ctx.stroke();
    }
    ctx.beginPath();ctx.moveTo(124,338);ctx.lineTo(169,413);ctx.lineTo(215,413);ctx.lineTo(260,338);ctx.stroke();
    ctx.fillStyle='#d7a26c';ctx.fillRect(168,418,48,21);
    ctx.fillStyle='#373852';ctx.fillRect(0,736,w,201);
    ctx.fillStyle='#f2efe7';ctx.font='bold 29px sans-serif';
    ctx.fillText('Gerstein Science',18,807);ctx.fillText('Information Centre',18,845);
    ctx.font='bold 22px sans-serif';ctx.fillText('MADLab',18,904);
    ctx.fillStyle='#c6c2aa';ctx.fillRect(0,941,w,83);
  } else {
    const mainDoor = kind === 'gerstein-door';
    const g=ctx.createLinearGradient(0,0,24,h);
    g.addColorStop(0, mainDoor?'#4e5a5c':'#97a5a4');
    g.addColorStop(.51,mainDoor?'#3a494e':'#b0b9b5');
    g.addColorStop(1,mainDoor?'#292f2a':'#73827e');
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    // A restrained reflection and the interior ceiling visible beyond the glass.
    ctx.strokeStyle=mainDoor?'#6c797a':'#6b7c79';ctx.lineWidth=4;
    for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(i*115-110,0);ctx.lineTo(i*105+18,198);ctx.stroke();}
    ctx.fillStyle=mainDoor?'#647171':'#a2aeaa';ctx.fillRect(0,h*.58,w,5);
    ctx.strokeStyle=mainDoor?'#424e50':'#778582';ctx.lineWidth=3;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(w*.08,h*(.88-i*.06));ctx.lineTo(w*.37,h*(.65-i*.045));ctx.lineTo(w*(.57+i*.08),h*(.5-i*.11));ctx.stroke();}
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace; texture.anisotropy=aniso;
  return {tile:1,mat:new T.MeshStandardMaterial({map:texture,roughness:banner ? .91 : .24,
    metalness:banner ? 0 : .08,envMap:env,envMapIntensity:banner ? .08 : .24,side:T.DoubleSide})};
}

