import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const brick='brick:#b56d56,#ba9481',claret='paint:#a15a5b',stone='ashlar:#d8cabc';
const alloy='metal:#a2a3a0',dark='paint:#444947',pewter='paint:#b4b4ad',light='paint:#d4d2c6';
const glass='glass:#525958',roof='siding:#c7c7be',shutter='paint:#b9c4bd';
const aco='https://www.acotoronto.ca/images/buildings/Large/InnisCollegeResidence';
// Successive corners of the street portion of City 565, north to south.
// The low historic glazing nose between points 13 and 14 is built separately.
const street:V2[]=[[720.68,583.61],[720.66,585.38],[717.73,585.31],[717.68,587.26],[715.82,587.24],
 [715.74,593.38],[714.94,593.37],[714.87,598.76],[716.29,598.78],[716.22,604.58],[715.41,604.57],[715.35,609.22],
 [716.29,609.23],[716.43,612.98],[716.48,616.69],[716.48,620.64],[715.33,620.63],[715.28,625.28],
 [716.26,625.29],[716.21,628.88],[716.87,628.89],[716.84,630.89],[715.61,630.87],[715.55,635.74],
 [716.23,635.75],[716.15,642.08],[718.29,642.11],[718.26,644.42],[721.24,644.46]];
const portalCentre=614.84;
const shifted=(k:Kit,f:Frame,d:number):Frame=>({...f,o:k.at(f,0,0,d)});
function face(k:Kit,f:Frame,pts:V2[],d:number,m:string){
 k.face(pts.map(([x,y])=>k.at(f,x,y,d)),m,f.n);
}
function strip(k:Kit,f:Frame,y:number,h:number,d:number,m:string){
 k.boxF(f,.006,y,f.len-.012,h,-.05,d,m);
}
function sash(k:Kit,f:Frame,c:number,y:number,w:number,h:number,blind=false){
 const x=c-w/2;
 k.window(f,x,y,w,h,{glass,frame:dark,surround:dark,sw:.054,proj:.12,panes:[w>2.1?3:2,1],sill:alloy});
 if(blind){
   const span=w*.57;
   k.boxF(f,x+.055,y+.11,span,h-.20,.103,.127,shutter);
 }
}
function streetBay(k:Kit,f:Frame,i:number){
 const projected=[6,10,16,22].includes(i),gable=i===6 || i===22;
 strip(k,f,.03,1.88,.008,stone);strip(k,f,1.92,10.94,.015,brick);
 if(f.len<1.75)return;
 const broad=f.len>3.25, backing=projected?shifted(k,f,.30):f;
 if(projected){
   k.boxF(f,.008,2.58,f.len-.016,6.58,.04,.30,brick);
   k.boxF(f,.008,9.17,f.len-.016,3.66,.04,.30,claret);
 }
 for(let j=0;j<4;j++){
   const y=[.24,4.05,6.97,9.82][j], h=[2.26,1.66,1.63,1.68][j];
   const w=Math.min(f.len-.45,j===0?2.70:projected?f.len*.67:1.45);
   if(j===0){
     const x=(f.len-w)/2;
     sash(k,f,f.len/2,y,w,h);
     if(broad)for(let n=0;n<9;n++)k.boxF(f,x+.06,y+.20+n*.19,w-.12,.034,.14,.173,shutter);
   }else sash(k,backing,f.len*.51,y,w,h,(i+j)%3===1);
 }
 if(gable){
   const left=i===6?16.14:12.92,right=i===6?12.92:16.14;
   face(k,f,[[0,12.84],[f.len,12.84],[f.len,right],[0,left]],.307,claret);
   const a=k.at(f,0,left,.34),b=k.at(f,f.len,right,.34);
   k.quad(a,b,k.at(f,f.len,right,-4.6),k.at(f,0,left,-4.6),roof);
   const t=i===6?0:f.len,peak=Math.max(left,right);
   k.quad(k.at(f,t,12.84,.30),k.at(f,t,peak,.30),k.at(f,t,peak,-4.6),k.at(f,t,12.84,-4.6),brick);
   face(k,f,[[0,12.84],[f.len,12.84],[f.len,right],[0,left]],-4.6,brick);
   for(let n=0;n<5;n++){
     const w=f.len*(.61-.10*n),x=i===6?.12:f.len-.12-w;
     k.boxF(f,x,13.14+n*.34,w,.035,.315,.348,'paint:#713b43');
   }
 }
 if([10,16].includes(i)){
   const b=shifted(k,f,-.64),st=i===10?15.24:13.15,en=i===10?13.15:15.24;
   const pts:V2[]=[[.10,12.90],[f.len-.10,12.90],[f.len-.10,en],[.10,st]];
   face(k,b,pts,.08,pewter);
   face(k,b,pts,-2.85,pewter);
   k.quad(k.at(b,.10,st,.08),k.at(b,f.len-.10,en,.08),k.at(b,f.len-.10,en,-2.85),k.at(b,.10,st,-2.85),roof);
   for(const [t,y] of [[.10,st],[f.len-.10,en]])
     k.quad(k.at(b,t,12.90,.08),k.at(b,t,y,.08),k.at(b,t,y,-2.85),k.at(b,t,12.90,-2.85),pewter);
   face(k,b,[[.32,13.08],[f.len-.32,13.08],[f.len-.32,Math.max(13.11,en-.24)],[.32,Math.max(13.11,st-.24)]],.107,glass);
   for(let j=1;j<4;j++){
     const t=f.len*j/4,top=st+(en-st)*j/4;
     k.boxF(b,t,13.09,.044,Math.max(.03,top-13.30),.113,.15,alloy);
   }
 }
}
function entrance(k:Kit){
 const f=k.edge(715.10,portalCentre-2.55,715.10,portalCentre+2.55,[-1,0]),c=f.len/2;
 strip(k,f,.035,11.96,.013,brick);
 const spring=2.92,outer=2.49,inner=1.92;
 // A deep circular soffit and radial stone arch frame the vestibule.
 face(k,f,k.outline(c-inner,.09,inner*2,spring+inner-.09,'round'),.095,dark);
 const transom=k.outline(c-inner+.06,.20,inner*2-.12,spring+inner-.36,'round');
 k.face(transom.map(([t,y])=>k.at(f,t,y,.101)),'labGlassLow',f.n,[],p=>[(p.z-portalCentre)/8,p.y/4.7]);
 for(const sign of [-1,1]){
   const t=c+sign*inner-(sign<0?outer-inner:0);
   k.boxF(f,t,.045,outer-inner,spring-.045,.055,.83,stone);
 }
 for(let j=0;j<32;j++){
   const a=j*Math.PI/32,b=(j+1)*Math.PI/32;
   const at=(r:number,t:number):V2=>[c+r*Math.cos(t),spring+r*Math.sin(t)];
   const p=at(inner,a),q=at(inner,b);
   face(k,f,[p,at(outer,a),at(outer,b),q],.83,pewter);
   k.quad(k.at(f,...p,.104),k.at(f,...q,.104),k.at(f,...q,.83),k.at(f,...p,.83),alloy);
   const u=at(outer,a),v=at(outer,b);
   k.quad(k.at(f,...u,.055),k.at(f,...v,.055),k.at(f,...v,.83),k.at(f,...u,.83),pewter);
 }
 for(let j=0;j<4;j++){
   const x=c-1.83+j*.92;
   laboratoryPane(k,f,x,.13,.875,2.44,.135,true);
   k.boxF(f,x+.023,.14,.058,2.40,.15,.22,dark);
   k.boxF(f,x+.065,.15,.765,.27,.143,.172,dark);
   k.boxF(f,x+.055,2.29,.77,.13,.15,.177,dark);
   if(j===1 || j===2)k.boxF(f,x+.13,1.02,.64,.056,.22,.28,alloy);
 }
 k.boxF(f,c-inner,2.64,inner*2,.49,.11,.34,'paint:#8c8982');
 k.boxF(f,c-.035,3.14,.07,1.45,.14,.20,dark);
 k.boxF(f,c-1.83,3.56,3.66,.054,.14,.20,dark);
 k.boxF(f,c-.87,5.20,1.74,.58,.065,.082,glass);
 // The two drum storeys follow the measured City curve. Split the mullions
 // around the arc to keep the projecting underside and both rails continuous.
 const pts:V2[]=[];
 for(let i=0;i<=16;i++){
   const a=-Math.PI/2+i*Math.PI/16;
   pts.push([715.25-.97*Math.cos(a),portalCentre+1.94*Math.sin(a)]);
 }
 const body=pts.concat([[715.50,portalCentre+1.94],[715.50,portalCentre-1.94]]);
 k.prismOut(body,5.88,6.17,alloy,alloy);
 k.face(body.map(([x,z])=>k.at(f,z-portalCentre+c,5.88,715.10-x)),alloy,f.n.clone().set(0,-1,0));
 for(let i=0;i<16;i++){
   const b=k.edge(...pts[i],...pts[i+1],[-1,0]);
   for(const [y,h,m] of [[6.17,.43,pewter],[6.60,2.12,glass],[8.72,.55,alloy],
     [9.27,2.20,glass],[11.47,.55,pewter],[12.35,.10,alloy],[12.87,.11,alloy]] as const){
      if(m===glass){
        k.face([[0,y],[b.len,y],[b.len,y+h],[0,y+h]].map(([t,yy])=>k.at(b,t,yy,.014)),
          'labGlassUpper',b.n,[],p=>[(p.z-portalCentre)/9,(p.y-y)/h]);
      }else face(k,b,[[0,y],[b.len,y],[b.len,y+h],[0,y+h]],.014,m);
   }
   for(const y of [6.35,6.55,8.88,9.14,11.72,11.93])face(k,b,[[0,y],[b.len,y],[b.len,y+.030],[0,y+.030]],.033,dark);
   if(i%3===0){
      k.boxF(b,.004,6.20,.036,5.78,.03,.076,dark);
      k.boxF(b,.008,12.02,.042,.84,.03,.07,alloy);
   }
 }
 for(const x of [c-.22,c+.22])k.boxF(f,x,5.08,.085,.80,.54,.64,alloy);
 k.boxF(f,c-.20,5.47,.42,.075,.65,.70,alloy);
 k.boxF(f,c-2.18,.027,4.36,.115,.29,1.26,stone);
}
function streetCorners(k:Kit){
 for(let i=1;i<street.length-1;i++){
   if(i===13 || i===14)continue;
   const here=street[i],previous=street[i-1],next=street[i+1];
   const edge=(a:V2,b:V2)=>k.edge(...a,...b,Math.abs(a[0]-b[0])<Math.abs(a[1]-b[1])?[-1,0]:[0,b[0]>a[0]?1:-1]);
   const f=edge(previous,here),g=edge(here,next);
   for(const [y,h,m] of [[.03,1.86,stone],[1.92,10.91,brick]] as const){
     k.quad(k.at(f,f.len,y,.45),k.at(g,0,y,.45),k.at(g,0,y+h,.45),k.at(f,f.len,y+h,.45),m);
   }
 }
}
function metallicWing(k:Kit,a:V2,b:V2,out:V2,y:number,top:number,n:number,accent=false){
 const f=shifted(k,k.edge(...a,...b,out),.42);
 strip(k,f,y,top-y,.014,light);
 const rows=Math.max(1,Math.round((top-y)/3)),rh=(top-y)/rows,pitch=f.len/n;
 for(let row=0;row<rows;row++){
   for(let i=0;i<n;i++){
     const c=(i+.5)*pitch,yy=y+row*rh+.46;
     if(accent && i===n-1)k.boxF(f,c-pitch*.48,y+row*rh+.021,pitch*.96,rh-.04,.04,.35,claret);
     const g=accent && i===n-1?shifted(k,f,.36):f;
     const w=Math.min(pitch*.70,2.25);
     laboratoryPane(k,g,c-w/2,yy,w,rh*.58,.067,false);
     k.boxF(g,c-.025,yy+.02,.05,rh*.58-.04,.079,.13,dark);
   }
   k.boxF(f,.011,y+(row+1)*rh-.16,f.len-.022,.044,.03,.065,alloy);
 }
}
const model:BuildingModel={
 name:'Innis Residence',overlay:true,
 facades:[
 {label:'St. George · stepped north block',a:street[0],b:street[13],photos:3},
 {label:'St. George · portal and curved stacked bay',a:[716.29,611.98],b:[716.48,617.64],photos:4},
 {label:'St. George · stepped south block',a:street[14],b:street[25],photos:3},
 {label:'Southwest · visible stepped cheek',a:street[25],b:street[28],photos:1},
 {label:'North tower · street-facing pale upper floors',a:[722.40,583.63],b:[722.60,600.95],photos:2},
 {label:'South tower · street-facing pale upper floors',a:[722.92,628.73],b:[723.07,645.41],photos:2},
 ],
 views:[
 {label:'Nanomed Dreams · May 2002 centre',cam:[694.2,3.4,614.5],look:[715.2,6.8,614.8],fov:45,imageSize:[1062,1051],ref:'https://commons.wikimedia.org/wiki/File:UniversityOfTorontoInnisCollegeResidence.jpg'},
 {label:'Krawczyk · south oblique',cam:[688,2.3,653],look:[718.8,10.6,620.5],fov:72,imageSize:[1000,672],ref:aco+'1.jpg'},
 {label:'Krawczyk · portal walking view',cam:[699.4,1.7,613.7],look:[715.0,6.5,614.8],fov:29,imageSize:[900,1552],ref:aco+'2.jpg'},
 {label:'Krawczyk · northern gable and flanking bays',cam:[696.8,2.15,604.7],look:[717.1,9.4,600.1],fov:74,imageSize:[900,738],ref:aco+'3.jpg'},
 {label:'University · low oblique past the entrance',cam:[702,1.72,622.1],look:[715.8,3.4,615.6],fov:48,imageSize:[600,800],ref:'https://ot.utoronto.ca/sites/default/files/styles/portrait_3_4_600/public/assets/images/innis-college-2.png?itok=9UjiaswZ'},
 ],
 build(k){
  for(let i=0;i<street.length-1;i++){
    if(i===13)continue;
    const a=street[i],b=street[i+1],out:V2=Math.abs(a[0]-b[0])<Math.abs(a[1]-b[1])?[-1,0]:[0,b[0]>a[0]?1:-1];
    const f=shifted(k,k.edge(...a,...b,out),.43);
    if(i===1 || i===3 || i===25 || i===27){
      strip(k,f,.03,1.85,.013,stone);strip(k,f,1.89,10.93,.019,brick);
      if(i>=25)for(const y of [3.69,6.71,9.75])sash(k,f,f.len/2,y,f.len*.81,1.98);
    }else streetBay(k,f,i);
  }
  streetCorners(k);entrance(k);
  metallicWing(k,[722.40,583.63],[722.60,600.95],[-1,0],12.85,18.43,5);
  metallicWing(k,[722.92,628.73],[723.07,645.41],[-1,0],12.85,19.29,5,true);
  metallicWing(k,[723.07,645.41],[731.59,645.61],[0,1],12.85,19.29,3,true);
  metallicWing(k,[725.56,630.25],[725.64,642.11],[-1,0],19.29,24.21,3);
  metallicWing(k,[725.64,642.11],[734.35,642.12],[0,1],19.29,25.86,3);
  metallicWing(k,[725.3,587.52],[725.43,590.34],[-1,0],18.44,19.30,1);
  metallicWing(k,[725.43,590.34],[725.22,596.02],[-1,0],18.44,24.66,2);
  metallicWing(k,[724.12,595.51],[724.11,598.87],[-1,0],18.44,24.85,1);
  metallicWing(k,[724.11,598.87],[734.23,599.08],[0,1],18.44,24.85,3);
  metallicWing(k,[724.15,600.92],[723.84,607.55],[-1,0],12.85,18.43,2);
  metallicWing(k,[725.57,638.79],[725.64,642.11],[-1,0],24.24,25.87,1);
 }
};
export default model;
