import { Vector3 } from 'three';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// In this frame t is game X minus 925.10, and depth is measured from Z 950.40.
// Lower projection axes follow OSM way 28822997. City part 790 supplies the core.
const west=925.10, frontZ=950.40, center=5.94;
const field='libraryStone:#837d6c,#938c7c', carved='ashlar:#c7bba0', light='concrete:#dbd0b7';
const shadow='concrete:#958b76', dark='paint:#302f2c', glass='paint:#23252c';
const lead='paint:#565953', bronze='metal:#c6ac72', gold='paint:#d9c187';
const up=new Vector3(0,1,0);

function rect(t: number,y: number,w: number,h: number): V2[] {
  return [[t,y],[t+w,y],[t+w,y+h],[t,y+h]];
}
function panel(k: Kit,f: Frame,loop: V2[],d: number,mat: string,holes: V2[][]=[]) {
  const project=(ring: V2[])=>ring.map(([t,y])=>k.at(f,t,y,d));
  k.face(project(loop),mat,f.n,holes.map(project));
}
function stroke(k: Kit,f: Frame,a: V2,b: V2,w: number,d: number,mat: string) {
  const dx=b[0]-a[0], dy=b[1]-a[1], half=.5*w/Math.hypot(dx,dy), x=-dy*half,y=dx*half;
  panel(k,f,[[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]],d,mat);
}
// Two struck arcs meet at a point. A contour starts and ends at the sill.
function lancet(t: number,sill: number,half: number,spring: number,apex: number): V2[] {
  const rise=apex-spring, radius=(half*half+rise*rise)/(2*half);
  const angle=Math.atan2(rise,radius-half);
  const halfHead: V2[]=Array.from({length:13},(_,i)=>{
    const a=angle*i/12;
    return [t-half+radius*(1-Math.cos(a)),spring+radius*Math.sin(a)];
  });
  return [[t-half,sill],...halfHead,...halfHead.slice(0,-1).reverse().map(([u,y]): V2=>[2*t-u,y]),[t+half,sill]];
}
function mould(k: Kit,f: Frame,outer: V2[],inner: V2[],d0: number,d1: number,mat: string) {
  for(let j=1;j<outer.length;j++) {
    k.quad(k.at(f,...outer[j-1],d0),k.at(f,...outer[j],d0),
      k.at(f,...inner[j],d1),k.at(f,...inner[j-1],d1),mat,f.n);
  }
}

