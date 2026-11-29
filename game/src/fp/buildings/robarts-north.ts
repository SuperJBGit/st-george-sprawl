import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel, View } from '../kit/models';

// Original upper stacks only. Registration and image controls are listed in
// reference/photos/robarts-library/original-north-sources.md. Coordinates are metres.
const NE: V2 = [.5,-.866];
const concrete = 'concrete:#cbbfae', aggregate = 'paint:#a29989';
const rib = 'paint:#988e80', reveal = 'paint:#786f62';
const glazing = 'glass:#34424c', mullion = 'paint:#4f504c';
const westTip: V2 = [597.85,704.96], westShoulder: V2 = [604.26,707.90];
const huronShoulder: V2 = [598.30,711.35];
const eastShoulder: V2 = [677.24,750.28], eastTip: V2 = [683.22,753.31];

type Strip = {a:V2; b:V2; label:string; photos:number};
const west:Strip = {a:[612.47,710.26],b:[625.61,718.19],label:'Sussex stacks · northwest carrels',photos:2};
const middle:Strip = {a:[630.07,720.96],b:[654.89,734.42],label:'Sussex stacks · between the two concrete fins',photos:2};
const east:Strip = {a:[657.07,734.62],b:[670.79,744.00],label:'Sussex stacks · eastern carrels',photos:1};
const outerFinA: V2[] = [[625.68,718.24],[626.87,717.36],[626.89,713.16],[627.82,712.65],[632.02,715.03],[632.02,716.10],[628.20,718.29]];
const outerFinB: V2[] = [[655.63,734.02],[655.80,729.52],[656.40,729.12],[660.75,731.55],[660.75,732.87],[657.07,734.62]];

export const robartsNorthFacades: NonNullable<BuildingModel['facades']> = [
  {label:'Sussex stacks · northwest prow',a:westTip,b:westShoulder,photos:1},
  west,middle,east,
  {label:'Sussex stacks · east prow, northeast cheek',a:eastShoulder,b:eastTip,photos:1},
];
export const robartsNorthViews: View[] = [
  {label:'Original Robarts · northwest stacks from Huron–Sussex (Hitchcock, 2015)',
    cam:[542.076,1.65,645.366],look:[562.416,15.104,667.418],fov:45.975,imageSize:[1280,817],
    ref:'https://commons.wikimedia.org/wiki/File:John_P._Robarts_Research_Library_(2015).jpg'},
  {label:'Original Robarts · elevated Sussex face behind Bissell (LauraMeta, 2026)',
    cam:[705.067,39.567,567.574],look:[697.810,37.462,596.683],fov:34.808,imageSize:[960,628],
    ref:'https://commons.wikimedia.org/wiki/File:Bissel_Building-Ariel_View.jpg'},
];

function frame(k:Kit,a:V2,b:V2,hint:V2=NE) {
  return k.edge(...a,...b,hint);
}
function point(k:Kit,f:Frame,t:number,d:number):V2 {
  const p=k.at(f,t,0,d);
  return [p.x,p.z];
}
function panel(k:Kit,f:Frame,x:number,y:number,w:number,h:number,d:number,mat:string) {
  k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
}

