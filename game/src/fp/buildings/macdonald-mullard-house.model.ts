import { facadeInscription } from '../kit/facadeInscription';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { mowatSteps as stair, mowatLanding } from '../mowatEntry';

const brick='longBrick:#cbb9a8,#c8bcae', ash='rubble:#c2ae96,#bcb0a3', trim='paint:#dbccb5';
const darkTrim='paint:#928677', ivory='paint:#e3dbca', roof='paint:#716d62';
const glass='glass:#303830', blind='paint:#a9a89b', rail='paint:#333333';
function frame(k:Kit,a:V2,b:V2,n:V2,out=.20) {
  const f=k.edge(...a,...b,n);return {...f,o:k.at(f,0,0,out)};
}
function panel(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=0){
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function fascia(k:Kit,f:Frame,y:number,proj:number,dentils=false) {
  const L=f.len;
  k.boxF(f,0,y-.245,L,.098,-.085,proj*.45,darkTrim);
  k.boxF(f,0,y-.143,L,.095,-.090,proj*.75,trim);
  k.boxF(f,0,y-.045,L,.105,-.10,proj,trim);
  if(dentils){
    const count=Math.max(2,Math.round(L/.45));
    for(let i=0;i<count;i++)k.boxF(f,(i+.20)*L/count,y-.352,.105,.105,.042,proj*.72,ivory);
  }
}
function sash(k:Kit,f:Frame,centre:number,y:number,w:number,h:number,arched=true,panes=1){
  const t=centre-w/2;
  k.window(f,t,y,w,h,{shape:arched?'segmental':'rect',surround:trim,sw:arched?.102:.073,proj:.146,glass,frame:ivory,panes:[panes,2],sill:trim});
  panel(k,f,t+.072,y+h*.56,w-.144,h*.31,blind,.065);
  if(panes===2)panel(k,f,centre-.031,y+.08,.062,h-.18,ivory,.111);
  if(arched){
    // Shallow pale hood and raised central key above the flat sliding sash.
    const top=k.outline(t,y,w,h,'segmental').slice(2);
    const a=top.map(([x,b])=>k.at(f,x,b+.041,.178)),b=top.map(([x,b])=>k.at(f,x,b+.186,.178));
    for(let i=1;i<a.length;i++)k.quad(a[i-1],a[i],b[i],b[i-1],trim,f.n);
    k.boxF(f,centre-.102,y+h+.035,.204,.228,.16,.205,ivory);
  }
}
function upper(k:Kit,f:Frame,top:number) {
  panel(k,f,0,9.66,f.len,top-9.66,'paint:#ae9f8b');
  for(const y of [10.17,10.65,11.13,11.61,12.09,12.57])if(y<top-.22)panel(k,f,0,y,f.len,.025,darkTrim,.025);
  fascia(k,f,9.81,.18);
  fascia(k,f,top,.47,true);
}
function shell(k:Kit){
  // The baked 10.33 m extrusion stops within the attic. Modern photographs and the
  // two upper-floor plans place a separate west bar and east high block below the 13.81 m maximum.
  const west:V2[]=[[724.48,1084.11],[740.60,1083.90],[741.02,1097.58],[741,1101.67],[734.28,1101.78],[734.25,1099.40],[723.84,1099.58],[723.69,1091.23],[724.61,1091.21]];
  k.prism(west,10.385,12.94,'paint:#aa9e8e',roof);
  // Elevated projection is visible from both lawn and winter street. The canopy sits below.
  const wing:V2[]=[[724.10,1099.53],[728.52,1099.48],[728.57,1103.22],[724.16,1103.29]];
  k.prism(wing,.034,4.45,brick,roof);
}
function bay(k:Kit,points:V2[],low:number,top:number,winLow:number,winH:number,raised=false){
  const centre:V2=[points.reduce((n,p)=>n+p[0],0)/points.length,points.reduce((n,p)=>n+p[1],0)/points.length];
  k.prismOut(points,low,top,raised?'paint:#b9a991':'paint:#b4a690',roof,centre);
  const up=k.edge(0,0,1,0,[0,1]); k.face(points.map(([x,z])=>k.at(up,x,low,z)),darkTrim,k.at(up,0,-1));
  // Only the three exposed faces have glass. The end strips tie into the original wall.
  for(let i=1;i<=3;i++){
    const a=points[i],b=points[i+1],mid:V2=[(a[0]+b[0])/2-centre[0],(a[1]+b[1])/2-centre[1]];
    const f=frame(k,a,b,mid,.029);
    sash(k,f,f.len/2,winLow,Math.max(.28,f.len-(raised?.26:.38)),winH,!raised);
    fascia(k,f,top,.15);
    if(raised){
      k.boxF(f,0,low+.083,f.len,.11,-.01,.13,trim);
      for(const t of [.23*f.len,.76*f.len])k.boxF(f,t-.065,low-.13,.13,.17,-.18,.04,trim);
    }else{
      const panelBase=low+.22, panelHeight=Math.min(.46,winLow-panelBase-.18);
      panel(k,f,.12,panelBase,f.len-.24,panelHeight,darkTrim,.046);
      panel(k,f,.16,panelBase+.04,f.len-.32,panelHeight-.08,'paint:#bcae97',.064);
      k.boxF(f,0,winLow-.18,f.len,.10,.018,.132,trim);
    }
  }
}
function street(k:Kit) {
  const north=frame(k,[724.48,1084.11],[724.61,1091.21],[-1,0]);
  const south=frame(k,[723.69,1091.23],[723.84,1099.58],[-1,0]);
  const turn=frame(k,[724.61,1091.21],[723.69,1091.23],[0,-1]);
  for(const f of [north,turn,south]){
    panel(k,f,0,.03,f.len,.95,ash);panel(k,f,0,.98,f.len,8.664,brick);
    for(const [y,h] of [[1.05,.102],[5.66,.098],[5.83,.075]])k.boxF(f,0,y,f.len,h,.012,.085,trim);
    upper(k,f,12.94);
  }
  for(const t of [1.98,5.50]){
    sash(k,north,t,1.56,1.17,2.72);sash(k,north,t,6.02,1.12,2.18);
    sash(k,north,t+.05,10.30,1.49,1.15,false,2);
  }
  for(const t of [3.46,4.95])sash(k,south,t,6.37,.91,1.97);
  sash(k,south,4.38,10.43,1.65,1.24,false,2);
  const frontBay:V2[]=[[723.76,1092.71],[723.12,1092.88],[722.16,1094.04],[722.20,1095.96],[723.13,1097.07],[723.79,1097.20]];
  bay(k,frontBay,.08,5.96,1.40,3.22);
  const low=frame(k,[724.10,1099.53],[724.16,1103.29],[-1,0],.047);
  panel(k,low,0,.037,low.len,1.35,ash);
  k.boxF(low,0,1.53,low.len,.102,.03,.123,trim);
  sash(k,low,1.64,1.80,1.10,1.79);fascia(k,low,4.45,.20);
  const shoulder=frame(k,[724.48,1084.11],[731.56,1084.09],[0,-1]);
  upper(k,shoulder,12.94);
  // The northwest archival view only supports the attic boards and cornice here.
  for(const [a,b,n] of [
    [[723.84,1099.58],[734.25,1099.40],[0,1]],
    [[734.25,1099.40],[734.28,1101.78],[-1,0]],
    [[734.28,1101.78],[741.00,1101.67],[0,1]]
  ] as [V2,V2,V2][]) {
    const f=frame(k,a,b,n);upper(k,f,12.94);
    if(f.len>4)sash(k,f,f.len*.52,10.37,1.67,1.34,false,2);
  }
  // The winter view preserves the south stack. The two northern stacks come
  // from Hammond's 1926 view; current caps and their exact setbacks are provisional.
  for(const [x,z,base] of [[725.83,1084.09,12.79],[731.95,1082.84,10.375],[725.05,1099.46,12.80]]){
    k.box({cx:x,cz:z,w:.72,d:.63},base,13.58,brick,brick);
    k.box({cx:x,cz:z,w:.85,d:.75},13.59,13.76,trim,trim);
  }
}
function canopy(k:Kit,f:Frame,c:number){
  const rad=.91,rise=.73,spring=4.25;
  for(let i=0;i<20;i++){
    const a=Math.PI*i/20,b=Math.PI*(i+1)/20;
    const point=(ang:number,r:number,rh:number,d:number)=>k.at(f,c+Math.cos(ang)*r,spring+Math.sin(ang)*rh,d);
    const p=point(a,rad,rise,1.17),q=point(b,rad,rise,1.17),r=point(a,rad+.13,rise+.16,1.17),s=point(b,rad+.13,rise+.16,1.17);
    k.quad(p,q,s,r,ivory,f.n);
    k.quad(p,q,point(b,rad,rise,.14),point(a,rad,rise,.14),darkTrim);
    k.quad(r,s,point(b,rad+.13,rise+.16,.10),point(a,rad+.13,rise+.16,.10),trim);
  }
  for(const t of [c-rad-.10,c+rad-.04]){
    k.boxF(f,t,3.96,.16,.28,.10,.97,trim);
    k.boxF(f,t-.048,4.21,.256,.10,.11,1.18,ivory);
  }
}
function openRail(k:Kit,a:V2,b:V2,ya:number,yb:number) {
  const f=k.edge(...a,...b);const n=Math.max(1,Math.round(f.len/.29));
  for(let i=0;i<=n;i++){
    const t=f.len*i/n,base=ya+(yb-ya)*i/n;
    k.boxF(f,t-.018,base,.036,.83,-.017,.017,rail);
  }
  for(const h of [.30,.84]){
    const p=(t:number,y:number,d:number)=>k.at(f,t,y+h,d);
    k.quad(p(0,ya,-.024),p(f.len,yb,-.024),p(f.len,yb+.045,-.024),p(0,ya+.045,-.024),rail);
    k.quad(p(0,ya+.045,-.024),p(f.len,yb+.045,-.024),p(f.len,yb+.045,.024),p(0,ya+.045,.024),rail);
  }
}
function southEntry(k:Kit){
  const a=frame(k,[723.84,1099.58],[730.65,1099.47],[0,1]);
  panel(k,a,0,4.46,a.len,5.17,brick);
  for(const t of [2.45,5.25])sash(k,a,t,5.97,1.12,2.29);
  const low=frame(k,[724.16,1103.29],[728.57,1103.22],[0,1],.05);
  panel(k,low,0,.039,low.len,1.28,'rubble:#ab9e8c,#b9b1a1');
  k.boxF(low,0,1.86,low.len,.095,.034,.199,trim);
  sash(k,low,2.54,2.05,1.05,1.95);fascia(k,low,4.45,.19);
  const end=frame(k,[728.57,1103.22],[728.52,1099.48],[1,0],.05);
  panel(k,end,0,.039,end.len,1.28,ash);fascia(k,end,4.45,.17);
  const west=frame(k,[730.65,1099.47],[730.69,1101.71],[-1,0]);
  panel(k,west,0,.04,west.len,9.90,brick);fascia(k,west,9.99,.22);
  const f=frame(k,[730.69,1101.71],[741.00,1101.67],[0,1]);
  panel(k,f,0,.025,f.len,1.30,ash);panel(k,f,0,1.325,f.len,8.71,brick);
  fascia(k,f,4.65,.182);
  fascia(k,{...f,len:3.58},10.02,.22);
  const c=2.09,doorWidth=1.04;
  k.boxF(f,c-doorWidth/2-.15,1.35,.15,2.29,.026,.248,trim);
  k.boxF(f,c+doorWidth/2,1.35,.15,2.29,.026,.248,trim);
  k.boxF(f,c-doorWidth/2-.17,3.64,doorWidth+.34,.17,.023,.239,trim);
  panel(k,f,c-doorWidth/2,1.35,doorWidth,2.28,'paint:#44423b',.048);
  panel(k,f,c-doorWidth/2+.10,1.54,doorWidth-.20,1.68,'paint:#262c29',.071);
  panel(k,f,c-.19,2.67,.24,.31,'paint:#b79c49',.084);
  k.boxF(f,c+.30,2.20,.035,.28,.078,.146,'metal:#ada58c');
  // The rectangular transom sits in shadow behind the barrel and its two spring blocks.
  k.boxF(f,c-.88,3.82,1.76,.41,.052,.217,trim);
  panel(k,f,c-.57,3.86,1.14,.32,'paint:#55514b',.23);
  for(const side of [-1,1]){
    const jamb=c+side*.82;
    k.boxF(f,jamb-.09,3.55,.18,.40,.26,.67,trim);
    k.boxF(f,jamb-.12,3.91,.24,.28,.22,.93,ivory);
  }
  canopy(k,f,c);
  // Recessed carved stone shoulders spring from either side of the door.
  for(const offset of [-.73,.73]){
    const t=c+offset;
    k.boxF(f,t-.094,1.39,.188,2.32,.14,.32,trim);
    for(let j=0;j<4;j++)k.boxF(f,t-.12,1.61+j*.48,.24,.14,.32,.389,ivory);
    k.boxF(f,t-.164,3.72,.328,.22,.14,.42,trim);
  }
  bay(k,[[730.90,1101.73],[730.90,1102.10],[731.36,1102.55],[732.70,1102.53],[733.17,1102.06],[733.17,1101.70]],5.65,8.96,6.08,2.27,true);
  bay(k,[[730.69,1099.56],[730.32,1099.56],[729.89,1100.02],[729.90,1101.00],[730.34,1101.44],[730.70,1101.45]],5.65,8.96,6.08,2.27,true);
  for(const t of [5.77,7.24])sash(k,f,t,5.95,.96,2.22);
  const eastBay:V2[]=[[735.72,1101.72],[735.74,1102.07],[736.54,1102.80],[738.07,1102.77],[738.82,1101.98],[738.84,1101.71]];
  bay(k,eastBay,1.36,5.39,1.97,2.67);
  // The visible low roof rises from the last canted bay. The far roof beyond
  // the tree cannot be assigned to the rear addition.
  const ground=k.edge(0,0,1,0,[0,1]);
  const apex=k.at(ground,737.29,6.23,1101.83);
  for(let i=0;i<eastBay.length-1;i++){
    const [x,z]=eastBay[i],[u,v]=eastBay[i+1];
    k.face([k.at(ground,x,5.46,z),k.at(ground,u,5.46,v),apex],roof);
  }
  const garden=frame(k,[735.74,1102.91],[739.65,1102.87],[0,1],0);
  k.boxF(garden,0,.06,garden.len,1.25,-.15,.04,'paint:#a99b85');
  k.boxF(garden,0,1.32,garden.len,.067,-.17,.063,trim);
  openRail(k,[735.76,1102.88],[739.62,1102.84],1.39,1.39);
  for(let i=0;i<stair.count;i++){
    const x=stair.x+i*stair.run,h=stair.base+(i+1)*stair.rise;
    k.box({cx:x+stair.run/2,cz:(stair.north+stair.south)/2,w:stair.run-.003,d:stair.south-stair.north},.026,h,'paint:#cfbfab','paint:#ded4c4');
  }
  k.prism(mowatLanding,.031,stair.top,'paint:#b4a48e',trim);
  openRail(k,[stair.x+.03,stair.south-.032],[stair.x+stair.run*stair.count-.03,stair.south-.032],.17,stair.top);
  openRail(k,[stair.x+.04,stair.north+.035],[stair.x+stair.run*stair.count-.02,stair.north+.035],.17,stair.top);
  openRail(k,[731.07,1104.59],[734.0,1104.59],stair.top,stair.top);
  openRail(k,[734.04,1104.56],[735.70,1102.91],stair.top,stair.top);
}
function corners(k:Kit){
  // The separate overlay planes meet outboard of the baked wall offset.
  // Close the short diagonal sightlines between them with the photographed corner strips.
  for(const [x,z,top] of [[723.84,1099.58,12.63],[723.69,1091.23,12.63],
      [724.48,1084.11,12.63],[730.69,1101.71,9.78],[741.00,1101.67,12.63]]) {
    const rect={cx:x,cz:z,w:.445,d:.448};
    k.box(rect,.032,.962,ash);
    k.box(rect,.966,Math.min(9.65,top),brick);
    k.box(rect,9.652,top,'paint:#b3a48f');
  }
}
function studentServicesSign(k:Kit){
  // Two street views triangulate the front board within 0.23 m in three dimensions.
  const f=frame(k,[713.05,1100.36],[713.05,1101.46],[-1,0],0);
  const board='paint:#c9cbc6',type='paint:#39424b',post='paint:#53575a';
  for(const t of [-.045,1.1])k.boxF(f,t,.044,.043,1.90,-.056,.008,post);
  k.boxF(f,0,.44,1.1,1.38,-.057,.029,board);
  for(const y of [.647,1.556])k.boxF(f,0,y,1.1,.026,.032,.05,post);
  // The kit supplies the shared capital shapes. Add the three glyphs needed
  // for this address and the words UNIVERSITY and SERVICES.
  const extra:Record<string,V2[]>={
    V:[[0,1],[.4,0],[.8,1]],
    '6':[[.72,1],[.32,.96],[.04,.62],[.04,.17],[.20,0],[.65,0],[.80,.17],[.80,.44],[.64,.56],[.24,.56],[.04,.40]],
    '3':[[.04,.88],[.24,1],[.61,1],[.78,.86],[.78,.64],[.54,.50],[.29,.50],[.57,.49],[.80,.35],[.80,.15],[.62,0],[.23,0],[.035,.12]]
  };
  function line(text:string,centre:number,y:number,height:number,pitch:number) {
    facadeInscription(k,f,text,centre,y,height,.056,type,pitch);
    const start=centre-(text.length-.18)*pitch/2;
    for(const [i,char] of [...text].entries()){
      const points=extra[char];if(!points)continue;
      for(let j=1;j<points.length;j++){
        const [a,b]=points[j-1],[c,d]=points[j];
        const x=start+i*pitch+a*pitch,v=y+b*height,dx=(c-a)*pitch,dy=(d-b)*height;
        const half=height*.033/Math.hypot(dx,dy),rx=dy*half,ry=-dx*half;
        k.quad(k.at(f,x+rx,v+ry,.056),k.at(f,x+dx+rx,v+dy+ry,.056),k.at(f,x+dx-rx,v+dy-ry,.056),k.at(f,x-rx,v-ry,.056),type,f.n);
      }
    }
  }
  line('UNIVERSITY OF TORONTO',.55,1.66,.044,.044);
  line('SCHOOL OF',.55,1.21,.077,.056);
  line('GRADUATE STUDIES',.55,1.093,.060,.056);
  line('STUDENT SERVICES',.55,.89,.060,.052);
  line('63 ST GEORGE STREET',.55,.518,.055,.048);
}

const model:BuildingModel={
  name:'Macdonald-Mullard House',overlay:true,
  facades:[
    {label:"St George paired sash and canted bay",a:[724.48, 1084.11],b:[724.61, 1091.21],photos:1},
    {label:"St George projecting upper pair",a:[723.69, 1091.23],b:[723.84, 1099.58],photos:1},
    {label:"West bay north chamfer",a:[723.12, 1092.88],b:[722.16, 1094.04],photos:1},
    {label:"West bay centre light and apron",a:[722.16, 1094.04],b:[722.2, 1095.96],photos:1},
    {label:"West bay south chamfer",a:[722.2, 1095.96],b:[723.13, 1097.07],photos:1},
    {label:"Garden room west sash",a:[724.1, 1099.53],b:[724.16, 1103.29],photos:1},
    {label:"Garden room south sash and sill",a:[725.68, 1103.27],b:[728.57, 1103.22],photos:1},
    {label:"Upper south sash west of entrance",a:[727.25, 1099.525],b:[730.65, 1099.47],photos:1},
    {label:"West oriel outer cheek",a:[729.89, 1100.02],b:[729.9, 1101.0],photos:1},
    {label:"West oriel southern chamfer",a:[729.9, 1101.0],b:[730.34, 1101.44],photos:1},
    {label:"South oriel western chamfer",a:[730.9, 1102.1],b:[731.36, 1102.55],photos:1},
    {label:"South oriel front sash",a:[731.36, 1102.55],b:[732.7, 1102.53],photos:1},
    {label:"South entrance barrel canopy and door",a:[731.72, 1101.706],b:[733.85, 1101.698],photos:1},
    {label:"East wing upper sash",a:[734.28, 1101.78],b:[740.25, 1101.68],photos:1},
    {label:"Lower south bay western chamfer",a:[735.74, 1102.07],b:[736.54, 1102.8],photos:1},
    {label:"Lower south bay front sash",a:[736.54, 1102.8],b:[738.07, 1102.77],photos:1},
    {label:"North cornice above the passage",a:[724.48, 1084.11],b:[731.56, 1084.09],photos:1},
    {label:"St George recessed setback cheek",a:[724.61, 1091.21],b:[723.69, 1091.23],photos:1},
    {label:"South stair tread run",a:[728.57, 1104.62],b:[731.05, 1104.62],photos:1},
    {label:"Retained garden face east of landing",a:[735.74, 1102.91],b:[739.65, 1102.87],photos:1}
  ],
  views:[{"cam": [710.6659, 1.7449, 1098.9807], "look": [730.5442, 3.8128, 1099.7399], "fov": 98.5109, "imageSize": [600, 400], "label": "St George west facade, University of Toronto 2015", "ref": "https://www.utoronto.ca/sites/default/files/picpath/2015-12-09-sgs-renovations-exterior.jpg"}, {"cam": [697.4326, 1.6707, 1115.1147], "look": [713.8827, 2.8344, 1103.7992], "fov": 50.3759, "imageSize": [640, 480], "label": "St George winter southwest oblique, Alan L Brown", "ref": "https://torontoplaques.ca/Graphics/Macdonald-Mowat_House.jpg"}, {"cam": [720.1915, 1.6776, 1109.6602], "look": [733.9189, 6.7054, 1096.0117], "fov": 67.0018, "imageSize": [650, 488], "label": "Knox-facing stair and oriels, Andrew Ruppenstein 2010", "ref": "https://www.hmdb.org/Photos1/132/Photo132554.jpg?11252005"}, {"cam": [697.5913, 1.727, 1077.1084], "look": [715.5788, 2.6867, 1085.7991], "fov": 42.7201, "imageSize": [695, 860], "label": "Front and north return, M O Hammond 1926", "ref": "map-pipeline/reference/photos/macdonald-mullard-house/hammond-1926-nw.jpg"}, {"cam": [698.5296, 1.5223, 1110.2748], "look": [716.47, 1.8425, 1101.4407], "fov": 44.9254, "imageSize": [960, 1200], "label": "Front and south projection, M O Hammond 1926", "ref": "map-pipeline/reference/photos/macdonald-mullard-house/hammond-1926-sw.jpg"}],
  build(k){shell(k);street(k);southEntry(k);corners(k);studentServicesSign(k);}
};
export default model;
