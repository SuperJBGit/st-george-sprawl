import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';
import { facadeInscription } from '../kit/facadeInscription';

const rubble='libraryStone:#d0baa5,#b09f8d', dress='ashlar:#e4d5bb', pale='paint:#c6bba4';
const slate='slate:#a4a8aa', lead='paint:#626869', glass='glass:#394548', iron='paint:#2a2a26';
const eave=7.38, ridge=13.42, sill=2.68, head=6.64, bayCap=7.92;
const nw:V2=[935.11,864.51],ne:V2=[946.45,864.38],sw:V2=[935.14,885.20],se:V2=[946.27,885.11];
const west='Tower Road canted Leonard Hall windows',signWall='Tower Road period bookshop sign';
const north='Northwest stone junction with Wycliffe',south='Southwest roof shoulder toward Hart House';
type Facade=NonNullable<BuildingModel['facades']>[number];
const facades:Facade[]=[
  {label:west,a:[935.18,873.07],b:[935.16,876.77],photos:2},{label:signWall,a:nw,b:[935.2,868.64],photos:3},
  {label:north,a:nw,b:ne,photos:3},{label:south,a:sw,b:se,photos:1},
  {"label":"North oriel north cant","a":[935.2,868.64],"b":[934.03,869.68],"photos":2},
  {"label":"North oriel front sash","a":[934.03,869.68],"b":[933.94,871.49],"photos":2},
  {"label":"North oriel south cant","a":[933.94,871.49],"b":[934.8,872.15],"photos":2},
  {"label":"South oriel north cant","a":[935.16,876.77],"b":[933.89,877.82],"photos":2},
  {"label":"South oriel front sash","a":[933.89,877.82],"b":[933.77,880.08],"photos":2},
  {"label":"South oriel south cant","a":[933.77,880.08],"b":[935.1,880.96],"photos":2}
];
function rect(k:Kit,f:Frame,u:number,y:number,w:number,h:number,d=0){
  return [[u,y],[u+w,y],[u+w,y+h],[u,y+h]].map(([x,v])=>k.at(f,x,v,d));
}
function top(k:Kit,poly:V2[],y:number,mat:string){
  k.face(poly.map(([x,z])=>new Vector3(x,y,z)),mat,new Vector3(0,1,0));
}
function stoneWall(k:Kit,a:V2,b:V2,normal:V2,h=eave){
  const f=k.edge(...a,...b,normal);
  k.face(rect(k,f,0,0,f.len,h),rubble,f.n);
  return f;
}
function baySide(k:Kit,a:V2,b:V2,count:number){
  const f=k.edge(...a,...b,[-1,0]);
  const inset=.22,margin=.14,shaft=.105,span=f.len-2*margin;
  const width=(span-(count-1)*shaft)/count;
  const holes:Vector3[][]=[];
  for(let i=0;i<count;i++){
    const u=margin+i*(width+shaft),h=head-sill;
    // Small Tudor heads, two square transoms and a long lower light are visible in the winter crop.
    const outline=[[u,sill],[u+width,sill],[u+width,head-.11],[u+width*.76,head-.04],[u+width*.50,head],[u+width*.24,head-.04],[u,head-.11]];
    const mouth=outline.map(([x,y])=>k.at(f,x,y));
    const back=outline.map(([x,y])=>k.at(f,x,y,-inset));
    holes.push(mouth);
    for(let j=0;j<mouth.length;j++)k.quad(mouth[j],mouth[(j+1)%mouth.length],back[(j+1)%mouth.length],back[j],pale);
    k.face(back,glass,f.n);
    for(const t of [.54,.79])k.boxF(f,u+.013,sill+h*t,width-.026,.084,-inset+.038,-.026,pale);
    k.boxF(f,u+width*.5-.011,sill+.04,.022,h-.17,-inset+.024,-inset+.045,lead);
  }
  k.face(rect(k,f,0,0,f.len,sill-.17),rubble,f.n);
  k.face(rect(k,f,0,sill-.17,f.len,bayCap-sill+.17),dress,f.n,holes);
  k.boxF(f,.008,sill-.21,f.len-.016,.095,.012,.133,pale);
  k.boxF(f,.009,bayCap-.033,f.len-.018,.105,.018,.095,lead);
}
function buttress(k:Kit,f:Frame,u:number){
  k.boxF(f,u,0,.58,3.28,.013,.55,rubble);
  const corners=(width:number,y:number,depth:number)=>{
    const side=(.58-width)/2;
    return [k.at(f,u+side,y,.015),k.at(f,u+side+width,y,.015),
      k.at(f,u+side+width,y,depth),k.at(f,u+side,y,depth)];
  };
  const profile=[[.58,3.28,.55],[.55,3.40,.55],[.47,3.67,.34],[.46,5.06,.34],[.41,5.38,.205],[.40,7.17,.205]];
  for(let i=1;i<profile.length;i++){
    const [w0,y0,d0]=profile[i-1],[w1,y1,d1]=profile[i];
    const base=corners(w0,y0,d0),cap=corners(w1,y1,d1);
    for(let j=1;j<4;j++)k.quad(base[j],base[(j+1)%4],cap[(j+1)%4],cap[j],pale);
  }
  const y=3.89,d=.348;
  for(const left of [.12,.32]){
    const pts=[[u+left,y],[u+left+.13,y],[u+left+.13,y+.69],[u+left+.065,y+.85],[u+left,y+.69]];
    k.face(pts.map(([x,v])=>k.at(f,x,v,d)),dress,f.n);
  }
}
function bays(k:Kit){
  const ring:V2[]=[nw,[935.2,868.64],[934.03,869.68],[933.94,871.49],[934.80,872.15],[934.80,872.75],[935.18,873.07],[935.16,876.77],[933.89,877.82],[933.77,880.08],[935.10,880.96],[935.10,881.48],[935.25,881.63],sw];
  for(let i=0;i<ring.length-1;i++){
    if([1,2,3,7,8,9].includes(i))baySide(k,ring[i],ring[i+1],i===2||i===8?3:2);
    else stoneWall(k,ring[i],ring[i+1],[-1,0]);
  }
  for(const id of [1,7]){
    const boundary=ring.slice(id,id+4);
    const p0=boundary[0],p1=boundary[3];
    // Sloped slate rises behind the slightly higher oriel cap.
    const inner0:V2=[936.20,p0[1]],inner1:V2=[936.20,p1[1]];
    top(k,[...boundary,inner1,inner0],bayCap+.076,lead);
    for(const [p,q] of [[p0,inner0],[p1,inner1]]){
      const ff=k.edge(...p,...q);k.face(rect(k,ff,0,eave,ff.len,bayCap+.071-eave),dress,ff.n);
    }
  }
  const f=k.edge(...nw,...sw,[-1,0]);buttress(k,f,.16);buttress(k,f,f.len-.67);
  const centre=k.edge(...ring[6],...ring[7],[-1,0]);
  const shape=[[1.45,5.84],[2.25,5.84],[2.19,5.29],[1.86,5.02],[1.50,5.29]];
  k.face(shape.map(([x,y])=>k.at(centre,x,y,.08)),dress,centre.n);
  k.boxF(centre,1.78,5.27,.13,.46,.092,.132,pale);
  k.boxF(centre,1.61,5.52,.46,.08,.145,.174,pale);
}
function hallRoof(k:Kit){
  const northR:V2=[940.75,864.45], southR:V2=[940.70,885.16];
  for(const [a,b,r,n] of [[nw,ne,northR,[0,-1]],[sw,se,southR,[0,1]]] as [V2,V2,V2,V2][]){
    const f=stoneWall(k,a,b,n);
    k.face([k.at(f,0,eave),k.at(f,f.len,eave),new Vector3(r[0],ridge,r[1])],rubble,f.n);
  }
  stoneWall(k,ne,[946.44,867.13],[1,0]);stoneWall(k,[946.40,880.84],se,[1,0]);
  const v=(p:V2,y:number)=>new Vector3(p[0],y,p[1]);
  k.quad(v(nw,eave),v(sw,eave),v(southR,ridge),v(northR,ridge),slate,new Vector3(-1,1,0));
  k.quad(v(southR,ridge),v(northR,ridge),v(ne,eave),v(se,eave),slate,new Vector3(1,1,0));
  const westF=k.edge(...nw,...sw,[-1,0]);
  k.boxF(westF,.015,eave-.13,westF.len-.03,.115,.016,.12,lead);
  for(const u of [.88,8.50,14.05,19.90])k.boxF(westF,u,.32,.067,eave-.57,.03,.10,lead);
}
function shopSign(k:Kit){
  const x=933.83,z=865.15,w=.68,y=2.09;
  // The same period board is visible from both directions along Tower Road.
  const outline:V2[]=[[.02,.20],[.07,.15],[.13,.15],[.17,.058],[.27,0],[.43,0],[.53,.058],[.57,.15],[.66,.17],[.68,.22],[.68,.75],[.60,.78],[.57,.96],[.47,1.04],[.34,1.08],[.20,1.04],[.09,.95],[.06,.79],[0,.74],[0,.24]];
  const faces=[k.edge(x+w/2,z-.026,x-w/2,z-.026,[0,-1]),k.edge(x-w/2,z+.026,x+w/2,z+.026,[0,1])];
  for(const f of faces){
    const plane=(p:V2[])=>p.map(([u,v])=>k.at(f,u,y+v,.002));
    k.face(plane(outline),iron,f.n);
    const ellipse=(u:number,v:number,rx:number,ry:number,d:number,mat:string)=>{
      const poly=Array.from({length:28},(_,i)=>k.at(f,u+rx*Math.cos(i*2*Math.PI/28),y+v+ry*Math.sin(i*2*Math.PI/28),d));
      k.face(poly,mat,f.n);
    };
    ellipse(.34,.81,.22,.143,.009,'paint:#bd994b');
    ellipse(.34,.81,.202,.125,.017,iron);
    ellipse(.34,.18,.205,.078,.010,'paint:#e4dfc9');
    for(const [word,centre,bottom,sz,pitch,mat] of [
      ['CRUX',.34,.766,.090,.092,'paint:#c29d51'],['DISCOUNT THEOLOGICAL',.34,.54,.028,.028,'paint:#e4dfc9'],
      ['BOOKS',.34,.317,.121,.108,'paint:#e4dfc9']
    ] as [string,number,number,number,number,string][]){
      facadeInscription(k,f,word,centre,y+bottom,sz,.032,mat,pitch);
      // The shared stroke alphabet omits X and K.
      const idx=word==='CRUX'?3:word==='BOOKS'?3:-1;
      if(idx>=0){
        const start=centre-(word.length-.18)*pitch/2+idx*pitch;
        const paths=word==='CRUX'?[[0,0,.8,1],[0,1,.8,0]]:[[0,0,0,1],[0,.48,.8,1],[0,.48,.8,0]];
        for(const [a,b,c,d] of paths){
          const vx=(c-a)*pitch,vy=(d-b)*sz,q=sz*.046/Math.hypot(vx,vy);
          const px=start+a*pitch,py=y+bottom+b*sz;
          k.quad(k.at(f,px+vy*q,py-vx*q,.034),k.at(f,px+vx+vy*q,py+vy-vx*q,.034),k.at(f,px+vx-vy*q,py+vy+vx*q,.034),k.at(f,px-vy*q,py+vx*q,.034),mat,f.n);
        }
      }
    }
  }
  const p=outline.map(([u,v])=>k.at(faces[1],u,y+v,.001));
  p.forEach((a,i)=>{const b=p[(i+1)%p.length];k.quad(a,b,new Vector3(b.x,b.y,z-.026),new Vector3(a.x,a.y,z-.026),iron);});
  k.box({cx:934.20,cz:z,w:1.35,d:.044},3.32,3.36,iron,iron);
  for(const xx of [933.60,934.05])k.box({cx:xx,cz:z,w:.022,d:.030},3.13,3.315,iron,iron);
  for(const xx of [933.63,933.81,933.99,934.17,934.35,934.53]){
    const ff=faces[1];const u=xx-(x-w/2);
    const rim=Array.from({length:14},(_,i)=>k.at(ff,u+.075*Math.cos(i*Math.PI/7),3.433+.075*Math.sin(i*Math.PI/7),.001));
    k.face(rim,iron,ff.n,[rim.map(v=>new Vector3(xx+(v.x-xx)*.73,3.433+(v.y-3.433)*.73,v.z))]);
  }
}

