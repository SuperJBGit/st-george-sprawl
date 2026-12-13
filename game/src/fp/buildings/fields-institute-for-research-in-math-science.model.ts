import {Vector3} from 'three';
import {facadeInscription} from '../kit/facadeInscription';
import type {BuildingModel} from '../kit/models';
import type {Frame,Kit,V2} from '../kit/kit';
import {entryWest,entryEast,doorZ,stairTop,stairDX,stairDZ,stairRun,landingY} from '../fieldsEntry';

const brick='brick:#b9775f',stone='libraryStone:#cec6af,#aba18c',concrete='concrete:#beb9ad';
const roof='paint:#747674',sill='concrete:#d2c8b9',frame='metal:#45494a',dark='paint:#33383a',glass='glass:#36434b';
const warm='paint:#d8d1c5',trim='paint:#47484a',down=new Vector3(0,-1,0);
function solid(k:Kit,cx:number,cz:number,w:number,d:number,a:number,b:number,m:string,top=m){
  const box={cx,cz,w,d}; k.box(box,a,b,m,top); k.face(k.corners(box,a),m,down);
}
const up=new Vector3(0,1,0),base=4.60,eave=16.71;
// Rectified Amos east elevation, archived with the measured plan.
const measured={first:2.317,pitch:2.951,width:1.544,height:2.454,middle:9.109,upper:12.749};
type Hole={u:number;y:number;w:number;h:number;d:number;bars?:number};
function rect(k:Kit,f:Frame,u:number,y:number,w:number,h:number,d=0){
  return [[u,y],[u+w,y],[u+w,y+h],[u,y+h]].map(([x,v])=>k.at(f,x,v,d));
}
function plane(k:Kit,f:Frame,u:number,y:number,w:number,h:number,mat:string,d=0){
  k.face(rect(k,f,u,y,w,h,d),mat,f.n);
}
function openings(k:Kit,f:Frame,lo:number,hi:number,holes:Hole[],mat:string){
  k.face(rect(k,f,0,lo,f.len,hi-lo),mat,f.n,holes.map(o=>rect(k,f,o.u,o.y,o.w,o.h)));
  for(const {u,y,w,h,d,bars=1} of holes){
    const front=rect(k,f,u,y,w,h),back=rect(k,f,u,y,w,h,-d);
    for(let j=0;j<4;j++)k.quad(front[j],front[(j+1)%4],back[(j+1)%4],back[j],j===0?sill:mat,front[(j+2)%4].clone().sub(front[j]));
    k.face(back,y<4?'glass:#27322e':glass,f.n);
    if(y<4 && w>1.2){
      k.boxF(f,u+.012,y+h-.39,w-.024,.37,-d+.11,-d+.148,trim);
      k.boxF(f,u+.009,y+h-.435,w-.018,.044,-d+.117,-d+.161,frame);
    }
    if(y>4){
      // The unpainted masonry returns stay in shadow above the dark metal inset.
      k.boxF(f,u+.008,y+h-.107,w-.016,.106,-d+.118,-.031,trim);
      for(const a of [u+.002,u+w-.071]) k.boxF(f,a,y+.074,.069,h-.20,-d+.108,-d+.129,trim);
    }
    for(const at of [u+.031,u+w-.031])k.boxF(f,at-.025,y+.01,.050,h-.02,-d+.008,-d+.065,frame);
    for(const pos of [y+.032,y+h-.032,...(bars?[y+.30*h]:[])])
      k.boxF(f,u+.008,pos-.03,w-.016,.06,-d+.071,-d+.099,frame);
    k.boxF(f,u+.006,y-.069,w-.012,.068,-d+.106,.091,sill);
  }
}
function office(k:Kit,f:Frame,kind:'east'|'west'|'south'){
  const pts=Array.from({length:7},(_,i)=>kind==='east'?measured.first+i*measured.pitch:
    (kind==='south'?1.97:1.92)+i*(kind==='south'?2.88:2.94));
  const upper:Hole[]=[];
  for(const t of pts){
    for(const y of [measured.middle,measured.upper])upper.push({u:t-measured.width/2,y,w:measured.width,h:measured.height,d:.29});
    upper.push({u:t-.705,y:base+.13,w:1.41,h:3.19,d:.30});
  }
  openings(k,f,base,eave,upper,brick);
  k.boxF(f,.004,base-.104,f.len-.008,.109,.003,.12,sill);
  k.boxF(f,.025,eave-.085,f.len-.05,.09,.009,.068,frame);
  if(kind!=='south'){
    const lower=pts.map(t=>({u:t-.97,y:.34,w:1.94,h:2.97,d:.45,bars:0}));
    openings(k,f,0,base,lower,stone);
  }
}
function glazedTurn(k:Kit,faces:Frame[]){
  for(const f of faces){
    const num=Math.max(1,Math.round(f.len/2.4));
    openings(k,f,0,base,[{u:.30,y:.43,w:f.len-.6,h:2.93,d:.43,bars:0}],stone);
    // Return every edge to the actual glazing. The former back plane stopped short at the two corners.
    const top=eave-.59,lip=-.092;
    const cheek=f===faces[0]?0:f.len-.31;
    // Fold the exposed backs of the end fins over the parapet.
    k.face(rect(k,f,cheek,eave,.31,1.032,-.009),brick,f.n.clone().negate());
    k.boxF(f,cheek,base+.011,.31,eave-base+.965,-.009,.297,brick);
    k.boxF(f,cheek,eave+.977,.31,.057,-.01,.31,frame);
    plane(k,f,0,base,f.len,top-base,'glass:#35525a',lip);
    for(const a of [0,f.len]){
      const p=k.at(f,a,base),q=k.at(f,a,base,lip);
      k.quad(p,q,q.clone().setY(top),p.clone().setY(top),frame,f.u.clone().multiplyScalar(a?-1:1));
    }
    k.boxF(f,.005,base-.112,f.len-.01,.113,-.104,.14,sill);
    k.boxF(f,.012,top,f.len-.024,.12,-.103,.054,frame);
    k.boxF(f,cheek===0?.31:f.len-.406,base+.031,.096,eave-base-.26,-.087,.131,frame);
    k.quad(k.at(f,0,top+.121,-.095),k.at(f,f.len,top+.121,-.095),k.at(f,f.len,eave),k.at(f,0,eave),trim,f.n);

    for(let i=0;i<=num;i++){
      const u=.035+(f.len-.07)*i/num;
      k.boxF(f,u-.051,base+.025,.102,eave-base-.563,-.09,.065,frame);
    }
    for(const y of [base+.06,5.96,7.91,8.89,10.23,11.89,12.63,14.16,15.36])
      k.boxF(f,.009,y,f.len-.018,.071,-.077,.025,frame);
  }
}
function cutFront(k:Kit,f:Frame){
  const first=f.o.x;
  const west=entryWest-first,east=entryEast-first;
  const wall=(a:number,b:number,windows:Hole[])=>{
    const p=k.at(f,a,0),q=k.at(f,b,0),ff=k.edge(p.x,p.z,q.x,q.z,[0,1]);
    openings(k,ff,0,base,windows,stone);
  };
  wall(0,west,[]);
  const width=f.len-east,lower:Hole[]=[];
  for(let u=.72;u+1.94<width;u+=2.88)lower.push({u,y:.50,w:1.94,h:2.87,d:.48,bars:0});
  wall(east,f.len,lower);
  plane(k,f,west,3.70,east-west,base-3.70,stone);
  const back=k.edge(entryWest,doorZ,entryEast,doorZ,[0,1]);
  plane(k,back,0,.026,back.len,3.674,'paint:#283532');
  k.boxF(back,.025,.064,back.len-.05,.059,.005,.24,frame);
  k.boxF(back,2.15,.12,.74,3.553,.033,.297,stone);
  for(const x of [.773,1.624,3.337,4.177]){
    k.boxF(back,x-.345,.217,.689,2.233,.021,.07,'glass:#303b37');
    k.boxF(back,x-.34,1.056,.68,.048,.126,.168,frame);
    k.boxF(back,x-.34,.195,.68,.216,.127,.158,'metal:#797e78');
  }
  k.boxF(back,.01,3.218,back.len-.02,.393,.093,.17,trim);
  for(const x of [entryWest-.32,entryEast+.32])k.boxF(f,x-first-.071,1.006,.142,.241,.003,.093,frame);

  for(const t of [.025,.37,1.173,2.04,2.929,3.726,4.58,4.95])k.boxF(back,t,.129,.067,3.54,.078,.123,trim);
  for(const y of [.18,2.48,3.61])k.boxF(back,.01,y,back.len-.02,.085,.099,.123,frame);
  for(const t of [1.083,1.264,3.633,3.827])k.boxF(back,t,.91,.034,.42,.131,.232,'metal:#a8aaa2');
  for(const [x,n,u] of [[entryWest,1,west],[entryEast,-1,east]]){
    const p=k.at(f,u,0),j=k.edge(x,doorZ,p.x,p.z,[n,0]);plane(k,j,0,0,j.len,3.70,stone);
  }
  k.quad(k.at(f,west,3.70),k.at(f,east,3.70),k.at(back,back.len,3.70),k.at(back,0,3.70),dark,new Vector3(0,-1,0));
  const canopy={cx:600.13,cz:1413.45,w:7.69,d:4.72};
  k.box(canopy,4.570,4.749,frame,roof);
  k.face(k.corners(canopy,4.570),'paint:#cf9861',down);
  // Both raking views expose joist bottoms, a steel rim and a tapered-looking shadow at the wall.
  solid(k,600.13,1415.811,7.73,.076,4.535,4.760,'metal:#51524c');
  for(const x of [596.31,603.95])solid(k,x,1413.446,.083,4.642,4.501,4.760,frame);
  for(let i=0;i<8;i++){
    const x=596.60+1.01*i;
    solid(k,x,1413.43,.105,4.672,4.300,4.569,trim);
    solid(k,x,1413.43,.159,4.665,4.262,4.299,dark);
  }
  solid(k,600.06,1414.94,7.31,.24,4.040,4.261,dark);
  solid(k,600.05,1414.94,.17,.256,2.515,2.617,frame);
  for(const x of [599.85,600.25]){
    k.box({cx:x,cz:1414.94,w:.22,d:.31},.042,4.040,dark,dark);
    k.box({cx:x,cz:1414.94,w:.254,d:.335},.063,.364,trim,trim);
    solid(k,x,1414.94,.353,.395,3.941,4.034,trim);
  }
}
function tower(k:Kit,f:Frame,vent:boolean,lowVent:boolean){
  const h=18.63;
  const holes:Hole[]=vent?[{u:f.len*.35,y:15.35,w:f.len*.53,h:2.00,d:.11,bars:0}]:[];
  if(lowVent)holes.push({u:.27,y:.38,w:1.05,h:.77,d:.16,bars:0});
  openings(k,f,0,h,holes,warm);
  for(const o of holes){
    const n=Math.round(o.h/.11);
    for(let i=0;i<n;i++)k.boxF(f,o.u+.015,o.y+(i+.34)*o.h/n,o.w-.03,.052,-o.d+.025,-.014,dark);
  }
  for(const y of [2.79,6.71,10.57,14.38,16.805])plane(k,f,.008,y,f.len-.016,.048,'paint:#776f6b',.009);
  plane(k,f,f.len*.52,0,.026,vent?15.35:h,roof,.012);
  if(lowVent)k.boxF(f,1.57,1.04,.166,.178,.001,.153,trim);
  k.boxF(f,.004,h-.094,f.len-.008,.091,.003,.04,sill);
}
function rearScreen(k:Kit,f:Frame){
  const head=14.85,band=9.88;
  const alum='paint:#94a09b';
  // v5 shows a projecting window bank and a darker, finer door grille below.
  plane(k,f,0,0,f.len,landingY,concrete);
  plane(k,f,0,landingY,f.len,5.77-landingY,'glass:#34423d',-.18);
  for(const a of [0,f.len]){
    const side=f.u.clone().multiplyScalar(a?-1:1);
    for(const [low,high,depth] of [[landingY,5.77,-.18],[5.77,head,.20]]){
      k.quad(k.at(f,a,low),k.at(f,a,low,depth),k.at(f,a,high,depth),k.at(f,a,high),alum,side);
    }
  }
  for(let i=0;i<=8;i++)k.boxF(f,.018+(f.len-.113)*i/8,landingY,.077,4.411,-.17,-.041,alum);
  for(const y of [1.48,2.35,3.82,4.32,5.53])k.boxF(f,.012,y,f.len-.024,.081,-.157,-.018,alum);
  k.boxF(f,0,5.77,f.len,.153,-.183,.273,frame);
  plane(k,f,0,5.923,f.len,head-5.923,'glass:#526965',.20);
  for(let i=0;i<=4;i++)k.boxF(f,.015+(f.len-.137)*i/4,5.926,.107,head-5.94,.205,.362,alum);
  for(let i=0;i<4;i++)k.boxF(f,(i+.5)*f.len/4-.034,5.94,.068,3.88,.207,.288,alum);
  for(const y of [5.98,6.83,7.66,8.55,9.24,band])k.boxF(f,.011,y,f.len-.022,.086,.21,.315,alum);
  for(let i=0;i<34;i++)k.boxF(f,.006,band+.12+i*.142,f.len-.012,.089,.214,.283,'paint:#575f5a');
  k.boxF(f,.002,head-.139,f.len-.004,.134,-.043,.376,alum);
  // Top edge behind the louvres, limited to the exposed silhouette in v5.
  solid(k,607.15,1387.98,2.084,1.114,15.026,18.04,'paint:#b9b8af',roof);
  solid(k,608.734,1387.91,1.071,.153,17.31,17.45,alum);
  solid(k,609.181,1387.91,.133,.149,15.029,17.309,alum);
  k.boxF(f,.024,head,f.len-.048,.18,-.21,.06,concrete);
  for(let i=0;i<=4;i++)k.boxF(f,.03+(f.len-.12)*i/4,head+.19,.038,.74,-.01,.037,frame);
  k.boxF(f,.022,head+.93,f.len-.044,.043,-.015,.046,frame);
}
function rearLanding(k:Kit){
  k.box({cx:607.48,cz:1384.12,w:12.04,d:4.32},landingY-.193,landingY,concrete,stone);
  k.face(k.corners({cx:607.48,cz:1384.12,w:12.04,d:4.32},landingY-.193),trim,down);
  k.box({cx:607.48,cz:1384.33,w:11.95,d:4.21},0,landingY-.193,'paint:#88857c');
  for(const x of [605.75,607.92,610.18])solid(k,x,1382.174,.184,.166,.788,.971,trim);
  // Last tread meets the independent pad visible in the Amos court photograph.
  k.box({cx:599.05,cz:1379.75,w:3.33,d:2.09},.005,.056,stone,sill);
  const rail=(a:V2,b:V2,y0:number,y1:number)=>{
    const f=k.edge(...a,...b);
    for(const h of [.42,.70,1.04]){
      const p=k.at(f,0,y0+h),q=k.at(f,f.len,y1+h);
      const dy=new Vector3(0,.065,0),across=f.n.clone().multiplyScalar(.055),b=p.clone().add(across),c=q.clone().add(across);
      k.quad(p,q,q.clone().add(dy),p.clone().add(dy),frame,f.n.clone().negate());
      k.quad(b,c,c.clone().add(dy),b.clone().add(dy),frame,f.n);
      k.quad(p,q,c,b,trim,down); k.quad(p.add(dy),q.add(dy),c.add(dy),b.add(dy),frame,up);
    }
    const n=Math.ceil(f.len/1.36);
    for(let i=0;i<n;i++)k.boxF(f,.015+(f.len-.06)*i/n,y0+(y1-y0)*i/n,.045,1.05,.005,.05,frame);
  };
  rail([603.30,1381.96],[613.5,1381.96],landingY,landingY);
  rail([613.49,1381.99],[613.49,1383.19],landingY,landingY);
  const at=(t:number,s:number):V2=>[stairTop[0]+t*stairDX-s*stairDZ,stairTop[1]+t*stairDZ+s*stairDX];
  for(let i=0;i<8;i++){
    const start=i*stairRun/8,end=(i+1)*stairRun/8;
    k.prism([at(start,-.95),at(end,-.95),at(end,.95),at(start,.95)],.015,landingY*(1-i/8)-.006,concrete,stone);
  }
  for(const side of [-.96,.96])rail(at(0,side),at(stairRun,side),landingY,.06);
}
// Three hollow equilateral bands in cyclic planes. Exact orientation and bed position estimated
// from SimonP and the Fields 1997 dedication views. Each passes through the next opening.
function intuition(k:Kit,x:number,z:number){
  k.box({cx:x,cz:z,w:1.56,d:1.54},.023,.191,stone,sill);
  const metal='paint:#aeb5b3',edge='metal:#707a7a';
  for(let i=0;i<3;i++){
    function band(scale:number,t:number){
      return [[0,1],[.8660254,-.5],[-.8660254,-.5]].map(([a,b])=>{
        const p=[t,.805*a*scale,.805*(b*scale-1/6)];
        // Three outer corners rest on the plinth in this orientation.
        const a0=p[i],a1=p[(i+1)%3],a2=p[(i+2)%3];
        return new Vector3(.711992*a0+.669131*a1+.212913*a2,-.286502*a0+.958080*a2,
          .641080*a0-.743145*a1+.191707*a2).applyAxisAngle(up,-.205).add(new Vector3(x,.707,z));
      });
    }
    const a=band(1,-.009),b=band(1,.009),c=band(.683,-.009),d=band(.683,.009);
    const n=b[0].clone().sub(a[0]).normalize();
    k.face(a,'paint:#636f76',n.clone().negate(),[c]); k.face(b,metal,n,[d]);
    for(let j=0;j<3;j++){
      const t=(j+1)%3,hint=a[j].clone().sub(a[(j+2)%3]);
      k.quad(a[j],a[t],b[t],b[j],edge,hint); k.quad(c[j],c[t],d[t],d[j],edge,hint.negate());
    }
  }
}
function garden(k:Kit){
  const leaf='paint:#526535',bud='paint:#627449',grass='paint:#72824c';
  const poly=(x:number,z:number,w:number,d:number):V2[]=>Array.from({length:7},(_,i)=>[x+w*Math.cos(i*2*Math.PI/7),z+d*Math.sin(i*2*Math.PI/7)]);
  const bush=(x:number,z:number,w:number,d:number,h:number)=>{
    k.prism(poly(x,z,w,d),.04,h*.706,leaf,leaf);
    k.prism(poly(x,z,w*.789,d*.789),h*.70,h,bud,bud);
  };
  const tree=(x:number,z:number,r:number,h:number)=>{
    k.prism(poly(x,z,.124,.129),.019,h*.65,'paint:#634f41');
    const levels=[[.39,.39],[.523,.813],[.714,1],[.857,.733],[1,.24]];
    for(let i=0;i<5;i++){
      const t=i*2.31,c=Math.cos(t),s=Math.sin(t),top=h*(.564+.052*(i%3));
      const a=poly(x,z,.069,.069),b=poly(x+r*.74*c,z+r*.74*s,.039,.039);
      for(let j=0;j<7;j++){
        const at=(p:V2,y:number)=>new Vector3(p[0],y,p[1]),n=(j+1)%7;
        k.quad(at(a[j],h*.343),at(a[n],h*.343),at(b[n],top),at(b[j],top),'paint:#634f41',at(a[j],h*.343).sub(new Vector3(x,h*.343,z)));
      }
      k.prism(poly(x+r*.683*c,z+r*.683*s,r*.425,r*.477),top-h*.103,top+h*.103,i%2?bud:leaf,leaf);
    }
    const rings=levels.map(([y,m],i)=>poly(x+(i%2)*.17,z-.10*i,m*r,m*r*.94).map(([a,b])=>new Vector3(a,y*h,b)));
    k.face(rings[0],leaf,down);
    for(let i=1;i<rings.length;i++)for(let j=0;j<7;j++){
      const n=(j+1)%7;
      k.quad(rings[i-1][j],rings[i-1][n],rings[i][n],rings[i][j],i>2?bud:leaf,rings[i][j].clone().sub(new Vector3(x,h*.62,z)));
    }
    k.face(rings[4],bud,up);
  };
  // v6-v7 north end of the west passage, away from the public pavers.
  k.prism([[591.98,1387.26],[593.44,1387.26],[593.26,1408.31],[591.82,1408.31]],.007,.057,grass,grass);
  const curb=k.edge(591.94,1387.23,591.78,1408.33,[-1,0]);
  k.boxF(curb,0,.013,curb.len,.121,-.041,.087,sill);
  for(const y of [.53,1.01])k.boxF(curb,10.28,y,2.39,.04,-.033,.026,trim);
  for(const u of [10.29,11.478,12.61])k.boxF(curb,u,.117,.046,.96,-.026,.037,frame);
  for(const [x,z] of [[593.12,1396.68],[593.21,1387.62],[592.86,1404.92]])bush(x,z,.234,.39,.563);
  // Short guards at the ends of the planted strips, kept off the shared stair approach.
  function fence(x:number,z:number,x1:number,z1:number){
    const f=k.edge(x,z,x1,z1);
    for(const h of [.183,.881,1.034])k.boxF(f,0,h,f.len,.036,-.018,.02,trim);
    const n=Math.ceil(f.len/.206);
    for(let i=0;i<=n;i++)k.boxF(f,i*(f.len-.025)/n,.029,.025,1.023,-.016,.016,frame);
  }
  fence(592.22,1382.03,595.15,1382.03);
  fence(601.59,1380.02,613.63,1380.02);
  fence(621.93,1387.62,621.90,1391.94);
  for(let i=0;i<5;i++)bush(592.56+i*.5,1381.60,.36,.37,.46+.086*(i%3));
  for(let i=0;i<12;i++)bush(603.29+i*.854,1380.67,.539,.369,.37+.123*(i%3));
  tree(616.29,1376.36,1.693,7.52);
  // The 2011 south garden. Keep the mapped 3154 at the outer west path and rack 92.
  k.box({cx:595.87,cz:1418.75,w:3.845,d:10.18},.006,.098,'paint:#76614b','paint:#665a42');
  for(let i=0;i<8;i++)bush(594.54+i*.051,1414.46+i*1.184,.81,.85,.62+.12*(i%3));
  for(const z of [1414.04,1415.1,1416.22,1417.33,1420.48,1421.67,1422.79])bush(596.96,z,.807,.725,.69+.065*(Math.floor(z)%3));
  tree(595.27,1415.78,1.824,8.99);
  intuition(k,596.84,1418.87);
  for(let i=0;i<4;i++)bush(603.96+i*1.119,1413.61+.26*(i%2),.702,.656,.62+.142*(i%2));
  // Irregular stone left clear of path 1294 at its bend in the entrance photograph.
  k.prism([[602.62,1415.40],[603.13,1415.23],[603.63,1415.51],[603.43,1415.99],[602.79,1415.93]],.016,.268,'paint:#796959','paint:#917a70');
  for(const [x,z] of [[612.83,1414.73],[613.8,1414.13],[616.41,1413.6]])bush(x,z,.664,.573,.807);
  tree(611.51,1422.44,4.43,11.74);
  for(const x of [603.8,604.38,605.03]){
    k.prism(poly(x,1414.08,.046,.045),.037,2.301,'paint:#634f41');
    k.prism(poly(x,1414.08,.464,.39),1.018,2.67,leaf,bud);
    k.prism(poly(x,1414.08,.328,.362),2.669,2.912,bud,bud);
  }
  k.box({cx:611.126,cz:1423.54,w:15.27,d:9.827},.005,.044,grass,grass);
  k.box({cx:611.083,cz:1414.055,w:15.42,d:3.463},.009,.031,grass,grass);
  for(let j=0;j<5;j++){
    const x=615.169+.375*j,top=[3.3,4.92,5.20,4.81,2.71][j];
    k.prism(poly(x,1412.244+j*.013,.086,.098),.164,top-.24,leaf,bud);
    for(let l=0;l<4;l++){
      const y=(.297+.179*l)*top;
      k.prism(poly(x+.033*(j%2),1412.33+j*.025,.161,.153),y-.136,y+.297,l%2?bud:leaf,leaf);
    }
  }

  const sign=k.edge(610.41,1425.04,612.51,1425.25,[0,1]);
  for(const u of [0,sign.len-.072])k.boxF(sign,u,.016,.072,2.334,-.064,.066,trim);
  k.boxF(sign,.064,.342,sign.len-.128,1.901,-.046,.051,trim);
  k.boxF(sign,.084,.369,sign.len-.168,1.853,.052,.066,'paint:#dad8cc');
  for(const y of [.679,1.94])k.boxF(sign,.083,y,sign.len-.166,.031,.067,.083,trim);
  facadeInscription(k,sign,'TORONTO',sign.len/2,2.027,.106,.076,trim,.112,.014);
  facadeInscription(k,sign,'FIELDS INSTITUTE',sign.len/2,1.239,.102,.076,trim,.095,.013);
  facadeInscription(k,sign,'COLLEGE STREET',sign.len/2,.479,.076,.076,trim,.071,.01);
}

