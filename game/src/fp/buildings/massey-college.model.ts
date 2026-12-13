import {ShapeUtils, Vector2, Vector3} from 'three';
import type {BuildingModel, View} from '../kit/models';
import type {Kit, Frame, V2} from '../kit/kit';
import {courtOutline, points, pieces, gateNorth, gateSouth, gateHead} from '../masseyCourt';

const brick='brick:#d19a6a,#bd8b65', pale='concrete:#c5bba8', glass='litSurface:#334046';
const metal='paint:#544e43', roof='paint:#77736a', paving='litSurface:#bcafa1';
const up=new Vector3(0,1,0);
const block=(k:Kit,x:number,z:number,w:number,d:number,y:number,h:number,mat:string)=>
  k.box({cx:x,cz:z,w,d},y,y+h,mat,mat);
function rect(k:Kit,f:Frame,u:number,y:number,w:number,h:number,d=0){
  return [[u,y],[u+w,y],[u+w,y+h],[u,y+h]].map(([x,v])=>k.at(f,x,v,d));
}
function panel(k:Kit,f:Frame,u:number,y:number,w:number,h:number,mat:string,d=0){
  k.face(rect(k,f,u,y,w,h,d),mat,f.n);
}
type Aperture={u:number;y:number;w:number;h:number;depth:number;cols:number;rows:number};
function masonry(k:Kit,f:Frame,base:number,top:number,windows:Aperture[],mat=brick){
  k.face(rect(k,f,0,base,f.len,top-base),mat,f.n,windows.map(o=>rect(k,f,o.u,o.y,o.w,o.h)));
  for(const {u,y,w,h,depth,cols,rows} of windows){
    const front=rect(k,f,u,y,w,h),back=rect(k,f,u,y,w,h,-depth);
    for(let j=0;j<4;j++){
      const b=(j+1)%4;
      k.quad(front[j],front[b],back[b],back[j],j%2===0?pale:mat,front[(j+2)%4].clone().sub(front[j]));
    }
    k.face(back,glass,f.n);
    for(let j=0;j<=cols;j++){
      const pos=u+.025+(w-.05)*j/cols;
      k.boxF(f,pos-.024,y+.018,.048,h-.036,-depth+.008,-depth+.070,metal);
    }
    for(let j=0;j<=rows;j++){
      const pos=y+.025+(h-.05)*j/rows;
      panel(k,f,u+.008,pos-.024,w-.016,.048,metal,-depth+.078);
    }
    k.boxF(f,u+.008,y-.065,w-.016,.064,-depth+.09,.073,pale);
  }
}
function residence(k:Kit,f:Frame,top:number,court:boolean,blank=false){
  const openings:Aperture[]=[];
  if(court && f.len>1.78){
    const w=Math.min(1.04,f.len*.35);
    k.boxF(f,.007,.018,w,top+.26,.012,.52,brick);
  }
  if(!blank && f.len>(court?1.78:3.3)){
    const cheek=court?Math.min(1.04,f.len*.35):.16;
    const count=Math.max(1,Math.round((f.len-cheek)/(court?2.48:4.5)));
    const pitch=(f.len-cheek)/count,w=court?pitch-.32:Math.min(.32,pitch*.13);
    for(let i=0;i<count;i++){
      const u=cheek+(i+.5)*pitch-w/2;
      for(const bottom of (court?[.42,3.57,6.55]:[3.62,6.64]).filter(y=>y+2.24<top))
        openings.push({u,y:bottom,w,h:court?2.24:1.78,depth:court?.24:.32,cols:court?2:1,rows:1});
      if(court){
        for(const fraction of [1/3,2/3])k.boxF(f,u+w*fraction-.038,.33,.076,top-.17,.015,.18,pale);
        for(const y of [2.76,5.87,8.86].filter(y=>y+.14<top))k.boxF(f,u-.035,y,w+.07,.14,.017,.115,pale);
      }
    }
  }
  masonry(k,f,0,top,openings);
}
function fins(k:Kit,f:Frame,lower:number,upper:number,pitch:number,width:number,low:number,high:number){
  const windows:Aperture[]=[],count=Math.max(1,Math.floor((f.len-.47)/pitch)),step=(f.len-.47)/count;
  for(let i=0;i<count;i++){
    const u=.235+(i+.5)*step-width/2;
    windows.push({u,y:low,w:width,h:high-low,depth:.36,cols:1,rows:1});
    k.boxF(f,u-.103,low-.09,.092,high-low+.2,.015,.259,brick);
  }
  masonry(k,f,lower,upper,windows);
}
function clerestory(k:Kit,ring:V2[],lo:number,hi:number){
  ring.forEach((a,i)=>{
    const b=ring[(i+1)%ring.length],f=k.edge(...a,...b);
    const count=Math.max(2,Math.round(f.len/.73)),step=f.len/count;
    for(let j=0;j<count;j+=5){
      const t=step*j+.13;
      for(let n=0;n<5;n++)k.boxF(f,t+.014*n-.107,hi+.47+n*.083,.214-.035*n,.075,.019,.21-.017*n,pale);
    }
    panel(k,f,0,lo,f.len,hi-lo,glass,-.045);
    for(let j=0;j<count;j++){
      const major=j%5===0,w=major?.24:.115;
      k.boxF(f,step*j+.012,lo,w,hi-lo+(major?.46:.21),.014,major?.30:.16,pale);
    }
    for(const [y,h] of [[lo+.18,.13],[lo+1.03,.14],[lo+1.47,.12],[lo+2.05,.083],[lo+2.83,.16],[hi-.22,.19]])
      k.boxF(f,.009,y,f.len-.018,h,.018,.095,pale);
  });
  k.face(ring.map(([x,z])=>new Vector3(x,hi,z)),roof,up);
}
function gate(k:Kit,x0:number,x1:number){
  const f=k.edge(x0,gateNorth,x1,gateNorth,[0,1]),width=gateSouth-gateNorth;
  for(const [z,n] of [[gateNorth,1],[gateSouth,-1]]){
    const side=k.edge(x0,z,x1,z,[0,n]);
    panel(k,side,0,.012,side.len,gateHead-.012,'brick:#79543b');
    for(let j=0;j<6;j++)k.boxF(side,1.60+j*.14,.13,.029,gateHead-.29,.014,.054,metal);
  }
  k.quad(k.at(f,0,gateHead),k.at(f,f.len,gateHead),k.at(f,f.len,gateHead,width),k.at(f,0,gateHead,width),pale,new Vector3(0,-1,0));
}
// West Gate, contractor views 001 and 002. Keep the gate open at the model's existing passage.
function westGate(k:Kit){
  const steel='litSurface:#3a3034',oak='litSurface:#78442f',edge='litSurface:#452c26',brass='litSurface:#c48d58';
  const lamp='litSurface:#f7d68d', underside='litSurface:#685346';
  const B=(x:number,z:number,w:number,d:number,y:number,h:number,m:string)=>block(k,x,z,w,d,y,h,m);
  // Layered folded edge, soffit and lights along the projecting portion.
  B(773.58,777.52,2.12,6.56,3.031,.184,steel);
  B(773.56,777.52,2.16,6.64,3.221,.04,edge);
  B(773.56,777.52,2.17,6.62,3.005,.032,steel);
  B(773.58,777.52,1.97,6.44,2.974,.034,underside);
  for(let i=0;i<5;i++){
    k.ngon(773.41,775.17+1.24*i,.09,2.956,2.977,steel,12);
    k.ngon(773.41,775.17+1.24*i,.068,2.95,2.959,lamp,12);
    const disc=Array.from({length:12},(_,n)=>new Vector3(773.41+.066*Math.cos(n*Math.PI/6),2.947,775.17+1.24*i+.066*Math.sin(n*Math.PI/6)));
    k.face(disc,lamp,new Vector3(0,-1,0));
  }
  for(const [a,w] of [[774.43,1.37],[778.8,2.04]]){
    B(774.48,a+w/2,.25,w,.095,2.87,edge);
    const n=Math.round(w/.24);
    for(let j=0;j<n;j++)B(774.337,a+(j+.5)*w/n,.045,w/n-.014,.126,2.795,j%3?oak:'litSurface:#663c2c');
    B(774.29,a+.025,.09,.055,.102,2.89,steel);
    B(774.29,a+w-.027,.09,.047,.102,2.89,steel);
  }
  // Two solid timber leaves folded clear of the central walking line.
  for(const [z,side] of [[775.92,1],[778.67,-1]]){
    const f=k.edge(774.47,z,776.23,z+side*.52,[0,side]);
    const L=(x:number,w:number,y:number,h:number,inside:number,out:number,m:string)=>
      k.boxF(f,x,y,w,h,inside,out,m);
    L(.014,1.38,.11,2.79,-.054,.035,steel);
    for(let j=0;j<8;j++)L(.06+.16*j,.155,.145,2.716,.03,.061,j%3?'litSurface:#613d33':edge);
    for(let j=0;j<9;j++)L(.005,1.83,.135+j*.336,.031,.066,.115,steel);
    for(const x of [.014,1.37,1.79])L(x,.047,.112,2.817,.006,.124,steel);
    for(const y of [.82,1.29])L(1.71,.042,y,.032,.113,.214,steel);
    L(1.71,.064,.794,.562,.216,.268,brass);
  }
  B(778.716,777.302,8.039,2.95,.083,.025,'litSurface:#897867');
  for(let j=0;j<8;j++)B(775.1+j,777.3,.012,2.94,.108,.005,edge);
  B(778.735,777.30,8.37,2.988,3.036,.064,'litSurface:#a16b43');
  for(let j=0;j<6;j++){
    const x=774.78+j*1.48;
    for(let h=0;h<3;h++){
      B(x+h*.106,777.3,.071,2.88,3.008,.031,lamp);
      B(x+h*.106-.051,777.3,.028,2.88,2.99,.049,brass);
    }
  }
  for(const z of [775.89,778.71])B(778.69,z,8.23,.163,2.872,.13,steel);
  // Short stack beside the right jamb with alternating split ends.
  B(778.77,778.66,4.65,.22,.096,2.76,edge);
  for(let j=0;j<4;j++)B(778.77,778.56,4.72,.385,.124+.885*j,.054,steel);
  for(let i=0;i<19;i++)for(let j=0;j<12;j++){
    const m=['litSurface:#ba8653','litSurface:#d1a36b','litSurface:#92603a','litSurface:#c49162'][(i*7+j*3+Math.floor(i/3))%4];
    const x=776.585+i*.242,y=.19+.885*Math.floor(j/4)+.204*(j%4);
    const f=k.edge(x-.115,778.52,x+.115,778.52,[0,-1]);
    const a=(i*5+j*3)%7*.012;
    k.boxF(f,.008,y+.004,.218,.183,-.096,.096+a,edge);
    k.face([[.005,.036],[.032+a,.01],[.189,.012],[.229,.088+a],[.18,.19],[.064,.205],[.009,.14]].map(([u,v])=>k.at(f,u,y+v,.103+a)),m,f.n);
    panel(k,f,.05+a,y+.074,.082,.016,'litSurface:#886445',.108+a);

  }
  for(const z of [775.9,778.7]){
    B(782.64,z,.57,.108,.1,2.91,steel);
    for(let i=0;i<9;i++)B(782.66,z+(z<777?.094:-.094),.64,.052,.17+i*.33,.041,metal);
  }
  B(774.21,777.29,.933,2.953,.004,.097,'litSurface:#968476');
  B(773.72,777.29,.044,2.962,.006,.085,steel);
  B(773.235,779.77,.315,1.95,.007,.091,metal);
  B(773.646,774.597,.196,.363,.007,.075,metal);
  B(773.665,775.219,.135,.91,.011,.083,metal);
  for(let j=0;j<5;j++)B(774.11,778.98+.205*j,.56,.066,.131,2.814,edge);
  B(773.88,774.64,.81,.168,.041,2.934,'litSurface:#714532');
  B(773.87,775.26,.079,1.06,.095,2.789,oak);
  B(773.811,775.55,.041,.042,.127,2.842,edge);
  B(773.58,774.59,.069,.37,.053,2.925,edge);
  B(773.89,774.82,.046,.044,.069,2.907,steel);
  B(773.75,779.73,1.209,1.96,.037,2.88,edge);
  for(let i=0;i<7;i++)B(773.126,778.885+.269*i,.067,.252,.071,2.83,oak);
  for(let i=0;i<5;i++)B(773.037,778.885+.269*i,.131,.044,.88,2.04,steel);
  B(773.11,780.49,.076,.039,.98,.336,brass);
  // Narrow high vent and capped brick fins beside the gate.
  for(let j=0;j<4;j++){
    const z=779.14+j*.448;
    B(773.87,z,1.51,.19,3.27,2.51+.32*j,brick);
    B(773.86,z,1.54,.207,5.785+.32*j,.052,metal);
  }
}

