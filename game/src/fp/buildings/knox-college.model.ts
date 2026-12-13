import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const rubble = 'rubble:#827972,#baaf9f';
const trim = 'ashlar:#d6c8b1', weathered = 'ashlar:#beb29f';
const glass = 'paint:#74787e', oak = 'paint:#51352b';
const folder = 'map-pipeline/reference/photos/knox-college/';
const east: V2 = [781.31, 1142.51], north: V2 = [781.15, 1133.72];
const westA: V2 = [720.15,1132.94], westB: V2 = [720.37,1144.34];

function rect(x:number,y:number,w:number,h:number):V2[] {
  return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
}
// Open-backed mouldings meet the supporting wall. Tapered heads use two
// circular arcs with a shared apex; the rise varies between door and window.
function lancet(x:number,y:number,w:number,h:number,rise:number):V2[] {
  const half=w/2;
  const pts:V2[]=[[x,y],[x+w,y]];
  for(let i=0;i<=20;i++){
    const t=i/20, dx=half*(1-Math.abs(1-2*t));
    pts.push([x+w*(1-t),y+h-rise+rise*Math.sqrt(dx*(2*w-dx))/(Math.sqrt(3)*half)]);
  }
  return pts;
}
function face(k:Kit,f:Frame,p:V2[],depth:number,material:string,holes:V2[][]=[]) {
  const points=(ring:V2[])=>ring.map(([x,y])=>k.at(f,x,y,depth));
  k.face(points(p),material,f.n,holes.map(points));
}
function relief(k:Kit,f:Frame,p:V2[],back:number,front:number,material:string,holes:V2[][]=[]) {
  face(k,f,p,front,material,holes);
  for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length];
    k.quad(k.at(f,...a,front),k.at(f,...a,back),k.at(f,...b,back),k.at(f,...b,front),material);
  }
}
function mould(k:Kit,f:Frame,outer:V2[],inner:V2[],z1:number,z2:number,material:string) {
  for(let i=0;i<outer.length;i++){
    const j=(i+1)%outer.length;
    k.quad(k.at(f,...outer[i],z1),k.at(f,...outer[j],z1),
      k.at(f,...inner[j],z2),k.at(f,...inner[i],z2),material,f.n);
  }
}
function glazing(k:Kit,f:Frame,x:number,y:number,w:number,h:number,rise:number,z:number) {
  face(k,f,lancet(x,y,w,h,rise),z,glass);
  for(let yy=y+.23;yy<y+h-rise;yy+=.23)
    face(k,f,rect(x,yy,w,.014),z+.013,'paint:#4c5054');
  face(k,f,rect(x+w*.5-.008,y,.016,h-.1),z+.016,'paint:#4c5054');
}
function traceried(k:Kit,f:Frame,c:number,y:number,w:number,h:number,n:number,z:number) {
  const outer=lancet(c-w/2,y,w,h,w*.46);
  const inner=lancet(c-w/2+.14,y+.09,w-.28,h-.24,w*.43);
  mould(k,f,outer,inner,z+.19,z+.05,trim);
  const lights:V2[][]=[];
  const pitch=(w-.36)/n;
  for(let i=0;i<n;i++){
    const offset=Math.abs((i+.5)/n-.5)*2;
    const top=h-.27-w*.36*offset**1.7;
    const x=c-w/2+.18+i*pitch+.037;
    lights.push(lancet(x,y+.12,pitch-.074,top-.12,.20));
    glazing(k,f,x,y+.12,pitch-.074,top-.12,.20,z+.065);
  }
  face(k,f,inner,z+.04,weathered,lights);
  return outer;
}
function shield(k:Kit,f:Frame,c:number,y:number,w:number,z:number){
  const h=w*1.18;
  relief(k,f,[[c-w/2,y+h],[c+w/2,y+h],[c+w*.43,y+h*.35],[c,y],[c-w*.43,y+h*.35]],z,z+.048,trim);
}
function entrance(k:Kit) {
  const f=k.edge(east[0]+.48,east[1],north[0]+.48,north[1],[1,0]);
  // Frontal controls on the 960 px Sokolov preview. Heights are estimates.
  // The width spans the two outer piers; the stair foot is the local datum.
  const m=f.len/934, tx=(u:number)=>(u-13)*m, ty=(v:number)=>(1151-v)*m;
  const plate=(u:number,v:number,width:number,height:number,d0:number,d1:number,mat:string)=>
    relief(k,f,rect(tx(u),ty(v+height),width*m,height*m),d0,d1,mat);
  const arch=(u:number,v:number,width:number,height:number,rise:number)=>
    lancet(tx(u),ty(v+height),width*m,height*m,rise*m);
  const g=(u:number,v:number,width:number,height:number,rise:number)=>{

    glazing(k,f,tx(u),ty(v+height),width*m,height*m,rise*m,.12);
  };

  relief(k,f,rect(0,ty(1147),f.len,928*m),-1.22,0,rubble,[arch(263,393,433,613,207)]);
  for(const u of [14,714]){
    plate(u,135,220,868,.005,.25,rubble);
    plate(u+47,141,125,241,.255,.29,weathered);
    plate(u-2,895,223,45,.256,.40,trim);
    for(const x of [u+1,u+146]){
      relief(k,f,[[tx(x),ty(891)],[tx(x+69),ty(891)],[tx(x+69),ty(136)],
        [tx(x+35),ty(91)],[tx(x),ty(136)]],.26,.43,rubble);
    }
  }
  const outer=arch(263,393,433,613,207),lip=arch(274,405,411,600,198);
  const middle=arch(286,418,387,584,185),inner=arch(305,447,349,552,160);
  mould(k,f,outer,lip,.24,.31,trim);
  mould(k,f,lip,middle,.31,.20,weathered);
  mould(k,f,middle,inner,.20,.09,trim);
  for(const [u,v,w] of [[329,567,27],[391,572,53],[453,548,52],[519,572,53],[600,567,27]]){
    g(u,v,w,693-v,16);
  }
  for(const [u,v,w] of [[391,519,19],[419,503,19],[452,487,21],[485,487,21],[520,503,19],[548,519,19]]){
    g(u,v,w,39,10);
  }
  const web=(p:V2[])=>p.map(([x,y])=>k.at(f,x,y,.08));
  k.face(web(inner),weathered,f.n);
  plate(304,699,350,47,.12,.28,trim);
  const doorway=arch(394,769,172,228,40);
  mould(k,f,arch(377,748,206,258,48),doorway,.266,.11,trim);
  face(k,f,doorway,.12,oak);
  for(let i=0;i<8;i++){
    const x=401+i*20,top=788+Math.abs(i-3.5)*5;
    face(k,f,arch(x,top,17,980-top,11),.135,'paint:#644339');
  }
  for(const x of [308,609]){
    plate(x,692,43,317,.10,.32,trim);
    relief(k,f,[[tx(x-4),ty(693)],[tx(x+47),ty(693)],[tx(x+21),ty(650)]],.13,.35,weathered);
  }
  for(const x of [357,591])plate(x,705,14,293,.09,.367,weathered);
  for(const u of [339,407,476,541,615]){
    const t=tx(u);
    mould(k,f,lancet(t-.235,ty(690),.47,1.32,.16),lancet(t-.211,ty(687),.422,1.24,.14),.168,.13,weathered);
  }
  plate(341,99,276,63,-.12,.16,trim);
  plate(335,97,288,16,-.12,.25,weathered);
  for(const x of [15,161,715,861]){
    plate(x,56,68,83,.268,.46,rubble);
    relief(k,f,[[tx(x),ty(57)],[tx(x+68),ty(57)],[tx(x+34),ty(12)]],.13,.47,rubble);
  }
  plate(341,165,276,153,-.12,.13,trim);
  plate(359,188,242,118,.14,.17,'paint:#bcae97');
  for(const x of [368,582])plate(x,200,8,92,.172,.208,trim);
  for(const v of [192,293])plate(365,v,229,7,.174,.221,trim);
  for(const x of [410,480,550])shield(k,f,tx(x),ty(278),.34,.18);
  plate(248,346,461,22,.008,.18,trim);
  for(const x of [260,365,466,577,683])shield(k,f,tx(x),ty(379),.14,.185);

  // Sokolov: shield with central open book, two roundels, labels and lantern brackets.
  const bronze='paint:#473933';
  for(const u of [123,823]){
    for(const v of [192,241])for(let j=0;j<4;j++){
      const a=j*Math.PI/2;
      shield(k,f,tx(u+12*Math.cos(a)),ty(v+7+12*Math.sin(a)),.139,.299);
    }
  }
  for(const u of [460,481])plate(u,224,19,34,.235,.268,trim);
  for(const u of [365,577]){
    plate(u-10,347,20,27,.19,.24,weathered);
    for(const t of [-5,5])plate(u+t-2,353,4,3,.241,.254,bronze);
    plate(u-2,355,4,8,.242,.275,trim);
  }
  for(const u of [331,635]){
    plate(u-7,793,14,35,.324,.47,bronze);
    plate(u-5,799,10,16,.47,.478,trim);
    plate(u-11,790,22,6,.32,.49,bronze);
    plate(u-15,937,30,13,.321,.42,weathered);
  }
  for(const u of [402,493])plate(u,883,72,9,.137,.165,bronze);
  for(let j=0;j<26;j++)plate(308+j*13,688,5,13,.22,.299,weathered);
  // Small incised capitals in the lintel.
  const stencil:Record<string,string>={
    K:'101101110101101',N:'1000111001101011001110001',O:'111101101101111',X:'101101010101101',
    C:'111100100100111',L:'100100100100111',E:'111100110100111',G:'111100101101111'};
  let letter=385;
  for(const ch of 'KNOX COLLEGE'){
    if(ch===' '){letter+=7;continue;}
    const bits=stencil[ch],w=bits.length/5;
    for(let j=0;j<bits.length;j++)if(bits[j]==='1')
      face(k,f,rect(tx(letter+j%w*3.5),ty(718+Math.floor(j/w)*3.2),3.5*m,3.2*m),.287,bronze);
    letter+=w*3.5+5;
  }
  const threshold=ty(1010), run=2.22;
  for(let i=0;i<7;i++){
    const y=threshold*(i+1)/7, d=run*(7-i)/7+.08, back=d-run/7;
    const p=(x:number,h:number,z:number)=>k.at(f,x,h,z);
    k.quad(p(.09,y,d),p(f.len-.09,y,d),p(f.len-.09,y,back),p(.09,y,back),trim);
    face(k,f,rect(.09,y-threshold/7,f.len-.18,threshold/7),d,weathered);
  }
  for(const x of [.09,f.len-.30]){
    const p=(t:number,y:number,d:number)=>k.at(f,t,y,d);
    const profile=[[2.33,.14],[2.33,.36],[.36,threshold+.28],[.12,threshold+.28],[.12,.11]];
    for(const t of [x,x+.21]) k.face(profile.map(([d,y])=>p(t,y,d)),weathered);
    k.quad(p(x,.36,2.33),p(x+.21,.36,2.33),p(x+.21,threshold+.28,.36),p(x,threshold+.28,.36),trim);
  }
  // Sloping iron centre rail seen in both entrance photographs.
  const c=f.len/2;
  for(const d of [.25,1.10,2.12]){
    const y=threshold*(1-d/2.5);
    k.boxF(f,c-.022,y,.044,.90,d,d+.044,'iron');
  }
  for(const t of [c-.024,c+.024]){
    k.face([[.20,threshold+.86],[2.20,1.10],[2.20,1.05],[.20,threshold+.81]]
      .map(([d,y])=>k.at(f,t,y,d)),'iron');
  }
  for(const [a,b] of [[[779.85,1146.56],[779.77,1142.54]],[[780.1,1133.73],[780.57,1128.28]]]){
    const flank=k.edge(a[0]+.48,a[1],b[0]+.48,b[1],[1,0]);
    const w=Math.min(flank.len-.32,3.94);
    const opening=traceried(k,flank,flank.len/2,1.57,w,5.38,4,.04);
    relief(k,flank,rect(0,.08,flank.len,8.63),-.43,0,rubble,[opening]);
    relief(k,flank,rect(.015,7.45,flank.len-.03,.11),.005,.16,trim);
  }

  // Hernández sees the north end of the chapel above the vestibule on the
  // left. Only its visible upper face and stone coping have a source.
  // Close the short vestibule splays into the stone piers.
  for(const [x,z,a,h] of [[780.42,1128.28,783.43,13.39],[779.94,1146.66,781.86,10.38],
    [780.21,1142.51,781.88,10.43],[780.43,1133.71,781.78,10.42]]){
    const f=k.edge(x,z,a,z,[0,z>1138?1:-1]);
    k.boxF(f,-.14,.004,f.len+.26,h,-.28,.22,knoxStone);
    face(k,f,rect(-.14,.004,f.len+.26,h),-.28,knoxStone);
  }
  for(const [x,z,u,v] of [[780.25,1142.54,781.79,1142.51],[780.58,1133.73,781.63,1133.72],
    [780.33,1146.56,781.91,1146.53],[781.91,1146.53,781.96,1148.47],[780.57,1128.29,781.05,1128.28]]){
    const j=k.edge(x,z,u,v);
    k.boxF(j,-.05,.012,j.len+.1,8.7,-.18,.12,rubble);
  }
  const end=k.edge(781.82,1148.03,769.4,1148.21,[0,-1]);
  // The City lintel is taller than the old vestibule overlay.
  const head=k.edge(781.76,1142.52,781.62,1133.69,[1,0]);
  k.boxF(head,-.04,8.61,head.len+.08,1.79,-.73,-.06,rubble);
  for(const [x,z,a,v] of [[780.34,1146.63,780.27,1142.41],[780.55,1133.8,781.08,1128.15]]){
    const h=k.edge(x,z,a,v,[1,0]);
    k.boxF(h,-.05,8.56,h.len+.10,1.87,-.76,.018,rubble);
    k.boxF(h,-.07,10.29,h.len+.14,.16,-.11,.19,weathered);
  }
  for(const [x,z,w,h] of [[781.57,1147.45,1.09,10.49],[782.23,1148.66,1.74,14.69],
    [783.11,1149.21,1.44,14.63],[782.41,1151.92,1.35,14.64],[782.75,1127.92,1.64,13.54],
    [782.58,1124.81,1.54,13.28]]){
    k.box({cx:x,cz:z,w,d:1.24},.012,h,knoxStone,weathered);
  }
  const w=end.len, mid=w/2, eave=14.65, ridge=18.65;
  k.boxF(end,.03,8.69,w-.06,.52,-.53,.018,rubble);
  const upperLight=traceried(k,end,mid,9.38,4.86,6.12,5,.025);
  relief(k,end,[[0,9.20],[w,9.20],[w,eave],[mid,ridge],[0,eave]],-.46,0,rubble,[upperLight]);
  relief(k,end,[[.12,eave-.03],[mid,ridge-.12],[w-.12,eave-.03],
    [w-.12,eave-.29],[mid,ridge-.40],[.12,eave-.29]],.006,.11,trim);
  for(const x of [.10,w-1.0]){
    relief(k,end,[[x,9.30],[x+.88,9.30],[x+.88,15.36],[x+.45,15.68],[x,15.36]],
      .01,.29,rubble);
  }
}
function tower(k:Kit) {
  const f=k.edge(719.68,1132.94,719.90,1144.34,[-1,0]), c=f.len/2;
  relief(k,f,rect(0,.06,f.len,20.25),-.39,0,rubble);
  const s=k.edge(720.37,1144.77,733.01,1144.90,[0,1]);
  relief(k,s,rect(.04,14.55,s.len-.08,5.74),-.40,0,rubble);
  for(const g of [f,s]){
    for(const x of [.12,g.len-2.0]){
      relief(k,g,rect(x,g===f?.17:14.59,1.83,g===f?21.02:6.60),.014,.35,rubble);
      for(const dx of [.24,1.0])relief(k,g,lancet(x+dx,16.56,.53,3.54,.33),.36,.45,weathered);
    }
    for(const x of [2.12,g.len*.5+.35])relief(k,g,rect(x,20.33,g.len*.5-2.62,.75),-.31,.07,rubble);
    k.window(g,g.len/2-.82,14.95,1.64,1.76,{surround:trim,panes:[2,1],frame:trim,z:.016});
  }
  // Three facets turn the projecting oriel back into the tower.
  const profile:V2[]=[[c-2,.09],[c-1.54,.91],[c+1.54,.91],[c+2,.09]];
  for(let i=0;i<3;i++){
    const a=k.at(f,profile[i][0],0,profile[i][1]);
    const b=k.at(f,profile[i+1][0],0,profile[i+1][1]);
    const bay=k.edge(a.x,a.z,b.x,b.z,[-1,0]);
    face(k,bay,rect(0,7.65,bay.len,6.72),0,weathered);
    k.window(bay,.11,9.54,bay.len-.22,2.59,{surround:trim,frame:trim,panes:[i===1?3:1,1],sw:.06,z:.03});
  }
  shield(k,f,c,8.02,.59,.92);
}
const knoxStone = 'rubble:#827972,#b2aa9e';
const belfry = {cx:777.29,cz:1169.27,w:10.35,d:8.14};
const belfryWest = belfry.cx-belfry.w/2, belfryNorth = belfry.cz-belfry.d/2;
type Wall = {label:string; a:V2; b:V2; out:V2; photos:number};
const chapelEast:Wall={label:'Circle chapel, three lancets',a:[781.94,1152.12],b:[782.19,1165.15],out:[1,0],photos:2};
const chapelWest:Wall={label:'Chapel upper court lancets',a:[769.40,1148.65],b:[769.28,1165.96],out:[-1,0],photos:2};
const cavenEast:Wall={label:'Caven reading room, five Circle bays',a:[781.57,1100.47],b:[782.03,1124.48],out:[1,0],photos:3};
const stackNorth:Wall={label:'Book stack, northern central bay',a:[759.74,1096.13],b:[770.60,1095.95],out:[0,-1],photos:1};
const academicCourt:Wall={label:'South court, west-facing academic wing',a:[763.45,1140.65],b:[763.66,1165.75],out:[-1,0],photos:3};
const courtCloister:Wall={label:'Connecting cloister, south arcade',a:[736.26,1140.83],b:[763.45,1140.65],out:[0,1],photos:3};
const northCloister:Wall={label:'Connecting cloister, north arcade',a:[736.06,1136.73],b:[762.90,1136.27],out:[0,-1],photos:2};
const newWalls:Wall[]=[chapelEast,chapelWest,cavenEast,stackNorth,academicCourt,courtCloister,northCloister,
  {label:'St George residence north flank',a:[721.17,1115.04],b:[721.51,1132.91],out:[-1,0],photos:2},
  {label:'St George residence south near flank',a:[720.37,1144.34],b:[720.50,1151.46],out:[-1,0],photos:3},
  {label:'St George residence south range',a:[720.96,1151.45],b:[721.25,1166.25],out:[-1,0],photos:2},
  {label:'South court, north-facing east return',a:[750.83,1165.77],b:[763.66,1165.75],out:[0,-1],photos:2},
  {label:'South court, central projecting bay',a:[744.89,1165.00],b:[750.75,1164.96],out:[0,-1],photos:2},
  {label:'North court, east-facing residence',a:[736.06,1136.73],b:[736.10,1114.58],out:[1,0],photos:1},
];
const knFrame=(k:Kit,w:Wall,d=.24)=>{
  const f=k.edge(...w.a,...w.b,w.out);
  return {...f,o:k.at(f,0,0,d)};
};

