import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';

// Sacred Heart House, world 143, City 41. The baked Jesuits name points to No. 39.
// Never replace that building or place this work relative to its bounding box.
const model: BuildingModel = {
  name:'Jesuits in English Canada', overlay:true,
  facades:[
    {label:'Sacred Heart arch',a:[1312.85,942.1],b:[1312.76,936.61],photos:1},
    {label:'Mason west gable',a:[1312.96,948.79],b:[1312.85,942.1],photos:1},
    {label:'Chimney return',a:[1319.29,948.7],b:[1312.96,948.79],photos:1},
    {label:'Garden room cheek',a:[1320.02,952.91],b:[1319.65,949.42],photos:1}
  ],
  views:[
    {label:'Swan • stone portal',ref:'ref1.jpeg',cam:[1305,1.65,939.4],look:[1312,1.28,939.32],fov:41,imageSize:[1200,1798]},
    {label:'Krawczyk • southwest, provisional alignment',ref:'https://www.acotoronto.ca/images/buildings/Large/FTVHYWkKwp.jpg',cam:[1296,1.65,958],look:[1316,6.6,944],fov:58,imageSize:[1050,850]}
  ],
  build(k){
    const W=k.edge(1312.96,948.79,1312.76,936.61), S=k.edge(1319.29,948.7,1312.96,948.79);
    const R=k.edge(1320.02,952.91,1319.65,949.42);
    const brick='brick:#864835,#c49d83', stone='ashlar:#ceb58e', trim='paint:#dfd4b8',
      timber='paint:#49372c',door='paint:#261e1b',slate='slate:#49494a', glass='glass:#354043';
    const sash=(F:Frame,x:number,y:number,w:number,h:number,z:number,n=2,round=false)=>
      k.window(F,x,y,w,h,{shape:round?'round':'rect',z,panes:[n,3],frame:trim,surround:stone,sw:.105,proj:.22,glass});
    k.boxF(W,-.31,.004,W.len+.32,10.77,.06,.34,brick);
    k.boxF(W,-.33,.008,W.len+.35,1.46,.35,.48,stone);
    k.boxF(W,-.345,1.47,W.len+.37,.13,.35,.54,trim);
    // Portal. Shallow compound head, deep exposed soffit and radiating stone joints.
    const c=9.59, a=c-1.12,b=c+1.12;
    k.boxF(W,a,.31,2.24,3.38,.36,.55,door);
    k.boxF(W,c-.76,.37,1.52,2.53,.56,.63,timber);
    k.boxF(W,c-.39,1.24,.78,1.21,.64,.67,glass);
    k.boxF(W,c+.45,1.08,.08,.18,.66,.76,'paint:#bb935c');
    for(const x of [a+.14,b-.4])k.boxF(W,x,1.1,.26,1.61,.56,.605,glass);
    for(const x of [a-.67,b])k.boxF(W,x,.015,.67,3.065,.35,1.78,stone);
    const point=(x:number,y:number,z:number)=>k.at(W,x,y,z);
    const arch=(i:number,r:number,z:number)=>{
      const t=Math.PI*i/20;
      return point(c-(1.12+r)*Math.cos(t),3.08+(.43+r)*Math.sin(t),z);
    };
    for(let i=0;i<20;i++){
      k.quad(arch(i,0,.55),arch(i+1,0,.55),arch(i+1,0,1.78),arch(i,0,1.78),stone,point(c,2.1,1).sub(arch(i,0,1)));
      k.quad(arch(i,0,1.78),arch(i+1,0,1.78),arch(i+1,.24,1.82),arch(i,.24,1.82),i%2?stone:'paint:#c5ae8d',W.n);
    }
    const head=[point(a-.67,3.08,1.78),...Array.from({length:21},(_,i)=>arch(i,.24,1.78)),point(b+.67,3.08,1.78),point(b+.67,4.29,1.78),point(a-.67,4.29,1.78)];
    k.face(head,stone,W.n);
    for(const x of [a-.67,b+.67])k.quad(point(x,3.08,.34),point(x,3.08,1.78),point(x,4.29,1.78),point(x,4.29,.34),stone,W.u.clone().multiplyScalar(x<c?-1:1));
    k.boxF(W,a-.6,4.435,3.44,.51,.31,1.07,brick);
    k.boxF(W,a-.7,4.3,3.64,.14,.31,1.93,trim);
    for(let i=0;i<3;i++)k.boxF(W,a-.05,.012+i*.112,2.34,.11,.57,2.62-i*.31,stone);
    for(const x of [a-.62,b+.12])k.boxF(W,x,.07,.51,1.31,1.79,1.85,stone);
    k.boxF(W,c-.038,3.31,.076,.17,1.01,1.09,door);
    k.boxF(W,c-.09,3.07,.18,.23,.965,1.145,'paint:#b6aa89');
    sash(W,6.77,2.18,.76,1.56,.36,1,true);
    for(const x of [8.34,9.45,10.56])k.boxF(W,x,4.45,.24,.49,.44,1.56,timber);
    k.boxF(W,7.96,4.95,3.25,3.03,.35,1.68,timber);
    for(let i=0;i<4;i++)sash(W,8.1+i*.77,5.23,.55,2.42,1.69,1);
    k.boxF(W,7.87,8,3.43,.19,.36,1.81,trim);
    // Inventory-based west bay and return, pending winter image recovery.
    k.boxF(W,.74,.025,5.18,5.19,.49,1.49,brick);
    k.boxF(W,.735,.032,5.19,1.48,.5,1.5,stone);
    for(let i=0;i<3;i++){
      sash(W,1.06+i*1.55,1.97,1.34,2.64,1.5);
      sash(W,1.27+i*1.55,.34,.91,.83,1.51);
    }
    for(const x of [.74,5.92]){
      const cheek={o:point(x,0,.34),u:W.n,n:W.u.clone().multiplyScalar(x<1?-1:1),len:1.15};
      sash(cheek,.23,2.15,.67,2.24,.01,1);
    }
    k.boxF(W,.65,5.23,5.36,.19,.35,1.62,stone);
    for(let i=0;i<7;i++)k.boxF(W,.77+i*.78,5.43,.45,.31,1.07,1.48,brick);
    for(const x of [1.81,3.49])sash(W,x,6.06,1.33,2.54,.37);
    function gable(F:Frame,start:number,width:number,y:number,h:number){
      const at=(u:number,v:number,z:number)=>k.at(F,start+u,y+v,z);
      const A=at(0,0,.77),B=at(width,0,.77),C=at(width/2,h,.77);
      k.face([A,B,C],trim,F.n);
      k.quad(A,B,at(width,0,.16),at(0,0,.16),timber,A.clone().set(0,-1,0));
      for(const edge of [0,width]){
        const e=at(edge,0,.86),p=at(width/2,h,.86);
        k.quad(e,p,at(width/2,h,-3.75),at(edge,0,-3.75),slate,A.clone().set(0,1,0));
        k.quad(e,p,at(width/2,h-.21,.86),at(edge,-.21,.86),timber,F.n);
      }
      for(let i=1;i<8;i++)k.boxF(F,start+width*i/8-.05,y,.1,h*Math.min(i,8-i)/4,.78,.82,timber);
      sash(F,start+width/2-.86,y+.45,1.72,1.67,.84,3);
    }
    gable(W,-.21,7.15,9.47,4.86);
    k.boxF(S,0,.018,6.65,10.72,.09,.315,brick);
    k.boxF(S,1.96,8.77,1.15,.45,.32,.76,timber);
    k.boxF(S,4.61,.024,1.27,14.79,.33,.87,brick);
    k.boxF(S,4.49,14.82,1.51,.25,.11,1.01,stone);
    for(const y of [2,6.05])sash(S,1.78,y,1.47,2.42,.34);
    gable(S,.19,4.24,9.22,3.8);
    for(let i=0;i<7;i++)k.boxF(S,4.32+i*.34,8.61,.129,.77,.35,.65,stone);
    k.boxF(S,4.25,9.39,2.32,.13,.34,.71,trim);
    k.boxF(R,0,.017,R.len,4.8,.12,.35,brick);
    for(const x of [.24,1.87]){
      k.boxF(R,x,1.03,1.35,2.62,.36,.38,'brick:#694133');
      for(const u of [x-.09,x+1.36])k.boxF(R,u,.96,.087,2.87,.351,.49,brick);
    }
    k.boxF(R,-.02,3.84,R.len+.04,.21,.33,.56,stone);
    k.boxF(R,-.04,4.82,R.len+.08,.29,.095,.66,'copper:#577b69');
  }
};
export default model;
