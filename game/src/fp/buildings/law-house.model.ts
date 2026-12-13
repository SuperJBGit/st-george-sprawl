import type { Kit, Frame } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brick='brick:#d1754d,#ce9978', buff='brick:#f4d594,#c89a68', stone='paint:#e4c896', ivory='paint:#eee3ca',
  deep='paint:#694734', iron='paint:#322c2a', pane='paint:#657383', slate='slateBand:#737682,#9b9a98';
type P=[number,number];
function frontage(k:Kit){
  const f=k.edge(1470.98,604.38,1478.08,604.32);
  const pos=(x:number,y:number,d:number)=>k.at(f,x,y,d);
  const edge=(a:number,b:number,c:number,d:number)=>{
    const p=pos(a,0,b),q=pos(c,0,d);
    return k.edge(p.x,p.z,q.x,q.z);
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
      // Small metal house numerals in the fanlight.
      for(const [j,rows] of ['111100111101111','111100111001111'].entries()){
        for(let i=0;i<15;i++)if(rows[i]==='1')
          face(g,k.outline(x+.125-j*.188-(i%3)*.047,cy+.46-Math.floor(i/3)*.052,.047,.052),-depth+.008,iron);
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
      if(dormer)k.boxF(g,u+(sign<0?-.125:0),y,.125,cy-y,-.085,.06,stone);
    }
    return a;
  }
  function wall(g:Frame,y:number,top:number,holes:P[][],m=brick){
    face(g,k.outline(0,y,g.len,top-y),0,m,holes);
  }
  const entrance=edge(4.62,.22,7.1,.22);
  wall(entrance,-.16,9.18,[opening(entrance,1.18,.38,1.59,3.97,true),opening(entrance,1.17,5.5,1.13,2.72)]);
  wall(edge(4.62,0,4.62,.22),-.16,9.18,[]);
  wall(edge(7.1,.22,7.1,-.62),-.16,9.18,[]);
  wall(edge(0,-.56,0,0),-.16,9,[]);
  wall(edge(0,0,4.62,0),-.16,9,[opening(f,2.29,5.38,1.16,2.67)]);
  box(-.052,8.22,7.148,.82,-1.5,-.04,brick);
  box(5.66,4.48,.28,.38,.21,.368,iron);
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
    const g=edge(c-.69,d+.105,c+.69,d+.105);
    const arch=k.outline(0,y+.26,1.38,2.67,'round');
    face(g,arch,0,stone,[opening(g,.69,y+.42,.936,2.28,false,true)]);
    const hood=k.outline(-.097,y+.23,1.574,2.785,'round');
    for(let i=1;i<hood.length-1;i++){
      const a=hood[i],b=hood[i+1],v=(p:P,t:number)=>k.at(g,...p,t);
      const n=g.u.clone().multiplyScalar(b[1]-a[1]);n.y=a[0]-b[0];
      k.quad(v(a,.13),v(b,.13),v(b,-.82),v(a,-.82),i===1||i===hood.length-2?deep:stone,n);
      k.quad(v(a,.13),v(b,.13),v(arch[i+1],0),v(arch[i],0),ivory,g.n);
    }
    box(c-.825,y+.195,1.65,.145,d-.34,d+.369,ivory);
    box(c-.078,y+2.748,.156,.562,d-.18,d+.322,stone);
    for(const u of [c-.685,c+.685]){
      box(u-.117,y+1.935,.234,.181,d-.071,d+.324,ivory);
      box(u-.08,y+1.756,.16,.215,d-.098,d+.254,stone);
    }
  }
  // Low landing with the open route on the party-line side.
  box(4.31,-.13,2.785,.504,-.04,1.76,'paint:#a59780');
  box(4.287,.304,2.809,.074,.176,1.803,stone);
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
  // Small pollarded tree in the bed west of the walk. No shared road furniture.
  const stem=(u:number,y:number,v:number,z:number,w:number)=>{
    const a=pos(u-.36,y,1.78),b=pos(v-.36,z,1.78);
    const l=k.edge(a.x,a.z,b.x,b.z);
    k.boxF(l,0,y,w,z-y,-w/2,w/2,'paint:#655043');
  };
  stem(-.45,-.06,-.44,1.91,.082);
  for(const u of [-.97,-.62,-.36,-.08]){
    const q=pos(u-.36,2.05,1.78);
    k.ngon(q.x,q.z+.17*Math.sin(u*10),.19,1.81,2.18+.13*Math.sin(6*u),'paint:#526531',6);
    k.ngon(q.x,q.z-.12,.155,1.68+.15*Math.cos(u*8),2.07,'paint:#354d30',5);
    const ring=(x:number,y:number)=>[[-.022,-.022],[.022,-.022],[.022,.022],[-.022,.022]].map(([a,b])=>pos(x+a-.36,y,1.78+b));
    const a=ring(-.448,1.44),b=ring(u,2.03);
    for(let i=0;i<4;i++)k.quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],'paint:#655043');
  }
}

export default {
  name:'Law House',overlay:true,
  facades:[{label:'Charles Street · No. 65',a:[1471.01,604.87],b:[1478.11,604.81],photos:5}],
  views: [{"label":"TorontoJourney416 · 2023 upper panel","cam":[1473.45,1.55,587],"look":[1475.3,5.81,604],"fov":39,"imageSize":[406,552],"ref":"../map-pipeline/reference/photos/law-house/builder-review/ref0.jpg"},
    {"label":"Commons winter · western bay","cam":[1490,1.55,595],"look":[1476.66,6.35,604],"fov":26,"imageSize":[314,657],"ref":"../map-pipeline/reference/photos/law-house/builder-review/ref1.jpg"},
    {"label":"2693 · restored frontage","cam":[1483,1.55,587],"look":[1476.34,5.64,604],"fov":28.9,"imageSize":[370,560],"ref":"../map-pipeline/reference/photos/law-house/builder-review/ref2.jpg"},
    {"label":"2694 · scaffold","cam":[1489,1.55,594],"look":[1479.55,5.36,604],"fov":37,"imageSize":[380,560],"ref":"../map-pipeline/reference/photos/law-house/builder-review/ref3.jpg"},
    {"label":"2695 · west crop","cam":[1490,1.55,594],"look":[1475.8,6.04,604],"fov":22.15,"imageSize":[263,616],"ref":"../map-pipeline/reference/photos/law-house/builder-review/ref4.jpg"},
    {"label":"West approach","cam":[1466,1.18,598],"look":[1473.8,2.7,604],"fov":66,"imageSize":[780,510]},
    {"label":"East approach","cam":[1484,1.18,598],"look":[1475,2.8,604],"fov":65,"imageSize":[780,510]},
    {"label":"Landing","cam":[1474.3,1.18,601.7],"look":[1476.87,2.38,604],"fov":87,"imageSize":[780,510]},
    {"label":"Bay underside","cam":[1471,1.18,601.8],"look":[1473.1,3,604],"fov":96,"imageSize":[780,510]},
    {"label":"Outer cheek","cam":[1470.5,1.18,601.6],"look":[1471.6,2,604],"fov":84,"imageSize":[780,510]},
    {"label":"High eaves","cam":[1474.4,1.18,599],"look":[1474.6,8.9,604],"fov":54,"imageSize":[780,510]},
    {"label":"Full Charles","cam":[1472.5,1.18,586],"look":[1474.5,6.1,604],"fov":59,"imageSize":[780,510]}],
  build:frontage,
} satisfies BuildingModel;
