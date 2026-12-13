// City-only ground paint. All levels use world metres, including the worker tiles.
// Use the directed rail centrelines for the switches too. No surface overlay mesh.
type Point=[number,number];
type Run={pts:Point[];west:number;east:number;north:number;south:number;spadina:boolean;turn:boolean};
const cache=new WeakMap<number[][],Run[]>();
function survey(rails:number[][]){
 const known=cache.get(rails);
 if(known)return known;
 const list:Run[]=[];
 for(const path of rails){
  const pts:Point[]=[];
  for(let j=0;j<path.length;j+=2)pts.push([path[j],path[j+1]]);
  if(pts.length<2)continue;
  const xx=pts.map(p=>p[0]),zz=pts.map(p=>p[1]);
  const west=Math.min(...xx),east=Math.max(...xx),north=Math.min(...zz),south=Math.max(...zz);
  const spadina=west>300&&east<460&&south-north>50;
  const turn=!spadina&&east-west<80;
  list.push({pts,west,east,north,south,spadina,turn});
 }
 cache.set(rails,list);
 return list;
}
type Pen=CanvasRenderingContext2D;

export function concrete(c:Pen,rails:number[][],x:number,z:number,w:number,h:number,ppm:number,heads=true){
 const X=x+w,Z=z+h;
 if(Z<643||((x>452||X<317)&&(Z<1413||z>1455)))return;
 const visible=survey(rails).filter(l=>l.east+3>x&&l.west-3<X&&l.south+3>z&&l.north-3<Z);
 if(!visible.length)return;
 c.save();
 c.setTransform(ppm,0,0,ppm,-x*ppm,-z*ppm);
 // Stop at the Sussex end of the portal. The College branches terminate
 // at the edge of the surveyed east-west street, not down the side streets.
 c.beginPath();c.rect(317,643,135,1200);c.rect(-1,1413,1702,42);c.clip();
 c.lineJoin='round';c.lineCap='butt';c.setLineDash([]);
 function stroke(col:string,width:number){c.strokeStyle=col;c.lineWidth=width;c.stroke();}
 function line({pts}:Run,off=0){
  c.beginPath();
  for(let i=0;i<pts.length;i++){
   const [a,b]=pts[Math.max(0,i-1)],[u,v]=pts[Math.min(pts.length-1,i+1)];
   const k=off/(Math.hypot(u-a,v-b)||1);
   const px=pts[i][0]+(v-b)*k,pz=pts[i][1]-(u-a)*k;
   if(i)c.lineTo(px,pz);else c.moveTo(px,pz);
  }
 }
 // Dark construction cut on the asphalt side, then fill the union so a
 // turnout never leaves a false black stripe across the through route.
 for(const r of visible){
  line(r);stroke('#585653',r.spadina?3.99:r.turn?3.10:3.63);
 }
 for(const r of visible){
  line(r);stroke(r.spadina?'#c7bdad':r.turn?'#b5aa9d':'#bbb6ab',r.spadina?3.82:r.turn?2.98:3.49);
 }
 // The crossing's interior is a single concrete pour. Fill the triangular
 // spaces between diverging roads up to the inner edges of the four walks.
 if(x<402&&X>369&&z<1448&&Z>1415){
  c.save();c.beginPath();
  for(const [a,b] of [[369.83,1416.67],[371.67,1415.08],[400,1424.5],[400.58,1426.17],
    [401.83,1447.33],[371.67,1439.17]])c.lineTo(a,b);
  c.closePath();c.clip();c.fillStyle='#b7aea2';c.fillRect(369,1415,34,33);
  c.beginPath();
  for(let a=372;a<403;a+=4.8){c.moveTo(a,1414);c.lineTo(a+.8,1449);}
  for(let b=1410;b<1449;b+=4.2){c.moveTo(369,b);c.lineTo(403,b+10);}
  stroke('rgba(64,53,43,.38)',.037);c.restore();
 }
 // Continuous pale margins and scuffed strips. Keep the paving flush on
 // College. Spadina's separate median has a narrow lip except at road mouths.
 for(const r of visible){
  if(r.turn)continue;
  const {pts,spadina}=r;
  let distance=0;
  for(let j=1;j<pts.length;j++){
   const [a,b]=pts[j-1],[u,v]=pts[j],d=Math.hypot(u-a,v-b);
   if(!d)continue;
   const start=distance;distance+=d;
   if(Math.min(a,u)>X+3||Math.max(a,u)<x-3||Math.min(b,v)>Z+3||Math.max(b,v)<z-3)continue;
   const dx=(u-a)/d,dz=(v-b)/d;
   c.save();c.translate(a,b);c.rotate(Math.atan2(dz,dx));
   const pitch=spadina?3.2:3.6;
   const half=spadina?1.90:1.73;
   const from=Math.max(0,Math.min((x-a)*dx,(X-a)*dx)+Math.min((z-b)*dz,(Z-b)*dz)-3);
   const to=Math.min(d,Math.max((x-a)*dx,(X-a)*dx)+Math.max((z-b)*dz,(Z-b)*dz)+3);
   for(let n=Math.floor((start+from)/pitch);n*pitch<start+to;n++){
    const t=n*pitch-start,q=Math.max(t,0),len=Math.min(t+pitch,d)-q;
    if(len<=0)continue;
    const xx=a+dx*q,zz=b+dz*q;
    const junction=xx>362&&xx<410&&zz>1415&&zz<1448;
    if(!junction){
     if(n%7===2||n%11===0){
      c.fillStyle=n%7===2?'rgba(87,72,57,.079)':'rgba(255,250,242,.115)';
      c.fillRect(q,-half,len,2*half);
     }
     if(t>=0){c.fillStyle='rgba(63,58,52,.6)';c.fillRect(t,-half,.036,2*half);}
     if(spadina&&((zz>677&&zz<830)||(zz>857&&zz<1033)||(zz>1062&&zz<1133)||
       (zz>1327&&zz<1401)||(zz>1464&&zz<1652)||(zz>1692&&zz<1833))){
      // Both directed lines have the outer shoulder to the driver's right.
      c.fillStyle='#898278';c.fillRect(q,1.64,len,.26);
      c.fillStyle='#ded5c6';c.fillRect(q,1.66,len,.18);
      c.fillStyle='rgba(67,55,44,.20)';c.fillRect(q,1.48,len,.15);
     }
    }
   }
   c.restore();
  }
 }
 for(const r of visible)for(const sign of [-1,1]){
  line(r,sign*.7475);
  stroke('rgba(90,72,58,.14)',.48);
  stroke('rgba(89,71,59,.22)',.25);
 }
 // Short parallel keeper rails at the switch throats. Limit this detail
 // to the mapped junction curves, keeping the running faces continuous.
 if(x<422&&X>352&&z<1468&&Z>1401){
  for(const {turn,pts} of visible)if(turn&&pts[0][0]<420){
   for(const sign of [-1,1]){
    c.beginPath();
    for(const reverse of [false,true]){
     const src=reverse?pts.slice().reverse():pts;
     let remaining=4.3;
     for(let i=1;i<src.length&&remaining>0;i++){
      const [a,b]=src[i-1],[u,v]=src[i],d=Math.hypot(u-a,v-b);
      if(!d)continue;
      const k=sign*.634/d,f=Math.min(1,remaining/d);
      if(i===1)c.moveTo(a+(v-b)*k,b-(u-a)*k);
      c.lineTo(a+(u-a)*f+(v-b)*k,b+(v-b)*f-(u-a)*k);remaining-=d;
     }
    }
    stroke('#55504b',.075);
   }
  }
 }
 if(heads)steel(visible);
 c.restore();

 function steel(runs:Run[]){
  for(const r of runs)for(const sign of [-1,1]){
   line(r,sign*.7475);stroke('#454343',.153);
   if(ppm>4){line(r,sign*.782);stroke('#a5a6a4',.064);}
  }
 }
}
