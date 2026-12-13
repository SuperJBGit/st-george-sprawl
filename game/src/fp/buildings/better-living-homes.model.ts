import type { BuildingModel, View } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';

const pale='paint:#c1c3bc', graphite='paint:#4b5050', buff='brick:#bea47b';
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
    k.boxF(f,.02,y,length-.04,.20,-.03,1.60,'paint:#d4c4a3');
    k.boxF(f,.04,y+1.17,length-.08,.055,1.50,1.57,graphite);
    // The listing shows open rail bays and a light fascia along the slab nose.
    for(let t=.12;t<length-.08;t+=.98)k.boxF(f,t,y+.202,.042,.965,1.514,1.549,graphite);
    k.boxF(f,.05,y+.39,length-.1,.046,1.50,1.54,graphite);
    k.boxF(f,.05,y+.57,length-.1,.035,1.52,1.56,'paint:#a4a198');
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
  // Recess the doors behind a continuous return at each canopy jamb.
  // The backing stays behind the clear vestibule glass and stops below the soffit.
  k.boxF(f,1.15,.04,11.8,3.48,-.24,-.195,'paint:#746e60');
  k.boxF(f,1.15,.04,.88,3.03,-.18,.14,graphite);
  k.boxF(f,7.68,.04,.62,3.03,-.18,.14,graphite);
  k.boxF(f,2.04,2.90,5.63,.26,-.18,.14,graphite);
  k.boxF(f,2.05,.04,5.58,.07,-.17,.20,'metal:#b4af9e');
  k.boxF(f,8.31,.12,4.32,2.83,-.14,-.11,'paint:#202426');
  for(let j=0;j<7;j++)k.boxF(f,2.10+j*.81,.20,.038,2.48,-.153,-.139,'paint:#544f46');
  // In the owner photograph the two door leaves meet below a high transom.
  const outer = 2.05, span = 5.58, meeting = outer + span / 2;
  k.quad(k.at(f,outer,.12,.045),k.at(f,outer+span,.12,.045),k.at(f,outer+span,2.78,.045),k.at(f,outer,2.78,.045),'fitzgeraldCourtGlass',f.n);
  for (const offset of [0, 1.47, span / 2, span - 1.47, span])
    k.boxF(f, outer + offset - .018, .12, .036, 2.66, .046, .072, pale);
  for (const height of [.12, 2.22, 2.75])
    k.boxF(f, outer, height, span, .034, .073, .082, pale);
  address(k,f);
  for (const t of [meeting - .13, meeting + .10])
    k.boxF(f, t, 1.03, .035, .46, .10, .19, pale);
  for(let i=0;i<18;i++)k.boxF(f,8.32,.39+i*.14,4.15,.035,-.087,.066,'paint:#4e5453');
  k.boxF(f,1.13,3.18,11.84,.42,.015,2.76,'paint:#292c2b');
  k.boxF(f,1.28,.03,.43,3.14,2.13,2.62,graphite);
  k.boxF(f,7.87,.04,.44,3.12,2.10,2.63,graphite);
  for(const t of [3.0,6.1])k.boxF(f,t,3.153,1.25,.02,1.42,1.53,'paint:#e8e4d9');
  for(let i=0;i<17;i++)k.boxF(f,8.35+i*.249,.34,.025,2.53,-.03,.01,'paint:#353a39');
  // Planted bed on the south side of the entry path, visible behind the low coping.
  const garden:V2[]=[[676.1,41.38],[678.4,41.5],[680.7,42.0],[681.8,42.6],[681.84,49.78],[676.1,49.78]];
  k.prism(garden,.02,.45,'ashlar:#a29784','paint:#687d4d');
  const edging=k.edge(681.94,42.71,681.94,49.81,[1,0]);
  k.boxF(edging,0,.03,edging.len,.46,-.04,.23,'ashlar:#a59680');
  k.boxF(edging,.01,.88,edging.len-.02,.04,.09,.15,graphite);
  gardenRails(k,edging,edging.len);
  const southEdge=k.edge(681.94,49.81,676.1,49.81,[0,1]);
  k.boxF(southEdge,0,.03,southEdge.len,.46,-.04,.23,'ashlar:#a59680');
  gardenRails(k,southEdge,southEdge.len);
  const sign=k.edge(680,46.87,680,48.18,[1,0]);
  for(const t of [0,1.25])k.boxF(sign,t,.45,.06,1.53,-.045,.045,graphite);
  k.boxF(sign,.045,1.38,1.22,.53,-.031,.04,'paint:#d6ca9c');
  k.face([[.04,1.90],[.17,1.96],[.44,2.045],[.74,2.045],[1.07,1.96],[1.27,1.90]].map(([t,y])=>k.at(sign,t,y,.039)),'paint:#d6ca9c',sign.n);
  for(const [t,y,w] of [[.20,1.75,.89],[.30,1.62,.69],[.35,1.52,.58]])
    k.boxF(sign,t,y,w,.017,.043,.048,'paint:#615841');

  for(let i=0;i<8;i++)
    k.dome(679.2+Math.sin(i*2.1)*1.2,42.35+i*.79,.38+i%3*.10,.46,.38,'paint:#506b3e',9,3);
  k.dome(682.8,35.05,.66,.02,.46,'concrete:#b7ae9d',12,5);
  k.ngon(679.0,39.75,.065,.45,2.55,graphite,8);
  for(const dz of [-.29,0,.29]){
    const top=2.53+(dz===0?.22:0);
    k.box({cx:679,cz:39.75+dz/2,w:.07,d:Math.abs(dz)+.07},2.37,2.43,graphite);
    k.ngon(679,39.75+dz,.12,2.42,top+.23,'paint:#c8c2ae',6);
    k.cone(679,39.75+dz,.155,top+.231,top+.36,graphite,6);
  }
  // Curved cap and rail follow the grass side of the approach, leaving an open path to the doors.
  for(const sign of [-1,1]){
    const pts:V2[]=[];
    for(let j=0;j<=12;j++){
      const angle=j*Math.PI/24;
      pts.push([676+6*Math.sin(angle),36.48+sign*(2.42+1.82*(1-Math.cos(angle)))]);
    }
    if(sign===1){
      const lawn:V2[]=[...pts,[682.10,49.70],[676.02,49.70]];
      k.prism(lawn,.04,.463,'ashlar:#a49784','paint:#6c8053');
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
function gardenRails(k:Kit,f:Frame,len:number){
  k.boxF(f,0,.46,len,.078,-.08,.27,'ashlar:#bbad92');
  k.boxF(f,0,.65,len,.036,.06,.11,graphite);
  k.boxF(f,0,.904,len,.038,.06,.11,graphite);
  for(let i=0;i<Math.ceil(len/.16);i++){
    const t=.06+i*.16;
    k.boxF(f,t,.537,.028,.432,.067,.098,graphite);
    const p=k.at(f,t+.014,.969,.082);
    k.cone(p.x,p.z,.030,.969,1.043,graphite,4);
  }
  for(let t=.11;t<len;t+=1.6)k.boxF(f,t,.54,.08,.51,.042,.133,graphite);
}
function balconyBacking(k:Kit,f:Frame){
  const wall='paint:#a39681',frame='paint:#777773',darkGlass='glass:#403f39';
  // Ground: five openings in front of the City plane, lined all the way back to the glazing.
  const plane=.20, pane=.045, w=3.33, h=2.61;
  const apertures:V2[][]=[];
  for(let i=0;i<5;i++){
    const t=5.63+i*4.36,outline=k.outline(t,.24,w,h);
    apertures.push(outline);
    for(let j=0;j<4;j++){
      const [a,b]=outline[j],[c,d]=outline[(j+1)%4];
      k.quad(k.at(f,a,b,plane),k.at(f,c,d,plane),k.at(f,c,d,pane),k.at(f,a,b,pane+.05),wall);
    }
    k.window(f,t,.24,w,h,{frame,panes:[3,1],glass:darkGlass,z:pane-.05,sill:''});
    k.boxF(f,t-.06,.145,w+.12,.09,.005,.26,'paint:#adab9d');
    k.boxF(f,t-.56,.03,.48,3.51,.205,.56,buff);
  }
  k.face([[5.01,.025],[f.len,.025],[f.len,3.57],[5.01,3.57]].map(([t,y])=>k.at(f,t,y,plane)),wall,f.n,apertures.map(r=>r.map(([t,y])=>k.at(f,t,y,plane))));
  // The oblique resolves broad light wall panels and dark glazed bays behind the floor slabs.
  // Their divisions are estimates; the western end is deeply foreshortened.
  for(let floor=0;floor<10;floor++){
    const y=3.58+floor*3.04+.201;
    const height=Math.min(2.839,33.72-y);
    const cuts:V2[][]=[];
    for(let i=0;i<6;i++){
      const t=2.10+4.34*i;
      k.boxF(f,t-.16,y,.16,height,.020,.17,buff);
      const hole=k.outline(t,y+.15,2.22,Math.min(2.19,height-.28));cuts.push(hole);
      for(let j=0;j<4;j++){
        const [a,b]=hole[j],[c,d]=hole[(j+1)%4];
        k.quad(k.at(f,a,b,.134),k.at(f,c,d,.134),k.at(f,c,d,.025),k.at(f,a,b,.025),wall);
      }
      k.window(f,t,y+.15,2.22,Math.min(2.19,height-.28),{frame,glass:darkGlass,panes:[2,1],z:-.025});
      k.boxF(f,t+2.23,y,.16,height,.021,.17,wall);
      k.boxF(f,t,y+2.36,2.23,.16,.029,.178,wall);
    }
    k.face([[0,y],[f.len,y],[f.len,y+height],[0,y+height]].map(([t,h])=>k.at(f,t,h,.134)),wall,f.n,
      cuts.map(r=>r.map(([t,h])=>k.at(f,t,h,.134))));
  }
}
const model:BuildingModel={
 name:'Better Living Homes',overlay:true,facades:[street,entry,flank,corner],
 views:[
 view('1427213908_315.JPG','Lobby from sidewalk',[768,512],[692.8,1.65,36.5],[674,1.36,35.82],37),
 view('1427213914_314.JPG','Owner street elevation',[512,768],[711,1.65,39],[673,14.0,40.6],43),
 view('1427214203_309.JPG','Garden and retaining edge',[512,768],[683.15,1.60,51.67],[679.0,1.74,46.7],62),
 view('sherwood-towers-206-st-george-st-normal-6511bc888e0aa9.08341425.jpg','Southeast approach',[640,480],[718,1.75,64],[667,16,44],62)],
 build(k){
  const east=k.edge(673.26,31.6,673.26,49.53,[1,0]);
  lobby(k,east);
  // The stepped east shoulders continue as solid buff masonry up to the balcony ends.
  for(const [t,w] of [[-1.96,5.54],[14.35,5.64]]){
    k.boxF(east,t,3.61,w,30.13,-.66,-.01,buff);

  }
  k.boxF(east,-1.96,.025,3.10,3.56,-.66,-.035,'brick:#817660');
  k.boxF(east,12.64,.025,7.35,3.56,-.66,-.035,'brick:#817660');
  k.boxF(east,1.14,3.04,11.50,.55,-.17,-.055,'brick:#95836b');
  k.boxF(east,1.14,.025,11.50,.095,-.20,-.138,graphite);
  k.boxF(east,3.58,3.61,10.77,30.13,-.24,-.06,'paint:#657178');
  for(let row=0;row<10;row++){
    const y=4.2+row*3.01;
    for(let i=0;i<9;i++){
      const t=3.62+i*1.19;
      k.window(east,t,y,1.15,1.61,{frame:pale,glass:(row+i)%5===0?'glass:#677071':'glass:#596266',panes:[1,1],z:-.04});
      k.boxF(east,t,y+.32,1.15,.037,.018,.05,pale);
      k.boxF(east,t-.026,y-.58,.03,3.01,-.042,.055,pale);
    }
  }
  const south=k.edge(644.80,51.53,672.40,51.58,[0,1]);
  balconies(k,south,south.len,0);
  balconyBacking(k,south);
  // At a shallow angle along the balcony the end of the backing and the
  // east pier are separate planes. Close their short return on both sides.
  const southReturn=k.edge(672.38,51.713,673.26,51.61,[0,1]);

  const northReturn=k.edge(672.50,29.335,673.26,29.63,[0,-1]);
  for(const f of [southReturn,northReturn]){
    const low=f===southReturn?.025:6.62;
    k.quad(k.at(f,0,low),k.at(f,f.len,low),k.at(f,f.len,33.73),k.at(f,0,33.73),buff,f.n);
  }
  const north=k.edge(669,29.30,672.54,29.35,[0,-1]);
  k.boxF(north,.01,6.61,3.53,27.12,-.56,.012,'paint:#a59a86');
  balconies(k,north,3.54,1);
 }
};
export default model;
