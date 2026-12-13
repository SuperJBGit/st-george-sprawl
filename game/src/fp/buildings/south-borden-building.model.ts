import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Kit, Frame, V2} from '../kit/kit';
const model: BuildingModel = {name:'South Borden Building',overlay:true,views:[
  {
    "cam": [
      450.05976,
      1.65,
      1237.05379
    ],
    "look": [
      464.02658,
      6.18145,
      1223.47461
    ],
    "fov": 60.42473,
    "label": "Krawczyk southwest corner",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/BordenBldgSouth.jpg",
    "imageSize": [
      1000,
      726
    ]
  },
  {
    "cam": [
      461.8493,
      1.65,
      1240.0127
    ],
    "look": [
      460.40602,
      5.9851,
      1220.5416
    ],
    "fov": 45.82897,
    "label": "Krawczyk Spadina approach",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/BordenBldg1.jpg",
    "imageSize": [
      1000,
      814
    ]
  },
  {
    "cam": [
      445.09699,
      1.65,
      1188.42571
    ],
    "look": [
      459.7059,
      6.00931,
      1201.37084
    ],
    "fov": 54.07808,
    "label": "Teif bridge and loading return",
    "ref": "https://www.daniels.utoronto.ca/sites/default/files/2026-07/UofT96673_2024-07-10-South-Borden-Building-Polina-Teif-52-scaled.jpg",
    "imageSize": [
      1024,
      683
    ]
  },
  {
    "cam": [
      442.63743,
      1.65,
      1204.64903
    ],
    "look": [
      459.70201,
      6.68023,
      1195.51137
    ],
    "fov": 64.54923,
    "label": "Krawczyk bridge elevation",
    "ref": "https://www.acotoronto.ca/images/buildings/Large/BordenBldg2.jpg",
    "imageSize": [
      500,
      352
    ]
  }
], build() {} };
const brick = 'brick:#ac8778', base = 'brick:#a69489', infill = 'brick:#a47562';
const stone = 'paint:#ccb9a6', red = 'paint:#8d483f', pink = 'metal:#c28b80';
const green = 'metal:#667e72', glass = 'glass:#43554b', iron = 'paint:#414442';
const up = new Vector3(0,1,0);
type Opening = {center:number; bottom:number; width:number; height:number; arch?:boolean; filled?:boolean; bars?:number; rise?:number; door?:boolean};

function ring(k:Kit, f:Frame, o:Opening, depth:number) {
  const {center,bottom,width,height}=o;
  const left=center-width/2, right=center+width/2, top=bottom+height;
  const pairs:V2[]=[[left,bottom],[right,bottom]];
  if (o.arch) {
    const rise=o.rise ?? Math.min(width*.48,height*.45);
    for(let i=0;i<=16;i++) {
      const angle=Math.PI*i/16;
      pairs.push([center+width*.5*Math.cos(angle),top-rise+rise*Math.sin(angle)]);
    }
  } else pairs.push([right,top],[left,top]);
  return pairs.map(([t,y])=>k.at(f,t,y,depth));
}

