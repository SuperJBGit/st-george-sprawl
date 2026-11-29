import * as THREE from 'three';

/**
 * Z-fighting detector: finds pairs of triangles that lie in the same plane, face the same way and
 * overlap, but come from different meshes/materials (or different instances). Those flicker
 * ("two colours fading into each other"). Returns a summary grouped by material pair.
 */
export interface ZFight { a: string; b: string; count: number; area: number; at: [number, number, number] }

type Tri = { p: THREE.Vector3[]; src: string };

export function findZFights(root: THREE.Object3D, opts: { box?: THREE.Box3; minArea?: number; maxTris?: number } = {}): ZFight[] {
  const minArea = opts.minArea ?? 0.02;
  const buckets = new Map<string, Tri[]>();
  const n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  const m4 = new THREE.Matrix4(), inst = new THREE.Matrix4();
  const bounds = new THREE.Box3(), triangle = new THREE.Triangle();
  let total = 0;
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry?.attributes?.position) return;
    const pos = mesh.geometry.attributes.position as THREE.BufferAttribute;
    const idx = mesh.geometry.index;
    const count = idx ? idx.count : pos.count;
    const im = (mesh as THREE.InstancedMesh).isInstancedMesh ? (mesh as THREE.InstancedMesh).count : 1;
    const matName = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material)?.uuid.slice(0, 6);
    for (let k = 0; k < im; k++) {
      m4.copy(mesh.matrixWorld);
      if (im > 1 || (mesh as THREE.InstancedMesh).isInstancedMesh) { (mesh as THREE.InstancedMesh).getMatrixAt(k, inst); m4.multiply(inst); }
      if (opts.box) {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        bounds.copy(mesh.geometry.boundingBox!).applyMatrix4(m4);
        if (!bounds.intersectsBox(opts.box)) continue;
      }
      const src = `${mesh.name || mesh.parent?.name || 'mesh'}#${matName}${im > 1 ? '@' + k : ''}`;
      for (let i = 0; i + 2 < count; i += 3) {
        triangle.a.fromBufferAttribute(pos, idx ? idx.getX(i) : i).applyMatrix4(m4);
        triangle.b.fromBufferAttribute(pos, idx ? idx.getX(i+1) : i+1).applyMatrix4(m4);
        triangle.c.fromBufferAttribute(pos, idx ? idx.getX(i+2) : i+2).applyMatrix4(m4);
        if (opts.box && !opts.box.intersectsTriangle(triangle)) continue;
        e1.subVectors(triangle.b, triangle.a); e2.subVectors(triangle.c, triangle.a); n.crossVectors(e1, e2);
        const area2 = n.length();
        if (area2 < 1e-4) continue;
        n.divideScalar(area2);
        const d = n.dot(triangle.a);
        // plane key: normal quantised + distance quantised to 3 mm (same-facing only); surfaces further
        // apart than that resolve fine with the logarithmic depth buffer
        const key = `${Math.round(n.x * 50)},${Math.round(n.y * 50)},${Math.round(n.z * 50)},${Math.round(d / 0.003)}`;
        let b = buckets.get(key);
        if (!b) { b = []; buckets.set(key, b); }
        b.push({ p:[triangle.a.clone(), triangle.b.clone(), triangle.c.clone()], src });
        if (++total > (opts.maxTris ?? 3_000_000)) return;
      }
    }
  });

  const res = new Map<string, ZFight>();
  const intersection = new THREE.Vector2();
  for (const [key, tris] of buckets) {
    if (tris.length < 2) continue;
    const srcs = new Set(tris.map((t) => t.src));
    if (srcs.size < 2) continue;
    const [qx, qy, qz] = key.split(',').map(Number);
    const N = new THREE.Vector3(qx, qy, qz).normalize();
    const U = Math.abs(N.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), N).normalize();
    const V = new THREE.Vector3().crossVectors(N, U);
    const to2 = (t: Tri) => t.p.map((p) => [p.dot(U), p.dot(V)] as [number, number]);
    const flat = tris.map(t => ({
      t, q: to2(t), plane: new THREE.Plane().setFromCoplanarPoints(t.p[0], t.p[1], t.p[2]),
    }));
    if (flat.length > 4000) flat.length = 4000;   // keep pathological planes bounded
    for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) {
      const A = flat[i], B = flat[j];
      if (A.t.src === B.t.src) continue;
      const a = overlapArea(A.q, B.q, intersection);
      if (a < minArea) continue;
      // A shared quantised normal and intercept can still put two walls tens of
      // centimetres apart at campus coordinates. Verify both actual planes.
      if (A.t.p.some(p => Math.abs(B.plane.distanceToPoint(p)) > .003) ||
          B.t.p.some(p => Math.abs(A.plane.distanceToPoint(p)) > .003)) continue;
      const k = [A.t.src.replace(/@\d+$/, '@*'), B.t.src.replace(/@\d+$/, '@*')].sort().join(' | ');
      let r = res.get(k);
      if (!r) {
        // Report a point inside the overlap. A vertex of a long wall can be several bays away.
        const p = U.clone().multiplyScalar(intersection.x).addScaledVector(V, intersection.y);
        const [p0, p1, p2] = A.t.p;
        n.crossVectors(e1.subVectors(p1, p0), e2.subVectors(p2, p0));
        p.addScaledVector(N, n.dot(e1.subVectors(p0, p)) / n.dot(N));
        r = { a: A.t.src, b: B.t.src, count: 0, area: 0, at: [p.x, p.y, p.z] };
      }
      r.count++; r.area += a;
      res.set(k, r);
    }
  }
  return [...res.values()].sort((x, y) => y.area - x.area);
}

