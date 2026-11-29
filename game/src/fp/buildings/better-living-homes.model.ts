import type { BuildingModel, View } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';

const pale='paint:#c1c3bc', graphite='paint:#4b5050', buff='brick:#bea47b', glass='paint:#4c626a';
const facade=(label:string,a:V2,b:V2,photos:number)=>({label,a,b,photos});
const street=facade('East curtain wall and buff piers',[672.81,31.60],[672.81,49.53],2);
const entry=facade('East lobby and approach',[672.81,34.5],[672.81,43.5],3);
const flank=facade('South balcony stack',[645,51.05],[672.40,51.10],1);
const corner=facade('North balcony ends',[669,29.75],[672.54,29.80],1);
function view(file:string,label:string,imageSize:[number,number],cam:[number,number,number],look:[number,number,number],fov:number):View {
  return {label,imageSize,cam,look,fov,ref:'../map-pipeline/reference/photos/better-living-homes/'+file};
}
function balconies(k:Kit,f:Frame,length:number,lowest:number){
  for(let floor=lowest;floor<10;floor++){
    const y=3.58+floor*3.04;
    k.boxF(f,.02,y,length-.04,.20,-.03,1.60,pale);
    k.boxF(f,.04,y+1.17,length-.08,.055,1.50,1.57,graphite);
    for(let t=.12;t<length-.08;t+=.31)k.boxF(f,t,y+.202,.033,.965,1.514,1.549,graphite);
    for(const t of [.05,length-.12]){
      k.boxF(f,t,y+1.165,.042,.055,.04,1.49,graphite);
      for(let d=.15;d<1.49;d+=.29)k.boxF(f,t+.006,y+.205,.031,.95,d,d+.03,graphite);
    }
  }
}
function address(k:Kit,f:Frame){
  const segments=['abged','abcdef','afgecd'];
  const horizontal:Record<string,number>={a:.29,g:.15,d:0};
  for(let i=0;i<3;i++){
    const left=3.04-i*.23;
    for(const s of segments[i]){
      if(s in horizontal) k.boxF(f,left,1.71+horizontal[s],.154,.019,.085,.094,graphite);
      else k.boxF(f,left+('bc'.includes(s)?0:.14),1.734+('bf'.includes(s)?.14:0),.019,.117,.085,.094,graphite);
    }
  }
}
function lobby(k:Kit,f:Frame){
  k.boxF(f,1.15,.04,11.8,3.48,-.10,0,graphite);
  // In the owner photograph the two door leaves meet below a high transom.
  const outer = 2.05, span = 5.58, meeting = outer + span / 2;
  k.boxF(f, outer, .12, span, 2.66, .018, .045, 'paint:#526561');
  for (const offset of [0, 1.47, span / 2, span - 1.47, span])
    k.boxF(f, outer + offset - .018, .12, .036, 2.66, .046, .072, pale);
  for (const height of [.12, 2.22, 2.75])
    k.boxF(f, outer, height, span, .034, .073, .082, pale);
  address(k,f);
  for (const t of [meeting - .13, meeting + .10])
    k.boxF(f, t, 1.03, .035, .46, .10, .19, pale);
  for(let i=0;i<18;i++)k.boxF(f,8.32,.39+i*.14,4.15,.043,.015,.062,graphite);
  k.boxF(f,1.13,3.18,11.84,.42,.015,2.76,'paint:#292c2b');
  k.boxF(f,1.28,.03,.43,3.14,2.13,2.62,graphite);
  k.boxF(f,7.87,.04,.44,3.12,2.10,2.63,graphite);
  for(const t of [3.0,6.1])k.boxF(f,t,3.153,1.25,.02,1.42,1.53,'paint:#e8e4d9');
  // Planted bed on the south side of the entry path, visible behind the low coping.
  const garden:V2[]=[[676.1,41.38],[678.4,41.5],[680.7,42.0],[681.8,42.6],[681.84,49.78],[676.1,49.78]];
  k.prism(garden,.02,.45,'ashlar:#a29784','paint:#687d4d');
  const edging=k.edge(681.94,42.71,681.94,49.81,[1,0]);
  k.boxF(edging,0,.03,edging.len,.46,-.04,.23,'ashlar:#a59680');
  k.boxF(edging,.01,.88,edging.len-.02,.04,.09,.15,graphite);
  for(let t=.08;t<edging.len;t+=.24)k.boxF(edging,t,.49,.032,.38,.1,.13,graphite);
  for(let i=0;i<8;i++)
    k.dome(679.2+Math.sin(i*2.1)*1.2,42.35+i*.79,.38+i%3*.10,.46,.38,'paint:#506b3e',9,3);
  k.dome(682.8,38.05,.66,.02,.46,'rubble:#b5aea5',9,3);
  k.ngon(679.0,42.3,.065,.45,2.55,graphite,8);
  for(const dz of [-.29,0,.29]){
    const top=2.53+(dz===0?.22:0);
    k.box({cx:679,cz:42.3+dz/2,w:.07,d:Math.abs(dz)+.07},2.37,2.43,graphite);
    k.ngon(679,42.3+dz,.12,2.42,top+.23,'paint:#c8c2ae',6);
    k.cone(679,42.3+dz,.155,top+.231,top+.36,graphite,6);
  }
  // Curved cap and rail follow the grass side of the approach, leaving an open path to the doors.
  for(const sign of [-1,1]){
    const pts:V2[]=[];
    for(let j=0;j<=12;j++){
      const angle=j*Math.PI/24;
      pts.push([676+6*Math.sin(angle),38.3+sign*(2.42+1.82*(1-Math.cos(angle)))]);
    }
    const outer=pts.map(([x,z]):V2=>[x+.05,z+sign*.35]);
    const ring=[...pts,...outer.reverse()];
    k.prism(ring,.02,.47,'ashlar:#a49784','paint:#c0b7a6');
    for(let j=0;j<12;j++){
      const rail=k.edge(...pts[j],...pts[j+1],[0,sign]);
      k.boxF(rail,.006,.86,rail.len-.012,.035,.11,.15,graphite);
      k.boxF(rail,.008,.49,.034,.36,.115,.145,graphite);
    }
  }
}
const model:BuildingModel={
 name:'Better Living Homes',overlay:true,facades:[street,entry,flank,corner],
 views:[
 view('1427213908_315.JPG','Lobby from sidewalk',[768,512],[693,1.65,38.3],[674,1.68,38.5],40),
 view('1427213914_314.JPG','Owner street elevation',[512,768],[711,1.65,39],[673,14.0,40.6],43),
 view('1427214203_309.JPG','Garden and retaining edge',[512,768],[686,1.62,51.1],[681,2.45,43.0],52),
 view('sherwood-towers-206-st-george-st-normal-6511bc888e0aa9.08341425.jpg','Southeast approach',[640,480],[718,1.75,64],[667,16,44],62)],
 build(k){
  const east=k.edge(673.26,31.6,673.26,49.53,[1,0]);
  lobby(k,east);
  for(const t of [.02,14.36])k.boxF(east,t,3.62,3.55,30.08,-.11,-.01,buff);
  k.boxF(east,3.58,3.62,10.77,30.08,-.115,-.012,'paint:#90999a');
  for(let row=0;row<10;row++){
    const y=4.2+row*3.01;
    for(let i=0;i<9;i++)k.window(east,3.64+i*1.183,y,1.115,1.60,{frame:pale,glass,panes:[1,1],z:.013});
  }
  const south=k.edge(644.80,51.53,672.40,51.58,[0,1]);
  balconies(k,south,south.len,0);
  for(let i=0;i<5;i++){
    const t=5.3+i*4.36;
    k.boxF(south,t,.05,.50,3.48,.02,.70,buff);
    k.window(south,t+.59,.27,3.29,2.48,{panes:[3,1],glass,frame:graphite,z:.01});
  }
  balconies(k,k.edge(669,29.30,672.54,29.35,[0,-1]),3.54,1);
 }
};
export default model;

