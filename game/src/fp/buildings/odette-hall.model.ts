import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';
const model: BuildingModel={
  name:'Odette Hall',overlay:true,
  facades:[{"label":"Timber entrance","a":[1512.65,799.78],"b":[1507.62,798.3],"photos":1},{"label":"Central dormers","a":[1523.23,799.61],"b":[1513.48,796.95],"photos":1},{"label":"Eastern oriel","a":[1528.01,803.65],"b":[1522.54,802.22],"photos":1},{"label":"East court range","a":[1539.09,803.37],"b":[1530.41,801.07],"photos":1},{"label":"Eastern gable","a":[1542.47,791.83],"b":[1539.09,803.37],"photos":1},{"label":"North lawn","a":[1516.6,784.26],"b":[1542.47,791.83],"photos":4}],
  views:[
  {"label":"University forecourt","cam":[1507,1.65,818],"look":[1518,8.6,800],"fov":63,"imageSize":[540,298],"ref":"https://www.utoronto.ca/sites/default/files/2024-10/odette-hall.png"},
  {"label":"City south","cam":[1499,1.7,825.8],"look":[1510,9.24,799],"fov":65,"imageSize":[786,523],"ref":"https://www.toronto.ca/legdocs/mmis/2022/ph/bgrd/backgroundfile-198955.pdf#page=40"},
  {"label":"City east","cam":[1553,1.7,823],"look":[1534,10.6,802],"fov":81,"imageSize":[779,481],"ref":"https://www.toronto.ca/legdocs/mmis/2022/ph/bgrd/backgroundfile-198955.pdf#page=40"},
  {"label":"June north lawn","cam":[1541,1.7,759],"look":[1522.1,4.11,786],"fov":99,"imageSize":[900,600],"ref":"https://www.google.com/maps/@43.6665627,-79.3886395,3a,85y,218.58h,96t/data=!3m7!1e1!3m5!1sCIHM0ogKEICAgICq3bSLugE!2e10!6shttps:%2F%2Flh3.googleusercontent.com%2Fgpms-cs-s%2FAM4Q-U_V6JeYXCMxMrcqw_ju780ibPY5LOA7PghPRGzITtuj-4SnWuHjHaIV-T_mKCh-Oz2ZPOXvwrnebP_erWL0qmdD4njU9SmRzL1KtQ3jbpJAK0cRDYU-BNJhp3WLvMUjSEEq29srZQ%3Dw900-h600-k-no-pi-6-ya20.584446682710137-ro0-fo100!7i4608!8i2304"},
  {"label":"September north","cam":[1528,2.5,760.6],"look":[1528.9,2.81,789],"fov":87,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=-DB6AefsYgU-THC9mXoHLA&heading=157&pitch=5&fov=83"},
  {"label":"Basement openings","cam":[1536,2.5,767],"look":[1530.71,1.045,789],"fov":74,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=P3iW313R7g7OpNB1EjUkjw&heading=157&pitch=5&fov=75"},
  {"label":"Northeast lawn","cam":[1551,2.5,772],"look":[1523,0.19,787],"fov":78,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=6in3QyvsFW1bLtZKDcLHgA&heading=230&pitch=6&fov=83"},
  {"label":"March east","cam":[1551,1.62,819],"look":[1540,2,800],"fov":95,"imageSize":[900,600],"ref":"https://www.google.com/maps/@43.6662613,-79.3883359,3a,85y,322.67h,95.86t/data=!3m7!1e1!3m5!1sCIHM0ogKEICAgIDyjerqtAE!2e10!6shttps:%2F%2Flh3.googleusercontent.com%2Fgpms-cs-s%2FAM4Q-U-zZcNxlzkD4aeURZYYi0M1Dq2YPbG7D5drnDikO_lRZt9PdANHMzYBrRWUtzXxdkKVaI_nc7sAN3GL5ZB-ifuiBk42-SSlWzRcEoRPax70dSvu4YSv_voT5TI0o9isIgt9lfPhfQ%3Dw900-h600-k-no-pi-5.85653192558631-ya287.6715428187035-ro0-fo100!7i4608!8i2304"},
  {"label":"2014 oriel","cam":[1528.87,2.52,817.27],"look":[1529.56,0.54,803],"fov":92,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=CbrwB_2iuZRaXN7WnMX4xw&heading=345&pitch=6&fov=87"},
  {"label":"Lawn west approach","cam":[1515,1.2,777],"look":[1527,4.1,787],"fov":84,"imageSize":[960,640]},
  {"label":"Lawn east approach","cam":[1546,1.22,790.82],"look":[1535,3.1,789],"fov":80,"imageSize":[960,640]},
  {"label":"East joint","cam":[1547,1.14,803],"look":[1541,4,800],"fov":82,"imageSize":[960,640]},
  {"label":"Court west approach","cam":[1504,1.22,802],"look":[1511,2.46,799],"fov":84,"imageSize":[960,640]},
  {"label":"Court east approach","cam":[1514,1.18,806],"look":[1510,2.43,799.7],"fov":72,"imageSize":[960,640]},
  {"label":"Portal head and oriel","cam":[1509.4,0.91,801.3],"look":[1510,4,799.7],"fov":93,"imageSize":[960,640]},
  {"label":"Oriel soffit","cam":[1524.38,1.18,805.37],"look":[1525,5,803.45],"fov":85,"imageSize":[960,640]},
  {"label":"North blocked bays","cam":[1531,1.28,781],"look":[1529,4.18,787.92],"fov":81,"imageSize":[960,640]},
  {"label":"Church joint","cam":[1514,1.4,772],"look":[1516,6,784],"fov":86,"imageSize":[960,640]},
  {"label":"East return","cam":[1545,1.22,808.6],"look":[1537.55,4.5,802],"fov":79,"imageSize":[960,640]},
  {"label":"North eaves","cam":[1539,1.2,785.3],"look":[1536,10,790],"fov":80,"imageSize":[960,640]},
  {"label":"Clear northwest roof check","cam":[1521,23,766],"look":[1529,10,791],"fov":82,"imageSize":[960,640]}
  ],
  build(k){
    const [S,H,T,R,E]=model.facades!.map(({a,b})=>k.edge(...a,...b));
    const brick='brick:#d4bf99,#b19e7c',sill='ashlar:#decca9',steel='paint:#5b5145',glass='glass:#465157',cap='paint:#589181';
    function panes(f:Frame,x:number,y:number,w:number,h:number,cols:number,rows:number,z:number){
      k.boxF(f,x,y,w,h,z,z+.051,glass);
      for(let i=0;i<=cols;i++)k.boxF(f,x+i*w/cols-.036,y+.012,.072,h-.024,z+.055,z+.146,steel);
      for(let j=0;j<=rows;j++)k.boxF(f,x+.014,y+j*h/rows-.036,w-.028,.072,z+.054,z+.148,steel);
    }
    function opening(f:Frame,x:number,y:number,w:number,h:number,z:number,cols=2,rows=3){
      panes(f,x-w/2,y,w,h,cols,rows,z+.079);
      for(const s of [-1,1])k.boxF(f,x+s*(w/2+.118)-.104,y-.045,.208,h+.094,z+.069,z+.377,brick);
      k.boxF(f,x-w/2-.242,y+h+.054,w+.484,.193,z+.068,z+.41,brick);
      k.boxF(f,x-w/2-.204,y-.177,w+.408,.127,z+.067,z+.48,sill);
    }


    const slate='paint:#50535a',wood='paint:#8f4b32',black='paint:#322d2a';
    const lime='ashlar:#c6b799',dark='paint:#48453f',lead='paint:#82796a';
    const north=k.at(E,E.len/2,0,-15.96);
    k.gable({cx:north.x,cz:north.z,w:31.98,d:12.14,rot:.285},12.54,17.93,slate,brick,.226);
    function clad(f:Frame,z:number){
      k.boxF(f,-.025,.014,f.len+.05,12.537,-.24,z,brick);
      k.boxF(f,.016,.019,f.len-.032,.781,z+.008,z+.129,sill);
    }
    function face(f:Frame,d:number):Frame{return {...f,o:k.at(f,0,0,d)}}
    for(const f of [S,T]){
      const x=f.len/2;
      clad(f,.392);
      k.crossGable(face(f,.396),0,f.len,12.54,17.95,brick,slate,sill,8.88);
      const peak=k.at(f,x,0,.498);
      k.finial(peak.x,18.06,peak.z,.522,steel);
      opening(f,x,11.32,2.142,1.983,.421,3,2);
      opening(f,x,14.37,.451,1.139,.426,1,1);
      for(const s of [-1,1])k.boxF(f,x+s*(x-.318)-.216,.03,.432,5.344,.41,.681,brick);
      const v=(u:number,d:number,y:number)=>k.at(f,x+u,y,d);
      const ring=[[-1.08,.437],[-.569,1.207],[.569,1.207],[1.08,.437]];
      for(let i=0;i<3;i++){
        const [u,z]=ring[i],[w,q]=ring[i+1],a=v(u,z,0),b=v(w,q,0);
        const g=k.edge(a.x,a.z,b.x,b.z);
        panes(g,.074,6.463,g.len-.148,3.032,1,1,.031);
        for(let j=1;j<10;j++)k.boxF(g,.076,6.47+.301*j,g.len-.152,.014,.094,.111,lead);
        for(let j=1;j<4;j++)k.boxF(g,.074+j*(g.len-.148)/4,6.492,.014,2.971,.112,.125,lead);
        for(const start of [.004,g.len-.106])k.boxF(g,start,6.328,.102,3.319,-.04,.196,sill);
        for(const y of [6.237,9.653])k.boxF(g,-.042,y,g.len+.084,.181,-.076,.228,sill);
        const p=(j:number,y:number,r:number)=>v(r*ring[j][0],.39+(ring[j][1]-.39)*r,y);
        for(const [a0,a1,r0,r1,mat] of [[4.911,6.232,.21,1.14,sill],[9.844,10.608,1.17,.53,cap]] as const){
          k.quad(p(i,a0,r0),p(i+1,a0,r0),p(i+1,a1,r1),p(i,a1,r1),mat,g.n);
        }
        for(const [y,r] of [[5.99,.993],[10.114,.951],[10.392,.732]]){
          k.quad(p(i,y,r+.073),p(i+1,y,r+.073),p(i+1,y+.085,r+.069),p(i,y+.085,r+.069),steel,g.n);
        }
      }
      k.boxF(f,x-.591,10.609,1.182,.089,.393,.909,cap);
    }
    for(const f of [k.edge(1513.48,796.95,1512.65,799.78),k.edge(1528.79,801,1528.01,803.65),k.edge(1522.54,802.22,1523.24,799.82),k.edge(1507.62,798.3,1508.34,795.31)])clad(f,.229);
    for(const f of [H,R]){
      clad(f,.537);
      const count=f===H?3:2;
      for(let i=0;i<count;i++){
        const x=(i+.5)*f.len/count;
        opening(f,x,7.016,1.23,2.579,.541,2,2);
        if(f===H?i===2:i===1)opening(f,x,1.521,1.23,3.052,.545,2,3);
        const g=face(f,-.247);
        k.boxF(g,x-.812,12.279,1.624,1.938,-2.07,.407,sill);
        panes(g,x-.628,12.496,1.256,1.499,2,2,.418);
        k.crossGable(face(g,.424),x-.813,1.626,14.211,15.486,sill,slate,steel,3.79);
      }
    }

    // The oriel return ends short of the recessed range datum.
    k.boxF(R,R.len-.083,-.096,2.014,12.634,-.388,.53,brick);
    k.boxF(R,R.len-.062,-.074,1.942,.864,.535,.68,sill);
    k.boxF(R,R.len-.027,12.178,1.925,.228,.551,.827,slate);
    // N1 and the September lawn views. Keep infilled fields separate from live paired casements.
    const L=k.edge(1516.6,784.26,1542.47,791.83);

    k.boxF(L,0,-.19,L.len+.31,12.54,-.53,.32,brick);
    k.boxF(L,.009,-.174,L.len+.296,1.576,.321,.39,lime);
    k.boxF(L,.012,1.407,L.len+.31,.112,.314,.481,sill);
    k.boxF(L,-.11,12.084,L.len+.54,.244,.229,.716,slate);
    k.boxF(L,-.104,12.347,L.len+.55,.15,-.52,.73,slate);
    for(let i=0;i<7;i++){
      const x=L.len-2.37-i*3.848;
      const g=face(L,.278);
      k.boxF(g,x-.836,12.378,1.672,1.798,-2.24,.028,sill);
      panes(g,x-.676,12.495,1.352,1.549,2,2,.04);
      k.crossGable(face(g,.214),x-.896,1.792,14.126,15.652,sill,slate,lead,3.8);
      for(const y of [3.064,7.499]){
        if(i===3||i===6){
          if(i===6&&y<5)continue;
          k.boxF(L,x-.814,y,1.628,2.529,.324,.342,'brick:#bbac90,#b7a78a');
          for(const dx of [-.851,.765])k.boxF(L,x+dx,y,.086,2.538,.302,.433,brick);
          k.boxF(L,x-.873,y+2.54,1.746,.129,.317,.489,brick);
          k.boxF(L,x-.837,y-.126,1.674,.117,.32,.465,lime);
        }else if(i!==2||y>5)opening(L,x,y,1.176,2.485,.332,2,3);
      }
      if(i<=4){
        if(i===3)k.boxF(L,x-1.1,.066,2.2,1.322,.402,.443,lime);
        else panes(L,x-.621,.093,1.242,1.108,2,2,.409);
        k.boxF(L,x-(i===3?1.13:.743),1.208,i===3?2.26:1.486,.12,.404,.612,brick);
      }
    }
    for(const x of [1.15,17.02,26.48])k.boxF(L,x,.043,.108,12.041,.45,.586,lead);
    k.boxF(L,12.26,10.944,.556,.397,.32,.691,dark);
    k.boxF(L,12.29,10.97,.496,.322,.704,.721,sill);
    // East end, pale masonry, recessed outer fields and continuous three-light lancet.
    const render='paint:#dbd0b9';
    k.boxF(E,-.31,-.166,E.len+.812,12.701,-.407,.324,render);
    const m=E.len/2;
    k.crossGable(face(E,.333),-.318,E.len+.827,12.547,17.951,render,slate,lime,.77);
    panes(E,m-1.491,.422,2.982,13.693,3,12,.343);
    for(const s of [-1,1]){
      k.boxF(E,m+s*1.611-.09,.233,.18,13.963,.331,.786,dark);
      const u=m+s*3.336;
      k.boxF(E,u-1.353,.26,2.706,10.824,.332,.367,'paint:#cfc4af');
      for(const a of [-1.41,1.41])k.boxF(E,u+a-.063,.206,.126,10.943,.33,.565,render);
      k.boxF(E,u-1.51,11.158,3.02,.149,.331,.578,render);
      k.boxF(E,u-.125,3.55,.25,.164,.368,.844,dark);
      k.boxF(E,u-.099,3.529,.198,.018,.624,.816,sill);
      const p=(t:number,y:number,z:number)=>k.at(E,m+s*t,y,z);
      k.quad(p(1.702,14.166,.778),p(0,15.882,.778),p(0,15.59,.778),p(1.49,14.166,.778),dark,E.n);
      k.quad(p(1.49,14.166,.778),p(0,15.59,.778),p(0,15.59,.36),p(1.49,14.166,.36),dark,k.at(E,0,0).set(0,-1,0));
    }
    k.face([k.at(E,m-1.551,14.122,.393),k.at(E,m,15.693,.393),k.at(E,m+1.551,14.122,.393)],glass,E.n);
    for(const dx of [-.497,.497])k.boxF(E,m+dx-.036,14.133,.072,.982,.396,.51,dark);
    // 2014 court. Separate pair of lower windows and lamp below the bay.
    const t=T.len/2;
    for(const x of [t-.776,t+.776]){
      opening(T,x,1.557,.916,2.649,.442,1,2);
      panes(T,x-.46,.088,.92,.867,1,2,.56);
    }
    panes(R,R.len*.25-.592,.09,1.184,.876,2,1,.68);
    for(const x of [H.len*.5,H.len*5/6])panes(H,x-.592,.098,1.184,.877,2,1,.682);
    opening(R,R.len*.25,1.521,1.23,3.052,.545,2,4);
    k.boxF(T,t-.157,4.151,.314,.625,.39,.916,black);
    k.boxF(T,t-.104,4.218,.208,.459,.919,.946,'paint:#ebede8');
    for(const f of [T,S]){
      const x=f.len/2;
      for(let i=0;i<4;i++)k.boxF(f,x-.275-.112*i,4.912+i*.293,.55+i*.224,.08,.412,.663+.195*i,lime);
      k.boxF(f,x-.704,6.156,1.408,.109,.423,1.362,lime);
      k.boxF(f,x-.664,9.57,1.328,.108,.438,1.353,cap);
    }
    // E1: narrow raised grass bed, conifer and apron edge inside the forecourt.
    const bed=k.edge(1541.12,806.29,1536.1,804.82);
    k.boxF(bed,0,-.132,bed.len,.303,-1.791,.012,'paint:#79684d');
    k.boxF(bed,-.127,-.128,bed.len+.249,.375,.023,.173,lime);
    for(const x of [-.124,bed.len+.011])k.boxF(bed,x,-.106,.112,.356,-1.783,.019,lime);
    for(let j=0;j<27;j++){
      const p=k.at(bed,.136+.184*j,0,-.184-.211*(j%4));
      k.cone(p.x,p.z,.196,.173,.622+(j%5)*.104,'paint:#bc995c',5);
    }
    // March E1. Four ring stands immediately against the planter.
    for(const x of [.72,1.87,3.02,4.17]){
      const p=k.at(bed,x,0,.536);
      k.ngon(p.x,p.z,.036,-.04,.914,lead,7);
      const ring=(j:number,r:number,z:number)=>k.at(bed,x+Math.cos(j*Math.PI/7)*r,.558+Math.sin(j*Math.PI/7)*r,z);
      for(let j=0;j<14;j++){
        for(const side of [.509,.563])k.quad(ring(j,.298,side),ring(j+1,.298,side),ring(j+1,.339,side),ring(j,.339,side),lead,bed.n.clone().multiplyScalar(side>.54?1:-1));
        for(const r of [.298,.339])k.quad(ring(j,r,.509),ring(j+1,r,.509),ring(j+1,r,.563),ring(j,r,.563),lead,ring(j+.5,r,.536).sub(k.at(bed,x,.558,.536)).multiplyScalar(r>.31?1:-1));
      }
    }
    const crown=(x:number,z:number,h:number,r:number,rise:number,mat:string)=>{
      const point=(i:number,y:number,radius:number)=>k.at(L,0,0).set(x+Math.cos(i*Math.PI/4)*radius,h+y*rise,z+Math.sin(i*Math.PI/4)*radius);
      for(let j=0;j<8;j++){
        const normal=point(j+.5,0,1).setY(0).sub(point(0,0,0).setY(0));
        const a=point(j,-.35,.87),b=point(j+1,-.35,.87),c=point(j+1,.41,.93),d=point(j,.41,.93);
        for(const p of [a,b,c,d]){p.x=x+(p.x-x)*r;p.z=z+(p.z-z)*r}
        k.quad(a,b,c,d,mat,normal);
        k.face([a,b,point(0,-.91,0)],mat,normal.clone().setY(-1));
        k.face([c,d,point(0,1,0)],mat,normal.clone().setY(1));
      }
    };
    const pine=(x:number,z:number,h:number,r:number)=>{
      k.ngon(x,z,.142,.05,h*.834,'paint:#594c40',7);
      for(let j=0;j<10;j++){
        const R=r*(1-.083*j),bottom=h*(.104+.083*j);
        k.cone(x,z,R,bottom,bottom+h*.209,j%2?'paint:#344738':'paint:#435641',9);
        for(let n=0;n<5;n++){
          const a=n*1.2566+j*2.4;
          k.cone(x+R*.775*Math.sin(a),z+R*.775*Math.cos(a),R*.415,bottom-.35+n*.122,bottom+1.31,'paint:#435641',6);
        }
      }
    };
    pine(1538.25,804.31,15.23,2.38);
    // S3 evergreen immediately east of the projection, kept off the drive.
    pine(1530.51,804.43,8.24,1.85);
    // Utility enclosure on the lawn. No gate across the public walk.
    const fence=(a:number,b:number,c:number,d:number)=>{
      const f=k.edge(a,b,c,d),n=Math.ceil(f.len/.165);
      for(let j=0;j<=n;j++)k.boxF(f,j*f.len/n-.017,.091,.034,1.946,-.024,.024,black);
      for(const y of [.208,1.823])k.boxF(f,-.026,y,f.len+.052,.061,-.045,.045,dark);
      k.boxF(f,-.048,-.096,f.len+.096,.182,-.112,.112,lime);
    };
    fence(1540,787.66,1541.1,783.96);
    fence(1541.1,783.96,1545.93,785.38);
    fence(1545.93,785.38,1544.83,789.08);
    fence(1544.83,789.08,1540,787.66);
    // N1,N3. Two young deciduous specimens with distinct mulch circles.
    for(const [x,z,h] of [[1537.24,783.78,6.31],[1529.32,781.64,6.59]]){
      k.ngon(x,z,.879,-.029,.054,'paint:#85684d',12);
      k.ngon(x,z,.079,0,h*.758,'paint:#665445',6);
      for(let i=0;i<6;i++){
        const a=i*2.4;
        crown(x+1.136*Math.cos(a),z+1.181*Math.sin(a),h*.704+.815*Math.sin(i*3.7),1.456,1.644,i%2?'paint:#536940':'paint:#627449');
        crown(x+1.652*Math.cos(a+.46),z+1.652*Math.sin(a+.46),h*.65+.69*Math.cos(a*2.34),1.042,1.096,'paint:#627449');
        if(i===0)crown(x,z,h*.865,1.622,1.614,'paint:#536940');
      }
    }
    const c=S.len/2;
    k.boxF(S,c-1.104,.861,2.208,2.032,.411,.535,wood);
    for(let i=-5;i<=5;i++)k.boxF(S,c+i*.193-.011,.89,.022,1.965,.54,.557,black);
    for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const z=.85+j*.165,r=1.13+j*.19;
        k.boxF(S,c+s*(r+.09)-.088,0.856,.176,2.072,.39,z,sill);
        const at=(i:number,t:number,d:number)=>k.at(S,c+s*(r+t)*(1-(i/16)**1.53),2.89+(1.028+j*.173+t*.94)*i/16,d);
        for(let i=0;i<16;i++){
          k.quad(at(i,0,z),at(i,.18,z),at(i+1,.18,z),at(i+1,0,z),sill,S.n);
          k.quad(at(i,0,z),at(i,0,.544),at(i+1,0,.544),at(i+1,0,z),brick,S.u.clone().multiplyScalar(-s));
          if(!j)k.quad(at(i,0,.558),at(i+1,0,.558),k.at(S,c,2.89+1.028*(i+1)/16,.558),k.at(S,c,2.89+1.028*i/16,.558),wood,S.n);
        }
      }
      k.boxF(S,c+s*.135-.031,1.94,.062,.57,.578,.649,steel);
    }

    for(const s of [-1,1]){
      k.boxF(S,c+s*.118-.035,1.598,.07,.39,.67,.784,black);
      for(const y of [1.242,2.594])k.boxF(S,c+s*.796-.281,y,.562,.069,.584,.638,black);
      k.boxF(S,c+s*1.112-.054,.86,.108,2.037,.56,.842,black);
      const a=(i:number,r:number)=>k.at(S,c+s*(1.11+r)*(1-(i/16)**1.53),2.89+(1.03+r)*i/16,.882);
      for(let i=0;i<16;i++)k.quad(a(i,0),a(i,.085),a(i+1,.085),a(i+1,0),black,S.n);
    }
    k.boxF(S,c-.034,.887,.068,2.981,.577,.656,black);
    for(const f of [H,R])k.boxF(f,0,12.178,f.len,.228,.558,.836,slate);
    for(let i=0;i<5;i++)k.boxF(S,c-2.137,.013,4.274,.841-i*.168,.399,1.79+.351*i,sill);
    for(const s of [-1,1]){
      k.boxF(S,c+s*1.986-.053,.859,.106,1.141,.707,.903,black);
      for(let j=0;j<7;j++)k.boxF(S,c+s*1.955-.019,.873,.038,.946,.884+j*.124,.931+j*.124,black);
      k.boxF(S,c+s*1.955-.041,1.836,.082,.076,.801,1.761,black);
    }
    k.boxF(S,c-.095,4.259,.19,.567,.45,.826,black);
    // Warm plaques and a glazed pendant without reconstructed lettering.
    for(const sign of [-1,1]){
      k.boxF(S,c+sign*1.86-.354,2.194,.708,.351,.42,.734,'paint:#cfaf69');
      for(let j=0;j<2;j++)k.boxF(S,c+sign*1.86-.228,2.305+j*.084,.456,.014,.739,.75,lead);
    }
    k.boxF(S,c-.158,4.169,.316,.604,.83,1.029,black);
    k.boxF(S,c-.106,4.234,.212,.443,1.032,1.052,'paint:#eeede9');
    k.boxF(S,c-.022,4.239,.044,.433,1.055,1.069,steel);
    for(const x of [8.02,21.54]){
      const p=k.at(E,6.06,0,-x);
      k.ngon(p.x,p.z,.946,16.07,18.619,slate,8);
      k.ngon(p.x,p.z,.896,18.628,20.277,black,8);
      for(let j=0;j<8;j++)k.ngon(p.x+.882*Math.cos(j*Math.PI/4),p.z+.882*Math.sin(j*Math.PI/4),.091,18.62,20.35,sill,6);
      k.cone(p.x,p.z,1.117,20.311,23.326,slate,8);
      k.finial(p.x,23.313,p.z,.536,steel);
    }
  }
};
export default model;
