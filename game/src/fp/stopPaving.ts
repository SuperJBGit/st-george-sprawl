import { boundaries } from './collegeCycleways.data';

// City 2025 + leaf-off 2024, adjusted to the saved rails, shelter feet and
// surveyed noses. World-space paving only. The surfaces share road physics.
type Pen = CanvasRenderingContext2D;
// longitudinal start/end, two track-facing offsets, outer edge, taper end.
// Positive taper is at the high station, negative at the low station.
const medians = [
  [672,711,381.52,381.38,378.51,1],
  [670,708,387.67,387.6,389.95,1],
  [782,826.5,387.53,387.405,389.7,-1],
  [858.6,894,381.15,381.16,378.67,1],
  [997,1033,381.38,381.44,378.85,-1],
  [1062,1094,387.96,387.81,390.04,1],
  // College north already has a raised tree strip and shelter base to 1397.
  [1397,1406.5,389.24,389.42,391.58,0],
  [1455.6667,1502,382.42,382.78,380.32,1],
  [1692,1731,383.1,383.1,379.98,1],
  [1692,1724,389.38,389.44,392.12,1],
];
const islands = [
  [316,358.25,1429.32,1429.64,1431.75,-1],
  [412.0833,451,1434.74,1436.04,1432.63,1],
];

export function paintBoarding(c:Pen,x:number,z:number,w:number,h:number,ppm:number) {
  if ((x>453||x+w<315||z>1450||z+h<1420) &&
      (x>393||x+w<377||z>1732||z+h<669)) return;
  c.save();
  c.setTransform(ppm,0,0,ppm,-x*ppm,-z*ppm);
  c.setLineDash([]);
  for (const vertical of [false,true]) {
    const u=vertical?z:x, v=vertical?x:z;
    for (const [a,b,p,q,out,end] of vertical?medians:islands) {
      if (b<u||a>u+(vertical?h:w)||Math.max(p,q,out)+2<v||
        Math.min(p,q,out)-2>v+(vertical?w:h)) continue;
      c.save();
      if (vertical) c.transform(0,1,1,0,0,0);
      const sign=Math.sign(out-p), len=b-a;
      const slope=(q-p)/len;
      const depth=vertical?Math.abs(out-q):a<400?1.95:2.49;
      c.transform(1,slope,0,sign,a,p);
      const left=end<0?2.8:0, right=end>0?2.8:0;
      // Underlap the continuous slab, especially at the curved east switch.
      // Track concrete paints next and defines the final running edge.
      c.beginPath();
      c.moveTo(0,-.86);c.lineTo(len,-.86);c.lineTo(len,depth-right*.42);
      c.lineTo(len-right,depth);c.lineTo(left,depth);c.lineTo(0,depth-left*.42);
      c.closePath();c.clip();
      c.fillStyle='#bfb7aa';c.fillRect(0,-.86,len,depth+.86);
      for(let i=0;i<len;i+=2.45){
        c.fillStyle=i%7<2.5?'#c8c0b1':'#c4bcaf';
        c.fillRect(i,-.86,2.41,depth+.63);
      }
      c.fillStyle='#766f65';c.fillRect(0,depth-.12,len,.12);
      c.fillStyle='#d9cdbb';c.fillRect(0,depth-.25,len,.14);
      if(end){
        // Recessed joints mark the flush approach. Leave the crossing clear.
        const ramp=end>0?0:len-2;
        c.fillStyle='#aca598';c.fillRect(ramp,.18,2,depth-.44);
        c.fillStyle='#797468';c.fillRect(ramp+1,.2,.06,depth-.47);
      }
      c.restore();
    }
  }
  c.restore();
}

// Short remnants between paired zebra cuts fall inside the cross street.
// Do not connect the buffer or its original longitudinal paint through it.
export function outsideCrossing(p:number[]) {
  const a=Math.min(p[0],p.at(-2)!), b=Math.max(p[0],p.at(-2)!);
  return !((a>=118 && b<=135)||(a>=532 && b<=548)||(a>=920.1 && b<=941)||
    (a>=1163 && b<=1209)||(a>=1433 && b<=1452)||(a>=1559 && b<=1565));
}

