import type { Kit,Frame } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const stone='concrete:#eadcc3',edge='concrete:#9c9588',joint='paint:#827b70';
const dark='paint:#443e39',shadow='paint:#181719', bronze='metal:#47413b';
const glass='glass:#4b443e',smoke='paint:#565b53',red='litSurface:#bd3120',white='litSurface:#fff5db';
const digits:Record<string,number[]>={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],
 K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],N:[17,25,25,21,19,19,17],
 O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
};
function storefront(k:Kit,f:Frame,west:boolean) {
  const plane=(x:number,y:number,w:number,h:number,d:number,m:string)=>
    k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);
  const box=(x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
  function lettering(title:string,x:number,y:number,w:number,h:number,d:number,m:string) {
    const u=w/(title.length*6-1),v=h/7;
    for(let i=0;i<title.length;i++){
      const glyph=digits[title[i]];
      if(!glyph)continue;
      for(let row=0;row<7;row++){
        for(let j=0;j<5;j++){
          if(!(glyph[row]&(16>>j)))continue;
          const start=j;
          while(j<4 && glyph[row]&(8>>j))j++;
          plane(x+(west?(i*6+start)*u:w-(i*6+j+1)*u),y+v*(6-row),u*(j-start+1),v,d,m);
        }
      }
    }
  }
  function disk(x:number,y:number,w:number,h:number,d:number,m:string) {
    k.face(Array.from({length:24},(_,i)=>{
      const a=i*Math.PI/12;
      return k.at(f,x+Math.cos(a)*w/2,y+Math.sin(a)*h/2,d);
    }),m,f.n);
  }
  function badge(x:number,w:number) {
    const y=6.46;
    disk(x,y,w,w*1.07,.518,white);
    for(const s of [-1,1])disk(x,y+s*w*.298,w*.75,w*.26,.536,'litSurface:#ee8d2b');
    plane(x-w*.409,y-w*.196,w*.818,w*.397,.55,white);
    lettering('BURGER',x-w*.39,y+.013,w*.78,w*.154,.57,red);
    lettering('KING',x-w*.36,y-w*.17,w*.72,w*.153,.57,red);
  }
  const len=f.len;
  // Openings have a continuous inner wall. Cap, jambs and deep returns
  // turn toward City 2858 at the lane and the independently owned shops.
  const cut=west ? .041:.48;
  box(cut,-.04,len-cut-.068,8.02,-.96,.13,shadow);
  box(.017,7.92,len-.036,.46,-1,.49,edge);
  box(.022,8.38,len-.05,.088,-1,.55,bronze);
  box(.069,7.83,len-.121,.09,-.06,.46,dark);
  for(let x=1.1;x<len;x+=1.52)plane(x,7.93,.018,.43,.51,joint);
  function pier(x:number,w:number,logo=false) {
    box(x,-.023,w,7.94,x===0&&!west?-.025:.06,.456,stone);
    for(const y of [1.21,3.6,6.06])plane(x,y,w,.021,.473,joint);
    if(logo)badge(x+w/2,Math.min(w*.86,1.61));
  }
  function bay(x:number,end:number,n:number,door:number,sill:number,kind:string) {
    const w=end-x,step=w/n;
    box(x,.02,w,sill-.02,.1,.37,kind==='popeyes'?'concrete:#ac8463':stone);
    box(x,3.41,w,.27,.1,.43,dark);
    box(x,6.79,w,.088,.1,.28,dark);
    for(let i=0;i<n;i++){
      const a=x+i*step,entry=i===door;
      plane(a,3.68,step,3.11,.18,kind==='side' && west ? 'glass:#aba69b':i%3===0?smoke:glass);
      plane(a,6.87,step,.96,.18,'glass:#465055');
      const lower=entry ? .155:.227;
      plane(a,sill,step,3.41-sill,lower,kind==='side'&&!entry?smoke:glass);
      if(!entry && kind!=='side'){
        plane(a+.041,sill+.24,step-.087,.083,.243,bronze);
        plane(a+.032,2.73,step-.07,.054,.248,'litSurface:#80603a');
      }
      if(entry){
        for(const t of [a,a+step-.092])box(t,sill,.092,3.41-sill,.14,.358,dark);
        box(a,sill,step,.105,.145,.373,bronze);
        box(a,2.55,step,.124,.14,.35,dark);
        box(a+step*.77,sill+.9,.044,.48,.17,.292,'metal:#cac4b8');
        plane(a+.18,1.53,step*.32,.39,.174,white);
      }else if(kind==='side'){
        plane(a,.8,step,1.52,.244,'paint:#465352');
      }
    }
    for(let i=1;i<n;i++){
      const a=x+i*step;
      box(a-.047,3.68,.094,4.15,.137,i%3 ? .305:.37,dark);
      if(i!==door && i!==door+1)box(a-.056,sill,.112,3.41-sill,.14,.36,dark);
    }
    if(door>=0){
      const a=x+door*step;
      box(a-.035,.065,step+.07,sill-.056,.31,.53,edge);
    }
    if(kind==='burger'){
      box(x+.034,3.26,w-.068,.53,.326,.567,shadow);
      lettering('BURGER KING',x+w*.111,3.314,w*.778,.436,.59,'litSurface:#fffef2');
    }
  }
  pier(0,1.43,!west);
  if(!west){
    bay(1.43,8.02,6,4,.12,'burger');
    pier(8.02,1.22);
    // Net Plaza entrance and Go Grill occupy the remaining College bays.
    bay(9.24,11.67,2,0,.135,'side');
    bay(11.67,len-.64,3,1,.15,'side');
    box(9.24,2.97,2.43,.62,.345,.532,'paint:#1e644a');
    lettering('NET PLAZA',9.38,3.13,2.14,.29,.558,white);
    box(11.68,2.97,len-12.33,.66,.342,.525,shadow);
    lettering('GO GRILL',11.87,3.14,len-12.76,.315,.55,white);
    for(const x of [9.39,10.52])plane(x,2.32,1,.55,.34,x<10?'paint:#1b3222':'paint:#286b47');
    lettering('COPY',10.61,2.48,.81,.22,.369,white);
    for(const x of [8.11,8.95])box(x,.12,.18,2.86,.423,.501,'paint:#e1d5b6');
    plane(8.29,.39,.66,2.48,.481,smoke);
    plane(8.32,.55,.56,.76,.493,red);
    box(8.13,1.57,1.04,.12,.461,.512,white);
    pier(len-.64,.64);
    return;
  }
  bay(1.43,7.86,6,2,.13,'burger');
  pier(7.86,1.76,true);
  bay(9.62,16.94,7,3,.34,'side');
  pier(16.94,1.65);
  bay(18.59,25.02,7,1,.5,'popeyes');
  pier(25.02,1.87);
  bay(26.89,len-.91,6,4,.65,'pizza');
  pier(len-.91,.91);

  // Rail on the side door landing. No furniture in the clear walk.
  for(let j=0;j<9;j++)box(12.44+j*.177,.34,.028,.89,.556,.591,dark);
  box(12.41,1.22,1.49,.043,.54,.61,dark);
  box(12.36,.13,1.62,.22,.36,.62,edge);
  box(19.35,.06,1.23,.21,.43,.685,stone);
  box(32.04,.058,1.57,.29,.42,.65,edge);
  // Coloured return, patterned upper surround and projecting blade.
  const orange='litSurface:#ed772c', cherry='litSurface:#9f2537',sand='paint:#efbc61';
  box(18.57,7.37,6.47,.16,.21,.71,cherry);
  for(const x of [18.59,24.39])plane(x,3.69,.63,3.69,.385,sand);
  plane(19.22,6.64,5.17,.73,.385,orange);
  for(let i=0;i<8;i++){
    const x=18.98+.79*i;
    disk(x,6.98,.46,.49,.41,i%2?sand:cherry);
    for(const t of [18.91,24.71])disk(t,3.89+i*.373,.31,.29,.411,i%2?cherry:orange);
  }
  box(18.08,3.61,.146,3.22,.39,.735,red);
  for(let i=0;i<7;i++)lettering('POPEYES'[i],18.087,6.34-i*.397,.131,.26,.752,white);
  box(19.44,3.42,4.82,.47,.38,.592,cherry);
  lettering('LOUISIANA KITCHEN',19.61,3.52,4.48,.245,.615,white);
  plane(19.5,4.015,4.69,.96,.40,dark);
  lettering('POPEYES',19.61,4.08,4.48,.824,.442,orange);
  for(const x of [28.5,31.56])box(x,3.135,.36,.139,.3,.53,white);
  box(26.9,3.29,len-27.83,1.07,.31,.56,'litSurface:#13512d');
  lettering('PIZZA NOVA',27.17,3.52,4.42,.63,.58,'litSurface:#cc392c');
  lettering('OPEN',27.04,1.84,.83,.27,.242,red);
  for(const x of [1.9,7,10.23,21.46,22.42,23.38,24.21]){
    const y=x<15?1.68:1.48;
    plane(x,y,.64,1.28,.251,'paint:#8e3921');
    disk(x+.32,y+.47,.57,.48,.258,sand);
    plane(x+.064,y+1.09,.51,.06,.273,white);
    if(x>20){
      for(const s of [.28,.61])disk(x+.27+s*.14,y+s,.47,.23,.283,orange);
      plane(x+.07,y+.88,.48,.074,.269,sand);
      continue;
    }
    for(const [j,m] of [[.28,red],[.37,sand],[.47,dark],[.52,'paint:#667139']] as const)
      plane(x+.067,y+j,.505,.055,.277,m);
  }
}

