import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';
import { drawFacadeBays } from '../kit/facadeBays';

// Queen's Park Crescent West. Photograph registration and limits are in the McMurrich model log.
const wall = 'rubble:#77746c,#938b7d';
const base = 'rubble:#878278,#9b9487';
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
  k.window(f,t,y,w,h,{shape,glass,frame:sash,surround:trim,sw:border,proj:.15,panes,sill:dark});
  const up=k.at(f,0,1).sub(f.o);
  k.quad(k.at(f,...outer[0]),k.at(f,...outer[1]),k.at(f,...outer[1],.15),k.at(f,...outer[0],.15),trim,up.clone().negate());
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
    for(const offset of [-.74,.74]) {
      window(k,back,c+offset-.55,5.86,1.10,4.30,sashHoles,'rect',[1,4],.10);
      window(k,back,c+offset-.55,11.26,1.10,5.18,sashHoles,'segmental',[1,4],.12);
    }
    facing(k,back,opening,trim,sashHoles);
  });
  facing(k,f,k.outline(0,5.04,f.len,15.23),wall,upperHoles);
  for(let i=0;i<=5;i++) {
    const t=.10+i*pitch;
    k.boxF(f,t,5.28,.30,12.58,.04,.22,wall);
    k.boxF(f,t-.03,17.87,.36,.25,.04,.29,trim);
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
  k.boxF(f,t-.30,.008,width+.60,.15,-.09,.37,trim);
}

function secondaryWalls(k: Kit) {
  const n=frame(k,north,.45), northHoles: V2[][]=[], lowerHoles: V2[][]=[];
  drawFacadeBays(k,[{...north,bays:2,firstCenter:3.34,pitch:3.36,sills:[5.19]}],(_,c,y)=>{
    window(k,n,c-.91,y,1.82,4.20,northHoles,'round',[1,4],.22);
  });
  window(k,n,15.47,5.59,1.01,3.92,northHoles,'round',[1,3],.15);
  for(const t of [3.30,6.16]) window(k,n,t,.30,1.02,2.21,lowerHoles,'rect',[1,2],.10);
  facing(k,n,k.outline(0,0,n.len,4.53),base,lowerHoles);
  facing(k,n,k.outline(0,4.53,n.len,8.70),wall,northHoles);
  k.boxF(n,.02,3.10,n.len-.04,.13,-.06,.15,trim);
  k.boxF(n,.08,12.98,n.len-.16,.17,-.10,.15,trim);
  k.boxF(n,0,13.21,n.len,.14,-.14,.24,copper);

  // The winter photograph resolves the gable and two stacked groups in this east face.
  const h=frame(k,shoulder,.47), shoulderHoles: V2[][]=[];
  for(const t of [1.65,3.43,5.21]) window(k,h,t-.49,15.72,.98,3.43,shoulderHoles,'round',[1,3],.15);
  for(const t of [2.19,4.61]) window(k,h,t-.55,10.57,1.10,3.53,shoulderHoles,'round',[1,3],.13);
  facing(k,h,[[0,0],[h.len,0],[h.len,20.30],[3.45,22.30],[0,20.70]],wall,shoulderHoles);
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
  k.boxF(c,0,20.60,c.len,.14,-.12,.26,copper);

  const s=frame(k,south,.43), southHoles: V2[][]=[];
  window(k,s,.51,7.47,1.23,4.05,southHoles,'rect',[1,4],.15);
  window(k,s,.77,15.19,1.53,4.82,southHoles,'round',[1,4],.24);
  facing(k,s,k.outline(0,5.31,s.len,15.33),wall,southHoles);
  facing(k,s,k.outline(2.95,0,s.len-2.95,5.31),wall);
  k.boxF(s,.06,19.88,s.len-.12,.18,-.11,.21,trim);
  k.boxF(s,0,20.60,s.len,.14,-.12,.26,copper);
  const a=k.at(c,c.len,0), b=k.at(s,s.len,0);
  k.quad(a,b,b.clone().setY(20.64),a.clone().setY(20.64),wall,c.n.clone().add(s.n));
}

const views: View[] = [
  {label:'Queen’s Park Crescent West · entrance and hall (Nanomed Dreams)',cam:[1061.135,1.447,1271.348],
    look:[1048.221,7.746,1257.436],fov:56.154,imageSize:[960,877],
    ref:'map-pipeline/reference/photos/mcmurrich-building/nanomed-dreams-east-2005.jpg'},
  {label:'Queen’s Park Crescent West · tall and low wings (Krawczyk / ACO Toronto)',cam:[1099.448,5,1211.487],
    look:[1081.189,7.596,1219.224],fov:54.97,imageSize:[1000,443],
    ref:'https://www.acotoronto.ca/images/buildings/Large/McMurrichBuilding.jpg'},
  {label:'East porch and south corner (U of T Learning Space Management)',cam:[1067,2.59,1280.916],
    look:[1054.3,7.593,1266.298],fov:63.022,imageSize:[800,600],
    ref:'https://lsm.utoronto.ca/images/Photos/Website/BuildingPhoto/MR.JPG'},
];

const model: BuildingModel = {
  name:'McMurrich Building',overlay:true,
  facades:[hall,entry,north,shoulder,corner,south].map(({label,a,b,photos})=>({label,a,b,photos})),
  views,
  build(k) {
    eastHall(k);
    porch(k);
    secondaryWalls(k);
  },
};

export default model;
