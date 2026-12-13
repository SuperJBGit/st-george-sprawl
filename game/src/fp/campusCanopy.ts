import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import heights from './canopyHeights.json';
import type { Street } from './streetscape';

type Tree = Street['trees'][number];
const measured = new Map(heights.map(([x, z, h]) => [x + ',' + z, h]));
export function studyTree([x, z, , conifer]: Tree) {
  const parkTree = (x>1151 && x<1198 && z>879 && z<940) ||
    (x>1243 && x<1278 && z>1048 && z<1190);
  return !conifer && (parkTree || (x > 335 && x < 435) || (x > 770 && x < 971 && z > 815 && z < 1215));
}

export function canopyScale([x, z, scale]: Tree) {
  const height = measured.get(x + ',' + z) ?? 8 * scale;
  return { height: height / 8, width: Math.min(height * .17, Math.max(scale * .74, .50 * scale + height / 16)) };
}

// Fork height, limb inclination and crown spread distinguish the three silhouettes.
// Each foliage cluster sits on its own branch, leaving windows under and between limbs.
export function crownTemplate(form: number) {
  const wood: THREE.BufferGeometry[] = [], sprays: THREE.BufferGeometry[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  function limb(start: THREE.Vector3, end: THREE.Vector3, base: number, tip: number) {
    const axis = end.clone().sub(start);
    const cylinder = new THREE.CylinderGeometry(tip, base, axis.length(), base > .2 ? 6 : 4, 1, true);
    cylinder.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, axis.normalize()));
    const mid = start.clone().lerp(end, .5);
    wood.push(cylinder.translate(mid.x, mid.y, mid.z));
  }
  const leader = new THREE.Vector3(.13, 5.4, -.18);
  limb(new THREE.Vector3(), leader, .26, .085);
  for (let i = 0; i < 8; i++) {
    const theta = i * 2.40 + form * .48 + .12 * Math.sin(i + form);
    const spread = (2.7 - .20 * i) * [1.0, 1.18, .76][form];
    const dir = new THREE.Vector3(Math.cos(theta), 0, Math.sin(theta));
    const start = leader.clone().multiplyScalar((2.45 + .38 * i) / leader.y);
    const fork = start.clone().addScaledVector(dir, spread * .53);
    fork.y += 1.01 + .23 * form;
    const end = start.clone().addScaledVector(dir, spread);
    end.y = 4.62 + .33 * i + .19 * Math.sin(i);
    if (i < 4) {
      limb(start, fork, .115 - i * .006, .065);
      limb(fork, end, .065, .022);
    } else {
      limb(start, end, .083, .023);
    }
    for (let j = 0; j < 2; j++) {
      const a = theta + j * 1.58;
      const spray = new THREE.PlaneGeometry(2.28 + .22 * Math.sin(i), 1.98 + .15 * Math.cos(i));
      spray.rotateX(.24 * Math.cos(a)).rotateY(a);
      sprays.push(spray.translate(end.x + j * .27 * dir.z, end.y + .12*j, end.z - j * .27 * dir.x));
    }
  }
  return { wood: mergeGeometries(wood)!, leaves: mergeGeometries(sprays)! };
}
