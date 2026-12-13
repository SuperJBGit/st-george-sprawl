import type { Frame, Kit } from '../kit/kit';
import { buildGersteinHistoric } from './gerstein-historic';
import type { BuildingModel } from '../kit/models';

const limestone = 'libraryStone:#e4c798,#c9b998', trim = 'paint:#e4d1aa', shadow = 'paint:#756c5e';
const metal = 'paint:#353a37', sash = 'paint:#e1ddd0';
const portalTop = 12.570;
const walls = [
  {label:'Samuel addition · entrance block', a:[974.71,1111.68], b:[975.02,1126.62], photos:1},
  {label:'Samuel addition · reading-room lights north of entrance', a:[974.94,1100.24], b:[974.66,1113.89], photos:1},
  {label:'Recessed link · west upper lights south of entrance', a:[982.09,1129.04], b:[981.96,1135.43], photos:1},
  {label:'Historic library · tower doorway', a:[975.98,1147.77], b:[975.87,1153.50], photos:1},
  {label:'Historic library · north tower return above trees', a:[981.71,1147.90], b:[975.98,1147.77], photos:1},
  {label:'Historic library · first reading-room bays', a:[977.53,1154.45], b:[977.65,1162.15], photos:1},
  {label:'Historic library · southwest gable bay', a:[982.90,1183.99], b:[983.01,1194.60], photos:1},
  {label:'Historic library · south stone return', a:[983.01,1194.60], b:[1003.85,1194.50], photos:1},
  {label:'Morrison Pavilion · east curtain-wall run', a:[1029.17,1077.74], b:[1029.37,1118.79], photos:2},
  {label:'Morrison Pavilion · north glazed tower return', a:[1022.56,1077.76], b:[1029.17,1077.74], photos:2},
  {label:'Samuel · north reading-room bank',a:[975.26,1084.60],b:[1019.30,1084.46],photos:3},
  {label:'Samuel · glazed north slot',a:[1019.32,1086.90],b:[1022.59,1086.89],photos:2},
  {label:'Morrison · north dock mouth',a:[1022.56,1077.76],b:[1029.17,1077.74],photos:3},
  {label:'Morrison · first angled reading-room light',a:[1029.37,1118.79],b:[1031.52,1116.73],photos:2},
  {label:'Morrison · projecting reading-room end',a:[1034.95,1116.66],b:[1039.48,1121.35],photos:1},
{"label": "Anatomy Lane · stacked arched lights", "a": [1019.71, 1170.1], "b": [1041.61, 1170.1], "photos": 1}, {"label": "Morrison · east dock recess", "a": [1029.2, 1080.9], "b": [1029.22, 1085.45], "photos": 1},
] satisfies NonNullable<BuildingModel['facades']>;

function panel(k:Kit,f:Frame,u:number,y:number,w:number,h:number,d:number,finish:string) {
  k.quad(k.at(f,u,y,d),k.at(f,u+w,y,d),k.at(f,u+w,y+h,d),k.at(f,u,y+h,d),finish,f.n);
}
function lining(k:Kit,f:Frame,x:number,y:number,w:number,h:number,front:number,back:number,mat:string) {
  const ring=k.outline(x,y,w,h);
  for(let i=0;i<ring.length;i++){
    const [u,v]=ring[i],[b,c]=ring[(i+1)%ring.length];
    const inward=f.u.clone().multiplyScalar(v-c); inward.y=b-u;
    k.quad(k.at(f,u,v,front),k.at(f,b,c,front),k.at(f,b,c,back),k.at(f,u,v,back),mat,inward);
  }
}
// UVs span the full bank of glazing so adjacent panes see a continuous interior.
function printedPanel(k:Kit,f:Frame,x:number,y:number,w:number,h:number,d:number,material:string,
    wholeX=x,wholeY=y,wholeW=w,wholeH=h) {
  const corner=(u:number,v:number)=>k.at(f,u,v,d);
  k.face([corner(x,y),corner(x+w,y),corner(x+w,y+h),corner(x,y+h)],material,f.n,[],
    p=>[((p.x-f.o.x)*f.u.x+(p.z-f.o.z)*f.u.z-wholeX)/wholeW,(p.y-wholeY)/wholeH]);
}
function paintGrid(k:Kit,f:Frame,x:number,y:number,w:number,h:number,cols:number,rows:number,d:number,finish:string,glass:string) {
  panel(k,f,x,y,w,h,d,finish);
  for(let c=0;c<cols;c++) for(let r=0;r<rows;r++) {
    const dw=w/cols,dh=h/rows;
    panel(k,f,x+c*dw+.045,y+r*dh+.05,dw-.09,dh-.1,d+.025,glass);
  }
}
function west(k:Kit,x:number,a:number,b:number) { return k.edge(x,a,x,b,[-1,0]); }

