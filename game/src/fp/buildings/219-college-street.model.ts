import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// 219 Cawthra Mansions, City 2665. The garden and drive are independent.
const buff='brick:#d4ba93,#c8ae8b', quo='brick:#a58b69,#b49874';
const base='paint:#f3e5c5', limestone='paint:#b8afa0', trim='paint:#e2dfd2';
const metal='paint:#24272a', shade='paint:#676760', glass='glass:#424643';
const north={label:'219 College window stack',a:[650.30,1460.10] as V2,b:[661.09,1460.27] as V2,photos:3};
const west={label:'219 Ross garden and stair',a:north.a,b:[649.57,1512.06] as V2,photos:5};

function elevation(k:Kit,F:Frame,isNorth:boolean){
  const L=F.len;
  function box(t:number,y:number,w:number,h:number,b:number,d:number,m:string){
    k.boxF(F,t,y,w,h,b,d,m);
  }
  box(-.29,.003,L+.57,2.047,-.19,.29,base);
  box(-.26,2.05,L+.51,9.16,-.18,.26,buff);
  for(const [y,h,p] of [[2.063,.09,.34],[8.84,.105,.36],[10.56,.15,.39],[10.95,.17,.56],[11.12,.105,.61]])
    box(-p,y,L+2*p,h,.255,p,y<9?limestone:trim);
  for(let i=0;i<Math.floor(L/.45);i++)box(i*.45,10.71,.155,.24,.258,.495,trim);
  for(let i=0;i<24;i++){
    const w=i%2?.65:.88;
    for(const t of [-.32,L+.32-w])box(t,2.16+i*.346,w,.326,.255,.322,quo);
  }
  function sash(c:number,y:number,w:number,h:number,depth=.26,cols=2){
    const t=c-w/2;
    box(t,y,w,h,depth,depth+.025,glass);
    const edge=depth+.13;
    for(const a of [t-.055,t+w])box(a,y-.04,.055,h+.09,depth,edge,shade);
    box(t,y+h,w,.055,depth,edge,shade);
    box(t-.115,y-.11,w+.23,.11,depth,edge+.075,limestone);
    for(let j=0;j<=cols;j++)box(t+(w-.04)*j/cols,y,.04,h,depth+.025,depth+.061,trim);
    for(const dy of [0,h*.5,h-.04])box(t,y+dy,w,.04,depth+.026,depth+.064,trim);
  }
  function arch(c:number,w:number,y:number,top:number){
    const pts=k.outline(c-w/2,y,w,top-y,'round');
    k.face(pts.map(([t,h])=>k.at(F,t,h,.32)),base,F.n);
    const outer=k.outline(c-w/2,y,w,top-y,'round',.09);
    const ring=(p:V2[])=>p.map(([t,h])=>k.at(F,t,h,.385));
    k.face(ring(outer),limestone,F.n,[ring(pts)]);
    for(const [path,z] of [[outer,.258],[pts,.32]] as const){
      path.forEach(([a,b],i)=>{
        const [u,v]=path[(i+1)%path.length];
        const n=F.u.clone().multiplyScalar(v-b).setY(a-u);
        k.quad(k.at(F,a,b,z),k.at(F,u,v,z),k.at(F,u,v,.385),k.at(F,a,b,.385),limestone,path===pts?n.negate():n);
      });
    }
  }
  if(isNorth){
    const c=L/2;
    sash(c,.39,1.03,1.39,.29);
    arch(c,1.25,2.25,8.14);
    for(const y of [2.91,6.03])sash(c,y,1.03,1.52,.32);
    box(c-.51,4.7,1.02,1.12,.321,.345,trim);
    sash(c,9.01,1.04,1.48);
    box(c-.485,9.81,.97,.62,.33,.34,trim);
    box(L-.89,2.69,.73,.21,.33,.36,'paint:#235a48');
    box(L-1.57,4.96,.84,.37,.26,.31,'paint:#235a48');
    for(const y of [5.06,5.18])box(L-1.48,y,.65,.023,.31,.32,trim);
    return;
  }
  // Width changes and blind heads visible through bare trees, February 2018.
  const centres=[2.35,6.25,9.17,11.35,14.42,18.57,22.05,24.32,27.32,29.54,33.02,36.65,39.36,41.93,45.14,49.18];
  const widths=[1.76,1.68,.96,.96,1.79,1.74,.72,1.1,1.1,.72,1.74,1.05,.89,1.03,1.72,1.76];
  centres.forEach((c,i)=>{
    const w=widths[i],small=w<1,arched=[1,5,7,8,10,14].includes(i);
    const cols=w<.85?1:2;
    if(arched)arch(c,w+.56,2.26,5.39);
    if(i===1||i===12){
      const floor=i===1?.012:1.1, width=i===1?1.68:1.04;
      box(c-width/2,floor,width,2.02,.26,.38,metal);
      box(c-width/2+.09,floor+.79,width-.18,1.09,.38,.39,glass);
      box(c-.02,floor+.04,.04,1.94,.39,.41,shade);
      box(c+.17,floor+.87,.06,.23,.4,.46,trim);
    }else sash(c,small?.54:.31,w,small?1.05:1.43,.29,cols);
    if(i!==12)sash(c,small?3.18:2.92,w,small?1.03:1.46,arched?.32:.26,cols);
    else sash(c,4.25,.78,1.02,.26,1);
    sash(c,small?6.31:6.02,w,small?1.04:1.45,.26,cols);
    sash(c,small?9.29:9.07,w,small?1.02:1.34,.26,cols);
  });
  // Landing and open bars. Descend toward the drive.
  box(38.52,.012,4.33,.963,.27,1.93,limestone);
  box(38.45,.975,4.47,.125,.27,2.02,base);
  box(38.48,2.04,4.42,.055,1.94,2,metal);
  for(let i=0;i<29;i++)box(38.5+i*.156,1.1,.029,.94,1.95,1.99,metal);
  for(let i=0;i<6;i++){
    const t=42.92+i*.31,y=(6-i)*1.1/7;
    box(t,.01,.31,y-.01,.45,1.99,limestone);
    for(const z of [.46,1.935])box(t+.02,y,.045,1.06,z,z+.04,metal);
  }
  for(const z of [.47,1.96])for(const dz of [-.018,.018])
    k.quad(k.at(F,42.86,2.1,z+dz),k.at(F,44.69,1.14,z+dz),k.at(F,44.69,1.21,z+dz),k.at(F,42.86,2.17,z+dz),metal,F.n.clone().multiplyScalar(dz));
}

