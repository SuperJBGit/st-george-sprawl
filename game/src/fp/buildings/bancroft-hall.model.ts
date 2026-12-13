import { Vector3 } from 'three';
import type { Frame, Kit, Shape, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brown = 'brick:#a76047,#a67a63';
const sandstone = 'rubble:#9f8979,#726457';
const carved = 'ashlar:#ad9787';
const cream = 'paint:#e0d6bd';
const darkSash = 'paint:#2b2626';
const sash = 'paint:#d4cfbd';
const tile = 'slate:#aa664b';
const roof = 'slate:#575254';
const academic = 'brick:#ac705b,#a17665';
const limestone = 'ashlar:#d1c4ac';
const glass = 'glass:#33434b';
const metal = 'metal:#454c50';
const up = new Vector3(0,1,0);
type Hole = { x:number; y:number; w:number; h:number; depth:number; round?:boolean; cols?:number; rows?:number; trim?:string; glass?:string; open?:boolean };
const rect = (l:number,r:number,b:number,t:number):V2[] => [[l,b],[r,b],[r,t],[l,t]];
const vertices = (k:Kit,f:Frame,p:V2[],z:number) => p.map(([x,y])=>k.at(f,x,y,z));
function panel(k:Kit,f:Frame,x:number,y:number,w:number,h:number,z:number,mat:string) {
  k.face(vertices(k,f,rect(x,x+w,y,y+h),z),mat,f.n);
}
function wall(k:Kit,f:Frame,outline:V2[],z:number,mat:string,holes:Hole[] = []) {
  const loops = holes.map(o=>k.outline(o.x,o.y,o.w,o.h,o.round?'round':'rect'));
  k.face(vertices(k,f,outline,z),mat,f.n,loops.map(loop=>vertices(k,f,loop,z)));
  holes.forEach((o,i)=>{
    const loop=loops[i], back=z-o.depth, trim=o.trim??mat;
    for (let j=0;j<loop.length;j++) {
      const a=loop[j],b=loop[(j+1)%loop.length];
      k.quad(k.at(f,...a,z),k.at(f,...b,z),k.at(f,...b,back),k.at(f,...a,back),trim);
    }
    if(o.round && (mat===sandstone || o.trim===carved)){
      const cx=o.x+o.w/2, spring=o.y+o.h-o.w/2, radius=o.w/2;
      const point=(a:number,r:number)=>k.at(f,cx+r*Math.cos(a),spring+r*Math.sin(a),z+.054);
      for(let j=0;j<11;j++){
        const a=j*Math.PI/11+.009,b=(j+1)*Math.PI/11-.009;
        k.quad(point(a,radius+.016),point(b,radius+.016),point(b,radius+.25),point(a,radius+.25),j%3===1?'ashlar:#967d6c':carved,f.n);
      }
    }
    if(o.open)return;
    k.face(vertices(k,f,loop,back),o.glass??glass,f.n);
    const frameMaterial=mat===academic?darkSash:sash;
    const shape:Shape=o.round?'round':'rect';
    const paneEdge=k.outline(o.x+.05,o.y+.05,o.w-.10,o.h-.10,shape);
    k.face(vertices(k,f,loop,back+.044),frameMaterial,f.n,[vertices(k,f,paneEdge,back+.044)]);
    const spring=o.y+o.h-(o.round?o.w/2:0);
    for(let j=1;j<(o.rows??2);j++){
      const y=o.y+j*(spring-o.y)/(o.rows??2);
      panel(k,f,o.x,y-.029,o.w,.058,back+.061,frameMaterial);
    }
    for(let j=1;j<(o.cols??1);j++){
      panel(k,f,o.x+o.w*j/(o.cols??1)-.028,o.y,.056,spring-o.y,back+.071,frameMaterial);
    }
    if(o.round)panel(k,f,o.x,spring-.046,o.w,.092,back+.074,frameMaterial);
    if(o.trim){
      const outer=k.outline(o.x,o.y,o.w,o.h,shape,.092);
      k.face(vertices(k,f,outer,z+.029),trim,f.n,[vertices(k,f,loop,z+.029)]);
      k.boxF(f,o.x-.10,o.y-.105,o.w+.20,.10,z+.036,z+.145,trim);
    }
  });
}
function cylinderBand(k:Kit,cx:number,cz:number,y:number,top:number,r:number,rt:number,mat:string) {
  const ring=(s:number,h:number,i:number)=>new Vector3(cx+s*Math.cos(i*Math.PI/16),h,cz+s*Math.sin(i*Math.PI/16));
  for(let i=0;i<32;i++)k.quad(ring(r,y,i),ring(r,y,i+1),ring(rt,top,i+1),ring(rt,top,i),mat,ring(1,0,i+.5).sub(new Vector3(cx,0,cz)));
}
function turret(k:Kit,cx:number,cz:number) {
  // The rounded brick oriel is carried above the open corner by a stepped stone corbel.
  for(const [y,top,r,rt] of [[5.04,5.22,.56,.92],[5.22,5.52,.92,1.23],[5.52,5.79,1.23,1.34],[5.79,5.88,1.34,1.39]])
    cylinderBand(k,cx,cz,y,top,r,rt,carved);
  for(const [bottom,top,r,n,mat,bay] of [[5.88,8.96,1.32,8,brown,true],[9.01,9.73,1.41,16,tile,false],[9.73,11.15,1.41,12,tile,true]] as const) {
    for(let i=0;i<n;i++){
      const turn=bottom<9?Math.PI/8:0, a=2*Math.PI*i/n-turn,b=2*Math.PI*(i+1)/n-turn,mid=(a+b)/2;
      const f=k.edge(cx+r*Math.cos(a),cz+r*Math.sin(a),cx+r*Math.cos(b),cz+r*Math.sin(b),[Math.cos(mid),Math.sin(mid)]);
      const visible=Math.sin(mid)>.03 || Math.cos(mid)<-.10;
      const window=bay && visible && (bottom>9 || i%2===0);
      const margin=bottom>9?.07:.094;
      wall(k,f,rect(0,f.len,bottom,top),0,mat,window?[{x:margin,y:bottom+.13,w:f.len-2*margin,h:top-bottom-.28,depth:bottom>9?.10:.16,rows:bottom>9?4:1,cols:bottom>9?2:1}]:[]);
    }
  }
  for(const i of [2,4]){
    const a=i*Math.PI/4-Math.PI/8,b=a+Math.PI/4;
    const f=k.edge(cx+1.32*Math.cos(a),cz+1.32*Math.sin(a),cx+1.32*Math.cos(b),cz+1.32*Math.sin(b),[Math.cos(a+.39),Math.sin(a+.39)]);
    for(let j=1;j<5;j++)panel(k,f,.101+j*(f.len-.202)/5,8.17,.026,.625,-.086,sash);
    for(const y of [8.156,8.46])panel(k,f,.088,y,f.len-.176,.042,-.078,sash);
    k.boxF(f,.038,8.839,f.len-.076,.102,.002,.083,carved);
  }
  for(const [y,top,r,rt] of [[8.96,9.01,1.38,1.42],[11.15,11.32,1.48,1.50],[11.32,11.40,1.50,1.44]])
    cylinderBand(k,cx,cz,y,top,r,rt,cream);
  for(const [y,top,r,rt] of [[11.4,11.9,1.44,1.21],[11.9,12.48,1.21,.83],[12.48,13.05,.83,.22]])cylinderBand(k,cx,cz,y,top,r,rt,tile);
  cylinderBand(k,cx,cz,13.05,13.22,.23,.12,metal);
  cylinderBand(k,cx,cz,13.22,13.73,.12,.055,metal);
  cylinderBand(k,cx,cz,13.73,13.89,.055,.13,metal);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16, b=(i+.64)*Math.PI/16;
    const f=k.edge(cx+1.47*Math.cos(a),cz+1.47*Math.sin(a),cx+1.47*Math.cos(b),cz+1.47*Math.sin(b),[Math.cos(a),Math.sin(a)]);
    k.boxF(f,0,11.04,f.len,.11,.016,.067,cream);
  }
  // Winter and summer porch studies. Two courses of shallow leaf relief.
  const relief='ashlar:#886954';
  cylinderBand(k,cx,cz,5.438,5.51,1.317,1.317,relief);
  cylinderBand(k,cx,cz,5.752,5.797,1.382,1.389,relief);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,b=a+.19;
    if(Math.sin(a)<0 && Math.cos(a)>0)continue;
    const f=k.edge(cx+1.365*Math.cos(a),cz+1.365*Math.sin(a),cx+1.365*Math.cos(b),cz+1.365*Math.sin(b),[Math.cos(a),Math.sin(a)]);
    const leaf=(x:number,y:number,w:number,h:number,d:number)=>{
      const p=[k.at(f,x-w,y,d),k.at(f,x,y+h,d),k.at(f,x+w,y,d),k.at(f,x,y-h,d)];
      for(let n=0;n<4;n++)k.face([p[n],p[(n+1)%4],k.at(f,x,y,d+.056)],n%2?relief:carved,f.n);
    };
    leaf(.129,5.638,.115,.099,-.029);
    leaf(.099,5.359,.093,.072,-.242);
  }
  k.face(Array.from({length:32},(_,i)=>new Vector3(cx+.561*Math.cos(i*Math.PI/16),5.04,cz+.561*Math.sin(i*Math.PI/16))),relief,up.clone().negate());
  cylinderBand(k,cx,cz,9.006,9.127,1.48,1.51,cream);
  cylinderBand(k,cx,cz,9.65,9.74,1.454,1.49,cream);
  cylinderBand(k,cx,cz,11.134,11.233,1.50,1.612,cream);
  k.finial(cx,13.89,cz,.39,metal);
}
function house(k:Kit) {
  const south=k.edge(512.04,1136.05,520.85,1136.05,[0,1]);
  const west=k.edge(512.04,1126.66,512.04,1136.05,[-1,0]);
  const back=k.edge(512.04,1126.66,520.85,1126.66,[0,-1]);
  const east=k.edge(520.85,1126.66,520.85,1136.05,[1,0]);
  const length=south.len, corner=2.86,face=.30;
  wall(k,south,rect(corner,length,0,5.63),face,sandstone,[...[4.260,6.878].map(c=>({x:c-.8445,y:2.239,w:1.689,h:2.553,depth:.245,round:true,cols:2,trim:carved})), ...[4.32,6.95].map(c=>({x:c-.395,y:.34,w:.79,h:.56,depth:.22,rows:1,trim:carved}))]);
  wall(k,south,rect(corner,length,5.63,9.16),face,brown);
  // The first-floor bay has a centre sash and two narrower angled sashes.
  // Front bay is solid above and below each sash.
  const bayEdges:V2[]=[[517.05,1136.38],[517.50,1136.88],[519.22,1136.88],[519.69,1136.38]];
  for(let i=0;i<3;i++){
    const a=bayEdges[i],b=bayEdges[i+1],f=k.edge(...a,...b,[0,1]);
    wall(k,f,rect(0,f.len,5.70,8.98),0,carved,[{x:.105,y:6.19,w:f.len-.21,h:2.47,depth:.15}]);
    k.boxF(f,0,5.71,f.len,.17,-.03,.126,carved);
  }
  for(const [y,z] of [[5.57,.47],[9.11,.56]]) k.boxF(south,corner,y,length-corner,.16,face+.025,z,carved);
  // Open front arch and two west-facing arches; the landing links them to the recessed timber door.
  wall(k,south,rect(-.29,corner,0,5.65),.322,sandstone,[{x:.29,y:.97,w:1.85,h:3.84,depth:.35,round:true,open:true}]);
  for(const [t0,w] of [[-.02,.36],[2.26,.40]]) {
    k.boxF(south,t0,1.03,w,2.42,.335,.43,carved);
    k.boxF(south,t0-.06,3.44,w+.12,.16,.334,.49,carved);
  }
  const sideHoles:Hole[]=[5.92,7.64].map(x=>({x,y:2.36,w:1.37,h:2.46,depth:.32,round:true,open:true}));
  wall(k,west,rect(5.55,west.len+.30,0,5.61),.308,sandstone,[...sideHoles,{x:5.728,y:.127,w:.639,h:.741,depth:.202,round:true,cols:1,rows:1,trim:carved}]);
  for(const x of [5.84,7.57,9.22])k.boxF(west,x,2.24,.25,.16,.313,.43,carved);
  k.boxF(south,-.24,.045,3.10,.92,-3.71,.24,carved);
  for(let i=0;i<5;i++)k.boxF(south,.17,.037,2.04,(i+1)*.183,.36+(4-i)*.28,.63+(4-i)*.28,carved);
  const inner=-2.65;
  wall(k,south,rect(-.28,corner,.98,5.62),inner,brown,[{x:.55,y:1.00,w:1.17,h:2.69,depth:.21,glass:'paint:#68483a',trim:carved,rows:1}]);
  for(const dx of [.71,1.12])for(const y of [1.29,2.33])
    panel(k,south,dx,y,.32,.75,inner-.15,'paint:#4e3029');
  k.boxF(south,1.51,1.86,.08,.15,inner-.135,inner-.045,metal);
  wall(k,west,rect(6.9,west.len+.27,1.01,5.56),-2.86,brown);
  k.face([k.at(south,-.26,5.58,face),k.at(south,corner-.02,5.58,face),k.at(south,corner-.02,5.58,inner),k.at(south,-.26,5.58,inner)],carved,up.clone().negate());
  wall(k,west,rect(0,5.55,0,5.60),.308,brown,[
    {x:.60,y:.27,w:.9,h:1.09,round:true,depth:.23,trim:carved},{x:4.07,y:.27,w:.9,h:1.09,round:true,depth:.23,trim:carved},
    {x:3.02,y:2.13,w:2.27,h:3.05,depth:.24,cols:3,trim:carved}]);
  wall(k,west,rect(0,west.len,5.61,9.15),.30,brown,[
    {x:2.58,y:6.09,w:1.759,h:2.57,cols:3,depth:.18,trim:cream},
    ...[4.58,5.57,6.56].map(x=>({x,y:7.59,w:.72,h:1.05,depth:.17,rows:1,trim:carved}))]);
  wall(k,south,rect(-.25,corner+.03,5.638,9.167),.297,brown);
  wall(k,east,rect(0,east.len,0,9.15),.015,brown);
  // Finish the exposed thickness to the east backing plane without carrying
  // the stone openings around the unobserved side.
  const cheek=k.edge(520.862,1135.997,520.862,1136.366,[1,0]);
  wall(k,cheek,rect(0,cheek.len,.001,5.627),.009,sandstone);
  wall(k,cheek,rect(0,cheek.len,5.627,9.178),.009,brown);
  k.boxF(south,length-.105,.016,.131,5.602,-.072,.296,sandstone);
  k.boxF(south,length-.108,5.623,.133,3.54,-.081,.295,brown);
  k.boxF(south,corner-.1,1.028,.111,4.528,-3.477,.198,brown);
  wall(k,back,rect(0,back.len,0,9.15),.012,brown);
  k.gable({cx:516.44,cz:1131.36,w:8.82,d:9.39},9.18,13.25,roof,undefined,.35);
  const gableFrame=k.edge(511.67,1126.38,511.67,1136.38,[-1,0]);
  wall(k,gableFrame,[[0,9.16],[10,9.16],[5,13.24]],0,tile,[{x:3.10,y:9.49,w:3.46,h:1.29,depth:.13,cols:3,rows:1,trim:cream}]);
  for(const [a,b] of [[[0,9.18],[5,13.27]],[[5,13.27],[10,9.18]]] as const){
    const outer=[k.at(gableFrame,a[0],a[1],.03),k.at(gableFrame,b[0],b[1],.03),k.at(gableFrame,b[0],b[1]+.14,.03),k.at(gableFrame,a[0],a[1]+.14,.03)];
    k.face(outer,cream,gableFrame.n);
  }
  const dorm=k.edge(517.04,1135.88,519.28,1135.88,[0,1]);
  wall(k,dorm,[[0,9.25],[2.24,9.25],[2.24,10.86],[1.12,12.06],[0,10.86]],0,tile,[{x:.46,y:9.48,w:1.32,h:1.22,depth:.16,trim:cream}]);
  k.gable({cx:518.16,cz:1134.65,w:2.45,d:2.26,rot:Math.PI/2},10.86,12.09,roof,undefined,.13);
  k.boxF(west,.01,9.04,9.39,.15,.325,.54,cream);
  k.boxF(south,0,9.18,8.89,.15,.32,.54,cream);
  for(const [x,z] of [[511.668,1134.143],[511.662,1136.45],[514.481,1136.462]]){
    const b=x>514?1:2.32;
    cylinderBand(k,x,z,b,b+.09,.219,.198,carved);
    cylinderBand(k,x,z,b+.09,b+.16,.198,.145,carved);
    cylinderBand(k,x,z,b+.16,3.643,.139,.123,'paint:#995f4c');
    cylinderBand(k,x,z,3.643,3.744,.136,.204,carved);
    cylinderBand(k,x,z,3.744,3.812,.207,.211,carved);
  }
  for(const x of [4.26,6.878]){
    k.boxF(south,x-.98,3.879,1.96,.1,.339,.469,carved);
    for(const s of [-1,1])for(let j=0;j<3;j++)k.boxF(south,x+s*(.907+.06*j)-.022,2.196,.043,1.66,.345,.422,carved);
  }
  for(let j=0;j<18;j++)k.boxF(west,.11+j*.49,8.894,.126,.133,.31,.595,cream);
  for(let j=0;j<14;j++)k.boxF(south,2.934+j*.411,8.917,.123,.167,.322,.602,cream);
  turret(k,512.46,1136.133);
  for(const h of [5.699,8.979])k.face(bayEdges.map(([x,z])=>new Vector3(x,h,z)),carved,h<6?up.clone().negate():up);
  k.boxF(south,2.784,.05,.088,5.52,-2.763,.294,brown);
  k.boxF(south,2.81,5.549,5.999,.143,-.103,.283,carved);
  k.boxF(south,-.294,5.576,3.152,.083,-.402,.283,carved);
  k.boxF(west,5.36,2.052,4.288,.155,.312,.491,carved);
}

