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
const court=run('Court · inner face of east wing',[754.267,462.70],[754.31,485.41],[-1,0],3);
const courtReturn=run('Court · visible west glass return',[728.96,465.17],[729,485.39],[1,0],2);
const tower:V2[]=[[716.25,440.57],[723.72,440.68],[723.72,441.68],[738.96,441.70],[739.06,453.72],
  [737.33,453.72],[737.35,463.34],[728.96,463.34],[728.96,465.17],[717.36,465.06],[717.35,456.01],[716.43,456.01]];
const brick='longBrick:#ebd8b6,#cec1aa',dark='paint:#384249',steel='paint:#8e9a9b';
const pearl='paint:#a9babb',silver='paint:#b9c7c7',smoke='glass:#4f646f';
const frame=(k:Kit,r:Run)=>k.edge(...r.a,...r.b,r.out);
type Opening=readonly [centre:number,width:number];
// Station offsets in metres along the City wall, estimated from both corner views.
const westLights:Opening[]=[[2.58,2.52],[5.47,.49],[7.07,.68],[9.32,1.36],[11.75,.68],
 [13.62,.65],[15.34,.75],[17.55,1.04],[20.39,1.43],[23.06,.67],[25.07,.44],
 [27.64,2.71],[30.49,.66],[32.64,.96],[34.84,1.23]];
const northLights:Opening[]=[[2.82,1.44],[5.59,.71],[7.44,.52],[9.97,1.41],[12.67,.62],
 [14.50,.72],[16.68,.81],[19.49,2.53],[22.18,.61],[24.06,.60],[26.34,1.41],[28.47,.67]];
// Projected jamb stations along the courtyard, measured from the two university views.
const courtJambs:Opening[]=[[462.70,463.86],[464.85,465.41],[466.00,466.97],[468.00,469.40],
 [471.44,472.86],[474.31,475.27],[476.46,479.80],[481.62,482.17]];
const courtLights:Opening[]=courtJambs.map(([a,b])=>[(a+b)/2-court.a[1],b-a]);

