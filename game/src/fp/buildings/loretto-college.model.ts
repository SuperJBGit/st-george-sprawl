import { facadeInscription } from '../kit/facadeInscription';
import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';

const model:BuildingModel={
 name:'Loretto College',overlay:true,
 facades:[
  {label:'St Mary residence',a:[1419.15,666.05],b:[1483.8,666.35],photos:4},
  {label:'West driveway return',a:[1419.38,647.16],b:[1419.15,666.05],photos:2},
  {label:'East lane buff return',a:[1486.61,660.72],b:[1486.64,666.93],photos:2}
 ],
 views:[
  {"label":"St Mary central bays","ref":"https://thetorontoblog.com/wp-content/uploads/2011/02/Loretto-College-2010_12_4-IMG_8872.jpg","cam":[1449.1286,1.65,698.1927],"look":[1449.729,3.8436,688.2107],"fov":53.3912,"imageSize":[518,388]},
  {"label":"Street oblique","ref":"https://thetorontoblog.com/wp-content/uploads/2011/02/Loretto-College-2010_12_4-IMG_8875.jpg","cam":[1404.641,1.65,686.897],"look":[1412.3598,5.1913,680.5393],"fov":66.0897,"imageSize":[518,388]},
  {"label":"West drive","ref":"https://thetorontoblog.com/wp-content/uploads/2011/02/Loretto-College-77-Charles-2010_12_4-IMG_88741.jpg","cam":[1403.1306,1.65,689.3383],"look":[1407.6072,4.3329,680.3963],"fov":62.8318,"imageSize":[518,388]},
  {"label":"Owner vestibule, survey left panel","ref":"https://stmikes.utoronto.ca/wp-content/uploads/2024/06/LORETTO_SURVEY-1.png","cam":[1440.1122735720558,1.65,689.2686062364928],"look":[1444.7232032687748,4.24227933104936,680.3950879189417],"fov":32.2717537803968,"imageSize":[840,635]},
  {"label":"Owner crest from east","ref":"https://stmikes.utoronto.ca/wp-content/uploads/2026/10/IMG_7539-scaled.jpg","cam":[1480.9387833227865,1.65,676.8886877797614],"look":[1471.2233611426232,3.1664022349082117,674.520023206381],"fov":25.67982633273507,"imageSize":[900,600]},
  {"label":"Southeast lane cap","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=8uR7dBIBRykIaJeQkd3ggw&heading=327&pitch=3&fov=75","cam":[1487.02,2.46,680.02],"look":[1483.24,3.13,667.24],"fov":75,"imageSize":[1280,720]},
  {"label":"Southeast drive reverse","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=8uR7dBIBRykIaJeQkd3ggw&heading=294&pitch=0&fov=78","cam":[1487,2.48,679.48],"look":[1473.1,2.48,667.83],"fov":78,"imageSize":[1280,720]},
  {"label":"April stairs","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Lk1sSIL6hpoxs-i4YxZcOA&heading=350&pitch=0&fov=72","cam":[1454,2.48,681.74],"look":[1455.53,2.48,667.17],"fov":72,"imageSize":[1280,720]},
  {"label":"West approach","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=oHDbSXzPwoTvA25QF3Yq_g&heading=35&pitch=0&fov=75","cam":[1402.4,2.68,682.1],"look":[1420.54,2.68,667.01],"fov":75,"imageSize":[1280,720]},
  {"label":"August garden","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=4JUNnozq_mZc-F3NBhHlUA&heading=350&pitch=0&fov=75","cam":[1454,2.48,681.74],"look":[1455.53,2.48,667.17],"fov":75,"imageSize":[1280,720]},
  {"label":"April lane","cam":[1487,2.48,679.48],"look":[1488.26,2.895,667.8],"fov":57,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=8uR7dBIBRykIaJeQkd3ggw&heading=350&pitch=2&fov=57"},
  {"label":"2011 addition","cam":[1487.01,2.43,680.32],"look":[1488.35,2.87,667.8],"fov":75,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=X5SZyoCJjJlj3BFI08t4jw&heading=350&pitch=2&fov=75"},
  {"label":"2009 before addition","cam":[1484.45,2.42,679.76],"look":[1485.78,2.84,667.8],"fov":75,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=G2iDgujW9mIqCQoUOpU23g&heading=350&pitch=2&fov=75"},
  {"label":"Summer lane","cam":[1487.56,2.45,679.75],"look":[1488.87,2.88,667.8],"fov":75,"imageSize":[960,640],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=S0s2NqYOqT6-xYPCyClGMw&heading=350&pitch=2&fov=75"},
  {"label":"East entry from west","cam":[1477,1.2,671.81],"look":[1484,2,667.42],"fov":76,"imageSize":[960,640]},
  {"label":"East entry return","cam":[1489.3,1.2,669.9],"look":[1484.2,2,667.5],"fov":81,"imageSize":[960,640]},
  {"label":"Cap underside","cam":[1484.75,0.89,669.9],"look":[1484.86,3.05,667.61],"fov":88,"imageSize":[960,640]},
  {"label":"Lane northward","cam":[1489.43,1.15,668.93],"look":[1486.7,4.1,661.41],"fov":75,"imageSize":[960,640]},
  {"label":"Lane reverse","cam":[1489.61,1.18,656.94],"look":[1486.4,3.2,666.4],"fov":76,"imageSize":[960,640]},
  {"label":"St Mary east approach","cam":[1467,1.17,674.88],"look":[1452,3.1,666.71],"fov":77,"imageSize":[960,640]},
  {"label":"St Mary west approach","cam":[1435,1.17,675.12],"look":[1452,3.1,666.74],"fov":75,"imageSize":[960,640]},
  {"label":"West drive turn","cam":[1416.33,1.16,669.12],"look":[1419.72,3.36,664.71],"fov":82,"imageSize":[960,640]},
  {"label":"Central crest from below","cam":[1451.62,2.02,671.55],"look":[1451.51,5,666.99],"fov":74,"imageSize":[960,640]},
  {"label":"North registration only","cam":[1441,1.41,639.9],"look":[1455,6.7,642.55],"fov":77,"imageSize":[960,640]}
],
 build(k){
  const [S,W]=model.facades!.map(({a,b})=>k.edge(...a,...b, a[1]>660?[0,1]:[-1,0]));
  const brick='brick:#af765c,#a16e5b',sand='paint:#c6b69c',stone='paint:#dfd1b3',metal='paint:#463d34',
   glass='glass:#49433c',black='paint:#342e29',blue='paint:#303668',white='paint:#f1e6cc';
  function wall(f:Frame,depth:number,offset:number){
   const x=-offset,l=f.len+offset;
   k.boxF(f,x,.005,l,3.317,-.186,depth,sand);
   k.boxF(f,x,3.327,l,16.945,-.196,depth-.016,brick);
   if(f===S)for(const [u,v] of [[x-.01,f.len/2-2.486],[f.len/2+2.486,f.len+.015]])k.boxF(f,u,3.228,v-u,.108,depth+.004,depth+.128,stone);
   k.boxF(f,x-.018,20.281,l+.046,.156,-.251,depth+.136,metal);
  }
  wall(S,.61,.556);wall(W,.555,0);
  k.boxF(W,W.len,.013,.609,3.19,.536,.563,sand);
  k.boxF(W,W.len+.001,3.34,.581,16.932,.529,.545,brick);
  k.boxF(W,W.len+.002,3.232,.734,.107,.557,.682,stone);
  type Opening=[number,number,number,number];
  const south:Opening[]=[],west:Opening[]=[],base:Opening[]=[];
  function light(f:Frame,x:number,y:number,w:number,h:number,d:number,kind:number){
   const a=x-w/2,frame=kind===0?black:'paint:#675e4d';
   (kind===0?base:f===S?south:west).push([a,y,w,h]);
   k.boxF(f,a,y,w,h,d+.008,d+.036,kind===0?'paint:#292723':glass);
   for(const t of [a,a+w-.051])k.boxF(f,t,y,.051,h,d+.039,d+.117,frame);
   for(const t of kind===1?[.02,.20,.81,.98]:[.02,.248,.98])
    k.boxF(f,a+.002,y+t*h-.026,w-.004,.052,d+.038,d+.099,frame);
   if(kind!==1)k.boxF(f,x-.028,y+.019,.056,h-.038,d+.041,d+.105,frame);
   for(const t of [a-.086,a+w])k.boxF(f,t,y-.01,.086,h+.013,d-.003,d+.194,kind===0?sand:brick);
   k.boxF(f,a-.095,y+h+.005,w+.19,.091,d-.002,d+.198,kind===0?sand:brick);
   k.boxF(f,a-.114,y-.081,w+.228,.078,d+.005,d+.282,kind===0?stone:metal);
  }
  const mid=S.len/2;
  for(let i=0;i<22;i++){
   const x=mid+(i-10.5)*2.92;
   for(const y of [10.83,13.985,17.14])light(S,x,y,1.412,1.747,.605,2);
   if(Math.abs(x-mid)>10.62){
    for(const y of [3.449,7.139])light(S,x,y,1.347,2.673,.606,2);
    light(S,x,.491,i===21?.949:1.298,1.571,.617,0);
   }
  }
  for(const sign of [-1,1])for(const x of [6.608,8.732])
   light(S,mid+sign*x,.711,1.04,1.211,.617,0);
  for(let i=0;i<12;i++){
   const x=mid+(i-5.5)*1.668;
   light(S,x,7.448,.748,2.418,.607,1);
   if(Math.abs(x-mid)>2.95)light(S,x,3.446,.747,2.689,.608,1);
  }
  for(const x of [5.51,8.258,11.006]){
   for(const y of [10.831,13.986,17.141])light(W,x,y,1.403,1.716,.548,2);
   light(W,x,7.143,1.291,2.654,.549,2);
   if(x!==8.258)light(W,x,3.451,1.132,2.671,.547,2);
  }
  function skin(f:Frame,x:number,w:number,y:number,h:number,z:number,mat:string,holes:Opening[]){
   const rect=([t,u,dx,dy]:Opening)=>[k.at(f,t,u,z),k.at(f,t+dx,u,z),k.at(f,t+dx,u+dy,z),k.at(f,t,u+dy,z)];
   k.face(rect([x,y,w,h]),mat,f.n,holes.map(rect));
   for(const t of [x,x+w])k.quad(k.at(f,t,y,z),k.at(f,t,y+h,z),k.at(f,t,y+h,z-.29),k.at(f,t,y,z-.29),mat,f.u.clone().multiplyScalar(t===x?-1:1));
   k.quad(k.at(f,x,y+h,z),k.at(f,x+w,y+h,z),k.at(f,x+w,y+h,z-.29),k.at(f,x,y+h,z-.29),mat);
  }
  south.push([mid-2.476,3.352,4.952,2.947]);
  west.push([7.333,3.341,1.852,.547]);
  skin(S,-.758,S.len+.761,3.338,16.937,.812,brick,south);
  skin(W,0,W.len+.812,3.339,16.935,.755,brick,west);
  skin(S,-.749,S.len+.752,.008,3.219,.819,sand,[...base,[mid-2.476,2.289,4.952,.933]]);
  boxTrim();
  function boxTrim(){
   k.boxF(S,mid-2.49,3.211,4.98,.179,.837,.855,'paint:#272824');
   for(const x of [-2.433,-1.142,0,1.142,2.433])k.boxF(S,mid+x-.04,3.197,.08,.207,.858,.877,stone);
  }
  skin(W,.002,W.len+.82,.009,3.218,.754,sand,[[7.331,.954,1.856,2.269]]);
  for(const [f,x,width,z] of [[S,-.767,S.len+.775,.821],[W,-.002,W.len+.823,.764]] as const){
   k.boxF(f,x,20.279,width,.154,z-.113,z+.069,metal);
   if(f===S)for(const [u,v] of [[x,mid-2.488],[mid+2.488,x+width]])k.boxF(f,u,3.231,v-u,.104,z-.099,z+.045,stone);
   else for(const [a,b] of [[.002,7.236],[9.282,W.len+.819]])k.boxF(f,a,3.227,b-a,.111,z-.199,z+.043,stone);
  }
  const box=(x:number,y:number,w:number,h:number,z:number,b:number,m:string)=>k.boxF(S,mid+x,y,w,h,z,b,m);
  // Threshold is raised above the City street datum.
  box(-2.481,2.288,4.962,4.129,.619,.697,'paint:#272824');
  for(const x of [-2.433,-1.142,0,1.142,2.433])box(x-.04,2.291,.08,x===0?3.247:3.987,.704,.825,stone);
  for(const y of [2.321,5.564,6.323])box(-2.428,y,4.856,.083,.707,.831,stone);
  const glyphs:Record<string,string[]>={
   L:['100','100','100','100','111'],O:['111','101','101','101','111'],
   R:['110','101','110','101','101'],E:['111','100','110','100','111'],
   T:['111','010','010','010','010'],C:['111','100','100','100','111'],
   G:['111','100','101','101','111']
  };
  for(const [i,ch] of [...'LORETTO COLLEGE'].entries()){
   const rows=glyphs[ch];
   if(!rows)continue;
   rows.forEach((row,j)=>[...row].forEach((pixel,t)=>{
    if(pixel==='1')box(-.956+i*.129+t*.031,5.94-j*.027,.029,.025,.834,.842,'paint:#c7a664');
   }));
  }
  for(const side of [-1,1]){
   const x=side*2.59;
   box(x-.122,2.282,.244,4.278,.608,1.423,stone);
   const p=k.at(S,mid+x,0,1.422);k.ngon(p.x,p.z,.136,2.282,6.551,stone,14);
   box(x-.152,6.401,.304,.113,.627,1.455,metal);
   box(side*3.173-.128,4.51,.256,1.524,.627,.891,black);
   box(side*3.173-.088,4.599,.176,1.341,.895,1.005,'paint:#fae99c');
   box(side*3.173-.103,5.205,.206,.034,1.009,1.024,metal);
   box(side*5.012-.317,3.95,.634,2.029,.822,.881,blue);
   for(const sign of [-1,1])box(side*5.012+sign*.069-.052,5.297,.104,.153,.889,.902,sign>0?white:stone);
   for(const r of [5.087,5.027])box(side*5.012-.121,r,.242,.026,.892,.909,stone);
   box(side*5.012-.224,5.212,.448,.055,.886,.905,white);
   box(side*.164-.026,3.499,.052,.73,.836,.914,metal);
  }
  box(-2.731,6.278,5.462,.247,.639,1.433,stone);
  box(-2.763,6.529,5.526,.071,.622,1.577,'metal:#83a9ac');
  for(let i=0;i<12;i++){
   const t=i*Math.PI/12;
   const pt=(x:number,u:number)=>k.at(S,mid+x,6.402+.132*Math.cos(u),1.431+.132*Math.sin(u));
   k.quad(pt(-2.723,t),pt(2.723,t),pt(2.723,t+Math.PI/12),pt(-2.723,t+Math.PI/12),stone);
  }
  for(const x of [-1.22,1.22])box(x,6.241,.032,.036,.74,1.403,metal);
  for(const x of [-2.648,2.648])for(const y of [4.266,5.202]){
   box(x-.139,y,.278,.016,.841,1.478,'paint:#827868');
  }
  for(const x of [-1.668,1.668]){
    box(x-.041,9.635,.082,.104,.82,1.032,stone);
    box(x-.063,9.657,.126,.062,1.036,1.134,metal);
  }
  // Quartered plaque and the paired circular decals.
  box(-.333,6.746,.666,.646,.821,.875,stone);
  for(const s of [-1,1])for(const r of [-1,1])
   box(s*.145-.137,7.064+r*.138-.13,.274,.26,.878,.896,s===r?'paint:#81a4aa':white);
  box(-.163,7.094,.031,.184,.901,.918,black);
  box(-.212,7.189,.131,.029,.901,.921,black);
  for(const [x,y] of [[.103,7.14],[.157,7.111],[.211,7.147],[.114,6.868],[.172,6.877],[-.204,6.899],[-.101,6.892]])
   box(x,y,.026,.097,.902,.924,metal);
  for(const sign of [-1,1]){
   const point=(a:number,r:number)=>k.at(S,mid+sign*1.783+r*Math.cos(a),4.858+r*Math.sin(a),.776);
   for(let j=0;j<32;j++){
    const a=j*Math.PI/16,b=a+Math.PI/16;
    k.quad(point(a,.298),point(a,.328),point(b,.328),point(b,.298),white,S.n);
   }
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,b=a+.19;
    k.quad(point(a,.23),point(a,.249),point(b,.249),point(b,.23),white,S.n);
   }
   for(const [x,y] of [[0,0],[-.104,.081],[.104,.081],[0,-.114]])box(sign*1.783+x-.025,4.858+y,.05,.046,.749,.781,white);
  }
  function approach(f:Frame,c:number,w:number,level:number,steps:number,start:number,run:number,baseY=0){
   const rise=(level-baseY)/steps;
   k.boxF(f,c-w/2,baseY+.003,w,level-baseY-.003,.56,start,sand);
   for(let i=0;i<steps-1;i++)k.boxF(f,c-w/2,baseY+.011,w,level-(i+1)*rise-baseY-.011,start+i*run,start+(i+1)*run-.003,slabMat);
   for(const s of [-1,1]){
    const x=c+s*(w/2-.103);
    for(let i=0;i<steps;i++)k.boxF(f,x-.023,level-i*rise-.03,.046,1.025,start+i*run-.024,start+i*run+.024,black);
    const pt=(i:number,dy:number,dx:number)=>k.at(f,x+dx,level-i*rise+.985+dy,start+i*run);
    for(const dx of [-.033,.033])k.quad(pt(0,0,dx),pt(steps-1,0,dx),pt(steps-1,.067,dx),pt(0,.067,dx),black,f.u.clone().multiplyScalar(Math.sign(dx)));
    for(const y of [0,.067])k.quad(pt(0,y,-.033),pt(0,y,.033),pt(steps-1,y,.033),pt(steps-1,y,-.033),black);
   }
  }
  const slabMat='paint:#ada491';
  // Keep the 5 m service drive open. The game has no raised drive
  // datum, so the two side runs absorb the rise along the entrance wall.
  const reach=2.185;
  box(-2.282,.011,4.564,2.195,.559,reach,sand);
  for(let j=0;j<3;j++)box(-2.28,.914+.419*j,4.56,.017,reach+.005,reach+.021,slabMat);
  box(-2.306,2.215,4.612,.071,.554,reach+.071,slabMat);
  for(const side of [-1,1]){
    const p=k.at(S,mid+side*2.286,0,.847),q=k.at(S,mid+side*2.286,0,reach);
    const stairs=k.edge(p.x,p.z,q.x,q.z,[S.u.x*side,S.u.z*side]);
    const width=stairs.len,run=.259,n=12,rise=2.286/n;
    for(let j=0;j<n;j++){
      k.boxF(stairs,0,.012,width,(n-j)*rise-.014,j*run,j*run+run-.001,slabMat);
      k.boxF(stairs,width-.065,(n-j)*rise-.019,.034,.929,j*run,j*run+.036,metal);
    }
    const rail=(j:number,dy:number,dx:number)=>k.at(stairs,width-.048+dx,(n-j)*rise+.908+dy,j*run);
    for(const dx of [-.029,.029])k.quad(rail(0,0,dx),rail(n,0,dx),rail(n,.059,dx),rail(0,.059,dx),metal,stairs.u.clone().multiplyScalar(Math.sign(dx)));
    k.quad(rail(0,.059,-.029),rail(0,.059,.029),rail(n,.059,.029),rail(n,.059,-.029),metal);
    k.quad(rail(0,0,-.029),rail(n,0,-.029),rail(n,0,.029),rail(0,0,.029),metal);
  }
  for(let i=0;i<=26;i++)box(-2.276+i*.174,2.292,.026,.91+.261*Math.sin(i*Math.PI/26),2.118,2.152,metal);
  for(let j=0;j<26;j++){
   const pt=(i:number,h:number)=>k.at(S,mid-2.276+i*.174,3.19+.261*Math.sin(i*Math.PI/26)+h,2.166);
   k.quad(pt(j,0),pt(j+1,0),pt(j+1,.055),pt(j,.055),metal,S.n);
  }
  box(-2.307,2.417,4.614,.036,2.105,2.163,metal);
  // Rocks banked against the landing between the stair runs.
  for(let i=0;i<9;i++){
   const q=k.at(S,mid-1.96+.49*i,0,2.312);
   const peak=.483+.143*Math.sin(i*2.3);
   const rock=(j:number,r:number,y:number)=>q.clone().set(q.x+r*Math.cos(j*Math.PI/3+i),y+.056*Math.cos(j*Math.PI/3+i),q.z+r*.71*Math.sin(j*Math.PI/3+i));
   for(let j=0;j<6;j++){
    const a=rock(j,.42,.027),b=rock(j+1,.42,.027),c=rock(j+1,.294,peak),d=rock(j,.294,peak);
    k.quad(b,a,d,c,'paint:#938977');
    k.face([c,d,rock(0,0,peak+.236)],slabMat);
   }
   k.dome(q.x,q.z-.122,.274,peak+.025,.289,'paint:#445431',6,2);
  }
  // LC-S1 lower stair. The base map has no second grade datum.
  // Keep the drive level and compress the risers inside its southern verge.
  for(let i=0;i<7;i++){
   const z=7.675+i*.219,h=.069*(7-i);
   box(-.981,.003,1.962,h-.003,z,z+.216,slabMat);
   box(-.975,h+.001,1.95,.007,z+.161,z+.214,'paint:#d9b65e');
   box(-1.043,.008,.041,h+.948,z+.036,z+.079,black);
   for(const x of [-1.208,.992])box(x,.006,.212,h+.11,z,z+.217,sand);
  }
  const railPoint=(a:number,y:number,x:number)=>k.at(S,mid-1.025+x,1.417-.069*a+y,7.721+a*.219);
  for(const x of [-.028,.028])k.quad(railPoint(0,0,x),railPoint(6,0,x),railPoint(6,.061,x),railPoint(0,.061,x),black,S.u.clone().multiplyScalar(x));
  for(const y of [0,.061])k.quad(railPoint(0,y,-.028),railPoint(0,y,.028),railPoint(6,y,.028),railPoint(6,y,-.028),black);

  // Garden in the verge only. Leave the two path crossings free.
  for(const [x,w] of [[-3.368,2.124],[1.231,2.084],[-11.09,4.78],[6.019,5.129],[13.04,6.62],[20.261,4.876],[-21.4,9.008],[-25.7,3.929]]){
   box(x,.014,w,.195,7.811,8.997,'paint:#536148');
   for(let i=0;i<Math.floor(w/.656);i++){
    const pt=k.at(S,mid+x+.39+i*.656,0,8.429+.083*Math.sin(i*3.7));
    const stoneFace=i%3!==1;
    const r=.432+.042*Math.cos(i),h=.315+.151*Math.sin(i*1.57);
    const ring=(j:number,f:number,y:number)=>{
     const a=j*Math.PI/4,radius=r*f*(1+.15*Math.sin(3*j+i));
     return pt.clone().set(pt.x+radius*Math.cos(a),y+.073*Math.sin(j*4+i),pt.z+radius*Math.sin(a));
    };
    const tint=stoneFace?'paint:#938977':i%2?'paint:#445431':'paint:#4f603d';
    for(let j=0;j<8;j++){
     const a=ring(j,1,.108),b=ring(j+1,1,.108),c=ring(j+1,.76,h),e=ring(j,.76,h);
     k.quad(b,a,e,c,tint);
     k.face([c,e,ring(0,0,h+.179)],tint);
    }
   }
  }
  // Tree visible in April at the east edge of the central rock garden.
  const sap=k.at(S,mid+6.543,0,8.342);
  k.ngon(sap.x,sap.z,.069,.029,3.954,'paint:#695342',7);
  const leaves='paint:#596a38';
  for(const sign of [-1,1]){
    const a=mid+6.543,b=a+sign*.764;
    const pt=(x:number,y:number,z:number)=>k.at(S,x,y,z);
    for(const z of [8.311,8.375])k.quad(pt(a,2.24,z),pt(a,2.416,z),pt(b,3.823,z),pt(b,3.72,z),'paint:#695342');
    k.dome(sap.x+sign*.563,sap.z,1.427,3.101,2.018,leaves,8,3);
  }
  k.dome(sap.x,sap.z,1.428,3.824,2.486,leaves,8,3);
  // LC-E1 freestanding bollard beyond the shared drive.

  k.ngon(1486.734,670.538,.139,.008,1.064,slabMat,9,slabMat);
  // Flagstones interspersed with lower groundcover on the street side.
  for(const [x,w] of [[-3.21,1.964],[1.32,1.895],[6.098,4.927],[-10.882,4.136],[20.584,4.344]]){
   for(let j=0;j<Math.floor(w/.438);j++){
    const q=k.at(S,mid+x+.185+j*.438,0,8.851);
    k.ngon(q.x,q.z,.216,.017,.173+.058*(j%3),'paint:#938977',6,slabMat,.31*j);
    k.dome(q.x,q.z-.51,.287,.281,.156+.071*(j%3),'paint:#4f603d',6,2);
   }
  }
  for(const x of [20.453,23.815])box(x,.011,.101,1.585,8.689,8.798,black);
  box(20.377,.661,3.638,.987,8.809,8.917,'paint:#303e39');
  box(20.484,1.111,3.405,.021,8.923,8.947,stone);
  facadeInscription(k,S,'LORETTO COLLEGE',mid+22.136,.851,.152,8.964,stone,.155,.013);
  facadeInscription(k,S,'UNIVERSITY OF ST MICHAELS COLLEGE',mid+22.17,1.287,.094,8.968,stone,.096,.009);
  // LC-E1/E2. Fold the buff skin round the last few metres only.
  // LC-E1 shows the plain enclosure on this side of the lane. City
  // 1494 and 1956 share this terminal contour. Leave the north jog alone.
  const E=k.edge(1486.61,660.72,1486.64,666.93,[1,0]);
  const buff='paint:#c0a484';
  k.boxF(E,-.012,.008,6.403,13.509,-.051,.172,buff);
  k.boxF(E,-.024,13.43,6.447,.133,-.17,.207,metal);
  const end=S.len+2.814;
  k.boxF(S,end-3.944,3.131,4.136,10.375,.511,.781,buff);
  k.boxF(S,end-3.977,13.431,4.201,.129,.508,.813,metal);
  k.boxF(S,end-3.892,.024,3.995,3.103,.529,.788,sand);
  const atEnd=(x:number,y:number,w:number,h:number,z:number,Z:number,m:string)=>k.boxF(S,end+x,y,w,h,z,Z,m);
  for(let j=0;j<3;j++)atEnd(-3.918+j*.012,3.469+j*3.227,4.066,.026,.79,.806,'paint:#958068');
  atEnd(-3.465,.029,3.592,3.066,.811,.86,'paint:#68533e');
  atEnd(-2.947,.056,2.504,2.931,.868,.899,'glass:#393b37');
  for(const x of [-2.967,-1.702,-.498])atEnd(x,.067,.074,2.923,.902,.985,black);
  for(const y of [.103,.321,2.459,2.898])atEnd(-2.948,y,2.487,.074,.909,.977,black);
  atEnd(-1.655,1.063,1.186,.055,.981,1.01,metal);

  for(const x of [-3.636,-.366])atEnd(x,.011,.481,3.107,.783,2.071,sand);
  atEnd(-3.887,3.098,4.109,.251,.716,2.423,stone);
  atEnd(-3.928,3.355,4.193,.095,.718,2.464,metal);
  const lamp=k.at(S,end-1.786,0,1.727);
  k.ngon(lamp.x,lamp.z,.159,3.024,3.099,metal,10);
  k.face(Array.from({length:12},(_,i)=>lamp.clone().set(lamp.x+.121*Math.cos(i*Math.PI/6),3.015,lamp.z+.121*Math.sin(i*Math.PI/6))),white,lamp.clone().set(0,-1,0));
  atEnd(-3.147,.012,2.772,.086,1.009,3.312,slabMat);
  atEnd(-.406,2.389,.411,.226,2.128,2.173,'paint:#73352b');
  for(let i=0;i<3;i++)atEnd(-3.661,1.188+.618*i,.466,.014,2.075,2.091,slabMat);
  atEnd(-.34,.008,.449,3.166,2.077,2.126,sand);
  // April 2026 and August 2011. The transom is divided above the pair.
  atEnd(-2.926,1.043,1.196,.047,1.002,1.051,metal);
  atEnd(-2.925,.121,2.408,.197,1.003,1.047,'paint:#665d50');
  for(const u of [-1.869,-1.523])atEnd(u,.933,.044,.38,1.061,1.129,metal);
  atEnd(-3.872,3.274,4.084,.065,2.43,2.471,'paint:#8b8476');
  atEnd(-3.138,.017,2.663,.056,3.325,4.012,slabMat);
  for(const z of [3.39,3.79])atEnd(-3.121,.074,2.629,.013,z,z+.022,metal);
  atEnd(-3.274,.16,.091,.854,2.138,2.18,'paint:#929d86');
  // Wall-mounted rectangular fixture with short angled bracket, by the brick return.
  atEnd(-4.519,6.17,.224,.19,.615,.921,white);
  atEnd(-4.708,6.203,.406,.129,.924,1.082,white);
  atEnd(-4.705,6.215,.073,.094,1.083,1.102,black);
  for(const y of [3.473,6.702,9.927])k.boxF(E,.041,y,6.26,.023,.177,.188,'paint:#99866b');
  const yellow='paint:#dfb43b';
  atEnd(-3.817,.023,.167,.119,1.034,3.182,yellow);
  atEnd(-4.277,.017,.621,.129,3.19,3.32,yellow);
  // Low masonry light wells and the open iron guards, short of the garage curb.
  for(const [l,r] of [[-29.66,-5.651],[5.689,31.207]]){
   box(l,.017,r-l,.212,1.376,1.503,slabMat);
   for(const y of [.335,1.298])box(l,y,r-l,.036,1.407,1.451,black);
   const n=Math.ceil((r-l)/.254);
   for(let j=0;j<=n;j++)box(l+j*(r-l)/n-.013,.236,.026,1.146,1.412,1.443,black);
   for(let j=0;j<5;j++)box(r-.049,.244,.032,1.113,.865+j*.127,.899+j*.127,black);
   box(r-.05,1.303,.047,.039,.821,1.397,black);
  }
  // LC-W1. Three yellow posts outside the drive and a small service manifold.
  for(const x of [15.245,16.399,17.548]){
   const q=k.at(W,x,0,1.524);k.ngon(q.x,q.z,.098,.007,1.121,yellow,9,yellow);
  }
  for(const x of [15.654,16.274,17.074])k.boxF(W,x,.015,.079,1.331,.936,1.017,metal);
  k.boxF(W,15.644,1.349,1.521,.087,.929,1.025,metal);
  k.boxF(W,15.958,.694,.679,.426,.782,1.139,slabMat);
  approach(W,8.258,2.228,.956,5,1.133,.215);
  k.boxF(W,7.343,.957,1.83,2.904,.571,.781,'paint:#4e443a');
  for(const x of [7.228,9.18])k.boxF(W,x,1.012,.11,3.036,.559,1.096,stone);
  k.boxF(W,8.986,2.142,.053,.335,.794,.873,metal);
  k.boxF(W,7.15,4.368,.23,.319,.764,.967,black);
  k.boxF(W,7.18,4.395,.17,.225,.974,1.001,stone);
  k.boxF(W,15.664,5.985,.23,.311,.761,.94,metal);
  k.boxF(W,15.683,5.944,.191,.083,.797,.925,stone);
  k.boxF(W,7.217,3.864,2.086,.178,.567,1.113,stone);
 }
};
export default model;
