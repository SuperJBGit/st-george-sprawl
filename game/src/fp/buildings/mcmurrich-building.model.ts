import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';
import { drawFacadeBays } from '../kit/facadeBays';

// Queen's Park Crescent West. Photograph registration and limits are in the McMurrich model log.
const wall = 'rubble:#858078,#9e9689';
const base = 'rubble:#99938b,#aca495';
const trim = 'ashlar:#aca18a';
const arch = 'ashlar:#b6a88c';
const dark = 'paint:#555447';
const sash = 'paint:#68634e';
const glass = 'glass:#3c443e';
const oak = 'paint:#663d2e';
const roof = 'slate:#535650';
const copper = 'copper:#617f70';

type Wall = { label: string; a: V2; b: V2; out: V2; photos: number };
const hall: Wall = {label:'Queen’s Park Crescent West · Anatomy hall',a:[1046.7243,1234.55],b:[1046.9838,1267.45],out:[1,0],photos:3};
const entry: Wall = {label:'Queen’s Park Crescent West · east entrance porch',a:[1046.9387,1261.74],b:[1046.9754,1266.40],out:[1,0],photos:2};
const north: Wall = {label:'Queen’s Park Crescent West · low north wing',a:[1046.54,1210.60],b:[1046.67,1227.67],out:[1,0],photos:1};
const shoulder: Wall = {label:'Queen’s Park Crescent West · tall north shoulder',a:north.b,b:hall.a,out:[1,0],photos:1};
const corner: Wall = {label:'Queen’s Park Crescent West · southeast corner bay',a:[1046.9838,1267.45],b:[1047.01,1270.77],out:[1,0],photos:1};
const south: Wall = {label:'South return · east corner above the path',a:[1034.65,1270.8101],b:[1047.01,1270.77],out:[0,1],photos:1};

function frame(k: Kit, w: Wall, offset: number): Frame {
  const f=k.edge(...w.a,...w.b,w.out);
  return {...f,o:k.at(f,0,0,offset)};
}

function facing(k: Kit,f: Frame,loop: V2[],material: string,holes: V2[][]=[],depth=0) {
  const on=(poly: V2[])=>poly.map(([t,y])=>k.at(f,t,y,depth));
  k.face(on(loop),material,f.n,holes.map(on));
}

function reveal(k: Kit,f: Frame,loop: V2[],front: number,back: number,material: string,outer=false) {
  const [a,b]=loop;
  const centre=(a[0]+b[0])/2;
  for(let i=0;i<loop.length;i++) {
    const j=(i+1)%loop.length, [x,y]=loop[i], [u,v]=loop[j];
    const normal=f.u.clone().multiplyScalar(centre-(x+u)/2).setY(i===0 ? 1 : y>Math.min(a[1],b[1])+1e-6 && v>Math.min(a[1],b[1])+1e-6 ? -1 : 0);
    if(outer) normal.negate();
    k.quad(k.at(f,x,y,front),k.at(f,u,v,front),k.at(f,u,v,back),k.at(f,x,y,back),material,normal);
  }
}

function window(k: Kit,f: Frame,t: number,y: number,w: number,h: number,
  holes: V2[][],shape: 'rect'|'segmental'|'round',panes: [number,number],border: number) {
  const outer=k.outline(t,y,w,h,shape,border);
  holes.push(outer);
  const depth=y<4 ? .282 : .205;
  const inset={...f,o:k.at(f,0,0,-depth)};
  k.window(inset,t,y,w,h,{shape,glass,frame:sash,surround:y<4?base:trim,sw:border,proj:.15,panes,sill:''});
  const opening=k.outline(t,y,w,h,shape);
  const jamb=y<4?base:trim;
  facing(k,f,outer,jamb,[opening],.041);
  reveal(k,f,opening,.041,.15-depth,jamb);
  reveal(k,f,outer,.041,0,jamb,true);
  k.boxF(f,t-.065,y-.108,w+.13,.106,-depth,.104,jamb);
  // Fine muntins lie just in front of the pane, behind the heavier sash bars.
  if(w>=1.06) for(const x of [t+w/3,t+2*w/3]){
    const h0=shape==='round'?h-.24:shape==='segmental'?h-.08:h;
    facing(k,inset,k.outline(x-.018,y+.036,.036,h0-.036),dark,[],.071);
  }

}

