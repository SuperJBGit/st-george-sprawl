import {Vector3} from 'three';
import type {Kit,Frame} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const clay='brick:#b97d67,#978174',deep='brick:#925b4d,#816959',warm='brick:#b96952,#b9a99c';
const stone='concrete:#f4ebd4',base='concrete:#b9aa99',cap='concrete:#c3b7a3';
const light='paint:#ded2b5', trim='paint:#96816b', lead='metal:#5a5650',iron='paint:#403c37';
const windowPane='glass:#646667',milk='paint:#b4c4be',oak='paint:#ac8053', white='paint:#f4f3e8';
const down=new Vector3(0,-1,0),up=new Vector3(0,1,0);

function tools(k:Kit,f:Frame){
  function panel(x:number,y:number,w:number,h:number,d:number,m:string){
    k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);
  }
  function box(x:number,y:number,w:number,h:number,a:number,b:number,m:string){
    k.boxF(f,x,y,w,h,a,b,m);
  }
  function line(x:number,y:number,u:number,v:number,width:number,d:number,m:string){
    const l=Math.hypot(x-u,y-v),dx=(v-y)*width/(2*l),dy=(x-u)*width/(2*l);
    k.quad(k.at(f,x+dx,y+dy,d),k.at(f,u+dx,v+dy,d),k.at(f,u-dx,v-dy,d),k.at(f,x-dx,y-dy,d),m,f.n);
  }
  function oval(x:number,y:number,w:number,h:number,d:number,m:string,n=10){
    k.face(Array.from({length:n},(_,i)=>k.at(f,x+Math.cos(i*2*Math.PI/n)*w/2,y+Math.sin(i*2*Math.PI/n)*h/2,d)),m,f.n);
  }
  return {panel,box,line,oval};
}

