import * as THREE from 'three';
import { MapPainter } from '../world/MapPainter';
import { makeStyles } from '../world/palette';
import type { World } from '../world/types';

/**
 * No-key fallback: OSM buildings extruded to their heights, on a ground plane painted
 * with the same map painter as the 2D game. Game coords: X = gx, Z = gy, Y = up.
 */
export function buildBlocks(world: World): THREE.Group {
  const group = new THREE.Group();
  const styles = makeStyles(world);
  const pos: number[] = [], col: number[] = [];
  const c = new THREE.Color();
  const push = (x: number, y: number, z: number, hex: number, f: number) => {
    pos.push(x, y, z);
    c.setHex(hex); col.push(c.r * f, c.g * f, c.b * f);
  };
  world.buildings.forEach((b, i) => {
    const st = styles[i];
    const h = b.ht;
    const base = b.s === 0 ? Math.max(0, h - 4) : 0;
    for (const ring of b.r) {
      const n = ring.length;
      for (let k = 0; k < n; k += 2) {
        const ax = ring[k], az = ring[k + 1], bx = ring[(k + 2) % n], bz = ring[(k + 3) % n];
        const dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1;
        const nx = dz / L, nz = -dx / L;
        const f = 0.62 + 0.38 * Math.max(0, -(nx * 0.45 + nz * 0.89));
        // outward-facing quad (two triangles), wound so the outside is the front face
        push(ax, base, az, st.wall, f); push(bx, h, bz, st.wall, f); push(bx, base, bz, st.wall, f);
        push(ax, base, az, st.wall, f); push(ax, h, az, st.wall, f); push(bx, h, bz, st.wall, f);
      }
    }
    for (let k = 0; k < b.t.length; k += 6) {
      push(b.t[k], h, b.t[k + 1], st.roof, 1); push(b.t[k + 4], h, b.t[k + 5], st.roof, 1); push(b.t[k + 2], h, b.t[k + 3], st.roof, 1);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  group.add(mesh);

  // ground texture: the 2D map painter at 2 px/m
  const ppm = 2;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(world.w * ppm); cv.height = Math.ceil(world.h * ppm);
  new MapPainter(world, styles).paint(cv.getContext('2d')!, 0, 0, world.w, world.h, ppm, true);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(world.w, world.h), new THREE.MeshLambertMaterial({ map: tex }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(world.w / 2, 0, world.h / 2);
  group.add(ground);
  return group;
}