function pier(k:Kit,f:Frame,c:number,base:number,top:number,width:number,depth:number){
  const offset=(y:number)=>depth*(y<top*.49?1:y<top*.77?.78:.60);
  const levels=[base,base+(top-base)*.46,base+(top-base)*.75,top];
  for(let i=0;i<3;i++){
    const y=levels[i],h=levels[i+1]-y, w=width*(1-i*.10), d=offset(y);
    k.boxF(f,c-w/2,y,w,h-.14,.014,d,knoxStone);
    k.boxF(f,c-w/2-.037,y+h-.14,w+.074,.14,.011,d+.038,weathered);
  }
}
function casement(k:Kit,f:Frame,c:number,y:number,w:number,h:number,panes:number,rows=1,d=.06){
  k.window(f,c-w/2,y,w,h,{shape:'rect',frame:weathered,glass:'paint:#45474a',panes:[panes,rows],
    z:d,proj:.18,sw:.115,surround:trim,sill:weathered});
  for(let j=1;j<panes;j++)k.boxF(f,c-w/2+j*w/panes-.047,y+.015,.094,h-.030,d+.095,d+.165,weathered);
  for(let j=1;j<rows;j++)k.boxF(f,c-w/2+.01,y+j*h/rows-.055,w-.02,.11,d+.17,d+.22,trim);
}
function hood(k:Kit,f:Frame,c:number,y:number,w:number,h:number,count:number){
  const outer=lancet(c-w/2,y,w,h,w*.38);
  const inner=lancet(c-w/2+.13,y+.10,w-.26,h-.24,w*.35);
  mould(k,f,outer,inner,.31,.085,trim);
  face(k,f,inner,.077,'paint:#343d3c');
  const pitch=(w-.26)/count;
  for(let j=1;j<count;j++){
    const t=c-w/2+.13+j*pitch;
    const rise=h-w*.35*Math.abs(j/count*2-1)**1.5-.22;
    k.boxF(f,t-.055,y+.11,.11,rise-.12,.09,.265,trim);
  }
  for(let j=0;j<count;j++){
    const t=c-w/2+.14+j*pitch;
    const crown=y+h-.44-w*.38*Math.abs((j+.5)/count*2-1)**1.6;
    mould(k,f,lancet(t,crown-.70,pitch-.02,.70,.28),lancet(t+.061,crown-.68,pitch-.142,.59,.22),.239,.18,trim);
  }
  const profile=lancet(c-w/2-.09,y-.06,w+.18,h+.16,w*.38);
  mould(k,f,profile,lancet(c-w/2,y,w,h,w*.38),.20,.29,weathered);
}

