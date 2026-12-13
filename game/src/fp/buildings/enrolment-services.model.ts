import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const brick='brick:#ac6254,#ad7465', band='brick:#995447,#a56e61';
const green='paint:#638b83', aluminium='paint:#8c9e97', roof='slate:#4b4c51';
const paving='paint:#9b9a99', dark='metal:#454746', riser='paint:#6c6b68';
const north:V2=[677.25,336.53], midStart:V2=[678.66,340.02], midEnd:V2=[678.70,347.59];
const southBay:V2[]=[[677.45,349.83],[678.71,350.85],[678.74,353.95],[677.48,355.21],[675.06,355.09],[674.17,354.68]];
const hub:V2=[676.59,352.77];

function pane(k:Kit,f:Frame,t:number,base:number,width:number,height:number,columns:number,depth=.065,frame=aluminium,transom=false){
  laboratoryPane(k,f,t,base,width,height,depth,base<3);
  const bar=.047;
  for(const vertical of [0,width-bar]){
    k.boxF(f,t+vertical,base,bar,height,depth+.012,depth+.092,frame);
  }
  for(const y of [base,base+height-bar]){
    k.boxF(f,t+bar,y,width-2*bar,bar,depth+.013,depth+.093,frame);
  }
  for(let i=1;i<columns;i++){
    k.boxF(f,t+width*i/columns-bar/2,base+bar,bar,height-2*bar,depth+.016,depth+.094,frame);
  }
  if(transom)k.boxF(f,t+bar,base+.50*height,width-2*bar,.05,depth+.10,depth+.135,frame);
}
function brickWall(k:Kit,f:Frame,base=0.035,top=10.96){
  k.boxF(f,0,base,f.len,top-base,-.14,0,brick);
  for(const y of [3.26,6.53,10.54]){
    if(y>base&&y<top-.18)k.boxF(f,.007,y,f.len-.014,.18,.007,.039,band);
  }
}
function roofEdge(k:Kit,a:V2,b:V2,c:V2,d:V2,low:number,high:number){
  const f=k.edge(...a,...b);
  const point=(p:V2,y:number)=>k.at(f,0,0).set(p[0],y,p[1]);
  k.quad(point(a,low),point(b,low),point(c,high),point(d,high),roof,f.u.clone().set(0,1,0));
  k.boxF(f,0,low-.10,f.len,.13,-.035,.055,green);
}
function outsideRange(k:Kit,a:V2,b:V2,out:V2,groups:[number,number,number][]){
  const f=k.edge(...a,...b,out);
  brickWall(k,f);
  for(const [t,width,columns] of groups){
    for(const [y,h] of [[.72,2.36],[4.29,2.39],[7.82,2.43]])pane(k,f,t-width/2,y,width,h,columns);
  }
  return f;
}
function faceHead(k:Kit,f:Frame,head:V2[],top:number){
  const ends=[head[0][0],head[head.length-1][0]];
  k.face([...head,[ends[1],top],[ends[0],top]].map(([t,y])=>k.at(f,t,y,.19)),'paint:#8e8e83',f.n);
  for(let i=1;i<head.length;i++){
    const a=head[i-1],b=head[i];
    k.quad(k.at(f,...a,.19),k.at(f,...b,.19),k.at(f,...b,.43),k.at(f,...a,.43),'paint:#77796e');
    k.quad(k.at(f,...a,.433),k.at(f,...b,.433),k.at(f,b[0],b[1]+.038,.433),k.at(f,a[0],a[1]+.038,.433),'metal:#9d9f96');
  }
}
function entrance(k:Kit,f:Frame){
  const centre=f.len*.5,left=centre-2.22,right=centre+2.22,datum=.54,reveal=.96;
  // Keep the glazed plane ahead of the City's rectangular backing. The front brick cheeks
  // and horizontal lintel enclose a continuous soffit and reveal.
  const front=(t:number,y:number,w:number,h:number)=>k.boxF(f,t,y,w,h,-.16,reveal,brick);
  front(0,.035,left,3.73);
  front(right,.035,f.len-right,3.73);
  front(0,3.77,f.len,7.19);
  k.boxF(f,left-.16,3.63,right-left+.32,.29,reveal+.02,reveal+.085,'paint:#81574e');
  for(const [z,y,h] of [[.0,4.28,2.45],[.0,7.83,2.43]]){
    for(const t of [.28,centre+.33])pane(k,f,t,y,centre-.60,h,3,reveal+.06+z);
  }
  for(const y of [6.70,10.55])k.boxF(f,.01,y,f.len-.02,.13,reveal+.012,reveal+.052,band);
  // The inner glazing is narrower than the street lintel. The brick splays
  // close the opening between the straight street edge and the silver head.
  const halfGlass=1.57,gl=centre-halfGlass,gr=centre+halfGlass;
  for(const [outer,inner] of [[left,gl],[right,gr]]){
    k.quad(k.at(f,outer,datum,reveal),k.at(f,inner,datum,.10),
      k.at(f,inner,3.65,.10),k.at(f,outer,3.65,reveal),brick);
  }
  k.boxF(f,gl,datum,2*halfGlass,3.10,-.16,.012,'paint:#62665e');
  // A soft reflected horizon crosses the glass. The lit lintel and shadowed
  // right-hand vestibule wall remain visible behind the silver divisions.
  laboratoryPane(k,f,gl+.025,datum+.11,2*halfGlass-.05,2.76,.036,true);
  const interior=(pts:V2[],mat:string)=>
    k.face(pts.map(([t,y])=>k.at(f,t,y,.057)),mat,f.n);
  interior([[gl+.09,3.02],[gr-.08,3.02],[gr-.43,2.71],[gl+.28,2.73]],'paint:#b0a78c');
  interior([[gr-.05,2.80],[gr-.48,2.54],[gr-.48,1.02],[gr-.05,.76]],'paint:#494942');
  for(const t of [gl+.19,centre+.58])k.boxF(f,t,2.79,.43,.063,.061,.073,'litSurface:#e4d2a5');
  const doorBase=datum+.06,doorHead=2.74;
  k.quad(k.at(f,gl,doorBase,.081),k.at(f,gr,doorBase,.081),
    k.at(f,gr,3.53,.081),k.at(f,gl,3.53,.081),'clearGlass:#c8d0bf',f.n);
  const silver='metal:#a7aaa2';
  for(const t of [gl,centre-.71,centre+.35,gr])k.boxF(f,t-.022,doorBase,.044,2.84,.095,.145,silver);
  k.boxF(f,gl,doorBase,2*halfGlass,.12,.11,.173,silver);
  k.boxF(f,gl,doorHead,2*halfGlass,.065,.15,.21,silver);
  for(const t of [centre-.78,centre-.64,centre+.28])k.boxF(f,t,1.33,.029,.34,.16,.225,silver);
  const head:V2[]=[];
  for(let i=0;i<=20;i++){
    const frac=i/20;
    head.push([gl+frac*2*halfGlass,3.16+.30*Math.sin(Math.PI*frac)]);
  }
  faceHead(k,f,head,3.64);
  const up=f.u.clone().set(0,1,0);
  const curve=(radius:number,depth:number,y:number)=>Array.from({length:17},(_,i)=>{
    const a=Math.PI*i/16;
    return k.at(f,centre+.333+radius*Math.cos(a),y,reveal-.02+depth*Math.sin(a));
  });
  for(let i=0;i<3;i++){
    const radius=3.80-i*.26,depth=1.762-i*.30,y=(i+1)*.177;
    const bottom=curve(radius,depth,y-.176),top=curve(radius,depth,y),stripe=curve(radius-.085,depth-.09,y+.005);
    const inner=i===2?[]:curve(radius-.26,depth-.30,y).reverse();
    for(let j=1;j<top.length;j++){
      k.quad(bottom[j-1],bottom[j],top[j],top[j-1],riser);
      k.quad(top[j-1],top[j],stripe[j],stripe[j-1],'paint:#f1d13d',up);
    }
    k.face([...stripe,...inner],paving,up);
  }
  k.quad(k.at(f,left,datum,-.02),k.at(f,right,datum,-.02),k.at(f,right,datum,reveal-.026),k.at(f,left,datum,reveal-.026),paving,up);
  // Southern sidewalk ramp rises toward the landing beside the three curved treads.
  const low=f.len+3.09,w0=reveal+.035,w1=w0+.96;
  const landingEnd=(w:number)=>centre+.333+3.28*Math.sqrt(Math.max(0,1-((w-reveal+.02)/1.162)**2));
  const end=landingEnd(w1);
  const height=(t:number)=>.035+(low-t)/(low-end)*.494;
  const p=(t:number,w:number,dy=0)=>k.at(f,t,height(t)+dy,w);
  k.quad(p(low,w0),p(low,w1),p(end,w1),k.at(f,landingEnd(w0),.529,w0),paving,up);
  k.quad(k.at(f,low,.018,w1),k.at(f,end,.018,w1),p(end,w1),p(low,w1),riser);
  for(const d of [0,.46])k.quad(p(low,w1,.49+d),p(end,w1,.49+d),p(end,w1,.54+d),p(low,w1,.54+d),'iron',f.n);
  for(let i=0;i<5;i++){const t=end+(low-end)*i/4;k.boxF(f,t-.028,height(t)+.012,.056,.95,w1-.032,w1+.032,'iron');}
}
function turret(k:Kit){
  const top=k.edge(...hub,hub[0]+1,hub[1]).o.setY(17.55);
  const up=top.clone().set(0,1,0);
  for(let i=0;i<southBay.length-1;i++){
    const a=southBay[i],b=southBay[i+1],out:V2=[(a[0]+b[0])/2-hub[0],(a[1]+b[1])/2-hub[1]];
    const f=k.edge(...a,...b,out);brickWall(k,f);
    for(const y of [.70,4.30,7.80])pane(k,f,.07,y,f.len-.14,2.48,1);
    k.boxF(f,.005,10.98,f.len-.010,.24,-.17,.060,green);
    k.boxF(f,0,11.23,f.len,2.74,-.17,0,green);
    pane(k,f,.075,11.34,f.len-.15,2.48,1,.065,green);
    k.boxF(f,.004,13.98,f.len-.008,.18,-.24,.070,green);
    k.face([k.at(f,0,14.17,.07),k.at(f,f.len,14.17,.07),top],roof,up);
  }
  const a=southBay[0],b=southBay[southBay.length-1];
  const back=k.edge(...a,...b,[-1,-1]);
  k.boxF(back,.006,10.94,back.len-.012,3.22,-.095,-.012,green);
  k.face([k.at(k.edge(...a,...b),0,14.17),k.at(k.edge(...b,...a),0,14.17),top],roof,up);
  k.finial(hub[0],17.545,hub[1],.32,green);
}
function dormer(k:Kit,f:Frame,centre:number,width:number,base:number,back:number,peak:number,triangular:boolean){
  const t0=centre-width/2,boxTop=base+2.07,tip=centre;
  k.boxF(f,t0,base,width,2.06,-back,.023,green);
  pane(k,f,t0+.10,base+.11,width-.20,1.85,triangular?2:1,.078,green,triangular);
  k.boxF(f,t0-.09,boxTop,width+.18,.16,-back,.15,green);
  if(triangular){
    const wing=width*.85;
    k.face([k.at(f,tip-wing,base-.14),k.at(f,tip+wing,base-.14),k.at(f,tip,peak)],green,f.n);
    k.face([k.at(f,tip-.43,boxTop+.21,.05),k.at(f,tip+.43,boxTop+.21,.05),k.at(f,tip,peak-.29,.05)],dark,f.n);
    for(const end of [tip-wing,tip+wing]){
      k.quad(k.at(f,end,base-.14,.075),k.at(f,tip,peak,.075),k.at(f,tip,peak+.14,.08),k.at(f,end,base,.08),aluminium,f.n);
      k.quad(k.at(f,end,base-.14,.045),k.at(f,tip,peak,.045),k.at(f,tip,peak,-back),k.at(f,end,base-.14,-back),roof);
    }
  }
}
const model:BuildingModel={
  name:'Enrolment Services',overlay:true,
  facades:[
    {label:'St. George · north end and central entrance',a:north,b:midEnd,photos:3},
    {label:'St. George · south bay and glazed corner tower',a:midEnd,b:[677.48,355.21],photos:3},
    {label:'Jackman side · south return and dormer',a:[677.48,355.21],b:[666.3,354.51],photos:1},
  ],
  views:[
    {label:'Bob Krawczyk · winter street elevation',cam:[704,2.35,346.5],look:[677,7.80,345.60],fov:50,imageSize:[1000,859],ref:'https://www.acotoronto.ca/images/buildings/Large/172StGeorge.jpg'},
    {label:'SimonP · winter southeast corner',cam:[700,2.0,369],look:[674.6,8.1,347.9],fov:53,imageSize:[960,724],ref:'simonp-172-winter.jpg'},
    {label:'Registrar · curved approach and glazed entrance',cam:[689.04095,1.95000,343.64200],look:[679.04182,5.08113,343.51038],fov:84.66023,imageSize:[1024,768],ref:'https://www.registrar.utoronto.ca/wp-content/uploads/2025/05/Registrars-Office-172.jpg'},
  ],
  build(k){
    outsideRange(k,north,[677.28,340.03],[1,0],[[1.67,2.23,2]]);
    brickWall(k,k.edge(677.28,340.03,...midStart,[0,-1]));
    const central=k.edge(...midStart,...midEnd,[1,0]);
    entrance(k,central);
    brickWall(k,k.edge(...midEnd,677.48,347.59,[0,1]));
    outsideRange(k,[677.48,347.59],southBay[0],[1,0],[[1.36,1.73,2]]);
    turret(k);
    const side=outsideRange(k,[674.17,354.68],[665.90,354.75],[0,1],[[2.25,1.38,2],[5.60,1.41,2]]);
    roofEdge(k,[677.42,336.47],[677.43,340.01],[674.40,340.00],[674.45,339.15],11.08,15.43);
    roofEdge(k,[675.04,354.83],[665.80,354.90],[665.79,352.01],[674.30,351.16],11.1,15.46);
    // Folded street roof stacks behind the central dormer and clears the existing upper shell.
    const up=central.u.clone().set(0,1,0);
    const xyz=(x:number,y:number,z:number)=>central.o.clone().set(x,y,z);
    k.face([xyz(674.40,15.45,339.13),xyz(674.40,15.45,340.00),
      xyz(670.37,15.48,339.16)],roof,up);
    // Share each folded eave station with the south slope and turret hip.
    // The rear City lid lies below this junction in the raised southeast view.
    const fold=xyz(670.40,16.56,346.28);
    const southRim=[xyz(674.45,15.43,347.61),xyz(674.44,15.44,347.66),
      xyz(674.43,15.44,350.62),xyz(674.30,15.46,351.16),xyz(665.79,15.46,352.01)];
    for(let i=1;i<southRim.length;i++)k.face([fold,southRim[i-1],southRim[i]],roof,up);
    roofEdge(k,[679.64,339.99],[679.68,347.62],[674.45,347.61],[674.40,340.00],10.98,15.43);
    roofEdge(k,[677.29,347.64],[677.45,349.83],[674.43,350.62],[674.44,347.66],11.01,15.44);
    // The winter front and diagonal agree on a peaked main roof behind the small green dormer.
    // Its south hip closes against the back of the turret and the south dormer's slate slope.
    const northPeak=xyz(672.74,19.26,342.65), southPeak=xyz(672.77,19.31,345.30);
    k.face([xyz(674.40,15.45,340.00),southRim[0],southPeak,northPeak],roof,up);
    k.face([xyz(674.40,15.45,340.00),northPeak,xyz(670.37,15.48,339.16)],roof,up);
    k.face([southRim[0],fold,southPeak],roof,up);
    k.face([xyz(670.37,15.48,339.16),northPeak,southPeak,xyz(670.40,16.56,346.28)],roof,up);
    k.face([xyz(677.45,11.01,349.83),xyz(678.62,11.02,351.05),xyz(676.38,14.08,352.33),
      xyz(674.30,15.46,351.16),xyz(674.43,15.44,350.62)],roof,up);
    k.face([xyz(674.30,15.46,351.16),xyz(676.38,14.08,352.33),xyz(675.04,11.10,354.83)],roof,up);
    for(const [z,sideX] of [[339.995,677.43],[347.625,677.29]]){
      k.face([xyz(sideX,10.99,z),xyz(679.67,10.99,z),xyz(674.44,15.43,z)],roof,up);
    }

    const front=k.edge(678.75,340.18,678.78,347.44,[1,0]);
    dormer(k,front,3.63,2.76,11.68,3.89,15.11,true);
    dormer(k,side,5.49,2.36,11.20,2.82,13.47,false);
  }
};
export default model;
