import type {Kit,Frame} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

// Middle pavilion only. City 2963, world 186, OSM 30758956.
const buff='brick:#bd9f77,#ac926d',quo='brick:#a58a67,#aa8d6a',base='paint:#d5c6a9',trim='paint:#ebe4d4',edge='paint:#aea38f';
const dark='paint:#46453e',glass='glass:#444950',grey='glass:#676d70',iron='paint:#26272a';
function wall(k:Kit,f:Frame,end:number,side:'north'|'east'|'west'){
  const north=side==='north',a=north?-.29:0,b=end+(north?.29:0);
  const box=(t:number,y:number,w:number,h:number,d:number,m:string,r=.22)=>k.boxF(f,t,y,w,h,r,d,m);
  box(a,north?.003:.008,b-a,north?2.047:2.042,.29,base,-.161);
  box(a,2.05,b-a,9.12,.26,buff,-.157);
  for(const [y,h,d] of [[2.03,.115,.355],[8.82,.094,.359],[10.53,.151,.398],[10.91,.164,.538],[11.074,.132,.615]]){
    const t=north?-d:-.217;
    box(t,y,end-t+(north?d:0),h,d,y<9?edge:trim,.219);
  }
  for(let i=.135;i<end-.14;i+=.45)box(i,10.68,.144,.23,.489,trim);
  for(let i=0;i<24;i++){
    const w=i%2?.56:.82;
    box(a,2.16+i*.346,w,.327,.307,quo);
    if(north)box(b-w,2.16+i*.346,w,.327,.307,quo);
  }
  function pane(x:number,y:number,w:number,h:number,d:number,m:string){
    k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);
  }
  function sash(t:number,y:number,w:number,h:number,p=.269,small=false){
    const x=t-w/2;
    pane(x,y,w,h,p+.024,dark);
    for(const j of [0,1]){
      const u=y+.079+j*(h-.112)*.5;
      pane(x+.078,u,w-.156,(h-.112)*.5-.052,p+.032,j?grey:glass);
    }
    for(const s of [x+.017,x+w-.071])box(s,y+.01,.054,h-.019,p+.116,trim,p+.021);
    box(x+.036,y+h-.065,w-.072,.052,p+.112,trim,p+.024);
    box(x+.059,y+h*.5,w-.118,.042,p+.081,trim,p+.025);
    if(!small)pane(t-.018,y+.044,.036,h-.11,p+.075,trim);
    box(x-.059,y-.056,w+.118,.093,p+.191,edge,p-.038);
  }
  // Recessed pale arched panel, curved archivolt with solid inner and outer returns.
  function round(t:number,y:number,spring:number,r:number){
    box(t-r,y,r*2,spring-y,.324,base);
    for(const x of [t-r-.069,t+r])box(x,y,.069,spring-y,.395,edge);
    const point=(i:number,rad:number,d:number)=>k.at(f,t+rad*Math.cos(Math.PI*i/16),spring+rad*Math.sin(Math.PI*i/16),d);
    k.face(Array.from({length:17},(_,i)=>point(i,r,.324)),base,f.n);
    for(let i=0;i<16;i++){
      k.quad(point(i,r,.395),point(i+1,r,.395),point(i+1,r+.069,.395),point(i,r+.069,.395),edge,f.n);
      for(const q of [r,r+.069]){
        const n=point(i+.5,1,.32).sub(k.at(f,t,spring,.32));
        k.quad(point(i,q,.26),point(i+1,q,.26),point(i+1,q,.395),point(i,q,.395),edge,q===r?n.negate():n);
      }
    }
  }
  if(north){
    const t=end/2;
    round(t,2.18,7.27,.803);
    sash(t,.34,1.22,1.32,.296);
    for(const y of [2.91,5.96])sash(t,y,1.06,1.34,.337);
    sash(t,9.01,1.15,1.356);
    for(const y of [2.28,4.57,7.41])box(t-.737,y,1.474,.08,.391,trim);
    box(end-1.02,2.45,.78,.276,.338,'paint:#33594b');
    return;
  }
  if(side==='west'){
    // Only the corner plinth is legible in the west gate view.
    for(const t of [1.69,3.98])sash(t,.383,.845,1.268,.294,true);
    return;
  }
  box(.23,2.44,.83,.27,.339,'paint:#345744');
  // Positions estimated from the visible court rhythm in the leafless photograph.
  for(const [i,t] of [2.03,4.37,6.63,8.87,10.99,13.92,16.87,18.97,21,23.04,24.84,26.53,29.19,31.63,33.72,35.92,38.52,40.36,42.23,45.37,47.92].entries()){
    const narrow=[1,3,7,9,12,14,18].includes(i),arch=i===1||i===9;
    if(arch)round(t,2.21,4.19,.843);
    if(i!==5){
      sash(t,.354,narrow?.72:1.06,1.31,.299,narrow);
      sash(t,2.94,narrow?.692:1.042,1.36,arch?.344:.271,narrow);
      sash(t,5.96,narrow?.719:1.08,1.373,.271,narrow);
    }
    if(!narrow&&i!==5)sash(t,9.02,1.066,1.337);
  }
  // The entry projection is screened at grade. Do not infer its door or steps.
  for(const t of [13.92]){
    box(t-1.36,2.16,2.72,8.405,.528,buff);

    box(t-.969,5.145,1.938,4.88,.573,base,.519);
    sash(t,6.44,1.041,1.57,.582);
    box(t-1.415,10.46,2.83,.173,.682,trim,.52);
  }
}
function court(k:Kit){
  // Keep paths 337, 338 and 339 open. Existing tree 3162 is retained.
  const f=k.edge(672.84,1457.74,693.6,1458.05,[0,-1]);
  for(const y of [.145,.916])k.boxF(f,0,y,f.len,.037,-.03,.03,iron);
  for(let i=0;i<=12;i++)k.boxF(f,i*f.len/12,.009,.057,1.18,-.046,.046,iron);
  const w=f.len/72;
  for(let i=0;i<72;i++){
    const c=(i+.5)*w;
    for(const x of [c-.111,c+.111])k.quad(k.at(f,x-.011,.059,.012),k.at(f,x+.011,.059,.012),k.at(f,x+.011,1.005,.012),k.at(f,x-.011,1.005,.012),iron,f.n);
    const pt=(j:number,r:number)=>k.at(f,c+r*Math.cos(j*Math.PI/6),1.005+r*Math.sin(j*Math.PI/6),.012);
    for(let j=0;j<6;j++)k.quad(pt(j,.101),pt(j+1,.101),pt(j+1,.121),pt(j,.121),iron,f.n);
  }
  // Turn back along the inside of each gate. No closed leaf across mapped paths.
  for(const x of [672.87,693.53]){
    const g=k.edge(x,x<680?1457.75:1458.06,x,1459.83);
    for(const y of [.135,.91])k.boxF(g,0,y,g.len,.033,-.024,.024,iron);
    for(let j=1;j<=12;j++)k.boxF(g,j*g.len/12,.041,.023,1.013,-.013,.013,iron);
  }
  for(const [x,z,l] of [[672.96,1454.96,2.69],[693.38,1454.46,3.48],[693.15,1458.14,4.77]]){
    const h=k.edge(x,z,x+.04,z+l);
    k.boxF(h,0,.047,l,.741,-.28,.28,'paint:#536940');
    k.boxF(h,.028,.788,l-.056,.107,-.226,.226,'paint:#62804e');
  }
  // October north view. Retain the existing east court tree separately.
  k.ngon(680.63,1455.85,.166,.013,5.46,'paint:#584639',8);
  k.ngon(675.5,1456.36,.176,.018,4.65,'paint:#584639',8);
  for(const [x,z,y,r] of [[680.63,1455.85,6.42,1.57],[678.72,1456.02,7.56,1.94],[682.19,1455.57,7.77,1.61],[680.36,1455.68,9.45,1.99],[675.5,1456.36,5.66,2.19],[674.03,1456.39,7.34,2.08],[676.11,1456.78,7.97,2.22]]){
    const plane=k.edge(x,z,x+1,z);
    const pt=(j:number,l:number)=>k.at(plane,r*[0,.91,1,.77,0][l]*Math.sin(j*Math.PI/4+.24*l),y+r*[-.93,-.53,.06,.69,1][l],r*[0,.91,1,.77,0][l]*Math.cos(j*Math.PI/4+.24*l));
    for(let j=0;j<8;j++)for(let l=0;l<4;l++)k.quad(pt(j,l),pt(j+1,l),pt(j+1,l+1),pt(j,l+1),x<677?'paint:#536940':'paint:#78533f',pt(j+.5,2).sub(k.at(plane,0,y,0)));
  }
  for(const [x,z,h] of [[674.92,1455.63,1.02],[675.89,1455.48,.89],[689.72,1459.4,1.69],[690.66,1459.96,2.17],[691.3,1460.67,1.28]]){
    k.ngon(x,z,.56,.075,h*.48,'paint:#536940',7);
    k.ngon(x,z,.391,h*.48,h*.78,'paint:#536940',7);
    k.ngon(x,z,.197,h*.78,h,'paint:#62804e',6);
  }
}
function build(k:Kit){
  wall(k,k.edge(678.57,1460.57,689.32,1460.73,[0,-1]),10.751,'north');
  wall(k,k.edge(689.32,1460.73,688.64,1511.89,[1,0]),51.16,'east');
  wall(k,k.edge(678.57,1460.57,677.89,1511.74,[-1,0]),5.41,'west');
  court(k);
}