function samuel(k:Kit) {
  const f=west(k,973.98,1111.68,1126.58), c=1118.9-1111.68;
  const clear=5.04, left=c+.12-clear/2, right=left+clear, sill=1.06, head=9.36;
  const stoneFace=.08, surround=.34;
  panel(k,f,0,.03,left,portalTop-.03,stoneFace,limestone);
  panel(k,f,right,.03,f.len-right,portalTop-.03,stoneFace,limestone);
  panel(k,f,left,head,clear,portalTop-head,stoneFace,limestone);
  panel(k,f,left,.03,clear,sill-.03,stoneFace,limestone);
  for(const [x,sign] of [[left,-1],[right,1]]) {
    panel(k,f,sign<0?x-.68:x,sill,.68,head-sill+.42,surround,trim);
    k.quad(k.at(f,x,sill,surround),k.at(f,x,head,surround),k.at(f,x,head,.025),k.at(f,x,sill,.025),shadow,f.u.clone().multiplyScalar(-sign));
  }
  k.quad(k.at(f,left,head,.025),k.at(f,right,head,.025),k.at(f,right,head,surround),k.at(f,left,head,surround),shadow,f.n.clone().set(0,-1,0));
  panel(k,f,left-.68,head,clear+1.36,.46,surround,trim);
  k.boxF(f,left-.83,head+.466,clear+1.66,.66,.08,.354,trim);
  k.boxF(f,left-1.02,head+1.13,clear+2.04,.14,.12,.52,trim);
  k.boxF(f,left-1.11,head+1.275,clear+2.22,.095,.16,.58,'paint:#827a63');
  for(const edge of [left,right]) {
    const u=edge===left?edge-.62:edge+.02;
    for(const y of [2.98,5.22,7.48,9.53]) panel(k,f,u,y,.60,.022,.355,shadow);
  }
  k.boxF(f,.01,portalTop-.14,f.len-.02,.18,.01,.30,trim);
  // Four opaque upper lights over four clear transoms and four entry leaves.
  const transom=4.06, divider=6.86;
  paintGrid(k,f,left,sill,clear,transom-sill,4,1,.04,metal,'glass:#262d2d');
  panel(k,f,left,transom,clear,divider-transom,.045,metal);
  for(let col=0;col<4;col++) {
    const pane=clear/4;
    printedPanel(k,f,left+pane*col+.038,transom+.05,pane-.076,divider-transom-.10,.079,'gerstein-door',left,transom,clear,divider-transom);
  }
  paintGrid(k,f,left,divider,clear,head-divider,4,1,.05,metal,'paint:#d5d8cd');
  for(let i=0;i<4;i++) {
    const x=left+clear*i/4;
    panel(k,f,x+.08,sill+.10,clear/4-.16,.16,.09,metal);
    printedPanel(k,f,x+.085,sill+.23,clear/4-.17,2.48,.095,'gerstein-door',left,sill,clear,2.9);
    panel(k,f,x+.19,sill+1.38,.235,.30,.12,'paint:#e0e3d8');
    panel(k,f,x+.21,sill+1.43,.19,.022,.135,metal);
    panel(k,f,x+clear/4-.19,sill+.94,.046,.44,.14,sash);
    panel(k,f,x+.06,sill+1.27,clear/4-.12,.06,.10,sash);
  }
  // Faceted flight with exposed risers and treads, supported by the visible threshold.
  const stairWidth=8.5, run=.40, count=6;
  const start=c-stairWidth/2;
  for(let i=0;i<count;i++){
    const y=sill*(count-i)/count, front=1.04+(i+1)*run;
    panel(k,f,start,y-sill/count,stairWidth,sill/count,front,'concrete:#999685');
    k.quad(k.at(f,start,y,front-run),k.at(f,start+stairWidth,y,front-run),k.at(f,start+stairWidth,y,front),k.at(f,start,y,front),'concrete:#aaa99a',f.n.clone().set(0,1,0));
    for(const [t,sign] of [[start,-1],[start+stairWidth,1]])
      k.quad(k.at(f,t,.016,front-run),k.at(f,t,.016,front),k.at(f,t,y,front),k.at(f,t,y,front-run),
        'concrete:#999685',f.u.clone().multiplyScalar(sign));
  }
  k.quad(k.at(f,start,sill,.0),k.at(f,start+stairWidth,sill,.0),k.at(f,start+stairWidth,sill,1.04),k.at(f,start,sill,1.04),'concrete:#a19f91',f.n.clone().set(0,1,0));
  // Bahga's southwest oblique shows the shallow boxed cheek at the exposed stair end.
  k.boxF(f,start-.37,.016,.34,sill-.016,.31,1.59,'concrete:#999685');
  k.boxF(f,start-.40,sill,.37,.085,.30,1.62,'concrete:#aaa99a');
  // Independent planter cheeks at the plaza, leaving the central stair free.
  for(const t of [start-2.46,start+stairWidth+.12]){
    k.boxF(f,t,.02,2.01,.68,.46,3.18,'concrete:#b9b3a4');
    k.boxF(f,t-.048,.71,2.106,.096,.415,3.23,trim);
    k.boxF(f,t+.095,.81,1.82,.07,.58,3.06,'paint:#564c39');
    for(let i=0;i<4;i++) k.boxF(f,t+.16,.89,1.71,.678+.081*(i%2),.68+i*.56,1.23+i*.56,'paint:#53633b');
  }
  for(const offset of [-1.51,1.51]) {
    const at=(y:number,z:number)=>k.at(f,c+offset,y,z);
    for(const [z,y] of [[1.02,sill],[3.0,.16]]) {
      k.boxF(f,c+offset-.028,y,.056,.89,z-.028,z+.028,metal);
    }
    k.quad(at(sill+.86,1.0),at(sill+.92,1.0),at(1.07,3.15),at(1.01,3.15),metal,f.u);
  }
  // An original outreach graphic on hanging fabric. Both banners have hem bars and stand-offs.
  for(const x of [left-3.05,right+1.06]) {
    printedPanel(k,f,x,3.86,1.88,5.38,.28,'gerstein-banner');
    for(const dx of [.05,1.76])k.boxF(f,x+dx,3.64,.045,.20,.12,.33,metal);
    k.boxF(f,x-.09,3.81,2.06,.035,.15,.33,metal);
    panel(k,f,x,3.76,1.88,.14,.24,'paint:#c6c2af');
    k.boxF(f,x-.1,9.25,2.08,.055,.12,.31,metal);
  }
  // Left photograph edge clips the next bay. Four white-framed stacks enter this crop.
  const wing=west(k,973.50,1100.24,1113.89);
  // The limestone face stops at each opening. The stock massing lies behind these reveals.
  const banks = [[1100.24,1102.09,2],[1102.86,1105.32,3],[1105.92,1108.57,3],[1109.13,1112.02,3]];
  panel(k,wing,0,.04,wing.len,3.50,0,limestone);
  panel(k,wing,0,8.04,wing.len,2.22,0,limestone);
  let last = 0;
  for (const [start,end] of banks) {
    const x = start-1100.24;
    if (x>last) panel(k,wing,last,3.54,x-last,4.50,0,limestone);
    last=end-1100.24;
  }
  panel(k,wing,last,3.54,wing.len-last,4.50,0,limestone);
  k.boxF(wing,0,10.25,wing.len,.17,-.10,.18,trim);
  // Narrow steel sash with a deep limestone border around each bank. The paired
  // transom rails and visibly wider piers separate the three complete window bays.
  for(const [a,b,cols] of banks) {
    const x=a-1100.24, width=b-a, low=3.54, high=8.04, rail=5.78, bar=.054;
    lining(k,wing,x,low,width,high-low,0,-.18,limestone);
    printedPanel(k,wing,x,low,width,high-low,-.18,'gerstein-window');
    for(let col=0;col<=cols;col++) {
      const u=x+col*(width-bar)/cols;
      k.boxF(wing,u,low,bar,high-low,-.174,-.114,sash);
    }
    for(const y of [low+.022,rail-.16,rail+.22,high-.065])
      panel(k,wing,x,y,width,.065,-.098,'paint:#dedfd2');
    k.boxF(wing,x-.085,low-.13,width+.17,.12,.06,.215,trim);
    k.boxF(wing,x-.10,high+.08,width+.20,.12,.08,.20,trim);
  }
  // The continuous garden-side lintel and drip edge return over the entrance canopy.
  k.boxF(wing,.02,8.54,wing.len-.12,.11,.02,.16,trim);
  k.boxF(wing,.02,8.66,wing.len-.12,.045,.07,.19,shadow);
  // Curved fabric awning over the left entrance. Glimpse of the frame beside the hedge.
  const x=2.34,w=3.02;
  panel(k,wing,x+.18,.85,w-.36,1.55,.04,metal);
  for(let i=0;i<8;i++) {
    const angle=(n:number)=>n*Math.PI/16;
    const front=(u:number,n:number)=>k.at(wing,u,2.31+.88*Math.cos(angle(n)),.12+1.02*Math.sin(angle(n)));
    k.quad(front(x,i),front(x+w,i),front(x+w,i+1),front(x,i+1),'paint:#427b9f',wing.n);
  }
  panel(k,wing,x,2.15,w,.17,1.14,'paint:#305e7c');
  for(const x of [5.72,7.28]) {
    panel(k,wing,x,1.12,1.03,1.00,.07,metal);
    panel(k,wing,x+.11,1.22,.81,.73,.11,'paint:#c6c3b5');
  }
  panel(k,wing,9.02,1.24,2.76,1.02,.075,shadow);
  for(let i=0;i<7;i++) panel(k,wing,9.06,1.30+i*.132,2.68,.049,.12,metal);

  // Right edge of the 2015 picture looks past the entrance onto the recessed west
  // face. The winter crop and the Alumni view show a lower framed screen.
  const link=k.edge(981.38,1129.04,981.25,1135.43,[-1,0]);
  const width=link.len;
  // Delimit the visible connector only. The shadow beside the old tower remains open.
  const recess=-.25, steel='paint:#526059';
  k.boxF(link,0,3.88,width,.185,recess-.09,.035,steel);
  k.boxF(link,.01,-.09,width-.02,.53,recess-.14,recess+.06,limestone);
  k.boxF(link,.012,.44,width-.024,3.44,recess-.12,recess,'glass:#485249');
  for(let i=0;i<5;i++){
    const x=i*width/5;
    k.boxF(link,x+.046,.46,width/5-.092,1.09,recess+.004,recess+.043,'paint:#b7af96');
    k.boxF(link,x+.014,.445,.06,3.437,recess+.012,recess+.14,steel);
  }
  for(const y of [1.56,3.23,3.78])k.boxF(link,.024,y,width-.048,.065,recess+.01,recess+.13,steel);
  for(const x of [-.064,width-.091])k.boxF(link,x,-.105,.155,8.668,-.557,.03,limestone);
  k.boxF(link,0,4.06,width,.239,-.472,-.012,shadow);
  k.boxF(link,0,7.24,width,1.36,-.472,-.012,limestone);
  panel(k,link,0,4.06,width,.26,0,limestone);
  panel(k,link,0,7.24,width,1.36,0,limestone);
  panel(k,link,0,4.32,.02,2.92,0,limestone);
  panel(k,link,width-.02,4.32,.02,2.92,0,limestone);
  lining(k,link,.02,4.32,width-.04,2.92,0,-.14,limestone);
  k.boxF(link,0,8.56,width,.13,-.15,.17,trim);
  panel(k,link,0,8.09,width,.12,.08,shadow);
  k.boxF(link,0,7.27,width,.16,-.07,.13,trim);
  printedPanel(k,link,.02,4.32,width-.04,2.92,-.14,'gerstein-window');
  for(const u of [.06,1.53,3.05,4.98,width-.09])
    k.boxF(link,u,4.32,.055,2.92,-.125,-.069,sash);
  for(const y of [4.36,6.75])
    panel(k,link,.02,y,width-.04,.073,-.057,sash);
  k.boxF(link,0,4.12,width,.14,-.03,.15,trim);

}