function eastHall(k: Kit) {
  const f=frame(k,hall,.47), lower=frame(k,hall,.73);
  const upperHoles: V2[][]=[], lowerHoles: V2[][]=[];
  const pitch=6.50;
  drawFacadeBays(k,[{...hall,bays:5,firstCenter:3.37,pitch,sills:[5.56]}],(_,c,y)=>{
    const opening=k.outline(c-1.63,y,3.26,11.74,'round');
    const ring=k.outline(c-1.63,y,3.26,11.74,'round',.36);
    const back={...f,o:k.at(f,0,0,-.12)}, sashHoles: V2[][]=[];
    upperHoles.push(ring);
    facing(k,f,ring,arch,[opening],.135);
    reveal(k,f,ring,0,.135,trim,true);
    reveal(k,f,opening,.135,-.12,arch);
    for(const [d,g] of [[.183,.075],[.18,.245]]){
      const o=k.outline(c-1.63,y,3.26,11.74,'round',g);
      const q=k.outline(c-1.63,y,3.26,11.74,'round',g+.06);
      facing(k,f,q,trim,[o],d);
      reveal(k,f,o,d,.132,trim);
      reveal(k,f,q,d,.132,arch,true);
    }
    for(const offset of [-.74,.74]) {
      window(k,back,c+offset-.55,5.86,1.10,4.30,sashHoles,'rect',[1,4],.10);
      window(k,back,c+offset-.55,11.26,1.10,5.18,sashHoles,'segmental',[1,4],.12);
    }
    facing(k,back,opening,trim,sashHoles);
  });
  facing(k,f,k.outline(0,5.04,f.len,15.23),wall,upperHoles);
  for(let i=0;i<=5;i++) {
    const t=.10+i*pitch;
    k.boxF(f,t,5.28,.30,12.58,-.016,.22,wall);
    k.boxF(f,t-.03,17.87,.36,.25,-.021,.29,trim);
  }
  k.boxF(f,0,18.17,f.len,.18,-.09,.20,trim);
  for(let t=.34;t<f.len-.55;t+=.77) {
    k.window(f,t,18.66,.40,.85,{shape:'round',glass:dark,surround:trim,sw:.055,proj:.10,sill:''});
  }
  k.boxF(f,0,19.78,f.len,.23,-.10,.24,wall);
  k.boxF(f,-.03,20.10,f.len+.06,.14,-.18,.30,copper);

  // The low stone wall and slate strip are continuous towards the porch.
  const porchCentre=(entry.a[1]+entry.b[1])/2-hall.a[1], porchWidth=4.37;
  for(const c of [1.6,4.2,6.7,9.3,12.0,14.2,17.1,19.2,22.2,24.4]) {
    window(k,lower,c-.53,1.43,1.06,2.62,lowerHoles,'segmental',[1,4],.10);
  }
  for(const c of [4.3,6.6,8.9,11.2,13.5,15.8,18.1]) {
    const vent=k.outline(c-.32,.07,.64,.42,'segmental');
    lowerHoles.push(vent);
    facing(k,lower,vent,dark,[],-.09);
    reveal(k,lower,vent,0,-.09,base);
  }
  const near=porchCentre-porchWidth/2, far=porchCentre+porchWidth/2;
  facing(k,lower,k.outline(0,0,near,5.01),base,lowerHoles);
  facing(k,lower,k.outline(far,0,lower.len-far,5.01),base);
  const up=k.at(lower,0,1).sub(lower.o);
  k.quad(k.at(lower,lower.len,0),k.at(f,f.len,0),k.at(f,f.len,5.01),k.at(lower,lower.len,5.01),base,lower.u);
  k.quad(k.at(lower,0,0),k.at(f,0,0),k.at(f,0,5.03),k.at(lower,0,5.03),base,lower.u.clone().negate());
  for(const [a,b] of [[0,near],[far,lower.len]]) {
    k.quad(k.at(lower,a,4.98,.18),k.at(lower,b,4.98,.18),
      k.at(lower,b,5.69,-.29),k.at(lower,a,5.69,-.29),roof,up);
    k.boxF(lower,a,4.89,b-a,.12,-.31,.19,copper);
  }
}

