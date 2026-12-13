import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Frame,Kit,V2} from '../kit/kit';
import {facadeInscription} from '../kit/facadeInscription';

// Upper screen fitted to W1. The City maximum is not a measured parapet.
const lower=4.56,shoulder=9.31,cap=10.14,top=16.63;
const cream='concrete:#ddd5bd',foot='concrete:#aaa291',shadow='paint:#726e60';
const rib='concrete:#d1c8ae',base='concrete:#a59e89',rim='paint:#474540',wood='paint:#ac935f';
const blue='paint:#204579',steel='metal:#747977',deep='paint:#263842';
const up=new Vector3(0,1,0),down=up.clone().negate();
const green='paint:#526535',tip='paint:#627449',lawn='paint:#698444';
const nw:V2=[420.01,606.49],sw:V2=[419.89,644.80],se:V2=[442.70,644.91],ne:V2=[442.82,606.60];
function skin(k:Kit,f:Frame,x:number,y:number,w:number,h:number,d:number,m:string){
  k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);
}
function jamb(k:Kit,f:Frame,t:number,y:number,h:number,d:number,b:number,sign:number){
  k.quad(k.at(f,t,y,d),k.at(f,t,y,b),k.at(f,t,y+h,b),k.at(f,t,y+h,d),base,f.u.clone().multiplyScalar(sign));
}
function head(k:Kit,f:Frame,l:number,r:number,y:number,d:number,b:number){
  k.quad(k.at(f,l,y,d),k.at(f,r,y,d),k.at(f,r,y,b),k.at(f,l,y,b),shadow,down);
}
// Front, two returns, head and sill on each concrete flute. Dark continuous back through the openings.
function flutes(k:Kit,f:Frame,x:number,r:number,y:number,h:number,d:number){
  if(r-x<.01)return;
  skin(k,f,x,y,r-x,h,d,d<-.2?shadow:base);
  const n=Math.max(1,Math.round((r-x)/.144)),pitch=(r-x)/n;
  for(let i=0;i<n;i++)k.boxF(f,x+(i+.21)*pitch,y+.004,pitch*.58,h-.008,d+.001,d+.083,d<-.5?'concrete:#999181':d<-.2?'concrete:#b7af98':rib);
}
function run(k:Kit,f:Frame,l:number,r:number,d:number){
  if(r-l<.01)return;
  k.boxF(f,l,0,r-l,.208,d-.052,d+.061,foot);
  flutes(k,f,l,r,.208,lower-.208,d);
}
function bay(k:Kit,f:Frame,l:number,r:number,t:number,depth:number,sign:boolean){
  const d=-depth,opening=3.006,w=.87;
  flutes(k,f,l,r,opening,lower-opening,0);
  jamb(k,f,l,0,opening,d,.063,1);
  jamb(k,f,r,0,opening,d,.063,-1);
  head(k,f,l,r,opening,d,.081);
  for(const [x,a] of [[l,t],[t+w,r]]){
    k.boxF(f,x,.002,a-x,.216,d-.042,d+.042,foot);
    flutes(k,f,x,a,.218,opening-.218,d);
  }
  flutes(k,f,t,t+w,2.322,opening-2.322,d);
  // The leaf is behind its own frame, not set on the outer rib line.
  const back=d-.093;
  skin(k,f,t,.124,w,2.198,back,deep);
  jamb(k,f,t,.126,2.196,back,d+.019,1);
  jamb(k,f,t+w,.126,2.196,back,d+.019,-1);
  head(k,f,t,t+w,2.321,back,d+.072);
  k.boxF(f,t+.038,.169,w-.076,2.089,back+.009,back+.043,blue);
  for(const u of [t+.002,t+w-.045])k.boxF(f,u,.149,.043,2.15,back+.046,d+.059,deep);
  k.boxF(f,t+.004,2.27,w-.008,.051,back+.051,d+.074,deep);
  k.boxF(f,t+.069,1.02,.042,.189,back+.045,d+.031,steel);
  if(sign)k.boxF(f,t+.252,1.489,.352,.14,back+.045,back+.061,'paint:#dabb62');
  k.boxF(f,t-.086,.01,w+.172,.145,back+.001,.273,foot);
  k.boxF(f,t-.036,.157,w+.072,.018,back+.025,d+.175,steel);
}
function wall(k:Kit,f:Frame,side:'west'|'east'|'south'){
  const east=side==='east',west=side==='west';
  // [left edge, right edge, leaf left, inset]. Local x increases to photo right.
  const bays=west?[[1.69,7.65,6.678,.68],[31.29,37.02,31.543,.67]]:
    east?[[30.51,36.62,30.617,.82]]:[[14.11,20.83,14.252,.743]];
  const relief=west?[[8.95,14.83],[16.25,21.96],[23.52,29.86]]:
    east?[[.86,9.15],[11.29,27.85]]:[[1.036,9.841],[10.914,12.788]];
  let cursor=0;
  for(const [a,b,t,d] of [...bays,...relief].sort((u,v)=>u[0]-v[0])){
    run(k,f,cursor,a,0);
    if(t!==undefined)bay(k,f,a,b,t,d,!west);
    else{
      run(k,f,a,b,-.32);
      jamb(k,f,a,0,lower,-.324,.078,1);
      jamb(k,f,b,0,lower,-.324,.078,-1);
    }
    cursor=b;
  }
  run(k,f,cursor,f.len,0);
  // A full-depth soffit and keyed returns prevent a view under the projecting fascia.
  head(k,f,0,f.len,lower,0,.519);
  head(k,f,.34,f.len-.34,lower,-.338,0);
  k.boxF(f,0,lower+.002,f.len,.074,.001,.544,shadow);
  const full=lower+.076;
  const bands=east?['#aba799','#c0bba8','#969890','#cfc5a8','#a09a8a','#bfb397','#85847b','#aeac9f']:['#ccc5b1','#cec8b8','#d3c8b5','#c3baa4','#d2cbb7'];
  const n=Math.round(f.len/(east?.757:1.095)),pitch=f.len/n;
  for(let i=0;i<n;i++){
    const a=i*pitch;
    skin(k,f,a,full,pitch,shoulder-full,.513,'concrete:'+bands[(i*3+Math.floor(i/3))%bands.length]);
    if(east&&i%3===1)skin(k,f,a+.104,full+.004,.092,shoulder-full-.01,.517,'paint:#888479');
  }
  k.boxF(f,.001,shoulder,f.len-.002,cap-shoulder,.001,.514,cream);
  // E1 shows two short dark openings near the foot of the upper cladding.
  if(east)for(const x of [2.18,9.65]){
    k.boxF(f,x,4.964,1.044,1.322,.519,.554,deep);
    for(let i=0;i<11;i++)k.boxF(f,x+.035,5.011+i*.109,.974,.043,.56,.601,shadow);
  }
  skin(k,f,0,cap,f.len,top-cap,.004,rim);
  // Counted horizontal slats on the exposed middle of W1.
  for(let i=0;i<34;i++){
    const y=cap+.028+i*(top-cap-.058)/34;
    k.boxF(f,.004,y,f.len-.008,.139,.006,.128,wood);
  }
  for(let i=1;i<Math.round(f.len/7.55);i++)
    k.boxF(f,f.len*i/Math.round(f.len/7.55),cap+.009,.038,top-cap-.018,.13,.152,rim);
  k.boxF(f,0,top-.038,f.len,.042,.001,.144,steel);
}
function site(k:Kit){
  const poly=(x:number,z:number,r:number,s:number):V2[]=>Array.from({length:7},(_,j)=>[x+r*Math.cos(j*.897598),z+s*Math.sin(j*.897598)]);
  const bush=(x:number,z:number,r:number,s:number,h:number)=>{
    k.prism(poly(x,z,r,s),.023,.691*h,green,green);
    k.prism(poly(x+.038,z+.022,.812*r,.789*s),.68*h,h,tip,tip);
  };
  const stem=(x:number,z:number,y:number,a:number,b:number,h:number,r:number)=>{
    const pa=poly(x,z,r,r),pb=poly(a,b,.573*r,.573*r);
    for(let j=0;j<7;j++){
      const n=(j+1)%7;
      const p=(v:V2,t:number)=>new Vector3(v[0],t,v[1]);
      k.quad(p(pa[j],y),p(pa[n],y),p(pb[n],h),p(pb[j],h),'paint:#605242',p(pa[j],y).sub(new Vector3(x,y,z)));
    }
  };
  function crown(x:number,z:number,y:number,r:number,h:number,i:number){
    const rows=[[.012,.37],[.27,.978],[.632,1],[.881,.688],[1,.296]].map(([q,s],j)=>poly(x+.157*Math.sin(j),z-.107*j,r*s,r*s*.943).map(([a,b])=>new Vector3(a,y+h*q,b)));
    k.face(rows[0],green,down);k.face(rows[4],tip,up);
    for(let t=0;t<4;t++)for(let j=0;j<7;j++){
      const a=(j+1)%7;
      k.quad(rows[t][j],rows[t][a],rows[t+1][a],rows[t+1][j],t>1&&i%2?tip:green,rows[t][j].clone().sub(new Vector3(x,y+h*.5,z)));
    }
  }
  function tree(x:number,z:number,r:number,h:number){
    stem(x,z,.016,x-.13,z+.074,h*.695,r*.046);
    for(let i=0;i<5;i++){
      const a=x+.623*r*Math.cos(i*2.38),b=z+.641*r*Math.sin(i*2.38);
      stem(x,z,h*(.231+.049*i),a,b,h*.61,r*.019);
      crown(a,b,h*(.271+i*.035),r*.554,h*(.477-i*.013),i);
    }
    crown(x,z,h*.51,r*.813,h*.493,1);
  }
  // Keep street trees 2599, 2600, 2601 and 2603. 2600 is the forked Sussex tree.
  k.box({cx:411.94,cz:625.29,w:14.77,d:38.82},.004,.037,lawn,lawn);
  tree(413.49,615.47,6.43,16.97);
  tree(414.79,632.43,6.597,16.79);
  tree(441.185,651.71,4.01,13.43);
  tree(415.48,644.047,3.88,12.071);
  tree(418.23,639.24,1.345,6.71);
  for(const [z,h] of [[610.34,.94],[611.82,.79],[614.97,1.129],[621.71,.818],[629.37,1.08],[636.12,.956],[641.04,.84],[642.46,1.23]])
    bush(419.02,z,.639,.732,h);
  // Segmented Sussex approach between the grass and the panel sign.
  k.box({cx:425.07,cz:650.08,w:19.73,d:9.838},.002,.059,lawn,lawn);
  k.box({cx:439.324,cz:650.116,w:6.39,d:9.579},.004,.053,lawn,lawn);
  for(let i=0;i<6;i++)k.box({cx:435.216+.026*i,cz:645.85+1.738*i,w:1.277,d:1.697},.011,.148-i*.019,base,cream);
  for(let i=0;i<12;i++)bush(424.09+i*.828,645.586,.52,.414,.29+(i%4)*.045);
  for(let i=0;i<6;i++)bush(433.402+.51*Math.sin(i*2),645.58,.314,.212,.65+.105*i);
  for(let i=0;i<6;i++)k.prism(poly(433.393+.124*Math.sin(i*3),645.117+i*.016,.531,.252),.138+i*.703,1.087+i*.682,i%2?tip:green,green);
  for(let i=0;i<5;i++)bush(436.25+.233*i,646.94+.13*(i%2),.221,.186,.328+i*.032);
  const sign=k.edge(436.119,646.84,437.42,646.849,[0,1]);
  for(const u of [.001,1.246])k.boxF(sign,u,.049,.051,1.895,-.046,.044,deep);
  k.boxF(sign,.058,.37,1.183,1.551,-.025,.022,'paint:#d7dbd6');
  for(const y of [.612,1.59])k.boxF(sign,.052,y,1.195,.034,.024,.041,deep);
  facadeInscription(k,sign,'TORONTO',.65,1.739,.069,.049,deep,.065,.009);
  facadeInscription(k,sign,'NORTH WEST CHILLER PLANT',.65,1.093,.048,.049,deep,.044,.006);
  // Verge ends at the existing service road. Do not carry paving into the neighbour.
  k.box({cx:445.39,cz:611.12,w:4.706,d:4.019},.006,.036,base,foot);
  k.box({cx:445.454,cz:608.781,w:4.613,d:.181},.004,.221,base,cream);
  for(let i=0;i<6;i++)bush(443.6+i*.678,608.221,.428,.408,1.05+.14*(i%3));
  const fence=k.edge(443.28,607.83,447.71,607.835,[0,1]);
  for(const y of [.274,1.303])k.boxF(fence,0,y,fence.len,.037,-.022,.028,steel);
  for(let i=0;i<16;i++)k.boxF(fence,.012+i*.288,.017,.034,1.379,-.031,.034,steel);
  tree(444.884,622.265,2.594,8.418);
}

