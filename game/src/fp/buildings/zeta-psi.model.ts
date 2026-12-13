import type {BuildingModel} from '../kit/models';
import type {Frame,Kit,V2} from '../kit/kit';

const stone='rubble:#928071,#72675e', plinth='ashlar:#8c7a69';
const trim='ashlar:#ad9380', carved='rubble:#ab9381,#907b6d';
const tile='shingle:#b46346', copper='copper:#526b5e';
const sash='paint:#5c4940', glass='glass:#495453', shade='paint:#40372f';
const iron='iron:#443e36';

function face(k:Kit,f:Frame,points:V2[],depth:number,mat:string,holes:V2[][]=[]){
  const on=(p:V2)=>k.at(f,p[0],p[1],depth);
  k.face(points.map(on),mat,f.n,holes.map(h=>h.map(on)));
}
function jambs(k:Kit,f:Frame,path:V2[],front:number,back:number,mat:string){
  for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length];
    k.quad(k.at(f,...a,front),k.at(f,...b,front),k.at(f,...b,back),k.at(f,...a,back),mat);
  }
}
function archStones(k:Kit,f:Frame,cx:number,cy:number,r:number,thick:number,d:number,count:number){
  for(let j=0;j<count;j++){
    const a=j*Math.PI/count+.006,b=(j+1)*Math.PI/count-.006;
    const point=(ang:number,rad:number):V2=>[cx+rad*Math.cos(ang),cy+rad*Math.sin(ang)];
    face(k,f,[point(a,r),point(b,r),point(b,r+thick),point(a,r+thick)],d, j%3===1?trim:carved);
  }
}
type Light=[number,number,number,number];
const gableLights:Light[]=[[.97,2.12,1.17,2.22],[4.55,2.12,1.17,2.22],[1.18,5.86,1.11,2.14],[4.76,5.86,1.11,2.14]];
const gableSlots:Light[]=[[1.17,.26,.54,.58],[4.75,.26,.54,.58]];
function recessed(k:Kit,f:Frame,o:Light,wall:number,depth:number,barred=false,arched=false,divided=true){
  const [t,y,w,h]=o, path=k.outline(t,y,w,h,arched?'round':'rect'),back=wall-depth;
  jambs(k,f,path,wall,back,plinth);
  face(k,f,path,back,barred?'glass:#262727':glass);
  for(const u of [t+.013,t+w-.058])k.boxF(f,u,y+.012,.045,h-(arched?w*.5:.026),back+.009,back+.061,sash);
  if(barred){
    for(let n=1;n<5;n++)k.boxF(f,t+w*n/5-.014,y+.014,.028,h-.029,back+.029,back+.064,iron);
  }else if(divided){
    k.boxF(f,t+.042,y+h*.65,w-.084,.062,back+.018,back+.076,sash);
  }
  k.boxF(f,t-.045,y-.073,w+.09,.07,wall-.018,wall+.09,trim);
}
function stair(k:Kit,f:Frame,t:number){
  const width=2.18,run=2.76,landing=1.55;
  const tread='paint:#aba49b';
  k.boxF(f,t,0.031,width,landing-.031,-1.26,.16,tread);
  for(let j=0;j<9;j++)k.boxF(f,t,.035,width,(9-j)*.165,.17+j*run/9,.167+(j+1)*run/9,tread);
  for(const side of [t-.26,t+width+.04]){
    // Both cheeks have continuous sloping masonry beneath the projecting stone coping.
    const up = f.u.clone().set(0, 1, 0);
    const cheek = (left: number, right: number, backY: number, footY: number,
                   bottomBack: number, bottomFoot: number, material: string) => {
      const near = (u: number, y: number) => k.at(f, u, y, .16);
      const far = (u: number, y: number) => k.at(f, u, y, 2.94);
      const a = near(left, backY), b = near(right, backY);
      const c = far(right, footY), d = far(left, footY);
      const e = near(left, bottomBack), g = near(right, bottomBack);
      const h = far(right, bottomFoot), j = far(left, bottomFoot);
      k.quad(a, b, c, d, material, up);
      k.quad(a, d, j, e, material, f.u.clone().negate());
      k.quad(b, g, h, c, material, f.u);
      k.quad(d, c, h, j, material, f.n);
      k.quad(a, e, g, b, material, f.n.clone().negate());
    };
    cheek(side, side + .23, 1.90, .54, .033, .033, plinth);
    cheek(side - .035, side + .268, 2.00, .64, 1.90, .54, tread);
    for(let j=0;j<4;j++)k.boxF(f,side+.09,1.91-j*.46,.041,.49,.18+j*.91,.22+j*.91,iron);
    const rail=(y:number,dep:number)=>k.at(f,side+.11,y,dep);
    k.quad(rail(2.43,.16),rail(1.06,2.95),rail(1.01,2.95),rail(2.38,.16),iron);
  }
}
function entry(k:Kit,f:Frame){
  const t=10.07,w=2.19,y=1.53,h=3.38;
  const opening=k.outline(t,y,w,h,'round'),loggia=k.outline(9.87,5.26,2.67,2.73);
  face(k,f,[[0,.025],[15.77,.025],[15.77,8.99],[0,8.99]],.065,stone,[opening,loggia,...[...gableLights,...gableSlots].map(o=>k.outline(...o)),
    ...[8.09,13.39].flatMap(t=>[k.outline(t,2.75,1,1.31,'round'),k.outline(t+.10,6.48,.80,1.28,'round')])]);
  jambs(k,f,opening,.07,-1.18,plinth);jambs(k,f,loggia,.07,-1.22,plinth);
  face(k,f,opening,-1.21,shade);face(k,f,loggia,-1.25,shade);
  archStones(k,f,t+w/2,y+h-w/2,w/2,.43,.101,17);
  k.boxF(f,t+.27,y+.02,w-.54,2.51,-1.20,-1.15,'wood:#544234');
  k.boxF(f,t+.52,y+.95,w-1.04,1.23,-1.14,-1.10,'glass:#323c3c');
  for(const yy of [1.72,2.05])k.boxF(f,t+.52,yy,w-1.04,.24,-1.14,-1.10,'wood:#634e3e');
  for(let j=0;j<5;j++)k.boxF(f,t+.61+j*.20,y+1.01,.027,1.11,-1.08,-1.04,iron);
  face(k,f,k.outline(t+.20,4.05,w-.40,.65,'segmental'),-1.09,'glass:#514b41');
  for(const dx of [.62,1.26])k.boxF(f,t+dx,4.07,.053,.51,-1.08,-1.03,sash);
  for(const lt of [t-.30,t+w+.03]){
    k.boxF(f,lt,1.47,.27,2.28,-.20,.14,plinth);
    k.boxF(f,lt-.085,3.70,.45,.24,-.18,.25,carved);
    k.boxF(f,lt-.11,3.93,.50,.082,-.19,.28,trim);
    for(const dx of [.02,.15,.28]){
      const c=k.at(f,lt+dx,0,.26);
      k.dome(c.x,c.z,.072,3.75,.11,trim,8,3);
    }
  }
  for(const lt of [8.09,13.39]){
    recessed(k,f,[lt,2.75,1,1.31],.065,.17,false,true);
    archStones(k,f,lt+.50,3.56,.51,.12,.11,11);
    k.boxF(f,lt-.14,2.63,1.28,.12,.09,.31,trim);
    k.boxF(f,lt+.23,2.37,.53,.25,.07,.27,carved);
    recessed(k,f,[lt+.10,6.48,.80,1.28],.065,.15,false,true);
  }
  for(const lt of [10.66,11.85]){
    const foot=k.at(f,lt,0,.06);
    k.ngon(foot.x,foot.z,.135,5.84,7.80,trim,14);
    k.ngon(foot.x,foot.z,.206,5.68,5.88,carved,12);
    k.ngon(foot.x,foot.z,.225,7.77,8.00,carved,12);
  }
  for(let j=0;j<9;j++)k.boxF(f,9.89+j*.312,5.23,.14,.49,-.14,.14,plinth);
  k.boxF(f,9.79,5.72,2.87,.105,-.19,.18,trim);
  k.boxF(f,t+.16,3.985,w-.32,.12,-1.18,-1.035,sash);
  for(const u of [t+.083,t+w-.26]){
    k.boxF(f,u,1.63,.177,2.32,-1.19,-1.125,'glass:#544a3e');
    k.boxF(f,u+.072,1.64,.025,2.30,-1.11,-1.08,sash);
  }
  // The solid ledge carries both ends of each baluster above the portal arch.
  k.boxF(f,9.79,5.155,2.87,.112,-.24,.185,trim);
  for(const lt of [t+.31,t+w-.35])k.boxF(f,lt,1.57,.09,2.42,-1.15,-1.06,trim);
  stair(k,f,t);
  // The public approach rises from Prince Arthur to the entrance landing.
  // Leave the existing sidewalk clear and taper the lawn down to it.
  for(const [start,end] of [[-7.47,t-.35],[t+w+.35,19.03]]){
    k.quad(k.at(f,start,.30,.28),k.at(f,end,.30,.28),
      k.at(f,end,.075,5.88),k.at(f,start,.075,5.88),'paint:#898965');
  }
  for(const lt of [t-.96,t+w+.97]){
    for(let j=0;j<5;j++){
      const c=k.at(f,lt,0,.52+j*.62);
      k.ngon(c.x,c.z,.67,.29,1.14-j*.07,'paint:#4e5a3a',9);
      k.dome(c.x,c.z,.66,1.13-j*.07,.34,'paint:#596b40',9,3);
    }
  }
}
function wing(k:Kit){
  const f=k.edge(648.74,268.30,657.73,268.36,[0,1]);
  const bays=[1.11,3.32,5.53];
  const slots:Light[]=bays.map(t=>[t+.32,.23,.56,.53]);
  const apertures=bays.map(t=>k.outline(t,1.57,1.99,2.91,'round'));
  face(k,f,k.outline(-.045,.03,9.06,5.17),.09,stone,[...apertures,...slots.map(o=>k.outline(...o))]);
  k.boxF(f,-.09,5.21,9.17,.16,-6.59,.16,plinth);
  for(const o of slots)recessed(k,f,o,.09,.18,true);
  const terra='ashlar:#a3725e';
  for(const [i,t] of bays.entries()){
    const path=apertures[i], spring=3.485;
    jambs(k,f,path,.092,-.17,terra);
    const panes:Light[]=[[t+.15,1.68,.76,1.84],[t+1.077,1.68,.76,1.84]];
    face(k,f,path,-.092,'rubble:#a27968,#936d5d',panes.map(o=>k.outline(...o)));
    for(const o of panes)recessed(k,f,o,-.092,.108,false,false,false);
    // Two concentric mouldings surround the three twin-light groups.
    for(const [rad,width,depth] of [[1,.085,.157],[1.089,.074,.113]]){
      const outline:V2[]=[];
      for(let j=0;j<=32;j++){const a=Math.PI*j/32;outline.push([t+.995+Math.cos(a)*rad,spring+Math.sin(a)*rad]);}
      for(let j=32;j>=0;j--){const a=Math.PI*j/32;outline.push([t+.995+Math.cos(a)*(rad+width),spring+Math.sin(a)*(rad+width)]);}
      face(k,f,outline,depth,terra);jambs(k,f,outline,depth,.094,terra);
    }
    for(const u of [t-.167,t+1.994])k.boxF(f,u,1.57,.163,1.912,.092,.154,terra);
    for(const dx of [.074,.995,1.916]){
      const c=k.at(f,t+dx,0,.045);
      k.ngon(c.x,c.z,.083,1.66,3.40,terra,14);
      k.ngon(c.x,c.z,.118,1.59,1.72,terra,14);
      k.ngon(c.x,c.z,.118,3.40,3.55,terra,14);
    }
    k.boxF(f,t-.065,1.455,2.12,.115,-.052,.197,terra);
  }
  const cheek=k.edge(657.74,268.29,657.36,266.36,[1,0]);
  k.boxF(cheek,0,.04,cheek.len,5.11,-.10,.08,stone);
}
function tower(k:Kit){
  const x=675.18,z=264.61,r=3.32;
  const angles=[-14,45,101,158];
  const radians=(d:number)=>d*Math.PI/180;
  for(const [radius,lo,hi] of [[r,.034,9.14],[r-.15,9.15,12.76]]){
    const half=Math.asin(.84/radius);
    const point=(a:number):V2=>[x+radius*Math.cos(a),z+radius*Math.sin(a)];
    for(const [j,degrees] of angles.entries()){
      const a=radians(degrees),next=radians(angles[j+1]??angles[0]+360);
      const f=k.edge(...point(a-half),...point(a+half),[Math.cos(a),Math.sin(a)]);
      const openings:Light[]=degrees===158 && lo<1?[]:lo<1?[[.40,.24,.86,.72],[.21,2.04,1.26,2.16],[.21,6.02,1.26,2.25]]:[[.21,10.01,1.26,1.88]];
      face(k,f,k.outline(0,lo,f.len,hi-lo),0,stone,openings.map(o=>k.outline(...o)));
      for(const o of openings)recessed(k,f,o,0,o[1]<1?.18:.165,o[1]<1);
      const gap=next-a-2*half,n=Math.ceil(gap/radians(7.5));
      for(let i=0;i<n;i++){
        const b=a+half+gap*i/n,c=b+gap/n;
        const edge=k.edge(...point(b),...point(c),[Math.cos((b+c)/2),Math.sin((b+c)/2)]);
        face(k,edge,k.outline(0,lo,edge.len,hi-lo),0,stone);
      }
    }
  }
  for(const [y,h,rad,mat] of [[1.36,.14,r+.08,plinth],[8.97,.19,r+.12,plinth],[9.18,.19,r+.20,copper],[12.75,.19,r+.20,copper],[12.96,.16,r+.31,copper]] as const)
    k.ngon(x,z,rad,y,y+h,mat,48,mat);
  k.cone(x,z,r+.27,13.13,18.12,tile,48);
  k.cone(x,z,.52,17.41,18.40,copper,32);k.finial(x,18.39,z,.44,copper);
  for(const [y,rad] of [[9.05,r+.16],[9.24,r+.25],[12.69,r+.12],[13.04,r+.34]])
    k.ngon(x,z,rad,y,y+.072,copper,48,copper);
  const east=k.edge(676.63,254.18,676.60,262.1,[1,0]);
  const low:Light=[1.48,.26,.65,.62];
  face(k,east,k.outline(-.015,.026,7.96,8.97),.045,stone,[k.outline(...low)]);
  recessed(k,east,low,.045,.15,true);
  k.crossGable(east,.09,5.94,8.98,11.36,stone,tile,plinth,3.24);
  k.chimney(674.13,257.86,.79,.86,9.05,13.24,'brick:#825a49,#755248',plinth);
  k.boxF(east,-.04,8.94,7.94,.13,-.22,.12,copper);
}
function mainRoof(k:Kit,f:Frame){
  k.hip({cx:667.00,cz:260.25,w:19.47,d:12.70},8.97,12.24,tile,.23);
  const attic:Light[]=[[2.61,9.67,.96,1.53],[4.05,9.67,.96,1.53]];
  face(k,f,[[-.11,8.98],[7.61,8.98],[3.75,13.43]],.065,stone,attic.map(o=>k.outline(...o,'round')));
  for(const o of attic)recessed(k,f,o,.065,.16,false,true);
  for(const end of [-.36,7.86]){
    k.quad(k.at(f,end,8.78,.25),k.at(f,3.75,13.58,.25),k.at(f,3.75,13.58,-4.60),k.at(f,end,8.78,-4.60),tile);
    k.quad(k.at(f,end,8.78,.25),k.at(f,3.75,13.58,.25),k.at(f,3.75,13.76,.25),k.at(f,end,8.96,.25),plinth,f.n);
  }
  for(const o of gableLights)recessed(k,f,o,.065,.16);
  for(const o of gableSlots)recessed(k,f,o,.065,.18,true);
  k.boxF(f,6.18,3.15,1.40,10.77,-1.34,.19,stone);
  k.boxF(f,6.12,13.94,1.52,.18,-1.40,.25,plinth);
  for(let j=0;j<4;j++)k.boxF(f,6.18+j*.35,2.93,.26,.21,-.04,.17,carved);
  k.boxF(f,7.70,8.93,7.84,.16,-.24,.22,copper);
  const dorm=k.edge(667.09,265.48,670.79,265.55,[0,1]);
  const dormLights:Light[]=[[.42,9.54,1.02,1.33],[1.99,9.54,1.02,1.33]];
  face(k,dorm,k.outline(0,9.31,3.71,1.95),.08,'siding:#ad7161',dormLights.map(o=>k.outline(...o)));
  for(const o of dormLights)recessed(k,dorm,o,.08,.12);
  for(const t of [0,3.71])k.quad(k.at(dorm,t,9.31,.08),k.at(dorm,t,11.26,.08),
    k.at(dorm,t,11.26,-2.04),k.at(dorm,t,9.31,-2.04),'siding:#ad7161');
  k.hip({cx:668.94,cz:264.57,w:4.07,d:2.52},11.29,12.04,tile,.12);
  k.boxF(dorm,-.17,11.14,4.06,.13,-2.17,.29,copper);
}