type Opening=[number,number,number,number];
const northStone='libraryStone:#c8bb9f,#b3a48e',northTrim='ashlar:#d6c8b1';
function reveal(k:Kit,f:Frame,o:Opening,front:number,back:number,finish:string){
  const loop=k.outline(...o);
  for(const [i,p] of loop.entries()){
    const q=loop[(i+1)%loop.length];
    k.quad(k.at(f,...p,front),k.at(f,...q,front),k.at(f,...q,back),k.at(f,...p,back),finish);
  }
}
function cutFace(k:Kit,f:Frame,outer:Opening,holes:Opening[],d:number,finish:string){
  const points=(o:Opening)=>k.outline(...o).map(p=>k.at(f,...p,d));
  k.face(points(outer),finish,f.n,holes.map(points));
}
function northSash(k:Kit,f:Frame,o:Opening,cols:number,levels:number[],depth:number){
  const [t,y,w,h]=o,front=.46,back=front-depth;
  reveal(k,f,o,front,back,northTrim);
  printedPanel(k,f,t,y,w,h,back,'gerstein-window');
  for(let i=0;i<=cols;i++){
    const u=t+.012+(w-.064)*i/cols;
    k.boxF(f,u,y+.012,.041,h-.024,back+.008,back+.064,sash);
  }
  for(const frac of levels)k.boxF(f,t+.014,y+h*frac,w-.028,.054,back+.012,back+.072,sash);
  k.boxF(f,t-.036,y-.088,w+.072,.079,front-.02,front+.13,northTrim);
}
function samuelNorth(k:Kit){
  const f=k.edge(975.26,1084.60,1019.30,1084.46,[0,-1]);
  const front=.46,count=14,start=1.22,pitch=2.81,bankEnd=start+count*pitch;
  const holes:Opening[]=[], tall:Opening[]=[], lower:Opening[]=[],basement:Opening[]=[];
  for(let i=0;i<count;i++){
    const t=start+i*pitch;
    tall.push([t+.16,5.42,pitch-.29,4.28]);
    lower.push([t+.16,3.07,pitch-.29,1.34]);
    for(const dx of [.38,1.69]){
      if(i===count-1 && dx>1)continue;
      basement.push([t+dx,.90,.67,.96]);
    }
  }
  const door:Opening=[bankEnd-1.18,.16,1.08,2.18];
  holes.push(...basement,door);
  cutFace(k,f,[0,.025,f.len,11.30],[[start-.07,2.77,bankEnd-start+.14,7.17],...holes],front,northStone);
  cutFace(k,f,[start-.07,2.77,bankEnd-start+.14,7.17],[...tall,...lower],front,northTrim);
  for(const o of tall)northSash(k,f,o,3,[.465,.545],.225);
  for(const o of lower)northSash(k,f,o,2,[.205],.19);
  for(const o of basement)northSash(k,f,o,2,[.31,.66],.16);
  reveal(k,f,door,front,.19,northTrim);
  panel(k,f,...door,.19,'paint:#aeaea1');k.boxF(f,door[0]+.83,.98,.034,.24,.21,.28,metal);
  k.boxF(f,start-.09,2.64,bankEnd-start+.18,.12,.42,.61,northTrim);
  k.boxF(f,0,11.31,f.len,.105,-.23,.58,'paint:#777767');
  // Close the end of the window band against the much narrower recessed connector.
  const cheek=k.edge(1019.30,1084.02,1019.34,1086.91,[1,0]);

  const slot=k.edge(1019.34,1086.90,1022.60,1086.89,[0,-1]);
  k.boxF(slot,-.08,-.11,slot.len+.16,.354,-.22,.208,metal);
  for(const t of [-.056,slot.len-.053])k.boxF(slot,t,.207,.116,10.64,-.204,.257,metal);
  k.boxF(slot,0,.213,slot.len,10.6,-.038,.072,metal);
  k.boxF(slot,0,10.79,slot.len,.112,-.26,.22,metal);
  // Continue the stone cheek across the stock side at the north slot.
  k.boxF(cheek,-.08,-.08,cheek.len+.12,11.38,-.19,.298,northStone);
  for(let i=0;i<2;i++){
    const t=i*slot.len/2;
    panel(k,slot,t+.015,.23,slot.len/2-.03,10.55,.11,'glass:#343d3e');
    k.boxF(slot,t+.022,.22,.049,10.57,.13,.198,metal);
  }
  for(const y of [.29,2.93,5.78,8.63,10.76])k.boxF(slot,.015,y,slot.len-.03,.07,.139,.21,sash);
  const inner=k.edge(1022.59,1086.92,1022.56,1077.37,[-1,0]);
  k.boxF(inner,-.069,-.079,inner.len+.12,17.327,-.104,.322,'ashlar:#aaa594');
  // The lower crossbars in the photograph stop short of the service drive.
  for(let j=0;j<13;j++)k.boxF(slot,.164+j*.225,.069,.031,1.149,.366,.408,metal);
  for(const y of [.123,.657,1.163])k.boxF(slot,.162,y,2.74,.043,.344,.428,metal);
  for(const x of [.143,2.89])k.boxF(slot,x,-.03,.056,1.264,.353,.435,metal);
}