function porch(k: Kit) {
  const f=frame(k,entry,1.69), c=f.len/2-.04, eave=4.81, peak=6.28;
  const threshold=.17, width=2.15, height=3.16, t=c-width/2;
  const order=(grow:number,bottom:number):V2[]=>k.outline(t,threshold,width,height,'round',grow)
    .map(([u,y])=>[u,Math.max(bottom,y)]);
  const cut=order(.75,.015);
  const shape: V2[]=[[.09,0],[f.len-.10,0],[f.len-.10,eave],[c,peak],[.09,eave]];
  facing(k,f,shape,wall,[cut]);
  const border=order(.40,.058);
  facing(k,f,cut,arch,[border],.105);
  reveal(k,f,cut,0,.105,trim,true);
  const inner=k.outline(t,threshold,width,height,'round');
  facing(k,f,border,trim,[inner],.17);
  reveal(k,f,border,.105,.17,trim,true);
  reveal(k,f,inner,.17,-.26,arch);
  facing(k,f,inner,oak,[],-.26);
  k.boxF(f,c-.039,threshold,.078,height-.03,-.255,-.226,sash);
  k.boxF(f,t+.05,threshold+1.00,width-.1,.095,-.255,-.221,oak);
  for(const x of [c-.18,c+.13]) k.boxF(f,x,1.14,.041,.27,-.235,-.19,dark);
  for(const [edge,sign] of [[.09,-1],[f.len-.10,1]]) {
    const side=f.u.clone().multiplyScalar(sign);
    k.quad(k.at(f,edge,0,-1.38),k.at(f,edge,0),k.at(f,edge,eave),k.at(f,edge,eave,-1.38),wall,side);
    const post=edge-sign*.32;
    k.boxF(f,post-.085,.15,.17,3.48,.025,.142,arch);
    k.boxF(f,post-.15,3.65,.30,.18,.033,.189,arch);
  }
  const up=k.at(f,0,1).sub(f.o);
  for(const end of [-.08,f.len+.05]) {
    const roofEdge=[k.at(f,end,eave+.045,.24),k.at(f,c,peak+.08,.24),
      k.at(f,c,peak+.08,-1.39),k.at(f,end,eave+.045,-1.39)];
    const underside=roofEdge.map(p=>p.clone().addScaledVector(up,-.08));
    k.face(roofEdge,copper,up);
    k.face(underside,trim,up.clone().negate());
    k.quad(roofEdge[0],roofEdge[1],underside[1],underside[0],copper,f.n);
    k.quad(roofEdge[0],roofEdge[3],underside[3],underside[0],copper,f.u.clone().multiplyScalar(Math.sign(end-c)));
  }
  k.boxF(f,t-.30,-.024,width+.60,.182,-.27,.37,trim);
}