const model:BuildingModel={name:'Zeta Psi',overlay:true,facades:[
  {label:'St George short east return',a:[676.63,254.18],b:[676.60,262.1],photos:2},
  ...[-14,45,101,158].map(deg=>{
    const a=deg*Math.PI/180,h=Math.asin(.84/3.32);
    const p=(v:number):V2=>[675.18+3.32*Math.cos(v),264.61+3.32*Math.sin(v)];
    return {label:'Southeast tower sash bay '+deg,a:p(a-h),b:p(a+h),photos:3};
  }),
  {"label": "Prince Arthur gable and chimney", "a": [657.35, 266.36], "b": [665.05, 266.54], "photos": 3}, {"label": "Prince Arthur portal and loggia", "a": [665.05, 266.54], "b": [673.02, 266.72], "photos": 4}, {"label": "1907 wing paired arches", "a": [648.74, 268.22], "b": [657.73, 268.28], "photos": 3}, {"label": "Southeast tower and St George return", "a": [676.54, 254.19], "b": [673.02, 266.72], "photos": 4}],views:[
  {
    "label": "Sisco Prince Arthur elevation",
    "cam": [
      667.92,
      1.67,
      285.94
    ],
    "look": [
      667.39,
      6.91,
      266.58
    ],
    "fov": 65,
    "imageSize": [
      2048,
      1536
    ],
    "ref": "https://mylifelivedfull.wordpress.com/wp-content/uploads/2017/04/zeta-psi-frat-1885_.jpg"
  },
  {
    "label": "Sisco recessed entrance",
    "cam": [
      668.63,
      1.65,
      273.25
    ],
    "look": [
      668.55,
      3.21,
      266.66
    ],
    "fov": 41,
    "imageSize": [
      1536,
      2048
    ],
    "ref": "https://mylifelivedfull.wordpress.com/wp-content/uploads/2017/04/zeta-psi-frat-1885-2.jpg"
  },
  {
    "label": "Sisco paired wing lights",
    "cam": [
      653.77,
      1.49,
      273.95
    ],
    "look": [
      653.25,
      3.15,
      268.25
    ],
    "fov": 65.5,
    "imageSize": [
      2048,
      1536
    ],
    "ref": "https://mylifelivedfull.wordpress.com/wp-content/uploads/2017/04/zeta-psi-frat-1885-6.jpg"
  },
  {
    "label": "McCreath winter southeast corner",
    "cam": [
      694.5,
      1.64,
      285.2
    ],
    "look": [
      667.45,
      7.15,
      263.87
    ],
    "fov": 65,
    "imageSize": [
      3888,
      2592
    ],
    "ref": "https://jamesmccreath.ca/wp-content/uploads/2016/10/180_St.George-4.jpg"
  },
  {
    "label": "Sisco tower past porch",
    "cam": [
      660.72,
      1.63,
      271.96
    ],
    "look": [
      671.18,
      6.43,
      265.53
    ],
    "fov": 62,
    "imageSize": [
      1536,
      2048
    ],
    "ref": "https://mylifelivedfull.wordpress.com/wp-content/uploads/2017/04/zeta-psi-frat-1885-7.jpg"
  },
  {
    "label": "City figure 19, southeast street view",
    "cam": [
      696.6,
      2.52,
      284.12
    ],
    "look": [
      668.68,
      7.59,
      263.29
    ],
    "fov": 60,
    "imageSize": [
      1050,
      766
    ],
    "ref": "https://www.toronto.ca/legdocs/mmis/2021/pb/bgrd/backgroundfile-163018.pdf#page=36"
  },
  {
    "label": "182 St George attribution and northern gap",
    "cam": [
      690.97,
      1.66,
      243.77
    ],
    "look": [
      677.31,
      4.62,
      243.48
    ],
    "fov": 64,
    "imageSize": [
      1024,
      768
    ],
    "ref": "https://dutoronto.org/_next/image?url=%2Fimages%2FH1.webp&w=2048&q=75"
  }
],build(k){const f=k.edge(657.35,266.42,673.02,266.78,[0,1]);entry(k,f);mainRoof(k,f);wing(k);tower(k);}};export default model;