function chapelRange(k:Kit){
  for(const wall of [chapelEast,chapelWest]){
    const f=knFrame(k,wall),outer=wall===chapelEast,base=outer?.08:8.58;
    face(k,f,rect(0,base,f.len,14.58-base),0,knoxStone);
    const start=outer?0:3.75, pitch=(f.len-start)/3;
    for(let i=0;i<3;i++){
      const c=start+(i+.5)*pitch;
      hood(k,f,c,outer?4.40:9.1,pitch*.72,outer?7.41:3.34,4);
      if(outer)k.boxF(f,c-pitch*.36,6.47,pitch*.72,.13,.13,.29,trim);
    }
    for(let i=0;i<=3;i++)pier(k,f,Math.min(f.len-.22,Math.max(.22,start+i*pitch)),base,14.83,.50,.53);
    k.boxF(f,0,13.61,f.len,.18,.03,.27,trim);
    k.boxF(f,.01,14.48,f.len-.02,.16,.02,.32,weathered);
  }
  const chapelEnd:V2[]=[[781.82,1148.47],[782.88,1148.46],[782.90,1149.14],[783.26,1149.13],
    [783.30,1151.41],[782.84,1151.42],[782.85,1152.10],[781.94,1152.12]];
  // The Circle photograph shows a projecting stone buttress at the near end.
  for(let i=1;i<chapelEnd.length;i++){
    const a=chapelEnd[i-1],b=chapelEnd[i],edge=k.edge(...a,...b);
    const f={...edge,o:k.at(edge,0,0,.33)};
    face(k,f,rect(0,.08,f.len,14.60),0,knoxStone);
    k.boxF(f,0,13.78,f.len,.15,-.04,.10,weathered);
    if(i===4) for(const c of [.28,f.len-.28])pier(k,f,c,.08,15.04,.39,.24);
  }
  k.gable({cx:775.90,cz:1156.75,w:16.64,d:12.29,rot:Math.PI/2},14.60,18.63,'slate:#65766e',knoxStone,.12);
  // North and west belfry faces are registered from the court. The east face appears above the Circle roof.
  const body=belfry;
  k.box(body,14.47,24.81,knoxStone,'slate:#606564');
  for(const side of ['-z','-x','+x','+z'] as const){
    const f=k.side(body,side);
    for(const t of [.12,f.len-1.04])k.boxF(f,t,15.24,.92,9.95,.021,.36,knoxStone);
    for(const c of [f.len*.33,f.len*.67]){
      const w=f.len*.237;
      k.boxF(f,c-w*.61,18.35,w*1.22,5.32,.009,.059,weathered);
      hood(k,f,c,18.78,w,4.41,2);
      for(let i=0;i<7;i++)k.boxF(f,c-w*.38,19.00+i*.43,w*.76,.19,.17,.28,'paint:#494641');
    }
    k.boxF(f,.08,24.58,f.len-.16,.20,.016,.21,weathered);
    for(const c of [1.39,f.len/2,f.len-1.39])k.boxF(f,c-.46,24.82,.92,.63,-.35,.06,knoxStone);
  }
  for(const p of k.corners(body,0))k.box({cx:p.x,cz:p.z,w:.62,d:.62},24.82,25.91,knoxStone,weathered);
}

