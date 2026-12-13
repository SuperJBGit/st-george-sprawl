import type {Frame,Kit} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
type P=[number,number];
const pale='paint:#d8ceba', joint='paint:#928b80', precast='paint:#b8ae9d', shade='paint:#716b61',
  dark='paint:#302f32', sash='paint:#464a49', glass='paint:#44545c', lobby='paint:#506667';
const walls=[
 {label:'College tower',a:[517.11,1405.14],b:[464.44,1404.12],photos:6},
 {label:'250 vestibule',a:[486.5,1417.22],b:[474.61,1417.04],photos:5},
 {label:'West slab',a:[463.11,1402.93],b:[463.36,1380.66],photos:3},
 {label:'North low range',a:[456.63,1345.43],b:[526.29,1346.45],photos:4},
 {label:'East low return',a:[526.81,1347.06],b:[526.55,1367.48],photos:3},
 {label:'West low return',a:[455.85,1366.82],b:[456.12,1345.92],photos:2},
 {label:'Back tower',a:[464.69,1378.99],b:[517.52,1379.9],photos:2},
 {label:'East slab',a:[518.83,1381.26],b:[518.54,1403.71],photos:2},
 {label:'Low College wing',a:[464.36,1410.02],b:[452.11,1409.85],photos:3}
] satisfies NonNullable<BuildingModel['facades']>;
function build(k:Kit){
 const [front,porch,west,north,east,left,rear,right,annex]=walls.map(({a,b})=>k.edge(...a,...b));
 // Stand off the tower glaze from the procedurally offset unnamed City surface.
 for(const f of [front,west,rear,right])f.o.addScaledVector(f.n,.324);
 const box=(f:Frame,x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
 function panel(f:Frame,x:number,y:number,w:number,h:number,d:number,m:string){
   k.face(k.outline(x,y,w,h).map(([u,v])=>k.at(f,u,v,d)),m,f.n);
 }
 // Each unit has an exposed sill plane, two jambs and a soffit converging to a dark frame.
 function recess(f:Frame,x:number,y:number,w:number,h:number,a:number,b:number,s:number,t:number,m:string,fill=glass){
   const p=k.outline(x,y,w,h),q=k.outline(x+s,y+t,w-2*s,h-2*t);
   for(let i=0;i<4;i++){
     const j=(i+1)%4,n=f.u.clone().multiplyScalar(p[i][1]-p[j][1]);n.y=p[j][0]-p[i][0];
     k.quad(k.at(f,...p[i],a),k.at(f,...p[j],a),k.at(f,...q[j],b),k.at(f,...q[i],b),m,n);
   }
   panel(f,x+s,y+t,w-2*s,h-2*t,b,dark);
   panel(f,x+s+.049,y+t+.061,w-2*s-.098,h-2*t-.122,b+.017,fill);
 }
 function skin(f:Frame,x:number,y:number,w:number,h:number,d:number,m:string,holes:P[][]){
   const pts=(r:P[])=>r.map(([u,v])=>k.at(f,u,v,d));
   k.face(pts(k.outline(x,y,w,h)),m,f.n,holes.map(pts));
 }
 function turn(f:Frame,x:number,y:number,h:number,d:number,sign:number,m:string){
   const at=(v:number,t:number)=>k.at(f,x,v,t);
   k.quad(at(y,-.29),at(y,d),at(y+h,d),at(y+h,-.29),m,f.u.clone().multiplyScalar(sign));
 }
 function grid(f:Frame,count:number,low=false){
   const end=low?.065:.09,d=low?.828:.734;
   const step=(f.len-end*2)/count,rows=low?2:10,y0=low?.64:12.27,dh=low?4.286:3.636;
   for(let j=0;j<rows;j++){
     const y=y0+j*dh;
     for(let i=0;i<count;i++){
       const u=end+i*step;
       const wide=low&&[9,23,34].includes(i)&&i<count-2;
       const w=wide?step*2:step;
       const ring=k.outline(u+.077,y+.169,w-.154,dh-.335);
       skin(f,u+.009,y+.011,w-.018,dh-.022,d,(i+3*j)%7?precast:'paint:#bfb4a2',[ring]);
       recess(f,u+.077,y+.169,w-.154,dh-.335,d,.155,low?.256:.196,low?.55:.479,
         (i+j)%3===0?'paint:#aaa08f':precast,[glass,'paint:#576269','paint:#677376','paint:#535f64'][((i*13+j*7)%11)%4]);
       if(wide)i++;
     }
     panel(f,0,y-.012,f.len,.025,d-.012,shade);
   }
   for(let i=0;i<=count;i++)panel(f,end+step*i-.01,y0,.02,dh*rows,d-.019,joint);
   for(const u of [0,f.len-end-.009])panel(f,u,y0,end+.009,dh*rows,d,precast);
   turn(f,0,y0,dh*rows,d,-1,precast);turn(f,f.len,y0,dh*rows,d,1,precast);
   if(low){
     box(f,0,-.18,f.len,.817,-.081,d-.033,joint);
     box(f,0,9.212,f.len,1.315,-.38,d,pale);
     box(f,-.032,10.527,f.len+.064,.089,-.46,d+.051,grey);
   }else{
     box(f,0,48.63,f.len,.819,-.33,.61,dark);
     const n=Math.round(count*.68);
     box(f,0,49.449,f.len,5.01,-.376,.755,shade);
     for(let i=0;i<n;i++)box(f,.042+i*f.len/n,49.477,f.len/n-.084,4.99,.701,1.032,precast);
   }
 }
 const grey='paint:#827e73';
 for(const f of [front,rear,west,right])grid(f,f===west||f===right?15:36);
 for(const f of [north,left,east])grid(f,f===north?44:13,true);

 function slots(f:Frame,openings:number[][],y:number,h:number,top:number,d:number){
   const holes:P[][]=[];
   for(const [x,w] of openings){
     holes.push(k.outline(x,y,w,h));
     recess(f,x,y,w,h,d,.212,.046,.05,shadowStone,glass);
     for(let i=1;i<=(h>5?3:1);i++)panel(f,x+.055,y+i*h/(h>5?4:2),w-.11,.051,.248,dark);
   }
   skin(f,0,-.163,f.len,top+.163,d,pale,holes);
   for(const s of [-1,1])turn(f,s<0?0:f.len,-.163,top+.163,d,s,pale);
 }
 const shadowStone='paint:#a59a87';
 const cuts=[[.89,2.327],[4.62,.56],[5.918,.57],[7.21,.55],[8.47,.58],[10.63,1.426],[13.22,1.115],[15.071,1.12],[17.12,1.18],[19.307,1.072],[21.642,1.874],[24.717,1.425],[27.532,1.484],[30.397,1.2],[32.91,3.12],[37.421,1.17],[39.48,.704],[41.165,1.804],[44.74,1.921],[47.917,1.239],[50.389,1.12]];
 slots(front,cuts,.379,9.472,12.269,.688);
 // West-access ground door is not located by the public images.
 slots(annex,[[.986,1.34],[3.517,1.675],[6.14,.838],[7.793,.81],[9.504,1.866]],.162,2.988,4.66,.468);
 box(annex,0,4.66,annex.len,.125,-.2,.561,grey);
 // Entrance body: glass turns the corners, with a waist-high concrete backing.
 const point=(u:number,d:number)=>k.at(porch,u,0,d);
 function side(u:number,s:number){
   const p=point(u,.326),q=point(u,-11.75);
   return k.edge(p.x,p.z,q.x,q.z,[s,0]);
 }
 function curtain(f:Frame,x:number,w:number,d:number,n:number){
   box(f,x,-.123,w,1.291,d-.237,d,precast);
   panel(f,x,1.168,w,3.34,d-.019,lobby);
   for(let i=0;i<=n;i++)box(f,x+i*w/n-.029,1.149,.058,3.35,d-.097,d+.054,dark);
   box(f,x,1.127,w,.079,d-.055,d+.038,sash);
   box(f,x,4.406,w,.099,d-.117,d+.039,dark);
 }
 const L=porch.len,C=L/2;
 curtain(porch,0,C-1.579,.358,3);curtain(porch,C+1.579,C-1.579,.358,3);
 curtain(side(-.259,1),0,11.726,.134,7);curtain(side(L+.295,-1),0,11.499,.142,7);
 for(const u of [-.409,L-.007])box(porch,u,-.157,.413,4.62,-.188,.372,precast);
 for(const u of [C-1.66,C+1.243])box(porch,u,-.123,.417,3.595,.066,.623,precast);
 box(porch,C-1.66,3.472,3.32,.9,.045,.626,precast);
 panel(porch,C-1.25,.042,2.5,3.436,.138,dark);
 for(const u of [C-1.215,C+.044]){
   panel(porch,u,.189,1.168,3.145,.165,glass);
   box(porch,u,1.031,1.168,.101,.152,.238,dark);
   box(porch,u+.073,.148,1.022,.085,.161,.201,sash);
 }
 panel(porch,C-1.698,4.372,3.396,.128,.188,lobby);
 // Marquee, including underside and rear join.
 box(porch,-1.84,4.496,L+3.68,1.478,-11.802,1.589,precast);
 box(porch,-1.863,5.974,L+3.726,.131,-11.825,1.609,shade);
 const violet='paint:#573979';
 panel(porch,C-4.242,4.539,8.484,1.385,1.619,'paint:#f1efef');
 panel(porch,C+3.892,4.539,.341,1.385,1.636,violet);
 const font:Record<string,string>={c:'111100100100111',a:'111001111101111',m:'101111111101101',h:'100100111101101','2':'111001111100111','5':'111100111001111','0':'111101101101111'};
 function mark(s:string,u:number,y:number,r:number,d:number,m:string){
   for(let i=0;i<s.length;i++)for(let j=0;j<15;j++)if(font[s[i]][j]==='1')
     panel(porch,L-u-(i*4+j%3+1)*r,y-Math.floor(j/3)*r,r,r,d,m);
 }
 mark('camh',C-3.641,5.324,.122,1.645,violet);mark('250',C-.537,4.082,.097,.653,dark);
 for(let i=0;i<2;i++)panel(porch,C-3.53,5.27+i*.222,4.962-i*.32,.047,1.656,shade);

 // The wedge seen beside the front glass is below the projecting canopy.
 for(const s of [-1,1]){
   const u=s===1?-.477:L+.471,v=u-s*1.186;
   const p=(x:number,y:number,z:number)=>k.at(porch,x,y,z);
   const n=porch.u.clone().multiplyScalar(-s);
   k.face([p(u,0,.32),p(v,0,.32),p(u,1.161,.32)],precast,porch.n);
   k.quad(p(u,1.161,.32),p(v,0,.32),p(v,0,-8.35),p(u,1.161,-8.35),sash,n);
   for(let j=0;j<19;j++){
     const z=-.097-j*.434;
     k.quad(p(u,1.177,z),p(v,.016,z),p(v,.016,z-.041),p(u,1.177,z-.041),dark,n);
   }
 }
 for(let j=0;j<13;j++)box(porch,L+.495+j*.103,.017,.022,1.091,.32,.357,dark);
 box(porch,L+.48,1.108,1.296,.032,.315,.38,dark);

 // The street photograph shows a secondary pale setback rising behind the lower coping.
 box(annex,.084,4.578,annex.len-.16,5.565,-5.282,-2.87,'paint:#c3bcb0');
 box(annex,.066,10.143,annex.len-.12,.185,-5.323,-2.809,grey);
 // Short pale end returns and light fixtures visible in the low wing close view.
 for(const x of [.253,annex.len-.412])box(annex,x,3.369,.255,.236,.456,.562,sash);
 for(const u of [C-.112,C+.072])box(porch,u,1.13,.047,.361,.162,.272,joint);
 box(porch,-.61,-.061,.261,1.265,.296,.74,precast);
 for(const d of [-.18,-1.59,-3.06])box(porch,-1.865,-.033,.04,1.08,d,d+.05,dark);
 box(porch,-1.866,1.048,.045,.053,-3.07,-.127,dark);

 // The end of each band turns around the City step. Retain the unnamed shell behind it.
 function corner(a:Frame,u:number,b:Frame,v:number,y:number,z:number,d:number,m:string){
   const p=k.at(a,u,y,d),q=k.at(b,v,y,d),r=k.edge(p.x,p.z,q.x,q.z);
   panel(r,0,y,r.len,z-y,0,m);
 }
 for(const [a,b] of [[front,west],[west,rear],[rear,right],[right,front]]){
   corner(a,a.len,b,0,12.27,48.63,.732,precast);
   corner(a,a.len,b,0,48.63,49.45,.597,dark);
   // Bridge both changes of depth across the diagonal corner.
   for(const [y,s,t] of [[48.63,.597,.732],[49.45,.597,1.027]]){
     k.quad(k.at(a,a.len,y,s),k.at(b,0,y,s),k.at(b,0,y,t),k.at(a,a.len,y,t),dark,a.n.clone().set(0,y===48.63?1:-1,0));
   }
   corner(a,a.len,b,0,49.45,54.46,1.027,precast);
 }
 for(const [a,b] of [[left,north],[north,east]])corner(a,a.len,b,0,-.088,10.57,.831,precast);
 for(const f of [west,right]){
   // Only upper exposed portion registered. Carry the corners down to the podium.
   box(f,0,10.299,f.len,1.969,-.072,.678,pale);
 }
 for(const [a,b] of [[front,west],[right,front]])corner(a,a.len,b,0,-.1,12.267,.687,pale);
 // Shadowed end piers of the street podium, without inventing the west drive door.
 for(const [f,x] of [[west,0],[right,right.len-1.64]] as const)
   box(f,x,-.124,1.64,10.422,-.34,.687,precast);
 const top:P[]=[[462.39,1403.36],[462.64,1380.29],[464.42,1378.24],[517.83,1379.11],[519.58,1380.93],[519.36,1404.12],[517.41,1405.89],[464.16,1404.88]];
 k.prism(top,54.463,54.578,grey);
 // Local planting only, leaving the existing lamps, walk and mature tree.
 const vec=(p:P,y:number)=>front.o.clone().set(p[0],y,p[1]);
  const up=(x:number,z:number,y:number,r:number,h:number,m:string)=>{
    if(m===bark)return k.ngon(x,z,r,y,y+h,m,7);
    const a=(i:number,t:number,radius:number)=>vec([x+radius*r*Math.cos(i*2*Math.PI/5+t),z+radius*r*Math.sin(i*2*Math.PI/5+t)],y+h*t);
    const mid=vec([x,z],y+h*.5);
    for(let i=0;i<5;i++){
      const j=(i+1)%5,u=a(i,.366,1),v=a(j,.366,1),p=a(i,.733,.77),q=a(j,.733,.77);
      for(const corners of [[a(i,0,0),u,v],[u,v,p],[v,p,q],[p,q,a(i,1,0)]]){
        k.face(corners,m,corners[0].clone().add(corners[1]).add(corners[2]).multiplyScalar(1/3).sub(mid));
      }
    }
  };
  const bark='paint:#594939';
  function tree(x:number,z:number,h:number){
    up(x,z,-.13,.061,h*.78,bark);
    for(let i=0;i<11;i++){
      const t=i/10,rad=.74-.48*t;
      up(x+rad*Math.cos(2.51*i),z+rad*Math.sin(2.51*i),h*(.419+.446*t),.653-.294*t,h*.213,i%2?'paint:#556738':'paint:#425533');
    }
  }

 tree(489.79,1416.43,4.2);tree(496.75,1413.06,4.85);
 function hedge(f:Frame,u:number,w:number,d:number,y:number,h:number,m:string){
   for(let a=.47;a<w;a+=.794){
     const p=k.at(f,u+a,y,d);
     up(p.x,p.z,y,.64,h+.11*Math.sin(4*a),m);
   }
 }
 hedge(front,1,28,19.27,-.239,1.045,'paint:#657844');
 hedge(front,2.2,17.9,4.77,-.16,1.153,'paint:#425533');
 hedge(north,3,12,2.102,.323,1.06,'paint:#556738');
 hedge(north,57,12.34,2.37,-.065,1.226,'paint:#657844');
 hedge(east,.86,16.23,4.51,-.215,1.51,'paint:#657844');
 for(const i of [1,2,3,5,8,9,10,13]){
   const p=k.at(east,i*1.07,0,2.111);up(p.x,p.z,-.438,1.083,4.113+.55*Math.cos(i),'paint:#425533');
 }
 for(let i=0;i<4;i++){
   const p=k.at(north,60.67+i*1.83,0,1.4);
   up(p.x,p.z,-.35,1.064,3.916+.509*Math.sin(i),'paint:#425533');
 }
 for(let j=0;j<6;j++){
   const p=k.at(east,1.13+2.77*j,0,2.93);
   up(p.x,p.z,-.44,.793,3.06+.674*Math.cos(j),'paint:#556738');
 }
 box(north,2.7,-.09,12.41,.612,.963,2.668,joint);
 for(let j=0;j<68;j++)box(north,2.713+j*.182,.011,.072,.499,2.65,2.731,shade);
 for(let j=0;j<76;j++)box(north,3+j*.155,.522,.025,1.708,1.218,1.256,dark);
 for(const y of [.769,2.013])box(north,3,y,11.672,.049,1.21,1.262,dark);
 box(north,15.69,-.072,1.18,.607,1.466,2.606,precast);
 const pot=k.at(north,16.25,0,1.99);
 up(pot.x,pot.z,.521,.567,.497,'paint:#657844');
}
export default {name:'CAMH College Site',overlay:true,facades:walls,views:[{"label":"College spring","cam":[490.0782159333003,2.48,1442.9965524314516],"look":[490.3208510195778,3.5281555856608238,1423.1116557787896],"fov":85,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref0.jpg"},
    {"label":"Commerce","cam":[480.2,1.64,1442],"look":[480.5,14.62,1406],"fov":107,"imageSize":[760,304],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref1.jpg"},
    {"label":"2017 threshold","cam":[490.6,1.58,1430],"look":[480.22,4.3,1416],"fov":64,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref2.jpg"},
    {"label":"SW","cam":[446.3019316707714,2.48,1430.9062951344374],"look":[458.6327159696893,4.22977327051848,1416.5559206160835],"fov":85,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref3.jpg"},
    {"label":"Spadina","cam":[392.6038677700337,2.48,1339.2407905178484],"look":[412.4483417182484,3.8785362388702085,1341.7301385687697],"fov":85,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref4.jpg"},
    {"label":"Campus path","cam":[449.9168730555991,2.48,1332.1772521973564],"look":[464.9766618019149,3.8785362388702085,1345.3379042676888],"fov":82,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref5.jpg"},
    {"label":"NE","cam":[536.484933697328,2.48,1340.9969513957324],"look":[520.1861613403303,3.8785362388702085,1349.7172835935887],"fov":78,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref6.jpg"},
    {"label":"Cell section","cam":[493,30.43,1423],"look":[493,30.43,1405],"fov":39.5,"imageSize":[256,499],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref7.jpg"},
    {"label":"2023 summer","cam":[494.39464296306943,2.48,1436.9503623884489],"look":[496.9372780493469,3.5281555856608238,1417.0654657357868],"fov":75,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref8.jpg"},
    {"label":"Tower up","cam":[490.0782159333003,2.48,1442.9965524314516],"look":[486.6568286360783,13.720508989888577,1423.291372681893],"fov":79,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref9.jpg"},
    {"label":"SW cap","cam":[446.3019316707714,2.48,1430.9062951344374],"look":[459.197749755988,14.97738703818655,1415.6191150179804],"fov":80,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref10.jpg"},
    {"label":"Rear cap","cam":[449.9168730555991,2.48,1332.1772521973564],"look":[461.9113158611588,12.440524516703135,1348.1814185856492],"fov":65,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref11.jpg"},
    {"label":"East cap","cam":[536.484933697328,2.48,1340.9969513957324],"look":[520.9091166319218,12.936153163099974,1353.5426248629085],"fov":70,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref12.jpg"},
    {"label":"East hedge","cam":[536.484933697328,2.48,1340.9969513957324],"look":[521.7391156121114,3.5281555856608238,1356.2841315121893],"fov":65,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref13.jpg"},
    {"label":"Low annex","cam":[446.3019316707714,2.48,1430.9062951344374],"look":[455.9946842791191,3.5281555856608238,1413.9731378116724],"fov":47,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref14.jpg"},
    {"label":"250","cam":[494.39464296306943,2.48,1436.9503623884489],"look":[486.99346567259755,3.8785362388702085,1418.13866626584],"fov":60,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/camh-college-site/builder-review/ref15.jpg"},
    {"label":"Low 0","cam":[469,1.18,1425],"look":[480,2.7,1417],"fov":78,"imageSize":[760,490]},
    {"label":"Low 1","cam":[493,1.18,1425],"look":[481,2.7,1416],"fov":78,"imageSize":[760,490]},
    {"label":"Low 2","cam":[480,1.18,1420],"look":[480,3.74,1417],"fov":78,"imageSize":[760,490]},
    {"label":"Low 3","cam":[487.9,1.18,1419],"look":[486,2.7,1411],"fov":78,"imageSize":[760,490]},
    {"label":"Low 4","cam":[473.4,1.18,1419],"look":[475,2.7,1410],"fov":78,"imageSize":[760,490]},
    {"label":"Low 5","cam":[466,1.18,1415],"look":[459,2.7,1410],"fov":78,"imageSize":[760,490]},
    {"label":"Low 6","cam":[499,1.18,1416],"look":[511,2.7,1406],"fov":78,"imageSize":[760,490]},
    {"label":"Low 7","cam":[458,1.18,1339],"look":[469,2.7,1346],"fov":78,"imageSize":[760,490]},
    {"label":"Low 8","cam":[523,1.18,1336],"look":[508,2.7,1346],"fov":78,"imageSize":[760,490]},
    {"label":"Low 9","cam":[534,1.18,1345],"look":[527,2.7,1355],"fov":78,"imageSize":[760,490]},
    {"label":"Low 10","cam":[534,1.18,1367],"look":[527,2.7,1355],"fov":78,"imageSize":[760,490]},
    {"label":"Low 11","cam":[452,1.18,1355],"look":[456,2.7,1347],"fov":78,"imageSize":[760,490]},
    {"label":"Low 12","cam":[448,1.18,1394],"look":[454,2.7,1394],"fov":78,"imageSize":[760,490]}],build} satisfies BuildingModel;