function front(k:Kit,f:Frame){
  const {panel,box,line,oval}=tools(k,f),pitch=f.len/4,L=f.len;
  // Above the City backing but behind the reveal. The side returns overlap
  // the outer edges of the glass plane, with a real head and sill at each bay.
  box(.025,-.05,L-.05,20.91,-.37,.49,windowPane);
  const cols=[0,pitch,2*pitch,3*pitch,L];
  for(const [index,x] of cols.entries()){
    const a=Math.max(0,x-.49),b=Math.min(L,x+.49);
    box(a,0,b-a,1.98,.35,.84,base);
    box(a,1.98,b-a,2.53,.39,.83,stone);
    for(const y of [2.36,3.10])box(a+.003,y,b-a-.006,.414,.59,.855,warm);
    box(a+.007,3.83,b-a-.014,.066,.62,.927,light);
    box(a+.01,4.51,b-a-.02,.875,.42,.832,stone);
    // A raised escutcheon with curled shoulders, central pendant and leaf tip.
    const cx=index===0?.30:index===4?L-.30:x;
    const outline=[[0,-.35],[-.19,-.17],[-.28,.075],[-.30,.29],[.30,.29],[.28,.075],[.19,-.17]];
    const pt=(j:number,d:number)=>k.at(f,cx+outline[j][0],5.006+outline[j][1],d);
    for(let j=0;j<outline.length;j++){
      const [u,v]=outline[j],[m,n]=outline[(j+1)%outline.length];
      line(cx+u,5.006+v,cx+m,5.006+n,.022,.932,trim);
    }
    k.face(outline.map((_,j)=>pt(j,.925)),stone,f.n);
    for(let j=0;j<outline.length;j++){
      const next=(j+1)%outline.length;
      k.quad(pt(j,.823),pt(next,.823),pt(next,.925),pt(j,.925),cap,
        pt(j,.925).sub(k.at(f,cx,5.006,.925)));
    }
    for(const s of [-1,1]){
      for(const [x0,y,r] of [[.18,5.18,.136],[.079,4.808,.091]]){
        oval(cx+x0*s,y,r,r,.938,trim);
        oval(cx+x0*s,y+.015,r*.77,r*.77,.946,light);
      }
      line(cx+s*.16,5.14,cx,5.22,.03,.956,light);
      line(cx+s*.12,4.87,cx,4.74,.028,.956,light);
    }
    oval(cx,5.058,.097,.151,.961,trim,4);
    oval(cx,4.708,.09,.118,.964,light,6);

    const pa=Math.max(0,x-.405),pb=Math.min(L,x+.405);
    box(pa,5.58,pb-pa,14.86,-.22,.84,clay);
    for(const y of [16.68,17.28,17.88,18.48,19.18,20.08])
      box(pa+.005,y,pb-pa-.01,.146,.675,.871,cap);
    box(pa+.021,18.23,pb-pa-.042,.66,.63,.908,stone);
    const c=(pa+pb)/2;
    for(const u of [-1,1])for(const h of [-1,1])panel(c+.092*u-.074,18.49+.092*h,.148,.148,.925,trim);
    oval(c,18.56,.177,.19,.947,light,4);
    box(pa+.004,20.435,pb-pa-.008,.34,-.39,.861,deep);
    box(pa+.012,20.767,pb-pa-.024,.119,-.44,.918,lead);
    box(c-.071,5.79,.142,.175,.77,1.027,iron);
  }
  // Frieze, drip and small pipe crossing above the shields.
  for(const [i,y,h,d] of [[.02,5.256,.13,.939],[.038,5.386,.105,1.035],[.052,5.491,.152,.967],[.024,5.643,.045,1.082]]){
    box(i,y,L-i*2,h,.31,d,stone);
  }
  box(.29,5.716,L-.58,.034,.979,1.083,'metal:#e3e4dd');
  for(let u=.38;u<L;u+=1.03)box(u,5.576,.024,.146,.87,1.042,lead);
  for(let i=0;i<4;i++){
    const a=pitch*i+.49,b=pitch*(i+1)-.49,w=b-a,c=(a+b)/2,door=i===3;
    const spring=4.51;
    const arc=(t:number)=>spring+.223*(1-(2*t-1)**2);
    // Segmental arches with radial soffit plates between inner and outer planes.
    for(let j=0;j<12;j++){
      const left=a+w*j/12,right=a+w*(j+1)/12,lo=arc(j/12),hi=arc((j+1)/12);
      k.quad(k.at(f,left,lo,.833),k.at(f,right,hi,.833),k.at(f,right,5.32,.833),k.at(f,left,5.32,.833),stone,f.n);
      k.quad(k.at(f,left,lo,.489),k.at(f,right,hi,.489),k.at(f,right,hi,.833),k.at(f,left,lo,.833),cap,down);
      k.quad(k.at(f,left,lo-.061,.582),k.at(f,right,hi-.061,.582),k.at(f,right,hi,.582),k.at(f,left,lo,.582),door?lead:oak,f.n);
    }
    box(c-.079,4.722,.158,.532,.73,.899,stone);
    for(let j=0;j<3;j++)oval(c,4.81+j*.134,.085,.111,.922,cap,4);
    if(!door){
      // Plinth window set into a separate, deeper recess.
      box(a,.02,w,.22,.35,.852,base);
      box(a,1.46,w,.512,.37,.849,base);
      box(a-.02,1.964,w+.04,.077,.398,.923,cap);
      for(const x of [a+.032,c-.044,b-.125])box(x,.225,.086,1.235,.465,.582,oak);
      for(const y of [.36,.6,1.35])box(a+.022,y,w-.044,.083,.478,.61,oak);
      // Clip woven diamond lines to the reveal rectangle.
      for(const s of [-1,1])for(let j=-12;j<30;j++){
        const y=.188*j,lo=Math.max(0,-y),hi=Math.min(w,1.19-y);
        if(hi<=lo)continue;
        const origin=s===1?a:b;
        line(origin+s*lo,.247+y+lo,origin+s*hi,.247+y+hi,.014,.644,lead);
      }
      panel(a,2.04,w,1.31,.524,milk);
      for(const x of [a+.008,b-.085])box(x,2.041,.077,2.474,.466,.581,oak);
      box(a+.01,3.70,w-.02,.104,.466,.617,oak);
      box(c-.042,3.797,.084,.887,.501,.599,oak);
    }else{
      box(a,.018,w,.145,.39,1.125,base);
      box(a+.045,.162,w-.09,.109,.39,.941,cap);
      for(const x of [a+.017,c-.615,c+.52,b-.099])box(x,.27,.079,3.036,.474,.631,white);
      for(const y of [.307,2.48,3.23])box(a+.016,y,w-.032,.098,.48,.67,white);
      box(c+.408,1.05,.031,.47,.566,.702,lead);
      panel(c-.322,1.466,.431,.25,.565,white);
    }
    const l=a-.085,r=b+.085,width=r-l;
    for(const [j,y,h] of [[0,6.44,2.26],[1,9.71,2.19],[2,13,2.14],[3,16.33,2.24]]){
      const sill=j===0?5.61:[0,8.96,12.16,15.41][j];
      box(l,sill,width,y-sill-.057,.42,.728,deep);
      box(l-.017,y-.103,width+.034,.105,.456,.879,cap);
      for(const x of [l+.015,c-.038,r-.091])box(x,y,.076,h,.45,.617,j===0||j===3?iron:trim);
      box(l+.01,y+h*.636,width-.02,.07,.469,.634,j===0||j===3?iron:trim);
      if(j!==3)box(l+.006,y+h,width-.012,.286,.468,.787,cap);
      const cy=(y+sill)/2;
      if(j===0)for(let t=-5;t<=5;t++){
        const xx=c+t*.171;
        line(xx-.115,cy-.162,xx+.099,cy+.162,.016,.75,trim);
      }
      const n=j===0?1:j===3?7:5;

      for(let p=0;p<n;p++){
        const x=l+(p+.5)*width/n;
        if(j===3){
          panel(x-.099,cy-.104,.198,.208,.76,cap);
          line(x-.134,cy+.139,x+.14,cy-.14,.027,.782,trim);
        }else{
          oval(x,cy,.145,.146,.776,light,4);
          for(const side of [-1,1]){
            line(x+side*.215,cy,x,cy+.201,.023,.755,trim);
            line(x+side*.215,cy,x,cy-.201,.023,.756,trim);
          }
        }
      }
      for(const x of [l+.055,r-.141])for(const y0 of [sill+.046,y-.235])panel(x,y0,.085,.083,.769,cap);
    }
    // Attic jack arch with radiating brick joints and a pale central key.
    box(l+.004,18.57,width-.008,.57,.416,.801,clay);
    for(let j=-7;j<=7;j++)line(c+j*.127,18.59,c+j*.161,19.14,.021,.824,trim);
    k.quad(k.at(f,c-.074,18.57,.847),k.at(f,c+.074,18.57,.847),
      k.at(f,c+.146,19.14,.847),k.at(f,c-.146,19.14,.847),cap,f.n);
    const outer=i===0||i===3,top=outer?20.95:20.57;
    box(l-.003,19.14,width+.006,top-19.14,-.71,.805,base);
    for(const s of [-1,1]){
      const side=c+s*width/2,py=top+(outer?.147:.005);
      const p=(x:number,y:number,d:number)=>k.at(f,x,y,d);
      k.face([p(side,top-.001,.837),p(c,top-.001,.837),p(c,py+.065,.837),p(side,top+.065,.837)],cap,f.n);
      k.quad(p(side,top+.065,.837),p(c,py+.065,.837),p(c,py+.065,-.71),p(side,top+.065,-.71),lead,up);
      k.quad(p(side,top-.017,.837),p(side,top+.065,.837),p(side,top+.065,-.71),p(side,top-.017,-.71),cap,f.u.clone().multiplyScalar(s));
      k.quad(p(side,top-.02,-.71),p(c,top-.02,-.71),p(c,py+.065,-.71),p(side,top+.065,-.71),base,f.n.clone().negate());
    }
  }
  // Civic number at the east jamb of the entrance.
  const strokes=[[[0,4],[1,5],[3,5],[3,3],[0,0],[3,0]],[[2,0],[2,5],[0,2],[3,2]],[[0,5],[3,5],[2,3],[3,2],[3,0],[0,0]]];
  strokes.forEach((path,i)=>path.slice(1).forEach(([x,y],j)=>{
    const [u,v]=path[j],left=pitch*3-.224+i*.16;
    line(left+x*.035,2.828+y*.044,left+u*.035,2.828+v*.044,.029,.884,iron);
  }));
  // Paired wall fittings and adjacent gas service, independent of the city rack.
  const red='paint:#c64432';
  panel(pitch-.223,1.583,.446,.195,.865,red);
  for(const h of [1.631,1.705])panel(pitch-.145,h,.29,.018,.879,white);
  for(const [x,y] of [[pitch-.094,1.038],[pitch+.123,.772]]){
    oval(x,y,.25,.24,.89,red);
    box(x-.059,y-.061,.118,.122,.86,1.019,red);
    oval(x,y,.124,.124,1.041,x>pitch?iron:red);
  }
  for(const x of [.13,1.01])box(x,.02,.058,1.18,.983,1.041,lead);
  box(.283,.034,.059,.652,.965,1.02,lead);
  box(.27,.623,.71,.059,.968,1.027,lead);
  oval(.528,.847,.379,.375,1.067,lead);
  oval(.528,.856,.294,.274,1.082,'paint:#899693');
}

