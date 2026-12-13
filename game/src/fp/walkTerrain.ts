import * as THREE from 'three';
import survey from './walkSurvey.json';
import { musicBridgeHeight } from './musicBridge';

// Ontario GTA 2023 lidar DTM, EPSG:6647 metres. See the matching profile.csv
// in philosophers-walk-20261212 for the two street ties and threshold blends.
// Integer centimetres on a 2 m grid, with identical diagonal for mesh/contact.
const {ways}=survey;
// Keep the original survey intact. Fit the bank beneath the west bridge
// at the shared mesh/contact vertices. The old landing crossed its middle.
const cm=survey.cm.map(row=>row.slice());
for(let z=644;z<=652;z+=2){
 const row=cm[(z-436)/2];
 for(let x=1030;x<=1052;x+=2){
  const i=(x-980)/2;
  if(x<=1032){
   if(z>=646 && z<=650) row[i]=x===1030 ? -5 : 6;
   continue;
  }
  const deck=musicBridgeHeight(x,648)!;
  // Keep the outboard vertices close to the survey where the deck is narrow.
  const clearance=z===644 || z===652 ? -.12 : .13;
  row[i]=Math.min(row[i],Math.floor(100*(deck-clearance)));
 }
}
export function bank(x:number,z:number){
 if(x<980||x>=1064||z<436||z>=804)return 0;
 const a=(x-980)/2,b=(z-436)/2,i=Math.floor(a),j=Math.floor(b);
 const u=a-i,v=b-j,A=cm[j][i],B=cm[j][i+1],C=cm[j+1][i],D=cm[j+1][i+1];
 return (u+v<=1?A+(B-A)*u+(C-A)*v:D+(B-D)*(1-v)+(C-D)*(1-u))*.01;
}

// Keep ground paint and near-ground detail on the original map UVs.
export function walkTile(x:number,z:number,w:number,h:number){
 if(x>980||z>436||x+w<1064||z+h<804)return;
 const xs=[x,...cm[0].map((_,i)=>980+i*2),x+w];
 const zs=[z,...cm.map((_,i)=>436+i*2),z+h];
 const pos:number[]=[],uv:number[]=[],ix:number[]=[],n=xs.length;
 for(let j=0;j<zs.length;j++)for(let i=0;i<n;i++){
  const a=xs[i],b=zs[j],k=j*n+i;
  pos.push(a-x-w/2,z+h/2-b,bank(a,b));
  uv.push((a-x)/w,1-(b-z)/h);
  if(i+1<n&&j+1<zs.length)ix.push(k,k+n,k+1,k+1,k+n,k+n+1);
 }
 const geo=new THREE.PlaneGeometry(w,h);
 geo.setIndex(ix);
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 geo.deleteAttribute("normal");geo.computeVertexNormals();
 return geo;
}

const len=Math.hypot(6.51,3.4);
export const lawJoin=[[1046.47,707.34],[1048.35,703.76],[1051.51,704.72],[1051.74,705.64],[1046.74,707.46]];
export const lawDeck=[[1043.91,708.83],[1047.40,707.68],[1050.13,705.56],[1089.75,705.56],[1089.75,710.70],[1043.91,710.70]];
function inside(x:number,z:number,p:number[][]){
 let hit=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [a,b]=p[i],[c,d]=p[j];
  if((z>b)!==(z>d)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit;
 }
 return hit;
}
// Surface over existing Bora Laskin and Edward Johnson entrance geometry.
export function walkContact(x:number,z:number){
 if(z<436||z>804||x<980||x>1090)return;
 // TELUS eastern court. Bridge the 12 mm coping joint and 1 mm
 // tread seams without changing either building or the Bloor doors.
 if(z>=465.179&&z<=473.358&&x>=1008.285&&x<1022.699){
  if(x<1020.22)return 1.403;
  if(z>=465.3765&&z<=473.1395)return .176*(8-Math.floor((x-1020.22)/.31));
 }
 if(x>=1039&&z>699&&z<711){
  const a=x-1040.9,b=z-702.15,t=(6.51*a+3.4*b)/len;
  if(t>=0&&t<len-.00001&&Math.abs(6.51*b-3.4*a)<1.91*len)
   return .16*Math.min(17,1+Math.floor(17*t/len));
  if(inside(x,z,lawDeck))return 2.72;
  if(inside(x,z,lawJoin)||(Math.abs(t-len)<.00001&&Math.abs(6.51*b-3.4*a)<1.90*len))return 2.695;
 }
 const musicFloor=musicBridgeHeight(x,z);
 if(musicFloor!==undefined)return musicFloor;
 if(z>775&&z<786&&x>1030&&x<1046){
  let high=bank(x,z);
  for(const step of gardenSteps){
   const a=x-step.x,b=z-step.z;
   if(Math.abs(a*step.u+b*step.v)<=step.l/2+.002&&Math.abs(a*step.v-b*step.u)<=.8301)
    high=Math.max(step.y,high);
  }
  return high;
 }
 return bank(x,z)||undefined;
}