function secondaryWalls(k: Kit) {
  const n=frame(k,north,.45), northHoles: V2[][]=[], lowerHoles: V2[][]=[];
  drawFacadeBays(k,[{...north,bays:2,firstCenter:3.34,pitch:3.36,sills:[5.19]}],(_,c,y)=>{
    window(k,n,c-.91,y,1.82,4.20,northHoles,'round',[1,4],.22);
  });
  window(k,n,15.47,5.59,1.01,3.92,northHoles,'round',[1,3],.15);
  for(const t of [3.30,6.16]) window(k,n,t,.30,1.02,2.21,lowerHoles,'rect',[1,2],.10);
  facing(k,n,k.outline(.33,0,n.len-.33,4.53),base,lowerHoles);
  facing(k,n,k.outline(.33,4.53,n.len-.33,8.70),wall,northHoles);
  k.boxF(n,.698,3.10,n.len-.718,.13,-.06,.15,trim);
  k.boxF(n,.701,12.98,n.len-.781,.17,-.10,.15,trim);
  k.boxF(n,.728,13.21,n.len-.728,.14,-.14,.24,copper);

  for(const x of [3.34,6.70]){
    const head=k.outline(x-.91,5.19,1.82,4.2,'round',.06);
    const bead=k.outline(x-.91,5.19,1.82,4.2,'round',.166);
    facing(k,n,bead,arch,[head],.138);
    reveal(k,n,head,.138,.036,trim);
    reveal(k,n,bead,.138,.036,trim,true);
  }

  // The winter photograph resolves the gable and two stacked groups in this east face.
  const h=frame(k,shoulder,.47), shoulderHoles: V2[][]=[];
  for(const t of [1.65,3.43,5.21]) window(k,h,t-.49,15.72,.98,3.43,shoulderHoles,'round',[1,3],.15);
  for(const t of [2.19,4.61]) window(k,h,t-.55,10.57,1.10,3.53,shoulderHoles,'round',[1,3],.13);
  facing(k,h,[[0,0],[h.len,0],[h.len,20.30],[3.45,22.30],[0,20.70]],wall,shoulderHoles);
  // Close the cheek above the low roof against the original shoulder.
  k.quad(k.at(h,0,13.16),k.at(h,0,20.7),k.at(h,0,20.7,-.63),k.at(h,0,13.16,-.63),wall,h.u.clone().negate());
  k.boxF(h,-.453,13.155,.458,7.256,-.623,.013,wall);
  const apex=k.at(h,3.45,22.30,.09);
  for(const [t,y] of [[0,20.70],[h.len,20.30]]) {
    const end=k.at(h,t,y,.09);
    k.quad(end,apex,apex.clone().addScaledVector(h.n,-.67),end.clone().addScaledVector(h.n,-.67),copper,k.at(h,0,1).sub(h.o));
  }

  const c=frame(k,corner,.47), cornerHoles:V2[][]=[];
  drawFacadeBays(k,[{...corner,bays:1,sills:[1.28,6.77,12.35,17.56]}],(_,x,y)=>{
    window(k,c,x-.52,y,1.04,2.89,cornerHoles,'rect',[1,3],.11);
  });
  facing(k,c,k.outline(0,0,c.len,20.64),wall,cornerHoles);
  k.boxF(c,.008,.035,c.len-.008,.395,-.029,.062,base);
  k.boxF(c,.012,.431,c.len-.012,.129,-.035,.095,trim);
  k.boxF(c,0,20.60,c.len,.14,-.12,.26,copper);

  const s=frame(k,south,.43), southHoles: V2[][]=[];
  window(k,s,.51,7.47,1.23,4.05,southHoles,'rect',[1,4],.15);
  window(k,s,.77,15.19,1.53,4.82,southHoles,'round',[1,4],.24);
  facing(k,s,k.outline(0,5.31,s.len,15.33),wall,southHoles);
  facing(k,s,k.outline(2.95,0,s.len-2.95,5.31),wall);
  k.boxF(s,.06,19.88,s.len-.12,.18,-.11,.21,trim);
  k.boxF(s,0,20.60,s.len,.14,-.12,.26,copper);
  k.boxF(s,2.955,.035,s.len-2.955,.395,-.031,.063,base);
  k.boxF(s,2.961,.431,s.len-2.961,.129,-.034,.093,trim);
  const a=k.at(c,c.len,0), b=k.at(s,s.len,0);
  k.quad(a,b,b.clone().setY(20.64),a.clone().setY(20.64),wall,c.n.clone().add(s.n));
}

const tower: Wall={label:'Northeast lantern and stone pier',a:[1046.54,1210.60],b:[1046.555,1212.40],out:[1,0],photos:1};

