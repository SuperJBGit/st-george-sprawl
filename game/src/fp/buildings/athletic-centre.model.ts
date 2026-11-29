import type { BuildingModel, View } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const concrete='stucco:#bcb8aa', fascia='stucco:#cbc7ba', seam='paint:#928c80';
const red='paint:#ad5454', redShade='paint:#92454a', shadow='paint:#47433e';
const bronze='paint:#6b4a41', rail='paint:#414743', liner='paint:#8a8071';
const outer=1.76, back=.28, parapet=20.62;
const nw:V2=[411.55,859.54], sw:V2=[411.51,929.98], ne:V2=[494.73,858.93], se:V2=[494.70,929.77];
const north='Harbord · arcade and recessed entrance', west='Spadina · slots and recessed west entry';
const corner='Harbord and Spadina · splayed corner pier';
const south='Classic · east entrance bay', southBand='Classic · upper red band and fins', east='Classic junction · upper corner return';

type Opening={a:number,b:number,base:number,top:number,kind:'entry'|'slot'|'glass'|'alcove'};
function opening(a:number,b:number,base:number,top:number,kind:Opening['kind']):Opening{return {a,b,base,top,kind};}
function plane(k:Kit,f:Frame,a:number,b:number,lo:number,hi:number,d:number,mat:string){
  k.quad(k.at(f,a,lo,d),k.at(f,b,lo,d),k.at(f,b,hi,d),k.at(f,a,hi,d),mat,f.n);
}
function openingFinish(k:Kit,f:Frame,o:Opening){
  const {a,b,base,top,kind}=o;
  // Shade and thickness through to the outer face of the arcade.
  k.quad(k.at(f,a,top,back),k.at(f,b,top,back),k.at(f,b,top,outer),k.at(f,a,top,outer),liner);
  for(const x of [a,b])k.quad(k.at(f,x,base,outer),k.at(f,x,base,back),k.at(f,x,top,back),k.at(f,x,top,outer),concrete);
  k.quad(k.at(f,a,base,outer),k.at(f,b,base,outer),k.at(f,b,base,back),k.at(f,a,base,back),liner);
  plane(k,f,a,b,base,top,back,shadow);
  if(kind==='slot'){
    for(let y=base+.11;y<top-.04;y+=.22){
      k.quad(k.at(f,a+.06,y,back+.10),k.at(f,b-.06,y,back+.10),
        k.at(f,b-.06,y+.14,back+.04),k.at(f,a+.06,y+.14,back+.04),redShade,f.n);
    }
    return;
  }
  if(kind==='alcove')return;
  const sill=base+(kind==='entry'?.14:.42), upper=top-.22, width=b-a-.22;
  laboratoryPane(k,f,a+.11,sill,width,upper-sill,back+.065,true);
  const panes=Math.max(2,Math.round(width/1.5));
  for(let i=0;i<=panes;i++)k.boxF(f,a+.08+width*i/panes,sill,.073,upper-sill,back+.075,back+.16,bronze);
  for(const y of [sill+.04,Math.min(upper-.24,sill+2.33),upper-.07])
    k.boxF(f,a+.10,y,width,.07,back+.17,back+.205,bronze);
  if(kind==='entry'){
    const transom=Math.min(top-.40,base+4.48);
    plane(k,f,a+.10,b-.10,transom-.46,transom,back+.235,bronze);
    for(const t of [a+.11,b-1.08])plane(k,f,t,t+.96,sill,transom-.47,back+.245,liner);
    for(const x of [a+width*.48,a+width*.52])k.boxF(f,x,base+.91,.044,.43,back+.22,back+.30,rail);
    for(let x=a+1.25;x<b-.8;x+=4.2)k.boxF(f,x,top-.085,.43,.05,outer-.67,outer-.42,'paint:#ead19c');
  }
}
function wall(k:Kit,f:Frame,a:number,b:number,openings:Opening[]){
  // Panel joints end at each opening. The dark inset plane remains inside the panel reveal.
  const head=12.05, panel=4.60, course=1.6;
  const xs=new Set([a,b]),ys=new Set([.025,head]);
  for(let x=a+panel;x<b-.12;x+=panel)xs.add(x);
  for(let y=course;y<head-.12;y+=course)ys.add(y);
  for(const o of openings){xs.add(o.a);xs.add(o.b);ys.add(o.base);ys.add(o.top);}
  const X=[...xs].sort((a,b)=>a-b),Y=[...ys].sort((a,b)=>a-b);
  for(let i=1;i<X.length;i++)for(let j=1;j<Y.length;j++){
    const l=X[i-1],r=X[i],bot=Y[j-1],top=Y[j],cx=(l+r)/2,cy=(bot+top)/2;
    if(openings.some(o=>cx>o.a && cx<o.b && cy>o.base && cy<o.top))continue;
    plane(k,f,l,r,bot,top,outer-.025,seam);
    const vJoint=l>a && Math.abs((l-a)/panel-Math.round((l-a)/panel))<.0001;
    const hJoint=Math.abs(bot/course-Math.round(bot/course))<.0001;
    plane(k,f,l+(vJoint?.021:0),r,bot+(hJoint?.029:0),top,outer,concrete);
  }
  for(const o of openings)openingFinish(k,f,o);
}
function upper(k:Kit,f:Frame,start:number,end:number,fins:number[],capStart=false,capEnd=false,metalStart=start){
  const lo=12.06, knee=14.75, soffit=17.53;
  // Corrugations follow the vertical back and continue on the sloped metal apron.
  const folds=Math.ceil((end-metalStart)/.29);
  for(let i=0;i<folds;i++){
    const l=metalStart+(end-metalStart)*i/folds,r=metalStart+(end-metalStart)*(i+1)/folds,m=(l+r)/2;
    for(const [a,b,d0,d1,mat] of [[l,m,0,.052,redShade],[m,r,.052,0,red]] as const){
      k.quad(k.at(f,a,knee,back+d0),k.at(f,b,knee,back+d1),k.at(f,b,soffit,back+d1),k.at(f,a,soffit,back+d0),mat,f.n);
      k.quad(k.at(f,a,lo,outer+d0),k.at(f,b,lo,outer+d1),k.at(f,b,knee,back+d1),k.at(f,a,knee,back+d0),mat,f.n);
    }
  }
  for(const x of fins){
    const w=.48;
    const profile=[[lo,outer+.15],[knee+.28,outer+.15],[soffit,outer+.15],[soffit,back-.04],[lo,back-.04]];
    for(const t of [x,x+w])k.face(profile.map(([y,d])=>k.at(f,t,y,d)),concrete,f.u);
    plane(k,f,x,x+w,lo,soffit,outer+.15,concrete);
  }
  k.boxF(f,start,soffit,end-start,parapet-soffit,back-.32,outer+.28,fascia);
  for(const y of [18.57,19.60])plane(k,f,start,end,y,y+.032,outer+.29,seam);
  // Corner closure uses separate side faces beyond the City ring.
  if(capStart||capEnd){
    const x=capStart?start:end;
    k.face([[lo,outer],[knee,back],[soffit,back],[soffit,outer]].map(([y,d])=>k.at(f,x,y,d)),concrete,f.u);
  }
}
function approach(k:Kit,f:Frame){
  // Low return and sloped accessible approach along the glazed Harbord threshold.
  const a=20.7,b=29.9,depth=3.24;
  k.quad(k.at(f,a,.30,back+.28),k.at(f,b,.045,back+.28),
    k.at(f,b,.045,depth),k.at(f,a,.30,depth),concrete);
  for(const x of [a,a+2.3,a+4.6,a+6.9,b]){
    const y=.30-.255*(x-a)/(b-a);
    k.boxF(f,x,y,.056,.92,depth-.065,depth,rail);
  }
  // The swim club's Harbord photograph shows closely spaced upright infill along this guard.
  for (let bay = 0; bay < 4; bay++) {
    const post = a + bay * 2.3;
    for (let picket = 1; picket < 12; picket++) {
      const x = post + picket * 2.3 / 12;
      const y = .30 - .255 * (x - a) / (b - a);
      k.boxF(f, x, y + .12, .026, .78, depth - .04, depth - .014, rail);
    }
  }
  for(const h of [.075,.92]){
    k.quad(k.at(f,a,.30+h,depth+.016),k.at(f,b,.045+h,depth+.016),
      k.at(f,b,.093+h,depth+.016),k.at(f,a,.348+h,depth+.016),rail,f.n);
  }
}
// World plan controls use the roof perimeter. Set the arcades immediately ahead of the retained City walls.
const model:BuildingModel={
 name:'Athletic Centre',overlay:true,
 facades:[
  {label:north,a:[420.23,859.48],b:[488.74,858.97],photos:4},{label:west,a:[411.55,865.38],b:[411.51,927.64],photos:4},
  {label:corner,a:[420.23,859.48],b:[411.55,865.38],photos:3},
  {label:south,a:[468,929.84],b:se,photos:1},{label:southBand,a:sw,b:se,photos:1},
  {label:east,a:se,b:[494.91,927.53],photos:1}
 ],
 views:registeredViews(),
 build(k){
  const n=k.edge(...nw,...ne,[0,-1]), w=k.edge(...nw,...sw,[-1,0]);
  const s=k.edge(...sw,...se,[0,1]), e=k.edge(...se,494.91,927.53,[1,0]);
  wall(k,n,8.68,77.2,[
   opening(10.3,18.65,.025,7.42,'glass'),opening(20.2,30.2,.025,7.42,'entry'),
   opening(33.8,44.4,.025,7.42,'glass'),opening(47.6,58.5,.025,7.42,'glass'),
   opening(61.6,71.0,5.74,8.17,'slot')]);
  wall(k,w,5.84,w.len,[
   opening(7.3,16.7,.025,7.42,'entry'),opening(17.9,33.4,4.75,7.48,'slot'),
   opening(36.5,47.0,4.75,7.48,'slot'),opening(36.7,47.15,.025,3.18,'alcove'),
   opening(50.6,w.len-1.3,4.75,7.48,'slot'),opening(50.8,61.7,.025,3.18,'glass')]);
  // The two unnamed City skirts meet here below the projecting rectangular roof.
  const cornerWall=k.edge(420.23,857.72,409.79,865.38,[-1,-1]);
  const chamfer={...cornerWall,o:cornerWall.o.clone().addScaledVector(cornerWall.n,-outer)};
  wall(k,chamfer,0,chamfer.len,[]);
  plane(k,chamfer,chamfer.len*.72,chamfer.len*.78,8.08,9.86,outer+.045,shadow);
  const cornerTopN=k.at(n,1.10,17.54,back+.13),cornerTopW=k.at(w,1.10,17.54,back+.13);
  const left=k.at(chamfer,0,12.046,outer),right=k.at(chamfer,chamfer.len,12.046,outer);
  const leftFold=k.at(n,8.68,14.76,back+.07),rightFold=k.at(w,5.84,14.76,back+.07);
  k.quad(left,right,rightFold,leftFold,concrete,chamfer.n);
  k.quad(leftFold,rightFold,cornerTopW,cornerTopN,concrete,chamfer.n);
  k.face([left,leftFold,k.at(n,8.68,17.53,back+.075),cornerTopN],concrete,n.n);
  k.face([right,rightFold,k.at(w,5.84,17.53,back+.075),cornerTopW],concrete,w.n);
  upper(k,n,-2.04,n.len,[.10,16.1,30.1,44.1,58.1,72.1],true,false,8.68);
  upper(k,w,0,w.len,[w.len-1.1],false,true,5.84);
  upper(k,s,-2.04,s.len+2.03,[.10,14.1,28.1,42.1,56.1,70.1],true);
  upper(k,e,0,e.len,[],false,true);
  wall(k,s,53.2,s.len+1.76,[opening(55.5,65,.025,6.48,'entry'),opening(67.0,75.4,5.02,7.15,'glass')]);
  // The central City roof stops at the named part. Close its extensions over the skirts.
  for(const [f,a,b] of [[n,0,n.len],[w,4.0,w.len]] as const){
    k.quad(k.at(f,a,parapet-.016,-4.0),k.at(f,b,parapet-.016,-4.0),
      k.at(f,b,parapet-.016,back-.33),k.at(f,a,parapet-.016,back-.33),fascia);
  }
  // Follow the two tapered ends of the Harbord skirt back to the named east edge.
  const eastSplay=k.edge(488.74,858.97,494.73,862.7,[1,-1]);
  wall(k,eastSplay,0,eastSplay.len,[]);
  approach(k,n);
  // The public art changes. Describe only the recessed frame from the 2014 frontage.
  k.boxF(w,18.4,.42,14.45,1.91,outer+.028,outer+.087,bronze);
  for(let i=0;i<4;i++){
    const x=18.58+i*3.49;
    plane(k,w,x,x+3.38,.57,2.18,outer+.10,['paint:#768991','paint:#8c8680','paint:#879799','paint:#9b877c'][i]);
  }
 }
};
export default model;

