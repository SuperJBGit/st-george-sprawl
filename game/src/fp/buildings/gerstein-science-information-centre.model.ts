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
] satisfies NonNullable<BuildingModel['facades']>;

function panel(k:Kit,f:Frame,u:number,y:number,w:number,h:number,d:number,finish:string) {
  k.quad(k.at(f,u,y,d),k.at(f,u+w,y,d),k.at(f,u+w,y+h,d),k.at(f,u,y+h,d),finish,f.n);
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
  panel(k,wing,0,.04,wing.len,10.22,0,limestone);
  k.boxF(wing,0,10.25,wing.len,.17,-.10,.18,trim);
  // Narrow steel sash with a deep limestone border around each bank. The paired
  // transom rails and visibly wider piers separate the three complete window bays.
  for(const [a,b,cols] of [[1100.24,1102.09,2],[1102.86,1105.32,3],[1105.92,1108.57,3],[1109.13,1112.02,3]]) {
    const x=a-1100.24, width=b-a, low=3.54, high=8.04, rail=5.78, bar=.054;
    panel(k,wing,x-.068,low-.09,width+.136,high-low+.18,.06,metal);
    printedPanel(k,wing,x,low,width,high-low,.092,'gerstein-window');
    for(let col=0;col<=cols;col++) {
      const u=x+col*(width-bar)/cols;
      k.boxF(wing,u,low,bar,high-low,.098,.158,sash);
    }
    for(const y of [low+.022,rail-.16,rail+.22,high-.065])
      panel(k,wing,x,y,width,.065,.174,'paint:#dedfd2');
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
  // face. Only the exposed upper lights and spandrel are readable above the people.
  const link=k.edge(981.69,1129.04,981.56,1135.43,[-1,0]);
  const width=link.len;
  panel(k,link,0,4.06,width,4.54,0,limestone);
  k.boxF(link,0,8.56,width,.13,-.15,.17,trim);
  panel(k,link,0,8.09,width,.12,.08,shadow);
  k.boxF(link,0,7.27,width,.16,-.07,.13,trim);
  printedPanel(k,link,.02,4.32,width-.04,2.92,.075,'gerstein-window');
  for(const u of [.06,1.53,3.05,4.98,width-.09])
    k.boxF(link,u,4.32,.055,2.92,.09,.146,sash);
  for(const y of [4.36,6.75])
    panel(k,link,.02,y,width-.04,.073,.158,sash);
  k.boxF(link,0,4.12,width,.14,-.03,.15,trim);

}

function morrison(k:Kit) {
  // The two published architectural photographs show the east and north faces together.
  const east=k.edge(1029.61,1077.35,1029.81,1118.48,[1,0]);
  const north=k.edge(1022.25,1077.37,1029.61,1077.35,[0,-1]);
  const stone='ashlar:#aaa594', frame='paint:#b1b6b2', glass='glass:#3f5254', dark='paint:#474744';
  const glazed=(f:Frame,t:number,w:number,low:number,high:number,slats:number[])=>{
    k.boxF(f,t-.075,low-.075,w+.15,high-low+.15,.018,.075,dark);
    k.window(f,t,low,w,high-low,{glass,frame,panes:[w>3?3:2,1],z:.076,sill:''});
    for(const y of slats) k.boxF(f,t,y,w,.075,.13,.183,frame);
    k.boxF(f,t-.08,low-.065,w+.16,.065,.09,.23,frame);
  };
  for(const f of [east,north]){
    panel(k,f,0,.03,f.len,17.23,.01,stone);
    k.boxF(f,.02,17.26,f.len-.04,.095,-.12,.14,frame);
  }
  const towerEnd=10.40;
  glazed(east,3.05,5.20,5.62,16.87,[8.48,11.42,14.18,15.82]);
  glazed(north,1.46,4.86,5.62,16.87,[8.48,11.42,14.18,15.82]);
  panel(k,east,3.55,.08,4.55,3.31,.062,dark);
  panel(k,north,1.77,.08,4.40,3.27,.062,dark);
  const spans=[[10.55,15.22],[15.78,20.55],[21.12,25.29],[25.85,30.38],
    [30.96,35.29],[35.85,40.49]];
  for(const [a,b] of spans) {
    glazed(east,a,b-a,2.11,13.62,[4.44,7.47,10.43,12.26]);
    k.boxF(east,a-.22,2.05,.16,11.68,.02,.28,stone);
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

export default {
  name:'Gerstein Science Information Centre',overlay:true,facades:walls,
  views:[
    {label:'Samuel entrance from King’s College Circle · Raysonho, April 2015',cam:[950.518,1.65,1117.852],look:[970.465,5.491,1116.404],fov:66.864,imageSize:[960,636],ref:'../map-pipeline/reference/photos/gerstein-science-information-centre/raysonho-entrance.jpg'},
    {label:'Historic tower from the northwest lawn · SimonP, January 2007',cam:[926.515,1.65,1106.198],look:[939.919,4.548,1121.041],fov:34.129,imageSize:[960,735],ref:'../map-pipeline/reference/photos/gerstein-science-information-centre/simonp-winter.jpg'},
    {label:'Historic tower and reading room · detail from the Circle path',cam:[949.6,1.67,1150.5],look:[978,10.6,1155.0],fov:62,imageSize:[960,720]},
    {label:'Historic southwest gable and return · Bahga, June 2018',cam:[959.43,1.65,1207.65],look:[984.06,5.00,1187.50],fov:64.25,imageSize:[960,576],ref:'../map-pipeline/reference/photos/gerstein-science-information-centre/side-returns/bahga-southwest.jpg'},
    {label:'Historic doorway · ordinary Circle approach',cam:[967.5,1.67,1152.4],look:[975.30,3.5,1150.56],fov:60,imageSize:[960,720]},
    {label:'Historic south return · ordinary sidewalk approach',cam:[973.5,1.67,1201.83],look:[990.50,5.1,1192.1],fov:76,imageSize:[960,640]},
    {label:'Morrison east and north glazing · ACO photograph, undated',cam:[1085.06,1.75,1047.47],look:[1062.01,6.10,1066.17],fov:36.50,imageSize:[960,677],ref:'https://www.acotoronto.ca/images/buildings/Large/MorrisonPavilion.jpg'},
    {label:'Morrison east glazing · ordinary Hart House Circle approach',cam:[1053.25,1.67,1064.7],look:[1029.85,6.85,1096],fov:71,imageSize:[960,640]},
    {label:'Historic doorway relief · Bahga, June 2018',cam:[968.52,1.69,1149.98],look:[983.03,12.32,1150.69],fov:50.01,imageSize:[640,960],ref:'../map-pipeline/reference/photos/gerstein-science-information-centre/side-returns/bahga-tower-door.jpg'},
  ],
  build(k){samuel(k);buildGersteinHistoric(k);morrison(k);},
} satisfies BuildingModel;

