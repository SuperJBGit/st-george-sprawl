import { Vector3 } from 'three';
import type { Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { facadeInscription } from '../kit/facadeInscription';

// Bilinear survey frame. u runs east on Bloor, v south along St. George.
const width=45.12,depth=16.62,eave=11.70,lid=13.40,cant=Math.tan(6.5*Math.PI/180);
const north=(y:number)=>1.12+(eave-y)*cant;
const east=(y:number)=>width-1.08-(eave-y)*cant;
function point(u:number,y:number,v:number){
  const a=u/width,b=v/depth;
  return new Vector3(642.62+u+(.15+.11*a)*b,y,434.33+.15*a+(15.84+.78*a)*b);
}
type Surface=(s:number,y:number,d?:number)=>Vector3;
const northFace:Surface=(u,y,d=0)=>point(u,y,north(y)-d);
const westBlade:Surface=(u,y,d=0)=>point(u,y,north(y)-.52-d);
const eastFace:Surface=(v,y,d=0)=>point(east(y)+d,y,v);
const shades=['paint:#ead7b8','paint:#eddbbe','paint:#e8d6ba','paint:#eddcc1','paint:#ebd8bb'];
const seam='paint:#c8bca6',copper='paint:#6e5547',bronze='paint:#645a50',glass='labGlassLow';
const up=new Vector3(0,1,0),down=new Vector3(0,-1,0);
const rect=(a:number,b:number,l:number,h:number):V2[]=>[[a,l],[b,l],[b,h],[a,h]];
function face(k:Kit,f:Surface,points:V2[],mat:string,d=0){
  k.face(points.map(([x,y])=>f(x,y,d)),mat);
}
// Clip the original rectangular limestone joint grid to the slanting edges.
function clip(points:V2[],axis:0|1,value:number,sign:number){
  const out:V2[]=[];
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    const da=(a[axis]-value)*sign,db=(b[axis]-value)*sign;
    if(da>=0)out.push(a);
    if((da<0)!==(db<0)){
      const t=da/(da-db);
      out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
    }
  }
  return out;
}
function stone(k:Kit,f:Surface,poly:V2[]){
  face(k,f,poly,seam);
  const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),w=.94,h=.665;
  for(let j=Math.floor(Math.min(...ys)/h);j*h<Math.max(...ys);j++){
    const band=clip(clip(poly,1,j*h+.010,1),1,(j+1)*h-.010,-1);
    for(let i=Math.floor(Math.min(...xs)/w);i*w<Math.max(...xs);i++){
      const panel=clip(clip(band,0,i*w+.010,1),0,(i+1)*w-.010,-1);
      if(panel.length>=3)face(k,f,panel,shades[Math.abs(i*13+j*7)%shades.length],.012);
    }
  }
}
function glassStrip(k:Kit,f:Surface,a:number,b:number,h:number,n:number,inset:number){
  const at=(x:number,y:number,d:number)=>f(x,y,d);
  face(k,f,rect(a,b,.10,h),glass,-inset);
  for(let i=0;i<=n;i++){
    const x=a+(b-a)*i/n;
    face(k,f,rect(x-.032,x+.032,.10,h),bronze,-inset+.047);
  }
  for(const x of [a,b])k.quad(at(x,.10,0),at(x,h,0),at(x,h,-inset),at(x,.10,-inset),bronze);
  k.quad(at(a,h,0),at(b,h,0),at(b,h,-inset),at(a,h,-inset),copper,down);
  k.quad(at(a,.10,.045),at(b,.10,.045),at(b,.10,-inset),at(a,.10,-inset),bronze,up);
}
function bloor(k:Kit){
  const apex=19.88,toe=7.66,peak=7.49,head=2.27;
  stone(k,northFace,[[apex,head],[east(head),head],[east(eave),eave],[apex,eave]]);
  stone(k,northFace,rect(apex,23.87,.045,head));
  glassStrip(k,northFace,23.87,east(head)-.30,head,8,.33);
  // The east end of the display turns on a mitre: glazing continues around
  // an inset corner under the limestone without a full-height stone post.
  const rear:Surface=(u,y,d=0)=>point(u,y,4.26-d);
  face(k,rear,rect(.50,apex,.045,eave),'paint:#47433f');
  const vestibule:Surface=(u,y,d=0)=>point(u,y,3.94-d);
  face(k,vestibule,rect(16.8,apex,.06,peak),glass);
  for(const u of [16.87,17.81,18.83,19.78])face(k,vestibule,rect(u-.037,u+.037,.08,peak),bronze,.054);
  for(const y of [.12,2.38,3.28,5.35])face(k,vestibule,rect(16.82,apex,y,y+.069),bronze,.059);
  for(const u of [18.67,18.98])face(k,vestibule,rect(u-.024,u+.024,.85,1.51),copper,.11);
  // The outer glazing leans over the entrance. Its tall narrow end exposes
  // the doors behind it. The toe and diagonal follow the north elevation.
  const wedge:Surface=(u,y,d=0)=>point(u,y,1.38+.143*y-d);
  face(k,wedge,[[toe,.08],[17.65,.08],[apex,peak]],'fitzgeraldCourtGlass');
  // A recessed lobby wall and paving stay visible through the outer screen.
  face(k,rear,[[toe+.1,.08],[16.79,.08],[16.79,5.50]],'paint:#59696a',.18);
  k.quad(point(toe,.06,1.37),point(apex,.06,1.37),point(apex,.06,4.24),point(toe,.06,4.24),'concrete:#b6b1a2',up);
  for(let j=0;j<6;j++){
    const t=(j+1)/6,u=toe+(17.65-toe)*t,v=toe+(apex-toe)*t,y=.08+(peak-.08)*t;
    const beam:V2[]=[[u-.061,.08],[u+.061,.08],[v+.061,y],[v-.061,y]];
    face(k,wedge,beam,'paint:#d2c9b7',.073);
    for(const [a,b] of [[beam[1],beam[2]],[beam[3],beam[0]]])
      k.quad(wedge(...a,.073),wedge(...b,.073),wedge(...b,-.10),wedge(...a,-.10),bronze);
  }
  for(const [h,thick] of [[.08,.075],[3.56,.043]]){
    const x1=toe+(apex-toe)*(h-.08)/(peak-.08),x2=17.65+(apex-17.65)*(h-.08)/(peak-.08);
    face(k,wedge,rect(x1,x2,h,h+thick),'metal:#898277',.057);
  }
  const blade:V2[]=[[.79,2.45],[3.78,2.45],[3.78,.06],[toe,.06],[apex,peak],[apex,9.94],[.79,11.43]];
  stone(k,westBlade,blade);
  for(let i=0;i<blade.length;i++){
    const a=blade[i],b=blade[(i+1)%blade.length];
    k.quad(westBlade(...a),westBlade(...b),westBlade(...b,-.42),westBlade(...a,-.42),i===3?bronze:shades[1]);
  }
  // The western blade is freestanding at its upper edge. The return from
  // the main north wall casts the narrow triangular shadow seen from Bloor.
  k.quad(northFace(apex,peak),northFace(apex,eave),rear(apex,eave),rear(apex,peak),shades[0]);
  k.quad(westBlade(.79,11.43,-.42),westBlade(apex,9.94,-.42),rear(apex,9.94),rear(.79,11.43),copper,up);
  const door:Surface=(u,y,d=0)=>point(u,y,3.19-d);
  glassStrip(k,door,.80,3.76,2.43,2,.12);
  face(k,door,rect(2.12,2.17,.81,1.47),copper,-.045);
  const left=northFace(22.43,.0,.045),right=northFace(20.31,.0,.045);
  const f=k.edge(left.x,left.z,right.x,right.z,[0,-1]);
  for(const [i,word] of ['MUSEUM','SHOE','BATA','THE'].entries())
    facadeInscription(k,f,word,1.05,.78+i*.255,.215,.20+i*.03,bronze,.147,.024);
}
function eastAndBack(k:Kit){
  const h=2.27;
  stone(k,eastFace,[[north(h),h],[depth-.19,h],[depth-.19,eave],[north(eave),eave]]);
  glassStrip(k,eastFace,north(h)+.29,depth-2.06,h,5,.32);
  const cornerGlass=(y:number)=>[northFace(east(h)-.30,y,-.33),eastFace(north(h)+.29,y,-.32)];
  const low=cornerGlass(.10),high=cornerGlass(h);
  k.quad(low[0],low[1],high[1],high[0],glass);
  k.quad(northFace(east(h)-.30,h),northFace(east(h),h),eastFace(north(h)+.29,h),high[1],copper,down);
  stone(k,eastFace,rect(depth-2.03,depth-.19,.045,h));
  const back:Surface=(u,y,d=0)=>point(u,y,depth+d);
  const x=east(eave);
  // Use the City rear and west perimeter on the unseen service side. The
  // east limestone return is visible above the neighbouring awning in FIG06.
  face(k,back,rect(0,32.15,.04,eave),'ashlar:#c7bdaa');
  stone(k,back,[[32.15,.04],[east(.04),.04],[x,eave],[32.15,eave]]);
  const l=back(32.15,0,.07),r=back(x,0,.07),sign=k.edge(l.x,l.z,r.x,r.z,[0,1]);
  for(const [i,word] of ['MUSEUM','SHOE','BATA','THE'].entries())
    facadeInscription(k,sign,word,8.47,8.73+i*.53,.45,.02,bronze,.32,.049);
  const west:Surface=(v,y,d=0)=>point(-d,y,v);
  face(k,west,rect(8.96,depth,.04,eave),'ashlar:#c7bdaa');
  stone(k,west,rect(4.47,8.96,.04,12.32));
  const end:Surface=(u,y,d=0)=>point(u,y,4.47-d);
  stone(k,end,rect(0,2.06,.04,12.32));
  const gap:Surface=(v,y,d=0)=>point(.81-d,y,v);
  face(k,gap,rect(1.78,4.43,.08,11.16),'glass:#3d4848');
  for(const [lo,hi] of [[2.49,3.32],[5.63,6.49],[8.23,9.20]]){
    face(k,gap,rect(1.80,4.43,lo,hi),copper,.035);
  }
  face(k,gap,rect(1.81,4.42,9.21,10.50),'clearGlass:#dce6e6',.08);
  face(k,gap,rect(1.81,4.42,10.48,10.53),bronze,.12);
}
function roof(k:Kit){
  const plan=(u0:number,u1:number,v0:number,v1:number,y:number)=>[point(u0,y,v0),point(u1,y,v0),point(u1,y,v1),point(u0,y,v1)];
  const cap=plan(0,width,0,depth,lid),under=plan(0,width,0,depth,lid-.29);
  k.face(cap,'paint:#7b7269',up);k.face(under,'paint:#554f4d',down);
  for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(under[i],under[j],cap[j],cap[i],copper);}
  for(let u=.21;u<width;u+=.48){
    k.quad(point(u,lid-.32,0),point(u+.034,lid-.32,0),point(u+.034,lid-.32,depth),point(u,lid-.32,depth),'paint:#363737',down);
    k.quad(point(u,lid-.29,-.008),point(u+.032,lid-.29,-.008),point(u+.032,lid-.02,-.008),point(u,lid-.02,-.008),bronze);
  }
  const roofBox=(a:number,b:number,l:number,r:number,lo:number,hi:number,mat:string)=>{
    const lower=plan(a,b,l,r,lo),upper=plan(a,b,l,r,hi);
    for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(lower[i],lower[j],upper[j],upper[i],mat);}
    k.face(upper,mat,up);
  };
  roofBox(1.31,width-1.18,2.44,depth-.25,eave+.015,lid-.30,'paint:#5f584e');
  roofBox(7.53,25.74,5.20,12.42,lid+.016,17.30,'paint:#b5b1a3');
  const vent:Surface=(v,y,d=0)=>point(25.74+d,y,v);
  face(k,vent,rect(7.07,9.18,14.14,16.68),bronze,.016);
  for(let i=0;i<12;i++)face(k,vent,rect(7.09,9.16,14.20+i*.205,14.265+i*.205),'paint:#a9a69d',.045);
  for(const v of [5.11,8.64]){
    const end:Vector3[]=[];
    for(let i=0;i<=12;i++){
      const a=i*Math.PI/12;
      end.push(point(30.13+1.89*Math.cos(a),lid+.04+1.81*Math.sin(a),v));
    }
    k.face(end,'glass:#7c9595',new Vector3(0,0,v===5.11?-1:1));
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
    const arc=(angle:number,v:number)=>point(30.13+1.89*Math.cos(angle),lid+.04+1.81*Math.sin(angle),v);
    k.quad(arc(a,5.11),arc(b,5.11),arc(b,8.64),arc(a,8.64),'glass:#7c9595',up);
    for(const v of [5.11,6.84,8.61])k.quad(arc(a,v),arc(b,v),arc(b,v+.044).addScaledVector(up,.018),arc(a,v+.044).addScaledVector(up,.018),bronze);
  }
}