function northDock(k:Kit,f:Frame){
  const mouth:Opening=[1.43,.04,4.58,4.48],back=-2.08,front=.012;
  cutFace(k,f,[0,.025,f.len,17.24],[mouth],front,'ashlar:#aaa594');
  reveal(k,f,mouth,front,back,'concrete:#817e71');
  panel(k,f,...mouth,back,'paint:#393a36');
  k.boxF(f,1.66,.12,2.43,1.60,back+.014,back+.068,'glass:#424948');
  for(const t of [1.70,2.82,4.02])k.boxF(f,t,.13,.046,1.59,back+.074,back+.118,sash);
  k.boxF(f,2.38,2.57,2.24,.86,back+.014,back+.10,metal);
  for(let j=0;j<5;j++)k.boxF(f,2.42,2.61+j*.154,2.16,.042,back+.111,back+.147,'paint:#868476');
  k.boxF(f,3.28,4.37,.44,.05,-1.04,-.77,'litSurface:#d3cfac');
  // Summer ivy on the dock piers. Preserve both the large opening and its soffit.
  for(const base of [.025,6.14]){
    for(let i=0;i<4;i++){
      const x=base+i*.288;
      k.boxF(f,x,.33+.13*i,.308,15.86-.79*Math.sin(4*i),.016,.092+.064*(i%2),'paint:#354d30');
      for(let j=0;j<9;j++)k.boxF(f,x-.06,.52+j*1.71+.28*Math.sin(i+j),.32+.042*i,1.13+.48*Math.sin(i-j),.049,.22+.061*Math.cos(3*j+i),'paint:#526531');
    }
  }
  // Low retaining cheeks open out toward the Hart House lawn.
  for(const [t,sign] of [[1.30,-1],[6.12,1]]){
    const a=k.at(f,t,0,.14),b=k.at(f,t+sign*.76,0,5.35);
    const side=k.edge(a.x,a.z,b.x,b.z,[sign,0]);
    for(const off of [-.14,.14])k.quad(k.at(side,0,.03,off),k.at(side,side.len,.03,off),
      k.at(side,side.len,.32,off),k.at(side,0,1.04,off),'ashlar:#aaa594');
    for(const [t,y] of [[0,1.04],[side.len,.32]])k.quad(k.at(side,t,-.025,-.14),k.at(side,t,-.025,.14),k.at(side,t,y,.14),k.at(side,t,y,-.14),northTrim);
    if(sign===1){
      for(let j=0;j<16;j++)k.boxF(side,.18+j*.181,.63,.029,1.043-.023*j,-.034,.035,metal);
      k.quad(k.at(side,.16,1.66,0),k.at(side,2.96,1.302,0),k.at(side,2.96,1.353,0),k.at(side,.16,1.711,0),metal);
    }
    k.quad(k.at(side,0,1.04,-.14),k.at(side,side.len,.32,-.14),k.at(side,side.len,.32,.14),k.at(side,0,1.04,.14),northTrim);
  }
  k.quad(k.at(f,1.44,.053,-2.08),k.at(f,6,.053,-2.08),k.at(f,6.82,.145,5.37),k.at(f,.59,.145,5.37),'concrete:#939089');
  // The City roof backs off at the mouth. Continue the projected roof and west cheek above it.
  k.quad(k.at(f,0,17.28,-3.30),k.at(f,f.len,17.28,-3.30),k.at(f,f.len,17.28,0),k.at(f,0,17.28,0),'paint:#71716a');
}
function facetedLights(k:Kit){
  const corners=[[1029.37,1118.79],[1031.52,1116.73],[1033.14,1118.4],[1034.95,1116.66],[1039.48,1121.35],[1038.01,1122.76]];
  for(let i=0;i<corners.length-1;i++){
    const [x,z]=corners[i],[xx,zz]=corners[i+1];
    const f=k.edge(x,z,xx,zz,[zz-z,x-xx]),n=Math.max(1,Math.round(f.len/1.3));
    // The east obliques show a dark low band and pale piers. Recess the screen
    // relative to the sill, without extending it into the service approach.
    const stone='ashlar:#b2a389',dark='paint:#404642';
    if(i===4){
      k.ngon(x,z,.389,-.082,17.267,stone,8,stone);
      k.boxF(f,-.045,-.11,f.len+.166,17.369,-.195,.249,stone);
      k.boxF(f,-.038,2.195,f.len+.163,.12,-.15,.315,dark);
      continue;
    }
    k.boxF(f,0,2.194,f.len,.107,-.22,.354,dark);
    k.boxF(f,0,-.093,f.len,.337,-.215,.175,dark);
    k.boxF(f,0,.238,f.len,1.956,-.18,.123,'glass:#354343');
    for(let j=1;j<n;j++)k.boxF(f,j*f.len/n-.023,.23,.046,1.98,.114,.194,metal);
    for(const y of [.31,1.87])k.boxF(f,.011,y,f.len-.022,.055,.12,.203,metal);
    for(const t of [-.13,f.len-.127])k.boxF(f,t,-.12,.257,17.375,-.202,.342,stone);
    k.ngon(x,z,.393,-.082,17.267,stone,8,stone);

    k.boxF(f,.004,2.298,f.len-.008,14.941,-.048,.147,dark);
    // The dusk view shows dark masonry above the illuminated banks at the turn.
    panel(k,f,0,13.18,f.len,4.08,.205,'ashlar:#827d71');
    for(let j=0;j<n;j++){
      const t=j*f.len/n,w=f.len/n;
      panel(k,f,t,2.35,w,10.83,.21,'glass:#615c50');
      k.boxF(f,t+.025,2.35,.074,10.84,.226,.39,metal);
    }
    for(const y of [2.29,4.51,7.39,10.28,13.15])k.boxF(f,0,y,f.len,.083,.23,.35,'paint:#88867a');
  }
}