function largeWindow(k: Kit,f: Frame,low: number,spring: number,top: number,half: number,memorial: boolean) {
  const drawing: [number,number,number,string][]=[
    [half+.29,top+.34,.23,light],[half+.20,top+.25,.30,carved],
    [half+.13,top+.16,.15,shadow],[half+.05,top+.07,.19,carved],
    [half,top,.09,light],[half-.13,top-.18,-.11,carved],
  ];
  let rim=lancet(center,low-.08,drawing[0][0],spring,drawing[0][1]),depth=drawing[0][2];
  for(const [radius,apex,d,mat] of drawing.slice(1)) {
    const inside=lancet(center,low,radius,spring,apex);
    mould(k,f,rim,inside,depth,d,mat);
    rim=inside;depth=d;
  }
  panel(k,f,rim,-.36,memorial ? glass : 'paint:#33393a');
  mould(k,f,rim,rim,depth,-.36,shadow);
  const radius=half-.13,pitch=radius/2,left=center-radius;
  const pigments=['paint:#37313b','paint:#29333c','paint:#454340'];
  for(let j=0;j<4;j++) {
    const x=left+(j+.5)*pitch;
    // Small leaded quarries break up the blue-black glass below the tracery.
    if (memorial) {
      for(let row=0;row<15;row++) {
        const y=low+.16+row*.282;
        for(let col=-1;col<=1;col++) {
          const t=x+col*.165+((row%2)-.5)*.029;
          const mat=pigments[(j*7+row*2+col+4)%3];
          panel(k,f,[[t-.067,y],[t,y+.12],[t+.065,y],[t,y-.11]],-.346,mat);
        }
      }
    }
    for(const y of [low+.73,low+2.34,low+3.81]) stroke(k,f,[x-pitch*.45,y],[x+pitch*.45,y],.026,-.27,lead);
    const head=lancet(x,spring-.39,pitch*.50,spring-.08,spring+.37);
    mould(k,f,head,lancet(x,spring-.39,pitch*.50-.049,spring-.08,spring+.21),-.015,-.12,carved);
  }
  // Give the three stone mullions their visible front arris and bevelled sides.
  for(let j=1;j<=3;j++) {
    const x=left+j*pitch,h=spring+.03;
    const stations: V2[]=[[x-.057,-.22],[x-.037,-.020],[x,.082],[x+.037,-.020],[x+.057,-.22]];
    for(let i=1;i<stations.length;i++) {
      const [t0,d0]=stations[i-1],[t1,d1]=stations[i];
      k.quad(k.at(f,t0,low,d0),k.at(f,t1,low,d1),k.at(f,t1,h,d1),k.at(f,t0,h,d0),carved,f.n);
    }
  }
  for(const y of [low+1.60,low+3.13]) k.boxF(f,left,y,2*radius,.085,-.23,-.030,carved);
  // The two mirrored, ogee-shaped heads are visible in both south photographs.
  const curve=(a: V2,b: V2,c: V2,d: V2,width: number)=>{
    let previous=a;
    for(let i=1;i<=10;i++) {
      const t=i/10,u=1-t;
      const q:V2=[0,1].map(v=>u**3*a[v]+3*u*u*t*b[v]+3*u*t*t*c[v]+t**3*d[v]) as V2;
      stroke(k,f,previous,q,width,-.135,carved);
      previous=q;
    }
  };
  if (memorial) {
    for(const side of [-1,1]) {
      const point=(x: number,y: number): V2=>[center+side*x,y];
      curve(point(0,spring+.02),point(.07,spring+.87),point(.46,spring+.98),point(.68,top-.66),.067);
      curve(point(.68,top-.66),point(.80,spring+1.26),point(1.23,spring+.54),point(1.28,spring-.02),.059);
      curve(point(.66,spring-.02),point(.65,spring+.48),point(.91,spring+.46),point(.75,spring+.93),.055);
      curve(point(.66,spring-.02),point(.63,spring+.41),point(.38,spring+.55),point(.39,spring+.84),.045);
    }
  }
  if (!memorial) {
    for (const sign of [-1,1]) {
      const outer=lancet(center+sign*.46,spring+.14,.31,spring+.63,top-.43);
      const inner=lancet(center+sign*.46,spring+.14,.26,spring+.63,top-.55);
      mould(k,f,outer,inner,-.115,-.15,carved);
    }
  }
  const sillFrame={...f,o:f.o.clone().addScaledVector(up,low-8.98)};
  dressedCourses(k,sillFrame,center,-.02,[
    [7.88,3.57,.24,carved],[7.98,3.68,.41,shadow],[8.14,3.68,.41,light],
    [8.35,3.34,.22,carved],[8.46,3.34,.22,light],[8.51,2.98,.31,light],[8.98,2*radius,.015,carved],
  ]);
  for(const [t,w] of [[2.88,1.26],[7.76,.80]]) {
    k.boxF(sillFrame,t,7.55,w,.16,.006,.18,carved);
    k.boxF(sillFrame,t,7.71,w,.09,.006,.25,light);
  }
}

function belfryWindow(k: Kit,f: Frame,low: number,spring: number,top: number,half: number) {
  const opening=lancet(center,low,half,spring,top);
  panel(k,f,opening,-.27,dark);
  mould(k,f,lancet(center,low-.17,half+.30,spring,top+.39),
    lancet(center,low-.14,half+.20,spring,top+.26),.055,.20,light);
  mould(k,f,lancet(center,low-.14,half+.20,spring,top+.26),opening,.20,.12,carved);
  mould(k,f,opening,opening,.12,-.27,shadow);
  k.boxF(f,center-half-.23,low-.29,2*half+.46,.18,-.18,.36,light);
  const w=2*half/4;
  for(let j=1;j<4;j++) {
    const t=center-half+j*w;
    const ribs: V2[]=[[t-.073,-.14],[t-.046,-.025],[t,.054],[t+.046,-.025],[t+.073,-.14]];
    for(let p=1;p<ribs.length;p++) {
      const [x,d]=ribs[p-1],[x1,d1]=ribs[p];
      k.quad(k.at(f,x,low,d),k.at(f,x1,low,d1),k.at(f,x1,spring-.18,d1),
        k.at(f,x,spring-.18,d),carved,f.n);
    }
  }
  for(let j=0;j<4;j++) {
    const t=center-half+(j+.5)*w;
    const outerHead=lancet(t,low,w/2,spring-.20,spring+.38);
    const innerHead=lancet(t,low,w/2-.055,spring-.20,spring+.22);
    mould(k,f,outerHead,innerHead,-.09,-.13,light);
    const mid=spring+.33+(.5-Math.abs(j-1.5)/3)*(top-spring)*.65;
    const sky=lancet(t,spring+.17,w*.35,spring+.38,mid);
    for(let q=1;q<sky.length;q++) stroke(k,f,sky[q-1],sky[q],.042,-.10,light);
  }
  for(const sign of [-1,1]) stroke(k,f,[center+sign*half*.45,spring+.38],[center+sign*.09,top-.25],.065,-.07,carved);
}