function garden(k:Kit){
  // October 2020 corner and February 2018 Ross. Keep street trees 3155 and 3140.
  function crown(x:number,z:number,y:number,r:number,mat:string){
    const p=k.edge(x,z,x+1,z);
    function point(i:number,j:number){
      const theta=i*Math.PI/4+j*.22,rad=r*[0,.86,1,.71,0][j]*(1+.24*Math.sin(7*(i%8)+j));
      return k.at(p,Math.cos(theta)*rad,y+r*[-.96,-.55,.06,.76,1.13][j],Math.sin(theta)*rad);
    }
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
      const n=point(i+.5,2).sub(k.at(p,0,y)).setY(j-1.5);
      if(j>0)k.face([a,b,c],mat,n);
      if(j<3)k.face([a,c,d],mat,n);
    }
  }
  for(const [x,z,y,r] of [[647.19,1458.1,9.9,3.3],[644.6,1480.62,7.28,3.6],[644.4,1492.32,6.44,3.22]]){
    k.ngon(x,z,.195,.005,y-.9,'paint:#635241',7);
    for(let i=0;i<7;i++){
      const theta=i*2.4,dx=Math.cos(theta)*r*.58,dz=Math.sin(theta)*r*.58;
      const p=k.edge(x,z,x+dx,z+dz);
      const a=k.at(p,0,y*.39),b=k.at(p,p.len,y-.22+(i%3)*.52);
      for(const s of [-1,1]){
        const v=p.n.clone().multiplyScalar(s);
        k.quad(a.clone().addScaledVector(p.u,-.1),a.clone().addScaledVector(p.u,.1),b.clone().addScaledVector(p.u,.042),b.clone().addScaledVector(p.u,-.042), 'paint:#635241',v);
      }
      crown(x+dx,z+dz,y-1.12+i*.43,r*(.46+.07*(i%3)),['paint:#6e803f','paint:#7b8f4a','paint:#627939'][i%3]);
    }
    crown(x,z,y+1.6,r*.63,'paint:#758744');
  }
  // Lower clipped shrubs at the west foundation, stopping short of both doors.
  for(let i=0;i<7;i++){
    const z=1470+i*3.35;
    k.box({cx:649.1-.05*i,cz:z,w:.65,d:2.9,rot:.014},.015,.33+i%3*.055,'paint:#596339','paint:#657342');
  }
  // Open hoop rails, with a gap at the basement access and stair.
  const iron='paint:#272926';
  function rail(a:V2,b:V2){
    const F=k.edge(...a,...b),n=Math.round(F.len/.27),pitch=F.len/n;
    function bar(t:number,y:number,w:number,h:number,d:number){
      const p=k.at(F,t+w/2,0);
      k.box({cx:p.x,cz:p.z,w,d,rot:Math.atan2(F.u.z,F.u.x)},y,y+h,iron,iron);
    }
    for(const y of [.13,.89])bar(0,y,F.len,.035,.04);
    function strip(t:number,y:number,u:number,v:number){
      const side=F.n.clone();
      for(const s of [-1,1]){
        const z=.012*s;
        k.quad(k.at(F,t,y,z),k.at(F,u,v,z),k.at(F,u+.024,v-.008,z),k.at(F,t+.024,y-.008,z),iron,side.clone().multiplyScalar(s));
      }
    }
    for(let j=0;j<n;j++){
      const t=j*pitch;
      bar(t,.025,.026,.948,0.032);
      bar(t+pitch*.67,.025,.026,.948,0.032);
      strip(t,.973,t+.045,1.046);
      bar(t+.045,1.027,pitch*.67-.063,.022,0.02);
      strip(t+pitch*.67,.973,t+pitch*.67-.045,1.046);
      if(j%8===0)bar(t-.012,.01,.049,1.064,0.06);
    }
  }
  rail([660.7,1456.4],[646.9,1456.2]);
  rail([646.9,1456.2],[644.1,1459.1]);
  rail([644.1,1459.1],[644.04,1465.1]);
  rail([644,1467.8],[643.68,1500.6]);
  rail([643.68,1500.6],[646.74,1500.66]);
  for(const [x,z,w,h] of [[652.5,1459.18,2.9,.47],[658.8,1459.24,2.35,.48],[648.5,1462.4,1.8,.67],[648.53,1507.65,1.15,.39]]){
    k.box({cx:x,cz:z,w,d:.63,rot:0},.015,h,'paint:#596339','paint:#657342');
  }
  for(let i=0;i<8;i++)k.box({cx:645.25-i*.05,cz:1482+i*2.42,w:.83,d:2.39,rot:.014},.012,.68+(i%3)*.035,'paint:#5e633b','paint:#707847');
}

