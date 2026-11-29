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
  skin(k,porch,.35,.84,2.95,3.62,dark,.023);
  k.window(porch,1.06,.9,1.49,2.81,{glass:'wood:#514437',surround:ashlar,sw:.1});
  for (const x of [.27,3.34]) {
    const pos=k.at(porch,x,0,.84);
    k.ngon(pos.x,pos.z,.27,.88,4.09,ashlar,16);
    k.boxF(porch,x-.34,4.095,.68,.39,.50,1.19,stone);
  }
  for (let step=0;step<5;step++) k.boxF(porch,-.04,.02,3.72,.17*(step+1),1.98-step*.25,2.22-step*.25,ashlar);
  k.boxF(porch,-.12,4.49,3.89,.42,.02,1.25,stone);
  rail(k,porch,-.03,4.92,3.7,1.03);
  k.window(porch,.37,5.26,2.94,3.75,{shape:'round',glass:dark,surround:ashlar,sw:.19});
  for (const x of [.08,3.44]) k.boxF(porch,x,5.75,.11,3.69,.93,1.04,dark);
  k.boxF(porch,-.13,9.46,3.91,.21,-.1,1.23,dark);
  const bay = plane(k,[718.60,551.16],[718.67,558.5],[-1,0],.87);
  k.boxF(bay,.80,1.13,3.29,3.41,-.64,.01,light);
  for(const t of [.81,4.08]){
    const outer=k.at(bay,t,0,.02), inner=k.at(bay,t+(t<1?-.42:.42),0,-.65);
    const side=plane(k,[outer.x,outer.z],[inner.x,inner.z],[-1,t<1?-1:1],.012);
    skin(k,side,0,1.13,side.len,3.41,light);
    sash(k,side,.09,1.65,side.len-.18,2.54,light);
  }
  sash(k,bay,.99,1.65,2.91,2.56,light);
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
  skin(k,tower,0,.05,3.64,13.67,brick);
  skin(k,tower,.46,.8,2.68,6.84,dark,.03);
  for(const x of [.02,3.10]) {
    k.boxF(tower,x,.05,.50,.75,.031,.59,stone);
    k.boxF(tower,x,.82,.50,7.40,.033,.60,brick);
  }
  k.boxF(tower,.53,3.61,2.54,.24,.036,.61,ashlar);
  rail(k,tower,.53,3.86,2.54,.43);
  k.boxF(tower,.53,7.12,2.54,1.20,.038,.63,'stucco:#b39886');
  const south=plane(k,[713.98,570.28],[717.63,570.26],[0,1],.16);
  const north=plane(k,[713.95,566.64],[717.59,566.62],[0,-1],.16);
  for(const side of [south,north]) {
    skin(k,side,-.07,.05,3.89,13.68,brick);
    skin(k,side,-.07,.06,3.89,.76,stone,.02);
    skin(k,side,-.07,3.63,3.89,.18,ashlar,.025);
  }
  const rear=plane(k,[717.59,566.62],[717.63,570.26],[1,0],.16);
  for(const side of [tower,south,north,rear]) {
    skin(k,side,-.16,8.34,side.len+.32,5.43,'ashlar:#dfcbb2,#d6c2af',.055);
    for(let y=9.1;y<13.65;y+=.85) skin(k,side,-.16,y,side.len+.32,.034,'paint:#a7937e',.067);
  }
  k.boxF(tower,-.18,13.78,4.02,.08,-3.88,.22,dark);
  sash(k,f,7.84,1.14,1.02,1.61);
  sash(k,f,7.57,4.27,1.54,3.01);
  const cheek=plane(k,[717.65,573.32],[721.75,573.30],[0,1],.14);
  skin(k,cheek,0,.07,cheek.len,8.32,'stucco:#bfa991');
  sash(k,cheek,1.26,5.09,.67,.89);
}
function court(k: Kit) {
  const f=plane(k,[757.59,502.42],[757.79,532.37],[-1,0],.15);
  skin(k,f,0,.05,f.len,9.72,brick);
  skin(k,f,0,.06,f.len,1.20,stone,.012);
  for (let t=.92;t<29;t+=4.34) {
    k.window(f,t,.23,2.24,3.65,{glass,frame:dark,panes:[2,1],surround:brick,sw:.14});
    k.window(f,t+.1,6.12,2.04,1.26,{glass,frame:dark,panes:[2,1]});
  }
  k.boxF(f,0,5.37,f.len,.16,-.03,.13,ashlar);
  const end=plane(k,[753.94,532.39],[753.97,537.14],[-1,0],.16);
  const forward=plane(k,[753.94,532.39],[757.79,532.37],[0,-1],.16);
  skin(k,forward,-.14,.051,forward.len+.18,11.93,brick);
  skin(k,forward,-.13,.062,forward.len+.16,1.18,stone,.014);
  skin(k,end,0,.05,end.len,11.94,brick);
  sash(k,end,1.0,4.62,2.29,2.68,dark);
  skin(k,end,1.0,8.85,2.31,2.07,dark,.03);
  for(let row=0;row<11;row++) skin(k,end,1.08,8.95+row*.168,2.15,.052,'metal:#6a6661',.05);
}
const model: BuildingModel = {
  name:'Arthur M. Kruger Hall',overlay:true,
  facades:[
    {label:'MacArthur stone porch',a:[717.14,546.99],b:[717.17,550.64],photos:2},
    {label:'St. George 1992 portal and stone bay',a:[717.56,562.98],b:[717.65,573.32],photos:2},
    {label:'Bronfman court west-facing spine',a:[757.59,502.42],b:[757.79,532.37],photos:1}
  ],
  views:[
    {label:'MacArthur colour archive',cam:[708.9,1.65,558.8],look:[718,5.6,549.2],fov:84,imageSize:[800,533],ref:'https://exhibits.library.utoronto.ca/files/fullsize/fdfacd31257eb1a513e5b02aa081e9aa.jpg'},
    {label:'SimonP January southwest',cam:[703.5,1.65,579.8],look:[715.6,6.65,568.2],fov:50,imageSize:[600,800],ref:'winter.jpg'},
    {label:'James Cook Bronfman court',cam:[746,1.65,505],look:[757.6,4.2,523.2],fov:74,imageSize:[800,573],ref:'https://exhibits.library.utoronto.ca/files/fullsize/d960066fbece69c50333e25d38bdcb48.jpg'}
    ,{label:'Summer street companion',cam:[708,1.7,549],look:[718,4.4,554.4],fov:83,imageSize:[800,600],ref:'https://commons.wikimedia.org/wiki/File:Woodsworth_College_in_the_summer.JPG'}
    ,{label:'Archive renovation front',cam:[702,1.65,551.7],look:[718.5,5.9,549.2],fov:67,imageSize:[800,637],ref:'https://exhibits.library.utoronto.ca/files/fullsize/9d1a5a005903f22fc70d00d740a5c875.jpg'}
    ,{label:'June 2026 retained tower',cam:[703.5,1.7,581.7],look:[721,6.7,570.4],fov:88,imageSize:[800,600],ref:'https://cdn.skyrisecities.com/sites/default/files/images/articles/2026/11/62129/62129-204596.jpeg'}
    ,{label:'May 2026 court looking southwest',cam:[751,3.1,525.2],look:[740,4.5,545],fov:77,imageSize:[800,600],ref:'https://cdn.skyrisecities.com/sites/default/files/images/articles/2026/11/62129/62129-204599.jpeg'}  ],
  build(k){house(k);modernPortal(k);court(k);}
};
export default model;