function clock(k: Kit,f: Frame) {
  const y=21.63,r=1.72,d=.095;
  const circle=(radius: number): V2[]=>Array.from({length:72},(_,i)=>{
    const a=i*Math.PI/36;return [center+Math.sin(a)*radius,y+Math.cos(a)*radius];
  });
  for(const radius of [r,r-.31]) panel(k,f,circle(radius),d,bronze,[circle(radius-.028)]);
  const numerals=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<12;i++) {
    const angle=i*Math.PI/6, dx=Math.cos(angle),dy=-Math.sin(angle);
    const at=(u: number,v: number): V2=>[center+Math.sin(angle)*(r-.16+v)+dx*u,y+Math.cos(angle)*(r-.16+v)+dy*u];
    const numeral=numerals[i],pitch=.135;
    for (const [j,ch] of [...numeral].entries()) {
      const t=(j-(numeral.length-1)/2)*pitch;
      const line=(a: number,h: number,b: number,h1: number)=>stroke(k,f,at(t+a,h),at(t+b,h1),.032,d+.019,gold);
      if(ch==='I') line(0,-.115,0,.115);
      else if(ch==='V'){line(-.054,.115,0,-.115);line(0,-.115,.054,.115);}
      else {line(-.051,.115,.051,-.115);line(-.051,-.115,.051,.115);}
    }
  }
  for(const [a,len,width] of [[-51,1.19,.075],[185,1.62,.050]]) {
    const s=Math.sin(a*Math.PI/180),c=Math.cos(a*Math.PI/180);
    panel(k,f,[[center-c*width,y+s*width],[center+s*len,y+c*len],[center+c*width,y-s*width],
      [center-s*.17,y-c*.17]],.164,gold);
  }
  panel(k,f,circle(.105),.18,bronze);
  for(const t of [center-1.90,center+1.90]) for(const lo of [17.32,22.38]) {
    panel(k,f,lancet(t,lo,.16,lo+.88,lo+1.13),.088,light);
    panel(k,f,lancet(t,lo+.08,.077,lo+.88,lo+1.01),.097,dark);
  }
}

function pinnacle(k: Kit,f: Frame,t: number,d: number,bottom: number,top: number,half: number) {
  const axis=k.at(f,t,0,d), h=top-bottom, base={cx:axis.x,cz:axis.z,w:2*half,d:2*half};
  k.box(base,bottom,bottom+h*.48,carved);
  for(const side of ['+z','-z','+x','-x'] as const) {
    const cheek=k.side(base,side), c=cheek.len/2;
    panel(k,cheek,lancet(c,bottom+.10,half*.54,bottom+h*.34,bottom+h*.43),.015,shadow);
    panel(k,cheek,[[0,bottom+h*.39],[c,bottom+h*.56],[cheek.len,bottom+h*.39]],.036,light);
  }
  // The roof helper's default 20 cm eave is wider than some individual
  // crockets. Use their actual stone profiles, including on the finials.
  k.pyramid({...base,w:half*2.16,d:half*2.16},bottom+h*.48,top-.16,carved,.015);
  for(let row=0;row<5;row++) {
    const frac=row/5, y=bottom+h*(.55+.38*frac), r=half*(.90-.75*frac), size=half*(.34-.14*frac);
    for(const sx of [-1,1]) for(const sz of [-1,1]) {
      const x=axis.x+sx*r,z=axis.z+sz*r;
      k.pyramid({cx:x,cz:z,w:size,d:size},y,y+size*1.85,light,.012);
    }
  }
  if(h>8) {
    for(const sx of [-1,1]) for(const sz of [-1,1]) {
      const spirelet={cx:axis.x+sx*half*.83,cz:axis.z+sz*half*.83,w:half*.37,d:half*.37};
      k.box(spirelet,bottom+h*.42,bottom+h*.55,carved);
      k.pyramid(spirelet,bottom+h*.55,bottom+h*.66,light,.012);
    }
  }
  k.finial(axis.x,top-.18,axis.z,.18,light);
}

// The weathered setbacks are visible from below on the Front Campus approach.
// Each course shares its footprint with the next, including its sloping returns.
type Course = [height: number, width: number, depth: number, material: string];
function dressedCourses(k: Kit,f: Frame,t: number,back: number,profile: Course[]) {
  for(let i=1;i<profile.length;i++) {
    const [y0,w0,d0]=profile[i-1], [y1,w1,d1,mat]=profile[i];
    const lower=[k.at(f,t-w0/2,y0,back),k.at(f,t-w0/2,y0,d0),k.at(f,t+w0/2,y0,d0),k.at(f,t+w0/2,y0,back)];
    const upper=[k.at(f,t-w1/2,y1,back),k.at(f,t-w1/2,y1,d1),k.at(f,t+w1/2,y1,d1),k.at(f,t+w1/2,y1,back)];
    for(let j=0;j<3;j++) k.quad(lower[j],lower[j+1],upper[j+1],upper[j],mat);
  }
}