function registeredViews():View[]{
 return [
  {"label": "Harbord and Spadina · northwest intersection", "cam": [385, 1.72, 833], "look": [430, 11.6, 875], "fov": 60, "imageSize": [940, 626], "ref": "https://blogs.studentlife.utoronto.ca/lifeatuoft/files/2019/03/AC-levett-24-940x626.jpg"},
  {"label": "ACO · upper fins and lower arcades", "cam": [376, 1.75, 839], "look": [422, 11.5, 878], "fov": 66, "imageSize": [900, 389], "ref": "https://www.acotoronto.ca/images/buildings/Large/Mv9IVpCiUv.jpg"},
  {"label": "Spadina · west entrance and louvres", "cam": [376.6, 1.72, 878.0], "look": [412, 10.4, 885.4], "fov": 64, "imageSize": [960, 720], "ref": "https://commons.wikimedia.org/wiki/File:Near_the_intersection_of_Harbord_and_Spadina,_2014_04_01_%284%29.JPG_-_panoramio.jpg"},
  {"label": "Spadina · south return of the louvre band", "cam": [377.4, 1.72, 902.8], "look": [412.4, 10.8, 905.9], "fov": 68, "imageSize": [960, 720], "ref": "https://commons.wikimedia.org/wiki/File:Near_the_intersection_of_Harbord_and_Spadina,_2014_04_01_%285%29.JPG_-_panoramio.jpg"},
  {"label": "Harbord · winter approach toward the café and entry", "cam": [447.7, 1.65, 853.8], "look": [433.5, 3.37, 860.7], "fov": 69, "imageSize": [458, 387], "ref": "https://www.gomotionapp.com/canatsc/UserFiles/Image/QuickUpload/utac-info2_023827.pdf#page=3"},
  {"label": "Classic Avenue · approach from the east", "cam": [510, 1.68, 940.8], "look": [479.4, 8, 930.2], "fov": 65, "imageSize": [458, 387], "ref": "https://www.gomotionapp.com/canatsc/UserFiles/Image/QuickUpload/utac-info2_023827.pdf#page=3"},
  {"label": "Spadina · diagonal from Graduate House", "cam": [379.1, 1.78, 834.9], "look": [420.5, 9.5, 870.3], "fov": 65, "imageSize": [768, 574], "ref": "https://commons.wikimedia.org/wiki/File:Athletics_Centre_%285770380204%29.jpg"},
 ];
}