// The City shell supplies the unphotographed wings and backs the recessed frontage.
function academicWings(k:Kit) {
  const front=k.edge(485.93,1130.14,507.04,1130.14,[0,1]);
  const openings:Hole[]=[];
  for(const x of [7.98,14.92]){
    for(const y of [4.65,8.54,12.42])openings.push({x,y,w:5.74,h:2.46,depth:.245,cols:5,rows:2,glass:'glass:#182b36'});
    openings.push({x:x+.44,y:.38,w:4.87,h:2.95,depth:.32,cols:5,rows:2,trim:limestone,glass:'glass:#23302f'});
  }
  // Western glazing photographed by U of T LSM. Both recesses have opaque
  // shadow backs. Their leaf arrangement is concealed by shade and planting.
  openings.push({x:2.10,y:4.71,w:1.52,h:10.23,depth:.335,cols:1,rows:5,glass:'glass:#222831'},
    {x:1.57,y:.105,w:2.21,h:2.97,depth:.615,cols:1,rows:1,glass:'paint:#231e1f'},
    {x:5.95,y:.139,w:.54,h:2.91,depth:.41,cols:1,rows:1,glass:'paint:#261f20'});
  for(const y of [4.62,8.5,12.4]){
    openings.push({x:5.94,y,w:.52,h:2.53,depth:.28,cols:1,rows:1,glass:'glass:#241f24'});
    k.boxF(front,5.86,y-.106,.68,.094,.319,.492,limestone);
  }
  for(const t of [1.72,3.73])k.boxF(front,t,4.02,.192,11.27,.311,.482,academic);
  for(const [x,w] of [[.015,1.53],[3.81,2.1],[6.53,1.764]])k.boxF(front,x,.01,w,1.24,.312,.406,limestone);
  for(const y of [3.163,4.01])k.boxF(front,.012,y,7.29,.301,.317,.474,limestone);
  for(const [x,w] of [[.02,1.502],[3.842,2.059],[6.56,.62]])k.boxF(front,x,3.466,w,.532,.314,.389,limestone);
  k.boxF(front,1.335,3.08,2.702,.139,.481,.658,limestone);
  for(const t of [8.42,15.36]){
    for(const x of [t-.358,t+4.9])k.boxF(front,x,.13,.32,3.431,.318,.544,limestone);
    k.boxF(front,t-.372,3.379,5.62,.62,.477,.599,limestone);
    k.boxF(front,t-.417,4.003,5.713,.13,.319,.751,'metal:#77726b');
    k.boxF(front,t-.033,.25,4.936,.116,.321,.572,limestone);
  }
  // Front-to-tower return and covered edges along the cutback.
  k.boxF(front,.001,15.892,21.087,.048,-.51,.316,academic);
  k.boxF(front,.001,.016,.042,15.87,-.491,.291,academic);
  k.boxF(front,21.05,.029,.065,15.853,-.499,.834,academic);
  wall(k,front,rect(0,front.len,.018,15.89),.31,academic,openings);
  for(const x of [7.46,14.40,20.89])k.boxF(front,x-.23,3.87,.46,11.75,.327,.64,academic);
  for(const y of [3.55,15.33])k.boxF(front,7.4,y,front.len-7.4,.30,.33,.45,limestone);
  for(const o of openings.filter(o=>o.y>4 && o.w>5)){
    k.boxF(front,o.x-.02,o.y-.105,o.w+.04,.10,.32,.47,limestone);
    if(o.y<12)for(const u of [o.x+.54,o.x+4.21]){
      panel(k,front,u,o.y+o.h+.40,.85,.39,.33,'paint:#614d42');
      for(let j=0;j<4;j++)panel(k,front,u+.03,o.y+o.h+.43+j*.081,.79,.022,.351,metal);
    }
  }
  const tower=k.edge(507.01,1130.79,512.03,1130.79,[0,1]);
  wall(k,tower,rect(0,tower.len,0,19.1),.19,academic,[
    {x:2.84,y:4.14,w:.84,h:10.82,depth:.42,cols:1,rows:7},
    ...[4.44,8.40,12.27].map(y=>({x:.63,y,w:.46,h:2.51,depth:.33,rows:1})),
    {x:3.03,y:.055,w:1.32,h:2.62,depth:.58,rows:1,glass:'glass:#353c3b'}]);
  for(const y of [4.324,8.289,12.155])k.boxF(tower,.529,y,.693,.093,.199,.359,limestone);
  k.boxF(tower,.511,16.002,.86,1.323,.193,.211,limestone);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)panel(k,tower,.592+i*.174,16.082+j*.193,.103,.141,.216,academic);
  for(const y of [3.27,3.77,15.32])k.boxF(tower,0,y,tower.len,.20,.206,.33,limestone);
  const flank=k.edge(512.03,1126.66,512.03,1130.98,[1,0]);
  wall(k,flank,rect(0,flank.len,0,15.89),.012,academic);
  wall(k,flank,rect(0,flank.len,15.89,19.11),.014,'metal:#73777a');
  for(let x=.12;x<flank.len;x+=.20)panel(k,flank,x,15.91,.035,3.16,.041,'metal:#565b60');
  wall(k,k.edge(507.01,1126.66,507.01,1130.98,[-1,0]),rect(0,4.32,15.91,19.1),.04,academic);
  wall(k,k.edge(507.01,1126.66,512.03,1126.66,[0,-1]),rect(0,5.02,15.91,19.1),.04,academic);
  k.box({cx:509.52,cz:1128.82,w:5.13,d:4.43},19.12,19.25,metal,metal);
}