function caven(k:Kit){
  const f=knFrame(k,cavenEast),pitch=f.len/5;
  k.boxF(f,-.04,.008,f.len+.08,12.93,-.41,0,knoxStone);
  k.boxF(f,0,1.10,f.len,.19,.016,.24,weathered);
  k.boxF(f,0,4.66,f.len,.12,.016,.23,weathered);
  for(let i=0;i<5;i++){
    const c=(i+.5)*pitch;
    casement(k,f,c,1.45,3.36,2.77,4,2);
    if(i!==2){
      casement(k,f,c,5.65,3.38,4.52,4,2);
      for(let j=0;j<4;j++) {
        const t=c-1.69+j*.845;
        for (const y of [7.72,10.12]) {
          const outside=lancet(t+.025,y-.45,.795,.45,.25);
          const inside=lancet(t+.084,y-.44,.677,.38,.24);
          mould(k,f,outside,inside,.29,.21,trim);
        }
      }
    }else{
      const profile:V2[]=[[c-1.80,.02],[c-1.37,.75],[c+1.37,.75],[c+1.80,.02]];
      for(let j=1;j<profile.length;j++){
        const a=k.at(f,profile[j-1][0],0,profile[j-1][1]), b=k.at(f,profile[j][0],0,profile[j][1]);
        const facet=k.edge(a.x,a.z,b.x,b.z,[1,0]);
        face(k,facet,rect(0,4.82,facet.len,6.90),0,trim);
        casement(k,facet,facet.len/2,5.94,facet.len-.16,4.03,j===2?3:1,2);
        k.boxF(facet,0,11.62,facet.len,.20,-.01,.14,weathered);
      }
      k.boxF(f,c-1.39,4.80,2.78,.15,.01,.76,weathered);
      k.boxF(f,c-1.43,10.38,2.86,.22,.62,.91,weathered);
      k.boxF(f,c-1.45,11.16,2.90,.15,.61,.91,trim);
      shield(k,f,c,10.58,.58,.92);
    }
  }
  for(let i=0;i<=5;i++)pier(k,f,Math.min(f.len-.27,Math.max(.27,i*pitch)),.05,12.30,.66,.36);
  k.boxF(f,0,11.79,f.len,.13,.017,.24,weathered);
  for(const [a,b] of [[[783.17,1097.20],[782.87,1100.45]],[[783.37,1124.79],[783.42,1127.49]]] as const){
    const end=k.edge(a[0],a[1],b[0],b[1],[1,0]);
    k.boxF(end,-.08,.01,end.len+.16,13.55,-.59,.24,knoxStone);
    for(const c of [.25,end.len-.27])pier(k,end,c,.06,14.32,.41,.47);
  }
  k.gable({cx:776.2,cz:1112.51,w:31.07,d:11.47,rot:Math.PI/2-.019},12.48,14.84,'slate:#75877c',knoxStone,.12);
  for(const [x,z,u,v] of [[781.57,1100.47,782.87,1100.45],[782.03,1124.48,783.37,1124.79]]){
    const j=k.edge(x,z,u,v);
    k.boxF(j,-.13,.013,j.len+.39,13.05,-.24,.25,knoxStone);
    face(k,j,rect(-.13,.013,j.len+.39,13.05),-.24,knoxStone);
  }
  const southEnd=k.edge(782.9,1128.24,780.57,1128.28,[0,1]);
  face(k,southEnd,rect(0,.06,southEnd.len,13.46),.41,knoxStone);
  k.boxF(southEnd,0,1.13,southEnd.len,.16,.42,.57,weathered);
  const stack=knFrame(k,stackNorth,.46);
  k.boxF(stack,-.22,.014,stack.len+.44,12.88,-.61,-.012,knoxStone);
  face(k,stack,rect(0,.035,stack.len,12.85),0,knoxStone);
  for(const c of [1.45,5.44,9.43]){
    casement(k,stack,c,1.44,3.16,2.84,4,2);
    hood(k,stack,c,4.86,3.21,6.91,5);
    for(const y of [7.04,9.16]) {
      k.boxF(stack,c-1.58,y,3.16,.14,.12,.30,trim);
      const pitch=.592;
      for(let j=0;j<5;j++) {
        const t=c-2.50*pitch+j*pitch;
        mould(k,stack,lancet(t,y-.43,pitch,.44,.23),
          lancet(t+.047,y-.42,pitch-.094,.37,.20),.30,.20,trim);
      }
    }
  }
  for(const c of [1.45,5.44,9.43]){
    for(let i=1;i<9;i++)face(k,stack,rect(c-1.53,1.47+i*.298,3.06,.025),.14,'paint:#716c60');
    for(let i=1;i<12;i++)face(k,stack,rect(c-1.55+i*.258,1.44,.018,2.82),.141,'paint:#716c60');
  }
  for(const c of [3.42,7.45])pier(k,stack,c,.06,11.66,.57,.38);
}

function cloister(k:Kit){
  const coping=5.13;
  for(const wall of [courtCloister,northCloister]){
    const f=knFrame(k,wall,.10), pitch=f.len/8, holes:V2[][]=[];
    for(let i=0;i<8;i++){
      const c=(i+.5)*pitch, door=i===0||i===7, y=door?.14:.70, w=pitch-.56;
      const opening=lancet(c-w/2,y,w,3.73-y,.65);
      holes.push(opening);
      // All reveals including sill and intrados join the passage lining.
      for(let j=0;j<opening.length;j++){
        const a=opening[j],b=opening[(j+1)%opening.length];
        k.quad(k.at(f,...a,.034),k.at(f,...b,.034),k.at(f,...b,-.32),k.at(f,...a,-.32),weathered);
      }
      if(i>0){
        const t=i*pitch;
        for(const [y,h,w] of [[.02,.23,.73],[.25,2.16,.57],[2.41,.16,.68],[2.57,.53,.55]])
          {
            k.boxF(f,t-w/2,y,w,h,-.375,.145,knoxStone);
            face(k,f,rect(t-w/2,y,w,h),-.375,knoxStone);
          }
      }
      mould(k,f,lancet(c-w/2-.12,y-.04,w+.24,3.91-y,.72),opening,.19,.033,weathered);
      if(!door){
        for(let j=1;j<4;j++){
          const t=c-w/2+j*w/4, rise=3.74-.35*Math.abs(j/2-1);
          k.boxF(f,t-.046,y,.092,rise-y,-.265,.09,trim);
          face(k,f,rect(t-.046,y,.092,rise-y),-.265,trim);
        }
        for(let j=0;j<4;j++){
          const t=c-w/2+j*w/4, tall=3.17+.12*(1-Math.abs((j+.5)/2-1));
          const low=lancet(t+.014,tall-.42,w/4-.028,.42,.26);
          const top=(x:number)=>3.75-.65*(Math.abs(x-c)/(w*.5))**2.9;
          const web:V2[]=[[t,top(t)],[t+w/4,top(t+w/4)],...low.slice(2)];
          relief(k,f,web,-.20,.035,weathered);
          face(k,f,web,-.20,weathered);
        }
      }
    }
    relief(k,f,rect(0,.012,f.len,coping-.012),-.32,0,knoxStone,holes);
    face(k,f,rect(0,.012,f.len,coping-.012),-.32,knoxStone,holes);
    for(const t of [0,f.len-.26]){
      k.boxF(f,t,.037,.26,4.77,-.45,.21,knoxStone);
      face(k,f,rect(t,.037,.26,4.77),-.45,knoxStone);
    }
    for(const y of [3.98,4.99])k.boxF(f,0,y,f.len,.12,-.08,.16,weathered);
  }
  const roof:V2[]=[[736.06,1136.73],[762.90,1136.27],[763.45,1140.65],[736.26,1140.83]];
  k.prism(roof,4.79,5.02,knoxStone,'slate:#606664');
  const step=k.edge(762.89,1134.13,762.9,1136.27,[-1,0]);
  k.boxF(step,-.17,.012,step.len+.36,10.41,-.83,.245,knoxStone);
  const cheek=k.edge(762.86,1134.14,763.45,1134.13,[0,-1]);
  k.boxF(cheek,-.2,.014,cheek.len+.46,10.38,-.47,.19,knoxStone);
  // Fascia and returned stone ribs seen on the period cloister interior.
  for(const wall of [courtCloister,northCloister]){
    const f=knFrame(k,wall,.1);
    for(let i=0;i<8;i++){
      const t=(i+.5)*f.len/8,w=f.len/8-.56,y=i===0||i===7?.14:.70;
      mould(k,f,lancet(t-w/2-.11,y-.04,w+.22,3.93-y,.73),lancet(t-w/2,y,w,3.73-y,.65),-.44,-.321,trim);
    }
  }
  // The court edges diverge at the library. Follow both surveyed edges to their ends.
  k.prism(roof,.015,.145,'ashlar:#999588','ashlar:#999588');
  for(const [x,z,a,c] of [[736.56,1136.64,736.67,1140.94],[762.50,1136.17,763.04,1140.75]]){
    const j=k.edge(x,z,a,c,[1,0]);
    k.boxF(j,-.13,.022,j.len+.26,4.81,-.15,.16,knoxStone);
    face(k,j,rect(-.13,.022,j.len+.26,4.81),-.15,knoxStone);
    for(const t of [.31,j.len-.56])k.boxF(j,t,.026,.25,4.71,-.26,.26,weathered);
  }


  const soffit=roof.map(([x,z])=>k.at(k.edge(x,z,x+1,z),0,4.79,0));
  k.quad(soffit[0],soffit[1],soffit[2],soffit[3],trim);
}

