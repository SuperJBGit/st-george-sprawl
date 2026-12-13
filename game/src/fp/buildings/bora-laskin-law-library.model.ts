import {Vector3} from 'three';
import type {Frame,Kit,V2} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const slab='concrete:#bebbae',stone='limestone:#b8b3a0,#d3cbb9';
const blade='limestone:#cbc6b6,#e2ddd0',dark='paint:#393b38';
const finish=['paint:#8c8175','paint:#a09587','paint:#83796f'];
const panes=['glass:#4d6065','glass:#56676b','glass:#495b61'];
const sill=4.085,crest=12.56;
const strip=(k:Kit,f:Frame,a:number,b:number,lo:number,hi:number,offset:number,mat:string)=>
  k.quad(k.at(f,a,lo,offset),k.at(f,b,lo,offset),k.at(f,b,hi,offset),k.at(f,a,hi,offset),mat,f.n);
function skin(k:Kit,f:Frame,lo:number,hi:number,mat:string){
  strip(k,f,0,f.len,lo,hi,.18,mat);
}
function fins(k:Kit,f:Frame,count:number,pitch:number){
  skin(k,f,sill,crest,dark);
  const first=(f.len-(count-1)*pitch)/2;
  for(let i=0;i<count;i++){
    const center=first+i*pitch,x=center-.0985;
    // Three stacked limestone sections and two recessed bedding joints.
    for(const [lo,hi] of [[sill,6.85],[6.872,9.64],[9.662,crest+.045]]){
      k.boxF(f,x,lo,.197,hi-lo,.27,.98,blade);
    }
    const a=center+.100,b=Math.min(f.len,center+pitch-.100);
    if(a>=b)continue;
    for(let j=0;j<2;j++){
      const lo=j?8.23:sill,hi=j?crest-.11:8.19;
      const split=a+(b-a)*([.33,.51,.68,.34,.44][(i+j*2)%5]);
      strip(k,f,a,split-.016,lo,hi,.235,finish[(i+j)%3]);
      strip(k,f,split+.016,b,lo,hi,.209,panes[(i+j)%3]);
      k.boxF(f,split-.018,lo,.036,hi-lo,.205,.306,dark);
      k.boxF(f,split+.02,lo+(hi-lo)*.40,b-split-.03,.047,.211,.267,dark);
    }
    k.boxF(f,a,8.16,b-a,.08,.22,.34,'paint:#62645c');
  }
  k.boxF(f,.02,crest-.098,f.len-.04,.124,.16,.48,'paint:#a8aaa1');
}
function westBase(k:Kit,f:Frame){
  skin(k,f,.04,sill,stone);
  // Grade windows under the stone head. The raised southern shoulder interrupts the low run.
  for(let i=0;i<8;i++){
    const a=6.85+i*3.62;
    strip(k,f,a,a+3.24,.43,2.52,.215,'glass:#626459');
    k.boxF(f,a-.052,.36,.072,2.24,.207,.39,dark);
    k.boxF(f,a+3.22,.36,.072,2.24,.207,.39,dark);
    k.boxF(f,a,2.51,3.24,.086,.207,.39,dark);
    k.boxF(f,a,.35,3.24,.08,.205,.465,slab);
    k.boxF(f,a+1.61,.44,.052,2.04,.211,.29,dark);
  }
  const vent=f.len-4.53;
  strip(k,f,vent,vent+2.52,.32,1.67,.26,'paint:#252b2c');
  for(let y=.38;y<1.66;y+=.125)k.boxF(f,vent+.03,y,2.46,.043,.265,.34,'paint:#535855');
}
function cheek(k:Kit,flight:Frame,side:number,run:number,height:number){
  const points=[k.at(flight,0,.49,side),k.at(flight,run,height+.43,side),
    k.at(flight,run,height+.43,side+.22),k.at(flight,0,.49,side+.22)];
  for(let i=0;i<4;i++){
    const j=(i+1)%4,a=points[i].clone(),b=points[j].clone();a.y=b.y=.03;
    k.quad(a,b,points[j],points[i],slab);
  }
  k.face(points,'concrete:#c6c4ba',new Vector3(0,1,0));
}
function tube(k:Kit,a:Vector3,b:Vector3,r:number,material='metal:#858984'){
  const along=b.clone().sub(a).normalize();
  const across=new Vector3(0,0,1).cross(along).normalize(),other=along.clone().cross(across);
  const p=(c:Vector3,i:number)=>c.clone().addScaledVector(across,r*Math.cos(i*Math.PI/4)).addScaledVector(other,r*Math.sin(i*Math.PI/4));
  for(let i=0;i<8;i++)k.quad(p(a,i),p(b,i),p(b,i+1),p(a,i+1),material);
}
function terrace(k:Kit){
  const flight=k.edge(1040.9,702.15,1047.41,705.55),count=17,rise=.16,top=count*rise;
  const run=flight.len/count;
  for(let i=0;i<count;i++)k.boxF(flight,i*run,.024,run,(i+1)*rise-.024,-1.90,1.90,slab);
  for(const side of [-2.12,1.90]){
    cheek(k,flight,side,flight.len,top);
    const offset=side+.11;
    tube(k,k.at(flight,-.18,.93,offset),k.at(flight,flight.len+.17,top+.98,offset),.039);
    tube(k,k.at(flight,flight.len+.17,top+.98,offset),k.at(flight,flight.len+.96,top+.98,offset),.039);
    for(let i=1;i<count;i+=5){
      const p=k.at(flight,i*run,0,offset);
      k.ngon(p.x,p.z,.034,i*rise+.40,i*rise+1,'metal:#868a85',8);
    }
  }
  const join:V2[]=[[1046.47,707.34],[1048.35,703.76],[1051.51,704.72],[1051.74,705.64],[1046.74,707.46]];
  k.prism(join,.031,top-.025,slab,'concrete:#bfc1b6');
  // Terrace follows the approach behind the stair, below the detached bench and north glazing.
  const deck:V2[]=[[1043.91,708.83],[1047.40,707.68],[1050.13,705.56],
    [1089.75,705.56],[1089.75,710.70],[1043.91,710.70]];
  k.prism(deck,.028,top,slab,'concrete:#c6c5ba');
  k.box({cx:1047.6,cz:710.16,w:7.08,d:.94},top+.012,3.84,'concrete:#ada89c','concrete:#9b9d7d');
  // Low planted crown behind the north cheek, seen over the stair in the winter photo.
  for(let i=0;i<17;i++){
    const px=1044.4+i*.39,pz=710.17+.20*Math.sin(i*2.71);
    const height=.34+.18*Math.sin(i*5.15);
    k.ngon(px,pz,.27+.06*Math.cos(i),3.845,3.845+height,'paint:#6e725a',7);
    for(let j=0;j<3;j++){
      const x2=px+(j-1)*.09;
      tube(k,new Vector3(x2,3.87,pz-.14),new Vector3(x2+.07*Math.sin(i+j),4.34+.16*Math.cos(i+j),pz-.06),.012,'paint:#837760');
    }
  }
  k.box({cx:1068.5,cz:706.2,w:8.7,d:.64},top+.32,top+.54,'limestone:#b4b2a6,#d2cfc0');
  for(const cx of [1064.65,1072.35])k.box({cx,cz:706.2,w:.35,d:.46},top+.005,top+.34,slab);
}
function northGlass(k:Kit,f:Frame){
  skin(k,f,.035,8.035,'metal:#6f7772');
  const pitch=f.len/19;
  for(let i=0;i<19;i++){
    const x=i*pitch;
    strip(k,f,x+.04,x+pitch-.03,2.91,5.92,.213,'glass:#63777c');
    strip(k,f,x+.04,x+pitch-.03,5.99,7.96,.213,'glass:#819197');
    k.boxF(f,x+.007,2.8,.048,5.19,.209,.291,dark);
  }
  k.boxF(f,.012,2.77,f.len-.024,.135,.20,.365,'metal:#a3a69c');
  k.boxF(f,.012,5.92,f.len-.024,.070,.20,.32,dark);
  k.boxF(f,.012,7.96,f.len-.024,.097,.20,.33,'metal:#969e9a');
}
function court(k:Kit,f:Frame){
  skin(k,f,.035,crest,'metal:#79746d');
  const pitch=f.len/7;
  for(let i=0;i<7;i++){
    const x=i*pitch,split=x+pitch*.62;
    k.boxF(f,x+.027,.56,split-x-.055,crest-.65,.197,.357,finish[i%3]);
    for(let j=0;j<2;j++){
      const lo=j?6.67:.6,hi=j?crest-.13:6.56;
      strip(k,f,split+.025,x+pitch-.039,lo,hi,.209,'glass:#444c50');
      k.boxF(f,split+.024,lo+(hi-lo)*.41,x+pitch-split-.056,.065,.215,.294,dark);
    }
    k.boxF(f,split-.037,.56,.072,crest-.65,.205,.366,dark);
    k.boxF(f,x+.02,6.51,pitch-.04,.075,.217,.37,'paint:#655e56');
    for(const level of [3.32,9.36])strip(k,f,x+.037,split-.034,level,level+.029,.366,'paint:#71695f');
  }
  k.boxF(f,.22,.045,f.len-.44,.49,.32,1.31,slab);
  k.boxF(f,.31,.54,f.len-.62,.14,.44,1.19,'paint:#626e50');
}
const model:BuildingModel={
 name:'Bora Laskin Law Library',overlay:true,
 facades:[{"label":"Philosopher's Walk fins and lower reading-room windows","a":[1044,754.71],"b":[1043.79,711.2],"photos":3},{"label":"Northwest fin turn and stair cheek","a":[1043.79,711.2],"b":[1053.97,711.17],"photos":2},{"label":"North terrace glass","a":[1055.1,711.17],"b":[1086.8,711.07],"photos":2},{"label":"Hoskin-facing library fin return","a":[1068.04,754.64],"b":[1044,754.71],"photos":3},{"label":"Forum passage library panels","a":[1067.97,740.65],"b":[1068.035,753.9],"photos":1}],
 views:[{"label":"Southwest dusk, B+H","ref":"https://images.adsttc.com/media/images/5832/5f9a/e58e/ceb1/c100/02a3/large_jpg/_TH_1102_copy.jpg?1479696276","cam":[1030.4,1.7,765.4],"look":[1042.4,5.15,749.7],"fov":77,"imageSize":[1500,1000]},{"label":"Northwest approach, Norsworthy 2023","ref":"https://images.squarespace-cdn.com/content/v1/660aece8bddffd25d391f3ae/73d3b1e0-0d06-4c40-8b7f-59a0dd063267/scott-norsworthy-jackman-law-12.jpg","cam":[1036.3,1.65,694.4],"look":[1044.9,5.57,713.4],"fov":61,"imageSize":[1600,1067]},{"label":"North stair and fin return, library February 2016","ref":"https://bllreference.wordpress.com/wp-content/uploads/2016/02/2016-02-22-08-39-46.jpg","cam":[1034.1,1.62,696.68],"look":[1048.43,5.57,710.07],"fov":59,"imageSize":[1360,1020]},{"label":"North terrace toward Flavelle, HPA","ref":"https://cdn.prod.website-files.com/67dad124930e6770d64e9036/6850631d2014ec8130515069_1306_N232_jpg2.jpg","cam":[1056.4,4.65,709.7],"look":[1090.7,6.6,702.6],"fov":58,"imageSize":[1500,1000]},{"label":"South terminal and crescent, University Planning","ref":"https://updc.utoronto.ca/wp-content/uploads/2018/04/bh-pw-night-690.jpg","cam":[1057.4,1.82,779.4],"look":[1063.4,6.4,759.8],"fov":79,"imageSize":[750,420]},{"label":"Hoskin arrival, Norsworthy 2023","ref":"https://images.squarespace-cdn.com/content/v1/660aece8bddffd25d391f3ae/ab3e4110-9fe7-4259-96ce-d9e546059404/scott-norsworthy-jackman-law-08.jpg","cam":[1063.3,1.67,798.8],"look":[1061.6,6.9,759.5],"fov":59,"imageSize":[1600,900]},{"label":"Forum passage looking southwest, Norsworthy 2023","ref":"https://images.squarespace-cdn.com/content/v1/660aece8bddffd25d391f3ae/e428497c-3997-496e-8b62-70fe84ef099f/scott-norsworthy-jackman-law-09.jpg","cam":[1076.2,2.05,740.9],"look":[1065.5,5.1,755],"fov":72,"imageSize":[1600,1090]}],
 build(k){
   const west=k.edge(1044,754.71,1043.79,711.2),north=k.edge(1043.79,711.2,1053.97,711.17);
   const south=k.edge(1068.04,754.64,1044,754.71),east=k.edge(1067.96,738.07,1068.04,754.64);
   fins(k,west,28,1.596);westBase(k,west);
   fins(k,north,7,1.55);skin(k,north,.045,sill,slab);
   const reveal=k.edge(1053.97,711.17,1054,713.24);
   fins(k,reveal,1,1.55);
   fins(k,south,15,1.596);skin(k,south,.035,sill,stone);
   k.boxF(south,.09,.04,south.len-.18,2.89,.22,.87,slab);
   k.boxF(south,.17,2.94,south.len-.34,.13,.32,.78,'paint:#747961');
   northGlass(k,k.edge(1053.97,711.17,1089.97,711.06));
   // Upper set-back plane follows City 774 behind the lower 8 m terrace strip.
   skin(k,k.edge(1054,713.24,1090.01,713.04),8.02,crest,'metal:#79868a');
   court(k,east);terrace(k);
 }
};
export default model;
