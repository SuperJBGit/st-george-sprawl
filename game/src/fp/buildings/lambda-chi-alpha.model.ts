import type { BuildingModel, View } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';

const brick='brick:#965b49', stone='rubble:#877b76', wood='paint:#493d37', slate='slate:#49454b';
function view(id:string,label:string,height:number,x:number,z:number,eye:number,tx:number,tz:number,y:number,fov:number):View {
  return {label,ref:'../map-pipeline/reference/photos/lambda-chi-alpha/'+id+'.jpg',imageSize:[900,height],cam:[x,eye,z],look:[tx,y,tz],fov};
}
const wall=(label:string,a:V2,b:V2,photos:number)=>({label,a,b,photos});
const facades=[
  wall('East porch and canted bay',[678.97,544.20],[678.93,553.92],6),
  wall('North porch return',[678.97,544.20],[669.97,543.82],2),
  wall('North side entrance and gable',[669.97,542.45],[658.64,542.37],2),
  wall('South turret and stair',[678.93,553.92],[671.72,553.87],3),
  wall('South projecting gable',[671.71,555.45],[661.86,555.39],2),
  wall('West glazed projection',[654.81,544.88],[654.79,548.58],1),
  wall('West stacked sash',[658.18,548.60],[658.16,552.72],1),
  wall('East projecting bay centre',[680.29,549.99],[680.28,552.35],3),
  wall('East projecting bay north facet',[679.02,549.05],[680.29,549.99],2),
  wall('East projecting bay south facet',[680.28,552.35],[678.98,553.47],3)
];
type Light = [t:number,y:number,width:number,height:number,round?:boolean,depth?:number];
const ashlar='ashlar:#a28e80', iron='metal:#423f3e', glass='glass:#414748';
function panel(k:Kit,f:Frame,a:number,b:number,lo:number,hi:number,mat:string,lights:Light[]=[],boundary:V2[]=[[a,lo],[b,lo],[b,hi],[a,hi]]){
  const holes=lights.map(([t,y,w,h,round])=>k.outline(t,y,w,h,round?'round':'rect',.055));
  k.face(boundary.map(([t,y])=>k.at(f,t,y)),mat,f.n,
    holes.map(r=>r.map(([t,y])=>k.at(f,t,y))));
  lights.forEach(([t,y,w,h,round,depth=.15],j)=>{
    const ring=holes[j];
    for(let i=0;i<ring.length;i++){
      const [x,v]=ring[i],[u,z]=ring[(i+1)%ring.length];
      k.quad(k.at(f,x,v),k.at(f,u,z),k.at(f,u,z,.07-depth),k.at(f,x,v,.07-depth),mat);
    }
    k.window(f,t,y,w,h,{shape:round?'round':'rect',z:-depth-.05,glass,
      surround:wood,frame:wood,sw:.055,panes:[1,2],sill:''});
    k.boxF(f,t-.10,y-.14,w+.20,.10,-depth,.11,ashlar);
  });
}
function offset(f:Frame,d:number):Frame{return {...f,o:f.o.clone().addScaledVector(f.n,d)};}
function porchArch(k:Kit,f:Frame){
  // A single spring over the corner capital. The two arcade faces have no corner wall below it.
  const centre=1.55,r=1.02,spring=3.23,top=4.78;
  const arc=(radius:number):V2[]=>Array.from({length:21},(_,i)=>{
    const a=Math.PI*(1-i/20);return [centre+radius*Math.cos(a),spring+radius*Math.sin(a)];
  });
  const inner=arc(r),outer=arc(r+.24);
  k.face([...inner,[2.98,spring],[2.98,top],[0,top],[0,spring]].map(([t,y])=>k.at(f,t,y)),brick,f.n);
  for(let i=0;i<20;i++){
    const [a,b]=inner[i],[c,d]=inner[i+1],[x,y]=outer[i],[u,v]=outer[i+1];
    k.quad(k.at(f,a,b,.042),k.at(f,c,d,.042),k.at(f,u,v,.042),k.at(f,x,y,.042),i===9||i===10?ashlar:'brick:#9a6857',f.n);
    k.quad(k.at(f,a,b,.042),k.at(f,c,d,.042),k.at(f,c,d,-.34),k.at(f,a,b,-.34),brick);
  }
  k.boxF(f,2.57,1.3,.41,1.93,-.34,.005,ashlar);
  k.boxF(f,2.50,3.12,.48,.15,-.37,.073,ashlar);
}
function porch(k:Kit,east:Frame,north:Frame){
  porchArch(k,east);porchArch(k,north);
  const c=k.at(east,.28,0,-.26);
  for(const [lo,hi,r] of [[1.29,1.49,.32],[1.49,1.65,.27],[1.65,2.96,.205],[2.96,3.08,.26],[3.08,3.18,.31],[3.18,3.24,.36]])
    k.ngon(c.x,c.z,r,lo,hi,ashlar,18,ashlar);
  const back=offset(east,-2.66);
  panel(k,back,0,2.98,1.27,4.79,brick);
  k.boxF(back,.81,1.30,1.10,2.24,.01,.055,wood);
  k.boxF(back,.91,2.37,.89,1.04,.061,.076,glass);
  panel(k,offset(north,-2.98),0,2.69,1.28,4.79,brick);
  k.boxF(east,0,4.77,2.98,.10,-2.67,.011,wood);
  k.boxF(east,-.08,.025,3.06,1.26,-2.67,.19,stone);
  for(let i=0;i<8;i++)k.boxF(east,-.08,.025,3.05,1.26-i*.155,.195+i*.29,.48+i*.29,stone);
}
function inclined(k:Kit,f:Frame,a:V2,b:V2,d:number,h:number,w:number){
  const [t,y]=a,[u,z]=b;
  for(const v of [d,d+w])
    k.quad(k.at(f,t,y,v),k.at(f,u,z,v),k.at(f,u,z+h,v),k.at(f,t,y+h,v),iron,v===d?f.n.clone().negate():f.n);
  k.quad(k.at(f,t,y+h,d),k.at(f,u,z+h,d),k.at(f,u,z+h,d+w),k.at(f,t,y+h,d+w),iron);
}
function fireStair(k:Kit){
  const f=k.edge(671.85,556.03,677.95,556.03,[0,1]);
  function landing(t:number,y:number,w:number){
    k.boxF(f,t,y-.12,w,.12,-.86,.94,iron);
    k.boxF(f,t,y+.91,w,.046,.89,.94,iron);
    for(let j=0;j<=4;j++) k.boxF(f,t+(w-.035)*j/4,y,.03,.91,.89,.93,iron);
  }
  function flight(a:number,b:number,lo:number,hi:number,count:number,d:number){
    const step=(b-a)/count;
    for(let i=0;i<count;i++){
      const t=a+i*step,y=lo+(hi-lo)*(i+1)/count;
      k.boxF(f,Math.min(t,t+step),y-.055,Math.abs(step)-.008,.055,d,d+.76,iron);
      if(i%2===0)k.boxF(f,t,y,.028,.87,d+.73,d+.76,iron);
    }
    for(const z of [d,d+.73]){
      inclined(k,f,[a,lo-.12],[b,hi-.12],z,.13,.034);
      inclined(k,f,[a,lo+.91],[b,hi+.91],z,.045,.031);
    }
  }
  landing(.03,4.57,1.04);landing(4.49,7.03,.99);landing(.82,9.62,1.04);
  flight(4.49,1.07,.08,4.57,23,.08);
  flight(1.07,4.49,4.57,7.03,15,-.73);
  flight(4.49,1.86,7.03,9.62,16,.10);
}
function turret(k:Kit){
  const cx=674.10,cz=554.65,r=1.30;
  const point=(i:number):V2=>[cx+r*Math.cos(i*Math.PI/4-Math.PI/8),cz+r*Math.sin(i*Math.PI/4-Math.PI/8)];
  for(let i=0;i<8;i++){
    const a=point(i),b=point(i+1),f=k.edge(...a,...b,[a[0]+b[0]-2*cx,a[1]+b[1]-2*cz]);
    const lights:Light[]=i<=3?[[.17,5.18,.65,2.04],[.18,9.01,.62,1.30]]:[];
    panel(k,f,0,f.len,1.30,10.96,brick,lights);
  }
  k.ngon(cx,cz,1.40,10.95,11.12,wood,24,wood);
  k.dome(cx,cz,1.44,11.13,1.32,'copper:#8fa497',24,8);
  k.ngon(cx,cz,.115,12.42,12.63,'copper:#8fa497',12);
}
function inclinedVerge(k:Kit,f:Frame,run:number,lo:number,hi:number,depth:number){
  const a=k.at(f,0,lo,depth),b=k.at(f,run,hi,depth);
  const c=k.at(f,run,hi,-.04),d=k.at(f,0,lo,-.04);
  const up=k.at(f,0,1).sub(f.o);
  k.quad(a,b,c,d,slate,up);
  k.quad(a.clone().setY(lo-.17),b.clone().setY(hi-.17),c.clone().setY(hi-.17),d.clone().setY(lo-.17),wood,up.clone().negate());
  k.quad(a,b,b.clone().setY(hi-.17),a.clone().setY(lo-.17),wood,f.n);
}
const model:BuildingModel={
 name:'Lambda Chi Alpha',overlay:false,facades,
 views:[
 view('854ef4e7','Street front, May 2020',675,702,551,1.65,679,549,7,63),
 view('WzvrFTCJ9Z','Front porch, May 2019',711,697,555,2.5,679,549,7.6,60),
 view('2nSa8KwO7V','North porch oblique, October 2022',796,698,525,1.7,674,545,7.1,41),
 view('726e5bf5','North side entrance, May 2019',866,697,532,2.5,674,547,7.4,50),
 view('ciSHay6EG4','South stair and turret, April 2014',666,698,562,2.5,674,550,7.5,56),
 view('47c1ff5f','South roof, 2009',949,697,558,2.5,676,550,7.6,57),
 view('pOomAGNvVy','Parking court, May 2019',639,630.2,553.1,2.5,658,548.4,6.18,62)],
 build(k,{parts}){
  const normals:V2[]=[[1,0],[0,-1],[0,-1],[0,1],[0,1],[-1,0],[-1,0]];
  const [east,north,side,south,gable,rear,back]=facades.slice(0,7).map(({a,b},i)=>k.edge(...a,...b,normals[i]));
  panel(k,east,0,east.len,4.78,9.89,brick,[[1.13,5.72,1.48,2.24]]);
  panel(k,east,2.98,east.len,.02,1.28,stone);
  panel(k,east,2.98,east.len,1.28,4.78,brick);
  porch(k,east,north);
  // The leaf-off east views show one vertical oval light beside the porch.
  const oval = (radiusX: number, radiusY: number, depth: number) =>
    Array.from({ length: 24 }, (_, i) => {
      const angle = i * Math.PI / 12;
      return k.at(east, 3.45 + radiusX * Math.cos(angle), 3.56 + radiusY * Math.sin(angle), depth);
    });
  const rim = oval(.28, .46, .08);
  const reveal = oval(.22, .39, .08);
  const pane = oval(.22, .39, .012);
  k.face(rim, 'ashlar:#a78574', east.n, [reveal]);
  k.face(pane, 'glass:#282728', east.n);
  for (let i = 0; i < reveal.length; i++) {
    const next = (i + 1) % reveal.length;
    k.quad(reveal[i], reveal[next], pane[next], pane[i], wood);
  }

  const bay:V2[]=[[679.02,549.05],[680.29,549.99],[680.28,552.35],[678.98,553.47]];
  for(let i=0;i<3;i++){
    const f=k.edge(...bay[i],...bay[i+1],[1,i-1]);
    panel(k,f,0,f.len,.02,1.28,stone,i===1?[[.61,.28,1.06,.60,false,.17]]:[]);
    const w=i===1?1.42:.68,t=(f.len-w)/2;
    panel(k,f,0,f.len,1.28,9.58,brick,[[t,1.88,w,2.41],[t,5.74,w,2.26]]);
    k.boxF(f,-.01,4.93,f.len+.02,.16,-.02,.085,brick);
  }
  k.prism(bay,9.58,9.72,wood,wood);
  // The north arcade shares the corner post with the street arch.
  panel(k,north,0,north.len,4.78,9.89,brick,[[6.72,5.51,.60,2.69,true],[7.68,5.51,.60,2.69,true]]);
  panel(k,north,2.98,north.len,.02,1.28,stone);
  panel(k,north,2.98,north.len,1.28,4.78,brick,[[4.05,2.29,.49,1.33,true],[5.39,2.28,.57,1.83,true],[6.86,2.30,.49,1.28,true]]);
  const join=k.edge(669.97,543.82,669.97,542.45,[1,0]);
  panel(k,join,0,join.len,.02,9.89,brick);
  panel(k,side,0,side.len,.02,9.89,brick,[[3.17,4.40,.63,2.18,true],[6.29,5.18,.72,2.02],[8.63,5.18,.72,2.02],[6.29,1.17,.69,1.65],[8.64,1.19,.70,1.62]]);
  k.boxF(side,.60,.06,1.26,2.78,.013,.041,wood);
  k.boxF(side,.73,1.51,.99,1.21,.046,.064,glass);
  k.boxF(side,.46,.02,1.56,.14,0,.42,stone);
  // A lean-to roof slopes out over the north door, with visible timber cheek and soffit.
  const hood=[k.at(side,.28,4.24,-.03),k.at(side,2.30,4.24,-.03),k.at(side,2.30,3.27,1.03),k.at(side,.28,3.27,1.03)];
  k.face(hood,slate);k.face(hood.map(p=>p.clone().setY(p.y-.12)),wood);
  for(const t of [.28,2.30])k.face([k.at(side,t,4.23),k.at(side,t,3.17,1.03),k.at(side,t,3.17)],wood);
  for(const f of [side,gable]){
    const a=f===side?3.4:.45,w=f===side?7.67:8.92;
    const end=offset(f,.27);
    k.face([k.at(end,a,8.93,.02),k.at(end,a+w,8.93,.02),k.at(end,a+w/2,13.74,.02)],'shingle:#965d4e',end.n);
    for(const edge of [0,1]){
      const low=k.at(end,a+w*edge,8.73,.25),high=k.at(end,a+w/2,13.89,.25);
      k.quad(low,high,high.clone().setY(13.70),low.clone().setY(8.54),wood,end.n);
    }
    for(let i=0;i<3;i++)k.window(end,a+w/2-1.20+i*.86,9.73,.66,1.19,{glass,frame:wood,surround:wood,sw:.06,panes:[1,2]});
    for(const t of [a+.29,a+.76,a+w-.91,a+w-.43])k.boxF(f,t,8.46,.13,.48,.018,.31,wood);
  }
  panel(k,south,0,south.len,.02,9.87,brick);
  panel(k,gable,0,gable.len,.02,9.88,brick);
  turret(k); fireStair(k);
  k.chimney(676.35,553.23,.96,1.05,8.92,15.70,brick,stone);
  k.box({cx:676.35,cz:553.23,w:1.06,d:1.15},14.33,14.50,brick,brick);
  // Main street ridge and a cross ridge over the rear range.
  k.gable({cx:671.85,cz:549.03,w:14.33,d:9.80},9.89,15.36,slate,'shingle:#9b6454',.55);
  // The rear range runs between the two photographed side gables.
  const n=offset(side,.27),s=offset(gable,.27);
  for(const [a,b] of [[0,.5],[.5,1]]){
    const np=(r:number)=>k.at(n,3.4+7.67*r,r===.5?13.89:8.73,.25);
    const sp=(r:number)=>k.at(s,.45+8.92*r,r===.5?13.89:8.73,.25);
    k.quad(np(a),np(b),sp(b),sp(a),slate,k.at(n,0,1).sub(n.o));
  }
  // Timber soffit and verge project over the canted front, with a continuous head above all three facets.
  for(const [z,sign] of [[544.12,1],[553.94,-1]]){
    const rake=k.edge(679.02,z,679.02,549.03,[1,0]);
    inclinedVerge(k,rake,4.91,9.88,15.36,1.42);
    const e=k.edge(679.02,z,680.43,z,[0,-sign]);
    k.boxF(e,0,9.66,1.41,.17,-.11,.08,wood);
  }
  k.corbelTable(east,0,east.len,9.54,wood,.53);k.corbelTable(north,0,north.len,9.52,wood,.56);
  const attic=offset(east,.23);
  const lights:Light[]=Array.from({length:5},(_,i)=>[2.64+i*.89,10.36,.71,1.10,false,.08]);
  panel(k,attic,2.48,7.06,10.17,11.66,wood,lights);
  k.boxF(attic,2.40,11.67,4.77,.15,-.26,.14,wood);
  k.boxF(attic,2.42,10.02,4.72,.14,-.25,.12,wood);
  const dormer=offset(north,-1.12);
  k.boxF(dormer,3.46,10.65,1.79,1.03,-1.37,.00,wood);
  k.window(dormer,3.61,10.76,1.48,.77,{glass,frame:wood,surround:wood,sw:.045,panes:[2,1]});
  const dp=k.at(dormer,4.35,0,-.55);
  k.hip({cx:dp.x,cz:dp.z,w:2.22,d:1.80},11.68,12.93,slate,.08);
  // Parking court: the brick spur is the base beneath the wood and glass room.
  const door=1.29,dw=.93,dh=2.22;
  panel(k,rear,0,door,.025,4.28,brick);
  panel(k,rear,door+dw,rear.len,.025,4.28,brick);
  panel(k,rear,door,door+dw,dh+.10,4.28,brick);
  k.boxF(rear,door,.09,dw,dh,-.18,-.105,'paint:#727172');
  for(const t of [door,door+dw-.047])k.boxF(rear,t,.09,.047,dh,-.12,.003,wood);
  k.boxF(rear,door-.06,.02,dw+.12,.067,-.16,.18,stone);
  k.boxF(rear,door+.71,1.01,.12,.046,-.105,-.048,'metal:#b4ad9e');
  const box=offset(rear,.34);
  panel(k,box,-.035,rear.len+.035,4.28,5.09,'wood:#776256');
  const boxLights:Light[]=Array.from({length:4},(_,i)=>[.13+i*.89,5.20,.76,1.05,false,.065]);
  panel(k,box,-.035,rear.len+.035,5.09,6.39,wood,boxLights);
  for(const t of [0,rear.len])k.face([k.at(box,t,4.28),k.at(box,t,6.39),k.at(box,t,6.39,-1.72),k.at(box,t,4.28,-1.72)],wood);
  const cap=[k.at(rear,-.13,6.38,.61),k.at(rear,rear.len+.13,6.38,.61),k.at(rear,rear.len+.13,7.78,-3.38),k.at(rear,-.13,7.78,-3.38)];
  k.face(cap,slate);k.boxF(box,-.14,4.20,rear.len+.28,.08,-1.73,.12,wood);
  const high=offset(rear,-3.35);
  panel(k,high,0,rear.len,6.38,8.62,brick);
  panel(k,back,0,back.len,.02,8.62,brick,[[1.61,.22,.76,.55,false,.17],[1.57,2.03,.76,1.71],[1.53,5.80,.82,1.81]]);
  const westGable=k.edge(658.16,544.88,658.12,552.72,[-1,0]);
  const ridge=westGable.len/2;
  panel(k,westGable,0,westGable.len,8.62,13.24,brick,
    [[ridge-.74,9.20,.48,1.23],[ridge+.25,9.20,.48,1.23]],[[0,8.62],[westGable.len,8.62],[ridge,13.24]]);
  for(const t of [-.18,westGable.len+.18]){
    const e=k.at(westGable,t,8.42,.23),peak=k.at(westGable,ridge,13.33,.23);
    k.quad(e,peak,peak.clone().addScaledVector(westGable.n,-7.31),e.clone().addScaledVector(westGable.n,-7.31),slate,k.at(westGable,0,1).sub(westGable.o));
    k.quad(e,peak,peak.clone().setY(13.15),e.clone().setY(8.24),wood,westGable.n);
  }
  // Follow the baked outline between the photographed planes, including the screened rear service jogs.
  const ring=parts[0].r[0];
  // Close the upper surfaces of the plan offsets where the pitched ranges step in.
  const roofPoint=(i:number,y:number)=>k.at(k.edge(ring[2*i],ring[2*i+1],ring[2*i]+1,ring[2*i+1]),0,y);
  const up=k.at(east,0,1).sub(east.o);
  for(const ids of [[0,1,2,3],[7,8,9,10],[9,10,11,12]]){
    k.face(ids.map(i=>roofPoint(i,9.89)),slate,up);
  }
  for(const i of [0,7,9,10,12,14]){
    const j=(i+1)%(ring.length/2);
    const f=k.edge(ring[2*i],ring[2*i+1],ring[2*j],ring[2*j+1]);
    panel(k,f,0,f.len,.02,i===12||i===14?6.40:9.89,brick);
  }
  for(const t of [0,rear.len]){
    const a=k.at(rear,t,0),b=k.at(high,t,0);
    const cheek=k.edge(a.x,a.z,b.x,b.z,[0,t===0?-1:1]);
    panel(k,cheek,0,cheek.len,6.40,7.76,brick,[],[[0,6.40],[cheek.len,6.40],[cheek.len,7.76],[0,6.57]]);
  }
 }
};
export default model;