const model:BuildingModel={name:"215 College Street",overlay:true,build,
  facades:[{"label":"North garden stack","a":[678.57,1460.57],"b":[689.32,1460.73],"photos":3},{"label":"East court","a":[689.32,1460.73],"b":[688.64,1511.89],"photos":2},{"label":"West court corner","a":[678.57,1460.57],"b":[678.498,1465.98],"photos":2}],
  views:[
  {"label":"North October","cam":[677.74,2.5,1439.62],"look":[679.1,3.72,1459.6],"fov":108,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=6r6VwzsKsnhGCoj6Au7XXg&heading=160&pitch=4&fov=75"},
  {"label":"East September","cam":[700.92,2.55,1437.36],"look":[687.9,3.39,1451.7],"fov":117,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=vG0qZ98O3jFjuodv2Lo9dQ&heading=208&pitch=3&fov=87"},
  {"label":"East April","cam":[701.35,2.48,1447.44],"look":[687.58,3.04,1461.8],"fov":106,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=QkmqEOGa8A9KHWbzCF9obQ&heading=208&pitch=3&fov=75"},
  {"label":"West May","cam":[668.48,2.39,1446.09],"look":[666.12,2.77,1465.84],"fov":106,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=dkrQ3WeOjOvAsQXIMhVB_w&heading=173&pitch=2&fov=75"},
  {"label":"West low","cam":[670.2,1.37,1453.46],"look":[681,3,1461],"fov":87,"imageSize":[960,600]},
  {"label":"East low","cam":[698,1.35,1453.4],"look":[687.7,3.26,1461.8],"fov":88,"imageSize":[960,600]},
  {"label":"North stack","cam":[684,1.37,1455],"look":[684,5,1460.6],"fov":95,"imageSize":[960,600]},
  {"label":"NE cornice","cam":[690.4,1.32,1459.25],"look":[689.3,7.18,1461],"fov":82,"imageSize":[960,600]},
  {"label":"NW return","cam":[677.5,1.36,1458.7],"look":[678.6,6,1461],"fov":90,"imageSize":[960,600]},
  {"label":"East blind arch","cam":[693.8,1.34,1462],"look":[689,3.5,1464.7],"fov":80,"imageSize":[960,600]},
  {"label":"East projection","cam":[693,1.44,1470.3],"look":[689.15,5.2,1474],"fov":96,"imageSize":[960,600]},
  {"label":"Inner court reverse","cam":[696.21,1.32,1490],"look":[689,4.61,1477.7],"fov":86,"imageSize":[960,600]},
  {"label":"West limit","cam":[673.5,1.35,1466.2],"look":[678.6,3.6,1465],"fov":95,"imageSize":[960,600]},
  {"label":"South limit","cam":[688,1.37,1518.7],"look":[688,5.17,1511],"fov":98,"imageSize":[960,600]},
  {"label":"Fence and verge","cam":[693.13,1.35,1454.72],"look":[691.4,1.1,1459],"fov":90,"imageSize":[960,600]},
  ]
};
export default model;