function courtRooms(k:Kit){
  const f=knFrame(k,academicCourt),pitch=f.len/5;
  k.boxF(f,-.03,8.43,5.98,1.87,-1.18,.017,knoxStone);
  k.boxF(f,0,10.27,5.99,.19,-1.19,.18,weathered);
  k.boxF(f,0,.008,f.len,8.51,-.49,0,knoxStone);
  for(let i=0;i<5;i++){
    const c=(i+.5)*pitch;
    hood(k,f,c,1.10,3.17,3.65,4);
    k.boxF(f,c-1.67,.89,3.34,.22,.02,.36,trim);
    for(let j=0;j<4;j++)for(let l=1;l<4;l++)
      face(k,f,rect(c-1.45+j*.727,1.18+l*.58,.72,.023),.082,weathered);
    casement(k,f,c,5.50,2.30,1.90,3,2);
    if(i>0)pier(k,f,i*pitch,.09,6.78,.63,.73);
  }
  k.boxF(f,0,8.19,f.len,.23,.012,.28,weathered);
  // The projection in the south wall is keyed to the City jog at X 756.46–759.07.

  const inside=k.edge(763.39,1165.42,763.39,1161.68,[-1,0]);
  k.boxF(inside,-.1,8.52,inside.len+.15,5.96,-.41,.009,knoxStone);
  const join=k.edge(763.53,1165.39,759.04,1165.42,[0,-1]);
  k.boxF(join,-.16,.011,join.len+.36,14.51,-.6,-.06,knoxStone);
  for(const [x,z,width] of [[756.46,1165.48,5.73],[763.58,1165.32,4.52]]){
    const cornice=k.edge(x,z,x-width,z,[0,-1]);
    k.boxF(cornice,0,13.35,width,1.22,-.58,.036,knoxStone);
    k.boxF(cornice,0,13.24,width,.165,.02,.21,trim);
  }
  const end=k.edge(763.63,1165.53,750.83,1165.55,[0,-1]);
  face(k,end,rect(0,.06,end.len,13.53),.13,knoxStone);
  for(const t of [1.57,3.64,8.32,11.42]) {
    casement(k,end,t,5.30,1.19,2.05,2,2,.16);
    casement(k,end,t,9.39,1.30,1.94,2,2,.16);
  }
  k.boxF(end,.05,.22,end.len-.10,.18,.136,.235,weathered);
  const entry=9.39;
  face(k,end,lancet(entry-.64,.028,1.28,2.83,.35),.21,'paint:#d7d3c1');
  for(const t of [-.21,.21])k.boxF(end,entry+t,.93,.04,.26,.23,.32,'iron');
  k.boxF(end,entry-.74,.015,1.48,.11,.16,.62,trim);
  mould(k,end,lancet(entry-.78,.11,1.56,2.96,.48),lancet(entry-.64,.18,1.28,2.68,.35),.39,.22,trim);
  k.box({cx:757.6,cz:1169.22,w:1.02,d:1.22},14.53,17.94,knoxStone,weathered);
  const bay=k.edge(758.99,1164.71,756.52,1164.73,[0,-1]);
  k.boxF(bay,-.05,.013,bay.len+.1,14.58,-.24,.04,knoxStone);
  k.boxF(bay,-.07,12.36,bay.len+.14,.21,.06,.33,weathered);
  casement(k,bay,bay.len/2,1.45,.82,1.72,1);
  for(const t of [.04,bay.len-.23])k.boxF(bay,t,5.31,.19,7.28,.05,.24,weathered);
  for(const y of [5.60,9.45])casement(k,bay,bay.len/2,y,2.01,1.87,3,2);
  for(const t of [2.47,6.08]){
    const p=k.at(end,t,0,-.62), roof={cx:p.x,cz:p.z,w:1.73,d:1.96};
    k.box(roof,13.58,15.26,'paint:#674e42');
    const front=k.side(roof,'-z');
    casement(k,front,front.len/2,14.14,1.32,.96,3);
    k.hip(roof,15.26,15.87,'slate:#69766e',.12);
  }
  for(const [x,z,w,h] of [[758.98,1164.8,.96,12.51],[756.49,1164.8,.99,12.51],
    [750.76,1164.82,1.05,14.6],[744.85,1164.82,1.38,14.58],[763.51,1165.48,.64,12.65]]){
    k.box({cx:x,cz:z+w/2,w:.26,d:w},.009,h,knoxStone);
  }
  const roomEdge=k.edge(736.06,1136.73,736.10,1114.58,[1,0]);
  const rooms={...roomEdge,o:k.at(roomEdge,0,0,.40)};
  k.boxF(rooms,0,.008,rooms.len,8.58,-.54,.026,knoxStone);
  k.boxF(rooms,-.02,8.56,rooms.len+.04,1.94,-.57,.015,knoxStone);
  k.boxF(rooms,0,10.31,rooms.len,.16,.028,.24,'paint:#718279');
  for(let i=0;i<3;i++){
    const t=(i+.5)*rooms.len/5;
    mould(k,rooms,lancet(t-1.49,8.61,2.98,1.36,.91),lancet(t-1.33,8.63,2.66,1.19,.83),.29,.065,weathered);
  }
  k.boxF(rooms,0,.26,rooms.len,.21,.025,.28,weathered);
  for(let i=0;i<3;i++){
    const c=(i+.5)*rooms.len/5;

    for(const t of [-1,0,1])shield(k,rooms,c+t*.63,8.75,.37,.095);
    pier(k,rooms,c+1.79,.01,8.47,.45,.54);
  }
  k.boxF(rooms,4.62,.05,.105,8.41,.19,.34,'paint:#62766c');
  k.boxF(rooms,0,7.36,rooms.len,.15,-.05,.23,weathered);
  k.boxF(rooms,0,8.41,rooms.len,.14,-.06,.23,trim);
  for(let i=0;i<5;i++){
    const t=(i+.5)*rooms.len/5;
    casement(k,rooms,t,1.47,1.72,1.53,2,2,.19);
    casement(k,rooms,t,4.67,2.64,1.52,3,2,.19);
    if(i>3)pier(k,rooms,t-rooms.len/10,.10,7.15,.42,.50);
  }
}

function westLanding(k:Kit){
  const f=k.edge(719.68,1132.94,719.90,1144.34,[-1,0]),c=f.len/2;
  const opening=lancet(c-1.26,1.25,2.52,3.23,1.12);
  face(k,f,opening,.24,'paint:#4d4035');
  for (const side of [-1,1]) {
    const leaf=c+side*.615;
    for(const y of [1.43,2.42]) {
      face(k,f,rect(leaf-.46,y,.92,.78),.251,'paint:#332c27');
      for(const pin of [-.34,.34])k.boxF(f,leaf+pin-.026,y+.12,.052,.052,.255,.284,trim);
    }
    k.boxF(f,c+side*.11-.021,2.26,.042,.19,.27,.31,'metal:#8a7a59');
  }
  mould(k,f,lancet(c-1.61,1.12,3.22,3.81,1.34),opening,.51,.25,trim);
  mould(k,f,lancet(c-1.81,1.07,3.62,4.08,1.45),lancet(c-1.62,1.12,3.24,3.82,1.34),.44,.53,weathered);
  k.boxF(f,c-.031,1.25,.062,2.21,.25,.32,oak);
  k.boxF(f,c-1.19,3.46,2.38,.09,.25,.32,oak);
  // Three facets return the lower oriel into the stone, above the doorway's soffit.
  const profile:V2[]=[[c-2,.08],[c-1.55,1.05],[c+1.55,1.05],[c+2,.08]];
  for(let i=0;i<3;i++){
    const a=k.at(f,profile[i][0],0,profile[i][1]),b=k.at(f,profile[i+1][0],0,profile[i+1][1]);
    const facet=k.edge(a.x,a.z,b.x,b.z,[-1,0]);
    face(k,facet,rect(0,6.27,facet.len,3.19),.015,weathered);
    casement(k,facet,facet.len/2,6.85,facet.len-.11,1.97,i===1?4:1,1,.066);
    k.quad(k.at(facet,0,6.27,.04),k.at(facet,facet.len,6.27,.04),
      k.at(facet,facet.len,5.53,-.69),k.at(facet,0,5.53,-.69),weathered);
  }
  for(const t of [.26,f.len-1.59]){
    k.boxF(f,t,.03,1.33,12.92,.31,.51,rubble);
    k.boxF(f,t-.08,1.27,1.49,.25,.29,.64,weathered);
    k.boxF(f,t+.068,12.94,1.21,3.22,.24,.49,rubble);
    k.boxF(f,t+.32,16.2,.72,3.62,.345,.52,weathered);
  }
  shield(k,f,c,8.69,.51,1.213);
  for(const x of [-.14,0,.14])k.boxF(f,c+x-.035,8.94,.07,.24,1.263,1.299,'paint:#837564');
  const landing=6.16, w=6.43, step=.40, count=6;
  k.boxF(f,c-w/2,.04,w,1.17,.63,landing,'ashlar:#92938d');
  for(let i=0;i<count;i++) k.boxF(f,c-w/2,.045,w,(count-i)*.192,
    landing+.003+i*step,landing+step+i*step,weathered);
  for(const r of [0,.14,.27]){
    mould(k,f,lancet(c-1.39-r,1.21,2.78+r*2,3.42+r,1.17),
      lancet(c-1.27-r,1.22,2.54+r*2,3.28+r,1.13),.47+r*.55,.34+r*.55,weathered);
  }
  for(const y of [6.35,9.42,12.31])k.boxF(f,c-1.61,y,3.22,.13,.78,1.18,trim);
  shield(k,f,c,8.88,.47,1.081);
  shield(k,f,c,5.92,.39,.83);
  for(const side of [-1,1]){
    const t=c+side*(w/2+.24);
    k.boxF(f,t-.23,.065,.46,1.27,.67,landing+.05,weathered);
    for(let i=0;i<count;i++)k.boxF(f,t-.23,.066,.46,(count-i)*.194+.18,
      landing+.055+i*step,landing+step+.055+i*step,weathered);
  }
  for(const d of [3.62,5.31,6.90,8.42]){
    const y=d<landing?1.21:1.21-(d-landing)*.48;
    k.boxF(f,c-.023,y,.046,.87,d,d+.047,'iron');
  }
  for(const t of [c-.024,c+.024]){
    k.face([[3.56,2.08],[6.16,2.08],[8.56,.93],[8.56,.88],[6.16,2.03],[3.56,2.03]]
      .map(([d,y])=>k.at(f,t,y,d)),'iron');
  }
}

