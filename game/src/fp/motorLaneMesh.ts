import * as THREE from 'three';
import type { MotorLaneFeature } from '../world/motorLanePaint';
import type { RoadMeshData } from './roads';

type Corner = { x: number; z: number; across: number };
type Face = { x: number; z: number; y: number }[];
const cell = 32;
// Render clearance in metres above the supporting crown or bridge triangle.
// The scene's near-coplanar tolerance is 3 mm.
const paintClearance = .006;
function bins(x0: number, z0: number, x1: number, z1: number, visit: (key: string) => void) {
  for (let z=Math.floor(z0/cell); z<=Math.floor(z1/cell); z++) {
    for (let x=Math.floor(x0/cell); x<=Math.floor(x1/cell); x++) visit(x+','+z);
  }
}

/** Clip to each actual deck triangle, including both sides of a tile or crown seam.
 * across is the signed metre coordinate for filtering the stripe in the fragment shader. */
function clip(poly: Corner[], a: Face[number], b: Face[number]) {
  const out: Corner[] = [];
  const side = (p: Corner) => (b.z-a.z)*(p.x-a.x)-(b.x-a.x)*(p.z-a.z);
  let old = poly[poly.length-1], oldSide = side(old);
  for (const p of poly) {
    const s = side(p);
    if ((s >= 0) !== (oldSide >= 0)) {
      const t = oldSide/(oldSide-s);
      out.push({ x: old.x+(p.x-old.x)*t, z: old.z+(p.z-old.z)*t, across: old.across+(p.across-old.across)*t });
    }
    if (s >= 0) out.push(p);
    old = p; oldSide = s;
  }
  return out;
}

function ribbon(run: number[], emit: (polygon: Corner[]) => void) {
  const pts: THREE.Vector2[] = [];
  for (let i=0; i<run.length; i+=2) {
    const p = new THREE.Vector2(run[i],run[i+1]);
    if (!pts.length || pts.at(-1)!.distanceToSquared(p) > 1e-8) pts.push(p);
  }
  let previous: Corner[] = [];
  for (let i=0; i<pts.length; i++) {
    const p = pts[i];
    const incoming = p.clone().sub(pts[i-1] ?? p).normalize();
    const outgoing = (pts[i+1] ?? p).clone().sub(p).normalize();
    const tangent = incoming.clone().add(outgoing).normalize();
    const miter = 1/Math.max(.5,tangent.dot(i ? incoming : outgoing));
    // Overscan outside the 10 cm pigment gives subpixel stripes an antialiased footprint.
    const edge = [-.35,.35].map(across => ({
      x:p.x-tangent.y*miter*across, z:p.y+tangent.x*miter*across, across,
    }));
    if (previous.length) emit([previous[0],previous[1],edge[1],edge[0]]);
    previous = edge;
  }
}

export function motorLaneMesh(deck: RoadMeshData, features: MotorLaneFeature[], grain: THREE.Texture) {
  if (!features.length) return null;
  const index = new Map<string,Face[]>();
  for (const {xyz,indices} of deck.tiles) {
    for (let i=0; i<indices.length; i+=3) {
      const face = indices.slice(i,i+3).map(k => ({x:xyz[3*k],y:xyz[3*k+1],z:xyz[3*k+2]}));
      const xs = face.map(p=>p.x), zs = face.map(p=>p.z);
      bins(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),key => {
        const list = index.get(key);
        if (list) list.push(face); else index.set(key,[face]);
      });
    }
  }
  const positions: number[] = [], colors: number[] = [], across: number[] = [];
  const yellow = new THREE.Color(0xeeb832), white = new THREE.Color(0xe5e4d9);
  for (const {kind,runs} of features) {
    const color = kind === 'centre' ? yellow : white;
    const emit = (polygon: Corner[]) => {
      const xs = polygon.map(p=>p.x), zs = polygon.map(p=>p.z);
      const nearby = new Set<Face>();
      bins(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),key => {
        for (const face of index.get(key) ?? []) nearby.add(face);
      });
      for (const face of nearby) {
        let poly = polygon;
        for (let j=0; j<3 && poly.length>=3; j++) poly = clip(poly,face[j],face[(j+1)%3]);
        if (poly.length<3) continue;
        const [a,b,c] = face;
        const dx=b.x-a.x, dz=b.z-a.z, ex=c.x-a.x, ez=c.z-a.z, det=dx*ez-dz*ex;
        for (let j=2; j<poly.length; j++) {
          let p=poly[j-1], q=poly[j];
          const start=poly[0], area=(p.z-start.z)*(q.x-start.x)-(p.x-start.x)*(q.z-start.z);
          if (Math.abs(area)<1e-8) continue;
          if (area<0) [p,q]=[q,p];
          for (const v of [start,p,q]) {
            const u=((v.x-a.x)*ez-(v.z-a.z)*ex)/det, t=(dx*(v.z-a.z)-dz*(v.x-a.x))/det;
            const deckY=a.y+(b.y-a.y)*u+(c.y-a.y)*t;
            positions.push(v.x,deckY+paintClearance,v.z);
            across.push(v.across);
            colors.push(color.r,color.g,color.b);
          }
        }
      }
    };
    for (const run of runs) {
      if (kind !== 'turn-arrow') { ribbon(run,emit); continue; }
      const outline: THREE.Vector2[] = [];
      for (let i=0; i<run.length-2; i+=2) outline.push(new THREE.Vector2(run[i],run[i+1]));
      for (const tri of THREE.ShapeUtils.triangulateShape(outline,[])) {
        emit(tri.map(i=>({x:outline[i].x,z:outline[i].y,across:0})));
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('laneAcross',new THREE.Float32BufferAttribute(across,1));
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,transparent:true,depthWrite:false});
  const spadinaVisibility = {value:1};
  material.userData.spadinaVisibility = spadinaVisibility;
  material.onBeforeCompile = shader => {
    shader.uniforms.spadinaVisibility = spadinaVisibility;
    shader.uniforms.paintGrain = { value: grain };
    shader.vertexShader = 'attribute float laneAcross; varying float laneU; varying vec2 paintXZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nlaneU=laneAcross; paintXZ=position.xz;');
    shader.fragmentShader = 'varying float laneU; varying vec2 paintXZ; uniform sampler2D paintGrain; uniform float spadinaVisibility;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
        #include <color_fragment>
        float footprint = max(.001, fwidth(laneU));
        float left = max(-.05, laneU-footprint*.5);
        float right = min(.05, laneU+footprint*.5);
        // Preserve the analytic stripe through the foreshortened College approach.
        // The middle-distance tile also integrates thin dashes falling between samples.
        vec2 edge = min(paintXZ-vec2(368.,1296.4),vec2(410.,1436.8)-paintXZ);
        float corridor = smoothstep(0.,2.,min(edge.x,edge.y))*spadinaVisibility;
        // Extend lane visibility with the 2.5x ground window. Keep the integrated
        // stripe coverage below, so a subpixel dash never becomes a solid bar.
        float fade = mix(smoothstep(.70,1.75,footprint),smoothstep(1.625,3.75,footprint),corridor);
        diffuseColor.a *= clamp((right-left)/footprint,0.,1.) * (1.-fade);
        float fleck = texture2D(paintGrain,paintXZ/.73).r;
        diffuseColor.a *= .83+.17*smoothstep(.08,.78,fleck);
        diffuseColor.rgb *= .95+.10*fleck;
      `);
  };
  const mesh = new THREE.Mesh(geometry,material);
  mesh.name = 'Motor lane paint';
  mesh.receiveShadow = true;
  return mesh;
}
