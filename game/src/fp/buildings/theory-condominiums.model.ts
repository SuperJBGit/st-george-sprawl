import type {Frame,Kit} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

// Theory, 203 College. OSM way 680744187, world 1177. Unnamed City shell retained.
// The service annex is already present as City part 3188 across the mapped lane.
const steel='paint:#434650',dark='paint:#20272f',silver='paint:#a2a5a1',white='paint:#eeeada';
const blue='glass:#748d9e',shadow='glass:#35434c',pale='glass:#9daeb5',bronze='glass:#654f48';
const rust='paint:#a64629',cedar='paint:#92533a',brick='brick:#474750',ash='brick:#74777a',zinc='paint:#73777c';
function pane(k:Kit,f:Frame,x:number,b:number,y:number,h:number,d:number,m:string){
  k.quad(k.at(f,x,y,d),k.at(f,b,y,d),k.at(f,b,y+h,d),k.at(f,x,y+h,d),m,f.n);
}
function glazing(k:Kit,f:Frame,a:number,b:number,y:number,h:number,d:number,count:number,m:string){
  pane(k,f,a,b,y,h,d,dark);
  const w=(b-a)/count;
  for(let i=0;i<count;i++)pane(k,f,a+i*w+.039,a+(i+1)*w-.039,y+.052,h-.104,d+.019,m);
}
function curtain(k:Kit,f:Frame,top:number,count:number){
  // Tower groups align to the three upper roof levels in the City survey.
  const lo=22.54,height=(top-lo)/25,w=f.len/count;
  k.boxF(f,0,lo,f.len,top-lo,-.32,.34,steel);
  for(let r=0;r<25;r++){
    const y=lo+height*r;
    pane(k,f,.14,f.len-.14,y+.13,height-.22,.366,dark);
    for(let j=0;j<count;j++){
      const middle=j>=count*.34&&j<count*.64;
      const mat=(r%4===1||middle&&r%3===0)?shadow:(j+r)%7===0?pale:blue;
      pane(k,f,.085+j*w,(j+1)*w-.085,y+.29,height-.54,.39,mat);
    }
  }
  for(const p of [0,.35,.63,.98])k.boxF(f,p*f.len,lo,.40,top-lo+.07,.35,.51,steel);
  k.boxF(f,-.02,top-.36,f.len+.04,.4,.22,.54,dark);
}
function podium(k:Kit,f:Frame,width:number,n:number,lo:number,hi:number,d:number){
  const h=(hi-lo)/n;
  k.boxF(f,-.018,lo,width+.036,hi-lo,-.43,d,steel);
  for(let r=0;r<n;r++){
    const y=lo+r*h;
    glazing(k,f,.12,width-.12,y+.61,h-.67,d+.03,Math.round(width/1.39),r===0?blue:pale);
    if(r===0||r===n-1)pane(k,f,.12,width-.12,y+h-.58,.064,d+.082,dark);
    k.boxF(f,-.027,y+.04,width+.054,.49,d+.004,d+.12,steel);
  }
  for(let x=7.48;x<width-.4;x+=7.55)k.boxF(f,x,lo+.06,.43,hi-lo-.065,d+.08,d+.19,steel);
}
function canopy(k:Kit,f:Frame,a:number,b:number,y:number,d:number){
  k.boxF(f,a-.054,y,b-a+.099,.29,-.17,d,cedar);
  pane(k,f,a,b,y+.034,.25,d+.014,steel);
  for(let t=a+.81;t<b-.22;t+=2.12){
    const p=k.at(f,t,y,d-.51);
    k.ngon(p.x,p.z,.078,y-.028,y+.008,white,6);
  }
  for(let x=.42;x<d-.13;x+=.245)k.face([k.at(f,a,y-.008,x),k.at(f,b,y-.008,x),k.at(f,b,y-.008,x+.012),k.at(f,a,y-.008,x+.012)],'paint:#653a2c',f.o.clone().set(0,-1,0));
}
function corner(k:Kit,f:Frame,w:number,end:number){
  // Double-height tinted unit behind a projecting painted metal surround.
  const a=end<0?0:f.len-w;
  k.boxF(f,a-.032,7.85,w+.064,7.02,.63,1.42,dark);
  for(let i=0;i<3;i++)glazing(k,f,a,a+w,7.96+2.14*i,2.14,1.46,Math.round(w/1.7),i===0?shadow:bronze);
  const jamb=end<0?w-.39:a;
  k.boxF(f,jamb,7.76,.39,7.35,.54,1.96,rust);
  k.boxF(f,a-.076,14.67,w+.152,.44,.71,1.96,rust);
  k.boxF(f,a-.107,7.57,w+.215,.29,.28,2.24,silver);
  for(let t=a+.65;t<a+w;t+=1.62)pane(k,f,t,t+.026,7.99,6.56,1.52,steel);
}
function door(k:Kit,f:Frame,t:number,d:number){
  k.boxF(f,t,.034,2.16,3.15,d-.09,d+.07,dark);
  for(const u of [t+.07,t+1.107]){
    pane(k,f,u,u+.978,.148,2.80,d+.09,shadow);
    const c=u+(u<t+1?.83:.12);
    k.boxF(f,c,.98,.034,.59,d+.097,d+.165,silver);
  }
  for(const x of [t-.092,t+2.16])k.boxF(f,x,.012,.092,3.36,d-.09,d+.22,zinc);
  k.boxF(f,t-.116,3.18,2.392,.163,d-.09,d+.23,dark);
  k.boxF(f,t,.017,2.16,.059,d-.024,d+.325,silver);
}
function shop(k:Kit,f:Frame,a:number,b:number,d:number){
  k.boxF(f,a,.019,b-a,7.41,-.29,d,dark);
  glazing(k,f,a+.02,b-.02,.18,3.25,d+.03,Math.round((b-a)/1.45),shadow);
  glazing(k,f,a+.02,b-.02,4.11,3.27,d+.03,Math.round((b-a)/1.52),blue);
  k.boxF(f,a,3.43,b-a,.68,d+.016,d+.236,steel);
  for(let t=a+.12;t<b-.18;t+=4.33)k.boxF(f,t,.04,.108,7.33,d+.054,d+.182,dark);
}
// Individual pale letters on the Beverley cafe fascia, facing west.
function tenant(k:Kit,f:Frame,t:number,y:number,d:number){
  const glyph:Record<string,string[]>={
    S:['300002323404'],T:['0030','1014'],A:['04103034','0222'],R:['04002031322202','1224'],
    B:['00042433322202','00203122'],U:['000314243330'],C:['301000041434'],K:['0004','300234']
  };
  for(const [i,c] of [...'STARBUCKS'].entries())for(const line of glyph[c]){
    for(let j=2;j<line.length;j+=2){
      const a=t+i*.36+Number(line[j-2])*.075,b=t+i*.36+Number(line[j])*.075;
      const v=y-Number(line[j-1])*.076,u=y-Number(line[j+1])*.076;
      const len=Math.hypot(b-a,u-v);
      if(!len)continue;
      const dx=.022*(u-v)/len,dy=.022*(a-b)/len;
      k.quad(k.at(f,a+dx,v+dy,d),k.at(f,b+dx,u+dy,d),k.at(f,b-dx,u-dy,d),k.at(f,a-dx,v-dy,d),white,f.n);
    }
  }
}
function utility(k:Kit){
  const f=k.edge(743.20,1483.2,743.34,1489.91,[-1,0]);
  k.ngon(742.23,1485.62,.49,.021,7.64,silver,16);
  for(const y of [.21,2.3,4.62])k.ngon(742.23,1485.62,.494,y,y+.024,zinc,16);
  for(const x of [.61,1.04]){
    k.boxF(f,x,.21,.069,4.89,1.265,1.319,'paint:#d7ab48');
    k.boxF(f,x-.23,.65,.5,.58,1.09,1.31,zinc);
    k.boxF(f,x-.18,.73,.37,.41,1.315,1.338,silver);
  }
  k.boxF(f,.38,1.51,1.52,.11,1.04,1.33,silver);
  k.boxF(f,.58,5.04,1.87,.068,1.263,1.324,'paint:#d7ab48');
  k.boxF(f,.29,.38,1.55,.075,.72,1.331,steel);
  for(const x of [.32,1.55])k.boxF(f,x,.026,.06,.45,1.264,1.307,steel);
  for(const t of [.05,.68,1.30,1.85,3.26]){
    const p=k.at(f,t,0,1.414);
    k.ngon(p.x,p.z,.063,.008,.978,'paint:#e8b240',8);
  }
}
function grille(k:Kit,f:Frame,a:number,w:number,y:number,h:number,d:number){
  pane(k,f,a,a+w,y,h,d,dark);
  for(let v=y+.05;v<y+h;v+=.113)pane(k,f,a,a+w,v,.029,d+.03,zinc);
}
function service(k:Kit,f:Frame,a:number,w:number,h:number,d:number,roller:boolean){
  k.boxF(f,a,.023,w,h,d-.11,d+.038,roller?zinc:steel);
  for(const x of [a-.113,a+w])k.boxF(f,x,.025,.113,h+.16,d-.15,d+.23,silver);
  k.boxF(f,a,h,w,.156,d-.064,d+.23,roller?zinc:dark);
  if(roller){
    for(let y=.18;y<h;y+=.102)pane(k,f,a,a+w,y,.019,d+.062,steel);
    for(const x of [a,a+w/2+.03])grille(k,f,x,w/2-.05,h+.75,1.06,d+.088);
  }else{
    for(const x of [a,a+w*.5])k.boxF(f,x,h+.18,w/2-.04,.52,d+.02,d+.21,dark);
    for(let x=a+.09;x<a+w-.08;x+=.183)pane(k,f,x,x+.089,h+.01,.068,d+.25,'paint:#e8b240');
    for(const x of [a+.26,a+w-.34]){
      pane(k,f,x,x+.18,h+.34,.18,d+.238,'paint:#b4392b');
      pane(k,f,x+.014,x+.166,h+.416,.033,d+.259,white);
    }
  }
}

