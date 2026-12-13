import { jackmanColumnZ } from '../jackmanEntry';
import type {Frame,Kit,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const buff='brick:#b89a83,#b39b88',trim='paint:#dbd4c7',stone='paint:#e1d9cc';
const shade='paint:#9c9388',dark='paint:#3b3c3c',bronze='metal:#655746';
const lights=['glass:#343835','glass:#505453','glass:#323630','glass:#414445'];
function frame(k:Kit,a:V2,b:V2,n:V2,d=.33) {
  const f=k.edge(...a,...b,n);return {...f,o:k.at(f,0,0,d)};
}
function panel(k:Kit,f:Frame,t:number,y:number,w:number,h:number,mat:string,d=0) {
  if(w<=0 || h<=0)return;
  k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function belt(k:Kit,f:Frame,y:number,h:number,d:number,mat=stone) {
  k.boxF(f,-.018,y,f.len+.036,h,.013,d,mat);
}
function strip(k:Kit,f:Frame,t:number,y:number,x:number,z:number,width:number,mat:string,d:number) {
  const dx=x-t,dy=z-y,length=Math.hypot(dx,dy);
  if(length<.001)return;
  const a=-dy*width/(2*length),b=dx*width/(2*length);
  k.quad(k.at(f,t+a,y+b,d),k.at(f,x+a,z+b,d),k.at(f,x-a,z-b,d),k.at(f,t-a,y-b,d),mat,f.n);
}
function aperture(k:Kit,f:Frame,t:number,y:number,w:number,h:number,i:number,recess=.12) {
  const a=k.at(f,t,y,0),b=k.at(f,t+w,y,0),c=k.at(f,t+w,y+h,0),d=k.at(f,t,y+h,0);
  const A=k.at(f,t,y,-recess),B=k.at(f,t+w,y,-recess),C=k.at(f,t+w,y+h,-recess),D=k.at(f,t,y+h,-recess);
  k.quad(a,d,D,A,shade);k.quad(c,b,B,C,shade);k.quad(d,c,C,D,shade);k.quad(a,A,B,b,stone);
  panel(k,f,t,y,w,h,dark,-recess);
  panel(k,f,t+.047,y+.068,w-.094,h-.126,lights[i%lights.length],-recess+.018);
  k.boxF(f,t-.038,y-.067,w+.076,.079,-.078,.082,stone);
}
function garland(k:Kit,f:Frame,c:number,y:number,w:number) {
  const h=.19, col='paint:#d8cbbb';
  let t=c-w/2,v=y;
  for(let j=1;j<=8;j++) {
    const x=c-w/2+w*j/8,z=y-h*Math.sin(Math.PI*j/8);
    strip(k,f,t,v,x,z,.083,col,.14);
    if(j%2===1)strip(k,f,x-.035,z+.02,x+.065,z-.095,.05,shade,.147);
    t=x;v=z;
  }
}
function rows(k:Kit,f:Frame,count:number,central=false) {
  const pitch=f.len/count, span=Math.min(1.08,pitch*.52);
  const levels=[4.92,8.18,11.67,15.16,18.65,22.14],hs=[1.71,2.01,2.01,2.01,2.01,2.04];
  let prev=4.52;
  for(const [i,y] of levels.entries()) {
    const h=hs[i],mat=i===0?trim:buff;
    panel(k,f,0,prev,f.len,y-prev,mat);
    let t0=0;
    for(let j=0;j<count;j++) {
      const t=(j+.5)*pitch-span/2;
      panel(k,f,t0,y,t-t0,h,mat);aperture(k,f,t,y,span,h,j+i);
      if(i===4 && j%3===2) {
        panel(k,f,t+.06,y-.43,span-.12,.31,'paint:#877d70',.025);
        for(let l=1;l<=5;l++)panel(k,f,t+.06+l*(span-.12)/6,y-.41,.025,.25,stone,.037);
      }
      t0=t+span;
    }
    panel(k,f,t0,y,f.len-t0,h,mat);prev=y+h;
  }
  panel(k,f,0,prev,f.len,25.53-prev,buff);
  for(const [y,h,d] of [[4.53,.17,.17],[7.27,.13,.10],[7.51,.21,.17],[21.61,.075,.095],[25.17,.11,.15],[25.40,.21,.23]])belt(k,f,y,h,d);
  for(let j=1;j<count;j++) {
    const t=j*pitch;
    k.boxF(f,t-.095,7.77,.19,17.31,.010,.138,buff);
  }
  for(let j=0;j<count;j++)garland(k,f,(j+.5)*pitch,24.97,central?1.10:.86);
}
function sideStep(k:Kit,a:V2,b:V2,n:V2,low:number,high:number){
  const f=frame(k,a,b,n,.245);
  const split=Math.min(high,7.68);
  panel(k,f,0,low,f.len,split-low,trim);
  panel(k,f,0,split,f.len,high-split,buff);
  belt(k,f,high-.20,.19,.16);
}
function crown(k:Kit,f:Frame,count:number,decorated:boolean) {
  const pitch=f.len/count;
  panel(k,f,0,25.65,f.len,6.40,decorated?trim:buff);
  for(let j=0;j<count;j++) {
    const c=(j+.5)*pitch,w=decorated?pitch*.55:Math.min(1.08,pitch*.52);
    if(decorated) {
      panel(k,f,c-w/2-.075,25.98,w+.15,5.82,dark,.036);
      for(const [y,h] of [[26.03,2.17],[29.55,2.13]])panel(k,f,c-w/2,y,w,h,lights[j%4],.073);
      // Original relief drawing of the small winged staff on the dark spandrel.
      const gold='paint:#c2ab70';
      strip(k,f,c,28.37,c,29.32,.045,gold,.096);
      for(const sign of [-1,1]) {
        strip(k,f,c,29.13,c+sign*.30,29.30,.10,gold,.10);
        strip(k,f,c+sign*.13,28.96,c-sign*.10,28.73,.046,gold,.105);
      }
      if(j<count-1) {
        const t=(j+1)*pitch;
        k.boxF(f,t-.18,25.84,.36,6.04,.045,.21,stone);
        for(const q of [-.10,0,.10])panel(k,f,t+q-.013,26.0,.026,5.65,shade,.216);
      }
    } else {
      for(const y of [26.22,29.13]) {
        panel(k,f,c-w/2-.045,y-.05,w+.09,2.05,dark,.047);
        panel(k,f,c-w/2,y,w,1.94,lights[j%4],.074);
      }
    }
  }
  belt(k,f,31.87,.16,.20);belt(k,f,32.07,.18,decorated?.37:.19);
  for(let j=0;j<=(decorated?count:count*3);j++) {
    const c=Math.max(.09,Math.min(f.len-.09,j*f.len/(decorated?count:count*3)));
    if(decorated){
      const xy=k.at(f,c,0,.047);
      k.ngon(xy.x,xy.z,.18,32.27,32.44,stone,10);
      k.ngon(xy.x,xy.z,.13,32.44,32.72,stone,10);
      k.dome(xy.x,xy.z,.235,32.70,.26,stone,10,4);
      k.ngon(xy.x,xy.z,.10,32.97,33.05,stone,10);
    } else k.boxF(f,c-.048,32.27,.096,.28,-.11,.051,stone);
  }
  k.boxF(f,0,32.56,f.len,.09,-.155,.10,stone);
}
const glyphs:Record<string,string>={
 A:'002440 1232',B:'00043444433202 023242413000',C:'4334040310013041',D:'00042443412300',
 E:'4404040040 0232',G:'433414040310013040424222',H:'0004 4044 0242',
 I:'1434 2420 1030',J:'14444341301001',K:'0004 0144 1240',L:'040040',
 M:'0004224440',N:'00044044',R:'00043444433202 2240',O:'1030414344341404030110',Y:'042244 2220',S:'43341404030312424140301001',T:'0444 2420',
 U:'040110304144','1':'13242420 1040','7':'044410','0':'103041433414030110'
};
function lettering(k:Kit,f:Frame,words:string,middle:number,y:number,h:number,maxWidth:number,mat:string,d:number) {
  const pitch=Math.min(h*.81,maxWidth/words.length),w=pitch*.77,start=middle-pitch*words.length/2;
  for(let i=0;i<words.length;i++)for(const path of (glyphs[words[i]]??'').split(' ')) {
    for(let n=0;n+3<path.length;n+=2) {
      strip(k,f,start+i*pitch+Number(path[n])*w/4,y+Number(path[n+1])*h/4,
        start+i*pitch+Number(path[n+2])*w/4,y+Number(path[n+3])*h/4,h*.054,mat,d);
    }
  }
}
function column(k:Kit,x:number,z:number) {
  k.ngon(x,z,.343,.08,.36,'ashlar:#b9b6af',36);
  k.ngon(x,z,.326,.37,.47,stone,36);
  const n=72,flutes=18;
  for(let i=0;i<n;i++) {
    const vertex=(j:number,y:number,r:number)=>{const a=j*Math.PI*2/n,rad=r*(.978+.022*Math.cos(a*flutes));
      return k.rp({cx:x,cz:z,w:1,d:1},rad*Math.cos(a),rad*Math.sin(a),y);};
    k.quad(vertex(i,.48,.322),vertex(i,4.49,.293),vertex(i+1,4.49,.293),vertex(i+1,.48,.322),stone);
  }
  // Boyd's profile widens smoothly above the neck and terminates in a shallow square abacus.
  k.ngon(x,z,.302,4.494,4.533,stone,36);
  const profile=[[.30,4.537],[.315,4.57],[.333,4.605],[.366,4.652],[.394,4.677]];
  for(let i=1;i<profile.length;i++){
    const [r0,y0]=profile[i-1],[r1,y1]=profile[i];
    for(let j=0;j<36;j++){
      const a=j*Math.PI/18,b=(j+1)*Math.PI/18;
      const pt=(angle:number,r:number,y:number)=>k.rp({cx:x,cz:z,w:1,d:1},r*Math.cos(angle),r*Math.sin(angle),y);
      k.quad(pt(a,r0,y0),pt(a,r1,y1),pt(b,r1,y1),pt(b,r0,y0),stone);
    }
  }
  k.box({cx:x,cz:z,w:.80,d:.80},4.68,4.788,trim,trim);

}
function entrance(k:Kit) {
  // An east-facing frame reads south to north when seen from St. George.
  const f=frame(k,[682.22,389.59],[682.25,384.02],[1,0],.12);
  const back=frame(k,[680.94,389.58],[680.82,384.04],[1,0],.20);
  panel(k,back,0,.06,back.len,4.86,trim);
  for(const y of [.52,1.60,2.68,3.76,4.65]) {
    for(const [t,w] of [[0,1.15],[4.38,back.len-4.38]])panel(k,back,t,y,w,.012,'paint:#ada89e',.014);
  }
  const t=1.16,w=3.21;
  panel(k,back,t,.13,w,3.93,'paint:#252b29',.045);
  for(let i=0;i<3;i++){
    const a=t+.083+i*(w-.12)/3;
    panel(k,back,a,.23,(w-.18)/3-.055,2.14,'paint:#3e4945',.071);
    panel(k,back,a,1.17,(w-.18)/3-.055,.093,dark,.09);
  }
  // Two recessed transom panes reflect the brighter exterior at different angles.
  k.boxF(back,t+.065,2.43,w-.13,.115,.062,.155,dark);
  const paneWidth=(w-.232)/2;
  for(let i=0;i<2;i++){
    const left=t+.082+i*(paneWidth+.065);
    panel(k,back,left,2.555,paneWidth,1.35,i?'glass:#303e34':'glass:#38443c',.078);
    strip(k,back,left+.02,3.86,left+paneWidth-.01,3.70,.018,'paint:#59655b',.084);
  }
  panel(k,back,t+w*.50,2.56,.055,1.36,dark,.093);
  panel(k,back,t+.26,1.53,.17,.26,'paint:#e0dfd3',.118);
  panel(k,back,t+2.18,1.63,.16,.19,'paint:#cfcec6',.118);
  for(const c of [1.99,2.15])k.boxF(back,t+c,1.03,.043,.46,.11,.20,bronze);
  lettering(k,back,'170',back.len/2,4.16,.245,.9,'paint:#50473e',.058);
  for(const z of jackmanColumnZ)column(k,682.22,z);
  k.boxF(f,-.18,4.79,f.len+.36,.71,-1.56,.34,trim);
  k.boxF(f,-.28,5.52,f.len+.56,.16,-1.58,.42,stone);
  k.boxF(f,-.34,5.70,f.len+.68,.11,-1.58,.49,shade);
  k.boxF(f,-.38,5.83,f.len+.76,.12,-1.59,.55,stone);
  lettering(k,f,'JACKMAN HUMANITIES BUILDING',f.len/2,4.99,.268,f.len+.05,'paint:#817c75',.347);
  const plaque=t+w+.26;
  // The oval heritage plaque hangs to the north of the doorway.
  const oval=Array.from({length:18},(_,i)=>k.at(back,plaque+.16*Math.cos(2*Math.PI*i/18),
    1.62+.115*Math.sin(2*Math.PI*i/18),.084));
  k.face(oval,'paint:#252825',back.n);
  panel(k,back,plaque-.12,1.415,.24,.044,dark,.087);
}
function storefront(k:Kit,f:Frame,t:number,w:number,awning:string,door:number){
  panel(k,f,t,.07,w,4.44,trim);
  panel(k,f,t+.21,.20,w-.42,3.12,dark,.045);
  const n=Math.max(2,Math.round(w/1.25)),pitch=(w-.48)/n;
  for(let i=0;i<n;i++) {
    const a=t+.24+i*pitch,base=i===door?.22:.57;
    panel(k,f,a+.04,base,pitch-.085,3.12-base,lights[(i+1)%4],.071);
    panel(k,f,a+.04,2.43,pitch-.085,.076,dark,.093);
    if(i===door)k.boxF(f,a+pitch*.74,.99,.04,.44,.095,.18,bronze);
  }
  panel(k,f,t+.18,3.39,w-.36,.59,awning,.075);
  if(awning==='paint:#446651' || awning==='paint:#98594d') {
    k.quad(k.at(f,t+.13,3.35,.16),k.at(f,t+w-.13,3.35,.16),k.at(f,t+w-.13,2.99,.96),k.at(f,t+.13,2.99,.96),awning);
  }
}
function bloor(k:Kit) {
  const a:V2=[641.25,407.20],b:V2=[682.28,407.33],f=frame(k,a,b,[0,1]);
  const to=(x:number,z:number):V2=>[x,z];
  const runs=[
    [a,to(653.55,407.24),5,false],
    [to(653.56,405.68),to(669.56,405.73),6,true],
    [to(669.57,407.29),b,5,false]
  ] as const;
  for(const [a,b,n,centre] of runs)rows(k,frame(k,a,b,[0,1]),n,centre);
  for(const x of [653.55,669.57])sideStep(k,[x,405.68],[x,407.26],x<660?[1,0]:[-1,0],4.52,25.43);
  for(const [t,w,colour,door] of [[0,5.92,'paint:#98594d',2],[5.94,6.10,'paint:#594c47',3],
    [12.06,5.04,'paint:#475a51',0],[17.12,4.29,'paint:#405548',2],[21.43,6.18,'paint:#446651',1]] as const) {
    storefront(k,f,t,w,colour,door);
  }
  panel(k,f,27.64,.055,f.len-27.64,4.47,trim);
  for(const c of [29.54,32.13,34.80,37.35])aperture(k,{...f,o:k.at(f,0,0,.16)},c-.58,.72,1.16,2.24,2,.085);
  panel(k,f,28.18,3.49,10.01,.68,'paint:#355e7b',.089);
  lettering(k,f,'DENTISTRY AT ST GEORGE',33.19,3.64,.33,9.50,'paint:#e1dfcc',.104);
  const door=f.len-2.40;panel(k,f,door,.12,1.54,2.89,dark,.077);
  panel(k,f,door+.12,.23,1.30,2.51,'glass:#4a5356',.092);
  k.boxF(f,door-.14,2.99,1.81,.20,.08,.30,stone);
  strip(k,f,door-.19,3.20,door+.77,3.59,.12,stone,.15);strip(k,f,door+.77,3.59,door+1.72,3.20,.12,stone,.15);
  belt(k,f,4.37,.15,.20);
}
function east(k:Kit){
  for(const [a,b,n] of [
    [[682.28,407.33],[682.13,395.27],5],
    [[680.96,395.28],[680.76,378.72],6],
    [[682.52,378.71],[682.37,366.24],5]
  ] as [V2,V2,number][]) {
    const f=frame(k,a,b,[1,0]);rows(k,f,n,n===6);
    if(n===6){
      for(const t of [0,10.88]) {
        panel(k,f,t,.06,5.63,4.43,trim);
        aperture(k,{...f,o:k.at(f,0,0,.16)},t+1.14,.96,1.33,2.44,1,.08);
      }
    }else{
      panel(k,f,0,.06,f.len,4.44,trim);
      if(a[1]>400) {
        for(const t of [1.12,3.91,6.65,9.45])aperture(k,{...f,o:k.at(f,0,0,.15)},t,.81,1.15,2.37,2,.079);
        panel(k,f,1.42,3.52,8.63,.58,'paint:#355e7b',.105);
        lettering(k,f,'DENTISTRY AT ST GEORGE',5.70,3.62,.32,8.36,'paint:#e1dfcc',.124);
      } else {
        // Three lower lights survive the tree screen in Krawczyk's Bloor oblique.
        for(const t of [3.63,5.82,8.02])aperture(k,{...f,o:k.at(f,0,0,.15)},t,.83,1.12,2.43,2,.079);
      }
    }
  }
  sideStep(k,[680.96,395.28],[682.13,395.27],[0,-1],.09,25.45);
  sideStep(k,[682.52,378.71],[680.76,378.72],[0,1],.09,25.45);
}
function rooflines(k:Kit) {
  const S=(a:number,b:number,z:number,n:number,dec=false)=>crown(k,frame(k,[a,z],[b,z],[0,1]),n,dec);
  S(643.83,653.56,404.50,4);S(653.60,669.49,404.53,6,true);S(669.53,679.35,404.56,4);
  const E=(a:number,b:number,x:number,n:number,dec=false)=>crown(k,frame(k,[x,a],[x,b],[1,0]),n,dec);
  E(404.49,394.76,679.34,4);E(394.71,379.01,679.38,6,true);E(378.96,369.16,679.39,4);
  for(const f of [frame(k,[653.68,403.03],[669.45,403.08],[0,1]),frame(k,[677.80,394.67],[677.80,379.04],[1,0])]){
    panel(k,f,0,32.28,f.len,3.40,buff);belt(k,f,35.47,.20,.18);
    for(let i=0;i<6;i++)panel(k,f,(i+.31)*f.len/6,33.03,1.04,1.75,lights[i%4],.055);
  }
}
function junctions(k:Kit) {
  // Fill the thickness where two perpendicular veneers meet at the corner and shoulders.
  const corner=(a:V2,b:V2,low:number,high:number,mat:string)=>{
    const f=k.edge(...a,...b);
    panel(k,f,0,low,f.len,high-low,mat);
  };
  for(const [a,b] of [
    [[682.28,407.66],[682.61,407.33]], [[682.13,395.09],[682.46,395.27]],
    [[682.85,378.71],[682.52,378.89]], [[653.55,407.57],[653.73,407.26]],
    [[669.39,407.26],[669.57,407.62]]
  ] as [V2,V2][]) {
    corner(a,b,.07,7.68,trim);corner(a,b,7.68,25.53,buff);
  }
  corner([679.35,404.89],[679.67,404.49],25.65,32.05,buff);
  // Edge thickness only at both street ends, including the Bloor terminal coping.
  for(const [a,b] of [[[641.25,407.53],[641.25,407.20]],[[682.70,366.24],[682.37,366.24]]] as [V2,V2][]) {
    corner(a,b,.07,7.68,trim);corner(a,b,7.68,25.46,buff);
  }
  // Near-facing halves of the recessed upper floor, visible behind the corner balustrade.
  const upper=(a:V2,b:V2,n:V2,count:number)=>{
    const f=frame(k,a,b,n,.345);
    panel(k,f,0,32.13,f.len,3.50,buff);
    for(let i=0;i<count;i++) {
      const t=(i+.5)*f.len/count;
      panel(k,f,t-.53,32.79,1.06,1.68,'paint:#414440',.05);
      panel(k,f,t-.465,32.84,.93,1.55,lights[i%4],.064);
    }
    belt(k,f,34.86,.11,.10);belt(k,f,35.44,.19,.17);
  };
  upper([669.47,400.07],[674.83,400.01],[0,1],2);
  upper([674.83,400.01],[674.67,394.83],[1,0],2);
  for(const [a,b,n] of [
    [[669.47,403.08],[669.45,400.07],[1,0]],
    [[674.67,394.83],[677.85,394.73],[0,1]]
  ] as [V2,V2,V2][]) {
    const f=frame(k,a,b,n,.34);
    panel(k,f,0,32.19,f.len,3.41,buff);
    belt(k,f,34.86,.11,.10);belt(k,f,35.44,.19,.17);
  }
  corner([674.83,400.36],[675.18,400.01],32.13,35.63,buff);
  corner([674.91,394.12],[675.29,393.74],35.73,40.71,buff);
  // Only the photographed streetward finish and rim on the high service block.
  for(const f of [frame(k,[666.02,393.59],[674.91,393.74],[0,1],.38),
    frame(k,[674.91,393.74],[674.95,384.19],[1,0],.38)]) {
    panel(k,f,0,35.73,f.len,4.98,buff);
    belt(k,f,39.90,.17,.08);belt(k,f,40.61,.17,.16);
  }
}
const model:BuildingModel={
 name:'Jackman Humanities Building',overlay:true,
 facades:[
  {label:'St. George portico and door plane',a:[680.83,384.04],b:[680.94,389.58],photos:1},
  {label:'St. George entablature and four column axes',a:[682.25,384.02],b:[682.22,389.59],photos:1},
  {label:'Bloor east flank and corner mezzanine',a:[669.57,407.29],b:[682.28,407.33],photos:1},
  {label:'Bloor west upper flank',a:[641.25,407.2],b:[653.55,407.24],photos:1},
  {label:'Bloor recessed middle upper bank',a:[653.56,405.68],b:[669.56,405.73],photos:1},
  {label:'Bloor west and middle shop openings',a:[642.03,407.2],b:[668.54,407.29],photos:1},
  {label:'St. George southern wing upper bank',a:[682.13,395.27],b:[682.28,407.33],photos:1},
  {label:'St. George middle upper bank',a:[680.76,378.72],b:[680.96,395.28],photos:1},
  {label:'St. George northern wing upper bank',a:[682.37,366.24],b:[682.52,378.71],photos:1},
  {label:'St. George northern wing three lower lights',a:[682.41,369.55],b:[682.48,375.1],photos:1},
  {label:'Bloor west shoulder return',a:[653.55,405.68],b:[653.55,407.24],photos:1},
  {label:'St. George north shoulder return',a:[680.76,378.72],b:[682.52,378.71],photos:1},
  {label:'Bloor decorated upper centre',a:[653.6,404.53],b:[669.49,404.53],photos:1},
  {label:'St. George decorated upper centre',a:[679.38,379.01],b:[679.38,394.71],photos:1},
  // Existing published entries still refer to these street-level labels.
  {label:'St. George entrance and wings',a:[682.37,366.24],b:[682.28,407.33],photos:4},
  {label:'Bloor shopfronts and upper banks',a:[641.25,407.20],b:[682.28,407.33],photos:3}],
 views:[
  {
    "cam": [
      687.744,
      1.871,
      384.274
    ],
    "look": [
      671.343,
      9.234,
      393.038
    ],
    "fov": 74.82,
    "imageSize": [
      960,
      720
    ],
    "label": "St. George entrance from north, LEvalyn 2022",
    "ref": "map-pipeline/reference/photos/jackman-humanities-building/levalyn-entry.jpg"
  },
  {
    "cam": [
      687.569,
      2.061,
      389.368
    ],
    "look": [
      670.807,
      4.61,
      378.759
    ],
    "fov": 65.717,
    "imageSize": [
      800,
      609
    ],
    "label": "St. George entrance from south, Tim Boyd 2025",
    "ref": "https://www.hmdb.org/Photos8/871/Photo871178.jpg?662025101400AM"
  },
  {
    "cam": [
      712.302,
      1.769,
      430.781
    ],
    "look": [
      698.158,
      7.475,
      417.843
    ],
    "fov": 51.223,
    "imageSize": [
      1000,
      797
    ],
    "label": "Southeast crossing, Tim Boyd 2025",
    "ref": "https://www.hmdb.org/Photos8/871/Photo871179.jpg?67202595700PM"
  },
  {
    "cam": [
      707.966,
      34.204,
      438.272
    ],
    "look": [
      694.999,
      28.046,
      424.347
    ],
    "fov": 47.235,
    "imageSize": [
      828,
      820
    ],
    "label": "Elevated southeast, Bob Krawczyk",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/MedicalArts3.jpg"
  },
  {
    "cam": [
      712.505,
      1.71,
      436.238
    ],
    "look": [
      698.88,
      7.365,
      422.733
    ],
    "fov": 48.52,
    "imageSize": [
      989,
      820
    ],
    "label": "Bloor street shops, Bob Krawczyk",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/MedicalArts1.jpg"
  }
],
 build(k){bloor(k);east(k);entrance(k);rooflines(k);junctions(k);}
};
export default model;
