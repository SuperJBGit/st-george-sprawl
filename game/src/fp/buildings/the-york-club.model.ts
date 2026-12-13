import type {BuildingModel} from '../kit/models';
import type {Kit,Frame,V2} from '../kit/kit';

const brick='brick:#ad634c,#a25b45',stone='stone:#bb8270',cap='stone:#a67562';
const slate='shingle:#925d49',copper='metal:#668579',green='paint:#31554c';
const glass='glass:#526968',iron='paint:#343a35',cream='paint:#ebe6d7';
const west=(k:Kit,x:number,z:number)=>k.edge(x,z,x,z+1,[-1,0]);
const east=(k:Kit,x:number,z:number)=>k.edge(x,z,x,z+1,[1,0]);
const south=(k:Kit,x:number,z:number)=>k.edge(x,z,x+1,z,[0,1]);
function sash(k:Kit,f:Frame,t:number,y:number,w:number,h:number,arched=false){
  k.window(f,t,y,w,h,{shape:arched?'round':'rect',glass,frame:'wood:#504235',panes:[1,2],surround:stone,sw:.12,sill:cap});
}
// Arched spandrel with an actual opening and a continuous soffit.
function arch(k:Kit,f:Frame,t:number,y:number,w:number,spring:number,rise:number,top:number,depth:number){
  const segments=w<.32?6:20;
  for(let i=0;i<segments;i++){
    const a=Math.PI*i/segments,b=Math.PI*(i+1)/segments;
    const left=t+w*(1-Math.cos(a))/2,right=t+w*(1-Math.cos(b))/2;
    const yl=y+spring+rise*Math.sin(a),yr=y+spring+rise*Math.sin(b);
    for(const z of [0,-depth]) k.quad(k.at(f,left,yl,z),k.at(f,right,yr,z),k.at(f,right,top,z),k.at(f,left,top,z),stone,z===0?f.n:f.n.clone().negate());
    k.quad(k.at(f,left,yl,0),k.at(f,right,yr,0),k.at(f,right,yr,-depth),k.at(f,left,yl,-depth),cap);
    if(w<.32)continue; // Small parapet openings are cut through a continuous stone course.
    const joint=.014;
    k.quad(k.at(f,left+joint,yl+.015,.034),k.at(f,right-joint,yr+.015,.034),
      k.at(f,right-joint+.16*(-Math.cos(b)),yr+.08+.24*Math.sin(b),.034),
      k.at(f,left+joint+.16*(-Math.cos(a)),yl+.08+.24*Math.sin(a),.034),cap,f.n);
  }
}
function entrance(k:Kit){
  const f=west(k,721.74,371.64);
  k.boxF(f,0,.02,10.78,.83,-1.85,.02,cap);
  for(const t of [0,4.03,8.05])k.boxF(f,t,.86,.72,4.69,-1.79,.03,stone);
  for(const t of [0,4.03,8.05]){
    for(let j=0;j<6;j++) k.boxF(f,t-.035,.93+j*.66,.79,.12,.035,.12,cap);
    k.boxF(f,t-.10,2.88,.92,.19,.035,.19,stone);
  }
  for(const t of [.72,4.75]) arch(k,f,t,.85,3.31,2.16,1.60,5.56,1.77);
  k.boxF(f,0,5.58,8.77,5.17,-1.85,.02,brick);
  k.boxF(f,-.05,5.46,8.88,.20,-1.80,.21,cap);
  for(const t of [1.74,3.69,5.64]) {
    sash(k,f,t,6.25,1.34,2.74);
    k.boxF(f,t-.27,6.02,.20,3.37,0,.23,stone);
    k.boxF(f,t-.35,9.33,1.98,.16,0,.25,cap);
    sash(k,f,t+.15,10.97,1.02,1.46,true);
  }
  k.crossGable(f,0,8.77,10.75,14.42,brick,slate,cap,4.0);
  const back=west(k,723.59,371.64);
  // Commons 001/002 show one glazed door below a round light. The other
  // opening has a stone recess. The landing extends through the first arch.
  const timber='paint:#493a30';
  k.boxF(back,1.16,.87,2.44,3.41,-.02,.055,timber);
  k.window(back,1.36,1.07,2.04,3.07,{shape:'round',glass:'paint:#656e63',frame:timber,panes:[1,1],surround:timber,sw:.10,z:.086,sill:''});
  k.boxF(back,1.36,2.70,2.04,.14,.15,.205,timber);
  for(const x of [1.43,3.27])k.boxF(back,x,1.10,.085,1.66,.16,.19,timber);
  k.boxF(back,1.40,1.08,1.94,.31,.16,.20,timber);
  for(const d of [.30,1.03]){
    const p=k.at(f,2.37,0,-d);
    k.ngon(p.x,p.z,.08,3.87,4.14,iron,8);
    k.dome(p.x,p.z,.13,3.76,.17,'paint:#e6c997',12,5);
  }
  k.boxF(f,.60,.031,3.55,.806,-1.73,.66,stone);
  for(let i=0;i<5;i++)k.boxF(f,.59,.018,3.56,.16*(5-i),.67+i*.33,.99+i*.33,stone);
  k.boxF(f,.53,.016,3.66,.040,2.33,6.70,'concrete:#a39a8a');
  for(const x of [.48,4.25]){
    for(const [d,y] of [[.11,.85],[.65,.85],[1.35,.53],[2.22,.14]])
      k.boxF(f,x,y,.047,.82,d,d+.049,iron);
    for(const h of [.32,.80]){
      k.boxF(f,x,.85+h,.047,.045,.10,.66,iron);
      k.quad(k.at(f,x,.85+h,.66),k.at(f,x,.14+h,2.26),k.at(f,x,.19+h,2.26),k.at(f,x,.90+h,.66),iron);
    }
  }
  const left=k.edge(722.28,366.15,722.14,371.61,[-1,0]);
  for(const t of [.70,2.17,3.66])sash(k,left,t,1.18,1.17,2.81);
  for(const t of [1.11,3.10])sash(k,left,t,6.18,1.40,2.42);
  const cheek=west(k,721.76,380.46);
  k.boxF(cheek,.08,5.60,2.05,5.04,-1.82,.19,brick);
  k.window(cheek,.33,6.35,1.54,2.84,{shape:'round',glass:'paint:#523d32',surround:stone,sw:.24,z:.23});
  for(const z of [363.92,371.95,376.65,384.94]){
    const gate=west(k,715.5,z);
    k.boxF(gate,0,.02,.51,1.42,-.22,.24,stone);
    k.pyramid({cx:715.50,cz:z+.255,w:.59,d:.59},1.44,1.79,cap,.01);
  }
  k.window(back,5.17,1.52,2.34,2.57,{shape:'round',glass:'paint:#705044',surround:cap,sw:.14});
  for(let j=0;j<4;j++)k.boxF(back,5.28,1.58+j*.37,2.12,.06,.09,.14,cap);
  hedge(k,716.80,368.17,6.48,false,.83);
  hedge(k,716.80,380.51,6.41,false,.90);
  for(const [start,n] of [[364.1,22],[377.2,21]]){
    const fence=west(k,715.52,start);
    k.boxF(fence,0,.033,(n-1)*.37+.04,.28,-.18,.18,cap);
    for(let j=0;j<n;j++)k.boxF(fence,j*.37,.31,.032,.84,-.02,.02,iron);
    for(let j=0;j<n-1;j++){
      for(let i=0;i<12;i++){
        const a=2*Math.PI*i/12,b=2*Math.PI*(i+1)/12;
        const t=j*.37+.185;
        k.quad(k.at(fence,t+.155*Math.cos(a),.71+.24*Math.sin(a),.034),
          k.at(fence,t+.155*Math.cos(b),.71+.24*Math.sin(b),.034),
          k.at(fence,t+.127*Math.cos(b),.71+.20*Math.sin(b),.034),
          k.at(fence,t+.127*Math.cos(a),.71+.20*Math.sin(a),.034),iron,fence.n);
      }
    }
    for(const y of [.4,1.04])k.boxF(fence,0,y,(n-1)*.37,.045,-.04,.04,iron);
  }
}
function carriage(k:Kit){
  for(const x of [729.80,735.87]){
    const f=west(k,x,356.83);
    for(const t of [0,5.34]){
      k.boxF(f,t,.03,1.05,1.04,-.61,.04,stone);
      for(const j of [.26,.76]) {
        k.ngon(x+.27,356.83+t+j,.23,1.08,3.18,stone,12);
        k.ngon(x+.27,356.83+t+j,.29,3.19,3.49,cap,12);
      }
      k.boxF(f,t,3.51,1.05,1.17,-.61,.04,stone);
    }
    arch(k,f,1.05,.03,4.29,3.44,.82,4.67,.62);
    k.boxF(f,-.04,4.69,6.46,.17,-.64,.09,cap);
    for(let i=0;i<16;i++){
      const t=i*.397;
      k.boxF(f,t,4.87,.14,.53,-.29,.01,stone);
      arch(k,f,t+.14,4.87,.257,.29,.13,5.40,.28);
    }
    k.boxF(f,-.06,5.42,6.50,.12,-.38,.10,cap);
  }
  const deck=south(k,730.10,356.825);
  k.box({cx:733.09,cz:360.02,w:5.98,d:6.39},4.72,4.85,cap,'slate:#555458');
  k.quad(k.at(deck,0,4.72,0),k.at(deck,5.98,4.72,0),
    k.at(deck,5.98,4.72,6.39),k.at(deck,0,4.72,6.39),'wood:#4e423b');
  for(const z of [356.82,363.17]){
    const f=south(k,730.46,z);
    // Continue the stone corner pier and coping to the west parapet.
    k.boxF(f,-.37,4.87,.37,.53,-.16,.01,stone);
    k.boxF(f,-.28,5.42,.28,.12,-.21,.04,cap);
    for(let i=0;i<15;i++){
      k.boxF(f,i*.359,4.87,.14,.53,-.16,.01,stone);
      arch(k,f,i*.359+.14,4.87,.219,.29,.12,5.40,.16);
    }
    k.boxF(f,0,5.42,5.40,.12,-.21,.04,cap);
  }
}
function arcade(k:Kit,f:Frame,n:number,spacing:number){
  for(let i=0;i<n;i++){
    const t=.17+i*spacing,w=spacing-.32;
    sash(k,f,t,3.18,w,3.05,true);
    // Keep a clear round fanlight above the almost full-width canvas.
    const l=t+.04,r=t+w-.04;
    k.quad(k.at(f,l,4.90,.13),k.at(f,r,4.90,.13),k.at(f,r,4.22,1.03),k.at(f,l,4.22,1.03),green);
    k.quad(k.at(f,l,4.22,1.03),k.at(f,r,4.22,1.03),k.at(f,r,4.08,1.03),k.at(f,l,4.08,1.03),green,f.n);
    for(const x of [l,r])k.face([k.at(f,x,4.90,.13),k.at(f,x,4.22,1.03),k.at(f,x,4.18,.13)],green);
  }
}
function southWing(k:Kit){
  const front=south(k,727.43,387.44),ret=east(k,737.16,378.79);
  arcade(k,front,4,2.37);arcade(k,ret,3,2.79);
  for(const f of [front,ret])for(const y of [2.98,7.34])k.boxF(f,.03,y,f===front?9.58:8.57,.20,-.08,.17,cap);
  const g=south(k,745.43,380.92);
  for(const t of [1.14,3.24,5.34,7.44])sash(k,g,t,5.55,1.18,2.08);
  k.crossGable(g,0,10.31,9.22,14.54,brick,slate,cap,4.32);
  for(const t of [3.24,4.64,6.04])sash(k,g,t,9.65,.91,1.84,true);
}
function rear(k:Kit){
  const f=east(k,762.20,366.84);
  k.boxF(f,0,.02,14.10,4.96,-5.63,-.42,brick);
  k.boxF(f,0,.03,1.10,4.94,-.411,0,brick);
  k.boxF(f,2.83,.03,11.27,4.94,-.411,0,brick);
  k.boxF(f,1.10,2.18,1.73,2.79,-.411,0,brick);
  for(const t of [0,12.30])k.boxF(f,t,4.99,1.80,.25,-.43,.05,brick);
  k.boxF(f,0,4.71,14.10,.14,.01,.09,brick);
  for(const t of [1.14,5.99,10.80]){
    k.window(f,t,2.30,1.63,1.69,{glass,frame:green,panes:[2,2],surround:green,sw:.06});
    for(let j=0;j<7;j++)k.boxF(f,t,3.34+j*.091,1.62,.050,.13,.17,green);
    k.boxF(f,t-.07,3.94,1.77,.13,.035,.19,green);
  }
  k.boxF(f,1.12,.04,1.67,2.13,-.405,-.35,green);
  for(const t of [1.26,1.99])k.boxF(f,t,1.04,.62,.90,-.34,-.31,glass);
  k.boxF(f,1.03,2.16,1.89,.12,-.39,.22,green);
  for(let j=0;j<11;j++)k.boxF(f,3.08,.31+j*.155,10.75,.096,1.01,1.09,green);
  for(const t of [3.12,13.73]){
    for(let j=0;j<11;j++)k.boxF(f,t,.31+j*.155,.067,.096,.13,1.08,green);
  }
  for(const t of [3.1,6.6,10.15,13.68])k.boxF(f,t,.15,.09,2.01,.95,1.13,green);
  for(const t of [.17,3.65,8.29,13.67]){
    k.boxF(f,t,.04,.26,4.30,0,.11,brick);
    k.boxF(f,t-.04,4.35,.34,.13,0,.16,stone);
  }
  k.box({cx:754.84,cz:372.63,w:3.46,d:16.18},.033,5.00,brick,slate);
  const high=east(k,756.53,365.62);
  k.boxF(high,.84,5.02,13.10,2.75,-3.42,0,brick);
  for(const t of [1.17,3.09,5.02,8.51,10.45,12.29])
    k.window(high,t,5.51,1.04,1.53,{glass,frame:green,panes:[1,2],surround:green,sw:.072,sill:''});
  // A low, three-light dormer faces the flat kitchen roof from the old house.
  const dormer=east(k,750.38,370.78);
  k.boxF(dormer,0,9.36,5.08,2.04,-2.0,0,green);
  for(const t of [.24,1.87,3.50])k.window(dormer,t,9.65,1.26,1.43,{glass,frame:green,panes:[2,2],surround:green,sw:.065,sill:''});
  k.hip({cx:749.41,cz:373.32,w:2.47,d:5.50},11.42,12.29,slate,.09);
  for(const side of [south(k,753.17,379.57),k.edge(753.17,366.43,756.54,366.43,[0,-1])]){
    for(let j=0;j<4;j++)sash(k,side,.18+j*.80,5.39,.56,1.81);
  }
  k.boxF(high,.74,7.79,13.31,.11,-3.54,.11,'paint:#69554c');
  const north=k.edge(756.65,366.80,762.19,366.80,[0,-1]);
  k.boxF(north,1.76,1.17,1.29,1.73,0,.09,green);
}
function hedge(k:Kit,x:number,z:number,length:number,alongX:boolean,height:number){
  const bed={cx:x,cz:z,w:alongX?length:.88,d:alongX?.88:length};
  k.box(bed,.035,.19,'stone:#79786b');
  const count=Math.ceil(length/.74);
  for(let i=0;i<count;i++){
    const offset=(i+.5)*length/count-length/2;
    const cx=x+(alongX?offset:0),cz=z+(alongX?0:offset);
    k.ngon(cx,cz,.51,.20,height-.18+.06*Math.sin(i*2.3),'paint:#43523a',7);
    k.dome(cx,cz,.51,height-.17+.06*Math.sin(i*2.3),.31,'paint:#586444',7,3);
  }
}
function garden(k:Kit){
  hedge(k,763.66,375.66,9.4,false,1.54);
  hedge(k,749.22,387.69,10.33,true,1.05);
  hedge(k,755.58,383.88,1.93,false,1.28);
  hedge(k,755.58,387.03,1.02,false,1.28);
  const f=south(k,742.25,383.40);
  k.boxF(f,0,.05,9.36,2.46,-2.49,0,'siding:#d1b7a2');
  for(const t of [.45,2.31,4.17,6.03,7.89])sash(k,f,t,.56,1.11,1.44);
  k.boxF(f,-.14,2.53,9.64,.17,-2.69,.21,cream);
  const pergola=east(k,754.65,383.88);
  k.boxF(pergola,0,.025,3.10,.10,-10.78,.22,'brick:#b8755c,#ae6e54');
  for(const t of [.04,2.82]){
    for(let j=0;j<5;j++){
      const d=-10.55+j*2.59;
      k.boxF(pergola,t,.14,.22,2.65,d,d+.24,cream);
      for(const [y,h] of [[.15,.32],[2.63,.16]])
        k.boxF(pergola,t-.048,y,.316,h,d-.05,d+.29,cream);
    }
    k.boxF(pergola,t-.08,2.81,.37,.27,-10.82,.27,cream);
  }
  for(let j=0;j<28;j++)k.boxF(pergola,-.36,3.10,3.83,.17,-10.86+j*.411,-10.74+j*.411,cream);
  for(const [hinge,tip] of [[.23,1.12],[2.83,1.94]]){
    const a=k.at(pergola,hinge,0,.43),b=k.at(pergola,tip,0,-.35);
    const leaf=k.edge(a.x,a.z,b.x,b.z,[1,0]);
    for(let j=0;j<=7;j++){
      const x=j*leaf.len/7;
      k.boxF(leaf,x,.15,.032,1.76+.23*j/7,-.016,.018,iron);
    }
    for(const h of [.22,.85,1.52,1.80])
      k.quad(k.at(leaf,0,h),k.at(leaf,leaf.len,h+(h>1.7?.23:0)),k.at(leaf,leaf.len,h+.048+(h>1.7?.23:0)),k.at(leaf,0,h+.048),iron);
    // Paired C-scrolls fill the middle and upper panels of the photographed leaves.
    for(const h of [.59,1.22])for(const mirror of [-1,1]){
      const center=leaf.len*.50+mirror*.16;
      for(let j=0;j<12;j++){
        const a=.36+j*.40,b=a+.40;
        const p=(ang:number,r:number)=>k.at(leaf,center+mirror*r*Math.cos(ang),h+r*1.35*Math.sin(ang),.038);
        k.quad(p(a,.155),p(b,.155),p(b,.135),p(a,.135),iron);
      }
    }
    const sign=hinge<1?-1:1,edge=hinge+(sign<0?-1.66:.10);
    k.boxF(pergola,edge,.22,1.56,1.13,.40,.48,green);
    for(let j=0;j<=8;j++)k.boxF(pergola,edge+j*.19,1.36,.05,.56,.40,.46,green);
    for(const y of [1.45,1.66,1.88])k.boxF(pergola,edge,y,1.57,.038,.465,.49,green);
  }
  k.boxF(pergola,.06,.024,2.98,.090,-15.89,-10.79,'brick:#b8755c,#ae6e54');
  hedge(k,741.83,383.32,3.40,true,1.04);
  hedge(k,739.81,385.14,2.90,false,1.16);
}
function mansion(k:Kit,raw:number[]){
  const p=(i:number):V2=>[raw[i*2],raw[i*2+1]];
  const ring:V2[]=[p(0),...Array.from({length:11},(_,j)=>p(j+1)),[753.08,364.51],[753.08,380.78],
    ...Array.from({length:18},(_,j)=>p(j+19)),[724.47,387.31],[723.69,382.59],[723.64,371.68]];
  k.prism(ring,.021,9.20,brick,slate);
  k.hip({cx:736.78,cz:372.75,w:29.0,d:16.30},9.23,15.42,slate,.25);
  k.hip({cx:732.03,cz:382.82,w:10.1,d:9.17},9.25,12.86,slate,.20);
  for(const [x,z,h] of [[740.3,366.6,16.45],[748.92,375.45,17.33],[732.88,371.4,16.09]])
    {
      k.chimney(x,z,.98,1.27,9.29,h,brick,cap);
      for(const dx of [-.24,.24])k.ngon(x+dx,z,.16,h+.03,h+.60,'brick:#91523f',10);
    }
  const cx=724.52,cz=387.15;
  k.ngon(cx,cz,2.86,.032,10.31,brick,32);
  for(const y of [4.43,8.92,10.34])k.ngon(cx,cz,2.94,y,y+.18,cap,32);
  k.cone(cx,cz,3.05,10.54,16.51,slate,32);
  k.finial(cx,16.52,cz,.64,copper);
  for(const angle of [78,120,164,207]){
    const a=angle*Math.PI/180,n:V2=[Math.cos(a),Math.sin(a)],u:V2=[-n[1],n[0]];
    const x=cx+2.89*n[0],z=cz+2.89*n[1],f=k.edge(x-.63*u[0],z-.63*u[1],x+.63*u[0],z+.63*u[1],n);
    sash(k,f,.04,1.53,1.18,2.72,true);sash(k,f,.04,6.12,1.18,2.24);
  }
}


