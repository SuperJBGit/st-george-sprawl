import type { BuildingModel, View } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';

const brick = 'brick:#b28c72,#c1a58b';
const buff = 'brick:#cdb89a,#d8c8ad';
const limestone = 'ashlar:#d6c9ad';
const cream = 'paint:#ded3b8';
const sash = 'paint:#d2cbbc';
const glass = 'glass:#485856';
const wood = 'paint:#282626';
const iron = 'paint:#343537';
const copper = 'copper:#81988b';
const copingMetal='paint:#7e998d';
const sill = 'stucco:#b7ab99';
const tablet = 'stucco:#cfc1a8';

const southA: V2 = [744.82,969.40], southB: V2 = [776.23,968.95];
const eastA: V2 = [779.99,957.37], eastB: V2 = [780.11,968.87];
const linkA: V2 = [739.71,970.90], linkB: V2 = [744.92,971.01];
const hallLabel = 'Wilson quadrangle five-window dining wall';
const eastLabel = 'Back Campus east entrance and pediment';
const linkLabel = 'Signed dining entrance on Morrison link';

function panel(k:Kit,f:Frame,polygon:V2[],depth:number,material:string,holes:V2[][]=[]) {
  const points=(p:V2[])=>p.map(([x,y])=>k.at(f,x,y,depth));
  k.face(points(polygon),material,f.n,holes.map(points));
}
function stroke(k:Kit,f:Frame,a:V2,b:V2,width:number,depth:number,material:string) {
  const dx=b[0]-a[0], dy=b[1]-a[1], l=Math.hypot(dx,dy);
  if (!l) return;
  const x=dy/l*width/2, y=-dx/l*width/2;
  panel(k,f,[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]],depth,material);
}
// The south elevational evidence resolves the entire five-bay order, although
// the interior photograph supplies the pane pattern rather than exterior sizes.
function hall(k:Kit) {
  const f=k.edge(...southA,...southB,[0,1]);
  // Unnamed City strips 1871/1879 project forward of the named hall ring.
  f.o.copy(k.at(f,0,0,1.26));
  const openings:V2[][]=[];
  for(let i=0;i<5;i++){
    const center=f.len*(i+.5)/5, width=3.33, bottom=1.30, height=5.50;
    openings.push(k.outline(center-width/2,bottom,width,height));
    k.window(f,center-width/2,bottom,width,height,{glass,frame:sash,panes:[5,7],surround:limestone,sw:.11,proj:.18,sill:limestone});
    k.boxF(f,center-width/2,bottom+2.56,width,.13,.095,.156,sash);
    if(i>0) k.boxF(f,f.len*i/5-.36,.06,.72,7.62,.012,.125,brick);
  }
  panel(k,f,k.outline(0,.04,f.len,8.16),0,brick,openings);
  k.boxF(f,0,7.83,f.len,.23,-.08,.20,limestone);
  // Ridge runs east-west. Separate the short front roof at the surveyed change.
  const roof={cx:760.31,cz:962.59,w:31.39,d:15.48,rot:-.0143};
  k.gable(roof,8.20,11.74,copper,brick,.19);
  const run=roof.d/2+.19;
  const edge=11.74-run*(11.74-8.20)/(roof.d/2);
  for(let x=-15.35;x<15.6;x+=.76){
    k.quad(k.rp(roof,x-.024,0,11.746),k.rp(roof,x,0,11.784),
      k.rp(roof,x,run,edge+.044),k.rp(roof,x-.024,run,edge+.006),copingMetal);
    k.quad(k.rp(roof,x,0,11.784),k.rp(roof,x+.024,0,11.746),
      k.rp(roof,x+.024,run,edge+.006),k.rp(roof,x,run,edge+.044),copingMetal);
  }
  const eastRoof={cx:778.15,cz:961.76,w:3.94,d:14.23,rot:-.0143};
  k.gable(eastRoof,8.17,10.28,'paint:#666864',brick,.16);
  const half=eastRoof.d/2+.16, eave=8.17-.16*(10.28-8.17)/(eastRoof.d/2);
  for(const dir of [-1,1]){
    // Folded edge where the lower graphite-coloured roof meets the high gable.
    const x=-eastRoof.w/2+.065;
    k.quad(k.rp(eastRoof,x,0,10.30),k.rp(eastRoof,x,0,10.46),
      k.rp(eastRoof,x,dir*half,eave+.18),k.rp(eastRoof,x,dir*half,eave+.02),copingMetal);
    k.quad(k.rp(eastRoof,-2.10,dir*half,eave),k.rp(eastRoof,2.10,dir*half,eave),
      k.rp(eastRoof,2.10,dir*half,eave-.12),k.rp(eastRoof,-2.10,dir*half,eave-.12),iron);
  }
}