const model:BuildingModel={
  name:'College and Spadina southeast bank',overlay:true,
  facades:[
    {label:'College return',a:[406,1452.8],b:[421.7,1452.8],photos:2},
    {label:'Spadina tenants',a:[406,1452.8],b:[405.9,1487.9],photos:5},
  ],
  views:[
    {"label":"NW signal","cam":[387.6317869319391,2.5,1428.1516225442883],"look":[396.03666909041743,1.8015846101650455,1446.2998443828624],"fov":57,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref0.jpg"},
    {"label":"East seam context","cam":[436.3153232155471,2.5,1430.592104783462],"look":[426.8796931618411,1.1014637611297917,1448.2264146789357],"fov":86,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref1.jpg"},
    {"label":"August 2025 context","cam":[386,1.6,1375],"look":[411,7,1453],"fov":47,"imageSize":[532,409],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref2.jpg"},
    {"label":"Spadina entries","cam":[393.777621443121,2.5,1468.219099368855],"look":[412.9883571563718,1.8015846101650455,1473.7821590805272],"fov":79,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref3.jpg"},
    {"label":"Southwest reverse","cam":[375.73194323467067,2.5,1487.4251109344661],"look":[395.6277860699052,0.044308781941908126,1485.3866218185651],"fov":82,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref4.jpg"},
    {"label":"College fascia","cam":[387.6317869319391,2.5,1428.1516225442883],"look":[401.7368501091714,1.451844414339176,1442.3307336859039],"fov":46,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref5.jpg"},
    {"label":"Corner doors","cam":[393.777621443121,2.5,1468.219099368855],"look":[410.38759531142676,0.7502267294815199,1457.0786878821011],"fov":68,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref6.jpg"},
    {"label":"Pizza return","cam":[393.777621443121,2.5,1468.219099368855],"look":[404.0334665175445,0.7502267294815199,1485.389353933346],"fov":67,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref7.jpg"},
    {"label":"Lane mouth","cam":[375.73194323467067,2.5,1487.4251109344661],"look":[394.7368283027184,0.7502267294815199,1493.655226788148],"fov":46,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref8.jpg"},
    {"label":"Walk 0","cam":[398,1.2,1446],"look":[407,3.9,1456],"imageSize":[760,490],"fov":87},
    {"label":"Walk 1","cam":[397,1.2,1494],"look":[406,3.9,1483],"imageSize":[760,490],"fov":87},
    {"label":"Walk 2","cam":[412,1.65,1444],"look":[407,3.9,1453],"imageSize":[760,490],"fov":87},
    {"label":"Walk 3","cam":[403,1.65,1450],"look":[408,2.35,1455],"imageSize":[760,490],"fov":87},
    {"label":"Walk 4","cam":[402,1.65,1457],"look":[406,2.35,1457],"imageSize":[760,490],"fov":87},
    {"label":"Walk 5","cam":[402,1.65,1464],"look":[406,2.35,1467],"imageSize":[760,490],"fov":87},
    {"label":"Walk 6","cam":[402,1.65,1474],"look":[406,2.35,1472],"imageSize":[760,490],"fov":87},
    {"label":"Walk 7","cam":[402,1.65,1487],"look":[406,2.35,1483],"imageSize":[760,490],"fov":87},
    {"label":"Walk 8","cam":[402,1.65,1490],"look":[410,2.35,1488],"imageSize":[760,490],"fov":87},
    {"label":"Walk 9","cam":[418,1.65,1448],"look":[421,2.35,1453],"imageSize":[760,490],"fov":87},
    {"label":"Walk 10","cam":[403,1.65,1453],"look":[406,7.7,1454],"imageSize":[760,490],"fov":87},
    {"label":"Walk 11","cam":[403,1.65,1479],"look":[406,7.7,1475],"imageSize":[760,490],"fov":87},
    {"label":"College shop seam","cam":[387.6317869319391,2.5,1428.1516225442883],"look":[403.57293147037086,2.1508987014356484,1440.2296981693548],"fov":20,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref10.jpg"},
    {"label":"College corner entry","cam":[387.6317869319391,2.5,1428.1516225442883],"look":[401.48724222916724,2.1508987014356484,1442.5747414339914],"fov":22,"imageSize":[760,507],"ref":"../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref11.jpg"},
  ],
  build(k){
    const w=k.edge(406.1,1452.95,406.04,1487.9,[-1,0]);
    const n=k.edge(405.64,1452.95,421.7,1452.95,[0,-1]);
    storefront(k,w,true);
    storefront(k,n,false);
  },
};
export default model;
