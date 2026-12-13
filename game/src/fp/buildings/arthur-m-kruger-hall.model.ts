import type { BuildingModel } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';

const stone = 'rubble:#ceb1a2,#a89789';
const ashlar = 'ashlar:#b89f88';
const brick = 'brick:#936c57';
const dark = 'paint:#473f39';
const light = 'paint:#d1cbb8';
const glass = 'glass:#485454';

function plane(k: Kit, a: V2, b: V2, normal: V2, depth = 0) {
  const f = k.edge(...a, ...b, normal);
  f.o.copy(k.at(f, 0, 0, depth));
  return f;
}
function skin(k: Kit, f: Frame, x: number, y: number, w: number, h: number, mat: string, d = 0) {
  k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
}
function sash(k: Kit, f: Frame, x: number, y: number, w: number, h: number, finish = ashlar) {
  k.window(f,x,y,w,h,{glass,frame:finish,panes:[1,2],surround:finish,sw:.095,sill:finish});
}
function rail(k: Kit, f: Frame, t: number, y: number, width: number, depth: number) {
  for (const h of [0,.34,.69]) k.boxF(f,t,y+h,width,.12,depth,depth+.16,ashlar);
  for (let x=.08;x<width-.08;x+=.29) k.boxF(f,t+x,y+.12,.105,.57,depth+.02,depth+.13,ashlar);
}
function house(k: Kit) {
  const f = plane(k,[718.52,541.06],[718.67,558.5],[-1,0],.19);
  skin(k,f,0,.06,f.len,11.56,stone);
  for (const x of [.83,3.27,10.2,13.5]) sash(k,f,x,6.0,1.45,3.32);
  for (const x of [.83,3.27]) sash(k,f,x,1.2,1.47,2.9);
  // The stone porch stands on the narrow cadastral projection. Place its rear door behind the columns.
  const porch = plane(k,[717.14,546.99],[717.17,550.64],[-1,0],.14);
  for(const [a,b,n] of [
    [[717.0,546.99],[718.6,546.98],[0,-1]],
    [[717.01,550.64],[718.08,550.64],[0,1]],
    [[718.02,550.64],[718.03,551.17],[-1,0]],
    [[718.03,551.17],[718.61,551.16],[0,1]]
  ] as [V2,V2,V2][]) {
    const side=plane(k,a,b,n,.15);
    skin(k,side,-.04,.045,side.len+.09,9.43,stone);
  }
  skin(k,porch,0,.06,3.65,9.7,stone);
  skin(k,porch,.35,.84,2.95,3.62,'paint:#66594e',.035);
  k.window(porch,.95,.88,1.76,2.98,{glass:'paint:#615042',surround:ashlar,sw:.16,z:.07});
  for(const t of [1.06,1.85]){
    skin(k,porch,t,1.04,.69,.80,'paint:#947b66',.148);
    skin(k,porch,t,1.99,.69,1.22,'paint:#7f9191',.151);
  }
  k.boxF(porch,.98,3.34,1.72,.09,.12,.19,ashlar);
  for (const x of [.30,3.35]) {
    const pos=k.at(porch,x,0,.83);
    k.ngon(pos.x,pos.z,.32,.88,3.79,ashlar,16);
    k.ngon(pos.x,pos.z,.37,3.80,4.02,stone,12);
    k.boxF(porch,x-.40,4.025,.80,.20,.40,1.25,ashlar);
    k.boxF(porch,x-.46,4.23,.92,.26,.34,1.32,stone);
  }
  for(let step=0;step<5;step++)k.boxF(porch,-.04,.02,3.72,.17*(step+1),1.98-step*.25,2.22-step*.25,ashlar);
  k.boxF(porch,-.12,4.50,3.89,.42,.02,1.31,stone);
  for(let i=2;i<7;i++)k.boxF(porch,.03+i*.43,4.32,.19,.17,1.02,1.34,ashlar);
  k.boxF(porch,-.15,4.925,3.95,.135,.01,1.40,ashlar);
  rail(k,porch,-.03,5.07,3.7,1.10);
  k.window(porch,.39,5.36,2.90,3.54,{shape:'round',glass:'paint:#968676',surround:ashlar,sw:.18,z:.04});
  k.window(porch,.87,5.59,1.94,2.24,{glass:'paint:#566765',frame:light,panes:[2,2],surround:light,sw:.072,z:.10});
  for(const x of [.08,3.41])k.boxF(porch,x,5.89,.15,3.56,.94,1.09,'paint:#746b60');
  k.boxF(porch,-.13,9.46,3.91,.21,-.1,1.23,'paint:#71685f');
  const bay = plane(k,[718.60,551.16],[718.67,558.5],[-1,0],.87);
  k.boxF(bay,.80,1.13,3.29,3.41,-.64,.01,light);
  for(const t of [.81,4.08]){
    const outer=k.at(bay,t,0,.02), inner=k.at(bay,t+(t<1?-.42:.42),0,-.65);
    const side=plane(k,[outer.x,outer.z],[inner.x,inner.z],[-1,t<1?-1:1],.012);
    skin(k,side,0,1.13,side.len,3.41,light);
    sash(k,side,.09,1.65,side.len-.18,2.54,light);
  }
  sash(k,bay,.99,1.65,2.91,2.56,light);
  for(let i=0;i<3;i++){
    k.boxF(bay,.90+i*1.04,1.17,.95,.41,.018,.053,'paint:#a7a798');
    skin(k,bay,.96+i*1.04,1.22,.83,.30,light,.059);
  }
  // Main slope rises behind the two street gables to the retained rear ridge.
  k.face([k.at(f,-.04,11.65,.02),k.at(f,17.48,11.65,.02),k.at(f,17.48,15.13,-7.8),k.at(f,-.04,15.13,-7.8)],'slate:#565961');
  for (const [x,w] of [[0,5.82],[10,6.8]]) {
    k.face([k.at(f,x,11.63,.018),k.at(f,x+w,11.63,.018),k.at(f,x+w/2,15.06,.018)],brick);
    const crest=k.at(f,x+w/2,15.08,.13);
    for(const end of [x,x+w]) k.face([k.at(f,end,11.65,.13),crest,k.at(f,x+w/2,15.08,-3.4),k.at(f,end,11.65,-3.4)],'slate:#565961');
    sash(k,f,x+w/2-.85,11.76,1.7,1.65,light);
  }
}
function modernPortal(k: Kit) {
  const f=plane(k,[717.56,562.98],[717.65,573.32],[-1,0],.18);
  skin(k,f,0,.05,f.len,8.36,stone);
  const low=plane(k,[719.2,558.49],[719.23,562.97],[-1,0],.16);
  const shoulder=plane(k,[717.56,562.98],[719.23,562.97],[0,-1],.16);
  skin(k,shoulder,-.12,.05,shoulder.len+.18,8.35,stone);
  const houseEnd=plane(k,[718.67,558.50],[719.22,558.49],[0,1],.16);
  skin(k,houseEnd,-.13,.05,houseEnd.len+.23,11.47,stone);
  skin(k,low,0,.05,low.len,6.06,stone);
  for(const x of [.60,2.55]) sash(k,low,x,1.13,1.10,2.20);
  // City 718 is unnamed. Its four measured corners match the surviving square tower.
  const tower=plane(k,[713.95,566.64],[713.98,570.28],[-1,0],.16);
  skin(k,tower,0,.035,3.64,13.68,brick);
  // The street oblique sees brick at the backs and on the returns of both openings.
  for(const [y,h] of [[.045,3.55],[3.88,3.22]]){
    skin(k,tower,.46,y,2.73,h,'brick:#77503e',.035);
    for(const x of [.015,3.10])k.boxF(tower,x,y,.51,h,.042,1.08,brick);
    k.boxF(tower,.53,y+.004,2.56,.085,.050,1.065,'paint:#a19988');
  }
  k.boxF(tower,.01,3.608,3.61,.255,.038,1.11,ashlar);
  rail(k,tower,.54,3.975,2.55,.84);
  for(const t of [.54,2.96])k.boxF(tower,t,4.65,.12,.12,.08,.83,ashlar);
  k.boxF(tower,.01,7.105,3.61,1.218,.039,1.10,'paint:#b5917c');
  const south=plane(k,[713.98,570.28],[717.63,570.26],[0,1],.16);
  const north=plane(k,[713.95,566.64],[717.59,566.62],[0,-1],.16);
  for(const side of [south,north]) {
    skin(k,side,-.07,.05,3.89,13.68,brick);
    skin(k,side,-.07,.06,3.89,.76,stone,.02);
    skin(k,side,-.07,3.63,3.89,.18,ashlar,.025);
  }
  const rear=plane(k,[717.59,566.62],[717.63,570.26],[1,0],.16);
  for(const side of [tower,south,north,rear]) {
    skin(k,side,-.16,8.34,side.len+.32,5.43,'paint:#d7c3a9',.055);
    for(let y=9.22;y<13.65;y+=1.03) skin(k,side,-.16,y,side.len+.32,.034,'paint:#a7937e',.067);
  }
  k.boxF(tower,-.18,13.78,4.02,.08,-3.88,.22,dark);
  sash(k,f,7.84,1.14,1.02,1.61);
  sash(k,f,7.57,4.27,1.54,3.01);
  const cheek=plane(k,[717.65,573.32],[721.75,573.30],[0,1],.14);
  skin(k,cheek,0,.07,cheek.len,8.32,'stucco:#bfa991');
  sash(k,cheek,1.26,5.09,.67,.89);
}
type Aperture=[station:number,y:number,w:number,h:number];
const laneBrick='brick:#a4795a,#ac9079', bronze='paint:#614835', pane='glass:#455550';
function openingWall(k:Kit,f:Frame,base:number,top:number,mat:string,holes:Aperture[]){
  const shape=([x,y,w,h]:Aperture,d:number)=>k.outline(x,y,w,h).map(([t,b])=>k.at(f,t,b,d));
  k.face(shape([0,base,f.len,top-base],0),mat,f.n,holes.map(h=>shape(h,0)));
}
function lineOpening(k:Kit,f:Frame,hole:Aperture,depth:number,lining:string){
  const [x,y,w,h]=hole,r=k.outline(x,y,w,h);
  for(let i=0;i<r.length;i++){
    const a=r[i],b=r[(i+1)%r.length];
    k.quad(k.at(f,...a),k.at(f,...b),k.at(f,...b,-depth),k.at(f,...a,-depth),lining);
  }
}
function lane(k:Kit){
  // Seven two-level bays immediately north of the measured oriel nose.
  const f=plane(k,[767.110,516.68],[767.22,532.33],[1,0],.48);
  const holes:Aperture[]=[];
  for(let i=0;i<7;i++){
    const c=(i+.50)*f.len/7;
    holes.push([c-.706,.37,1.412,3.68],[c-.71,5.65,1.42,3.36]);
  }
  openingWall(k,f,.075,9.80,laneBrick,holes);
  // The photograph ends on a solid brick pier and a narrow service fixture.
  skin(k,f,-1.48,.075,1.48,9.725,laneBrick);
  k.boxF(f,-1.25,.16,.064,9.42,.018,.110,'paint:#67675c');
  for(const [i,hole] of holes.entries()){
    const [x,y,w,h]=hole,depth=i%2?.31:.34;
    lineOpening(k,f,hole,depth,laneBrick);
    skin(k,f,x,y,w,h,bronze,-depth+.002);
    skin(k,f,x+.059,y+.070,w-.118,h-.139,pane,-depth+.014);
    k.boxF(f,x-.027,y-.066,w+.054,.060,-depth-.004,.049,i%2?dark:ashlar);
  }
  k.boxF(f,0,.12,f.len,.12,-.016,.104,light);
  k.boxF(f,0,9.78,f.len,.078,-.07,.080,dark);
  // City 723 supports the box. The unnamed 724 polygon fixes the four corners.
  const backing=plane(k,[767.22,532.33],[767.25,537.07],[1,0],.24);
  skin(k,backing,-.014,.04,backing.len+.03,3.28,laneBrick);
  skin(k,backing,-.014,3.32,backing.len+.03,4.35,'paint:#77786c');
  skin(k,backing,-.014,7.67,backing.len+.03,4.34,'paint:#aaa79c');
  k.boxF(backing,-.02,11.95,backing.len+.04,.12,-.16,.104,metalCap);
  const rim:V2[]=[[767.22,532.33],[769.21,532.32],[769.25,537.06],[767.25,537.07]];
  k.prism(rim,3.28,3.67,'paint:#46484b',dark);
  const worldXZ=k.edge(0,0,1,0,[0,1]);
  k.face(rim.map(([x,z])=>k.at(worldXZ,x,3.28,z)),'paint:#5a5954',k.at(worldXZ,0,-1,0));
  k.prism(rim,7.30,7.70,'paint:#63656a',metalCap);
  for(const [index,n] of [[0,[0,-1]],[1,[1,0]],[2,[0,1]]] as [number,V2][]){
    const f=plane(k,rim[index],rim[index+1],n,.009);
    skin(k,f,.08,3.68,f.len-.16,3.61,'fitzgeraldCourtGlass',-.040);
    for(const t of [0,f.len-.09])k.boxF(f,t,3.665,.09,3.640,-.074,.048,dark);
    k.boxF(f,0,3.68,f.len,.094,-.07,.052,dark);
    k.boxF(f,0,7.205,f.len,.09,-.07,.052,dark);
    if(index===1)k.boxF(f,f.len*.56,3.70,.053,3.50,-.065,.014,dark);
  }
  const end=plane(k,rim[0],rim[1],[0,-1]);
  const diag:V2[]=[[.18,3.71],[.29,3.71],[1.79,7.16],[1.68,7.16]];
  k.face(diag.map(([x,y])=>k.at(end,x,y,-.22)),dark,end.n);
}
const metalCap='paint:#888985';
const courtBrick='brick:#ab805e,#b49a7d';
function pairedDoor(k:Kit,f:Frame,hole:Aperture){
  const [t,y,w,h]=hole,d=.235;
  lineOpening(k,f,hole,d,courtBrick);
  skin(k,f,t,y,w,h,bronze,-d+.001);
  for(const x of [t+.095,t+w/2+.050]){
    skin(k,f,x,y+.17,w/2-.144,h-.29,pane,-d+.026);
  }
  k.boxF(f,t+.08,y+h*.40,w-.16,.044,-d+.04,-d+.099,'paint:#8d8b79');
}
function court(k:Kit){
  const f=plane(k,[757.59,502.42],[757.79,532.37],[-1,0],.36);
  const lower={...f,o:k.at(f,0,0,.34)};
  const doors:Aperture[]=[],clerestory:Aperture[]=[];
  for(let i=0;i<7;i++){
    const x=.92+i*4.34;
    doors.push([x,.23,2.24,3.65]);
    clerestory.push([x+.10,6.12,i%3===1?1.42:2.04,1.26]);
  }
  openingWall(k,lower,.052,5.35,courtBrick,doors);
  for(const hole of doors)pairedDoor(k,lower,hole);
  let endOfSill=0;
  for(const [x,,w] of doors){
    skin(k,lower,endOfSill,.061,x-endOfSill,1.14,stone,.012);endOfSill=x+w;
  }
  skin(k,lower,endOfSill,.061,lower.len-endOfSill,1.14,stone,.012);
  openingWall(k,f,5.35,9.8,courtBrick,clerestory);
  for(const hole of clerestory){
    const [x,y,w,h]=hole;lineOpening(k,f,hole,.20,courtBrick);
    skin(k,f,x,y,w,h,pane,-.19);
  }
  k.boxF(f,0,5.36,f.len,.16,-.03,.42,ashlar);
  const end=plane(k,[753.94,532.39],[753.97,537.14],[-1,0],.40);
  const upper:Aperture=[.98,8.82,2.58,2.38], middle:Aperture=[1.03,4.59,2.37,2.78];
  const lowerDoor:Aperture=[1.11,.16,2.15,3.17];
  openingWall(k,end,.045,11.985,courtBrick,[upper,middle,lowerDoor]);
  pairedDoor(k,end,lowerDoor);
  for(const hole of [middle,upper]){
    const [x,y,w,h]=hole;lineOpening(k,end,hole,.22,courtBrick);
    skin(k,end,x,y,w,h,hole===middle?pane:dark,-.21);
  }
  for(let row=0;row<16;row++)k.boxF(end,1.035,8.92+row*.135,2.46,.045,-.150,-.082,'paint:#79736b');
  const north=plane(k,[753.94,532.39],[757.79,532.37],[0,-1],.16);
  skin(k,north,-.38,.051,north.len+.44,11.93,courtBrick);
  const cheek=plane(k,[753.97,537.14],[759.82,537.11],[0,1],.17);
  skin(k,cheek,-.403,.05,cheek.len+.465,11.94,courtBrick);
  skin(k,end,end.len,.05,.173,11.935,courtBrick);
  skin(k,cheek,.42,6.12,cheek.len-.45,5.30,'paint:#aaa995',.030);
  k.boxF(cheek,.37,11.435,cheek.len-.37,.12,.015,.093,metalCap);
  const low=plane(k,[757.84,539.11],[757.91,550.07],[-1,0],.42);
  const southDoors:Aperture[]=[[1.02,.19,2.35,3.60],[5.58,.19,2.35,3.60]];
  openingWall(k,low,.058,6.03,courtBrick,southDoors);
  for(const h of southDoors)pairedDoor(k,low,h);
  for(const [start,span] of [[0,1.02],[3.37,2.21],[7.93,low.len-7.93]])
    skin(k,low,start,.06,span,1.21,stone,.015);
  k.boxF(low,0,6.03,low.len,.10,-.04,.13,light);
  // Short open step between 723 and 721: the masonry return behind the photographed opening.
  const link=plane(k,[759.82,537.11],[759.84,539.10],[-1,0],.24);
  skin(k,link,0,.05,link.len,7.64,courtBrick);
  const jamb=plane(k,[757.84,539.11],[759.84,539.10],[0,-1],.20);
  skin(k,jamb,-.422,.052,jamb.len+.43,6.025,courtBrick);
  k.boxF(jamb,-.40,6.03,jamb.len+.48,.098,-.020,.093,light);
  const parapet=plane(k,[759.84,539.10],[759.91,550.06],[-1,0],.15);
  skin(k,parapet,0,6.115,parapet.len,2.80,courtBrick);
  k.boxF(parapet,-.04,8.90,parapet.len+.08,.09,-.06,.074,metalCap);
}
const model: BuildingModel = {
  name:'Arthur M. Kruger Hall',overlay:true,
  facades:[
    {label:'Student Laneway east brick opening bays',a:[767.11, 516.68],b:[767.22, 532.33],photos:1},
    {label:'Student Laneway projecting oriel north glazing',a:[767.22, 532.33],b:[769.21, 532.32],photos:1},
    {label:'Student Laneway oriel east glazing',a:[769.21, 532.32],b:[769.25, 537.06],photos:1},
    {label:'Bronfman court louvred tower south cheek',a:[753.97, 537.14],b:[759.82, 537.11],photos:1},
    {label:'Bronfman court southern double doors',a:[757.84, 539.11],b:[757.91, 550.07],photos:1},
    {label:'Bronfman court louvred west front',a:[753.94, 532.39],b:[753.97, 537.14],photos:1},

    {label:'MacArthur stone porch',a:[717.14,546.99],b:[717.17,550.64],photos:2},
    {label:'St. George 1992 portal and stone bay',a:[717.56,562.98],b:[717.65,573.32],photos:2},
    {label:'St. George tower west face',a:[713.95,566.64],b:[713.98,570.28],photos:2},
    {label:'Bronfman court west-facing spine',a:[757.59,502.42],b:[757.79,532.37],photos:1}
  ],
  views:[
    {label:'MacArthur colour archive',cam:[708.9,1.65,558.8],look:[718,5.6,549.2],fov:84,imageSize:[800,533],ref:'https://exhibits.library.utoronto.ca/files/fullsize/fdfacd31257eb1a513e5b02aa081e9aa.jpg'},
    {label:'SimonP January southwest',cam:[703.5,1.65,579.8],look:[715.6,6.65,568.2],fov:50,imageSize:[600,800],ref:'winter.jpg'},
    {label:'James Cook Bronfman court',cam:[746,1.65,505],look:[757.6,4.2,523.2],fov:74,imageSize:[800,573],ref:'https://exhibits.library.utoronto.ca/files/fullsize/d960066fbece69c50333e25d38bdcb48.jpg'}
    ,{label:'Summer street companion',cam:[708,1.7,549],look:[718,4.4,554.4],fov:83,imageSize:[800,600],ref:'https://commons.wikimedia.org/wiki/File:Woodsworth_College_in_the_summer.JPG'}
    ,{label:'Archive renovation front',cam:[702,1.65,551.7],look:[718.5,5.9,549.2],fov:67,imageSize:[800,637],ref:'https://exhibits.library.utoronto.ca/files/fullsize/9d1a5a005903f22fc70d00d740a5c875.jpg'}
    ,{label:'June 2026 retained tower',cam:[703.5,1.7,581.7],look:[721,6.7,570.4],fov:88,imageSize:[800,600],ref:'https://cdn.skyrisecities.com/sites/default/files/images/articles/2026/11/62129/62129-204596.jpeg'}
    ,{label:'May 2026 court looking southwest',cam:[751,3.1,525.2],look:[740,4.5,545],fov:77,imageSize:[800,600],ref:'https://cdn.skyrisecities.com/sites/default/files/images/articles/2026/11/62129/62129-204599.jpeg'},
    {"label": "O'Neill - Student Laneway masonry and suspended bay", "cam": [769.02, 3.59, 502.16], "look": [771.74, 4.37, 521.96], "fov": 33.802, "imageSize": [805, 900], "ref": "https://www.architectmagazine.com/wp-content/uploads/sites/5/2025/06/goldringcentre-patkaumaclennanjm-exterior3.jpg"},
    {"label": "Payne - court tower and south door groups", "cam": [743.4, 2.3, 547.4], "look": [755.1, 5.4, 533.4], "fov": 66, "imageSize": [900, 709], "ref": "https://thomaspaynearc.com/wp-content/uploads/Woodsworth-1-Cropped.jpg"},
    {"label": "Evans - opposite court and paired doors", "cam": [746.5, 1.72, 519.2], "look": [756.7, 4.7, 533.9], "fov": 77, "imageSize": [900, 711], "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/woodsworth-college-university-toronto-01-toronto-society-architects-kpmb.jpg"},
    {"label": "Laneway pedestrian check at the oriel", "cam": [771.9, 1.7, 525.32], "look": [768.0, 4.2, 532.25], "fov": 68, "imageSize": [900, 700], "ref": "https://www.architectmagazine.com/wp-content/uploads/sites/5/2025/06/goldringcentre-patkaumaclennanjm-exterior3.jpg"}
  ],
  build(k){house(k);modernPortal(k);court(k);lane(k);}
};
export default model;
