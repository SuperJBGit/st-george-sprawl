import type { BuildingModel, View } from '../kit/models';
import type { Kit, Frame } from '../kit/kit';

const walls = [
 ['Charles limestone',1309.3,580.41,1296.01,580.11,2],
 ['Entrance west-facing picture bay',1296.01,580.11,1295.94,574.08,1],
 ['Entrance inner limestone',1295.11,574.09,1295.1,573.1,1],
 ['Signed atrium',1295.11,574.09,1286.9,574.15,1],
 ['Atrium west jamb',1286.9,574.15,1286.89,574.73,1],
 ['Wymilwood raised walk',1286.89,574.73,1261.23,575.14,2],
 ['Wymilwood stair',1260.62,576.47,1248.41,580.55,1],
 ['East limestone and glazed slot',1309.01,550.21,1309.3,580.41,2],
 ['North end of addition',1295.65,550.35,1309.01,550.21,2],
 ['Court picture bay',1295.74,557.5,1295.65,550.35,1],
 ['Court atrium',1286.09,561,1294.9,559.5,1],
 ['Court five lights',1266.47,557.56,1285.99,557.32,1],
 ['Court gables',1260.83,543.02,1261.19,561.28,1],
 ['Court stone cheek',1285.99,557.32,1285.99,560.79,1],
 ['Court inset',1294.9,559.5,1294.9,557.51,1]
] as const;
const facades=walls.map(([label,x,z,X,Z,photos])=>({label,a:[x,z] as [number,number],b:[X,Z] as [number,number],photos}));
const views:View[]=[];
function view(label:string,cam:[number,number,number],look:[number,number,number],fov:number,i?:number,h=500){
 views.push({label,cam,look,fov,imageSize:[760,h],...(i===undefined?{}:{ref:'../map-pipeline/reference/photos/goldring-student-centre/builder-review/ref'+i+'.jpg'})});
}
view('Charles signed entry',[1286.8,1.6,586],[1292,5.1,575],88,0,503);
view('Charles southeast',[1320,1.6,593],[1309,6.1,580],83,1,498);
view('North lane',[1326,1.6,539],[1305,6.8,559],80,3,527);
view('Court from north',[1278,1.65,524],[1278,6.1,557],91,4,306);
view('Raised walk looking west',[1283,1.55,583],[1276,4.8,574],91,5,504);
view('Stair looking northwest',[1257,1.55,590],[1255,4,577],84,6,504);
view('Under canopy',[1294,1.18,578],[1289,2.8,574],90);
view('Charles west approach',[1267,1.18,580],[1285,3.5,574],82);
view('Charles east approach',[1300,1.18,586],[1274,3.6,575],78);
view('East walk northbound',[1313,1.18,582],[1309,3.6,570],80);
view('East walk southbound',[1314,1.18,549],[1309,3.4,567],75);
view('North return eastbound',[1293,1.18,545],[1304,3.5,551],83);
view('North return westbound',[1311,1.18,545],[1301,3.5,550],83);
view('Court southeast',[1265,1.18,546],[1286,4,558],89);
view('Court southwest',[1291,1.18,547],[1266,4,553],86);
view('Court under corner',[1288,1.18,551],[1296,4.2,555],88);
view('Walk soffit',[1264,1.18,578],[1276,3.4,574],88);
view('Stair reverse',[1248,1.18,588],[1259,3,576],80);
view('Entrance corner underside',[1290,1.18,583],[1296,4,578],84);

const rock='concrete:#ddcfb8', fleck='concrete:#ad9b83', light='concrete:#eee4cf',
 brick='brick:#8b493a,#ac8371', iron='paint:#332e2b', sash='paint:#654336',
 silver='paint:#aca999', glass='glass:#314c58', low='glass:#172c30', trim='paint:#dbd6bd';
