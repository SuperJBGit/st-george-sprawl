import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// 211 Cawthra Mansions, City 2666. The garden and drive are independent.
const buff='brick:#d4ba93,#c8ae8b', quo='brick:#a58b69,#b49874';
const base='paint:#f3e5c5', limestone='paint:#b8afa0', trim='paint:#e2dfd2';
const metal='paint:#24272a', shade='paint:#676760', glass='glass:#424643';
const north={label:'211 College stack and plaque',a:[709.88,1461.02] as V2,b:[720.68,1461.17] as V2,photos:3};
const east={label:'211 Beverley stair and garden',a:north.b,b:[720.06,1513.03] as V2,photos:4};
const west={label:'211 court and pediment',a:north.a,b:[709.26,1512.98] as V2,photos:4};
const south={label:'211 driveway end',a:west.b,b:east.b,photos:1};

function elevation(k:Kit,F:Frame,wall:typeof north){
  const L=F.len;
  function box(t:number,y:number,w:number,h:number,b:number,d:number,m:string){
    k.boxF(F,t,y,w,h,b,d,m);
  }
  box(-.29,.003,L+.57,2.047,-.19,.29,base);
  box(-.26,2.05,L+.51,9.08,-.18,.26,buff);
  for(const [y,h,p] of [[2.063,.09,.34],[8.84,.105,.36],[10.56,.15,.39],[10.95,.17,.56],[11.12,.06,.61]])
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

  function angle(t:number,y:number,u:number,v:number,z:number,thick:number,mat:string){
    const a=k.at(F,t,y,z),b=k.at(F,u,v,z);
    const P=k.edge(a.x,a.z,b.x,b.z),h=thick/2;
    for(const sign of [-1,1]){
      const n=P.n.clone().multiplyScalar(sign);
      k.quad(k.at(P,0,y-h,h*sign),k.at(P,P.len,v-h,h*sign),k.at(P,P.len,v+h,h*sign),k.at(P,0,y+h,h*sign),mat,n);
      k.quad(k.at(P,0,y+h*sign,-h),k.at(P,0,y+h*sign,h),k.at(P,P.len,v+h*sign,h),k.at(P,P.len,v+h*sign,-h),mat,n.set(0,sign,0));
    }
  }
  if(wall===north){
    const c=L/2;
    sash(c,.39,1.03,1.39,.29);
    arch(c,1.25,2.25,8.14);
    for(const y of [2.91,6.03])sash(c,y,1.03,1.52,.32);
    box(c-.51,4.7,1.02,1.12,.321,.345,trim);
    sash(c,9.01,1.04,1.48);
    box(c-.485,9.81,.97,.62,.33,.34,trim);
    box(.12,2.69,.73,.255,.33,.36,'paint:#235a48');
    box(.73,4.96,.84,.37,.26,.31,'paint:#235a48');
    for(const y of [5.06,5.18])box(.82,y,.65,.023,.31,.32,trim);
    // Facing north, the number reads from the high t end.
    for(const t of [.32,.46])box(t,2.74,.024,.154,.36,.375,trim);
    for(const y of [2.74,2.81,2.88])box(.57,y,.115,.017,.36,.375,trim);
    box(.57,2.82,.016,.06,.36,.375,trim);
    box(.67,2.75,.016,.06,.36,.375,trim);
    return;
  }
  if(wall===south){
    // Single narrow stack in the May 2016 oblique. No underground geometry.
    for(const y of [.34,2.92,6.02,9.04])sash(5.35,y,1.03,1.39,y<1?.29:.26);
    box(4.64,2.23,1.42,6.56,.26,.289,limestone);
    for(const t of [6.22,10.36])box(t,.012,.12,1.83,.28,1.55,metal);
    box(6.21,1.84,4.28,.12,.21,1.67,shade);
    for(const t of [6.61,7.66,8.73,9.65]){
      box(t,.01,.71,.82,.46,1.17,'paint:#304354');
      box(t-.04,.83,.79,.09,.43,1.2,metal);
    }
    return;
  }
  if(wall===west){
    // April 2014. The first three openings lead to the projecting entry stack.
    const positions=[2.32,4.98,7.64,13.72,16.55,19.03,21.52,24.64,27.57,29.38,32.8,35.95,38.36,41.02,43.43,46.62,49.69];
    positions.forEach((c,i)=>{
      const w=[1,4,6,8,11,14].includes(i)?.66:[0,2,5,7,10,15].includes(i)?1.29:1.03;
      const blind=i===1||i===3;
      if(blind)arch(c,w+1,2.24,5.45);
      for(const y of [.39,2.93,6.02,9.04]){
        const small=w<.9;
        sash(c,y+(small?.21:0),w,small?1.05:1.4,y<1?.29:blind&&y<5?.32:.26,small?1:2);
      }
    });
    const c=10.6;
    box(c-1.31,.01,2.62,10.66,.215,.86,buff);
    box(c-1.32,2.075,2.64,.119,.86,.94,limestone);
    box(c-.72,4.33,1.44,6.08,.86,.897,base);
    for(const y of [4.68,7.31,9.12])sash(c,y,1.06,1.31,.897);
    box(c-.76,.58,1.52,2.66,.86,.97,metal);
    box(c-.59,.87,1.18,2.19,.97,1,'paint:#394143');
    for(const y of [1.35,2.4])box(c-.61,y,1.22,.042,1,1.04,metal);
    for(const t of [c-1.04,c+.74]){
      box(t,.52,.3,2.84,.863,1.23,trim);
      box(t-.045,3.19,.39,.16,.87,1.32,trim);
    }
    box(c-1.16,3.35,2.32,.39,.86,1.32,trim);
    box(c-1.24,3.74,2.48,.125,.85,1.42,trim);
    for(const sign of [-1,1]){
      // Two curved shoulders stop short of the centre. Curl radius provisional.
      for(let i=0;i<6;i++){
        const a=i/6,b=(i+1)/6;
        angle(c+sign*(1.16-a*.91),3.87+.54*Math.sin(a*1.57),c+sign*(1.16-b*.91),3.87+.54*Math.sin(b*1.57),1.18,.22,trim);
      }
      box(c+sign*.27-.11,4.17,.22,.23,.9,1.34,trim);
      const edge=c+sign*.26;
      k.face([k.at(F,c+sign*1.12,3.85,1.06),k.at(F,edge,4.38,1.06),k.at(F,edge,3.85,1.06)],trim,F.n);
      box(edge-.045,3.867,.09,.37,.89,1.11,trim);
    }
    box(c-.105,3.01,.21,.28,1.035,1.25,metal);
    box(c-.068,3.04,.136,.16,1.25,1.27,base);
    box(c-1.39,.029,2.78,.561,.28,2.36,limestone);
    for(let i=0;i<3;i++)box(c+1.39+i*.29,.01,.29,.43-i*.145,.99,2.36,limestone);
    for(const z of [1.01,2.34]){
      for(let i=0;i<6;i++)box(c+1.41+i*.163,.585-i*.084,.038,.94,z,z+.041,metal);
      angle(c+1.39,1.52,c+2.29,1.04,z,.056,metal);
    }
    for(let i=0;i<15;i++)box(c-1.35+i*.19,.59,.036,.95,2.28,2.34,metal);
    box(c-1.37,1.54,2.76,.045,2.28,2.35,metal);
    return;
  }
  // Width changes and blind heads visible through bare trees, February 2018.
  const centres=[2.35,6.25,9.17,11.35,14.42,18.57,22.05,24.32,27.32,29.54,33.02,36.65,39.36,41.93,45.14,49.18];
  const widths=[1.76,1.68,.96,.96,1.79,1.74,.72,1.1,1.1,.72,1.74,1.05,.89,1.03,1.72,1.76];
  centres.forEach((c,i)=>{
    const w=widths[i],small=w<1,arched=[1,5,7,8,10,14].includes(i);
    const cols=w<.85?1:2;
    if(arched)arch(c,w+.56,2.26,5.39);
    if(i===12){
      const floor=1.64, width=1.04;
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

  // Upper run projects toward Beverley, lower run turns south.
  const c=39.36;
  box(c-.73,.022,1.46,1.618,.27,1.24,limestone);
  for(let i=0;i<4;i++)box(c-.70,.037,1.4,1.443-.16*i,1.24+.254*i,1.494+.254*i,base);
  box(c-.72,.026,1.44,.814,2.256,3.41,limestone);
  for(let i=0;i<5;i++)box(c+.72+i*.28,.01,.28,.69-.14*i,2.29,3.41,base);
  for(const t of [c-.69,c+.66]){
    box(t,2.54,.04,.046,.4,1.24,metal);
    for(let i=0;i<6;i++)box(t,1.64,.035,.9,.4+i*.159,.435+i*.159,metal);
    for(let i=0;i<5;i++){
      const z=1.24+i*.25;
      box(t,1.48-i*.16,.037,1.06,z,z+.04,metal);
      const a=k.at(F,t,2.54-i*.16,z),b=k.at(F,t,2.38-i*.16,z+.25);
      for(const side of [-1,1]){
        const n=F.u.clone().multiplyScalar(side);
        const p=a.clone().addScaledVector(n,.026),q=b.clone().addScaledVector(n,.026);
        k.quad(p,q,q.clone().setY(q.y+.056),p.clone().setY(p.y+.056),metal,n);
      }
    }
  }
  for(const z of [2.31,3.35]){
    angle(c+.69,1.76,c+2.13,1.02,z,.055,metal);
    for(let i=0;i<10;i++)box(c+.72+i*.146,.71-i*.073,.035,1.04,z,z+.035,metal);
  }
  box(c-.71,1.76,1.43,.06,3.31,3.39,metal);
  for(let i=0;i<10;i++)box(c-.7+i*.153,.84,.034,.92,3.32,3.37,metal);
  // Low coursed wall follows sidewalk, turns back around the paved stair opening.
  const block='ashlar:#988573';
  for(const [t,u,z] of [[.5,7.2,2.04],[7.2,14,2.86],[14,22,3.39],[22,38.5,4.03],[41.88,51.78,4.02]]){
    box(t,.005,u-t,.415,z,z+.19,block);
    box(t,.42,u-t,.09,z-.035,z+.225,limestone);
    // A narrow planted bank inside the photo-estimated retaining line, below sill height.
    const soil='paint:#79774a';
    k.quad(k.at(F,t,.264,.285),k.at(F,u,.264,.285),k.at(F,u,.211,z),k.at(F,t,.211,z),soil,F.n.clone().set(0,1,0));
    // Close the exposed bank ends below the planted face, including both stair cheeks.
    for(const [end,dir] of [[t,-1],[u,1]]){
      const at=end-dir*.002;
      k.quad(k.at(F,at,.002,.285),k.at(F,at,.264,.285),k.at(F,at,.211,z),k.at(F,at,.002,z),soil,F.u.clone().multiplyScalar(dir));
    }
    if(t<22)box(u-.15,.005,.15,.47,z+.19,z+.93,block);
  }
  for(const t of [38.37,41.88,51.67])box(t,.006,.16,.446,.32,4.04,block);
  box(38.53,.004,3.35,.029,3.425,4.34,limestone);
  const tap=k.at(F,44.5,0,2.41);
  k.ngon(tap.x,tap.z,.063,.01,.53,shade);
  k.ngon(tap.x,tap.z,.096,.53,.66,'paint:#964a3d');
}
function garden(k:Kit){
  // Existing street tree 3163 remains at (722.85,1484.11).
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
  for(const [x,z,y,r] of [[722,1465,7.9,2.51],[722.8,1474,7.4,3.25],[723.13,1496.85,7.65,3.2],[722.92,1506.77,6.42,2.67],[707.79,1459.04,9.7,3.55]]){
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

  for(const z of [1464,1467,1470.4,1477.6,1480.6,1485,1490,1493.9,1498,1503.92,1507]){
    const x=721.84-.012*(z-1461);
    k.ngon(x,z,.46,.04,.62,'paint:#4c6139',7,'paint:#627939');
    crown(x,z,.65,.51,'paint:#627939');
  }
  k.box({cx:706.7,cz:1458.87,w:.68,d:4.45,rot:.013},.01,.67,'paint:#4c6139','paint:#627939');
  k.ngon(707.78,1469.65,.54,.01,.89,'paint:#4c6139',7,'paint:#627939');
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

  rail([705.95,1456.66],[713.38,1456.75]);
  rail([713.38,1456.75],[713.34,1460.62]);
}
const model:BuildingModel={
  name:'211 College Street',overlay:true,facades:[north,east,south,west],
  views:[
    {"label":"Winter stair","lat":43.6582293,"lon":-79.3956881,"heading":274,"pitch":0,"eye":2.5,"fov":111,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Wn7S63xs_jZe_VHhNR7a-w&heading=274&pitch=2&fov=86"},
    {"label":"Summer stair","lat":43.6582895,"lon":-79.3955855,"heading":274,"pitch":0,"eye":2.5,"fov":106,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=YqSCePKZHTwulCFcvYPn9g&heading=274&pitch=2&fov=75"},
    {"label":"Drive end","lat":43.6580763,"lon":-79.3956143,"heading":287,"pitch":7,"eye":2.5,"fov":116,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=2i_sjO-xi7CjxWugDVbzvw&heading=287&pitch=5&fov=93"},
    {"label":"Beverley northward","lat":43.6580763,"lon":-79.3956143,"heading":334,"pitch":5,"eye":2.5,"fov":111,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=2i_sjO-xi7CjxWugDVbzvw&heading=334&pitch=5&fov=86"},
    {"label":"April far left","lat":43.6586072,"lon":-79.3962289,"heading":208,"pitch":3,"eye":2.5,"fov":105,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=QkmqEOGa8A9KHWbzCF9obQ&heading=208&pitch=3&fov=75"},
    {"label":"September garden","lat":43.6586937,"lon":-79.3962689,"heading":184,"pitch":3,"eye":2.5,"fov":115,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=vG0qZ98O3jFjuodv2Lo9dQ&heading=184&pitch=3&fov=90"},
    {"label":"April 211 court","lat":43.6586072,"lon":-79.3962289,"heading":137,"pitch":5.27,"eye":2.5,"fov":105,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=QkmqEOGa8A9KHWbzCF9obQ&heading=137.38&pitch=5.27&fov=75"},
    {"label":"Plaque and lamp","lat":43.6586072,"lon":-79.3962289,"heading":139,"pitch":3.55,"eye":2.5,"fov":26,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=QkmqEOGa8A9KHWbzCF9obQ&heading=137.38&pitch=5.27&fov=15"},
    {"label":"Deep court","lat":43.6586072,"lon":-79.3962289,"heading":158.43,"pitch":-0.2,"eye":2.5,"fov":26,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=QkmqEOGa8A9KHWbzCF9obQ&heading=158.43&pitch=0.52&fov=15"},
    {"label":"Pediment","lat":43.6586072,"lon":-79.3962289,"heading":151.5,"pitch":1.5,"eye":2.5,"fov":26,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=QkmqEOGa8A9KHWbzCF9obQ&heading=150.11&pitch=2.94&fov=15"},
    {"label":"City winter record","cam":[736,1.65,1441],"look":[708,6.6,1469],"fov":76,"imageSize":[1348,534],"ref":"https://www.toronto.ca/legdocs/mmis/2018/te/bgrd/backgroundfile-113309.pdf#page=31"},
    {"label":"Low from College","cam":[725,1.2,1456],"look":[720,3,1468],"ref":"https://www.toronto.ca/legdocs/mmis/2018/te/bgrd/backgroundfile-113309.pdf#page=31","fov":93,"imageSize":[900,600]},
    {"label":"Drive reverse","cam":[725.4,1.2,1516],"look":[720,2,1509],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=2i_sjO-xi7CjxWugDVbzvw&heading=287&pitch=5&fov=93","fov":93,"imageSize":[900,600]},
    {"label":"Stair return","cam":[725.2,0.58,1504.06],"look":[721.5,1.5,1501],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Wn7S63xs_jZe_VHhNR7a-w&heading=274&pitch=2&fov=86","fov":93,"imageSize":[900,600]},
    {"label":"Court reveal","cam":[706,1.2,1475],"look":[709,3,1471],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=QkmqEOGa8A9KHWbzCF9obQ&heading=150.11&pitch=2.94&fov=15","fov":93,"imageSize":[900,600]},
    {"label":"Underside","cam":[706.65,0.82,1472.3],"look":[709,4.5,1471.7],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=QkmqEOGa8A9KHWbzCF9obQ&heading=137.38&pitch=5.27&fov=15","fov":93,"imageSize":[900,600]},
  ],
  build(k){
    elevation(k,k.edge(...north.a,...north.b,[0,-1]),north);
    elevation(k,k.edge(...east.a,...east.b,[1,0]),east);
    elevation(k,k.edge(...south.a,...south.b,[0,1]),south);
    elevation(k,k.edge(...west.a,...west.b,[-1,0]),west);
    garden(k);
  },
};
export default model;