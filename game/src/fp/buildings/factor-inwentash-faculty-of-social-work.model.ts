import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';

const red='brick:#996752,#a48b79', stone='ashlar:#b9ad96', pale='paint:#cec6b3', dark='paint:#302d30';
const glass='glass:#343d51', shadow='glass:#1d232c', trim='paint:#948f84', roof='paint:#646363';
const letters: Record<string,string>={
 A:'0402204244 1232',B:'040030412222 22433404',C:'40000444',D:'04003041433404',E:'40000444 0232',F:'040040 0232',G:'400004444222',
 H:'0004 4044 0242',I:'0040 2024 0444',K:'0004 400244',L:'000444',M:'0400224044',N:'04004440',O:'001030414334140300',P:'04003041422202',
 R:'04003041422202 2244',S:'400002424404',T:'0040 2024',U:'00044440',V:'002440',W:'0004224440',Y:'002240 2224','-':'0242',
 '2':'00304142020444','4':'000242 3034','6':'400004444202'
};
export default {
 name:'Factor-Inwentash Faculty of Social Work',
 facades:[{"label":"Bloor entrance and upper loggia","a":[870.2,403.9],"b":[890.8,403.8],"photos":4},{"label":"West front bays","a":[870.2,403.9],"b":[870.14,385.9],"photos":1},{"label":"Bedford glazing","a":[890.8,403.8],"b":[890.8,364],"photos":3},{"label":"Rear upper windows","a":[890.8,364],"b":[870,363.9],"photos":1}],
 views:[
 {"label":"Winter southwest","ref":"https://commons.wikimedia.org/wiki/File:246_Bloor_Street_West.JPG","cam":[856,1.65,428],"look":[874,13.38,405],"fov":45,"imageSize":[864,1152]},
 {"label":"Faculty sign","ref":"https://socialwork.utoronto.ca/news/2024-orientation-welcoming-new-students-to-fifsw/","cam":[874.04,1.58,414.68],"look":[873.99,1.55,407],"fov":68,"imageSize":[960,720]},
 {"label":"Bloor June 2025","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=LFGr3L41QnSi8qrZlLLUHQ&heading=344&pitch=13&fov=88","lat":43.6680169,"lon":-79.3976075,"heading":344,"pitch":13,"fov":88,"eye":2.5,"imageSize":[1200,780]},
 {"label":"South Bedford May 2026","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=wyKLNy1_59ZPgNwp7Yr2tw&heading=300&pitch=14&fov=90","lat":43.6681386,"lon":-79.39744,"heading":300,"pitch":14,"fov":90,"eye":2.5,"imageSize":[1200,780]},
 {"label":"North Bedford May 2026","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=sSVEf8fsOlvnL30oIhHOqg&heading=215&pitch=10&fov=90","lat":43.6685983,"lon":-79.3975989,"heading":215,"pitch":10,"fov":90,"eye":2.5,"imageSize":[1200,780]},
 {"label":"Bedford middle May 2026","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=mCVb--HeU3fcRCPtcQkOtA&heading=254&pitch=2&fov=90","lat":43.6683267,"lon":-79.3974911,"heading":254,"pitch":2,"fov":90,"eye":2.5,"imageSize":[1200,780]},
 {"label":"Bloor low west","ref":"https://commons.wikimedia.org/wiki/File:246_Bloor_Street_West.JPG","cam":[864,1.18,410],"look":[876,2.8,405],"fov":79,"imageSize":[960,640]},
 {"label":"Bloor low east","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=wyKLNy1_59ZPgNwp7Yr2tw&heading=300&pitch=14&fov=90","cam":[896,1.18,410],"look":[885,2.6,405],"fov":82,"imageSize":[960,640]},
 {"label":"Centre soffit","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=LFGr3L41QnSi8qrZlLLUHQ&heading=344&pitch=13&fov=88","cam":[882,0.55,407.35],"look":[881.6,2.74,405],"fov":100,"imageSize":[960,640]},
 {"label":"North fence","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=sSVEf8fsOlvnL30oIhHOqg&heading=215&pitch=10&fov=90","cam":[896,1.25,360],"look":[887,2.25,365],"fov":86,"imageSize":[960,640]},
 {"label":"West window section","ref":"https://commons.wikimedia.org/wiki/File:246_Bloor_Street_West.JPG","cam":[867,1.18,402],"look":[870.7,2.05,397],"fov":78,"imageSize":[960,640]},
 {"label":"Bedford windows","ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=mCVb--HeU3fcRCPtcQkOtA&heading=254&pitch=2&fov=90","cam":[894,1.18,397],"look":[891.7,2.25,391],"fov":86,"imageSize":[960,640]},
 {"label":"Top recess","ref":"https://commons.wikimedia.org/wiki/File:246_Bloor_Street_West.JPG","cam":[866,1.56,423],"look":[880,23.5,404],"fov":49,"imageSize":[960,640]}
 ],
 build(k){
  // The measured City corners differ from the navigation outline by about one metre.
  const S=k.edge(869.76,404.49,890.82,404.49,[0,1]);
  const E=k.edge(890.82,404.49,890.82,364.66,[1,0]);
  const W=k.edge(869.76,404.49,869.76,364.66,[-1,0]);
  const N=k.edge(869.76,364.66,890.82,364.66,[0,-1]);
  function box(f:Frame,x:number,y:number,w:number,h:number,a:number,b:number,m:string){k.boxF(f,x,y,w,h,a,b,m)}
  function face(f:Frame,x:number,y:number,w:number,h:number,z:number,m:string){
   k.quad(k.at(f,x,y,z),k.at(f,x+w,y,z),k.at(f,x+w,y+h,z),k.at(f,x,y+h,z),m,f.n);
  }
  function words(f:Frame,msg:string,x:number,y:number,width:number,h:number,z:number,m:string,italic=0){
   const cell=width/msg.length;
   for(const [i,c] of [...msg].entries())for(const path of (letters[c]??'').split(' ')){
    const pts=[];
    for(let j=0;j<path.length;j+=2){
     const u=+path[j]/4,v=1- +path[j+1]/4;
     pts.push([x+cell*(i+.77*u+italic*v),y+v*h]);
    }
    for(let l=1;l<pts.length;l++){
     const [a,b]=pts[l-1],[c,d]=pts[l],r=.054*h/Math.max(.001,Math.hypot(c-a,d-b)),dx=(b-d)*r,dy=(c-a)*r;
     k.quad(k.at(f,a+dx,b+dy,z),k.at(f,c+dx,d+dy,z),k.at(f,c-dx,d-dy,z),k.at(f,a-dx,b-dy,z),m,f.n);
    }
   }
  }
  // Inset core leaves a genuine deep south loggia inside the projecting footprint.
  box(S,0,.006,S.len,22.174,-39.83,0,red);
  box(S,.008,22.18,S.len-.016,4.93,-39.824,-1.145,red);
  box(S,0,22.18,2.27,4.928,-1.144,.906,red);
  box(S,18.79,22.18,2.27,4.928,-1.144,.906,red);
  box(S,.004,26.63,S.len-.008,.475,-1.143,.915,red);
  box(S,.003,27.11,S.len-.006,.086,-39.83,.929,roof);
  // Brick shoulders return to the side walls below the recessed top.
  for(const x of [0,18.64])box(S,x,4.61,2.42,17.565,.002,.887,red);
  box(S,2.204,4.38,16.444,17.795,-.04,.682,red);
  box(S,2.21,22.175,16.448,.122,-1.14,.886,stone);
  for(let j=0;j<6;j++){
   const t=2.27+2.754*j;
   face(S,t,22.299,2.753,4.328,-1.124,'paint:#272c37');
   box(S,t+1.337,22.3,.061,4.32,-1.126,-1.056,dark);
   if(j)box(S,t-.241,22.298,.482,4.239,-1.142,.835,stone);
   box(S,t,23.274,2.75,.05,.55,.595,dark);
   for(let m=0;m<12;m++)face(S,t+.102+m*.226,22.286,.025,1,.567,dark);
  }
  box(S,2.238,26.527,16.57,.102,-1.134,.836,pale);
  // Bands of recessed, dark lower sash interrupted by staggered stone panels.
  function stacks(f:Frame,count:number,start:number,pitch:number,depth:number){
   for(let j=0;j<count;j++){
    const t=start+j*pitch;
    box(f,t,5.195,2.07,16.353,depth-.03,depth+.062,stone);
    for(const x of [t-.024,t+1.989])box(f,x,5.18,.106,16.39,depth+.007,depth+.285,pale);
    box(f,t+.065,21.504,1.945,.075,depth+.061,depth+.279,stone);
    for(let i=0;i<5;i++){
     const y=5.303+i*3.54;
     face(f,t+.084,y,1.905,1.954,depth+.081,glass);
     for(const u of [0,.387,1.885])face(f,t+.076,y+u,1.93,.069,depth+.098,dark);
     for(const x of [t+.083,t+1.928])face(f,x,y,.058,1.95,depth+.103,dark);
     box(f,t+.071,y-.085,1.926,.084,depth+.063,depth+.282,dark);
     box(f,t+.074,y+1.957,1.916,.071,depth+.065,depth+.251,stone);
    }
   }
  }
  stacks(S,6,2.493,2.8,.682);stacks(E,14,1.22,2.72,0);stacks(W,7,1.22,2.72,0);
  stacks(N,6,2.495,2.8,0);
  // Lower masonry openings with continuous, solid side and head returns.
  function light(f:Frame,t:number,y:number,w:number,h:number,cols:number,z:number,shade=shadow){
   box(f,t,y,w,h,-.024,z,pale);
   face(f,t+.139,y+.142,w-.278,h-.284,z+.009,shade);
   for(const x of [t+.005,t+w-.136])box(f,x,y+.006,.131,h-.012,z-.006,z+.249,stone);
   for(const u of [y+.005,y+h-.12])box(f,t+.135,u,w-.27,.111,z-.003,z+.253,pale);
   for(let i=1;i<cols;i++)box(f,t+.117+i*(w-.234)/cols-.031,y+.133,.062,h-.266,z+.011,z+.075,trim);
  }
  for(let i=0;i<6;i++){
   const p=1.22+2.72*i;
   light(W,p,.58,2.039,3.28,1,.053);
   box(W,p,.012,2.039,.571,-.013,.307,stone);
   box(W,p+.13,1.32,1.78,.081,.069,.16,dark);
   for(const x of [p+.129,p+1.754])box(W,x,.697,.153,3.032,.066,.29,stone);
   box(W,p+.284,3.36,1.47,.376,.066,.284,stone);
   light(N,1.014+3.22*i,.52,2.102,3.15,1,.057);
  }
  for(let i=0;i<7;i++)light(E,1.11+5.4*i,.37,5.14,3.512,3,.043,i===5?'glass:#543b38':shadow);
  words(E,'TIM HORTONS',1.09,3.956,4.855,.616,.119,pale,.31);
  words(E,'COFFEE HOUSE',6.15,4,3.06,.231,.127,dark);
  for(let i=0;i<3;i++)face(E,1.866+1.625*i,1.58,.467,.467,.078,'paint:#ad3832');
  for(const t of [4.1,12.26])box(W,t,4.08,.399,.249,.01,.305,dark);
  // Bloor entry frame. The eastern shop and university have independent thresholds.
  box(S,2.142,3.73,16.64,.852,-.05,1.017,stone);
  box(S,2.052,4.584,16.802,.11,-.016,1.111,roof);
  for(const t of [2.142,7.528,12.989,18.266])box(S,t,.009,.516,3.72,-.018,1.01,stone);
  light(S,2.662,.265,4.86,3.454,3,.499);
  face(S,2.8,2.57,4.54,.136,.59,dark);
  for(const [x,w,d] of [[8.044,4.945,.098],[13.505,4.761,.491]]){
   box(S,x,.021,w,3.7,-.035,d,shadow);
   for(const y of [.101,2.414,3.536])box(S,x+.02,y,w-.04,.074,d+.014,d+.112,trim);
   for(const t of [.048,1.405,2.462,3.519,w-.1])box(S,x+t,.096,.066,2.32,d+.015,d+.116,trim);
   box(S,x+1.399,1.045,2.18,.075,d+.118,d+.166,trim);
   for(const t of [2.322,2.575])box(S,x+t,.861,.046,.609,d+.167,d+.237,trim);
   box(S,x+.004,.008,w-.008,.065,d+.005,1.056,stone);
  }
  words(S,'FACTOR-INWENTASH',8.12,4.143,4.11,.286,1.039,shadow);
  words(S,'FACULTY OF SOCIAL WORK',8.12,3.859,4.74,.186,1.04,shadow);
  words(S,'246',10.229,2.86,.789,.225,.153,pale);
  box(S,13.571,2.564,4.627,.887,.492,.781,'paint:#aa2925');
  words(S,'TIM HORTONS',13.829,2.762,4,.46,.795,pale,.27);
  // The rear fence screens the lower bays. No inferred entrance or access gate.
  for(let i=0;i<43;i++)box(N,13.52+i*.159,.116,.142,1.738,1.315,1.413,'paint:#897663');
  for(const x of [13.413,16.9,20.392])box(N,x,.023,.132,1.94,1.286,1.473,roof);
  // Bloor planter, two protected trunks and sign. Keep clear east of x879.
  box(S,.074,.006,7.503,.32,1.338,3.799,stone);
  box(S,.172,.329,7.307,.018,1.436,3.689,'paint:#73523d');
  for(let i=0;i<10;i++)face(S,.3+i*.779,.017,.016,.297,3.81,roof);
  for(const x of [3.33,5.01])box(S,x,.312,.093,2.236,2.97,3.072,roof);
  box(S,3.438,.713,1.552,1.839,2.94,3.057,pale);
  face(S,3.445,2.174,1.535,.048,3.06,dark);
  face(S,3.611,2.29,.173,.202,3.071,shadow);
  face(S,3.681,2.315,.036,.143,3.08,pale);
  face(S,3.628,2.373,.139,.026,3.081,pale);
  face(S,4.274,1.111,.355,.023,3.08,dark);
  face(S,4.601,1.08,.03,.085,3.082,dark);
  words(S,'TORONTO',3.863,2.302,.914,.104,3.074,dark);
  words(S,'FACTOR-INWENTASH',3.497,1.626,1.431,.094,3.074,shadow);
  words(S,'FACULTY OF SOCIAL WORK',3.493,1.424,1.443,.078,3.075,shadow);
  words(S,'246 BLOOR',3.638,.802,1.07,.085,3.073,dark);
  // May 2026 trees in the strip between glazing and the Bedford footway.
  for(const [x,z,r] of [[891.39,400.1,.82],[891.49,394.3,.92],[891.56,389.39,.74],[891.68,382.49,1.36]]){
   k.ngon(x,z,.077,.016,3.92,'paint:#665344',7);
   k.ngon(x,z,.206,.011,.046,roof,8,roof);
   for(const [dx,dz,y] of [[.26,.48,3.39],[.29,-.54,3.52],[.49,.018,4.13]]){
    k.dome(x+dx,z+dz,r,y,1.21,'paint:#608044',8,3);
    k.dome(x+dx,z+dz,r,y,-.51,'paint:#476739',8,2);
   }
  }
  for(const x of [870.94,876.44]){
   k.ngon(x,406.84,.094,.324,4.218,'paint:#665344',8);
   k.ngon(x,406.84,.132,.347,.773,roof,8,trim);
   for(const [dx,dz,y,r] of [[-.67,.022,3.21,1.27],[.79,-.08,3.17,1.26],[.04,.25,4.26,1.455],[.02,-.32,2.86,1.03]]){
    k.dome(x+dx,406.84+dz,r,y,1.27,'paint:#608044',8,3);
    k.dome(x+dx,406.84+dz,r,y,-.614,'paint:#476739',8,2);
   }
  }
 }
} satisfies BuildingModel;
