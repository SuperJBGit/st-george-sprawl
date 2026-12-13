import type {Kit,Frame} from '../kit/kit';
import type {BuildingModel} from '../kit/models';
const limestone='ashlar:#c0b5a6', rough='rubble:#bcae9c',plaster='stucco:#ada7a0',glass='glass:#30404a', metal='paint:#514e4a',alum='metal:#978c80',dark='paint:#323334',base='concrete:#bcb3a7';
function build(k:Kit){
 const north=(x:number,z:number,w:number)=>k.edge(x,z,x+w,z,[0,-1]);
 const south=(x:number,z:number,w:number)=>k.edge(x,z,x+w,z,[0,1]);
 const west=(x:number,z:number,w:number)=>k.edge(x,z,x,z+w,[-1,0]);
 const b=(f:Frame,x:number,y:number,w:number,h:number,d:number,e:number,m:string)=>k.boxF(f,x,y,w,h,d,e,m);
 function bank(f:Frame,n:number,lo:number,hi:number,depth:number){
  const pitch=f.len/n;
  b(f,0,lo,f.len,hi-lo,-.035,.018,glass);
  for(let i=0;i<=n;i++){
   const x=(f.len-.18)*i/n;
   b(f,x,lo,.18,hi-lo,.022,depth,limestone);
   b(f,x+.059,lo,.064,hi-lo,depth+.003,depth+.025,alum);
   if(i<n)b(f,x+pitch*.51,lo,.038,hi-lo,.02,.096,metal);
  }
  for(let y=lo+1.1;y<hi-.1;y+=1.73)b(f,.035,y,f.len-.07,.046,.021,.102,metal);
  b(f,-.04,lo-.147,f.len+.08,.143,-.02,depth+.113,base);
  b(f,-.12,hi,f.len+.24,.22,-.21,depth+.29,metal);
  b(f,-.093,hi+.221,f.len+.186,.086,-.14,depth+.31,alum);
 }
 function doors(f:Frame,lo:number,n:number){
  const w=f.len/n;
  b(f,0,lo,f.len,3.48,-.033,.022,glass);
  for(let i=0;i<n;i++){
   for(const x of [w*i+.02,w*(i+1)-.095])b(f,x,lo,.075,2.45,.027,.123,metal);
   for(const y of [.01,2.36])b(f,i*w+.02,lo+y,w-.04,.083,.021,.13,metal);
   b(f,i*w+.07,lo+.068,w-.14,.22,.038,.104,alum);
   b(f,i*w+(i%2?.15:w-.18),lo+.74,.037,.76,.118,.193,alum);
  }
  b(f,0,lo+2.49,f.len,.094,.03,.145,metal);
 }
 function fin(g:Frame,height:number,d:number){
  b(g,0,-.12,g.len,height+.12,-d,.12,rough);
  b(g,-.031,height,g.len+.062,.086,-d-.036,.178,metal);
  for(let x=.12;x<g.len;x+=.53)b(g,x,.25,.027,height-.27,.123,.151,limestone);
 }
 // Broad Charles wall. The two fins stand proud of the taller glazing.
 const lobby=north(1255.73,604.48,11.89);
 bank(lobby,5,.84,12.98,.51);
 b(lobby,.014,3.98,lobby.len-.028,.42,.121,.793,metal);
 b(lobby,.04,4.39,lobby.len-.08,.128,.22,.824,limestone);
 b(lobby,-.018,11.66,lobby.len+.036,1.41,-3.56,-.04,dark);
 fin(north(1251.73,602.53,4.03),15.47,5.36);
 fin(north(1267.56,603.57,3.89),14.54,4.18);
 b(north(1271.44,604,8.19),0,-.03,8.19,12.48,-2.54,.084,plaster);
 b(north(1279.63,604.75,6.03),0,.05,6.03,11.75,-.51,.076,plaster);
 const side=west(1248.45,606.51,19.82);
 b(side,0,-.26,side.len,12.76,-.65,.08,plaster);
 b(side,-.08,12.42,side.len+.11,.15,-1.04,.19,metal);
 b(side,0,.03,side.len,.49,.082,.129,base);
 const entry=north(1248.91,606.08,2.81);
 doors(entry,.78,3);
 bank(entry,1,4.32,12.08,.163);
 const shade=north(1248.12,601.16,4.82);
 b(shade,0,4.21,4.82,.27,-5.74,.31,metal);
 b(shade,.047,4.114,4.73,.089,-5.66,.249,base);
 for(let j=0;j<12;j++)b(shade,.04,4.101,4.74,.013,-5.46+j*.478,-5.444+j*.478,alum);
 b(shade,.03,4.45,4.76,.058,-5.74,.34,alum);
 const screen=west(1248.64,598.48,7.83);
 const tiles=['paint:#827873','paint:#9b9083','paint:#756f6c','paint:#aaa294','paint:#968377'];
 b(screen,0,-.1,screen.len,3.68,-.44,.054,metal);
 for(let i=0;i<14;i++)for(let j=0;j<6;j++)
  b(screen,i*.559,.015+j*.592,.552,.586,.061,.089,tiles[(i*7+j*3+i*j)%5]);
 b(screen,-.02,3.572,7.87,.07,-.48,.117,metal);
 const glyphs:Record<string,number[]>={A:[2,5,7,5,5],B:[6,5,6,5,6],D:[6,5,5,5,6],E:[7,4,6,4,7],H:[5,5,7,5,5],I:[7,2,2,2,7],L:[4,4,4,4,7],R:[6,5,6,5,5],S:[7,4,7,1,7],T:[7,2,2,2,2]};
 [...'ISABEL BADER THEATRE'].forEach((c,j)=>glyphs[c]?.forEach((row,i)=>{
  for(let a=0;a<3;a++)if(row&(4>>a)){
   const u=.316+j*.156+a*.039,y=3.327-.044*i;
   const p=(x:number,h:number)=>k.at(screen,x,h,.099);
   k.quad(p(u,y),p(u+.037,y),p(u+.037,y+.043),p(u,y+.043),light,screen.n);
  }
 }));
 b(entry,.024,-.05,2.78,.83,.18,4.86,base);
 for(let i=0;i<5;i++)b(entry,.021,-.036,2.78,.669-.143*i,4.86+i*.372,5.232+i*.372,base);
 b(lobby,.13,-.065,10.03,1.18,.83,2.44,base);
 b(lobby,.36,1.116,9.57,.066,1.05,2.21,'paint:#585641');
 for(let i=0;i<14;i++)b(lobby,.43+i*.666,1.184,.61,.255+.062*(i%3),1.16,2.01,'paint:#465039');
 // Old Vic approach. Three glass faces meet the masonry returns.
 const rear=south(1250.11,633.44,8.17);
 bank(rear,4,.32,11.89,.517);
 bank(west(1249.71,626.34,7.12),3,.34,11.89,.372);
 bank(south(1258.23,633.39,3.38),2,.31,12.61,.38);
 b(rear,-.25,11.62,11.89,.31,-6.84,-.076,dark);
 fin(south(1261.39,633.52,3.20),14.98,4.32);
 fin(south(1267.62,633.11,3.12),13.83,3.51);
 bank(south(1264.61,633.06,2.99),1,3.82,12.41,.16);
 const exit=south(1264.63,633.061,2.96);
 doors(exit,.13,2);
 b(exit,-.18,3.41,3.33,.193,-.08,1.34,metal);
 b(exit,-.17,3.35,3.31,.054,-.05,1.28,base);
 b(exit,-.19,-.03,3.35,.16,.134,1.31,base);
 const blank=south(1270.74,632.31,9.56);
 b(blank,0,-.1,9.56,11.89,-.34,.14,plaster);
 b(blank,0,11.77,9.56,.11,-.45,.19,metal);
}
const light='paint:#e5ded4';

