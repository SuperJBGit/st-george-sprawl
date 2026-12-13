import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Frame,Kit,V2} from '../kit/kit';
const walls:[string,V2,V2][]=[
 ['Court head',[1259.57,508.24],[1278.57,508.16]],
 ['Court elbow',[1278.57,508.16],[1285.56,509.68]],
 ['Inner turn',[1285.56,509.68],[1291.94,517.42]],
 ['Entry wing',[1291.94,517.42],[1300.16,547.08]],
 ['South end',[1300.16,547.08],[1311.88,543.73]]
];
const masonry='brick:#905844,#856252', reveal='brick:#6f4233,#714b41', cap='concrete:#ddd4c2',
 panel='paint:#ada996', bronze='paint:#433734', shade='paint:#493f39', soffit='concrete:#bcb39e';
function plane(k:Kit,f:Frame,t:number,y:number,w:number,h:number,z:number,mat:string){
 k.quad(k.at(f,t,y,z),k.at(f,t+w,y,z),k.at(f,t+w,y+h,z),k.at(f,t,y+h,z),mat,f.n);
}
function stack(k:Kit,f:Frame,t:number,w:number,n:number){
 for(let i=0;i<5;i++){
   const y=3.52+i*2.59;
   plane(k,f,t,y,w,2.42,.016,shade);
   k.boxF(f,t,y+.015,w,.62,.02,.113,panel);
   k.boxF(f,t,y+2.21,w,.205,.022,.134,soffit);
   plane(k,f,t+.026,y+.68,w-.052,1.5,.07,i%2?'glass:#414146':'glass:#343739');
   for(let j=0;j<=n;j++)k.boxF(f,t+(w-.05)*j/n,y+.005,.05,2.419,.045,.191,bronze);
   for(const h of [.642,2.147]) k.boxF(f,t+.008,y+h,w-.016,.05,.05,.2,bronze);
   k.boxF(f,t-.025,y+.574,w+.05,.055,.032,.263,cap);
 }
}
function buildCourt(k:Kit){
 const outer:V2[]=[[1259.54,509.85],[1278.64,509.78],[1283.74,510.53],[1287.71,513.03],[1290.37,517.93],[1298.66,547.64],[1312,544.08]];
 const inner:V2[]=[[1259.54,508.54],[1278.64,508.48],[1284.14,509.34],[1288.55,512.38],[1291.53,517.56],[1299.91,547.32],[1311.96,543.94]];
 const bays=[[.89,6.375,11.86,17.345],[2.45],[2.29],[2.62],[2.55,7.74,12.93,18.12,23.31,28.50],[6.67]];
 const outline:V2[]=[...outer,[1311.48,542.94],[1300.64,546.2],[1292.5,517.2],[1289.53,511.23],[1284.48,508.18],[1278.7,507.46],[1259.54,507.54]];
 k.prism(outline,3.09,16.82,reveal,'paint:#716e68');
 k.face(outline.map(([x,z])=>new Vector3(x,3.09,z)),soffit,new Vector3(0,-1,0));
 const backing:V2[]=[...inner,[1311.52,543.22],[1300.47,546.4],[1292.23,517.26],[1289.19,511.61],[1284.49,508.59],[1278.54,507.77],[1259.54,507.73]];
 k.prism(backing,.009,3.12,reveal);
 for(let i=0;i<6;i++){
   const a=outer[i],b=outer[i+1],f=k.edge(...a,...b,[-(b[1]-a[1]),b[0]-a[0]]);
   const g=k.edge(...inner[i],...inner[i+1],[f.n.x,f.n.z]);
   const end=i===5;
   if(end){
     // Close the convex outside mitre from below through the coping.
     const previous=k.edge(...outer[4],...outer[5],[-1,.28]);
     for(const [y,h,depth,material] of [[3.096,.398,.25,cap],[3.495,12.81,.222,masonry],[16.306,.44,.25,cap]] as const){
       const p=k.at(previous,previous.len,y,depth),q=k.at(f,0,y,depth);
       k.prism([[a[0],a[1]],[p.x,p.z],[p.x+q.x-a[0],p.z+q.z-a[1]],[q.x,q.z]],y,y+h,material,material);
     }
   }
   if(i===0||end){
     const point=end?b:a,foot=end?inner[6]:inner[0],rear=end?outline[7]:outline[outline.length-1];
     const edge=k.edge(...point,...rear,end?[1,0]:[-1,0]);
     k.boxF(edge,0,3.108,edge.len,13.63,-.035,.016,masonry);
     const post=k.edge(...foot,...(end?backing[7]:backing[backing.length-1]),end?[1,0]:[-1,0]);
     k.boxF(post,0,.015,post.len,3.06,-.021,.017,reveal);
   }
   let cursor=0;
   for(const [j,c] of bays[i].entries()){
     const w=end?5.06:i===0&&j===0?1.45:2.606,start=c-w/2;
     if(start>cursor)k.boxF(f,cursor,3.5,start-cursor,12.83,.003,.224,masonry);
     stack(k,f,start,w,end?3:w<2?1:2);
     cursor=c+w;
     // Glazed shadow line only. No inferred entrance leaves.
     const ct=c*g.len/f.len;
     if(i!==3){
       const width=end?4.46:Math.min(2.89,ct*1.84,(g.len-ct)*1.84);
       k.boxF(g,ct-width/2,.16,width,2.75,.051,.089,shade);
       plane(k,g,ct-width/2+.07,.82,width-.14,1.91,.093,'glass:#272b2e');
       for(let h=1;h<4;h++)k.boxF(g,ct-width/2+width*h/4,.83,.046,1.95,.099,.156,bronze);
       k.boxF(g,ct-width/2,.74,width,.079,.097,.179,soffit);
     }
   }
   if(f.len>cursor) k.boxF(f,cursor,3.5,f.len-cursor,12.83,.003,.224,masonry);
   for(const [y,h] of [[3.095,.408],[5.945,.15],[8.535,.15],[11.125,.15],[13.715,.15],[16.305,.446],[16.762,.081]]){
     k.boxF(f,-.035,y,f.len+.07,h,-.058,.257,y>16.76?bronze:cap);
   }
   const piers=i===0?[.6,4.12,9.55,15.08]:i===4?[.43,5.59,10.75,15.91,21.07,26.23,30.48]:end?[3.96,10.65]:[.44];
   for(const t of piers){
     k.boxF(f,t-.24,.023,.48,3.035,end?-.25:-.5,.046,cap);
     k.boxF(f,t-.264,.028,.528,.194,end?-.28:-.54,.067,soffit);
     k.boxF(f,t-.282,2.931,.564,.141,end?-.28:-.53,.11,soffit);
   }
 }
}
// Leafless birch group and clipped hedge at the court edge in SimonP's winter photograph.
function courtBed(k:Kit){
 const limb=(a:Vector3,b:Vector3,r:number,s:number)=>{
   const axis=b.clone().sub(a).normalize(),u=new Vector3(0,0,1).cross(axis).normalize(),v=u.clone().cross(axis);
   const pt=(p:Vector3,i:number,w:number)=>p.clone().addScaledVector(u,w*Math.cos(i*Math.PI/3)).addScaledVector(v,w*Math.sin(i*Math.PI/3));
   for(let i=0;i<6;i++) k.quad(pt(a,i,r),pt(a,i+1,r),pt(b,i+1,s),pt(b,i,s),i%3?'paint:#beb7aa':'paint:#82786b',pt(new Vector3(),i,r));
 };
 for(const [x,z,h,lean] of [[1268.3,515.62,7.3,-.78],[1268.48,515.69,6.73,1.14],[1273.58,514.8,8.13,.52]]){
   let root=new Vector3(x,0,z);
   for(let j=1;j<5;j++){
     const sign=j%2?1:-1;
     const fork=new Vector3(x+lean*j/4+.13*sign,h*j/4,z+.16*j);
     limb(root,fork,.108-.019*j,.088-.019*j);
     if(j>1)for(const side of [-1,1]){
       const tip=fork.clone().add(new Vector3(side*(2.25-.29*j),1.4,sign*side*.75));
       limb(fork,tip,.042,.012);
       limb(tip,tip.clone().add(new Vector3(.45*side,.71,-.31)),.016,.005);
       limb(tip,tip.clone().add(new Vector3(-.12*side,.92,.37)),.014,.004);
     }
     root=fork;
   }
 }
 for(let i=0;i<14;i++){
   const x=1266.82+i*.59,z=516.21-.13*i;
   const leaf=['paint:#4e5639','paint:#5d603c','paint:#656441'][i%3];
   const h=.65+.07*Math.sin(i*2.3);
   k.ngon(x,z,.494,.018,h,leaf,7,leaf);
   k.ngon(x+.12,z+.08,.32,h-.04,h+.086,leaf,6,leaf);
   k.ngon(x-.24,z-.12,.281,h-.069,h+.04,leaf,5,leaf);
 }
}
const model:BuildingModel={name:'Margaret Addison Hall',overlay:true,
 facades:walls.map(([label,a,b])=>({label,a,b,photos:2})),
 views:[
  {"label":"Winter court","cam":[1298.87,1.68,583.47],"look":[1295.94,7.58,553.62],"fov":48.13,"imageSize":[1914,1239],"ref":"https://commons.wikimedia.org/wiki/File:Margaret_Addison_Hall.JPG"},
  {"label":"Archive court","cam":[1294.1,1.68,572],"look":[1292.77,10.2,542],"fov":70,"imageSize":[500,393],"ref":"https://library.vicu.utoronto.ca/exhibitions/womenres/mah02.htm"},
  {"label":"Goldring gap","cam":[1328.8,1.62,542.88],"look":[1308,9.41,559.96],"fov":70,"imageSize":[1024,710],"ref":"https://www.kenaidan.com/api/uploads/goldring-03-1.jpg"},
  {"label":"Court reverse","cam":[1280.5,1.55,522],"look":[1278.5,7,554],"fov":81,"imageSize":[1024,412],"ref":"https://www.kenaidan.com/api/uploads/goldring-08-1-1.jpg"},
  {"label":"Court from west","cam":[1264,1.45,521],"look":[1281,5,509],"fov":88,"imageSize":[900,600]},
  {"label":"Court from bend","cam":[1287,1.4,517],"look":[1266,4,509],"fov":84,"imageSize":[900,600]},
  {"label":"Along walk north","cam":[1296,1.46,544],"look":[1292,4,527],"fov":84,"imageSize":[900,600]},
  {"label":"Along walk south","cam":[1287,1.46,519],"look":[1297,3.7,541],"fov":84,"imageSize":[900,600]},
  {"label":"Below upper band","cam":[1294.75,1.45,530],"look":[1296.1,3.62,534],"fov":96,"imageSize":[900,600]},
  {"label":"Elbow soffit","cam":[1282.9,1.4,512.16],"look":[1288,3.6,512],"fov":90,"imageSize":[900,600]},
  {"label":"South tip from gap","cam":[1315,1.4,547],"look":[1301,3.6,546],"fov":86,"imageSize":[900,600]},
  {"label":"Corner from court","cam":[1292.4,1.5,548],"look":[1299,4.6,545],"fov":90,"imageSize":[900,600]},
  {"label":"Outside east","cam":[1319,1.45,537],"look":[1311,5,544],"fov":91,"imageSize":[900,600]},
  {"label":"Short west return","cam":[1256,1.45,514],"look":[1262,5,508],"fov":85,"imageSize":[900,600]},
  {"label":"Ground approach","cam":[1284,1.45,532],"look":[1296,3.4,532],"fov":84,"imageSize":[900,600]},
  {"label":"Current forecourt","cam":[1278,1.55,550],"look":[1287,8,518],"fov":83,"imageSize":[900,600]},
  {"label":"Under tip","cam":[1303,1.4,548.32],"look":[1305,4,547],"fov":94,"imageSize":[900,600]},
  {"label":"Top of bay","cam":[1281,1.5,524],"look":[1295,6,526],"fov":67,"imageSize":[900,600]},
 ],
 build(k){buildCourt(k);courtBed(k)}
};
export default model;
