import type { Frame, Kit, V2 } from '../kit/kit';
import { buildKeystoneSpruce } from '../keystoneSpruce';
import { laboratoryPane } from '../kit/laboratoryGlass';
import type { BuildingModel } from '../kit/models';
import { keystoneRecess, keystoneStair as stair } from '../keystoneEntry';

const brick='brick:#a65e48,#967263', deepBrick='brick:#915947,#826758';
const plinth='libraryStone:#8d8175,#776d63', stone='ashlar:#c3ad94';
const sage='paint:#a4a38a', pale='paint:#bdbba4', shadow='paint:#675f50';
const slate='slate:#716f71', redShingles='shingle:#a46963';
const metal='paint:#7e8070', eave=8.32;
function wall(k:Kit,a:V2,b:V2,n:V2,offset=.065):Frame {
  const f=k.edge(...a,...b,n);
  return {...f,o:k.at(f,0,0,offset)};
}
function panel(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=0) {
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
type Opening = [t:number, y:number, w:number, h:number];
function corners(k:Kit,f:Frame,[t,y,w,h]:Opening,depth:number) {
  return [k.at(f,t,y,depth),k.at(f,t+w,y,depth),k.at(f,t+w,y+h,depth),k.at(f,t,y+h,depth)];
}
function piercedWall(k:Kit,f:Frame,bounds:Opening,mat:string,openings:Opening[]) {
  k.face(corners(k,f,bounds,0),mat,f.n,openings.map(o=>corners(k,f,o,0)));
}
function sash(k:Kit,f:Frame,opening:Opening,lights=1,finish=sage) {
  const [t,y,w,h]=opening;
  const rim=corners(k,f,opening,.008), back=corners(k,f,opening,-.103);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    k.quad(rim[i],rim[j],back[j],back[i],i===2?shadow:finish);
  }
  panel(k,f,t,y,w,h,finish,-.102);
  const pitch=w/lights;
  for(let i=0;i<lights;i++) {
    const l=t+i*pitch+.052;
    laboratoryPane(k,f,l,y+.055,pitch-.104,h-.11,-.093,y<5.5);
    panel(k,f,l,y+h*.61,pitch-.104,.050,finish,-.073);
  }
  k.boxF(f,t-.092,y-.116,w+.184,.09,-.008,.087,stone);
}
function board(k:Kit,f:Frame,x1:number,y1:number,x2:number,y2:number,width:number,depth:number,mat:string) {
  const len=Math.hypot(x2-x1,y2-y1);
  const dx=(y2-y1)*width/(2*len),dy=(x1-x2)*width/(2*len);
  k.quad(k.at(f,x1+dx,y1+dy,depth),k.at(f,x2+dx,y2+dy,depth),
    k.at(f,x2-dx,y2-dy,depth),k.at(f,x1-dx,y1-dy,depth),mat,f.n);
}
function belt(k:Kit,f:Frame,y:number,deep=.16) {
  k.boxF(f,0,y-.094,f.len,.064,.018,deep*.77,shadow);
  k.boxF(f,0,y-.027,f.len,.088,.019,deep,pale);
}
function gableFace(k:Kit,f:Frame,base:number,apex:number,finish:string,opening:Opening) {
  const half=f.len/2;
  k.face([k.at(f,0,base,.01),k.at(f,f.len,base,.01),k.at(f,half,apex,.01)],finish,f.n,[corners(k,f,opening,.01)]);
  board(k,f,-.12,base-.08,half,apex+.07,.19,.108,sage);
  board(k,f,half,apex+.07,f.len+.12,base-.08,.19,.108,sage);
}
function east(k:Kit) {
  const f=wall(k,[677.36,231.20],[677.53,221.60],[1,0],.22);
  // Only the solid north portion meets grade. The raised porch under the south half is open.
  const low:Opening=[6.27,2.03,1.51,2.59], upper:Opening=[6.27,6.19,1.36,1.69];
  const triple:Opening=[.22,6.01,2.66,1.85], attic:Opening=[3.15,9.49,3.34,1.05];
  piercedWall(k,f,[5.52,.035,f.len-5.52,4.75],brick,[low]);
  panel(k,f,5.52,.039,f.len-5.52,1.21,plinth,.012);
  piercedWall(k,f,[0,4.79,f.len,eave-4.79],brick,[upper,triple]);
  sash(k,f,triple,3);
  for(const t of [.10,1.00,1.90,2.82,3.64,4.45,5.29]) {
    if(t+.105<=triple[0] || t>=triple[0]+triple[2]) {
      k.boxF(f,t,5.12,.105,2.94,.030,.128,pale);
    } else {
      k.boxF(f,t,5.12,.105,.89,.030,.128,pale);
      k.boxF(f,t,7.86,.105,.20,.030,.128,pale);
    }
  }
  for(const y of [4.94,5.21,5.92,8.08])belt(k,{...f,len:5.53},y,.149);
  belt(k,{...f,o:k.at(f,2.88,0),len:2.65},7.60,.149);
  sash(k,f,low,1,shadow);
  sash(k,f,upper,1,shadow);
  k.boxF(f,5.58,1.86,3.08,.103,.027,.109,'paint:#a9876e');
  k.boxF(f,-.025,4.76,5.55,.26,.04,.175,pale);
  belt(k,f,eave,.238);
  for(let i=0;i<41;i++)k.boxF(f,i*.225+.046,eave-.20,.085,.093,.122,.183,sage);
  gableFace(k,f,eave+.025,12.845,redShingles,attic);
  sash(k,f,attic,3,sage);
  const cheek=wall(k,[677.53,221.60],[675.71,221.56],[0,-1]);
  panel(k,cheek,0,.045,cheek.len,eave-.05,brick);
  panel(k,cheek,0,.065,cheek.len,1.24,plinth,.014);belt(k,cheek,eave);
  const shoulder=wall(k,[675.71,221.56],[675.75,219.11],[1,0]);
  panel(k,shoulder,0,.048,shoulder.len,eave-.052,brick);
  panel(k,shoulder,0,.055,shoulder.len,1.24,plinth,.012);belt(k,shoulder,eave);
  // The cover shows a curved hood and a narrow railing above the lower front area.
  const hood=wall(k,[677.46,223.92],[677.48,222.16],[1,0],.18);
  const curve=[[-.02,1.47],[.24,1.47],[.42,1.39],[.58,1.23],[.64,.94]];
  for(let i=1;i<curve.length;i++) {
    const [d,y]=curve[i-1],[d2,y2]=curve[i];
    k.quad(k.at(hood,0,y,d),k.at(hood,hood.len,y,d),k.at(hood,hood.len,y2,d2),k.at(hood,0,y2,d2),shadow);
  }
  const guard=wall(k,[678.40,224.60],[678.44,222.23],[1,0],0);
  for(let i=0;i<=10;i++)k.boxF(guard,i*.23,.18,.022,1.02,-.018,.018,metal);
  k.boxF(guard,0,1.17,guard.len,.036,-.021,.021,metal);
}
function entry(k:Kit) {
  const s=stair,topX=s.bottomX-s.count*s.run;
  const ceiling={cx:673.58,cz:228.40,w:7.67,d:5.53};
  k.box(ceiling,4.77,4.87,sage);const south=k.side(ceiling,'+z');
  k.quad(k.at(south,0,4.767,0),k.at(south,south.len,4.767,0),
    k.at(south,south.len,4.767,-ceiling.d),k.at(south,0,4.767,-ceiling.d),shadow,k.at(k.edge(0,0,1,0),0,-1));
  for(let i=0;i<13;i++)k.boxF(south,.12+i*.59,4.747,.028,.024,-ceiling.d+.035,-.034,sage);
  const fill:V2[]=[...keystoneRecess,[669.58,225.52],[677.44,225.52]];
  k.prism(fill,.039,4.78,brick);
  const door=wall(k,[671.8,231.02],[671.8,229.55],[1,0],.19);
  const mouth:Opening=[.20,s.deck+.02,1.22,2.38];
  piercedWall(k,door,[0,.048,door.len,4.71],brick,[mouth]);
  const jamb=corners(k,door,mouth,.004),inside=corners(k,door,mouth,-.14);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    k.quad(jamb[i],jamb[j],inside[j],inside[i],shadow);
  }
  panel(k,door,...mouth,shadow,-.14);
  panel(k,door,.24,s.deck+.06,1.16,2.27,'paint:#575347',-.13);
  panel(k,door,.33,s.deck+.64,.96,1.56,'paint:#474940',-.12);
  const deck={cx:(topX+669.63)/2,cz:229.32,w:topX-669.63,d:3.18};
  k.box(deck,.04,s.deck,deepBrick,'concrete:#b9aa98');
  for(let i=0;i<s.count;i++) {
    const x=s.bottomX-(i+.5)*s.run;
    k.box({cx:x,cz:(s.north+s.south)/2,w:s.run-.002,d:s.south-s.north},.026,.02+(i+1)*s.rise,'concrete:#a19483','paint:#c2b7a4');
  }
  const apron={cx:679.78,cz:229.285,w:4.23,d:2.85};
  k.box(apron,.022,.048,'concrete:#a79d89','ashlar:#b9aa99');
  const edge=wall(k,[677.43,230.95],[669.82,230.80],[0,1],.04);
  k.boxF(edge,.04,.044,7.45,2.12,-.36,.02,brick);
  k.boxF(edge,.04,2.12,7.45,.117,-.395,.065,stone);
  const inner=wall(k,[677.43,230.60],[674.42,230.54],[0,-1],.04);
  board(k,inner,.10,.93,2.43,stair.deck+.80,.065,.12,metal);
  k.boxF(edge,.04,.061,7.45,.64,-.38,.047,plinth);
  for(const x of [677.12,674.56]) {
    const pier={cx:x,cz:230.78,w:.64,d:.79};
    if(x===677.12){
      // The cover shows rough stone courses below the 186 plaque.
      k.box({...pier,w:.68,d:.83},.057,.705,plinth);
      k.box(pier,.708,2.26,brick,stone);
    } else {
      k.box(pier,.057,2.26,brick,stone);
    }
    k.box({cx:x,cz:230.78,w:.72,d:.88},2.26,2.34,stone,pale);
    for(const z of [230.57,230.97]){
      k.ngon(x,z,.137,2.34,4.61,pale,14,sage);
      k.ngon(x,z,.174,2.35,2.47,sage,14,pale);
      k.ngon(x,z,.176,4.54,4.66,sage,14,pale);
      k.box({cx:x,cz:z,w:.37,d:.36},4.66,4.77,sage,pale);
    }
  }
  const plaque=wall(k,[677.437,231.06],[677.437,230.53],[1,0],.033);
  panel(k,plaque,0,1.91,.53,.30,'paint:#ddd0b9',.034);
  const digits=[[[.10,.78],[.42,1],[.42,0]],[[.18,.5],[.03,.75],[.18,.97],[.73,.97],[.90,.74],[.70,.50],[.18,.50],[.03,.29],[.18,.03],[.74,.03],[.90,.27],[.70,.50]],[[.85,.92],[.56,1],[.20,.83],[.05,.43],[.16,.09],[.49,0],[.81,.1],[.89,.34],[.71,.52],[.36,.53],[.07,.37]]];
  for(let j=0;j<digits.length;j++)for(let i=1;i<digits[j].length;i++){
    const a=digits[j][i-1],b=digits[j][i];board(k,plaque,.071+j*.143+a[0]*.117,1.96+a[1]*.188,.071+j*.143+b[0]*.117,1.96+b[1]*.188,.016,.046,shadow);
  }
}
function southReturn(k:Kit) {
  // Only the illuminated upper oriel at the right edge of the chapter's winter view is exposed.
  const line=wall(k,[669.62,231.04],[677.36,231.20],[0,1],.072);
  panel(k,line,0,4.875,line.len,eave-4.875,brick);
  belt(k,line,eave,.19);
  const rim:V2[]=[[672.28,231.09],[673.08,231.66],[675.21,231.70],[676.06,231.16]];
  k.prism(rim,4.05,4.86,sage);
  k.prism(rim,7.00,7.22,sage);
  for(let j=0;j<3;j++) {
    const f=wall(k,rim[j],rim[j+1],[0,1],.115);
    k.boxF(f,.015,4.14,f.len-.03,.63,.018,.129,sage);
    belt(k,f,4.84,.16);belt(k,f,7.16,.19);
    const opening:Opening=[.14,4.99,f.len-.28,1.95];
    piercedWall(k,f,[0,4.85,f.len,2.16],sage,[opening]);
    sash(k,f,opening,j===1?2:1);
  }
  const f=k.edge(0,0,1,0,[0,1]),ridge=k.at(f,674.13,8.72,230.27);
  for(let i=0;i<3;i++)k.face([k.at(f,rim[i][0],7.23,rim[i][1]),k.at(f,rim[i+1][0],7.23,rim[i+1][1]),ridge],slate);
}
function north(k:Kit) {
  const f=wall(k,[659.71,218.79],[675.75,219.11],[0,-1],.21);
  const t=(x:number)=>x-659.71;
  const windows:Opening[]=[[672.13,5.59,.86,2.02],[674.27,5.59,.86,2.02],
    [661.45,5.70,.69,1.76],[663.73,5.68,.68,1.68],[661.32,1.98,.70,2.14],[664.69,1.85,1.39,1.59]]
    .map(([x,y,w,h])=>[t(x)-w/2,y,w,h]);
  piercedWall(k,f,[0,.05,f.len,eave-.05],brick,windows);
  for(const o of windows)sash(k,f,o,1,pale);
  k.boxF(f,t(670.48),4.62,5.25,.134,.020,.090,stone);
  for(let j=0;j<27;j++)k.boxF(f,t(670.53)+j*.188,4.50,.078,.114,.038,.097,deepBrick);
  const sections=[{west:670.42,east:675.75,peak:11.84,base:8.32},{west:659.71,east:665.27,peak:13.05,base:8.49}];
  for(const s of sections){
    const z=218.79+(s.west-659.71)*.01995;
    const end=wall(k,[s.west,z],[s.east,z+(s.east-s.west)*.01995],[0,-1],.205);
    const w=s.east>670?1.61:1.24;
    const attic:Opening=[(end.len-w)/2,s.peak-2.69,w,1.22];
    gableFace(k,end,s.base,s.peak,redShingles,attic);
    sash(k,end,attic,2,pale);
    belt(k,end,s.base,.11);
    k.gable({cx:(s.east+s.west)/2,cz:z+3.28,w:6.56,d:end.len,rot:Math.PI/2},s.base+.14,s.peak,slate,undefined,.16);
  }
  const rear=wall(k,[652.91,219.25],[659.70,219.39],[0,-1],.21);
  const paired:Opening=[2.73,3.70,1.86,1.07];
  piercedWall(k,rear,[0,.047,rear.len,6.33],brick,[paired]);
  panel(k,rear,0,.065,rear.len,.87,plinth,.015);
  sash(k,rear,paired,2,pale);
  belt(k,rear,6.36,.19);
  const spine=k.edge(0,0,1,0,[0,1]);
  const v=(x:number,y:number,z:number)=>k.at(spine,x,y,z);
  const a=v(652.63,6.31,219.04),b=v(659.84,6.31,219.19),c=v(659.81,10.58,224.08),d=v(654.92,10.58,224.00);
  k.quad(a,b,c,d,slate);k.face([a,d,v(652.62,8.12,224.04)],slate);
  k.quad(v(652.62,8.12,224.04),d,c,v(659.82,8.12,227.76),slate);
}
function northStair(k:Kit) {
  const f=wall(k,[665.22,218.86],[670.72,218.97],[0,-1],.20);
  // Aerial silhouette of the exposed iron flights, landings and rectangular upper hood.
  for(const t of [.10,5.22])for(const d of [.12,1.98])k.boxF(f,t,.06,.075,9.15,d,d+.075,metal);
  for(let i=0;i<4;i++){
    const forward=i%2===0,d=forward?.99:.12,base=.15+i*2.19;
    const begin=forward?4.67:.74,end=forward?.74:4.67;
    for(let j=0;j<12;j++){
      const x=begin+(end-begin)*(j+.5)/12;
      k.boxF(f,x-.154,base+(j+1)*2.19/12-.068,.308,.068,d,d+.84,metal);
    }
    for(const z of [d,d+.84]){
      board(k,f,begin,base+.02,end,base+2.19,.105,z,metal);
      board(k,f,begin,base+.93,end,base+3.10,.045,z,metal);
      for(let j=0;j<=5;j++){
        const u=j/5,x=begin+(end-begin)*u;
        k.boxF(f,x-.018,base+2.19*u,.035,.94,z-.015,z+.02,metal);
      }
    }
    const finish=forward?.05:4.64;
    k.boxF(f,finish,base+2.105,.83,.085,.09,1.91,metal);
    const endPost=forward?finish+.04:finish+.74;
    for(const z of [.10,1.86])k.boxF(f,endPost,base+2.185,.038,.89,z,z+.039,metal);
    for(const y of [base+2.62,base+3.045])k.boxF(f,endPost,y,.038,.031,.102,1.894,metal);
  }
  k.boxF(f,.26,8.92,1.72,1.54,-.24,.20,'paint:#a69d89');
  k.gable({cx:668.36,cz:220.33,w:2.65,d:3.29,rot:Math.PI/2},8.56,9.85,slate,deepBrick,.13);
  k.boxF(f,.12,10.46,2.02,.12,-.46,.38,shadow);
  // The pale lip beside the stair is visible above grade. The garage beyond is separate.
  const boundary=wall(k,[655.45,216.63],[670.43,216.63],[0,-1],0);
  const topWest=2.36,topEast=.69;
  const lo=.055, thick=.155;
  for(const d of [0,-thick]) {
    k.quad(k.at(boundary,0,lo,d),k.at(boundary,boundary.len,lo,d),
      k.at(boundary,boundary.len,topEast,d),k.at(boundary,0,topWest,d),'stucco:#d4d0c3');
  }
  k.quad(k.at(boundary,0,topWest),k.at(boundary,boundary.len,topEast),
    k.at(boundary,boundary.len,topEast,-thick),k.at(boundary,0,topWest,-thick),'paint:#dcd9cf');
}
function roofs(k:Kit) {
  const backGable=wall(k,[659.72,221.46],[659.53,231.08],[-1,0],.016);
  k.face([k.at(backGable,0,eave+.12),k.at(backGable,backGable.len,eave+.12),k.at(backGable,backGable.len/2,12.845)],deepBrick,backGable.n);
  // The aerial shows a lighter centre slope and a short steeper strip below the ridge.
  const rect={cx:668.49,cz:226.38,w:17.77,d:9.71,rot:.019};
  const hw=rect.w/2+.19,hd=rect.d/2+.19;
  const surface=(z1:number,y1:number,z2:number,y2:number,finish:string)=>{
    k.quad(k.rp(rect,-hw,z1,y1),k.rp(rect,hw,z1,y1),k.rp(rect,hw,z2,y2),k.rp(rect,-hw,z2,y2),finish);
  };
  surface(-hd,8.30,-.72,11.46,'slate:#969491');
  surface(-.72,11.46,0,12.845,slate);
  surface(0,12.845,hd,8.30,slate);
  const chimney={cx:663.45,cz:224.69,w:.95,d:.73,rot:.019};
  k.box(chimney,10.28,13.46,brick);
  k.box({...chimney,w:1.04,d:.82},13.46,13.61,deepBrick,stone);
  for(const x of [663.20,663.66])k.ngon(x,224.69,.105,13.62,13.81,'paint:#967f68',9,shadow);
}
const model:BuildingModel={
  name:'Keystone School',overlay:true,
  facades:[
    {label:'South porch cheek and paired column piers',a:[677.43, 230.95],b:[669.82, 230.8],photos:1},
    {label:'Inner porch threshold',a:[671.8, 231.02],b:[671.8, 229.55],photos:1},
    {label:'North return of street frontage',a:[677.53, 221.6],b:[675.71, 221.56],photos:1},
    {label:'East shoulder behind street frontage',a:[675.71, 221.56],b:[675.75, 219.11],photos:1},
    {label:'West-facing roof return of lower wing',a:[652.91, 219.25],b:[652.86, 222.26],photos:1},
    {label:'Projected oriel centre light and skirt',a:[673.08, 231.66],b:[675.21, 231.7],photos:1},

    {label:'St George gabled frontage and elevated porch',a:[677.36,231.20],b:[677.53,221.60],photos:2},
    {label:'North cross-gables and exposed iron stair',a:[659.71,218.79],b:[675.75,219.11],photos:1},
    {label:'North site retaining cheek beside exterior stair',a:[655.45,216.63],b:[670.43,216.63],photos:1},
    {label:'Lower west wing facing north',a:[652.91,219.25],b:[659.70,219.39],photos:1},
    {label:'South-facing upper bay beside Delta Upsilon',a:[672.28,231.09],b:[676.06,231.16],photos:1}
  ],
  views:[{"cam": [691.2115, 1.7767, 219.559], "look": [673.6848, 6.7294, 227.8224], "fov": 68.4018, "imageSize": [1080, 810], "ref": "https://www.metcomrealty.com/wp-content/uploads/2022/11/186-St-George-Street-BL-FEB-23.pdf#page=1", "label": "St George entrance, leasing cover"}, {"cam": [693.0745, 20.0085, 200.8042], "look": [679.4704, 12.5201, 213.4079], "fov": 69.1794, "imageSize": [1000, 563], "ref": "https://res.cloudinary.com/ourkids/image/upload/v1730394800/school/gallery/1139_gallery_image_1.jpg", "label": "North and east cross-gables, school aerial"}, {"label": "Winter south return at right, Delta Upsilon chapter", "cam": [697.6325, 1.7098, 243.1336], "look": [678.0019, 5.5314, 243.314], "fov": 58.1335, "imageSize": [960, 720], "ref": "https://dutoronto.org/images/snow.webp"}, {"label": "Porch cheek and tall sash at walking height", "cam": [685, 1.72, 233], "look": [675, 3.8, 228], "fov": 62, "imageSize": [900, 650], "ref": "https://www.metcomrealty.com/wp-content/uploads/2022/11/186-St-George-Street-BL-FEB-23.pdf#page=1"}, {"label": "North sash and stair from grade", "cam": [666, 1.72, 211.5], "look": [668, 5.1, 219], "fov": 62, "imageSize": [900, 650], "ref": "https://res.cloudinary.com/ourkids/image/upload/v1730394800/school/gallery/1139_gallery_image_1.jpg"}, {"label": "West roof return and retaining cheek", "cam": [648, 2.2, 215], "look": [655, 5.2, 220], "fov": 62, "imageSize": [900, 650], "ref": "https://res.cloudinary.com/ourkids/image/upload/v1730394800/school/gallery/1139_gallery_image_1.jpg"}, {"label": "South oriel from the sidewalk gap", "cam": [684, 1.72, 235.2], "look": [674, 5.6, 231.6], "fov": 62, "imageSize": [900, 650], "ref": "https://dutoronto.org/images/snow.webp"}],
  build(k){east(k);entry(k);southReturn(k);north(k);northStair(k);roofs(k);buildKeystoneSpruce(k);}
};
export default model;