function courtDetails(k:Kit){
  const dark='litSurface:#324529',leaf='litSurface:#496431',bark='paint:#574433';
  // The narrow green edge and concrete lip follow the southern water channel.
  block(k,797.10,780.01,16.7,.48,.105,.333,'concrete:#988d76');
  for(let j=0;j<29;j++){
    const offset=Math.sin(2.337*j);
    k.ngon(789.02+.569*j,779.78+.067*offset,.273,.58,.963+offset*.11,leaf,6);
    k.cone(789.02+.569*j,779.78+.067*offset,.273,.959+offset*.11,1.161+offset*.16,dark,6);
    const x=789.12+j*.565;
    k.ngon(x,780.01,.346,.44,.71+.075*(j%4),j%2?dark:leaf,7);
    k.cone(x,780.01,.36,.705+.075*(j%4),.96+.071*(j%5),j%2?dark:leaf,7);
  }
  for(let i=0;i<23;i++)block(k,788.96+i*.735,779.71,.096,1.42,3.13,.117,pale);
  block(k,797.04,779.106,16.66,.138,2.968,.16,pale);
  for(let i=0;i<6;i++){
    block(k,784.82,775.61+i*.674,4.18,.118,3.125,.15,pale);
  }
  block(k,797.05,780.04,16.69,.162,3.26,.095,metal);
  for(const x of [790.94,795.53,802.22]){
    for(let j=0;j<5;j++){
      const t=x+.18*Math.sin(j);
      for(const dir of [-1,1]){
        const dx=.37+.13*Math.cos(t*1.42);
        k.ngon(t+dir*dx,779.735+.039*dir,.257,.84+j*.465,1.29+j*.47,leaf,6);
        k.cone(t+dir*dx,779.735+.039*dir,.257,1.289+j*.47,1.52+j*.47,dark,6);
      }
      k.ngon(t,779.92,.295+j*.061,.73+j*.464,1.25+j*.453,j%2?leaf:dark,6);
      k.cone(t,779.92,.367+j*.059,1.23+j*.453,1.51+j*.453,leaf,6);
    }
  }
  for(const x of [792.3,797.18,801.96]){
    k.ngon(x,779.33,.046,.09,.455,'litSurface:#b9d5d1',7);
    k.ngon(x,779.33,.214,.091,.108,'litSurface:#99b6af',10);
  }
  // Bike stand and small tree north of the east court passage (v2, v9).
  for(let j=0;j<6;j++){
    const z=770.93+j*.685;
    for(const x of [804.58,805.3])block(k,x,z,.039,.042,.028,.692,metal);
    block(k,804.94,z,.764,.044,.72,.046,metal);
  }
  block(k,805.89,774.29,.196,.192,.025,3.44,bark);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=805.89+Math.cos(a)*1.12,z=774.29+Math.sin(a)*1.12;
    const f=k.edge(805.89,774.29,x,z);
    const h=3.62+.256*(i%3);
    k.face([k.at(f,0,2.19),k.at(f,f.len,h),k.at(f,f.len,h+.176),k.at(f,0,2.59)],bark);
    k.ngon(x,z,1.235,h-.153,h+1.073,i%2?leaf:dark,7);
    k.cone(x,z,1.235,h+1.071,h+1.981,i%2?leaf:dark,7);
  }
  for(let i=0;i<9;i++){
    const x=794.28+.078*i,z=771.26+.192*Math.sin(i);
    block(k,x,z,.032,.038,.088,.245+.056*(i%5),leaf);
  }
  // Hoskin hedge ends at the two screen offsets and stays inside the public walk.
  for(let i=0;i<21;i++){
    const x=787.14+i*.61;
    k.ngon(x+.21,797.834,.315,.24,.786+.08*Math.sin(i),i%2?leaf:dark,6);
    k.ngon(x,797.727,.421,.033,.72+.045*(i%3),i%3?dark:leaf,7);
  }
}
function courtyard(k:Kit){
  westGate(k);
  courtDetails(k);
  gate(k,774.62,782.96);gate(k,807.40,815.60);
  block(k,795,777.29,42,2.98,.022,.049,paving);
  // The 1963 plan sets out a stepped central lawn and stone walks on each side.
  const lawn:V2[]=[[789.1,733.1],[791.5,733.1],[791.5,733.8],[793.2,733.8],[793.2,734.9],[794.7,734.9],[794.7,736.1],[796.0,736.1],[796.0,738.1],[798.1,738.1],[798.1,739.8],[799.4,739.8],[799.4,743.1],[800.4,743.1],[800.4,749.5],[799.3,749.5],[799.3,752.2],[798.1,752.2],[798.1,757.9],[797.35,757.9],[797.35,760.9],[796.5,760.9],[796.5,763.7],[795.3,763.7],[795.3,764.8],[792.7,764.8],[792.7,764],[791.5,764],[791.5,761.9],[790.8,761.9],[790.8,757.2],[790.2,757.2],[790.2,751.2],[789.1,751.2]];
  k.prism(lawn,.058,.098,'concrete:#9a957a','paint:#698451');
  for(let i=0;i<27;i++)block(k,774.6+1.55*i,777.29,.019,2.96,.072,.005,'paint:#887e70');
  block(k,795,777.31,41.9,.019,.072,.005,'paint:#887e70');
  for(const x of [794.8,800.8]){
    k.ngon(x,774.8,.23,.086,.115,'paint:#90a797',16);
    k.cone(x,774.8,.052,.115,.42,'paint:#c6d2c7',8);
  }
  for(let i=0;i<12;i++)block(k,787.43+i*1.55,777.295,.023,2.92,.079,.004,'litSurface:#908579');
  const pool:V2[]=[[787.05,766.2],[792.93,766.2],[792.93,767.3],[794.10,767.3],[794.10,768.6],[795.5,768.6],[795.5,770.20],[800.25,770.20],[800.25,771.45],[801.43,771.45],[801.43,772.55],[802.2,772.55],[802.2,775.76],[787.05,775.76]];
  const surface='paint:#687d6d';
  k.prism(pool,.032,.083,'concrete:#918b7b',surface);
  pool.forEach((a,i)=>{const b=pool[(i+1)%pool.length],f=k.edge(...a,...b);k.boxF(f,.005,.041,f.len-.01,.105,.005,.14,paving);});
  block(k,796.76,779.63,17.4,1.32,.03,.055,surface);
  // Timber ceiling grid on the inner approach, with the passage left clear.
  for(let i=0;i<6;i++)block(k,782.96+i*.78,777.31,.20,3.95,3.14,.23,pale);
  for(let i=0;i<5;i++)block(k,784.90,775.55+i*.88,4.07,.16,3.38,.16,pale);
  for(const x of [787,791,795,799,803,806.6]){
    block(k,x,780.24,.16,.18,.09,2.73,pale);
  }
  block(k,797.02,780.23,20.1,.27,2.85,.23,pale);
  // Brick campanile beside the pond. Leave sky behind the suspended bell.
  const base:V2[]=[[787.85,770.05],[791.51,769.98],[791.67,775.48],[787.98,775.54]];
  k.prism(base,.088,8.38,brick,roof);
  block(k,789.82,772.1,1.74,2.42,8.38,6.38,brick);
  block(k,789.18,772.04,.43,1.64,14.76,3.20,brick);
  block(k,790.44,772.04,.36,1.64,14.76,3.86,brick);
  block(k,789.82,772.02,.87,.14,17.19,.14,metal);
  k.ngon(789.85,772.03,.39,16.30,16.48,metal,12);
  k.cone(789.85,772.03,.34,16.48,16.96,metal,12);
  k.ngon(789.85,772.03,.105,16.13,16.28,'litSurface:#8d7151',10);
  k.ngon(789.85,772.03,.036,16.25,16.37,metal,8);
  k.ngon(789.85,772.03,.40,16.305,16.332,'litSurface:#947b5c',16);
  for(const x of [789.18,790.44])for(const z of [771.42,772.68]){
    block(k,x,z,.22,.31,x<790?17.954:18.612,.295,brick);
    block(k,x,z,.23,.324,x<790?18.25:18.91,.055,metal);
  }
  block(k,789.85,772.03,.065,.07,16.91,.29,metal);
  // Three stepped masonry cheeks at pond level, seen behind the winter crossing.
  for(let i=0;i<2;i++){
    const x=788.12+i*.865;
    block(k,x,772.42,.286,5.93-i*.34,.111,8.66-i*.52,brick);
    block(k,x,772.42,.309,5.986-i*.34,8.774-i*.52,.057,roof);
  }
  for(const face of [k.edge(788.95,770.89,790.69,770.89,[0,-1]),k.edge(790.69,773.31,788.95,773.31,[0,1])]){
    const cx=.87,cy=13.47,r=.49;
    const dial=Array.from({length:32},(_,i)=>k.at(face,cx+r*Math.cos(i*Math.PI/16),cy+r*Math.sin(i*Math.PI/16),.024));
    k.face(dial,'paint:#a18c71',face.n);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;panel(k,face,cx+.414*Math.cos(t)-.024,cy+.414*Math.sin(t)-.037,.048,.074,metal,.036);
    }
    panel(k,face,cx-.024,cy,.048,.34,metal,.045);
    panel(k,face,cx-.245,cy-.025,.27,.05,metal,.052);
  }
}
function roofDeck(k:Kit,outer:V2[],inner:V2[],split:number,high:number,low:number){
  const rings=[outer,inner].map(r=>r.filter((p,i)=>i===0 || Math.hypot(p[0]-r[i-1][0],p[1]-r[i-1][1])>.001));
  const [shell,hole]=rings.map(r=>r.map(([x,z])=>new Vector2(x,z)));
  const vertices=rings.flat();
  function clip(poly:V2[],north:boolean){
    const result:V2[]=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      const inA=north?a[1]<=split:a[1]>=split,inB=north?b[1]<=split:b[1]>=split;
      if(inA)result.push(a);
      if(inA!==inB)result.push([a[0]+(b[0]-a[0])*(split-a[1])/(b[1]-a[1]),split]);
    }
    return result;
  }
  for(const ids of ShapeUtils.triangulateShape(shell,[hole])){
    const tri=ids.map(i=>vertices[i]);
    for(const north of [true,false]){
      const poly=clip(tri,north);
      k.face(poly.map(([x,z])=>new Vector3(x,north?high:low,z)),roof,up);
      if(north){
        const line=poly.filter(p=>Math.abs(p[1]-split)<.00001);
        if(line.length===2 && Math.abs(line[1][0]-line[0][0])>.0001){
          const f=k.edge(...line[0],...line[1],[0,1]);panel(k,f,0,low,f.len,high-low,brick);
        }
      }
    }
  }
}
function buildCollege(k:Kit,parts:Parameters<BuildingModel['build']>[1]['parts']){
  const base=parts.find(p=>p.r.length===2);
  if(!base)throw Error('Massey court City shell missing');
  const outer=points(base.r[0]),court=courtOutline(base.r[1]);
  // The City's outer south steps include the low Master's garden wall.
  // Register the upper commons behind that screen, as on the original plan.
  const south:V2[]=[[815.59,784.42],[813.18,784.42],[813.2,791.9],[810.12,791.9],[810.12,796.27],[799.68,796.23],[799.68,794.89],[786.89,794.85],[786.89,796.96],[783.42,796.94],[783.42,798.14]];
  const principal=[...outer.slice(0,22),...south,...outer.slice(34)];
  const high=9.51;
  const lower=7.37;
  roofDeck(k,principal,court,780.03,high,lower);
  for(let i=21;i<34;i++){
    const a=outer[i],b=outer[i+1],f=k.edge(...a,...b);
    if(f.len<.03 || i===21)continue;
    if(i===22){
      const garden=k.edge(816.02,784.50,...b);
      panel(k,garden,0,0,garden.len,2.36,brick);
      k.boxF(garden,.004,2.36,garden.len-.246,.085,-.23,.02,roof);continue;
    }
    panel(k,f,0,0,f.len,2.36,brick);
    k.boxF(f,.004,2.36,f.len-.008,.085,-.23,.02,'concrete:#8d8273');
  }
  principal.forEach((a,i)=>{
    const b=principal[(i+1)%principal.length];
    for(const s of pieces(a,b)){
      const f=k.edge(...s.a,...s.b),x=(s.a[0]+s.b[0])/2,z=(s.a[1]+s.b[1])/2;
      const top=z>=780.03?lower:high;
      if(f.len<.025 || (i<=3 || i>=principal.length-3))continue;
      if(s.opening){
        const openings:Aperture[]=[];
        if(x<780){
          openings.push({u:.32,y:7.23,w:.994,h:1.18,depth:.286,cols:1,rows:4});
        } else for(let u=.22;u+.27<f.len;u+=.66)openings.push({u,y:5.30,w:.29,h:2.9,depth:.32,cols:1,rows:1});
        masonry(k,f,gateHead,top,openings);continue;
      }
      if(x>815 && z>779 && z<785 && f.len>2.5)fins(k,f,0,top,.76,.32,.26,3.76);
      else if(z>792 && x>781 && f.len>4){
        masonry(k,f,0,top,[{u:.40,y:2.44,w:f.len-.80,h:.76,depth:.43,cols:Math.ceil(f.len/2),rows:1}]);
      } else if(x<775 && z>780 && f.len>6)fins(k,f,0,top,.77,.35,.34,6.02);
      else residence(k,f,top,false,z<718.65 || z>779.8);
    }
  });
  court.forEach((a,i)=>{
    const b=court[(i+1)%court.length];
    for(const s of pieces(a,b)){
      const f=k.edge(...s.a,...s.b),z=(s.a[1]+s.b[1])/2;
      const top=z>=780.03?lower:high;
      if(s.opening){masonry(k,f,gateHead,top,f.len>2?[{u:.28,y:4.33,w:f.len-.56,h:3.59,depth:.29,cols:3,rows:2}]:[]);continue;}
      if(z>779.99 && f.len>8){
        const apertures:Aperture[]=[],count=Math.round(f.len/2.25),pitch=f.len/count;
        for(let i=0;i<count;i++)apertures.push({u:.14+i*pitch,y:.16,w:pitch-.28,h:2.60,depth:.46,cols:2,rows:1});
        masonry(k,f,0,top,apertures);
      }else residence(k,f,top,true,(i===35 || i===49 || i===16 || i===65));
    }
  });
  for(const p of parts.filter(p=>p!==base)){
    const r=points(p.r[0]);if(p.h>11)clerestory(k,r,lower+.012,p.h);
    else k.prism(r,high+.012,p.h,brick,roof);
  }
  courtyard(k);
}

