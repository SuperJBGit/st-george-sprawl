// Find long runs with no mapped facade. These are research leads: verify the mesh before modelling.
export function missingWallRuns(rings, markers) {
  const runs=[];
  for (const [ringIndex,ring] of rings.entries()) {
    for (let i=0;i<ring.length;i+=2) {
      const a=[ring[i],ring[i+1]], j=(i+2)%ring.length;
      const dx=ring[j]-a[0], dz=ring[j+1]-a[1], length=Math.hypot(dx,dz);
      if (length<6) continue;
      const ux=dx/length, uz=dz/length, spans=[];
      for (const m of markers) {
        if (!Array.isArray(m.a) || !Array.isArray(m.b)) continue;
        const cross=p=>Math.abs((p[0]-a[0])*uz-(p[1]-a[1])*ux);
        if (cross(m.a)>2 || cross(m.b)>2) continue;
        const along=p=>(p[0]-a[0])*ux+(p[1]-a[1])*uz;
        const x=along(m.a), y=along(m.b);
        if (Math.abs(y-x)<0.85*Math.hypot(m.b[0]-m.a[0],m.b[1]-m.a[1])) continue;
        const lo=Math.max(0,Math.min(x,y)),hi=Math.min(length,Math.max(x,y));
        if(hi>lo)spans.push([lo,hi]);
      }
      spans.sort((x,y)=>x[0]-y[0]);let end=0;
      const point=t=>[Math.round(a[0]+ux*t),Math.round(a[1]+uz*t)];
      for(const [lo,hi] of [...spans,[length,length]]) {
        if(lo-end>=6)runs.push({a:point(end),b:point(lo),length:lo-end,ringIndex});
        end=Math.max(end,hi);
      }
    }
  }
  return runs.sort((a,b)=>b.length-a.length);
}