function pierAndLantern(k:Kit){
  // UT Archives A1965-0004-22-53. The shaft stands just in front of the east cornice.
  const e=k.edge(1046.34,1209.50,1047.32,1211.36,[.885,-.465]), W=e.len, shade='paint:#2a302e';
  // boxF normally rests on masonry. Close the exposed reverse of every freestanding course.
  const course=(t:number,y:number,w:number,h:number,d:number,z:number,m:string)=>{
    k.boxF(e,t,y,w,h,d,z,m);
    k.quad(k.at(e,t,y,d),k.at(e,t+w,y,d),k.at(e,t+w,y+h,d),k.at(e,t,y+h,d),m,e.n.clone().negate());
  };
  course(-.045,-.08,W+.09,3.064,-1.96,.06,base);
  course(-.10,2.97,W+.20,.16,-2.02,.11,trim);
  course(0,3.12,W,10.374,-1.90,0,wall);
  course(-.083,13.485,W+.166,.218,-1.985,.084,trim);
  course(.012,13.70,W-.024,.272,-1.883,-.009,base);
  course(.065,13.965,W-.13,1.842,-1.833,-.07,shade);
  // Only the east profile resolves paired louvres. The far sides remain neutral.
  for(const t of [.056,W-.254])course(t,13.97,.198,1.835,-1.846,.006,wall);
  const openings:V2[][]=[];
  for(const x of [W/2-.356,W/2+.356]){
    const cut=k.outline(x-.287,14.07,.574,1.448,'round');
    const band=k.outline(x-.287,14.07,.574,1.448,'round',.063);
    openings.push(cut);
    reveal(k,e,cut,.077,-.072,trim);
    facing(k,e,band,arch,[cut],.077);
    reveal(k,e,band,.077,.031,arch,true);
    for(let j=0;j<7;j++)k.boxF(e,x-.284,14.12+j*.164,.568,.077,-.062,.005,'paint:#45514c');
  }
  facing(k,e,k.outline(.055,13.97,W-.11,1.83),trim,openings,.031);
  for(const x of [W/2-.708,W/2,W/2+.708]){
    const p=k.at(e,x,14,.079);
    k.ngon(p.x,p.z,.054,14.044,15.226,arch);
    k.boxF(e,x-.084,15.23,.168,.089,.018,.151,trim);
  }
  course(0,15.799,W,.13,-1.90,.012,trim);
  course(-.078,15.922,W+.156,.114,-1.973,.073,'paint:#454d47');
  const corners=[[-.10,.098],[W+.10,.098],[W+.10,-1.998],[-.10,-1.998]];
  const peak=k.at(e,W/2,16.84,-.95);
  const up=k.at(e,0,1).sub(e.o);
  for(let i=0;i<4;i++){
    const a=corners[i],b=corners[(i+1)%4];
    k.face([k.at(e,a[0],16.031,a[1]),k.at(e,b[0],16.031,b[1]),peak], 'metal:#b1b7aa',up);
  }
  const ridge='metal:#6f796d';
  for(const t of [.1,.5,.9]){
    const x=W*t;
    k.face([k.at(e,x-.022,16.038,.109),k.at(e,x+.022,16.038,.109),peak.clone().addScaledVector(up,.015)],ridge,up);
  }
  // Two documented curved facets, terminating before the unconfirmed round-wall openings.
  const n=frame(k,north,.45);
  const pts=[[1045.91,1209.84],[1045.49,1209.58],[1045.16,1209.34],[1043.98,1208.81]];
  for(let i=0;i<3;i++){
    const f=k.edge(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],[.44,-.9]);
    k.boxF(f,-.008,-.073,f.len+.016,13.27,-.49,0,wall);
    for(let t=.13;t<f.len;t+=.39)k.boxF(f,t-.086,10.94,.172,.23,-.021,.093,trim);
    k.boxF(f,.004,3.095,f.len-.008,.157,-.46,.109,trim);
    k.boxF(f,.003,11.193,f.len-.006,.19,-.49,.093,trim);
    k.boxF(f,.002,13.19,f.len-.004,.15,-.48,.11,copper);
  }
  k.boxF(n,1.07,11.19,n.len-1.07,.185,-.019,.125,trim);
  for(let t=1.32;t<n.len-.14;t+=.438)k.boxF(n,t,10.94,.2,.235,-.035,.108,trim);
}