function morrison(k:Kit) {
  // The two published architectural photographs show the east and north faces together.
  const east=k.edge(1029.61,1077.35,1029.81,1118.48,[1,0]);
  const north=k.edge(1022.25,1077.37,1029.61,1077.35,[0,-1]);
  const stone='ashlar:#aaa594', frame='paint:#b1b6b2', glass='glass:#303e40', dark='paint:#474744';
  const glazed=(f:Frame,t:number,w:number,low:number,high:number,slats:number[])=>{
    k.boxF(f,t-.075,low-.075,w+.15,high-low+.15,.018,.075,dark);
    k.window(f,t,low,w,high-low,{glass,frame,panes:[w>3?3:2,1],z:.076,sill:''});
    for(const y of slats){
      k.boxF(f,t,y,w,.11,.13,.257,sash);
      if(f===east&&low<3)k.boxF(f,t+.013,y-.101,w-.026,.098,.127,.199,metal);
    }
    for(const x of [t-.067,t+w])k.boxF(f,x,low,.072,high-low,.088,.209,frame);
    k.boxF(f,t-.08,low-.065,w+.16,.065,.09,.23,frame);
  };
  for(const f of [east,north]){
    if(f===east)panel(k,f,0,.03,f.len,17.23,.01,stone);
    else northDock(k,f);
    k.boxF(f,.02,17.26,f.len-.04,.095,-.12,.14,frame);
  }
  const towerEnd=10.40;
  glazed(east,3.05,5.20,5.62,16.87,[8.48,11.42,14.18,15.82]);
  glazed(north,1.46,4.86,5.62,16.87,[8.48,11.42,14.18,15.82]);
  for(const x of [1.37,6.32])k.boxF(north,x,5.51,.102,11.46,.064,.316,sash);
  for(const y of [5.52,16.89])k.boxF(north,1.378,y,5.043,.11,.065,.333,sash);
  k.boxF(north,1.85,17.29,3.862,.71,-.68,-.27,frame);
  for(let j=0;j<3;j++)panel(k,north,1.958+j*1.226,17.39,1.15,.54,-.252,glass);
  for(let j=0;j<8;j++)k.boxF(east,.012+j*.24,.53+.3*j,.256,15.91-j*.54,.025,.194+.07*Math.sin(j),'paint:#354d30');
  panel(k,east,3.55,.08,4.55,3.31,.062,dark);
  // Recess in the east cheek, backed by the retained City volume.
  for(const t of [3.27,8.10]) k.boxF(east,t,.04,.28,3.38,.005,.46,stone);
  k.boxF(east,3.26,3.42,5.14,.31,0,.49,stone);
  k.boxF(east,3.565,.035,4.52,.12,.07,.43,frame);
  for(const t of [4.57,5.78,6.99]) panel(k,east,t,.17,.058,3.11,.082,frame);
  facetedLights(k);
  // Two iron fence lengths inside the Queen’s Park walk, clear of road 347.
  for(const [x,z] of [[1065.34,1097.5],[1066.84,1109.7],[1068.34,1121.9]]){
    const fence=k.edge(x,z,x+1.5,z+12.2,[1,0]);
    for(let i=0;i<60;i++){
      const w=i%12===0?.083:.031;
      k.boxF(fence,i*fence.len/60,-.04,w,i%12===0?1.423:1.303,-w*.5,w*.5,metal);
    }
    for(const h of [.13,.91,1.12])k.boxF(fence,0,h,fence.len+.067,.042,-.028,.028,metal);
  }
  const spans=[[10.55,15.22],[15.78,20.55],[21.12,25.29],[25.85,30.38],
    [30.96,35.29],[35.85,40.49]];
  for(const [a,b] of spans) {
    glazed(east,a,b-a,2.11,13.62,[4.44,7.47,10.43,12.26]);
    k.boxF(east,a-.22,2.05,.16,11.68,.02,.28,stone);
  }
  // Strong dark split between the framed bays and sill line in the April panorama.
  for(const [a,b] of spans){
    k.boxF(east,a,.163,b-a,1.867,.028,.133,'glass:#323e3e');
    k.boxF(east,a-.158,-.066,.31,2.13,.02,.263,stone);
    for(let j=1;j<3;j++)k.boxF(east,a+(b-a)*j/3,.205,.057,1.82,.134,.196,metal);
    k.boxF(east,a,.031,b-a,.143,.021,.197,dark);
    k.boxF(east,a,.27,b-a,.073,.135,.206,frame);
  }
  k.boxF(east,towerEnd,13.62,east.len-towerEnd-.03,.13,.025,.25,frame);
  const outer=4.11, rise=3.62, cx=1025.03, spring=16.98, start=1087.88, end=1117.82;
  const roof=(i:number,z:number,out=0)=>{
    const a=Math.PI*i/18;
    return east.o.clone().set(cx+(outer+out)*Math.cos(a),spring+(rise+out)*Math.sin(a),z);
  };
  const cap=Array.from({length:19},(_,i)=>roof(i,start));
  k.face(cap,'paint:#566463',east.o.clone().set(0,0,-1));
  for(let i=0;i<18;i++) {
    k.quad(roof(i,start),roof(i,end),roof(i+1,end),roof(i+1,start),'copper:#796d60');
    for(let z=start+.25;z<end-.08;z+=.55)
      k.quad(roof(i,z,.027),roof(i+1,z,.027),roof(i+1,z+.035,.027),roof(i,z+.035,.027),'paint:#62594f');
  }
}


