import type { Frame, Kit, V2 } from '../kit/kit';
import { foyerSouth, foyerWest, house, houseLink, support } from '../rotmanForecourt';
import type { BuildingModel } from '../kit/models';

type Band = [number,number,number,number];
const brick='brick:#965f50,#ac9280', limestone='concrete:#c9bdaa', steel='metal:#717c82';
const zinc='paint:#8b9291', oak='paint:#5b453b', black='metal:#363b42';
const historic='brick:#985d44,#b2977e';
const wall=(k:Kit,a:V2,b:V2,n:V2,d=.24)=>{
  const f=k.edge(...a,...b,n);
  return {...f,o:k.at(f,0,0,d)};
};
function pane(k:Kit,f:Frame,[t,y,w,h]:Band,d:number,mat:string) {
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function curtain(k:Kit,f:Frame,r:Band,count:number,rows:number,kind:'old'|'court'|'hall'|'tower',d=.06,palette?:string[]){
  const [t,y,w,h]=r, pitch=w/count, floor=h/rows;
  const colours=palette??(kind==='tower'?['glass:#496d88','glass:#718da0','glass:#597a92','glass:#587990','glass:#8b9fab']:
    kind==='hall'?['glass:#596258','glass:#7b7c65','glass:#696e5f','glass:#525e58']:
    ['glass:#738183','glass:#849393','glass:#647578','glass:#86918e']);
  const fw=kind==='tower'?.046:kind==='hall'?.092:.071;
  const mullion=kind==='court'?'paint:#65716c':kind==='old'?steel:black;
  // The glass units stop at the metal grid. Frame depth is visible at street height.
  pane(k,f,r,d,mullion);
  for(let j=0;j<count;j++)for(let l=0;l<rows;l++){
    const a=t+j*pitch+fw/2,b=y+l*floor+fw/2;
    pane(k,f,[a,b,pitch-fw,floor-fw],d+.014,colours[(j+Math.floor(j/4)+(kind==='tower'?0:kind==='court'?l:Math.floor(l/3)))%colours.length]);
    if(kind==='tower' && (j+2*l)%4===1) {
      pane(k,f,[a+.08,b+.12,Math.min(pitch*.25,.34),floor-.23],d+.037,'glass:#4a5a62');
    }
  }
  for(let j=0;j<=count;j++){
    const a=t+j*pitch;
    k.boxF(f,a-fw*.5,y,fw,h,d+.02,d+(kind==='hall'?.20:.105),mullion);
  }
  for(let l=1;l<rows;l++)pane(k,f,[t,y+l*floor-.033,w,.066],d+.123,mullion);
}
function original(k:Kit){
  const first=wall(k,[715.51,673.81],[715.71,691.87],[-1,0]);
  const second=wall(k,[716.73,694.49],[716.93,712.58],[-1,0]);
  for(const [f,h] of [[first,12.60],[second,14.39]] as const){
    pane(k,f,[0,.065,f.len,h-.065],.009,brick);
    pane(k,f,[0,.08,f.len,1.33],.032,limestone);
    pane(k,f,[0,4.48,f.len,.27],.048,limestone);
    k.boxF(f,-.045,h-.29,f.len+.09,.31,.025,.23,zinc);
  }
  curtain(k,first,[.12,9.34,first.len-.24,2.35],13,2,'old');
  curtain(k,first,[.19,1.62,first.len-.38,2.43],12,2,'old');
  for(let i=0;i<4;i++) {
    const t=1.67+i*4.40;
    curtain(k,first,[t,5.13,.69,3.16],1,2,'old');
  }
  const turn=wall(k,[716.93,712.58],[726.34,712.42],[0,1]);
  pane(k,turn,[0,.06,turn.len,14.32],.009,brick);
  pane(k,turn,[0,.08,turn.len,1.35],.029,limestone);
  for(const [f,front] of [[second,true],[turn,false]] as const) {
    const lowerStart=front?12.54:.03,lowerWidth=front?f.len-12.54:5.05;
    pane(k,f,[lowerStart,1.48,lowerWidth,7.31],.059,zinc);
    curtain(k,f,[lowerStart+.06,1.67,lowerWidth-.12,2.64],front?5:4,2,'old',.084);
    const extent=front?f.len:5.0;
    pane(k,f,[0,5.2,extent,4.51],.061,zinc);
    curtain(k,f,[.05,5.54,extent-.10,2.37],front?15:4,2,'old',.087);
    const upper=front?f.len:2.57;
    pane(k,f,[0,9.71,upper,4.60],.064,zinc);
    curtain(k,f,[.08,10.72,upper-.16,2.36],front?15:2,2,'old',.092);
  }
  // Narrow setback measured on the City west facade between the two ranges.
  // The interlocking zinc panels and projecting shades remain visible from the road.
  for (const [f,run] of [[second,second.len],[turn,2.55]] as const) {
    for (const y of [8.27,8.93,9.58,10.22,13.58,14.05]) {
      pane(k,f,[0,y,run,.020],.138,'paint:#677477');
    }
    for (const y of [6.18,6.83,7.54,11.31,11.94,12.58]) {
      k.boxF(f,.12,y,run-.24,.045,.152,.237,'paint:#a5aaa5');
    }
  }
  const jog=wall(k,[721.55,691.81],[721.58,694.44],[-1,0]);
  pane(k,jog,[0,.08,jog.len,12.44],.018,brick);
  // The south-end aerial resolves the zinc-clad teaching wing behind the street roof.
  const loft=wall(k,[725.30,694.66],[725.50,705.20],[-1,0],.20);
  const low=21.71, high=24.48;
  for(let i=0;i<8;i++) {
    const a=i*loft.len/8,b=(i+1)*loft.len/8;
    k.quad(k.at(loft,a,14.48,.05),k.at(loft,b,14.48,.05),
      k.at(loft,b,low+(high-low)*(i+1)/8,.05),k.at(loft,a,low+(high-low)*i/8,.05),zinc,loft.n);
  }
  curtain(k,loft,[.24,15.38,loft.len-.48,1.33],8,2,'old',.09);
  curtain(k,loft,[.24,18.69,loft.len-.48,2.09],8,2,'old',.09);
  k.quad(k.at(loft,0,low+.04,.07),k.at(loft,loft.len,high+.04,.07),
    k.at(loft,loft.len,high+.04,-24.85),k.at(loft,0,low+.04,-24.85),'paint:#9fa5a6');
  const face=wall(k,[725.50,705.20],[725.60,710.82],[-1,0],.25);
  pane(k,face,[0,14.50,face.len,7.66],.04,zinc);
  curtain(k,face,[.12,14.71,face.len-.24,6.32],5,4,'old',.10);
  const gable=wall(k,[725.60,710.82],[746.97,710.80],[0,1],.56);
  pane(k,gable,[0,14.58,21.20,5.5],.02,zinc);
  curtain(k,gable,[.22,15.08,9.72,3.82],8,3,'old',.087);
  curtain(k,gable,[10.25,15.11,6.9,3.76],6,2,'old',.087);
}
function originalEntrance(k:Kit){
  const courtBrick='longBrick:#ac7360,#a18676';
  const f=wall(k,[721.14,654.37],[721.99,666.34],[-1,0],.210);
  pane(k,f,[0,.06,f.len,18.29],.004,courtBrick);
  pane(k,f,[0,.07,f.len,1.0],.025,limestone);
  for(const y of [4.92,8.83,12.83])pane(k,f,[0,y,f.len,.36],.037,limestone);
  curtain(k,f,[.86,5.56,4.47,11.74],6,8,'court',.40);
  // Sutherland's 2011 court view shows two blue-grey panel courses below the glass.
  const fascia = 'paint:#586777', joint = 'paint:#364350';
  k.boxF(f,.80,5.01,4.57,.55,.095,.69,fascia);
  pane(k,f,[.80,5.28,4.57,.018],.695,joint);
  for(const t of [1.95,3.09,4.23])pane(k,f,[t,5.01,.016,.55],.698,joint);
  for(const y of [5.60,9.52,13.50])curtain(k,f,[6.29,y,5.31,1.94],8,2,'court',.06);
  pane(k,f,[.60,.14,4.15,3.53],.09,'paint:#403d3a');
  curtain(k,f,[.92,1.28,3.18,2.37],4,2,'court',.13);
  k.boxF(f,.72,.09,3.81,.53,.12,.57,limestone);
  for (const t of [.68,4.42])k.boxF(f,t,.64,.14,3.16,.12,.52,courtBrick);
  // Dark recess with two glazed door leaves and the visible transom.
  pane(k,f,[6.34,.08,4.98,3.24],.051,'paint:#393e3f');
  pane(k,f,[6.53,.16,4.53,2.75],.084,'glass:#354143');
  for(const t of [6.54,7.52,8.56,9.59,10.63,11.04]) k.boxF(f,t,.16,.053,2.75,.092,.19,'paint:#484d4e');
  for(const y of [.21,1.11,2.36,2.86]) pane(k,f,[6.54,y,4.51,.072],.195,'paint:#474d4e');
  pane(k,f,[6.56,2.34,4.47,.10],.304,black);
  for(const c of [8.23,8.75])k.boxF(f,c,.96,.045,.49,.305,.42,steel);
  const apron={cx:716.30,cz:661.99,w:10.06,d:11.0,rot:-.06};
  k.face(k.corners(apron,.075),'concrete:#afa69c');
  // Pale concrete kerb and two low soil beds beside the approach, visible in 2011.
  for(const cy of [655.91,658.39]) {
    const bed={cx:716.58,cz:cy,w:2.39,d:1.26,rot:-.06};
    k.box(bed,.091,.245,limestone,limestone);
    k.face(k.corners({...bed,w:2.11,d:.99},.25),'paint:#655b4b');
  }
  // The 2011 elevation turns through a narrow, dark glazed strip. Its lower
  // panes are obscured by the sign; the image resolves the grid above the canopy.
  const junction=wall(k,[721.78,666.32],[722.01,668.72],[-1,0],.038);
  pane(k,junction,[0,.09,junction.len,14.15],.011,'paint:#354140');
  const linkGlass='glass:#455456', linkFrame='paint:#525e5d';
  for(const [bottom,height,rows] of [[.17,3.48,2],[3.82,4.06,3],[8.27,3.37,3],[11.93,1.52,2]]){
    const pitch=junction.len/3,rise=height/rows;
    for(let bay=0;bay<3;bay++)for(let level=0;level<rows;level++)
      pane(k,junction,[bay*pitch+.035,bottom+level*rise+.035,pitch-.07,rise-.07],.043,linkGlass);
    for(let bay=0;bay<=3;bay++)
      k.boxF(junction,bay*pitch-.025,bottom,.05,height,.052,.12,linkFrame);
    for(let level=1;level<rows;level++)
      pane(k,junction,[0,bottom+level*rise-.026,junction.len,.052],.125,linkFrame);
  }
  k.boxF(junction,0,13.53,junction.len,.69,.025,.135,'paint:#687074');
  const cheek=wall(k,[719.89,669.01],[724.44,669.04],[0,-1],.30);
  pane(k,cheek,[0,.07,cheek.len,16.56],.01,courtBrick);
  pane(k,cheek,[0,.08,cheek.len,1.12],.028,limestone);
  for(const y of [9.01])pane(k,cheek,[0,y,cheek.len,.38],.041,limestone);
  // The back return is uninterrupted brick beside the glazed link.
  const wingReturn=wall(k,[717.23,667.78],[719.12,669.75],[0,-1],.30);
  pane(k,wingReturn,[0,.06,wingReturn.len,16.55],.01,courtBrick);
  curtain(k,wingReturn,[.14,4.86,wingReturn.len-.28,11.48],3,6,'court');
  const pierReturn=wall(k,[719.12,669.75],[719.89,669.01],[-1,-1],.44);
  pane(k,pierReturn,[0,.07,pierReturn.len,16.55],.007,courtBrick);
  pane(k,pierReturn,[0,.08,pierReturn.len,1.12],.027,limestone);
  for(const y of [9.01])pane(k,pierReturn,[0,y,pierReturn.len,.38],.041,limestone);
  curtain(k,pierReturn,[.03,1.24,pierReturn.len-.06,2.32],2,2,'court');
  const end=wall(k,[715.29,669.30],[717.23,667.78],[-.617,-.787],.32);
  pane(k,end,[0,.07,end.len,12.50],.01,courtBrick);
  for(const y of [4.94,8.93])pane(k,end,[0,y,end.len,.32],.04,limestone);
  curtain(k,end,[.11,1.14,.92,2.66],2,2,'court');
  curtain(k,end,[.09,8.08,.79,4.20],1,4,'court');
  // Face offsets leave narrow open joints at the angled City corners.
  // Each reveal joins the actual skin endpoints; stock windows otherwise show through.
  for(const [one,t,two,u] of [[end,end.len,wingReturn,0],[pierReturn,pierReturn.len,cheek,0]] as const){
    for(const [y,top,d,material] of [[.07,1.20,.029,limestone],[1.205,16.60,.011,courtBrick]] as const)
      k.quad(k.at(one,t,y,d),k.at(two,u,y,d),k.at(two,u,top,d),k.at(one,t,top,d),material);
  }
  // Glass canopy projects along the approach; six roof panels span the walkway.
  const width=3.61,start=7.12,inner=.34,outer=10.56,bays=6;
  const canopyFrame = 'paint:#424944';
  // Sutherland's 2011 court view shows a dark fascia and a rib under each sloping pane.
  for (let i = 0; i < bays; i++) {
    const a = inner + (outer-inner)*i/bays, b = inner + (outer-inner)*(i+1)/bays;
    k.quad(k.at(f,start,3.40,a),k.at(f,start+width,3.70,a),
      k.at(f,start+width,3.70,b),k.at(f,start,3.40,b),'glass:#93bdc2');
  }
  const up = f.u.clone().set(0,1,0);
  for (let i = 0; i <= bays; i++) {
    const depth = inner + (outer-inner)*i/bays;
    const profile = (w: number) => [
      k.at(f,start,3.22,w), k.at(f,start+width,3.52,w),
      k.at(f,start+width,3.695,w), k.at(f,start,3.395,w),
    ];
    const back = profile(depth-.045), front = profile(depth+.045);
    k.face(front,canopyFrame,f.n);
    k.face(back,canopyFrame,f.n.clone().negate());
    k.quad(back[0],front[0],front[1],back[1],canopyFrame,up.clone().negate());
    k.quad(back[3],back[2],front[2],front[3],canopyFrame,up);
  }
  for (const [t,y] of [[start-.075,3.14],[start+width+.005,3.44]])
    k.boxF(f,t,y,.07,.27,inner-.05,outer+.05,canopyFrame);
  const pier=k.at(f,start+.09,0,outer-.56);
  k.box({cx:pier.x,cz:pier.z,w:.18,d:.18},.06,3.23,steel);
}
function downey(k:Kit){
  const west=k.side(house,'-x'),south=k.side(house,'+z');
  k.box(house,.06,8.98,historic);
  k.gable(house,9.02,14.28,'shingle:#55585b',historic,.23);
  for(const f of [west,south]) {
    pane(k,f,[0,.08,f.len,.82],.026,limestone);
    for(const y of [4.26,7.66])k.boxF(f,0,y,f.len,.20,.04,.19,'brick:#794b40,#9b7661');
  }
  for(const [i,c] of [2.04,5.34,8.68].entries())for(const [y,h] of [[1.53,2.52],[5.15,2.41]]){
    k.window(west,c-.72,y,1.44,h,{shape:i===1?'rect':'round',glass:'glass:#5f6154',
      frame:oak,surround:'brick:#ab7859,#b08c74',sw:.17,sill:limestone,panes:[2,2],proj:.23});
  }
  curtain(k,west,[3.49,9.54,3.81,1.21],5,1,'old',.069);
  for(const t of [2.27,5.35,8.36]) for(const y of [1.71,5.21])k.window(south,t-.63,y,1.26,2.01,
    {glass:'glass:#5b625b',frame:oak,shape:'segmental',surround:historic,sw:.10,sill:limestone,panes:[2,2]});
  const link=houseLink;
  k.box(link,.07,8.92,historic);
  const linkRoof={...link,w:link.d,d:link.w,rot:link.rot+Math.PI/2};
  k.gable(linkRoof,8.95,10.74,'shingle:#626568',historic,.14);
  const linkWest=k.side(link,'-x');
  k.boxF(linkWest,.19,3.78,linkWest.len-.38,.22,.07,.24,limestone);
  for(const t of [.61,2.08,3.55]) curtain(k,linkWest,[t,1.38,1.14,2.32],2,3,'old');
  for(const t of [.88,2.58,4.25])k.window(linkWest,t-.36,5.38,.72,1.73,
    {glass,frame:oak,surround:historic,sw:.13,shape:'pointed',sill:limestone});
  const chimney={cx:727.77,cz:737.05,w:1.03,d:.85};
  k.box(chimney,.08,12.43,historic);k.box(chimney,12.45,12.64,limestone,limestone);
}
const glass='glass:#586667';
function clearWall(k:Kit,f:Frame,y:number,h:number,bays:number) {
  const pitch=f.len/bays;
  for(let j=0;j<bays;j++) {
    pane(k,f,[j*pitch+.055,y,pitch-.11,h],.042,'clearGlass:#91a7a1');
  }
  for(let j=0;j<=bays;j++)k.boxF(f,j*pitch-.051,y,.102,h,-.14,.19,black);
}
function forecourt(k:Kit) {
  // The architect's plan separates the pale paved paths from the planted bed.
  const court={cx:719.79,cz:756.45,w:24.10,d:29.80,rot:-.011};
  k.face(k.corners(court,.078),'concrete:#c0bcb2');
  for(let i=1;i<13;i++) {
    const f=k.side(court,'-x'), t=i*2.32;
    k.quad(k.at(f,t,.086,0),k.at(f,t+.018,.086,0),k.at(f,t+.018,.086,-court.w),k.at(f,t,.086,-court.w),'paint:#90938a');
  }
  const bed={cx:712.56,cz:759.29,w:5.79,d:6.08};
  k.face(k.corners(bed,.40),'paint:#576648');
}
function glazedLink(k:Kit) {
  const f=wall(k,[732.19,716.73],[732.67,742.29],[-1,0],.34);
  const top=(t:number)=>13.62+Math.min(3.16,Math.max(0,(t-5.20)*.22));
  for (let i=0;i<14;i++) {
    const t=f.len*i/14, next=f.len*(i+1)/14;
    const lt=top(t),rt=top(next);
    k.quad(k.at(f,t,8.91,.08),k.at(f,next,8.91,.08),k.at(f,next,rt-.22,.08),k.at(f,t,lt-.22,.08),
      i%3===1?'glass:#555d5d':'glass:#3e4f50',f.n);
    k.quad(k.at(f,t,lt-.2,.19),k.at(f,next,rt-.2,.19),k.at(f,next,rt,.19),k.at(f,t,lt,.19),black,f.n);
    k.boxF(f,t-.035,8.94,.07,lt-9.18,.094,.215,black);
  }
}
function eventHall(k:Kit){
  forecourt(k);glazedLink(k);
  const box={cx:724.26,cz:756.77,w:15.81,d:29.15,rot:-.011};
  const front=k.side(box,'-x'),north=k.side(box,'-z'),south=k.side(box,'+z');
  // The black lower slab has its own underside. The ground foyer sits behind it.
  k.box(box,4.75,5.23,black,'paint:#535456');
  k.face(k.corners(box,4.745),'paint:#373a3a');
  for(const f of [front,north,south]){
    clearWall(k,f,5.47,7.52,f===front?16:8);
    for(const y of [9.19,11.16])pane(k,f,[0,y,f.len,.051],.16,black);
    k.boxF(f,.02,12.9,f.len-.04,.64,.083,.235,black);
    k.boxF(f,.02,5.25,f.len-.04,.22,.053,.16,black);
  }
  k.box(box,13.55,13.68,'metal:#4a4e50','stucco:#787976');
  // Floor, lit ceiling and stepped seating are visible through the street glass.
  const room={...box,w:box.w-.13,d:box.d-.15};
  k.face(k.corners(room,5.28),'paint:#a4977b');
  k.face(k.corners(room,13.41),'paint:#4d4a40');
  pane(k,front,[.12,5.29,front.len-.24,8.07],-13.79,'paint:#847c68');
  for(let i=0;i<10;i++) {
    const t=1.10+i*2.87;
    k.quad(k.at(front,t,13.37,-.22),k.at(front,t+.095,13.37,-.22),
      k.at(front,t+.095,13.37,-13.72),k.at(front,t,13.37,-13.72),'litSurface:#ebd6a7');
  }
  for(let i=0;i<12;i++) {
    const t=15.08+i*1.02, y=5.48+i*.376;
    k.boxF(front,t,y,1.016,.22,-12.22,-2.73,'paint:#847a69');
  }
  const entry=wall(k,[foyerWest[0],foyerWest[1]],[foyerWest[2],foyerWest[3]],[-1,0],.02);
  clearWall(k,entry,.15,4.49,12);
  pane(k,entry,[.03,.17,entry.len-.06,4.42],-2.54,'glass:#655e51');
  pane(k,entry,[0,3.02,entry.len,.086],.165,black);
  for (let t=1.3;t<entry.len;t+=3.02) {
    k.quad(k.at(entry,t,4.60,.01),k.at(entry,t+.054,4.60,.01),
      k.at(entry,t+.054,4.60,-2.48),k.at(entry,t,4.60,-2.48),'litSurface:#e8d6b0');
  }
  for(const t of [.10,1.44,2.78])k.boxF(entry,t,.15,.085,2.92,.11,.29,black);
  k.boxF(entry,.09,3.02,2.83,.11,.11,.29,black);
  for(const t of [1.15,1.68])k.boxF(entry,t,1.08,.052,.50,.30,.40,steel);
  k.boxF(entry,.03,.14,.16,3.02,.17,.39,black);
  k.boxF(entry,2.85,.14,.16,3.02,.17,.39,black);
  const groundReturn=wall(k,[foyerSouth[0],foyerSouth[1]],[foyerSouth[2],foyerSouth[3]],[0,1],.01);
  curtain(k,groundReturn,[0,.16,groundReturn.len,4.48],8,2,'hall');
  k.box(support,.09,4.73,'concrete:#bdb9af');
  // The north vestibule reaches forward beneath the box. The remainder
  // of the ground glass is recessed to the section line.
  const vestibule=wall(k,[716.95,742.72],[716.99,744.53],[-1,0],.05);
  pane(k,vestibule,[.07,.18,vestibule.len-.14,2.73],-.36,'glass:#414b4a');
  for(const t of [.08,.91,1.73])k.boxF(vestibule,t-.036,.14,.072,3.09,-.28,.12,'paint:#414549');
  for(const y of [.18,1.08,2.44,3.08])k.boxF(vestibule,.05,y,vestibule.len-.10,.054,-.08,.14,steel);
  pane(k,vestibule,[.06,3.19,vestibule.len-.12,1.38],-.21,'clearGlass:#91a7a1');
  k.boxF(vestibule,.02,4.54,vestibule.len-.04,.11,-.21,.13,black);
  const slab={cx:718.20,cz:743.64,w:2.98,d:2.12,rot:-.01};
  k.box(slab,.085,.14,'concrete:#aba99e','concrete:#b7b5ab');
  const flank=wall(k,[716.99,744.53],[719.40,744.50],[0,1],.035);
  clearWall(k,flank,.15,4.47,2);
  const doors=wall(k,[717.51,742.33],[719.36,742.30],[0,-1],.03);
  clearWall(k,doors,.16,4.43,2);
  k.boxF(doors,0,2.91,doors.len,.13,-.14,.18,black);
  for (const c of [.81,1.02]) k.boxF(doors,c,1.02,.038,.49,.19,.28,steel);
  const bridge=wall(k,[731.73,735.55],[732.29,771.32],[-1,0],.28);
  curtain(k,bridge,[0,.14,bridge.len,16.60],22,5,'hall');
  for(const y of [4.81,9.19,13.18,16.64])pane(k,bridge,[0,y,bridge.len,.14],.22,black);
  for (let j=0;j<4;j++) {
    const y=1.0+j*3.95;
    k.boxF(bridge,.62,y,5.55,.073,.27,.37,'litSurface:#c5b397');
  }
  for(let i=0;i<10;i++) {
    const z=743.72+i*2.53;
    k.box({cx:718.06,cz:z,w:2.41,d:.032},4.712,4.728,'litSurface:#e2d8b5');
  }
  // Low court planting walls bound the photographed paved approach.
  for(const [cx,cz,w,d] of [[712.66,756.1,6.25,.22],[709.57,759.3,.22,6.47],[712.44,762.50,5.79,.21]]) {
    k.box({cx,cz,w,d},.11,.51,'paint:#555a54','concrete:#92978a');
  }
}
function upperGlass(k:Kit){
  const front=wall(k,[733.40,716.69],[733.76,756.08],[-1,0],.25);
  const end=wall(k,[733.76,756.08],[747.77,755.98],[0,1],.25);
  for(const [f,n] of [[front,30],[end,11]] as const) {
    curtain(k,f,[0,19.89,f.len,19.55],n,5,'tower',.062);
    k.boxF(f,0,19.68,f.len,.21,.02,.22,black);
    k.boxF(f,0,39.45,f.len,.14,.02,.22,black);
  }
  // Continuous, narrow corner cap closes the junction between the two offset frames.
  k.box({cx:733.55,cz:756.29,w:.61,d:.61},19.77,39.51,'metal:#4b5962');
  const inset=wall(k,[736.60,716.80],[736.91,755.94],[-1,0],.09);
  curtain(k,inset,[0,16.95,inset.len,2.62],23,1,'hall');
  const shelf={cx:735.06,cz:736.44,w:3.40,d:39.37,rot:-.009};
  k.face(k.corners(shelf,19.657),'paint:#353d42');
  const short={cx:742.16,cz:754.87,w:11.20,d:2.48,rot:-.009};
  k.face(k.corners(short,19.65),'paint:#353d42');
  for(const z of [720.21,729.78,739.55,749.25]) {
    k.ngon(735.22,z,.38,17.01,19.64,'concrete:#b5b5a9',12);
  }
  const terrace=wall(k,[735.74,756.28],[748.02,756.20],[0,1],.12);
  curtain(k,terrace,[0,17.08,terrace.len,2.06],9,1,'hall');
}
// Factsheet p6, object 23. Both banks look inward over the 14.4 m roof.
// The street entrance and the exterior east service lane are separate faces.
const roofCourt = [
  {label:'Original roof court, east range facing west',a:[749.60,668.82],b:[749.58,691.82],out:[-1,0],bays:19,run:6.25},
  {label:'Original roof court, north range facing south',a:[723.31,666.34],b:[740.01,666.26],out:[0,1],bays:14,run:6.12},
] satisfies {label:string;a:V2;b:V2;out:V2;bays:number;run:number}[];
const shaft = [
  {label:'Original roof court, brick shaft south face',a:[740.01,666.26],b:[746.73,666.28],out:[0,1]},
  {label:'Original roof court, brick shaft west face',a:[740.02,660.21],b:[740.01,666.26],out:[-1,0]},
] satisfies {label:string;a:V2;b:V2;out:V2}[];

function originalRoofCourt(k:Kit) {
  for(const side of roofCourt) {
    const f=wall(k,side.a,side.b,side.out,.43);
    const lights=side.out[0]<0?['paint:#63716f','glass:#606f6a','paint:#78827d','paint:#52615f']:
      ['paint:#465359','paint:#525e63','glass:#5a686c','paint:#3e494c'];
    pane(k,f,[0,14.43,f.len,7.64],.012,brick);
    for(const [base,height] of [[15.23,1.32],[19.08,2.17]]) {
      curtain(k,f,[.12,base,f.len-.24,height],side.bays,2,'old',.054,lights);
      k.boxF(f,.045,base-.17,f.len-.09,.145,.024,.25,limestone);
      k.boxF(f,.045,base+height+.015,f.len-.09,.12,.027,.16,zinc);
    }
    k.boxF(f,0,21.46,f.len,.66,.036,.24,zinc);
    k.quad(k.at(f,0,22.14,.25),k.at(f,f.len,22.14,.25),
      k.at(f,f.len,24.33,-side.run),k.at(f,0,24.33,-side.run),zinc);
    for(let t=.57;t<f.len-.15;t+=.63) {
      k.quad(k.at(f,t,22.17,.24),k.at(f,t+.033,22.17,.24),
        k.at(f,t+.033,24.36,-side.run),k.at(f,t,24.36,-side.run),'paint:#737e80');
    }
  }
  for(const side of shaft) {
    const f=wall(k,side.a,side.b,side.out,.41);
    pane(k,f,[0,14.46,f.len,9.97],.012,brick);
    k.boxF(f,0,20.88,f.len,.36,.024,.135,limestone);
    k.boxF(f,0,22.94,f.len,1.23,.018,.105,'concrete:#b2a496');
    k.boxF(f,0,24.19,f.len,.28,.025,.22,'paint:#a49c92');
  }
  // Shadowed folded return between the shaft and east bank. The aerial
  // resolves the dark break, but individual service openings are indistinct.
  const joint:V2[]=[[746.73,666.28],[746.73,664.88],[749.57,664.88],
    [749.57,666.09],[750.71,666.09],[750.71,668.82],[749.60,668.82]];
  for(let i=1;i<joint.length;i++) {
    const a=joint[i-1],b=joint[i],out:V2=[a[1]-b[1],b[0]-a[0]];
    const j=wall(k,a,b,out,.36);
    pane(k,j,[0,14.46,j.len,7.59],.018,'paint:#4d595d');
  }
  // Two low roof forms visible between the banks. Their footprint and pitch
  // are estimates from the calibrated aerial, so neither carries wall credit.
  const light={cx:738.8,cz:673.8,w:9.2,d:11.1,rot:-.008};
  k.box(light,14.48,14.66,steel);
  k.hip(light,14.68,16.46,'glass:#a9c0bd',.025);
  const corners=k.corners(light,14.715);
  const peak=k.rp(light,0,0,16.50);
  for(let i=0;i<4;i++) {
    const a=corners[i],b=corners[(i+1)%4],half=.043/a.distanceTo(b);
    for(const t of [.02,.25,.5,.75,.98])
      k.face([a.clone().lerp(b,t-half),a.clone().lerp(b,t+half),peak],steel);
  }
  const metalRoof={cx:734.1,cz:684.4,w:10.6,d:19.0,rot:-.009};
  k.hip(metalRoof,14.50,16.12,'paint:#99a3a7',.025);
}

const model:BuildingModel={
 name:'Rotman School of Management',overlay:true,
 // X/Z traces are measured on the visible glass, gable or canopy attachment.
 facades:[
  ...[...roofCourt,...shaft].map(({label,a,b})=>({label,a,b,photos:1})),
  {label:'Original court projecting bay',a:[720.5785, 655.272],b:[720.8951, 659.7308],photos:1},
  {label:'Original entrance door plane',a:[721.3093, 660.9044],b:[721.6301, 665.423],photos:1},
  {label:'Original north street bank',a:[715.196, 673.8135],b:[715.396, 691.8735],photos:2},
  {label:'Original southern street bank',a:[716.384, 694.4938],b:[716.584, 712.5838],photos:3},
  {label:'Original south corner',a:[716.9358, 712.921],b:[726.3458, 712.761],photos:2},
  {label:'Downey west gable',a:[716.503, 721.0492],b:[716.5672, 731.739],photos:3},
  {label:'Downey south link, west lancets',a:[727.2165, 731.5739],b:[727.2838, 737.1835],photos:1},
  {label:'Event Hall street and sheltered approach',a:[716.1532, 742.2833],b:[716.4738, 771.4315],photos:3},
  {label:'North vestibule recessed door plane',a:[717.2615, 742.7831],b:[717.2984, 744.4532],photos:1},
  {label:'Upper glass west facade',a:[733.074, 716.693],b:[733.434, 756.083],photos:4},
  {label:'Original court dark glazed link',a:[721.6994, 666.3277],b:[721.9294, 668.7277],photos:1},
  {label:'Original entrance, canopy and glazed court',a:[721.0957, 661.5111],b:[721.3514, 665.112],photos:1},
  {label:'Upper glass south terrace return',a:[733.76,756.08],b:[747.77,755.98],photos:2}
 ],
 views:[
  {
    "cam": [
      684.193,
      1.597,
      743.158
    ],
    "look": [
      695.15,
      4.973,
      726.771
    ],
    "fov": 46.467,
    "imageSize": [
      940,
      705
    ],
    "label": "Original west range, Mutovkin 2001",
    "ref": "map-pipeline/reference/photos/rotman-school-of-management/old.jpg"
  },
  {
    "cam": [
      708.277,
      1.629,
      657.877
    ],
    "look": [
      726.45,
      7.237,
      664.063
    ],
    "fov": 71.377,
    "imageSize": [
      940,
      702
    ],
    "label": "Original court entrance, B Sutherland 2011",
    "ref": "map-pipeline/reference/photos/rotman-school-of-management/entry.jpg"
  },
  {
    "cam": [
      685.923,
      40.941,
      751.878
    ],
    "look": [
      697.834,
      33.576,
      737.6
    ],
    "fov": 47.615,
    "imageSize": [
      940,
      694
    ],
    "label": "Original south return, SimonP 2009",
    "ref": "map-pipeline/reference/photos/rotman-school-of-management/reverse.jpg"
  },
  {
    "cam": [
      683.76,
      1.836,
      744.028
    ],
    "look": [
      702.881,
      7.699,
      744.119
    ],
    "fov": 81.029,
    "imageSize": [
      746,
      420
    ],
    "label": "Expansion and Downey, U of T February 2015",
    "ref": "https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT8132_20150204_RotmanSchoolofManagement_003-746x420.jpg"
  },
  {
    "cam": [
      683.81,
      18.629,
      753.303
    ],
    "look": [
      703.761,
      17.333,
      753.814
    ],
    "fov": 102.471,
    "imageSize": [
      650,
      433
    ],
    "label": "Event Hall and both forecourts, Tom Arban",
    "ref": "https://www.architecturalrecord.com/ext/resources/archives/features/GDGB/2014/images/Joseph-L-Rotman-School-of-Management-KPMB-Architects-1.webp"
  },
  {
    "cam": [
      698.466,
      1.617,
      744.595
    ],
    "look": [
      717.378,
      7.629,
      742.105
    ],
    "fov": 34.394,
    "imageSize": [
      333,
      500
    ],
    "label": "Foyer doors below the Event Hall, Tom Arban",
    "ref": "https://www.architecturalrecord.com/ext/resources/archives/features/GDGB/2014/images/Joseph-L-Rotman-School-of-Management-KPMB-Architects-5.webp"
  },
  {
    "cam": [
      728.385,
      17.839,
      766.543
    ],
    "look": [
      733.023,
      25.299,
      748.575
    ],
    "fov": 101.952,
    "imageSize": [
      940,
      706
    ],
    "label": "Library terrace glazing, Rotman (provisional camera)",
    "ref": "https://pxl-rotmanutorontoca.terminalfour.net/prod01/prod01/media/rotman/content-assets/images/rotman-building---interior-exterior-and-facilities/Rotman20Building20Summer_1.jpg"
  },
  {
    cam:[677.745,50.857,746.805],look:[704.794,42.662,733.830],fov:73.716,imageSize:[1109,880],
    label:'Original upper roof court from southwest, Rotman exchange factsheet p6',
    ref:'https://coller.tau.ac.il/sites/coller.tau.ac.il/files/media_server/Recanati/management/student-exchange/outgoing/Factsheets%202020-21/Rotman2020-21.pdf#page=6'
  }
],
 build(k){original(k);originalEntrance(k);downey(k);eventHall(k);upperGlass(k);originalRoofCourt(k);}
};
export default model;
