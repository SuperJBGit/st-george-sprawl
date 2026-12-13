import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const wall='brick:#b47b66,#a77b69', stone='ashlar:#9d7460', base='rubble:#85776f,#867a71';
const finish='paint:#d7cbb3', sash='paint:#e6dcc8', shadow='paint:#40382e';
const shingles='shingle:#a45c48', tile='slate:#97564b';
const streetNorth:V2=[716.04,492.57], streetSouth:V2=[716.44,505.99];

function plane(f:Frame,amount:number):Frame {
  return {...f,o:f.o.clone().addScaledVector(f.n,amount)};
}
function windowUnit(k:Kit,f:Frame,c:number,baseY:number,width:number,height:number,columns=1,rows=2,depth=.12){
  const x=c-width/2,b=.068;
  laboratoryPane(k,f,x,baseY,width,height,depth,baseY<4);
  for(const dx of [0,width-b])k.boxF(f,x+dx,baseY,b,height,depth+.007,depth+.062,sash);
  for(const y of [baseY,baseY+height-b])k.boxF(f,x+b,y,width-b*2,b,depth+.007,depth+.062,sash);
  for(let i=1;i<columns;i++)k.boxF(f,x+width*i/columns-.024,baseY+b,.048,height-b*2,depth+.01,depth+.065,finish);
  for(let j=1;j<rows;j++)k.boxF(f,x+b,baseY+height*j/rows-.02,width-b*2,.045,depth+.074,depth+.102,sash);
  k.boxF(f,x-.095,baseY-.13,width+.19,.13,depth-.016,depth+.18,finish);
}
function framedTransom(k:Kit,f:Frame,c:number,w:number,y:number){
  windowUnit(k,f,c,y,w,1.28);
  windowUnit(k,f,c,y+1.45,w,.45,2,1);
  k.boxF(f,c-w/2-.08,y+1.94,w+.16,.12,.09,.27,stone);
}
function wallFace(k:Kit,f:Frame,top:number,plinth=1.05){
  k.boxF(f,0,.025,f.len,plinth-.03,-.10,.01,base);
  k.boxF(f,0,plinth,f.len,top-plinth,-.10,.015,wall);
}
function scallops(k:Kit,f:Frame,start:number,end:number,bottom:number,eave:number,peak:number){
  // Overlapping fish-scale shingle courses are visible on both the broad band and cross gable.
  // Show the lower curved edge of each shingle using a five-sided face.
  const width=.235, rise=.145,mid=(start+end)/2;
  for(let row=0,y=bottom;y<peak-.10;y+=rise,row++){
    const half=(end-start)*.5*(y<=eave?1:Math.max(0,(peak-y)/(peak-eave)));
    const a=mid-half+.04,b=mid+half-.04;
    for(let t=start+(row%2)*width/2;t+width<=b;t+=width){
      if(t<a)continue;
      const depth=.034+(row%2)*.008;
      const pts:V2[]=[[t,y+.08],[t+width*.22,y+.017],[t+width*.56,y],[t+width*.86,y+.03],[t+width,y+.08],[t+width,y+.143],[t,y+.143]];
      k.face(pts.map(([x,yy])=>k.at(f,x,yy,depth)),row%3===1?'paint:#ad6450':'paint:#a45c48',f.n);
    }
  }
}
function archedPorch(k:Kit,f:Frame,centre:number){
  const half=1.18,datum=.77,top=4.36,z=1.02;
  const inner=k.outline(centre-half,datum,half*2,3.13,'round');
  const left=0,right=4.29;
  const points=(coords:V2[],d:number)=>coords.map(([x,y])=>k.at(f,x,y,d));
  k.face(points([[left,.03],[left,top],[right,top],[right,.03],[centre+half,.03],...inner.slice(1),inner[0],[centre-half,.03]],z),wall,f.n);
  for(let i=1;i<inner.length;i++){
    const a=inner[i],b=inner[(i+1)%inner.length];
    k.quad(k.at(f,...a,z),k.at(f,...b,z),k.at(f,...b,.10),k.at(f,...a,.10),wall);
  }
  for(const edge of [left,right])k.quad(k.at(f,edge,.03,-.15),k.at(f,edge,.03,z),
    k.at(f,edge,top,z),k.at(f,edge,top,-.15),wall,f.u);
  const spring=datum+3.13-half;
  for(let i=0;i<13;i++){
    const a=i*Math.PI/13+.008,b=(i+1)*Math.PI/13-.008;
    const arc=(v:number,r:number)=>k.at(f,centre+r*Math.cos(v),spring+r*Math.sin(v),z+.12);
    k.quad(arc(a,half),arc(b,half),arc(b,half+.26),arc(a,half+.26),i%3===1?'ashlar:#ae836d':stone,f.n);
  }
  for(const x of [centre-half-.26,centre+half]){
    k.boxF(f,x+.009,datum,.241,spring-datum,.04,z+.11,stone);
    k.boxF(f,x-.095,spring-.14,.45,.20,z+.12,z+.24,stone);
    k.boxF(f,x-.112,spring+.067,.484,.052,z+.13,z+.29,'ashlar:#aa806b');
    for(let j=0;j<3;j++){
      const t=x-.042+j*.142;
      const relief:V2[]=[[t,spring-.063],[t+.048,spring-.101],[t+.102,spring-.046],[t+.069,spring+.031]];
      k.face(points(relief,z+.252),'paint:#b38d78',f.n);
    }
  }
  const key:V2[]=[[centre-.125,3.86],[centre+.125,3.86],[centre+.215,4.245],[centre-.215,4.245]];
  k.face(points(key,z+.215),'paint:#aa816c',f.n);
  for(let i=0;i<key.length;i++){
    const a=key[i],b=key[(i+1)%key.length];
    k.quad(k.at(f,...a,z+.132),k.at(f,...b,z+.132),k.at(f,...b,z+.215),k.at(f,...a,z+.215),stone);
  }
  k.boxF(f,centre-.234,4.25,.468,.064,z+.11,z+.255,stone);
  // Keep the recessed timber lining ahead of the retained City wall, including both jambs.
  const lining=plane(f,.31);
  k.face(points(inner,.644),'paint:#654b3d',f.n);
  for(const t of [centre-half+.008,centre+.78]){
    k.boxF(lining,t,datum+.011,.39,2.30,.338,.398,'ashlar:#956e5b');
    for(let j=1;j<6;j++)k.boxF(lining,t+.007,datum+j*.37,.376,.014,.40,.407,'paint:#785a4b');
  }
  k.boxF(lining,centre-.74,datum+.025,1.48,2.34,.356,.39,'paint:#624934');
  k.boxF(lining,centre-.57,datum+.55,1.14,1.63,.396,.406,'glass:#343c3a');
  k.boxF(lining,centre-.62,datum+.08,1.24,.36,.412,.444,'metal:#c3bda8');
  k.boxF(lining,centre-.66,datum+1.08,.052,.30,.449,.514,'metal:#af9874');
  k.boxF(lining,centre-.73,datum+2.36,1.47,.11,.356,.41,stone);
  for(let i=0;i<4;i++)k.boxF(f,centre-1.27,.026+i*.185,2.54,.183,.12,z+1.52-i*.34,stone);
  for(const t of [centre-1.49,centre+1.29])for(let i=0;i<4;i++)k.boxF(f,t,.035+i*.17,.20,.30,.13,z+1.59-i*.34,stone);
}
function bracket(k:Kit,f:Frame,t:number){
  const profile:V2[]=[[0,3.62],[.13,3.62],[.22,3.71],[.20,3.84],[.32,3.87],[.40,4.01],[.53,4.05],[.65,4.18],[.86,4.24],[.89,4.43],[0,4.43]];
  for(const x of [t-.15,t+.15])k.face(profile.map(([w,y])=>k.at(f,x,y,w)),stone,f.u);
  for(let i=0;i<profile.length;i++){
    const [a,y]=profile[i],[b,h]=profile[(i+1)%profile.length];
    k.quad(k.at(f,t-.15,y,a),k.at(f,t+.15,y,a),k.at(f,t+.15,h,b),k.at(f,t-.15,h,b),stone);
  }
}
function upperBow(k:Kit,f:Frame,c:number,w:number,depth:number,y:number,h:number){
  const points:V2[]=[[c-w/2,.085],[c-w*.27,depth],[c+w*.27,depth],[c+w/2,.085]];
  for(let i=1;i<points.length;i++){
    const [t,d]=points[i-1],[t2,d2]=points[i],a=k.at(f,t,0,d),b=k.at(f,t2,0,d2);
    const panel=k.edge(a.x,a.z,b.x,b.z,[f.n.x,f.n.z]);
    k.boxF(panel,0,y-.115,panel.len,h+.20,-.08,0,finish);
    windowUnit(k,panel,panel.len/2,y+.03,panel.len-.12,h-.05,1,2,.025);
  }
}
function front(k:Kit){
  const f=k.edge(...streetNorth,...streetSouth,[-1,0]), projected=plane(f,1.10);
  archedPorch(k,f,2.71);
  const steps:V2[]=[[715.88,496.66],[715.52,497.48],[715.56,501.72],[716.05,502.57],[716.35,505.99]];
  // Close the oblique return between the projecting arch and the first angled bay.
  const porchEdge=k.at(f,4.29,0,1.025);
  const joint=k.edge(porchEdge.x,porchEdge.z,715.85,496.78,[-1,1]);
  k.boxF(joint,0,.031,joint.len,4.32,-.025,.036,wall);
  for(let i=1;i<steps.length;i++){
    const g=k.edge(...steps[i-1],...steps[i],[-1,0]);wallFace(k,g,4.43);
    if(g.len>2.8)framedTransom(k,g,g.len/2,i===2?2.04:1.53,1.11);
    else windowUnit(k,g,g.len/2,1.26,g.len*.7,1.13);
  }
  k.boxF(f,0,4.44,10.35,3.06,-.14,1.10,shingles);
  scallops(k,projected,.02,10.32,4.46,7.49,7.49);
  const gable=plane(projected,.051);
  k.crossGable(gable,3.53,7.31,7.51,11.95,shingles,tile,finish,5.26);
  scallops(k,gable,3.53,10.84,7.54,7.54,11.90);
  // SimonP's west detail shows a continuous bowed centre sash between flat sidelights.
  const centre = 2.46, halfBow = .49, outer = 1.095, y0 = 5.46, y1 = 7.14;
  for (const x of [centre-outer, centre+halfBow]) {
    const width = outer-halfBow;
    k.boxF(projected,x,y0-.10,width,y1-y0+.18,.02,.115,finish);
    windowUnit(k,projected,x+width/2,y0+.03,width-.055,y1-y0-.05,1,2,.13);
  }
  const arc: V2[] = [];
  for (let j = 0; j <= 12; j++) {
    const angle = Math.PI*j/12;
    arc.push([centre-halfBow*Math.cos(angle),.15+.30*Math.sin(angle)]);
  }
  const up = projected.u.clone().set(0,1,0);
  for (let j = 1; j < arc.length; j++) {
    const [x0,d0] = arc[j-1], [x1,d1] = arc[j];
    const band = (low: number, high: number, depth: number, material: string) =>
      k.quad(k.at(projected,x0,low,d0+depth),k.at(projected,x1,low,d1+depth),
        k.at(projected,x1,high,d1+depth),k.at(projected,x0,high,d0+depth),material,projected.n);
    band(y0,y1,0,'glass:#617b86');
    band(y0-.115,y0+.055,.055,finish);
    band(y0+1.12,y0+1.18,.024,sash);
    band(y1-.055,y1+.075,.036,finish);
    k.quad(k.at(projected,x0,y0+.055,d0),k.at(projected,x1,y0+.055,d1),
      k.at(projected,x1,y0+.055,d1+.055),k.at(projected,x0,y0+.055,d0+.055),finish,up);
  }
  const underside: V2[] = [[centre-halfBow,.075],...arc.map(([x,d]): V2 => [x,d+.055]),[centre+halfBow,.075]];
  k.face(underside.map(([x,d])=>k.at(projected,x,y0-.115,d)),finish,up.clone().negate());
  upperBow(k,projected,7.13,3.08,.36,5.40,1.87);
  const attic=plane(gable,.067);
  for(const t of [6.77,7.63])k.window(attic,t-.32,9.23,.64,.99,{shape:'round',surround:finish,frame:sash,panes:[2,2],glass:'labGlassUpper',sw:.075,z:.04});
  k.boxF(attic,6.27,9.02,1.84,.14,.025,.25,finish);
  for(const x of [3.98,9.92])bracket(k,plane(f,.38),x);
  const returnFrame=k.edge(716.34,502.64,716.43,505.99,[-1,0]);
  k.boxF(returnFrame,0,4.47,returnFrame.len,3.02,-.10,.045,wall);
  windowUnit(k,returnFrame,returnFrame.len*.52,5.43,1.34,1.72,1,2,.13);
  k.boxF(f,0,7.52,3.66,.17,-.17,1.36,finish);
  k.boxF(f,10.76,7.52,f.len-10.76,.17,-.17,.50,finish);
  const seam=k.edge(715.56,501.72,716.05,502.57,[-1,0]);
  k.boxF(seam,0,1.05,seam.len,3.39,-.15,.15,wall);
}
const sunTrace:V2[]=[[716.40,505.93],[716.10,507.28],[716.26,508.52],[716.88,509.56],[717.98,510.29],
  [719.25,510.46],[720.59,509.95],[721.23,509.34],[721.74,508.32]];