function build(k:Kit){
  const n=k.edge(742.22,1458.59,778.87,1458.59,[0,-1]);
  const w=k.edge(742.22,1458.59,742.22,1490.53,[-1,0]);
  const e=k.edge(779.02,1490.41,779.02,1458.59,[1,0]);
  const s=k.edge(743.04,1490.54,779.02,1490.54,[0,1]);
  shop(k,n,0,n.len,.24);
  shop(k,w,0,26.81,.119);
  shop(k,e,13.08,e.len,.16);
  for(const t of [5.32,18.48,27.11])door(k,n,t,.38);
  for(const t of [11.19,17.61,21.52])door(k,w,t,.265);
  for(const x of [29.7,32.0,34.3])pane(k,n,x,x+1.69,.39,2.71,.338,'paint:#85443c');
  k.boxF(n,35.28,.009,1.82,7.47,-.37,.49,steel);
  k.ngon(778.36,1457.72,.51,.01,7.61,silver,16);
  k.ngon(778.91,1476.7,.48,.006,7.48,steel,16);
  k.boxF(n,-.33,.031,.58,7.29,-.41,.35,shadow);
  k.boxF(w,.81,3.457,3.6,.5,.239,.497,steel);
  k.boxF(n,0,3.64,13.14,.125,.31,.79,dark);
  k.boxF(w,4.47,3.63,6.64,.131,.271,.74,dark);
  // A small circular green tenant panel on the photographed cafe corner.
  const disk=Array.from({length:16},(_,i)=>k.at(n,1.43+.37*Math.cos(i*Math.PI/8),3.58+.37*Math.sin(i*Math.PI/8),.82));
  k.face(disk,'paint:#206449',n.n);
  for(const f of [n,w]) {
    canopy(k,f,0,f.len,7.44,1.38);
    podium(k,f,f.len,2,7.75,15.17,.64);
    podium(k,f,f===w?11.65:f.len,2,15.171,22.51,.58);
    corner(k,f,f===n?15.1:10.03,-1);
  }
  // The outside corner is shared by two glass planes.
  for(const [y,h,d,m] of [[.089,7.24,.26,shadow],[7.387,.353,2.22,silver],[7.752,6.92,1.49,bronze],[14.669,.442,1.958,rust],[15.15,7.37,.64,steel]] as const)
    k.boxF(n,-d,y,d+.061,h,-.073,d,m);
  k.boxF(n,-1.51,7.83,.086,6.821,1.441,1.56,dark);
  k.boxF(n,-1.49,10.09,1.49,.052,1.48,1.56,dark);
  k.boxF(n,-1.49,12.24,1.49,.052,1.48,1.56,dark);
  // Two small trees in the curb strip outside the 2.4 m walk. No added crossing hardware.
  for(const z of [1469.63,1475.14]) {
    const f=k.edge(738.84,z,739.84,z,[0,1]);
    k.boxF(f,-.37,.012,.74,.044,-.405,.405,'paint:#605343');
    k.ngon(738.84,z,.064,.018,3.84,'paint:#58483a',6);
    for(const [dx,dy,r] of [[0,2.17,.86],[.34,2.89,.75],[-.26,3.35,.78]]){
      const ring=(i:number,y:number,s:number)=>k.at(f,dx+s*r*Math.cos(Math.PI*i/3),dy+y,s*r*Math.sin(Math.PI*i/3));
      for(let i=0;i<6;i++){
        const norm=f.o.clone().set(Math.cos(Math.PI*(i+.5)/3),.3,Math.sin(Math.PI*(i+.5)/3));
        k.quad(ring(i,0,.43),ring(i+1,0,.43),ring(i+1,.64,1),ring(i,.64,1),'paint:#536940',norm);
        k.face([ring(i,.64,1),ring(i+1,.64,1),k.at(f,dx,dy+1.63,0)],'paint:#62804e',norm);
      }
    }
  }
  tenant(k,w,1.01,3.84,.551);
  utility(k);
  k.boxF(w,26.81,.003,5.22,7.426,-1.12,.192,brick);
  k.boxF(e,0,.012,13.08,7.40,-.53,.20,brick);
  for(const t of [7.07,8.88,10.92]){k.boxF(e,t,.046,1.16,2.94,.2,.27,dark);pane(k,e,t+.072,t+1.09,.14,2.71,.296,steel);}
  service(k,e,.23,5.76,2.46,.27,false);
  canopy(k,e,0,e.len,7.426,1.38);
  podium(k,e,e.len,2,7.75,15.20,1.12);
  podium(k,k.edge(779.02,1484.63,779.02,1458.59,[1,0]),26.04,2,15.201,22.51,1.12);
  podium(k,k.edge(769.36,1484.61,779.02,1484.61,[0,1]),9.66,2,15.24,22.52,.34);
  k.boxF(n,n.len,7.421,1.53,.291,-.02,1.387,cedar);
  k.boxF(n,n.len,7.726,1.42,14.781,-.074,.69,steel);
  k.boxF(s,-1.01,.027,s.len+1.05,7.35,-.64,.059,brick);
  canopy(k,s,-.99,s.len+1.12,7.412,.484);
  podium(k,s,s.len,2,7.73,15.12,.36);
  k.boxF(s,s.len+.035,7.403,1.34,.295,-.33,.493,cedar);
  k.boxF(s,s.len-.095,7.714,1.34,7.526,-.35,.376,steel);
  k.boxF(w,w.len-.31,7.71,.62,7.42,-1.25,.65,steel);
  // Keep service finishes flush on the two existing end planes of part 3188.
  const lane=k.edge(773.44,1495.53,773.40,1490.28,[1,0]);
  const reverse=k.edge(757.02,1495.64,756.97,1490.4,[-1,0]);
  for(const f of [lane,reverse]){
    pane(k,f,-.02,f.len+.04,.015,7.56,.083,ash);
    service(k,f,.51,4.24,4.68,.119,true);
  }
  k.boxF(s,12.35,.051,1.29,2.49,.064,.144,dark);
  pane(k,s,12.46,13.52,.136,2.28,.17,steel);
  grille(k,s,7.84,2.04,4.29,.41,.14);
  const rear=k.edge(757.02,1495.64,773.44,1495.53,[0,1]);
  pane(k,rear,-.1,rear.len+.1,.011,7.559,.084,ash);
  // Light/dark tower courses. Only photo-visible faces receive glazing.
  curtain(k,k.edge(744.04,1460.29,769.41,1460.29,[0,-1]),101.5,20);
  curtain(k,k.edge(744.04,1460.29,744.04,1468.57,[-1,0]),101.5,7);
  curtain(k,k.edge(744.04,1468.57,744.04,1477.11,[-1,0]),100,7);
  curtain(k,k.edge(744.04,1477.11,744.04,1484.82,[-1,0]),94.5,6);
  curtain(k,k.edge(769.52,1460.29,769.52,1466.77,[1,0]),101.5,5);
  curtain(k,k.edge(769.52,1466.77,769.52,1476.16,[1,0]),100,8);
  curtain(k,k.edge(769.52,1476.16,769.52,1484.82,[1,0]),94.5,7);
}

