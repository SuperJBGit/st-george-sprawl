import {Vector3 as V} from 'three';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"Schwartz Reisman Innovation Campus",
 views:[
  {"label":"College west phase","cam":[1286.5,23,1469],"look":[1292.3,26,1425],"fov":102,"imageSize":[1080,810],"ref":"https://www.weissmanfredi.com/images/874c.003.edit_sm_brightened.jpg"},
  {"label":"Queen\u2019s Park approach","cam":[1167,1.66,1476],"look":[1258,28,1428],"fov":42,"imageSize":[810,850],"ref":"https://www.architecturalrecord.com/ext/resources/Issues/2024/11-November/Schwartz-Reisman-Innovation-Campus-02.webp"},
  {"label":"Upper bridge from west","cam":[1162,30,1410.7],"look":[1261,44,1411.4],"fov":31.2,"imageSize":[1000,690],"ref":"https://images.squarespace-cdn.com/content/v1/644c4dac7fb1f64203753949/1719254645852-ZKQOC84VBSYAN4GRQK29/Schwartz-Reisman-Innovation-Campus-Toronto-Facade.jpg"},
  {"label":"Northwest lawn","cam":[1161,1.66,1324],"look":[1260,23,1399],"fov":31.3,"imageSize":[754,950],"ref":"https://images.squarespace-cdn.com/content/v1/644c4dac7fb1f64203753949/1719254648843-GOW2L4KPUN32EXKHAXR4/Schwartz-Reisman-Innovation-Campus-Toronto-Geometric-Design.jpg"},
  {"label":"August east opening","cam":[1323.05,1.72,1438.6],"look":[1320,4.65,1410],"fov":81,"imageSize":[1000,750],"ref":"https://toronto.skyrisecities.com/forum/attachments/tempimagepuxkow-jpg.677849/"},
  {"label":"Elevated east across College","cam":[1380,28,1466],"look":[1294,29,1437],"fov":84,"imageSize":[1040,585],"ref":"https://www.architecturalrecord.com/ext/resources/Issues/2024/11-November/Schwartz-Reisman-Innovation-Campus-01.webp"},
  {"label":"Above Banting cornice","cam":[1344,10,1458],"look":[1307.6,35.7,1423],"fov":22.8,"imageSize":[610,940],"ref":"https://www.architecturalrecord.com/ext/resources/Issues/2024/11-November/Schwartz-Reisman-Innovation-Campus-06.webp"},
  {"label":"July through clearance","cam":[1323.12,1.7,1436],"look":[1326.6,10.5,1410],"fov":71,"imageSize":[980,735],"ref":"https://toronto.skyrisecities.com/forum/attachments/20250717_154313-jpg.668028/"},
  {"label":"Low west tiers through trees","cam":[1187,1.66,1376],"look":[1260,15,1401.5],"fov":14,"imageSize":[590,820],"ref":"https://images.squarespace-cdn.com/content/v1/644c4dac7fb1f64203753949/1719254647728-M3VC14OKBBQ5EEW0LBP3/Schwartz-Reisman-Innovation-Campus-Toronto-Walking.jpg"},
  {"label":"College threshold detail","cam":[1288.2,8.2,1453],"look":[1288.3,3.8,1425],"fov":98,"imageSize":[1080,244],"ref":"https://www.weissmanfredi.com/images/874c.003.edit_sm_brightened.jpg"},
  {"label":"February Queen\u2019s Park","cam":[1159.85,1.66,1417.87],"look":[1259.72,29.0,1412.14],"fov":22.38,"imageSize":[640,960],"ref":"https://www.shutterstock.com/image-photo/toronto-ontario-canada-february-5-2025-2582551241"},
  {"label":"March corner and slots","cam":[1176,1.66,1320],"look":[1260,22.65,1399.2],"fov":21.1,"imageSize":[640,960],"ref":"https://www.shutterstock.com/image-photo/toronto-ontario-canada-march-11-2025-2599749459"},
  {"label":"December cleared parcel","cam":[1322.95,1.66,1452],"look":[1345,9.4,1410],"fov":72,"imageSize":[1000,750],"ref":"https://toronto.skyrisecities.com/forum/attachments/20251223_093018-jpg.704569/"},
  {"label":"Return and punched panel relief","cam":[1221,21.2,1386],"look":[1260,25.6,1398],"fov":18.9,"imageSize":[680,798],"ref":"ref10.jpg"},
  {"label":"Southwest construction angle","cam":[1207,1.68,1454],"look":[1269,19,1424.8],"fov":65,"imageSize":[660,880],"ref":"ref3.jpg"},
  {"label":"East crown behind demolition","cam":[1375,1.68,1443],"look":[1317,29,1411],"fov":45,"imageSize":[660,880],"ref":"ref14.jpg"},
  {"label":"College looking east","cam":[1294,1.66,1449],"look":[1325,10,1434],"fov":65,"imageSize":[660,880],"ref":"ref13.jpg"},
  {"label":"West low southbound","cam":[1251,1.32,1384],"look":[1260,4,1403],"fov":77,"imageSize":[832,552]},
  {"label":"West low northbound","cam":[1253,1.32,1431],"look":[1261,4,1413],"fov":82,"imageSize":[832,552]},
  {"label":"North approach westbound","cam":[1277,1.32,1389],"look":[1261,3.2,1395],"fov":79,"imageSize":[832,552]},
  {"label":"Northwest junction","cam":[1256.4,1.43,1392.6],"look":[1260,3.3,1396.2],"fov":88,"imageSize":[832,552]},
  {"label":"North corner head and soffit","cam":[1252,1.45,1387],"look":[1262,33,1399],"fov":52,"imageSize":[832,552]},
  {"label":"West entry return","cam":[1259,1.46,1419],"look":[1265,3.4,1416.9],"fov":82,"imageSize":[832,552]},
  {"label":"West soffit to College","cam":[1261,1.32,1415],"look":[1265,5,1424.8],"fov":89,"imageSize":[832,552]},
  {"label":"College low eastbound","cam":[1258,1.32,1432],"look":[1282,3.2,1425],"fov":76,"imageSize":[832,552]},
  {"label":"College low westbound","cam":[1316,1.32,1431],"look":[1288,3.3,1425],"fov":78,"imageSize":[832,552]},
  {"label":"Entry reveals","cam":[1290,1.43,1428],"look":[1287.2,2,1424.6],"fov":81,"imageSize":[832,552]},
  {"label":"College east underside","cam":[1316,1.35,1424],"look":[1309,5.5,1411],"fov":89,"imageSize":[832,552]},
  {"label":"East plinth and return","cam":[1322,1.32,1417],"look":[1316.2,3.2,1407],"fov":85,"imageSize":[832,552]},
  {"label":"North grade from east","cam":[1321,1.32,1381],"look":[1294,3.1,1391],"fov":78,"imageSize":[832,552]},
  {"label":"West garden up the slot","cam":[1251,1.4,1413.7],"look":[1264,33,1411],"fov":49,"imageSize":[832,552]},
  {"label":"College upper notch","cam":[1297,1.32,1433],"look":[1294,31.4,1422],"fov":54,"imageSize":[832,552]},
  {"label":"North plinth eastbound","cam":[1257,1.32,1392.3],"look":[1266,2.55,1394.6],"fov":79,"imageSize":[832,552]}
 ],
 facades:[
  {"label":"College lobby and entrance","a":[1265,1424.8],"b":[1308,1424.8],"photos":1},
  {"label":"College tapered screen","a":[1259.36,1426.43],"b":[1317.67,1425.94],"photos":3},
  {"label":"West lobby return","a":[1265,1424.8],"b":[1265,1413.6],"photos":2},
  {"label":"West winter garden","a":[1259.05,1395.76],"b":[1259.36,1426.43],"photos":3},
  {"label":"North upper return","a":[1259.05,1395.76],"b":[1317.28,1388.1],"photos":2},
  {"label":"East lower panels","a":[1317.28,1388.1],"b":[1317.67,1425.94],"photos":2},
  {"label":"East upper screen","a":[1317.28,1388.1],"b":[1317.67,1425.94],"photos":3},
  {"label":"North corner plinth and slots","a":[1259.05,1395.76],"b":[1270.32,1394.277],"photos":1},
  {"label":"West lower precast","a":[1259.05,1395.76],"b":[1259.23,1413.6],"photos":2}
 ],
 build(k){
  const stone='concrete:#efe5d5', shadow='paint:#776f64', metal='paint:#675f53', glass='glass:#55595d', lobby='glass:#676762', ceiling='paint:#b4ac9e';
  const up=new V(0,1,0), down=new V(0,-1,0);
  const mix=(a:V,b:V,t:number)=>a.clone().lerp(b,t);
  // City 1798–1806. Interpolate corners independently so the head narrows on all four sides.
  function point(u:number,v:number,y:number){
    const t=Math.max(0,(y-7.6)/57.2);
    return new V(1259.05+.31*v+58.23*u+.08*u*v+(4.15-8.6*u)*t,y,
      1395.76-7.66*u+v*(30.67+7.17*u)+(5.9-9.84*v)*t);
  }
  function strip(a:V,b:V,c:V,d:V,n:V,count:number,mat=stone){
    const p=(x:number,y:number,h=0)=>mix(mix(a,b,x),mix(d,c,x),y).addScaledVector(n,h);
    const face=(l:number,r:number,s:number,t:number,m:string,h=0)=>k.quad(p(l,s,h),p(r,s,h),p(r,t,h),p(l,t,h),m,n);
    const axis=b.clone().sub(a).normalize();
    const curtain=mat===glass;
    const pad=curtain?.019:.205, cap=curtain?.012:.055, depth=curtain?.09:.255;
    face(0,1,0,cap,mat===glass?metal:mat);face(0,1,1-cap,1,mat===glass?metal:mat);
    for(let i=0;i<count;i++){
      const l=(i+pad)/count,r=(i+1-pad)/count,s=cap,t=1-cap;
      face(i/count,l,s,t,curtain?metal:mat);face(r,(i+1)/count,s,t,curtain?metal:mat);
      // Tapered, pale splay on the sunlit cheek. Keep the back corners coincident.
      const stop=r-(curtain?0:.056/count);
      for(const x of [l,r]){
        const back=x===l?l:stop;
        k.quad(p(x,s),p(x,t),p(back,t,-depth),p(back,s,-depth),curtain?metal:stone,axis.clone().multiplyScalar(x===l?1:-1));
      }
      for(const y of [s,t])k.quad(p(l,y),p(r,y),p(stop,y,-depth),p(l,y,-depth),metal,y===s?up:down);
      const gardenPane=curtain&&a.y>=7.59;
      face(l,stop,s,t,gardenPane?(i%3===1?'glass:#84919c':'glass:#7c858e'):curtain?lobby:glass,-depth);
      face(l,stop,curtain?.493:.26,curtain?.506:.27,metal,-depth+.018);
    }
  }
  const S=new V(0,0,1),N=new V(0,0,-1),E=new V(1,0,0),W=new V(-1,0,0);
  const heights=Array.from({length:14},(_,i)=>7.6+i*4.4);
  // Each storey is a perimeter walk. The terrace replaces the outer walls on two levels.
  for(let i=0;i<13;i++){
    const y=heights[i],h=heights[i+1];
    const edge=(a:number,b:number,c:number,d:number,n:V,num:number,m=stone)=>
      strip(point(a,b,y),point(c,d,y),point(c,d,h),point(a,b,h),n,num,m);
    const plain=(a:number,b:number,c:number,d:number,n:V)=>k.quad(point(a,b,y),point(c,d,y),point(c,d,h),point(a,b,h),stone,n);
    const cut=i===4||i===5, garden=i>=7&&i<9, high=i>=11;
    if(i<4)edge(0,1,1,1,S,31);
    else {
      if(!high)edge(0,1,.5,1,S,15);
      if(cut){
        plain(.5,.79,.5,1,E);edge(.5,.79,1,.79,S,15,glass);
      }else{
        if(!high){
          plain(.5,.91,.5,1,E);edge(.5,.91,.61,.91,S,3,glass);plain(.61,.91,.61,1,W);
        }else plain(.50,0,.61,1,W);
        edge(.61,1,1,1,S,12);
      }
    }
    edge(1,0,1,cut?.79:1,E,cut?15:20);
    if(garden){
      // The glass turns the northwest corner behind the projecting two-row bridge.
      edge(.10,.145,.31,.145,N,7,glass);
      plain(.31,0,.31,.145,W);edge(.31,0,1,0,N,21);
      edge(.10,.145,.10,.73,W,10,glass);plain(0,.73,.10,.73,N);edge(0,.73,0,1,W,4);
    }else{
      edge(high?.50:0,0,1,0,N,high?15:31);
      if(!high){
        if(i<7){
          edge(0,0,0,.52,W,8);plain(0,.52,.10,.52,S);edge(.10,.52,.10,.73,W,3,glass);plain(0,.73,.10,.73,N);edge(0,.73,0,1,W,4);
        }else edge(0,0,0,1,W,16);
      }
    }
  }
  function slab(y:number,l:number,r:number,b:number,t:number,n:V,m=ceiling){
    k.quad(point(l,b,y),point(r,b,y),point(r,t,y),point(l,t,y),m,n);
  }
  slab(7.6,0,1,0,1,down);
  slab(25.2,.5,1,.79,1,up);slab(34,.61,1,.79,1,down);
  // Cover the upward-facing west slot foot and the entire College cut ceiling.
  slab(7.606,0,.10,.52,.73,up);
  slab(34,.5,.61,.79,.91,down);slab(38.4,0,.1,0,.52,up);slab(47.2,0,.1,0,.73,down);
  slab(38.4,.1,.31,0,.145,up);slab(47.2,.1,.31,0,.145,down);
  // Shadow joint across the College soffit and thin set-back edge at the west garden.
  slab(33.979,.61,1,.966,.9678,down,shadow);
  slab(47.178,.036,.045,0,.73,down,shadow);
  const railing='glass:#9aa7b0';
  const sill=(u:number,v:number)=>point(u,v,38.4);
  const guard=(a:V,b:V,n:V)=>{
    const raise=(p:V,h:number)=>p.clone().addScaledVector(up,h);
    for(const [y,h,m] of [[0,.965,railing],[.965,1,metal]] as const){
      const p=raise(a,y),q=raise(b,y),r=raise(b,h),s=raise(a,h);
      k.quad(p,q,r,s,m,n);
    }
  };
  guard(sill(.018,.015),sill(.018,.51),W);
  guard(sill(.018,.51),sill(.10,.51),S);
  guard(sill(.018,.015),sill(.306,.015),N);
  guard(sill(.306,.015),sill(.306,.145),E);
  guard(point(.511,.982,25.2),point(.985,.982,25.2),S);
  guard(point(.985,.982,25.2),point(.985,.79,25.2),E);
  // Low crown terminates on the diagonal flank of the high volume.
  const roof='paint:#989695';
  k.quad(point(0,0,56),point(.5,0,56),point(.6001,.91,56),point(0,.91,56),roof,up);
  slab(56,0,.5,.91,1,up,roof);
  const corner=point(.61,1,56), notch=point(.61,.91,56);
  k.face([point(.6001,.91,56),notch,corner],roof,up);
  k.quad(point(.5,0,64.8),point(1,0,64.8),point(1,1,64.8),point(.61,1,64.8),roof,up);
  // Limit the low precast to the six legible near bays. Retain the service chord beyond.
  const wall=(x:number,z:number,X:number,Z:number,n:V,m:string)=>k.quad(new V(x,0,z),new V(X,0,Z),new V(X,7.6,Z),new V(x,7.6,z),m,n);
  const endBay=point(6/31,0,0);
  wall(endBay.x,endBay.z,1317.28,1388.1,N,shadow);
  // Pale plinth below the west and north lites. Positions past the trees are provisional.
  const base='concrete:#aaa59b';
  function skirt(x:number,z:number,X:number,Z:number,n:V){
    k.quad(new V(x,0,z),new V(X,0,Z),new V(X,.52,Z),new V(x,.52,z),base,n);
  }
  skirt(1259.05,1395.76,endBay.x,endBay.z,N);
  skirt(1259.05,1395.76,1259.23,1413.6,W);
  skirt(1317.28,1388.1,1317.5,1410,E);
  wall(1259.23,1413.6,1265,1413.6,S,stone);
  // Pale face over a darker dado behind the east overhang (August clearance).
  wall(1308,1410,1317.5,1410,S,stone);
  const east=k.edge(1308,1410,1317.5,1410,[0,1]);
  k.boxF(east,0,0,9.5,1.46,-.02,.046,shadow);
  for(let j=0;j<2;j++){
    const row=(x:number,z:number,X:number,Z:number,n:V,count:number,m:string)=>strip(new V(x,j?3.8:m===stone?.52:0,z),new V(X,j?3.8:m===stone?.52:0,Z),new V(X,j*3.8+3.8,Z),new V(x,j*3.8+3.8,z),n,count,m);
    row(1259.05,1395.76,endBay.x,endBay.z,N,6,stone);
    row(1259.05,1395.76,1259.23,1413.6,W,9,stone);
    row(1317.28,1388.1,1317.5,1410,E,12,stone);
    row(1308,1410,1308,1424.8,E,8,glass);
  }
  function storefront(x:number,z:number,X:number,Z:number,out:[number,number],doors:number,width:number,num:number){
    const f=k.edge(x,z,X,Z,out);
    const box=(t:number,y:number,w:number,h:number,a:number,b:number,m=metal)=>k.boxF(f,t,y,w,h,a,b,m);
    // Continuous glazing returns to the mullion at each corner and closes the pocket.
    const panel=(l:number,r:number,y:number,h:number,z:number,m:string)=>
      k.quad(k.at(f,l,y,z),k.at(f,r,y,z),k.at(f,r,h,z),k.at(f,l,h,z),m,f.n);
    panel(0,doors,0,7.6,-.125,lobby);
    panel(doors+width,f.len,0,7.6,-.125,lobby);
    panel(doors,doors+width,3,7.6,-.121,lobby);
    panel(doors,doors+width,0,3,-.68,lobby);
    box(0,0,.145,7.6,-.215,.025);
    box(f.len-.14,0,.14,7.6,-.215,.023);
    function panes(l:number,r:number,count:number){
      const pitch=(r-l)/count;
      for(let i=0;i<count;i++){
        const t=l+pitch*i;

        if(i<count-1)box(t+pitch-.04,0,.08,7.6,-.165,.032);
      }
      for(const y of [.065,2.94,4.36,6.05])box(l,y,r-l,.075,-.104,.055);
    }
    panes(0,doors,num);panes(doors+width,f.len,Math.round((f.len-doors-width)/1.66));
    for(const t of [doors,doors+width-.09])box(t,3,.09,4.6,-.16,.026);
    for(const y of [3.02,4.37,6.06])box(doors,y,width,.09,-.11,.07);
    for(const t of [doors,doors+width-.12])box(t,0,.12,3,-.72,.063,metal);
    box(doors+.115,2.87,width-.235,.13,-.74,.045,ceiling);
    const leaves=width>4?4:2,pitch=(width-.26)/leaves;
    for(let i=0;i<leaves;i++){
      const t=doors+.13+i*pitch;

      for(const u of [t+.01,t+pitch-.085])box(u,.11,.065,2.735,-.66,-.57);
      for(const y of [.105,2.68])box(t+.079,y,pitch-.17,.15,-.655,-.56);
      box(t+(i%2?.17:pitch-.21),.85,.038,1.09,-.60,-.45,stone);
      if(i)box(t-.03,3.12,.06,4.48,-.13,.008);
    }
    box(doors-.23,.005,width+.46,.084,-.78,.81,stone);
  }
  storefront(1265,1424.8,1308,1424.8,[0,1],19.8,5.2,12);
  storefront(1265,1413.6,1265,1424.8,[-1,0],2.55,2.9,2);
  // Narrow vertical supports read through the dusk curtain wall. Keep the door bank clear.
  const front=k.edge(1265,1425.18,1308,1425.18,[0,1]);
  for(const x of [.18,5.76,11.6,17.52,23.75,29.81,35.67,41.54]){
    if(x>19&&x<25.5)continue;
    const p=1265+x;
    k.prism([[p,1424.8],[p+.25,1424.8],[p+.25,1425.28],[p,1425.28]],0,7.57,'paint:#a39b8e','paint:#a39b8e');
  }
  for(let i=0;i<6;i++)k.boxF(front,1+i*6.1,7.54,4,.04,-.065,.065,'paint:#fff2c8');
  // Seven skewed beds from the dusk photo and plan. Shorten at the public path.
  const curb='concrete:#797877';
  // Slim young trees sit inside the beds. Crown meshes share the seasonal foliage material.
  function sapling(x:number,z:number,h:number){
    const bark='paint:#645044';
    const ring=(a:number,b:number,y:number,r:number,n:number)=>
      Array.from({length:n},(_,i)=>new V(a+r*Math.cos(i*2*Math.PI/n),y,b+r*Math.sin(i*2*Math.PI/n)));
    const band=(a:V[],b:V[],m:string)=>{
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        k.quad(a[i],a[j],b[j],b[i],m,new V(Math.cos((i+.5)*2*Math.PI/a.length),0,Math.sin((i+.5)*2*Math.PI/a.length)));
      }
    };
    band(ring(x,z,.112,.069,5),ring(x,z,h-.32,.019,5),bark);
    for(let j=0;j<5;j++){
      const a=j*2.4+x;
      band(ring(x,z,1.48+.205*j,.029,3),ring(x+.79*Math.cos(a),z+.68*Math.sin(a),h-.87+.13*j,.008,3),bark);
    }
    const leaves='paint:#657844';
    const loops=[ring(x,z,2.06,.32,7),ring(x+.1,z,h-.98,1.02,7),ring(x-.11,z,h-.12,.66,7),ring(x,z,h+.32,.2,7)];
    loops.slice(1).forEach((b,i)=>band(loops[i],b,leaves));
    k.face(loops[0],leaves,down);k.face(loops[3],leaves,up);
  }
  for(const [x,offset] of [[1264.9,-.78],[1270.24,-.47],[1275.52,-.93],[1280.62,.53],
                           [1292.63,.61],[1297.94,-.42],[1303.17,.79]]){
    const z=1427.18, w=4.23;
    const P=(a:number,b:number):[number,number]=>[x+a+offset*b,z+3.14*b];
    sapling(x+2.12+offset*.5,z+1.54,3.92+offset*.32);
    k.prism([P(.09,.03),P(w-.09,.03),P(w-.09,.974),P(.09,.974)],.012,.126,'paint:#684c3d','paint:#684c3d');
    for(const a of [0,w-.29]) k.prism([P(a,0),P(a+.29,0),P(a+.29,1),P(a,1)],.006,.394,curb,curb);
    for(const b of [0,.956]) k.prism([P(.29,b),P(w-.29,b),P(w-.29,b+.044),P(.29,b+.044)],.01,.161,curb,curb);
  }
 }
};
export default model;
