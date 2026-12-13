import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';
import { Vector3 } from 'three';

// City 682 and 683, World 133. Keep the registered City masses behind the photo-supported panels.
const model:BuildingModel={
  name:'Sussex Court',overlay:true,
  facades:[
  {
    "label": "Sussex bows",
    "a": [
      508.15,
      671.55
    ],
    "b": [
      545.81,
      671.42
    ],
    "photos": 2
  },
  {
    "label": "No. 21 steps",
    "a": [
      525.63,
      671.43
    ],
    "b": [
      529.7,
      671.43
    ],
    "photos": 2
  },
  {
    "label": "Huron balconies",
    "a": [
      545.81,
      671.42
    ],
    "b": [
      546.07,
      685.23
    ],
    "photos": 2
  },
  {
    "label": "Mel Watkins Lane",
    "a": [
      508.17,
      686.82
    ],
    "b": [
      508.15,
      671.55
    ],
    "photos": 2
  },
  {
    "label": "South stair and sash",
    "a": [
      511.56,
      685.62
    ],
    "b": [
      525.48,
      685.53
    ],
    "photos": 1
  },
  {
    "label": "South shaft and arch",
    "a": [
      525.48,
      685.53
    ],
    "b": [
      530.02,
      685.53
    ],
    "photos": 1
  },
  {
    "label": "South upper east fragment",
    "a": [
      530.02,
      685.53
    ],
    "b": [
      537.81,
      685.375
    ],
    "photos": 1
  }
],
  views:[
  {
    "label": "Winter front",
    "ref": "city46-1.jpeg",
    "cam": [
      526,
      1.71,
      653.73
    ],
    "look": [
      527.3,
      8.43,
      671
    ],
    "fov": 99,
    "imageSize": [
      1111,
      833
    ]
  },
  {
    "label": "SimonP \u2022 bow profile",
    "ref": "simonp-2009-sussex.jpg",
    "cam": [
      510.63,
      1.68,
      659.11
    ],
    "look": [
      526.59,
      9.42,
      671.81
    ],
    "fov": 54,
    "imageSize": [
      2304,
      3072
    ]
  },
  {
    "label": "Huron return",
    "ref": "city26-0.jpeg",
    "cam": [
      559,
      1.6,
      656
    ],
    "look": [
      541,
      8,
      674
    ],
    "fov": 77,
    "imageSize": [
      800,
      600
    ]
  },
  {
    "label": "Huron leaf-off",
    "ref": "city28-0.jpeg",
    "cam": [
      562,
      1.65,
      651
    ],
    "look": [
      537,
      7.6,
      673
    ],
    "fov": 83,
    "imageSize": [
      799,
      479
    ]
  },
  {
    "label": "Lane from Sussex",
    "ref": "lane.png",
    "cam": [
      500.16,
      1.65,
      658.42
    ],
    "look": [
      501.33,
      6.37,
      672.42
    ],
    "fov": 56,
    "imageSize": [
      487,
      649
    ]
  },
  {
    "label": "Lane from south",
    "ref": "city42-1.jpeg",
    "cam": [
      504,
      1.65,
      700
    ],
    "look": [
      497.8,
      6.87,
      684
    ],
    "fov": 82,
    "imageSize": [
      1192,
      894
    ]
  },
  {
    "cam": [
      492.6,
      1.66,
      650.8
    ],
    "look": [
      500.3,
      5.409,
      663.58
    ],
    "fov": 28.03,
    "label": "West bow and eaves",
    "imageSize": [
      506,
      900
    ],
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/MBmdT418gLOSq6j.jpg"
  },
  {
    "cam": [
      491.7,
      1.66,
      650.1
    ],
    "look": [
      502.05,
      5.69,
      660.97
    ],
    "fov": 65,
    "label": "Northwest corner",
    "imageSize": [
      900,
      506
    ],
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/cf8Mf3qwk4.jpg"
  },
  {
    "cam": [
      498.2,
      1.66,
      705.36
    ],
    "look": [
      508.24,
      6.93,
      694.32
    ],
    "fov": 69.5,
    "label": "South stair and shaft",
    "imageSize": [
      900,
      506
    ],
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/Shlc2LVVzB.jpg"
  },
  {
    "cam": [
      568.5,
      1.66,
      652.7
    ],
    "look": [
      556.72,
      5.05,
      662
    ],
    "fov": 62,
    "label": "Huron arches",
    "imageSize": [
      900,
      506
    ],
    "ref": "https://tobuilt.acontario.ca/images/buildings/Large/lxTkZx4Buz.jpg"
  },
  {
    "cam": [
      509,
      1.32,
      664
    ],
    "look": [
      524,
      5.4,
      670
    ],
    "fov": 80,
    "label": "Sussex from lane",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      545,
      1.32,
      665
    ],
    "look": [
      531,
      4.7,
      670
    ],
    "fov": 84,
    "label": "Sussex from east",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      527.8,
      1.32,
      664.9
    ],
    "look": [
      527.7,
      2.6,
      670.66
    ],
    "fov": 78,
    "label": "No. 21 steps",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      525.6,
      1.32,
      667
    ],
    "look": [
      528.3,
      4.5,
      670.7
    ],
    "fov": 94,
    "label": "Main cheek and undercroft",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      523.36,
      1.32,
      667.2
    ],
    "look": [
      521.3,
      5.66,
      671.21
    ],
    "fov": 93,
    "label": "Recess underside",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      511.4,
      1.32,
      667.1
    ],
    "look": [
      512,
      6.7,
      670.97
    ],
    "fov": 82,
    "label": "Folded panels",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      506,
      1.32,
      669
    ],
    "look": [
      508.15,
      5,
      678
    ],
    "fov": 80,
    "label": "Lane from north",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      505.4,
      1.32,
      689
    ],
    "look": [
      508.3,
      4.6,
      678
    ],
    "fov": 83,
    "label": "Lane from south",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      505.5,
      1.32,
      679.4
    ],
    "look": [
      508,
      5.88,
      679.2
    ],
    "fov": 88,
    "label": "West soffit",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      505.38,
      1.32,
      675.1
    ],
    "look": [
      508.15,
      11.1,
      678.7
    ],
    "fov": 84,
    "label": "West rail and eaves",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      507.1,
      1.32,
      691
    ],
    "look": [
      514,
      5.16,
      685.6
    ],
    "fov": 76,
    "label": "Southwest return",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      519,
      1.32,
      693
    ],
    "look": [
      514,
      8,
      685.8
    ],
    "fov": 80,
    "label": "Metal stair",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      513.7,
      1.32,
      689.48
    ],
    "look": [
      514.4,
      5.9,
      686.1
    ],
    "fov": 90,
    "label": "Landing below",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      518.8,
      1.32,
      696.3
    ],
    "look": [
      527.25,
      16.16,
      685.57
    ],
    "fov": 68,
    "label": "Stair tower",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      551.5,
      1.32,
      692.1
    ],
    "look": [
      545.5,
      4.69,
      681
    ],
    "fov": 88,
    "label": "Southeast approach",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      552.7,
      1.32,
      668.1
    ],
    "look": [
      545.62,
      4.53,
      680.9
    ],
    "fov": 82,
    "label": "Huron north",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      549.69,
      1.32,
      679.7
    ],
    "look": [
      546,
      2.66,
      679.79
    ],
    "fov": 78,
    "label": "Huron door",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      549.53,
      1.32,
      682.94
    ],
    "look": [
      546,
      5.89,
      679.37
    ],
    "fov": 89,
    "label": "Huron balcony below",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      549,
      1.32,
      667
    ],
    "look": [
      545,
      4.1,
      671.37
    ],
    "fov": 91,
    "label": "East belt return",
    "imageSize": [
      816,
      544
    ]
  },
  {
    "cam": [
      506.1,
      1.32,
      674.3
    ],
    "look": [
      508.02,
      4.12,
      671.8
    ],
    "fov": 90,
    "label": "Northwest belt return",
    "imageSize": [
      816,
      544
    ]
  }
],
  build(k){
    const N=k.edge(508.15,671.55,545.81,671.42);
    const E=k.edge(545.81,671.42,546.07,685.23), W=k.edge(508.17,686.82,508.15,671.55);
    const brick='brick:#b57459,#915343',base='brick:#ad5a46,#a65a46',sand='ashlar:#b9a891';
    const sill='paint:#c2beb1',sash='paint:#d6d0bd',green='paint:#b0af8f',glass='glass:#59615e';
    const iron='paint:#343134',dark='paint:#554b46',cream='paint:#e6dbc4';
    const up=new Vector3(0,1,0);
    function skin(F:Frame,x:number,l:number,y:number,d:number){
      k.boxF(F,x,y,l,18.45-y,Math.min(-.15,d-.1),d,brick);
      if(y<1){
        k.boxF(F,x+.003,.031,l-.006,4.98,d+.006,d+.07,base);
        for(let i=0;i<10;i++)k.boxF(F,x+.01,.12+i*.49,l-.02,.034,d+.071,d+.096,'paint:#713b34');
        k.boxF(F,x-.005,4.93,l+.01,.34,d+.075,d+.35,sill);
        k.boxF(F,x+.01,5.28,l-.02,.09,d+.01,d+.49,dark);
      }
      k.boxF(F,x-.014,17.54,l+.028,1.14,d+.012,d+.21,'paint:#58534f');
      if(F!==W)for(let j=0;j<l/.229-1;j++)k.boxF(F,x+.084+j*.229,17.547,.021,1.121,d+.199,d+.235,dark);
      k.boxF(F,x-.025,18.69,l+.05,.105,d-.23,d+.31,iron);
    }
    const D=.48;
    skin(N,-.41,11.572,.011,D);
    skin(N,11.158,3.813,.012,-.32);
    skin(N,14.969,8.881,.013,D);
    skin(N,23.846,3.946,.014,-.31);
    skin(N,27.8,10.304,.015,D);
    skin(E,-.484,E.len+.484,.017,.41);
    skin(W,-.149,W.len+.602,.019,.39);
    // Full-depth brick cheeks between the outer panels and recessed stacks.
    for(const x of [11.141,14.946,23.829,27.774])
      {
      k.boxF(N,x,.007,.045,18.459,-.388,.465,brick);
      k.boxF(N,x-.009,.028,.066,4.846,-.358,.509,base);
      k.boxF(N,x-.011,4.931,.071,.331,-.246,.805,sill);
    }
    k.boxF(N,17.38,17.43,4.24,1.94,.52,.74,brick);
    k.boxF(N,17.29,19.38,4.42,.15,.48,.9,sill);
    function light(F:Frame,c:number,y:number,w:number,h:number,z:number,hood=false){
      k.window(F,c-w/2,y,w,h,{surround:sash,glass,sw:.056,proj:.158,z,frame:sash,panes:[1,2]});
      if(hood)k.boxF(F,c-w/2-.116,y+h+.074,w+.232,.22,z-.02,z+.345,sill);
    }
    function balcony(F:Frame,c:number,y:number,w:number,d:number,reach:number){
      const a=c-w/2,b=c+w/2,front=d+reach;
      k.boxF(F,a,y-.25,w,.218,d+.013,front,cream);
      k.boxF(F,a-.012,y-.11,w+.024,.125,front+.004,front+.07,iron);
      for(const x of [a+.31,b-.5])k.boxF(F,x,y-.42,.187,.169,d+.02,front-.21,dark);
      const n=Math.ceil(w/.135);
      for(let i=0;i<=n;i++)k.boxF(F,a+i*w/n-.014,y+.009,.028,1.06,front-.067,front-.039,iron);
      for(const h of [.09,.93,1.08])k.boxF(F,a-.028,y+h,w+.056,.039,front-.035,front+.016,iron);
      for(const x of [a,b]){
        k.boxF(F,x-.021,y+1.078,.042,.044,d+.02,front-.041,iron);
        for(let z=d+.14;z<front-.14;z+=.14)k.boxF(F,x-.013,y,.026,1.074,z,z+.03,iron);
      }
    }
    function bow(c:number,face=N,back=.471,front=1.63){
      const coords=[[c-1.91,back],[c-1.03,front],[c+1.03,front],[c+1.91,back]];
      const pts=coords.map(([x,z])=>k.at(face,x,0,z));
      const panel=(a:number,b:number)=>k.edge(pts[a].x,pts[a].z,pts[b].x,pts[b].z);
      const cap=(y:number)=>pts.map(p=>p.clone().addScaledVector(up,y));
      k.face(cap(5.942),dark,up.clone().negate());
      k.face(cap(14.866),green,up);
      for(let i=0;i<3;i++){
        const F=panel(i,i+1),w=F.len;
        k.boxF(F,0,5.96,w,8.89,-.06,0,green);
        for(const y of [5.941,14.811])k.boxF(F,-.018,y,w+.036,.056,-.087,.047,dark);
        for(let j=0;j<3;j++){
          const y=6+j*3;
          k.boxF(F,-.008,y,w+.016,.21,.006,.12,green);
          k.boxF(F,-.018,y+.22,w+.036,.07,.003,.16,sill);
          light(F,w/2,y+.48,w-.44,2.1,.025);
          k.boxF(F,.06,y+2.69,w-.12,.12,.01,.112,green);
          if(i===1)k.boxF(F,w/2-.034,y+.491,.068,2.062,.085,.144,sash);
        }
      }
      balcony(face,c,15.09,4.22,back-.02,front-back+.232);
      for(const dx of [-.8,.8])light(face,c+dx,15.25,1.04,1.94,back+.06);
    }
    for(const c of [4.03,19.45,34.12])bow(c);
    for(const [c,d] of [[12.83,-.32],[25.66,-.31]]){
      for(let i=0;i<4;i++){
        const y=5.54+i*3.01;
        balcony(N,c,y,4.68,d,1.84);
        for(const dx of [-1.01,1.01])light(N,c+dx,y+.08,.98,2.4,d+.09);
      }
      for(const dx of [-1,1])light(N,c+dx,2.01,1.08,2.28,d+.13);
    }
    for(const c of [7.46,9.06,29.14,30.69,16.11,22.56]){
      for(let i=0;i<4;i++)light(N,c,5.97+i*3.01,c>12&&c<24?.51:1.11,2.04,.53);
    }
    for(const c of [2.11,3.82,7.01,8.66,28.87,30.52,33.85,35.56]){
      k.boxF(N,c-.74,1.28,1.48,.249,.56,.72,sill);
      light(N,c,.22,1.11,.93,.604);
      for(const dx of [-.33,.33])light(N,c+dx,2.04,.54,2.15,.608);
    }
    // No. 21. Secondary glazed door east of raised entrance.
    k.boxF(N,15.13,.021,8.31,5.28,.55,.656,sand);
    k.boxF(N,17.95,.049,3.25,4.07,.66,.706,'paint:#252326');
    for(const x of [18.38,19.62])light(N,x+.56,1.56,1.06,2.26,.716);
    for(const x of [18.58,19.83]){
      k.boxF(N,x,1.591,.83,2.19,.921,.946,'glass:#232521');
      k.boxF(N,x+.415,2.1,.046,.68,.95,1.04,iron);
    }
    for(const x of [17.57,21.21])k.boxF(N,x,.027,.376,4.09,.67,1.91,sand);
    k.boxF(N,17.55,4.13,4.06,1.18,.664,1.93,sand);
    // Raised No. 21 in metal on the stone beam.
    for(const [i,bits] of ['111001111100111','010110010010111'].entries())
      [...bits].forEach((v,j)=>{
        if(v==='1')k.boxF(N,19.78-i*.36-(j%3)*.092,4.91-Math.floor(j/3)*.097,.088,.093,1.932,1.967,iron);
      });
    k.boxF(N,15.03,5.32,8.48,.14,.57,2.02,sill);
    k.boxF(N,17.798,5.446,3.355,.527,.444,1.534,cream);
    k.face([k.at(N,15.12,5.47,1.88),k.at(N,19.45,6.68,1.88),k.at(N,23.43,5.47,1.88)],sand,N.n);
    for(let i=0;i<8;i++)k.boxF(N,17.961,.016+i*.18,3.22,.181,.71,3.84-i*.294,sill);
    for(const dx of [0,.82])light(N,21.97+dx,.135,.744,2.57,.69);
    k.boxF(N,21.55,2.82,1.76,.119,.67,1.012,iron);
    for(const x of [18.1,20.99])for(let i=0;i<4;i++)k.boxF(N,x,.19+i*.36,.04,.93,3.48-i*.588,3.52-i*.588,iron);
    for(const x of [18.12,21.01]){
      const p=(h:number,z:number)=>k.at(N,x,h,z);
      k.quad(p(1.08,3.55),p(2.39,1.41),p(2.46,1.41),p(1.15,3.55),iron,N.u);
    }
    // Wynne, March 2022. The lane has a single terminal balcony over a folded three-level window.
    function transom(F:Frame,x:number,y:number,w:number,h:number,z:number,n:number){
      k.window(F,x-w/2,y,w,h,{surround:sash,sw:.063,glass,proj:.16,z,panes:[n,1],frame:sash});
      k.boxF(F,x-w/2,y+h*.735,w,.062,z+.054,z+.122,sash);
    }
    function unit(F:Frame,x:number,y:number,z:number){
      k.boxF(F,x-.339,y,.678,.407,z,z+.237,'metal:#9d9584');
      for(let j=0;j<5;j++)k.boxF(F,x-.276,y+.064+j*.066,.537,.032,z+.232,z+.255,dark);
    }
    const cw=7.42;
    bow(cw,W,.395,1.422);
    for(const x of [cw-.806,cw+.685])k.boxF(W,x,5.335,.121,.634,.401,1.354,dark);
    k.boxF(W,cw-1.039,5.537,2.075,.427,.441,1.393,green);
    k.boxF(W,cw-1.091,5.512,2.178,.098,.412,1.467,dark);
    for(const t of [2.33,13.089]){
      for(let j=0;j<4;j++)light(W,t,5.928+j*3.011,1.053,2.045,.405,j===3);
      transom(W,t,2.013,1.037,2.228,.472,2);
    }
    for(const x of [2.31,6.219,8.63,13.08]){
      light(W,x,.213,1.068,1.069,.483);
      k.boxF(W,x-.648,1.407,1.296,.252,.485,.581,sill);
    }
    transom(W,cw,2.007,3.161,2.21,.491,3);
    light(W,10.88,15.66,.518,.754,.414);
    unit(W,13.08,10.394,.474);unit(W,2.319,7.461,.476);
    // Deep cornice with a hollow shadow line, brackets and cap on the lane only.
    k.boxF(W,-.21,17.854,W.len+.707,.253,.45,1.402,dark);
    k.boxF(W,-.256,18.093,W.len+.801,.121,.419,1.433,sill);
    k.boxF(W,-.194,18.209,W.len+.695,.215,.469,1.34,iron);
    for(let i=0;i<19;i++){
      const t=.059+i*.818;
      k.boxF(W,t,17.564,.148,.308,.614,.928,dark);
      k.boxF(W,t-.016,17.736,.181,.139,.645,1.192,iron);
    }
    // At Huron the arch is immediately under the four iron galleries.
    const ce=8.39;
    for(let i=0;i<4;i++){
      const y=5.836+3.021*i;
      for(const x of [1.59,4.296,7.543,9.234,11.878]){
        const door=x===7.543||x===9.234;
        light(E,x,y-(door?.155:0),door?.943:1.008,door?2.295:2.052,.447,false);
        const z=i===3?.776:.944;
        k.boxF(E,x-.645,y+2.166,1.29,i===3?.26:.146,.428,z,i===3?sill:dark);
        if(i<3){
          k.boxF(E,x-.703,y+2.285,1.406,.079,.447,z+.083,sill);
          for(const dx of [-.51,.43])k.boxF(E,x+dx,y+2.049,.067,.137,.461,.782,iron);
        }
      }
      balcony(E,ce,y-.173,3.68,.404,1.15);
    }
    unit(E,4.292,10.449,.492);
    for(const x of [1.62,4.32,10.578,12.641]){
      transom(E,x,2.035,1.04,2.17,.493,2);
      light(E,x,.213,1.037,.989,.496);
      if(x>10)for(let j=0;j<6;j++)k.boxF(E,x-.466,.288+j*.146,.935,.033,.557,.653,dark);
    }
    k.window(E,ce-.755,.049,1.51,3.454,{shape:'round',surround:'brick:#7c4636,#864e3d',sw:.194,proj:.22,z:.492,glass:'paint:#7c8483'});
    k.boxF(E,ce-.024,.052,.048,2.749,.545,.611,dark);
    k.boxF(E,ce-.731,2.129,1.462,.048,.552,.611,dark);
    for(const dx of [-.123,.091])k.boxF(E,ce+dx,1.014,.032,.465,.562,.695,iron);
    k.boxF(E,ce-.916,.015,1.832,.071,.501,.772,sill);
    k.boxF(E,ce-.272,5.262,.544,.087,.751,1.05,'litSurface:#f2d48f');
    // Two narrow stone planters flank the raised entrance, within the approach edges.
    for(const t of [17.586,21.2]){
      k.boxF(N,t,.015,.373,.659,1.934,2.433,sand);
      k.boxF(N,t-.025,.675,.421,.079,1.91,2.458,sill);
      const p=k.at(N,t+.177,0,2.19);
      k.ngon(p.x,p.z,.182,.752,.892,'paint:#425533',7,'paint:#556738');
    }
    for(const x of [18.01,20.68])k.boxF(N,x,1.41,.416,2.762,.691,1.017,iron);
    k.boxF(N,17.962,1.421,3.218,.135,.738,1.792,sill);
    // Continuous backed base, projecting belts, and closed cheek at each exposed corner.
    for(const [F,x] of [[N,-.451],[N,N.len+.012],[W,W.len],[E,-.541]] as const){
      const width=F===N?.454:.552;
      k.boxF(F,x,.033,width,4.919,-.056,F===N?.536:.452,base);
      k.boxF(F,x,4.907,width,.343,-.075,F===N?.812:.736,sill);
    }
    // Follow the jog precisely. Preserve the existing low wall where the houses mask it.
    const buff='brick:#a0745c,#9b7863',rearFrame='paint:#776c5b',rearGlass='glass:#586466';
    const corner=k.edge(511.56,686.83,508.17,686.82);
    const notch=k.edge(511.56,685.62,511.56,686.83);
    const rear=k.edge(525.48,685.53,511.56,685.62);
    const shaft=k.edge(530.02,685.53,525.48,685.53);
    const beyond=k.edge(539.08,685.35,530.02,685.53);
    for(const F of [corner,notch,rear,shaft,beyond]){
      const foot=F===corner?.013:F===beyond?10.066:F===shaft?9.992:.241;
      k.boxF(F,-.023,foot,F.len+(F===corner?.424:.043),18.41-foot,-.105,F===corner?.156:.134,buff);
      k.boxF(F,-.081,18.397,F.len+.161,.168,-.21,.234,dark);
      if(F!==shaft)k.boxF(F,-.047,18.563,F.len+.112,.068,-.116,.248,sill);
    }
    k.boxF(corner,0,.015,corner.len+.463,4.979,-.061,.178,base);
    for(let i=0;i<10;i++)k.boxF(corner,.015,.112+i*.49,corner.len+.435,.031,.169,.218,'paint:#713b34');
    k.boxF(corner,-.035,4.959,corner.len+.459,.348,-.079,.379,sill);
    k.boxF(corner,-.06,5.275,corner.len+.53,.095,-.043,.437,iron);

    function sashRear(F:Frame,x:number,y:number,w=1.024,h=1.899,round=false){
      k.window(F,x-w/2,y,w,h,{shape:round?'segmental':'rect',z:.151,glass:rearGlass,frame:sash,surround:round?rearFrame:sash,
        sw:round?.139:.049,proj:.136,sill,panes:[round?3:w>1.23?2:1,2]});
      if(round)k.boxF(F,x-w/2,y+h-.479,w,.064,.211,.247,sash);
    }
    for(let j=0;j<4;j++){
      const y=5.899+j*2.998;
      for(const x of [513.461,515.606,517.739,520.379,523.201]){
        const wide=x===520.379&&j===2;
        sashRear(rear,525.48-x,y,wide?1.772:1.014,wide?2.258:1.833,wide);
      }
      for(const x of [532.01,534.431,536.912]){
        if(j<2)continue;
        const wide=x===534.431&&j===2;
        sashRear(beyond,539.08-x,y,wide?1.896:x===532.01?.785:1.037,wide?2.283:1.836,wide);
      }
    }
    for(const x of [517.74,520.38,523.18])sashRear(rear,525.48-x,2.146,1.053,2.039);
    unit(rear,525.48-517.74,10.243,.252);
    unit(rear,525.48-523.2,7.301,.255);
    // The high stair volume rises through the parapet. No attribution of restored glass.
    k.boxF(shaft,-.01,18.356,shaft.len+.025,5.788,-.061,.192,buff);
    const returnWest=k.edge(525.48,685.53,525.47,681.35);
    k.boxF(returnWest,-.176,18.326,returnWest.len+.196,5.804,-.066,.139,buff);
    for(const F of [shaft,returnWest])k.boxF(F,-.231,24.123,F.len+.461,.135,-.11,.274,sill);
    for(const y of [10.214,13.204,16.197])sashRear(shaft,2.253,y,1.401,2.147);
    k.window(shaft,1.529,18.723,1.484,.857,{shape:'round',z:.218,sw:.142,sill:rearFrame,surround:rearFrame,proj:.126,glass:dark});
    k.boxF(shaft,1.29,18.497,1.951,.182,.222,.421,buff);
    // Small high canted window on the southwest return.
    const a=k.at(corner,.494,0,.147),b=k.at(corner,.821,0,.591),c=k.at(corner,1.702,0,.591),e=k.at(corner,2.037,0,.147);
    k.prism([a,b,c,e].map(p=>[p.x,p.z]),14.629,16.736,green,dark);
    k.face([a,b,c,e].map(p=>p.clone().addScaledVector(up,14.626)),dark,up.clone().negate());
    for(const [p,h] of [[a,b],[b,c],[c,e]]){
      const F=k.edge(p.x,p.z,h.x,h.z);
      transom(F,F.len/2,14.842,F.len-.149,1.655,.014,1);
    }
    for(const y of [6.007,9.054,12.039])sashRear(corner,.919,y,1.191,1.89);
    // Open ironwork, offset treads and side rails keep daylight between the stair and the wall.
    const metal='paint:#3f3833',x0=rear.len-4.582,run=3.797;
    function sloping(t:number,y:number,len:number,rise:number,z:number,h:number){
      const p=(i:number,j:number,d:number)=>k.at(rear,t+i*len,y+rise*i+j*h,z+d);
      for(const d of [0,.052])k.quad(p(0,0,d),p(1,0,d),p(1,1,d),p(0,1,d),metal,d?rear.n:rear.n.clone().negate());
      k.quad(p(0,1,0),p(1,1,0),p(1,1,.052),p(0,1,.052),metal,up);
      k.quad(p(0,0,0),p(1,0,0),p(1,0,.052),p(0,0,.052),metal,up.clone().negate());
    }
    for(const t of [x0,x0+run]){
      for(const z of [.308,1.644])k.boxF(rear,t,.037,.091,19.862,z,z+.098,metal);
    }
    for(let j=0;j<6;j++){
      const y=3.663+j*3.026;
      k.boxF(rear,x0-.066,y-.165,run+.222,.164,.181,.823,metal);
      for(const side of [x0-.059,x0+run-.601]){
        k.boxF(rear,side,y-.157,.746,.143,.804,1.825,metal);
        for(const Y of [y+.041,y+.995])k.boxF(rear,side,Y,.753,.049,1.743,1.804,metal);
        for(let l=0;l<5;l++)k.boxF(rear,side+.047+l*.149,y,.021,1.014,1.754,1.781,metal);
      }
      for(const t of [x0,x0+run]){
        k.boxF(rear,t,y+1.016,.055,.049,.182,1.792,metal);
        for(let l=0;l<9;l++)k.boxF(rear,t+.014,y,.02,1.011,.416+l*.148,.436+l*.148,metal);
      }
      if(j===5)continue;
      for(let l=0;l<15;l++){
        const t=x0+.595+l*.179,y0=y+l*3.026/15;
        k.boxF(rear,t,y0-.079,.215,.066,.868,1.647,metal);
        k.boxF(rear,t+.056,y0,.026,1.068,1.674,1.704,metal);
      }
      for(const z of [.835,1.657]){
        sloping(x0+.582,y-.178,2.716,3.026,z,.167);
        sloping(x0+.58,y+1.001,2.716,3.026,z,.057);
      }
    }
    // The central head in the Sussex winter and SimonP views is forward of City 681.
    // A separate gable on 683. Close both slopes and both ends without altering City.
    const tower=k.edge(525.54,673.12,529.65,673.12);
    const half=tower.len/2;
    k.boxF(tower,0,19.163,tower.len,3.595,-3.825,.01,brick);
    k.boxF(tower,-.022,19.112,tower.len+.044,.221,-3.845,.085,sill);
    function ridge(t:number,y:number,z:number){return k.at(tower,t,y,z);}
    for(const z of [.01,-3.825])k.face([ridge(0,22.758,z),ridge(tower.len,22.758,z),ridge(half,23.736,z)],brick,z>0?tower.n:tower.n.clone().negate());
    for(const t of [0,tower.len]){
      const left=t===0?-.134:t+.134;
      const a=ridge(left,22.693,.152),b=ridge(half,23.736,.152);
      const c=ridge(half,23.736,-3.99),d=ridge(left,22.693,-3.99);
      const raise=(v:Vector3)=>v.clone().addScaledVector(up,.138);
      k.quad(raise(a),raise(b),raise(c),raise(d),dark,up);
      k.quad(a,d,c,b,dark,up.clone().negate());
      k.quad(a,b,raise(b),raise(a),sill,tower.n);
      k.quad(c,d,raise(d),raise(c),dark,tower.n.clone().negate());
      k.quad(d,a,raise(a),raise(d),sill,t===0?tower.u.clone().negate():tower.u);
    }
    // The little five-sided light has two sloping heads.
    const gable=(e:number,z:number)=>[[-.816-e,20.674-e],[.816+e,20.674-e],[.816+e,21.461+e],[0,21.908+e],[-.816-e,21.461+e]].map(([x,y])=>ridge(half+x,y,z));
    k.face(gable(0,.074),'glass:#506256',tower.n);
    const rim=gable(0,.195);
    k.face(gable(.133,.195),dark,tower.n,[rim]);
    for(let i=0;i<5;i++){
      const j=(i+1)%5;
      k.quad(rim[i],rim[j],gable(0,.046)[j],gable(0,.046)[i],dark);
    }
    k.boxF(tower,half-.948,20.493,1.896,.131,.006,.243,sill);
    k.boxF(tower,half-.028,20.683,.056,1.166,.073,.143,iron);
    // Front stone cladding at the deep entry, with shallow horizontal courses.
    for(const x of [15.19,21.634]){
      for(let j=0;j<15;j++){
        const y=.289+j*.321;
        if(x<16&&y<2.948)continue;
        k.boxF(N,x,y,x<16?2.342:1.743,.018,.647,.678,'paint:#8a7560');
      }
    }
    k.boxF(N,16.035,3.004,1.212,1.942,.678,.737,'paint:#445766');
    k.boxF(N,16.095,3.059,1.092,.217,.739,.762,sill);
    k.boxF(N,16.097,4.594,1.088,.277,.739,.762,'paint:#417584');
    // Close the facial band below the centre bow. Two small exposed brackets underneath.
    for(const x of [18.685,19.978])k.boxF(N,x,5.629,.154,.364,1.065,1.709,dark);
    for(const x of [18.12,21.01]){
      for(let j=0;j<10;j++){
        const z=3.536-.214*j;
        k.boxF(N,x-.034,1.087+.131*j,.067,.094,z-.214,z+.012,iron);
      }
    }
    for(let j=0;j<13;j++){
      const a=j*Math.PI/13,b=a+.214;
      const stonePoint=(ang:number,rad:number)=>k.at(E,ce+rad*Math.cos(ang),2.748+rad*Math.sin(ang),.737);
      k.quad(stonePoint(a,.779),stonePoint(b,.779),stonePoint(b,.978),stonePoint(a,.978),'paint:#8c5540',E.n);
    }
    for(let j=0;j<3;j++){
      const c=[4.03,19.45,34.12][j];
      for(const h of [6.079,9.079,12.079]){
        for(const dx of [-.93,.862])k.boxF(N,c+dx,h+.27,.068,2.49,1.584,1.707,'paint:#878672');
      }
    }

  }
};
export default model;
