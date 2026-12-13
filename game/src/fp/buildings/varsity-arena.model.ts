import {Vector3} from 'three';
import type {BuildingModel} from '../kit/models';
import type {Frame,Kit,V2} from '../kit/kit';

const walls:[string,V2,V2][]=[
 ['South apron and inclined lights',[947.55,602.50],[976.72,601.49]],
 ['Bridge to neighbouring wall',[947.10,604.37],[947.55,599.15]],
 ['Walk south arches',[992.40,592.93],[992.39,560.23]],
 ['Apron east return',[976.72,601.49],[976.72,592.91]],
 ['South shoulder',[976.72,592.91],[992.40,592.93]],
 ['Rink ridge and hipped ends',[947.52,514],[947.55,592.86]]
];
const red='brick:#974f3a,#94685a', brown='brick:#884431,#7f5548', trim='paint:#d1c8b6', metal='metal:#575861',
 blue='paint:#286cba', navy='paint:#174376', steel='paint:#77777b', glass='glass:#35434b', roof='paint:#bcbabd';
function band(k:Kit,f:Frame,t:number,y:number,w:number,h:number,d:number,mat:string){
 k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
}
function rink(k:Kit){
 const pt=(x:number,z:number,y:number)=>new Vector3(x,y,z);
 const a=pt(948.32,507.32,12.81), b=pt(992.88,507.32,12.81), c=pt(993.01,593.51,12.81), d=pt(946.96,593.51,12.81);
 const l=pt(962,516,18.43),r=pt(978,516,18.43),p=pt(962,589.8,18.43),q=pt(978,589.8,18.43);
 const up=new Vector3(0,1,0);
 k.quad(a,b,r,l,roof,up);k.quad(b,c,q,r,roof,up);k.quad(c,d,p,q,roof,up);k.quad(d,a,l,p,roof,up);
 k.quad(l,r,q,p,'paint:#c7c4bf',up);
 for(const [i,j] of [[a,b],[b,c],[c,d],[d,a]]){
   const f=k.edge(i.x,i.z,j.x,j.z);
   k.boxF(f,.01,12.56,f.len-.02,.245,-.78,.03,metal);
 }
 for(const x of [962,978]){
   const f=k.edge(x,516,x,589.8);
   k.boxF(f,0,18.44,f.len,.085,-.09,.09,steel);
 }
 // The visible high end above the annex. A low hip and a short raised central ridge.
 const f=k.edge(961.94,589.83,978.06,589.83,[0,1]);
 k.face([k.at(f,0,18.43),k.at(f,8.06,23.88),k.at(f,16.12,18.43)],roof,f.n);
 for(const sign of [-1,1]) k.quad(pt(970,516,23.88),pt(970+sign*8.06,516,18.43),pt(970+sign*8.06,589.83,18.43),pt(970,589.83,23.88),roof,up);
 const end=k.edge(962,516,978,516,[0,-1]);
 k.face([k.at(end,0,18.43),k.at(end,8,23.88),k.at(end,16,18.43)],metal,end.n);
}
function door(k:Kit,f:Frame,x:number,w:number,h:number,z:number,mat:string){
 k.boxF(f,x,0,w,h,z,z+.045,mat);
 for(const dx of [x-.065,x+w])k.boxF(f,dx,0,.065,h+.075,z-.02,z+.23,metal);
 k.boxF(f,x,h,w,.075,z-.02,z+.226,metal);
 k.boxF(f,x+.09,.93,.14,.032,z+.05,z+.13,trim);
}
function apron(k:Kit){
 const f=k.edge(947.25,603.82,976.99,603.82,[0,1]);
 k.boxF(f,0,0,f.len,12.62,-2.71,.06,red);
 k.boxF(f,-.01,12.63,f.len+.02,.146,-2.75,.19,metal);
 for(const x of [0,27.88]) k.boxF(f,x,.01,1.85,11.94,.064,.265,brown);
 for(const [x,w,h,lines] of [[17.10,3.42,5.28,17],[21.41,3.24,3.96,6]]){
   k.boxF(f,x-.14,0,w+.28,5.49,.07,.18,navy);
   k.boxF(f,x,0,w,h,.19,.26,blue);
   for(let i=1;i<lines;i++)band(k,f,x,h*i/lines,w,.022,.27,'paint:#7092ac');
   for(const t of [x-.105,x+w])k.boxF(f,t,0,.105,h,.19,.425,blue);
   k.boxF(f,x-.11,h,w+.22,.096,.187,.46,navy);
 }
 k.boxF(f,21.28,4.11,4.74,1.39,.19,.39,blue);
 door(k,f,24.94,1.06,3.92,.16,'paint:#996750');
 door(k,f,7.67,2.02,2.91,.08,'paint:#9d7361');
 const x=2.61,w=23.45,z=1.73,sill=7.05,head=8.58;
 k.boxF(f,x,5.58,w,1.47,-.05,z,brown);
 k.boxF(f,x,5.55,w,.03,.065,z,'paint:#675f5b');
 k.boxF(f,x-.04,sill,w+.08,.13,-.05,z+.098,trim);
 for(const t of [x+.009,x+w-.159]) k.boxF(f,t,sill+.14,.15,head-sill-.14,.058,z-.005,red);
 band(k,f,x,sill+.14,w,head-sill-.14,z-.12,glass);
 k.quad(k.at(f,x,head,z-.12),k.at(f,x+w,head,z-.12),k.at(f,x+w,9.83,.061),k.at(f,x,9.83,.061),glass);
 for(let i=0;i<=22;i++){
   const t=x+.08+i*1.058;
   k.boxF(f,t,sill+.14,.088,head-sill-.14,z-.105,z+.044,trim);
   k.quad(k.at(f,t,head,z+.04),k.at(f,t+.088,head,z+.04),k.at(f,t+.088,9.87,.12),k.at(f,t,9.87,.12),trim);
 }
 k.boxF(f,x,head-.04,w,.094,z-.14,z+.07,trim);
 k.boxF(f,x,9.815,w,.095,.058,.21,trim);
 for(const t of [x,x+w])k.face([k.at(f,t,head,z),k.at(f,t,head,.06),k.at(f,t,9.85,.06)],red);
 for(const t of [9.15,18.63,23.45]){
   k.boxF(f,t,5.46,.47,.115,.79,1.32,metal);
   k.boxF(f,t+.045,5.41,.38,.047,.84,1.27,'litSurface:#fff3c6');
 }
 band(k,f,17.73,5.67,7.1,1.26,z+.036,'paint:#30557c');
 // Small block lettering on the loading banner.
 const letters:Record<string,number[]>={
 H:[5,5,7,5,5],O:[7,5,5,5,7],M:[17,27,21,17,17],E:[7,4,6,4,7],F:[7,4,6,4,4],
 T:[7,2,2,2,2],V:[5,5,5,5,2],A:[2,5,7,5,5],R:[6,5,6,5,5],S:[7,4,7,1,7],
 I:[7,2,2,2,7],Y:[5,5,2,2,2],B:[6,5,6,5,6],L:[4,4,4,4,7],U:[5,5,5,5,7],
 W:[17,17,21,21,10],C:[7,4,4,4,7],'.':[0,0,0,0,1]
 };
 for(const [row,words] of ['HOME OF THE VARSITY BLUES','WWW.VARSITYBLUES.CA'].entries()){
   let u=row?19.65:18.96;
   const unit=row ? .044 : .048;
   for(const char of words){
     const n='MW'.includes(char)?5:3;
     letters[char]?.forEach((bits,j)=>{
       for(let b=0;b<n;b++)if(bits&(1<<b))band(k,f,u+(n-1-b)*unit,(row?5.97:6.45)+(4-j)*unit,unit,unit,z+.048,trim);
     });
     u+=(n+1)*unit;
   }
 }
 for(const t of [17.9,23.94]){
   k.boxF(f,t,6.63,.72,.2,z+.046,z+.063,trim);
   k.boxF(f,t+.233,5.97,.25,.65,z+.046,z+.068,trim);
   const leaf=[[0,0],[.07,.14],[-.21,.29],[-.1,.28],[-.13,.46],[0,.37],[.08,.61],[.16,.37],[.29,.46],[.26,.26],[.37,.29],[.11,.14],[.15,0]];
   k.face(leaf.map(([u,v])=>k.at(f,t+.304+u,6.02+v,z+.075)),'paint:#ae4945',f.n);
 }
 // Mechanical shed, dark grille, cover and exposed pipe against the apron.
 k.boxF(f,10.55,.01,3.04,3.33,.14,3.45,'paint:#d7d4cc');
 k.boxF(f,10.47,3.35,3.2,.14,.08,3.53,metal);
 for(let i=0;i<18;i++)band(k,f,10.56,.15+i*.175,3.02,.022,3.459,'paint:#787675');
 door(k,f,11.48,1.03,2.93,3.47,'paint:#a8a69e');
 k.boxF(f,14.62,4.23,.86,.98,.08,.29,metal);
 for(let i=0;i<5;i++)k.boxF(f,14.65,4.33+i*.16,.8,.053,.29,.39,steel);
 k.boxF(f,16.02,.07,.065,3.26,.18,.29,metal);
 k.boxF(f,15.36,3.37,.83,.66,.075,.66,steel);
 for(const x of [15.64,16.62]) k.boxF(f,x,0,.12,1.34,1.19,1.31,'paint:#dab34b');
 // Apron equipment at the east end of the shed, clear of the rolling door.
 const siding=k.edge(960.85,607.25,960.85,604,[1,0]);
 for(let i=0;i<18;i++)band(k,siding,0,.15+i*.175,3.23,.019,0,'paint:#85827d');
 for(const x of [10.1,10.43]){
   for(const d of [2.47,3.66]) k.boxF(f,x,.018,.041,1.19,d,d+.04,steel);
   k.boxF(f,x,1.21,.043,.04,2.47,3.7,steel);
 }
 for(const x of [13.76,15.19])for(const d of [.45,2.13])k.boxF(f,x,.021,.06,2.04,d,d+.06,metal);
 for(const h of [.09,1.99]){
   k.boxF(f,13.74,h,1.53,.064,2.19,2.26,steel);
   k.boxF(f,15.25,h,.065,.063,.46,2.19,steel);
 }
 for(let i=0;i<2;i++){
   const screen=i?k.edge(962.53,606,962.53,604.28,[1,0]):k.edge(961,606,962.53,606,[0,1]);
   for(let n=-9;n<10;n++)for(const slope of [-1,1]){
     const t=.185*n,a=Math.max(0,-t),b=Math.min(screen.len-.014,1.84-t);
     if(a>=b)continue;
     const at=(u:number,dx:number)=>k.at(screen,u+dx,slope===1 ? .15+t+u:1.99-t-u,.008*slope);
     k.quad(at(a,0),at(a,.012),at(b,.012),at(b,0),metal,screen.n);
   }
 }
 k.boxF(f,14.18,.034,.69,1.24,.73,1.57,steel);
 for(const h of [.64,1.17,1.53,2.85])k.boxF(f,15.47,h,1.04,.053,.304,.365,metal);
 for(const x of [15.55,16.42])k.boxF(f,x,.029,.055,2.86,.38,.44,metal);
 for(const h of [.83,1.33]) k.boxF(f,15.89,h,.27,.17,.39,.56,steel);
 for(const x of [26.92,28.96])k.boxF(f,x,.016,.19,.21,.38,1.09,brown);
 k.boxF(f,26.79,.23,2.59,.095,.34,1.16,'paint:#997858');
 for(let i=0;i<6;i++){
   const u=26.16+i*.093;
   k.face([k.at(f,u,.01,.45),k.at(f,u+.13,.01,.45),k.at(f,u+.17*Math.sin(i),.17+.07*(i%3),.54)],'paint:#667242',f.n);
 }
 for(const t of [16.78,20.85,27.52])band(k,f,t,2.56,.29,.51,.281,trim);
 // No alteration to the other building or the underpass.
 // Close only the short Arena return behind the photographed link.
 const bearing=k.edge(947.29,599.20,947.29,601.31,[-1,0]);
 k.boxF(bearing,0,.009,bearing.len,12.606,-.43,.031,brown);
 k.boxF(bearing,0,12.621,bearing.len,.146,-.46,.044,metal);
 const bridge=k.edge(945.16,604.63,948.19,604.63,[0,1]);
 k.boxF(bridge,.04,5.51,bridge.len-.08,1.54,-4.23,-4.18,steel);
 k.boxF(bridge,0,5.55,bridge.len,1.45,-4.18,.01,'paint:#999ba7');
 k.boxF(bridge,-.04,7.01,bridge.len+.08,.11,-4.25,.02,metal);
 k.boxF(bridge,.02,5.48,bridge.len-.04,.068,-4.16,.02,'paint:#73747b');
}
function walk(k:Kit){
 const f=k.edge(992.77,593.31,992.77,560.23,[1,0]);
 k.boxF(f,0,0,f.len,12.625,-.43,.075,brown);
 k.boxF(f,0,.025,f.len,.53,.082,.164,'concrete:#726b61');
 k.boxF(f,0,12.64,f.len,.16,-.48,.19,metal);
 for(let i=0;i<5;i++){
   const t=3.48+6.04*i;
   k.boxF(f,t-3.12,.04,.58,12.48,.077,.32,red);
   k.window(f,t-1.29,i===1?3.29:2.02,2.58,i===1?3.32:4.59,{shape:'round',z:.09,frame:metal,glass:'glass:#152124',panes:[3,4],surround:red,sw:.21,proj:.31,sill:trim});
   if(i>0)for(const dx of [-1.53,0,1.53])k.window(f,t+dx-.39,8.69,.78,1.96,{z:.085,frame:metal,glass,panes:[1,2],surround:brown,sw:.124,proj:.24,sill:trim});
   if(i===1){
     for(const dx of [-2.49,-1.04,.065,1.55])door(k,f,t+dx,.97,2.81,.19,navy);
     k.boxF(f,t-2.56,2.93,5.17,.16,.08,.49,trim);
   }else k.boxF(f,t-2.2,1.81,4.4,.14,.083,.471,trim);
 }
 const g=k.edge(976.9,593.29,992.84,593.29,[0,1]);
 k.boxF(g,0,.005,g.len,12.6,-.34,.045,red);
 k.boxF(g,0,12.61,g.len,.14,-.65,.14,metal);
 const side=k.edge(977.05,603.87,977.05,593.12,[1,0]);
 k.boxF(side,0,.015,side.len,12.595,-.46,.031,brown);
 for(const t of [3.62,5.31,6.45])door(k,side,t,1.06,2.34,.07,navy);
 k.boxF(side,3.46,2.48,4.28,.13,.04,.33,metal);
 k.boxF(side,0,12.63,side.len,.13,-.51,.121,metal);
}
const model:BuildingModel={name:'Varsity Arena',overlay:true,
 facades:walls.map(([label,a,b])=>({label,a,b,photos:1})),
 views:[
  {"label":"Loading close","cam":[967.25,2.45,612.96],"look":[964.85,3.8,604],"fov":121,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=MVng8fWtfPK_2-VLIHTnLA&heading=326&pitch=6&fov=90"},
  {"label":"South wide","cam":[956.52,2.12,626.05],"look":[960.45,5.25,603],"fov":120,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=9VvyMWqFRmd1AmQH0Rhr_A&heading=352&pitch=5&fov=87"},
  {"label":"Walk leaf-off","cam":[1025.92,1.52,586.15],"look":[992,1.32,605],"fov":119,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.6669083,-79.3953323&heading=265&pitch=5&fov=85"},
  {"label":"Track obstruction","cam":[915.45,1.65,490.51],"look":[945,4.6,523],"fov":116,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=43.6674614,-79.3969803&heading=78&pitch=5&fov=85"},
  {"label":"City roof","cam":[938,219,362],"look":[921,0,550],"fov":55,"imageSize":[1080,720],"ref":"https://live.staticflickr.com/7460/10732011624_eb80dea737_o.jpg"},
  {"label":"Southwest from apron","cam":[949,1.45,609],"look":[963,4.7,604],"fov":91,"imageSize":[900,600]},
  {"label":"East loading jamb","cam":[981,1.45,608],"look":[969,4,603],"fov":86,"imageSize":[900,600]},
  {"label":"Beneath projection","cam":[967,1.35,605.25],"look":[965,5.7,605],"fov":94,"imageSize":[900,600]},
  {"label":"Bridge bearing","cam":[946.8,1.5,599],"look":[947,5.8,604],"fov":91,"imageSize":[900,600]},
  {"label":"Under bridge","cam":[947.3,1.45,606],"look":[947.26,5.7,602],"fov":94,"imageSize":[900,600]},
  {"label":"East step","cam":[984,1.5,600],"look":[977,8,593],"fov":100,"imageSize":[900,600]},
  {"label":"East from south","cam":[1000,1.5,604],"look":[993,4,579],"fov":82,"imageSize":[900,600]},
  {"label":"East from north","cam":[996,1.55,558],"look":[993,5,571],"fov":85,"imageSize":[900,600]},
  {"label":"South corner","cam":[997,1.4,598],"look":[992,4,593],"fov":87,"imageSize":[900,600]},
  {"label":"North slot east","cam":[998,1.5,504],"look":[979,4,507],"fov":92,"imageSize":[900,600]},
  {"label":"North slot west","cam":[945,1.5,504],"look":[965,4,507],"fov":92,"imageSize":[900,600]},
  {"label":"Stands north","cam":[943,1.45,518],"look":[948,5,562],"fov":91,"imageSize":[900,600]},
  {"label":"Stands south","cam":[943,1.45,596],"look":[948,5,550],"fov":86,"imageSize":[900,600]},
  {"label":"Glazing end","cam":[975,1.5,606],"look":[973,7,604],"fov":96,"imageSize":[900,600]},
  {"label":"Enter Walk","cam":[1007,1.5,584],"look":[992,4,583],"fov":79,"imageSize":[900,600]},
 ],
 build(k){rink(k);apron(k);walk(k)}
};
export default model;