function residenceWings(k:Kit){
  k.gable({cx:726.78,cz:1123.94,w:18,d:11.8,rot:Math.PI/2},13.12,15.63,'slate:#7a8b82',knoxStone,.18);
  const n=k.edge(721.17,1115.04,721.51,1132.91,[-1,0]);
  const northWall={...n,o:k.at(n,0,0,.22)};
  const pitch=n.len/5;
  face(k,northWall,rect(0,.07,n.len,12.73),0,knoxStone);
  for(let i=0;i<5;i++){
    const c=(i+.5)*pitch;
    casement(k,northWall,c,.61,1.70,1.14,2);
    casement(k,northWall,c,2.28,2.09,1.38,2);
    hood(k,northWall,c,4.27,2.31,5.90,3);
    if(i>0)pier(k,northWall,i*pitch,.08,11.62,.49,.41);
  }
  k.boxF(northWall,0,10.75,n.len,.19,-.02,.18,weathered);
  const south=k.edge(720.96,1151.45,721.25,1166.25,[-1,0]);
  const s={...south,o:k.at(south,0,0,.26)};
  const near=k.edge(720.37,1144.34,720.5,1151.46,[-1,0]);
  // The three storeys run across the jog. Their individual openings stop at each photographed end.
  for(const [f,stations] of [[{...near,o:k.at(near,0,0,.26)},[2.24,5.58]],[s,[2.38,5.76,9.12,12.79]]] as const){
    face(k,f,rect(0,.06,f.len,12.57),0,knoxStone);
    for(const t of stations){
      for(const [y,w,h] of [[.44,1.0,.64],[1.82,1.68,1.82],[5.25,1.69,1.77],[8.59,1.65,1.89]])
        casement(k,f,t,y,w,h,2);
    }
    k.boxF(f,0,1.43,f.len,.16,-.02,.16,weathered);
    k.boxF(f,0,11.38,f.len,.18,-.02,.22,weathered);
  }
  const roof={cx:726.85,cz:1155.35,w:21.80,d:11.74,rot:Math.PI/2};
  k.gable(roof,12.42,15.42,'slate:#78847b',knoxStone,.10);
  for(const z of [1148.72,1154.65]){
    const r={cx:722.06,cz:z,w:2.02,d:2.44};
    k.box(r,12.46,13.64,'paint:#635048');
    casement(k,k.side(r,'-x'),1.22,12.65,1.66,.86,2);
    k.hip(r,13.64,14.16,'slate:#696f69',.13);
  }
  // Only the inward face and the visible top of the return are registered from the north court.
  const east=k.edge(732.84,1132.87,733.01,1144.47,[1,0]);
  const inner={...east,o:k.at(east,0,0,.28)},c=inner.len*.5;
  k.boxF(inner,-.18,5.0,inner.len+.36,15.44,-.62,.037,knoxStone);
  k.boxF(inner,.06,17.83,inner.len-.12,.21,.04,.31,weathered);
  casement(k,inner,c,15.34,1.85,1.93,3,1,.10);
  k.boxF(inner,c-1.81,7.1,3.62,6.91,.05,.67,knoxStone);
  for(const t of [.22,inner.len-1.1]){
    k.boxF(inner,t,10.51,.88,10.74,.011,.43,knoxStone);
    k.boxF(inner,t+.17,17.37,.52,3.06,.434,.48,weathered);
  }
  const northReturn=k.edge(720.15,1132.94,732.84,1132.87,[0,-1]);
  face(k,northReturn,rect(4.8,14.6,northReturn.len-4.8,5.70),.37,knoxStone);
  pier(k,northReturn,northReturn.len-.48,14.61,20.88,.78,.52);
  casement(k,northReturn,8.70,15.39,1.04,1.80,2,1,.39);
  const towerFoot=k.edge(736.12,1132.82,736.2,1136.71,[1,0]);
  k.boxF(towerFoot,.04,8.16,towerFoot.len-.04,2.33,-3.25,.19,knoxStone);
  k.boxF(towerFoot,0,10.37,towerFoot.len,.16,-3.31,.24,weathered);
  for(const t of [.30,inner.len-.43])pier(k,inner,t,5.04,21.10,.79,.34);
  for(const y of [8.18,11.46]) {
    k.boxF(inner,c-1.83,y-.48,3.66,.50,.08,.71,weathered);
    const bow={...inner,o:k.at(inner,0,0,.68)};
    casement(k,bow,c,y,2.78,2.04,3);
  }
  k.boxF(inner,c-1.95,13.59,3.90,.46,-.02,.77,weathered);
  for(const t of [1.14,c,inner.len-1.14])k.boxF(inner,t-.49,20.47,.98,.58,-.25,.06,knoxStone);
  const westCourt=k.edge(733.01,1144.47,733.19,1165.55,[1,0]);
  const w={...westCourt,o:k.at(westCourt,0,0,.21)};
  const bridge=k.edge(736.16,1136.64,736.38,1140.9,[1,0]);
  k.boxF(bridge,-.10,4.84,bridge.len+.24,5.72,-.46,.039,knoxStone);
  casement(k,bridge,2.18,6.57,2.63,1.75,3,1,.114);
  k.boxF(bridge,0,9.96,bridge.len,.17,.05,.24,weathered);
  const turn=k.edge(736.26,1140.83,736.29,1143.91,[1,0]);
  k.boxF(turn,-.06,.009,turn.len+.26,10.54,-.47,.22,knoxStone);
  pier(k,turn,2.38,.05,7.96,.69,.47);
  const shoulder=k.edge(733.02,1143.93,736.29,1143.91,[0,1]);
  k.boxF(shoulder,-.07,.011,shoulder.len+.26,10.48,-.26,.24,knoxStone);
  k.boxF(shoulder,.02,7.31,shoulder.len,.18,.25,.46,weathered);
  k.boxF(w,-.62,.009,4.9,12.96,-.35,-.018,knoxStone);
  // Sharma: use the existing deep City jog, not the shallow academic notch.
  // Provisional station. Keep the passage open beside the projecting corner.
  casement(k,shoulder,1.42,.94,1.55,1.88,2,1,.285);
  casement(k,w,1.54,.91,1.97,1.88,3);
  k.boxF(shoulder,.05,9.92,shoulder.len,.16,.246,.49,weathered);
  k.boxF(shoulder,2.45,.014,.67,8.29,.25,.78,knoxStone);
  k.boxF(shoulder,2.36,2.36,.85,.18,.21,.85,weathered);
  const leaf=lancet(3.78,.023,1.16,2.67,.33);
  face(k,w,leaf,.11,'paint:#d0c8b8');
  mould(k,w,lancet(3.63,.016,1.46,2.88,.41),leaf,.30,.135,trim);
  for(const t of [4.11,4.5])k.boxF(w,t,.81,.045,.25,.14,.23,'iron');
  k.boxF(w,4.26,2.78,.17,.25,.075,.43,'iron');
  k.boxF(w,0,.19,3.67,.16,.01,.29,trim);
  k.boxF(w,3.38,.008,1.96,12.96,-.47,.009,knoxStone);
  // Winter frame limits the upper register to the first bay.
  face(k,w,rect(0,.10,4.22,9.89),0,knoxStone);
  casement(k,w,2.14,5.54,2.15,2.01,3);
}

