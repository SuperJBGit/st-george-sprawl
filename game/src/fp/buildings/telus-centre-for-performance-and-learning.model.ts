import type {BuildingModel} from '../kit/models';
import type {Frame,V2} from '../kit/kit';

// The generic solid fills the through-drive and the open Walk court.
// Keep the City service footprint, including its screened southern edges.
const model: BuildingModel={
 name:'TELUS Centre for Performance and Learning',
 facades:[{"label": "Bloor heritage range", "a": [965.46, 451.52], "b": [1004.72, 451.08], "photos": 1}, {"label": "TELUS public entrance and drive", "a": [947.31, 439.9], "b": [962.98, 439.92], "photos": 1}, {"label": "Mazzoleni north gable", "a": [1008.18, 441.93], "b": [1023.06, 441.65], "photos": 1}, {"label": "Castle Memorial doorway", "a": [1003.46, 442.84], "b": [1003.47, 447.62], "photos": 1}, {"label": "Walk stone hall", "a": [1023.06, 441.65], "b": [1023.07, 464.86], "photos": 1}, {"label": "Koerner glass and balcony", "a": [1022.35, 473.53], "b": [1022.36, 506.22], "photos": 1}, {"label": "Court glass return", "a": [1004.53, 473.5], "b": [1022.35, 473.53], "photos": 1}, {"label": "Court stone return", "a": [1023.07, 464.86], "b": [1008.2, 464.49], "photos": 1}, {"label": "Drive soffit and wall", "a": [947.31, 439.9], "b": [947.32, 459], "photos": 1}],
 views:[{"label": "Bloor slate box", "ref": "https://commons.wikimedia.org/wiki/File:Telus_Centre_For_Performance_And_Learning,_May_22_2026.jpg", "cam": [955.65, 1.62, 409.75], "look": [957.3, 9.07, 439.9], "fov": 64, "imageSize": [1280, 853]}, {"label": "Northeast dusk", "ref": "https://images.adsttc.com/media/images/5014/a61f/28ba/0d39/5000/0b1d/medium_jpg/stringio.jpg?1414421075", "cam": [1052, 13, 410], "look": [1001, 9.7, 460], "fov": 67, "imageSize": [528, 415]}, {"label": "Alexandra Gates", "ref": "https://images.adsttc.com/media/images/5014/a619/28ba/0d39/5000/0b1c/medium_jpg/stringio.jpg?1414421089", "cam": [1040, 1.65, 426], "look": [1016, 7, 453], "fov": 75, "imageSize": [528, 415]}, {"label": "Walk court", "ref": "https://images.adsttc.com/media/images/5014/a5db/28ba/0d39/5000/0b0f/medium_jpg/stringio.jpg?1414421092", "cam": [1042, 1.62, 465.5], "look": [1019, 7.54, 472.25], "fov": 54, "imageSize": [528, 557]}, {"label": "Balcony reverse", "ref": "https://images.adsttc.com/media/images/5014/a5d7/28ba/0d39/5000/0b0e/medium_jpg/stringio.jpg?1414421096", "cam": [1025.9, 1.63, 480], "look": [1024.39, 6.14, 504], "fov": 23, "imageSize": [528, 798]}, {"label": "Ihnatowycz oblique", "ref": "https://commons.wikimedia.org/wiki/File:Royal_Conservatory_of_Music_-_DSC09861.JPG", "cam": [1001.3, 1.6, 437.6], "look": [984.2, 9.72, 451.8], "fov": 91, "imageSize": [740, 555]}, {"label": "McMaster porch", "ref": "https://commons.wikimedia.org/wiki/File:RCM_December_2009.jpg", "cam": [985.56, 1.55, 438.2], "look": [985.56, 9.7, 451], "fov": 94, "imageSize": [740, 492]}, {"label": "West drive underside", "ref": "https://commons.wikimedia.org/wiki/File:Royal_Conservatory_of_Music_-_DSC09863.JPG", "cam": [947.82, 1.55, 431.2], "look": [955.2, 5.65, 440], "fov": 82, "imageSize": [740, 555]}, {"label": "Castle Memorial doors", "ref": "https://commons.wikimedia.org/wiki/File:Royal_Conservatory_of_Music_-_DSC09865.JPG", "cam": [994.95, 1.56, 443.1], "look": [1004.3, 4.37, 445.3], "fov": 79, "imageSize": [740, 555]}, {"label": "North gable", "ref": "https://commons.wikimedia.org/wiki/File:Royal_Conservatory_of_Music,_Bloor_Street,_Toronto.jpg", "cam": [1007, 1.63, 431.8], "look": [1009.75, 5.94, 441.6], "fov": 79, "imageSize": [740, 555]}],
 build(k,{parts}){
 const stone='rubble:#c4a695,#a49082',base='rubble:#c3b499,#a79a87',red='brick:#db7755,#ba6348',rust='paint:#cb6948',roof='slate:#82858b',lead='paint:#616566',pale='ashlar:#d1bf9e',dk='paint:#29252a',oak='paint:#c7603a',glass='glass:#52514a',bronze='paint:#94624a',grey='paint:#676872',ice='glass:#46605d',silver='paint:#9caeaa',warm='paint:#e3d4ae';
 const n=(x:number,z:number,w:number)=>k.edge(x,z,x+w,z);
 const e=(x:number,z:number,w:number)=>k.edge(x,z,x,z+w);
 const box=(x:number,z:number,w:number,d:number,y:number,h:number,m:string,top=lead)=>k.box({cx:x+w/2,cz:z+d/2,w,d},y,y+h,m,top);
 const fbox=k.boxF.bind(k);
 function light(f:Frame,c:number,y:number,w:number,h:number,arch=false,z=0,sur=red,panes=2,g=glass){
  k.window(f,c-w/2,y,w,h,{shape:arch?'round':'rect',surround:sur,proj:.194,sw:.115,sill:pale,glass:g,frame:dk,panes:[1,panes],z:z+.018});
 }
 function line(f:Frame,x:number,y:number,X:number,Y:number,z:number,r:number,m:string){
  const l=Math.hypot(X-x,Y-y),a=(Y-y)*r/l,b=(x-X)*r/l;
  k.quad(k.at(f,x+a,y+b,z),k.at(f,X+a,Y+b,z),k.at(f,X-a,Y-b,z),k.at(f,x-a,y-b,z),m,f.n);
 }
 function arch(f:Frame,c:number,y:number,r:number,t:number,z:number,d:number,m:string){
  const pt=(i:number,a:number,b:number)=>k.at(f,c+a*Math.cos(i*Math.PI/24),y+a*Math.sin(i*Math.PI/24),b);
  for(let i=0;i<24;i++){
   k.quad(pt(i,r,z),pt(i,r+t,z),pt(i+1,r+t,z),pt(i+1,r,z),m,f.n);
   k.quad(pt(i,r,d),pt(i,r,z),pt(i+1,r,z),pt(i+1,r,d),m);
  }
 }
 function gable(f:Frame,c:number,y:number,w:number,h:number,z:number,m:string){
  const a=k.at(f,c-w/2,y,z),b=k.at(f,c+w/2,y,z),p=k.at(f,c,y+h,z);
  k.face([a,b,p],m,f.n);
  for(const s of [-1,1]){
   line(f,c+s*(w/2+.05),y,c,y+h+.08,z+.04,.091,lead);
   k.quad(k.at(f,c+s*w/2,y,z),p,k.at(f,c,y+h,z-2.49),k.at(f,c+s*w/2,y,z-2.49),roof);
  }
  const tip=k.at(f,c,y+h,z);k.finial(tip.x,tip.y,tip.z,.51,lead);
 }
 function stairs(f:Frame,c:number,w:number,steps:number,rise:number,z:number){
  for(let i=0;i<steps;i++)fbox(f,c-w/2,.009,w,(steps-i)*rise-.009,z+i*.31,z+i*.31+.309,base);
  for(const s of [-1,1]){
   const x=c+s*w/2;
   for(let i=0;i<steps;i++)fbox(f,x-.119,.013,.238,(steps-i)*rise+.282,z+i*.31,z+(i+1)*.31-.002,base);
   const p=(i:number,j:number)=>k.at(f,x+j*.146,(steps-i)*rise+.326,z+i*.31);
   k.quad(p(0,-1),p(0,1),p(steps,1),p(steps,-1),pale);
  }
 }
 function door(f:Frame,c:number,z:number,w:number,y:number,h:number){
  fbox(f,c-w/2,y,w,h,z,z+.054,oak);
  for(const s of [-1,1]){
   for(let j=0;j<5;j++)fbox(f,c+s*w*.25-w*.2,y+.155+j*h*.19,w*.4,h*.146,z+.058,z+.087,'paint:#92422d');
   fbox(f,c+s*.094-.02,y+.79,.04,.396,z+.098,z+.163,bronze);
  }
 }
 // McMaster range, high slate roof, projecting gables and paired dormers.
 box(965.46,452.45,39.25,16.69,.012,15.868,stone);
 k.gable({cx:985.08,cz:460.8,w:39.23,d:16.7},15.894,23.693,roof,roof,.14);
 const front=n(965.46,452.45,39.25);
 fbox(front,0,.021,39.25,2.194,.012,.128,base);
 for(const y of [2.23,6.598,10.791,14.76,15.52])fbox(front,.013,y,39.22,.143,.014,.211,y===2.23?base:red);
 for(const c of [1.55,8.29,11.63,15.27,24.98,28.22,32.44]){
  light(front,c,.36,.966,1.32,false,.136,base);
  light(front,c,2.95,1.12,2.92,true,.025);
  for(const y of [7.05,11.34])light(front,c,y,1.12,2.64,false,.028);
 }
 for(const c of [4.51,13.52,20.08,26.54,35.21]){
  const central=c===20.08, w=central?5.42:3.69,proj=central?1.302:.944;
  fbox(front,c-w/2,.023,w,16.564,.006,proj,stone);
  fbox(front,c-w/2,.014,w,2.21,proj+.012,proj+.171,base);
  for(const s of [-1,1])fbox(front,c+s*(w/2-.198)-.171,2.31,.342,14.305,proj+.003,proj+.189,red);
  for(const y of [6.444,10.74,14.65,16.595])fbox(front,c-w/2-.048,y,w+.096,.173,proj+.014,proj+.228,y===14.65?lead:red);
  if(!central){
   light(front,c,.371,.929,1.35,false,proj+.171,base);
   light(front,c,2.846,1.154,2.956,true,proj+.019);
   for(let j=0;j<4;j++)fbox(front,c-.814-j*.031,5.99+j*.102,1.628+j*.062,.086,proj+.022,proj+.081+j*.033,red);
  }
  gable(front,c,16.6,w+.19,central?5.55:3.515,proj+.015,red);
  for(const x of central?[c-1.34,c,c+1.34]:[c-.692,c+.692]){
   for(const y of [7.06,11.24])light(front,x,y,1.013,2.704,false,proj+.026);
   light(front,x,15.082,.958,2.923,!central,proj+.028);
   for(let j=0;j<5;j++)fbox(front,x-.462+j*.196,9.846,.094,.603,proj+.015,proj+.136,rust);
  }
  if(central){
   arch(front,c,17.418,1.931,.232,proj+.264,proj+.046,rust);
   for(const s of [-1,0,1])light(front,c+s*1.228,18.23,.799,s? .612:1.003,true,proj+.052,rust,1,stone);
   light(front,c,20.148,.359,.749,true,proj+.058,red,1,dk);
  }
 }
 for(const c of [1.66,7.715,10.706,16.658,23.64,29.69,32.31]){
  fbox(front,c-.809,15.741,1.618,1.636,-1.957,.32,lead);
  light(front,c,15.859,.881,1.413,true,.346,base);
  gable(front,c,17.235,1.881,1.296,.387,base);
 }
 const eastRoof=e(1004.71,452.45,16.69);
 fbox(eastRoof,6.657,15.866,3.346,2.348,-1.975,.085,stone);
 for(const x of [7.652,9.008])light(eastRoof,x,16.124,.856,1.894,true,.098,red);
 gable(eastRoof,8.33,18.229,3.426,2.233,.135,red);
 for(const x of [975.56,993.84]){
  box(x,455.92,1.94,2.43,18.634,5.911,red);
  for(let j=0;j<5;j++)box(x+.015+j*.421,455.777,.178,.15,19.68,4.688,rust);
  box(x-.118,455.69,2.176,2.818,24.562,.279,red);
 }
 box(987.22,458.98,2.453,2.78,22.183,1.87,lead);
 k.pyramid({cx:988.453,cz:460.37,w:2.501,d:2.84},24.073,29.52,roof,.112);
 k.finial(988.453,29.54,460.37,1.27,dk);
 // Deep central porch. Open span with nested brick archivolts and carved capitals.
 const P=n(982.9,448.86,5.28),pc=2.64;
 for(const s of [-1,1]){
  const x=pc+s*2.041;
  fbox(P,x-.628,.016,1.256,2.468,-2.298,.229,base);
  fbox(P,x-.54,2.49,1.08,3.922,-2.273,.085,red);
  const q=k.at(P,pc+s*1.473,0,.119);
  k.ngon(q.x,q.z,.223,2.493,4.011,red,14);
  for(const [y,r] of [[2.481,.314],[2.634,.27],[3.949,.279],[4.063,.328],[4.189,.373]])
   k.ngon(q.x,q.z,r,y,y+.118,base,12);
  for(let j=0;j<7;j++){
   const p=k.at(P,x-.44+j*.145,0,.115);k.ngon(p.x,p.z,.064,4.021,4.173,base,7);
  }
 }
 const arc=Array.from({length:25},(_,i)=>k.at(P,pc+1.235*Math.cos(i*Math.PI/24),4.201+1.235*Math.sin(i*Math.PI/24),.092));
 k.face([...arc,k.at(P,1.405,5.735,.092),k.at(P,3.875,5.735,.092)],red,P.n);
 fbox(P,-.068,5.729,5.416,1.059,-2.251,.096,red);
 fbox(P,-.103,6.792,5.483,.137,-2.261,.288,rust);
 for(const x of [.07,4.546])fbox(P,x,6.934,.664,.601,-.41,.358,red);
 for(let j=0;j<10;j++){
  const x=.79+j*.412;
  fbox(P,x-.062,6.93,.124,.603,-.136,.196,base);
  if(j<9)arch(P,x+.206,7.258,.151,.074,.21,-.128,base);
 }
 for(let j=0;j<21;j++){
  const a=(j+.5)*Math.PI/21;
  line(P,pc+1.418*Math.cos(a),4.201+1.418*Math.sin(a),pc+1.715*Math.cos(a),4.201+1.715*Math.sin(a),.354,.017,red);
 }
 for(const sign of [-1,1]){
  const jamb=pc+sign*1.235;
  fbox(P,jamb+(sign<0?-.291:0),2.461,.291,1.744,-2.169,.087,red);
  const flank=k.edge(985.54+sign*2.581,448.862,985.54+sign*2.581,451.108,[sign,0]);
  light(flank,1.136,2.597,1.007,1.972,true,.014,red,1,'paint:#593632');
  for(const h of [4.04,4.199,6.511])fbox(flank,.012,h,2.222,.103,.019,.157,rust);
 }
 for(let j=0;j<3;j++)arch(P,pc,4.201,1.235+j*.165,.159,.436-j*.103,j===0?-2.148:.094,j===1?'brick:#fc9571,#ef8062':red);
 for(let i=0;i<19;i++)fbox(P,.074+i*.274,6.563,.158,.194,.103,.264,rust);
 for(const [x,y,r] of [[pc,4.289,.269],[pc-.523,4.009,.194],[pc+.523,4.009,.194]]){
  for(let j=0;j<18;j++){
   const at=(i:number)=>[x+r*Math.cos(i*Math.PI/9),y+r*Math.sin(i*Math.PI/9)];
   const a=at(j),b=at(j+1);
   line(P,a[0],a[1],b[0],b[1],-1.999,.024,oak);
  }
 }
 for(let j=0;j<7;j++){
  const a=(j+.5)*Math.PI/7;
  line(P,pc,3.752,pc+.879*Math.cos(a),3.752+.878*Math.sin(a),-2.015,.026,bronze);
 }
 for(const x of [1.967,2.412,2.868,3.313])light(P,x,2.653,.279,.864,true,-2.035,oak,1,'glass:#4a483c');
 fbox(P,-.13,7.536,5.54,.164,-2.26,.363,base);
 for(const x of [.075,4.525]){
  fbox(P,x,6.879,.679,.898,.371,.431,red);
  for(const y of [6.944,7.508,7.791])fbox(P,x-.038,y,.75,.092,.438,.521,base);
 }
 for(const x of [.256,.881,4.399,5.024]){
  const col=k.at(P,x,0,.128);
  k.ngon(col.x,col.z,.088,4.217,6.542,rust,10);
  for(const y of [4.228,4.451,6.293,6.433])k.ngon(col.x,col.z,.141,y,y+.105,base,9);
 }
 fbox(P,1.23,1.45,2.82,3.999,-2.294,-2.176,dk);
 door(P,pc,-2.164,2.029,1.452,2.382);
 arch(P,pc,3.748,.926,.079,-2.027,-2.119,oak);
 fbox(P,1.097,.015,3.085,1.429,-2.335,.177,base);
 stairs(P,pc,3.79,8,.18,.18);
 for(let j=0;j<3;j++)fbox(P,2.605,(8-3*j)*.18,.066,.847,.347+j*.93,.419+j*.93,dk);
 const hand=k.at(P,pc,2.347,.328),foot=k.at(P,pc,.973,2.697);
 for(const x of [-.025,.025]){
  const a=hand.clone().setX(hand.x+x),b=foot.clone().setX(foot.x+x);
  k.quad(a,b,b.clone().setY(.914),a.clone().setY(2.288),dk,P.u.clone().multiplyScalar(x));
 }
 // East polygonal bay and Castle Memorial.
 const bay:V2[]=[[996.63,452.4],[996.63,451.07],[998.52,449.18],[1002.82,449.18],[1004.72,451.08],[1004.72,452.4]];
 k.prism(bay,.035,16.93,stone,roof);
 for(let i=1;i<4;i++){
  const f=k.edge(...bay[i],...bay[i+1]);
  fbox(f,.005,.036,f.len-.01,2.172,.021,.112,base);
  for(const y of [6.473,10.795,14.763,16.611])fbox(f,.005,y,f.len-.01,.158,.011,.16,red);
  for(const x of i===2?[1.423,2.877]:[f.len/2])for(const y of [2.964,7.066,11.249])light(f,x,y,1.019,2.73,y<4,.029);
  if(i===2){
   fbox(f,.49,14.782,3.32,2.918,-1.448,.227,red);
   for(const x of [1.486,2.814])light(f,x,14.941,.868,2.548,true,.231);
   gable(f,2.15,17.705,3.368,2.653,.245,red);
  }
 }
 k.cone(1000.65,453.11,4.398,16.943,22.745,roof,8);
 const M=n(1008.18,441.65,14.88);
 box(1008.18,441.65,14.88,23.17,.015,9.814,stone);
 k.gable({cx:1015.62,cz:453.235,w:23.17,d:14.88,rot:Math.PI/2},9.841,14.22,roof,stone,.228);
 fbox(M,.008,.009,14.864,2.904,.019,.134,base);
 for(const x of [6.55,8.39])light(M,x,6.51,1.48,3.72,true,.021,red,1,red);
 for(let i=0;i<8;i++)light(M,3.961+i*1.025,3.69,.748,1.234,false,.023,base,1,red);
 for(let j=0;j<32;j++){
  const point=(i:number,r:number,z:number)=>k.at(M,7.47+r*Math.cos(i*Math.PI/16),11.554+r*Math.sin(i*Math.PI/16),z);
  k.quad(point(j,.491,.234),point(j,.754,.234),point(j+1,.754,.234),point(j+1,.491,.234),red,M.n);
  k.quad(point(j,.491,.234),point(j,.491,.012),point(j+1,.491,.012),point(j+1,.491,.234),rust);
 }
 k.face(Array.from({length:32},(_,i)=>k.at(M,7.47+.51*Math.cos(i*Math.PI/16),11.554+.51*Math.sin(i*Math.PI/16),.019)),rust,M.n);
 box(1015.19,443.32,.861,.966,13.655,1.349,lead);
 k.pyramid({cx:1015.62,cz:443.803,w:1.225,d:1.263},15.019,16.538,roof,.028);
 k.finial(1015.62,16.541,443.803,.593,lead);
 k.ngon(1010.744,441.684,2.259,0,2.935,base,24);
 k.ngon(1010.744,441.684,2.246,2.95,8.046,stone,24);
 const stairSlit=k.edge(1008.477,442.381,1008.477,440.981);
 for(const y of [.144,1.857])light(stairSlit,.7,y,.683,y<1?1.486:.774,false,.024,base,1);
 k.ngon(1010.744,441.684,2.312,7.862,8.044,red,24);
 k.cone(1010.744,441.684,2.363,8.054,10.45,'paint:#75887c',24);
 for(let i=-1;i<=1;i++){
  const a=i*.79;
  const win=k.edge(1010.744+2.227*Math.sin(a)-.4*Math.cos(a),441.684-2.227*Math.cos(a)-.4*Math.sin(a),1010.744+2.227*Math.sin(a)+.4*Math.cos(a),441.684-2.227*Math.cos(a)+.4*Math.sin(a));
  light(win,.4,4.223+i*.74,.449,1.047,false,.012,red,1,stone);
 }
 const C=k.edge(1003.46,447.62,1003.46,442.84);
 box(1003.46,442.84,4.724,4.78,.022,6.252,stone);
 k.gable({cx:1005.82,cz:445.23,w:4.74,d:4.78},6.29,7.874,roof,stone,.117);
 fbox(C,.003,.011,4.774,2.851,.018,.115,base);
 light(C,2.39,1.456,2.008,3.974,true,.126,red,1,oak);
 door(C,2.39,.183,1.949,1.47,2.806);
 for(let i=0;i<3;i++)arch(C,2.39,4.387,1.063+i*.151,.141,.468-i*.08,.196,red);
 for(const x of [1.014,3.766])fbox(C,x-.191,2.888,.382,1.509,.114,.419,red);
 fbox(C,1.922,5.971,.936,.556,.063,.196,base);
 stairs(C,2.39,3.194,8,.175,.178);
 for(const x of [.658,4.122]){
  fbox(C,x-.642,.031,1.284,2.479,.122,.526,base);
  fbox(C,x-.661,2.525,1.322,.158,.113,.563,pale);
 }
 for(let j=0;j<31;j++){
  const a=(j+.5)*Math.PI/31;
  line(C,2.39+1.231*Math.cos(a),4.387+1.231*Math.sin(a),2.39+1.507*Math.cos(a),4.387+1.507*Math.sin(a),.411,.017,rust);
 }
 const E=e(1023.06,441.65,23.17);
 fbox(E,.009,.008,23.146,2.941,.022,.123,base);
 for(let i=0;i<6;i++){
  const x=2.98+i*3.431;
  light(E,x,4.035,1.504,4.181,true,.021,red,3);
  if(i!==3)for(const s of [-1,1])light(E,x+s*.472,.596,.642,1.395,false,.131,base);
 }
 fbox(E,.011,9.629,23.17,.219,.012,.247,lead);
 const R=k.edge(1023.06,464.82,1008.18,464.82);
 fbox(R,.024,.021,14.816,4.067,.024,.126,base);
 for(let j=0;j<4;j++)light(R,2.1+j*.888,7.585,.571,.912,true,.048,red,1,red);
 door(R,2.725,.147,1.968,.067,2.907);
 light(R,2.725,3.029,1.951,.762,false,.13,base,1);
 const side=e(1004.71,452.45,16.69);
 for(const y of [2.874,7.016,11.19])light(side,8.38,y,1.245,2.875,y<3,.041);
 box(1004.724,463.38,3.447,5.738,.085,15.739,stone);
 const returnBay=e(1008.171,463.38,5.738);
 for(const y of [3.027,7.14,11.364,15.56])for(const x of [2.071,3.494])light(returnBay,x,y,1.029,2.608,y<4||y>15,.041);
 fbox(returnBay,1.006,15.338,3.587,2.937,-1.8,.007,red);
 gable(returnBay,2.799,18.264,3.701,2.026,.025,red);
 // Concert shell and service edges follow 762 behind the lower Bloor volume.
 const part=parts.find(q=>q.h===28.1)!;
 const ring=part.r[0],outline:V2[]=[];
 for(let i=4;i<ring.length-2;i+=2)outline.push([ring[i],ring[i+1]]);
 k.prism(outline,.005,16.78,grey,lead);
 k.prism(outline.slice(5,25),16.78,28.097,grey,lead);
 // Raised rehearsal box and the separate bearing wall. No infill in the drive.
 box(947.31,439.9,15.67,19.08,5.593,10.323,'paint:#aba7a3',lead);
 box(947.338,439.935,.731,19.031,.017,5.566,'ashlar:#514e4e');
 box(953.943,440.282,3.425,2.625,.014,5.563,pale);
 box(953.948,442.912,3.415,16.1,.014,5.561,'brick:#724b40,#5b443d');
 box(957.381,440.335,5.585,18.667,.026,5.538,glass);
 box(947.868,440.57,13.86,17.608,15.938,.695,dk);
 box(947.789,440.51,14.014,17.716,16.645,.386,grey);
 const B=n(947.31,439.9,15.67);
 fbox(B,.013,5.55,15.647,.037,-19.055,.093,dk);
 for(let j=1;j<8;j++)fbox(B,.797,5.526,5.816,.019,-j*2.19-.02,-j*2.19,lead);
 for(let i=0;i<11;i++)fbox(B,.627+1.449*i,5.61,.017,10.303,.008,.022,dk);
 for(let i=0;i<18;i++)fbox(B,.015,5.693+i*.582,15.636,.015,.01,.023,dk);
 function curtain(f:Frame,x:number,y:number,w:number,h:number,bays:number,rows:number,z:number,depth:number,trim:string,g:string){
  fbox(f,x,y,w,h,z,z+.035,g);
  for(let i=0;i<=bays;i++)fbox(f,x+w*i/bays-.042,y-.009,.084,h+.018,z+.044,z+depth,trim);
  for(let i=0;i<=rows;i++)fbox(f,x+.006,y+h*i/rows-.041,w-.012,.082,z+.047,z+depth-.035,trim);
 }
 curtain(B,11.28,8.06,4.383,5.311,3,2,.029,.344,bronze,'glass:#464749');
 box(954.08,436.455,.303,3.807,.017,.526,'brick:#995f4b,#865446');
 box(954.04,436.415,.383,3.887,.552,.079,pale);
 curtain(B,10.099,.128,5.492,5.345,4,2,-.42,.169,silver,'glass:#59534a');
 const entry=e(962.98,439.9,19.08);
 curtain(entry,.061,8.025,7.263,5.36,5,2,.017,.317,bronze,glass);
 curtain(entry,.097,.127,9.388,5.364,6,2,.014,.198,silver,glass);
 for(let j=0;j<4;j++){
  const x=4.213+j*1.109;
  fbox(entry,x,.076,1.061,2.535,.217,.273,'glass:#253230');
  fbox(entry,x+.066,1.137,.939,.056,.277,.352,pale);
  for(const dx of [.013,1.002])fbox(entry,x+dx,.076,.045,2.535,.276,.331,lead);
 }
 for(const z of [442.53,449.955])box(963.61,z,.459,.563,.017,5.521,pale);
 const western=k.edge(953.77,501.27,953.77,462.31);
 for(let i=0;i<3;i++)curtain(western,13.41-i*.97,9.21+4.18*i,7.416,1.63,5,1,.128,.268,silver,glass);
 // Walk side. The masonry foot carries a finned curtain wall and a cantilever.
 box(1004.53,469.235,3.685,9.003,.027,15.72,glass);
 box(1008.191,473.53,14.169,32.675,.007,5.632,'brick:#8d5342,#805647');
 box(1008.224,473.566,14.092,32.615,5.646,11.599,ice);
 // The projection is open beneath the rail. Stop the enclosed volume at the glazed line.
 box(998.001,501.504,11.93,5.414,.023,21.952,grey);
 box(963.21,470.117,41.259,5.629,.028,15.766,glass);
 const walk=e(1022.36,473.53,32.67),court=n(1008.191,473.53,14.169);
 curtain(walk,.039,5.792,32.568,11.409,18,4,.019,.222,silver,ice);
 curtain(court,.033,5.787,14.067,11.436,8,4,.014,.221,silver,ice);
 for(const [f,count] of [[walk,18],[court,8]] as const){
  for(let i=0;i<=count;i++){
   const x=.057+i*(f.len-.137)/count;
   fbox(f,x-.015,5.469,.031,11.953,.25,.678,'glass:#7b9390');
   fbox(f,x-.022,5.463,.044,11.962,.681,.724,silver);
   for(const y of [6.14,8.632,11.51,14.365,16.922])fbox(f,x-.084,y,.126,.047,.137,.747,lead);
  }
  fbox(f,.007,17.293,f.len-.02,.112,-.264,.369,lead);
 }
 curtain(court,1.184,2.385,12.976,2.657,7,1,.012,.193,lead,glass);
 curtain(walk,.026,2.386,5.578,2.655,3,1,.019,.19,lead,glass);
 curtain(walk,.071,.162,3.637,1.216,2,1,.021,.187,lead,glass);
 const brick='brick:#a86b58,#915f50';
 const openings:V2[][]=[];
 for(let i=0;i<12;i++){
  const x=6.752+2.205*i;
  light(walk,x,2.551,.798,2.208,false,.031,brick);
  light(walk,x,.159,.792,1.229,false,.032,brick);
  openings.push(k.outline(x-.399,2.551,.798,2.208),k.outline(x-.396,.159,.792,1.229));
 }
 const skin=(a:V2[])=>a.map(([x,y])=>k.at(walk,x,y,.247));
 k.face(skin(k.outline(5.732,.011,26.933,5.612)),brick,walk.n,openings.map(skin));
 for(const x of [5.732,32.665])fbox(walk,x-.007,.013,.014,5.611,-.008,.248,brick);
 fbox(walk,5.726,5.625,26.945,.038,-.061,.257,lead);
 curtain(court,5.784,.147,5.493,1.176,3,1,.024,.183,lead,glass);
 curtain(e(1004.53,469.26,9.13),.02,.093,8.889,15.513,4,5,.017,.181,silver,ice);
 const link=e(1008.524,469.137,4.385);
 curtain(link,.032,7.093,4.312,8.506,3,3,.034,.194,silver,ice);
 curtain(link,.066,1.445,8.495,5.433,6,2,.051,.228,lead,glass);
 for(let j=0;j<4;j++){
  const x=2.182+j*1.089;
  fbox(link,x,1.449,1.063,2.534,.237,.296,'glass:#2d3d39');
  fbox(link,x+.068,2.438,.927,.067,.305,.387,silver);
 }
 fbox(link,.013,7.017,4.352,.071,-3.788,.213,lead);
 box(1022.304,501.843,3.176,3.882,5.136,.688,'paint:#b8c6b8',lead);
 fbox(walk,28.333,5.116,3.827,.019,-.019,3.132,lead);
 // Continuous folded shoe behind the front and side rail channels.
 box(1022.386,501.684,3.228,.232,5.709,.164,lead);
 box(1025.412,501.921,.198,3.826,5.712,.159,lead);
 const rail=n(1022.421,501.829,3.06);
 curtain(rail,.016,5.838,3.021,1.131,2,1,.012,.124,silver,'glass:#93aaa3');
 curtain(e(1025.48,501.84,3.88),.025,5.836,3.811,1.128,3,1,.012,.112,silver,ice);
 for(const y of [5.308,5.632])for(let i=0;i<7;i++)fbox(rail,.117+i*.461,y,.05,.05,.063,.135,silver);
 for(let i=0;i<17;i++)fbox(rail,.056+i*.179,5.072,.05,.042,-3.866,-.026,bronze);
 const step=e(1020.211,465.027,8.27);
 stairs(step,4.231,7.763,8,.176,.009);
 for(const x of [.531,4.237,7.907]){
  for(let i=0;i<3;i++)fbox(step,x-.024,(8-3*i)*.176,.048,.927,.074+i*.93,.126+i*.93,dk);
  const a=k.at(step,x,2.35,.057),b=k.at(step,x,1.06,2.335);
  k.quad(a,b,b.clone().setY(1.002),a.clone().setY(2.292),dk,step.u);a.z-=.032;b.z-=.032;
  k.quad(a,b,b.clone().setY(1.002),a.clone().setY(2.292),dk,step.u.clone().negate());
 }
 box(1008.285,465.179,11.923,8.179,.018,1.385,base);
 // v0/v7: capped planter and low wire edge east of the drive.
 // v5: clipped foundation planting and the detached seating edge.
 // v3: low guard at the lower Walk lights. Leave the stair and path open.
 const hedgeLeaf='paint:#47582f',tipLeaf='paint:#637443';
 function clipped(x:number,z:number,len:number,count:number,y:number,radius:number){
  for(let j=0;j<count;j++){
   const cx=x+(j+.5)*len/count,cz=z+.037*Math.sin(j*4);
   k.dome(cx,cz,radius,y,.24+.045*(j%3),j%4===1?tipLeaf:hedgeLeaf,6,2);
  }
 }
 box(954.389,436.549,5.612,3.171,.006,.115,bronze,bronze);
 for(let j=0;j<4;j++)clipped(954.465,437.017+.719*j,5.431,8,.121,.461);
 for(let j=0;j<5;j++)box(954.477+j*1.359,436.427,.035,.035,.012,.302,lead);
 box(954.478,436.414,5.466,.047,.319,.032,lead);
 for(const x of [976.89,989.052]){
  box(x,450.247,5.864,.748,.01,.205,hedgeLeaf,hedgeLeaf);
  clipped(x,450.61,5.864,9,.215,.401);
 }
 box(972.562,442.231,6.873,1.036,.012,.182,bronze,bronze);
 for(const z of [442.098,443.298]){
  box(972.372,z,7.257,.223,.008,.33,pale,pale);
  box(972.343,z-.048,7.315,.321,.342,.104,pale,pale);
 }
 for(const x of [972.382,979.422])box(x,442.343,.197,.931,.013,.401,pale,pale);
 for(let i=0;i<4;i++)box(1023.406,473.764+i*.978,.037,.037,.015,.715,dk);
 for(const y of [.269,.737])box(1023.393,473.757,.057,2.993,y,.039,dk);
 for(const [x,z,r] of [[1023.429,478.577,.58],[1023.81,478.171,.445],[1023.187,478.01,.374]]){
  k.ngon(x,z,.062,.015,.406,bronze,5);
  k.dome(x,z,r,.361,.57*r+.17,hedgeLeaf,7,2);
 }
 // Raised letters in the dark frieze. Use small continuous strokes.
 const glyph:Record<string,string>={
  A:'002540 1232',B:'00053544433303 33414000',C:'451504011040',D:'00052544312000',E:'45050040 0333',F:'000545 0333',
  G:'4515040110404323',H:'0005 4045 0343',I:'0020 1015 0525',J:'45411001',K:'0005 450240',L:'050040',M:'0005224540',N:'00054045',
  O:'100104153544413010',P:'00053544423202',R:'00053544423202 2240',S:'4515040333413000',T:'0545 2520',U:'050110304145',V:'052045',W:'0510223045',X:'0540 0045',Y:'052345 2320',Z:'05450040'
 };
 function word(f:Frame,text:string,x:number,y:number,pitch:number,h:number,z:number){
  for(let i=0;i<text.length;i++)for(const stroke of (glyph[text[i]]??'').split(' ')){
   const at=(j:number)=>[x+i*pitch+Number(stroke[j])*.18*pitch,y+Number(stroke[j+1])*h/5];
   for(let j=2;j<stroke.length;j+=2){
    const a=at(j-2),b=at(j);line(f,a[0],a[1],b[0],b[1],z,(h>.48?.102:.067)*h,warm);
   }
  }
 }
 const title=k.edge(962.98,439.9,947.31,439.9,[0,-1]);
 word(title,'TELUS',2.089,6.015,.623,.52,.137);
 word(title,'CENTRE FOR PERFORMANCE AND LEARNING',5.691,6.064,.279,.334,.141);
 fbox(B,10.269,5.908,.025,.801,.037,.114,warm);
 line(title,.406,6.18,1.888,6.641,.138,.026,warm);
 line(title,.547,5.911,1.517,6.673,.141,.043,warm);
 line(title,1.516,6.669,.977,5.977,.14,.031,warm);
 const plaque=k.edge(1003.46,442.84,1003.46,447.62,[-1,0]);
 word(plaque,'CASTLE',1.983,6.344,.142,.115,.209);
 word(plaque,'MEMORIAL',1.981,6.179,.111,.111,.21);
 word(plaque,'HALL',2.132,6.013,.141,.111,.211);
 }
};
export default model;