// The bake supplies two parallel strokes on tracks, one on ordinary lanes.
// Select the outer member by its signed offset, even on the reversed way.
const bands=boundaries.flatMap(([id,side,style,p],i)=>{
  const length=Math.abs(p.at(-2)!-p[0]);
  if(!outsideCrossing(p)||style==='advisory'||length<2) return [];
  const sign=(side==='right'?1:-1)*Math.sign(p.at(-2)!-p[0]);
  if(style==='track' && boundaries.some(([key,s,,r],j)=>j!==i&&id===key&&s===side&&
    Math.abs(r[0]-p[0])<.5&&Math.abs(r.at(-2)!-p.at(-2)!)<.5&&sign*(r[1]-p[1])>.13)) return [];
  return [{p,sign,track:style==='track'}];
});

export function paintBands(c:Pen,x:number,z:number,w:number,h:number){
  if(z>1455||z+h<1413) return;
  c.save();
  c.setLineDash([]);
  for(const {p,sign,track} of bands){
    if(Math.min(p[0],p.at(-2)!)>x+w+1||Math.max(p[0],p.at(-2)!)<x-1)continue;
    for(let i=2;i<p.length;i+=2){
      const f=p[i]>p[i-2]?i-2:i,t=f===i?i-2:i;
      const dx=p[t]-p[f],dz=p[t+1]-p[f+1];
      if(dx<.01||p[t]<x||p[f]>x+w)continue;
      const start=Math.max(p[f],p[f]<385?0:412.09), stop=Math.min(p[t],p[t]<385?358.24:1556);
      if(stop<=start)continue;
      c.save();
      c.transform(1,dz/dx,0,sign,p[f],p[f+1]);
      const a=start-p[f],len=stop-start;
      const west=start<358.25;
      const width=west?1.8:1.65;
      c.fillStyle=west?'#646367':'#51535a';
      c.fillRect(a,0,len,width);
      c.fillStyle='#97958e';c.fillRect(a,width-.12,len,.12);
      if(track) {
        // Keep curb breaks at the source cuts, side roads, gate and stops.
        const gaps=sign>0?[[86,121],[661,700],[867,920],[1132,1163]]:
          [[135,166],[730,770],[867,896],[939,968],[1144,1163]];
        let lo=Math.max(start,Math.min(p[0],p.at(-2)!)+.8);
        const hi=Math.min(stop,Math.max(p[0],p.at(-2)!)-.8);
        function curb(l:number,r:number) {
          if(r<=l)return;
          c.fillStyle='#817d73';c.fillRect(l-p[f],-.32,r-l,.31);
          c.fillStyle=west?'#d3cabb':'#bcbab3';
          c.fillRect(l-p[f],-.29,r-l,.23);
          c.fillStyle='#79766e';
          for(let k=Math.ceil(l/3)*3;k<r;k+=3)c.fillRect(k-p[f],-.31,.045,.29);
        }
        for(const [l,r] of gaps){
          curb(lo,Math.min(hi,l));lo=Math.max(lo,r);
        }
        curb(lo,hi);
      }
      c.restore();
    }
  }
  // Raised integrated boarding zones on the two west approaches. The stop
  // pole is on the sidewalk. The platform belongs on the cycle alignment.
  for(const [a,b,start,end,s] of [[87,117,1429.53,1430.12,1],[136,154.8,1419.76,1420.04,-1],[163.8,166,1420.19,1420.22,-1]]){
    if(b<x||a>x+w)continue;
    c.save();c.transform(1,(end-start)/(b-a),0,s,a,start);
    c.fillStyle='#bdb7ab';c.fillRect(0,0,b-a,1.85);
    c.fillStyle='#767674';c.fillRect(0,.42,b-a,1.43);
    c.fillStyle='#99968e';
    for(let i=2;i<b-a;i+=2)c.fillRect(i,0,.047,1.85);
    c.fillStyle='#d4af56';c.fillRect(0,.1,b-a,.32);
    c.fillRect(s>0?b-a-.24:0,.42,.24,1.42);
    c.fillStyle='#e4e1d7';
    for(let j=.18;j+.24<b-a;j+=.52)c.fillRect(j,.47,.24,.21);
    c.fillStyle='#a8863f';
    for(let i=.12;i<b-a;i+=.16)c.fillRect(i,.19,.055,.145);
    c.restore();
  }
  c.restore();
}

// Reuse the exact boarding extents in the interactive progress map.
export { medians as boardingMedians, islands as boardingIslands };