function globesAndCarving(k:Kit){
  const f=frame(k,entry,1.69),c=f.len/2-.04;
  // Inner and outer rope orders, split colonnettes and imposts.
  for(const [grow,d] of [[.11,.212],[.335,.215],[.47,.168],[.635,.164]]){
    const ring=(a:number):V2[]=>k.outline(c-1.075,.17,2.15,3.16,'round',a).map(([x,y]):V2=>[x,Math.max(.19,y)]);
    const rim=ring(grow+.049),inner=ring(grow);
    // The legs close at the individual plinths.
    for(let j=1;j<inner.length;j++){
      const q=(j+1)%inner.length;
      k.quad(k.at(f,...inner[j],d),k.at(f,...inner[q],d),k.at(f,...rim[q],d),k.at(f,...rim[j],d),arch,f.n);
      k.quad(k.at(f,...inner[j],d),k.at(f,...inner[q],d),k.at(f,...inner[q],d-.056),k.at(f,...inner[j],d-.056),trim);
    }
  }
  const metal='metal:#383b35';
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const t=c+side*(1.19+.221*j),p=k.at(f,t,0,.205);
      k.ngon(p.x,p.z,.092,.142,2.177,arch,8);
      for(const y of [.172,2.164])k.boxF(f,t-.102,y,.204,.132,.137,.303,trim);
    }
    k.boxF(f,c+side*1.45-.36,2.285,.72,.098,.117,.336,arch);
    const t=c+side*1.993,p=k.at(f,t,0,.463);
    k.boxF(f,t-.042,2.025,.084,.091,.096,.478,metal);
    k.ngon(p.x,p.z,.129,2.077,2.225,metal,8);
    const centre=2.42;
    const pt=(i:number,j:number)=>{
      const ang=Math.PI*i/6,phi=-Math.PI/2+.055+(Math.PI-.11)*j/5;
      return k.at(f,t+.216*Math.cos(ang)*Math.cos(phi),centre+.216*Math.sin(phi),.463+.216*Math.sin(ang)*Math.cos(phi));
    };
    for(let i=0;i<12;i++)for(let j=0;j<5;j++)k.quad(pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),'paint:#f7f5ed',pt(i,j).sub(k.at(f,t,centre,.463)));
  }
  for(const dx of [-.975,-.578,.089,.486]) {
    k.boxF(f,c+dx,.311,.37,.699,-.264,-.233,'paint:#77462d');
    k.boxF(f,c+dx,1.312,.37,.69,-.264,-.233,'paint:#71412b');
  }
  // Carved blocks above the entrance, following the two spring points.
  for(let i=0;i<=24;i++){
    const angle=.155+i*(Math.PI-.31)/24;
    const p=(r:number,a:number):V2=>[c+Math.cos(a)*r,2.255+Math.sin(a)*r];
    facing(k,f,[p(1.57,angle-.056),p(1.673,angle),p(1.57,angle+.056),p(1.47,angle)],'ashlar:#d1bd99',[],.227);
  }
  // Arch above the door is masonry in both modern views.
  const spring=2.255;
  const section:V2[]=[[c-1.058,spring],[c+1.058,spring]];
  for(let j=1;j<16;j++)section.push([c+1.058*Math.cos(j*Math.PI/16),spring+1.058*Math.sin(j*Math.PI/16)]);
  facing(k,f,section,trim,[],-.203);
  k.boxF(f,c-1.067,spring-.101,2.134,.102,-.205,.034,arch);
  for(let j=-9;j<=9;j++)k.boxF(f,c+.106*j-.021,spring-.081,.043,.052,.035,.062,base);
}


// Directly above the low wing in A1965-0004-22-53. Stop at the far gable edge.
function roofReturn(k:Kit){
  const legs:[V2,V2,V2,number[]][]=[
    [[1046.67,1227.67],[1040.06,1228.05],[0,-1],[1.82,4.53]],
    [[1040.06,1228.05],[1039.83,1223.51],[1,0],[.94]],
    [[1039.83,1223.51],[1032.17,1223.74],[0,-1],[]]
  ];
  for(const [i,[a,b,out,lights]] of legs.entries()){
    const original=k.edge(...a,...b,out);
    const f={...original,o:k.at(original,0,0,.373)},w=f.len;
    const openings:V2[][]=[];
    for(const t of lights)window(k,f,t-.474,16.18,.948,1.91,openings,'segmental',[1,3],.109);
    if(i===2)window(k,f,w/2-.682,13.83,1.364,3.65,openings,'round',[1,4],.244);
    const seam=i===0 ? .489 : .392;
    const end=i===0?0:.371;
    const top:V2[]=i===2?[[w*.5,21.73]]:[];
    facing(k,f,[[-seam,13.127],[w+end,13.127],[w+end,20.35],...top,[-seam,20.35]],wall,openings);
    k.boxF(f,-seam+.02,19.62,w+end+seam-.04,.202,-.198,.126,trim);
    if(i<2)k.boxF(f,-seam+.014,20.243,w+seam+end-.058,.135,-.48,.131,copper);
    else for(const [t,x] of [[-seam,w*.5],[w+end,w*.5]]){
      k.quad(k.at(f,t,20.354,.126),k.at(f,x,21.734,.126),k.at(f,x,21.734,-.454),k.at(f,t,20.354,-.454),copper,k.at(f,0,1).sub(f.o));
    }
    if(i===2)k.boxF(f,w+end-.23,13.112,.247,7.207,-.452,.119,wall);
  }
}