function sides(k:Kit){
  // World 748 reaches east of the setback City volume. Return through
  // that difference at the last visible paired stack rather than continue
  // the pattern the length of the private lot.
  const f=k.edge(498.389,1454.964,498.64,1469.85,[1,0]);
  const {panel,box,line}=tools(k,f);
  box(.51,-.02,f.len-.51,20.78,-2.05,-.285,deep);
  const lights=[4.03,5.39,7.78,9.14,11.67,13.03];
  box(.015,-.025,.515,20.798,-.299,.018,clay);
  let start=.507;
  for(const x of [...lights,f.len]){
    box(start,-.033,x-start,20.754,-.34,.006,clay);
    if(x===f.len)break;
    let bottom=0;
    for(const [y,h] of [[.19,1.19],[2.04,2.29],[6.42,2.31],[9.7,2.19],[13,2.15],[16.31,2.26]]){
      box(x+.003,bottom,.804,y-bottom-.032,-.35,.009,clay);
      panel(x,y,.81,h,-.235,windowPane);
      box(x-.021,y-.077,.852,.081,-.267,.094,cap);
      box(x+.02,y+h*.7,.77,.054,-.245,-.17,iron);
      bottom=y+h;
    }
    box(x+.002,bottom,.806,20.72-bottom,-.36,.011,clay);
    start=x+.81;
  }
  box(.004,5.18,f.len-.023,.064,-.105,.111,iron);
  for(const x of [3.35,10.95])box(x,.105,.057,5.08,-.01,.095,lead);
  box(.338,4.91,.416,.47,-.035,.342,cap);
  // Small painted field at the lane mouth. Abstract colour blocks only.
  for(let i=0;i<7;i++){
    const x=.19+i*.398;
    line(x,.39,x+.18,2.07,.39,.036,'paint:#366864');
    line(x,.58,x+.227,1.93,.282,.056,i%2?'paint:#c5524a':'paint:#a64255');
    line(x,1.04,x+.325,1.55,.062,.076,iron);
    line(x,3.27,x+.23,4.27,.327,.046,iron);
  }
  const west=k.edge(485.5,1455.17,485.535,1457.17,[-1,0]);
  k.boxF(west,0,.005,2,1.945,-.552,.011,base);
  k.boxF(west,.008,1.95,1.992,5.69,-.55,.014,cap);
  k.boxF(west,.015,7.64,1.985,13.112,-.548,.009,deep);
}
// September 2023 and April 2026 show one young tree west of centre.
// Keep its small pit behind the 872 walk strip, clear of the entry apron.
function sapling(k:Kit) {
  const x=490.68,z=1452.83,bark='paint:#55493a';
  k.box({cx:x,cz:z,w:.79,d:.74},.04,.145,bark);
  k.ngon(x,z,.055,.083,2.87,bark,7,bark);
  const p=(a:number,y:number,r:number)=>new Vector3(x+r*Math.cos(a),y,z+r*Math.sin(a));
  for(let i=0;i<7;i++){
    const a=i*2.4,h=2.18+i*.31,dist=.60-i*.057;
    const tip=p(a,h+1.13,dist);
    for(let j=0;j<4;j++){
      const q=(idx:number,high:boolean)=>p(idx*Math.PI/2,high?h+1.13:h,high ? .013:.034)
        .add(high?new Vector3(tip.x-x,0,tip.z-z):new Vector3());
      k.quad(q(j,false),q(j+1,false),q(j+1,true),q(j,true),bark);
    }
    const foliage=['paint:#425533','paint:#556738','paint:#657844'][i%3];
    const ring=(j:number,upper:boolean)=>p(j*Math.PI/3+a,h+(upper?1.28:.67),upper ? .353:.426)
      .add(new Vector3(tip.x-x,0,tip.z-z));
    for(let j=0;j<6;j++){
      const normal=new Vector3(Math.cos(a+(j+.5)*Math.PI/3),0,Math.sin(a+(j+.5)*Math.PI/3));
      k.face([ring(j,false),ring(j+1,false),p(a,h+.32,dist)],foliage,down);
      k.quad(ring(j,false),ring(j+1,false),ring(j+1,true),ring(j,true),foliage,normal);
      k.face([ring(j,true),ring(j+1,true),p(a,h+1.86,dist)],foliage,up);
    }
  }
}
const model:BuildingModel={
  name:'College east neighbour of CampusOne',overlay:true,
  facades:[
    {label:'College arches and loft',a:[486,1456],b:[498.4,1455.8],photos:7},
    {label:'Library lane',a:[498.4,1455.8],b:[499.1,1497.2],photos:3},
    {label:'Service cheek',a:[486,1456],b:[486.6,1497.3],photos:2},
  ],
  views:[
    {"label":"West threshold","cam":[480.3904035104881,2.5,1442.8954803712886],"look":[483.57,0.22,1455.17],"fov":72,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref0.jpg"},
    {"label":"East April","cam":[500.5919285220276,2.5,1443.1986988015822],"look":[491.76,0.63,1455.03],"fov":84,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref1.jpg"},
    {"label":"East September","cam":[504.3009373026243,2.5,1443.7664308836165],"look":[492.4,0.46,1455.03],"fov":76,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref2.jpg"},
    {"label":"City page 43","cam":[493.4,1.65,1425.3],"look":[491.8,10.1,1455.1],"fov":29.2,"imageSize":[675,1100],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref3.jpg"},
    {"label":"West high","cam":[480.3904035104881,2.5,1442.8954803712886],"look":[491.92,13.44,1455.2],"fov":74,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref5.jpg"},
    {"label":"East high","cam":[500.5919285220276,2.5,1443.1986988015822],"look":[494.18,10.66,1455.1],"fov":76,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref6.jpg"},
    {"label":"Lane utilities","cam":[499.65,2.5,1447.14],"look":[498.73,2,1455.1],"fov":49,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref7.jpg"},
    {"label":"Door jamb","cam":[480.3904035104881,2.5,1442.8954803712886],"look":[485.19,2.95,1455.1],"fov":20,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref8.jpg"},
    {"label":"Arches","cam":[500.5919285220276,2.5,1443.1986988015822],"look":[493.04,3.76,1455.1],"fov":18,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref9.jpg"},
    {"label":"Attic","cam":[480.3904035104881,2.5,1442.8954803712886],"look":[490.35,19.03,1455.2],"fov":36,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref10.jpg"},
    {"label":"Shield","cam":[500.5919285220276,2.5,1443.1986988015822],"look":[495.96,5.27,1455.07],"fov":12,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref12.jpg"},
    {"label":"Side lights","cam":[499.82,2.5,1448.19],"look":[498.48,6.29,1455.42],"fov":56,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref13.jpg"},
    {"label":"Grilles","cam":[500.5919285220276,2.5,1443.1986988015822],"look":[496.94,1.38,1455.07],"fov":23,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-east-neighbour-of-campusone/builder-review/ref14.jpg"},
    {"label":"Close 0","cam":[476,1.18,1447],"look":[489,4,1456],"fov":86,"imageSize":[740,490]},
    {"label":"Close 1","cam":[506,1.18,1447],"look":[494,4,1455],"fov":86,"imageSize":[740,490]},
    {"label":"Close 2","cam":[485,1.62,1452],"look":[487,2.8,1455],"fov":86,"imageSize":[740,490]},
    {"label":"Close 3","cam":[488,1.62,1453],"look":[488,4.2,1455],"fov":86,"imageSize":[740,490]},
    {"label":"Close 4","cam":[490,1.62,1453],"look":[492,1,1455],"fov":86,"imageSize":[740,490]},
    {"label":"Close 5","cam":[495,1.62,1453],"look":[494,4.68,1455],"fov":86,"imageSize":[740,490]},
    {"label":"Close 6","cam":[499.31,1.55,1453.96],"look":[498.2,2.05,1455.01],"fov":86,"imageSize":[740,490]},
    {"label":"Close 7","cam":[499.12,1.62,1456],"look":[498,4,1461],"fov":86,"imageSize":[740,490]},
    {"label":"Close 8","cam":[499.17,1.62,1462],"look":[498,2,1456],"fov":86,"imageSize":[740,490]},
    {"label":"Close 9","cam":[494,1.62,1453],"look":[495,8,1455],"fov":86,"imageSize":[740,490]},
    {"label":"Close 10","cam":[486.2,1.62,1453],"look":[486,6,1455],"fov":86,"imageSize":[740,490]},
    {"label":"Close 11","cam":[493,1.62,1444],"look":[492,11,1455],"fov":86,"imageSize":[740,490]},
  ],
  build(k){
    front(k,k.edge(498.4,1455.8,485.51,1456,[0,-1]));
    sides(k);sapling(k);
  },
};
export default model;