export const stonePaths=[ways[281324107],ways[34106015],ways[868926477],ways[8095832]];
export function paintWalk(ctx:CanvasRenderingContext2D,x:number,z:number,w:number,h:number,ppm:number){
 if(x>1055||x+w<1008||z>806||z+h<433)return;
 ctx.save();
 ctx.setTransform(ppm,0,0,ppm,-x*ppm,-z*ppm);
 ctx.lineCap='round';ctx.lineJoin='round';
 for(const pass of [0,1,2,3]){
  for(const points of stonePaths){
   const north=points===stonePaths[0],wide=north?3.45:points===stonePaths[1]?2.95:2.55;
   ctx.beginPath();
   for(const [a,b] of points)ctx.lineTo(a,b);
   ctx.lineWidth=wide-[0,.085,.36,.43][pass];
   ctx.strokeStyle=['#877e73','#d0c9b9','#998e82',north?'#c8c5ba':'#b9afa1'][pass];
   ctx.stroke();
  }
 }
 if(ppm>5){
  ctx.lineCap='butt';
  for(const points of stonePaths){
   const north=points===stonePaths[0],width=north?3:points===stonePaths[1]?2.51:2.1;
   ctx.strokeStyle='rgba(72,60,49,.42)';
   ctx.lineWidth=.018;ctx.beginPath();
   for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    if(Math.min(a,c)>x+w+2||Math.max(a,c)<x-2||Math.min(b,d)>z+h+2||Math.max(b,d)<z-2)continue;
    const l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l;
    const n=Math.max(1,Math.round(l/(north?.92:.25)));
    for(let j=0;j<n;j++){
     const px=a+j*(c-a)/n,pz=b+j*(d-b)/n;
     ctx.moveTo(px+v*width/2,pz-u*width/2);ctx.lineTo(px-v*width/2,pz+u*width/2);
     for(let m=(j%2?.5:1);m<(north?3:6);m++){
      const o=width*(m/(north?3:6)-.5);
      ctx.moveTo(px-v*o,pz+u*o);ctx.lineTo(px-v*o+(c-a)/n,pz+u*o+(d-b)/n);
     }
    }
   }
   ctx.stroke();
  }
 }
 // Complete the short paved connection to the existing diagonal Law flight.
 if(x+w>1034&&x<1043&&z+h>699&&z<704){
  ctx.beginPath();ctx.moveTo(1035.95,701.8);ctx.lineTo(1038.3,700.82);ctx.lineTo(1040.9,702.15);
  ctx.strokeStyle='#b8b2a9';ctx.lineWidth=2.14;ctx.lineCap='round';ctx.stroke();
 }
 ctx.restore();
}

// Way 1473377490 has a stepped garden approach with no rail. Stations and
// riser spacing are interpolated, following the surveyed climb.
export const gardenSteps=ways[1473377490].slice(1,-1).flatMap(([a,b],i)=>{
 const [c,d]=ways[1473377490][i+2],len=Math.hypot(c-a,d-b);
 const n=Math.max(1,Math.round(len/1.45)),l=len/n,u=(c-a)/len,v=(d-b)/len;
 return Array.from({length:n},(_,j)=>{
  const x=a+u*l*(j+.5),z=b+v*l*(j+.5);
  return {x,z,u,v,l,y:bank(x+u*l*.5,z+v*l*.5)+(i===ways[1473377490].length-3&&j===n-1?0:.032)};
 });
});