// Straight jamb stones carry the moulded head. Only the head has radiating ribs.
function archMouth(k: Kit,f: Frame,outer: V2[],hoodProjection=0) {
  const spring=2.91;
  const extra=(half: number)=>hoodProjection*(half-1.95)/(3.03-1.95);
  const profiles: [half: number,top: number,depth: number,mat: string][]=[
    [3.03,7.06,.18,carved],[2.98,7.01,.27,light],[2.91,6.94,.27,carved],
    [2.85,6.88,.13,shadow],[2.76,6.79,.12,carved],[2.69,6.72,.19,light],
    [2.62,6.65,.17,carved],[2.56,6.58,.055,shadow],[2.46,6.49,.06,carved],
    [2.39,6.42,.13,light],[2.32,6.35,.105,carved],[2.25,6.28,-.015,shadow],
    [2.16,6.18,.008,carved],[2.08,6.09,.039,light],[1.95,5.96,-.08,carved],
  ];
  let head=outer.slice(1,-1),depth=profiles[0][2]+extra(3.03);
  if (hoodProjection) mould(k,f,outer,outer,0,depth,carved);
  for(const [half,top,d,mat] of profiles.slice(1)) {
    const inner=lancet(center,spring,half,spring,top).slice(1,-1);
    mould(k,f,head,inner,depth,d+extra(half),mat);
    head=inner;
    depth=d+extra(half);
  }
  for(const sign of [-1,1]) {
    const outerT=center+sign*3.03,innerT=center+sign*1.95;
    const face=(height: number,relief: number)=>[
      k.at(f,outerT,height,.18+relief+extra(3.03)),k.at(f,center+sign*2.82,height,.19+relief+extra(2.82)),
      k.at(f,center+sign*2.15,height,.055+relief+extra(2.15)),k.at(f,innerT,height,-.08+relief),
    ];
    const courses: [number,number][]=[[0,0],[.64,0],[.65,-.011],[.665,0],[1.49,0],
      [1.50,-.013],[1.515,0],[2.38,0],[2.39,-.012],[2.405,0],[spring,0]];
    for(let i=1;i<courses.length;i++) {
      const lower=face(...courses[i-1]),upper=face(...courses[i]);
      for(let j=0;j<3;j++) k.quad(lower[j],lower[j+1],upper[j+1],upper[j],carved,f.n);
    }
    const springPoint=(half: number,d: number)=>k.at(f,center+sign*half,spring,d);
    const jamb=face(spring,0),edge=profiles.map(([half,,d])=>springPoint(half,d+extra(half)));
    // The crown has deeper grooves than the jamb. Close the little end faces
    // over each section so the springing also reads when viewed from below.
    for(let i=1;i<edge.length;i++) {
      const interpolate=(half: number)=>{
        const widths=[3.03,2.82,2.15,1.95];
        const j=widths.findIndex((w,n)=>n<3 && half<=w && half>=widths[n+1]);
        return jamb[j].clone().lerp(jamb[j+1],(widths[j]-half)/(widths[j]-widths[j+1]));
      };
      k.quad(interpolate(profiles[i-1][0]),edge[i-1],edge[i],interpolate(profiles[i][0]),shadow);
    }
    // Paired label stops just outside the springing are visible in both photographs.
    dressedCourses(k,f,outerT+sign*.075,.012,[
      [2.64,.14,.12,carved],[2.71,.23,.18,carved],[2.85,.29,.26,carved],
      [2.87,.36,.30,light],[2.94,.36,.30,light],[3.03,.24,.20,carved],
    ]);
  }
}

// Carry the underside to the actual far opening. Fine transverse joints recede
// into the stone, keeping the photographed clear width at both ends.
function passageLining(k: Kit,f: Frame,portal: V2[],back: (t: number,y: number)=>Vector3) {
  const normal=portal.map((p,i): V2=>{
    const a=portal[i-1] ?? p,b=portal[i+1] ?? p;
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    return [-dy/length,dx/length];
  });
  const section=(along: number,recess: number)=>portal.map(([t,y],i)=>{
    const x=t+normal[i][0]*recess,h=y+normal[i][1]*recess;
    return k.at(f,x,h,-.08).lerp(back(x,h),along);
  });
  const jointFractions: number[]=[.12,.28,.44,.60,.76,.90];
  const stations: V2[]=[[0,0]];
  for(const v of jointFractions) stations.push([v-.002,0],[v,.014],[v+.002,0]);
  stations.push([1,0]);
  let near=section(0,0);
  for(const [along,recess] of stations.slice(1)) {
    const far=section(along,recess);
    for(let i=1;i<portal.length;i++) {
      const mat=i===1 || i===portal.length-1 ? 'ashlar:#b8ad96' : 'concrete:#cabd9f';
      k.quad(near[i-1],near[i],far[i],far[i-1],mat);
    }
    near=far;
  }
}