function sunroom(k:Kit){
  const up=k.edge(719,508,720,508).u.clone().set(0,1,0);
  const peak=up.clone().set(718.95,4.63,507.66);
  for(let i=1;i<sunTrace.length;i++){
    const a=sunTrace[i-1],b=sunTrace[i],out:V2=[(a[0]+b[0])/2-719.13,(a[1]+b[1])/2-507.1];
    const f=k.edge(...a,...b,out);
    k.boxF(f,0,.03,f.len,1.13,-.10,.018,base);
    k.boxF(f,0,1.17,f.len,.16,-.10,.062,stone);
    k.boxF(f,0,1.34,f.len,1.83,-.10,.0,wall);
    windowUnit(k,f,f.len/2,1.45,f.len-.14,1.47,3,4,.039);
    k.boxF(f,0,3.17,f.len,.24,-.11,.085,finish);
    k.face([k.at(f,0,3.43,.09),k.at(f,f.len,3.43,.09),peak],tile,up);
  }
  const connecting:V2[]=[sunTrace[sunTrace.length-1],[721.50,505.87],sunTrace[0]];
  for(let i=1;i<connecting.length;i++){
    const f=k.edge(...connecting[i-1],...connecting[i]);
    k.face([k.at(f,0,3.43,.02),k.at(f,f.len,3.43,.02),peak],tile,up);
  }
  k.finial(peak.x,peak.y-.015,peak.z,.22,stone);
}
function roofsAndSouth(k:Kit){
  const sw=k.edge(716.39,506.36,721.59,506.31,[0,1]);
  wallFace(k,sw,7.48);
  windowUnit(k,sw,2.86,5.41,1.27,1.64);
  const short=k.edge(721.40,506.28,721.39,508.38,[-1,0]);
  k.boxF(short,0,3.14,short.len,4.34,-.20,0,wall);
  const south=k.edge(721.60,508.49,729.86,508.28,[0,1]);
  wallFace(k,south,7.49);
  windowUnit(k,south,1.61,5.46,1.14,1.59);
  const hipRect={cx:722.99,cz:498.91,w:13.91,d:13.46,rot:-.023};
  k.hip(hipRect,7.57,11.49,tile,.38);
  const near=k.edge(716.33,506.38,723.17,506.22,[0,1]);
  k.crossGable(near,0,near.len,7.54,10.87,shingles,tile,finish,4.70);
  for(const t of [3,3.76])windowUnit(k,near,t,8.16,.53,.79,1,2,.11);
  k.boxF(near,0,7.49,near.len,.15,-.15,.36,finish);
  k.crossGable(south,2.86,5.61,7.54,10.18,shingles,tile,finish,3.88);
  k.boxF(south,.017,7.48,2.81,.18,-.1,.34,finish);
  // Project the far gable's two rakes and close the underside visible in the southwest photograph.
  const rake=(t:number,y:number,u:number,h:number)=>{
    k.quad(k.at(south,t,y,.24),k.at(south,u,h,.24),k.at(south,u,h,.77),k.at(south,t,y,.77),tile);
    k.quad(k.at(south,t,y-.16,.77),k.at(south,u,h-.16,.77),k.at(south,u,h,.77),k.at(south,t,y,.77),finish,south.n);
    k.quad(k.at(south,t,y-.16,.77),k.at(south,u,h-.16,.77),k.at(south,u,h-.16,.02),k.at(south,t,y-.16,.02),shadow);
  };
  rake(2.61,7.49,5.665,10.35); rake(5.665,10.35,8.72,7.49);
  k.boxF(south,2.84,7.29,5.65,.22,-.08,.74,'paint:#7b6656');
  windowUnit(k,south,5.68,8.22,.58,.75,1,2,.12);
  k.chimney(722.09,496.14,.61,.84,9.8,11.95,wall,stone);
  sunroom(k);
}
const model:BuildingModel={
  name:'Transitional Year Programme',overlay:true,
  facades:[
    {label:'St. George · arched porch and shingled west elevation',a:streetNorth,b:streetSouth,photos:3},
    ...sunTrace.slice(1).map((b, i) => ({
      label: 'Southwest · glazed sunroom and stone base · facet ' + (i + 1),
      a: sunTrace[i], b, photos: 2,
    })),
    {label:'South · near upper wall and transverse gables',a:[716.39,506.01],b:[729.86,508.28],photos:1},
  ],
  views:[
    {label:'Programme · street approach to 123',cam:[698.6,1.7,493.2],look:[716.3,5.4,500],fov:61,imageSize:[900,675],ref:'https://typ.utoronto.ca/sites/default/files/2021-08/The%20front%20of%20the%20TYP%20building.jpg'},
    {label:'SimonP · west porch and upper bows',cam:[710.3,1.7,492.4],look:[716.2,5.4,497.3],fov:68,imageSize:[720,960],ref:'simonp-harris-house.jpg'},
    {label:'Krawczyk · southwest sunroom and gables',cam:[710.8,1.7,518.5],look:[720.65,5.35,504.3],fov:67,imageSize:[1000,753],ref:'https://www.acotoronto.ca/images/buildings/Large/TMHarrisHouse.jpg'},
  ],
  build(k){front(k);roofsAndSouth(k);}
};
export default model;