function southCourtBow(k:Kit){
  const f=k.edge(744.84,1164.77,750.72,1164.73,[0,-1]);
  const c=f.len/2;
  face(k,f,rect(0,.08,f.len,15.54),.035,knoxStone);
  for(const t of [.19,2.35,4.84]) k.boxF(f,t,15.60,.74,.52,-.18,.09,knoxStone);
  k.boxF(f,.59,4.25,4.64,.16,.04,.78,weathered);
  const profile:V2[]=[[.56,.05],[1.11,.75],[4.78,.75],[5.30,.05]];
  for(let i=1;i<profile.length;i++){
    const a=k.at(f,profile[i-1][0],0,profile[i-1][1]),b=k.at(f,profile[i][0],0,profile[i][1]);
    const facet=k.edge(a.x,a.z,b.x,b.z,[0,-1]);
    face(k,facet,rect(0,4.27,facet.len,7.28),.015,knoxStone);
    for(const y of [5.15,8.96])casement(k,facet,facet.len/2,y,facet.len-.14,1.87,i===2?3:1);
  }
  casement(k,f,c,12.56,1.38,1.43,2);
  for(const [a,b] of [[740.33,744.89]]){
    const side=k.edge(a,1165.57,b,1165.54,[0,-1]);
    const width=side.len;
    for(const y of [5.28,9.28])casement(k,side,width*.51,y,2.12,1.93,2,2,.21);
  }
}

// The 2016 excavation fixes the upper sash centres. No basement pattern
// is extrapolated through the trailers, or into the screened east junction.
function myhalSide(k:Kit){
  const wall=(x:number,z:number,a:number,b:number,h:number)=>{
    const j=k.edge(x,z,a,b,[0,1]), f={...j,o:k.at(j,0,0,.24)};
    k.boxF(f,-.05,.008,j.len+.1,h,-.51,0,knoxStone);
    k.boxF(f,0,.11,j.len,.38,.003,.16,knoxStone);
    k.boxF(f,0,.49,j.len,.13,.003,.21,weathered);
    return f;
  };
  const g=wall(721.89,1178.44,731.76,1178.28,14.51);
  relief(k,g,[[.68,14.49],[g.len-.68,14.49],[g.len/2,17.73]],-2,.01,knoxStone);
  for(const c of [2.48,4.88,7.25])for(const y of [5.64,9.08])casement(k,g,c,y,1.49,1.72,2,1);
  for(const c of [4.18,5.91])casement(k,g,c,12.47,1.56,1.62,2);
  k.gable({cx:726.87,cz:1172.28,w:11.89,d:9.62,rot:Math.PI/2},14.44,17.61,'slate:#778479',knoxStone,.13);
  const w=wall(731.73,1177.04,745.17,1176.81,14.48);
  const e=wall(750.82,1177.04,770.06,1176.72,14.49);
  for(const f of [w,e]){
    const west=f===w;
    for(const c of west?[2.52,6.52,8.81,11.98]:[1.23,4.53,6.57,11.24,14.76]){
      casement(k,f,c,9.07,1.42,1.68,2);
      if(west)casement(k,f,c,5.66,1.44,1.66,2);
    }
    k.boxF(f,0,11.05,f.len,.17,.01,.27,weathered);
    k.boxF(f,0,12.18,f.len,.15,.01,.26,'paint:#688478');
    for(const c of west?[2.61,8]:[5.38,14.94]){
      const a=k.at(f,c,0,-.52),o={cx:a.x,cz:a.z,w:2.06,d:1.79};
      k.box(o,12.36,14.02,'paint:#64473c');
      casement(k,k.side(o,'+z'),1.03,12.62,1.62,1.14,2);
      k.hip(o,14.02,14.66,'slate:#657870',.12);
    }
    for(const c of west?[.51]:[2.37,9.73])k.boxF(f,c,.14,.095,11.99,.23,.33,'paint:#514f42');
  }
  k.gable({cx:750.93,cz:1171.6,w:38.54,d:11.96},12.61,17.52,'slate:#809288',knoxStone,.11);
  for(const x of [732.81,752.22,761.86])
    k.box({cx:x,cz:1172.16,w:.82,d:.97},14.52,18.39,knoxStone,weathered);
  const mid=wall(745.19,1177.48,750.83,1177.39,15.32);
  casement(k,mid,2.76,12.6,1.57,1.52,2);
  k.boxF(mid,1.26,8.74,3.15,2.69,.01,.45,knoxStone);
  casement(k,mid,2.84,9.04,2.78,1.78,4,1,.49);
  for(const c of [.04,2.05,4.12])k.boxF(mid,c,15.31,1.46,.68,-.48,.13,knoxStone);
  for(const [x,z,depth] of [[731.74,1176.91,1.72],[745.17,1176.77,1],[750.83,1176.89,.81],[770.10,1176.43,2.05]]){
    k.box({cx:x,cz:z+depth/2,w:.45,d:depth},.005,14.42,knoxStone);
  }
  // Ridout's leaf-off plate: a small louvre beside a five-light chapel window.
  wall(770.09,1178.18,782.39,1177.98,14.47);
  // Looking west down path 159 with Myhal on the left, the gable
  // is on the Circle face, not the long receding wall.
  const f=k.edge(784.18,1177.22,784.24,1164.92,[1,0]);
  k.boxF(f,.03,.008,f.len-.03,14.51,-.81,0,knoxStone);
  const c=8.02;
  relief(k,f,[[3.8,14.46],[12.26,14.46],[c,17.13]],-2.06,.006,knoxStone);
  mould(k,f,[[3.8,14.46],[c,17.16],[12.26,14.46]],[[3.8,14.32],[c,16.97],[12.26,14.32]],.18,.17,weathered);
  hood(k,f,c,5.9,5.26,7.76,5);
  for(const t of [-1,1])mould(k,f,lancet(c+t*1.33-.92,10.5,1.84,2.05,1.26),
    lancet(c+t*1.33-.84,10.51,1.68,1.86,1.14),.28,.178,trim);
  for(const t of [.31,4.02,11.91]){
    pier(k,f,t,.006,13.06,1.09,.82);
    k.boxF(f,t-.72,.012,1.44,1.51,.029,.94,knoxStone);
    k.boxF(f,t-.75,1.52,1.5,.25,.024,.98,weathered);
  }
  for(const y of [1.51,3.54])k.boxF(f,0,y,f.len,.19,.018,.39,weathered);
  hood(k,f,2.26,8.29,.99,1.99,1);
  for(let i=0;i<6;i++)k.boxF(f,1.94,8.48+i*.21,.64,.093,.095,.22,'paint:#564d41');
  k.boxF(f,1,.02,.096,13.55,.42,.52,'paint:#64786b');
  for(const [x,z,a,b] of [[783.74,1165.12,783.89,1173.07],[783.36,1173.08,783.43,1176.55],
    [782.36,1176.57,782.39,1177.98],[782.19,1165.15,783.74,1165.12],
    [783.89,1173.07,783.36,1173.08],[783.43,1176.55,782.36,1176.57]]){
    const j=k.edge(x,z,a,b);
    k.boxF(j,-.11,.007,j.len+.22,14.48,-.08,.21,knoxStone);
    for(const y of [1.54,3.56])k.boxF(j,-.08,y,j.len+.16,.16,.12,.37,weathered);
  }
}