// Mutovkin's approach and Eckert's ceiling plate show four banks of fan ribs
// meeting at a central boss. Coordinates follow the existing clear passage.
function passageDetail(k: Kit,f: Frame,back: (t: number,y: number)=>Vector3) {
  const half=1.95,spring=2.91,rise=5.96-spring;
  const radius=(half*half+rise*rise)/(2*half),angle=Math.atan2(rise,radius-half);
  const along=(x: number,y: number,t: number)=>k.at(f,x,y,-.08).lerp(back(x,y),t);
  const surface=(s: number,t: number,relief: number)=>{
    const a=angle*(1-Math.abs(s));
    const x=Math.sign(s)*(half-radius*(1-Math.cos(a)))*(1-relief/half);
    return along(center+x,spring+radius*Math.sin(a)-relief*.65,t);
  };
  // Each rib has a ridge between its two bevelled stone faces.
  const rib=(curve: V2[],width: number)=>{
    for(let i=1;i<curve.length;i++) {
      const [s,t]=curve[i-1],[u,v]=curve[i];
      const dx=(u-s)*3.70,dz=(v-t)*7.45,m=Math.hypot(dx,dz);
      if(m<.00001) continue;
      const ds=-dz/m*width/7.40,dt=dx/m*width/14.90;
      const p=surface(s,t,.063),q=surface(u,v,.063);
      k.quad(surface(s-ds,t-dt,.031),surface(u-ds,v-dt,.031),q,p,carved);
      k.quad(p,q,surface(u+ds,v+dt,.031),surface(s+ds,t+dt,.031),light);
    }
  };
  for(const end of [.072,.928]) for(const side of [-1,1]) {
    const direction=end<.5?1:-1;
    const fan=(ray: number,v: number): V2=>{
      const a=ray*Math.PI/12;
      return [side*(1-v*(1-.60*Math.sin(a))),end+direction*.423*Math.sin(a)*v*v];
    };
    for(let ray=0;ray<=6;ray++) {
      rib(Array.from({length:9},(_,j)=>fan(ray,j/8)),.058);
    }
    for(const v of [.49,.77,1]) {
      rib(Array.from({length:7},(_,j)=>fan(j,v)),.043);
    }
  }
  // Geometric tracery in the crown panel and the central hanging lamp.
  for(const sign of [-1,1]) {
    rib([[0,.10],[sign*.25,.32],[0,.50],[sign*.25,.68],[0,.90]],.048);
    for(const t of [.32,.50,.68]) {
      const s=sign*.24;
      rib([[s-.115,t],[s,t-.058],[s+.115,t],[s,t+.058],[s-.115,t]],.039);
    }
  }
  const boss=surface(0,.50,.015);
  k.box({cx:boss.x,cz:boss.z,w:.17,d:.17},5.878,5.946,bronze);
  k.box({cx:boss.x,cz:boss.z,w:.102,d:.102},5.817,5.878,'paint:#8e886f');

  for(const side of [-1,1]) {
    const x=center+side*half,a=along(x,0,0),b=along(x,0,1);
    const wall=k.edge(a.x,a.z,b.x,b.z,[-side,0]);
    const start=.80,width=wall.len-2*start;
    k.boxF(wall,start,.32,width,2.54,.018,.050,'concrete:#d1c4a8');
    k.boxF(wall,.18,.012,wall.len-.36,.105,.018,.37,carved);
    // The distant inscription reads as dense engraved columns. No names are
    // synthesized. The letterforms and heraldry are outside this representation.
    for(let col=0;col<4;col++) for(let row=0;row<27;row++) {
      const t=start+.15+col*(width-.24)/4,y=.57+row*.061;
      const length=(width-.30)/4*(.68+.20*((row*7+col*11)%9)/8);
      for(let piece=0;piece<3;piece++) panel(k,wall,
        rect(t+piece*length/3,y,length/3-.032,.010),.055,'paint:#a69b86');
    }
    for(const t of [wall.len*.29,wall.len*.71])
      panel(k,wall,[[t-.12,2.77],[t+.12,2.77],[t+.095,2.61],[t,2.52],[t-.095,2.61]],.061,carved);
  }
}