function building(k:Kit,parts:Parameters<BuildingModel['build']>[1]['parts']){
  const shell=parts.find(p=>p.h===16.71),core=parts.find(p=>p.h===18.58);
  if(!shell||!core)throw Error('Fields City parts missing');
  const r=outline(shell.r[0]),southWest:V2=[596.61,1412.11],southEast:V2=[618.05,1411.93];
  const corners:V2[]=[[621.04,1411.69],[593.53,1411.86]];
  const roofFace=(p:V2[],y:number)=>k.face(p.map(([x,z])=>new Vector3(x,y,z)),roof,up);
  const front=k.edge(...southWest,...southEast,[0,1]);
  office(k,front,'south');cutFront(k,front);
  office(k,k.edge(...r[16],...r[17],[1,0]),'east');
  office(k,k.edge(...r[0],...r[1],[-1,0]),'west');
  for(const [a,b,c] of [[r[17],corners[0],southEast],[southWest,corners[1],r[0]]]){
    glazedTurn(k,[k.edge(...a,...b),k.edge(...b,...c)]);
  }
  for(let i=1;i<16;i++){
    const f=k.edge(...r[i],...r[i+1]);
    if((i>=2&&i<=4)||(i>=10&&i<=12)){tower(k,f,i===12||i===10,[2,12].includes(i));continue;}
    if(i===7){rearScreen(k,f);continue;}
    const h=i>=5&&i<=9?15.01:eave;
    if(i===1 || i===14 || i===15){
      plane(k,f,0,0,f.len,base,stone);
      plane(k,f,0,base,f.len,h-base,brick);
      k.boxF(f,.004,base-.104,f.len-.008,.109,.003,.12,sill);
      continue;
    }
    plane(k,f,0,0,f.len,h,warm);
    for(const y of [2.79,6.71,10.57,14.38])plane(k,f,.006,y,f.len-.012,.04,'paint:#847f78',.011);
  }
  const nw=[r[2],r[3],r[4],r[5]],ne=[r[10],r[11],r[12],r[13]];
  for(const tower of [nw,ne]){
    roofFace(tower,18.63);
    const f=k.edge(...tower[3],...tower[0],[0,1]);
    plane(k,f,0,eave,f.len,18.63-eave,concrete);
  }
  const rear:V2[]=[r[5],...r.slice(6,11),[r[10][0],1390.11],[r[5][0],1390.01]];
  roofFace(rear,15.025);
  const upperRim:V2[]=[r[5],[r[5][0],1390.01],[r[10][0],1390.11],r[10]];
  for(let i=0;i<upperRim.length-1;i++){
    const f=k.edge(...upperRim[i],...upperRim[i+1]);plane(k,f,0,15.025,f.len,eave-15.025,concrete);
  }
  roofFace([r[0],r[1],r[2],...upperRim,r[13],r[14],r[15],r[16],r[17],corners[0],southEast,southWest,corners[1]],eave);
  k.prism(outline(core.r[0]),eave+.009,core.h,'paint:#99988f',roof);
  rearLanding(k);
  garden(k);
  // The public walk terminates at the recessed double doors. College photos show
  // slab joints, a low bed edge and the canopy shadow across this approach.
  k.box({cx:600.02,cz:1419.44,w:4.09,d:17.76},.015,.061,'concrete:#b7b3a4','concrete:#c5c3b4');
  for(let i=0;i<9;i++)k.box({cx:600.02,cz:1411.56+i*1.91,w:4.07,d:.020},.062,.07,dark,dark);
  k.box({cx:597.93,cz:1418.50,w:.22,d:9.94},.02,.38,stone,sill);
  k.box({cx:597.93,cz:1425.25,w:.22,d:3.52},.02,.23,stone,sill);
  for(let i=0;i<9;i++)k.box({cx:597.924,cz:1414.078+i*1.098,w:.263,d:1.084},.381,.435,stone,sill);
}
function outline(flat:number[]):V2[]{return Array.from({length:flat.length/2},(_,i)=>[flat[2*i],flat[2*i+1]]);}