function approach(k:Kit) {
  const f=frame(k,hall,.73),iron='paint:#24262a';
  // LSM. Stop on the building side of the crossing, clear of path 573.
  const block=(t:number,y:number,w:number,h:number,z:number,d:number,m:string)=>{
    k.boxF(f,t,y,w,h,z,d,m);
    k.quad(k.at(f,t,y,z),k.at(f,t+w,y,z),k.at(f,t+w,y+h,z),k.at(f,t,y+h,z),m,f.n.clone().negate());
  };
  block(22.13,-.072,2.05,.256,.774,1.065,base);
  block(22.085,.18,2.14,.089,.728,1.102,trim);
  for(const t of [22.17,23.146,24.122])block(t,.261,.049,1.009,.908,.957,iron);
  for(const y of [.698,1.209])block(22.135,y,2.066,.064,.892,.973,iron);
  // Directory at the south jamb. No speculative lettering or duplicate rack.
  for(const t of [31.392,32.523])block(t,-.031,.052,1.559,1.692,1.757,iron);
  block(31.455,.546,1.06,.939,1.699,1.754,'paint:#486779');
  block(31.477,1.21,1.016,.255,1.752,1.764,'paint:#20577a');
  block(26.286,-.054,.667,.286,.789,1.013,base);
  for(const t of [26.301,26.878])block(t,.219,.046,1.032,.889,.94,iron);
  for(const y of [.698,1.209])block(26.253,y,.729,.064,.88,.969,iron);
  // LSM path lamp beside rack 40. Decorative only.
  for(const [r,y,h,m] of [[.183,-.08,.24,iron],[.096,.143,.795,iron],[.054,.771,3.83,iron],
    [.134,3.81,3.93,iron],[.172,3.91,4.37,'paint:#cbd0c5'],[.205,4.356,4.45,iron],
    [.133,4.43,4.551,iron],[.045,4.529,4.682,iron]] as const)
    k.ngon(1051.12,1269,r,y,h,m,6,m);
  const tree=[1052.4,1252.0];
  k.ngon(tree[0],tree[1],.155,-.18,5.56,'paint:#574a3f',7,'paint:#473c36');
}

function seasonal(k:Kit) {
  // A single small crown at the near forecourt tree. Keep the surveyed tree farther east.
  const crown=(x:number,z:number,r:number,y:number,m:string)=>{
    const f=k.edge(x,z,x,z+1,[1,0]);
    const p=(i:number,h:number,s:number)=>{
      const a=i*Math.PI/4;
      return k.at(f,Math.cos(a)*s*r,y+h*r,Math.sin(a)*s*r);
    };
    for(let i=0;i<8;i++){
      const hint=p(i,0,1).sub(p(i,0,0));
      k.face([p(i,0,1),p(i+1,0,1),p(i+1,.78,.6),p(i,.78,.6)],m,hint);
      k.face([p(i,.78,.6),p(i+1,.78,.6),p(i,1.09,0)],m,hint);
      k.face([p(i,0,1),p(i+1,0,1),p(i,-.9,0)],m,hint);
    }
  };
  crown(1052.29,1251.75,2.44,6.08,'paint:#627447');
  crown(1052.65,1253.35,1.66,5.33,'paint:#697d49');
  crown(1051.62,1250.43,1.68,5.12,'paint:#576b3d');
  for(let i=0;i<13;i++){
    const a=i*2.4;
    crown(1052.34+Math.cos(a)*1.99,1252.1+Math.sin(a)*2.01,.91+.22*Math.cos(i),5.88+Math.sin(i)*1.26,
        ['paint:#697d49','paint:#627447','paint:#576b3d'][i%3]);
  }
  // Low-relief foliage. Keep the clay and stone edges visible through irregular gaps.
  const sprig=(f:Frame,t:number,y:number,d:number,w:number,h:number,seed:number)=>{
    const col=['paint:#587435','paint:#6d893d','paint:#445e29','paint:#637f38'];
    const tip=k.at(f,t,y,d+.082);
    const edge=(i:number)=>{
      const a=i*Math.PI/5,r=.86+.245*Math.sin(seed+7.93*i);
      return k.at(f,t+Math.cos(a)*w*r,y+Math.sin(a)*h*r,d+.025*Math.sin(seed+i*2));
    };
    for(let i=0;i<10;i++)k.face([edge(i),edge((i+1)%10),tip],col[(seed+i*3)%4],f.n);
  };
  const f=frame(k,hall,.47);
  for(const [t,n] of [[26.25,26],[19.75,14]])for(let i=0;i<n;i++){
    const y=5.94+i*.347;
    sprig(f,t+.103*Math.sin(1.3*i),y,.251,.24+.047*Math.cos(i),.47,i);
    if(i%4!==2)sprig(f,t+.23*Math.cos(i*2),y-.134,.274,.141,.275,i+517);
  }
  const a=frame(k,entry,1.69);
  for(let i=0;i<18;i++){
    const t=.16+i*.208;
    const y=4.04+.582*Math.min(t,4.58-t);
    sprig(a,t,y+.086*Math.cos(i*2),.063,.247,.314,i+70);
    if(i%3!==0)sprig(a,t+.045,y-.245,.115,.179,.28,i+6);
  }
}

