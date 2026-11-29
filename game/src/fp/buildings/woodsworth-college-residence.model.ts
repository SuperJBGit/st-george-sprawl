import type { BuildingModel } from '../kit/models';
import type { Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

type Run={ label:string; a:V2; b:V2; out:V2; photos:number };
const run=(label:string,a:V2,b:V2,out:V2,photos:number):Run=>({label,a,b,out,photos});
const nw:V2=[714.79,439.48], sw:V2=[714.86,477.03], step:V2=[718.09,477.04];
const west=run('St. George · buff brick over glazed base',nw,sw,[-1,0],5);
const north=run('Bloor · west storefront and window stacks',nw,[744,439.485],[0,-1],3);
const cheek=run('Southwest · single wide return light',sw,step,[0,1],3);
const end=run('Southwest · recessed wing to southern tip',step,[718.11,485.38],[-1,0],2);
const tip=run('South · three exposed lights at St. George end',end.b,[723.9,485.385],[0,1],2);
const court=run('Court · inner face of east wing',[754.25,453.73],[754.31,485.41],[-1,0],3);
const courtReturn=run('Court · visible west glass return',[728.96,465.17],[729,485.39],[1,0],2);
const tower:V2[]=[[716.25,440.57],[723.72,440.68],[723.72,441.68],[738.96,441.70],[739.06,453.72],
  [737.33,453.72],[737.35,463.34],[728.96,463.34],[728.96,465.17],[717.36,465.06],[717.35,456.01],[716.43,456.01]];
const brick='longBrick:#dbc9a9,#c4b59e',dark='paint:#384249',steel='paint:#8e9a9b';
const pearl='paint:#a9babb',silver='paint:#b9c7c7',smoke='glass:#4f646f';
const frame=(k:Kit,r:Run)=>k.edge(...r.a,...r.b,r.out);
type Opening=readonly [centre:number,width:number];
// Station offsets in metres along the City wall, estimated from both corner views.
const westLights:Opening[]=[[2.58,2.52],[5.47,.49],[7.07,.68],[9.32,1.36],[11.75,.68],
 [13.62,.65],[15.34,.75],[17.55,1.04],[20.39,1.43],[23.06,.67],[25.07,.44],
 [27.64,2.71],[30.49,.66],[32.64,.96],[34.84,1.23]];
const northLights:Opening[]=[[2.82,1.44],[5.59,.71],[7.44,.52],[9.97,1.41],[12.67,.62],
 [14.50,.72],[16.68,.81],[19.49,2.53],[22.18,.61],[24.06,.60],[26.34,1.41],[28.47,.67]];
const courtLights:Opening[]=[[1.85,1.59],[4.94,.86],[7.31,1.16],[10.39,2.58],
 [13.47,.58],[15.52,1.08],[18.22,1.48],[21.19,1.56],[24.16,.91],[26.64,2.59],[29.55,.51]];

function podium(k:Kit,r:Run,lights:readonly Opening[]){
 const f=frame(k,r),top=12.99,base=3.14,lo=4.50,hi=12.47;
 // An opaque backing screens the generic windows. Glass stays behind the soffit.
 const n=Math.ceil(f.len/1.83);
 for(let i=0;i<n;i++){
   const x=i*f.len/n,w=f.len/n;
   if((i%9===4 || i%9===5) && r!==court)k.boxF(f,x+.012,.08,w-.024,base-.09,.22,.30,pearl);
   else if(i%8===1 || i%8===2) k.boxF(f,x+.012,.08,w-.024,base-.09,.22,.30,'glass:#374b4c');
   else laboratoryPane(k,f,x+.012,.08,w-.024,base-.09,.30,true);
   k.boxF(f,x+.007,.08,.046,base-.09,.32,.372,dark);
 }
 k.boxF(f,0,base,f.len,lo-base-.004,.21,.92,brick);
 k.boxF(f,0,hi+.004,f.len,top-hi-.004,.21,.92,brick);
 let last=0;
 for(const [c,w] of lights){
   const x=c-w/2;
   k.boxF(f,last,lo,x-last,hi-lo,.20,.92,brick);
   for(let j=0;j<3;j++){
     const y=lo+j*(hi-lo)/3,h=(hi-lo)/3;
     laboratoryPane(k,f,x+.013,y+.018,w-.026,h-.033,.40,false);
     k.boxF(f,x+.014,y+h-.48,w-.028,.36,.414,.442,'paint:#607275');
     k.boxF(f,x+.007,y+h-.095,w-.014,.070,.44,.51,dark);
     if(w>1.35)k.boxF(f,c-.023,y+.02,.046,h-.14,.45,.49,dark);
   }
   k.boxF(f,x+.01,lo,w-.02,.055,.42,.88,steel);
   last=c+w/2;
 }
 k.boxF(f,last,lo,f.len-last,hi-lo,.20,.92,brick);
 k.boxF(f,.005,top+.004,f.len-.01,.072,.22,.95,'paint:#b6afa3');
}

function wrappedCorner(k:Kit,r:Run,t:number,q:Run,s:number){
 const a=frame(k,r),b=frame(k,q);
 for(const [y,h,d,m] of [[.08,3.05,.30,smoke],[3.14,9.85,.92,brick],[12.995,.071,.95,steel]] as const){
   k.quad(k.at(a,t,y,d),k.at(b,s,y,d),k.at(b,s,y+h,d),k.at(a,t,y+h,d),m);
 }
}
function towerWall(k:Kit,index:number){
 const a=tower[index],b=tower[(index+1)%tower.length],f=k.edge(...a,...b);
 const horizontal=[0,6,11].includes(index);
 const courtFlank=index===5;
 if(index===3)return f;
 // The two eastern planes appear in court views. Limit the fine grid there.
 const bays=Math.max(1,Math.round(f.len/(courtFlank?2.12:1.52)));
 const pitch=f.len/bays,floor=(52.4-13.09)/13,depth=.46;
 for(let j=0;j<13;j++){
   const y=13.09+j*floor;
   for(let i=0;i<bays;i++){
     const x=i*pitch;
     laboratoryPane(k,f,x+.007,y+.01,pitch-.014,floor-.024,depth,false);
     if(horizontal){
       k.boxF(f,x+.014,y+.12,pitch-.028,.72,depth+.015,depth+.039,silver);
       if((i+j)%4===1)k.boxF(f,x+.055,y+1.02,pitch-.11,.13,depth+.048,depth+.105,dark);
     }else{
       const width=pitch*(j%2?.57:.43),start=x+(j%2?pitch-width-.014:.014);
       k.boxF(f,start,y+.17,width-.022,floor-.35,depth+.016,depth+.04,i%3===0?silver:pearl);
     }
     k.boxF(f,x+.003,y+.02,.043,floor-.06,depth+.046,depth+.084,dark);
   }
   k.boxF(f,.002,y+.015,f.len-.004,.113,depth+.042,depth+.11,dark);
   if(horizontal)k.boxF(f,.003,y+floor-.37,f.len-.006,.072,depth+.045,depth+.108,steel);
 }
 return f;
}
function towerScreen(k:Kit){
 const p:V2[]=[[716.25,440.57],[723.72,440.68],[723.80,455.96],[716.43,456.01]];
 k.prismOut(p,52.44,54.23,pearl,steel);
 for(let i=0;i<p.length;i++){
   const f=k.edge(...p[i],...p[(i+1)%p.length]);
   for(let j=.22;j<f.len-.08;j+=1.44)k.boxF(f,j,52.49,.05,1.67,.01,.06,steel);
   k.boxF(f,.008,54.09,f.len-.016,.10,.015,.08,steel);
 }
 const lantern={cx:722.4,cz:480.5,w:5.4,d:6.3};
 k.box(lantern,12.95,14.07,pearl,steel);
 for(const side of ['-x','+z'] as const){
   const f=k.side(lantern,side);
   for(let x=.18;x<f.len-.03;x+=1.05) k.boxF(f,x,13.02,.043,.99,.012,.046,steel);
 }
 const southScreen={cx:723.46,cz:461.2,w:10.35,d:5.72,rot:.009};
 k.box(southScreen,52.45,53.72,pearl,steel);
 const sf=k.side(southScreen,'+z');
 for(let x=.24;x<sf.len-.1;x+=1.45)k.boxF(sf,x,52.49,.04,1.17,.012,.052,steel);
}

const aco='https://acotoronto.ca/images/buildings/Large/';
const model:BuildingModel={
 name:'Woodsworth College Residence',overlay:true,
 facades:[west,north,cheek,end,tip,court,courtReturn,
 run('Tower · Bloor patterned bays',tower[2],tower[3],[0,-1],3),
 run('Tower · St. George horizontal ribbons',tower[0],tower[11],[-1,0],4),
 run('Tower · south patterned bays',tower[9],tower[8],[0,1],3)].map(({label,a,b,photos})=>({label,a,b,photos})),
 views:[
  {label:'ACO · northwest corner at Bloor',ref:aco+'PUOFfANdTD.jpg',cam:[689.8,2.05,402.5],look:[719.1,22.7,443.1],fov:45,imageSize:[635,850]},
  {label:'ACO · southwest from St. George',ref:aco+'Woodsworth2.jpg',cam:[690.0,1.73,492.8],look:[719.6,22.7,461.0],fov:46,imageSize:[600,800]},
  {label:'Tom Arban · podium and west tower',ref:'https://images.squarespace-cdn.com/content/v1/58811ba703596e4e5107e3a4/1559942356251-2RD9Q9N4UZ6GQK9E9V0Q/gh3-Woodsworth-Corner.jpg',cam:[682.2,2.1,425.6],look:[719,20.2,454.3],fov:51,imageSize:[570,850]},
  {label:'University archive · courtyard wing',ref:'https://exhibits.library.utoronto.ca/files/fullsize/2bb4f3f125832ee75be2b4c839b1657a.jpg',cam:[738,19.4,459.0],look:[752.3,6.7,472.1],fov:67,imageSize:[533,800]},
 ],
 build(k){
   podium(k,west,westLights);podium(k,north,northLights);
   podium(k,cheek,[[1.39,1.41]]);podium(k,end,[]);
   podium(k,tip,[[1.5,1.14],[3.35,.56],[4.92,.76]]);
   podium(k,court,courtLights);
   const inner=frame(k,courtReturn);
   const count=11;
   for(let i=0;i<count;i++)laboratoryPane(k,inner,i*inner.len/count+.012,.11,inner.len/count-.024,3,.40,true);
   wrappedCorner(k,west,0,north,0);
   wrappedCorner(k,west,frame(k,west).len,cheek,0);
   wrappedCorner(k,end,frame(k,end).len,tip,0);
   // The southern turn is concave; intersecting offset planes already close it.
   const frames=tower.map((_,i)=>towerWall(k,i));
   for(let i=0;i<frames.length;i++){
     if(i===2 || i===3)continue;
     const f=frames[i],g=frames[(i+1)%frames.length];
     k.quad(k.at(f,f.len,13.09,.46),k.at(g,0,13.09,.46),k.at(g,0,52.4,.46),k.at(f,f.len,52.4,.46),steel);
   }
   towerScreen(k);
 }
};
export default model;