const model:BuildingModel={name:"Fields Institute for Research in Math Science",facades:[
  {"label":"College brick and limestone","a":[596.61,1412.11],"b":[618.05,1411.93],"photos":3},
  {"label":"College entrance and canopy","a":[597.63,1412.1],"b":[602.68,1412.06],"photos":2},
  {"label":"Koffler path brick office bays","a":[621.39,1387.23],"b":[621.21,1409.09],"photos":2},
  {"label":"Northeast tower facing Bahen","a":[613.57,1383.29],"b":[618.92,1383.34],"photos":2},
  {"label":"North recessed glazing and louvres","a":[602.98,1386.22],"b":[611.68,1386.3],"photos":2},
  {"label":"Southwest glazed corner","a":[593.53,1411.86],"b":[596.61,1412.11],"photos":1},
  {"label":"Student Commons passage west office wall","a":[593.45,1393.5],"b":[593.34,1406.65],"photos":2},
  {"label":"Northwest tower passage cheek","a":[595.57,1387.02],"b":[595.6,1383.05],"photos":1},
  {"label":"Northwest tower front above planting","a":[595.6,1383.05],"b":[601.21,1383.11],"photos":1}
],views:[
  {"label":"Amos northeast along the Koffler path","cam":[630.46,3.1,1370.88],"look":[619.87,8.04,1383.79],"fov":61.13,"ref":"https://www.acotoronto.ca/images/buildings/Large/cba71a05.jpg","imageSize":[900,600]},
  {"label":"Ehrenworth College entrance","cam":[600.35,1.68,1425.15],"look":[600.13,6.28,1412.02],"fov":62.1,"ref":"https://exhibits.library.utoronto.ca/files/fullsize/9c34fd1c64637fffe36e9924b7a489e1.jpg","imageSize":[533,800]},
  {"label":"Goldberg southeast canopy and glass turn","cam":[640.76,1.64,1420.22],"look":[618.09,6.02,1412.08],"fov":35.6,"ref":"https://thomaspaynearc.com/wp-content/uploads/Fields-3.jpg","imageSize":[1100,774]},
  {"label":"SimonP January southwest turn","cam":[590.99,1.65,1421.52],"look":[599.91,7.12,1411.82],"fov":58.5,"ref":"https://upload.wikimedia.org/wikipedia/commons/4/43/Fields_Institute.JPG","imageSize":[675,900]},
  {"label":"Amos southeast glazing and brick reveals","cam":[626.5,1.67,1416.83],"look":[620.27,9.44,1411.05],"fov":66,"ref":"https://www.acotoronto.ca/images/buildings/Large/0bb6bddf.jpg","imageSize":[900,600]},
  {"label":"Amos north court towers and landing","cam":[607.36,1.72,1364.97],"look":[607.33,8.63,1384.18],"fov":76.2,"ref":"https://www.acotoronto.ca/images/buildings/Large/dd8b1f6d.jpg","imageSize":[900,600]},
  {"label":"AlbertC west passage looking south","cam":[590.97,1.66,1390.64],"look":[590.97,4.48,1403.35],"fov":62.9,"ref":"https://cdn.skyrisecities.com/forum/attachments/20210731_125613-jpg.339087/","imageSize":[675,900]},
  {"label":"AlbertC northwest tower and west lane","cam":[592.56,1.66,1378.11],"look":[591.61,3.11,1392.78],"fov":65.9,"ref":"https://cdn.skyrisecities.com/forum/attachments/20210731_125637-jpg.339088/","imageSize":[675,900]},
  {"label":"Magister Mathematicae · garden and sign","cam":[601.96,1.51,1431.82],"look":[611.95,4.95,1414.91],"fov":47.3,"imageSize":[1000,750],"ref":"https://upload.wikimedia.org/wikipedia/commons/9/9c/Fields_Institute_-_Entrance.jpg"},
  {"label":"Magister Mathematicae · College opposite","cam":[606.84,1.68,1452.4],"look":[607.55,10.83,1412],"fov":49,"imageSize":[1000,750],"ref":"https://upload.wikimedia.org/wikipedia/commons/a/a6/Fields_Institute.jpg"},
  {"label":"Intuition · Fields garden dedication","cam":[600.05,1.43,1419.58],"look":[596.41,1.18,1418.31],"fov":36.85,"imageSize":[601,710],"ref":"https://www.fields.utoronto.ca/programs/scientific/96-97/coxeter/photos2/helson.JPG"},
  {"label":"College west approach","cam":[587.95,1.14,1424.3],"look":[600.25,3.21,1411.82],"fov":69,"imageSize":[840,550]},
  {"label":"College east approach","cam":[618.63,1.17,1417.33],"look":[602.32,3.39,1411.78],"fov":68,"imageSize":[840,550]},
  {"label":"Canopy underside from southwest","cam":[596.91,0.89,1416.44],"look":[600.15,3.88,1413.71],"fov":82,"imageSize":[840,550]},
  {"label":"Canopy underside from east","cam":[603.53,0.94,1415.83],"look":[599.85,3.84,1413.41],"fov":78,"imageSize":[840,550]},
  {"label":"Recessed door banks","cam":[598.67,1.24,1414.22],"look":[600.12,1.97,1410.59],"fov":69,"imageSize":[840,550]},
  {"label":"Southwest glass underside","cam":[591.45,1.21,1413.9],"look":[594.55,4.9,1410.9],"fov":75,"imageSize":[840,550]},
  {"label":"Southeast lower return","cam":[622.91,1.19,1414.29],"look":[619.76,4.51,1410.02],"fov":78,"imageSize":[840,550]},
  {"label":"East lane from south","cam":[624.61,1.22,1409.54],"look":[621.01,3.29,1399],"fov":74,"imageSize":[840,550]},
  {"label":"Koffler path window feet","cam":[626.01,1.27,1397.01],"look":[621.31,1.84,1397.37],"fov":73,"imageSize":[840,550]},
  {"label":"East upper joint from north","cam":[624.78,1.23,1383.16],"look":[620.72,4.21,1390.39],"fov":79,"imageSize":[840,550]},
  {"label":"Northeast vent and return","cam":[621.66,1.08,1380.36],"look":[618.01,3.19,1386.55],"fov":72,"imageSize":[840,550]},
  {"label":"East end of landing","cam":[614.16,1.06,1379.18],"look":[607.93,3.24,1385.2],"fov":72,"imageSize":[840,550]},
  {"label":"Landing soffit and transoms","cam":[607.22,0.89,1380.58],"look":[607.34,4.32,1386.22],"fov":82,"imageSize":[840,550]},
  {"label":"West stair and landing","cam":[597.72,1.17,1378.73],"look":[605.75,2.44,1384.72],"fov":69,"imageSize":[840,550]},
  {"label":"Northwest corner vent","cam":[592.11,1.21,1380.09],"look":[595.85,2.42,1385.11],"fov":75,"imageSize":[840,550]},
  {"label":"Brick to tower joint","cam":[591.02,1.16,1391.42],"look":[595.61,3.18,1386.73],"fov":74,"imageSize":[840,550]},
  {"label":"West walls from south","cam":[589.39,1.24,1410.91],"look":[593.32,2.92,1398.14],"fov":75,"imageSize":[840,550]},
  {"label":"West window jambs","cam":[590.22,1.18,1399.68],"look":[593.41,1.56,1398.17],"fov":81,"imageSize":[840,550]},
  {"label":"Sculpture and low bed","cam":[598.98,1.31,1420.92],"look":[596.61,1.17,1418.94],"fov":53,"imageSize":[840,550]},
  {"label":"East edge of glazed bank","cam":[611.21,1.57,1382.15],"look":[609.81,6.18,1386.31],"fov":78,"imageSize":[840,550]}
],build(k,{parts}){building(k,parts);}};
export default model;