function buttresses(k: Kit,f: Frame) {
  for(const [side,t] of [[-1,2.19],[1,9.84]]) {
    // Fore and lateral projections have separate axes on the OSM plan.
    dressedCourses(k,f,t,-.15,[
      [0,1.77,1.59,carved],[.24,1.77,1.59,carved],[.39,1.60,1.50,light],
      [.45,1.67,1.54,carved],[.52,1.67,1.54,carved],[.62,1.51,1.44,light],
      [1.34,1.51,1.44,field],[1.38,1.60,1.50,shadow],[1.48,1.78,1.63,carved],
      [1.57,1.78,1.63,light],[1.89,1.40,1.40,carved],[1.92,1.49,1.46,shadow],
      [2.01,1.49,1.46,light],[2.06,1.27,1.32,carved],
    ]);
    for(const [low,high,w,projection,mat] of [
      [2.06,14.11,1.27,1.32,field],[14.11,19.46,1.04,1.02,field],
      [19.46,29.74,.86,.78,carved],[29.74,33.58,.75,.58,carved],
    ] as const) k.boxF(f,t-w/2,low,w,high-low,-.15,projection,mat);
    for(const [low,half,rise,d] of [[13.84,.69,1.28,1.34],[19.16,.60,1.11,1.04],[29.39,.49,.96,.80],[33.18,.43,.92,.60]]) {
      const tri:V2[]=[[t-half,low],[t,low+rise],[t+half,low]];
      panel(k,f,tri,d+.014,field);
      for(let j=1;j<tri.length;j++) {
        const a=tri[j-1],b=tri[j];
        k.quad(k.at(f,...a,d+.05),k.at(f,...b,d+.05),k.at(f,...b,d-.33),k.at(f,...a,d-.33),shadow,up);
        stroke(k,f,a,b,.067,d+.063,light);
      }
      if(low>18) panel(k,f,lancet(t,low+.03,.13,low+.31,low+.54),d+.026,shadow);
    }
    let last=.04;
    for(const [y,width] of [[13.43,1.50],[18.26,1.26],[28.49,1.02],[32.84,.85]]) {
      const edge=side<0 ? 1.50-width : 10.45;
      k.boxF(f,edge,last,width,y-last,-1.31,-.08,field);
      k.boxF(f,edge-.045,y,width+.09,.29,-1.36,.035,carved);
      last=y+.29;
    }
    const highAxis=side<0 ? 2.00 : 9.43;
    pinnacle(k,f,highAxis,-.53,33.49,43.5,.46);
    pinnacle(k,f,side<0 ? 1.01 : 10.9,-.09,33.18,37.63,.24);
  }
}

function crown(k: Kit,f: Frame,start: number,end: number) {
  // Perforated stone screen and notched merlons between the front pinnacles.
  const screenBase=33.45,screenTop=35.40;
  const screens:V2[][]=[];
  for(let j=0;j<8;j++) {
    const t=start+(j+.5)*(end-start)/8;
    screens.push(lancet(t,33.75,.26,34.53,35.02));
  }
  panel(k,f,rect(start,screenBase,end-start,screenTop-screenBase),-.16,carved,screens);
  for(const opening of screens) mould(k,f,opening,opening,-.16,-.39,shadow);
  for(let j=0;j<5;j++) {
    const t=start+j*(end-start)/5;
    k.boxF(f,t,screenTop,.79,1.02,-.46,-.17,carved);
    k.boxF(f,t-.045,36.42,.88,.16,-.48,-.13,light);
  }
  for(let j=0;j<17;j++) {
    const t=center-2.58+j*.322, y=32.70;
    const diamond:V2[]=[[t-.14,y],[t,y+.17],[t+.14,y],[t,y-.17],[t-.14,y]];
    for(let n=0;n<4;n++)stroke(k,f,diamond[n],diamond[n+1],.042,.059,light);
  }
}

/** Centre the south facade's local coordinates on a measured edge. */
function atCentre(k: Kit, edge: Frame, station = edge.len / 2): Frame {
  return { ...edge, o: k.at(edge, station - center, 0) };
}

// The turret on the west flank projects in front of the plain clock stage.
// Back Campus shows its cap, two levels of slits and the shaft above the screen.
function westTurret(k: Kit, f: Frame) {
  const axis = center + 2.48;
  const outline: V2[] = [[-.68,0],[-.66,.45],[-.39,.80],[.39,.80],[.66,.45],[.68,0]];
  const rings: [number,number,number,string][] = [
    [8.35,.94,.75,field],[16.10,.94,.75,field],[16.25,1.05,.86,carved],
    [16.44,1.05,.86,light],[16.53,.93,.78,shadow],[18.94,.93,.78,field],
    [19.07,1.07,.94,carved],[19.23,1.07,.94,light],[19.32,.96,.87,shadow],
    [20.71,.96,.87,carved],[20.84,1.07,1.00,light],[21.65,.12,.10,carved],
  ];
  const points = ([y,w,d]: [number,number,number,string]) =>
    outline.map(([t,p])=>k.at(f,axis+t*w,y,p*d));
  for(let i=1;i<rings.length;i++) {
    const a=points(rings[i-1]),b=points(rings[i]);
    for(let j=1;j<a.length;j++) k.quad(a[j-1],a[j],b[j],b[j-1],rings[i][3]);
  }
  for(const [y,h,d,w] of [[16.85,1.00,.635,.19],[19.48,.87,.708,.18]]) {
    panel(k,f,lancet(axis,y,w/2,y+h*.78,y+h),d,dark);
  }
}