const archive='https://collections.library.utoronto.ca/view/utarmsCPC:A1965-0004-22-53';
const university='https://lsm.utoronto.ca/images/Photos/Website/BuildingPhoto/MR.JPG';
const summer='map-pipeline/reference/photos/mcmurrich-building/nanomed-dreams-east-2005.jpg';
const views: View[] = [
  {label:'Queen’s Park Crescent West · entrance and hall (Nanomed Dreams)',cam:[1061.135,1.447,1271.348],
    look:[1048.221,7.746,1257.436],fov:56.154,imageSize:[960,877],
    ref:'map-pipeline/reference/photos/mcmurrich-building/nanomed-dreams-east-2005.jpg'},
  // Previous Round 3 v1 Krawczyk calibration [1099.448,5,1211.487] to [1081.189,7.596,1219.224], 54.97 degrees, 1000 x 443.
  {label:'Anatomy Building - University of Toronto Archives, January 1927',cam:[1073.94,6.44,1197.51],
    look:[1043.73,9.01,1223.73],fov:73.77,imageSize:[1140,936],ref:archive},
  {label:'East porch and south corner (U of T Learning Space Management)',cam:[1067,2.59,1280.916],
    look:[1054.3,7.593,1266.298],fov:63.022,imageSize:[800,600],
    ref:'https://lsm.utoronto.ca/images/Photos/Website/BuildingPhoto/MR.JPG'},
  {label:'Archive crop - paired louvres and cap',cam:[1073.94,6.44,1197.51],look:[1046.8,14.65,1210.5],fov:7.08,imageSize:[650,790],ref:archive},
  {label:'Low NE - curved cornice and pier return',cam:[1054.3,1.35,1204.64],look:[1046.1,7.38,1211.4],fov:68,imageSize:[760,980],ref:archive},
  {label:'Low SE - underside of lantern and arch pair',cam:[1055.9,1.28,1218.93],look:[1047.1,8.26,1213],fov:63,imageSize:[830,990],ref:archive},
  {label:'Low north approach to the porch',cam:[1052.76,1.28,1257.85],look:[1048.5,2.99,1263.72],fov:68,imageSize:[940,790],ref:university},
  {label:'Low south approach to the porch',cam:[1053.63,1.26,1268.81],look:[1048.46,2.68,1263.74],fov:69,imageSize:[960,760],ref:summer},
  {label:'Under the copper gable',cam:[1050.92,1.23,1263.56],look:[1048.63,3.69,1264.04],fov:78,imageSize:[850,990],ref:university},
  {label:'Head-on door and jamb review',cam:[1054.38,1.59,1264.06],look:[1048.66,2.96,1264.06],fov:62,imageSize:[830,943],ref:summer},
  {label:'Lower stone and sash returns looking north',cam:[1050.72,1.48,1260.3],look:[1047.65,2.86,1255.8],fov:64,imageSize:[940,760],ref:summer},
  {label:'Southeast path looking toward the corner',cam:[1053.4,1.54,1277.2],look:[1046.8,4.3,1269.8],fov:65,imageSize:[980,860],ref:university},
  {label:'Low north wing from Queen’s Park',cam:[1064.8,1.48,1222.1],look:[1046.98,7.33,1220.21],fov:69,imageSize:[1032,890],ref:archive},
  {label:'Archive oblique - inside the louvre heads',cam:[1050.44,1.32,1210.44],look:[1046.95,14.55,1210.64],fov:17,imageSize:[853,766],ref:archive},
];

const model: BuildingModel = {
  name:'McMurrich Building',overlay:true,
  facades:[hall,entry,north,shoulder,corner,south,tower].map(({label,a,b,photos})=>({label,a,b,photos})),
  views,
  build(k) {
    eastHall(k);
    porch(k);
    secondaryWalls(k);
    pierAndLantern(k);
    globesAndCarving(k);
    roofReturn(k);
    approach(k);
    seasonal(k);
  },
};

export default model;
