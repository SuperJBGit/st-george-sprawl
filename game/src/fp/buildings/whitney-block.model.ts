import type {BuildingModel} from '../kit/models';
import type {Kit,Frame,V2} from '../kit/kit';

const stone='ashlar:#c6b69f', pale='ashlar:#e2d3b6', mould='paint:#d1c09e', shade='paint:#8f806b';
const glass='glass:#44494b', bronze='paint:#373632';
function move(k:Kit,f:Frame,z:number){return {...f,o:k.at(f,0,0,z)}}
function line(k:Kit,f:Frame,a:V2,b:V2,w:number,z:number,m=mould){
  const dx=b[0]-a[0],dy=b[1]-a[1],s=w/(2*Math.hypot(dx,dy)),u=dy*s,v=-dx*s;
  k.face([[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]].map(([x,y])=>k.at(f,x,y,z)),m,f.n);
}
function cap(k:Kit,f:Frame,y:number,h=.18,d=.33){k.boxF(f,0,y,f.len,h,.01,d,pale)}
function ribbon(k:Kit,f:Frame,x:number,y:number,w:number,h:number,z:number,n:number){
  for(let i=0;i<n;i++){
    const u=x-w/2+w*(i+.5)/n,r=.43*w/n;
    for(const s of [-1,1]){
      line(k,f,[u+s*r,y],[u+s*r,y+h*.67],.075,z);
      line(k,f,[u+s*r,y+h*.67],[u,y+h],.082,z+.01);
      line(k,f,[u+s*r*.79,y+h*.7],[u,y+h*.48],.046,z+.02,shade);
    }
  }
}
function light(k:Kit,f:Frame,x:number,y:number,w:number,h:number,gothic=false){
  k.window(f,x-w/2,y,w,h,{glass,frame:bronze,panes:[1,2],surround:pale,sw:.105,proj:.31,recess:.26,sill:mould,shape:gothic?'pointed':'rect'});
  if(gothic)for(const s of [-1,1])line(k,f,[x+s*(w*.5+.14),y+h-w*.56],[x,y+h+.17],.11,.37);
}
function pair(k:Kit,f:Frame,x:number,y:number,h:number,gothic=false){
  for(const s of [-1,1])light(k,f,x+s*.766,y,1.28,h,gothic);
  if(gothic){
    ribbon(k,f,x,y+h+.21,2.99,.64,.18,7);
    for(const s of [-1,1])line(k,f,[x+s*1.61,y+h-.15],[x,y+h+.42],.09,.417,pale);
  }
}
function peak(k:Kit,f:Frame,c:number,y:number,r:number,h:number){
  k.face([k.at(f,c-r,y,.06),k.at(f,c,y+h,.06),k.at(f,c+r,y,.06)],stone,f.n);
  for(const s of [-1,1])line(k,f,[c+s*r,y],[c,y+h],.24,.41,pale);
}
function wall(k:Kit,f:Frame,h:number,entry=false){
  k.boxF(f,-.11,.016,f.len+.22,h,-.26,0,stone);
  for(const y of [.31,2.18,2.52,7.42,h-1.05,h-.24])if(y<h-.1){
    if(entry&&y<7&&y>1){
      const w=f.len/2-2.28;
      for(const x of [0,f.len-w])k.boxF(f,x,y,w,.18,.012,.29,pale);
    }else cap(k,f,y,.18,y>7?.4:.29);
  }
}
function range(k:Kit,f:Frame,n:number,h:number,entry=false,base=true,gable=false){
  wall(k,f,h,entry);
  const step=f.len/n;
  for(let i=0;i<n;i++){
    const x=(i+.5)*step;
    if(base&&!(entry&&i===Math.floor(n/2))){
      for(const s of [-1,1])light(k,f,x+s*.82,.67,1.13,1.18);
      pair(k,f,x,3.06,3.41,true);
    }
    const dy=(h-10.6)/5;
    if(gable&&h>30){
      k.boxF(f,x-1.64,h-2.78,3.28,1.19,.012,.133,shade);
      ribbon(k,f,x,h-2.72,3.16,1.06,.23,8);
    }
    for(let j=0;j<5;j++)pair(k,f,x,8.06+j*dy,dy*.73+(j===4?.39:0),j===4);
    if(h<30)for(const s of [-1,1])line(k,f,[x+s*1.59,h-3.51],[x,h-2.83],.11,.385,mould);
    if(gable&&i===Math.floor(n/2)){
      for(const dx of [-.91,0,.91])light(k,f,x+dx,h-2.25,.65,1.75,true);
      peak(k,f,x,h,step/2+.1,1.42);
    }
  }
  for(let i=0;i<=n;i++){
    const x=Math.max(.27,Math.min(f.len-.27,i*step));
    k.boxF(f,x-.26,2.76,.52,h-2.76,.006,.47,stone);
    k.boxF(f,x-.16,7.74,.32,h-8.9,.465,.56,pale);
  }
  if(entry)portal(k,f,f.o.z<1060);
}
function arch(x:number,y:number,r:number,h:number):V2[]{
  const p:V2[]=[[x-r,y]];
  for(let i=-12;i<=12;i++){
    const t=Math.abs(i)/12;
    p.push([x+r*i/12,y+h-r*1.31*(1-Math.sqrt(Math.max(0,1-t)))*.72-r*t*.4]);
  }
  p.push([x+r,y]);return p;
}
function portal(k:Kit,f:Frame,lateral:boolean){
  const c=f.len/2,low=1.71,door=move(k,f,.11),p=arch(c,low,1.47,4.88);
  const face=(pts:V2[],z:number)=>pts.map(([x,y])=>k.at(f,x,y,z));
  k.face(face([[c-2.38,low-.1],[c+2.38,low-.1],[c+2.38,7.63],[c-2.38,7.63]],1.24),stone,f.n,[face(p,1.24)]);
  k.face(face(p,.095),bronze,f.n);
  for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i];
    k.quad(k.at(f,...a,1.34),k.at(f,...b,1.34),k.at(f,...b,.09),k.at(f,...a,.09),shade);
  }
  for(let j=0;j<4;j++){
    const q=arch(c,low,1.51+.165*j,4.95+.2*j);
    for(let i=1;i<q.length;i++)line(k,f,q[i-1],q[i],.13,1.37+.055*j,j%2?shade:pale);
  }
  for(const s of [-1,1]){
    const x=c+s*.655;
    k.boxF(door,x-.66,low,1.32,3.19,.01,.09,bronze);
    for(const [y,h] of [[2.01,1.01],[3.32,1.33]])k.boxF(door,x-.51,y,1.02,h,.1,.15,glass);
    k.boxF(door,x-.46,3.14,.93,.052,.16,.24,mould);
    for(let j=0;j<3;j++){
      const u=c+s*(1.56+.16*j);
      k.boxF(f,u-.065,low,.13,3.08,1.25,1.53,mould);
      k.boxF(f,u-.09,4.77,.18,.19,1.26,1.53,mould);
    }
    const u=c+s*2.25;
    k.boxF(f,u-.22,.08,.44,7.64,.01,1.51,pale);
    k.boxF(f,u-.24,4.83,.48,.4,1.52,1.68,stone);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      line(k,f,[u,5.03],[u+.175*Math.cos(a),5.03+.175*Math.sin(a)],.056,1.71,shade);
    }
  }
  for(let j=-2;j<=2;j++){
    const x=c+j*.426,top=6.19-.32*Math.abs(j);
    k.face([[x-.19,4.99],[x+.19,4.99],[x+.19,top-.23],[x,top],[x-.19,top-.23]].map(([u,y])=>k.at(door,u,y,.15)),glass,f.n);
    for(const s of [-1,1])line(k,door,[x+s*.19,top-.23],[x,top],.06,.19,bronze);
  }
  for(const sign of [-1,1]){
    for(let j=0;j<3;j++){
      const u=c+sign*(1.54+.166*j);
      k.boxF(f,u-.041,low,.082,3.08,1.594,1.64,shade);
    }
    for(let j=0;j<5;j++){
      const u=c+sign*(1.75-j*.21),v=4.97+Math.sqrt(j+1)*.64;
      for(let l=0;l<5;l++){
        const a=l*2*Math.PI/5;
        line(k,f,[u,v],[u+.11*Math.cos(a),v+.11*Math.sin(a)],.052,1.61,shade);
      }
    }
  }
  for(let j=-1;j<=1;j++){
    const x=c+j*.426,y=5.89-.32*Math.abs(j);
    for(const s of [-1,1])line(k,door,[x,y],[x+s*.092,y-.09],.083,.18,mould);
  }
  if(lateral){
    k.boxF(f,c-2.32,.022,4.64,low-.022,.1,4.94,stone);
    k.boxF(f,c-2.32,.023,4.64,low+.39,4.95,5.38,stone);
    k.boxF(f,c-2.41,low+.42,4.82,.18,4.88,5.45,pale);
    for(const s of [-1,1]){
      for(let i=0;i<10;i++){
        const x=c+s*(2.32+(i+.5)*.34),h=low*(10-i)/10;
        k.boxF(f,x-.17,.014,.34,h-.014,2.085,4.91,pale);
        for(const z of [1.66,4.95]){
          k.boxF(f,x-.17,.022,.34,h+.34,z,z+.42,stone);
          const u=x-s*.17,v=x+s*.17;
          k.quad(k.at(f,u,h+.53,z-.05),k.at(f,v,h+.359,z-.05),k.at(f,v,h+.359,z+.47),k.at(f,u,h+.53,z+.47),pale);
        }
      }
    }
  }else{
  k.boxF(f,c-2.04,.018,4.08,low-.018,.02,2.11,stone);
  for(let j=0;j<10;j++){
    const h=low*(10-j)/10,d=2.11+j*.33;
    k.boxF(f,c-1.88,.01,3.76,h-.01,d,d+.33,pale);
    for(const s of [-1,1])k.boxF(f,c+s*2.1-.2,.012,.4,h+.41,d,d+.33,stone);
  }
  }
  k.boxF(f,c-2.56,7.72,5.12,.26,.05,1.77,pale);
  if(lateral){
    k.boxF(f,c-1.54,7.981,3.08,.52,.08,1.61,pale);
    k.boxF(f,c-1.64,8.501,3.28,.15,.02,1.72,mould);
  }else peak(k,move(k,f,1.37),c,7.99,2.52,1.21);
  ribbon(k,f,c,8.01,2.96,.52,1.65,7);
}
function screen(k:Kit,f:Frame,blind=false){
  wall(k,f,8.91);
  for(let i=0;i<3;i++){
    const x=f.len*(i+.5)/3;
    if(!blind){
      pair(k,f,x,3.21,3.22,true);
      for(const s of [-1,1])line(k,f,[x+s*1.72,6.24],[x,6.99],.145,.43,pale);
    }
    for(const s of [-1,1])light(k,f,x+s*.86,.66,1.18,1.19);
    ribbon(k,f,x,8.02,f.len/3-.13,.61,.19,10);
  }
}
// The two distinct upright reliefs are based on the Sokolov fragment.
function figure(k:Kit,f:Frame,x:number,y:number,hat:boolean){
  // Faceted limestone relief. Cross sections keep the shoulders, knees and
  // head visible when the tower is seen at an oblique from the west.
  const volume=(u:number,profiles:number[][],material:string)=>{
    const rings=profiles.map(([v,r,z,t])=>Array.from({length:12},(_,i)=>{
      const a=i*Math.PI/6;
      return k.at(f,x+u+r*Math.cos(a),y+v,z+t*Math.sin(a));
    }));
    for(let j=1;j<rings.length;j++)for(let i=0;i<12;i++){
      const l=(i+1)%12;
      k.quad(rings[j-1][i],rings[j][i],rings[j][l],rings[j-1][l],material);
    }
    k.face(rings[0],material);
    k.face([...rings[rings.length-1]].reverse(),material);
  };
  k.boxF(f,x-.42,y-.26,.84,.26,.04,.92,pale);
  for(const s of [-1,1]){
    const u=hat?.138:.16;
    volume(s*u,[[-.038,.115,.79,.15],[.11,.13,.84,.2],[.2,.094,.8,.116],[.58,.115,.81,.15],[.93,.147,.77,.18],[1.11,.134,.77,.16]],mould);
    volume(s*.34,[[.94,.063,.87,.11],[1.23,.104,.87,.12],[1.54,.12,.8,.16],[1.73,.104,.78,.14],[1.77,.056,.77,.074]],mould);
    line(k,f,[x+s*.34,y+1.29],[x+s*(hat?.07:.21),y+(hat?1.06:1.52)],.134,1.048,mould);
  }
  volume(0,[[.84,.29,.76,.21],[1.02,.32,.77,.24],[1.18,.245,.78,.18],[1.56,.343,.79,.234],[1.72,.325,.78,.216],[1.81,.16,.78,.134],[1.93,.111,.79,.11]],pale);
  volume(0,[[1.84,.078,.85,.1],[1.94,.14,.85,.172],[2.09,.16,.84,.178],[2.19,.144,.81,.152],[2.243,.066,.81,.089]],mould);
  for(const s of [-1,1]){
    line(k,f,[x+s*.13,y+2.09],[x+s*.045,y+2.08],.031,1.033,shade);
    line(k,f,[x+s*.14,y+.17],[x+s*.18,y+.83],.036,1.01,mould);
    for(let i=0;i<3;i++)line(k,f,[x+s*.32,y+1.72-i*.1],[x+s*.07,y+1.59-i*.1],.035,1.02,shade);
  }
  line(k,f,[x,y+2.09],[x+.03,y+2],.052,1.054,pale);
  line(k,f,[x-.072,y+1.96],[x+.068,y+1.96],.025,1.03,shade);
  if(!hat)line(k,f,[x-.19,y+2.17],[x+.14,y+2.2],.092,.96,shade);
  if(hat){
    k.boxF(f,x-.236,y+2.127,.472,.061,.58,1.11,shade);
    k.boxF(f,x-.163,y+2.188,.326,.105,.63,1.02,mould);
  }else{
    line(k,f,[x-.33,y+1.7],[x+.37,y+.89],.14,1.08,mould);
    line(k,f,[x+.36,y+.89],[x+.29,y+.59],.16,1.09,shade);
  }
  line(k,f,[x-.29,y+.69],[x+.26,y+1.78],.062,1.056,shade);
}
function tower(k:Kit,f:Frame,sculpture:boolean){
  const c=f.len/2;
  // The oblique shows three single axes above the paired lower centre lights.
  for(const [start,end,depth] of [[34.83,44.8,1.52],[44.8,57.9,1.08],[57.9,63.28,.63],[63.28,67.47,.19]]){
    const t=move(k,f,depth);
    k.boxF(t,-depth,start,f.len+2*depth,end-start,-depth-.08,0,stone);
    for(const dx of [-5.07,-1.81,1.81,5.07]){
      k.boxF(t,c+dx-.29,start,.58,end-start+.16,.008,.49,pale);
      k.boxF(t,c+dx-.18,start+.1,.36,end-start-.03,.5,.59,mould);
      k.boxF(t,c+dx-.36,end-.24,.72,.4,.02,.61,pale);
    }
    const rows=start<40?2:start<50?3:1,dy=(end-start-1.05)/rows;
    for(const dx of [-3.46,0,3.46]){
      const x=c+dx;
      for(let i=0;i<rows;i++){
        const y=start+i*dy+.31,pointed=start<60&&i===rows-1;
        if(!dx&&start<40)for(const s of [-1,1])light(k,t,x+s*.68,y,1.11,dy*.73,true);
        else light(k,t,x,y,1.31,dy*.72,pointed);
        if(start<50)k.boxF(t,x-.85,y-.31,1.7,.14,.015,.37,pale);
      }
      k.boxF(t,x-1.39,end-1.42,2.78,1.08,.02,.102,shade);
      ribbon(k,t,x,end-1.41,2.81,1.07,.18,6);
      if(start===44.8)for(const s of [-1,1])for(let j=0;j<3;j++){
        const u=x+s*(.89+.19*j);
        line(k,t,[u,end-2.39],[u+s*.29,end-1.58],.06,.24);
        line(k,t,[u,end-1.58],[u+s*.29,end-2.39],.06,.25);
      }
    }
    if(start<50)for(const s of [-1,1])for(let j=0;j<rows;j++)
      light(k,t,c+s*5.83,start+.68+j*dy,.49,1.71);
    cap(k,t,end-.27,.21,.45);
    if(sculpture&&start<40)for(const s of [-1,1]){
      const x=c+s*1.81;
      figure(k,t,x,end-.16,s<0);
      for(const sign of [-1,1]){
        line(k,t,[x+sign*.29,end-.82],[x,end-.48],.075,.72,pale);
        line(k,t,[x+sign*.29,end-.82],[x+sign*.29,end-1.92],.072,.72,pale);
      }
    }
    if(sculpture&&start===57.9)for(const s of [-1,1])figure(k,t,c+s*5.07,end-.12,s<0);
  }
}
const model:BuildingModel={
  name:'Whitney Block',overlay:true,
  facades:[
    {"label": "Northwest pavilion", "a": [1313.08, 1075.22], "b": [1313.04, 1059.04], "photos": 1},
    {"label": "Crescent north screen", "a": [1313.08, 1075.22], "b": [1313.21, 1091.81], "photos": 1},
    {"label": "Crescent entrance", "a": [1313.21, 1091.81], "b": [1313.41, 1108.26], "photos": 1},
    {"label": "Crescent south screen", "a": [1313.41, 1108.26], "b": [1313.64, 1124.77], "photos": 1},
    {"label": "West open court north wing", "a": [1313.51, 1140.3], "b": [1313.64, 1124.77], "photos": 1},
    {"label": "West open court tower foot", "a": [1337.21, 1157.13], "b": [1336.94, 1140.73], "photos": 1},
    {"label": "North portal", "a": [1336.34, 1057.75], "b": [1352.77, 1057.55], "photos": 1},
    {"label": "South lawn frontage", "a": [1315.19, 1174.29], "b": [1379.19, 1173.34], "photos": 1},
    {"label": "Southwest pavilion", "a": [1315.19, 1174.29], "b": [1314.91, 1157.6], "photos": 1},
    {"label": "East raised portal", "a": [1377.12, 1091.06], "b": [1377.4, 1107.32], "photos": 1},
    {"label": "Tower south crown", "a": [1352.92, 1154.93], "b": [1341, 1155.19], "photos": 1}
  ],
  views:[
    {"label": "Queen\u2019s Park northwest", "ref": "w0.jpg", "cam": [1237.33, 1.65, 1007.03], "look": [1274.52, 8.44, 1040.45], "fov": 48, "imageSize": [1100, 660]},
    {"label": "West pavilion", "ref": "west-fit.jpg", "cam": [1262.91, 1.65, 1050.69], "look": [1306.55, 16.06, 1075.08], "fov": 46.47, "imageSize": [780, 705]},
    {"label": "Crescent north", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=uHJSkPKnNfYoyT6y26_oRg&heading=83&pitch=5&fov=85", "fov": 96, "imageSize": [1280, 720], "lat": 43.663256, "lon": -79.390458, "heading": 83, "pitch": 5, "eye": 2.5},
    {"label": "Tower court", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=5QA5zttyK2_M0EkO190fZw&heading=86&pitch=5&fov=85", "fov": 85, "imageSize": [1280, 720], "lat": 43.662731, "lon": -79.390244, "heading": 86, "pitch": 5, "eye": 2.5},
    {"label": "Wellesley", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=Q7RxHTnlfQh87CPfNmJgJw&heading=172&pitch=4&fov=85", "fov": 92, "imageSize": [1280, 720], "lat": 43.663771, "lon": -79.389799, "heading": 172, "pitch": 4, "eye": 2.5},
    {"label": "Southwest approach", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=d5-dtMwtsmhUuvcIk5eKLw&heading=38&pitch=7&fov=90", "fov": 101, "imageSize": [1280, 720], "lat": 43.662368, "lon": -79.390102, "heading": 38, "pitch": 14, "eye": 2.5},
    {"label": "East portal", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.663351,-79.388904&heading=262&pitch=4&fov=80", "fov": 72, "imageSize": [1280, 720], "lat": 43.663351, "lon": -79.388904, "heading": 262, "pitch": 3, "eye": 1.65},
    {"label": "South lawn", "ref": "io1.jpg", "cam": [1346.91, 1.65, 1237.93], "look": [1347, 19.05, 1187.93], "fov": 60.71, "imageSize": [960, 720]},
    {"label": "South doors", "ref": "io2.jpg", "cam": [1347.13, 2.6, 1182.96], "look": [1347.15, 4.22, 1175], "fov": 54, "imageSize": [960, 720]},
    {"label": "Frost reverse", "ref": "frost.jpg", "cam": [1413, 1.65, 1256], "look": [1397, 14, 1188], "fov": 66, "imageSize": [1120, 630]},
    {"label": "Historic skyline", "ref": "archive.jpg", "cam": [1234, 1.65, 1239], "look": [1268.6, 8.7, 1203], "fov": 62, "imageSize": [960, 720]},
    {"label": "South sculpture detail", "ref": "w1.jpg", "cam": [1346.93, 44.64, 1182], "look": [1346.97, 45, 1156], "fov": 17.3, "imageSize": [920, 720]},
    {"label": "West entrance northbound", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=uHJSkPKnNfYoyT6y26_oRg&heading=83&pitch=5&fov=85", "cam": [1298, 1.42, 1115], "look": [1313, 4, 1100], "fov": 84, "imageSize": [960, 720]},
    {"label": "West entrance southbound", "ref": "w0.jpg", "cam": [1297, 1.42, 1082], "look": [1314, 4, 1100], "fov": 85, "imageSize": [960, 720]},
    {"label": "North stair west", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=Q7RxHTnlfQh87CPfNmJgJw&heading=172&pitch=4&fov=85", "cam": [1329, 1.45, 1046], "look": [1344, 4, 1058], "fov": 82, "imageSize": [960, 720]},
    {"label": "North stair east", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=Q7RxHTnlfQh87CPfNmJgJw&heading=172&pitch=4&fov=85", "cam": [1359, 1.45, 1045], "look": [1344, 4, 1058], "fov": 82, "imageSize": [960, 720]},
    {"label": "East stair south", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.663351,-79.388904&heading=262&pitch=4&fov=80", "cam": [1387, 1.45, 1112], "look": [1377, 4, 1099], "fov": 82, "imageSize": [960, 720]},
    {"label": "East stair north", "ref": "https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.663351,-79.388904&heading=262&pitch=4&fov=80", "cam": [1386, 1.45, 1092], "look": [1377, 3.6, 1099], "fov": 82, "imageSize": [960, 720]},
    {"label": "South stair east", "ref": "io1.jpg", "cam": [1364, 1.45, 1185], "look": [1347, 4, 1174], "fov": 82, "imageSize": [960, 720]},
    {"label": "South stair west", "ref": "io1.jpg", "cam": [1342.6, 1.45, 1182.2], "look": [1347.2, 4, 1174], "fov": 82, "imageSize": [960, 720]},
    {"label": "Pointed soffit", "ref": "io2.jpg", "cam": [1347, 2, 1177], "look": [1347, 5.75, 1175], "fov": 99, "imageSize": [960, 720]},
    {"label": "Southwest crown", "ref": "w2.jpg", "cam": [1216, 1.65, 1253], "look": [1255.5, 14.8, 1222.4], "fov": 12.3, "imageSize": [720, 1080]},
    {"label": "Southwest elevation", "ref": "w3.jpg", "cam": [1306.6, 1.65, 1203.2], "look": [1340, 27.9, 1166], "fov": 73, "imageSize": [1024, 577]},
    {"label": "East court looking northwest", "ref": "building-1.jpg", "cam": [1398.2, 1.65, 1150.9], "look": [1354, 15.4, 1140], "fov": 78, "imageSize": [1000, 666]}
  ],
  build(k){
    const edge=(a:number,b:number,c:number,d:number,z=.24)=>move(k,k.edge(a,b,c,d),z);
    const north=edge(1313.08,1075.22,1313.04,1059.04);
    const west=edge(1313.41,1108.26,1313.21,1091.81);
    const south=edge(1315.19,1174.29,1314.91,1157.6);
    range(k,north,3,35.11,false,true,true);
    range(k,west,3,35.13,true,true,true);
    range(k,south,3,27.44,false,true,true);
    range(k,edge(1313.51,1141.52,1313.64,1124.77,.32),3,35.16,false,true,true);
    for(const [x,z,u,v] of [[1313.21,1091.81,1313.08,1075.22],[1313.64,1124.77,1313.41,1108.26]]){
      screen(k,edge(x,z,u,v));
    }
    // Pale limestone apron adjoining the Crescent entrance.
    for(let i=0;i<24;i++){
      const y=1.69-i*.069;
      k.boxF(west,10.53+i*.48,.014,.48,y,2.13,3.88,pale);
      k.boxF(west,10.53+i*.48,.02,.48,y+.34,3.89,4.19,stone);
    }
    // Upper fields observed above the screens. Do not fill in the hidden court floors.
    for(const [x,z,u,v,n] of [[1318.9,1074.33,1313.08,1075.22,1],[1336.69,1074.36,1318.9,1074.33,4],
      [1337.03,1092.14,1336.69,1074.36,4],[1313.21,1091.81,1337.03,1092.14,5],
      [1337.05,1107.1,1319.42,1107.46,4],[1319.3,1108.31,1313.41,1108.26,1],
      [1337.28,1124.99,1337.05,1107.1,4],[1313.64,1124.77,1337.28,1124.99,5]]){
      const f=edge(x,z,u,v,.42);
      k.boxF(f,0,8.91,f.len,26.18,-.45,0,stone);
      cap(k,f,34.48);
      for(let i=0;i<n;i++){
        const x=f.len*(i+.5)/n;
        for(let j=0;j<5;j++)pair(k,f,x,9.86+j*4.62,3.22,j===4);
      }
    }
    range(k,edge(1313.04,1059.04,1336.36,1058.76),5,35.09);
    range(k,edge(1336.34,1057.75,1352.77,1057.55),3,35.15,true,true,true);
    range(k,edge(1352.8,1059.44,1370.58,1059.22),4,35.06);
    range(k,edge(1370.57,1058.34,1376.51,1058.27),1,35.12);
    for(const [x,z,u,v] of [[1336.36,1058.76,1336.34,1057.75],[1352.77,1057.55,1352.8,1059.44],[1370.58,1059.22,1370.57,1058.34]])wall(k,edge(x,z,u,v),34.99);
    // Open court: separate facing wings and recessed back, no cross-wall.
    const foot=edge(1337.21,1157.13,1336.94,1140.73);
    wall(k,foot,35.1);
    for(const u of [-6.35,-3.42,-.91,.91,3.42,6.35]){
      const x=foot.len/2+u;
      light(k,foot,x,.69,1.13,1.13);
      light(k,foot,x,3.13,1.24,3.53,Math.abs(u)<4);
      for(let j=0;j<6;j++)light(k,foot,x,8.18+j*4.32,1.31,2.93,j===5);
    }
    range(k,edge(1314.91,1157.6,1337.24,1157.55),5,27.53);
    range(k,edge(1336.94,1140.74,1320.26,1141.08,.35),3,35.03);
    range(k,edge(1320.26,1141.08,1313.51,1141.03,.48),1,35.07);
    range(k,edge(1379.19,1173.34,1315.19,1174.29),13,27.48,true,true,true);
    range(k,edge(1377.12,1091.06,1377.4,1107.32,.38),3,35.14,true,true,true);
    screen(k,edge(1377.4,1107.32,1376.71,1123.84),true);
    // Short returns at the screen and court ends.
    wall(k,edge(1377.4,1107.32,1371.45,1107.41,.25),8.75);
    wall(k,edge(1371.45,1091.13,1377.12,1091.06,.31),8.76);
    wall(k,edge(1336.94,1140.74,1336.94,1141.35,.22),34.96);
    // North shoulder of east entrance is visible in the conservation oblique.
    range(k,edge(1371.45,1091.13,1377.12,1091.06),1,35.15,false,false);
    // The visible east upper faces are independent of the lower obscured court.
    const upper=(f:Frame,n:number,h:number,low:number)=>{
      k.boxF(f,-.12,low,f.len+.24,h-low,-.28,0,stone);
      cap(k,f,h-.42);
      for(let i=0;i<n;i++){
        const x=(i+.5)*f.len/n;
        for(let y=low+1;y<h-3;y+=4.57)pair(k,f,x,y,3.03,y>h-7);
      }
    };
    upper(edge(1376.51,1058.27,1376.81,1073.99),3,35.08,8.84);
    upper(edge(1371.1,1073.9,1353.21,1074.09),4,35.1,8.86);
    upper(edge(1352.98,1074.12,1353.23,1091.92),4,35.11,8.88);
    upper(edge(1377.4,1107.32,1371.45,1107.41),1,35.13,8.8);
    upper(edge(1371.44,1106.78,1353.91,1107.26),4,35.17,8.83);
    upper(edge(1353.95,1111.58,1354.1,1124.79),3,35.09,8.85);
    upper(edge(1376.71,1123.84,1377.84,1140.56,.44),3,35.19,8.9);
    upper(edge(1377.81,1140.54,1354.02,1140.03,.46),5,35.22,8.87);
    screen(k,edge(1377.81,1140.54,1354.02,1140.03,.46));
    upper(edge(1378.91,1156.87,1379.19,1173.34),3,27.52,8.88);
    // The architect's east oblique shows the tall narrow shaft behind a low paired screen.
    const eastShaft=edge(1354.02,1140.03,1354.3,1156.88);
    k.boxF(eastShaft,0,8.77,eastShaft.len,18.46,-.26,0,stone);
    for(const x of [2.14,4.87,7.46,9.27,11.96,14.71])
      for(let i=0;i<4;i++)light(k,eastShaft,x,9.35+4.49*i,1.27,3.1,i===3);
    screen(k,eastShaft);
    for(const f of [eastShaft,edge(1354.3,1156.88,1337.21,1157.13)]){
      k.boxF(f,0,27.24,f.len,7.72,-.28,0,stone);
      for(const dx of [-4.85,0,4.85])pair(k,f,f.len/2+dx,28.47,3.41);
      cap(k,f,34.62);
    }
    tower(k,k.edge(1352.81,1143.13,1352.92,1154.93),false);
    tower(k,k.edge(1341,1155.19,1340.81,1143.35),true);
    tower(k,k.edge(1340.81,1143.35,1352.81,1143.13),false);
    tower(k,k.edge(1352.92,1154.93,1341,1155.19),true);
  }
};
export default model;
