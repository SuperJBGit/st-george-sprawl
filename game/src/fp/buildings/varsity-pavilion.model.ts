import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

const aluminium = 'paint:#b4b8bf', cap = 'paint:#474c55', soffit = 'concrete:#aaa99f';
const column = 'concrete:#deded5', blue = 'paint:#334f87';
const brick = 'longBrick:#a2533d,#936b5a', roof = 'paint:#88867d', up = new Vector3(0,1,0);
const A:V2=[891.94,615.04], B:V2=[915.42,600.43], C:V2=[918.30,605.05], E:V2=[924.37,601.16];
function horizontal(k:Kit, poly:V2[], y:number, mat:string, sign=1) {
  k.face(poly.map(([x,z])=>new Vector3(x,y,z)),mat,new Vector3(0,sign,0));
}
function slab(k:Kit,poly:V2[],lo:number,hi:number,mat:string,top:string) {
  k.prism(poly,lo,hi,mat,top);
  horizontal(k,poly,lo,soffit,-1);
}
function plane(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,mat:string) {
  k.quad(k.at(f,a,y,d),k.at(f,b,y,d),k.at(f,b,h,d),k.at(f,a,h,d),mat,f.n);
}
function curtain(k:Kit,f:Frame,d:number,top:number,stations:number[],levels:number[],tower=false){
  // Opaque bands interrupt the glazing. The cap and sill stand proud of the panes.
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    const stripe=tower && b-a<.54;
    plane(k,f,a,b,.14,top,d,stripe?blue:tower?'clearGlass:#66839d':'clearGlass:#899fa3');
    if(!tower){
      const shade=['paint:#3c5158','paint:#48595b','paint:#405056'][i%3];
      plane(k,f,a,b,.14,top,d-.19,shade);
    }
  }
  for(const t of stations){
    k.boxF(f,Math.max(0,t-.035),.12,t===0||t===f.len?.035:.07,top-.12,d+.008,d+.083,aluminium);
  }
  for(const y of levels)k.boxF(f,0,y,f.len,.065,d+.012,d+.095,aluminium);
}
function railing(k:Kit,f:Frame,lo:number,hi:number,depth:number){
  const iron='paint:#32383b', count=Math.round((hi-lo)/.16);
  for(let i=0;i<=count;i++){
    const t=lo+(hi-lo)*i/count;
    plane(k,f,t-.012,t+.012,.17,1.04,depth,iron);
    k.quad(k.at(f,t,.17,depth-.016),k.at(f,t,.17,depth+.016),k.at(f,t,1.04,depth+.016),k.at(f,t,1.04,depth-.016),iron,f.u);
  }
  for(const y of [.18,1.01])k.boxF(f,lo,y,hi-lo,.043,depth-.025,depth+.025,iron);
  const bays=Math.ceil((hi-lo)/2.4);
  for(let i=0;i<=bays;i++)k.boxF(f,lo+(hi-lo)*i/bays-.03,.03,.06,1.13,depth-.032,depth+.032,iron);
}
function trackBox(k:Kit) {
  const f=k.edge(...A,...B), L=f.len, back=-5.45, floor=3.7;
  const xs=[.87,17.5,L-.62], hs=[8.54,9.37,8.66];
  const slit:V2[]=[[13.42,4.98],[13.68,4.98],[13.68,6.96],[13.42,6.96]];
  const stripe:V2[]=[[17.55,4.04],[L-.49,4.04],[L-.89,8.38],[17.55,9.00]];
  const outline:V2[]=[[0,floor],[L,floor],...xs.map((x,i):V2=>[x,hs[i]]).reverse()];
  const points=(p:V2[],d:number)=>p.map(([t,y])=>k.at(f,t,y,d));
  k.face(points(outline,0),aluminium,f.n,[points(slit,0),points(stripe,0)]);
  k.face(points(outline,back),aluminium,f.n.clone().negate());
  for(const cut of [slit,stripe]){
    const depth=cut===slit?-.18:-.11;
    k.face(points(cut,depth),cut===slit?cap:'glass:#435e81',f.n);
    for(let i=0;i<4;i++){
      const p=cut[i],q=cut[(i+1)%4];
      k.quad(k.at(f,...p,0),k.at(f,...q,0),k.at(f,...q,depth),k.at(f,...p,depth),cap,
        f.u.clone().multiplyScalar(p[1]-q[1]).addScaledVector(up,q[0]-p[0]));
    }
  }
  for(const y of [4.25,5.33,6.64,7.93]){
    k.boxF(f,17.56,y,L-18.24,.24,-.099,-.028,blue);
    k.boxF(f,17.56,y+.242,L-18.24,.035,-.098,-.011,aluminium);
  }
  for(const t of [19.88,22.42,24.98])plane(k,f,t,t+.032,4.05,8.39,-.089,aluminium);
  for(let t=1.65;t<17.45;t+=2.36)plane(k,f,t,t+.024,3.82,8.40,.015,'paint:#89939d');
  for(const y of [4.81,5.97,7.12,8.24])plane(k,f,.87,17.53,y,y+.02,.024,'paint:#949ca2');
  for(let i=1;i<xs.length;i++){
    const a=xs[i-1],b=xs[i],y=hs[i-1],h=hs[i];
    k.quad(k.at(f,a,y),k.at(f,b,h),k.at(f,b,h,back),k.at(f,a,y,back),roof,up);
    k.quad(k.at(f,a,y-.105,.018),k.at(f,b,h-.105,.018),k.at(f,b,h,.018),k.at(f,a,y,.018),cap,f.n);
  }
  for(const t of [0,L]){
    const h=t===0?hs[0]:hs[2], toe=t===0?xs[0]:xs[2];
    k.quad(k.at(f,t,floor),k.at(f,t,floor,back),k.at(f,toe,h,back),k.at(f,toe,h),aluminium,f.u.clone().multiplyScalar(t===0?-1:1));
  }
  // Joints follow the inclined short return rather than floating on a vertical plane.
  const endPoint=(y:number,d:number)=>k.at(f,L-.62*(y-floor)/(hs[2]-floor)+.016,y,d);
  for(const y of [5.19,6.54,7.86])k.quad(endPoint(y,0),endPoint(y,back),endPoint(y+.023,back),endPoint(y+.023,0),'paint:#8f969c',f.u);
  for(const d of [-1.73,-3.52])k.quad(endPoint(floor,d),endPoint(hs[2],d),endPoint(hs[2],d-.023),endPoint(floor,d-.023),'paint:#8f969c',f.u);
  k.quad(k.at(f,0,floor),k.at(f,L,floor),k.at(f,L,floor,back),k.at(f,0,floor,back),soffit,up.clone().negate());
  railing(k,f,.4,19.9,.21);
  railing(k,f,23.75,L-.38,.21);
  // A glazed return closes the sheltered lobby below the silver end.
  const lobbyEnd=L-1.24,corner=k.at(f,lobbyEnd,0,-2.04),rearCorner=k.at(f,lobbyEnd,0,back);
  const east=k.edge(corner.x,corner.z,rearCorner.x,rearCorner.z,[1,-.52]);
  curtain(k,east,0,floor,[0,.52,1.44,2.36,east.len],[.15,2.32,3.46]);
  for(const t of [.52,1.44,2.36])k.boxF(east,t,.15,.074,2.18,.01,.125,column);
  k.boxF(east,.52,2.29,1.92,.10,.01,.13,column);
  const end=k.at(f,lobbyEnd,0,0),front=k.edge(...A,end.x,end.z);
  const bays=Array.from({length:18},(_,i)=>front.len*i/17);
  curtain(k,front,-2.04,floor,bays,[.16,2.32,3.46]);
  // A paired entrance sits in the inner wall, with a visible canopy reveal.
  for(const t of [21.03,21.98,22.93])k.boxF(f,t,.16,.072,2.16,-2.017,-1.91,column);
  k.boxF(f,21.03,2.25,1.97,.105,-2.017,-1.90,column);
  for(const t of [1.3,6.02,10.74,15.46,20.18,24.90,L-.11]){
    const p=k.at(f,t,0,-.40);k.ngon(p.x,p.z,.175,.02,floor,column,10);
  }
}
function stairs(k:Kit){
  const f=k.edge(...C,...E), depth=4.87, top=8.83;
  const corner=k.at(f,f.len,0,-depth), back=k.at(f,0,0,-depth);
  const end=k.edge(...E,corner.x,corner.z,[1,-.25]);
  curtain(k,f,0,top,[0,.74,1.10,2.29,3.48,4.67,5.39,5.85,6.90,f.len],[.15,1.56,3.93,6.76,8.72],true);
  curtain(k,end,0,top,[0,.82,1.18,2.50,3.76,end.len],[.15,1.56,3.93,6.76,8.72],true);
  railing(k,f,.2,f.len-.2,.36);
  const poly:V2[]=[C,E,[corner.x,corner.z],[back.x,back.z]];
  // The enclosed stair core stays entirely inside the outer glass, including at its two corners.
  const core:V2[]=[[.64,-.82],[f.len-.72,-.82],[f.len-.72,-depth+.66],[.64,-depth+.66]].map(([t,d])=>{
    const p=k.at(f,t,0,d);return [p.x,p.z];
  });
  k.prism(core,.08,top-.10,'paint:#798d9d','paint:#8393a0');
  const innerEnd=k.edge(back.x,back.z,...C),rearFace=k.edge(corner.x,corner.z,back.x,back.z);
  for(const side of [innerEnd,rearFace])plane(k,side,0,side.len,.14,top,0,'glass:#526a79');
  slab(k,poly,top,top+.14,aluminium,roof);
  for(let i=0;i<3;i++){
    const t0=i%2===0?.55:5.72,t1=i%2===0?5.72:.55,y=.48+i*2.61;
    k.quad(k.at(f,t0,y,-.34),k.at(f,t1,y+2.5,-.34),k.at(f,t1,y+2.5,-.72),k.at(f,t0,y,-.72),soffit,up);
    k.quad(k.at(f,t0,y,-.34),k.at(f,t1,y+2.5,-.34),k.at(f,t1,y+2.35,-.34),k.at(f,t0,y-.15,-.34),aluminium,f.n);
  }
}
function colonnade(k:Kit){
  const poly:V2[]=[[829.92,609.47],[849.12,616.15],[890.43,616.13],A,[894.53,619.2],[893.74,621.15],[830.04,621.51]];
  slab(k,poly,3.45,3.83,cap,roof);
  for(let x=832.0;x<893;x+=4.61){
    const z=x<849.12?609.47+(x-829.92)*.348:616.14;
    const rear=621.42-(x-830)*.0048;
    k.ngon(x,z+.38,.15,.02,3.45,column,10);
    k.ngon(x,rear-.38,.145,.02,3.45,column,10);
    k.boxF(k.edge(x,z+.12,x,rear-.10),0,3.20,rear-z-.22,.25,-.12,.12,column);
  }
  railing(k,k.edge(849.12,616.15,890.43,616.13),2.8,39.7,.16);
  // The angular Devonshire room conforms to City part 757.
  const west:V2[]=[[833.48,610.4],[833.61,607.09],[841.28,605.58],[845.5,601.37],[847.53,603.37],[848.9,604.5],[851.09,606.11],[848.38,615.36]];
  for(let i=0;i<west.length;i++){
    const p=west[i],q=west[(i+1)%west.length],f=k.edge(...p,...q);
    if(i!==6)plane(k,f,0,f.len,.025,4.39,0,brick);
    else {
      plane(k,f,0,.56,.025,4.39,0,brick);
      plane(k,f,5.74,f.len,.025,4.39,0,brick);
      plane(k,f,.56,5.74,.025,.25,0,brick);
      plane(k,f,.56,5.74,3.15,4.39,0,brick);
      for(const t of [.56,5.74]){
        k.quad(k.at(f,t,.25),k.at(f,t,3.15),k.at(f,t,3.15,-.27),k.at(f,t,.25,-.27),brick,f.u.clone().multiplyScalar(t<1?1:-1));
      }
      for(const y of [.25,3.15])k.quad(k.at(f,.56,y),k.at(f,5.74,y),k.at(f,5.74,y,-.27),k.at(f,.56,y,-.27),cap,up.clone().multiplyScalar(y<1?1:-1));
    }
  }
  k.prism(west,4.39,4.52,cap,roof);
  const f=k.edge(851.09,606.11,848.38,615.36);
  // Shadowed return under the overlapping roof; the entrance hardware is unresolved.
  plane(k,f,.56,5.74,.25,3.15,-.27,'glass:#394b4f');
}
function rear(k:Kit){
  const west:V2[]=[[893.74,621.15],[898.42,618.86],[918.30,606.65],[918.29,621.04],[918.28,621.77],[914.31,621.73],[914.31,620.99],[898.45,621.07]];
  k.prism(west,.026,5.26,brick);
  k.prism(west,5.26,5.43,cap,'paint:#b6ad9a');
  const east:V2[]=[[918.30,606.65],[921.0,609.57],[927.26,605.57],[930.12,605.55],[930.11,604.51],[947.06,604.37],[947.23,620.81],[918.29,621.04]];
  const base:V2[]=east.map(([x,z],i)=>[x,i===4||i===5?z+1.22:z]);
  k.prism(base,.026,3.37,brick);
  k.prism(east,3.37,7.72,'longBrick:#ad5a40,#a26b52');
  horizontal(k,east,3.37,soffit,-1);
  k.prism(east,7.72,7.84,aluminium,'paint:#bdb5a5');
  // The raised, pale-capped red enclosure is visible behind the glazed stair in dp3.
  const shaft:V2[]=[[921.7,613.7],[924.7,613.65],[924.76,619.2],[921.75,619.25]];
  k.prism(shaft,7.84,9.74,brick);
  k.prism(shaft,9.74,9.87,aluminium,roof);
  const north=k.edge(930.11,604.51,947.06,604.37);
  plane(k,north,1.38,4.75,.32,2.95,-1.17,'paint:#483f38');
  const south=k.edge(947.23,620.81,918.29,621.04);
  plane(k,south,6.90,11.75,4.77,5.55,.045,'glass:#4f5655');
}
function build(k:Kit){
  trackBox(k);stairs(k);colonnade(k);rear(k);
}

