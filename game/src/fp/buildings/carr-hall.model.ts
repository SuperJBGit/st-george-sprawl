import {Vector3 as V} from 'three';
import type {Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"Carr Hall",
 views:[
  {
    "label": "SimonP tower",
    "ref": "map-pipeline/reference/photos/carr-hall/simonp-2009-tower.jpg",
    "cam": [
      1363,
      1.6,
      902
    ],
    "look": [
      1345,
      10.8,
      882
    ],
    "fov": 43,
    "imageSize": [
      760,
      1010
    ]
  },
  {
    "label": "ClassFind approach",
    "ref": "https://www.classfind.com/toronto/small/cr1.jpg",
    "cam": [
      1350,
      1.6,
      903
    ],
    "look": [
      1351,
      4.1,
      882
    ],
    "fov": 57,
    "imageSize": [
      975,
      650
    ]
  },
  {
    "label": "Turn at tower",
    "ref": "https://www.classfind.com/toronto/small/cr2.jpg",
    "cam": [
      1350.51,
      1.59,
      887
    ],
    "look": [
      1350.24,
      1.68,
      881
    ],
    "fov": 64,
    "imageSize": [
      975,
      650
    ]
  },
  {
    "label": "Brass entry",
    "ref": "https://www.classfind.com/toronto/small/cr3.jpg",
    "cam": [
      1353.7,
      1.54,
      882.36
    ],
    "look": [
      1349,
      1.65,
      882.36
    ],
    "fov": 65,
    "imageSize": [
      975,
      650
    ]
  },
  {
    "label": "City figure 24",
    "ref": "https://www.toronto.ca/legdocs/mmis/2022/ph/bgrd/backgroundfile-198955.pdf#page=46",
    "cam": [
      1324,
      1.7,
      903
    ],
    "look": [
      1343,
      10,
      882
    ],
    "fov": 76,
    "imageSize": [
      980,
      630
    ]
  },
  {
    "label": "City figure 75",
    "ref": "https://www.toronto.ca/legdocs/mmis/2022/ph/bgrd/backgroundfile-198955.pdf#page=68",
    "cam": [
      1396,
      1.65,
      898
    ],
    "look": [
      1365,
      6,
      877
    ],
    "fov": 77,
    "imageSize": [
      1050,
      585
    ]
  },
  {
    "label": "Dante Garden",
    "ref": "https://stmikes.utoronto.ca/wp-content/uploads/2023/05/dante-IMG_8353-2-copy-1-1365x1024.jpg",
    "cam": [
      1314,
      1.65,
      874
    ],
    "look": [
      1330,
      6,
      874
    ],
    "fov": 65,
    "imageSize": [
      980,
      735
    ]
  },
  {
    "label": "City figure 76",
    "ref": "https://www.toronto.ca/legdocs/mmis/2022/ph/bgrd/backgroundfile-198955.pdf#page=68",
    "cam": [
      1358,
      1.68,
      834
    ],
    "look": [
      1356,
      6,
      866
    ],
    "fov": 86,
    "imageSize": [
      990,
      610
    ]
  },
  {
    "label": "Hitchcock Quad",
    "ref": "map-pipeline/reference/photos/teefy-hall/hitchcock-2015-east-quad.jpg",
    "cam": [
      1372,
      1.7,
      844
    ],
    "look": [
      1351,
      5,
      865
    ],
    "fov": 80,
    "imageSize": [
      1000,
      650
    ]
  },
  {
    "label": "East end detail",
    "ref": "https://www.toronto.ca/legdocs/mmis/2022/ph/bgrd/backgroundfile-198955.pdf#page=68",
    "cam": [
      1391,
      1.65,
      884
    ],
    "look": [
      1381,
      6,
      872
    ],
    "fov": 65,
    "imageSize": [
      860,
      720
    ]
  }
],
 facades:[
  {
    "label": "St Joseph polygonal tower",
    "a": [
      1343.33,
      886.39
    ],
    "b": [
      1347.3,
      886.28
    ],
    "photos": 3
  },
  {
    "label": "East tower threshold",
    "a": [
      1349.29,
      880.86
    ],
    "b": [
      1349.37,
      883.86
    ],
    "photos": 3
  },
  {
    "label": "St Joseph long wing",
    "a": [
      1349.24,
      878.81
    ],
    "b": [
      1381.41,
      878.04
    ],
    "photos": 2
  },
  {
    "label": "Southwest block",
    "a": [
      1330.25,
      883.13
    ],
    "b": [
      1341.22,
      882.87
    ],
    "photos": 2
  },
  {
    "label": "Dante Garden elevation",
    "a": [
      1330.25,
      883.13
    ],
    "b": [
      1329.77,
      864.86
    ],
    "photos": 1
  },
  {
    "label": "Quad long range",
    "a": [
      1348.7,
      867.87
    ],
    "b": [
      1381.13,
      867.09
    ],
    "photos": 2
  },
  {
    "label": "Quad projecting block",
    "a": [
      1329.77,
      864.86
    ],
    "b": [
      1348.61,
      864.4
    ],
    "photos": 1
  },
  {
    "label": "Elmsley end",
    "a": [
      1381.13,
      867.09
    ],
    "b": [
      1381.41,
      878.04
    ],
    "photos": 2
  }
],
 build(k){
 const stone='ashlar:#decfb0',lintel='ashlar:#eadfc8',base='ashlar:#bdaf96',glass='glass:#464b49',dark='paint:#393b38',brass='paint:#bf9b55',copper='copper:#609080',roof='paint:#a29885';
 const up=new V(0,1,0),down=new V(0,-1,0);
 const box=(f:Frame,x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
 function bay(f:Frame,c:number,y:number,w:number,h:number,point=false){
   const l=c-w/2,r=c+w/2;
   box(f,l,y,w,h,.005,.026,point?dark:glass);
   for(const x of [l-.085,r])box(f,x,y,.085,h,.003,.205,stone);
   for(const x of [l+.01,r-.066])box(f,x,y,.048,h,.03,.091,dark);
   box(f,l-.116,y-.102,w+.232,.1,.002,.259,lintel);
   for(const q of [.09,.68])box(f,l+.064,y+h*q,w-.134,.043,.033,.097,dark);
   if(point){
     const peak=k.at(f,c,y+h+.34,.026);
     k.face([k.at(f,l,y+h,.026),k.at(f,r,y+h,.026),peak],dark,f.n);
     for(const x of [l,r]){
       const a=k.at(f,x,y+h,.026),b=k.at(f,x,y+h,.206),d=k.at(f,c,y+h+.34,.206);
       k.quad(a,b,d,peak,stone,down);
       k.quad(b,d,k.at(f,c,y+h+.447,.206),k.at(f,x,y+h+.107,.206),lintel,f.n);
     }
   }else box(f,l-.086,y+h+.002,w+.172,.093,.001,.196,lintel);
 }
 function wall(f:Frame,h:number){
    box(f,0,.01,f.len,.52,.001,.06,base);
    box(f,0,h-.162,f.len,.156,.001,.135,lintel);
 }
 const low:V2[]=[[1330.25,883.13],[1329.77,864.86],[1348.61,864.4],[1348.7,867.87],[1333.4,868.08],[1333.71,879.47],[1342.59,878.99],[1341.22,880.29],[1341.22,882.87]];
 const long:V2[]=[[1333.71,879.47],[1333.4,868.08],[1348.7,867.87],[1381.13,867.09],[1381.41,878.04],[1349.24,878.81],[1349.29,880.86],[1346.95,878.49],[1342.8,878.78],[1342.59,878.99]];
 k.prism(low,0,8.76,stone,roof);
 k.prism(long,0,13.01,stone,roof);
 const edge=(p:V2[],a:number,b:number,n:V2)=>k.edge(...p[a],...p[b],n);
 const south=edge(long,5,4,[0,1]),north=edge(long,2,3,[0,-1]),east=edge(long,3,4,[1,0]);
 for(const f of [south,north,east]){
   wall(f,13.01);
   const count=f===east?5:18;
   for(let i=0;i<count;i++){
     const t=(i+.5)*f.len/count;
     for(const y of [6.52,10.02])bay(f,t,y,.65,1.79);
     if(f===south&&i%2===0)continue;
     bay(f,t,3.12,f===south?.95:.79,1.81);
     if(f!==east)bay(f,t,.81,.57,1.02);
   }
 }
 const west=edge(low,1,0,[-1,0]),street=edge(low,0,8,[0,1]),quad=edge(low,1,2,[0,-1]);
 for(const f of [west,street,quad]){
   wall(f,8.76);
   const count=f===street?5:8;
   for(let i=0;i<count;i++){
     const t=(i+.5)*f.len/count;
     bay(f,t,5.45,.81,2.07);
     if(f===west){
       if(i>1)for(let j=0;j<4;j++)bay(f,t,.87+j*.91,.69,.68);
     }else if(f===quad&&i===6){
       box(f,t-.72,.03,1.44,2.69,.008,.067,glass);
       for(const x of [t-.79,t-.035,t+.72])box(f,x,.03,.069,2.69,.075,.196,dark);
       box(f,t-.86,2.73,1.72,.14,.002,.31,lintel);
     }else bay(f,t,1.39,.86,1.91);
   }
 }
 for(const f of [edge(long,0,9,[0,1]),edge(long,1,2,[0,-1])]){
   const n=Math.floor(f.len/1.86);
   for(let i=0;i<n;i++)bay(f,(i+.5)*f.len/n,10.08,.66,1.76);
 }
 const tower:V2[]=[[1341.22,882.87],[1341.22,880.29],[1342.59,878.99],[1342.8,878.78],[1346.95,878.49],[1349.29,880.86],[1349.37,883.86],[1347.3,886.28],[1343.33,886.39],[1341.5,884.76]];
 // Omit the threshold plane so the doorway and soffit have real depth.
 for(let i=0;i<tower.length;i++){
   const j=(i+1)%tower.length;
   const f=edge(tower,i,j,[tower[i][0]-1345.1,tower[i][1]-882.4]);
   const pt=(x:number,y:number,d=0)=>k.at(f,x,y,d);
   const panel=(x:number,X:number,y:number,Y:number,m:string)=>k.quad(pt(x,y),pt(X,y),pt(X,Y),pt(x,Y),m,f.n);
   if(i===5){
     const l=.49,r=f.len-.49,h=3.29;
     panel(0,l,0,h,stone);panel(r,f.len,0,h,stone);panel(0,f.len,h,16.71,stone);
     for(const x of [l,r])k.quad(pt(x,0),pt(x,h),pt(x,h,-.81),pt(x,0,-.81),lintel,f.u.clone().multiplyScalar(x===l?1:-1));
     for(const y of [.016,h])k.quad(pt(l,y),pt(r,y),pt(r,y,-.81),pt(l,y,-.81),base,y===h?down:up);
     box(f,l,.025,r-l,h-.03,-.854,-.81,glass);
     for(const x of [l,l+.978,r-.061])box(f,x,.04,.061,3.23,-.806,-.737,brass);
     for(const y of [.052,.96,2.33,3.18])box(f,l+.062,y,r-l-.13,.075,-.732,-.69,brass);
     for(const x of [.6,2.08])box(f,x,1.47,.335,.205,-.802,-.78,lintel);
     for(const x of [1.39,1.59])box(f,x,.88,.041,.64,-.687,-.575,brass);
     for(const x of [l-.16,r])box(f,x,.019,.16,3.28,-.02,.123,lintel);
     box(f,l-.19,h+.008,r-l+.38,.185,-.03,.185,lintel);
   }else{
     const foot=(x:number)=>{const q=pt(x,0);return q.add(new V(q.x-1345.04,0,q.z-882.46).multiplyScalar(.048));};
     k.quad(foot(0),foot(f.len),pt(f.len,2.21),pt(0,2.21),base,f.n);
     if(i===4||i===6){
       const x=i===4?f.len:0;
       k.face([pt(x,0),foot(x),pt(x,2.21)],base,f.u.clone().multiplyScalar(i===4?1:-1));
     }
     panel(0,f.len,2.21,16.71,stone);
   }
   if([0,5,7].includes(i))for(const y of [5.39,9.25,13.05])bay(f,f.len/2,y,.68,1.58,true);
   if(f.len>.9)box(f,0,16.49,f.len,.18,.006,.103,lintel);
 }
 k.face(tower.map(([x,z])=>new V(x,16.71,z)),roof,up);
 const oct=(r:number):V2[]=>Array.from({length:8},(_,i)=>[1345.04+r*Math.cos((i+.5)*Math.PI/4),882.46+r*Math.sin((i+.5)*Math.PI/4)]);
 k.prism(oct(2.31),16.712,19.29,stone,lintel);
 k.prism(oct(1.34),19.30,21.36,dark,roof);
 const lantern=oct(1.34);
 for(let i=0;i<8;i++){
   const [x,z]=lantern[i];
   k.prism(Array.from({length:6},(_,j)=>[x+.137*Math.cos(j*Math.PI/3),z+.137*Math.sin(j*Math.PI/3)] as V2),19.301,21.46,lintel,lintel);
 }
 k.cone(1345.04,882.46,1.62,21.37,22.58,copper,8);
 k.finial(1345.04,22.56,882.46,.95,brass);
 }
};
export default model;