/** area of intersection of two 2D triangles (Sutherland-Hodgman) */
function overlapArea(a: [number, number][], b: [number, number][], point: THREE.Vector2): number {
  const minx = Math.max(Math.min(a[0][0], a[1][0], a[2][0]), Math.min(b[0][0], b[1][0], b[2][0]));
  const maxx = Math.min(Math.max(a[0][0], a[1][0], a[2][0]), Math.max(b[0][0], b[1][0], b[2][0]));
  const miny = Math.max(Math.min(a[0][1], a[1][1], a[2][1]), Math.min(b[0][1], b[1][1], b[2][1]));
  const maxy = Math.min(Math.max(a[0][1], a[1][1], a[2][1]), Math.max(b[0][1], b[1][1], b[2][1]));
  if (maxx <= minx || maxy <= miny) return 0;
  const ccw = (t: [number, number][]) => ((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) < 0 ? [t[0], t[2], t[1]] : t);
  let out: [number, number][] = ccw(a) as [number, number][];
  const clip = ccw(b) as [number, number][];
  for (let i = 0; i < 3 && out.length; i++) {
    const c1 = clip[i], c2 = clip[(i + 1) % 3];
    const inside = (p: [number, number]) => (c2[0] - c1[0]) * (p[1] - c1[1]) - (c2[1] - c1[1]) * (p[0] - c1[0]) >= 0;
    const inter = (p: [number, number], q: [number, number]): [number, number] => {
      const a1 = c2[1] - c1[1], b1 = c1[0] - c2[0], cc1 = a1 * c1[0] + b1 * c1[1];
      const a2 = q[1] - p[1], b2 = p[0] - q[0], cc2 = a2 * p[0] + b2 * p[1];
      const det = a1 * b2 - a2 * b1;
      return Math.abs(det) < 1e-12 ? p : [(b2 * cc1 - b1 * cc2) / det, (a1 * cc2 - a2 * cc1) / det];
    };
    const inp = out; out = [];
    for (let k = 0; k < inp.length; k++) {
      const P = inp[k], Q = inp[(k + 1) % inp.length];
      const pi = inside(P), qi = inside(Q);
      if (pi) out.push(P);
      if (pi !== qi) out.push(inter(P, Q));
    }
  }
  let s = 0;
  point.set(0, 0);
  for (let i = 0; i < out.length; i++) {
    const [x1, y1] = out[i], [x2, y2] = out[(i + 1) % out.length];
    s += x1 * y2 - x2 * y1;
    point.x += x1; point.y += y1;
  }
  if (out.length) point.multiplyScalar(1 / out.length);
  return Math.abs(s) / 2;
}
