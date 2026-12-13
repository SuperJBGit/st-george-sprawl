import type {Kit,Frame} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

// August 2026 retention at 189 and 191 College. Coordinator must bind the
// obsolete unnamed City part 2991 to this name for the open apertures.
const brick='brick:#df835f,#c67a62',burnt='brick:#bb6547,#bb7250',stone='paint:#c2a886',steel='paint:#504e49';
const metal='paint:#939486',wood='paint:#987454',green='paint:#474040',pale='paint:#ccc3ad';
function build(k:Kit){
  const n=k.edge(810.4,1460.42,822.2,1460.42,[0,-1]);
  // A beam with four longitudinal faces and closed ends in the local elevation.
  function member(f:Frame,x:number,y:number,X:number,Y:number,r:number,b:number,d:number,m:string){
    const len=Math.hypot(X-x,Y-y),a=(Y-y)*r/len,c=(x-X)*r/len;
    const pts=(z:number)=>[[x-a,y-c],[x+a,y+c],[X+a,Y+c],[X-a,Y-c]].map(([u,v])=>k.at(f,u,v,z));
    const p=pts(b),q=pts(d);
    k.face(p,m,f.n.clone().negate()); k.face(q,m,f.n);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      k.quad(p[i],p[j],q[j],q[i],m,p[i].clone().add(p[j]).multiplyScalar(.5).sub(k.at(f,(x+X)/2,(y+Y)/2,b)));
    }
  }
  function aperture(f:Frame,a:number,w:number,y:number,h:number,sill:number,head:number,margin:number,m:string){
    const opening=w-2*margin;
    // No backing plane, both jambs and intrados have real thickness.
    k.boxF(f,a,y,w,sill-y,-.306,.002,m);
    for(const t of [a,a+w-margin])k.boxF(f,t,sill,margin,head-sill,-.305,0,m);
    k.boxF(f,a,head,w,y+h-head,-.307,.004,m);
    k.boxF(f,a+margin-.073,sill-.086,opening+.146,.101,-.282,.125,stone);
    k.boxF(f,a+margin-.048,head+.016,opening+.096,.133,.006,.071,burnt);
  }
  function triangle(f:Frame,x:number,half:number,base:number,peak:number,d:number,b:number,m:string){
    const tri=(z:number)=>[k.at(f,x-half,base,z),k.at(f,x+half,base,z),k.at(f,x,peak,z)];
    const p=tri(d),q=tri(b);
    k.face(p,m,f.n);k.face(q,m,f.n.clone().negate());
    for(let j=0;j<3;j++){
      const a=(j+1)%3;
      k.quad(p[j],p[a],q[a],q[j],m,p[j].clone().add(p[a]).multiplyScalar(.5).sub(k.at(f,x,base+.33,d)));
    }
  }
  function roof(f:Frame,x:number,r:number,y:number,h:number,back:number){
    for(const s of [-1,1]){
      member(f,x,y+h,x+s*r,y,.083,back,.458,green);
      member(f,x,y+h-.089,x+s*r,y-.089,.068,.296,.473,pale);
      member(f,x,y+h-.24,x+s*(r-.074),y-.137,.045,.126,.326,wood);
    }
  }
  function brace(f:Frame,a:number,b:number,y:number,h:number){
    for(const x of [a,b]){
      k.boxF(f,x-.048,y,.096,h,-.688,-.562,steel);
      for(const v of [y+.108,y+h-.166])k.boxF(f,x-.058,v,.116,.112,-.754,-.141,steel);
    }
    member(f,a,y+h-.074,b,y+.071,.054,-.749,-.67,steel);
    k.boxF(f,a-.026,y+h-.091,b-a+.052,.114,-.681,-.577,steel);
  }
  // Retained College pair. The western bay meets the separate 193–195 parcel across a gap.
  for(const c of [1.987,9.784]){
    const f=k.edge(810.4+c-1.16,1459.21,810.4+c+1.16,1459.21,[0,-1]);
    for(let j=0;j<2;j++)aperture(f,j*1.16,1.16,.023,8.311,4.897,7.389,.149,brick);
    aperture(f,0,2.32,8.334,1.717,8.49,9.708,.625,brick);
    triangle(f,1.16,1.326,10.051,12.061,.003,-.305,burnt);
    roof(f,1.16,2.12,8.819,3.28,-1.54);
    k.boxF(f,1.122,8.482,.076,1.244,-.242,-.159,steel);
    k.boxF(f,.452,9.76,1.416,.153,-.037,.101,stone);
    for(const s of [-1,1]){
      const side=k.edge(810.4+c+s*1.16,1459.21,810.4+c+s*1.978,1460.42,[s,-1]);
      aperture(side,0,side.len,.026,8.927,4.94,7.432,.365,brick);
      k.boxF(side,-.018,8.953,side.len+.043,.129,-.346,.162,pale);
      const cheek=k.edge(810.4+c+s*1.16,1459.21,810.4+c+s*1.16,1460.43,[s,0]);
      k.boxF(cheek,.002,8.94,1.225,1.359,-.21,.004,burnt);
    }
    brace(f,.103,2.196,4.63,5.231);
  }
  for(let j=0;j<2;j++)aperture(n,3.965+j*1.92,1.92,.03,7.95,4.907,7.31,.456,brick);
  k.boxF(n,3.957,7.98,3.886,.132,-.319,.095,stone);
  brace(n,4.014,7.756,4.512,3.355);
  const west=k.edge(810.411,1460.42,810.411,1461.61,[-1,0]);
  k.boxF(west,0,.051,1.19,8.89,-.315,.042,brick);
  const east=k.edge(822.16,1460.41,822.16,1470.45,[1,0]);
  // Henry street gable. Narrow offset openings and a standing chimney.
  k.boxF(east,0,.027,3.67,8.793,-.324,.022,brick);
  aperture(east,3.67,1.402,.037,8.783,4.72,7.157,.256,brick);
  k.boxF(east,5.072,.024,1.729,8.796,-.326,.021,brick);
  for(const y of [4.255,7.478,7.655])k.boxF(east,0,y,6.797,.063,.016,.093,burnt);
  aperture(east,3.668,1.405,8.82,1.551,8.919,10.257,.302,brick);
  // Preserve the high opening through the gable.
  for(const [x0,x1,h0,h1] of [[0,3.41,8.873,12.353],[3.41,3.668,12.353,12.09],[5.073,6.799,10.656,8.895],[3.668,5.073,12.09,10.656]]){
    const y=x0===3.668?10.371:8.82;
    const points=(d:number)=>[k.at(east,x0,y,d),k.at(east,x1,y,d),k.at(east,x1,h1,d),k.at(east,x0,h0,d)];
    const p=points(.027),q=points(-.319);
    k.face(p,brick,east.n);k.face(q,brick,east.n.clone().negate());
    for(let j=0;j<4;j++){
      const i=(j+1)%4;
      k.quad(p[j],p[i],q[i],q[j],burnt,p[j].clone().add(p[i]).multiplyScalar(.5).sub(k.at(east,(x0+x1)/2,y+.166,.027)));
    }
  }
  roof(east,3.41,3.772,8.543,3.849,-.833);
  k.boxF(east,2.97,10.994,.762,2.173,-.966,-.26,burnt);
  k.boxF(east,2.92,13.167,.864,.148,-1.025,-.214,steel);
  for(const t of [3.131,3.499])k.boxF(east,t,13.314,.159,.39,-.718,-.53,stone);
  k.boxF(east,.03,.112,.27,8.649,-.32,.061,burnt);
  brace(east,3.59,5.17,4.46,3.06);
  const offset=k.edge(821.13,1467.214,822.16,1467.214,[0,1]);
  k.boxF(offset,-.014,.043,1.052,8.752,-.299,.061,burnt);
  const bay=k.edge(822.13,1467.943,822.13,1469.743,[1,0]);
  for(const s of [-1,1]){
    const q=k.edge(822.13,1468.843+s*.9,821.13,1468.843+s*1.63,[1,s]);
    aperture(q,0,q.len,.014,8.791,4.84,7.477,.243,burnt);
    k.boxF(q,0,8.805,q.len,.115,-.319,.1,pale);
  }
  aperture(bay,0,1.8,.046,9.413,4.812,7.456,.442,brick);
  triangle(bay,.9,1.213,9.459,11.227,.014,-.316,brick);
  roof(bay,.9,2.071,8.22,3.043,-1.37);
  triangle(bay,.9,.96,9.814,11.212,.193,-.123,pale);
  for(let j=0;j<7;j++)k.boxF(bay,.071+j*.116,9.861+j*.168,1.658-j*.232,.033,.184,.218,stone);
  for(const s of [-1,1]){
    for(const v of [-1,1])member(bay,.9+s*.381,8.907,.9,8.907+v*.395,.053,.016,.089,burnt);
    const t=.9+s*.882;
    k.boxF(bay,t-.048,7.948,.096,1.752,-.168,.213,pale);
    for(let j=0;j<7;j++){
      const a=j*Math.PI/14,b=(j+1)*Math.PI/14;
      member(bay,t+s*.754*(1-Math.cos(a)),8.015+.752*Math.sin(a),t+s*.754*(1-Math.cos(b)),8.015+.752*Math.sin(b),.043,.016,.182,pale);
    }
    k.boxF(bay,t-.073,7.863,.146,.163,-.052,.234,stone);
  }
  brace(bay,.135,1.66,4.57,3.262);
  // Close the back edges of the pendant assembly below the short roof returns.
  for(const a of [-1,1]){
    const f=k.edge(822.13,1468.843+.9*a,821.12,1468.843+.9*a,[0,a]);
    k.boxF(f,0,8.835,1.021,1.061,-.182,.007,burnt);
    k.boxF(f,-.071,8.741,1.143,.111,-.088,.2,pale);
  }
  // Returning sidewalk shed with open metal truss below the Henry deck.
  k.boxF(east,-1.426,.009,11.8,3.31,.068,.142,'paint:#343133');
  k.boxF(east,-3.195,3.37,13.61,.166,.052,1.519,wood);
  k.boxF(east,-3.195,3.343,1.907,.064,-.022,.058,wood);
  for(const x of [-1.38,.01,2.7,5.39,8.08,10.29])k.boxF(east,x,.003,.057,3.37,.117,.203,metal);
  k.boxF(east,-1.328,3.315,11.71,.055,.055,.239,steel);
  for(let i=0;i<7;i++)k.boxF(east,-1.3+i*1.731,.44,1.724,.028,.141,.161,steel);
  for(let i=0;i<6;i++){
    const a=-3.137+i*2.686;
    k.boxF(east,a,.015,.062,3.62,1.341,1.408,metal);
    k.boxF(east,a-.027,3.238,.119,.132,.102,1.499,steel);
  }
  for(const y of [1.01,2.605,3.21])k.boxF(east,-3.139,y,13.49,.055,1.383,1.449,metal);
  for(let i=0;i<26;i++)member(east,-3.11+i*.516,i%2?2.635:3.214,-3.11+(i+1)*.516,i%2?3.214:2.635,.024,1.428,1.473,metal);
  // Dated sidewalk shed confined to the property edge. No posts in path 826.
  k.boxF(n,0,.012,11.8,3.361,1.232,1.369,wood);
  k.boxF(n,-.04,3.373,11.88,.167,1.131,3.386,wood);
  for(const d of [1.43,2.31,3.28])k.boxF(n,-.06,3.211,11.92,.162,d,d+.092,steel);
  for(let i=0;i<=4;i++){
    const t=.06+i*2.914;
    k.boxF(n,t,.006,.056,4.105,3.171,3.239,metal);
    k.boxF(n,t-.063,.002,.182,.044,3.108,3.298,steel);
    k.boxF(n,t-.041,3.113,.138,.098,1.364,3.335,metal);
    for(const y of [1.12,2.82,3.594])k.boxF(n,t-.021,y,.099,.093,3.137,3.286,metal);
  }
  for(const y of [1.141,2.844,3.616])k.boxF(n,0,y,11.8,.046,3.219,3.259,metal);
  // Corner soffit and independent bearing at the western terminal.
  k.boxF(n,11.68,.052,.14,3.275,1.049,1.449,wood);
  k.boxF(n,11.721,.007,.078,3.355,3.043,3.134,metal);
  const colors=['#30847d','#525164','#c48943','#40374c','#874943','#265c87','#315177','#4d6684','#795145','#594851','#847660','#263932'];
  for(let i=0;i<12;i++){
    const x=.089+i*.972;
    k.boxF(n,x,.53,.948,2.233,1.37,1.391,'paint:'+colors[i]);
    for(const [y,w] of [[.74,.61],[.89,.67],[2.49,.714]])k.boxF(n,x+.112,y,w,.044,1.392,1.401,pale);
    k.boxF(n,x+.132,1.149,.667,.933,1.392,1.402,'paint:'+colors[(i+5)%12]);
  }
}