function lateralBelfry(k: Kit,f: Frame,side: 'west'|'east') {
  // The Pearson plate puts the east opening slightly north of the chord
  // midpoint and its sill above the west sill. Keep the shaft on its City edge.
  const east=side==='east', offset=east ? .70 : 0, sill=east ? 26.02 : 25.71;
  const half=f.len/2, low=25.24, bell=lancet(center+offset,sill,1.33,29.00,31.29);
  panel(k,f,rect(center-half,low,f.len,33.45-low),0,field,[bell]);
  belfryWindow(k,{...f,o:k.at(f,offset,0)},sill,29.00,31.29,1.33);
  for(const [y,h,d] of [[25.28,.20,.20],[32.23,.16,.20],[33.07,.28,.27]]) {
    k.boxF(f,center-half+.09,y,f.len-.18,h,-.04,d,carved);
  }
  crown(k,f,center-half+.25,center+half-.25);
  if(side==='west') {
    westTurret(k,f);
  } else {
    // Raysonho (2015) and Nat (2010) show the dark hopper under the upper
    // slit, followed by a short offset and a slender pipe above the Hart House roof.
    const head=center+.99,knee=center+1.64,iron='paint:#514c42';
    panel(k,f,[[head-.16,22.76],[head+.16,22.76],[head+.12,22.55],
      [head+.045,22.46],[head-.045,22.46],[head-.12,22.55]],.385,iron);
    k.boxF(f,head-.041,22.10,.082,.36,.315,.397,iron);
    stroke(k,f,[head,22.10],[knee,21.48],.082,.396,iron);
    k.boxF(f,knee-.041,12.22,.082,9.26,.316,.399,iron);
    // Pearson's east face has a single vertical stack of narrow slots.
    // The projecting masonry of Hart House masks this flank at ground level.
    for(const y of [17.58,23.11]) {
      panel(k,f,lancet(center+1.23,y,.105,y+.85,y+1.02),.30,shadow);
      panel(k,f,lancet(center+1.23,y+.06,.058,y+.83,y+.93),.312,dark);
    }
  }
}