function lantern(k:Kit){
  // The close images show daylight between the iron pole and sign bracket.
  const x=932.83,z=866.56,glazing='glass:#9da693';
  const profile=[[0,.13],[.18,.13],[.28,.09],[2.86,.064],[2.90,.12],[2.99,.12],[3.02,.074],[3.12,.11]];
  function taper(a:number,ra:number,b:number,rb:number,material:string,sides:number){
    for(let i=0;i<sides;i++){
      const t=(i+.5)*2*Math.PI/sides,v=t+2*Math.PI/sides;
      const point=(angle:number,r:number,y:number)=>new Vector3(x+r*Math.cos(angle),y,z+r*Math.sin(angle));
      k.quad(point(t,ra,a),point(v,ra,a),point(v,rb,b),point(t,rb,b),material);
    }
  }
  for(let i=1;i<profile.length;i++)taper(profile[i-1][0],profile[i-1][1],profile[i][0],profile[i][1],iron,10);
  taper(3.12,.09,3.25,.155,iron,4);taper(3.25,.155,3.82,.26,glazing,4);
  for(let i=0;i<4;i++){
    const angle=(i+.5)*Math.PI/2,dx=Math.cos(angle),dz=Math.sin(angle);
    const p=(r:number,h:number,w:number)=>new Vector3(x+dx*r-dz*w,h,z+dz*r+dx*w);
    k.quad(p(.162,3.25,-.018),p(.162,3.25,.018),p(.267,3.82,.020),p(.267,3.82,-.020),iron);
  }
  taper(3.82,.275,3.89,.28,iron,4);taper(3.89,.28,4.09,.058,iron,4);k.cone(x,z,.052,4.09,4.23,iron,8);
}

