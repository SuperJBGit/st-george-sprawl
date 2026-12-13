import * as THREE from 'three';

type XZ = readonly [number, number];
type CutVertex = { x: number; z: number; index: number };

/** Subtract convex, world-XZ ramp openings from existing ground, curbs and paint.
 * Interpolate the original attributes at the cut so the pavement texture meets the lip. */
export function cutParkingGround(root: THREE.Object3D, openings: ReadonlyArray<ReadonlyArray<XZ>>) {
  root.updateWorldMatrix(true, true);
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh) || object instanceof THREE.InstancedMesh) return;
    const mesh = object as THREE.Mesh<THREE.BufferGeometry>;
    const geometry = mesh.geometry;
    geometry.computeBoundingBox();
    const bounds = geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld);
    const cuts = openings.map(ring => {
      const xs = ring.map(p => p[0]), zs = ring.map(p => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minZ = Math.min(...zs), maxZ = Math.max(...zs);
      const area = ring.reduce((a, p, i) => {
        const q = ring[(i + 1) % ring.length];
        return a + p[0]*q[1] - q[0]*p[1];
      }, 0);
      return { ring, sign: Math.sign(area), minX, maxX, minZ, maxZ };
    }).filter(c => c.maxX > bounds.min.x && c.minX < bounds.max.x && c.maxZ > bounds.min.z && c.minZ < bounds.max.z);
    if (!cuts.length) return;

    const pos = geometry.getAttribute('position'), original = geometry.index;
    const attrs = Object.entries(geometry.attributes).map(([name, attr]) => ({name, attr, added: [] as number[]}));
    const matrix = mesh.matrixWorld.elements, indices: number[] = [];
    const vertex = (i: number): CutVertex => {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      return {index:i, x:matrix[0]*x+matrix[4]*y+matrix[8]*z+matrix[12],
        z:matrix[2]*x+matrix[6]*y+matrix[10]*z+matrix[14]};
    };
    let vertexCount = pos.count;
    function crossing(a: CutVertex, b: CutVertex, t: number): CutVertex {
      if (t < 1e-8) return a;
      if (t > 1-1e-8) return b;
      for (const {attr, added} of attrs) {
        for (let k=0; k<attr.itemSize; k++) {
          const read = (i: number) => i<pos.count ? attr.getComponent(i,k) : added[(i-pos.count)*attr.itemSize+k];
          const v = read(a.index);
          added.push(v + (read(b.index)-v)*t);
        }
      }
      return {index:vertexCount++, x:a.x+(b.x-a.x)*t, z:a.z+(b.z-a.z)*t};
    }
    function subtract(poly: CutVertex[], cut: typeof cuts[number]) {
      const outside: CutVertex[][] = [];
      let rest = poly;
      for (let j=0; j<cut.ring.length && rest.length; j++) {
        const [x,z]=cut.ring[j], [qx,qz]=cut.ring[(j+1)%cut.ring.length];
        const side = (p: CutVertex) => cut.sign*((qx-x)*(p.z-z)-(qz-z)*(p.x-x));
        const ds = rest.map(side);
        if (ds.every(d=>d>=-1e-8)) continue;
        if (ds.every(d=>d<=1e-8)) { outside.push(rest); return outside; }
        const insidePart: CutVertex[] = [], outsidePart: CutVertex[] = [];
        for (let i=0; i<rest.length; i++) {
          const k=(i+1)%rest.length, a=rest[i], da=ds[i], db=ds[k];
          if (da>=-1e-8) insidePart.push(a);
          if (da<=1e-8) outsidePart.push(a);
          if ((da>1e-8 && db < -1e-8) || (da < -1e-8 && db>1e-8)) {
            const v=crossing(a,rest[k],da/(da-db));
            insidePart.push(v); outsidePart.push(v);
          }
        }
        if (outsidePart.length>=3) outside.push(outsidePart);
        rest=insidePart;
      }
      return outside;
    }

    let changed=false;
    const count=original?.count ?? pos.count;
    const groups=geometry.groups.length ? geometry.groups : [{start:0,count,materialIndex:0}];
    const newGroups: typeof geometry.groups=[];
    for (const group of groups) {
      const start=indices.length;
      for (let i=group.start; i<Math.min(count,group.start+group.count); i+=3) {
        const a=vertex(original?.getX(i) ?? i), b=vertex(original?.getX(i+1) ?? i+1), c=vertex(original?.getX(i+2) ?? i+2);
        const nearby=cuts.filter(r=>Math.max(a.x,b.x,c.x)>=r.minX && Math.min(a.x,b.x,c.x)<=r.maxX &&
          Math.max(a.z,b.z,c.z)>=r.minZ && Math.min(a.z,b.z,c.z)<=r.maxZ);
        if (!nearby.length) { indices.push(a.index,b.index,c.index); continue; }
        const tri=[a,b,c];
        let parts=[tri];
        for (const cut of nearby) parts=parts.flatMap(poly=>subtract(poly,cut));
        if (parts.length!==1 || parts[0]!==tri) changed=true;
        for (const poly of parts) for(let j=1; j+1<poly.length; j++) indices.push(poly[0].index,poly[j].index,poly[j+1].index);
      }
      newGroups.push({start,count:indices.length-start,materialIndex:group.materialIndex});
    }
    if (!changed) return;
    for (const {name,attr,added} of attrs) {
      if (!added.length) continue;
      const values=new Float32Array(vertexCount*attr.itemSize);
      for(let i=0;i<pos.count;i++) for(let j=0;j<attr.itemSize;j++) values[i*attr.itemSize+j]=attr.getComponent(i,j);
      values.set(added,pos.count*attr.itemSize);
      geometry.setAttribute(name,new THREE.BufferAttribute(values,attr.itemSize));
    }
    geometry.setIndex(indices);
    if (geometry.groups.length) geometry.groups=newGroups;
  });
}
