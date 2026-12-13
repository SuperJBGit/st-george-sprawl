import * as THREE from 'three';
import { painted } from './light-fixtures';

// Existing baked pedestrian light locations only. Exclude cross streets and side passages.
export function collegeRoadLampSite(lamp: readonly [number,number,...unknown[]]) {
  const [x,z]=lamp;
  return lamp[3]==='pedestrian' && x>=875.8 && x<=886.6 && z>1267 && z<1428;
}
export function collegeRoadLantern() {
  const turn=(points:number[][],sides:number)=>new THREE.LatheGeometry(points.map(([r,y])=>new THREE.Vector2(r,y)),sides);
  const metal=0x333638;
  const parts:[THREE.BufferGeometry,number][]=[
    [turn([[.18,0],[.18,.1],[.148,.16],[.13,.46],[.087,.55],[.062,3.57],[.105,3.60],[.10,3.68],[.13,3.73]],10),metal],
    [turn([[.11,3.71],[.225,4.09],[.22,4.12]],6),0xd6d6cb],
    [turn([[.25,4.09],[.25,4.14],[.11,4.26],[.045,4.31],[.019,4.39],[.001,4.43]],6),metal],
  ];
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const end=new THREE.Vector3(.225*Math.sin(a),4.10,.225*Math.cos(a));
    const start=new THREE.Vector3(.11*Math.sin(a),3.71,.11*Math.cos(a));
    const d=end.clone().sub(start);
    const bar=new THREE.CylinderGeometry(.012,.012,d.length(),5);
    bar.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));
    const c=end.add(start).multiplyScalar(.5);parts.push([bar.translate(c.x,c.y,c.z),metal]);
  }
  return painted(parts);
}
// Crosswalk-adjacent Fleming seat walls and blue ring racks registered to the dated
// shoulder photographs and visible shadows in the City's 2025 plan.
export const flemingSeats=[
  [867.94,1284.60,1287.08],[868.03,1291.30,1293.96],
  [868.27,1325.22,1329.12],[868.33,1332.79,1337.27],
];
export const flemingRacks=Array.from({length:8},(_,i)=>[859.86+1.02*i,1286.24]);
export function flemingForecourtFixtures(){
  const parts:[THREE.BufferGeometry,number][]=[];
  for(const [x,a,b] of flemingSeats){
    const length=b-a,z=(a+b)/2;
    parts.push([new THREE.BoxGeometry(.50,.42,length).translate(x,.215,z),0xb9b5a7],
      [new THREE.BoxGeometry(.58,.085,length+.03).translate(x,.464,z),0xd9d1c0]);
  }
  for(const [x,z] of flemingRacks){
    parts.push([new THREE.CylinderGeometry(.035,.035,1.0,7).translate(x,.5,z),0x52789b],
      [new THREE.TorusGeometry(.285,.029,6,20).rotateY(Math.PI/2).translate(x,.63,z),0x4776a0]);
  }
  const m=new THREE.Mesh(painted(parts),new THREE.MeshLambertMaterial({vertexColors:true}));
  m.name='Fleming seat walls and blue ring racks';m.receiveShadow=true;return m;
}
