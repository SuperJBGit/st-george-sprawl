import type { BuildingModel, View } from '../kit/models';
import type { Frame } from '../kit/kit';

const view=(i:number,label:string,cam:View['cam'],look:View['look'],fov:number,w:number,h:number):View=>
 ({label,cam,look,fov,imageSize:[w,h],ref:'map-pipeline/reference/photos/goldring-centre/builder-review/sources/'+i+'.jpg'});
const model:BuildingModel={
 name:'Goldring Centre',overlay:true,
 views:[
 view(0,'Varsity dusk',[925,6,519],[809,21,519],39,960,703),
 view(5,'Doors Open',[819,1.7,553],[809,5.5,543],96,960,540),
 view(8,'North lobby',[831,2,474],[809,8,499],92,960,640),
 view(6,'South shoulder',[830,2,564],[808,9,536],82,960,640),
 view(15,'Student Laneway',[770,1.7,493],[769.8,4.1,511],57,680,761),
 view(17,'Stadium aerial',[897,52,453],[793,16,518],58,960,640)],
 facades:[
 {label:'Devonshire fitness glass',a:[808.58,485.58],b:[808.83,536.75],photos:5},
 {label:'Sports doors',a:[808.83,536.75],b:[808.89,552.5],photos:2},
 {label:'Legacy lobby',a:[808.46,470.8],b:[808.58,485.58],photos:3},
 {label:'South screen',a:[808.89,552.5],b:[775.36,552.56],photos:2},
 {label:'Lane fins',a:[775.27,491],b:[775.29,532.38],photos:2},
 {label:'Kruger return',a:[775.29,532.38],b:[775.36,552.56],photos:1},
 {label:'North upper core',a:[775.27,484.79],b:[808.25,485.14],photos:2}],
 build(k){
 const e=k.edge(808.58,485.58,808.89,552.5,[1,0]), west=k.edge(775.27,491,775.36,552.56,[-1,0]);
 const ink='paint:#202329',fin='paint:#414348',steel='paint:#899799',white='paint:#e4e2d9',glass='glass:#588493';
 function box(f:Frame,t:number,y:number,w:number,h:number,a:number,b:number,m=ink){k.boxF(f,t,y,w,h,a,b,m)}
 function strip(a:number,y:number,b:number,z:number,h:number,d:number,m:string,back=d-.08){
  const p=[[a,y],[b,z],[b,z+h],[a,y+h]];
  const pts=(v:number)=>p.map(([x,u])=>k.at(e,x,u,v));
  const outer=pts(d),inner=pts(back);
  k.face(outer,m,e.n);
  for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(inner[i],inner[j],outer[j],outer[i],m)}
 }
 function screen(f:Frame,t:number,w:number,y:number,h:number,n:number){
  box(f,t,y,w,h,.31,.56);
  for(let i=0;i<n;i++)box(f,t+i*w/n,y,.105,h,.565,.84);
  for(let i=.09;i<h;i+=.19)box(f,t,y+i,w,.062,.58,.735,fin);
 }
 function doors(f:Frame,t:number,n:number){
  for(let i=0;i<n;i++){
   const u=t+i*1.13;
   box(f,u,.04,1.11,2.37,.53,.61,'glass:#304750');
   for(const x of [u,u+1.025])box(f,x,.03,.085,2.42,.62,.73,fin);
   for(const y of [.07,1,2.31])box(f,u+.09,y,.93,.091,.625,.72,steel);
   box(f,u+(i%2?.18:.9),.86,.04,.63,.745,.82,white);
  }
  box(f,t-.12,2.48,1.13*n+.24,.27,.58,.94);
  box(f,t-.14,.01,n*1.13+.28,.048,.76,1.42,steel);
 }
 // Continuous curtain wall. Interior trusses sit behind the outer cap grid.
 box(e,0,.02,66.93,10.82,.29,.49,'glass:#294354');
 for(let i=0;i<15;i++)box(e,9+i*3.05,3.22,3.03,.39,.5,.54,steel);
 for(const y of [4.65,8.94])box(e,8,y,49,.16,.55,.59,white);
 for(const t of [0,66.27])box(e,t-.02,.01,.71,20.36,-.23,1.77);
 box(e,66.99,.04,.54,20.29,-.9,1.74);
 box(e,-.43,7.91,.42,12.41,-.91,1.68);
 box(e,0,20.36,66.92,.066,-.13,1.2);
 box(e,0,10.69,66.91,.15,.57,1.65);
 for(let i=0;i<44;i++){
  const t=i*66.93/44,y=t<8||t>58?2.8:.12;
  box(e,t,y,.059,10.74-y,.51,.58,fin);
 }
 for(let i=0;i<7;i++){
  const t=10+i*6.65;
  strip(t,10.2,t+3.3,2.6,1.16,.69,white);
  strip(t+3.3,2.6,t+6.65,10.2,1.16,.69,white);
 }
 for(let i=0;i<17;i++){const y=i<2||i===16?2.81:.3;box(e,4+i*3.55,y,.083,10.74-y,.78,.91,ink);}
 for(let i=0;i<11;i++){
  const y=.7+i*.96,a=10-Math.max(0,y-2.64)*.94,b=55+(y-.55)*1.2;
  box(e,a,y,b-a,.054,.925,.99);
 }
 for(const t of [3.1,7.95,58.8,65.94])box(e,t,.07,.14,2.72,.57,1.28);
 for(const t of [4,5.3,6.6,60,61.4,62.8,64.2]){
  box(e,t,2.78,.88,.08,.75,1.2,steel);
  box(e,t+.1,2.745,.68,.03,.84,1.09,white);
 }
 for(const [a,y,b,z] of [[3,10.1,10,2.64],[10,2.64,22,2.64],[22,2.64,40,.55],[40,.55,55,.55],[55,.55,66.5,10.1]]){
  strip(a,y,b,z,.51,1.67,ink,.74);
  strip(a,y+.51,b,z+.51,.085,1.7,steel);
 }
 box(e,0,0,2.96,10.8,.53,1.71);
 box(e,66.52,0,.43,10.81,.55,1.73);
 doors(e,59,6);doors(e,3.25,4);
 screen(e,0,66.93,10.86,3.39,22);
 box(e,0,14.26,66.93,1.47,.32,.61,'glass:#93a7ac');
 for(let i=0;i<57;i++)box(e,i*1.17,14.27,.076,1.44,.64,.78);
 screen(e,0,66.93,15.75,4.6,22);
 box(e,58,14.255,8.93,1.48,.8,.92);
 screen(e,-14.78,14.74,.04,7.79,5);
 const south=k.edge(808.89,552.5,775.36,552.56,[0,1]);
 screen(south,0,33.53,7.85,12.5,11);
 screen(south,0,5.98,.03,7.78,2);
 screen(k.edge(775.27,484.79,808.25,485.14,[0,-1]),0,32.98,7.92,9.14,11);
 box(west,4.03,.055,37.27,.71,.52,.63,'concrete:#9f9c92');
 box(west,0,.06,41.32,3.47,.32,.51,'glass:#354753');
 doors(west,1,2);
 for(let i=0;i<26;i++)box(west,4+i*1.44,.08,.093,3.4,.56,.72);
 screen(west,0,41.34,3.55,5.6,14);
 box(west,0,9.18,41.34,1.63,.32,.57,glass);
 for(let i=0;i<27;i++)box(west,i*1.52,9.2,.08,1.56,.59,.72);
 screen(west,0,41.34,10.84,6.2,14);
 screen(west,41.39,20.15,7.9,12.43,7);
 for(const [f,t,w] of [[west,6,9],[west,17,9],[west,28,9],[e,15,19]] as const){
  box(f,t,.06,w,1.05,2.12,2.17,'glass:#83a8ac');
  box(f,t,1.12,w,.046,2.08,2.21,steel);
  for(let i=0;i<w;i+=1.5)box(f,t+i,.05,.036,1.06,2.18,2.22,steel);
  for(const x of [t,t+w])box(f,x,.065,.04,1.03,1.02,2.09,glass);
 }
 }};
export default model;