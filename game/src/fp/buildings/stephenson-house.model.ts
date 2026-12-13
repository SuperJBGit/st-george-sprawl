import type { Kit, Frame } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brick='brick:#be6841,#c98e6a', buff='brick:#f4d594,#c89a68', stone='paint:#e4c896', ivory='paint:#eee3ca',
  deep='paint:#694734', iron='paint:#322c2a', pane='glass:#3d4144', slate='slateBand:#737682,#9b9a98';
type P=[number,number];
// Adapted from the paired Law House frontage. East to west at No. 63.
function frontage(k:Kit){
  const f=k.edge(1483.74,604.32,1478.105,604.32,[0,-1]);
  f.u.multiplyScalar(f.len/7.1);
  f.len=7.1;
  const pos=(x:number,y:number,d:number)=>k.at(f,x,y,d);
  const edge=(a:number,b:number,c:number,d:number)=>{
    const p=pos(a,0,b),q=pos(c,0,d);
    const frame=k.edge(p.x,p.z,q.x,q.z);
    const length=Math.hypot(c-a,d-b);
    frame.n.negate();
    frame.u.multiplyScalar(frame.len/length);
    frame.len=length;
    return frame;
  };
  const box=(x:number,y:number,w:number,h:number,d:number,e:number,m:string)=>k.boxF(f,x,y,w,h,d,e,m);
  function face(g:Frame,ring:P[],d:number,m:string,holes:P[][]=[]){
    const map=(a:P[])=>a.map(([x,y])=>k.at(g,x,y,d));
    k.face(map(ring),m,g.n,holes.map(map));
  }
  function opening(g:Frame,x:number,y:number,w:number,h:number,door=false,dormer=false){
    const ring=(s:number)=>k.outline(x-w/2,y,w,h,'round',s);
    const r=w/2,cy=y+h-r,depth=door?.29:.19;
    const a=ring(0),b=ring(-.065);
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length,at=(v:P,d:number)=>k.at(g,v[0],v[1],d);
      const n=g.u.clone().multiplyScalar(a[i][1]-a[j][1]);n.y=a[j][0]-a[i][0];
      k.quad(at(a[i],0),at(a[j],0),at(a[j],-depth),at(a[i],-depth),door?stone:deep,n);
    }
    face(g,a,-depth,ivory,[b]);face(g,b,-depth-.008,door?ivory:pane);
    const bar=(u:number,v:number,l:number,t:number,m=ivory)=>k.boxF(g,u,v,l,t,-depth-.015,-depth+.035,m);
    bar(x-r+.055,door?cy-.09:y+h*.48,w-.11,door?.115:.065);
    if(door){
      k.boxF(g,x-r+.034,cy-.19,w-.068,.044,-depth-.018,-depth+.044,'paint:#ae9985');
      k.boxF(g,x-r+.03,cy-.15,w-.06,.082,-depth-.02,-depth+.065,ivory);
      for(const side of [-1,1]){
        const u=x+side*.34-.241;
        for(const v of [.17,1.33]){
          bar(u,y+v,.482,1.065,'paint:#c9bfaf');
          k.boxF(g,u+.034,y+v+.038,.414,.99,-depth+.028,-depth+.052,'paint:#e2dacc');
        }
      }
      bar(x-.636,y+1,.07,.16,iron);
      // No. 63 in the fanlight.
      for(const [j,rows] of ['111100111101111','111001111001111'].entries()){
        for(let i=0;i<15;i++)if(rows[i]==='1')
          face(g,k.outline(x-.206+j*.218+(i%3)*.062,cy+.49-Math.floor(i/3)*.063,.059,.061),-depth+.008,iron);
      }
    }
    if(!door)k.boxF(g,x-r-.083,y-.106,w+.166,.099,-.21,.092,ivory);
    // Radiating buff brick heads with a dropped end on either side.
    const arc=(t:number,s:number):P=>[x+s*Math.cos(t),cy+s*Math.sin(t)];
    for(let i=0;i<23;i++){
      const t=Math.PI*i/23,u=t+.125,s=r+(dormer?.142:.234)+(i===11?.075:0);
      face(g,[arc(t,r),arc(t,s),arc(u,s),arc(u,r)],.022+(i%2)*.004,i%3?stone:'paint:#f0dba8');
    }
    for(const sign of [-1,1]){
      const u=x+sign*r;
      if(!dormer)k.boxF(g,u+(sign<0?-.229:0),cy-.355,.229,.355,-.04,.023,buff);
      if(dormer)k.boxF(g,u+(sign<0?-.139:.014),y,.125,cy-y,-.085,.06,stone);
    }
    return a;
  }
  function wall(g:Frame,y:number,top:number,holes:P[][],m=brick){
    face(g,k.outline(0,y,g.len,top-y),0,m,holes);
  }
  const entrance=edge(4.62,.22,7.1,.22);
  wall(entrance,-.16,9.18,[opening(entrance,1.18,.38,1.59,3.97,true),opening(entrance,1.17,5.5,1.13,2.72)]);
  wall(edge(4.62,0,4.62,.22),-.16,9.18,[]);
  wall(edge(7.077,.22,7.077,-.62),-.16,9.18,[]);
  wall(edge(0,-1.19,0,0),-.16,9,[]);
  wall(edge(0,0,4.62,0),-.16,9,[opening(f,2.29,5.38,1.16,2.67)]);
  box(-.052,8.22,7.148,.82,-1.5,-.04,brick);
  box(5.66,4.48,.28,.38,.21,.368,iron);
  box(5.697,4.539,.206,.234,.373,.39,'paint:#c1aa79');
  box(5.63,4.855,.34,.068,.206,.408,iron);
  box(4.85,1.87,.29,.18,.215,.312,iron);
  for(let i=0;i<31;i++){
    const w=i%2?.31:.164;
    box(.001,.37+i*.27,w,.265,-.02,.018,buff);
    box(4.623,.39+i*.274,w*.69,.267,.199,.237,buff);
  }

  // Projecting three-light bay, continuous across both splays.
  const bay:P[]=[[.34,-.01],[1.39,.99],[3.16,.99],[4.24,-.01]];
  const outline=(points:P[],y:number)=>points.map(([u,d])=>pos(u,y,d));
  function cap(a:P[],b:P[],y:number,z:number,m:string){
    const p=outline(a,y),q=outline(b,z);
    for(let i=0;i<p.length;i++){
      const j=(i+1)%p.length;
      k.quad(p[i],p[j],q[j],q[i],m,edge(...a[i],...a[j]).n);
    }
  }
  for(let i=0;i<3;i++){
    const g=edge(...bay[i],...bay[i+1]);
    wall(g,.39,4.67,[opening(g,g.len/2,.985,i===1?1.085:.825,2.92)]);
    k.boxF(g,0,.745,g.len,.088,-.07,.042,buff);
  }
  const bigger=(s:number):P[]=>bay.map(([u,d])=>[u+(u<2?-s:s),d>0?d+s:-.055]);
  function slab(poly:P[],y:number,z:number,m:string){
    cap(poly,poly,y,z,m);
    const up=f.n.clone().set(0,1,0);
    k.face(outline(poly,z),m,up);k.face(outline(poly,y),m,up.negate());
  }
  slab(bigger(.03),-.15,.4,'brick:#998069,#76614d');
  slab(bigger(.06),.398,.48,stone);
  slab(bigger(.14),4.64,4.755,deep);
  slab(bigger(.177),4.755,4.87,stone);
  cap(bigger(.14),bigger(-.053),4.87,5.245,slate);
  slab(bigger(.005),5.245,5.326,ivory);
  for(const i of [1,2]){
    const s=i===1?-1:1,x=bay[i][0];cap([[x+s*.14,1.136],[x+s*.14+.09,1.136]],[[x-s*.053,.946],[x-s*.053+.09,.946]],4.868,5.25,ivory);
  }
  // Bracketed cornice and the photographed front pitch only.
  for(const [x,w,d,y] of [[-.16,4.78,0,8.935],[4.62,2.48,.22,9.15]]){
    box(x,y-.63,w,.074,d-.25,d+.046,buff);
    box(x,y-.47,w,.057,d-.24,d+.055,buff);
    box(x,y-.14,w,.14,-.74,d+.4,stone);
    box(x,y,w,.084,-.72,d+.475,ivory);
    for(let i=0;i<=(x<0?3:1);i++){
      for(const off of [0,.163]){
        const u=x+.17+i*(w-.61)/(x<0?3:1)+off;
        box(u,y-.54,.093,.41,d-.02,d+.133,stone);
        box(u-.012,y-.37,.117,.21,d-.033,d+.25,stone);
        box(u-.021,y-.255,.135,.116,d-.064,d+.377,ivory);
      }
    }
    const profile:P[]=[[d+.42,y+.078],[d+.19,y+.54],[d-.39,y+2.11],[d-.55,y+3.39]];
    const side=(u:number)=>profile.map(([a,b])=>pos(u,b,a));
    const p=side(x),q=side(x+w);
    for(let i=0;i<3;i++) k.quad(p[i],q[i],q[i+1],p[i+1],slate,f.n);
    for(const u of [x,x+w])k.face([...side(u),pos(u,y+3.39,-2),pos(u,y+.078,-2)],slate,u===x?f.u.clone().negate():f.u);
    box(x,y+3.39,w,.147,-2,d-.385,stone);
    box(x,y+3.535,w,.102,-2,d-.35,ivory);
    // Tuck the back of the pitch into the City roof.
    box(x+.03,8.19,w-.06,y+3.41-8.19,-2,-1.83,slate);
    const c=x<0?2.29:5.79;
    const g=edge(c-.69,d+.131,c+.69,d+.131);
    const arch=k.outline(0,y+.26,1.38,2.67,'round');
    face(g,arch,0,stone,[opening(g,.69,y+.42,.936,2.28,false,true)]);
    const hood=k.outline(-.097,y+.23,1.574,2.785,'round');
    for(let i=1;i<hood.length-1;i++){
      const a=hood[i],b=hood[i+1],v=(p:P,t:number)=>k.at(g,...p,t);
      const n=g.u.clone().multiplyScalar(b[1]-a[1]);n.y=a[0]-b[0];
      k.quad(v(a,.13),v(b,.13),v(b,-.82),v(a,-.82),i===1||i===hood.length-2?deep:stone,n);
      k.quad(v(a,.13),v(b,.13),v(arch[i+1],0),v(arch[i],0),ivory,g.n);
    }
    box(c-.825,y+.181,1.65,.129,d-.314,d+.369,ivory);
    box(c-.078,y+2.748,.156,.562,d-.18,d+.322,stone);
    for(const u of [c-.685,c+.685]){
      box(u-.117,y+1.935,.234,.181,d-.071,d+.324,ivory);
      box(u-.08,y+1.756,.16,.215,d-.098,d+.254,stone);
    }
  }
  // Low landing with the open route on the party-line side.
  box(4.31,-.13,2.754,.504,-.04,1.76,'paint:#a59780');
  box(4.287,.304,2.783,.074,.176,1.803,stone);
  box(6.43,-.04,.663,.22,1.74,2.12,'paint:#b2a18c');
  const rail=(g:Frame,count:number)=>{
    for(const y of [.5,1.365])k.boxF(g,0,y,g.len,.032,-.021,.021,iron);
    for(let i=0;i<=count;i++)k.boxF(g,i*g.len/count-.01,i%4?.49:.345,.022,i%4?.895:1.08,-.012,.012,iron);
  };
  for(let i=0;i<4;i++){
    const u=4.635+i*.51;
    for(const sign of [-1,1]){
      const c=u+sign*.106;
      const loop=(r:number)=>Array.from({length:14},(_,j):P=>[c+r*Math.cos(j*Math.PI/7),.535+r*Math.sin(j*Math.PI/7)]);
      face(f,loop(.101),1.729,iron,[loop(.08)]);
    }
  }
  rail(edge(4.38,1.702,6.42,1.702),16);
  rail(edge(4.38,.26,4.38,1.702),12);
}
function east(k:Kit){
 const f=k.edge(1483.74,604.32,1483.81,613.06,[1,0]);
 const red='brick:#bb5733,#ab7058',flue='brick:#9e5038,#a56a58';
 k.boxF(f,0,.003,f.len,8.396,-1.35,.047,red);
 k.boxF(f,1.11,8.398,f.len-1.11,3.929,-1.36,.05,red);
 k.boxF(f,1.07,12.34,f.len-1.03,.157,-1.39,.092,stone);
 const roof=k.edge(1478.19,605.47,1483.72,605.47,[0,1]);
 k.boxF(roof,0,8.37,roof.len,3.967,-.07,7.63,red);
 k.boxF(roof,.017,12.341,roof.len-.027,.122,-.02,7.68,slate);
 k.boxF(f,5.92,12.37,.84,1.58,-1.12,-.35,flue);
 k.boxF(f,5.84,13.72,1,.21,-1.18,-.27,red);
 k.boxF(f,5.79,13.94,1.1,.12,-1.25,-.2,deep);
 for(let i=0;i<29;i++)k.boxF(f,.012,.38+i*.27,i%2?.26:.14,.253,.052,.081,buff);
 for(const [x,y,w,h] of [[3.43,9.16,.84,1.48],[3.12,5.45,.89,1.66],[4.91,4.63,1.02,2.16],[6.83,3.39,.94,3.04],[3.12,1.08,.88,1.61],[4.91,1.04,.92,1.64]]){
  k.window(f,x,y,w,h,{z:.055,glass:'glass:#372e28',frame:ivory,panes:[1,2],sw:.1,surround:red,proj:.225,sill:stone});
  k.boxF(f,x-.045,y+h+.065,w+.09,.063,.057,.242,stone);
 }
 k.boxF(f,1.14,.05,.104,8.49,.09,.235,deep);
 k.boxF(f,.64,.93,.58,.102,.096,.226,deep);
 k.boxF(f,.54,.02,.109,1.02,.105,.215,deep);
 k.boxF(f,1.64,4.46,.25,.381,.053,.226,iron);
 k.boxF(f,1.673,4.503,.184,.259,.234,.251,'paint:#e4d6ac');
 k.boxF(f,1.738,.05,.028,4.42,.072,.108,deep);
 const short=k.edge(1483.77,613.05,1485.49,613.05,[0,-1]);
 const side=k.edge(1485.49,613.05,1485.55,619.24,[1,0]);
 k.boxF(short,0,.011,short.len,8.385,-.55,.055,red);
 k.boxF(side,0,.021,side.len,8.366,-1.42,.057,red);
 for(const y of [1.32,4.98])k.window(short,.36,y,.94,2.31,{shape:'round',z:.07,panes:[1,2],surround:flue,frame:ivory,glass:'glass:#2d2525',sw:.138,proj:.221,sill:stone});
 k.boxF(short,-.042,8.405,short.len+.13,.155,-.59,.119,stone);
 k.boxF(side,.058,8.397,side.len,.16,-1.46,.141,stone);
 k.boxF(side,0,8.38,side.len,.044,-7.16,-1.33,slate);
 k.boxF(side,side.len-.185,.037,.138,8.27,.062,.139,flue);
}
// Front mulch and a short chain-link run shown in the current upper panel and winter oblique.
function site(k:Kit){
 const mul='paint:#684733',leaf='paint:#51623d',post='paint:#776f66';
 k.prism([[1480.56,602.89],[1483.48,603.05],[1486.59,601.91],[1486.61,597.11],[1479.43,597.11]],.015,.059,mul,mul);
 const edge=k.edge(1484.67,602.14,1486.45,602.14,[0,-1]);
 // The leafless tree at the corner of the mulched frontage is clear of both paths.
 const branch=(u:number[],v:number[],r:number,s:number)=>{
   const ring=([a,h,b]:number[],w:number)=>Array.from({length:6},(_,j)=>k.at(edge,a+w*Math.cos(j*Math.PI/3),h,b+w*Math.sin(j*Math.PI/3)));
   const p=ring(u,r),q=ring(v,s);
   for(let i=0;i<6;i++)k.quad(p[i],p[(i+1)%6],q[(i+1)%6],q[i],'paint:#655044');
 };
 const fork=[.92,3.36,3.87];
 branch([1.13,.012,3.74],fork,.23,.171);
 for(let j=0;j<5;j++){
   const a=j*2.39,dx=Math.cos(a),dz=Math.sin(a),h=6.8+.51*j;
   const mid=[.92+dx*1.35,h-1.75,3.87+dz*1.18],tip=[.92+dx*2.11,h,3.87+dz*2.15];
   branch(fork,mid,.112,.074);branch(mid,tip,.077,.044);
   for(const sign of [-1,1]){
     const out=[tip[0]+dx+sign*dz,tip[1]+1.33,tip[2]+dz-sign*dx];
     branch(tip,out,.044,.018);
     branch(out,[out[0]+sign*.56,out[1]+1.34,out[2]+.21],.019,.007);
     branch(mid,[mid[0]+sign*.9,mid[1]+1.41,mid[2]+sign*.73],.038,.011);
   }
 }
 // Terminate the stone apron inside No. 63, before the shared walk.
 k.prism([[1478.17,602.29],[1479.88,602.29],[1479.37,597.08],[1478.14,597.08]],.008,.046,'concrete:#c9bdaa','concrete:#d1c5af');
 const side=k.edge(1486.45,602.14,1486.47,615.82,[1,0]);
 for(const [frame,count] of [[edge,1],[side,6]] as const){
   for(let i=0;i<=count;i++){
     if(frame===side&&i===0)continue;
     k.boxF(frame,frame.len*i/count-.032,.01,.064,1.837,-.037,.037,post);
   }
   k.boxF(frame,.005,1.753,frame.len-.01,.042,-.026,.026,post);
   for(let j=-8;j<frame.len/.205;j++)for(const sign of [-1,1]){
     const t=j*.205,lo=Math.max(t,0),hi=Math.min(t+1.62,frame.len-.01);
     if(hi<=lo)continue;
     const v=(u:number,off:number)=>k.at(frame,u+off,sign===1 ? .09+u-t:1.71-u+t,sign*.006);
     k.quad(v(lo,0),v(lo,.012),v(hi,.012),v(hi,0),post,frame.n);
   }
 }
 for(const [x,z,h] of [[1484.84,602.6,1.41],[1485.47,602.84,1.54],[1485.95,603.15,1.28],[1484.47,604.99,1.13],[1484.5,608.66,.76],[1484.91,611.8,.88]]){
   k.ngon(x,z,.41,.065,h*.69,leaf,7,leaf);
   k.ngon(x-.06,z+.04,.337,h*.64,h,'paint:#475939',7,'paint:#536740');
 }
}
const walls:[string,P,P][]=[
 ['Charles Street No. 63',[1478.11,604.81],[1482.54,604.77]],
 ['East tall wall',[1482.54,604.77],[1482.64,613.41]],
 ['Stacked arched return',[1482.64,613.41],[1484.2,613.4]],
 ['East wing',[1484.2,613.4],[1484.27,619.21]]
];
export default {
 name:'Stephenson House',overlay:true,
 facades:walls.map(([label,a,b],i)=>({label,a,b,photos:i?1:4})),
 views:[
  {"label":"Charles 2023","cam":[1480.2,1.55,583.71],"look":[1479.5,5.18,604],"fov":68,"imageSize":[678,509],"ref":"https://www.torontojourney416.com/past-present-part-38/"},
  {"label":"Winter northeast","cam":[1496.5,1.67,596.8],"look":[1483.52,6.94,607.8],"fov":61,"imageSize":[1029,684],"ref":"https://commons.wikimedia.org/wiki/File:Stephenson_House_winter.jpg"},
  {"label":"Historic pair","cam":[1481,1.58,582],"look":[1478.34,5.81,604],"fov":54,"imageSize":[850,609],"ref":"https://digitalcollections.vicu.utoronto.ca/RS/pages/view.php?ref=2487"},
  {"label":"Pre-restoration bay","cam":[1483.55,1.55,589.3],"look":[1481.24,5.21,604],"fov":31.5,"imageSize":[577,850],"ref":"https://digitalcollections.vicu.utoronto.ca/RS/pages/view.php?ref=2696"},
  {"label":"Charles from west","cam":[1472,1.35,599.6],"look":[1480,3,604],"fov":78,"imageSize":[900,600]},
  {"label":"Charles from east","cam":[1488,1.35,598.9],"look":[1481,3,604],"fov":76,"imageSize":[900,600]},
  {"label":"Party line","cam":[1478.17,1.35,601],"look":[1478.11,3.6,604],"fov":86,"imageSize":[900,600]},
  {"label":"Bay left return","cam":[1484.36,1.36,601.42],"look":[1482,3,603.9],"fov":89,"imageSize":[900,600]},
  {"label":"Under bay hood","cam":[1481.2,1.27,602.5],"look":[1482,4.65,603.5],"fov":88,"imageSize":[900,600]},
  {"label":"Entrance reveal","cam":[1480.4,1.48,602.3],"look":[1479,2.6,604.12],"fov":81,"imageSize":[900,600]},
  {"label":"Eaves and dormers","cam":[1483.8,1.42,598.59],"look":[1480.97,10.31,604],"fov":56,"imageSize":[900,600]},
  {"label":"East north approach","cam":[1487.8,1.4,603.1],"look":[1483.8,3.64,611.4],"fov":71,"imageSize":[900,600]},
  {"label":"Wing reverse","cam":[1487.5,1.35,619.6],"look":[1484,3.6,610],"fov":83,"imageSize":[900,600]},
  {"label":"Return","cam":[1487.81,1.51,608],"look":[1484.55,4.17,613.4],"fov":76,"imageSize":[900,600]},
  {"label":"Rear joint","cam":[1480.5,1.34,624],"look":[1478.2,4,619],"fov":85,"imageSize":[900,600]},
  {"label":"East rear","cam":[1488.5,1.35,622],"look":[1484.4,3.6,619.2],"fov":86,"imageSize":[900,600]},
  {"label":"Under eave east","cam":[1485.61,1.42,602.02],"look":[1483.64,9.45,604.5],"fov":78,"imageSize":[900,600]},
  {"label":"Grazing side lights","cam":[1486.5,1.5,612.5],"look":[1483.7,4,608.6],"fov":67,"imageSize":[900,600]},
 ],
 build(k:Kit){frontage(k);east(k);site(k)}
} satisfies BuildingModel;