function eastFront(k:Kit) {
  // Dressing begins south of the measured north-end jog. The notch retains
  // its City surfaces. The path, rather than the photograph of the link, fixes the door axis.
  const f=k.edge(...eastA,...eastB,[1,0]);
  f.o.copy(k.at(f,0,0,.23));
  const c=962.2-eastA[1];
  const holes:V2[][]=[];
  for(const offset of [-3.16,3.16]){
    const x=c+offset-.91;
    holes.push(k.outline(x,1.28,1.82,4.1,'round'));
    k.window(f,x,1.28,1.82,4.1,{shape:'round',surround:limestone,sw:.13,glass,frame:sash,panes:[3,5]});
  }
  holes.push(k.outline(c-.90,.10,1.8,2.72));
  k.window(f,c-.90,.10,1.8,2.72,{glass:wood,surround:limestone,sw:.15,frame:iron,panes:[2,1],sill:''});
  panel(k,f,k.outline(0,.045,f.len,8.13),0,brick,holes);
  k.boxF(f,0,7.98,f.len,.17,-.03,.20,limestone);
  const peak:V2=[c,10.28];
  const corniceA:V2=[-2.83,8.17], corniceB:V2=[f.len,8.17];
  const circle=(radius:number):V2[]=>Array.from({length:32},(_,i)=>{
    const a=i*Math.PI/16;return [c+radius*Math.cos(a),8.90+radius*Math.sin(a)];
  });
  panel(k,f,[corniceA,corniceB,peak],.03,brick,[circle(.45)]);
  panel(k,f,circle(.46),.058,glass);
  panel(k,f,circle(.59),.094,limestone,[circle(.45)]);
  stroke(k,f,corniceA,peak,.13,.113,limestone);
  stroke(k,f,peak,corniceB,.13,.113,limestone);
}

// The 2024 leaf-off aerial resolves the exposed surfaces of the two Morrison
// attachments that directly touch the hall. These are roof-only junctions.
function adjoiningRoofs(k:Kit) {
  const gravel='stucco:#aaa194', flashing='paint:#83857c';
  const deck=(ring:V2[],bottom:number,height:number,material:string)=>{
    k.prism(ring,bottom,bottom+height,material,material);
  };
  const lip=(a:V2,b:V2,level:number)=>{
    const f=k.edge(...a,...b);
    k.boxF(f,0,level,f.len,.12,-.105,.105,flashing);
  };
  // East servery roof follows the north party wall for its full length.
  const nw:V2=[745.36,948.85], ne:V2=[780.04,948.53];
  const se:V2=[780.08,954.52], sw:V2=[745.36,955.00];
  deck([nw,ne,se,sw],8.136,.045,gravel);
  lip(nw,ne,8.184); lip(ne,se,8.185); lip(sw,se,8.187);
  // Raised rectangular covers identifiable on the rear deck; their functions
  // and precise heights are unknown. The aerial provides their plan extents.
  for(const [x,z,w,d] of [[766.9,950.7,.83,1.28],[775.9,950.6,1.08,1.42]]){
    k.box({cx:x,cz:z,w,d},8.184,8.46,flashing,'paint:#9b9991');
  }
  // The flat buff-roofed link extends behind the sign to the north-west
  // corner of the dining roof. Keep all dressings within the joined roofs.
  const linkRoof:V2[]=[[739.03,956.92],[744.25,955.17],[744.72,969.20],
    [745.39,969.34],[745.42,971.83],[739.84,971.87],[739.77,969.38]];
  // Only the short porch in front of the service cover drops to tablet height.
  const westCut:V2=[739.62,966.8], eastCut:V2=[744.64,966.8];
  const rear=[linkRoof[0],linkRoof[1],eastCut,westCut];
  const porch=[westCut,eastCut,...linkRoof.slice(2)];
  for(const [ring,height] of [[rear,8.141],[porch,5.928]] as [V2[],number][]){
    deck(ring,height,.052,gravel);
    for(let i=0;i<ring.length;i++) lip(ring[i],ring[(i+1)%ring.length],height+.060+i*.002);
  }
  k.box({cx:742.63,cz:966.13,w:.81,d:1.03},8.20,8.45,flashing,'paint:#777a74');
  // Low pale bent cover visible at the inner turn. The roof plane fixes its
  // footprint; only its visible envelope is represented.
  deck([[742.44,954.00],[744.65,953.98],[744.70,954.82],[743.36,954.87],
    [743.43,958.06],[743.75,958.86],[744.46,959.49],[744.98,959.65],
    [744.99,960.51],[744.16,960.35],[743.10,959.57],[742.60,958.50]],8.208,.31,'paint:#b5b1a6');
  // Narrow apron at the foot of the hall, bounded by the visible quad path.
  const f=k.edge(...southA,...southB,[0,1]);
  k.boxF(f,.95,.039,28.12,.043,1.27,2.13,'concrete:#b6ada0');
  for(let t=2.88;t<28.5;t+=2.91)
    k.boxF(f,t,.083,.023,.004,1.31,2.10,'paint:#8c867d');
}