const refs=["https://torontosocietyofarchitects.ca/wp-content/uploads/2022/11/isabel-bader-theatre-victoria-college-university-toronto-02-toronto-society-architects-scott-norsworthy.jpg","https://torontosocietyofarchitects.ca/wp-content/uploads/2022/11/isabel-bader-theatre-victoria-college-university-toronto-03-toronto-society-architects-scott-norsworthy.jpg","https://torontosocietyofarchitects.ca/wp-content/uploads/2022/11/isabel-bader-theatre-victoria-college-university-toronto-04-toronto-society-architects-scott-norsworthy-scaled.jpg","https://s3.amazonaws.com/assets.hotdocs.ca/doc/HD23_Venue-Guide_Isabel-Bader.pdf#page=8","https://www.vicu.utoronto.ca/hospitality-services/hold-an-event/meeting-spaces/isabel-bader-theatre","https://torontosocietyofarchitects.ca/wp-content/uploads/2022/11/isabel-bader-theatre-victoria-college-university-toronto-01-toronto-society-architects-scott-norsworthy-scaled.jpg","https://storymaps.arcgis.com/stories/b21d9f6b99894694bdefad980e9d57ff","https://abitmoredetail.wordpress.com/2009/05/03/photo-a-spring-afternoon-at-victoria-college/","https://canadianarchitect.com/class-act/"];
const model:BuildingModel={name:"Isabel Bader Theatre",overlay:true,build,facades:[
  {
    "label": "Charles entrance and glazed bank",
    "a": [
      1248.97,
      606.5
    ],
    "b": [
      1271.45,
      604.14
    ],
    "photos": 4
  },
  {
    "label": "West stucco return",
    "a": [
      1248.97,
      606.5
    ],
    "b": [
      1248.98,
      626.34
    ],
    "photos": 2
  },
  {
    "label": "Old Vic glazed lobby",
    "a": [
      1250.19,
      632.17
    ],
    "b": [
      1280.31,
      632.24
    ],
    "photos": 2
  },
  {
    "label": "Charles fin and parapet",
    "a": [
      1252.19,
      603
    ],
    "b": [
      1279.61,
      604.14
    ],
    "photos": 3
  }
],views:[
  {
    "label": "Northwest street",
    "cam": [
      1237,
      1.65,
      583
    ],
    "look": [
      1259,
      7.77,
      604
    ],
    "fov": 75,
    "imageSize": [
      1200,
      800
    ],
    "ref": refs[0]
  },
  {
    "label": "Main canopy",
    "cam": [
      1246,
      1.63,
      590
    ],
    "look": [
      1253,
      6,
      603
    ],
    "fov": 74,
    "imageSize": [
      1200,
      800
    ],
    "ref": refs[1]
  },
  {
    "label": "Signed stone",
    "cam": [
      1240,
      1.65,
      602
    ],
    "look": [
      1249,
      3.25,
      602.5
    ],
    "fov": 61,
    "imageSize": [
      1200,
      800
    ],
    "ref": refs[2]
  },
  {
    "label": "Accessible approach",
    "cam": [
      1250.65,
      1.65,
      596.8
    ],
    "look": [
      1250.44,
      2.7,
      605.3
    ],
    "fov": 57,
    "imageSize": [
      680,
      950
    ],
    "ref": refs[3]
  },
  {
    "label": "Old Vic court",
    "cam": [
      1235,
      1.64,
      651
    ],
    "look": [
      1256,
      6.8,
      632
    ],
    "fov": 66,
    "imageSize": [
      1200,
      800
    ],
    "ref": refs[5]
  },
  {
    "label": "Spring reverse",
    "cam": [
      1264,
      1.64,
      643
    ],
    "look": [
      1250,
      5.65,
      633
    ],
    "fov": 85,
    "imageSize": [
      960,
      720
    ],
    "ref": refs[7]
  }
]};
export default model;
