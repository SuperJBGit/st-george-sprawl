import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { SegmentGrid } from '../world/SegmentGrid';

// Sheela Manek, courtyard view 7. The far end turns back toward Lash Miller.
// The southern end is clipped by the photograph. Dimensions are photo estimates.
const railX = 644.32, farZ = 1117.6, nearZ = 1140.8, wallX = 644.96;
const deckY = .77, guardY = 1.69;

export function buildMcLennanCourtRail(walls?: SegmentGrid) {
  const group = new THREE.Group();
  group.name = 'McLennan courtyard walkway rail';
  const frames: THREE.BufferGeometry[] = [];
  const panels: THREE.BufferGeometry[] = [];
  function frame(x: number, y: number, z: number, width: number, height: number, depth: number) {
    frames.push(new THREE.BoxGeometry(width, height, depth).translate(x, y, z));
  }
  // Original perforation pattern. The mip chain retains the average open area
  // when the holes become smaller than a screen pixel in the matched view.
  const cell = document.createElement('canvas');
  cell.width = cell.height = 32;
  const c = cell.getContext('2d')!;
  c.fillStyle = '#777e80'; c.fillRect(0, 0, 32, 32);
  c.globalCompositeOperation = 'destination-out';
  c.beginPath(); c.arc(16, 16, 11, 0, Math.PI * 2); c.fill();
  const screen = new THREE.CanvasTexture(cell);
  screen.wrapS = screen.wrapT = THREE.RepeatWrapping;
  screen.colorSpace = THREE.SRGBColorSpace;
  const panelHeight = guardY - deckY - .15;
  function panel(x: number, z: number, length: number, alongZ: boolean) {
    const geometry = new THREE.PlaneGeometry(length, panelHeight);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * length / .028, uv.getY(i) * panelHeight / .028);
    if (alongZ) geometry.rotateY(-Math.PI / 2);
    panels.push(geometry.translate(x, deckY + .09 + panelHeight / 2, z));
  }
  const run = nearZ - farZ, bays = 13, pitch = run / bays;
  function post(x: number, z: number) {
    frame(x, (deckY + guardY) / 2, z, .052, guardY - deckY, .052);
  }
  for (let i = 0; i <= bays; i++) {
    post(railX, farZ + i * pitch);
    if (i < bays) panel(railX, farZ + (i + .5) * pitch, pitch - .052, true);
  }
  post(wallX, farZ);
  panel((railX + wallX) / 2, farZ, wallX - railX - .052, false);
  for (const y of [deckY + .085, guardY]) {
    frame(railX, y, (farZ + nearZ) / 2, .058, .048, run + .054);
    frame((wallX + railX) / 2 + .028, y, farZ, wallX - railX - .056, .048, .052);
  }
  const silver = new THREE.MeshStandardMaterial({color: 0xb2bbbc, metalness: .32, roughness: .55});
  const frameMesh = new THREE.Mesh(mergeGeometries(frames)!, silver);
  const infill = new THREE.Mesh(mergeGeometries(panels)!, new THREE.MeshStandardMaterial({
    map: screen, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .85,
  }));
  infill.material.forceSinglePass = true;
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(wallX - railX + .10, deckY, run + .12),
    new THREE.MeshStandardMaterial({color: 0x958e85, roughness: .95}));
  ledge.position.set((wallX + railX) / 2, deckY / 2, (farZ + nearZ) / 2);
  ledge.receiveShadow = true;
  group.add(ledge, frameMesh, infill);
  for (const g of [...frames, ...panels]) g.dispose();
  walls?.addPolyline([wallX, farZ, railX, farZ, railX, nearZ], false);
  return group;
}