function garden(k:Kit){
  const ring=(x:number,z:number,r:number):V2[]=>Array.from({length:10},(_,i)=>[x+r*Math.cos(i*Math.PI/5),z+r*Math.sin(i*Math.PI/5)]);
  for(const [x,z] of [[741.5,1125],[751.5,1155]]){
    k.prism(ring(x,z,1.24),.012,.095,weathered,'paint:#604c3f');
    for(const [y,rad,h] of [[.09,.32,.17],[.26,.16,.29],[.55,.46,.13],[.68,.11,.27],[.95,.28,.10],[1.05,.078,.26],[1.31,.17,.09]]){
      k.prism(ring(x,z,rad),y,y+h,weathered,trim);
    }
    for(let i=0;i<12;i++){
      const a=x+.92*Math.cos(i*Math.PI/6),b=z+.92*Math.sin(i*Math.PI/6);
      k.prism(ring(a,b,.19),.09,.13+.056*(i%3),'paint:#557147',i%2?'paint:#ac4642':'paint:#ddd6bb');
    }
  }
  for(const [x,z,w,h] of [[737.42,1131.78,.64,.76],[737.47,1125.38,.68,1.03],[737.44,1123.97,.68,.85],
    [761.92,1163.47,.64,1.07],[782.41,1144.07,.97,1.92],[782.21,1145.32,.76,1.39],
    [782.16,1131.98,.95,1.96],[782.11,1130.72,.79,1.38],[737.57,1122.6,.74,1.2],
    [737.51,1127,.80,1.48],[737.55,1129.53,.83,1.57],[737.61,1130.62,.67,1.33]]){
    k.prism(ring(x,z,w*.92),.018,h*.51,'paint:#557147');
    for(const a of [0,2.1,4.2]){
      const u=x+.39*w*Math.sin(a),v=z+.39*w*Math.cos(a);
      k.cone(u,v,.63*w,h*.28,h*(.85+.12*Math.cos(a)),'paint:#557147',7);
    }
    k.cone(x,z,w*.9,h*.49,h*.91,'paint:#889862',8);
  }
}

const model:BuildingModel={
  name:'Knox College',overlay:true,
  facades:[
    ...newWalls,
    {label:'Chapel east gable and shoulder',a:[783.43,1176.55],b:[783.74,1165.12],photos:1},
    {label:'South residence gable',a:[721.89,1178.44],b:[731.76,1178.28],photos:1},
    {label:'South residence upper west',a:[731.73,1177.04],b:[745.17,1176.81],photos:1},
    {label:'South residence upper bay',a:[745.19,1177.48],b:[750.83,1177.39],photos:1},
    {label:'South residence upper east',a:[750.82,1177.04],b:[770.06,1176.72],photos:1},
    {label:'Belfry, north louvres',a:[belfryWest,belfryNorth],b:[belfryWest+belfry.w,belfryNorth],photos:2},
    {label:'Belfry, west louvres',a:[belfryWest,belfryNorth],b:[belfryWest,belfryNorth+belfry.d],photos:2},
    {label:'Circle entrance, traceried portal and stair',a:east,b:north,photos:3},
    {label:'Circle porch, north return',a:north,b:[780.1,1133.73],photos:1},
    {label:'Chapel-side vestibule bay',a:[779.85,1146.56],b:[779.77,1142.54],photos:2},
    {label:'Library-side vestibule bay',a:[780.1,1133.73],b:[780.57,1128.28],photos:2},
    {label:'Chapel north gable, upper window and coping',a:[781.82,1148.47],b:[769.4,1148.65],photos:2},
    {label:'St George oriel tower',a:westA,b:westB,photos:1},
    {label:'St George tower, upper south return',a:westB,b:[733.01,1144.47],photos:1}
  ],
  views:[
    {label:'Circle portal, Sokolov',cam:[813,1.7,1137.56],look:[781.8,5.56,1138.12],fov:17.15,imageSize:[960, 1208],ref:folder+'sokolov-2021.jpg'},
    {label:'Circle vestibule from the lawn path',cam:[809,1.7,1134],look:[781,4.9,1137.1],fov:51,imageSize:[500, 375],ref:folder+'circle-front.jpg'},
    {label:'St George tower from southwest',cam:[696,1.7,1157],look:[720,10.6,1139],fov:60,imageSize:[960, 661],ref:folder+'simonp-2005.jpg'},
    {label:'Circle porch from northeast',cam:[806,1.7,1124],look:[782,5.1,1138],fov:55,imageSize:[960, 720],ref:folder+'circle-oblique.jpg'},
    {label:"Chapel and Caven from the Circle, B Sutherland 2011",cam:[797.241, 2.092, 1121.511],look:[780.801, 6.816, 1132.9],fov:79.095,imageSize:[900, 672],ref:"https://commons.wikimedia.org/wiki/File:Knox_College_(5769843497).jpg"},
    {label:"Caven reading room, Thomas Guignard February 2025",cam:[825.671, 1.617, 1113.02],look:[805.673, 2.368, 1112.722],fov:46.55,imageSize:[900, 600],ref:"https://thomasguignard.photo/wp-content/uploads/sites/6/2025/04/tguignard-web-uoft-knox-caven-6532.jpg"},
    {label:"South court and belfry, U of T residence gallery 2026",cam:[742.459, 1.831, 1146.983],look:[757.751, 6.818, 1159.873],fov:51.397,imageSize:[730, 730],ref:"https://realestate.utoronto.ca/wp-content/uploads/2026/05/Knox_courtyard3.jpg"},
    {label:"St George entrance, Daeva Trac December 2023",cam:[706.586, 1.931, 1139.158],look:[726.584, 6.732, 1139.454],fov:77.842,imageSize:[547, 730],ref:"https://commons.wikimedia.org/wiki/File:Knox_College_in_Ontario_(December_2023).jpg"},
    {label:"East end of cloister, Ivan Hernandez February 2008",cam:[756.626, 3.143, 1157.556],look:[759.019, 4.842, 1137.7],fov:68.501,imageSize:[500, 375],ref:"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Knoxcollege_snow1.jpg/500px-Knoxcollege_snow1.jpg"},
    {label:"West end of cloister, Ivan Hernandez February 2008",cam:[749.836, 1.321, 1157.357],look:[742.836, 1.52, 1138.622],fov:71.073,imageSize:[500, 375],ref:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Knoxcollege_snow2.jpg/500px-Knoxcollege_snow2.jpg"},
    {label:"Book stack, Thomas Guignard February 2025",cam:[766.3,3.2,1081.1],look:[765.18,5.67,1095.95],fov:36.5,imageSize:[487, 730],ref:"https://thomasguignard.photo/wp-content/uploads/sites/6/2025/04/tguignard-web-uoft-knox-caven-6400.jpg"},
    {label:"North court toward residence, U of T alumni",cam:[748.616, 1.472, 1120.141],look:[736.158, 8.019, 1135.787],fov:100.238,imageSize:[900, 600],ref:"https://alumni.utoronto.ca/sites/default/files/assets/article/main-image/Knox-College-web-lead.jpg"},
    {label:"South court from northwest, Jeff Hitchcock 2015",cam:[743.397, 2.225, 1145.593],look:[757.546, 9.161, 1159.728],fov:88.027,imageSize:[900, 596],ref:folder+'arbron-2015.jpg'},
    {label:"St George residence, Stu Spivack December 2008",cam:[688.194, 1.764, 1135.135],look:[707.942, 6.322, 1138.299],fov:40.368,imageSize:[485, 730],ref:'https://commons.wikimedia.org/wiki/File:University_of_Toronto_(3153999486).jpg'},
    {label:'Chapel and library from the Circle, Chapman and McGiffin period plate',cam:[859.259, 1.669, 1097.462],look:[841.041, 4.772, 1105.715],fov:65.316,imageSize:[900, 358],ref:'https://www.archiseek.com/wp-content/gallery/canada-on-toronto/0237.jpg'}
,
    {label:'MarcusObal north court',cam:[754,1.58,1120],look:[736.45,8,1136],fov:72,imageSize:[960,643],ref:'https://commons.wikimedia.org/wiki/File:Knox_College_Courtyard.JPG'},
    {label:'PMT excavation, present Myhal in foreground',cam:[746,5.8,1238],look:[746,-5.96,1177],fov:57,imageSize:[960,720],ref:'https://urbantoronto.ca/forum/attachments/p1070434-jpg.81326/'},
    {label:'Ridout passage and gable',cam:[821,1.61,1184],look:[781,12.7,1184],fov:57,imageSize:[960,713],ref:'https://educationsnapshots.com/wp-content/uploads/sites/4/2019/12/university-of-toronto-myhal-centre-for-engineering-innovation-entrepreneurship-6.jpg'},
    {label:'Chapman and McGiffin cloister interior, left panel',cam:[746.61,1.46,1137.87],look:[749.35,1.93,1140.6],fov:52,imageSize:[489,600],ref:'https://www.archiseek.com/wp-content/gallery/canada-on-toronto/0238.jpg'}
,
    {label:'Sharma snowstorm, probable west turn from south court',cam:[736.18,1.66,1156.59],look:[735.39,1.21,1143.93],fov:43,imageSize:[455,428],ref:'https://knox.utoronto.ca/wp-content/uploads/2022/02/2022-01-Spring-Vocations-FINAL-screen.pdf#page=8'}
  ],
  build(k){
    entrance(k); tower(k); westLanding(k); myhalSide(k); garden(k);
    chapelRange(k); caven(k); cloister(k); courtRooms(k); residenceWings(k); southCourtBow(k);
  }
};
export default model;
