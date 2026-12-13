import type {BuildingModel} from '../kit/models'
import type {Frame, V2} from '../kit/kit'

// 229 College, world 184. Preserve the separate City rear and stair shells 2947/2948.
const brick='brick:#a97562,#c9aa90', pale='ashlar:#d7cbb8', grey='ashlar:#a79d91', light='paint:#e6ddce'
const sash='paint:#c2b8a7', iron='paint:#29282a', glass='glass:#657077', dark='glass:#38413e'
const model:BuildingModel={name:'Oddfellows Building',overlay:true,
 facades:[
 {label:'College three bays',a:[581.17,1457.85],b:[602.48,1457.81],photos:6},
 {label:'Paired column porch',a:[588.39,1457.84],b:[595.29,1457.82],photos:5},
 {label:'East front block',a:[602.48,1457.81],b:[602.53,1471.23],photos:2}],
 views:[
  {
    "label": "College September",
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=wylcbeTywzuUvbAfTJ5Azg&heading=160&pitch=17&fov=70",
    "cam": [
      593.5,
      2.15,
      1425
    ],
    "look": [
      592,
      10,
      1457
    ],
    "fov": 91,
    "imageSize": [
      1280,
      720
    ]
  },
  {
    "label": "West bed August",
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=3XcsmTUjFg6omkbIdGpVLQ&heading=215&pitch=10&fov=90",
    "cam": [
      592,
      2.53,
      1449.65
    ],
    "look": [
      584.3,
      3.58,
      1456
    ],
    "fov": 99,
    "imageSize": [
      1280,
      720
    ]
  },
  {
    "label": "April leaf-off",
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=f6Ft5DcnDkGuIpD2P7ap9w&heading=226&pitch=9&fov=100",
    "cam": [
      592.5,
      2.51,
      1446.7
    ],
    "look": [
      576,
      5,
      1455
    ],
    "fov": 107,
    "imageSize": [
      1280,
      720
    ]
  },
  {
    "label": "Winter Gage",
    "ref": "https://upload.wikimedia.org/wikipedia/commons/1/13/Gage_Building.JPG",
    "cam": [
      637.757,
      1.68,
      1430.279
    ],
    "look": [
      627.333,
      5.097,
      1447.002
    ],
    "fov": 41.531,
    "imageSize": [
      808,
      860
    ]
  },
  {
    "label": "Pahwa west approach",
    "ref": "https://vikpahwa.com/wp-content/uploads/2021/04/20211222_2021_09743.jpg",
    "cam": [
      530.353,
      1.6,
      1425.46
    ],
    "look": [
      549.876,
      8.24,
      1448.239
    ],
    "fov": 59.81,
    "imageSize": [
      1529,
      1000
    ]
  },
  {
    "label": "Ross north limit",
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=XRxnk7p1D9zt63ROP9_8fA&heading=254&pitch=7&fov=79",
    "cam": [
      639.6,
      2.41,
      1487.3
    ],
    "look": [
      625,
      4.2,
      1488
    ],
    "fov": 84,
    "imageSize": [
      1280,
      720
    ]
  },
  {
    "label": "Ross south limit",
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=4cBFh_aNZsfi7rK9QGYCBg&heading=255&pitch=8&fov=90",
    "cam": [
      638.8,
      2.45,
      1505.8
    ],
    "look": [
      625,
      4.5,
      1505.6
    ],
    "fov": 94,
    "imageSize": [
      1280,
      720
    ]
  },
  {
    "label": "Portico August",
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=3XcsmTUjFg6omkbIdGpVLQ&heading=137&pitch=12&fov=90",
    "cam": [
      590.74,
      2.52,
      1447.7
    ],
    "look": [
      594.32,
      3.87,
      1456
    ],
    "fov": 103,
    "imageSize": [
      1280,
      720
    ]
  },
  {
    "label": "City winter",
    "ref": "https://www.toronto.ca/legdocs/mmis/2018/te/bgrd/backgroundfile-113309.pdf#page=37",
    "cam": [
      615.8,
      1.8,
      1437.2
    ],
    "look": [
      596.6,
      11.6,
      1457
    ],
    "fov": 57,
    "imageSize": [
      712,
      747
    ]
  }
],
 build(k){
 const n=k.edge(581,1457.32,602.8,1457.32),e=k.edge(602.8,1457.32,602.8,1471.38),west=k.edge(581,1457.32,581,1471.38,[-1,0])
 function relief(f:Frame,P:V2[],a:number,b:number,m:string){
   k.face(P.map(p=>k.at(f,...p,b)),m,f.n)
   P.forEach((p,i)=>{const q=P[(i+1)%P.length];k.quad(k.at(f,...p,a),k.at(f,...p,b),k.at(f,...q,b),k.at(f,...q,a),m)})
 }
 function dot(f:Frame,x:number,y:number,r:number,z:number,m:string,count=12){
   relief(f,Array.from({length:count},(_,i):V2=>[x+r*Math.cos(i*6.283185/count),y+r*Math.sin(i*6.283185/count)]),z,z+.049,m)
 }
 function lintel(f:Frame,x:number,y:number,w:number,side=false){
   for(const i of [-1,0,1]){
    const a=x+i*w*.35,b=x+i*w*.51
    relief(f,[[a-w*.165,y],[a+w*.165,y],[b+w*.245,y+.49],[b-w*.245,y+.49]],.004,.167+i*.006,side&&i!==0?grey:pale)
   }
 }
 function opening(f:Frame,x:number,y:number,w:number,h:number,transom=false){
   k.window(f,x-w/2,y,w,h,{glass:y<2?'glass:#66706e':glass,surround:y<2?grey:brick,proj:.185,sw:.104,recess:.18,frame:sash,panes:[1,1],sill:grey})
   if(transom){
    k.boxF(f,x-w/2-.09,y+h-.79,w+.18,.135,.059,.206,grey)
    k.boxF(f,x-.037,y+h-.65,.074,.64,.055,.108,sash)
   }
 }
 // Back the full cornice and wrap only the observed front block.
 k.box({cx:591.9,cz:1464.35,w:21.61,d:13.95},19.805,24.94,brick,'paint:#675f58')
 for(const f of [n,e,west]){
   const L=f.len
   k.boxF(f,0,.002,L,2.13,-.635,.008,grey)
   k.boxF(f,0,2.133,L,19.99,-.6,0,brick)
   k.boxF(f,0,2.17,L,.36,-.02,.132,pale)
   k.boxF(f,0,22.14,L,1.21,-.55,.031,pale)
   for(const [y,h,d] of [[23.36,.16,.255],[23.53,.42,.17],[23.96,.16,.421],[24.34,.14,.63],[24.49,.1,.72]]){
     k.boxF(f,f===n?-d:0,y,L+(f===n?2*d:0),h,-.48,d,pale)
   }
   if(f===west)continue
   for(let t=.26;t<L-.12;t+=.57){
    k.boxF(f,t-.12,24.124,.24,.212,.014,.559,grey)
    dot(f,t,23.75,.083,.171,light,8)
   }
   if(f===n)for(const x of [.33,7.33,14.47,21.47]){
    for(let j=0;j<44;j++){
     const w=j%2?.64:.992
     k.boxF(f,x-w/2,2.55+j*.444,w,.403,.006,.212,pale)
    }
   }
 }
 for(let j=0;j<44;j++)k.boxF(e,0,2.55+j*.444,j%2?.59:.9,.403,.003,.159,pale)
 // Pairs on the exposed east wall and a third attic light above Gage.
 for(const x of [3.59,7.79,11.73]){
   if(x<10){
    for(const y of [3.02,7.34,11.51,15.71,19.93]){
      opening(e,x,y,1.31,2.19)
      if(y<19)lintel(e,x,y+2.3,1.31,true)
    }
    opening(e,x,.38,1.1,1.38)
   }
   opening(e,x,22.36,1.32,.72)
 }
 for(const c of [3.82,10.9,17.98]){
   for(const j of [-1,0,1]){
    const x=c+j*1.71,w=j?1.04:1.385
    for(const y of [3,7.27,11.47,15.66,19.88]){
     if(c===10.9&&y===3)continue
     const h=y===3?2.85:y>19?2.22:2.43
     opening(n,x,y,w,h,y===3)
     if(y===3||y===15.66)lintel(n,x,y+h+.109,w)
     if(y===7.27||y===11.47)k.boxF(n,x-w/2-.13,y+h+.11,w+.26,.438,.017,.178,pale)
     if(y>19)opening(n,x,22.33,w,.74)
    }
    const y=19.078
    k.boxF(n,x-.099,y-.37,.198,.74,.009,.1,pale)
    k.boxF(n,x-.375,y-.092,.75,.184,.011,.121,pale)
    dot(n,x,y,.252,.127,light,4)
    for(const h of [10.664,14.867]){
      if(c===10.9)dot(n,x,h,j?.137:.278,.015,pale)
      else dot(n,x,h,.211,.015,pale,4)
    }
   }
   for(const h of [2.77,7.05,11.25,15.44,19.66])if(c!==10.9||h>3)k.boxF(n,c-2.64,h,5.28,.071,.008,.245,grey)
   if(c!==10.9){opening(n,c,.329,1.54,1.43);lintel(n,c,1.872,1.54)}
 }
 k.boxF(n,7.77,24.599,6.26,.62,-.48,.12,brick)
 const arc:V2[]=Array.from({length:19},(_,i)=>[10.9+2.19*Math.cos(i*Math.PI/18),25.22+1.12*Math.sin(i*Math.PI/18)])
 relief(n,arc,-.39,.154,brick)
 for(const t of [10.42,10.9,11.38]){dot(n,t,25.36,.331,.157,grey);dot(n,t,25.36,.228,.211,brick)}
 // Five-sided stair backing, closed soffit and paired round porch supports.
 const B=(x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(n,x-w/2,y,w,h,a,b,m)
 B(10.9,.01,3.7,1.79,0,1.09,grey)
 for(let j=0;j<10;j++)B(10.9,.004,3.68,1.796-.177*j,1.09+j*.233,1.323+j*.233,grey)
 B(10.9,1.81,3.9,3.99,.012,.152,pale)
 k.window(n,9.65,1.83,2.5,3.32,{z:.16,glass:dark,frame:iron,panes:[2,2],surround:grey,sw:.17,proj:.214})
 B(10.9,4.44,2.55,.15,.239,.398,grey)
 B(10.9,5.83,6.64,.52,-.05,3.209,pale)
 B(10.9,6.375,6.94,.16,-.013,3.51,grey)
 B(10.9,6.555,7.09,.128,-.019,3.66,pale)
 for(let j=0;j<16;j++)B(7.84+j*.409,6.2,.18,.17,3.212,3.467,grey)
 for(let j=0;j<45;j++)B(7.66+j*.148,6.075,.064,.111,3.216,3.299,grey)
 for(const s of [-1,1]){
   const x=10.9+s*2.564
   B(x,.002,1.435,2.182,-.015,3.101,grey)
   B(x,2.19,1.51,.16,-.026,3.16,pale)
   B(x,2.36,1.392,3.46,.006,.329,pale)
   B(x,s>0?.56:1.11,s>0?1.01:.728,s>0?1.27:.398,3.104,3.147,s>0?'paint:#213863':iron)
   if(s<0)for(const t of [-.231,0,.231]){dot(n,x+t,1.979,.145,3.106,pale);dot(n,x+t,1.979,.095,3.163,grey)}
   for(const dx of [-.344,.344])for(const [rad,y,y1] of [[.325,2.357,2.48],[.28,2.481,2.556],[.232,2.557,5.58],[.29,5.581,5.697],[.336,5.698,5.829]])k.ngon(581+x+dx,1454.89,rad,y,y1,'paint:#d5caba',14,light)
   const rail=k.edge(591.9+s*1.73,1456.24,591.9+s*1.73,1453.96)
   relief(rail,[[0,2.692],[2.27,1.046],[2.27,.984],[0,2.63]],-.034,.034,iron)
   for(const t of [.12,1.15,2.19])k.boxF(rail,t,1.815-.72*t,.042,.81,-.019,.019,iron)
 }
 // Small raised IOOF letters and incised plaque rules.
 B(11.56,5.882,.039,.173,3.21,3.237,iron)
 for(const x of [10.67,11.089]){dot(n,x,5.967,.096,3.211,iron);dot(n,x,5.967,.072,3.262,pale)}
 for(const x of [11.35,10.91,10.5,10.06])dot(n,x,5.9,.017,3.213,iron,6)
 B(10.32,5.88,.029,.18,3.21,3.25,iron)
 for(const y of [5.966,6.04])B(10.25,y,.109,.021,3.214,3.25,iron)
 for(const x of [8.336,13.464])for(const y of [1.225,1.34])B(x,y,.532,.022,3.156,3.181,pale)
 B(10.9,3.025,2.51,.081,.268,.3,iron)
 for(const x of [10.82,10.98])B(x,2.68,.041,.402,.267,.304,grey)
 for(const x of [591.68,592.12]){k.ngon(x,1455.86,.023,5.247,5.817,iron);k.dome(x,1455.86,.14,5.16,.117,'paint:#ffe6b5',10,3)}
 // OF-SU and April. Keep clear of path 2041 and existing rack rings.
 const bark='paint:#655047',leaf='paint:#476137',bush='paint:#385038'
 B(3.09,.012,5.95,.113,.31,3.841,'ashlar:#a37e70')
 B(6.581,.016,1.007,.113,.322,3.835,'ashlar:#99948b')
 B(3.56,.004,7.012,.16,3.843,3.988,grey)
 B(.075,.008,.13,.15,.18,3.826,grey)
 k.ngon(583.91,1455.1,.174,.126,4.73,bark,9,bark)
 for(const [x,z,r,y,h] of [[584,1455,1.713,2.53,5.98],[583.51,1455.23,1.24,2.21,4.38],[584.7,1455.2,1.19,2.31,4.8]]){
    k.dome(x,z,r,y+h*.31,h*.69,leaf,10,5)
    for(let i=0;i<7;i++){
      const a=i*6.283/7
      k.dome(x+.61*r*Math.sin(a),z+.61*r*Math.cos(a),r*.66,y+.17*(i%3),h*(.57+.06*(i%3)),i%2?leaf:bush,7,3)
    }
   }
 for(const x of [587.35,583.38])k.dome(x,1456.31,.651,.13,.99,bush,8,4)
 for(const x of [581.55,582.91])k.ngon(x,1454.02,.046,.123,1.88,iron,6,iron)
 // Barrel canopy and patio rail on the east. No guessed excavation or added public fixtures.
 const a=k.edge(598.95,1457.29,598.95,1454.81)
 for(let j=0;j<12;j++){
   const v=(i:number,t:number)=>k.at(a,t,2.601+1.031*Math.sin(i*Math.PI/12),1.39*Math.cos(i*Math.PI/12))
   k.quad(v(j,0),v(j,2.48),v(j+1,2.48),v(j+1,0),iron)
   k.face([v(j,2.48),v(j+1,2.48),k.at(a,2.48,2.568,0)],'paint:#303039')
 }
 for(const x of [597.56,600.34])for(const z of [1454.81,1456.84])k.ngon(x,z,.039,.017,2.61,iron,6)
 for(const x of [596.91,600.97])for(const z of [1455.6,1456.4])k.dome(x,z,.57,.038,1.852,bush,7,4)
 // Compact patio seating within the rails, away from the canopy centre.
 for(const t of [15.71,19.96]){
   B(t,.728,.716,.091,1.52,3.42,'paint:#54565b')
   for(const side of [-1,1]){
     B(t+side*.594,.416,.298,.082,1.55,3.39,'paint:#54565b')
     for(const z of [1.78,3.11]){
       B(t+side*.241,.017,.066,.699,z,z+.063,iron)
       B(t+side*.556,.012,.061,.397,z,z+.06,iron)
     }
   }
 }
 for(const t of [14.73,20.9]){
   for(let j=0;j<4;j++)B(t,.018,.058,1.06,.44+j*1.097,.5+j*1.097,iron)
   for(const y of [.418,1.021])B(t,y,.073,.054,.425,3.81,iron)
 }
 }
}
export default model
