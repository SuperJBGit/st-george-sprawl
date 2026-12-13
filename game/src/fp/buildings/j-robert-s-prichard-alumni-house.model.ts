import type { Kit, Frame } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
type P=[number,number];
const stone='libraryStone:#d5c3ad,#baa994', trim='paint:#dac6ac', shadow='paint:#867564',
  bronze='paint:#47372d', black='paint:#201f22', glass='paint:#536570', patina='paint:#6b827a',
  grey='paint:#827970', cedar='paint:#db9439', slate='slate:#7b8387';
const walls=[
  {label:'Circle · 21',a:[782.37,1056.91],b:[782.42,1075.1],photos:4},
  {label:'North path',a:[753.54,1056.94],b:[782.37,1056.91],photos:4},
  {label:'West service apron',a:[753.6,1077.59],b:[753.54,1056.94],photos:4},
  {label:'South lane',a:[779.35,1077.57],b:[753.6,1077.59],photos:3}
] satisfies NonNullable<BuildingModel['facades']>;
function build(k:Kit){
  const frames=walls.map(w=>{
    const g=k.edge(...w.a,...w.b);
    g.o.addScaledVector(g.n,.45);
    return g;
  });
  const [east,north,west,south]=frames;
  function panel(f:Frame,x:number,y:number,w:number,h:number,d:number,m:string){
    k.face(k.outline(x,y,w,h).map(([u,v])=>k.at(f,u,v,d)),m,f.n);
  }
  const rect=(f:Frame,x:number,y:number,w:number,h:number,d:number,t:number,m:string)=>k.boxF(f,x,y,w,h,d,t,m);
  // Cut the skin and carry each jamb, lintel and sill back to a separate frame.
  function elevation(f:Frame){
    const holes:P[][]=[];
    const box=(x:number,y:number,w:number,h:number,d:number,t:number,m:string)=>rect(f,x,y,w,h,d,t,m);
    function light(c:number,y:number,w:number,h:number,cols:number,kind='sash',depth=.215){
      const x=c-w/2,ring=k.outline(x,y,w,h);
      holes.push(ring);
      for(let i=0;i<4;i++){
        const j=(i+1)%4,p=(a:number,d:number)=>k.at(f,...ring[a],d);
        const n=f.u.clone().multiplyScalar(ring[i][1]-ring[j][1]);n.y=ring[j][0]-ring[i][0];
        k.quad(p(i,0),p(j,0),p(j,-depth),p(i,-depth),i===0?trim:shadow,n);
      }
      const fill=(u:number,v:number,l:number,t:number,m:string,z=.018)=>panel(f,u,v,l,t,z-depth,m);
      const frame=(u:number,v:number,l:number,t:number,m:string,z=.047)=>box(u,v,l,t,-depth-.009,z-depth,m);
      const door=['pair','fan','entry'].includes(kind),front=kind==='entry';
      if(kind==='tall'&&f===east){
        box(x-.19,y-.282,w+.38,.139,-.04,.178,shadow);
      }
      const mat=front?cedar:door?bronze:black;
      fill(x,y,w,h,door?mat:glass,0);
      if(kind==='sash'||kind==='fan'){
        box(x-.123,y+h+.006,.246+w,.113,.001,.052,trim);
        for(const u of [x-.127,x+w+.004])box(u,y,.123,h,.001,.046,trim);
      }
      if(!door)box(x-.14,y-.128,w+.28,.115,-depth-.01,.124,trim);
      if(door){
        const bar=y+h-(front?1.01:kind==='fan'?.66:.78);
        fill(x+.052,bar,w-.104,y+h-bar-.058,glass);
        frame(x,bar-.06,w,.093,front?cedar:trim);
        if(kind==='fan'){
          const r=.485;
          fill(x+.04,bar,w-.08,.595,trim,.021);
          const pts=k.outline(c-r,bar,.97,.54,'round');
          k.face(pts.map(([u,v])=>k.at(f,u,v,.027-depth)),glass,f.n);
          for(let j=1;j<7;j++){
            const p=(t:number,s:number)=>k.at(f,c+Math.cos(t)*s,bar+.045+Math.sin(t)*s,.034-depth);
            const t=j*Math.PI/7;
            k.quad(p(t-.024,.082),p(t+.024,.082),p(t+.024,r),p(t-.024,r),trim,f.n);
          }
        }
        const n=kind==='fan'?1:2;
        for(let j=0;j<n;j++){
          const a=x+j*w/n,l=w/n;
          fill(a+.136,y+.93,l-.272,bar-y-1.14,front?glass:black);
          fill(a+.139,y+.18,l-.278,.611,front?'paint:#b3762b':black);
          frame(a+.026,y,.042,bar-y,front?bronze:black);
          frame(a+(j===0?l-.103:.077),y+1,.037,.38,front?bronze:trim,.128);
        }
      }else{
        for(let i=1;i<cols;i++)fill(x+i*w/cols-.016,y,.032,h,black);
        const rows=kind==='tall'?3:kind==='side'?3:4;
        for(let i=1;i<rows;i++){
          const t=rows===4&&i!==2?.038:.089;
          frame(x,y+i*h/rows-t/2,w,t,black);
        }
      }
      for(const u of [x,x+w-.061])fill(u,y,.061,h,mat,.036);
      for(const v of [y,y+h-.067])fill(x,v,w,.067,mat,.039);
    }
    if(f===east){
      for(const c of [2.72,6.47,9.07,11.67,15.42])light(c,5.96,1.23,2.455,3);
      for(const c of [2.74,15.41])light(c,1.16,2.32,3.42,3,'tall');
      for(const c of [6.68,11.46])light(c,.68,1.214,4.14,1,'side',.26);
      light(9.07,.68,2.48,4.14,2,'entry',.328);
      for(const u of [5.53,12.091,7.3,10.32])box(u,.64,.495,4.187,-.03,.18,trim);
      box(5.49,4.829,7.16,.481,-.061,.22,trim);
      box(5.405,5.31,7.33,.089,-.074,.32,shadow);
      // Segmented curved glass edge and two outriggers.
      const point=(i:number,h:number)=>k.at(f,9.07+(i-4)*.411,h,.97+.38*Math.sin(i*Math.PI/8));
      const up=f.n.clone().set(0,1,0);
      for(let i=0;i<8;i++){
        const back=(a:number)=>k.at(f,9.07+(a-4)*.411,3.83,.03);
        k.quad(back(i),back(i+1),point(i+1,3.83),point(i,3.83),'paint:#87a8a4',up);
        k.quad(back(i),back(i+1),point(i+1,3.81),point(i,3.81),'paint:#698783',up.clone().negate());
        k.quad(point(i,3.83),point(i+1,3.83),point(i+1,3.875),point(i,3.875),black,f.n);
      }
      for(const u of [7.58,10.49]){
        box(u,3.737,.057,.085,-.04,1.152,black);
        box(u,3.42,.057,.315,.015,.265,black);
      }
      box(7.61,3.64,2.92,.082,.91,.99,black);
      for(let i=0;i<4;i++)box(5.45,-.042,7.26,.716-.164*i,-.022+.32*i,.298+.32*i,stone);
    }else if(f===west){
      for(const c of [5.49,8.66,11.83,15,18.17]){
        light(c,5.82,1.235,2.49,3);
        if(c>6)light(c,.915,1.241,2.49,3);
      }
      light(1.22,.078,1.184,3.51,1,'fan',.271);
      light(5.49,.082,1.96,3.42,2,'pair',.285);
      box(3.585,4.465,5.532,.317,-.08,2.222,trim);
      box(3.56,4.782,5.58,.123,-.107,2.254,bronze);
      box(3.78,-.052,.097,4.523,.011,.135,bronze);
      for(const u of [3.716,7.023])box(u,-.047,.16,1.643,.165,.343,black);
      box(2.26,2.175,1.116,.284,-.045,.041,trim);
      box(1.19,5.44,.436,.241,-.02,.199,grey);
    }else{
      const center=f===north?14.45:13.34;
      for(let j=-2;j<=2;j++)light(center+j*3.89,5.9,1.19,2.39,3);
      for(const t of [-9.61,9.61])light(center+t,.94,1.182,2.93,2,'side');
      for(const t of [-5.535,-1.845,1.845,5.535])light(center+t,.787,2.772,3.728,3,'tall');
    }
    const map=(ring:P[])=>ring.map(([u,v])=>k.at(f,u,v));
    const left=f===south?0:-.45,right=f===east?f.len:f.len+.45;
    k.face(map(k.outline(left,-.18,right-left,11.085)),stone,f.n,holes.map(map));
    for(const [x,w] of f===east?[[left,5.9],[12.69,right-12.69]]:[[left,right-left]]){
      box(x,4.93,w,.272,-.02,.053,trim);
      box(x,5.202,w,.081,.001,.116,shadow);
    }
    box(left,10.684,right-left,.158,-.69,.142,trim);
    box(left,10.842,right-left,.074,-.652,.18,grey);
  }
  frames.forEach(elevation);
  // At the concealed notch stop the stone at the footprint, with a short solid return.
  // Material continuation only on the City notch. No registered openings here.
  const recess=k.edge(782.88,1075.39,779.62,1075.39);
  const turn=k.edge(779.63,1075.39,779.63,1078.08);
  rect(recess,0,-.179,recess.len,11.081,-.105,.009,stone);
  rect(turn,0,-.174,turn.len,11.074,-.114,.015,stone);
  rect(east,east.len,-.18,.306,11.078,-.074,.004,stone);
  rect(south,-.314,-.18,.315,11.075,-.081,.003,stone);
  const lower:P[]=[[753.065,1056.45],[782.84,1056.45],[782.86,1075.42],[779.65,1075.42],[779.65,1078.05],[753.065,1078.04]];
  const upper:P[]=[[756.42,1059.76],[779.46,1059.76],[779.46,1072.7],[776.95,1072.7],[776.95,1074.77],[756.42,1074.77]];
  const vec=(p:P,h:number)=>east.o.clone().set(p[0],h,p[1]);
  for(let i=0;i<6;i++){
    const j=(i+1)%6;
    k.quad(vec(lower[i],10.91),vec(lower[j],10.91),vec(upper[j],14.79),vec(upper[i],14.79),slate,k.edge(...lower[i],...lower[j]).n);
  }
  k.prism(upper,14.78,14.95,bronze,grey);
  for(const [i,f] of frames.entries()){
    const centers=[[6.47,9.07,11.67],[6.75,10.6,14.45,18.3,22.15],[5.49,8.66,11.83,15],[7.3,11.18,15.06,18.94]][i];
    for(const c of centers){
      const box=(x:number,y:number,w:number,h:number,d:number,t:number,m:string)=>rect(f,x,y,w,h,d,t,m);
      box(c-.758,10.934,1.516,2.539,-2.391,-.254,patina);
      box(c-.844,13.473,1.688,.128,-2.439,-.053,grey);
      panel(f,c-.625,11,1.25,2.385,-.23,glass);
      for(const x of [-.674,-.209,.209,.674])box(c+x-.023,10.973,.046,2.429,-.253,-.181,black);
      for(const y of [11,11.59,12.15,12.78,13.34])panel(f,c-.671,y,1.342,y===12.15?.106:.045,-.169,black);
    }
  }
  // Individual strokes in the engraved name and number. Read from outside.
  const glyph:Record<string,string>={J:'111010010010100',R:'110101110101101',O:'111101101101111',B:'110101110101110',E:'111100110100111',T:'111010010010010',S:'111100111001111',P:'110101110100100',I:'111010010010111',C:'111100100100111',H:'101101111101101',A:'010101111101101',D:'110101101101110',L:'100100100100111',U:'101101101101111',M:'101111111101101',N:'101111111111101','2':'111001111100111','1':'010110010010111','.':'000000000000010'};
  function lettering(s:string,y:number,pitch:number,d:number){
    for(let i=0;i<s.length;i++)for(let n=0;n<15;n++)if(glyph[s[i]]?.[n]==='1')
      panel(east,9.07-(i-(s.length-1)/2)*pitch-(n%3-.5)*.068,y-Math.floor(n/3)*.066,.068,.066,d,bronze);
  }
  lettering('J. ROBERT S. PRICHARD ALUMNI HOUSE',10.15,.465,.021);
  lettering('21',5.169,.277,.239);

  // Keep planting tight to the documented bed. Path 131 and approach 1769 stay open.
  const up=(x:number,z:number,y:number,r:number,h:number,m:string)=>{
    if(m===bronze)return k.ngon(x,z,r,y,y+h,m,7);
    const a=(i:number,t:number,radius:number)=>vec([x+radius*r*Math.cos(i*2*Math.PI/5+t),z+radius*r*Math.sin(i*2*Math.PI/5+t)],y+h*t);
    const mid=vec([x,z],y+h*.5);
    for(let i=0;i<5;i++){
      const j=(i+1)%5,u=a(i,.366,1),v=a(j,.366,1),p=a(i,.733,.77),q=a(j,.733,.77);
      for(const corners of [[a(i,0,0),u,v],[u,v,p],[v,p,q],[p,q,a(i,1,0)]]){
        k.face(corners,m,corners[0].clone().add(corners[1]).add(corners[2]).multiplyScalar(1/3).sub(mid));
      }
    }
  };
  function tree(x:number,z:number,h:number){
    up(x,z,-.13,.061,h*.78,bronze);
    for(let i=0;i<11;i++){
      const t=i/10,rad=.74-.48*t;
      up(x+rad*Math.cos(2.51*i),z+rad*Math.sin(2.51*i),h*(.419+.446*t),.653-.294*t,h*.213,i%2?'paint:#556738':'paint:#425533');
    }
  }
  tree(784.02,1060.94,4.06);
  tree(780.61,1055.4,5.29);
  tree(773.55,1055.57,4.96);
  tree(760.95,1055.41,4.78);
  for(const [f,a,b] of [[east,.3,5.195],[east,12.922,17.3],[north,1.6,26.88]] as const){
    rect(f,a,-.077,b-a,.2,.014,1.367,'paint:#604833');
    rect(f,a,.029,b-a,.167,1.37,1.473,grey);
    for(let i=0;i<(b-a)-.7;i+=.72){
      const p=k.at(f,a+i+.33,0,.55+.24*Math.cos(i*4));
      up(p.x,p.z,.082,.486,.419+.202*Math.cos(i*2),i%3>1.4?'paint:#556738':'paint:#657844');
    }
  }
  for(let i=0;i<8;i++){
    const q=k.at(east,.21+i*.61,0,1.78+.14*Math.cos(i));
    up(q.x,q.z,-.066,.417,.458+.189*Math.sin(i*2),'paint:#657844');
  }
  for(const x of [5.11,12.82]){
    rect(east,x,-.02,.29,.75,-.013,1.358,stone);
    rect(east,x-.024,.731,.338,.084,-.03,1.39,trim);
    const p=k.at(east,x+.12,0,.53);
    up(p.x,p.z,.807,.302,.44,bronze);up(p.x,p.z,1.247,.374,.328,'paint:#894136');
  }
  for(let i=0;i<6;i++){
    up(750.67+i*.419,1055.26+.21*Math.sin(i),-.085,.463,.67+.113*Math.cos(i),'paint:#556738');
  }
  for(const y of [.181,1.053])rect(north,-3.12,y,3.005,.036,1.36,1.404,black);
  for(let i=0;i<=21;i++)rect(north,-3.126+i*.143,-.039,.019,1.147,1.362,1.402,black);
}
export default {
  name:'J. Robert S. Prichard Alumni House',overlay:true,facades:walls,
  views:[{"label":"Campus","cam":[794.6,2.46,1048.2],"look":[782.1644364116744,4.483811542376216,1056.5878935520614],"fov":84,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref0.jpg"},
    {"label":"21 leaf off","cam":[790.9,1.57,1066],"look":[775,10.582909285413406,1066],"fov":62,"imageSize":[760,568],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref1.jpg"},
    {"label":"Historic terrace","cam":[799,1.58,1052.5],"look":[782,7.33,1063.5],"fov":59,"imageSize":[760,492],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref2.jpg"},
    {"label":"Southwest lane","cam":[739,2.46,1080.55],"look":[753.9429204713762,5.036116689245617,1079.2426638587851],"fov":78,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref3.jpg"},
    {"label":"North path","cam":[742.5,2.46,1051.4],"look":[756.503706397458,2.846116689245618,1057.6355192431795],"fov":79,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref4.jpg"},
    {"label":"Rear canopy","cam":[739,2.46,1080.55],"look":[752.119295607091,6.874904710626974,1072.3378556963048],"fov":76,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref5.jpg"},
    {"label":"Fanlight and south","cam":[739,2.46,1080.55],"look":[753.9977154273458,4.301768413543569,1080.2617860965593],"fov":36,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref6.jpg"},
    {"label":"North return","cam":[742.5,2.46,1051.4],"look":[756.7658477444273,5.1049047106269745,1056.4552549156244],"fov":57,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref7.jpg"},
    {"label":"Planted approach","cam":[794.6,2.46,1048.2],"look":[784.3700245990625,4.0365635289851465,1059.1703055242876],"fov":53,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref8.jpg"},
    {"label":"Path mouth","cam":[794.6,2.46,1048.2],"look":[780.0455641058601,3.5089021791526562,1052.5688284339951],"fov":50,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/j-robert-s-prichard-alumni-house/builder-review/ref9.jpg"},
    {"label":"Low east north","cam":[789,1.18,1056],"look":[782,2.7,1064],"fov":76,"imageSize":[760,490]},
    {"label":"Low east south","cam":[789,1.18,1075],"look":[782,2.7,1068],"fov":76,"imageSize":[760,490]},
    {"label":"Low glass","cam":[785.7,1.18,1065],"look":[782,3.55,1066],"fov":76,"imageSize":[760,490]},
    {"label":"Low west north","cam":[746,1.18,1061],"look":[754,2.7,1070],"fov":76,"imageSize":[760,490]},
    {"label":"Low west south","cam":[746,1.18,1078],"look":[754,2.7,1073],"fov":76,"imageSize":[760,490]},
    {"label":"Low soffit","cam":[750,1.18,1073],"look":[754,3.55,1072],"fov":76,"imageSize":[760,490]},
    {"label":"Low north west","cam":[750,1.18,1053],"look":[761,2.7,1057],"fov":76,"imageSize":[760,490]},
    {"label":"Low north east","cam":[784,1.18,1053],"look":[778,2.7,1057],"fov":76,"imageSize":[760,490]},
    {"label":"Low south west","cam":[758,1.18,1081],"look":[765,2.7,1078],"fov":76,"imageSize":[760,490]},
    {"label":"Low south east","cam":[777,1.18,1081],"look":[768,2.7,1078],"fov":76,"imageSize":[760,490]},
    {"label":"Low notch","cam":[782,1.18,1079],"look":[779,2.7,1076],"fov":76,"imageSize":[760,490]}],
  build
} satisfies BuildingModel;