function planting(k:Kit){
  const f=k.edge(485.93,1130.14,521,1130.14,[0,1]);
  const iron='paint:#373938';
  const box=(x:number,y:number,w:number,h:number,z:number,d:number,m:string)=>k.boxF(f,x,y,w,h,z,z+d,m);
  for(const [x,w,z,h] of [[.43,.79,1.28,.84],[4.51,.71,1.43,.86],[7.03,3.42,1.84,.73],[10.74,5.02,1.76,.69],[15.92,5.38,1.77,.74],[24.48,1.032,4.21,1.05],[24.96,.88,5.36,.65]]){
    box(x,.027,w,.137,z,.715,'paint:#644f42');
    box(x+.049,.126,w-.097,h-.114,z+.023,.651,'paint:#536940');
    box(x+.138,h-.035,w-.276,.111,z+.104,.511,'paint:#62804e');
  }
  // Blue signs beside the university walk and the side arches.
  for(const [x,z,w] of [[6.54,2.97,1.38],[24.91,6.66,1.21]]){
    for(const u of [x,x+w])box(u,0,.049,1.52,z,.056,iron);
    box(x+.051,.647,w-.057,.801,z+.012,.043,'paint:#19467a');
    for(const [u,v,b] of [[.142,1.266,.231],[.412,1.266,.134],[.142,.81,.053],[.218,.81,.183]])box(x+u,v,b,.041,z+.058,.007,cream);
  }
  for(const x of [9.615,11.11]){
    for(const z of [3.08,3.455])box(x,0,.055,.47,z,.055,iron);
    box(x,.26,.056,.701,3.055,.046,iron);
    box(x,.641,.052,.041,3.06,.45,iron);
  }
  for(let i=0;i<5;i++)box(9.461,.449,1.84,.044,3.07+i*.091,.074,iron);
  for(let i=0;i<17;i++)box(9.483+i*.11,.499,.053,.425,3.078,.044,iron);
  box(9.432,.905,1.879,.054,3.043,.064,iron);
  for(const [x,z,r] of [[1.263,3.74,.81],[12.31,3.402,1.136],[22.74,5.75,.914]]){
    box(x,0,.089,3.835,z,.091,'paint:#634b38');
    for(const j of [-1,1])k.quad(k.at(f,x,2.124,z),k.at(f,x+.065,2.124,z),k.at(f,x+.64*j+.044,3.739,z+.12),k.at(f,x+.64*j,3.739,z+.12),iron,f.n);
    const at=(i:number,y:number,a:number)=>k.at(f,x+a*r*Math.cos(i*Math.PI/4),y,z+a*r*Math.sin(i*Math.PI/4));
    for(let i=0;i<8;i++)for(const [y,a,h,b] of [[2.79,.013,3.41,.923],[3.41,.923,4.675,.738],[4.675,.738,5.529,.007]])
      k.quad(at(i,y,a),at(i+1,y,a),at(i+1,h,b),at(i,h,b),i%3?'paint:#62804e':'paint:#536940',at(i+.5,0,1).sub(at(0,0,0)));
  }
}
const model:BuildingModel={
 name:'Bancroft Hall',
 facades:[
  {"label":"Academic wing · west glazed strip and recesses","a":[485.93,1130.14],"b":[494.1,1130.14],"photos":1},
  {
    "label": "Brown House · south stone arches and porch",
    "a": [
      512.04,
      1136.05
    ],
    "b": [
      520.85,
      1136.05
    ],
    "photos": 4
  },
  {
    "label": "Brown House · west gable and porch return",
    "a": [
      512.01,
      1129.86
    ],
    "b": [
      512.04,
      1136.05
    ],
    "photos": 3
  },
  {
    "label": "Academic wing · east street bays",
    "a": [
      494.1,
      1130.14
    ],
    "b": [
      507.04,
      1130.14
    ],
    "photos": 1
  },
  {
    "label": "Academic tower · upper east return and south slots",
    "a": [
      512.01,
      1126.66
    ],
    "b": [
      512.03,
      1130.98
    ],
    "photos": 3
  }
],
 views:[
  {
    "label": "Winter southwest · porch and west sash",
    "cam": [
      498.2,
      1.65,
      1147.4
    ],
    "look": [
      511.143,
      6.767,
      1135.972
    ],
    "fov": 33.316,
    "ref": "https://www.flickr.com/photos/snuffy/4360585230/",
    "imageSize": [
      766,
      1024
    ]
  },
  {
    "label": "SimonP · stone porch and turret",
    "cam": [
      501.8,
      1.66,
      1147.6
    ],
    "look": [
      512.676,
      6.447,
      1134.62
    ],
    "fov": 37.87,
    "ref": "https://commons.wikimedia.org/wiki/File:Robert_Brown_House.JPG",
    "imageSize": [
      768,
      1024
    ]
  },
  {
    "label": "SimonP · academic frontage",
    "cam": [
      488.288,
      1.68,
      1143.083
    ],
    "look": [
      501.96,
      7.058,
      1131.94
    ],
    "fov": 35.45,
    "ref": "https://commons.wikimedia.org/wiki/File:Bancroft_Building.JPG",
    "imageSize": [
      768,
      1024
    ]
  },
  {
    "label": "Krawczyk · southwest junction",
    "cam": [
      500.8,
      1.67,
      1146.6
    ],
    "look": [
      512.82,
      6.674,
      1134.823
    ],
    "fov": 36.075,
    "ref": "https://www.acotoronto.ca/images/buildings/Large/BancroftHall.jpg",
    "imageSize": [
      735,
      1000
    ]
  },
  {
    "label": "Relocation · south ornament only",
    "cam": [
      516.5,
      3.8,
      1147.4
    ],
    "look": [
      515.464,
      5.367,
      1129.4
    ],
    "fov": 59.8,
    "ref": "https://www.acotoronto.ca/images/buildings/Large/3S94cvnf7x.jpg",
    "imageSize": [
      640,
      1024
    ]
  },
  {"label":"University BF western approach","cam":[485.93,1.72,1142.67],"look":[493.28,5.49,1130.37],"fov":87.8,"ref":"https://lsm.utoronto.ca/images/Photos/Website/BuildingPhoto/BF.JPG","imageSize":[600,400]},
  {"label":"West approach","cam":[487.71,1.34,1137.47],"look":[491.26,3.76,1130.33],"fov":82,"imageSize":[960,600]},
  {"label":"East approach","cam":[510.78,1.32,1139.82],"look":[499.27,4.13,1130.51],"fov":82,"imageSize":[960,600]},
  {"label":"West strip underside","cam":[489.6,1.33,1132.8],"look":[488.52,3.01,1130.25],"fov":96,"imageSize":[960,600]},
  {"label":"West abutment","cam":[488.26,1.39,1134.52],"look":[485.98,5.94,1130.74],"fov":90,"imageSize":[960,600]},
  {"label":"Slim stack and lintel","cam":[491.55,1.3,1133.83],"look":[493.24,3.77,1130.38],"fov":90,"imageSize":[960,600]},
  {"label":"Stone lower surround","cam":[500.93,1.38,1134.34],"look":[498.67,3.32,1130.47],"fov":95,"imageSize":[960,600]},
  {"label":"Tower joint","cam":[505.28,1.39,1134.89],"look":[507.46,4.24,1130.68],"fov":90,"imageSize":[960,600]},
  {"label":"Tower and house","cam":[509.84,1.32,1135.05],"look":[511.92,4.26,1131.4],"fov":96,"imageSize":[960,600]},
  {"label":"Two west arches","cam":[507.98,1.35,1137.5],"look":[512.03,3.98,1135.05],"fov":90,"imageSize":[960,600]},
  {"label":"South steps and underside","cam":[515.34,1.33,1139.16],"look":[512.95,4.33,1136.3],"fov":96,"imageSize":[960,600]},
  {"label":"East approach to house","cam":[524.53,1.36,1140.92],"look":[517.42,4.17,1136.46],"fov":84,"imageSize":[960,600]},
  {"label":"West approach to house","cam":[503.57,1.36,1141.8],"look":[513.35,5.08,1135.61],"fov":85,"imageSize":[960,600]},
  {"label":"Oriel carving","cam":[510.97,1.46,1139.24],"look":[513.22,5.49,1136.07],"fov":51,"imageSize":[960,600]}
],
 build(k){ academicWings(k); house(k); planting(k); }
};
export default model;
