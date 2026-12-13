import {Vector3 as V} from 'three';
import type {Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"E. J. Pratt Library",
 views:[
  {
    "label": "Adamson axial",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/e-j-pratt-library-university-toronto-01-toronto-society-architects-adamson-associates.jpg",
    "cam": [
      1324,
      1.65,
      690
    ],
    "look": [
      1321,
      5.7,
      721
    ],
    "fov": 65,
    "imageSize": [
      1080,
      680
    ]
  },
  {
    "label": "Northwest reveal",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/e-j-pratt-library-university-toronto-02-toronto-society-architects-adamson-associates.jpg",
    "cam": [
      1298,
      1.65,
      710
    ],
    "look": [
      1311,
      5,
      724
    ],
    "fov": 93,
    "imageSize": [
      960,
      760
    ]
  },
  {
    "label": "Northeast turn",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/e-j-pratt-library-university-toronto-03-toronto-society-architects-adamson-associates.jpg",
    "cam": [
      1356,
      1.68,
      697
    ],
    "look": [
      1322,
      6,
      726
    ],
    "fov": 73,
    "imageSize": [
      960,
      760
    ]
  },
  {
    "label": "South service drive",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/EJPrattLibrary.jpg",
    "cam": [
      1335,
      1.66,
      770
    ],
    "look": [
      1321,
      6,
      757
    ],
    "fov": 94,
    "imageSize": [
      1000,
      679
    ]
  },
  {
    "label": "Southwest winter",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/EJPrattLibrary3.jpg",
    "cam": [
      1285,
      1.69,
      772
    ],
    "look": [
      1315,
      6,
      750
    ],
    "fov": 79,
    "imageSize": [
      1000,
      653
    ]
  },
  {
    "label": "Winter lower ribbon",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/e-j-pratt-library-university-toronto-04-toronto-society-architects-adamson-associates.jpg",
    "cam": [
      1351,
      1.64,
      746
    ],
    "look": [
      1337,
      6,
      738
    ],
    "fov": 89,
    "imageSize": [
      970,
      765
    ]
  },
  {
    "label": "Garden bands",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/e-j-pratt-library-university-toronto-05-toronto-society-architects-adamson-associates.jpg",
    "cam": [
      1345,
      1.6,
      725
    ],
    "look": [
      1337,
      7,
      733
    ],
    "fov": 66,
    "imageSize": [
      760,
      965
    ]
  },
  {
    "label": "Door divisions",
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/e-j-pratt-library-university-toronto-01-toronto-society-architects-adamson-associates.jpg",
    "cam": [
      1321,
      1.64,
      713
    ],
    "look": [
      1321,
      2.15,
      722
    ],
    "fov": 61,
    "imageSize": [
      960,
      640
    ]
  }
],
 facades:[
  {
    "label": "North recessed entry",
    "a": [
      1304.65,
      721.52
    ],
    "b": [
      1337.15,
      721
    ],
    "photos": 4
  },
  {
    "label": "Northrop Frye return",
    "a": [
      1304.65,
      721.52
    ],
    "b": [
      1305.14,
      757.83
    ],
    "photos": 2
  },
  {
    "label": "South panel and soffit",
    "a": [
      1305.14,
      757.83
    ],
    "b": [
      1337.81,
      757.31
    ],
    "photos": 2
  },
  {
    "label": "Burwash garden ribbons",
    "a": [
      1337.15,
      721
    ],
    "b": [
      1337.81,
      757.31
    ],
    "photos": 3
  }
],
 build(k){
 const wall='concrete:#e4ddd1',trim='concrete:#d5cbbd',base='concrete:#988f85',metal='paint:#343537',glass='glass:#323f49',light='paint:#aea9a0',roof='paint:#817d75';
 const up=new V(0,1,0),down=new V(0,-1,0);
 const ring:V2[]=[[1304.65,721.52],[1337.15,721],[1337.81,757.31],[1305.14,757.83]];
 const [north,east,south,west]=ring.map((a,i)=>k.edge(...a,...ring[(i+1)%4]));
 const box=(f:Frame,t:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,t,y,w,h,a,b,m);
 function panel(f:Frame,l:number,r:number,y:number,h:number,d=0,m=wall){
   k.quad(k.at(f,l,y,d),k.at(f,r,y,d),k.at(f,r,h,d),k.at(f,l,h,d),m,f.n);
 }
 function reveals(f:Frame,l:number,r:number,y:number,h:number,d:number,m:string){
   for(const [x,s] of [[l,1],[r,-1]])k.quad(k.at(f,x,y),k.at(f,x,y,-d),k.at(f,x,h,-d),k.at(f,x,h),m,f.u.clone().multiplyScalar(s));
   for(const z of [y,h])k.quad(k.at(f,l,z),k.at(f,r,z),k.at(f,r,z,-d),k.at(f,l,z,-d),m,z===y?up:down);
 }
 function lights(f:Frame,l:number,r:number,y:number,h:number,d:number,n:number,width=.064){
   panel(f,l,r,y,h,-d,glass);
   for(let i=0;i<=n;i++)box(f,l+i*(r-l-width)/n,y,width,h-y,-d+.004,-d+.092,metal);
   for(const s of [y,h-.074])box(f,l,s,r-l,.073,-d+.093,-d+.114,metal);
 }
 // Entry wall, recessed glazing and continuous stone ceiling.
 const c=north.len/2,L=c-3.15,R=c+3.15;
 panel(north,0,L,.16,12.16);panel(north,R,north.len,.16,12.16);panel(north,L,R,3.96,12.16);
 reveals(north,L,R,1.107,3.96,2.42,trim);
 panel(north,L,L+.34,1.11,3.96,-2.414,metal);
 panel(north,R-.34,R,1.11,3.96,-2.414,metal);
 lights(north,L+.34,R-.34,1.11,3.96,2.42,6,.094);
 for(const x of [c-.89,c+.89])box(north,x-.133,2.21,.266,.047,-2.29,-2.135,light);
 for(let i=0;i<7;i++){
   const h=1.107*(7-i)/7,d=i*.325;
   box(north,L-.15,.006,6.6,h-.006,d,d+.322,base);
   box(north,L-.164,h-.046,6.628,.048,d+.323,d+.36,trim);
 }
 for(const x of [L-.28,R+.08]){
   box(north,x,.015,.191,1.856,-.11,2.29,base);
   box(north,x-.018,1.882,.228,.058,-.136,2.317,metal);
 }
 for(let i=0;i<3;i++)box(north,c-.022,1.107-i*.474,.044,.92,.13+i*.975,.175+i*.975,metal);
 const p=k.at(north,c,2.025,.14),q=k.at(north,c,1.077,2.09);
 k.quad(p,q,q.clone().addScaledVector(up,.047),p.clone().addScaledVector(up,.047),metal,north.u);
 // Sloping exposed base. Leave delivery hardware unassigned.
 for(const f of [west,south,east]){
   const A=f===east?.16:3.16,B=f===west?.16:3.16;
   const soff=(t:number,d:number)=>k.at(f,t,A+(B-A)*t/f.len,d);
   const l=6.36,r=f.len-5.34;
   k.quad(soff(0,0),soff(f.len,0),k.at(f,f.len,4.11),k.at(f,0,4.11),wall,f.n);
   k.quad(soff(0,0),soff(f.len,0),soff(f.len,-1.91),soff(0,-1.91),base,down);
   if(f!==east)panel(f,0,f.len,4.11,12.16);
   else{
     panel(f,0,l,4.11,12.16);panel(f,r,f.len,4.11,12.16);
     panel(f,l,r,5.51,8.44);panel(f,l,r,9.93,12.16);
     for(const [a,b] of [[4.11,5.51],[8.44,9.93]]){
       reveals(f,l,r,a,b,.265,trim);
       lights(f,l,r,a,b,.265,14);
       box(f,l-.12,a-.124,r-l+.24,.12,-.06,.18,trim);
       box(f,l-.068,b+.003,r-l+.136,.079,-.03,.064,metal);
     }
   }
   const n=f===south?8:9;
   for(let i=0;i<n;i++){
     const t=1.85+i*(f.len-3.7)/n,w=(f.len-3.7)/n;
     const y=soff(t,-1.8).y,h=soff(t+w,-1.8).y;
     k.quad(k.at(f,t,0,-1.81),k.at(f,t+w,0,-1.81),soff(t+w,-1.81),soff(t,-1.81),glass,f.n);
     box(f,t,0,.32,y,-1.8,-.81,base);
     box(f,t+w*.5,0,.062,(y+h)/2,-1.799,-1.694,metal);
   }
 }
 for(const f of [north,east,south,west]){
   // Large stone slab divisions on the blind fields. Keep joints out of both light bands.
   const count=f===north||f===south?24:26;
   for(let i=1;i<count;i++){
     const x=f.len*i/count;
     const foot=f===north?(x>L&&x<R?3.99:.18):f===south?3.18:f===west?3.19-3*x/f.len:.2+3*x/f.len;
     for(const [a,b] of f===east&&x>6.25&&x<f.len-5.22?[[foot,3.96],[5.54,8.41],[10.03,12.15]]:[[foot,12.15]])
       panel(f,x,x+.013,a,b,.009,'paint:#b9b3a9');
   }
   for(const y of [3.975,6.73,9.45]){
     if(f===east&&y>9){panel(f,0,6.31,y,y+.014,.016,base);panel(f,f.len-5.29,f.len,y,y+.014,.016,base);}
     else panel(f,0,f.len,y,y+.014,.016,base);
   }
   box(f,0,12.17,f.len,.153,-1.16,.08,trim);
   lights(f,.86,f.len-.86,12.325,13.69,.87,Math.round(f.len/1.94));
 }
 const lid=ring.map(([x,z])=>new V(x+(x<1320?-1.03:1.03),13.7,z+(z<739?-1.03:1.03)));
 k.face(lid,base,down);
 for(let i=0;i<4;i++){
   const a=lid[i],b=lid[(i+1)%4];
   k.quad(a,b,b.clone().addScaledVector(up,.48),a.clone().addScaledVector(up,.48),trim,[north,east,south,west][i].n);
 }
 k.face(lid.map(v=>v.clone().addScaledVector(up,.48)),roof,up);
 }
};
export default model;
