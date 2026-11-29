// Detect visible Wallberg stock windows in the same composed scene as the driving game.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { localUrl, withCapturePage } from './capture-page.mjs';

const poses = [
  ['college-west', [873,1.7,1433], [828,8,1423], 62],
  ['184-west', [846,1.7,1428], [822,10,1425], 63],
  ['200-west', [783,1.7,1428], [760,12,1425], 62],
  ['canopy', [770.5,1.7,1427.2], [766,16.7,1425.7], 72],
  ['200-east-soffit', [773.1,1.65,1426.4], [771.35,16.4,1425.45], 68],
  ['184-east-soffit', [839.4,1.65,1426.1], [837.65,15.15,1425.24], 68],
  ['184-head', [829,1.7,1427.3], [827.5,14,1425.4], 70],
  ['eastbound', [714,1.7,1433], [760,10,1424], 64],
  ['gate-return', [878,1.7,1414], [866,9,1414], 68],
];
// Drive west across both pavilions. Small joins can disappear as soon as the
// camera moves a few metres, even when the wide reference image looks right.
for (let x=870; x>=738; x-=6) {
  poses.push(['westbound-'+x,[x,1.45,1432.5],[x-18,7,1424],65]);
}
poses.push(['rear-control', [748,3.5,1396], [739.7,8,1398], 65]);
const saveFrames = process.argv.includes('--save-frames');
const output = fileURLToPath(new URL('../.renders/wallberg-shell/', import.meta.url));

async function checkView(pose, save) {
  const h = window.__harness;
  const mesh = h.scene.getObjectByName('City walls · custom:Wallberg Building');
  if (!mesh || !h.scene.getObjectByName('Wallberg Building')) throw Error('Wallberg shell or authored model missing');
  const [label,cam,look,fov] = pose;
  const canvas = document.querySelector('canvas');
  const w = 720, height = 480;
  const gl = canvas.getContext('webgl2');
  const read = () => {
    h.view({label,cam,look,fov},w,height);
    if (gl.isContextLost() || gl.drawingBufferWidth !== w || gl.drawingBufferHeight !== height) throw Error('Invalid render');
    const pixels = new Uint8Array(w * height * 4);
    gl.readPixels(0,0,w,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    return pixels;
  };
  let frame;
  if (save) {
    h.view({label,cam,look,fov},w,height);
    frame = canvas.toDataURL('image/jpeg',.94).split(',')[1];
  }
  const original = mesh.material, marker = original.clone();
  const phase = {value: 0};
  marker.onBeforeCompile = shader => {
    const tail = '#include <dithering_fragment>';
    if (!shader.fragmentShader.includes(tail)) throw Error('Missing material output');
    shader.uniforms.wallbergProbe = phase;
    shader.fragmentShader = 'uniform float wallbergProbe;\n' + shader.fragmentShader.replace(
      tail,tail+'\n gl_FragColor=vec4(1.-wallbergProbe,wallbergProbe,1.-wallbergProbe,1.);');
  };
  try {
    mesh.material = marker;
    const magenta = read();
    phase.value = 1;
    const green = read();
    let pixels = 0, first;
    for (let i=0;i<green.length;i+=4) {
      // A subpixel sliver also changes colour when MSAA blends it with its neighbour.
      if (magenta[i]-green[i]>2 && green[i+1]-magenta[i+1]>2) {
        pixels++;
        first ??= [(i/4)%w, Math.floor(i/(4*w))];
      }
    }
    let exposed;
    if (first && label !== 'rear-control') {
      const {Raycaster, Vector2} = await import('/node_modules/three/build/three.module.js');
      const ray = new Raycaster();
      for (const dx of [.5,.25,.75]) for (const dy of [.5,.25,.75]) {
        ray.setFromCamera(new Vector2(2*(first[0]+dx)/w-1,2*(first[1]+dy)/height-1),h.camera);
        const hit = ray.intersectObject(mesh,false)[0];
        if (hit && (!exposed || hit.distance < exposed.distance)) {
          exposed = {pixel:first, world:hit.point.toArray().map(n=>+n.toFixed(3)), distance:hit.distance};
        }
      }
    }
    return {label,pixels,frame,exposed};
  } finally { mesh.material = original; marker.dispose(); }
}
if (saveFrames) await mkdir(output,{recursive:true});
await withCapturePage(async ({ navigate,waitFor,evaluate }) => {
  await navigate(localUrl('5173','/model.html'));
  await waitFor('!!window.__harness','Could not load the City scene',90000);
  for (const pose of poses) {
    const save = saveFrames && !pose[0].startsWith('westbound-') && pose[0] !== 'rear-control';
    const {label,pixels,frame,exposed} = await evaluate('('+checkView.toString()+')('+JSON.stringify(pose)+','+save+')',60000);
    console.log(label,pixels,'visible stock pixels',exposed?.world ?? '');
    if (label === 'rear-control' ? pixels === 0 : pixels > 0) process.exitCode=1;
    if (frame) await writeFile(join(output,label+'.jpg'),Buffer.from(frame,'base64'));
  }
  const overlaps = await evaluate('window.__harness.zfight([723,0,1389,872,23,1432])',60000);
  if (overlaps.length) throw Error('Overlapping surfaces in the Wallberg street scene: ' + JSON.stringify(overlaps));
  console.log('No overlapping surfaces detected in the Wallberg street scene.');
});
