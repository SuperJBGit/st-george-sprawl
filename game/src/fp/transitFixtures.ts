import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { painted } from './light-fixtures';
import type { SegmentGrid } from '../world/SegmentGrid';
import { bridgeHeight } from './wellesleyGrade';
import fixtures from './ttcFixtures.json';

type Pose = [number,number,number,number,number,number,number];
const box = (w:number,h:number,d:number,x:number,y:number,z:number) =>
  new THREE.BoxGeometry(w,h,d).translate(x,y,z);

/** Surface transit only. Local X follows travel and -Z faces approaching transit. */
export function buildTransitFixtures(walls:SegmentGrid) {
  const group=new THREE.Group();
  group.name='TTC surface fixtures';
  const opaque=new THREE.MeshLambertMaterial({vertexColors:true});
  const pane=new THREE.MeshLambertMaterial({color:0xa7c5bc,transparent:true,opacity:.26,depthWrite:false});
  const frame=0x798781, trim=0xb7c7bf;
  const pose=(x:number,z:number,h:number,sx=1,sy=1,sz=1):Pose=>[x,bridgeHeight(x,z,0,.012),z,h,sx,sy,sz];
  function batch(name:string,geometry:THREE.BufferGeometry,material:THREE.Material,placements:Pose[]) {
    const m=new THREE.InstancedMesh(geometry,material,placements.length),t=new THREE.Object3D();
    m.name=name;
    for (const [i,[x,y,z,h,sx,sy,sz]] of placements.entries()) {
      t.position.set(x,y,z);t.rotation.y=-h;t.scale.set(sx,sy,sz);t.updateMatrix();m.setMatrixAt(i,t.matrix);
    }
    m.receiveShadow=true;
    m.computeBoundingSphere();
    group.add(m);
  }
  const sign=painted([
    [new THREE.CylinderGeometry(.034,.044,2.84,7).translate(0,1.42,0),0x8e9290],
    [box(.042,.68,.205,0,2.47,0),0xf2f0e7],
    [box(.048,.118,.211,0,2.771,0),0xc62929],
    [box(.048,.078,.211,0,2.16,0),0xc62929],
    [box(.051,.029,.13,0,2.58,0),0x3d4443],
    [box(.051,.026,.092,0,2.52,0),0x3d4443],
  ]);
  const positions:Pose[]=[],backs:Pose[]=[],frames:Pose[]=[],posts:Pose[]=[],endPanes:Pose[]=[],adCases:Pose[]=[];
  for(const p of fixtures.poles) {
    positions.push(pose(p.x,p.z,p.angle));
    walls.addPolyline([p.x-.045,p.z-.045,p.x+.045,p.z-.045,p.x+.045,p.z+.045,p.x-.045,p.z+.045],true);
  }
  for (const s of fixtures.shelters) {
    const {x,z,angle,length,depth}=s,cos=Math.cos(angle),sin=Math.sin(angle);
    function plan(u:number,v:number):[number,number] {return [x+u*cos-v*sin,z+u*sin+v*cos];}
    frames.push(pose(x,z,angle,length,1,depth));
    backs.push(pose(x,z,angle,length,1,depth));
    const half=length/2-.085,back=depth/2-.09;
    const bays=Math.max(1,Math.round(length/(s.kind==='median'?2.65:3.9)));
    for(let j=0;j<=bays;j++) {
      const u=-half+2*half*j/bays;
      posts.push(pose(...plan(u,back),angle));
      if(j===0||j===bays) posts.push(pose(...plan(u,-back),angle));
    }
    walls.addPolyline([...plan(-half,back),...plan(half,back)],false);
    // The dedicated right-of-way has narrow shelters and open boarding fronts.
    if(s.kind==='curb') {
      endPanes.push(pose(...plan(-half,0),angle,1,1,depth));
      walls.addPolyline([...plan(-half,-back),...plan(-half,back)],false);
    }
    if(s.ad) {
      adCases.push(pose(...plan(half,0),angle,1,1,depth));
      walls.addPolyline([...plan(half,-back),...plan(half,back)],false);
    }
  }
  batch('TTC stop flags',sign,opaque,positions);
  // Shared curved roof cross-section, with clear panels between two perimeter rails.
  const strips:THREE.BufferGeometry[]=[];
  const arch=(v:number)=>2.50+.14*(1-4*v*v);
  for(let j=0;j<4;j++) {
    const a=-.5+j*.25,b=a+.25,delta=arch(b)-arch(a);
    strips.push(new THREE.BoxGeometry(1,.022,Math.hypot(.25,delta))
      .rotateX(-Math.atan2(delta,.25)).translate(0,(arch(a)+arch(b))/2,(a+b)/2));
  }
  strips.push(box(.96,1.98,.016,0,1.31,.444));
  batch('TTC shelter glass',mergeGeometries(strips)!,pane,backs);
  batch('TTC shelter rails',painted([
    [box(1,.075,.044,0,2.49,-.484),frame],[box(1,.075,.044,0,2.49,.484),frame],
    [box(1,.043,.039,0,2.636,0),trim],[box(.966,.049,.027,0,.323,.444),frame],
    [box(.966,.028,.028,0,1.215,.444),trim]
  ]),opaque,frames);
  batch('TTC shelter uprights',painted([[box(.065,2.50,.065,0,1.25,0),frame]]),opaque,posts);
  batch('TTC shelter end glass',box(.02,1.98,.84,0,1.31,0),pane,endPanes);
  batch('TTC shelter poster cabinets',painted([[box(.105,1.97,.81,0,1.32,0),frame],
    [box(.111,1.73,.70,0,1.32,0),0xcdd3cc]]),opaque,adCases);
  return group;
}