// Fine folded ribs run continuously through a field. Projecting flat floor joints
// interrupt the corrugation and wrap onto the narrow return of each bay.
function ribbed(k:Kit,f:Frame,x:number,w:number,y:number,top:number,d:number,bandPitch=3.77) {
  const n=Math.max(2,Math.round(w/.155)), pitch=w/n;
  for(let i=0;i<n;i++){
    const t=x+i*pitch;
    for(const [start,end,da,db,mat] of [
      [0,.40,0,.056,rib],[.40,.66,.056,.056,aggregate],[.66,1,.056,0,aggregate],
    ] as const) {
      k.quad(k.at(f,t+start*pitch,y,d+da),k.at(f,t+end*pitch,y,d+db),
        k.at(f,t+end*pitch,top,d+db),k.at(f,t+start*pitch,top,d+da),mat,f.n);
    }
  }
  for(let h=top-bandPitch;h>y+.23;h-=bandPitch) panel(k,f,x,h,w,.22,d+.075,concrete);
}
function formed(k:Kit,f:Frame,lo:number,hi:number,d:number) {
  const count=Math.max(1,Math.round((hi-lo)/.76)),step=(hi-lo)/count;
  for(let i=0;i<count;i++){
    panel(k,f,0,lo+i*step,f.len,step-.032,d,concrete);
    panel(k,f,0,lo+(i+1)*step-.032,f.len,.032,d-.018,reveal);
  }
}
function glass(k:Kit,f:Frame,x:number,w:number,lo:number,hi:number,d:number) {
  panel(k,f,x,lo,w,hi-lo,d,glazing);
  for(let y=60.12;y>lo;y-=3.77) if(y<hi-.10) panel(k,f,x,y,w,.09,d+.035,mullion);
}
function capCheek(k:Kit,tip:V2,shoulder:V2,hint:V2,top:number,high:number,low:number) {
  const f=frame(k,tip,shoulder,hint), slot=f.len*.29;
  const foot=(t:number)=>high+(low-high)*t/f.len;
  const p=(t:number,y:number,d=.50)=>k.at(f,t,y,d);
  k.quad(p(0,high),p(f.len,low),p(f.len,low+.64),p(0,high+.64),concrete,f.n);
  k.face([p(0,high+.64),p(slot,foot(slot)+.64),p(slot,top),p(0,top)],glazing,f.n);
  for(let y=top-1.3;y>high+.75;y-=1.89) panel(k,f,0,y,slot,.072,.535,mullion);
  k.face([p(slot,foot(slot)+.64),p(f.len,low+.64),p(f.len,high+.66),p(slot,high+.66)],aggregate,f.n);
  ribbed(k,f,slot,f.len-slot,high+.66,top,.50);
  // Profile running diagonally down the soffit, back into the recessed glazed bay.
  k.quad(p(0,high),p(f.len,low),p(f.len,low-.12,-.36),p(0,high-.68,-.36),reveal);
  panel(k,f,0,top,f.len,.25,.50,concrete);
  return f;
}
function northwestProw(k:Kit) {
  const a=capCheek(k,westTip,westShoulder,NE,60.25,40.20,36.95);
  const b=capCheek(k,westTip,huronShoulder,[-1,0],60.25,40.20,36.95);
  const tipA=k.at(a,0,40.2,.5),tipB=k.at(b,0,40.2,.5);
  k.quad(tipA,tipB,k.at(b,0,60.5,.5),k.at(a,0,60.5,.5),mullion);
  const back=frame(k,huronShoulder,westShoulder,[-.5,-.866]);
  const p=(t:number,y:number,d:number)=>k.at(back,t,y,d);
  // The two edges of the inverted V converge on the point in Hitchcock's frame.
  // Ruled strips lead to the shoulder span and then the narrower two-light opening.
  const w=back.len;
  const rows=[
    [tipB,tipA],
    [k.at(b,b.len,36.95,.50),k.at(a,a.len,36.95,.50)],
    [p(w/2-1.55,34.62,.43),p(w/2+1.55,34.62,.43)],
  ];
  for(let row=0;row<2;row++){
    const n=row===0 ? 10 : 5;
    for(let i=0;i<n;i++){
      const at=(u:number,s:number)=>rows[row][s].clone().lerp(rows[row+1][s],u);
      const from=i/n,seam=(i+.95)/n,to=(i+1)/n;
      k.face([at(from,0),at(from,1),at(seam,1),at(seam,0)],concrete);
      k.face([at(seam,0),at(seam,1),at(to,1),at(to,0)],reveal);
    }
  }
  glass(k,back,w/2-1.55,3.10,31.20,34.62,.43);
  panel(k,back,w/2-.055,31.20,.11,3.42,.48,mullion);
  // Plain taller parapet behind the pointed screen, with open slots under the crown.
  k.boxF(back,0,64.6,w,1.90,-.03,.28,concrete);
  for(const x of [0,w-.82]) panel(k,back,x,60.5,.82,4.1,.28,concrete);
  k.face([k.at(a,0,60.50,.50),k.at(b,0,60.50,.50),k.at(b,b.len,60.50,.50),
    k.at(back,0,60.50,-.13),k.at(back,w,60.50,-.13),k.at(a,a.len,60.50,.50)],concrete);
}

