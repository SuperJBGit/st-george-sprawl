import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { facadeInscription } from '../kit/facadeInscription';

const brick = 'brick:#c69e70,#bca885';
const stone = 'paint:#c8af8c', soffit = 'paint:#9e9687';
const head = 'paint:#cfcec6', aluminium = 'metal:#b8bdba', sill = 'metal:#75a291';
const reveal = 'paint:#555653', darkGlass = 'glass:#293631', clear = 'glass:#374239';
const paleGlass = 'glass:#56615b', silver = 'paint:#d5d5c9', ink = 'paint:#353a3e';

function frame(k: Kit, a: V2, b: V2, n: V2, out = .10) {
  const f = k.edge(...a,...b,n);
  return {...f,o:k.at(f,0,0,out)};
}
function face(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=0) {
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function glazing(k:Kit,f:Frame,t:number,y:number,w:number,h:number,panes:number,mat:string,d:number) {
  face(k,f,t,y,w,h,aluminium,d);
  const pitch=w/panes, border=.045;
  for(let i=0;i<panes;i++) face(k,f,t+i*pitch+border/2,y+border,pitch-border,h-2*border,mat,d+.012);
}
function bank(k:Kit,f:Frame,t:number,end:number,y:number,top:number,piers:number,panes:number,mat:string) {
  const pitch=(end-t)/piers;
  k.boxF(f,t,top,end-t,.56,.024,.19,head);
  for(let i=0;i<piers;i++) {
    const a=t+i*pitch,w=pitch-.36;
    face(k,f,a,y,w,top-y,reveal,.022);
    glazing(k,f,a+.085,y+.08,w-.17,top-y-.15,panes,mat,.043);
    k.boxF(f,a,y-.085,w,.10,.03,.21,sill);
    k.boxF(f,a+w,y-.085,.36,top-y+.085,.036,.19,head);
  }
}
function coping(k:Kit,f:Frame,start:number,end:number,y:number){
  k.boxF(f,start,y-.055,end-start,.13,-.13,.18,sill);
}
function harbord(k:Kit){
  const f=frame(k,[499.77,853.56],[546.27,853.45],[0,-1]);
  const step=531.17-499.77;
  face(k,f,0,.025,step,13.895,brick);
  face(k,f,step,.025,f.len-step,11.395,brick);
  const start=500.98-499.77, end=531.06-499.77;
  bank(k,f,start,end,2.53,5.13,5,5,darkGlass);
  // Brick rather than pale piers between the five openings in the high gym.
  const bay=(end-start)/5;
  for(let i=0;i<5;i++) {
    const t=start+i*bay;
    glazing(k,f,t,11.19,bay-.52,2.04,5,clear,.028);
    k.boxF(f,t,11.115,bay-.52,.075,.034,.195,sill);
  }
  glazing(k,f,535.0-499.77,1.80,10.76,.53,8,darkGlass,.036);
  k.boxF(f,535.0-499.77,2.33,10.76,.25,.030,.15,head);
  coping(k,f,0,step,13.97);
  coping(k,f,step,f.len,11.48);
}
function roof(k:Kit) {
  const lower:V2[]=[[500.8,932],[500.8,927.2],[501.4,927.2],[501.43,914.19],[506.5,914.47],[506.59,912.47],[531.27,912.44],[531.22,872.36],[535.05,872.52],[534.93,859.88],[531.15,859.77],[531.17,853.48],[546.27,853.45],[546.48,900.36],[546.58,900.36],[546.5,912.4],[546.6,934.01],[499.96,934.38],[499.94,932]];
  const upper:V2[]=[[506.66,910.97],[500.83,910.6],[501.43,910.64],[501.5,878.01],[500.9,877.99],[500.9,853.56],[531.17,853.48],[531.15,859.77],[534.93,859.88],[535.05,872.52],[531.22,872.36],[531.27,912.44],[506.59,912.47]];
  const plane=k.edge(0,0,1,0,[0,1]);
  for(const [ring,y] of [[lower,11.485],[upper,13.985]] as [V2[],number][]) {
    const points=ring.map(([x,z])=>k.at(plane,x,y,z));
    k.face(points,'concrete:#77776a',k.at(plane,0,1));
  }
  for(const [a,b,n] of [
    [[531.17,853.48],[531.15,859.77],[1,0]],
    [[531.15,859.77],[534.93,859.88],[0,-1]],
    [[534.93,859.88],[535.05,872.52],[1,0]],
    [[535.05,872.52],[531.22,872.36],[0,1]],
    [[531.22,872.36],[531.27,912.44],[1,0]],
    [[531.27,912.44],[506.59,912.47],[0,1]]
  ] as [V2,V2,V2][]) {
    const f=frame(k,a,b,n,.213);
    coping(k,f,0,f.len,13.97);
    if(n[1] <= 0) {
      face(k,f,0,11.50,f.len,2.43,brick);
      k.boxF(f,0,11.52,f.len,.16,.015,.09,'metal:#66817b');
    }
  }
  for(const [x,z] of [[529.28,901.34],[521.78,896.55],[519.69,878.50],[520.80,863.37]]) {
    k.box({cx:x,cz:z,w:2.10,d:1.72},14.004,14.065,'paint:#939796','paint:#939796');
    k.box({cx:x,cz:z,w:.38,d:.38},14.072,14.27,'metal:#707371','metal:#707371');
  }
}
function extraCharacter(k:Kit,f:Frame,char:string,x:number,y:number,w:number,h:number,d:number,mat:string) {
  const paths:Record<string,number[][]>={K:[[0,0,0,1],[.85,1,0,.46,.85,0]],'3':[[0,1,.82,1,.82,.55,.16,.5,.82,.45,.82,0,0,0]],'2':[[0,1,.78,1,.82,.58,0,.1,0,0,.84,0]],'0':[[.12,0,0,.12,0,.89,.12,1,.73,1,.84,.89,.84,.12,.73,0,.12,0]]};
  for(const path of paths[char])for(let j=0;j+3<path.length;j+=2){
    const a=x+path[j]*w,b=y+path[j+1]*h,c=x+path[j+2]*w,e=y+path[j+3]*h;
    const len=Math.hypot(c-a,e-b),rx=(e-b)*h*.038/len,ry=(a-c)*h*.038/len;
    k.quad(k.at(f,a+rx,b+ry,d),k.at(f,c+rx,e+ry,d),k.at(f,c-rx,e-ry,d),k.at(f,a-rx,b-ry,d),mat,f.n);
  }
}
function address(k:Kit,f:Frame,t:number,y:number,h:number,d:number,mat:string){
  for(const [i,c] of [...'320'].entries())extraCharacter(k,f,c,t+i*h*.72,y,h*.67,h,d,mat);
}
function lobby(k:Kit){
  // Separate frame running south to north. Its outer face is in front of the City wall,
  // allowing visible reveals around the actual two-leaf threshold without sealing the path.
  const f=frame(k,[546.465,897.43],[546.433,890.72],[1,0],.050);
  const total=f.len,left=1.03,right=total-.48;
  face(k,f,0,.028,total,5.16,reveal,.019);
  k.boxF(f,0,.035,left,2.55,.03,.21,stone);
  k.boxF(f,right,.035,total-right,2.55,.03,.21,stone);
  k.boxF(f,left,2.18,right-left,.40,.035,.208,stone);
  const a=897.43-896.35, b=897.43-893.17;
  glazing(k,f,a,.055,b-a,2.104,1,darkGlass,.034);
  // The portrait shows the warm slatted backing below the clear glass and dark upper head.
  face(k,f,a+.035,.11,b-a-.07,1.99,'paint:#323b31',.053);
  for(let j=0;j<23;j++)face(k,f,a+.046+j*.134,.37,.080,.47,'paint:#70573d',.061);
  face(k,f,a+.028,.35,b-a-.056,.068,'paint:#594a38',.066);
  face(k,f,a+.03,.11,b-a-.06,1.99,'clearGlass:#84968b',.068);
  extraCharacter(k,f,'K',a+.14,1.12,.39,.65,.077,silver);
  facadeInscription(k,f,'PE',a+.85,1.12,.65,.077,silver,.41,.072);
  for(const z of [895.07,894.12])face(k,f,897.43-z-.024,.055,.048,2.104,aluminium,.073);
  for(let i=0;i<2;i++){
    const t=b+i*.985;
    face(k,f,t,.041,.973,2.133,aluminium,.082);
    face(k,f,t+.074,.19,.825,1.86,'paint:#353c36',.102);
    face(k,f,t+.080,1.71,.812,.22,'paint:#29322d',.115);
    face(k,f,t+.081,.65,.808,.043,'paint:#4b5048',.114);
    face(k,f,t+.23,1.32,.25,.39,'paint:#bfbdb2',.126);
    face(k,f,t+.077,1.015,.815,.063,silver,.123);
    k.boxF(f,t+(i===0?.796:.12),.935,.041,.256,.129,.174,aluminium);
  }
  k.boxF(f,a,.034,right-a,.041,.08,.28,soffit);
  // Raised transom and the two square light fittings visible above the door surround.
  k.boxF(f,0,2.595,total,.28,.08,.185,aluminium);
  glazing(k,f,.48,2.90,total-.96,2.15,3,'glass:#26312a',.046);
  for(const t of [0,total-.43])k.boxF(f,t,2.89,.43,2.29,.04,.16,head);
  for(const t of [2.31,4.26])k.boxF(f,t,2.25,.26,.22,.218,.354,ink);
  // 2023 close view verifies the building name and municipal address on the sidelight.
  const lettering='paint:#edede1', centre=897.43-894.56;
  facadeInscription(k,f,'CLARA BENSON BUILDING',centre,1.785,.054,.095,lettering,.037);
  address(k,f,centre-.25,1.70,.048,.091,lettering);
  facadeInscription(k,f,'HURON STREET',centre+.075,1.70,.048,.091,lettering,.037);
  const sign=frame(k,[546.43,890.11],[546.426,889.08],[1,0],.145);
  k.boxF(sign,0,.41,1.03,1.34,.015,.092,'paint:#c1c2bc');
  face(k,sign,.013,.61,1.004,.014,ink,.104);
  face(k,sign,.013,1.49,1.004,.014,ink,.104);
  facadeInscription(k,sign,'CLARA BENSON BUILDING',.515,1.105,.049,.11,ink,.042);
  facadeInscription(k,sign,'UNIVERSITY OF TORONTO',.515,1.54,.044,.11,ink,.039);
  address(k,sign,.20,.476,.055,.11,ink);
  facadeInscription(k,sign,'HURON STREET',.65,.478,.055,.11,ink,.044);
}
function huron(k:Kit){
  const f=frame(k,[546.27,853.45],[546.60,934.01],[1,0]);
  const t=(z:number)=>z-853.45;
  face(k,f,0,.025,t(890.72),11.395,brick);
  face(k,f,t(897.43),.025,t(930.32)-t(897.43),11.395,brick);
  face(k,f,t(890.72),5.18,6.71,6.24,brick);
  coping(k,f,0,t(930.32),11.48);
  // The broad curtain occupies the first three bays only. Each pale upright
  // separates a group of narrow lights with a low horizontal rail.
  for(let i=0;i<3;i++){
    const a=i*5.99;
    glazing(k,f,a+.10,5.39,5.77,4.71,6,darkGlass,.031);
    face(k,f,a+.10,5.90,5.77,.085,aluminium,.071);
    k.boxF(f,a+5.82,4.75,.25,5.51,.062,.186,head);
  }
  k.boxF(f,0,10.11,t(929.7),1.23,.023,.14,head);
  // The thin split lights behind the obstruction can be read independently
  // from the full-height curtain. The wall beyond the last visible sash is plain.
  for(const z of [872.1,877.4,883.4,889.0,894.7,900.5,906.0,911.9,917.6,923.4,928.0]) {
    glazing(k,f,t(z),7.94,.91,2.10,2,darkGlass,.035);
  }
  const first=t(873.0),last=t(889.2);
  glazing(k,f,first,5.70,last-first,.62,12,clear,.042);
  k.boxF(f,first,6.33,last-first,.31,.031,.134,head);
  for(const z of [873.0,877.5,883.4,888.6])glazing(k,f,t(z),3.69,.65,1.94,1,darkGlass,.043);
  for(const z of [898.30,899.02,899.74])glazing(k,f,t(z),1.57,.66,.48,1,darkGlass,.039);
  // Portal backing occupies the opening in the brick finish; never draw a full
  // coplanar wall across the glazing.
  lobby(k);
}
function forecourt(k:Kit) {
  const ground=k.edge(0,0,1,0,[0,1]);
  const at=(x:number,y:number,z:number)=>k.at(ground,x,y,z);
  const inside=546.68,outside=553.65,north=887.23,south=897.97;
  // The winter/press oblique distinguishes a continuous paved landing from the grass.
  const paving='paint:#cabfae',joint='paint:#968f83';
  k.box({cx:(inside+outside)/2,cz:(north+south)/2,w:outside-inside,d:south-north},.031,.115,paving,paving);
  for(const x of [548.9,551.18])k.quad(at(x,.119,north),at(x+.018,.119,north),at(x+.018,.119,south),at(x,.119,south),joint);
  for(const z of [889.20,891.30,893.40,895.50])k.quad(at(inside,.122,z),at(outside,.122,z),at(outside,.122,z+.016),at(inside,.122,z+.016),joint);
  function post(x:number,z:number,rad:number,y:number,mat:string) {
    const ring:V2[]=Array.from({length:14},(_,i)=>[x+rad*Math.cos(i*Math.PI/7),z+rad*Math.sin(i*Math.PI/7)]);
    k.prism(ring,.125,y,mat,mat);
  }
  const galvanised='paint:#707471';
  for(const [x,z] of [[552.08,894.40],[549.97,890.75],[549.95,889.28],[552.24,888.61],[550.52,887.95],[552.31,890.49]]){
    post(x,z,.036,.86,galvanised);
    const f=frame(k,[x-.241,z-.098],[x+.241,z+.098],[-.38,.92],0);
    const curve=(radius:number,height:number,depth:number)=>Array.from({length:20},(_,i)=>{
      const angle=i*Math.PI/10;
      return k.at(f,.26+radius*Math.cos(angle),.55+height*Math.sin(angle),depth);
    });
    const outer=curve(.24,.227,.017),inner=curve(.210,.195,.017),back=curve(.24,.227,-.017);
    k.face(outer,galvanised,f.n,[inner]);
    k.face(back,galvanised,f.n.clone().negate(),[curve(.210,.195,-.017)]);
    outer.forEach((v,i)=>{const j=(i+1)%outer.length;k.quad(v,outer[j],back[j],back[i],galvanised);});
  }
  for(const [x,z] of [[553.25,890.97],[553.06,888.94]]) {
    const cast='paint:#c4b393';
    post(x,z,.126,.70,cast);
    const ring=(r:number,y:number)=>Array.from({length:14},(_,i)=>at(x+r*Math.cos(i*Math.PI/7),y,z+r*Math.sin(i*Math.PI/7)));
    for(const y of [.45,.55]) {
      const lo=ring(.128,y),hi=ring(.128,y+.016);
      lo.forEach((v,i)=>{const j=(i+1)%14;k.quad(v,lo[j],hi[j],hi[i],soffit);});
    }
  }
}

function classic(k:Kit){
  const f=frame(k,[500.80,934.373],[546.60,934.01],[0,1]);
  face(k,f,0,.025,33.25,11.395,brick);
  const step=6.06;
  for(let i=0;i<5;i++){
    const t=.19+i*step,w=step-.66;
    glazing(k,f,t+.08,7.95,w,2.42,5,paleGlass,.029);
    k.boxF(f,t,7.856,w+.12,.10,.034,.197,sill);
    k.boxF(f,t+w+.12,7.90,.54,2.48,.032,.191,head);
  }
  k.boxF(f,.19,10.40,30.13,.965,.034,.193,head);
  coping(k,f,0,33.25,11.47);
  // Right edge of the winter frame cuts through this vent, hood and service leaf.
  face(k,f,32.04,3.02,1.21,1.0,'metal:#504e49',.036);
  for(let i=0;i<7;i++)face(k,f,32.04,3.08+i*.125,1.21,.035,'metal:#6a6960',.064);
  k.boxF(f,32.01,2.84,1.24,.12,.023,.32,head);
  k.boxF(f,32.62,2.06,.63,.20,.026,.20,stone);
  face(k,f,32.68,.051,.57,1.985,'paint:#c7c6c0',.041);
}
const model:BuildingModel={
  name:'Clara Benson Building',overlay:true,
  facades:[
    {label:'Harbord two-tier gym and corner slit',a:[499.77,853.56],b:[546.27,853.45],photos:1},
    {label:'Huron curtain, separate lights and fascia',a:[546.27,853.45],b:[546.59,929.70],photos:1},
    {label:'320 Huron lobby and nameplate',a:[546.43,889.08],b:[546.48,900.4],photos:2},
    {label:'Classic Avenue gym and service fragment',a:[500.8,934.373],b:[534.05,934.11],photos:1},
    {label:'Raised gym roof and stepped returns',a:[531.17,853.48],b:[531.27,912.44],photos:1}
  ],
  views:[{"cam": [586.8575, 34.6468, 813.6931], "look": [573.4292, 28.0586, 826.97], "fov": 51.7692, "imageSize": [1050, 626], "label": "Northeast above Harbord and Huron, SimonP 2009", "ref": "map-pipeline/reference/photos/clara-benson-building/simonp-2009.jpg"}, {"cam": [558.2731, 2.3126, 888.0436], "look": [540.0197, -0.7121, 895.6371], "fov": 46.8905, "imageSize": [660, 433], "label": "Huron sidewalk looking southwest at 320, February 2026 publication", "ref": "https://p0.51img.ca/i/6994d71897af5.png"}, {"cam": [546.1736, 1.5116, 953.0741], "look": [529.3016, 2.8112, 942.4136], "fov": 50.4531, "imageSize": [1004, 850], "label": "Classic Avenue looking northwest, swim guide winter frame", "ref": "https://www.gomotionapp.com/canatsc/UserFiles/Image/QuickUpload/utac-info2_023827.pdf#page=3"}, {"cam": [549.2469, 1.2637, 894.8277], "look": [529.2493, 0.9549, 894.8936], "fov": 30.7355, "imageSize": [547, 820], "label": "Huron sidelight detail, Taylor Wilcox 2023", "ref": "https://kpe.utoronto.ca/sites/default/files/2025-06/20231103_taylorwilcox_studentambassadors_1010.jpg"}],
  build(k){harbord(k);huron(k);classic(k);roof(k);forecourt(k);}
};
export default model;
