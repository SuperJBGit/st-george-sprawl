import { facadeInscription } from '../kit/facadeInscription';
import { Vector3 } from 'three';
import type { Kit, Frame } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brick='brick:#c38b73,#ad8a77', zinc='paint:#bdc4c8', concrete='concrete:#b9b7af';
const reveal='paint:#52575a', glass='glass:#52686d', frame='paint:#c4c6c3', roof='flat:#777977';
const up=new Vector3(0,1,0), down=new Vector3(0,-1,0);

function wall(k:Kit,f:Frame,t:number,end:number,y:number,top:number,d:number,mat:string){
  k.quad(k.at(f,t,y,d),k.at(f,end,y,d),k.at(f,end,top,d),k.at(f,t,top,d),mat,f.n);
}
function slab(k:Kit,x:number,xx:number,z:number,zz:number,y:number,mat:string,bottom=false){
  k.quad(new Vector3(x,y,z),new Vector3(xx,y,z),new Vector3(xx,y,zz),new Vector3(x,y,zz),mat,bottom?down:up);
}
function block(k:Kit,x:number,xx:number,z:number,zz:number,y:number,top:number,mat:string,cap?:string){
  k.box({cx:(x+xx)/2,cz:(z+zz)/2,w:xx-x,d:zz-z},y,top,mat,cap);
}
function glazing(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,bays:number,pane=glass){
  wall(k,f,a,b,y,y+h,d,pane);
  for(let i=0;i<=bays;i++){
    const t=a+(b-a)*i/bays;
    k.boxF(f,t-.035,y,.07,h,d+.012,d+.105,reveal);
  }
  for(const level of [0,.58,1])
    wall(k,f,a,b,y+h*level-.025,y+h*level+.04,d+.12,frame);
}

// Opaque liners run behind the glass. The jambs turn *into* the wall,
// leaving the pavement and the separate covered routes in front of it free.
function liner(k:Kit,f:Frame,a:number,b:number,y:number,top:number,depth:number,mat:string){
  k.boxF(f,a,y,b-a,top-y,-depth,-.038,mat);
  k.quad(k.at(f,a,y,-depth),k.at(f,b,y,-depth),k.at(f,b,top,-depth),k.at(f,a,top,-depth),
    mat,f.n.clone().negate());
  for(const t of [a,b])
    k.quad(k.at(f,t,y,-.04),k.at(f,t,y,.006),k.at(f,t,top,.006),k.at(f,t,top,-.04),mat,
      f.u.clone().multiplyScalar(t===a?-1:1));
}
// Each brick opening is cut through its own panel. The operable casement
// projects out at one jamb while the fixed glass sits behind the masonry.
function brickBay(k:Kit,f:Frame,a:number,b:number,y:number,top:number,c:number,w:number,openingLeft:boolean,d:number){
  const l=c-w/2,r=c+w/2,sill=y+.56,head=top-.48,back=d-.18;
  wall(k,f,a,b,y,sill,d,brick);wall(k,f,a,b,head,top,d,brick);
  wall(k,f,a,l,sill,head,d,brick);wall(k,f,r,b,sill,head,d,brick);
  wall(k,f,l,r,sill,head,back,'glass:#48636b');
  for(const t of [l,r])
    k.quad(k.at(f,t,sill,back),k.at(f,t,sill,d),k.at(f,t,head,d),k.at(f,t,head,back),reveal,t===l?f.u:f.u.clone().negate());
  for(const h of [sill,head])
    k.quad(k.at(f,l,h,back),k.at(f,r,h,back),k.at(f,r,h,d+.055),k.at(f,l,h,d+.055),reveal,h===sill?up:down);
  const oper=Math.min(.62,w*.42),t=openingLeft?l:r-oper;
  const hinge=d-.075,outer=d+.185;
  const p=(at:number,h:number)=>k.at(f,t+oper*at,h,openingLeft?outer+(hinge-outer)*at:hinge+(outer-hinge)*at);
  k.quad(p(0,sill+.04),p(1,sill+.04),p(1,head-.04),p(0,head-.04),'paint:#c4c7c5',f.n);
  const outerJamb=f.u.clone().multiplyScalar(openingLeft?-1:1);
  const edgeAt=openingLeft?0:1,far=p(edgeAt,sill+.04),near=k.at(f,t+oper*edgeAt,sill+.04,back);
  k.quad(near,far,far.clone().setY(head-.04),near.clone().setY(head-.04),'paint:#a6aba9',outerJamb);
  for(const h of [sill+.04,head-.04])
    k.quad(k.at(f,t,h,back),k.at(f,t+oper,h,back),p(1,h),p(0,h),reveal,h===sill+.04?down:up);
  const pane=(at:number,h:number)=>p(at,h).addScaledVector(f.n,.014);
  k.quad(pane(.095,sill+.12),pane(.905,sill+.12),pane(.905,head-.12),pane(.095,head-.12),'glass:#475d63',f.n);
}

