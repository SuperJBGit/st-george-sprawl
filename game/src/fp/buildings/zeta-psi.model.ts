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
function windowBay(k:Kit,f:Frame,t:number,y:number,w:number,h:number,round=false,z=.04){
  k.window(f,t,y,w,h,{z,shape:round?'round':'rect',glass,frame:sash,panes:[1,2],surround:plinth,sw:.10,sill:trim});
  if(round)archStones(k,f,t+w/2,y+h-w/2,w/2+.085,.18,z+.153,11);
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
  face(k,f,[[0,.025],[15.77,.025],[15.77,8.99],[0,8.99]],.065,stone,[opening,loggia]);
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
    windowBay(k,f,lt,2.75,1.00,1.31,true,.10);
    k.boxF(f,lt-.14,2.63,1.28,.12,.09,.31,trim);
    k.boxF(f,lt+.23,2.37,.53,.25,.07,.27,carved);
    windowBay(k,f,lt+.10,6.48,.80,1.28,true,.10);
  }
  for(const lt of [10.66,11.85]){
    const foot=k.at(f,lt,0,.06);
    k.ngon(foot.x,foot.z,.135,5.84,7.80,trim,14);
    k.ngon(foot.x,foot.z,.206,5.68,5.88,carved,12);
    k.ngon(foot.x,foot.z,.225,7.77,8.00,carved,12);
  }
  for(let j=0;j<9;j++)k.boxF(f,9.89+j*.312,5.23,.14,.49,-.14,.14,plinth);
  k.boxF(f,9.79,5.72,2.87,.105,-.19,.18,trim);
  k.boxF(f,t+.27,4.02,w-.54,.075,-1.14,-1.06,sash);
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
  k.boxF(f,-.045,.03,9.06,5.17,-.12,.09,stone);
  k.boxF(f,-.09,5.21,9.17,.16,-6.59,.16,plinth);
  for(let j=0;j<3;j++){
    const t=1.11+j*2.21,w=1.99;
    k.window(f,t,1.57,w,2.91,{z:.14,shape:'round',glass:'paint:#806653',surround:trim,sw:.105,sill:plinth});
    for(const dx of [.07,.99,1.91]){
      const col=k.at(f,t+dx,0,.42);
      k.ngon(col.x,col.z,.069,1.66,3.57,'ashlar:#a47861',12);
      k.ngon(col.x,col.z,.111,3.50,3.67,'ashlar:#a47861',12);
    }
    for(const dx of [.15,1.06])k.window(f,t+dx,1.68,.75,1.86,{z:.31,glass,frame:sash,panes:[1,1],surround:plinth,sw:.046,sill:''});
    archStones(k,f,t+w/2,3.485,1.00,.17,.357,13);
    k.boxF(f,t+.929,1.60,.14,2.06,.28,.44,trim);
    k.boxF(f,t+.84,3.63,.32,.20,.28,.46,carved);
    windowBay(k,f,t+.24,.23,.79,.59,false,.14);
  }
  const cheek=k.edge(657.74,268.29,657.36,266.36,[1,0]);
  k.boxF(cheek,0,.04,cheek.len,5.11,-.10,.08,stone);
}
function tower(k:Kit){
  const x=675.18,z=264.61,r=3.32;
  k.ngon(x,z,r,.034,9.14,stone,48,plinth);
  k.ngon(x,z,r-.15,9.15,12.76,stone,48,plinth);
  for(const [y,h,rad,mat] of [[1.36,.14,r+.08,plinth],[8.97,.19,r+.12,plinth],[9.18,.19,r+.20,copper],[12.75,.19,r+.20,copper],[12.96,.16,r+.31,copper]] as const)
    k.ngon(x,z,rad,y,y+h,mat,48,mat);
  k.cone(x,z,r+.27,13.13,18.12,tile,48);
  k.cone(x,z,.52,17.41,18.40,copper,32);k.finial(x,18.39,z,.44,copper);
  // Alternate window stacks follow the tangent at each exposed quarter of the tower.
  for(const degrees of [-14,45,101,158]){
    const angle=degrees*Math.PI/180, nx=Math.cos(angle),nz=Math.sin(angle);
    const cx=x+r*nx,cz=z+r*nz;
    const f=k.edge(cx+.80*nz,cz-.80*nx,cx-.80*nz,cz+.80*nx,[nx,nz]);
    windowBay(k,f,.28,.22,1.00,.87,false,.025);
    for(const [y,h] of [[2.04,2.16],[6.02,2.25]])windowBay(k,f,.15,y,1.27,h,false,.034);
    windowBay(k,f,.15,10.01,1.27,1.88,false,-.12);
    for(const y of [2.03,6.01])k.boxF(f,.07,y+1.55,1.42,.095,.14,.24,sash);
  }
  const east=k.edge(676.63,254.18,676.60,262.1,[1,0]);
  k.boxF(east,-.015,.026,7.96,8.97,-.10,.045,stone);
  windowBay(k,east,1.48,.26,.65,.62,false,.08);
  k.crossGable(east,.09,5.94,8.98,11.36,stone,tile,plinth,3.24);
  k.chimney(674.13,257.86,.79,.86,9.05,13.24,'brick:#825a49,#755248',plinth);
  k.boxF(east,-.04,8.94,7.94,.13,-.22,.12,copper);
}
function mainRoof(k:Kit,f:Frame){
  k.hip({cx:667.00,cz:260.25,w:19.47,d:12.70},8.97,12.24,tile,.23);
  k.crossGable(f,-.11,7.72,8.98,13.43,stone,tile,plinth,4.85);
  for(const t of [2.61,4.05])windowBay(k,f,t,9.67,.96,1.53,true,.095);
  for(const t of [1.18,4.76]){
    windowBay(k,f,t,5.86,1.11,2.14,false,.11);
    windowBay(k,f,t-.21,2.12,1.17,2.22,false,.11);
    windowBay(k,f,t-.10,.26,.84,.68,false,.11);
  }
  k.boxF(f,6.18,3.15,1.40,10.77,-1.34,.19,stone);
  k.boxF(f,6.12,13.94,1.52,.18,-1.40,.25,plinth);
  for(let j=0;j<4;j++)k.boxF(f,6.18+j*.35,2.93,.26,.21,-.04,.17,carved);
  k.boxF(f,7.70,8.93,7.84,.16,-.24,.22,copper);
  const dorm=k.edge(667.09,265.48,670.79,265.55,[0,1]);
  k.boxF(dorm,0,9.31,3.71,1.95,-2.04,.08,'siding:#ad7161');
  for(const t of [.42,1.99])windowBay(k,dorm,t,9.54,1.02,1.33,false,.14);
  k.hip({cx:668.94,cz:264.57,w:4.07,d:2.52},11.29,12.04,tile,.12);
  k.boxF(dorm,-.17,11.14,4.06,.13,-2.17,.29,copper);
}

const model:BuildingModel={name:'Zeta Psi',overlay:true,facades:[{"label": "Prince Arthur gable and chimney", "a": [657.35, 266.36], "b": [665.05, 266.54], "photos": 3}, {"label": "Prince Arthur portal and loggia", "a": [665.05, 266.54], "b": [673.02, 266.72], "photos": 4}, {"label": "1907 wing paired arches", "a": [648.74, 268.22], "b": [657.73, 268.28], "photos": 3}, {"label": "Southeast tower and St George return", "a": [676.54, 254.19], "b": [673.02, 266.72], "photos": 4}],views:[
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
      653.97,
      1.49,
      274.47
    ],
    "look": [
      653.15,
      3.09,
      268.25
    ],
    "fov": 65,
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
