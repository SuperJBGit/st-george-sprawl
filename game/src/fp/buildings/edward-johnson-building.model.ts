import {Vector3 as V} from 'three';
import type {Frame,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const model:BuildingModel={
 name:"Edward Johnson Building",
 views:[
  {
    "label": "Fig 49 east porch",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=58",
    "cam": [
      1109.11,
      1.61,
      652.14
    ],
    "look": [
      1096,
      5.43,
      647.72
    ],
    "fov": 78,
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "Fig 48 dock",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=57",
    "cam": [
      1099.61,
      1.66,
      591.49
    ],
    "look": [
      1094.19,
      3.209,
      596.416
    ],
    "fov": 79,
    "imageSize": [
      980,
      735
    ]
  },
  {
    "label": "Fig 45 west oblique",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=56",
    "cam": [
      1045.97,
      1.52,
      657.8
    ],
    "look": [
      1054.07,
      8.41,
      648.57
    ],
    "fov": 57,
    "imageSize": [
      765,
      1020
    ]
  },
  {
    "label": "Fig 46 bridge",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=57",
    "cam": [
      1031.74,
      1.79,
      647.61
    ],
    "look": [
      1054,
      5.87,
      648.98
    ],
    "fov": 77,
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "Fig 41 Edwards wing",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=55",
    "cam": [
      1048.31,
      1.71,
      696.92
    ],
    "look": [
      1065.53,
      6.812,
      673.16
    ],
    "fov": 63,
    "imageSize": [
      1000,
      682
    ]
  },
  {
    "label": "Fig 48 east return",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=57",
    "cam": [
      1099.49,
      1.81,
      608.09
    ],
    "look": [
      1095.5,
      5.23,
      624.48
    ],
    "fov": 66,
    "imageSize": [
      970,
      740
    ]
  },
  {
    "label": "Fig 49 door detail",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=58",
    "cam": [
      1103,
      1.7,
      649
    ],
    "look": [
      1095,
      3.1,
      646
    ],
    "fov": 76,
    "imageSize": [
      960,
      690
    ]
  },
  {
    "label": "Fig 42 projection at left",
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=55",
    "cam": [
      1069.46,
      1.694,
      692.66
    ],
    "look": [
      1083.48,
      3.587,
      678.38
    ],
    "fov": 88.12,
    "imageSize": [
      980,
      620
    ]
  },
  {
    "label": "Daderot DSC09874 southwest",
    "cam": [
      1037.45,
      1.656,
      677.64
    ],
    "look": [
      1053.678,
      7.04,
      669.97
    ],
    "fov": 83.74,
    "ref": "https://commons.wikimedia.org/wiki/File:Faculty_of_Music,_University_of_Toronto_-_from_Philosopher%27s_Walk_-_DSC09874.JPG",
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "Heritage fig 44 library slope",
    "cam": [
      1033.93,
      1.59,
      655.75
    ],
    "look": [
      1051.404,
      4.089,
      663.43
    ],
    "fov": 73,
    "ref": "https://www.toronto.ca/legdocs/mmis/2020/pb/bgrd/backgroundfile-157079.pdf#page=56",
    "imageSize": [
      960,
      620
    ]
  },
  {
    "label": "Daderot DSC09872 bridge",
    "cam": [
      1030.71,
      1.687,
      647.412
    ],
    "look": [
      1054.22,
      6.881,
      648.21
    ],
    "fov": 66.66,
    "ref": "https://commons.wikimedia.org/wiki/File:Faculty_of_Music,_University_of_Toronto_-_from_Philosopher%27s_Walk_-_DSC09872.JPG",
    "imageSize": [
      1000,
      750
    ]
  },
  {
    "label": "North risers and toe",
    "cam": [
      1046.2,
      1.3,
      654.62
    ],
    "look": [
      1050.61,
      2.11,
      659.62
    ],
    "fov": 84,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "South approach to library",
    "cam": [
      1045.2,
      1.33,
      676.8
    ],
    "look": [
      1051.32,
      2.79,
      669.74
    ],
    "fov": 90,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Low north screen",
    "cam": [
      1048.31,
      1.41,
      659.01
    ],
    "look": [
      1051.01,
      1.47,
      656.88
    ],
    "fov": 81,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "South closure and inclined sill",
    "cam": [
      1049.32,
      1.34,
      673.88
    ],
    "look": [
      1052.62,
      3.15,
      672.44
    ],
    "fov": 86,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Bridge soffit and north joint",
    "cam": [
      1048.26,
      0.69,
      644.67
    ],
    "look": [
      1052.25,
      1.7,
      647.34
    ],
    "fov": 96,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Bridge doors and south cheek",
    "cam": [
      1050.24,
      2.473,
      648.96
    ],
    "look": [
      1054.14,
      3.496,
      647.91
    ],
    "fov": 85,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "West turn underside",
    "cam": [
      1049.28,
      1.3,
      652.69
    ],
    "look": [
      1053.18,
      6.14,
      657.99
    ],
    "fov": 93,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Court southwest corner",
    "cam": [
      1050.4,
      1.334,
      677.55
    ],
    "look": [
      1056.47,
      4.76,
      672.99
    ],
    "fov": 90,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Court window and flank",
    "cam": [
      1072.213,
      1.39,
      684.723
    ],
    "look": [
      1076.36,
      3.213,
      678.41
    ],
    "fov": 87,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Court steps from east",
    "cam": [
      1084.96,
      1.31,
      682.7
    ],
    "look": [
      1077.93,
      2.7,
      678.63
    ],
    "fov": 92,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "East porch from north",
    "cam": [
      1101.76,
      1.33,
      635.91
    ],
    "look": [
      1095.47,
      3.27,
      644.53
    ],
    "fov": 93,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "East porch from south",
    "cam": [
      1101.51,
      1.33,
      656.59
    ],
    "look": [
      1095.6,
      3.35,
      647.18
    ],
    "fov": 91,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Porch soffit",
    "cam": [
      1097.74,
      2.674,
      646.01
    ],
    "look": [
      1095.08,
      4.696,
      647.44
    ],
    "fov": 99,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Tower transition",
    "cam": [
      1099.56,
      1.32,
      617.47
    ],
    "look": [
      1094.28,
      3.78,
      613.18
    ],
    "fov": 92,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Dock underside",
    "cam": [
      1095.88,
      0.68,
      594.36
    ],
    "look": [
      1091.91,
      1.389,
      596.29
    ],
    "fov": 85,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "East gallery end",
    "cam": [
      1100.16,
      1.41,
      673.94
    ],
    "look": [
      1095.84,
      4.36,
      669.88
    ],
    "fov": 89,
    "imageSize": [
      960,
      600
    ]
  },
  {
    "label": "Library mullions at toe",
    "cam": [
      1049.89,
      1.25,
      662.11
    ],
    "look": [
      1052.1,
      2.762,
      663.127
    ],
    "fov": 85,
    "imageSize": [
      960,
      600
    ]
  }
],
 facades:[
  {
    "label": "East colonnade and stair",
    "a": [
      1095.6,
      637.36
    ],
    "b": [
      1095.93,
      657.34
    ],
    "photos": 2
  },
  {
    "label": "East north bays",
    "a": [
      1095.25,
      615.7
    ],
    "b": [
      1095.6,
      637.36
    ],
    "photos": 2
  },
  {
    "label": "East south bays",
    "a": [
      1095.93,
      657.34
    ],
    "b": [
      1096.19,
      672.93
    ],
    "photos": 1
  },
  {
    "label": "Northeast loading platform",
    "a": [
      1087,
      596.6
    ],
    "b": [
      1094.44,
      596.49
    ],
    "photos": 1
  },
  {
    "label": "Fly tower east plane",
    "a": [
      1094.44,
      596.49
    ],
    "b": [
      1094.72,
      613.35
    ],
    "photos": 2
  },
  {
    "label": "West bridge and windows",
    "a": [
      1053.12,
      637.74
    ],
    "b": [
      1053.45,
      657.83
    ],
    "photos": 2
  },
  {
    "label": "Edwards court entrance",
    "a": [
      1067.21,
      678.45
    ],
    "b": [
      1082.36,
      678.23
    ],
    "photos": 2
  },
  {
    "label": "Southwest glazed return",
    "a": [
      1054.14,
      672.99
    ],
    "b": [
      1067.16,
      672.84
    ],
    "photos": 1
  }
],
 build(k){
 const concrete='concrete:#bcb3a4',wall='concrete:#afa797',stone='ashlar:#d7d2c3',brick='brick:#995640,#b37860',dark='paint:#393a38',glazing='glass:#393e3e',trim='paint:#a5a69e',roof='paint:#68645f';
 const up=new V(0,1,0);
 const box=(f:Frame,t:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,t,y,w,h,a,b,m);
 const east=k.edge(1095.25,615.7,1096.19,672.93,[1,0]),west=k.edge(1053.12,637.74,1053.45,657.83,[-1,0]);
 const south=k.edge(1054.14,672.99,1096.19,672.93,[0,1]);
 const front=k.edge(1067.21,678.45,1082.36,678.23,[0,1]);
 const lane=k.edge(1094.44,596.49,1053.82,597.08,[0,-1]);
 function column(f:Frame,t:number,y:number,Y:number,d:number){
   const q=k.at(f,t,y,d);
   k.prism(Array.from({length:16},(_,j)=>[q.x+.318*Math.cos(j*Math.PI/8),q.z+.318*Math.sin(j*Math.PI/8)] as V2),y,Y,concrete,concrete);
 }
 function bank(f:Frame,x:number,y:number,w:number,h:number,n:number,d:number,door=false){
   const pitch=w/n;
   for(let i=0;i<n;i++){
     const l=x+i*pitch;
     box(f,l,y,pitch-.017,h,d-.11,d,glazing);
     box(f,l+.004,y,.073,h,d+.003,d+.13,door?trim:dark);
     if(door){
       box(f,l+.083,y+1.05,pitch-.112,.046,d+.006,d+.116,trim);
       box(f,l+(i%2?.18:pitch-.2),y+.83,.036,.54,d+.08,d+.217,trim);
       box(f,l+.27,y+1.57,.26,.31,d+.007,d+.022,stone);
     }
   }
   box(f,x+w-.013,y,.071,h,d+.002,d+.125,dark);
   for(const s of [y+.014,y+h-.078])box(f,x+.003,s,w,.061,d+.135,d+.162,trim);
 }
 function guard(f:Frame,x:number,len:number,y:number,d:number){
   for(const h of [.32,1.02])box(f,x,y+h,len,.046,d,d+.05,dark);
   const n=Math.ceil(len/1.45);
   for(let i=0;i<=n;i++)box(f,x+i*(len-.05)/n,y,.044,1.014,d+.006,d+.044,dark);
 }
 function steps(f:Frame,t:number,w:number,d:number,h:number,n:number){
   for(let i=0;i<n;i++)box(f,t,.018,w,h*(n-i)/n-.018,d+i*.335,d+i*.335+.332,concrete);
   for(const x of [t+.13,t+w/2,t+w-.14]){
     for(const i of [0,n-1])box(f,x,h*(n-i)/n,.045,.94,d+i*.335+.1,d+i*.335+.148,dark);
     const a=k.at(f,x,h+.94,d+.1),b=k.at(f,x,h/n+.94,d+(n-1)*.335+.1);
     k.quad(a,b,b.clone().addScaledVector(up,.052),a.clone().addScaledVector(up,.052),dark,f.u);
   }
 }
 // City 766 keeps the blind west and north faces.
 const tower:V2[]=[[1054.09,613.54],[1053.82,597.08],[1094.44,596.49],[1094.72,613.35]];
 k.prism(tower,0,2.34,wall);
 k.prism(tower,2.34,28.01,brick,roof);
 const side=k.edge(...tower[2],...tower[3],[1,0]);
 box(side,0,2.29,side.len,.098,.012,.09,concrete);
 box(side,3.57,4.1,.64,.31,.02,.3,stone);
 for(const [t,w] of [[.65,3.16],[4.23,1.28]]){
   box(lane,t,1.04,w,3.14,.015,.07,dark);
   for(const x of [t-.085,t+w])box(lane,x,1.04,.081,3.18,.006,.328,wall);
   box(lane,t-.1,4.24,w+.2,.16,.009,.349,concrete);
 }
 box(lane,.26,.89,6.76,.21,.021,2.48,dark);
 for(const t of [.46,3.21,6.62])box(lane,t,0,.14,.88,2.11,2.25,dark);
 // Inset brick auditorium controls the skyline beyond the outer column line.
 k.prism([[1062.74,613.46],[1085.8,613.43],[1086.31,672.91],[1063.68,672.85]],0,17.7,brick,roof);
 k.prism([[1054.13,615.88],[1062.69,615.76],[1062.94,637.77],[1054.49,637.72]],0,15.35,wall,roof);
 k.prism([[1053.89,657.96],[1063.38,657.65],[1063.68,672.85],[1054.14,672.99]],0,6.52,wall);
 k.prism([[1085.89,615.84],[1094.19,615.72],[1095.04,672.84],[1086.38,672.91]],0,12.23,wall,roof);
 function gallery(f:Frame,l:number,r:number,base:number,d:number,n:number,entry=false){
   const w=r-l,pitch=w/n;
   for(const dy of [0,4.12,8.17]){
     const y=base+dy;
     box(f,l,y,w,dy===0?.42:.76,d-.35,d+1.54,concrete);
   }
   for(let i=0;i<n;i++){
     const x=l+pitch*i;
     column(f,x+.32,base+.43,base+8.16,d+1.01);
     bank(f,x+.035,base+4.9,pitch-.09,3.25,4,d);
     if(entry&&i===5){
       bank(f,x+.2,base+.45,pitch-.42,2.6,4,d-.39,true);
       bank(f,x+.17,base+3.08,pitch-.36,1.01,4,d-.38);
       for(const u of [x+.074,x+pitch-.157])box(f,u,base+.43,.089,3.66,d-.45,d+.2,dark);
       box(f,x+.15,base+.432,pitch-.3,.016,d-.53,d+.05,stone);
     }else bank(f,x+.035,base+.45,pitch-.09,3.65,4,d);
   }
   column(f,r-.15,base+.43,base+8.16,d+1.01);
 }
 box(east,0,0,east.len,1.01,-2.06,-.72,wall);
 gallery(east,0,east.len,1.01,-.55,10,true);
 box(east,.02,9.96,east.len-.04,2.58,-1.3,-.79,brick);
 box(east,.01,12.54,east.len-.02,.15,-1.29,-.69,concrete);
 box(east,26.44,1.09,10.73,.32,1.01,2.53,concrete);
 steps(east,27.05,7.54,2.54,1.41,8);
 guard(east,34.78,2.27,1.44,1.07);
 const ramp=(x:number,d:number,y=0)=>k.at(east,37.17+14.63*x,.024+1.38*(1-x)+y,d);
 k.quad(ramp(0,1.12),ramp(1,1.12),ramp(1,2.61),ramp(0,2.61),concrete,up);
 for(const d of [1.12,2.61]){
   k.face([ramp(0,d),ramp(1,d),ramp(0,d,-1.38)],concrete,east.n.clone().multiplyScalar(d>2?1:-1));
   k.quad(ramp(0,d,.91),ramp(1,d,.91),ramp(1,d,.966),ramp(0,d,.966),dark,east.n);
   for(let i=0;i<=10;i++)box(east,37.17+i*1.46,.024+1.38*(1-i/10),.042,.926,d-.024,d+.024,trim);
 }
 // Lower west entry has its own bridge datum.
 box(west,0,.01,west.len,6.51,-9.63,-.91,wall);
 gallery(west,0,west.len,6.53,-.68,4);
 const westSouth=k.edge(1053.89,657.96,1054.14,672.99,[-1,0]);
 gallery(westSouth,0,westSouth.len,6.54,.05,3);
 box(west,.012,6.54,west.len-.024,8.86,-9.1,-1.1,wall);
 box(westSouth,.012,6.53,westSouth.len-.024,8.84,-9.2,-.19,wall);
 box(south,0,.03,13,1.21,-.17,.07,wall);
 box(south,28.4,.03,13.6,1.21,-.17,.07,wall);
 const turn=k.edge(1054.14,672.99,1063.68,672.85,[0,1]);
 box(turn,.03,10.21,9.44,5.14,-.02,.092,brick);
 for(let i=0;i<6;i++){
   const t=13.15+i*1.14;
   box(west,t,.78,.49,1.28,-.904,-.87,dark);
   for(const x of [t-.08,t+.49])box(west,x,.76,.075,1.32,-.912,-.59,concrete);
 }
 bank(west,8.93,1.17,3.28,2.64,3,-.822,true);
 box(west,8.64,.81,3.88,.35,-.89,.301,concrete);
 for(const [l,r] of [[0,13],[28.4,42.05]])gallery(south,l,r,1.26,.11,2);
 box(south,13.02,1.27,15.34,8.88,.01,.068,wall);
 bank(south,13.1,6.29,15.17,3.08,10,.102);
 box(south,13.01,9.44,15.36,.75,.115,1.61,concrete);
 box(front,0,.01,front.len,5.38,-5.33,0,stone);
 box(front,-.13,5.41,front.len+.26,.19,-5.4,.18,concrete);
 // West Music Library rooflight. Figures 41/44 and DSC09874 register the
 // inclined panes beneath the west gallery. Depth and toe height are estimates.
 const sky=k.edge(1053.89,658.01,1054.14,673,[-1,0]);
 const glass='glass:#68827f',edge='metal:#787d79',iron='paint:#2e3031',pale='paint:#cec9b8';
 function incline(f:Frame,x:number,w:number,y:number,Y:number,d:number,D:number,n:number){
   const pt=(t:number,a:number,b:number)=>k.at(f,t,y+a*(Y-y),d+a*(D-d)+b);
   const slope=(l:number,r:number,a:number,b:number,h:number,m:string)=>{
     k.quad(pt(l,a,h),pt(r,a,h),pt(r,b,h),pt(l,b,h),m,f.n);
   };
   slope(x,x+w,0,1,0,glass);
   for(let i=0;i<=n;i++){
     const l=x+(w-.058)*i/n;
     slope(l,l+.058,0,1,.059,edge);
     for(const t of [l,l+.058])k.quad(pt(t,0,.059),pt(t,1,.059),pt(t,1,-.006),pt(t,0,-.006),dark,f.u);
   }
   for(const a of [0,.965])slope(x-.005,x+w+.005,a,a+.035,.069,trim);
   for(const t of [x,x+w])k.quad(pt(t,0,0),pt(t,1,0),k.at(f,t,Y,D-.26),k.at(f,t,y,D-.26),wall,f.u.clone().multiplyScalar(t===x?-1:1));
   box(f,x,y-.141,w,.14,D-.237,d+.119,concrete);
   box(f,x,Y-.019,w,.091,D-.265,D+.112,concrete);
 }
 function hedge(f:Frame,t:number,y:number,w:number,h:number,d:number,r:number) {
   box(f,t,y,w,h*.72,d,d+r,'paint:#536940');
   box(f,t+.06,y+h*.722,w-.121,h*.268,d+.034,d+r-.033,'paint:#62804e');
 }
 const low=.864,high=4.651;
 box(sky,.15,.012,14.73,low-.149,-.118,3.37,wall);
 incline(sky,.155,14.698,low,high,3.402,.718,12);
 box(sky,.004,4.727,14.966,1.715,-.057,.789,wall);
 box(sky,.01,6.444,14.962,.081,-.012,1.204,concrete);
 for(let i=0;i<8;i++)box(sky,.25+i*1.898,4.733,.021,1.679,.791,.796,roof);
 for(let i=0;i<6;i++)hedge(sky,1.316+i*2.152,6.536,2.135,.47+.08*(i%2),.288,.643);
 for(const [x,w] of [[.17,3.12],[3.47,2.83],[6.75,2.23],[10.97,2.12]])hedge(sky,x,.027,w,.365,3.687,.647);
 // Screen at the north end. A three-riser approach faces the Walk.
 box(sky,-2.807,0,2.894,.483,.08,3.616,wall);
 box(sky,-2.767,.488,2.768,2.07,.18,3.455,iron);
 for(let j=0;j<22;j++)box(sky,-2.775+j*.13,.505,.054,2.213,3.464,3.557,dark);
 for(const t of [-2.853,.015]){
   const end=k.edge(1053.89,657.96+t,1050.384,657.96+t,[0,1]);
   for(let i=1;i<26;i++)box(end,.125*i,.501,.063,2.163,.018,.072,dark);
   for(const h of [.658,2.49])box(end,.186,h,3.246,.059,.075,.114,iron);
 }
 for(let i=0;i<3;i++)box(sky,-2.475,.006,2.135,.473-i*.157,3.63+.324*i,3.949+.324*i,concrete);
 for(const t of [-2.565,-.304]){
   for(const [d,y] of [[3.412,.491],[4.425,.165]])box(sky,t,y,.044,.92,d,d+.041,iron);
   k.quad(k.at(sky,t,1.401,3.416),k.at(sky,t,1.076,4.447),k.at(sky,t,1.124,4.447),k.at(sky,t,1.449,3.416),iron,sky.u);
 }
 // Short upper clerestories and the glass pyramid visible above the court.
 function clerestory(f:Frame,x:number,w:number,y:number,d:number){
   incline(f,x,w,y,y+.765,d,d-.61,10);
   box(f,x,y+.843,w,.071,d-.912,d-.421,pale);
 }
 clerestory(east,18.07,28.52,9.996,1.009);
 clerestory(south,10.034,23.248,10.234,1.407);
 clerestory(west,.051,19.88,15.503,.639);
 // The low bridge view and both obliques show a brick shoulder over the
 // east and west clerestories. Return the short west cap into the high core.
 box(west,1.164,15.395,17.329,2.278,-9.417,-1.097,brick);
 box(west,1.131,17.679,17.392,.11,-9.439,-1.052,pale);
 box(westSouth,.064,15.471,14.898,2.209,-9.278,-1.654,brick);
 box(westSouth,.05,17.681,14.92,.106,-9.281,-1.633,pale);
 // Close the turn between the lower court band and library grade.
 box(westSouth,14.827,6.549,.123,3.669,-.137,1.598,concrete);
 box(westSouth,14.831,10.227,.119,5.164,-.131,1.58,concrete);
 // Short end mullion at the east tower transition, no new north openings.
 box(east,.074,1.442,.098,7.721,-1.713,.623,trim);

 // Figure 42. Five framed lights, an inclined lower light and a small side door.
 bank(front,6.62,2.681,4.72,1.993,5,.098);
 for(const t of [6.501,11.39])box(front,t,2.564,.094,2.185,.026,.193,pale);
 box(front,6.473,4.733,5.044,.088,.037,.221,pale);
 incline(front,6.61,4.811,1.946,2.604,1.06,.211,6);
 box(front,6.571,1.333,4.89,.469,.024,1.072,stone);
 box(front,11.714,1.339,1.083,1.998,.023,.067,wall);
 box(front,11.802,1.361,.92,1.869,.068,.107,pale);
 box(front,12.59,2.167,.033,.186,.109,.164,iron);
 for(let i=0;i<15;i++){
   const t=.149+i*1.037;
   if(t<6.42||t>12.92)box(front,t,1.344,.014,3.881,.012,.021,trim);
 }
 box(front,0,4.978,front.len,.023,.022,.031,trim);
 const A=k.at(front,8.786,6.945,-2.588);
 const base=[k.at(front,6.57,5.608,-.488),k.at(front,11.002,5.608,-.488),k.at(front,11.002,5.608,-4.688),k.at(front,6.57,5.608,-4.688)];
 for(let i=0;i<4;i++){
   const a=base[i],b=base[(i+1)%4];
   k.face([a,b,A],glazing,up);
   for(let j=0;j<3;j++){
     const p=a.clone().lerp(b,j/3),q=a.clone().lerp(b,j/3+.017);
     k.face([p.addScaledVector(up,.024),q.addScaledVector(up,.024),A.clone().addScaledVector(up,.046)],edge,up);
   }
 }
 box(front,5.925,.015,8.882,1.319,.025,1.396,concrete);
 for(let i=0;i<7;i++)box(front,5.963,.012,8.794,1.318-i*.186,1.414+i*.348,1.76+i*.348,concrete);
 for(const t of [12.811,14.544]){
   for(const i of [0,6])box(front,t,1.331-i*.186,.045,.931,1.513+i*.348,1.556+i*.348,dark);
   k.quad(k.at(front,t,2.242,1.54),k.at(front,t,1.126,3.64),k.at(front,t,1.177,3.64),k.at(front,t,2.293,1.54),dark,front.u);
 }
 box(front,-2.014,.013,7.932,1.331,.015,3.697,stone);
 box(front,-2.017,1.35,7.939,.078,.005,3.723,concrete);
 hedge(front,-1.897,1.431,7.609,1.097,.449,3.032);
 // Bridge continuation aligned to path 67, with a tapered datum at the Walk.
 const deck=k.edge(1053.162,648.289,1031.318,647.503,[0,1]);
 const rise=(u:number)=>1.153-.051*u;
 const bp=(u:number,z:number,h:number)=>k.at(deck,u,rise(u)+h,z);
 const L=deck.len;
 k.quad(bp(0,-1.797,0),bp(L,-1.797,0),bp(L,1.797,0),bp(0,1.797,0),concrete,up);
 k.quad(bp(0,-1.797,-.211),bp(L,-1.797,-.211),bp(L,1.797,-.211),bp(0,1.797,-.211),wall,up.clone().negate());
 for(const z of [-1.797,1.797]){
   const n=deck.n.clone().multiplyScalar(Math.sign(z));
   k.quad(bp(0,z,-.213),bp(L,z,-.213),bp(L,z,0),bp(0,z,0),wall,n);
   for(let i=0;i<=15;i++)box(deck,i*1.442,rise(i*1.442),.076,1.072,z-.032,z+.032,iron);
   for(const h of [.17,.341,.512,.683,.854,1.043]){
     const v=h>1?.061:.023;
     k.quad(bp(0,z,h),bp(L,z,h),bp(L,z,h+v),bp(0,z,h+v),iron,n);
     if(h>1)k.quad(bp(0,z-.049,h+v),bp(L,z-.049,h+v),bp(L,z+.049,h+v),bp(0,z+.049,h+v),iron,up);
   }
   for(const u of [5.46,11.63])box(deck,u,.009,.255,rise(u)-.211,z-.132,z+.132,wall);
 }
 box(west,8.831,3.872,3.476,.161,-.903,-.52,concrete);
 for(const t of [8.75,12.311])box(west,t,1.174,.144,2.694,-.905,-.571,concrete);
 for(const t of [9.999,16.677]){
   box(west,t,4.138,.531,.184,-.899,-.588,dark);
   box(west,t+.031,4.14,.465,.129,-.579,-.543,pale);
 }
 for(let i=0;i<7;i++)box(west,.301+i*2.934,.137,.017,6.315,-.902,-.894,roof);
 // Figure 48 dock, lights and vent. Leave the shared lane alone.
 box(lane,.295,1.111,6.697,.065,.024,2.464,'paint:#91563d');
 for(const t of [1.407,5.188]){
   box(lane,t,5.419,.336,.255,.014,.336,iron);
   box(lane,t+.02,5.439,.293,.18,.344,.368,pale);
 }
 box(side,10.747,2.674,1.512,1.032,.031,.122,pale);
 for(let j=0;j<6;j++)box(side,10.812,2.767+.149*j,1.39,.091,.124,.163,iron);
 box(side,.194,2.734,.671,.776,.027,.083,'paint:#d7a74a');
 // Small letters on both visible concrete sign bands.
 const type:Record<string,string>={
   F:'74464',A:'25755',C:'34443',U:'55557',L:'44447',T:'72222',Y:'55222',O:'75557',M:'57755',S:'74317',I:'72227'
 };
 function title(f:Frame,x:number,y:number,d:number,s:number){
   const msg='FACULTY OF MUSIC';
   for(let i=0;i<msg.length;i++){
     const g=type[msg[i]];if(!g)continue;
     for(let j=0;j<5;j++)for(let b=0;b<3;b++)if(Number(g[j])&(4>>b)){
       const a=x+s*(f===east?62-4*i-b:4*i+b),h=y+(4-j)*s;
       k.quad(k.at(f,a,h,d),k.at(f,a+s,h,d),k.at(f,a+s,h+s,d),k.at(f,a,h+s,d),'paint:#993e40',f.n);
     }
   }
 }
 title(west,8.431,10.867,.876,.068);
 title(east,29.1,5.331,1.005,.074);
 for(const t of [27.89,35.131]){
   box(east,t,.024,.064,4.826,2.253,2.331,trim);
   box(east,t-.458,4.739,.971,.146,2.119,2.521,trim);
   box(east,t-.41,4.697,.875,.039,2.126,2.516,pale);
 }
 // Beds beside the stair. Keep paths 698, 2083 through 2086 clear of new props.
 hedge(east,24.516,.042,2.18,.638,1.177,1.197);
 hedge(east,35.073,.033,1.936,.453,1.48,.976);
 for(let i=0;i<9;i++)box(east,18.42+i*.996,.157,.594,.457,.132,.213,dark);
 // Double lantern near the lawn steps, clear of the library stair.
 const lamp=k.edge(1046.82,674.107,1048.37,674.105,[0,1]);
 box(lamp,.683,.02,.193,.438,-.08,.08,iron);
 box(lamp,.727,.461,.091,3.446,-.048,.048,iron);
 box(lamp,.102,3.781,1.346,.067,-.051,.051,iron);
 for(const t of [.137,1.398]){
   const pt=(j:number,y:number,r:number)=>k.at(lamp,t+r*Math.cos(j*Math.PI/3),y,r*Math.sin(j*Math.PI/3));
   for(let j=0;j<6;j++)for(const [y,Y,r,R,m] of [[3.835,3.975,.056,.136,iron],[3.975,4.474,.138,.267,pale],[4.474,4.557,.303,.296,iron],[4.557,4.822,.296,.014,iron]] as const)
     k.quad(pt(j,y,r),pt(j+1,y,r),pt(j+1,Y,R),pt(j,Y,R),m,pt(j+.5,0,1).sub(pt(0,0,0)));
 }

 // End strips return to the solid library backing below the higher gallery.
 for(const t of [.152,14.701])box(sky,t,.716,.139,3.954,-.17,.475,wall);
 box(sky,.015,4.654,14.936,.067,-.088,.512,concrete);
 box(westSouth,14.973,1.284,.099,5.209,-.059,.201,concrete);
 for(const [f,base,a,b] of [[east,1.01,-.55,-1.69],[west,6.53,-.68,-1.146],[westSouth,6.54,.05,-.302]] as const){
   for(const t of [.003,f.len-.068])box(f,t,base+.425,.061,7.723,b,a+.078,trim);
   for(const dy of [.001,4.121,8.171])box(f,.004,base+dy,f.len-.011,.109,b-.02,a-.32,concrete);
 }
 // Door head recesses and the cylinder spots seen below the east slab.
 box(east,28.858,4.878,5.405,.244,-.942,-.249,dark);
 for(const u of [27.11,29.88,32.6,35.12]){
   const pt=k.at(east,u,0,.487);
   const ring=Array.from({length:8},(_,i)=>[pt.x+.101*Math.cos(i*Math.PI/4),pt.z+.101*Math.sin(i*Math.PI/4)] as V2);
   k.prism(ring,4.921,5.119,trim,trim);
   k.prism(ring,4.898,4.92,pale,pale);
 }
 // Small hedge and tree between the north stair return and path 698.
 const maplet=k.at(east,24.98,0,1.977);
 const twig='paint:#534135';
 box(east,24.94,.001,.093,2.986,1.931,2.036,twig);
 const crown=(j:number,y:number,r:number)=>new V(maplet.x+r*Math.cos(j*Math.PI*.25),y,maplet.z+r*Math.sin(j*Math.PI*.25));
 for(let j=0;j<8;j++)for(const [y,Y,r,R] of [[1.54,2.067,.066,1.272],[2.067,3.425,1.272,1.59],[3.425,4.207,1.59,.37],[4.207,4.269,.37,.003]]){
   k.quad(crown(j,y,r),crown(j+1,y,r),crown(j+1,Y,R),crown(j,Y,R),j%2?'paint:#86433e':'paint:#994e47',crown(j+.5,0,1).sub(maplet));
 }
 // Thin bridge safety plates on both outer rails. Artwork left indistinct.
 for(const z of [-1.797,1.797]){
   box(deck,12.003,rise(12)+.331,.319,.513,z-.053,z+.052,pale);
   box(deck,12.081,rise(12)+.489,.173,.206,z-.055,z+.054,'paint:#993e40');
 }
 // Leaves and simple timber stems at the western enclosure, clear of the steps.
 for(const [u,d] of [[1.106,4.813],[7.727,4.177]]){
   box(sky,u,0,.081,2.887,d,d+.089,twig);
   const p=(j:number,y:number,r:number)=>k.at(sky,u+.039+r*Math.cos(j*Math.PI*.25),y,d+.037+r*Math.sin(j*Math.PI*.25));
   for(let j=0;j<8;j++)for(const [y,Y,r,R] of [[1.616,2.302,.01,1.096],[2.302,3.673,1.096,1.128],[3.673,4.876,1.128,.016]])
     k.quad(p(j,y,r),p(j+1,y,r),p(j+1,Y,R),p(j,Y,R),j%2?'paint:#536940':'paint:#62804e',p(j+.5,0,1).sub(p(0,0,0)));
 }

 }
};
export default model;