const model:BuildingModel={
  name:'Bata Shoe Museum',
  facades:[
    {"label": "Bloor · canted limestone and display strip", "a": [662.5, 434.395], "b": [687.74, 434.48], "photos": 3},
    {"label": "Bloor · glazed wedge and lobby", "a": [650.28, 434.355], "b": [662.5, 434.395], "photos": 4},
    {"label": "Bloor · west threshold and stone blade", "a": [643.4, 434.333], "b": [650.28, 434.355], "photos": 3},
    {"label": "St. George · east limestone and corner glazing", "a": [687.74, 434.48], "b": [688.0, 451.1], "photos": 3},
    {"label": "West · entry recess and masonry pier", "a": [642.62, 434.33], "b": [642.714, 444.04], "photos": 2},
    {"label": "South · St. George return", "a": [675, 450.835], "b": [688.0, 451.1], "photos": 1}
  ],
  views:[
    {"label": "Museum · Bloor front, display and glazed wedge", "cam": [674.484, 1.68, 414.6], "look": [672.99, 4.224, 434.381], "fov": 78.058, "imageSize": [1080, 720], "ref": "https://batashoemuseum.ca/wp-content/uploads/InBLOOM-87_WEB.jpg"},
    {"label": "TSA · northeast junction and east cant", "cam": [704.362, 1.68, 410.945], "look": [689.851, 7.236, 423.537], "fov": 61.574, "imageSize": [1080, 809], "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/07/Toronto_Society_of_Architects_Bata_Shoe_Museum_1.jpg"},
    {"label": "ROM · both street faces and entrance", "cam": [701.919, 1.68, 410.518], "look": [688.052, 5.322, 424.462], "fov": 51.24, "imageSize": [1080, 607], "ref": "https://www.rom.on.ca/sites/default/files/styles/video_thumbnail_md_2332x1310_2x/public/2026-04/HiRes%20Annex%20East%20-%20Bata%20Shoe%20Museum%20_D7K5063_1.jpg.webp?h=0141b63a&itok=_KWj4Kf8"},
    {"label": "TSA · west entrance and ribbed soffit", "cam": [634.2, 1.7, 430.5], "look": [644.5, 6.12, 437.2], "fov": 53, "imageSize": [673, 960], "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/07/Toronto_Society_of_Architects_Bata_Shoe_Museum_3.jpg"},
    {"label": "Museum · west limestone blade and glass", "cam": [627.0, 1.68, 418.334], "look": [642.877, 5.929, 429.73], "fov": 56.697, "imageSize": [1080, 717], "ref": "https://batashoemuseum.ca/wp-content/uploads/BATA-ARCHITECTURE-FIG11.jpg"},
    {"label": "Museum · southeast winter return", "cam": [704.79, 1.68, 479.728], "look": [692.945, 4.401, 463.844], "fov": 42.06, "imageSize": [1080, 619], "ref": "https://batashoemuseum.ca/wp-content/uploads/BATA-ARCHITECTURE-FIG06.jpg"}
  ],
  build(k){bloor(k);eastAndBack(k);roof(k);}
};
export default model;
