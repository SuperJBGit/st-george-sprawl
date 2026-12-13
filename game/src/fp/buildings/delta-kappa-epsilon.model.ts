import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Frame, Kit, V2} from '../kit/kit';

const brick='brick:#965d4c,#8c5748', base='stone:#938677', lintel='stone:#a28b77';
const green='paint:#315448', dark='paint:#293c35', glass='glass:#778886';
const roof='shingle:#62564c', metal='metal:#484542', pale='paint:#cfcbb6';
const south=(k:Kit,x:number,z:number)=>k.edge(x,z,x+1,z,[0,1]);
const north=(k:Kit,x:number,z:number)=>k.edge(x,z,x+1,z,[0,-1]);
const west=(k:Kit,x:number,z:number)=>k.edge(x,z,x,z+1,[-1,0]);

function sash(k:Kit,f:Frame,t:number,y:number,w:number,h:number,shape:'round'|'rect'='rect',cols=1){
  k.window(f,t,y,w,h,{shape,glass,frame:pale,panes:[cols,2],surround:green,sw:.065,sill:lintel});
}
type WallCut = {ring:Vector3[]; used:boolean};
function insetSash(k:Kit,cuts:WallCut[],f:Frame,t:number,y:number,w:number,h:number,
  shape:'round'|'rect'='rect',depth=.17){
  const opening=k.outline(t,y,w,h,shape,.065);
  cuts.push({ring:opening.map(([x,v])=>k.at(f,x,v)),used:false});
  k.window(f,t,y,w,h,{shape,z:-depth-.05,glass:'glass:#4e615e',frame:pale,panes:[1,2],
    surround:green,sw:.065,sill:''});
  for(let i=1;i<opening.length;i++){
    const [a,b]=opening[i],[c,d]=opening[(i+1)%opening.length];
    k.quad(k.at(f,a,b,.009),k.at(f,c,d,.009),
      k.at(f,c,d,.07-depth),k.at(f,a,b,.07-depth),brick);
  }
  k.boxF(f,t-.115,y-.14,w+.23,.11,-depth-.006,.145,lintel);
}
function cutWall(k:Kit,f:Frame,y:number,top:number,cuts:WallCut[]){
  const holes:Vector3[][]=[];
  for(const cut of cuts){
    if(cut.used)continue;
    const local=cut.ring.map(p=>p.clone().sub(f.o));
    if(!local.every(p=>Math.abs(p.dot(f.n))<.09 && p.dot(f.u)>=-.002 &&
      p.dot(f.u)<=f.len+.002 && p.y>y && p.y<top))continue;
    holes.push(local.map(p=>k.at(f,p.dot(f.u),p.y)));
    cut.used=true;
  }
  k.face([k.at(f,0,y),k.at(f,f.len,y),k.at(f,f.len,top),k.at(f,0,top)],brick,f.n,holes);
}
function brickEnvelope(k:Kit,main:V2[],cuts:WallCut[]){
  const area=main.reduce((sum,[x,z],i)=>{
    const [nx,nz]=main[(i+1)%main.length];return sum+x*nz-nx*z;
  },0);
  for(let i=0;i<main.length;i++){
    const a=main[i],b=main[(i+1)%main.length],sign=Math.sign(area);
    const out:V2=[(b[1]-a[1])*sign,(a[0]-b[0])*sign];
    const f=k.edge(...a,...b,out);
    if(Math.min(a[1],b[1])>144.04 && Math.max(a[1],b[1])<144.29 &&
       Math.max(a[0],b[0])>=717.45 && Math.min(a[0],b[0])<=719.39){
      cutWall(k,f,5.08,9.23,cuts);
      for(const [lo,hi] of [[Math.min(a[0],b[0]),717.45],[719.39,Math.max(a[0],b[0])]]){
        if(hi<=lo || Math.abs(b[0]-a[0])<.02)continue;
        const z=(x:number)=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
        cutWall(k,k.edge(lo,z(lo),hi,z(hi),out),1.34,5.08,cuts);
      }
    }else cutWall(k,f,1.34,9.23,cuts);
  }
  const recess:V2[]=[[719.39,144.05],[719.39,143.45],[717.45,143.45],[717.45,144.27]];
  for(let i=1;i<recess.length;i++)
    cutWall(k,k.edge(...recess[i-1],...recess[i]),1.34,5.08,cuts);
  k.face(main.map(([x,z])=>new Vector3(x,9.23,z)),roof,new Vector3(0,1,0));
  if(cuts.some(c=>!c.used))throw Error('Unregistered window cut at '+cuts.find(c=>!c.used)!.ring[0].toArray());
}
function stroke(k:Kit,f:Frame,a:V2,b:V2,width:number,z:number,mat:string){
  const dx=b[0]-a[0],dy=b[1]-a[1],scale=width/(2*Math.hypot(dx,dy));
  const u=-dy*scale,v=dx*scale;
  k.quad(k.at(f,a[0]+u,a[1]+v,z),k.at(f,b[0]+u,b[1]+v,z),
    k.at(f,b[0]-u,b[1]-v,z),k.at(f,a[0]-u,a[1]-v,z),mat,f.n);
}
function letterPlaque(k:Kit,f:Frame){
  k.boxF(f,2.22,4.05,1.96,.60,0,.12,base);
  for(const [a,b] of [[[2.54,4.20],[2.71,4.49]],[[2.71,4.49],[2.87,4.20]],[[2.87,4.20],[2.54,4.20]],
    [[3.03,4.20],[3.03,4.49]],[[3.03,4.32],[3.26,4.50]],[[3.09,4.37],[3.29,4.19]],
    [[3.48,4.19],[3.48,4.49]],[[3.48,4.49],[3.71,4.49]],[[3.48,4.34],[3.67,4.34]],[[3.48,4.19],[3.71,4.19]]] as [V2,V2][])
    stroke(k,f,a,b,.047,.139,pale);
  k.crossGable(f,2.13,2.14,4.74,5.29,brick,roof,lintel,.25);
  k.boxF(f,2.14,3.91,2.12,.12,0,.19,lintel);
}
function masonryBase(k:Kit,f:Frame,width:number,start=0){
  for(let row=0;row<3;row++){
    for(let t=-row%2*.54;t<width;t+=1.13){
      const a=Math.max(0,t),b=Math.min(width,t+1.105);
      if(b-a>.06)k.boxF(f,start+a,.045+row*.425,b-a,.394,.002,.041+.013*Math.cos(t*3+row),base);
    }
  }
}
function grilleBase(k:Kit,f:Frame,w:number){
  k.boxF(f,0,.034,w,1.57,-2.32,-.27,brick);
  const holes:Vector3[][]=[];
  for(let i=0;i<3;i++){
    const t=.38+i*1.92,opening=k.outline(t,.22,1.48,.79,'segmental',.055);
    holes.push(opening.map(([x,y])=>k.at(f,x,y,0)));
    for(let j=0;j<opening.length;j++){
      const [x,y]=opening[j],[xx,yy]=opening[(j+1)%opening.length];
      k.quad(k.at(f,x,y,0),k.at(f,xx,yy,0),k.at(f,xx,yy,-.10),k.at(f,x,y,-.10),brick);
    }
    k.window(f,t,.22,1.48,.79,{shape:'segmental',z:-.22,glass:'paint:#262721',
      surround:brick,sw:.055,frame:'paint:#39392f',panes:[7,3],sill:''});
  }
  k.face([k.at(f,0,.034),k.at(f,w,.034),k.at(f,w,1.604),k.at(f,0,1.604)],brick,f.n,holes);
  for(const t of [0,w])
    k.quad(k.at(f,t,.034,-.27),k.at(f,t,.034),k.at(f,t,1.604),k.at(f,t,1.604,-.27),brick);
}
// Quad-sided sloped member in local frame coordinates.
function inclined(k:Kit,f:Frame,start:V2,end:V2,depth:number,width:number,h:number,mat:string){
  const [a,y]=start,[b,top]=end;
  for(const d of [depth,depth+width])
    k.quad(k.at(f,a,y,d),k.at(f,b,top,d),k.at(f,b,top+h,d),k.at(f,a,y+h,d),mat,
      f.n.clone().multiplyScalar(d===depth?-1:1));
  for(const rise of [0,h])
    k.quad(k.at(f,a,y+rise,depth),k.at(f,a,y+rise,depth+width),
      k.at(f,b,top+rise,depth+width),k.at(f,b,top+rise,depth),mat);
}
function porch(k:Kit,cuts:WallCut[]){
  const x=717.44,z=146.62,w=5.99,front=south(k,x,z);
  grilleBase(k,front,w);
  k.boxF(front,-.06,1.61,w+.12,.13,-2.39,.09,lintel);
  k.boxF(front,.02,1.76,w-.04,.73,-.19,.015,brick);
  k.boxF(front,-.03,2.50,w+.06,.105,-.22,.07,lintel);
  for(let j=0;j<4;j++){
    const cx=x+.19+j*(w-.38)/3;
    k.ngon(cx,z-.16,.165,2.61,5.05,green,12);
    k.ngon(cx,z-.16,.218,2.62,2.79,dark,12);
    k.ngon(cx,z-.16,.208,4.79,4.89,green,12);
    k.ngon(cx,z-.16,.237,4.90,5.015,green,12);
    k.box({cx,cz:z-.16,w:.49,d:.46},5.02,5.10,dark,green);
  }
  k.boxF(front,-.12,5.10,w+.24,.38,-2.44,.17,green);
  k.boxF(front,-.18,5.49,w+.36,.10,-2.49,.23,dark);
  for(let i=0;i<=36;i++)k.boxF(front,.045+i*(w-.09)/36,5.61,.021,.99,-.05,-.027,'paint:#33302e');
  for(const y of [5.77,6.51,6.62])k.boxF(front,0,y,w,.041,-.08,.029,'paint:#33302e');
  for(const cx of [x+.04,x+w-.10]){
    const end=west(k,cx,144.31);
    for(let j=0;j<12;j++)k.boxF(end,.02+j*.195,5.62,.032,.97,-.024,.005,'paint:#33302e');
    k.boxF(end,0,6.63,2.27,.043,-.05,.024,'paint:#33302e');
  }
  const stair=west(k,x,144.52);
  // The westward porch flight turns onto a broad paved landing above the lawn.
  const landing=.46, porchLevel=1.721, run=2.32;
  for(let i=0;i<7;i++)k.boxF(stair,.015,.028,1.66,
    landing+(porchLevel-landing)*(7-i)/7-.028,i*run/7,(i+1)*run/7,base);
  const cheek=k.edge(x-run,146.38,x,146.38,[0,1]);
  const toe=.75,crown=2.56;
  k.boxF(cheek,0,.033,run,toe-.033,-.17,.08,brick);
  for(const d of [-.17,.08])
    k.face([k.at(cheek,0,toe,d),k.at(cheek,run,toe,d),k.at(cheek,run,crown,d)],brick,
      cheek.n.clone().multiplyScalar(d<0?-1:1));
  inclined(k,cheek,[0,toe],[run,crown],-.22,.35,.095,lintel);
  k.boxF(cheek,-.38,.034,.394,.70,-.18,.10,lintel);
  k.boxF(cheek,-.42,.735,.42,.10,-.20,.12,base);
  const lawn=south(k,x-run-1.75,146.72);
  k.boxF(lawn,0,.026,1.784,landing-.026,-2.22,.03,base);
  for(let i=0;i<3;i++)k.boxF(lawn,0,.027,1.75,.32-i*.11,.03+i*.36,.39+i*.36,base);
  k.boxF(lawn,.055,.028,1.64,.052,1.11,2.64,'concrete:#898681');
  const wall=south(k,717.47,143.49);
  k.boxF(wall,-.012,1.62,1.92,.126,-.035,.81,base);
  k.boxF(wall,.05,1.76,1.54,2.85,-.09,.04,'wood:#342c28');
  k.boxF(wall,.15,1.88,1.34,2.57,.046,.082,'wood:#46372c');
  const returnWall=south(k,719.45,144.08);
  insetSash(k,cuts,returnWall,.32,2.18,.97,2.21);
  k.boxF(front,.02,5.035,w-.04,.055,-2.99,.02,'paint:#314039');

}
function southFace(k:Kit,cuts:WallCut[]){
  const f=south(k,711.25,144.30);
  // The Lowther basement light sits below the western sash, beside the porch stair.
  const lightLeft=1.00,lightRight=1.95,sill=.19,head=.96;
  masonryBase(k,f,lightLeft);
  masonryBase(k,f,4.04-lightRight,lightRight);
  k.boxF(f,lightLeft,.045,lightRight-lightLeft,sill-.045,.003,.14,base);
  k.boxF(f,lightLeft,head,lightRight-lightLeft,1.305-head,.003,.14,base);
  k.boxF(f,lightLeft-.01,sill,.08,head-sill,.061,.14,base);
  k.boxF(f,lightRight-.07,sill,.08,head-sill,.061,.14,base);
  k.boxF(f,lightLeft+.07,sill+.01,lightRight-lightLeft-.14,head-sill-.02,.062,.07,'paint:#695b51');
  for(const t of [.94,5.04]){insetSash(k,cuts,f,t,6.31,.94,2.15);insetSash(k,cuts,f,t,1.82,.92,2.20);}
  k.crossGable(f,0,7.46,9.32,13.99,brick,roof,green,4.59);
  sash(k,f,4.22,10.06,.74,1.26,'round');
  k.boxF(f,-.07,9.24,7.57,.14,-.08,.16,brick);letterPlaque(k,f);
  const centre=south(k,718.74,144.08);
  for(const t of [.36,2.37])insetSash(k,cuts,centre,t,6.23,.92,2.10);
  const bow=south(k,722.13,145.89);
  masonryBase(k,bow,4.82,1.32);
  k.boxF(bow,-.08,9.18,7.78,.24,-1.43,.14,green);
  k.crossGable(bow,-.10,7.82,9.43,14.49,'shingle:#896957',roof,green,4.13);
  sash(k,bow,2.38,10.15,2.74,1.32,'rect',3);
  for(const y of [2.04,6.10]){
    k.boxF(bow,2.44,y,2.20,2.19,0,.073,'brick:#8b5748,#835547');
    for(const edge of [2.35,4.64])k.boxF(bow,edge,y,.075,2.21,.075,.106,'brick:#885342,#824e40');
    k.boxF(bow,2.37,y-.09,2.34,.12,.076,.137,'brick:#915440,#89503f');
    k.boxF(bow,2.31,y+2.21,2.46,.16,0,.15,brick);
  }
  const left=k.edge(722.13,145.07,723.41,145.90,[-.54,.84]);
  const right=k.edge(728.41,145.90,729.76,145.08,[.52,.85]);
  insetSash(k,cuts,left,.24,6.10,.91,2.19);
  for(const y of [2.00,6.08])insetSash(k,cuts,right,.26,y,.96,2.19);
  sash(k,bow,2.63,.28,.97,.67);sash(k,right,.32,.29,.89,.65);
  const end=south(k,729.74,142.79);insetSash(k,cuts,end,2.30,6.25,1.02,2.06);
  const sun=south(k,733.69,139.43);
  k.boxF(sun,0,1.11,3.65,4.20,-.21,.14,'siding:#806951');
  k.boxF(sun,.64,1.18,1.58,3.13,.15,.20,'wood:#856948');
  for(const t of [.54,2.22])k.boxF(sun,t,1.14,.10,3.32,.15,.29,green);
  k.boxF(sun,.49,4.47,1.91,.14,.15,.31,green);
  k.boxF(sun,-.05,5.34,3.77,.18,-.30,.17,green);
  k.boxF(sun,-.05,7.60,3.77,.28,-.30,.17,green);
  for(const [t,w] of [[-.05,.17],[1.70,.17],[3.45,.27]])
    k.boxF(sun,t,5.52,w,2.08,-.30,.17,green);
  for(const t of [.17,1.92])k.window(sun,t,5.57,1.48,1.98,{z:.045,glass,frame:pale,surround:pale,sw:.08,panes:[2,1]});
  k.boxF(sun,-.13,7.90,3.89,.16,-5.40,.28,green);
  for(let i=0;i<35;i++)k.boxF(end,.33+i*.233,.035,.209,1.63+.04*Math.sin(i*2),1.49,1.60,'wood:#af9170');
  // Shallow horizontal attic light in the slope between the two front gables.
  const dormer=south(k,718.31,143.68);
  k.boxF(dormer,0,9.77,3.15,.81,-1.59,.04,green);
  k.window(dormer,.13,9.90,2.86,.51,{z:.08,glass,frame:pale,panes:[3,1],surround:green,sw:.055});
  k.boxF(dormer,-.12,10.60,3.39,.15,-1.67,.22,roof);
  for(const [x,w] of [[711.40,1.97],[715.24,18.13]]){
    k.box({cx:x+w/2,cz:147.96,w,d:2.15},.036,.187,'paint:#788060','paint:#788060');
    k.box({cx:x+w/2,cz:149.09,w,d:.15},.035,.209,base,base);
  }
  porch(k,cuts);
}
function westFace(k:Kit,cuts:WallCut[]){
  const f=west(k,710.01,131.25),sw=west(k,711.21,137.55);
  masonryBase(k,f,6.22);masonryBase(k,sw,6.65);
  for(const t of [.69,3.37])for(const y of [1.64,5.85])insetSash(k,cuts,f,t,y,1.07,2.33);
  k.crossGable(f,0,6.29,9.26,13.42,'shingle:#8c6c5d',roof,green,3.97);
  sash(k,f,2.21,9.84,1.98,1.76,'rect',2);
  for(const t of [.48,5.17])insetSash(k,cuts,sw,t,5.93,.94,2.19);
  insetSash(k,cuts,sw,5.18,1.66,.93,2.27);
  // The photographed west box projects beyond the main brick face. Leave its
  // glazed opening clear through the brick casing under the hipped cap.
  k.boxF(sw,1.23,1.14,3.04,.70,0,.84,brick);
  k.boxF(sw,1.23,3.65,3.04,1.06,0,.84,brick);
  k.boxF(sw,1.23,1.84,.35,1.81,0,.84,brick);
  k.boxF(sw,3.92,1.84,.35,1.81,0,.84,brick);
  k.hip({cx:710.83,cz:140.30,w:3.28,d:1.20,rot:Math.PI/2},4.75,5.43,roof,.12);
  k.window(sw,1.64,1.90,2.22,1.69,{z:.63,glass:'paint:#46564c',frame:green,panes:[4,1],surround:green,sw:.08});
  const eye=west(k,711.39,138.05);
  k.boxF(eye,.02,9.57,3.71,1.08,-2.84,0,green);
  k.window(eye,.24,9.65,3.29,.77,{glass,frame:pale,panes:[4,1],surround:pale,sw:.07});
  for(let i=0;i<15;i++){
    const a=i/15,b=(i+1)/15;
    const t=-.13+4*a,u=-.13+4*b,ya=10.68+.65*Math.sin(Math.PI*a),yb=10.68+.65*Math.sin(Math.PI*b);
    k.quad(k.at(eye,t,10.65,.055),k.at(eye,u,10.65,.055),k.at(eye,u,yb,.055),k.at(eye,t,ya,.055),green,eye.n);
    k.quad(k.at(eye,t,ya,.12),k.at(eye,u,yb,.12),k.at(eye,u,yb,-2.84),k.at(eye,t,ya,-2.84),roof);
  }
}
function driveway(k:Kit,cuts:WallCut[]){
  const near=north(k,710.04,131.23);
  k.crossGable(near,.12,7.99,9.32,13.99,brick,roof,green,3.80);
  sash(k,near,3.23,9.93,.83,1.63);insetSash(k,cuts,near,3.22,6.01,.97,2.37);
  for(const t of [.79,5.71])sash(k,near,t,.22,.77,.71);
  const inset=north(k,718.35,132.24);
  for(const t of [1.08,1.97,2.86])insetSash(k,cuts,inset,t,4.94,.64,2.85,'round');
  k.boxF(inset,.99,4.73,2.62,.15,-.04,.22,lintel);
  const far=north(k,722.29,131.48);
  for(const t of [.60,4.18,7.48]){
    insetSash(k,cuts,far,t,2.06,.87,1.72);insetSash(k,cuts,far,t,6.09,.89,2.03);
  }
  k.crossGable(far,3.27,5.92,9.24,12.78,brick,roof,green,3.31);
  sash(k,far,5.57,9.54,1.21,1.56);
  // The two runs ascend west toward the high landing below the far gable.
  const rail='paint:#3a3836';
  const flight=(x:number,y:number,run:number,rise:number,count:number)=>{
    const f=k.edge(x,131.51,x-1,131.51,[0,-1]),step=run/count;
    for(let i=0;i<count;i++)
      k.boxF(f,i*step,y+rise*(i+1)/count-.07,step-.009,.07,.25,1.14,metal);
    for(const d of [.24,1.08]){
      inclined(k,f,[0,y-.045],[run,y+rise-.045],d,.062,.16,rail);
      inclined(k,f,[0,y+.99],[run,y+rise+.99],d,.042,.053,rail);
      for(let i=0;i<=count;i+=2)k.boxF(f,i*step,y+rise*i/count+.10,.032,.91,d,d+.03,rail);
    }
  };
  const landing=(x:number,y:number,w:number)=>{
    const f=north(k,x,131.51);
    k.boxF(f,0,y-.13,w,.13,-.03,1.18,metal);
    k.boxF(f,.01,y+.98,w-.02,.052,1.11,1.16,rail);
    for(let i=0;i<=6;i++)k.boxF(f,i*(w-.04)/6,y,.032,.98,1.11,1.15,rail);
    for(const t of [.07,w-.10]){
      k.boxF(f,t,y-.30,.07,.16,0,1.13,metal);
      const brace=k.edge(x+t,131.47,x+t,130.35,[1,0]);
      inclined(k,brace,[0,y-1.02],[1.10,y-.28],0,.05,.072,rail);
    }
  };
  flight(734.23,.045,3.39,4.45,23);
  landing(729.95,4.495,.89);
  flight(729.95,4.495,2.70,4.52,23);
  landing(726.26,9.015,.99);
}
function exterior(k:Kit,raw:number[]){
  const points:V2[]=[];for(let i=0;i<raw.length;i+=2)points.push([raw[i],raw[i+1]]);
  const main=[...points.slice(0,6),[733.65,133.90] as V2,...points.slice(8,11),[729.74,145.08] as V2,[728.41,145.88] as V2,[723.41,145.88] as V2,[722.13,145.06] as V2,...points.slice(13)];
  k.prism(main,.02,1.32,base,base);
  k.prism([[733.67,133.90],points[6],points[7],points[8]],.03,1.06,base,base);
  k.prism([[733.67,133.90],points[6],points[7],points[8]],1.08,7.89,brick,roof);
  k.hip({cx:722.75,cz:138.02,w:22.72,d:11.78},9.26,14.21,roof,.23);
  k.hip({cx:714.83,cz:137.77,w:13.02,d:7.73,rot:Math.PI/2},9.28,14.02,roof,.23);
  for(const t of [2.46,3.12,3.78])k.boxF(south(k,711.25,144.30),t,3.65,.38,.11,0,.13,brick);
  for(const [x,z,h] of [[714.58,137.04,15.10],[725.99,137.90,14.88],[730.17,136.18,14.36]])
    k.chimney(x,z,.80,.91,10.44,h,brick,lintel);
  const cuts:WallCut[]=[];
  southFace(k,cuts);westFace(k,cuts);driveway(k,cuts);
  brickEnvelope(k,main,cuts);
}