const model:BuildingModel={
  name:'219 College Street',overlay:true,facades:[north,west],
  views:[
    {"label":"College westward","lat":43.6585623,"lon":-79.3967784,"heading":206,"pitch":2,"eye":2.55,"fov":111,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=YWFMeTwG53VTQz5ZTJCtAg&heading=206&pitch=2&fov=75"},
    {"label":"North stack","lat":43.6585623,"lon":-79.3967784,"heading":166,"pitch":0,"eye":2.55,"fov":117,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=YWFMeTwG53VTQz5ZTJCtAg&heading=165&pitch=2&fov=80"},
    {"label":"NW October","lat":43.6584335,"lon":-79.3969758,"heading":135,"pitch":7,"eye":2.55,"fov":113,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=RKTchLreTIqz-bghlWhh1g&heading=139&pitch=7&fov=90"},
    {"label":"Ross summer","lat":43.6583823,"lon":-79.3970462,"heading":139,"pitch":7,"eye":2.55,"fov":114,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=CHBraW7fVC10kPxKo8qF9g&heading=139&pitch=7&fov=75"},
    {"label":"Stair October","lat":43.657962,"lon":-79.39682,"heading":78,"pitch":4,"eye":2.55,"fov":120,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=4cBFh_aNZsfi7rK9QGYCBg&heading=75&pitch=7&fov=86"},
    {"label":"Middle October","lat":43.6581078,"lon":-79.396879,"heading":90,"pitch":4,"eye":2.55,"fov":111,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=XRxnk7p1D9zt63ROP9_8fA&heading=90&pitch=7&fov=75"},
    {"label":"February 2018","lat":43.6581286,"lon":-79.3968865,"heading":90,"pitch":4,"eye":2.55,"fov":111,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=MJ9i_nDbv_H7EqQhJq46YQ&heading=90&pitch=7&fov=75"},
    {"label":"February northward","lat":43.6581286,"lon":-79.3968865,"heading":43,"pitch":4,"eye":2.55,"fov":111,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=MJ9i_nDbv_H7EqQhJq46YQ&heading=42.58&pitch=6.88&fov=75"},
    {"label":"Low NW","cam":[644,1.2,1454],"look":[653,3.5,1463],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=RKTchLreTIqz-bghlWhh1g&heading=139&pitch=7&fov=90","fov":92,"imageSize":[900,600]},
    {"label":"Reverse stair","cam":[643,1.2,1512],"look":[649,2.1,1498],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=4cBFh_aNZsfi7rK9QGYCBg&heading=75&pitch=7&fov=86","fov":92,"imageSize":[900,600]},
    {"label":"Soffit","cam":[647.2,0.45,1463.8],"look":[650,7,1464],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=RKTchLreTIqz-bghlWhh1g&heading=139&pitch=7&fov=90","fov":92,"imageSize":[900,600]},
    {"label":"Court corner","cam":[663,1.2,1455],"look":[659,3,1460],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=YWFMeTwG53VTQz5ZTJCtAg&heading=165&pitch=2&fov=80","fov":92,"imageSize":[900,600]},
  ],
  build(k){
    elevation(k,k.edge(...north.a,...north.b,[0,-1]),true);
    elevation(k,k.edge(...west.a,...west.b,[-1,0]),false);
    garden(k);
  },
};
export default model;