// December 12 Anatomy Lane reverse. An estimated five modules on the straight
// 21.46 m run. Do not carry the rhythm around the jog into the blind north side.
function anatomy(k:Kit) {
  const f=k.edge(1019.71,1171.45,1041.17,1171.45,[0,1]);
  const pale='libraryStone:#b5a484,#93846d',glass='glass:#303835';
  k.boxF(f,0,.012,f.len,14.638,-.58,0,pale);
  for(const y of [1.48,11.12,14.36]) k.boxF(f,.015,y,f.len-.03,.194,0,.31,trim);
  const pitch=f.len/5;
  for(let i=0;i<5;i++){
    const c=(i+.5)*pitch, left=c-1.53;
    paintGrid(k,f,left,1.78,3.06,7.98,3,5,.048,sash,glass);
    for(let j=0;j<2;j++){
      const t=left+.23+1.52*j;
      paintGrid(k,f,t,11.9,1.04,1.43,2,2,.052,sash,glass);
      for(const x of [t-.096,t+1.04])k.boxF(f,x,11.84,.096,1.54,.04,.194,trim);
      k.boxF(f,t-.11,11.75,1.26,.134,.02,.265,trim);
    }
    for(let j=1;j<3;j++)k.boxF(f,left+j*1.02-.06,1.786,.12,7.97,.062,.24,trim);
    for(const y of [3.33,4.92,6.52,8.12])k.boxF(f,left+.012,y,3.036,.142,.077,.214,trim);
    for(const x of [left-.13,left+3.06]) k.boxF(f,x,1.75,.13,8.03,.01,.32,trim);
    for(const y of [1.66,11.48]) k.boxF(f,left-.17,y,3.4,.11,0,.405,trim);
    const pt=(j:number,h:number,d:number)=>k.at(f,left+3.06*j/14,9.76+.71*(1-((j-7)/7)**2)+h,d);
    for(let j=0;j<14;j++){
      const a=left+3.06*j/14,b=left+3.06*(j+1)/14;
      k.quad(k.at(f,a,9.74,.055),k.at(f,b,9.74,.055),pt(j+1,0,.055),pt(j,0,.055),glass,f.n);
      k.quad(pt(j,0,.33),pt(j+1,0,.33),pt(j+1,.42,.33),pt(j,.42,.33),j%2?trim:pale,f.n);
      k.quad(pt(j,0,.053),pt(j+1,0,.053),pt(j+1,0,.33),pt(j,0,.33),shadow);
    }
    for(const dx of [-.51,.51]) panel(k,f,c+dx-.028,9.76,.056,.62,.15,sash);
  }
  for(let i=0;i<=5;i++) k.boxF(f,.04+i*(f.len-.64)/5,1.72,.56,9.32,.013,.36,pale);
  // Step back at the service end. Only cap the short terminal shoulders.
  const ret=k.edge(1041.17,1171.45,1041.17,1170.94,[1,0]);
  panel(k,ret,0,.02,ret.len,14.63,0,pale);
  const vent=k.edge(1026.8,1166.6,1030.4,1166.6,[0,1]);
  k.boxF(vent,0,14.59,3.6,1.26,-1.61,0,pale);
  for(let i=0;i<5;i++)panel(k,vent,.26,14.82+i*.15,3.08,.083,.03,metal);
  k.boxF(vent,-.09,15.86,3.78,.13,-1.7,.13,shadow);
  // A low edge only. Avoid projecting a historic ramp across current circulation.
  for(let i=0;i<9;i++) {
    const x=.35+i*1.09,y=.13+i*.067;
    k.boxF(f,x,.012,1.09,y,.48,.79,'concrete:#a29b89');
    k.boxF(f,x+.04,y,.045,.96,.59,.64,metal);
    k.quad(k.at(f,x,y+.88,.62),k.at(f,x+1.09,y+.947,.62),
      k.at(f,x+1.09,y+1.012,.62),k.at(f,x,y+.945,.62),metal);
  }
}