const model:BuildingModel={name:"North West Chiller Plant",facades:[
  {"label":"Spadina ribbed wall segment","a":[419.96,622.45],"b":[419.91,640.16],"photos":1},
  {"label":"Spadina west screen and ribs","a":[420.01,606.49],"b":[419.89,644.8],"photos":3},
  {"label":"Sussex sign and east door","a":[431.22,644.855],"b":[442.7,644.91],"photos":3},
  {"label":"East service bay","a":[442.82,606.6],"b":[442.783,618.39],"photos":2},
  {"label":"East panel band and slatted screen","a":[442.708,642.39],"b":[442.795,615.46],"photos":1},
  {"label":"Sussex west rib return","a":[419.89,644.8],"b":[431.21,644.855],"photos":1}
],views:[
  {"ref":"https://commons.wikimedia.org/wiki/File:North_West_Chiller_Plant.JPG","label":"SimonP west oblique","cam":[415.74,1.53,643.43],"look":[420.14,4.43,635.93],"fov":53,"imageSize":[765,1020]},
  {"ref":"https://commons.wikimedia.org/wiki/File:North_West_Chiller_Plant.JPG","label":"Door and shadow step","cam":[417.23,1.46,640.13],"look":[420.25,2.25,638.14],"fov":52,"imageSize":[765,1020]},
  {"label":"W1 · April 2014 Spadina","lat":43.664978,"lon":-79.4027403,"heading":74,"pitch":8,"fov":75,"eye":2.48,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=xPATT-P8o6yGrNkZ1gq7Jw&heading=74&pitch=8&fov=75"},
  {"label":"W2 · summer west lawn","lat":43.664997,"lon":-79.4027835,"heading":74,"pitch":8,"fov":90,"eye":2.48,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=akk7gS3bWqGLY0y-L6TmEQ&heading=74&pitch=8&fov=90"},
  {"label":"W3 · northwest approach","lat":43.6651934,"lon":-79.4028533,"heading":107,"pitch":7,"fov":85,"eye":2.48,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=n0xL5Uke8cihaC-aDexr6w&heading=107&pitch=7&fov=85"},
  {"label":"S1 · April 2014 Sussex","lat":43.6647773,"lon":-79.402162,"heading":352,"pitch":7,"fov":75,"eye":2.48,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=tS-2Pai0D6RtiDWEtYmF3A&heading=352&pitch=7&fov=75"},
  {"label":"S2 · summer signed entrance","lat":43.6648102,"lon":-79.402154,"heading":352,"pitch":7,"fov":77,"eye":2.48,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=7ZqTOrdQCBGZPCaPWhMTUg&heading=352&pitch=7&fov=77"},
  {"label":"SE1 · southeast return","lat":43.6648356,"lon":-79.4019026,"heading":301,"pitch":6,"fov":86,"eye":2.48,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=jTb8qlUEvixtYT69nvBjSg&heading=301&pitch=6&fov=86"},
  {"label":"E1 · service lane looking southwest","lat":43.6652692,"lon":-79.4019896,"heading":228,"pitch":7,"fov":75,"eye":2.48,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Gps9GWJfu-H3bfd_mdlFrw&heading=228&pitch=7&fov=75"},
  {"label":"E2 · lane north end","lat":43.6652668,"lon":-79.401991,"heading":263,"pitch":6,"fov":87,"eye":2.48,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=ypgAfElV6E3Mcjvhy3z6ng&heading=263&pitch=6&fov=87"},
  {"label":"West from north","cam":[409.26,1.19,602.94],"look":[419.61,3.09,616],"fov":69,"imageSize":[840,550]},
  {"label":"West from south","cam":[410.02,1.19,650.22],"look":[420.01,3.11,632.74],"fov":71,"imageSize":[840,550]},
  {"label":"North end bay","cam":[417.17,1.22,611.5],"look":[420.14,2.23,613.91],"fov":85,"imageSize":[840,550]},
  {"label":"Southern west recess","cam":[416.97,1.18,636.32],"look":[420.17,2.51,638.69],"fov":81,"imageSize":[840,550]},
  {"label":"West projecting lip","cam":[417.36,0.94,625.53],"look":[420.03,4.46,624.01],"fov":76,"imageSize":[840,550]},
  {"label":"Northwest stop","cam":[416.64,1.19,603.06],"look":[420.87,3.27,607.11],"fov":77,"imageSize":[840,550]},
  {"label":"Southwest low turn","cam":[416.89,1.13,647.48],"look":[420.11,3.04,644.31],"fov":82,"imageSize":[840,550]},
  {"label":"Sussex west approach","cam":[417.04,1.23,655.12],"look":[432.99,3.18,644.69],"fov":77,"imageSize":[840,550]},
  {"label":"Sussex east approach","cam":[448.71,1.28,654.28],"look":[434.71,2.72,644.99],"fov":73,"imageSize":[840,550]},
  {"label":"Sign and threshold","cam":[435.65,1.37,650.38],"look":[435.48,1.45,644.19],"fov":69,"imageSize":[840,550]},
  {"label":"Sussex underside","cam":[437.65,0.92,646.07],"look":[435.31,2.77,644.51],"fov":82,"imageSize":[840,550]},
  {"label":"Southeast corner","cam":[445.35,1.16,647.26],"look":[441.61,3.29,644.25],"fov":82,"imageSize":[840,550]},
  {"label":"Lane edge from south","cam":[445.2,1.29,639.36],"look":[442.53,3.42,625.93],"fov":72,"imageSize":[840,550]},
  {"label":"East band vents","cam":[445.88,1.2,634.31],"look":[442.91,5.55,638.06],"fov":77,"imageSize":[840,550]},
  {"label":"Service door from lane","cam":[448.78,1.34,611.09],"look":[442.68,2.09,611.09],"fov":77,"imageSize":[840,550]},
  {"label":"Service-bay head","cam":[445.14,0.97,610.92],"look":[442.31,2.98,613.43],"fov":88,"imageSize":[840,550]},
  {"label":"East north edge","cam":[446.04,1.16,603.61],"look":[442.63,2.86,609.37],"fov":72,"imageSize":[840,550]},
  {"label":"North sightline from Spadina","cam":[411.71,1.29,601.79],"look":[426.68,3.13,606.48],"fov":78,"imageSize":[840,550]},
  {"label":"North sightline from service end","cam":[452.41,1.29,604.35],"look":[439.85,3.22,606.53],"fov":79,"imageSize":[840,550]}
],build(k){
    const west=k.edge(...nw,...sw,[-1,0]),south=k.edge(...sw,...se,[0,1]),east=k.edge(...se,...ne,[1,0]);
    wall(k,west,'west'); wall(k,south,'south'); wall(k,east,'east');
    // Only a neutral closure at the unobserved north end. No recess or striping inferred.
    const north=k.edge(...ne,...nw,[0,-1]);
    skin(k,north,0,0,north.len,top,0,cream);
    k.face([nw,ne,se,sw].map(([x,z])=>new Vector3(x,top,z)),'paint:#948f84',up);
    for(const f of [west,east]){
      const end=f===west?0:f.len;
      jamb(k,f,end,lower,cap-lower,.003,.515,f===west?-1:1);
      jamb(k,f,end,cap,top-cap,.002,.132,f===west?-1:1);
    }
    for(const [point,dir] of [[sw,-1],[se,1]] as const){
      const [x,z]=point;
      for(const [y,h,d,m] of [[.002,lower-.003,.078,base],[lower+.001,cap-lower-.002,.544,cream],[cap+.001,top-cap-.002,.13,wood]] as const){
        const box={cx:x+dir*d*.49,cz:z+d*.49,w:d*.995,d:d*.995};
        k.box(box,y,y+h,m,m);k.face(k.corners(box,y),shadow,down);
      }
    }
    site(k);
  }
};
export default model;