// A carrel's angled nose carries a framed light, rough upper panels and a fine
// vertical strip of glazing. Its neighbours meet behind the projecting cheeks.
function carrel(k:Kit,f:Frame,t:number,w:number,sill:number,top:number,visibleBase:number,bandPitch=3.77) {
  const back=.49, projection=1.68;
  const offsets=[0,.17,.50,.83,1].map(n=>t+w*n);
  const depths=[back,.86,projection,.86,back];
  const windowWidth=Math.min(2.18,w*.44), c=t+w*.5;
  glass(k,f,t,w,visibleBase,top,back-.07);
  for(let i=0;i<4;i++){
    const a=point(k,f,offsets[i],depths[i]),b=point(k,f,offsets[i+1],depths[i+1]);
    const facet=frame(k,a,b,[f.n.x,f.n.z]),width=facet.len;
    const slot=(i===1||i===2) ? .135 : .24;
    ribbed(k,facet,0,width-slot,sill+3.04,top,0,bandPitch);
    glass(k,facet,width-slot,slot,sill+3.04,top,.018);
    const p=(j:number,d:number,y:number)=>k.at(f,offsets[j],y,d);
    k.quad(p(i,depths[i],sill),p(i+1,depths[i+1],sill),p(i+1,back,sill-.78),p(i,back,sill-.78),concrete);
    k.quad(p(i,depths[i],top),p(i+1,depths[i+1],top),p(i+1,back,top),p(i,back,top),concrete);
    panel(k,facet,0,sill,width,3.04,.005,concrete);
    // Project the two halves of one window onto the actual folded surface.
    const left=Math.max(offsets[i],c-windowWidth/2),right=Math.min(offsets[i+1],c+windowWidth/2);
    if(right>left){
      const scale=width/(offsets[i+1]-offsets[i]);
      panel(k,facet,(left-offsets[i])*scale,sill+.41,(right-left)*scale,2.27,.047,mullion);
      panel(k,facet,(left-offsets[i])*scale+.055,sill+.49,(right-left)*scale-.11,2.11,.057,glazing);
    }
  }
}
function row(k:Kit,range:Strip,count:number,heights:number[],top:number,lo:number,bandPitch=3.77){
  const f=frame(k,range.a,range.b),bay=f.len/count;
  for(let i=0;i<count;i++){
    const x=i*bay;
    const gap=.37;
    panel(k,f,x,lo,gap,top-lo,.53,concrete);
    carrel(k,f,x+gap,bay-gap,heights[i],top,lo,bandPitch);
  }
}
function fin(k:Kit,ring:V2[],lo:number,top:number){
  // Offset the open polyline along its own normals. Adjacent skins meet at the
  // intersection of the offset lines, including the two side returns.
  const normals=ring.slice(1).map(([x,z],i):V2=>{
    const dx=x-ring[i][0],dz=z-ring[i][1],len=Math.hypot(dx,dz);
    return [dz/len,-dx/len];
  });
  const points=ring.map(([x,z],i):V2=>{
    const a=normals[Math.max(0,i-1)],b=normals[Math.min(i,normals.length-1)];
    const m=.43/(1+a[0]*b[0]+a[1]*b[1]);
    return [x+m*(a[0]+b[0]),z+m*(a[1]+b[1])];
  });
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],out:V2=[b[1]-a[1],a[0]-b[0]];
    formed(k,frame(k,a,b,out),lo,top,0);
  }
  const f=frame(k,points[0],points[1]);
  k.face(points.map(([x,z])=>f.o.clone().set(x,top,z)),concrete,f.n.clone().set(0,1,0));
}

export function buildRobartsNorth(k:Kit) {
  northwestProw(k);
  // Two short end bays return from the northwest prow to the first uninterrupted run.
  const shoulder=frame(k,westShoulder,[609.21,710.95]);
  carrel(k,shoulder,0,shoulder.len,34.0,61.15,30.8);
  const step=frame(k,[609.21,710.95],[612.47,710.26]);
  formed(k,step,30.9,63.8,.50);
  row(k,west,2,[34.7,33.1],61.65,33.0);
  fin(k,outerFinA,32.7,66.85);
  // At the registered v7 depth, 2.62 m projects to the photographed 24 px
  // pitch across the two upper aggregate fields between the exposed fins.
  row(k,middle,2,[35.7,36.05],61.72,35.65,2.62);
  fin(k,outerFinB,34.0,68.05);
  row(k,east,2,[34.15,35.25],61.70,32.5);
  const eastBay=frame(k,[670.71,746.77],eastShoulder);
  carrel(k,eastBay,0,eastBay.len,35.50,60.95,34.70);
  // In the exposed strip to the left of Bissell, two dark lights are set one
  // above the other in a pale structural frame below the projecting carrel.
  panel(k,eastBay,0,18.3,eastBay.len,16.4,.45,concrete);
  const width=2.27, jamb=(eastBay.len-width)/2;
  panel(k,eastBay,jamb,20.0,width,6.65,.49,glazing);
  panel(k,eastBay,jamb,28.0,width,3.91,.49,glazing);
  panel(k,eastBay,jamb,26.73,width,.17,.54,reveal);
  capCheek(k,eastTip,eastShoulder,NE,60.50,40.0,35.1);
}