const model:BuildingModel={name:"Crux Discount Theological Books",overlay:true,facades,views:[
  {
    "label": "Snow panorama · Leonard Hall west crop",
    "cam": [
      855.0,
      1.65,
      848.5
    ],
    "look": [
      938.85,
      7.02,
      874.9
    ],
    "fov": 16.1,
    "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/A_view_from_the_Back_Campus_of_the_University_of_Toronto.jpg/1920px-A_view_from_the_Back_Campus_of_the_University_of_Toronto.jpg",
    "imageSize": [
      692,
      476
    ]
  },
  {
    "label": "February · period sign toward Wycliffe",
    "cam": [
      932.06,
      1.63,
      870.05
    ],
    "look": [
      933.88,
      3.05,
      865.14
    ],
    "fov": 45,
    "ref": "https://cruxtheobooks.wordpress.com/wp-content/uploads/2013/02/lampsign.jpg",
    "imageSize": [
      657,
      880
    ]
  },
  {
    "label": "April · reverse toward Leonard Hall",
    "cam": [
      932.43,
      1.66,
      860.45
    ],
    "look": [
      934.43,
      3.1,
      865.16
    ],
    "fov": 41,
    "ref": "https://cruxtheobooks.wordpress.com/wp-content/uploads/2013/04/signb.jpg",
    "imageSize": [
      657,
      880
    ]
  },
  {
    "label": "April · stone and brick junction",
    "cam": [
      932.29,
      1.7,
      872.0
    ],
    "look": [
      933.74,
      2.72,
      865.11
    ],
    "fov": 37,
    "ref": "https://cruxtheobooks.wordpress.com/wp-content/uploads/2013/04/signa.jpg",
    "imageSize": [
      657,
      880
    ]
  },
  {
    "label": "City report · field approach to Wycliffe",
    "cam": [
      862.6,
      1.7,
      844.4
    ],
    "look": [
      935.1,
      6.6,
      846.1
    ],
    "fov": 53,
    "ref": "https://www.toronto.ca/legdocs/mmis/2013/te/bgrd/backgroundfile-58354.pdf#page=12",
    "imageSize": [
      948,
      674
    ]
  }
],
  build(k){bays(k);hallRoof(k);shopSign(k);lantern(k);}
};
export default model;
