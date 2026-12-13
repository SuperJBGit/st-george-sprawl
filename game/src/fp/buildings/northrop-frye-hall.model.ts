import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';
const model:BuildingModel={
  name:'Northrop Frye Hall', overlay:true,
  facades:[
  {
    "label": "Court west ribbon",
    "a": [
      1240.41,
      700.13
    ],
    "b": [
      1261.6,
      700.17
    ],
    "photos": 2
  },
  {
    "label": "Signed entrance",
    "a": [
      1261.6,
      697.09
    ],
    "b": [
      1268.21,
      697.11
    ],
    "photos": 2
  },
  {
    "label": "Court east ribbon",
    "a": [
      1268.21,
      699.97
    ],
    "b": [
      1277.46,
      699.98
    ],
    "photos": 4
  },
  {
    "label": "Street stack",
    "a": [
      1240.41,
      714.75
    ],
    "b": [
      1240.41,
      700.13
    ],
    "photos": 1
  },
  {
    "label": "Street core",
    "a": [
      1236.84,
      720.48
    ],
    "b": [
      1236.84,
      714.74
    ],
    "photos": 1
  },
  {
    "label": "South ribbons",
    "a": [
      1277.34,
      722.35
    ],
    "b": [
      1240.52,
      722.28
    ],
    "photos": 3
  },
  {
    "label": "West entry cheek",
    "a": [
      1261.6,
      700.17
    ],
    "b": [
      1261.6,
      697.09
    ],
    "photos": 1
  },
  {
    "label": "East entry cheek",
    "a": [
      1268.21,
      697.11
    ],
    "b": [
      1268.21,
      699.97
    ],
    "photos": 1
  },
  {
    "label": "Pratt end",
    "a": [
      1277.46,
      699.98
    ],
    "b": [
      1277.34,
      722.35
    ],
    "photos": 3
  }
],
  views:[
  {
    "cam": [
      1251.718,
      1.58,
      682.088
    ],
    "look": [
      1258.302,
      4.974,
      699.592
    ],
    "fov": 79.5,
    "label": "Daderot | signed court and seated bronze",
    "ref": "daderot-20130704-north.jpg",
    "imageSize": [
      1368,
      912
    ]
  },
  {
    "cam": [
      1221.037,
      1.58,
      740.513
    ],
    "look": [
      1245.115,
      9.321,
      718.143
    ],
    "fov": 54.952,
    "label": "Krawczyk | southwest core and ribbons",
    "ref": "ref3.jpeg",
    "imageSize": [
      900,
      652
    ]
  },
  {
    "cam": [
      1282.73,
      1.58,
      728.11
    ],
    "look": [
      1274.744,
      5.067,
      722.092
    ],
    "fov": 71,
    "label": "Foursquare | southeast corner and undercut",
    "ref": "ref0.jpeg",
    "imageSize": [
      960,
      720
    ]
  },
  {
    "cam": [
      1301.087,
      1.58,
      697.84
    ],
    "look": [
      1276.141,
      13.625,
      708.122
    ],
    "fov": 56.913,
    "label": "Foursquare | Pratt end, high crop",
    "ref": "ref1.jpeg",
    "imageSize": [
      720,
      960
    ]
  },
  {
    "cam": [
      1302.386,
      1.58,
      690.971
    ],
    "look": [
      1276.018,
      1.69,
      706.436
    ],
    "fov": 54.204,
    "label": "Foursquare | Pratt path, hydrant and portal",
    "ref": "ref2.jpeg",
    "imageSize": [
      720,
      960
    ]
  },
  {
    "cam": [
      1251.921,
      1.58,
      729.64
    ],
    "look": [
      1256.134,
      4.527,
      724.427
    ],
    "fov": 89.433,
    "label": "Hitchcock | south entry from the southwest",
    "ref": "https://commons.wikimedia.org/wiki/File:Northrop_Frye_Hall_(37512982982).jpg",
    "imageSize": [
      1196,
      794
    ]
  },
  {
    "cam": [
      1248.207,
      1.58,
      677.405
    ],
    "look": [
      1259.006,
      6.241,
      698.997
    ],
    "fov": 66.669,
    "label": "University LSM | entrance and west bank",
    "ref": "https://lsm.utoronto.ca/images/Photos/Website/BuildingPhoto/NF.JPG",
    "imageSize": [
      900,
      603
    ]
  }
],
  build(k){
    const stone='paint:#e4d6c1', grey='concrete:#aca69f', bronze='paint:#ad8959';
    const aggregate='concrete:#ab9e8d', lamp='paint:#ffefcc';
    const dark='paint:#41392f',glass='glass:#586f73', seam='paint:#bcb4a7';
    const [A,P,B,W,Q,S,L,R,E]=model.facades!.map(({a,b})=>k.edge(...a,...b));
    function panels(F:Frame,x:number,w:number,y:number,h:number,d:number){
      k.boxF(F,x,y,w,h,.048,d-.036,seam);
      const n=Math.max(1,Math.round(w/.86)),p=w/n;
      const courses=h>3?Math.max(2,Math.round(h/1.68)):h>1.5?2:1;
      for(let j=0;j<courses;j++)
      for(let i=0;i<n;i++)k.boxF(F,x+i*p+.004,y+j*h/courses+.004,p-.008,h/courses-.008,d-.035,d,
        [stone,'paint:#ddd0bd','paint:#e7dac8',stone,'paint:#e2d6c7'][(i+j+Math.round(y))%5]);
    }
    function head(F:Frame,d:number){
      k.boxF(F,.001,13.14,F.len-.002,.066,.12,d+.029,dark);
      k.boxF(F,.003,13.211,F.len-.006,.826,.08,d-.018,grey);
      k.boxF(F,.004,14.044,F.len-.008,.052,.09,d+.04,seam);
    }
    function flute(F:Frame,x:number,w:number,y:number,h:number,z:number){
      k.boxF(F,x,y,w,h,z,z+.027,dark);
      const n=Math.ceil(w/.082);
      for(let i=0;i<n;i++)k.boxF(F,x+i*w/n+.006,y+.002,w/n-.013,h-.004,z+.03,z+.108,bronze);
    }
    function ribbon(F:Frame,x:number,w:number,y:number,h:number,n:number,d:number){
      const p=w/n;
      k.boxF(F,x,y,w,h,d-.318,d-.271,y<3?'paint:#354247':glass);
      for(let i=0;i<n;i++){
        const a=x+i*p;
        k.boxF(F,a+p*.5-.035,y+.006,.07,h-.012,d-.267,d-.141,dark);
        for(const side of [0,1])k.boxF(F,a+side*(p-.041),y+.005,.041,h-.01,d-.266,d-.145,dark);
        if(i>0)flute(F,a-.223,.446,y+.008,h-.016,d-.26);
      }
      k.boxF(F,x,y,w,.052,d-.268,d+.048,bronze);
      k.boxF(F,x+.005,y+h-.052,w-.01,.052,d-.269,d+.01,dark);
    }
    function bank(F:Frame,x:number,w:number,n:number,d:number,base:number){
      const top=13.136;
      panels(F,0,x,base,top-base,d);
      panels(F,x+w,F.len-x-w,base+.001,top-base-.002,d);
      let sill=base;
      const flank=F===S||F===E||F===W;
      const height=flank?1.54:1.84;
      for(const y of (flank?[4.96,8.21,11.43]:[4.22,7.72,11.22])){
        panels(F,x,w,sill,y-sill,d);
        if(F===E){
          // Seven thin lights between continuous stone jambs, no bronze flutes here.
          k.boxF(F,x,y,w,height,d-.258,d-.221,'glass:#344245');
          for(let i=0;i<=7;i++)k.boxF(F,x+i*(w-.046)/7,y+.006,.046,height-.012,d-.219,d-.112,dark);
          k.boxF(F,x+.002,y+.002,w-.004,.04,d-.22,d+.036,bronze);
          k.boxF(F,x+.004,y+height-.041,w-.008,.037,d-.217,d+.006,dark);
        }else ribbon(F,x,w,y,height,n,d);
        sill=y+height;
      }
      panels(F,x,w,sill,top-sill,d);
      head(F,d);
    }
    for(const F of [A,B]){
      k.boxF(F,.006,.01,F.len-.012,.901,.052,.448,grey);
      k.boxF(F,.007,.916,F.len-.014,.062,.08,.53,dark);
      bank(F,F===A?.63:.54,F.len-(F===A?1.51:1.25),F===A?6:3,.658,.99);
    }
    // Portal over three glazed pairs, lifted clear of the baked wall.
    panels(P,-.45,P.len+.9,2.945,10.18,1.32);
    head(P,1.32);
    for(const F of [L,R]){
      const west=F===L;
      panels(F,west?-.57:-1.31,F.len+1.89,2.948,10.181,.46);
      k.boxF(F,west?-.55:-1.29,13.16,F.len+1.85,.91,.052,.434,grey);
      k.boxF(F,west?-.55:-.73,.016,F.len+1.28,2.917,.063,.39,grey);
    }
    k.boxF(P,-.445,2.871,P.len+.89,.069,-.32,1.31,grey);
    k.boxF(P,-.44,.015,P.len+.88,.061,.072,1.58,grey);
    k.boxF(P,.66,.077,5.29,2.784,.133,.181,'paint:#35424b');
    for(let i=0;i<=6;i++)k.boxF(P,.66+i*.87,.081,.066,2.78,.19,.298,dark);
    for(const x of [2.01,3.17,3.42,4.58])k.boxF(P,x,.89,.045,.61,.302,.403,bronze);
    for(const x of [-.423,5.954]){
      k.boxF(P,x,.079,1.073,2.786,.184,1.19,dark);
      flute(P,x+.008,1.056,.081,2.78,1.195);
    }
    for(const x of [1.25,3.22,5.19])k.boxF(P,x,2.843,.16,.027,.725,.89,'paint:#efddba');
    k.boxF(P,.67,.02,5.25,.067,1.56,1.593,'paint:#e3bf39');
    k.boxF(P,.735,.079,5.14,.106,.186,.302,dark);
    for(const t of [1.56,4.18])k.boxF(P,t,1.21,.866,.04,.299,.35,dark);
    // Flutes run into the doorway, not just across the face.
    for(const t of [.65,5.948])for(let j=0;j<11;j++)
      k.boxF(P,t-.013,.083,.025,2.774,.226+.087*j,.301+.087*j,bronze);
    for(const F of [L,R]){
      const west=F===L;
      k.boxF(F,west?F.len-.68:-1.17,.08,1.85,2.772,.392,.41,'glass:#344243');
      for(let j=0;j<11;j++) k.boxF(F,(west?F.len+.235:-1.16)+j*.083,.085,.072,2.76,.414,.452,bronze);
    }
    const alphabet:Record<string,string>={
      N:'1000111001101011001110001',O:'0111010001100011000101110',R:'1111010001111101010010010',
      T:'1111100100001000010000100',H:'1000110001111111000110001',P:'1111010001111101000010000',
      F:'1111110000111101000010000',Y:'1000101010001000010000100',E:'1111110000111101000011111',
      A:'0111010001111111000110001',L:'1000010000100001000011111'
    };
    [...'NORTHROP FRYE HALL'].forEach((ch,i)=>[...(alphabet[ch]??'')].forEach((bit,j)=>{
      if(bit==='1')k.boxF(P,4.71-i*.16-(j%5)*.026,3.53-Math.floor(j/5)*.033,.025,.032,1.322,1.352,dark);
    }));
    // The street camera does not establish the bottom windows behind the hedge.
    k.boxF(W,.008,.018,W.len-.016,3.016,.102,.31,grey);
    bank(W,3.38,5.84,2,.697,3.04);
    // Low opening north of the projecting west core in v1.
    k.boxF(W,6.7,.046,1.56,2.22,.317,.36,dark);
    for(const t of [6.7,8.16]) k.boxF(W,t,.052,.097,2.196,.366,.58,aggregate);
    k.boxF(W,6.695,2.27,1.57,.109,.332,.595,aggregate);
    k.boxF(W,7.3,2.44,.226,.162,.336,.47,dark);
    k.boxF(W,7.325,2.455,.176,.108,.47,.51,lamp);
    panels(Q,0,Q.len,2.78,10.35,.56);
    k.boxF(Q,.01,.032,Q.len-.02,2.734,.08,.318,grey);
    head(Q,.56);
    for(const F of [k.edge(1240.52,720.48,1236.84,720.48),k.edge(1236.84,714.74,1240.41,714.75)]){
      panels(F,-.43,F.len+.87,2.781,10.345,.53);
      k.boxF(F,-.24,.017,F.len+.5,2.744,.11,.298,grey);
      k.boxF(F,-.43,13.13,F.len+.87,.921,.066,.51,grey);
    }
    // Mitre backing at the two projecting corners. Preserve the core's blank face.
    for(const x of [-.32,Q.len-.12]){
      k.boxF(Q,x,.009,.448,2.764,-.19,.32,grey);
      k.boxF(Q,x,2.776,.448,10.357,-.15,.535,stone);
    }
    const door=k.edge(1240.52,722.28,1240.52,720.48);
    k.boxF(door,0,.019,1.81,2.73,.102,.29,grey);
    k.boxF(door,-.29,.013,2.12,2.735,.293,.349,aggregate);
    panels(door,-.55,2.38,2.76,10.366,.64);
    head(door,.64);
    // v1, v2, v5. The aggregate is split around the door, with an unbroken soffit.
    const end=S.len,lo=.25,step=(end-1.64)/12;
    const near=lo+3*step+.37,far=near+2.64;
    bank(S,.825,end-1.72,12,1.356,3.054);
    for(const [start,stop,count] of [[lo,near,3],[far,end-1.39,8]]){
      k.boxF(S,start,.006,stop-start,1.447,.056,.376,aggregate);
      k.boxF(S,start+.004,1.46,stop-start-.008,.053,.071,.397,dark);
      ribbon(S,start+.008,stop-start-.016,1.519,1.444,count,.585);
    }
    for(const x of [lo-.196,near-.34,far+.011,end-1.58])flute(S,x, .325,1.522,1.435,.356);
    k.boxF(S,near+.003,.068,far-near-.006,2.897,.051,.122,'paint:#293638');
    for(const x of [near+.003,(near+far)*.5-.051,far-.078])
      k.boxF(S,x,.074,.075,2.88,.129,.283,dark);
    for(const x of [near-.002,far-.041])
      k.boxF(S,x,.012,.043,2.946,.111,.382,dark);
    for(const t of [near+1.22,near+1.42]) k.boxF(S,t,.88,.023,.68,.288,.345,bronze);
    k.boxF(S,near+.047,2.848,far-near-.094,.105,.148,.261,dark);
    k.boxF(S,near+.043,.072,far-near-.086,.086,.142,.268,dark);
    k.boxF(S,near,.012,far-near,.054,.05,.418,grey);
    k.boxF(S,.004,2.971,end-.008,.08,.034,1.353,aggregate);
    for(let i=0;i<12;i++){
      const t=lo+step*i;
      k.boxF(S,t,2.961,.013,.008,.446,1.34,seam);
      k.boxF(S,t+step*.5,2.952,.142,.018,.818,.96,dark);
      k.boxF(S,t+step*.5+.019,2.949,.104,.002,.836,.937,lamp);
    }
    for(const x of [near-3.1,far+3.05,end-4.55])k.boxF(S,x,1.12,.123,.146,.378,.402,dark);
    k.boxF(S,end-1.386,.012,1.472,2.955,.071,.342,aggregate);

    // v2 turns to the right onto E. v3 and v4 show the short northern bank,
    // the projecting north entry beyond and hydrant 18 in the foreground.
    bank(E,7.91,6.64,2,.796,3.03);
    k.boxF(E,.005,.01,7.59,2.908,.072,.384,aggregate);
    k.boxF(E,14.84,.013,E.len-14.49,2.904,.057,.367,aggregate);
    k.boxF(E,7.6,.014,7.24,2.913,.039,.097,'paint:#393634');
    for(const x of [7.58,14.8]) k.boxF(E,x,.012,.045,2.907,.06,.38,grey);
    k.boxF(E,.002,2.937,E.len-.004,.091,.041,.787,grey);
    k.boxF(E,14.12,3.122,.23,.18,.797,.855,lamp);
    k.boxF(E,E.len-.23,1.492,.552,1.43,.371,.407,dark);
    for(let i=0;i<7;i++)k.boxF(E,E.len-.222+i*.076,1.499,.061,1.419,.408,.452,bronze);
    // Close the corner from below the overhang through the coping.
    function wrap(F:Frame,x:number,w:number,d:number,base:number){
      k.boxF(F,x,base,w,13.132-base,-.056,d,stone);
      k.boxF(F,x+.002,13.141,w-.004,.062,-.061,d+.021,dark);
      k.boxF(F,x+.004,13.21,w-.008,.825,-.049,d-.017,grey);
      k.boxF(F,x+.003,14.04,w-.006,.054,-.053,d+.034,seam);
    }
    wrap(S,-.786,.794,1.353,2.978);
    wrap(S,end-.012,.652,1.35,2.982);
    wrap(E,-.653,.661,.788,.014);
    wrap(A,-.691,.697,.648,.013);
    k.boxF(S,-.354,.009,.617,1.445,-.027,.369,aggregate);
    k.boxF(S,-.337,1.47,.399,1.488,-.026,.354,dark);
    for(let j=0;j<5;j++)k.boxF(S,-.325+j*.076,1.478,.061,1.47,.362,.41,bronze);
    k.boxF(W,-.543,.011,.551,3.021,-.036,.323,aggregate);
    // West core and return fillers follow the City recess, including the cap.
    for(const x of [-.527,Q.len-.038])wrap(Q,x,.557,.551,2.787);
    k.boxF(door,-1.344,.018,1.32,2.735,.009,.282,aggregate);
    k.boxF(door,-1.348,2.757,1.149,.221,-.045,.625,stone);
    k.boxF(door,1.23,2.774,.59,10.348,.08,.636,stone);

    // Planting is confined to short photographed edges. No new street fixtures.
    const leaf='paint:#435832',tip='paint:#596939',red='paint:#703f4a';
    function closed(F:Frame,x:number,y:number,w:number,h:number,a:number,b:number,m:string){
      const c=k.at(F,x+w*.5,0,(a+b)*.5);
      k.box({cx:c.x,cz:c.z,w,d:b-a,rot:Math.atan2(F.u.z,F.u.x)},y,y+h,m,m);
    }
    function shrubs(F:Frame,t:number,w:number,h:number,depth:number,n:number){
      for(let i=0;i<n;i++){
        const y=h*(.83+.041*((i*13)%5)),x=t+w*i/n;
        closed(F,x,.05,w/n-.004,y,depth,depth+.56+.032*(i%3),leaf);
        closed(F,x+.032,y+.049,w/n-.057,.105,depth+.023,depth+.545,tip);
      }
    }
    shrubs(A,14.28,5.48,.59,.67,7);
    shrubs(A,5.22,5.77,.72,1.05,7);
    shrubs(B,1.2,4.4,.57,.71,6);
    k.boxF(A,14.2,.008,5.67,.112,1.388,1.5,grey);
    k.boxF(A,19.78,.009,.108,.109,.53,1.384,grey);
    k.ngon(1259.52,698.61,.067,.02,1.6,'paint:#493532',6);
    for(const [x,z,y,radius] of [[1259.4,698.54,1.26,.71],[1258.87,698.67,1.61,.46],[1259.48,698.62,1.93,.43],[1260,698.55,1.48,.51]])
      {
        k.ngon(x,z,radius*.77,y-.45,y-.065,red,7);
        k.dome(x,z,radius,y-.07,.45,red,7,3);
      }
    // Freestanding panel beside the entrance, outside the ring stand.
    for(const t of [1.13,1.86])closed(B,t,.012,.036,1.69,1.482,1.526,grey);
    closed(B,1.181,.55,.67,1.09,1.465,1.543,stone);
    for(const y of [1.12,1.46])closed(B,1.205,y,.62,.023,1.546,1.568,grey);
    // A short run of rail visible between the hydrant and the Pratt walk.
    // Leave the north end, path and rack clear. The hidden run is not extrapolated.
    const fence=k.edge(1283.75,698.25,1283.75,710.1);
    for(let j=0;j<7;j++){
      const x=j*1.975;
      closed(fence,x,.018,.089,1.219,-.052,.051,dark);
      closed(fence,x-.011,1.241,.112,.062,-.06,.061,dark);
      if(j<6)for(let i=1;i<12;i++) closed(fence,x+i*.164,.055,.027,1.152,-.011,.012,dark);
    }
    for(const y of [.18,1.064])closed(fence,.018,y,11.896,.037,-.026,.028,dark);
    shrubs(fence,.25,8.94,.916,-.846,10);
    shrubs(E,20.21,1.91,.56,.56,3);
    // Static bronze on the existing bench 37. Keep one seat. If the shared
    // seat is re-oriented at integration, change this heading in tandem.
    const seat={cx:1251.03,cz:687.28,rot:2.7-Math.PI/2,w:1.7,d:.45};
    const coat='paint:#625347',wear='paint:#c59467',patina='paint:#94765c',pages='paint:#927f69';
    type Pt=[number,number,number];
    const local=([x,y,z]:Pt)=>k.rp(seat,x,z,y);
    function oval(a:Pt,b:Pt,u:number,v:number,m:string,n=8){
      const A=local(a),B=local(b),axis=B.clone().sub(A).normalize();
      const side=axis.clone().cross(Math.abs(axis.y)>.88?k.rp(seat,0,1,0).sub(k.rp(seat,0,0,0)):k.at(P,0,1).sub(P.o)).normalize();
      const front=axis.clone().cross(side).normalize();
      const point=(i:number,t:number,scale:number)=>{
        const rad=2*Math.PI*i/n;
        return A.clone().lerp(B,t).addScaledVector(side,u*scale*Math.cos(rad)).addScaledVector(front,v*scale*Math.sin(rad));
      };
      const bands=[[0,.18],[.16,.86],[.45,1],[.8,.94],[1,.22]];
      for(let j=0;j<bands.length-1;j++)for(let i=0;i<n;i++){
        const [a0,r0]=bands[j],[a1,r1]=bands[j+1],p=point(i,a0,r0);
        k.quad(p,point(i+1,a0,r0),point(i+1,a1,r1),point(i,a1,r1),m,
          point(i+.5,.5,1).sub(A.clone().lerp(B,.5)));
      }
      for(const t of [0,1])k.face(Array.from({length:n},(_,i)=>point(i,t,t?.22:.18)),m,axis.clone().multiplyScalar(t?1:-1));
    }
    function book(x:number,y:number,z:number,w:number,h:number,d:number,rot:number,m:string){
      const c=local([x,y,z]);k.box({cx:c.x,cz:c.z,w,d,rot:seat.rot+rot},y,y+h,m,m);
    }
    oval([0,.5,.075],[0,1.09,-.044],.222,.165,coat,10);
    oval([0,.91,.025],[0,1.18,.007],.078,.087,patina);
    oval([0,1.089,.025],[0,1.344,.031],.115,.103,patina,10);
    oval([0,1.157,-.022],[0,1.367,-.008],.122,.111,coat,10);
    oval([0,1.182,.118],[0,1.224,.125],.021,.035,wear,6);
    for(const x of [-.047,.047]){
      book(x,1.223,.122,.081,.033,.012,0,dark);
      book(x,1.229,.129,.069,.022,.006,0,patina);
    }
    for(const t of [-1,1]){
      oval([t*.092,1.24,.11],[t*.107,1.24,-.019],.005,.005,dark,5);
      oval([t*.092,1.18,-.008],[t*.09,1.233,-.011],.018,.021,wear,6);
      oval([t*.089,1.223,-.046],[t*.077,1.324,-.021],.038,.043,patina,7);
      oval([t*.1,1.055,.048],[t*.015,.894,.178],.029,.017,patina,6);
      oval([t*.155,.79,.344],[t*.113,.831,.38],.021,.018,wear,6);
    }
    book(0,1.238,.132,.018,.006,.004,0,dark);
    oval([-.092,.558,-.021],[-.088,.575,.44],.103,.099,coat);
    oval([-.085,.59,.409],[-.078,.079,.386],.076,.081,coat);
    oval([-.078,.078,.329],[-.078,.055,.606],.064,.059,wear);
    oval([.087,.57,-.018],[-.018,.706,.424],.105,.1,coat);
    oval([-.018,.713,.417],[-.188,.321,.583],.076,.082,coat);
    oval([-.174,.335,.541],[-.226,.263,.779],.061,.057,wear);
    for(const t of [-1,1]){
      oval([t*.167,1.041,-.025],[t*.244,.753,.059],.088,.087,coat);
      oval([t*.244,.78,.047],[t*.16,.773,.335],.069,.066,coat);
      oval([t*.168,.77,.285],[t*.127,.792,.417],.05,.039,wear);
      const x=t*.081;
      book(x,.76,.36,.159,.024,.231,t*.04,coat);
      book(x,.786,.36,.156,.023,.227,t*.04,pages);
      book(t*.137,.81,.36,.044,.01,.217,t*.04,patina);
      for(let j=0;j<3;j++)book(t*(.025+j*.032),.807+.005*j,.36,.031,.011,.224,t*.015,pages);
    }
    for(let i=0;i<4;i++){
      const a=.485+.057*i;
      book(.427,a,.039,.325,.048,.246,i%2?.06:-.09,i%2?coat:patina);
      book(.427,a+.011,.038,.316,.026,.252,i%2?.06:-.09,pages);
    }
  }
};
export default model;
