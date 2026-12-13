// Cast outward from both sidewalks. The nearest footprint owns the frontage,
// including unnamed footprints which can screen a named building behind them.
export function corridorBuildings(world, streets = ['St. George Street', 'Harbord Street'], options = {}) {
  const buildings = world.buildings.map(b => {
    const ring = b.r[0];
    const xs = ring.filter((_, i) => i % 2 === 0), zs = ring.filter((_, i) => i % 2);
    return { name: b.n, ring, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
  });
  const result = new Map();
  for (const street of streets) {
    const lengths = new Map();
    for (const road of world.roads.filter(r => r.n === street)) {
      const p = road.p;
      for (let i = 2; i < p.length; i += 2) {
        const dx = p[i]-p[i-2], dz = p[i+1]-p[i-1], length = Math.hypot(dx,dz);
        const steps = Math.ceil(length/4);
        for (let j = 0; j < steps; j++) {
          const t = (j+.5)/steps, x = p[i-2]+dx*t, z = p[i-1]+dz*t;
          if (x < options.minX || x > options.maxX) continue;
          for (const sign of [-1,1]) {
            const vx = -sign*dz/length, vz = sign*dx/length;
            let nearest = 65, owner;
            for (const b of buildings) {
              if (x+65<b.x0 || x-65>b.x1 || z+65<b.z0 || z-65>b.z1) continue;
              const r = b.ring;
              for (let k=0, prev=r.length-2; k<r.length; prev=k,k+=2) {
                const ex=r[k]-r[prev], ez=r[k+1]-r[prev+1], det=vx*ez-vz*ex;
                if (Math.abs(det)<1e-8) continue;
                const ax=r[prev]-x, az=r[prev+1]-z;
                const distance=(ax*ez-az*ex)/det, fraction=(ax*vz-az*vx)/det;
                if (distance>=0 && distance<nearest && fraction>=0 && fraction<=1) {
                  nearest=distance; owner=b.name;
                }
              }
            }
            if (owner) lengths.set(owner,(lengths.get(owner)??0)+length/steps);
          }
        }
      }
    }
    for (const [name,length] of lengths) if (length >= (options.minFrontage ?? 8)) {
      if (!result.has(name)) result.set(name,[]);
      result.get(name).push(street);
    }
  }
  return result;
}

// Outer carriageways, in metres in the baked campus grid.
export function collegeFrontages(world) {
  return corridorBuildings(world, ['College Street'], {minX:377, maxX:1196, minFrontage:0});
}

export function northOfBloorBuildings(world) {
  const roads = world.roads.filter(r => /^Bloor Street(?: West| East)?$/.test(r.n));
  const streetNames = [...new Set(roads.map(r => r.n))];
  const exempt = new Set(corridorBuildings(world, streetNames, {minFrontage:0}).keys());
  const segments = roads.flatMap(({p}) => {
    const result = [];
    for (let i = 2; i < p.length; i += 2) result.push(p.slice(i-2,i+2));
    return result;
  });
  const north = new Set();
  for (const b of world.buildings) {
    if (!b.n || exempt.has(b.n)) continue;
    const ring = b.r[0];
    let entirelyNorth = true;
    for (let i = 0; i < ring.length && entirelyNorth; i += 2) {
      const x = ring[i], z = ring[i+1];
      let boundary = Infinity;
      for (const [x0,z0,x1,z1] of segments) {
        if (x0 === x1 || x < Math.min(x0,x1) || x > Math.max(x0,x1)) continue;
        boundary = Math.min(boundary,z0+(x-x0)*(z1-z0)/(x1-x0));
      }
      entirelyNorth = Number.isFinite(boundary) && z < boundary;
    }
    if (entirelyNorth) north.add(b.n);
    else { north.delete(b.n); exempt.add(b.n); }
  }
  return north;
}