function build(k:Kit){
 const edge=(i:number)=>k.edge(...facades[i].a,...facades[i].b);
 let f:Frame=edge(0);
 function box(x:number,y:number,w:number,h:number,a:number,b:number,m:string){
  if(w<.001||h<.001)return;
  if(y===0){
   const grade=[rock,light,trim,iron,silver,brick,sash,low,glass].indexOf(m);
   if(grade>=0){y=-.012*(grade+1);h-=y;}
  }
  k.boxF(f,x,y,w,h,a,b,m);
  if(a>.1)k.quad(k.at(f,x,y,a),k.at(f,x,y+h,a),k.at(f,x+w,y+h,a),k.at(f,x+w,y,a),m,f.n.clone().negate());
 }
 function pane(x:number,y:number,w:number,h:number,n:number,d=.36,mat=glass,rail=iron){
  box(x,y,w,h,-.04,d,mat);
  for(let i=0;i<=n;i++)box(x+.014+(w-.084)*i/n,y+.009,.056,h-.018,d+.013,d+.065,rail);
  for(const t of [y,y+h-.06])box(x+.008,t+.021,w-.016,.035,d+.007,d+.083,rail);
 }
 function door(x:number,y:number,w:number){
  pane(x,y,w,2.48,2,.405,low,sash);
  for(const dx of [-.16,.16]){
   for(const dy of [.71,1.43])box(x+w/2+dx,y+dy,.032,.032,.405,.56,silver);
   box(x+w/2+dx,y+.71,.032,.75,.555,.59,silver);
  }
  box(x+.014,y+.064,w-.028,.1,.41,.52,silver);
 }
 function stone(x:number,y:number,w:number,h:number,d=.74){
  box(x,y,w,h,-.12,d,rock);
  for(let t=y+1.06;t<y+h-.08;t+=1.06)box(x,t,w,.011,d,d+.006,fleck);
  for(let t=x+1.1;t<x+w-.08;t+=1.1)box(t,y,.012,h,d,d+.008,fleck);
 }
 // Recessed bronze windows and contrasting split-face strips.
 function row(x:number,w:number,y:number,centres:number[],ww=.93,h=2.47){
  let a=x;
  for(const c of centres){
   const l=c-ww/2;
   stone(a,y,l-a,h);
   pane(l,y,ww,h,1,.435);
   box(l,y-.035,ww,.06,.42,.787,silver);
   box(l+ww*.29,y,.04,h,.47,.519,iron);
   a=l+ww;
  }
  stone(a,y,x+w-a,h);
 }
 function fins(x:number,n:number,pitch:number,base:number,top:number){
  for(let i=0;i<n;i++){
   const u=x+i*pitch;
   for(let y=base;y<top-.1;y+=1.06)
    box(u,y,.28,Math.min(1.052,top-y),.735,.798+.03*Math.sin(y*7+i),fleck);
  }
 }
 function cap(l:number,h=15.1){
  box(-.74,h,l+1.48,.115,-.24,.795,silver);
 }
 function shop(x:number,w:number,n:number){
  pane(x,-.12,w,4.12,n,.337,low);
  for(let j=1;j<n;j++)box(x+w*j/n,0,.03,4,.39,.437,silver);
  box(x,0,w,.52,.28,1.01,light);
  box(x+.01,.52,w-.02,.06,.29,1.05,silver);
 }
 f=edge(0);
 const run=Array.from({length:6},(_,i)=>1.61+i*2.02);
 shop(-.34,f.len+.68,8);
 for(const u of [5.3,10.14])box(u,0,.3,4,.3,.73,rock);
 stone(-.74,4,f.len+1.48,2.4);
 row(-.74,9.35+.74,6.4,run.slice(0,4));
 pane(9.35,6.4,f.len-9.35+.43,2.47,2,.43);
 stone(-.74,8.87,f.len+1.48,2.03);
 row(-.74,f.len+1.48,10.9,run);
 stone(-.74,13.37,f.len+1.48,1.73);
 fins(.7,5,2.02,4,15.1);fins(10.8,1,2.02,8.87,15.1);cap(f.len);
 for(const i of [1]){
  f=edge(i);
  const a=i===1?-.74:0, end=f.len+(i===1?.74:0);
  shop(i===1?-.337:0,f.len+(i===1?.67:0),4);
  stone(a,4,end-a,2.4);
  if(i===1){
   pane(-.43,6.4,4.92,2.47,3,.43);
   stone(4.49,6.4,end-4.49,2.47);
  }else row(0,end,6.4,[1.7,3.94]);
  stone(a,8.87,end-a,2.03);
  row(a,end-a,10.9,i===1?[1.14,3.38,5.62]:[1.7,3.94]);
  stone(a,13.37,end-a,1.73);fins(i===1?2.1:.45,2,2.24,i===1?8.87:4,15.1);cap(f.len);
 }
 f=edge(7);
 const L=f.len;
 stone(-.74,0,4.6,4);row(3.86,2.2,1,[4.98],1,2.48);stone(3.86,0,2.2,1);stone(3.86,3.48,2.2,.52);stone(6.06,0,6.29,4);
 shop(12.35,L-12.35+.34,11);
 stone(-.74,4,L+1.48,1.42);
 for(const [x,end] of [[-.74,12.35],[18.82,L+.74]]){
  if(x<0)stone(x,5.42,end-x,8.1);
  else{
   stone(x,5.42,end-x,.98);
   for(const y of [6.4,10.9])row(x,end-x,y,[L-3.52,L-1.4]);
   stone(x,8.87,end-x,2.03);stone(x,13.37,end-x,.15);
  }
 }
 pane(12.35,5.42,6.47,8.1,4,.32);
 for(const y of [8.86,12.67])box(12.35,y,6.47,.94,.32,.35,'paint:#819998');
 stone(-.74,13.52,L+1.48,1.58);
 for(const y of [5.52,9.13,13.13]){
  fins(1.18,6,2.17,y,Math.min(y+1.94,15.1));fins(19.56,3,2.12,y,Math.min(y+1.94,15.1));
 }
 fins(L-4.42,2,2.12,4,15.1);cap(L);
 f=edge(8);
 const N=f.len;
 shop(-.34,5.1,3);stone(4.76,0,1.32,4);pane(6.08,0,1.76,3.03,1,.38,iron);stone(6.08,3.03,1.76,.97);stone(7.84,0,N+.74-7.84,4);
 stone(-.74,4,N+1.48,2.4);
 pane(-.43,6.4,3.1,2.47,2,.43);stone(2.67,6.4,N+.74-2.67,2.47);
 stone(-.74,8.87,N+1.48,2.03);
 pane(-.43,10.9,3.64,2.47,2,.43);stone(3.21,10.9,N+.74-3.21,2.47);stone(-.74,13.37,N+1.48,1.73);
 for(const y of [5.52,9.13,13.13])fins(4.49,4,2.27,y,y+1.94);
 cap(N);
 f=edge(9);
 shop(0,f.len+.34,5);stone(0,4,f.len+.74,2.4);
 row(0,4.62,6.4,[1.05,3.32]);pane(4.62,6.4,f.len-4.62+.43,2.47,2,.43);
 stone(0,8.87,f.len+.74,2.03);row(0,3.19,10.9,[1.27]);pane(3.19,10.9,f.len-3.19+.43,2.47,3,.43);
 stone(0,13.37,f.len+.74,1.73);cap(f.len);
 // A roof over the stone range and recessed mechanical screen.
 k.prism([[1295.65,550.35],[1309.01,550.21],[1309.3,580.41],[1296.01,580.11],[1295.1,574.09],[1294.9,557.51],[1295.74,557.5]],14.87,15.09,iron);
 f=edge(7);
 box(4,15,15,1.46,-9,-2,iron);
 for(let j=0;j<9;j++)box(4,15.1+j*.155,15,.055,-2,-1.94,silver);

 function screen(l:number,h:number){
  pane(0,-.11,l,h+.11,Math.max(1,Math.round(l/1.42)),.39,'glass:#284859');
  for(const y of [3.2,4.14,7.76,8.73,11.94,h-.18])if(y<h)box(.016,y,l-.032,.068,.397,.49,iron);
  box(0,h,l,.16,-.5,.51,silver);
 }
 f=edge(14);screen(f.len,12.88);
 f=k.edge(1294.9,557.51,1295.74,557.5);
 pane(-.42,-.07,1.36,12.91,1,.41,low);
 box(-.43,12.84,1.44,.22,-.72,.49,iron);
 k.prism([[1285.88,561.01],[1290.23,560.98],[1290.23,559.57],[1294.99,559.52],[1295.08,556.84],[1285.88,556.84]],12.64,12.86,iron);
 f=k.edge(1286.09,561,1290.16,560.97);screen(f.len,12.88);
 f=k.edge(1290.16,560.97,1290.14,559.55);screen(f.len,12.88);
 f=k.edge(1290.14,559.55,1294.9,559.5);screen(f.len,12.88);
 f=edge(13);stone(-.74,0,f.len+.74,10.5);
 f=edge(11);
 pane(-.34,2.24,f.len+.34,2.6,14,.34,low);
 stone(-.74,0,f.len+1.48,2.24);
 stone(-.74,4.84,f.len+1.48,1.42);
 row(-.74,f.len+1.48,6.26,[2.2,5.99,9.78,13.57,17.36],1.23,2.52);
 stone(-.74,8.78,f.len+1.48,1.72);cap(f.len,10.5);
 f=k.edge(1266.52,561.24,1266.47,557.56);stone(0,0,f.len+.74,10.5);
 f=edge(12);
 box(0,8.27,f.len,2.14,-.27,.22,iron);
 const bay=f.len/5;
 for(let j=0;j<5;j++){
  const x=j*bay;
  pane(x,0,bay,3,3,.34,low);
  box(x,3,bay,1.36,-.12,.62,brick);
  pane(x,4.36,bay,3.9,3,.37,glass,sash);
  box(x+.012,0,.19,8.28,-.03,.82,trim);
  const p=(u:number,y:number,d:number)=>k.at(f,x+u,y,d);
  k.face([p(0,8.26,.37),p(bay/2,9.33,.37),p(bay,8.26,.37)],glass,f.n);
  for(const [a,b,c,e] of [[0,8.26,bay/2,9.33],[bay/2,9.33,bay,8.26]]){
   k.quad(p(a,b,.98),p(c,e,.98),p(c,e+.22,.98),p(a,b+.22,.98),iron);
   for(const dy of [0,.22])k.quad(p(a,b+dy,.98),p(c,e+dy,.98),p(c,e+dy,-1.6),p(a,b+dy,-1.6),iron);
  }
 }
 f=edge(4);screen(f.len,12.88);
 f=edge(2);stone(-.45,4,1.48,11.1);shop(-.32,1.21,1);
 f=edge(1);
 // The atrium's projecting skin ends at the jamb. Only its top is visible over part 1587.
 stone(f.len+.74,10.38,4.92,4.72);cap(f.len+5);
 f=k.edge(1286.51,568.4,1286.9,574.15);
 pane(0,10.36,f.len,2.52,4,.35,glass);
 k.prism([[1286.51,568.4],[1295.1,568.3],[1295.11,574.09],[1286.9,574.15]],12.75,12.85,iron);
 f=edge(3);screen(f.len,12.88);
 door(1.03,0,2.21);door(3.3,0,2.21);
 box(.06,3.01,8.16,.27,.2,3.35,iron);
 box(.02,3.27,8.27,.79,.18,3.44,silver);
 for(let i=0;i<8;i++)box(.09+i*1.18,3.29,.018,.75,3.44,3.46,iron);
 box(.16,2.94,7.84,.12,2.72,2.85,'paint:#c79536');
 for(const u of [.52,7.11])box(u,0,.126,3.04,2.58,2.71,silver);
 const font:Record<string,string>={
 G:'74475',O:'75557',L:'44447',D:'65556',R:'65655',I:'72227',N:'57775',S:'74717',T:'72222',U:'55557',E:'74647',C:'74447'
 };
 [...'GOLDRING STUDENT CENTRE'].forEach((ch,i)=>{
  [...(font[ch]||'')].forEach((v,j)=>{for(let t=0;t<3;t++)if(+v&(4>>t))
   box(6.41-i*.192-t*.045,3.73-j*.05,.046,.051,3.444,3.486,iron);
  });
 });
 box(5.8,0,.77,.39,4,8.4,rock);box(5.76,.39,.85,.069,3.96,8.44,light);
 // Existing south wing. Lower path and raised access deck.
 f=edge(5);
 const pitch=(f.len-2.45)/6;
 box(-.46,-.1,2.91,10.68,-.16,.72,brick);
 box(.52,10.56,1.15,1.54,-.58,.52,brick);
 for(let i=0;i<6;i++){
  const x=2.45+i*pitch,w=pitch-.34;
  box(x-.34,-.1,.34,10.64,-.18,1.02,brick);
  for(const [y,h] of [[0,3.05],[3.26,3.89],[7.15,3.34]]){
   const sill=y>7?1.07:.69, r=y+sill;
   if(y>7||!(i===3||i===4))box(x,y,w,sill,-.08,.45,trim);
   if(i===3||i===4){
    if(y<7){door(x+.13,y,w-.26);box(x,y+2.48,w,h-2.48,-.08,.4,low);continue;}
   }
   pane(x,r,w,h-sill,1,.355,y===0?low:glass,sash);
   box(x+w*.69,r,.062,h-sill,.36,.44,sash);
   box(x+w*.69,r+.49,w*.31,.055,.36,.448,sash);
  }
  box(x-.3,10.21,.2,.24,.94,2.23,trim);
  box(x-.29,10.28,.18,.11,2.23,2.36,silver);
 }
 box(f.len-.34,0,.44,10.55,-.08,1.02,brick);
 box(-.45,10.45,f.len+.8,.25,-.45,2.31,iron);
 for(let i=0;i<17;i++)box(0,10.425,f.len,.025,.6+i*.096,.64+i*.096,sash);
 box(2,3.05,f.len-2,.21,.04,1.92,iron);
 box(2,3.25,f.len-2,.06,.33,1.95,silver);
 box(2,3.31,f.len-2,1.04,1.82,1.843,'clearGlass:#819797');
 box(2,4.35,f.len-2,.047,1.8,1.88,iron);
 for(let j=0;j<=14;j++)box(2+(f.len-2.05)*j/14,3.25,.047,1.12,1.81,1.9,iron);
 box(f.len-2.18,0,2.18,3.04,.31,1.94,sash);
 for(let j=0;j<15;j++)box(f.len-2.15+.141*j,0,.022,3,1.94,1.958,iron);
 f=edge(6);
 box(-1.3,0,6.46,10.56,-1.62,.38,brick);
 box(5.16,5.24,f.len-5.16,1.98,-1.75,.33,brick);
 // The upper wall retreats behind the brick stair enclosure.
 box(5.16,7.22,4.5,3.34,-1.76,.24,brick);
 box(5.16,10.56,4.5,.15,-1.77,.54,iron);
 door(1.44,1.12,2.16);pane(1.43,3.6,2.18,1.41,2,.43,low);
 pane(.92,5.31,3.65,2.7,4,.442,glass,sash);
 box(-1.33,5.02,f.len+1.73,.24,-.12,3.54,iron);
 for(let j=0;j<17;j++)box(.2+j*.95,4.89,.1,.13,.54,3.67,iron);
 for(let j=0;j<7;j++)box(.46,j*.16,4.7,.16,.34,3.47-j*.383,light);
 box(-1.28,0,1.74,1.11,.33,3.47,sash);
 box(-1.27,1.11,1.89,3.9,.32,.78,brick);
 box(5.16,-.06,f.len-5.16,3.97,-1.78,3.38,brick);
 pane(5.16,3.91,f.len-5.16,1.1,8,3.19,low,sash);
 box(5.16,3.91,.09,1.1,.38,3.2,low);
 for(const z of [1.3,2.26])box(5.1,3.91,.09,1.1,z,z+.06,sash);
 pane(6.36,.16,5.95,.78,4,3.413,iron,sash);
 box(-1.32,10.54,7.78,.18,-1.68,1.34,iron);
 for(let j=0;j<3;j++)box(.65+j*2.33,10.33,.24,.21,.36,1.45,trim);
 const q=(d:number,y:number)=>k.at(f,5.105,y,d);
 k.quad(q(.82,2),q(3.27,1.02),q(3.27,1.08),q(.82,2.06),silver);
}
export default {name:'Goldring Student Centre',overlay:true,facades,views,build} satisfies BuildingModel;
