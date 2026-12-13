import * as THREE from 'three';

type XZ=readonly [number,number];
type Ring=readonly XZ[];
type Height=(x:number,z:number)=>number;
export type PavingProfile=ReturnType<typeof pavingProfile>;

function inRing(x:number,z:number,ring:Ring) {
  return ring.every(([a,b],i)=>{
    const [c,d]=ring[(i+1)%ring.length];
    return (c-a)*(z-b)-(d-b)*(x-a)>=-.000001;
  });
}
// Both review patches share the same grade at their seam. Only exterior edges blend
// back to the original road profile. Split partially shared edges at the neighbour's corner.
const westMouths=[[1287.2,1291.1],[1329.25,1332.55],[1347.2,1352.4],[1393.0,1397.55]];
const eastMouths=[[1307.39,1317.39],[1381.1,1385.65]];
export function pavingProfile(rings:readonly Ring[],original:Height){
  const ends=rings.flat(), edges:{x:number;z:number;dx:number;dz:number;len2:number}[]=[];
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],dx=u-x,dz=v-z,len=Math.hypot(dx,dz);
    const ts=[0,1];
    for(const [a,b] of ends){
      if(Math.abs((a-x)*dz-(b-z)*dx)>.0001*len)continue;
      const t=((a-x)*dx+(b-z)*dz)/(len*len);
      if(t>.00001&&t<.99999)ts.push(t);
    }
    ts.sort((a,b)=>a-b);
    for(let j=1;j<ts.length;j++){
      const t=ts[j-1],dt=ts[j]-t;if(dt<.00001)continue;
      const m=t+dt/2,mx=x+dx*m+.001*dz/len,mz=z+dz*m-.001*dx/len;
      if(rings.some(other=>inRing(mx,mz,other)))continue;
      edges.push({x:x+t*dx,z:z+t*dz,dx:dt*dx,dz:dt*dz,len2:dt*dt*len*len});
    }
  }
  const limit=1.24;
  function y(x:number,z:number,walk?:boolean){
    const centre=z<1304.4?881.49+(z-1310)*.009:z<=1322.2?881.49+(z-1310)*.005:881.551+(z-1322.2)*.0093;
    const trough=.014+Math.min(3.35,Math.abs(x-centre))*.009;
    // The cobble channel stops at the gate row. The plaza and cycle crossing read as flat.
    const west=x<centre, onWalk=walk ?? (west?x<=centre-3.32:x>=centre+3.31);
    let curb=onWalk?(west?.065:.045):0;
    // Protect the flat table at gate level, and the public mouths visible in the 2025 plan.
    for(const [a,b] of west?westMouths:eastMouths){
      const away=Math.max(a-z,z-b,0);curb*=THREE.MathUtils.smoothstep(away,0,1.45);
    }
    const design=THREE.MathUtils.lerp(trough+curb,.024,THREE.MathUtils.smoothstep(z,1425.1,1428.04));
    let distance=limit;
    for(const e of edges){
      const a=x-e.x,b=z-e.z;
      const t=THREE.MathUtils.clamp((a*e.dx+b*e.dz)/e.len2,0,1);
      distance=Math.min(distance,Math.hypot(a-e.dx*t,b-e.dz*t));
    }
    return distance>=limit?design:THREE.MathUtils.lerp(original(x,z),design,THREE.MathUtils.smoothstep(distance,0,limit));
  }
  const ramps=[...westMouths,...eastMouths].flatMap(([a,b])=>[a-1.45,a-.72,a,b,b+.72,b+1.45]);
  const stations=[...new Set(ends.flatMap(([,z])=>[-1.24,-.75,-.3,0,.3,.75,1.24].map(d=>z+d)).concat(ramps,[1425.1,1426.6,1428.04]))];
  return {y,stations,contains:(x:number,z:number)=>x>=850&&x<=900&&z>=1267&&z<=1441 && rings.some(r=>inRing(x,z,r))};
}

type Vertex=(x:number,z:number,y:number)=>number;
// Generate the colour surface and the contact triangles together. Extra lateral samples
// resolve retained curb arrises at perimeter joins without tessellating the whole corridor finely.
export function pavingPanel(p:PavingProfile,z0:number,z1:number,l0:number,r0:number,l1:number,r1:number,
  vertex:Vertex,indices:number[],walk?:boolean){
  const zs=[z0,z1,...p.stations.filter(z=>z>z0+.0001&&z<z1-.0001)];
  for(let z=Math.ceil(z0/2)*2;z<z1;z+=2)if(z>z0+.0001)zs.push(z);
  const rows=[...new Set(zs)].sort((a,b)=>a-b);
  const width=Math.max(r0-l0,r1-l1);
  if(width<.00001)return;
  const at=(z:number,t:number)=>THREE.MathUtils.lerp(THREE.MathUtils.lerp(l0,l1,(z-z0)/(z1-z0)),THREE.MathUtils.lerp(r0,r1,(z-z0)/(z1-z0)),t);
  const n=Math.max(1,Math.ceil(width/.48)),ts=new Set(Array.from({length:n+1},(_,i)=>i/n));
  for(const z of [z0,z1])for(let j=0;j<n;j++){
    const a=j/n,b=(j+1)/n,ya=p.y(at(z,a),z,walk),yb=p.y(at(z,b),z,walk),segments=Math.ceil(width/n/.025);
    for(let k=1;k<segments;k++){
      const t=k/segments,frac=a+(b-a)*t;
      if(Math.abs(p.y(at(z,frac),z,walk)-THREE.MathUtils.lerp(ya,yb,t))>.002)ts.add(frac);
    }
  }
  const columns=[...ts].sort((a,b)=>a-b);let last:number[]|undefined;
  for(const z of rows){
    const row=columns.map(t=>{const x=at(z,t);return vertex(x,z,p.y(x,z,walk));});
    if(last)for(let i=1;i<row.length;i++)indices.push(last[i-1],row[i-1],last[i],last[i],row[i-1],row[i]);
    last=row;
  }
}

// Two coincident plan edges with distinct heights form a true vertical face.
// At lowered mouths the two edges meet and the degenerate face is omitted.
export function curbFace(p:PavingProfile,start:number,end:number,xAt:(z:number)=>number,
    west:boolean,vertex:Vertex,indices:number[]){
  const stops=[start,end,...p.stations.filter(z=>z>start&&z<end)];
  for(let z=Math.ceil(start/2)*2;z<end;z+=2)if(z>start)stops.push(z);
  const rows=[...new Set(stops)].sort((a,b)=>a-b);let prev:number[]|undefined;
  for(const z of rows){
    const x=xAt(z),lo=p.y(x,z,false),hi=p.y(x,z,true);
    const curr=[vertex(x,z,lo),vertex(x,z,hi),hi-lo];
    if(prev && (prev[2]>.00001||hi-lo>.00001)){
      if(west)indices.push(prev[0],prev[1],curr[0],prev[1],curr[1],curr[0]);
      else indices.push(prev[0],curr[0],prev[1],prev[1],curr[0],curr[1]);
    }
    prev=curr;
  }
}