const model:BuildingModel={name:"College and Henry southwest corner",overlay:false,build,
  facades:[{"label":"College retained bays","a":[810.4,1459.21],"b":[822.16,1459.21],"photos":2},{"label":"Henry end and pendant bay","a":[822.16,1460.41],"b":[822.16,1470.45],"photos":3},{"label":"West brink","a":[810.411,1460.42],"b":[810.411,1461.61],"photos":1}],
  views:[
  {"label":"August corner","cam":[836.7,2.53,1445.2],"look":[818.9,5.14,1454.85],"fov":118,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=3JiXj5rXRXa5iQv88ra8cQ&heading=225&pitch=6&fov=85"},
  {"label":"August College","cam":[816.92,2.49,1446.73],"look":[798.49,5.1,1454.25],"fov":112,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=gFj8GovGPsiWntmoQM9ZxA&heading=218&pitch=7&fov=80"},
  {"label":"April bay detail","cam":[830.18,2.44,1473.49],"look":[812.65,5.79,1464.66],"fov":110,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=xe0ZR-nSWnA1N-8r0BKtPw&heading=278&pitch=7&fov=86"},
  {"label":"April reverse","cam":[829.46,2.51,1484.84],"look":[812.24,5.61,1475.63],"fov":118,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=PeiXnGokvnXtGoUSbRawTA&heading=285&pitch=9&fov=89"},
  {"label":"College low","cam":[807.7,1.38,1454],"look":[818,5.38,1459.5],"fov":87,"imageSize":[960,600]},
  {"label":"Henry low","cam":[826.55,1.32,1473.4],"look":[822.3,5,1464.27],"fov":92,"imageSize":[960,600]},
  {"label":"Northwest junction","cam":[809.77,1.34,1457.1],"look":[810.74,6.15,1460.45],"fov":98,"imageSize":[960,600]},
  {"label":"Outer corner","cam":[825.05,1.34,1455.51],"look":[822,6.97,1460.36],"fov":94,"imageSize":[960,600]},
  {"label":"North underside","cam":[813.22,1.36,1458],"look":[820,2.98,1458],"fov":86,"imageSize":[960,600]},
  {"label":"East deck","cam":[823,1.27,1458],"look":[822.96,2.48,1466],"fov":83,"imageSize":[960,600]},
  {"label":"Truss and soffit","cam":[825,1.21,1463.6],"look":[823.13,3.62,1464.5],"fov":96,"imageSize":[960,600]},
  {"label":"Diamond","cam":[826.4,1.46,1469.12],"look":[822.12,8.72,1468.85],"fov":66,"imageSize":[960,600]},
  {"label":"Chimney and ridge","cam":[827,1.37,1463.74],"look":[822.1,10.74,1463.91],"fov":83,"imageSize":[960,600]},
  {"label":"South edge","cam":[821.83,1.35,1474],"look":[822.43,6.1,1469],"fov":89,"imageSize":[960,600]},
  {"label":"Rear of retained front","cam":[816.6,1.35,1466],"look":[816,6,1460],"fov":99,"imageSize":[960,600]},
  ]
};
export default model;
