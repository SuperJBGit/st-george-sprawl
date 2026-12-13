
import type {Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"Toronto School of Theology",
 views:[
  {
    "label": "Winter crescent",
    "ref": "https://cdn-s3.thevarsity.ca/2026/02/NEWS-Prengnancy_centre-Celesta_MTHEVARSITY.web_.jpg",
    "cam": [
      1295,
      1.6,
      929
    ],
    "look": [
      1310,
      5.5,
      922
    ],
    "fov": 71,
    "imageSize": [
      1080,
      720
    ]
  },
  {
    "label": "Porch and gable",
    "ref": "https://crc.sa.utoronto.ca/files/2023/02/TST-building-1.jpg",
    "cam": [
      1297,
      1.65,
      927
    ],
    "look": [
      1309,
      6,
      920
    ],
    "fov": 49,
    "imageSize": [
      805,
      1050
    ]
  },
  {
    "label": "Driveway gable",
    "ref": "map-pipeline/reference/photos/toronto-school-of-theology/kartaview-53393594.jpg",
    "cam": [
      1354,
      2.45,
      903
    ],
    "look": [
      1331,
      4.4,
      915
    ],
    "fov": 89,
    "imageSize": [
      1100,
      619
    ]
  },
  {
    "label": "St Joseph wing",
    "ref": "map-pipeline/reference/photos/toronto-school-of-theology/kartaview-53393595.jpg",
    "cam": [
      1341,
      2.45,
      902
    ],
    "look": [
      1322,
      4.25,
      916
    ],
    "fov": 85,
    "imageSize": [
      1100,
      619
    ]
  },
  {
    "label": "North house",
    "ref": "map-pipeline/reference/photos/toronto-school-of-theology/kartaview-53393596.jpg",
    "cam": [
      1328,
      2.45,
      902
    ],
    "look": [
      1311,
      4.55,
      916
    ],
    "fov": 80,
    "imageSize": [
      1100,
      619
    ]
  },
  {
    "label": "Tower return",
    "ref": "map-pipeline/reference/photos/toronto-school-of-theology/kartaview-53393597.jpg",
    "cam": [
      1321,
      2.45,
      902
    ],
    "look": [
      1309,
      5.5,
      914
    ],
    "fov": 74,
    "imageSize": [
      1100,
      619
    ]
  },
  {
    "label": "Porch threshold",
    "ref": "https://crc.sa.utoronto.ca/files/2023/02/TST-building-1.jpg",
    "cam": [
      1301,
      1.6,
      921
    ],
    "look": [
      1309,
      2.85,
      919
    ],
    "fov": 65,
    "imageSize": [
      900,
      810
    ]
  },
  {
    "label": "Landing detail",
    "ref": "map-pipeline/reference/photos/toronto-school-of-theology/kartaview-53393594.jpg",
    "cam": [
      1349,
      1.8,
      907
    ],
    "look": [
      1339,
      4,
      917
    ],
    "fov": 78,
    "imageSize": [
      940,
      780
    ]
  }
],
 facades:[
  {
    "label": "Crescent double arch",
    "a": [
      1308.4,
      917.45
    ],
    "b": [
      1308.48,
      920.5
    ],
    "photos": 3
  },
  {
    "label": "Canted gable bay",
    "a": [
      1308.48,
      920.5
    ],
    "b": [
      1308.57,
      924.29
    ],
    "photos": 2
  },
  {
    "label": "Southern round heads",
    "a": [
      1310.48,
      924.25
    ],
    "b": [
      1310.66,
      932.53
    ],
    "photos": 1
  },
  {
    "label": "Corner oriel",
    "a": [
      1308.06,
      912.24
    ],
    "b": [
      1308.18,
      917.45
    ],
    "photos": 2
  },
  {
    "label": "St Joseph house",
    "a": [
      1308.06,
      912.24
    ],
    "b": [
      1323.15,
      911.93
    ],
    "photos": 2
  },
  {
    "label": "St Joseph wing",
    "a": [
      1323.16,
      912.65
    ],
    "b": [
      1340.32,
      912.22
    ],
    "photos": 2
  },
  {
    "label": "Parking gable",
    "a": [
      1340.32,
      912.22
    ],
    "b": [
      1340.36,
      925.32
    ],
    "photos": 2
  }
],
 build(k){
 const brick='brick:#984d3e,#986357',base='brick:#693c36',cream='ashlar:#d8c6a8',trim='paint:#eee0c6',wood='paint:#56392f',iron='paint:#302e30',roof='slate:#535562',pane='glass:#444e54',clay='paint:#b96445';

 const west=(x:number,z:number,Z:number)=>k.edge(x,z,x,Z,[-1,0]);
 const north=(x:number,X:number,z:number)=>k.edge(x,z,X,z,[0,-1]);
 const box=(f:Frame,t:number,y:number,w:number,h:number,d:number,e:number,m:string)=>k.boxF(f,t,y,w,h,d,e,m);
 const line=(f:Frame,t:number,y:number,T:number,Y:number,r:number,d:number,m:string)=>{
   const a=k.at(f,t,y,d),b=k.at(f,T,Y,d),v=b.clone().sub(a).cross(f.n).normalize().multiplyScalar(r/2);
   k.quad(a.clone().add(v),b.clone().add(v),b.clone().sub(v),a.clone().sub(v),m,f.n);
 };
 function ring(f:Frame,c:number,y:number,r:number,w:number,d:number,e:number,m:string,fill=false){
   const at=(i:number,R:number,h:number)=>k.at(f,c+R*Math.cos(i*Math.PI/20),y+R*Math.sin(i*Math.PI/20),h);
   for(let i=0;i<20;i++){
     const j=i+1;
     k.quad(at(i,r,e),at(i,r+w,e),at(j,r+w,e),at(j,r,e),m,f.n);
     k.quad(at(i,r,d),at(j,r,d),at(j,r,e),at(i,r,e),m,k.at(f,c,y).sub(at(i,r,0)));
     k.quad(at(i,r+w,d),at(j,r+w,d),at(j,r+w,e),at(i,r+w,e),m,at(i,r,0).sub(k.at(f,c,y)));
     if(fill)k.face([k.at(f,c,y,d+.01),at(i,r,d+.01),at(j,r,d+.01)],pane,f.n);
   }
 }
 function sash(f:Frame,c:number,y:number,w:number,h:number,arch=false,light=false){
   const a=c-w/2,b=c+w/2;
   box(f,a,y,w,h,.008,.035,pane);
   for(const t of [a-.09,b])box(f,t,y,.09,h,.004,.214,arch?cream:light?trim:brick);
   for(const t of [a+.008,b-.066])box(f,t,y,.053,h,.04,.092,trim);
   for(const s of [0,.57,.966])box(f,a+.066,y+s*h,w-.135,.054,.04,.095,trim);
   if(w>1.1)box(f,c-.021,y+.059,.042,h-.125,.041,.098,trim);
   box(f,a-.145,y-.128,w+.29,.125,.001,.285,cream);
   if(arch)ring(f,c,y+h,w/2,.155,.025,.235,cream,true);
   else box(f,a-.12,y+h+.006,w+.24,.147,.005,.196,light?trim:cream);
 }
 function rail(f:Frame,y:number,w:number,d:number){
   for(const h of [0,.7])box(f,0,y+h,w,.055,d,d+.064,iron);
   const n=Math.ceil(w/.18);
   for(let i=0;i<=n;i++)box(f,i*(w-.033)/n,y+.06,.03,.635,d+.008,d+.049,iron);
 }
 // City 37 north house, southern inset and offset service wing.
 k.prism([[1310.28,912.2],[1323.15,911.93],[1323,923.83],[1323.04,925.83],[1320.16,925.89],[1320.3,932.34],[1310.66,932.53],[1310.48,924.25]],0,8.43,brick,roof);
 k.hip({cx:1316.65,cz:922.2,w:12.52,d:20.2},8.43,13.77,roof,.27);
 k.prism([[1323.16,912.65],[1340.32,912.22],[1340.38,921.15],[1340.36,925.32],[1324.75,925.63],[1324.71,923.8],[1323,923.83]],0,6.95,base,roof);
 k.gable({cx:1331.73,cz:918.92,w:17.4,d:13.14,rot:-.019},6.95,11.32,roof,base,.23);
 const wing=k.edge(1323.16,912.65,1340.32,912.22,[0,-1]);
 for(const t of [2.1,7.94,11.95,14.54,16.02]){
   sash(wing,t,4.15,.84,1.65,false,true);
   if(t!==16.02)sash(wing,t,.94,.86,1.6,false,true);
 }
 box(wing,4.52,.12,1.21,2.58,.01,.08,wood);
 box(wing,4.65,1.38,.94,1.12,.081,.107,pane);
 box(wing,4.22,2.75,1.87,.14,.003,.89,roof);
 for(let i=0;i<3;i++)box(wing,4.31,.005,1.62,.143*(3-i),.12+i*.29,.405+i*.29,cream);
 const end=k.edge(1340.32,912.22,1340.36,925.32,[1,0]);
 for(const c of [3.76,9.63])sash(end,c,1.04,1.24,1.94,false,true);
 box(end,9.49,3.85,1.25,2.26,.01,.125,trim);box(end,9.58,3.94,1.07,2.09,.13,.151,wood);
 box(end,9.68,4.89,.86,.98,.16,.182,pane);
 box(end,6.18,8.32,.69,.69,.08,.32,cream);
 for(let i=0;i<5;i++)box(end,6.24,8.4+i*.113,.56,.07,.325,.365,iron);
 for(const t of [0,13.1])line(end,t,6.97,6.55,11.31,.15,.38,trim);
 box(end,1.16,3.68,10.06,.16,.03,1.44,iron);
 for(let i=0;i<=6;i++){
   const t=1.2+1.65*i;
   box(end,t,3.86,.064,1,1.34,1.43,iron);
   if(i<6)for(const s of [0,1])line(end,t,3.91+s*.84,t+1.65,4.75-s*.84,.047,1.456+s*.004,iron);
 }
 box(end,1.2,4.87,10,.08,1.33,1.45,iron);
 for(const t of [1.22,5.94,11.04])box(end,t,0,.09,3.67,1.29,1.39,iron);
 for(let i=0;i<21;i++)box(end,1.19+.274*i,3.78-.18*i,.27,.053,1.51,2.46,iron);
 for(const d of [1.54,2.42]){
   for(let i=0;i<21;i+=4)box(end,1.22+.274*i,3.84-.18*i,.045,.88,d,d+.042,iron);
   for(const y of [3.74,4.74])line(end,1.2,y,6.93,y-3.76,.096,d+.05,iron);
 }
 const house=k.edge(1310.28,912.2,1323.15,911.93,[0,-1]);
 for(const t of [4.69,8.52,10.72])sash(house,t,5.17,1.07,2.09);
 sash(house,7.3,1.18,1.36,1.88,true);
 k.chimney(1312.98,912.66,.92,.82,7.25,14.32,brick,cream);
 k.chimney(1326.32,919.2,.77,.7,9.5,12.55,base,cream);
 // Corner tower with suspended oriel, stepped corbels and roof walk.
 k.prism([[1308.06,912.24],[1312.19,912.16],[1312.22,917.37],[1308.18,917.45]],0,10.33,brick,roof);
 k.hip({cx:1310.14,cz:914.8,w:4.18,d:5.22},10.33,14.95,roof,.28);
 k.finial(1310.14,14.94,914.8,.58,iron);
 const upper=west(1308.035,912.23,917.44);
 box(upper,0,8.05,5.21,2.29,-.19,.067,roof);
 for(const y of [8.08,10.16])box(upper,0,y,5.21,.16,.069,.226,wood);
 const tower=west(1308.04,912.25,917.43);
 sash(tower,2.55,1.08,1.27,2.43);
 const bow:V2[]=[[1308.21,912.36],[1307.26,913.08],[1307.28,915.64],[1308.21,916.46]];
 k.prism(bow,4.16,7.91,brick,cream);
 for(let i=0;i<3;i++){
   const f=k.edge(...bow[i],...bow[i+1],[-1,0]);
   sash(f,f.len/2,4.57,i===1?1.38:.77,2.67);
   for(const [j,h] of [4.01,4.2,7.67].entries())box(f,0,h,f.len,.13,0,.1+j*.027,cream);
   rail(f,7.94,f.len,.048);
 }
 for(let i=0;i<5;i++)box(tower,1.08-i*.12,3.38+.123*i,1.94+.23*i,.119,.15,.32+.134*i,cream);
 const turn=north(1308.1,1312.1,912.13);
 sash(turn,1.53,4.68,1.18,2.34);
 box(turn,0,7.72,3.96,.16,.002,.21,cream);
 box(turn,0,8.06,3.96,2.25,.005,.088,roof);
 box(turn,0,10.16,3.96,.145,.093,.215,wood);
 rail(north(1308.1,1310.9,911.91),7.9,2.8,.023);
 // The front gable has canted cheeks and a recessed attic opening.
 const bay:V2[]=[[1310.56,919.96],[1308.51,920.96],[1308.54,923.36],[1310.57,924.32]];
 k.prism(bay,0,8.14,brick,roof);
 for(let i=0;i<3;i++){
   const f=k.edge(...bay[i],...bay[i+1],[-1,0]);
   for(const y of [1.15,5.01])sash(f,f.len/2,y,i===1?1.39:.94,2.49);
   for(const y of [.79,4.67,7.69])box(f,0,y,f.len,.175,.01,.139,y<1?base:cream);
   box(f,.25,3.88,f.len-.5,.625,.004,.09,clay);
   for(let j=0;j<7;j++)box(f,.32+j*(f.len-.72)/7,3.95,.062,.476,.095,.135,brick);
 }
 k.gable({cx:1311.46,cz:922.15,w:6.14,d:5.43},8.17,12.04,roof,brick,.31);
 const peak=west(1308.38,919.435,924.865);
 sash(peak,2.715,8.47,1.34,1.62,false,true);
 box(peak,1.5,8.14,2.38,.15,.01,.49,cream);
 rail(west(1308.05,921.05,923.25),8.302,2.2,.047);
 for(const t of [0,5.43]){
   line(peak,t,8.15,2.715,12.07,.26,.355,trim);
   line(peak,t,8.42,2.715,12.34,.067,.372,wood);
 }
 const range=k.edge(1310.48,924.25,1310.66,932.53,[-1,0]);
 for(const t of [1.27,3.45,5.69]){
   sash(range,t,1.14,1.62,1.72,true);sash(range,t,5.02,1.31,2.26);
 }
 for(const y of [.86,4.81,7.56])box(range,0,y,8.27,.158,.005,.18,cream);
 k.gable({cx:1312.69,cz:927.86,w:2.64,d:1.74},9.18,10.56,roof,trim,.11);
 box(range,2.91,8.39,1.39,.88,-1.54,-.85,trim);
 box(range,3.15,8.5,.88,.62,-.84,-.8,pane);
 // Clear vaults on the approach and return. Back wall sits beyond the steps.
 const porch=west(1308.21,917.37,920.47);
 const side=k.edge(1308.21,920.47,1310.47,920.47,[0,1]);
 const back=west(1310.28,917.37,920.47);
 box(back,.78,.78,1.61,2.55,.025,.12,wood);
 for(const t of [.88,1.62]){
   box(back,t,1.95,.61,1.22,.132,.158,pane);
   box(back,t,.94,.61,.83,.139,.203,base);
 }
 for(let i=0;i<5;i++)box(porch,.31,.008,2.46,.15*(5-i),.04+i*.325,.36+i*.325,cream);
 for(const t of [.015,2.79]){
   box(porch,t,.01,.29,.81,.033,1.03,base);
   box(porch,t-.024,.832,.333,.135,.044,1.094,cream);
 }
 box(porch,.23,.01,2.67,.749,-2.01,.03,cream);
 for(const t of [0,2.54]){
   box(porch,t,0,.55,3.49,-.52,0,brick);
   for(const y of [.68,2.17,3.24])box(porch,t-.031,y,.614,.19,-.547,.056,cream);
 }
 box(side,1.77,.02,.49,3.33,-.43,.015,brick);
 function vault(f:Frame,c:number,r:number,depth:number){
   const spring=2.31;
   ring(f,c,spring,r,.25,-depth,.079,brick);
   ring(f,c,spring,r+.257,.098,-.025,.104,clay);
   for(let i=0;i<20;i++){
     const pt=(j:number,top:boolean)=>k.at(f,c+r*Math.cos(j*Math.PI/20),top?3.54:spring+r*Math.sin(j*Math.PI/20),.009);
     k.quad(pt(i,false),pt(i+1,false),pt(i+1,true),pt(i,true),brick,f.n);
   }
   box(f,c-.097,spring+r-.025,.194,.36,.109,.143,cream);
 }
 vault(porch,1.55,.99,.48);vault(side,1.14,.615,.35);
 for(let i=0;i<7;i++){
   const angle=(i+1)*Math.PI/8;
   line(porch,1.55+Math.cos(angle),2.31+Math.sin(angle),1.55+1.23*Math.cos(angle),2.31+1.23*Math.sin(angle),.023,.083,clay);
 }
 box(porch,-.03,3.55,3.16,1.24,-2.14,.035,brick);
 for(const f of [porch,side]){
   box(f,0,3.59,f.len,.265,.044,.132,cream);
   box(f,0,4.71,f.len,.136,.043,.16,cream);
   rail(f,4.86,f.len,.09);
 }
 sash(back,1.52,5.06,1.62,1.53,true);
 }
};
export default model;
