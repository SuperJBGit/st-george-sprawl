import type { Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// World 323. City 2994 records both separate bay projections and door recess.
const cream='brick:#fff7ea,#f9f2e8', white='brick:#ffffff,#f4f4f1';
const iron='paint:#27272a', roof='paint:#444449', edge='paint:#eeeae1';
const stone='paint:#a59b8e', blue='paint:#179ec2', red='paint:#ee3744';
const fronts=[
  {label:'College paired gables',a:[854.08,1459.6] as V2,b:[865.34,1459.55] as V2,photos:4},
  {label:'Dental bay return',a:[854.08,1459.6] as V2,b:[854.12,1461.64] as V2,photos:2},
  {label:'East bay to gate',a:[865.34,1459.55] as V2,b:[865.4,1462.82] as V2,photos:2}
];
function pair(k:Kit){
  const F=k.edge(854,1459.5,866,1459.5,[0,-1]);
  const P=(x:number,y:number,z:number)=>k.at(F,x,y,-z);
  const up=P(0,1,0).sub(P(0,0,0));
  function block(x:number,y:number,z:number,w:number,h:number,d:number,m:string){
    k.box({cx:854+x+w/2,cz:1459.5+z+d/2,w,d,rot:0},y,y+h,m,m);
    if(y>.015)k.quad(P(x,y,z),P(x+w,y,z),P(x+w,y,z+d),P(x,y,z+d),m,up.clone().negate());
  }
  function strip(x:number,y:number,u:number,v:number,z:number,w:number,d:number,m:string){
    const l=Math.hypot(v-y,u-x),a=(v-y)*w/(2*l),b=(x-u)*w/(2*l);
    const ring=[[x-a,y-b],[x+a,y+b],[u+a,v+b],[u-a,v-b]];
    for(const s of [0,d])k.face(ring.map(([t,h])=>P(t,h,z+s)),m,F.n.clone().multiplyScalar(s?-1:1));
    ring.forEach(([t,h],i)=>{
      const [r,q]=ring[(i+1)%4];
      k.quad(P(t,h,z),P(r,q,z),P(r,q,z+d),P(t,h,z+d),m,P((t+r-x-u)/2,(h+q-y-v)/2,0).sub(P(0,0,0)));
    });
  }
  function opening(x:number,y:number,w:number,h:number,z:number,dark:boolean,glass:string,trim=edge){
    const m=dark?iron:trim;
    block(x+.014,y+.012,z-.022,w-.028,h-.024,.042,'paint:#383735');
    block(x+.066,y+.07,z-.045,w-.132,h-.14,.03,glass);
    for(const t of [x,x+w-.065])block(t,y,z-.123,.065,h,.14,m);
    for(const t of [y,y+h-.065,y+h*.29])block(x+.065,t,z-.097,w-.13,.065,.09,m);
    block(x-.065,y-.095,z-.176,w+.13,.095,.2,trim);
    block(x-.05,y+h,z-.13,w+.1,.108,.16,trim);
  }
  function lattice(x:number,y:number,w:number,h:number,z:number){
    for(const s of [-1,1])for(let i=-12;i<19;i++){
      const a=i*.272,b=a+s*h*.42;
      const t=Math.max(0,Math.min(-a/(b-a),(w-a)/(b-a))),u=Math.min(1,Math.max(-a/(b-a),(w-a)/(b-a)));
      if(u-t>.01)strip(x+a+t*(b-a),y+t*h,x+a+u*(b-a),y+u*h,z,.022,.02,edge);
    }
  }
  // Main ridge and cross gables. Front rake boards return to solid roof faces.
  for(const x of [-.31,11.74])k.face([P(x,8.18,1.1),P(x,12.58,5.4),P(x,8.18,9.72)],white,F.u.clone().multiplyScalar(x<0?-1:1));
  for(const z of [1.1,9.72])k.quad(P(-.31,8.18,z),P(11.74,8.18,z),P(11.74,12.58,5.4),P(-.31,12.58,5.4),roof,up);
  k.quad(P(-.31,8.18,1.1),P(11.74,8.18,1.1),P(11.74,8.18,9.72),P(-.31,8.18,9.72),roof,up.clone().negate());
  function gable(c:number,z:number,y:number,w:number,h:number,m:string){
    const r=w/2;
    block(c-r,y,z,w,h*.44,3.3,m);
    const a=y+h*.44,b=y+h;
    for(const s of [z,z+3.3])k.face([P(c-r,a,s),P(c,b,s),P(c+r,a,s)],m,F.n.clone().multiplyScalar(s===z?1:-1));
    for(const side of [-1,1]){
      const t=c+side*(r+.19),v=a-.19*(b-a)/r;
      k.quad(P(t,v,z-.29),P(c,b,z-.29),P(c,b,5.4),P(t,v,5.4),roof,up);
      k.quad(P(t,v,z-.29),P(c,b,z-.29),P(c,b,5.4),P(t,v,5.4),roof,up.clone().negate());
      strip(t,v,c,b,z-.31,.155,.19,edge);
      strip(c+side*.63,b-.98,c,b-.12,z-.24,.085,.09,edge);
    }
    block(c-.97,b-1.58,z-.18,1.94,.085,.2,edge);
    block(c-.871,b-1.249,z-.16,1.742,.057,.165,edge);
    for(let i=-5;i<=5;i++)block(c+i*.161-.049,b-1.485,z-.105,.098,.24,.11,'paint:#615346');
    for(const t of [c-.25,c+.25]){
      strip(t-.095,b-1.025,t+.095,b-1.025,z-.123,.19,.13,'paint:#645a52');
      strip(t,b-1.16,t,b-.89,z-.122,.128,.13,'paint:#645a52');
    }
  }
  const pale='glass:#636f69',tint='glass:#3b4649';
  for(const east of [false,true]){
    const x=east?7.64:-.055,c=x+1.88,m=east?cream:white;
    block(x,.005,-.106,3.76,1.09,1.58,east?'ashlar:#e7dece,#b6afa1':white);
    block(x,1.095,-.105,3.76,7.18,1.58,m);
    block(x-.04,8.275,-.18,3.84,.135,1.64,edge);
    for(const a of [x+.2,x+3.31])block(a,4.46,-.18,.245,3.45,.14,m);
    for(const a of [c-1.355,c+.265])opening(a,4.67,1.09,2.65,-.105,!east,pale);
    gable(c,-.1,8.41,3.76,4.61,m);
    opening(c-.54,8.79,1.08,1.64,-.1,!east,east?pale:tint);
    opening(c-1.34,1.24,2.68,2.13,-.106,!east,tint);
    if(east){
      block(c-1.23,1.37,-.19,2.46,.43,.039,'paint:#b97c37');
      lattice(c-1.3,1.28,2.6,2.05,-.26);
    }else{
      block(c-1.22,1.36,-.2,2.44,.81,.05,blue);
      for(let i=0;i<10;i++)block(c-.7+i*.14,1.68,-.214,.099,.116,.02,edge);
    }
  }
  block(3.641,.002,-.084,.172,8.31,1.42,white);
  block(7.554,.007,-.083,.142,8.299,1.427,cream);
  block(-.149,.003,1.42,1.15,8.225,.85,white);
  block(-.49,.006,2.064,.49,8.224,1.84,white);
  block(11.27,.003,1.42,.224,8.226,2.045,'brick:#755349,#675248');
  block(11.23,.004,3.26,.74,8.21,2.16,'brick:#684e43,#5c4942');
  for(const y of [1.23,4.67]){
    const h=y<2?2.15:2.65;
    block(-.095,y+.012,.274,.06,h-.024,.754,tint);
    for(const z of [.24,1.01])block(-.162,y,z,.135,h,.055,iron);
    for(const v of [y,y+.68,y+h])block(-.157,v,.23,.124,.065,.85,iron);
    block(-.188,y-.09,.16,.146,.09,.981,edge);
  }
  block(3.66,.004,1.106,4.04,8.256,.49,cream);
  block(3.65,8.26,.83,4.06,.116,.78,edge);
  for(const x of [4.03,6.08])opening(x,4.64,1.086,2.64,1.106,x<5,x<5?tint:pale);
  gable(5.67,.875,8.376,2.55,3.52,cream);
  for(const x of [4.57,5.75])opening(x,8.51,1.04,1.57,.875,x<5,x<5?tint:pale);
  // One common landing, but three door leaves under the transom.
  for(const x of [3.94,5.77,6.685]){
    const w=x<5?1.37:.86;
    opening(x,.97,w,2.35,1.106,x<5,x<5?tint:edge);
    if(x>5)block(x+.149,1.98,1.036,.54,.83,.037,tint);
    block(x+.111,1.87,.94,.042,.24,.08,iron);
  }
  block(6.755,1.05,.991,.719,2.152,.03,tint);
  lattice(6.71,1,.794,2.22,.899);
  for(let i=0;i<5;i++){
    block(3.683,.005,-1.47+i*.305,4.026,.185*(i+1),.309,stone);
    block(3.68,.01+.185*(i+1),-1.49+i*.305,4.032,.023,.33,'paint:#c8bcaa');
  }
  block(3.683,.005,.05,4.026,.95,1.12,stone);
  for(const x of [3.72,5.637,7.615]){
    for(const z of [-1.4,-.14,.86])block(x,z<-.2?.16:.93,z,.05,z<-.2?1.05:.94,.05,iron);
    const R=k.edge(854+x,1458.1,854+x,1459.36,[1,0]);
    for(const s of [0,.05])k.quad(k.at(R,0,1.17,s),k.at(R,0,1.23,s),k.at(R,1.26,1.894,s),k.at(R,1.26,1.834,s),iron,R.n.clone().multiplyScalar(s?1:-1));
    for(const y of [1.17,1.23])k.quad(k.at(R,0,y,0),k.at(R,0,y,.05),k.at(R,1.26,y+.664,.05),k.at(R,1.26,y+.664,0),iron,up.clone().multiplyScalar(y>1.2?1:-1));
    block(x,1.834,-.14,.05,.06,1.18,iron);
  }
  block(-.115,3.448,-.36,5.81,1.03,.319,blue);
  block(5.695,3.448,-.36,5.81,1.03,.319,red);
  block(3.679,3.465,-.06,3.99,.98,1.2,edge);
  block(5.7,3.459,-.383,1.59,1.001,.04,edge);
  for(const t of [6.11,6.48,6.85]){
    strip(t-.117,3.85,t+.117,4.084,-.41,.223,.03,red);
  }
  const letters:Record<string,string>={
    A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',G:'34553',I:'72227',
    L:'44447',N:'57775',O:'25552',P:'65644',R:'65655',S:'34216',T:'72222',
    Y:'55222', '.':'00002'
  };
  function caption(title:string,x:number,y:number,w:number,h:number){
    const dx=w/(4*title.length),dy=h/5;
    [...title].forEach((ch,i)=>[...(letters[ch]||'')].forEach((bits,j)=>{
      for(let b=0;b<3;b++)if(Number(bits)&(4>>b)){
        const t=x+w-(4*i+b+1)*dx,u=y+(4-j)*dy;
        k.quad(P(t,u,-.374),P(t+dx,u,-.374),P(t+dx,u+dy,-.374),P(t,u+dy,-.374),edge,F.n);
      }
    }));
  }
  caption('LALA SPICY LAB',7.55,3.82,3.68,.273);
  caption('ST GEORGE',.192,4.041,4.132,.327);
  caption('DENTAL.CA',.192,3.59,4.132,.327);
  for(const u of [4.59,5.07])for(const v of [3.63,3.99]){
    block(u,v,-.397,.369,.041,.04,edge);
    block(u,v+.29,-.397,.369,.041,.04,edge);
    block(u<5?u:u+.332,v+.041,-.397,.037,.249,.04,edge);
  }
  for(const y of [.014,.16])block(-.04,y,-.94,3.705,.139,.813,'paint:#5e4534');
  block(.009,.299,-.89,3.58,.023,.697,'paint:#453428');
  block(-.08,2.82,-.67,.06,.06,.62,iron);
  block(-.51,2.36,-.68,.49,.62,.096,blue);
  const leaves=(x:number)=>k.ngon(854+x,1458.994,.319,.31,.409+.081*Math.sin(x*12), 'paint:#466338',6,'paint:#53703f');
  for(let x=.33;x<3.49;x+=.49){
    leaves(x);
  }
  // Near gate jamb and short fixed panel only. The passage and the far leaf
  // require shared alignment with 179 and cannot be closed by a facade.
  block(11.41,.006,.11,.124,2.43,.17,'paint:#525858');
  block(11.534,.03,.143,.298,2.34,.099,'paint:#656e73');
  for(const y of [.143,2.307])block(11.533,y,.1,.304,.065,.14,'paint:#565e62');
}
const model:BuildingModel={
  name:'College east of Henry middle storefront',overlay:true,facades:fronts,
  views:[
    {"label":"East red fascia","lat":43.6590349,"lon":-79.3942574,"heading":204,"pitch":6,"eye":2.5,"fov":116,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Y4Gf7RcLi8HdnGmLHLw8wA&heading=204&pitch=5&fov=81"},
    {"label":"Autumn east","lat":43.6590935,"lon":-79.3942622,"heading":204,"pitch":5,"eye":2.5,"fov":115,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=W9f4Dfmq3FiDvVFNPGKnJw&heading=204&pitch=5&fov=75"},
    {"label":"West dental","lat":43.6589793,"lon":-79.3945174,"heading":160,"pitch":7,"eye":2.5,"fov":119,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=j6J1I3GIzxpsgjunO9LPrQ&heading=160&pitch=7&fov=86"},
    {"label":"West planter","lat":43.6589819,"lon":-79.3944894,"heading":160,"pitch":7,"eye":2.5,"fov":113,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=lgFGQV2h926uU1K-gjRsPg&heading=160&pitch=7&fov=75"},
    {"label":"Lane occlusion","lat":43.6586032,"lon":-79.3945725,"heading":84,"pitch":8,"eye":2.5,"fov":102,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=PeiXnGokvnXtGoUSbRawTA&heading=84&pitch=8&fov=68"},
    {"label":"Low east","cam":[867,1.23,1456.35],"look":[861,2,1459.9],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Y4Gf7RcLi8HdnGmLHLw8wA&heading=204&pitch=5&fov=81","fov":95,"imageSize":[900,600]},
    {"label":"Low west","cam":[852,1.23,1456.4],"look":[858,2,1459.9],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=lgFGQV2h926uU1K-gjRsPg&heading=160&pitch=7&fov=75","fov":95,"imageSize":[900,600]},
    {"label":"Landing underside","cam":[859.8,0.74,1457.5],"look":[859.8,2.7,1460.6],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Y4Gf7RcLi8HdnGmLHLw8wA&heading=204&pitch=5&fov=81","fov":95,"imageSize":[900,600]},
    {"label":"Gable carving","cam":[862,1.6,1454],"look":[861,9.7,1460],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Y4Gf7RcLi8HdnGmLHLw8wA&heading=204&pitch=5&fov=81","fov":68,"imageSize":[900,600]}
  ],
  build:pair
};
export default model;
