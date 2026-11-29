import type { BuildingModel, View } from '../kit/models';
import type { Kit, Frame, V2 } from '../kit/kit';

const brick='brick:#965b49', stone='rubble:#877b76', wood='paint:#493d37', slate='slate:#49454b';
function view(id:string,label:string,height:number,x:number,z:number,eye:number,tx:number,tz:number,y:number,fov:number):View {
  return {label,ref:'../map-pipeline/reference/photos/lambda-chi-alpha/'+id+'.jpg',imageSize:[900,height],cam:[x,eye,z],look:[tx,y,tz],fov};
}
const wall=(label:string,a:V2,b:V2,photos:number)=>({label,a,b,photos});
const facades=[
  wall('East porch and canted bay',[678.97,544.20],[678.93,553.92],6),
  wall('North porch return',[678.97,544.20],[669.97,543.82],2),
  wall('North side entrance and gable',[669.97,542.45],[658.64,542.37],2),
  wall('South turret and stair',[678.93,553.92],[671.72,553.87],3),
  wall('South projecting gable',[671.71,555.45],[661.86,555.39],2),
  wall('West glazed projection',[654.81,544.88],[654.79,548.58],1),
  wall('West stacked sash',[658.18,548.60],[658.16,552.72],1)
];
function sash(k:Kit,f:Frame,t:number,y:number,w:number,h:number,round=false){
  k.window(f,t,y,w,h,{shape:round?'round':'rect',frame:wood,surround:wood,sill:stone,sw:.07,panes:[1,2],glass:'glass:#364244'});
}
function arch(k:Kit,f:Frame,t:number,width:number){
  const rim=k.outline(t,1.28,width,2.94,'round');
  const surround=[[t-.40,1.28],[t+width+.40,1.28],[t+width+.40,4.67],[t-.40,4.67]];
  // The opening touches the base, so form the spandrel as an open-bottom polygon.
  const inset=rim.filter(p=>p[1]>1.29).sort((a,b)=>a[0]-b[0]);
  const outline=[surround[0],[t,1.28],...inset,[t+width,1.28],surround[1],surround[2],surround[3]];
  k.face(outline.map(([u,y])=>k.at(f,u,y,.85)),brick,f.n);
  for(let i=0;i<rim.length;i++){
    const [a,b]=rim[i],[c,d]=rim[(i+1)%rim.length];
    k.quad(k.at(f,a,b,.85),k.at(f,c,d,.85),k.at(f,c,d,0),k.at(f,a,b,0),stone);
  }
}
const model:BuildingModel={
 name:'Lambda Chi Alpha',overlay:true,facades,
 views:[
 view('854ef4e7','Street front, May 2020',675,702,551,1.65,679,549,7,63),
 view('WzvrFTCJ9Z','Front porch, May 2019',711,697,555,2.5,679,549,7.6,60),
 view('2nSa8KwO7V','North porch oblique, October 2022',796,698,525,1.7,674,545,7.1,41),
 view('726e5bf5','North side entrance, May 2019',866,697,532,2.5,674,547,7.4,50),
 view('ciSHay6EG4','South stair and turret, April 2014',666,698,562,2.5,674,550,7.5,56),
 view('47c1ff5f','South roof, 2009',949,697,558,2.5,676,550,7.6,57),
 view('pOomAGNvVy','Parking court, May 2019',639,632,548,2.5,658,548,7.1,62)],
 build(k){
  const frames=facades.map(({a,b},i)=>{
    const f=k.edge(...a,...b,([[1,0],[0,-1],[0,-1],[0,1],[0,1],[-1,0],[-1,0]] as V2[])[i]);
    f.o.addScaledVector(f.n,.48);return f;
  });
  const [east,north,side,,gable,rear,back]=frames;
  for(const [i,f] of frames.entries()){
    const base=i===4?5.5:0;
    if(base===0)k.boxF(f,.01,0,f.len-.02,1.28,-.11,0,stone);
    k.boxF(f,.015,Math.max(1.282,base),f.len-.03,(i===5?9.88:9.87)-Math.max(1.282,base),-.10,-.006,brick);
  }
  k.gable({cx:668.70,cz:549.06,w:21.55,d:10.22},9.89,15.36,slate,brick,.46);
  const attic=k.edge(679.50,544.2,679.46,553.92,[1,0]);
  k.boxF(attic,2.58,10.11,4.55,1.55,-.02,.34,wood);
  const glazing={...attic,o:attic.o.clone().addScaledVector(attic.n,.35)};
  for(let i=0;i<5;i++)sash(k,glazing,2.71+i*.86,10.35,.70,1.08);
  k.corbelTable(east,0,east.len,9.55,wood,.55);
  arch(k,east,.68,1.8); arch(k,north,.60,1.78);
  k.boxF(east,.28,1.282,2.63,.13,.02,.90,stone);
  for(let i=0;i<8;i++)k.boxF(east,.25,.012,2.68,1.27-i*.155,.905+i*.30,1.20+i*.30,stone);
  k.boxF(east,.69,1.43,1.77,2.68,.006,.023,'paint:#322b28');
  for(const t of [.33,2.51]){
    k.boxF(east,t,1.42,.32,1.77,.36,.88,stone);
    k.boxF(east,t-.07,3.20,.46,.19,.29,.96,'ashlar:#aa998b');
  }
  for(const t of [.25,2.65])k.boxF(east,t,1.43,.13,3.17,.02,.83,brick);
  sash(k,east,1.30,5.72,1.45,2.22);
  // The leaf-off east views show one vertical oval light beside the porch.
  const oval = (radiusX: number, radiusY: number, depth: number) =>
    Array.from({ length: 24 }, (_, i) => {
      const angle = i * Math.PI / 12;
      return k.at(east, 3.45 + radiusX * Math.cos(angle), 3.56 + radiusY * Math.sin(angle), depth);
    });
  const rim = oval(.28, .46, .08);
  const reveal = oval(.22, .39, .08);
  const pane = oval(.22, .39, .012);
  k.face(rim, 'ashlar:#a78574', east.n, [reveal]);
  k.face(pane, 'glass:#282728', east.n);
  for (let i = 0; i < reveal.length; i++) {
    const next = (i + 1) % reveal.length;
    k.quad(reveal[i], reveal[next], pane[next], pane[i], wood);
  }
  const bay:V2[]=[[679.42,549.05],[680.29,549.99],[680.28,552.35],[679.38,553.47]];
  k.prism(bay,0,1.275,stone);k.prism(bay,1.28,9.30,brick,wood);
  for(let i=0;i<3;i++){
    const a=bay[i],b=bay[i+1],f=k.edge(...a,...b,[1,i-1]);
    for(const y of [1.91,5.72])sash(k,f,.23,y,f.len-.46,2.24);
    if(i===1)sash(k,f,.68,.29,.95,.53);
  }
  for(const t of [4.3,5.6,7.1])sash(k,north,t,2.08,.63,1.64,true);
  for(const t of [3,6.2,8.15])sash(k,side,t,5.42,.74,2.42,true);
  k.boxF(side,1.40,1.14,1.12,2.22,.016,.07,wood);
  k.crossGable(side,1.06,1.85,3.4,4.42,wood,slate,wood,1.1);
  k.crossGable(side,3.5,7.30,8.85,13.55,brick,slate,wood,4.1);
  k.crossGable(gable,.82,7.9,8.92,13.72,brick,slate,wood,4.28);
  for(const t of [3.7,4.4,9.7,10.3])k.boxF(side,t,8.48,.15,.50,.02,.32,wood);
  k.corbelTable(north,.25,8.8,9.50,wood,.52);
  for(const f of [side,gable])for(let i=0;i<3;i++)sash(k,f,(f===side?5.82:3.56)+i*.79,9.95,.65,.96);
  k.ngon(674.1,554.65,1.29,1.32,10.96,brick,24);
  k.dome(674.1,554.65,1.42,10.97,1.30,'copper:#95aa99',24,8);
  k.chimney(676.35,553.23,.96,1.05,8.92,15.70,brick,stone);
  for(let i=0;i<26;i++){
    const angle=i*.30;
    k.box({cx:674.1+1.53*Math.cos(angle),cz:554.65+1.53*Math.sin(angle),w:.90,d:.30,rot:-angle},.16+i*.189,.22+i*.189,'iron');
  }
  sash(k,rear,.36,.22,.98,2.1);
  k.boxF(rear,.37,3.15,3.01,1.66,.012,.65,wood);
  k.quad(k.at(rear,.10,5.42,-.03),k.at(rear,3.60,5.42,-.03),k.at(rear,3.60,4.92,.95),k.at(rear,.10,4.92,.95),slate);
  k.quad(k.at(rear,.10,4.91,.95),k.at(rear,3.60,4.91,.95),k.at(rear,3.60,4.82,.95),k.at(rear,.10,4.82,.95),wood,rear.n);
  const projected={...rear,o:rear.o.clone().addScaledVector(rear.n,.66)};
  for(let i=0;i<4;i++)sash(k,projected,.48+i*.72,3.40,.57,1.15);
  const westWing=k.edge(658.12,542.36,658.09,544.90,[-1,0]);
  k.boxF(westWing,0,.018,westWing.len,9.81,-.01,.04,brick);
  const shedSide=k.edge(658.6,544.48,654.78,544.45,[0,-1]);
  k.boxF(shedSide,0,.02,shedSide.len,9.84,-.04,.04,brick);
  k.gable({cx:656.48,cz:546.72,w:3.58,d:4.04},9.90,12.48,slate,brick);
  for(const t of [1.13,2.13])sash(k,rear,t,8.02,.61,1.05);
  for(const y of [1.14,4.86])sash(k,back,1.62,y,.87,1.65);
 }
};
export default model;