type GlassBand=readonly [end:number,material:string];
const clear='glass:#354c44',frit='litSurface:#9eafa7',shadowGlass='glass:#233336';
function baseGlass(k:Kit,r:Run,base:number){
 const f=frame(k,r);
 // The three pale fields on St. George are registered to the 2004 sidewalk view.
 // Horizontal joints within each field are not discernible at this distance.
 const bands:readonly GlassBand[]=r===west
   ? [[4.45,clear],[8.15,frit],[22.20,shadowGlass],[26.50,frit],[34.35,clear],[f.len,frit]]
   : r===cheek ? [[1.90,frit],[f.len,clear]] : [[f.len,r===court?clear:shadowGlass]];
 let left=0;
 for(const [right,material] of bands){
   const count=Math.max(1,Math.round((right-left)/1.75)),pitch=(right-left)/count;
   for(let i=0;i<count;i++){
     const t=left+i*pitch;
     // The lighter strip is the visible sill rail under the glazed wall.
     const glass=material===clear && i%3===1?'glass:#52625a':material;
     k.boxF(f,t+.009,.08,pitch-.018,base-.09,.22,.30,glass);
     k.boxF(f,t+.018,.105,pitch-.036,.075,.307,.345,steel);
     k.boxF(f,t+.002,.09,.040,base-.12,.305,.355,dark);
   }
   left=right;
 }
}
function podium(k:Kit,r:Run,lights:readonly Opening[]){
 const f=frame(k,r),top=12.99,base=3.14,lo=4.50,hi=12.47;
 baseGlass(k,r,base);
 k.boxF(f,0,base,f.len,lo-base-.004,.21,.92,brick);
 k.boxF(f,0,hi+.004,f.len,top-hi-.004,.21,.92,brick);
 let last=0;
 for(const [c,w] of lights){
   const x=c-w/2;
   if(x-last>.001)k.boxF(f,last,lo,x-last,hi-lo,.20,.92,brick);
   const street=r===west || r===north || r===cheek || r===lane || r===bloorEast;
   const recess=street ? (w<1.1?.74:.65) : r===court && w<1.05 ? .80 : .46;
   for(let j=0;j<3;j++){
     const y=lo+j*(hi-lo)/3,h=(hi-lo)/3;
     const courtyard=r===court;
     if(courtyard){
       const glazing=w<.7?'glass:#1f312c':j===1?'glass:#5d7476':'glass:#435956';
       k.boxF(f,x+.018,y+.018,w-.036,h-.034,recess-.035,recess,glazing);
       const jamb='paint:#687457';
       k.quad(k.at(f,x+.006,y+.021,recess+.004),k.at(f,x+.006,y+.021,.895),
         k.at(f,x+.006,y+h-.024,.895),k.at(f,x+.006,y+h-.024,recess+.004),jamb);
       k.quad(k.at(f,x+w-.006,y+.021,.895),k.at(f,x+w-.006,y+.021,recess+.004),
         k.at(f,x+w-.006,y+h-.024,recess+.004),k.at(f,x+w-.006,y+h-.024,.895),jamb);
       if(w>1.2)k.boxF(f,x+.025,y+.73,w-.05,.035,recess+.003,recess+.027,dark);
     }else if(r===bloorEast || r===lane){
       k.boxF(f,x+.013,y+.018,w-.026,h-.033,recess-.042,recess,'glass:#334245');
     }else{
       laboratoryPane(k,f,x+.013,y+.018,w-.026,h-.033,recess,false);
     }
     k.boxF(f,x+.014,y+h-.48,w-.028,.36,recess+.014,recess+.042,courtyard && w<.7?dark:courtyard?'litSurface:#778985':'paint:#768381');
     k.boxF(f,x+.007,y+h-.095,w-.014,.070,recess+.045,recess+.090,dark);
     if(w>1.35)k.boxF(f,c-(courtyard?.10*w:0)-.026,y+.02,.052,h-.14,recess+.046,recess+.081,dark);
   }
   k.boxF(f,x+.01,lo,w-.02,.055,recess+.012,.88,steel);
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
 // KartaView 168751133 resolves the missing east plane above the Bloor
 // podium. Carry the staggered screen to the first step, without a new interval.
 if(index===3){
   const floor=(52.4-13.09)/13,pitch=f.len/8;
   k.boxF(f,0,13.08,f.len,39.34,-.07,.388,dark);
   for(let j=0;j<13;j++){
     const y=13.09+j*floor;
     k.boxF(f,0,y,f.len,.11,.39,.55,dark);
     for(let i=0;i<8;i++){
       const t=i*pitch;
       k.boxF(f,t+.013,y+.123,pitch-.026,floor-.136,.38,.453,'glass:#334344');
       k.boxF(f,t+.017,y+.119,.044,floor-.127,.454,.501,dark);
       if(j===12)continue;
       const shift=j%2?.079:.716;
       k.boxF(f,t+shift,y+.195,.684,floor-.29,.454,.482,'paint:#899b98');
     }
   }
   return f;
 }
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

// City 711. Only the exposed first length of the outward east wall is registered.
const bloorEast=run('Bloor east to lane corner', north.b,[768.82,439.49],[0,-1],3);
const lane=run('Outer east near Bloor',bloorEast.b,[768.84,452.08],[1,0],2);
// Measured from the NE arris toward St George, using 168751135 and 137.
const fromCorner:Opening[]=[[1.42,.91],[2.73,.51],[4.33,1.56],[5.91,.52],
 [7.21,.82],[9.21,1.42],[11.1,.54],[12.49,.65],[14.35,1.47],
 [16.23,.6],[17.68,.72],[19.83,1.45],[22.03,.71],[23.79,.52]];
const bloorLights:Opening[]=fromCorner.map(([c,w]):Opening=>[24.82-c,w]).reverse();
const laneLights:Opening[]=[[3.21,1.11],[6.18,1.15],[8.19,.79],[9.63,.47],[10.89,.65],[12.05,.46]];
function northeast(k:Kit){
 for(const [r,openings] of [[bloorEast,bloorLights],[lane,laneLights]] as const){
   const f=frame(k,r);
   // Close the thin seams between panes and provide a continuous plinth and soffit.
   k.boxF(f,0,.002,f.len,3.15,-.09,.195,dark);
   k.boxF(f,0,3.15,f.len,9.832,-.08,.165,dark);
   k.boxF(f,0,3.107,f.len,.027,.17,.909,'paint:#726f68');
   podium(k,r,openings);
 }
 const x=768.82,z=439.49;
 function cap(d:number,y:number,h:number,m:string){
   const p:V2[]=[[x-.018,z+.016],[x-.018,z-d],[x+d,z-d],[x+d,z+.016]];
   k.prism(p,y,y+h,m,m);
   const f=frame(k,bloorEast);
   k.face(p.map(([u,v])=>k.at(f,0,y,0).set(u,y,v)),y===3.11?'paint:#726f68':m,f.u.clone().set(0,-1,0));
 }
 cap(.31,.003,3.107,shadowGlass);
 cap(.927,3.11,9.879,brick);
 cap(.958,12.989,.08,steel);
 // Survey tree 1341 is already in the model. Low bed only, behind walk 2169.
 const stone='paint:#726e64';
 k.ngon(759.24,434.94,.55,.008,.406,stone,14,stone);
 k.ngon(759.24,434.94,.486,.406,.423,'paint:#413b32',14,'paint:#413b32');
}

const aco='https://acotoronto.ca/images/buildings/Large/';
const model:BuildingModel={
 name:'Woodsworth College Residence',overlay:true,
 facades:[west,north,bloorEast,lane,cheek,end,tip,court,courtReturn,
 run('Tower · Bloor patterned bays',tower[2],tower[3],[0,-1],3),
 run('Tower · St. George horizontal ribbons',tower[0],tower[11],[-1,0],4),
 run('Tower · south patterned bays',tower[9],tower[8],[0,1],3)].map(({label,a,b,photos})=>({label,a,b,photos})),
 views:[
  {label:'ACO · northwest corner at Bloor',ref:aco+'PUOFfANdTD.jpg',cam:[693.834, 1.72, 399.333],look:[703.477, 9.74, 414.912],fov:41.69,imageSize:[635,850]},
  {label:'ACO · southwest from St. George',ref:aco+'Woodsworth2.jpg',cam:[690.0,1.73,492.8],look:[719.6,22.7,461.0],fov:46,imageSize:[600,800]},
  {label:'Tom Arban · podium and west tower',ref:'https://images.squarespace-cdn.com/content/v1/58811ba703596e4e5107e3a4/1559942356251-2RD9Q9N4UZ6GQK9E9V0Q/gh3-Woodsworth-Corner.jpg',cam:[682.2,2.1,425.6],look:[719,20.2,454.3],fov:51,imageSize:[570,850]},
  {label:'University archive · courtyard wing',ref:'https://exhibits.library.utoronto.ca/files/fullsize/2bb4f3f125832ee75be2b4c839b1657a.jpg',cam:[729.828, 13.096, 464.723],look:[747.265, 5.506, 470.917],fov:58.176,imageSize:[533,800]},
  {label:'Frederika Eilers, 2004 - sidewalk podium crop',ref:'eilers-2004-southwest-podium.jpg',cam:[688.653, 1.453, 508.337],look:[700.606, 3.45, 492.427],fov:40.114,imageSize:[960,622]},
  {label:'University Planning - court terminal pier',ref:'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT736_20010505_WoodsworthCollegeResidence_4228-746x420.jpg',cam:[741.45, 13.867, 455.123],look:[742.455, 8.961, 474.486],fov:74.191,imageSize:[746,420]},
  {"label":"Bloor 6","ref":"168751133.jpg","cam":[813.83,1.58,419.55],"look":[784,9.1,422.79],"fov":69.21,"imageSize":[1280,720]},
  {"label":"Bloor 7","ref":"168751135.jpg","cam":[797.09,1.58,417.89],"look":[767.26,8.73,421.02],"fov":69.18,"imageSize":[1280,720]},
  {"label":"Bloor 8","ref":"168751137.jpg","cam":[778.84,1.58,419.77],"look":[748.97,8.75,422.52],"fov":69.18,"imageSize":[1280,720]},
  {"label":"Low east","ref":"168751133.jpg","cam":[777,1.16,432],"look":[768,3,440],"fov":92,"imageSize":[900,600]},
  {"label":"Low west","ref":"168751137.jpg","cam":[745,1.16,433],"look":[758,3.2,439],"fov":92,"imageSize":[900,600]},
  {"label":"Under corner","ref":"168751135.jpg","cam":[771,0.62,437],"look":[768.6,3.44,439.4],"fov":92,"imageSize":[900,600]},
  {"label":"Outer return","ref":"168751133.jpg","cam":[775,1.48,441],"look":[769,5,445],"fov":92,"imageSize":[900,600]},
 ] ,
 build(k){
   northeast(k);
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

     const f=frames[i],g=frames[(i+1)%frames.length];
     k.quad(k.at(f,f.len,13.09,.46),k.at(g,0,13.09,.46),k.at(g,0,52.4,.46),k.at(f,f.len,52.4,.46),steel);
   }
   towerScreen(k);
 }
};
export default model;
