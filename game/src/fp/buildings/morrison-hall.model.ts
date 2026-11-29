import portalRoofs from '../morrison-portal-roofs.data.json';
import type {BuildingModel, View, ModelCtx} from '../kit/models';
import type {Kit, Frame, V2} from '../kit/kit';

const brick='longBrick:#c6ab86,#b8a58e',clad='siding:#cdceca',trim='paint:#62696b',glass='glass:#425764',shadow='paint:#393e42';
const west:V2=[718.48,930.66], westEnd:V2=[718.70,951.67], garden:V2=[742,930.46], gardenEnd:V2=[776.94,930.16];
const east:V2=[781.80,932.39],eastEnd:V2=[781.88,940.17];

function frame(k:Kit,a:V2,b:V2,n:V2,offset=.16){
 const f=k.edge(...a,...b,n);f.o.copy(k.at(f,0,0,offset));return f;
}
function face(k:Kit,f:Frame,x:number,y:number,w:number,h:number,mat:string,d=0){
 k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),mat,f.n);
}
function grid(k:Kit,f:Frame,x:number,y:number,w:number,h:number,cols:number,rows:number){
 k.window(f,x,y,w,h,{glass,frame:trim,panes:[cols,rows],surround:trim,sw:.055,sill:''});
}
function podium(k:Kit){
 const f=frame(k,west,westEnd,[-1,0]);
 k.boxF(f,0,.045,7.30,8.05,-.10,0,brick);
 grid(k,f,.28,.72,5.64,2.23,4,1);
 for(const t of [.89,3.02])grid(k,f,t,6.20,1.36,1.36,2,1);
 const cafe=frame(k,[718.48,930.66],[722.82,930.62],[0,-1]);
 grid(k,cafe,.12,.72,3.92,2.23,3,1);
 k.boxF(f,-.12,3.06,6.26,.21,.005,.39,trim);
 const strip=frame(k,[717.27,938],[717.34,944.54],[-1,0]);
 // Four individually framed panes: the two moving leaves are narrower than the sidelights.
 const left=7.51, right=13.66, bottom=.16, head=3.51, silver='metal:#a2a7a5';
 const divisions=[left,left+1.99,left+3.10,left+4.21,right];
 const back=frame(k,west,westEnd,[-1,0],-1.16);
 face(k,back,left-.03,bottom,right-left+.06,head-bottom,'paint:#4b4a43');
 // Recessed lobby surfaces and secondary frames read through lightly reflecting glass.
 for(const t of [left,right]){
   k.quad(k.at(f,t,bottom,-1.34),k.at(f,t,head,-1.34),k.at(f,t,head,.015),k.at(f,t,bottom,.015),'paint:#69665c');
 }
 k.quad(k.at(f,left,head,-1.34),k.at(f,right,head,-1.34),k.at(f,right,head,.015),k.at(f,left,head,.015),'paint:#858278');
 for(const [t,w,mat] of [[left,1.04,'paint:#444943'],[left+1.05,1.15,'wood:#7a6857'],
   [left+2.22,1.20,'paint:#625446'],[left+3.44,1.41,'paint:#62635d'],[left+4.88,1.27,'paint:#3d463e']] as const){
   face(k,back,t,.18,w,3.28,mat,.03);
   face(k,back,t,.27,w,.63,'paint:#727677',.045);
 }
 for(const t of [left+.47,left+1.52,right-1.39,right-.38])k.boxF(back,t,.21,.048,3.22,.05,.115,trim);
 for(const y of [.96,2.64])k.boxF(back,left+.05,y,right-left-.10,.045,.05,.115,trim);
 k.boxF(f,left,bottom-.08,right-left,.08,-1.30,.10,'paint:#a9a9a1');
 for(let i=0;i<4;i++){
   const t=divisions[i], w=divisions[i+1]-t;
   face(k,f,t+.032,bottom+.09,w-.064,head-bottom-.14,'clearGlass:#ced9d5',.029);
   k.boxF(f,t,bottom,w,.15,.043,.102,silver);
   k.boxF(f,t,head-.079,w,.079,.044,.106,trim);
   k.boxF(f,t,bottom+.15,.055,head-bottom-.22,.046,.106,silver);
   if(i===1||i===2)k.boxF(f,t+.04,1.40,w-.075,.079,.106,.142,silver);
 }
 k.boxF(f,right-.052,bottom+.15,.052,head-bottom-.22,.046,.106,silver);
 for(const t of [divisions[2]-.14,divisions[2]+.09]){
   k.boxF(f,t,1.25,.047,.37,.144,.217,silver);
   for(const y of [1.25,1.58])k.boxF(f,t,y,.046,.044,.109,.214,silver);
 }
 // Etched street number on the left fixed light.
 const numeral=(points:V2[])=>{
   for(let i=1;i<points.length;i++){
     const [x,y]=points[i-1],[xx,yy]=points[i],len=Math.hypot(xx-x,yy-y);
     const dx=(yy-y)*.021/len,dy=(x-xx)*.021/len;
     k.quad(k.at(f,x+dx,y+dy,.17),k.at(f,xx+dx,yy+dy,.17),k.at(f,xx-dx,yy-dy,.17),k.at(f,x-dx,y-dy,.17),'paint:#e3e2d7',f.n);
   }
 };
 numeral([[8.34,2.22],[8.61,2.22],[8.42,1.81]]);
 numeral([[8.98,2.22],[8.73,2.22],[8.72,2.04],[8.93,2.04],[8.99,1.98],[8.97,1.85],[8.90,1.81],[8.72,1.82]]);
 k.boxF(strip,-.025,3.56,6.55,.52,-1.33,.10,brick);
 // Three smooth metal panels carry circular downlights on the underside.
 for(const z of [0,6.40])k.boxF(strip,z,.06,.12,3.48,-1.36,.07,brick);
 for(let i=0;i<3;i++){
   const t=.055+i*2.14;
   k.boxF(strip,t,3.513,2.125,.041,-1.39,.081,'paint:#8a8c87');
   const disc=(r:number,y:number,mat:string)=>{
     const points=Array.from({length:24},(_,j)=>k.at(strip,t+1.04+r*Math.cos(j*Math.PI/12),y,-.66+r*Math.sin(j*Math.PI/12)));
     k.face(points,mat);
   };
   disc(.116,3.50,'paint:#d1d0bd');disc(.083,3.494,'paint:#45453f');disc(.048,3.487,'litSurface:#e7dfc6');
 }
 const alphabet:Record<string,string[]>={M:['0400123034'],O:['1030313334241404030110'],R:['04002031322202','1224'],I:['1014'],S:['301001021233342404'],N:['04003430'],H:['0004','3034','0232'],A:['041024','0333'],L:['000434']};
 for(const [i,ch] of [...'MORRISON HALL'].entries())for(const line of alphabet[ch]??[]){
   for(let j=2;j<line.length;j+=2){
    const pt=(idx:number):V2=>[.82+i*.375+Number(line[idx])*.072,3.93-Number(line[idx+1])*.053];
    const [x,y]=pt(j-2),[xx,yy]=pt(j),len=Math.hypot(xx-x,yy-y);
    if(len<.0001)continue;
    const dx=(yy-y)*.015/len,dy=(x-xx)*.015/len;
    k.quad(k.at(strip,x+dx,y+dy,.114),k.at(strip,xx+dx,yy+dy,.114),k.at(strip,xx-dx,yy-dy,.114),k.at(strip,x-dx,y-dy,.114),silver,strip.n);
   }
 }
 grid(k,strip,.10,4.15,6.32,31.75,7,12);
 // The west grid includes opaque floor spandrels and small inset room lights.
 for(let row=0;row<10;row++){
   const y=5.38+row*3.04;
   face(k,strip,.15,y,6.20,.61,'paint:#627079',.11);
   for(const x of [.39,2.45,4.58])face(k,strip,x,y+.68,.87,.45,'paint:#353b42',.115);
 }
 for(const t of [0,6.48]) k.boxF(strip,t,3.58,.085,32.35,-1.28,.06,trim);
 for(const z of [938.0,944.54]){
   const cheek=frame(k,[717.28,z],[718.61,z],z<940?[0,-1]:[0,1]);
   grid(k,cheek,0,4.15,cheek.len,31.71,2,12);
 }
 const south=frame(k,[718.63,944.53],westEnd,[-1,0]);
 k.boxF(south,0,.045,2.61,8.08,-.1,0,brick);
 k.boxF(south,6.79,.045,south.len-6.79,8.08,-.1,0,brick);
 k.boxF(south,2.61,5.93,4.18,2.19,-.10,0,brick);
 grid(k,south,.55,.22,1.19,5.85,1,3);
 face(k,south,2.62,.18,4.16,5.73,shadow,-1.45);
 for(let i=0;i<13;i++)k.boxF(south,2.67+i*.323,.20,.044,5.64,.054,.105,trim);
 // Alternating sloped lattice visible in SimonP’s later gate photograph.
 for(let col=0;col<5;col++)for(let row=0;row<6;row++){
   const x=2.68+col*.807,y=.30+row*.89;
   const ya=y+(col%2)*.68,yb=y+((col+1)%2)*.68;
   k.quad(k.at(south,x,ya,.153),k.at(south,x+.77,yb,.153),
     k.at(south,x+.77,yb+.044,.153),k.at(south,x,ya+.044,.153),clad,south.n);
 }
 for(let j=0;j<9;j++)k.boxF(south,2.64,.39+j*.65,4.05,.052,.109,.145,trim);
}
function tower(k:Kit){
 for(const [a,b] of [[west,[718.56,937.99]],[[718.63,944.53],westEnd]] as [V2,V2][]){
  const f=frame(k,a,b,[-1,0],.21);
  const start=a===west?2.55:0, w=a===west?4.79:4.76;
  k.boxF(f,start,8.18,w,28.12,-.12,0,clad);
  const t=a===west?start:start+w-1.08;
  for(let y=8.44;y<35;y+=2.98)grid(k,f,t,y,1.02,2.41,1,2);
 }
 for(const [a,b,n,top] of [
  [[721.49,931.47],[738.77,931.33],[0,-1],32.8],
  [[721.70,950.53],[738.95,950.39],[0,1],32.9],
  [[742.01,933.0],[742.98,949.1],[1,0],35.7]
 ] as [V2,V2,V2,number][]){
  const f=frame(k,a,b,n,.24);
  k.boxF(f,0,9.9,f.len,top-9.9,-.09,0,shadow);
  for(let i=0;i<4;i++){
    const t=i*f.len/4,w=f.len/4;
    k.boxF(f,t+.04,10.04,w*.48,top-10.065,-.07,.41,clad);
    for(let y=10.7;y<top-1.4;y+=2.95)grid(k,f,t+w*.51,y,w*.44,1.75,2,1);
    if(n[1]>0)k.boxF(f,t+.05,10.06,w*.47,.14,-.52,.44,trim);
  }
 }
 const crown=frame(k,[718.73,938.57],[718.78,943.59],[-1,0]);
 grid(k,crown,.04,36.37,4.92,2.8,4,2);
}
function fieldWing(k:Kit){
 const f=frame(k,garden,gardenEnd,[0,-1]);
 k.boxF(f,0,.035,f.len,6.65,-.10,0,brick);
 k.boxF(f,0,6.69,f.len,3.88,-.11,.11,clad);
 for(let i=0;i<8;i++){
  const x=1.52+4.17*i;
  grid(k,f,x,.66,1.53,1.39,2,1);grid(k,f,x,4.0,1.46,1.48,2,1);
  k.boxF(f,x-.31,6.75,2.17,3.72,.13,.31,clad);
  const upper={...f,o:k.at(f,0,0,.33)};
  grid(k,upper,x+.28,7.07,1.34,2.85,2,2);
  if(i%2===0)k.quad(k.at(f,x,.61,.22),k.at(f,x+1.7,.61,.22),k.at(f,x+1.7,.18,1.17),k.at(f,x,.18,1.17),trim);
 }
 grid(k,f,f.len-2.08,.10,1.45,2.56,2,1);grid(k,f,f.len-1.93,3.42,1.09,2.32,1,2);
 k.boxF(f,f.len-2.34,2.87,2.11,.15,-.05,1.09,trim);
 for(const [a,b,n] of [[east,eastEnd,[1,0]],[east,[776.97,932.43],[0,-1]],[eastEnd,[777.05,940.21],[0,1]]] as [V2,V2,V2][]){
   const g=frame(k,a,b,n,.24);k.boxF(g,0,.04,g.len,.56,-.14,0,brick);
   grid(k,g,.012,.61,g.len-.024,9.86,Math.max(3,Math.round(g.len/.92)),4);
   for(const y of [3.42,6.52])k.boxF(g,.015,y,g.len-.03,.16,.103,.18,trim);
 }
 // Free-standing header and pier in the open strip, beyond the residential
 // south edge. The approach remains visible behind the rectangular opening.
 const opening=frame(k,[778.30,942.5],[778.35,948.30],[1,0],0);
 k.boxF(opening,0,6.15,opening.len,1.69,-.61,0,brick);
 for(const x of [0,opening.len-.49])k.boxF(opening,x,.045,.49,6.10,-.60,0,brick);
}
const views:View[]=[
 {label:'Menal street front',cam:[686.0561,1.65,942.2054],look:[701.0384,8.8239,941.4778],fov:43.1000,imageSize:[600,800],ref:'west-menal.jpg'},
 {label:'Menal entrance detail',cam:[712.1050,2.1000,940.9136],look:[722.1049,2.9619,940.9703],fov:60.7010,imageSize:[800,600],ref:'west-door-menal.jpg'},
 {label:'SimonP southwest, podium gate and tower',cam:[691.4508,1.65,962.3201],look:[703.9282,9.1093,953.9946],fov:47.5308,imageSize:[595,800],ref:'southwest-simonp.jpg'},
 {label:'North garden and east bay',cam:[788,1.65,924.9],look:[768,5.1,932],fov:73,imageSize:[885,584],ref:'https://magazine.utoronto.ca/wp-content/uploads/2018/09/winter06.pdf#page=46'},
 {label:'Back Campus glass end and open frame',cam:[800,1.65,947.7],look:[777,6.1,939],fov:76,imageSize:[750,420],ref:'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT546_20050923_MorrisonHallResidence_017.jpg'},
 {label:'Russell north tower, winter from Robarts',cam:[680,41,837],look:[731,21,942],fov:76,imageSize:[1000,746],ref:'north-russell.jpg'},
 {label:'McGuinness signed portal, paired models',cam:[739.3466,1.57,982.4345],look:[741.4389,2.7872,974.7130],fov:29.1626,imageSize:[600,800],ref:'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhtpKS5ZhyphenhyphencIeytB6TIeS7-N8aD4VP_WZ0w7duF-Aa24yQiTpxx7WF5slDwKrM5xOKzb_YeDXjMgdeGNAXGibafQoR8NpRVGnBGzpIoULdh83hJyW_4ipnhn0CDujsex0sD1hIPgTFBdgOz/s1600/20180507_123609.jpg'},
 {label:'Wilson quad paired portal at walking height',cam:[744.8,1.7,978.4],look:[742.1,3.1,971],fov:56,imageSize:[1050,800],ref:'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhtpKS5ZhyphenhyphencIeytB6TIeS7-N8aD4VP_WZ0w7duF-Aa24yQiTpxx7WF5slDwKrM5xOKzb_YeDXjMgdeGNAXGibafQoR8NpRVGnBGzpIoULdh83hJyW_4ipnhn0CDujsex0sD1hIPgTFBdgOz/s1600/20180507_123609.jpg'}
];
function shell(k:Kit,parts:ModelCtx['parts']){
 const linkProfile=portalRoofs.find(p=>p.name==='Morrison Hall')!;
 const profiled=parts.flatMap(p=>p.h===linkProfile.h && p.r[0].length===linkProfile.points &&
   p.r[0][0]===linkProfile.start[0] && p.r[0][1]===linkProfile.start[1]
   ?linkProfile.pieces.map(piece=>({...p,...piece})): [p]);
 for(const p of profiled){
   // The two pairs are coincident survey records. The higher record
   // supplies each roof and perimeter once.
   if(p.h===6.9||p.h===10.5)continue;
   const floor=p.h>39.3?39.30:p.h>30?10.60:.02;
   const material=p.h>30?clad:brick;
   const inset=.018+(p.h%1)*.02;
   const r=p.r[0],count=r.length/2;
   let cx=0,cz=0;
   for(let i=0;i<r.length;i+=2){cx+=r[i]/count;cz+=r[i+1]/count;}
   const point=(x:number,z:number):V2=>{
     const len=Math.max(.05,Math.hypot(x-cx,z-cz));
     return [x+(cx-x)*inset/len,z+(cz-z)*inset/len];
   };
   for(let i=0;i<r.length;i+=2){
     const j=(i+2)%r.length,a=point(r[i],r[i+1]),b=point(r[j],r[j+1]);
     const f=k.edge(...a,...b,[(a[0]+b[0])/2-cx,(a[1]+b[1])/2-cz]);
     let y=floor;
     if(p.h===10.6&&Math.max(a[0],b[0])<717.50)y=3.56;
     if((p.h===10.6||p.h===7.4)&&Math.max(a[0],b[0])<718.78&&Math.min(a[1],b[1])>944.49)y=5.94;
     if(p.h>y&&f.len>.015)face(k,f,0,y,f.len,p.h-y,material);
   }
   for(let i=0;i<p.t.length;i+=6){
     const a=point(p.t[i],p.t[i+1]),b=point(p.t[i+2],p.t[i+3]),c=point(p.t[i+4],p.t[i+5]);
     const f=k.edge(...a,...b);if(f.len<.01)continue;
     const cv=k.at(f,0,p.h+.008);cv.x=c[0];cv.z=c[1];
     k.face([k.at(f,0,p.h+.008),k.at(f,f.len,p.h+.008),cv],'stucco:#91918d');
   }
 }
}
const model:BuildingModel={name:'Morrison Hall',overlay:false,views,facades:[
 {label:'St. George entrance projection',a:[717.27,938],b:[717.34,944.54],photos:3},
 {label:'North garden residential wall',a:garden,b:gardenEnd,photos:2},{label:'Back Campus projecting glass front',a:east,b:eastEnd,photos:2}],
 build(k,{parts}){shell(k,parts);podium(k);tower(k);fieldWing(k);}
};
export default model;
