import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';
const model: BuildingModel={
  name:'Rowell Jackman Hall',overlay:true,
  facades:[
  {
    "label": "Charles street head",
    "a": [
      1375.38,
      605.18
    ],
    "b": [
      1405.5,
      605.47
    ],
    "photos": 1
  },
  {
    "label": "East drive",
    "a": [
      1405.44,
      613.13
    ],
    "b": [
      1405.03,
      665.64
    ],
    "photos": 1
  },
  {
    "label": "Mary end entrance",
    "a": [
      1405.03,
      665.64
    ],
    "b": [
      1387.53,
      665.47
    ],
    "photos": 1
  },
  {
    "label": "West arm",
    "a": [
      1375.26,
      620.72
    ],
    "b": [
      1375.38,
      605.18
    ],
    "photos": 2
  },
  {
    "label": "Burwash court",
    "a": [
      1387.88,
      620.85
    ],
    "b": [
      1387.53,
      665.47
    ],
    "photos": 4
  },
  {
    "label": "Court inside return",
    "a": [
      1387.88,
      620.85
    ],
    "b": [
      1375.26,
      620.72
    ],
    "photos": 2
  },
  {
    "label": "North tower step",
    "a": [
      1389.07,
      614.18
    ],
    "b": [
      1404.16,
      614.12
    ],
    "photos": 3
  }
],
  views:[
  {
    "label": "Charles from northwest",
    "ref": "commons.jpg",
    "cam": [
      1368.6,
      1.45,
      587
    ],
    "look": [
      1387,
      10.02,
      606
    ],
    "fov": 59,
    "imageSize": [
      954,
      738
    ]
  },
  {
    "label": "Southeast",
    "ref": "0.jpg",
    "cam": [
      1416.3,
      1.48,
      675.8
    ],
    "look": [
      1403.6,
      9.44,
      660
    ],
    "fov": 81,
    "imageSize": [
      518,
      344
    ]
  },
  {
    "label": "Drive alignment",
    "ref": "1.jpg",
    "cam": [
      1416,
      1.63,
      595
    ],
    "look": [
      1401,
      10,
      620
    ],
    "fov": 70,
    "imageSize": [
      518,
      388
    ]
  },
  {
    "label": "St Mary reverse",
    "ref": "2.jpg",
    "cam": [
      1413,
      1.63,
      675
    ],
    "look": [
      1419.2,
      7,
      648
    ],
    "fov": 71,
    "imageSize": [
      518,
      388
    ]
  },
  {
    "label": "Southwest drawing",
    "cam": [
      1375.6,
      1.62,
      680.6
    ],
    "look": [
      1388.7,
      9.28,
      653.9
    ],
    "fov": 86,
    "imageSize": [
      850,
      543
    ],
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/pages/view.php?ref=3832"
  },
  {
    "label": "Charles upper step",
    "cam": [
      1374,
      1.58,
      589.7
    ],
    "look": [
      1390.5,
      10.134,
      605
    ],
    "fov": 43,
    "imageSize": [
      592,
      730
    ],
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/pages/view.php?ref=3833"
  },
  {
    "label": "Mary southeast 1993",
    "cam": [
      1413.1,
      1.56,
      680.05
    ],
    "look": [
      1401.54,
      10.28,
      664.6
    ],
    "fov": 52,
    "imageSize": [
      596,
      737
    ],
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/pages/view.php?ref=3834"
  },
  {
    "label": "Charles 1993",
    "cam": [
      1384.4,
      1.58,
      581
    ],
    "look": [
      1389,
      8.6,
      605
    ],
    "fov": 59,
    "imageSize": [
      729,
      589
    ],
    "ref": "https://digitalcollections.vicu.utoronto.ca/RS/pages/view.php?ref=3835"
  },
  {
    "label": "Mary entrance detail",
    "cam": [
      1403.5,
      1.58,
      678.9
    ],
    "look": [
      1394.92,
      3.82,
      666.2
    ],
    "fov": 56.5,
    "imageSize": [
      439,
      249
    ],
    "ref": "https://assets.st-note.com/img/1779776124-ZdHD1AewPBa29juypo3rSCM6.png?width=1200"
  },
  {
    "label": "West arm",
    "lat": 43.667495,
    "lon": -79.391095,
    "heading": 83,
    "pitch": 1.0,
    "eye": 2.12,
    "fov": 121.5,
    "imageSize": [
      1536,
      775
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=mvASli_2SZVodIcoOnnL9g&heading=71&pitch=6&fov=84"
  },
  {
    "label": "North court",
    "lat": 43.6674212,
    "lon": -79.3910216,
    "heading": 82,
    "pitch": 7.2,
    "eye": 2.5,
    "fov": 122.3,
    "imageSize": [
      1536,
      775
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=p2JnhLDq1ye-ES_XseEFzA&heading=80&pitch=8&fov=85"
  },
  {
    "label": "South court",
    "lat": 43.667248,
    "lon": -79.390944,
    "heading": 76,
    "pitch": 6,
    "eye": 2.5,
    "fov": 123.2,
    "imageSize": [
      1536,
      775
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=ka8N_ozDRiIHxjMBTWQvxw&heading=74&pitch=7&fov=86"
  },
  {
    "label": "Charles doors",
    "lat": 43.6678032,
    "lon": -79.3909115,
    "heading": 178,
    "pitch": 6.3,
    "eye": 2.5,
    "fov": 109.7,
    "imageSize": [
      1536,
      775
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=9iCERnzEv54FDfk3M4AiHQ&heading=181&pitch=5&fov=80"
  }
],
  build(k){
    const [N,E,S]=model.facades!.map(({a,b})=>k.edge(...a,...b));
    const brick='brick:#c79270,#b89981',sill='ashlar:#decca9',steel='paint:#5b5145',glass='glass:#514e49',cap='paint:#b2a197';
    // The same projecting guard appears on the Mary and Charles lights
    // in the 1993 prints. Use three continuous bars with short end returns.
    const iron='paint:#493e39',bronze='paint:#827164';
    function guard(f:Frame,x:number,w:number,y:number,z:number){
      const l=x-w*.5-.111,r=x+w*.5+.111;
      for(const side of [l,r]){
        k.boxF(f,side-.03,y-.048,.06,.922,z+.283,z+.486,iron);
        for(const t of [.046,.698])k.boxF(f,side-.021,y+t,.043,.064,z+.018,z+.529,steel);
      }
      k.boxF(f,x-.021,y-.086,.042,.989,z+.498,z+.551,iron);
      for(const t of [.016,.35,.699,.759])k.boxF(f,l-.037,y+t,r-l+.074,.034,z+.49,z+.534,iron);
    }
    // Shrubs sit against the wall. Keep the route to each door open.
    const leaves=['paint:#405432','paint:#526639','paint:#536b3d'];
    function hedge(f:Frame,a:number,b:number,z:number,h:number){
      const n=Math.ceil((b-a)/.56),w=(b-a)/n;
      for(let j=0;j<n;j++){
        const t=a+j*w,top=h+.062*Math.sin(3.6*t);
        k.boxF(f,t,.065,w+.012,top-.065,z+.027*Math.sin(t),z+.659+.064*Math.cos(t),leaves[j%3]);
      }
    }
    function join(f:Frame,a:number,y:number,d:number,h:number,w=.36){
      k.boxF(f,a,y,w,h,.27,d,y<1?panel:sill);
    }
    function capSeams(f:Frame,a:number,b:number,z:number,h:number){
      for(let y=19.021;y<h-.1;y+=1.526)k.boxF(f,a,y,b-a,.03,z+.002,z+.014,bronze);
      for(let t=a+.476;t<b;t+=1.54)k.boxF(f,t,18.883,.022,h-18.89,z+.004,z+.017,bronze);
    }
    function seat(f:Frame,x:number,z:number){
      k.boxF(f,x-.263,.391,.526,.115,z,z+1.729,sill);
      for(const t of [z+.127,z+1.313])k.boxF(f,x-.192,.028,.384,.362,t,t+.274,trim);
    }
    // Fine metal lintel letters kept separate from the limestone.
    function inscription(f:Frame,x:number,y:number,d:number){
      const glyphs:Record<string,number[]>={A:[2,5,7,5,5],C:[7,4,4,4,7],E:[7,4,6,4,7],H:[5,5,7,5,5],
        J:[7,1,1,5,2],K:[5,5,6,5,5],L:[4,4,4,4,7],M:[5,7,7,5,5],N:[5,7,7,7,5],
        O:[7,5,5,5,7],R:[6,5,6,5,5],W:[5,5,7,7,5]};
      const text='ROWELL JACKMAN HALL',pitch=.023;
      for(let n=0;n<text.length;n++)for(let row=0;row<5;row++){
        const bits=glyphs[text[n]]?.[row]??0;
        for(let i=0;i<3;i++)if(bits&(4>>i)){
          const t=x-(n*4+i-37.5)*pitch,b=y-row*pitch;
          k.quad(k.at(f,t,b,d),k.at(f,t+.024,b,d),k.at(f,t+.024,b+.024,d),k.at(f,t,b+.024,d),iron,f.n);
        }
      }
    }
    function panes(f:Frame,x:number,y:number,w:number,h:number,cols:number,rows:number,z:number){
      k.boxF(f,x,y,w,h,z,z+.051,glass);
      for(let i=0;i<=cols;i++)k.boxF(f,x+i*w/cols-.036,y+.012,.072,h-.024,z+.055,z+.146,steel);
      for(let j=0;j<=rows;j++)k.boxF(f,x+.014,y+j*h/rows-.036,w-.028,.072,z+.054,z+.148,steel);
    }

    const panel='paint:#695b59',trim='paint:#e4dac4';
    function volume(f:Frame,x:number,w:number,h:number,z:number){
      k.boxF(f,x,.015,w,h-.017,-.23,z,brick);
      k.boxF(f,x+.014,.021,w-.028,.479,z+.014,z+.103,panel);
      for(const y of [8.49,10.231])k.boxF(f,x+.01,y,w-.02,.198,z+.011,z+.062,sill);
      k.boxF(f,x-.041,h+.004,w+.082,.118,-.12,z+.161,trim);
    }
    function stack(f:Frame,x:number,w:number,y:number,z:number,n=2){
      k.boxF(f,x-w/2,y,w,5.201,z+.024,z+.075,panel);
      for(const v of [2.154,2.591,3.023])k.boxF(f,x-w/2+.016,y+v,w-.032,.036,z+.079,z+.151,steel);
      k.boxF(f,x-w/2-.089,y+5.202,w+.178,.064,z+.005,z+.287,brick);
      for(const d of [0,3.016])panes(f,x-w/2+.052,y+d+.054,w-.104,2.081,n,2,z+.091);
      for(const s of [-1,1])k.boxF(f,x+s*(w/2+.037)-.048,y-.02,.096,5.257,z+.018,z+.281,brick);
      k.boxF(f,x-w/2-.104,y-.077,w+.208,.074,z+.023,z+.327,steel);
    }
    function door(f:Frame,c:number,z:number){
      k.boxF(f,c-1.187,.002,2.374,.041,z+.111,z+1.657,sill);
      k.boxF(f,c-1.163,.019,2.326,5.909,z+.033,z+.105,panel);
      panes(f,c-1.036,.138,2.072,2.471,2,2,z+.141);
      for(const side of [-1,1]){
        k.boxF(f,c+side*.51-.473,.143,.946,.238,z+.309,z+.324,bronze);
        k.boxF(f,c+side*.51-.462,1.178,.924,.051,z+.319,z+.38,bronze);
      }
      for(const s of [-1,1]){
        k.boxF(f,c+s*1.536-.342,.036,.684,6.209,z+.011,z+1.147,trim);
        k.boxF(f,c+s*1.126-.061,.045,.122,5.716,z+.167,z+.663,sill);
        k.boxF(f,c+s*.115-.022,.812,.044,.687,z+.303,z+.394,trim);
      }
      for(const sign of [-1,1]){
        for(const dx of [1.368,1.69])k.boxF(f,c+sign*dx-.012,.047,.024,6.173,z+1.148,z+1.167,sill);
        if(f===S){
          k.boxF(f,c+sign*1.55-.122,1.779,.244,1.429,z+1.146,z+1.368,steel);
          k.boxF(f,c+sign*1.55-.094,1.859,.188,1.269,z+1.371,z+1.416,trim);
          for(const v of [2.19,2.683])k.boxF(f,c+sign*1.55-.117,v,.234,.049,z+1.367,z+1.429,steel);
          continue;
        }
        k.boxF(f,c+sign*1.45-.108,2.442,.216,.045,z+1.355,z+1.375,steel);
        k.boxF(f,c+sign*1.45-.099,1.941,.198,1.047,z+1.159,z+1.311,steel);
        k.boxF(f,c+sign*1.45-.084,1.996,.168,.931,z+1.313,z+1.353,trim);
      }
      k.boxF(f,c-1.169,2.594,2.338,.034,z+.125,z+(f===N?.948:1.295),panel);
      k.boxF(f,c-1.191,2.63,2.382,.331,z+.115,z+(f===N?.957:1.311),f===N?trim:steel);
      if(f===N)k.boxF(f,c-1.023,2.973,2.046,.782,z+.169,z+.856,sill);
      if(f===N){
        k.boxF(f,c-1.022,2.638,2.044,1.114,z+.861,z+.966,trim);
        k.boxF(f,c-.016,2.665,.032,1.079,z+.967,z+.99,sill);
        k.boxF(f,c-1.056,3.753,2.112,.065,z+.604,z+1.115,steel);
        for(const [l,r,m] of [[-1.05,-.99,steel],[-.99,-.032,glass],[-.032,.032,steel],[.032,.99,glass],[.99,1.05,steel]] as const){
          const pt=(t:number,top:boolean)=>k.at(f,c+t,top?4.194:3.817,z+(top?.751:1.102));
          k.quad(pt(l,false),pt(r,false),pt(r,true),pt(l,true),m,f.n);
        }
        panes(f,c-.997,4.207,1.994,1.414,2,2,z+.62);
      }else{
        k.boxF(f,c-1.176,2.638,2.352,.467,z+1.285,z+1.348,trim);
        panes(f,c-1.124,3.15,2.248,8.976,2,7,z+.791);
        for(const sign of [-1,1])k.boxF(f,c+sign*1.163-.058,3.117,.116,9.017,z+.568,z+.978,steel);
      }
      if(f===N)k.boxF(f,c-1.264,5.713,2.528,.537,z+.038,z+1.204,trim);
      k.boxF(f,c-1.199,.042,2.398,.096,z+.11,z+1.658,sill);
    }
    const h=12.69;
    volume(N,-.295,N.len+.295,h,.391);
    for(let i=0;i<9;i++){
      const x=2.48+i*3.14;
      stack(N,x,i===6?1.582:.833,6.52,.393,i===6?2:1);
      if(i!==6)stack(N,x,.844,.726,.392,1);
    }
    door(N,21.32,.397);
    k.boxF(N,7.148,12.818,16.305,2.978,-2.35,-.137,brick);
    k.boxF(N,7.05,15.807,16.513,.157,-2.433,.126,sill);
    for(let i=0;i<5;i++){
      const x=8.98+i*3.15,w=i===2?1.86:.986;
      panes(N,x-w/2,13.17,w,2.094,i===2?2:1,2,-.095);
    }
    const W=k.edge(1375.26,620.72,1375.38,605.18);
    volume(W,10.16,W.len-10.16,h,.289);stack(W,13.05,.923,.726,.293,1);stack(W,13.05,.923,6.824,.293,1);
    // Short tower cheek visible above the low Charles head in SimonP.
    const cheek=k.edge(1389.02,624.74,1389.07,614.18,[-1,0]);
    k.boxF(cheek,0,13.125,cheek.len+.484,10.727,-.19,.19,cap);
    for(const y of [16.08,19.09,22.081])k.boxF(cheek,.015,y,cheek.len+.427,.033,.181,.209,bronze);
    for(const t of [5.24,8.908])for(const y of [17.701,20.694])panes(cheek,t-.505,y,1.01,1.556,2,2,.231);
    const U=k.edge(1389.07,614.18,1404.16,614.12);
    for(const [x,w,y,z] of [[0,3.29,23.87,.483],[3.29,8.57,26.311,1.463],[11.86,3.23,23.823,.421]]){
      k.boxF(U,x,10.068,w,y-10.068,-.28,z,cap);
      for(let j=0;j<(w>6?3:1);j++){
        const t=x+(j+.5)*w/(w>6?3:1);
        const wide=w>6 && j===1,half=wide?1.097:.558;
        for(const v of [14.71,17.69,20.67])panes(U,t-half,v,half*2,1.571,2,2,z+.016);
      }
      k.boxF(U,x-.007,y+.017,w+.014,.135,-.46,z+.183,sill);
    }
    k.boxF(U,4.51,26.482,6.326,2.643,-4.132,.291,cap);
    for(const x of [4.937,10.19])k.boxF(U,x,26.517,.161,2.61,.31,.54,trim);
    // Three projecting east bays on City 1539, matched from St Mary.
    for(let i=0;i<3;i++){
      const start=i*17.5;
      volume(E,start,10.866,18.675,.465);
      volume(E,start+10.866,6.634,18.675,.985);
      for(const [t,z,w] of [[1.335,.467,.906],[3.686,.467,.906],[6.193,.467,.906],[8.537,.467,.906],[14.15,.99,1.83]]){
        for(const y of [.692,6.711,12.737])stack(E,start+t,w,y,z,w>1?2:1);
      }
      const top=23.79;
      k.boxF(E,start,18.819,17.492,top-18.819,-.326,.281,cap);
      for(let j=0;j<4;j++)for(const y of [19.038,21.574])panes(E,start+1.048+2.713*j,y,1.042,1.615,2,2,.312);
      k.boxF(E,start+11.369,18.93,5.199,4.789,.259,.687,cap);
      panes(E,start+13.106,19.288,1.711,3.881,2,3,.71);
    }
    // Return the base and both limestone courses around the projecting drive bays.
    for(const t of [10.866,17.5,28.366,35,45.866,52.5]){
      const end=t===52.5, dir=t%17.5===0 ? 1 : -1;
      const a=end ? t+.005 : t+(dir>0?.003:-.055);
      for(const [y,ht] of [[.022,.475],[8.494,.19],[10.235,.19]]){
        k.boxF(E,a,y,end?.563:.052,ht,end?.988:.499,y<1?1.085:1.044,y<1?panel:sill);
      }
    }
    volume(S,-.989,S.len+.989,18.674,.51);
    k.boxF(S,-.285,18.813,S.len+.285,4.994,-.43,.398,cap);
    const c=S.len/2;
    for(const x of [2.41,5.356,c,12.144,15.09]){
      for(const y of [.694,6.706,12.739])if(y>12||x!==c)stack(S,x,x===c?1.84:1.114,y,.521,x===c?2:1);
      for(const y of [19.034,21.543])panes(S,x-.497,y,.994,1.517,2,1,.415);
    }
    for(const s of [-1,1])k.boxF(S,c+s*2.164-.211,.026,.422,12.254,.537,1.126,brick);
    door(S,c,.586);
    for(const sign of [-1,1])k.boxF(S,c+sign*1.539-.339,6.255,.678,5.933,.561,1.695,trim);
    k.boxF(S,c-1.193,12.117,2.386,.077,.542,1.687,trim);
    k.boxF(S,c-1.883,12.199,3.766,.162,.547,1.703,trim);
    for(const sign of [-1,1])k.boxF(N,21.32+sign*2.711-.145,.031,.29,12.651,.411,.862,brick);
    k.boxF(W,W.len+.003,.024,.405,.471,.291,.382,panel);
    for(const v of [8.495,10.236])k.boxF(W,W.len+.005,v,.398,.187,.292,.349,sill);
    const court=k.edge(1387.88,620.85,1387.53,665.47,[-1,0]);
    const end=k.edge(1387.88,620.85,1375.26,620.72,[0,1]);
    // Victoria Archives 3832. Read the long wing from the southwest.
    // City 1536/1539 control the angles, two southern offsets and short arm.
    // The four-shaft groups have the east wing's 17 m rhythm in reverse.
    const projected=[[2.06,7.48],[18.757,24.958],[35.802,41.491]];
    let prev=0;
    for(const [lo,hi] of projected){
      volume(court,prev,lo-prev,18.669,.324);
      volume(court,lo,hi-lo,18.672,.792);
      const x=(lo+hi)/2;
      for(const y of [.89,6.721,12.754])stack(court,x,1.858,y,.799);
      guard(court,x,1.858,.919,.804);
      for(const t of [lo-.043,hi+.003]){
        join(court,t,.023,.878,.466,.041);
        for(const y of [8.495,10.236])join(court,t,y,.842,.181,.041);
      }
      prev=hi;
    }
    volume(court,prev,court.len-prev+.517,18.669,.324);
    // Recessed runs and upper cladding stop at the real return.
    for(const x of [1.01,9.171,11.77,14.369,16.968,26.498,29.031,31.564,34.097]){
      for(const y of [.891,6.717,12.751])stack(court,x,1.01,y,.328,1);
      guard(court,x,1.01,.912,.334);
    }
    // The sketch describes a panelled top too faint for individual windows.
    // Retain the City outline, with the archive seam pattern and projected
    // returns. Do not borrow the unobserved rear glazing from the driveway.
    k.boxF(court,.02,18.804,court.len-.034,4.934,-1.376,.145,cap);
    capSeams(court,.032,court.len-.033,.146,23.734);
    for(const [a,b] of projected){
      k.boxF(court,a+.026,18.819,b-a-.052,4.908,.117,.389,cap);
      capSeams(court,a+.039,b-.038,.392,23.719);
    }
    for(const [y,ht] of [[.023,.467],[8.496,.183],[10.237,.183]])
      k.boxF(S,S.len-.064,y,.384,ht,.004,y<1?.597:.564,y<1?panel:sill);
    // End of the low block and the short, inward-facing service elevation.
    volume(W,0,10.16,h,.285);
    volume(W,.025,4.13,h-.011,.539);
    for(const [y,ht] of [[.023,.466],[8.495,.184],[10.236,.184]])
      join(W,4.157,y,.583,ht,.053);
    for(const [x,z] of [[1.96,.543],[13.05,.293]]){
      if(x!==13.05)for(const y of [.795,6.744])stack(W,x,.99,y,z,1);
      guard(W,x,.99,.815,z+.005);
    }
    volume(end,.006,end.len+.548,h-.017,.389);
    for(const [x,w] of [[3.965,1.05],[7.836,1.914],[11.463,1.032]]){
      for(const y of [.811,6.726])stack(end,x,w,y,.394,w>1.3?2:1);
      guard(end,x,w,.825,.397);
    }
    // The pale service leaf and grille are identified in the assigned
    // inventory. Their recess and threshold behind the hedge are estimates.
    const service=2.186;
    k.boxF(end,service-.61,.027,1.22,3.171,.361,.461,steel);
    k.boxF(end,service-.529,.085,1.058,2.438,.468,.531,trim);
    for(let i=0;i<5;i++)k.boxF(end,service-.532,2.612+.12*i,1.064,.044,.447,.598,bronze);
    for(const sign of [-1,1])k.boxF(end,service+sign*.603-.053,.025,.106,3.208,.393,.688,brick);
    k.boxF(end,service-.687,3.221,1.374,.085,.379,.675,brick);
    k.boxF(end,service-.57,.033,1.14,.053,.417,.773,sill);
    for(const [a,b] of [[.224,1.254],[3.106,11.812]])hedge(end,a,b,1.055,.77);
    hedge(W,.54,3.781,1.105,.693);
    hedge(court,2.33,14.12,1.448,.924);
    hedge(court,14.154,28.978,1.427,.706);
    hedge(court,29.013,44.29,1.458,.894);
    // Preserve the Charles approach either side of the paired doors.
    // Avoid hydrant 10 at (1392.08,601.81) and the access to St Mary.
    hedge(N,.43,18.775,1.014,.954);
    hedge(N,23.876,29.71,1.041,.982);
    for(const x of [18.65,23.99])for(const t of [2.158,4.044])seat(N,x,t);
    for(const [a,b] of [[.528,c-2.558],[c+2.558,S.len-.541]])hedge(S,a,b,1.394,1.011);
    for(const [x,w] of [[2.41,1.114],[5.356,1.114],[12.144,1.114],[15.09,1.114]])guard(S,x,w,.744,.524);
    for(let i=0;i<9;i++)if(i!==6)guard(N,2.48+i*3.14,.844,.775,.396);
    for(let i=0;i<3;i++){
      for(const [x,w,z] of [[1.335,.906,.471],[3.686,.906,.471],[6.193,.906,.471],[8.537,.906,.471],[14.15,1.83,.993]])
        guard(E,i*17.5+x,w,.737,z);
      capSeams(E,i*17.5+.047,i*17.5+17.443,.283,23.784);
    }
    // Upper Charles wall plate, metal seams and central doubled light.

    for(const [x,w,z] of [[.031,3.211,.487],[3.313,8.507,1.471],[11.891,3.157,.424]])
      capSeams(U,x,x+w,z,w>6?26.307:23.812);
    capSeams(S,.014,S.len-.024,.398,23.797);
    inscription(S,c,2.852,1.952);
    inscription(N,21.32,2.839,1.411);
    for(const dx of [4.94,10.194]){
      k.boxF(U,dx-.039,27.232,.219,1.868,.543,.783,steel);
      k.boxF(U,dx+.029,27.535,.089,1.694,.784,.867,trim);
    }
  }
};
export default model;