function panel(k:Kit,f:Frame,bottom:number,top:number,mat:string,holes:Opening[],depth:number) {
  const boundary=[k.at(f,0,bottom,depth),k.at(f,f.len,bottom,depth),k.at(f,f.len,top,depth),k.at(f,0,top,depth)];
  k.face(boundary,mat,f.n,holes.map(h=>ring(k,f,h,depth)));
  for(const o of holes) {
    const recess=o.filled?.13:o.arch?.30:o.door?.28:.23;
    const front=ring(k,f,o,depth),back=ring(k,f,o,depth-recess);
    const inside=k.at(f,o.center,o.bottom+o.height*.45,depth);
    front.forEach((p,i)=>{
      const j=(i+1)%front.length;
      k.quad(p,front[j],back[j],back[i],i===0?stone:mat,inside.clone().sub(p));
    });
    k.face(back,o.filled?infill:o.door?'paint:#40584c':glass,f.n);
    if(o.filled){
      k.boxF(f,o.center-o.width/2-.055,o.bottom-.085,o.width+.11,.08,depth-.095,depth+.09,stone);
      continue;
    }
    if(o.door){
      for(const side of [-1,1])k.boxF(f,o.center+side*(o.width/2-.035)-.025,o.bottom+.016,.05,o.height-.032,depth-recess+.01,depth-recess+.06,iron);
      k.boxF(f,o.center-o.width/2+.018,o.bottom+o.height-.07,o.width-.036,.052,depth-recess+.065,depth-recess+.082,iron);
      continue;
    }
    if(!o.arch && !o.door && o.bars===2){
      const left=o.center-o.width/2, right=left+o.width;
      for(const side of [left-.10,right])k.boxF(f,side,o.bottom,.10,o.height,depth+.011,depth+.053,stone);
      k.boxF(f,left-.10,o.bottom+o.height,o.width+.20,.115,depth+.012,depth+.058,stone);
    }
    const {center,width,bottom:y,height:h}=o, x=center-width/2;
    const z=depth-recess, bars=o.bars??2;
    for(let i=0;i<=bars+1;i++){
      const fraction=bars===2&&!o.arch?[0,.26,.74,1][i]:i/(bars+1);
      const u=.035+(width-.07)*fraction, t=(2*u/width)-1;
      const head=h-(o.arch?(o.rise ?? Math.min(width*.48,h*.45))*(1-Math.sqrt(1-t*t)):0);
      const thick=i===0||i===bars+1?.063:bars===2&&!o.arch?.102:.052;
      k.boxF(f,x+u-thick/2,y+.018,thick,head-.036,z+.005,z+.054,bars===2&&!o.arch?stone:green);
    }
    k.boxF(f,x+.018,y+h*(o.arch?.53:.52),width-.036,.064,z+.061,z+.083,green);
    k.boxF(f,x-.065,y-.083,width+.13,.081,z+.095,depth+.09,stone);
  }
}

function street(k:Kit,f:Frame,centers:number[],width:number,filled:number[],industrial=false,measured=false,northPier=false) {
  // All backing planes clear the stock shell, including oblique views into the jambs.
  const depth=.66,lower:Opening[]=[],upper:Opening[]=[];
  for(const [i,center] of centers.entries()){
    if(northPier)lower.push({center,bottom:.025,width:.94,height:2.43,door:true});
    else lower.push({center,bottom:1.40,width:industrial?width:Math.min(width+.13,3.0),height:2.71,arch:!industrial,filled:filled.includes(i),bars:2});
    if(!industrial&&!northPier&&(measured&&i===1||f.len>5&&filled.includes(i))){
      for(const offset of [-.32,.32])lower.push({center:center+offset,bottom:.22,width:.48,height:.38,bars:0});
    }
    for(const y of measured?[5.772,8.878]:[5.57,9.10])upper.push({center,bottom:y,width,height:measured?1.94:2.32,bars:industrial?6:2});
  }
  panel(k,f,0,4.83,base,lower,depth);
  panel(k,f,4.83,13.65,brick,upper,depth);
  const band=(y:number,h:number,d:number,material:string)=>k.boxF(f,.004,y,f.len-.008,h,depth+.006,depth+d,material);
  if(!industrial) {
    // The rusticated base has continuous recessed-looking joints only in solid masonry.
    for(let y=.49;y<4.69;y+=.48){
      let start=.012;
      const line=(end:number)=>{
        if(end>start)k.boxF(f,start,y,end-start,.022,depth+.002,depth+.010,'paint:#584a45');
      };
      for(const h of [...lower].sort((a,b)=>a.center-b.center)){
        if(y<h.bottom-.10||y>h.bottom+h.height+.08)continue;
        const radius=h.width/2, rise=Math.min(radius*.96,h.height*.45);
        const ratio=Math.max(0,(y-h.bottom-h.height+rise)/rise);
        const half=radius*Math.sqrt(Math.max(0,1-ratio*ratio))+.10;
        line(h.center-half);start=h.center+half;
      }
      line(f.len-.012);
    }
    band(4.70,.15,.12,red);band(5.25,.11,.115,red);
    band(11.82,.12,.12,red);band(12.21,.83,.09,pink);band(13.57,.13,.105,iron);
    for(let t=.10;t<f.len-.10;t+=.22)
      k.boxF(f,t,12.23,.022,.78,depth+.094,depth+.116,'metal:#ae756d');
    for(const center of centers)k.boxF(f,center-width/2-.12,measured?7.88:7.99,width+.24,.11,depth+.01,depth+.14,red);
  }
}