const model:BuildingModel={name:'Delta Kappa Epsilon',overlay:false,facades:[{"label": "Lowther veranda and southwest gable", "a": [711.25, 144.28], "b": [718.73, 144.27], "photos": 4}, {"label": "South bow and green room", "a": [723.41, 145.88], "b": [728.41, 145.88], "photos": 2}, {"label": "St George hipped bay and eyebrow", "a": [710.03, 131.25], "b": [711.25, 144.28], "photos": 2}, {"label": "North driveway gables and return", "a": [710.03, 131.25], "b": [722.29, 132.27], "photos": 1}, {"label":"North driveway fire escape wall","a":[722.29,131.52],"b":[731.52,131.51],"photos":1}, {"label":"Lowther green room return","a":[733.69,139.43],"b":[737.34,139.43],"photos":1}, {"label":"Lowther veranda front","a":[717.44,146.62],"b":[723.43,146.62],"photos":3}, {"label":"North inset arched lights","a":[718.35,132.24],"b":[722.29,132.24],"photos":1}],views:[
  {
    "label": "Lowther winter broadside",
    "cam": [
      726.5,
      1.66,
      168.8
    ],
    "look": [
      724.0,
      6.03,
      144.28
    ],
    "fov": 70,
    "imageSize": [
      980,
      551
    ],
    "ref": "https://storeys.com/media-library/eaton.jpg?id=34034388&width=980"
  },
  {
    "label": "Southwest chapter view",
    "cam": [
      699.43,
      1.64,
      152.84
    ],
    "look": [
      713.72,
      6.5,
      138.72
    ],
    "fov": 69,
    "imageSize": [
      1300,
      975
    ],
    "ref": "https://www.deltakappaepsilon.ca/img/house/DekeHouseNew-X2.jpg"
  },
  {
    "label": "Northwest driveway reverse",
    "cam": [
      698.9,
      1.64,
      119.34
    ],
    "look": [
      715.04,
      5.8,
      134.02
    ],
    "fov": 66,
    "imageSize": [
      900,
      750
    ],
    "ref": "https://www.acotoronto.ca/images/buildings/Large/Vbppsy9HRs.jpg"
  },
  {
    "label": "Summer Lowther broadside",
    "cam": [
      722.56,
      1.62,
      167.64
    ],
    "look": [
      722.41,
      5.51,
      143.71
    ],
    "fov": 65,
    "imageSize": [
      1080,
      720
    ],
    "ref": "https://thevarsity.ca/wp-content/uploads/2017/09/NEWS_Greek_Life_Behaviour-STEVEN_LEETHE_VARSITY-Delta_Kappa_Epsilon_1080by720.jpg"
  },
  {
    "label": "Southwest porch detail",
    "cam": [
      707.6,
      1.62,
      154.2
    ],
    "look": [
      716.09,
      4.41,
      143.68
    ],
    "fov": 70,
    "imageSize": [
      1700,
      1133
    ],
    "ref": "https://thelocal.to/wp-content/uploads/2025/10/DKE_ResizedForWeb_02.jpg"
  }
],build(k,{parts}){exterior(k,parts[0].r[0]);}};export default model;