const strokes:Record<string,string[]>={
  H:['0004','3034','0232'],O:['1001031434333110'],W:['000413223430'],A:['041024','0333'],
  R:['04002031322202','1224'],D:['04002031332404'],F:['040030','0222'],E:['30000434','0222'],
  G:['3010010314343222'],U:['000314243330'],S:['30100102123233342404'],N:['04003430'],L:['000434']
};
function inscription(k:Kit,f:Frame,center:number) {
  for(const [i,line] of ['HOWARD','FERGUSON','HALL'].entries()){
    const step=.19, left=center-(line.length-1)*step/2-.059;
    for(const [j,ch] of [...line].entries()) for(const path of strokes[ch]){
      const point=(n:number):V2=>[left+j*step+Number(path[n])*.039,6.00-i*.185-Number(path[n+1])*.032];
      for(let n=2;n<path.length;n+=2) stroke(k,f,point(n-2),point(n),.012,.392,'paint:#655d52');
    }
  }
}
function signedLink(k:Kit) {
  const f=k.edge(...linkA,...linkB,[0,1]);
  // Keep the signed doorway on the Morrison run; the outer strip reaches Z 971.99.
  f.o.copy(k.at(f,0,0,1.27));
  const c=2.38, floor=.78, spring=3.44, radius=1.03;
  const opening=k.outline(c-radius,floor,2*radius,spring+radius-floor,'round');
  const mouth=k.outline(c-1.25,floor,2.50,3.62+1.25-floor,'round');
  const outer=k.outline(c-1.37,floor,2.74,3.67+1.37-floor,'round');
  const left=-.23, right=f.len+.79, eave=5.94;
  const top:V2[]=[[right,eave],[c+1.30,eave],[c,6.50],[c-1.30,eave],[left,eave]];
  panel(k,f,[[left,.035],[right,.035],...top],.22,buff,[outer]);
  for(const x of [left,right]){
    k.quad(k.at(f,x,.035,.22),k.at(f,x,eave,.22),k.at(f,x,eave,-1.86),k.at(f,x,.035,-1.86),buff);
  }
  for(let i=1;i<top.length;i++){
    const [x,y]=top[i-1],[xx,yy]=top[i];
    k.quad(k.at(f,x,y,.22),k.at(f,xx,yy,.22),k.at(f,xx,yy,-1.86),k.at(f,x,y,-1.86),sill);
  }
  panel(k,f,outer,.245,cream,[mouth]);
  for(let i=0;i<mouth.length;i++){
    const j=(i+1)%mouth.length;
    const [x,y]=mouth[i],[xx,yy]=mouth[j],[bx,by]=opening[i],[bxx,byy]=opening[j];
    k.quad(k.at(f,x,y,.245),k.at(f,xx,yy,.245),k.at(f,bxx,byy,-.53),k.at(f,bx,by,-.53),cream);
  }
  for(const side of [-1,1]){
    const jamb=(u:number,y:number,inset=.008)=>k.at(f,c+side*(1.25-.22*u-inset),y,.245-.775*u);
    for(const y of [1.01,2.19]){
      k.quad(jamb(.14,y),jamb(.86,y),jamb(.86,y+1.04),jamb(.14,y+1.04),limestone);
      k.quad(jamb(.21,y+.06,.019),jamb(.79,y+.06,.019),jamb(.79,y+.98,.019),jamb(.21,y+.98,.019),cream);
    }
  }
  k.boxF(f,c-1.37,floor-.023,2.74,.041,-.55,.30,sill);
  const leaves={...f,o:k.at(f,0,0,-.48)};
  panel(k,leaves,opening,-.052,'glass:#393838');
  const leafWidth=.94;
  for(const side of [-1,1]){
    const mid=c+side*.48;
    k.boxF(leaves,mid-leafWidth/2,floor+.02,leafWidth,2.57,-.048,.012,wood);
    for(const y of [floor+.18,floor+1.40]) for(const dx of [-.22,.22]){
      k.boxF(leaves,mid+dx-.171,y,.342,1.02,.02,.062,'paint:#393534');
      k.boxF(leaves,mid+dx-.139,y+.042,.278,.931,.068,.082,wood);
    }
    k.boxF(leaves,c+side*.11-.023,1.89,.046,.20,.086,.145,'metal:#978768');
  }
  k.boxF(leaves,c-radius,spring-.075,2*radius,.11,-.04,.09,cream);
  for(let i=1;i<6;i++){
    const a=i*Math.PI/6;
    stroke(k,leaves,[c,spring],[c+radius*Math.cos(a),spring+radius*Math.sin(a)],.035,.02,cream);
  }
  // Two concentric arcs and crossing tracery are visible above the paired leaves.
  for(const r of [.23,.82]){
    const arc=(a:number):V2=>[c+r*Math.cos(a),spring+r*Math.sin(a)];
    for(let j=0;j<18;j++) stroke(k,leaves,arc(j*Math.PI/18),arc((j+1)*Math.PI/18),.024,.035,cream);
  }
  for(let j=0;j<4;j++){
    const a=(j+.5)*Math.PI/5,b=(j+1.5)*Math.PI/5;
    stroke(k,leaves,[c+.79*Math.cos(a),spring+.79*Math.sin(a)],[c+1.01*Math.cos(b),spring+1.01*Math.sin(b)],.027,.04,cream);
  }
  panel(k,f,[[c-.12,4.91],[c+.12,4.91],[c+.17,5.14],[c-.17,5.14]],.27,limestone);
  panel(k,f,[[c-1.30,5.26],[c+1.30,5.26],[c+1.30,5.94],[c,6.51],[c-1.30,5.94]],.38,tablet);
  k.boxF(f,c-1.38,5.14,2.76,.12,.16,.49,sill);
  stroke(k,f,[c-1.34,5.96],[c,6.55],.075,.42,sill);
  stroke(k,f,[c,6.55],[c+1.34,5.96],.075,.42,sill);
  inscription(k,f,c);
  for(const off of [-1.62,1.62]){
    k.boxF(f,c+off-.13,2.82,.26,.40,.28,.52,'paint:#cac3aa');
    k.boxF(f,c+off-.17,3.22,.34,.09,.25,.55,iron);
    k.boxF(f,c+off-.145,2.77,.29,.07,.25,.54,iron);
    for(const u of [-.13,.11]) k.boxF(f,c+off+u,2.83,.023,.39,.518,.54,iron);
  }
  for(let i=0;i<5;i++){
    const y=.014+.15*i,outerDepth=2.65-.31*i;
    k.boxF(f,c-1.37,y,2.74,.15,.24,outerDepth,sill);
  }
  for(const off of [-1.44,1.44]){
    const left=c+off;
    for(let i=0;i<8;i++){
      const depth=.36+i*.314,top=1.70-i*.095;
      k.boxF(f,left-.017,.065,.034,top-.065,depth,depth+.035,iron);
    }
    const at=(y:number,depth:number)=>k.at(f,left,y,depth);
    k.quad(at(1.69,.29),at(1.755,.29),at(1.064,2.64),at(.999,2.64),iron,f.u);
  }
}
const views:View[]=[
 {label:'McGuinness signed link, May 2018',ref:'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhtpKS5ZhyphenhyphencIeytB6TIeS7-N8aD4VP_WZ0w7duF-Aa24yQiTpxx7WF5slDwKrM5xOKzb_YeDXjMgdeGNAXGibafQoR8NpRVGnBGzpIoULdh83hJyW_4ipnhn0CDujsex0sD1hIPgTFBdgOz/s1600/20180507_123609.jpg',cam:[739.3466,1.57,982.4345],look:[741.4389,2.7872,974.7130],fov:29.1626,imageSize:[600,800]},
 {label:'Five-window wall from the diagonal quad path',ref:'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT2111_20050923_MorrisonHallResidence_013.jpg',cam:[756.8,1.65,992.2],look:[759.5,4.42,969.2],fov:83,imageSize:[1100,700]},
 {label:'East door from path 486',ref:'https://www.toronto.ca/legdocs/bylaws/2009/law0135.pdf#page=4',cam:[791.3,1.65,962.7],look:[780.05,4.92,962.2],fov:78,imageSize:[900,700]},
 {label:'East and south from Back Campus',ref:'https://www.toronto.ca/legdocs/bylaws/2009/law0135.pdf#page=4',cam:[800,1.65,972.6],look:[777,4.12,963.2],fov:70,imageSize:[950,650]},
 {label:'Roof and quad, illustrated map orientation',ref:'https://antiracism.utoronto.ca/wp-content/uploads/2022/11/UC-Street-Map-Fall-2022.pdf',cam:[737,63,1027],look:[757,3,960],fov:46,imageSize:[1024,704]},
 {label:'Signed stair oblique from the quad path',ref:'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhtpKS5ZhyphenhyphencIeytB6TIeS7-N8aD4VP_WZ0w7duF-Aa24yQiTpxx7WF5slDwKrM5xOKzb_YeDXjMgdeGNAXGibafQoR8NpRVGnBGzpIoULdh83hJyW_4ipnhn0CDujsex0sD1hIPgTFBdgOz/s1600/20180507_123609.jpg',cam:[750,1.65,975.4],look:[742.16,2.95,971.05],fov:68,imageSize:[900,650]}
];
const model:BuildingModel={
 name:'Howard Ferguson Dining Hall',views,
 facades:[{label:hallLabel,a:southA,b:southB,photos:1},{label:eastLabel,a:eastA,b:eastB,photos:0},{label:linkLabel,a:linkA,b:linkB,photos:1}],
 build(k,{parts}){
   // Both City records use this same surveyed ring. One shell retains its full
   // shared perimeter and the small north-east notch without duplicate walls.
   const ring=parts.find(p=>p.h===8.1)?.r[0];
   if(!ring) throw Error('Missing Ferguson footprint');
   const plan:V2[]=[];
   for(let i=0;i<ring.length;i+=2) plan.push([ring[i],ring[i+1]]);
   k.prism(plan,.015,8.12,brick,sill);
   hall(k);
   eastFront(k);
   signedLink(k);
   adjoiningRoofs(k);
   // Return from the projected five-bay wall to the lower, plain eastern end.
   const main=k.edge(...southA,...southB,[0,1]);
   const end=k.at(main,main.len,0,1.26);
   const turn=k.edge(end.x,end.z,776.34,968.94,[1,0]);
   k.boxF(turn,0,.035,turn.len,8.10,-.06,.05,brick);
   const lower=k.edge(776.32,968.94,780.13,968.87,[0,1]);
   k.boxF(lower,0,7.96,lower.len,.15,-.07,.13,limestone);
 }
};
export default model;