function bridge(k:Kit) {
  // The bend changes from the North Borden diagonal to the South Borden frontage.
  const front:V2[]=[[455.94,1189.06],[460.86,1196.63],[462.27,1201.84]];
  const rear:V2[]=[[458.66,1186.45],[464.02,1195.26],[466.34,1200.49]];
  const soffit=4.80,top=8.95;
  for(let i=0;i<2;i++) {
    const f=k.edge(...front[i],...front[i+1],[-1,0]), back=k.edge(...rear[i],...rear[i+1],[1,0]);
    const centres=i===0?[.26*f.len,.76*f.len]:[.57*f.len];
    const holes=centres.map((center,j)=>({center,bottom:5.93,width:i===0&&j===1?2.34:1.02,height:1.83,arch:i===0&&j===1,rise:.29,bars:i===0&&j===1?2:0}));
    panel(k,f,soffit,top,brick,holes,0);
    panel(k,back,soffit,top,brick,[],0);
    for(const [y,h,d,material] of [[soffit,.30,.09,red],[8.68,.16,.11,green],[8.88,.10,.14,iron]] as const)
      k.boxF(f,.003,y,f.len-.006,h,.008,d,material);
    if(i===1){
      const length=2.52, a=k.at(f,f.len-length,0), b=k.at(f,f.len,0);
      const support=k.edge(a.x,a.z,b.x,b.z,[-1,0]);
      panel(k,support,.012,soffit-.005,base,[{center:1.48,bottom:.035,width:.93,height:2.38,door:true}],.021);
      const cheek=k.edge(a.x,a.z,...rear[2],[0,-1]);
      panel(k,cheek,.012,soffit-.009,base,[],.006);
    }
    const footprint=[front[i],front[i+1],rear[i+1],rear[i]];
    for(const [y,n,mat] of [[soffit, -1,'paint:#4a413b'],[top,1,'paint:#696866']] as const)
      k.face(footprint.map(([x,z])=>new Vector3(x,y,z)),mat,up.clone().multiplyScalar(n));
    for(const t of [.12,.50,.86]){
      const a=k.at(f,t*f.len,0),b=k.at(back,t*back.len,0),cross=k.edge(a.x,a.z,b.x,b.z);
      k.boxF(cross,.025,soffit-.15,cross.len-.05,.145,-.084,.084,iron);
    }
  }
  for(const i of [0,2]){
    const f=k.edge(...front[i],...rear[i]);
    k.boxF(f,.03,.008,f.len-.06,soffit-.015,i===0?-.70:-.58,i===0?.70:.58,base);
  }
}

function service(k:Kit) {
  const f=k.edge(466.56,1201.75,474.02,1201.61,[0,-1]);
  panel(k,f,0,8.5,brick,[{center:1.64,bottom:.85,width:1.26,height:2.46,door:true},{center:4.25,bottom:.85,width:1.05,height:2.46,door:true},{center:5.24,bottom:4.60,width:1.16,height:1.73,bars:0}],.63);
  k.boxF(f,.07,.04,f.len-.14,.74,.69,2.23,'concrete:#969087');
  const steps=13,run=3.64;
  for(let i=0;i<steps;i++)k.boxF(f,1.20+i*run/steps,.80+.23*i,run/steps-.012,.095,.77,1.75,iron);
  for(const d of [.79,1.73]){
    const low=k.at(f,1.20,.75,d),high=k.at(f,1.20+run,3.75,d);
    k.quad(low,high,high.clone().addScaledVector(up,-.14),low.clone().addScaledVector(up,-.14),iron,f.n);
    const a=k.at(f,1.21,1.71,d),b=k.at(f,1.21+run,1.71+steps*.23,d);
    k.quad(a,b,b.clone().addScaledVector(up,.058),a.clone().addScaledVector(up,.058),iron,f.n);
    for(let j=0;j<=6;j++)k.boxF(f,1.22+run*j/6,.84+steps*.23*j/6,.039,.86,d-.023,d+.023,iron);
  }
  k.boxF(f,4.87,3.72,1.36,.13,.69,1.78,iron);
  k.boxF(f,4.88,4.69,1.33,.05,1.70,1.75,iron);
  for(const t of [5.52,6.18])k.boxF(f,t,3.86,.04,.82,1.69,1.74,iron);
}