function west(k:Kit){
  const f=k.edge(405.11,1062.55,405.28,1117.59,[-1,0]);
  // Horizontal stations digitised on the original Spadina frontal (528 px).
  const rows=[
    [95,116,148,176,201,228,242,263,284,307,331,351,392,411,430,447],
    [94,110,144,166,182,198,214,231,247,262,283,305,324,343,356,391,410,428,448],
    [79,102,127,151,169,189,210,231,250,269,289,308,326,345,361,389,412,434,450],
    [83,104,126,143,242,265,283,305,326,344,365,386,408,426,449],
    [95,109,127,144,244,258,283,307,328,344,368,387,409,430,447],
    [85,105,123,143,242,263,284,303,327,345,366,385,408,426,447],
    [82,99,126,144,242,260,284,306,326,346,367,388,410,432,448]
  ];
  const z=(pixel:number)=>(pixel-73)*f.len/386;
  const westGardenStart=z(154),westGardenEnd=z(232);
  for(const [floor,centres] of rows.entries()){
    const y=4.70+floor*3.05;
    const segments=floor>=3?[[0,westGardenStart],[westGardenEnd,f.len]]:[[0,f.len]];
    for(const [a,b] of segments){
      const cs=centres.map(z).filter(c=>c>a&&c<b);
      let prev=0;
      for(const [j,c] of cs.entries()){
        const start=j?(cs[j-1]+c)/2:a,end=j+1<cs.length?(c+cs[j+1])/2:b;
        const d=floor>=3||c>z(411)?.28:0;
        if(j && prev!==d)
          k.quad(k.at(f,start,y,0),k.at(f,start,y,d||prev),k.at(f,start,y+3.05,d||prev),
            k.at(f,start,y+3.05,0),brick,f.u.clone().multiplyScalar(d>prev?-1:1));
        if(d && floor===3)
          k.quad(k.at(f,start,y,0),k.at(f,end,y,0),k.at(f,end,y,d),k.at(f,start,y,d),brick,down);
        prev=d;
        const width=Math.min(1.73,(c-start)*1.48,(end-c)*1.48);
        brickBay(k,f,start,end,y,y+3.05,c,width,(floor+j)%3!==0,d);
      }
    }
  }
  const gardenA=1062.55+westGardenStart,gardenB=1062.55+westGardenEnd;
  for(const [a,b] of [[1062.55,gardenA],[gardenB,1117.59]]){
    slab(k,404.83,410.35,a,b,26.055,roof);

    const back=k.edge(410.34,a,410.34,b,[1,0]);
    wall(k,back,0,back.len,4.70,26.05,0,'paint:#736961');
  }
  // The garden interrupts the upper floors only. Carry the soffit and
  // inside face of the three-storey bridge through this break.
  slab(k,404.83,410.35,1062.55,1117.59,4.70,concrete,true);
  const lowerBack=k.edge(410.34,gardenA,410.34,gardenB,[1,0]);
  wall(k,lowerBack,0,lowerBack.len,4.70,13.87,0,'paint:#736961');
  slab(k,404.83,410.35,gardenA,gardenB,13.87,concrete);
  const retA=k.edge(404.83,gardenA,410.35,gardenA,[0,1]);
  const retB=k.edge(404.83,gardenB,410.35,gardenB,[0,-1]);
  for(const rt of [retA,retB])wall(k,rt,0,rt.len,13.87,26.05,0,'concrete:#a8a390');
  k.boxF(f,westGardenStart,13.87,westGardenEnd-westGardenStart,.91,-.12,.22,concrete);
  const inner=k.edge(410.33,gardenA,410.33,gardenB,[-1,0]);
  glazing(k,inner,0,inner.len,13.92,3.15,0,5);
  k.boxF(inner,0,16.94,inner.len,.19,.12,.27,zinc);
  slab(k,410.37,421.85,gardenA,gardenB,15.02,roof);
  const grade=k.edge(406.98,1062.63,407.14,1117.48,[-1,0]);
  glazing(k,grade,1.35,grade.len-.3,.12,4.52,0,24);
  // v3–5. Preserve both ends of the existing glazing. The short solid
  // return meets the first mullion, not a new strip of storefront glass.
  liner(k,grade,1.35,grade.len-.3,.025,4.70,.22,reveal);
  block(k,405.22,407.206,1062.62,1063.98,.025,4.70,concrete);
  // Interior closure at the blind southern edge only. No openings or
  // cladding are inferred on the Koffler side.
  block(k,407.145,410.825,1116.96,1117.183,.025,4.70,reveal);
  const inside=k.edge(407.215,1074.19,410.37,1074.19,[0,-1]);
  wall(k,inside,0,inside.len,.025,4.70,0,reveal);
  for(const t of [1,13.2,24.5,39.9,51.8]){
    const p=k.at(f,t,0,-.88);
    block(k,p.x-.27,p.x+.27,p.z-.39,p.z+.39,.04,4.69,concrete);
  }
}
function east(k:Kit){
  const f=k.edge(428.73,1062.66,428.79,1125.95,[1,0]),count=22,pitch=f.len/count;
  const a=pitch*11,b=pitch*16,base=6.49,storey=2.84;
  for(let col=0;col<count;col++){
    const t=col*pitch;
    for(let floor=0;floor<7;floor++){
      if(col>=11&&col<16&&floor<3)continue;
      const y=base+floor*storey;
      wall(k,f,t,t+pitch,y,y+storey,0,zinc);
      wall(k,f,t+.14,t+pitch-.11,y+.59,y+storey-.21,.018,'glass:#6b7a80');
      k.boxF(f,t+.06,y,.09,storey,.025,.17,frame);
      k.boxF(f,t+.09,y+.52,pitch-.17,.09,.033,.14,reveal);
      const vent=(col+floor)%3===1;
      wall(k,f,t+pitch*(vent?.68:.78),t+pitch-.20,y+.69,y+storey-.29,.047,vent?'paint:#555e63':'glass:#99a6aa');
    }
  }
  const z0=1062.66+a,z1=1062.66+b,top=base+3*storey;
  const inner=k.edge(424.02,z0,424.02,z1,[1,0]);
  // The gallery is open in front of a horizontal glazed rear wall. A dark
  // spandrel and the rail on the terrace preserve the depth in the oblique.
  glazing(k,inner,0,inner.len,base+.24,top-base-.26,0,8);
  wall(k,inner,0,inner.len,base+4.05,base+5.13,.15,'paint:#435054');
  k.boxF(f,a+.08,base+1.07,b-a-.16,.055,-.23,-.14,frame);
  for(let z=a+.22;z<b-.1;z+=1.22)k.boxF(f,z,base+.89,.035,.19,-.22,-.17,frame);
  for(const y of [base+2.89,base+5.73])
    k.boxF(inner,0,y,inner.len,.42,.06,.28,zinc);
  for(const [z,nz] of [[z0,1],[z1,-1]]){
    const side=k.edge(424.04,z,428.80,z,[0,nz]);
    wall(k,side,0,side.len,base,top,0,'paint:#ece9e0');
  }
  slab(k,424.02,428.80,z0,z1,base,concrete);
  slab(k,424.02,428.80,z0,z1,top-.014,'paint:#e5e2da',true);
  k.boxF(f,a,base+.015,b-a,.88,-.26,.10,'concrete:#c4c1b8');
  k.ngon(426.98,(z0+z1)/2,.25,base+.02,top-.03,concrete,16);
  slab(k,424.06,428.74,1062.66,1125.94,26.375,roof);
  slab(k,424.06,428.74,1062.66,1125.94,base-.012,concrete,true);
  const lower=k.edge(425.81,1067.01,425.86,1124.36,[1,0]);
  glazing(k,lower,0,lower.len,.10,5.88,0,24);
  for(const [t,w] of [[5.3,3.2],[21.8,4.4],[39.8,3.6]]){
    k.boxF(lower,t,.09,w,6.22,.14,1.12,'concrete:#c4c2b9');
  }
  k.boxF(lower,21.75,3.42,18.05,.35,.14,1.28,concrete);
  k.boxF(lower,40.01,.10,10.78,2.18,.13,.71,'concrete:#b9b3a8');
  for(const z of [1065.13,1078.21,1092.18,1103.22,1116.01])
    k.ngon(426.52,z,.29,.04,base-.03,concrete,12);
  liner(k,lower,0,lower.len,.025,base-.012,.15,reveal);
  const lowWing=k.edge(428.72,1063.15,428.74,1087.48,[1,0]);
  glazing(k,lowWing,0,lowWing.len,2.75,3.49,-.06,12);
  // Close the thin leading edge where the ribbon meets the zinc end.
  const nose=k.edge(428.66,1062.65,428.66,1063.15,[1,0]);
  wall(k,nose,0,nose.len,2.43,6.49,0,concrete);
  slab(k,424.08,428.73,1062.65,1063.15,2.43,concrete,true);
  wall(k,lowWing,0,lowWing.len,6.24,6.49,-.06,zinc);
  const lip=k.edge(425.61,1087.48,428.68,1087.48,[0,1]);
  wall(k,lip,0,lip.len,2.74,6.48,0,reveal);
  k.boxF(lowWing,0,2.43,lowWing.len,.31,-3.13,.03,concrete);
}
function entrance(k:Kit){
  const north=(x:number,xx:number,z:number)=>k.edge(x,z,xx,z,[0,-1]);
  const left=north(404.83,410.34,1062.55),right=north(424.08,428.73,1062.65);
  wall(k,left,0,left.len,4.70,26.05,0,brick);
  wall(k,right,0,right.len,2.43,6.48,0,concrete);
  wall(k,right,0,right.len,6.49,26.37,0,'paint:#88939c');
  for(let t=.75;t<right.len;t+=.78)wall(k,right,t,t+.03,6.5,26.35,.035,reveal);
  for(let i=0;i<7;i++)
    for(let t=.02,j=0;t<right.len;t+=.78,j++){
      const h=6.70+2.8*i+(j%2)*.86;
      wall(k,right,t,Math.min(t+.69,right.len),h,h+.027,.022,reveal);
    }
  const cheek=k.edge(410.31,1062.55,410.31,1066.61,[1,0]);
  wall(k,cheek,0,cheek.len,4.7,26.05,0,brick);
  const other=k.edge(424.08,1062.65,424.08,1066.54,[-1,0]);
  glazing(k,other,0,other.len,2.76,3.49,0,3);
  wall(k,other,0,other.len,2.43,2.76,0,concrete);
  wall(k,other,0,other.len,6.25,6.49,0,zinc);
  slab(k,424.08,425.61,1063.15,1067.01,2.43,concrete,true);
  wall(k,other,0,other.len,6.49,26.37,0,zinc);
  const inset=k.edge(424.08,1066.54,424.08,1067.01,[-1,0]);
  wall(k,inset,0,inset.len,2.43,4.72,0,concrete);
  const tucked=north(422.78,425.85,1067.01);
  wall(k,tucked,0,tucked.len,.025,2.43,0,reveal);
  const bridge=north(415.87,422.28,1065.37), outer=north(410.33,424.06,1066.54);
  glazing(k,outer,0,outer.len,4.78,21.47,0,9);
  for(let i=0;i<7;i++){
    const y=4.73+i*3.07;
    wall(k,bridge,0,bridge.len,y,y+3.07,0,zinc);
    for(let j=1;j<6;j++){
      const t=bridge.len*j/6;
      wall(k,bridge,t-.012,t+.012,y+.07,y+3.04,.018,reveal);
    }
    const x=i%2===0?1.05:2.13;
    wall(k,bridge,x,x+3.12,y+.88,y+2.70,.026,'glass:#81949d');
    for(let j=1;j<3;j++)wall(k,bridge,x+j*1.04-.036,x+j*1.04+.036,y+.88,y+2.70,.057,frame);
    k.boxF(bridge,0,y,bridge.len,.052,.01,.082,reveal);
  }
  // The bridge projects beyond the connector on v0 and v1. Return
  // both sides and continue the glazing bars through the recessed bays.
  const z=1065.42,zEnd=1074.15;
  for(const [x,sign] of [[415.87,-1],[422.28,1]]){
    const side=k.edge(x,1065.37,x,1066.54,[sign,0]);
    wall(k,side,0,side.len,4.69,26.22,0,zinc);
  }
  slab(k,415.87,422.28,1065.37,1066.58,26.22,roof);
  const face=north(410.31,424.08,1066.54);
  const crown=north(410.315,424.065,1066.565);
  wall(k,crown,0,crown.len,26.18,26.28,0,zinc);
  for(let i=0;i<8;i++){
    const h=4.7+3.07*i;
    for(const [a,b] of [[0,5.56],[11.97,face.len]])
      k.boxF(face,a,h,b-a,.148,.025,.152,frame);
  }
  const brow=north(415.87,422.28,1065.37);
  wall(k,brow,0,brow.len,4.69,4.73,0,frame);
  // The concrete blade on the door side is visible edge-on under the
  // suspended brick (v0). Keep the strip west of it open at street level.
  block(k,410.04,410.31,1062.59,1066.74,.025,4.70,concrete);
  block(k,410.29,411.54,1066.66,1066.84,.025,4.80,reveal);
  const marker=north(410.04,410.31,1062.59);
  for(const [h,H] of [[1.51,.17],[1.42,.055],[1.34,.055]])
    k.boxF(marker,.038,h,.194,H,.012,.027,frame);
  // The shadow line turns behind the door head, beneath the side glazing.
  slab(k,410.35,413.68,1066.39,zEnd,4.69,concrete,true);
  slab(k,423.91,424.08,1066.39,zEnd,4.69,concrete,true);
  block(k,410.315,424.067,1066.52,1066.75,4.694,4.81,reveal);
  slab(k,413.68,423.91,z,zEnd,4.69,'litSurface:#baa885',true);
  // Shallow metal grid under the projecting panel at the stair head.
  slab(k,415.87,422.28,1065.37,1066.77,4.674,'litSurface:#b29c73',true);
  for(let i=0;i<=6;i++){
    const x=415.87+i*bridge.len/6;
    slab(k,x-.017,x+.017,1065.37,1066.77,4.659,reveal,true);
  }
  slab(k,415.87,422.28,1066.745,1066.78,4.649,reveal,true);
  for(let i=0;i<12;i++){
    const low=.04+i*.145,front=z+.13+i*.55;
    block(k,414.55,422.65,front,front+.55,low,low+.145,'concrete:#bcb5ab','concrete:#c7c1b8');
  }
  block(k,414.55,422.65,1072.15,zEnd,1.63,1.78,concrete,concrete);
  const lobby=north(414.48,422.74,zEnd);
  liner(k,lobby,0,lobby.len,1.63,4.69,.14,reveal);
  glazing(k,lobby,0,lobby.len,1.78,2.89,0,7,'litSurface:#908572');
  for(const [x,sign] of [[422.73,-1],[414.49,1]]){
    const wallFrame=k.edge(x,z+.07,x,zEnd,[sign,0]);
    wall(k,wallFrame,0,wallFrame.len,.025,4.69,0,'paint:#ad997b');
    const clearStart=sign===1?2.15:0;
    wall(k,wallFrame,clearStart,wallFrame.len,2.18,4.36,.035,'litSurface:#b2a687');
    for(let t=clearStart+.4;t<wallFrame.len;t+=1.12)k.boxF(wallFrame,t,2.18,.055,2.18,.05,.12,frame);
    if(sign===1){
      wall(k,wallFrame,0,clearStart,.10,4.66,.04,'paint:#665948');
      // In the frontal entry photograph the glowing 45 sits on the right cheek.
      // The face reads from the back of this wall toward the entrance.
      const number=k.edge(x,z+2.14,x,z+.08,[1,0]),mat='litSurface:#ffdf96';
      facadeInscription(k,number,'4',.96,3.40,.46,.082,mat,.34,.043);
      const a=1.12,h=3.40,w=.23,v=.046;
      for(const [dx,dy,width,height] of [[0,.414,w,v],[0,.232,v,.182],[0,.204,w,v],[w-v,.045,v,.159],[0,0,w,v]])
        wall(k,number,a+dx,a+dx+width,h+dy,h+dy+height,.082,mat);
    }
  }
  const gradeDoor=north(411.52,414.52,1066.53);
  glazing(k,gradeDoor,0,gradeDoor.len,.04,4.65,0,3);
  liner(k,gradeDoor,0,gradeDoor.len,.025,4.70,.24,reveal);
  for(const t of [.012,gradeDoor.len-.087])
    k.boxF(gradeDoor,t,.04,.075,4.64,-.032,.145,frame);
  // Thin trim on the stairs turns back beside the level door. Do not
  // project the old broad cheek across the second leaf.
  block(k,414.375,414.51,1065.42,1066.68,.025,4.69,'paint:#665948');
  block(k,422.706,422.86,1065.42,1067.035,.025,4.69,'paint:#675f50');
  k.boxF(gradeDoor,.16,.07,1.27,.11,.035,.13,frame);
  for(const t of [.13,1.40,1.56,2.82])k.boxF(gradeDoor,t,.09,.085,2.35,.055,.17,frame);
  k.boxF(gradeDoor,.13,2.43,2.78,.105,.055,.17,frame);
  // Return above the open side of the eastern walk. The lower edge
  // of the projecting wing is a soffit, not a floor-to-ceiling screen.
  slab(k,422.86,424.08,1065.43,1067.025,2.43,concrete,true);
  const eastCheek=north(422.86,424.08,1065.43);
  glazing(k,eastCheek,0,eastCheek.len,2.66,2.01,0,2);
  wall(k,eastCheek,0,eastCheek.len,2.43,2.665,0,concrete);
  wall(k,eastCheek,0,eastCheek.len,4.67,4.70,0,reveal);
  slab(k,423.91,424.08,1065.43,1066.39,4.69,concrete,true);
  // Fold the thin outer collar into the soffit at the two door corners.
  const collar=k.edge(413.68,1065.42,413.68,1066.39,[-1,0]);
  wall(k,collar,0,collar.len,4.69,4.80,0,frame);
  const eave=north(413.68,424.08,1065.42);
  for(const [a,b] of [[0,2.19],[8.60,eave.len]])
    wall(k,eave,a,b,4.69,4.80,0,frame);
  slab(k,413.68,415.87,1065.42,1066.54,4.80,frame);
  slab(k,422.28,424.08,1065.42,1066.54,4.80,frame);
  block(k,417.21,417.65,1065.68,1066.11,.025,4.68,concrete);
  for(const x of [415.10,419.04,422.16]){
    for(let i=0;i<5;i++){
      const zz=z+.35+i*1.41,y=.13+i*.37;
      k.ngon(x,zz,.031,y,y+.91,frame,8);
    }
    const rail=k.edge(x,z+.30,x,z+6.05,[1,0]);
    k.quad(k.at(rail,0,1.0,0),k.at(rail,rail.len,2.48,0),k.at(rail,rail.len,2.54,.04),k.at(rail,0,1.06,.04),frame,rail.n);
  }
  const entrySign=k.edge(422.50,z+.07,414.65,z+.07,[0,-1]);
  facadeInscription(k,entrySign,'NEW COLLEGE III',2.62,4.11,.255,.018,'paint:#27251f',.22,.025);
  // Brushed suspension rods and glazed entrance leaves sit behind the upper landing.
  for(const a of [1.28,3.91])k.boxF(entrySign,a,4.36,.023,.29,-.03,.0,frame);
  for(const a of [2.62,3.78,4.94])k.boxF(lobby,a,1.81,.065,2.30,.13,.21,frame);
  k.boxF(lobby,2.62,4.11,2.38,.09,.13,.21,frame);
  for(const a of [3.60,3.94])k.boxF(lobby,a,2.52,.045,.48,.22,.30,frame);
  for(const a of [.96,1.71])k.boxF(gradeDoor,a,.95,.043,.58,.18,.27,frame);
  for(const x of [415.45,416.68,418.15,419.38,420.61,421.84]){
    const path=[[x,z+1.56],[x+.33,z+2.02],[x-.24,z+2.48],[x+.37,z+3.86],[x+.02,z+4.52],[x+.36,z+5.94],[x-.09,z+6.66],[x+.18,z+7.85]];
    for(let i=1;i<path.length;i++){
      const [x0,z0]=path[i-1],[x1,z1]=path[i];
      k.quad(new Vector3(x0,4.578,z0),new Vector3(x0+.073,4.578,z0),new Vector3(x1+.073,4.578,z1),new Vector3(x1,4.578,z1),'litSurface:#ffedbe',down);
    }
  }
}
// Retain the stepped Koffler contact from the City ring. The interior block
// stops behind both elevated gardens and the north entrance passage.
function mass(k:Kit){
  const rear:[number,number][]=[[410.79,1116.4],[412.01,1116.4],[412.02,1125.65],[422.06,1125.66],[422.06,1122.91],[424.08,1122.91],[424.08,1125.95],[428.79,1125.95],[428.78,1117.65],[410.79,1117.59]];
  k.prism(rear,.025,22.45,'paint:#51585c',roof);
  const gardenEnd=1062.55+(232-73)*Math.hypot(.17,55.04)/386;
  block(k,410.36,424.015,1074.18,gardenEnd,.035,14.94,concrete,roof);
  block(k,410.36,424.015,gardenEnd+.025,1116.36,.035,23.96,reveal,roof);
  const eastBack=k.edge(424.055,1066.48,424.055,1125.91,[-1,0]);
  wall(k,eastBack,0,eastBack.len,15.03,26.37,0,zinc);
  wall(k,eastBack,0,27.79,6.49,15.025,0,zinc);
  wall(k,eastBack,42.32,eastBack.len,6.49,15.025,0,zinc);
  block(k,413.26,421.67,1087.95,1106.64,23.98,27.74,zinc,roof);
  const end=k.edge(404.99,1117.59,410.79,1117.59,[0,1]);
  wall(k,end,0,end.len,4.70,26.05,0,brick);
  const east=k.edge(424.08,1125.95,428.79,1125.95,[0,1]);
  wall(k,east,0,east.len,22.46,26.37,0,zinc);
  slab(k,410.32,424.06,1066.58,1074.18,26.28,roof);
}
const model:BuildingModel={
  name:'New Residence (New College)',
  facades:[
  {
    "label": "Willcocks, stair and grade door",
    "a": [
      411.55,
      1066.53
    ],
    "b": [
      423.92,
      1066.53
    ],
    "photos": 2
  },
  {
    "label": "Willcocks, zinc end and suspended brick cheek",
    "a": [
      405.11,
      1062.55
    ],
    "b": [
      428.73,
      1062.65
    ],
    "photos": 2
  },
  {
    "label": "Spadina, staggered brick casements",
    "a": [
      405.11,
      1062.55
    ],
    "b": [
      405.28,
      1117.59
    ],
    "photos": 2
  },
  {
    "label": "Spadina, upper garden cut",
    "a": [
      405.15,
      1073.99
    ],
    "b": [
      405.18,
      1085.22
    ],
    "photos": 2
  },
  {
    "label": "East court, zinc and window bands",
    "a": [
      428.73,
      1062.66
    ],
    "b": [
      428.79,
      1125.95
    ],
    "photos": 2
  },
  {
    "label": "East court, elevated garden",
    "a": [
      428.76,
      1094.7
    ],
    "b": [
      428.78,
      1109.83
    ],
    "photos": 2
  },
  {
    "label": "East court, column and suspended slab",
    "a": [
      428.75,
      1087.4
    ],
    "b": [
      428.78,
      1113.8
    ],
    "photos": 2
  },
  {
    "label": "South, stepped roof over Koffler",
    "a": [
      412.02,
      1125.65
    ],
    "b": [
      428.79,
      1125.95
    ],
    "photos": 2
  }
],
  views:[
  {
    "label": "Doublespace, renewed Willcocks entry",
    "imageSize": [
      3200,
      2400
    ],
    "ref": "https://d1xr9ge2lt6hbx.cloudfront.net/concours/gpd_18/project/3662/13863/UoT-NewCollege2_013_DoubleSpace.jpg",
    "cam": [
      418.567,
      1.58,
      1046.488
    ],
    "look": [
      418.64,
      6.24,
      1066.2
    ],
    "fov": 67.296
  },
  {
    "label": "Doublespace, stair and grade door",
    "imageSize": [
      3200,
      2400
    ],
    "ref": "https://d1xr9ge2lt6hbx.cloudfront.net/concours/gpd_18/project/3662/13864/UoT-NewCollege2_023_DoubleSpace.jpg",
    "cam": [
      419.031,
      1.58,
      1055.402
    ],
    "look": [
      418.807,
      3.337,
      1066.516
    ],
    "fov": 56.03
  },
  {
    "label": "North zinc end and bridge from northeast",
    "imageSize": [
      528,
      528
    ],
    "ref": "https://images.adsttc.com/media/images/5010/5c98/28ba/0d42/2200/1a9b/medium_jpg/stringio.jpg",
    "cam": [
      443,
      2.05,
      1046.5
    ],
    "look": [
      418,
      12.9,
      1070
    ],
    "fov": 60
  },
  {
    "label": "Spadina, leaf-off west frontal",
    "imageSize": [
      528,
      354
    ],
    "ref": "https://images.adsttc.com/media/images/5010/5cc8/28ba/0d42/2200/1aa6/medium_jpg/stringio.jpg",
    "cam": [
      373.5,
      3.1,
      1089.4
    ],
    "look": [
      405.1,
      16.0,
      1089.4
    ],
    "fov": 97
  },
  {
    "label": "Spadina, projecting brick casements from northwest",
    "imageSize": [
      528,
      528
    ],
    "ref": "https://images.adsttc.com/media/images/5010/5c94/28ba/0d42/2200/1a9a/medium_jpg/stringio.jpg",
    "cam": [
      382.9,
      1.65,
      1047.5
    ],
    "look": [
      405.2,
      12.55,
      1084
    ],
    "fov": 62
  },
  {
    "label": "Street oblique beneath projecting casements",
    "imageSize": [
      528,
      528
    ],
    "ref": "https://images.adsttc.com/media/images/5010/5cb2/28ba/0d42/2200/1aa1/medium_jpg/stringio.jpg",
    "cam": [
      398.6,
      1.55,
      1075.5
    ],
    "look": [
      405.1,
      9.4,
      1087.5
    ],
    "fov": 72
  },
  {
    "label": "East zinc bar across original forecourt",
    "imageSize": [
      528,
      528
    ],
    "ref": "https://images.adsttc.com/media/images/5010/5c87/28ba/0d42/2200/1a97/medium_jpg/stringio.jpg",
    "cam": [
      447.3,
      3.3,
      1121
    ],
    "look": [
      428.7,
      12.2,
      1091
    ],
    "fov": 70
  },
  {
    "label": "Garden soffit and circular support",
    "imageSize": [
      528,
      528
    ],
    "ref": "https://images.adsttc.com/media/images/5010/5c8b/28ba/0d42/2200/1a98/medium_jpg/stringio.jpg",
    "cam": [
      437.27,
      1.75,
      1095.43
    ],
    "look": [
      428.65,
      9.13,
      1101.28
    ],
    "fov": 91.5
  },
  {
    "label": "2024 aerial, south shoulder at Koffler",
    "imageSize": [
      1000,
      1079
    ],
    "ref": "https://storage.ghost.io/c/f4/a5/f4a5a653-a539-47a1-bf04-7772bfe5a812/content/images/2025/08/Spadina-Crescent---2024-Aerial.png",
    "cam": [
      453,
      167,
      1169
    ],
    "look": [
      453,
      0,
      1133
    ],
    "fov": 65
  }
],
  build(k){mass(k);west(k);east(k);entrance(k);}
};
export default model;