const model:BuildingModel={name:"The York Club",overlay:false,
 facades:[
  {
    "label": "St George entrance and recessed arches",
    "a": [
      722.28,
      366.15
    ],
    "b": [
      722.18,
      385.49
    ],
    "photos": 3
  },
  {
    "label": "Southwest tower and Bloor arcade",
    "a": [
      721.67,
      387.12
    ],
    "b": [
      737.1,
      387.41
    ],
    "photos": 3
  },
  {
    "label": "East-facing arcade return",
    "a": [
      737.16,
      378.79
    ],
    "b": [
      737.16,
      387.44
    ],
    "photos": 2
  },
  {
    "label": "South-facing mansion gable",
    "a": [
      745.43,
      380.92
    ],
    "b": [
      755.74,
      380.92
    ],
    "photos": 2
  },
  {
    "label": "North carriage porch",
    "a": [
      729.8,
      356.83
    ],
    "b": [
      729.8,
      363.21
    ],
    "photos": 3
  },
  {
    "label": "East kitchen and glazed upper room",
    "a": [
      762.2,
      366.84
    ],
    "b": [
      762.2,
      380.94
    ],
    "photos": 3
  },
  {
    "label": "North kitchen return",
    "a": [
      756.65,
      366.8
    ],
    "b": [
      762.19,
      366.8
    ],
    "photos": 1
  },
  {
    "label": "Garden pavilion and pergola",
    "a": [
      743.82,
      385.4
    ],
    "b": [
      754.87,
      385.4
    ],
    "photos": 3
  }
],
 views:[
  {
    "label": "St George front",
    "cam": [
      700.7,
      1.66,
      375.85
    ],
    "look": [
      722.1,
      5.6,
      375.92
    ],
    "fov": 63,
    "imageSize": [
      5184,
      3456
    ],
    "ref": "https://upload.wikimedia.org/wikipedia/commons/6/64/2020-09-09_135_St_George_Street_(Toronto)_001.jpg"
  },
  {
    "label": "North carriage opening",
    "cam": [
      720.6,
      1.63,
      359.9
    ],
    "look": [
      730.25,
      2.76,
      360.09
    ],
    "fov": 55,
    "imageSize": [
      5184,
      3456
    ],
    "ref": "https://upload.wikimedia.org/wikipedia/commons/b/b6/2020-09-09_135_St_George_Street_(Toronto)_006.jpg"
  },
  {
    "label": "Street oblique and north return",
    "cam": [
      700.8,
      1.68,
      357.5
    ],
    "look": [
      723.0,
      5.83,
      369.95
    ],
    "fov": 69,
    "imageSize": [
      1200,
      792
    ],
    "ref": "https://traditionalcutstone.com/wp-content/uploads/ACO_Article-pic1.jpg"
  },
  {
    "label": "Pierced parapet corner",
    "cam": [
      731.33,
      6.25,
      358.63
    ],
    "look": [
      729.96,
      5.11,
      356.96
    ],
    "fov": 76,
    "imageSize": [
      1200,
      793
    ],
    "ref": "https://traditionalcutstone.com/wp-content/uploads/ACO_Article-pic2.jpg"
  },
  {
    "label": "Garden reverse from southeast",
    "cam": [
      776.1,
      1.65,
      398.3
    ],
    "look": [
      746.7,
      5.8,
      378.97
    ],
    "fov": 68,
    "imageSize": [
      1920,
      1280
    ],
    "ref": "https://media.eraarch.ca/wp-content/uploads/2024/07/10150327/01_The-York-Club_Jacob-Cote-Photography_WEB-1.jpg"
  },
  {
    "label": "East kitchen face",
    "cam": [
      783.5,
      1.62,
      374.25
    ],
    "look": [
      762.12,
      4.09,
      374.01
    ],
    "fov": 66,
    "imageSize": [
      1920,
      1280
    ],
    "ref": "https://media.eraarch.ca/wp-content/uploads/2024/07/10150330/02_The-York-Club_Jacob-Cote-Photography_WEB-2.jpg"
  },
  {
    "label": "Northeast roof and east wing",
    "cam": [
      779.3,
      12.31,
      362.7
    ],
    "look": [
      751.4,
      5.33,
      375.0
    ],
    "fov": 67,
    "imageSize": [
      1920,
      1440
    ],
    "ref": "https://media.eraarch.ca/wp-content/uploads/2024/07/10150338/04_The-York-Club_Jacob-Cote-Photography_WEB-10.jpg"
  },
  {
    "label": "Garden gate and pergola",
    "cam": [
      763.3,
      1.61,
      385.12
    ],
    "look": [
      750.5,
      1.78,
      385.68
    ],
    "fov": 54,
    "imageSize": [
      1920,
      1281
    ],
    "ref": "https://media.eraarch.ca/wp-content/uploads/2024/07/10150334/03_The-York-Club_Jacob-Cote-Photography_WEB-6.jpg"
  },
  {
    "label": "Pergola underside",
    "cam": [
      753.5,
      1.62,
      385.9
    ],
    "look": [
      746.2,
      1.97,
      385.3
    ],
    "fov": 77,
    "imageSize": [
      1920,
      1281
    ],
    "ref": "https://media.eraarch.ca/wp-content/uploads/2024/07/10150347/07_The-York-Club_Jacob-Cote-Photography_WEB-22.jpg"
  },
  {
    "label": "Commons closer west elevation",
    "cam": [
      701.67,
      1.65,
      375.8
    ],
    "look": [
      722.06,
      5.1,
      375.94
    ],
    "fov": 60,
    "imageSize": [
      5184,
      3456
    ],
    "ref": "https://upload.wikimedia.org/wikipedia/commons/0/0d/2020-09-09_135_St_George_Street_(Toronto)_002.jpg"
  },
  {
    "label": "St George garden ironwork",
    "cam": [
      712.4,
      1.64,
      364.95
    ],
    "look": [
      716.0,
      1.56,
      370.1
    ],
    "fov": 66,
    "imageSize": [
      5184,
      3456
    ],
    "ref": "https://upload.wikimedia.org/wikipedia/commons/5/54/2020-09-09_135_St_George_Street_(Toronto)_005.jpg"
  },
  {
    "label": "Restored parapet profile",
    "cam": [
      729.32,
      5.33,
      356.04
    ],
    "look": [
      730.11,
      5.14,
      359.51
    ],
    "fov": 62,
    "imageSize": [
      1200,
      941
    ],
    "ref": "https://traditionalcutstone.com/wp-content/uploads/ACO_Article-pic5.jpg"
  },
  {label:'Street gate to the glazed entrance',cam:[713.65,1.64,373.60],look:[723.45,2.20,374.0],fov:66,imageSize:[900,650],ref:'https://upload.wikimedia.org/wikipedia/commons/0/0d/2020-09-09_135_St_George_Street_(Toronto)_002.jpg'},
  {label:'Clear northeast roof oblique',cam:[770,19.8,356.3],look:[743.1,6.9,373.2],fov:76,imageSize:[960,720],ref:'https://media.eraarch.ca/wp-content/uploads/2024/07/10150338/04_The-York-Club_Jacob-Cote-Photography_WEB-10.jpg'}
],
 build(k,{parts}){
    const body=parts.find(part=>part.r[0].includes(731.12));
    if(!body)throw new Error("The York Club historic body missing");
    mansion(k,body.r[0]);entrance(k);carriage(k);southWing(k);rear(k);garden(k);
 }
};
export default model;