model.facades=[
  {label:'Spadina north projecting bay',a:[461.13,1202.32],b:[462.69,1208.51],photos:3},
  {label:'Spadina recessed central sash bays',a:[463.39,1208.43],b:[465.55,1220.19],photos:3},
  {label:'Spadina south projecting bay',a:[464.51,1220.36],b:[465.84,1226.42],photos:2},
  {label:'Ursula Franklin projecting masonry bay',a:[470.65,1227.49],b:[476.48,1227.73],photos:1},
  {label:'Ursula Franklin factory glazing',a:[476.47,1226.9],b:[487.64,1227.01],photos:1},
  {label:'South bridge pier and upper return',a:[463.14,1200.94],b:[466.4,1200.2],photos:1},
  {label:'Spadina bridge above the drive',a:[455.94,1189.06],b:[460.86,1196.63],photos:3},
  {label:'Spadina bridge south return',a:[460.86,1196.63],b:[462.27,1201.84],photos:3},
  {label:'Loading platform and stair behind the bridge',a:[466.56,1201.75],b:[474.02,1201.61],photos:1}
];
model.build=(k,{parts})=>{
  const ring=parts.find(p=>p.h===13.62)?.r[0];
  if(!ring)throw Error('South Borden City 72 outline missing');
  const pts:V2[]=Array.from({length:ring.length/2},(_,i)=>[ring[2*i],ring[2*i+1]]);
  // Intersect adjacent offset lines so the two stepped end bays wrap the corner.
  const edges=pts.map((p,i)=>k.edge(...p,...pts[(i+1)%pts.length]));
  const facePoints=pts.map(([x,z],i):V2=>{
    const a=edges[(i+pts.length-1)%pts.length].n,b=edges[i].n;
    const d=.66/(1+a.dot(b));
    return [x+d*(a.x+b.x),z+d*(a.z+b.z)];
  });
  // Keep the original length of the recessed three-bay plane. Mitring the
  // re-entrant corners would shorten it by 1.29 m and clip the southern opening.
  for(const [index,face] of [[17,16],[18,18],[19,18],[20,20]]){
    facePoints[index]=[pts[index][0]+.66*edges[face].n.x,pts[index][1]+.66*edges[face].n.z];
  }
  for(let i=0;i<pts.length;i++) {
    if(i===6||i===7)continue;
    const f=k.edge(...facePoints[i],...facePoints[(i+1)%pts.length]);
    f.o.addScaledVector(f.n,-.66);
    if(i===16||i===20)street(k,f,[f.len*.50],2.36,i===16?[0]:[]);
    else if(i===18){
      const start=k.at(edges[i],0,0,.66).sub(f.o).dot(f.u);
      const centres=[0,1,2].map(bay=>start+1.43+4.301*bay);
      street(k,f,centres,2.489,[0],false,true);
    }
    else if(i===10)street(k,f,[f.len*.50],2.36,[0]);
    else if(i===8)street(k,f,[f.len*.42],Math.min(f.len*.61,6.8),[0],true);
    else if(i===4)street(k,f,[f.len*.54],1.16,[],false,false,true);
    else street(k,f,[],0,[]);
    const j=(i+1)%pts.length;
    const cap=[facePoints[i],facePoints[j],pts[j],pts[i]];
    k.face(cap.map(([x,z])=>new Vector3(x,13.651,z)),brick,up);
  }
  bridge(k);service(k);
};
export default model;