const views:View[]=[
  {
    "label": "Hoskin dining hall across the street",
    "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Massey_College%2C_University_of_Toronto.jpg/500px-Massey_College%2C_University_of_Toronto.jpg",
    "imageSize": [
      500,
      373
    ],
    "cam": [
      793.2,
      1.65,
      822.5
    ],
    "look": [
      793.5,
      5.74,
      795
    ],
    "fov": 49
  },
  {
    "label": "Jowett east gate and Master\u2019s screen",
    "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/467dbf88-6227-4fb0-95a9-173930809f25/content#page=23",
    "imageSize": [
      1068,
      759
    ],
    "cam": [
      834.6,
      1.65,
      785.65
    ],
    "look": [
      815.3,
      4.4,
      782.5
    ],
    "fov": 68
  },
  {
    "label": "Birnbaum east along the crossing",
    "ref": "https://www.tclf.org/sites/default/files/thumbnails/image/Massey-College10_CharlesBirnbaum.jpg",
    "imageSize": [
      600,
      450
    ],
    "cam": [
      791.62,
      1.54,
      777.43
    ],
    "look": [
      807.53,
      2.06,
      775.52
    ],
    "fov": 71
  },
  {
    "label": "Ing from Bosanquet Garden",
    "ref": "https://live.staticflickr.com/8331/8143142596_ae28479e2b.jpg",
    "imageSize": [
      500,
      375
    ],
    "cam": [
      856.5,
      1.65,
      743.6
    ],
    "look": [
      813.2,
      5.12,
      744.4
    ],
    "fov": 56
  },
  {
    "label": "Jowett west commons fin bank",
    "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/467dbf88-6227-4fb0-95a9-173930809f25/content#page=23",
    "imageSize": [
      327,
      384
    ],
    "cam": [
      768.4,
      1.64,
      787.4
    ],
    "look": [
      773.71,
      2.92,
      790.62
    ],
    "fov": 65
  },
  {
    "label": "Jowett oblique along the west wall",
    "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/467dbf88-6227-4fb0-95a9-173930809f25/content#page=23",
    "imageSize": [
      308,
      574
    ],
    "cam": [
      771.25,
      1.66,
      795.25
    ],
    "look": [
      773.4,
      3.66,
      786.75
    ],
    "fov": 58
  },
  {
    "label": "College west gate across the pond",
    "ref": "https://masseycollege.ca/wp-content/uploads/2026/03/about.jpg",
    "imageSize": [
      1080,
      718
    ],
    "cam": [
      802.83,
      1.54,
      778.05
    ],
    "look": [
      783,
      3.07,
      777.69
    ],
    "fov": 72
  },
  {
    "label": "Coleman looking north across the lawn",
    "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Massey_College_in_the_University_of_Toronto_-_51289141839.jpg/500px-Massey_College_in_the_University_of_Toronto_-_51289141839.jpg",
    "imageSize": [
      500,
      333
    ],
    "cam": [
      794.6,
      1.65,
      764.45
    ],
    "look": [
      791.8,
      3.8,
      723.5
    ],
    "fov": 69
  },
  {
    "label": "Coleman campanile and dining hall",
    "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Massey_College_in_the_University_of_Toronto_-_51288423406.jpg/500px-Massey_College_in_the_University_of_Toronto_-_51288423406.jpg",
    "imageSize": [
      500,
      333
    ],
    "cam": [
      793.7,
      1.65,
      752.65
    ],
    "look": [
      790.86,
      8.54,
      772.6
    ],
    "fov": 70
  },
  {
    "label": "Massey News winter east residence",
    "ref": "https://www.sindark.com/massey/massey-news/Massey-News-2012-2013.pdf#page=3",
    "imageSize": [
      1080,
      482
    ],
    "cam": [
      785.24,
      11.76,
      779.4
    ],
    "look": [
      804.72,
      4.45,
      770.76
    ],
    "fov": 68
  },
  {
    "label": "Commons glazed arcade and upper hall",
    "ref": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Massey-college-in-toronto.jpg/500px-Massey-college-in-toronto.jpg",
    "imageSize": [
      500,
      411
    ],
    "cam": [
      799.5,
      1.67,
      764.85
    ],
    "look": [
      794.8,
      6.1,
      784.48
    ],
    "fov": 60
  },
  {
    "label": "Jowett inner residential bay returns",
    "ref": "https://dalspace.library.dal.ca/server/api/core/bitstreams/467dbf88-6227-4fb0-95a9-173930809f25/content#page=26",
    "imageSize": [
      388,
      588
    ],
    "cam": [
      799.05,
      1.64,
      751.28
    ],
    "look": [
      805.66,
      4.4,
      752.73
    ],
    "fov": 52
  },
  {
    "label": "Nicholson massey001.jpg outer approach",
    "cam": [
      770.25,
      1.48,
      772.05
    ],
    "look": [
      774.78,
      3.36,
      777.09
    ],
    "fov": 53,
    "ref": "https://www.dereknicholson.com/massey-college-alterations",
    "imageSize": [
      740,
      1024
    ]
  },
  {
    "label": "Nicholson massey002.jpg open leaf and log store",
    "cam": [
      773.81,
      1.52,
      776.55
    ],
    "look": [
      779.22,
      2.1,
      776.6
    ],
    "fov": 53,
    "ref": "https://www.dereknicholson.com/massey-college-alterations",
    "imageSize": [
      744,
      1024
    ]
  }
];
const model:BuildingModel={name:"Massey College",facades:[
  {label:"West Gate outer canopy and leaves",a:[774.62,775.80],b:[774.62,778.80],photos:2},
  {
    "label": "Hoskin dining hall ribbon",
    "a": [
      786.89,
      794.85
    ],
    "b": [
      799.68,
      794.89
    ],
    "photos": 1
  },
  {
    "label": "Master’s Court Devonshire garden screen",
    "a": [
      816.02,
      784.5
    ],
    "b": [
      816,
      795.07
    ],
    "photos": 1
  },
  {
    "label": "Devonshire porter’s passage",
    "a": [
      815.6,
      775.8
    ],
    "b": [
      815.59,
      778.8
    ],
    "photos": 2
  },
  {
    "label": "Devonshire residential brick blocks",
    "a": [
      814.45,
      731.37
    ],
    "b": [
      814.42,
      744.36
    ],
    "photos": 1
  },
  {
    "label": "Southwest commons brick fins",
    "a": [
      773.68,
      795.86
    ],
    "b": [
      773.7,
      787.72
    ],
    "photos": 2
  },
  {
    "label": "West lane stepped residence",
    "a": [
      772.08,
      767.21
    ],
    "b": [
      772.11,
      749.99
    ],
    "photos": 1
  },
  {
    "label": "West gate inward mouth",
    "a": [
      782.87,
      775.8
    ],
    "b": [
      782.93,
      778.8
    ],
    "photos": 1
  },
  {
    "label": "North court window bank",
    "a": [
      796.43,
      724.11
    ],
    "b": [
      791.75,
      724.24
    ],
    "photos": 1
  },
  {
    "label": "West court window bank",
    "a": [
      782.78,
      760
    ],
    "b": [
      782.92,
      764.36
    ],
    "photos": 2
  },
  {
    "label": "East court window bank",
    "a": [
      805.01,
      765.01
    ],
    "b": [
      804.87,
      760.44
    ],
    "photos": 2
  },
  {
    "label": "Commons north arcade",
    "a": [
      789.58,
      780.8
    ],
    "b": [
      807.49,
      780.34
    ],
    "photos": 1
  },
  {
    "label": "Campanile north face",
    "a": [
      787.85,
      770.05
    ],
    "b": [
      791.51,
      769.98
    ],
    "photos": 2
  }
],views,build(k,{parts}){buildCollege(k,parts);}};
export default model;