const model: BuildingModel={
  name:"Soldiers' Tower",
  views:[
    {label:'Front Campus side, Gatorfan252525, July 2024',ref:'../map-pipeline/reference/photos/soldiers-tower/south-july-2024.jpg',
      cam:[929.699,1.648,1010.530],look:[931.047,17.505,950.400],fov:32.690,imageSize:[960,1280]},
    {label:'South approach, Robert Taylor, May 1974',ref:'../map-pipeline/reference/photos/soldiers-tower/taylor-1974.jpg',
      cam:[934.228,1.617,1005.556],look:[935.726,18.361,950.400],fov:31.308,imageSize:[960,1463]},
    {label:'Southeast approach, Sarbjit Bahga, June 2018',ref:'../map-pipeline/reference/photos/soldiers-tower/bahga-southeast.jpg',
      cam:[931.704,1.622,1005.139],look:[931.955,9.671,950.400],fov:46.162,imageSize:[960,1344]},
    {label:'North passage and west turret from Back Campus, Mario, 2006',ref:'../map-pipeline/reference/photos/soldiers-tower/back-campus-2006.jpg',
      cam:[849.6387,1.6531,811.5539],look:[930.4,21.8,945],fov:10.43,imageSize:[360,580]},
    {label:'West belfry from University College tower, A J Butler, 1987',ref:'../map-pipeline/reference/photos/soldiers-tower/butler-1987.jpg',
      cam:[877.8232,35.1228,1040.4418],look:[930.2,27,947.2],fov:12.4,imageSize:[430,690]},
    {label:'East belfry above Hart House, Alfred Pearson, 1925',ref:'../map-pipeline/reference/photos/soldiers-tower/pearson-1925.jpg',
      cam:[981.0780,1.6537,994.5283],look:[931,21.8,946.6],fov:25.2,imageSize:[440,640]},
    {label:'North passage and fan vault, Sergei Mutovkin, 2001',ref:'../map-pipeline/reference/photos/soldiers-tower/mutovkin-passage-2001.jpg',
      cam:[930.8121,1.6045,938.5635],look:[932.0869,13.599,966.0317],fov:55.3,imageSize:[480,640]},
    {label:'East wall from street height, Raysonho, 2015',ref:'../map-pipeline/reference/photos/soldiers-tower/raysonho-east-2015.jpg',
      cam:[953.5031,1.8785,968.3065],look:[938.1174,22.9162,953.4508],fov:21.55,imageSize:[420,634]},
  ],
  facades:[{label:'South tower face and memorial arch',a:[926.50,950.40],b:[935.70,950.40],photos:3},
    {label:'Back Campus north passage, window and clock',a:[927.02,942.79],b:[934.59,943.05],photos:2},
    {label:'West belfry and stone turret above the memorial screen',a:[927.02,942.79],b:[926.79,949.75],photos:2},
    {label:'East belfry and hopper above Hart House',a:[934.55,944.39],b:[934.49,947.13],photos:3},
    {label:'East upper shaft, south of the City step',a:[934.29,947.14],b:[934.2521,948.35],photos:2}],
  build(k,ctx) {
    const f=k.edge(west,frontZ,937.10,frontZ,[0,1]), ring=ctx.parts[0].r[0];
    const core:V2[]=Array.from({length:ring.length/2},(_,i)=>[ring[2*i],ring[2*i+1]]);
    // Both portal mouths join the same lining. The City ring sets the faces behind the buttresses.
    const portal=lancet(center,0,1.95,2.91,5.96);
    const outer=lancet(center,0,3.03,2.91,7.06);
    const ringLimit=ctx.parts[0].h, rearA=core[1],rearB=core[2];
    const rearLine=k.edge(...rearB,...rearA,[0,-1]);
    const middle=((west+center)-rearB[0])/rearLine.u.x;
    const north=atCentre(k,rearLine,middle);
    const back=(t:number,y:number)=>k.at(north,2*center-t,y,-.08);
    const left=center-middle, right=left+rearLine.len;
    const northWindow=lancet(center,8.23,1.49,13.18,15.48);
    const northBell=lancet(center,25.71,1.33,29,31.29);
    panel(k,north,[[left,0],...outer,[right,0],[right,33.45],[left,33.45]],0,field,[northWindow,northBell]);
    for(let i=0;i<core.length-1;i++) {
      if(i===1) continue;
      const edge=k.edge(...core[i],...core[i+1]);
      panel(k,edge,rect(0,0,edge.len,25.24),0,field);
    }
    const westSide=atCentre(k,k.edge(...rearA,...core[0],[-1,0]));
    const eastSide=atCentre(k,k.edge(...core[core.length-1],...rearB,[1,0]));
    lateralBelfry(k,westSide,'west');
    lateralBelfry(k,eastSide,'east');
    // The 2001 close approach distinguishes the forward hood from the inner
    // lip. Its outer crown sits about 0.98 m in front of the registered wall.
    archMouth(k,north,outer,.80);
    largeWindow(k,north,8.23,13.18,15.48,1.49,false);
    belfryWindow(k,north,25.71,29.00,31.29,1.33);
    clock(k,north);
    buttresses(k,north);
    crown(k,north,2.46,9.12);
    for(const [y,w,h,d] of [[25.28,5.88,.20,.20],[32.23,5.62,.16,.20],[33.07,7.50,.28,.27]])
      k.boxF(north,center-w/2,y,w,h,-.04,d,carved);
    k.face(core.map(([x,z])=>new Vector3(x,ringLimit,z)),field,up);
    const wallLeft=1.40,wallRight=10.60,top=33.45;
    const lowWindow=lancet(center,8.98,1.47,13.55,15.78),bell=lancet(center,25.71,1.33,29.00,31.29);
    panel(k,f,[[wallLeft,0],...outer,[wallRight,0],[wallRight,top],[wallLeft,top]],0,field,[lowWindow,bell]);
    // Close the brief transition to the original City side planes.
    for(const [t,p,sign] of [[wallLeft,core[0],-1],[wallRight,core[core.length-1],1]] as [number,V2,number][]) {
      k.quad(k.at(f,t,0),new Vector3(p[0],0,p[1]),new Vector3(p[0],top,p[1]),k.at(f,t,top),field,f.u.clone().multiplyScalar(sign));
    }
    passageLining(k,f,portal,back);
    passageDetail(k,f,back);
    archMouth(k,f,outer);
    largeWindow(k,f,8.98,13.55,15.78,1.47,true);
    belfryWindow(k,f,25.71,29.00,31.29,1.33);
    clock(k,f);
    for(const [y,w,h,d] of [[25.28,5.88,.20,.20],
      [32.23,5.62,.16,.20],[33.07,8.48,.28,.27]]) k.boxF(f,center-w/2,y,w,h,-.04,d,carved);
    buttresses(k,f);
    crown(k,f,2.46,9.12);
  },
};
export default model;
