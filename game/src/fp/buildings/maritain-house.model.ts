import type {Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"Maritain House",
 views:[
  {
    "label": "Winter attached pair",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/yoK0cJJaVK.jpg",
    "cam": [
      1421,
      1.65,
      842
    ],
    "look": [
      1409,
      5.24,
      839
    ],
    "fov": 81,
    "imageSize": [
      1050,
      690
    ]
  },
  {
    "label": "Elmsley panorama right panel",
    "ref": "https://live.staticflickr.com/5480/14555573041_23938513c9_b.jpg",
    "cam": [
      1427.3,
      1.68,
      836.5
    ],
    "look": [
      1408,
      5,
      837
    ],
    "fov": 72,
    "imageSize": [
      1024,
      635
    ]
  },
  {
    "label": "Porch undercroft",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/yoK0cJJaVK.jpg",
    "cam": [
      1417,
      1.6,
      844
    ],
    "look": [
      1409,
      2.55,
      842
    ],
    "fov": 63,
    "imageSize": [
      960,
      680
    ]
  },
  {
    "label": "South eave turn",
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/yoK0cJJaVK.jpg",
    "cam": [
      1415,
      1.66,
      849
    ],
    "look": [
      1409,
      4.7,
      843
    ],
    "fov": 72,
    "imageSize": [
      930,
      720
    ]
  }
],
 facades:[
  {
    "label": "Elmsley porch and upper sash",
    "a": [
      1410.66,
      839.38
    ],
    "b": [
      1410.76,
      845.2
    ],
    "photos": 3
  },
  {
    "label": "Porch south eave",
    "a": [
      1410.76,
      845.2
    ],
    "b": [
      1408.12,
      845.22
    ],
    "photos": 2
  }
],
 build(k){
 const brick='brick:#965440,#b27760',plaster='stucco:#e5d5b9',rock='rubble:#938779',cream='paint:#ede2cc',wood='paint:#58443a',glass='glass:#38454a',roof='slate:#57545a',iron='paint:#343233',base='concrete:#a59985';
 const plan:V2[]=[[1408.12,845.22],[1393.09,845.3],[1392.95,839.62],[1395.42,839.56],[1395.35,836.41],[1394.93,836.42],[1394.9,835.3],[1407.7,835.2],[1408.01,835.2],[1408.09,837.1],[1408.77,837.1],[1408.67,839.37],[1408.05,839.38]];
 k.prism(plan,0,.99,base);
 k.prism(plan,.99,4.53,brick);
 k.prism(plan,4.53,7.81,plaster,roof);
 k.gable({cx:1401.63,cz:840.25,w:9.95,d:13.03,rot:Math.PI/2},7.82,11.78,roof,brick,.19);
 k.hip({cx:1395.16,cz:842.45,w:4.33,d:5.64},7.83,9.53,roof,.16);
 const f=k.edge(1408.05,839.38,1408.12,845.22,[1,0]);
 const street=k.edge(1410.66,839.38,1410.76,845.2,[1,0]);
 const box=(F:Frame,t:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(F,t,y,w,h,a,b,m);
 function sash(F:Frame,c:number,y:number,w:number,h:number,d=0){
   const l=c-w/2;
   box(F,l,y,w,h,d+.004,d+.035,glass);
   for(const x of [l-.072,l+w])box(F,x,y,.071,h,d+.003,d+.187,cream);
   for(const q of [.02,.56,.77,.96])box(F,l+.012,y+q*h,w-.028,.05,d+.038,d+.088,cream);
   box(F,c-.018,y+.09,.036,h-.16,d+.09,d+.111,wood);
   box(F,l-.123,y-.127,w+.246,.122,d+.005,d+.262,base);
   box(F,l-.108,y+h+.008,w+.216,.103,d+.003,d+.19,cream);
 }
 for(const t of [.49,1.28])sash(f,t,5.04,.59,1.81);
 sash(f,4.22,4.97,1.09,1.88);
 const join=k.edge(1408.77,837.1,1408.67,839.37,[1,0]);
 for(const t of [.69,1.5])sash(join,t,5.02,.62,1.79);
 for(const t of [3.75,4.64])sash(f,t,1.61,.75,1.81);
 box(f,.54,1.11,1.68,2.59,.004,.068,wood);
 for(const t of [.63,1.84])sash(f,t,1.42,.21,1.93,.069);
 box(f,.955,1.23,.703,2.29,.071,.113,brick);
 box(f,1.04,2.11,.543,1.27,.12,.143,glass);
 box(f,1.51,1.96,.065,.182,.149,.224,iron);
 box(f,.44,3.71,1.92,.15,.01,.265,cream);
 // Porch spans the south household only. The outside face is the stair datum.
 box(street,0,.005,street.len,1.086,-2.64,.025,rock);
 box(street,-.07,1.095,street.len+.14,.13,-2.69,.136,base);
 for(const t of [.095,4.96]){
   box(street,t,1.23,.68,2.57,-.615,.065,rock);
   for(const h of [1.235,3.69])box(street,t-.054,h,.79,.102,-.674,.137,base);
 }
 box(street,-.21,3.81,street.len+.42,.205,-2.78,.36,cream);
 box(street,-.22,4.02,street.len+.44,.129,-2.8,.39,wood);
 k.hip({cx:1409.51,cz:842.29,w:3.19,d:6.26},4.18,4.93,roof,.086);
 for(let i=0;i<7;i++)box(street,.865,.009,1.79,1.216*(7-i)/7,.14+i*.304,.44+i*.304,base);
 for(let i=0;i<7;i++)box(street,.856,1.216*(7-i)/7-.05,1.81,.053,.441+i*.304,.479+i*.304,cream);
 function rail(x:number){
   const a=k.at(street,x,2.094,.19),b=k.at(street,x,1.05,2.017);
   const u=a.clone().set(0,.057,0);
   const d=street.u.clone().multiplyScalar(.046);
   const A=a.clone().add(d),B=b.clone().add(d);
   k.quad(A,B,B.clone().add(u),A.clone().add(u),iron,street.u);
   k.quad(a,b,b.clone().add(u),a.clone().add(u),iron,street.u.clone().negate());
   k.quad(a.clone().add(u),b.clone().add(u),B.clone().add(u),A.clone().add(u),iron,u);
   k.quad(a,b,B,A,iron,u.clone().negate());

   for(let i=0;i<7;i++)box(street,x-.018,1.216*(7-i)/7,.036,.872,.193+i*.304,.233+i*.304,iron);
 }
 rail(.886);rail(2.613);
 box(street,2.72,1.23,2.31,.56,-.34,.016,rock);
 box(street,2.696,1.796,2.35,.083,-.36,.058,base);
 for(let i=0;i<13;i++)box(street,2.76+i*.177,1.89,.035,.354,-.14,-.099,iron);
 box(street,2.7,2.25,2.28,.059,-.161,-.081,iron);
 const ret=k.edge(1408.12,845.22,1410.76,845.2,[0,1]);
 box(ret,.03,1.243,1.944,.58,-.41,.012,rock);
 box(ret,.018,1.832,1.966,.091,-.44,.054,base);
 box(f,-.11,7.47,6.15,.24,.009,.445,cream);
 box(join,-.04,7.49,2.34,.205,.008,.339,cream);
 // Single dormer at the transition to the neighbouring house.
 k.box({cx:1406.03,cz:839.02,w:2.24,d:1.95},8.47,9.96,plaster,roof);
 const dormer=k.edge(1407.15,838.05,1407.15,840,[1,0]);
 for(const t of [.61,1.34])sash(dormer,t,8.84,.57,.918);
 k.hip({cx:1406.05,cz:839.02,w:2.32,d:2.13},10.01,10.68,roof,.14);
 }
};
export default model;