export default {
  name:'Gerstein Science Information Centre',overlay:true,facades:walls,
  views:[
    {"label":"Samuel entrance from King’s College Circle · Raysonho, April 2015","cam":[950.518,1.65,1117.852],"look":[970.465,5.491,1116.404],"fov":66.864,"imageSize":[750,497],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref0.jpg"},
    {"label":"Historic tower from the northwest lawn · SimonP, January 2007","cam":[926.515,1.65,1106.198],"look":[939.919,4.548,1121.041],"fov":34.129,"imageSize":[731,560],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref1.jpg"},
    {"label":"Historic tower and reading room · detail from the Circle path","cam":[949.6,1.67,1150.5],"look":[978,10.6,1155],"fov":62,"imageSize":[960,720]},
    {"label":"Historic southwest gable and return · Bahga, June 2018","cam":[959.43,1.65,1207.65],"look":[984.06,5,1187.5],"fov":64.25,"imageSize":[750,450],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref3.jpg"},
    {"label":"Historic doorway · ordinary Circle approach","cam":[967.5,1.67,1152.4],"look":[975.3,3.5,1150.56],"fov":60,"imageSize":[960,720]},
    {"label":"Historic south return · ordinary sidewalk approach","cam":[973.5,1.67,1201.83],"look":[990.5,5.1,1192.1],"fov":76,"imageSize":[960,640]},
    {"label":"Queen’s Park · April near 256","cam":[1074.78,2.55,1106.48],"look":[1034.8081585760665,2.55,1104.9793690727206],"fov":50,"imageSize":[750,488],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref20.jpg"},
    {"label":"Morrison east glazing · ordinary Hart House Circle approach","cam":[1053.25,1.67,1064.7],"look":[1029.85,6.85,1096],"fov":71,"imageSize":[960,640]},
    {"label":"Historic doorway relief · Bahga, June 2018","cam":[968.52,1.69,1149.98],"look":[983.03,12.32,1150.69],"fov":50.01,"imageSize":[373,560],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref8.jpg"},
    {"label":"GeoWalk · north window bank and dock, leaf-off","cam":[1025.87,1.4,1047.88],"look":[1018.33,6.93,1071],"fov":59,"imageSize":[750,472],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref9.jpg"},
    {"label":"GeoWalk detail · north slot beside dock","cam":[1025.87,1.41,1047.88],"look":[1021.41,5.15,1076.11],"fov":17,"imageSize":[374,533],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref10.jpg"},
    {"label":"Vincci Lui · ivy, terminal soffit and north dock, 2017","cam":[1037.55,1.47,1058.3],"look":[1024.22,7.16,1079.96],"fov":49,"imageSize":[420,560],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref11.jpg"},
    {"label":"Queen’s Park · April south return","cam":[1078.4,2.55,1122.5],"look":[1034,8.04,1120.15],"fov":40,"imageSize":[750,488],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref21.jpg"},
    {"label":"Queen’s Park · April near 229","cam":[1074.78,2.55,1106.48],"look":[1038.483556322852,2.55,1123.2897643169567],"fov":42,"imageSize":[750,488],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref19.jpg"},
    {"label":"Anatomy Lane · April 2014","cam":[1033.85,2.51,1199.49],"look":[1024.7,8.29,1171],"fov":76,"imageSize":[750,488],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref14.jpg"},
    {"label":"Queen’s Park · April near 245","cam":[1074.78,2.55,1106.48],"look":[1035.2562200061423,2.55,1112.6339267949115],"fov":70,"imageSize":[750,488],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref15.jpg"},
    {"label":"Queen’s Park · April gap","cam":[1079.4,2.55,1127.7],"look":[1036,8.07,1143],"fov":80,"imageSize":[750,488],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref16.jpg"},
    {"label":"Samuel plaza · Alumni tour","cam":[959.4,1.6,1117],"look":[975,6.42,1118.5],"fov":69,"imageSize":[747,560],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref17.jpg"},
    {"label":"Samuel from southwest · Bahga","cam":[967.6,1.65,1128.1],"look":[975,3.09,1118.52],"fov":70,"imageSize":[750,500],"ref":"../map-pipeline/reference/photos/gerstein-science-information-centre/builder-review/ref25.jpg"},
    {"label":"Audit 26","cam":[1040.141153,1.18,1113.398073],"look":[1037.215,2.25,1119.005],"fov":76,"imageSize":[748,480]},
    {"label":"Audit 28 reverse","cam":[988.064439,1.18,1130.357454],"look":[982.025,2.25,1132.235],"fov":76,"imageSize":[748,480]},
    {"label":"Audit 30","cam":[1018.936661,1.18,1080.901144],"look":[1020.955,2.25,1086.895],"fov":76,"imageSize":[748,480]},
    {"label":"Audit 32 reverse","cam":[1023.976232,1.18,1115.631168],"look":[1029.55,2.25,1118.62],"fov":76,"imageSize":[748,480]},
    {"label":"Morrison from east","cam":[1050,1.18,1111],"look":[1034,4.26,1118],"fov":88,"imageSize":[748,480]},
    {"label":"Morrison along bank","cam":[1035,1.18,1106],"look":[1032,3,1118],"fov":88,"imageSize":[748,480]},
    {"label":"West link north","cam":[972,1.18,1127.41],"look":[982,2.7,1132.7],"fov":81,"imageSize":[748,480]},
    {"label":"West link south","cam":[972,1.18,1142],"look":[982,2.25,1132],"fov":88,"imageSize":[748,480]},
    {"label":"North dock west","cam":[1018,1.18,1072],"look":[1026,3.35,1078],"fov":88,"imageSize":[748,480]},
    {"label":"North dock east","cam":[1034,1.18,1073],"look":[1025,3.1,1078],"fov":88,"imageSize":[748,480]},
    {"label":"Samuel slot reverse","cam":[1022,1.18,1082],"look":[1020.7,2.25,1086.88],"fov":88,"imageSize":[748,480]},
    {"label":"Dock mouth underside","cam":[1025.5,1.18,1075],"look":[1025.8,3.18,1078.99],"fov":88,"imageSize":[748,480]},
    {"label":"East underside","cam":[1040,1.18,1116],"look":[1036.91,2.6,1118.5],"fov":88,"imageSize":[748,480]},
    {"label":"Samuel west foot","cam":[967,1.18,1111],"look":[975,2.25,1119],"fov":88,"imageSize":[748,480]},
    {"label":"Samuel west reverse","cam":[967,1.18,1128],"look":[975,2.25,1118],"fov":88,"imageSize":[748,480]},
    {"label":"Stack low reverse","cam":[1035,1.18,1182],"look":[1025,4.7,1171],"fov":83,"imageSize":[748,480]},
    {"label":"Stack low forward","cam":[1021,1.18,1184],"look":[1032,3.4,1171],"fov":88,"imageSize":[748,480]},
  ],
  build(k){anatomy(k);samuel(k);samuelNorth(k);buildGersteinHistoric(k);morrison(k);},
} satisfies BuildingModel;