const views:View[] = [
  {
    "label": "CPCI 296 | track across the field",
    "ref": "https://wsmtp.cpci.ca/images/dir/potm___41/296.jpg",
    "cam": [
      866.78,
      1.65,
      565.335
    ],
    "look": [
      880.802,
      2.124,
      579.589
    ],
    "fov": 49.09,
    "imageSize": [
      830,
      628
    ]
  },
  {
    "label": "CPCI 302 | glass stair and sheltered doors",
    "ref": "https://wsmtp.cpci.ca/images/dir/potm___41/302.jpg",
    "cam": [
      927.538,
      1.339,
      585.236
    ],
    "look": [
      917.668,
      4.389,
      602.361
    ],
    "fov": 49.74,
    "imageSize": [
      955,
      723
    ]
  },
  {
    "label": "CPCI 301 | track curve and colonnade",
    "ref": "https://wsmtp.cpci.ca/images/dir/potm___41/301.jpg",
    "cam": [
      850.653,
      1.65,
      601.994
    ],
    "look": [
      869.434,
      1.711,
      608.869
    ],
    "fov": 47.61,
    "imageSize": [
      832,
      628
    ]
  },
  {
    "label": "Doublespace dp3 | south stadium from the north",
    "ref": "https://www.e-architect.com/wp-content/uploads/2026/09/trinity-college-lawson-centre-sustainability-university-toronto-m170926-dp3.webp",
    "cam": [
      891,
      48,
      495
    ],
    "look": [
      889,
      4,
      611
    ],
    "fov": 62,
    "imageSize": [
      960,
      640
    ]
  },
  {
    "label": "Doublespace dp5 | Devonshire entrance in street context",
    "ref": "https://www.e-architect.com/wp-content/uploads/2026/09/trinity-college-lawson-centre-sustainability-university-toronto-m170926-dp5.webp",
    "cam": [
      812,
      1.7,
      636
    ],
    "look": [
      842,
      3.4,
      629
    ],
    "fov": 65,
    "imageSize": [
      960,
      720
    ]
  },
  {
    "label": "Doublespace dp2 | roof and lane, rotated detail",
    "ref": "https://www.e-architect.com/wp-content/uploads/2026/09/trinity-college-lawson-centre-sustainability-university-toronto-m170926-dp2.webp",
    "cam": [
      908,
      49,
      632
    ],
    "look": [
      925,
      0.2,
      617
    ],
    "fov": 61,
    "imageSize": [
      960,
      660
    ]
  }
];
const facades:BuildingModel["facades"] = [
  {
    "label": "Track-facing silver box and recessed ground glazing",
    "a": [
      891.94,
      615.04
    ],
    "b": [
      915.42,
      600.43
    ],
    "photos": 2
  },
  {
    "label": "Blue stair and brick arena end",
    "a": [
      918.3,
      605.05
    ],
    "b": [
      924.37,
      601.16
    ],
    "photos": 2
  },
  {
    "label": "Trackside open colonnade",
    "a": [
      849.12,
      616.15
    ],
    "b": [
      890.43,
      616.13
    ],
    "photos": 2
  },
  {
    "label": "Devonshire angular terminal",
    "a": [
      851.09,
      606.11
    ],
    "b": [
      848.38,
      615.36
    ],
    "photos": 1
  },
  {
    "label": "South edge of the open canopy",
    "a": [
      830.04,
      621.51
    ],
    "b": [
      893.74,
      621.15
    ],
    "photos": 2
  },
  {
    "label": "South brick rear and roof break",
    "a": [
      947.23,
      620.81
    ],
    "b": [
      918.29,
      621.04
    ],
    "photos": 1
  },
  {
    "label": "Folded roof and east junction",
    "a": [
      915.42,
      600.43
    ],
    "b": [
      918.3,
      605.05
    ],
    "photos": 2
  }
];
export default { name:"Varsity Pavilion", views, facades, build } satisfies BuildingModel;