const model:BuildingModel={name:"Theory Condominiums",overlay:true,build,
  facades:[{"label":"College retail and tower","a":[742.22,1458.59],"b":[778.87,1458.59],"photos":4},{"label":"Beverley storefront","a":[742.22,1458.59],"b":[742.22,1490.53],"photos":3},{"label":"Lane garage","a":[779.02,1490.41],"b":[779.02,1477.33],"photos":1},{"label":"East podium return","a":[779.02,1477.33],"b":[779.02,1458.59],"photos":3},{"label":"Service roller","a":[773.44,1495.53],"b":[773.4,1490.28],"photos":1}],
  views:[
  {"label":"College at Beverley","cam":[723.84,2.45,1444.35],"look":[733.79,4.91,1461.7],"fov":120,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Udgh1zJF9MpsJ0Sf3JC30A&heading=134&pitch=7&fov=85"},
  {"label":"Full height","cam":[725,1.72,1432],"look":[739,22.25,1452],"fov":81,"imageSize":[1176,1200],"ref":"https://shared-s3.property.ca/public/images/listings/optimized/c5343138/mls/c5343138_1.jpg?v=3"},
  {"label":"College east","cam":[794.02,2.36,1446.45],"look":[774.78,5.89,1451.91],"fov":116,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=yBULHVqm0YXV5JHHf2lziw&heading=238&pitch=10&fov=80"},
  {"label":"East during fit out","cam":[797.39,2.37,1440.47],"look":[778.15,5.9,1445.93],"fov":112,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=gvrRkEAm_Iz3pCk-xujfvQ&heading=238&pitch=10&fov=75"},
  {"label":"Beverley doors","cam":[739.53,1.95,1486.97],"look":[745.35,2.87,1482.88],"fov":111,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=EJ3pQR1XcOTTRqkkM35Rvw&heading=26&pitch=7&fov=75"},
  {"label":"Rear lane","cam":[784.33,2.97,1495.15],"look":[765.68,9.55,1487.93],"fov":118,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=eSVp2GAWbIjRtTspY0UCUQ&heading=275&pitch=19&fov=82"},
  {"label":"NW low","cam":[729,1.43,1442],"look":[744,6,1459],"fov":83,"imageSize":[960,600]},
  {"label":"From east","cam":[793,1.43,1443],"look":[774,6,1459],"fov":87,"imageSize":[960,600]},
  {"label":"Glass fold","cam":[739,1.4,1455],"look":[743,6,1459],"fov":91,"imageSize":[960,600]},
  {"label":"North underside","cam":[753,1.31,1455],"look":[747,7,1458],"fov":84,"imageSize":[960,600]},
  {"label":"Entry","cam":[761,1.42,1454],"look":[761,2,1459],"fov":86,"imageSize":[960,600]},
  {"label":"Column","cam":[780,1.31,1454],"look":[778,6,1459],"fov":90,"imageSize":[960,600]},
  {"label":"East pier","cam":[781,1.4,1466],"look":[779,6,1459],"fov":89,"imageSize":[960,600]},
  {"label":"Parking","cam":[782,1.4,1491],"look":[779,3,1486],"fov":94,"imageSize":[960,600]},
  {"label":"Roller","cam":[779.8,1.37,1495],"look":[773,3,1493],"fov":84,"imageSize":[960,600]},
  {"label":"Lane reverse","cam":[751,1.4,1493],"look":[757,4,1492],"fov":90,"imageSize":[960,600]},
  {"label":"Beverley rear","cam":[735,1.4,1494],"look":[743,6,1488],"fov":83,"imageSize":[960,600]},
  {"label":"Utility","cam":[740,1.33,1487.8],"look":[742,2,1485],"fov":93,"imageSize":[960,600]},
  {"label":"West soffit","cam":[739,1.47,1481],"look":[742,6,1473],"fov":88,"imageSize":[960,600]},
  {"label":"Cafe","cam":[738,1.48,1467],"look":[742,4,1462],"fov":90,"imageSize":[960,600]},
  {"label":"Corner reverse","cam":[737.65,1.43,1461.6],"look":[742,3.82,1461.5],"fov":85,"imageSize":[960,600]},
  {"label":"Rear underside","cam":[781.5,1.3,1489.8],"look":[779,7.44,1487],"fov":90,"imageSize":[960,600]},
  ]
};
export default model;
