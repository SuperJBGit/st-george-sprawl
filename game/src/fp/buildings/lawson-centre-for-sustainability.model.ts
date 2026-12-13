import { facadeInscription } from '../kit/facadeInscription';
import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Frame, Kit, V2 } from '../kit/kit';
import stations from './lawson-window-stations.json';

const brick='longBrick:#cebfa9,#ab9e8a', stone='ashlar:#d8c6ae', mortar='paint:#ab9b83';
const bronze='paint:#776951', reveal='paint:#5b5145', glass='glass:#212724';
const lightGlass='glass:#647069', ribbed='siding:#c3b49f', roof='concrete:#bbb8a8';
type Opening={u:number,y:number,w:number,h:number,d:number,material:string,cols:number,door:boolean};
function light(u:number,y:number,w:number,h:number,d=.245,cols=1,material=glass,door=false):Opening{
  return {u,y,w,h,d,material,cols,door};
}
type Wall={label:string,a:V2,b:V2,n:V2};
const line=(label:string,a:V2,b:V2,n:V2):Wall=>({label,a,b,n});
const dev=line('Devonshire Scace entry and west window bank',[838.7,631.2],[838.7,647.6],[-1,0]);
const link=line('Low Devonshire glazed connector',[838.7,647.6],[838.7,668.85],[-1,0]);
const academic=line('Scace south academic court',[838.7,647.6],[891.4,647.3],[0,1]);
const maple=line('Academic court west face of Nevil Thomas',[891.4,647.3],[891.4,681.6],[-1,0]);
const cap=line('Nevil Thomas south approach',[891.4,681.6],[910.9,681.8],[0,1]);
const capBase=line('Campus south threshold and dining base',[891.4,681.6],[919.5,681.8],[0,1]);
const garden=line('East garden dining base',[919.5,681.8],[919.45,655.0],[1,0]);
const gardenMid=line('Nevil Thomas east brick upper tiers',[910.9,681.8],[910.8,654.9],[1,0]);
const inner=line('Whiteside inner south garden',[910.8,654.9],[949.9,655.3],[0,1]);
const outer=line('Whiteside outer south garden',[949.9,652.5],[990.3,652.8],[0,1]);
const east=line('Whiteside east terminal',[990.3,652.8],[990.1,635.1],[1,0]);
const northE=line('Whiteside stadium side',[977.8,638.3],[909.3,638.1],[0,-1]);
const northTip=line('Whiteside north terminal',[990.1,635.1],[977.9,635.0],[0,-1]);
const core=line('Stadium central recess',[909.3,641.5],[902.1,641.5],[0,-1]);
const northW=line('Scace stadium side',[901.9,631.4],[838.7,631.2],[0,-1]);
const pavilion=line('Setback pavilion east ribbon',[910.85,677.35],[910.80,650.7],[1,0]);
const documentedWalls: [Wall,number][]=[[dev,2],[link,2],[academic,2],[maple,2],[cap,1],[capBase,1],[garden,2],[gardenMid,2],[inner,4],[outer,3],[east,2],[northE,2],[northTip,2],[core,2],[northW,2],[pavilion,6]];

function frame(k:Kit,s:Wall){return k.edge(...s.a,...s.b,s.n);}
function rect(k:Kit,f:Frame,u:number,y:number,w:number,h:number,d=0){
  return [[u,y],[u+w,y],[u+w,y+h],[u,y+h]].map(([x,z])=>k.at(f,x,z,d));
}
function wallFace(k:Kit,f:Frame,bottom:number,top:number,lights:Opening[],mat:string,lo=0,hi=f.len){
  const apertures=lights.filter(o=>o.u>=lo && o.u+o.w<=hi && o.y>=bottom && o.y+o.h<=top);
  k.face(rect(k,f,lo,bottom,hi-lo,top-bottom),mat,f.n,apertures.map(o=>rect(k,f,o.u,o.y,o.w,o.h)));
  for(const o of apertures){
    const {u,y,w,h,d}=o,margin=Math.min(.06,w*.075);
    const front=rect(k,f,u,y,w,h),back=rect(k,f,u,y,w,h,-d);
    for(let i=0;i<4;i++)k.quad(front[i],front[(i+1)%4],back[(i+1)%4],back[i],i===2?reveal:i===0?stone:'paint:#958773');
    k.face(back,o.material,f.n);
    k.face(rect(k,f,u,y,w,h,-d+.031),bronze,f.n,[rect(k,f,u+margin,y+margin,w-2*margin,h-2*margin,-d+.031)]);
    for(let i=1;i<o.cols;i++)k.boxF(f,u+w*i/o.cols-.023,y+.059,.046,h-.118,-d+.037,-d+.086,bronze);
    if(o.door){
      k.boxF(f,u+.054,y+h*.78,w-.108,.056,-d+.039,-d+.091,bronze);
      for(let i=0;i<o.cols;i++)k.boxF(f,u+w*(i+.82)/o.cols,y+.82,.032,.45,-d+.10,-d+.164,bronze);
    } else k.boxF(f,u+.005,y-.069,w-.010,.047,.010,.082,bronze);
  }
}
function band(k:Kit,f:Frame,y:number,h:number,mat:string,project=.067){
  k.boxF(f,.009,y,f.len-.018,h,-.014,project,mat);
}
function lid(k:Kit,ring:V2[],h:number,material=roof){
  k.face(ring.map(([x,z])=>new Vector3(x,h,z)),material,new Vector3(0,1,0));
}
function plain(k:Kit,a:V2,b:V2,low:number,top:number,material:string,n:V2){
  const f=k.edge(...a,...b,n);wallFace(k,f,low,top,[],material);
}
const rows=[{y:4.61,h:1.89},{y:7.59,h:1.91},{y:10.62,h:1.96}];
function residence(k:Kit,s:Wall,side:'north'|'south',base:Opening[],start=0){
  const f=frame(k,s),ls:Opening[]=[];
  for(let level=0;level<rows.length;level++){
    const row=rows[level],key=(side+(level+1)) as keyof typeof stations;
    for(const [x,w] of stations[key]){
      const u=(x-s.a[0])/f.u.x-w/2;
      if(u>.10 && u+w<f.len-.09)ls.push(light(u,row.y,w,row.h,.26,1,level===2?lightGlass:glass));
    }
  }
  if(start<f.len)wallFace(k,f,0,4.04,base,s===academic?stone:brick,start);
  wallFace(k,f,4.04,14.44,ls,brick);
  band(k,f,14.45,.11,bronze);
  for(const y of [6.99,10.02,13.63])band(k,f,y,.055,mortar,.026);
}
function rectRoof(k:Kit,x:number,z:number,w:number,l:number,y:number,mat:string){
  lid(k,[[x,z],[x+w,z],[x+w,z+l],[x,z+l]],y,mat);
}
function devonshire(k:Kit){
  const f=frame(k,dev),back=k.edge(840.63,631.2,840.63,647.6,[-1,0]);
  const openings:Opening[]=[];
  // Stations are proportional readings of the September frontal photograph.
  const measured=[
    [[79,91],[98,134],[140,152],[158,170],[182,206],[218,252],[260,271],[284,307]],
    [[134,170],[182,194],[206,218],[224,247],[260,272],[284,319],[330,342],[348,372]],
    [[79,115],[121,134],[146,170],[182,194],[206,241],[248,271],[284,296],[309,321]]
  ];
  for(let i=0;i<3;i++)for(const [a,b] of measured[i]){
    openings.push(light((a-62)*16.4/329,rows[i].y,(b-a)*16.4/329,rows[i].h,.255,1,i===2?lightGlass:glass));
  }
  wallFace(k,f,3.76,14.44,openings,brick);
  for(const y of [4.0,7.10,10.05,13.77])band(k,f,y,.074,stone,.039);
  band(k,f,14.45,.11,bronze);
  wallFace(k,back,.48,3.76,[light(5.86,.52,3.63,2.73,.125,3,glass,true)],'paint:#998c79',0,11.05);
  k.quad(k.at(f,0,3.76,0),k.at(f,11.05,3.76,0),k.at(back,11.05,3.76,0),k.at(back,0,3.76,0),stone);
  for(const u of [0,11.05])k.quad(k.at(f,u,.46,0),k.at(back,u,.46,0),k.at(back,u,3.75,0),k.at(f,u,3.75,0),stone);
  wallFace(k,f,0,3.76,[light(12.10,.63,3.18,2.57,.35,2)],stone,11.05);
  k.boxF(f,.03,.007,11.00,.49,-1.96,1.07,stone);
  for(let i=0;i<4;i++)k.boxF(f,4.75,.006,5.20,(4-i)*.118,1.075+.34*i,1.406+.34*i,stone);
  for(const [u,l] of [[.12,4.48],[10.12,7.16]]){
    k.boxF(f,u,.02,l,.52,1.15,2.48,stone);
    k.boxF(f,u+.11,.548,l-.22,.045,1.26,2.37,'paint:#758268');
  }
  facadeInscription(k,f,'LAWSON CENTRE',2.02,.286,.16,2.494,'paint:#3f392f',.172);
  facadeInscription(k,f,'FOR SUSTAINABILITY',2.27,.083,.15,2.494,'paint:#3f392f',.152);
  k.boxF(f,.015,3.62,11.02,.136,.003,.66,stone);
  for(const u of [4.86,9.77]){
    for(const d of [1.13,2.33])k.boxF(f,u,.13,.034,.85,d,d+.041,bronze);
    k.quad(k.at(f,u,1.27,1.04),k.at(f,u,.85,2.42),k.at(f,u,.81,2.42),k.at(f,u,1.23,1.04),bronze);
  }
  const low=frame(k,link),strips:Opening[]=[];
  for(const [u,w] of [[.24,2.72],[3.32,1.10],[4.81,2.28],[7.49,2.37],[10.28,1.85],[12.57,2.24],[15.2,2.26],[17.89,2.67]])
    strips.push(light(u,.51,w,2.69,.32,w>2.3?2:1));
  wallFace(k,low,.019,3.86,strips,stone);
  band(k,low,3.52,.31,stone,.115);
  const connector:V2[]=[[838.7,647.61],[859.98,647.49],[859.98,650.05],[850.35,650.02],[843.35,656.85],[843.36,667.32],[840.54,668.85],[838.7,668.85]];
  lid(k,connector,3.88);
  for(let i=2;i<connector.length-1;i++)plain(k,connector[i],connector[i+1],.02,3.86,stone,[0,1]);
}
function middle(k:Kit){
  const f=frame(k,cap),base=frame(k,capBase);
  const rear=k.edge(891.40,679.88,919.5,680.08,[0,1]);
  wallFace(k,rear,.12,3.94,[light(1.00,.16,4.47,2.98,.14,4,glass,true)],stone,0,9.12);
  k.quad(k.at(base,0,3.94),k.at(base,9.12,3.94),k.at(rear,9.12,3.94),k.at(rear,0,3.94),stone);
  for(const u of [0,9.12])k.quad(k.at(base,u,.12),k.at(rear,u,.12),k.at(rear,u,3.94),k.at(base,u,3.94),stone);
  k.boxF(base,.025,.008,9.06,.12,-1.76,.63,stone);
  wallFace(k,base,.02,4.10,[light(16.6,.75,1.44,2.60,.31),light(20.36,.67,3.12,2.73,.31),light(24.49,.68,2.68,2.71,.31)],stone,9.12);
  const large=light(2.76,5.24,5.65,7.16,.31,3,lightGlass);
  wallFace(k,f,4.10,14.06,[large],brick);
  for(let i=0;i<3;i++)k.face(rect(k,f,large.u+.07+i*large.w/3,8.0,large.w/3-.14,1.98,-.265),'paint:#b4a38b',f.n);
  for(const y of [7.94,10.04])k.boxF(f,large.u+.04,y,large.w-.08,.067,-.252,-.186,bronze);
  // The blind half has close horizontal projecting courses, visible beside the tall light.
  for(let y=5.23;y<12.45;y+=.225)k.boxF(f,8.52,y,f.len-8.64,.048,-.014,.065,brick);
  for(const y of [4.15,13.18,13.95])band(k,f,y,.12,stone,.088);
  const dining=frame(k,garden),grade:Opening[]=[];
  for(const [u,w] of [[1.46,2.05],[4.32,1.89],[7.32,1.15],[9.47,1.91],[12.59,2.02],[15.63,1.95],[18.79,2.10],[22.03,1.92],[24.75,1.86]])
    grade.push(light(u,w<1.2?.16:.62,w,w<1.2?2.98:2.69,.37,1,glass,w<1.2));
  wallFace(k,dining,.014,4.10,grade,stone);
  const centre=frame(k,gardenMid),cw=frame(k,maple);
  for(const [side,mirror] of [[centre,false],[cw,true]] as const){
    const lower:Opening[]=[],higher:Opening[]=[];
    for(const [u,w] of [[1.48,.51],[2.26,.67],[3.42,.93],[5.18,1.62],[7.22,1.08],[9.32,.48],[10.10,.54],[11.03,.85],[13.25,1.64],[15.26,.51],[17.20,.55],[19.16,.64],[21.54,.75],[23.75,.67],[25.30,.55]]){
      const x=mirror?side.len-u-w:u;
      lower.push(light(x,5.01,w,1.12,.19));
    }
    for(const [u,w] of [[2.30,.68],[3.32,.84],[4.54,1.84],[7.00,.67],[8.16,1.62],[10.75,.69],[12.78,.68],[15.12,.68],[17.34,.73],[19.52,.65],[21.72,.62],[24.02,.58]]){
      higher.push(light(mirror?side.len-u-w:u,7.67,w,1.78,.24));
    }
    wallFace(k,side,4.10,11.51,[...lower,...higher],brick);
    band(k,side,10.98,.115,stone);
  }
  const ml:Opening[]=[];
  for(const u of [2.3,5.72,9.44,13.11,16.85,20.59,24.41,28.3])ml.push(light(u,.78,2.41,2.42,.34));
  wallFace(k,cw,.02,4.10,ml,stone);
  const high=frame(k,pavilion),w=high.len;
  wallFace(k,high,11.52,16.68,[light(2.20,12.23,w-5.02,2.39,.13,15,lightGlass)],ribbed);
  band(k,high,16.69,.14,bronze);
  for(let u=.18;u<w-.12;u+=.41){
    k.boxF(high,u,14.67,.023,1.97,-.012,.032,'paint:#ab9e8c');
    k.boxF(high,u,11.58,.023,.61,-.012,.032,'paint:#ab9e8c');
  }
  const opp=k.edge(895.40,650.70,895.47,677.35,[-1,0]);
  wallFace(k,opp,11.52,16.68,[light(1.84,12.23,opp.len-4.13,2.39,.13,14,lightGlass)],ribbed);
  for(const z of [650.70,677.35]){
    const sf=k.edge(895.46,z,910.82,z,[0,z>660?1:-1]);
    wallFace(k,sf,11.52,16.68,z>660?[light(1.30,14.18,12.78,1.62,.10,10,lightGlass)]:[],ribbed);
  }
  lid(k,[[895.4,650.70],[910.80,650.70],[910.85,677.35],[895.47,677.35]],16.84);
  const stem:V2[]=[[891.4,647.3],[910.79,647.32],[910.9,681.8],[891.4,681.6]];
  lid(k,stem,11.52);
  // South cap screens the lower roof. Close its two short end returns above the brick band.
  for(const [a,b,n] of [[[891.4,681.6],[891.4,677.30],[-1,0]],[[910.90,681.80],[910.85,677.35],[1,0]]] as [V2,V2,V2][])
    plain(k,a,b,11.522,14.06,brick,n);
  rectRoof(k,891.46,677.35,19.4,4.23,14.075,roof);
  lid(k,[[910.9,681.80],[919.5,681.80],[919.45,655.0],[910.8,654.9]],4.115);
  k.boxF(high,12.53,16.87,2.51,1.48,-4.28,-1.85,ribbed);
}

function gardenOpenings(stations: [number,number][]) {
  return stations.map(([u,w])=>light(u,.48,w,2.39,.32,w>2.6?2:1));
}
// The close garden photograph shows tall single lights separated by wide masonry piers.
function gardenRooms(stations:[number,number][]){
  return stations.map(([u,w])=>light(u,.42,w,2.26,.31));
}
function wings(k:Kit){
  residence(k,academic,'south',gardenOpenings([[23.2,1.98],[26.25,2.37],[29.97,1.01],[32.49,2.31],[36.05,2.66],[40.09,1.94],[43.32,2.13],[46.94,2.38],[50.52,1.47]]),21.3);
  residence(k,inner,'south',gardenRooms([[9.38,1.61],[12.53,1.38],[15.42,1.19],[18.24,1.54],[21.45,1.08],[24.36,1.50],[27.53,1.30],[30.44,1.65],[33.52,1.57],[36.35,1.11],[38.17,.76]]),8.65);
  residence(k,outer,'south',gardenRooms([[1.24,1.35],[4.65,1.27],[7.23,1.43],[10.67,1.55],[13.52,1.13],[16.37,1.47],[19.20,1.28],[22.43,1.64],[25.58,1.17],[28.47,1.36],[31.25,1.56],[33.61,1.20]]));
  for(const s of [northE,northTip,northW])residence(k,s,'north',[]);
  const end=frame(k,east),windows:Opening[]=[];
  for(const row of rows)for(const [u,w] of [[1.65,.89],[4.72,1.62],[8.54,.91],[11.88,1.75],[15.93,.64]])
    windows.push(light(u,row.y,w,row.h,.23));
  wallFace(k,end,0,14.44,windows,brick);
  const recess=frame(k,core);
  const slit=rows.map(r=>light(1.23,r.y,4.72,r.h,.18,3));
  wallFace(k,recess,0,14.44,slit,ribbed);
  for(const [a,b,n] of [
    [northW.a,core.b,[1,0]],[core.a,northE.b,[-1,0]],[northE.a,northTip.b,[-1,0]],
    [inner.b,outer.a,[1,0]]
  ] as [V2,V2,V2][])plain(k,a,b,0,14.44,brick,n);
  lid(k,[northW.b,northW.a,core.b,core.a,northE.b,northE.a,northTip.b,northTip.a,east.a,outer.a,inner.b,inner.a,[910.79,647.32],academic.b,academic.a],14.45);
  // Raised beds and paths resolve on the completed aerial. Individual crop species do not.
  for(const [x,z,w,d] of [[918.2,639.86,25.9,6.67],[915.3,648.98,5.23,5.0],[923.0,648.98,8.46,5.0],[933.25,648.98,14.92,5.0]]){
    rectRoof(k,x,z,w,d,14.49,'paint:#625d48');
    for(let offset=.16;offset<w-.4;offset+=1.08)
      rectRoof(k,x+offset,z+.13,.64,d-.26,14.52,'paint:#78845a');
  }
  k.boxF(end,5.3,14.47,6.45,1.43,-8.56,-4.90,ribbed);
  const west=frame(k,dev);
  const ramp=(u:number)=>Math.max(.018,.49*(18.73-u)/7.7);
  for(const d of [.13,1.04])k.quad(k.at(west,11.03,.006,d),k.at(west,18.73,.006,d),k.at(west,18.73,ramp(18.73),d),k.at(west,11.03,ramp(11.03),d),stone);
  k.quad(k.at(west,11.03,ramp(11.03),.13),k.at(west,18.73,ramp(18.73),.13),k.at(west,18.73,ramp(18.73),1.04),k.at(west,11.03,ramp(11.03),1.04),stone);
  wallFace(k,frame(k,capBase),3.94,4.10,[],stone,0,9.12);
}


function gardenCourt(k:Kit){
  // North-up detail of the September aerial: x242 marks the change between residence bars.
  const at=(x:number,z:number):V2=>[949.9+(x-242)/5.32,655.3+(z-161)/5.32];
  const ring=(pairs:number[][])=>pairs.map(([x,z])=>at(x,z));
  const paving=ring([[97,179],[248,175],[254,244],[250,345],[94,345]]);
  k.prism(paving,.009,.043,'concrete:#c4b9a6','concrete:#c4b9a6');
  const beds=[
    [[108,189],[245,185],[245,234],[231,242],[172,287],[160,290],[127,266],[108,245]],
    [[244,253],[246,333],[237,337],[216,333],[187,309],[178,299],[177,292],[186,283]],
    [[163,311],[185,328],[195,338],[121,336],[116,333],[140,316],[153,308]],
    [[270,175],[430,155],[441,156],[433,184],[404,195],[381,197],[338,193],[304,193],[280,200],[261,211]]
  ];
  const leaves=['paint:#657044','paint:#78844b','paint:#827753','paint:#586646','paint:#80634b'];
  let seed=2351;
  const sample=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(const shape of beds){
    const poly=ring(shape);
    k.prism(poly,.051,.115,'paint:#685744','stucco:#787352');
    // Low, irregular perennial clumps. The aerial fixes the bed edges, not the species.
    const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1]);
    for(let j=0;j<360;j++){
      const x=Math.min(...xs)+sample()*(Math.max(...xs)-Math.min(...xs));
      const z=Math.min(...zs)+sample()*(Math.max(...zs)-Math.min(...zs));
      let inside=false;
      for(let i=0,l=poly.length-1;i<poly.length;l=i++){
        const [a,b]=poly[i],[c,d]=poly[l];
        if((b>z)!==(d>z) && x<(c-a)*(z-b)/(d-b)+a)inside=!inside;
      }
      if(!inside)continue;
      const h=.14+sample()*.36,r=.22+sample()*.34;
      const mat=leaves[Math.floor(sample()*leaves.length)];
      const azimuth=sample()*Math.PI*2;
      for(let j=0;j<5;j++){
        const angle=azimuth+j*2.40,dx=Math.cos(angle),dz=Math.sin(angle);
        const spread=r*(.55+sample()*.62),rise=h*(.65+sample()*.55);
        const width=.055+sample()*.06;
        const foot=new Vector3(x,.117,z);
        const left=new Vector3(x+dx*spread*.49-dz*width,.117+rise*.68,z+dz*spread*.49+dx*width);
        const tip=new Vector3(x+dx*spread,.117+rise,z+dz*spread);
        const right=new Vector3(x+dx*spread*.45+dz*width,.117+rise*.54,z+dz*spread*.45-dx*width);
        k.quad(foot,left,tip,right,mat);
      }
    }
  }
  for(const [px,pz] of [[172,303],[241,258],[103,247]]){
    const [cx,cz]=at(px,pz);
    k.box({cx,cz,w:.10,d:.10},.048,.76,'paint:#413e34');
    k.box({cx:cx+.04,cz,w:.21,d:.13},.765,.83,'paint:#4e4b40');
  }
  // The continuous mat on the outer roof is distinct from the planted rows nearer the stem.
  rectRoof(k,955.4,638.92,25.63,12.1,14.502,'paint:#78835c');
  rectRoof(k,986.2,637.2,3.12,13.93,14.502,'paint:#78835c');
  rectRoof(k,911.65,656.05,6.96,24.85,4.132,'paint:#8d846b');
}

const model:BuildingModel={
  name:"Lawson Centre for Sustainability",
  facades:documentedWalls.map(([{label,a,b},photos])=>({label,a,b,photos})),
  views:[
  {
    "label": "Devonshire entrance in daylight",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_07.jpg",
    "cam": [
      813,
      1.65,
      643.6
    ],
    "look": [
      838.7,
      7,
      644.3
    ],
    "fov": 62,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Devonshire threshold at dusk",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_23.jpg",
    "cam": [
      813.7,
      1.65,
      644
    ],
    "look": [
      838.7,
      6.6,
      644
    ],
    "fov": 62,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Campus approach to Nevil Thomas Hall",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_01.jpg",
    "cam": [
      896,
      1.65,
      702.5
    ],
    "look": [
      896.4,
      7.8,
      681.7
    ],
    "fov": 42,
    "imageSize": [
      750,
      1000
    ]
  },
  {
    "label": "Dining base and Nevil Thomas from the east garden",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_06.jpg",
    "cam": [
      959.5,
      1.65,
      671.4
    ],
    "look": [
      917,
      8.5,
      671.6
    ],
    "fov": 65,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Academic court and west face of Nevil Thomas",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_09.jpg",
    "cam": [
      867,
      1.65,
      665.45
    ],
    "look": [
      891.4,
      7.2,
      665.7
    ],
    "fov": 68,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Whiteside garden looking east",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_08.jpg",
    "cam": [
      923.5,
      1.65,
      666.8
    ],
    "look": [
      948,
      5.35,
      655.5
    ],
    "fov": 72,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Garden approach to the Whiteside rooms",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_10.jpg",
    "cam": [
      935.5,
      1.65,
      669.8
    ],
    "look": [
      944.6,
      5.7,
      655.2
    ],
    "fov": 50,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Whiteside across the planted walk",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_22.jpg",
    "cam": [
      940.3,
      1.65,
      686
    ],
    "look": [
      937.1,
      6.55,
      655.2
    ],
    "fov": 72,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Across the stadium from the north",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_05.jpg",
    "cam": [
      906,
      56,
      444
    ],
    "look": [
      915,
      15,
      646
    ],
    "fov": 66,
    "imageSize": [
      1100,
      733
    ]
  },
  {
    "label": "Whiteside terminal and stadium from the northeast",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_04.jpg",
    "cam": [
      1045,
      86,
      522
    ],
    "look": [
      913,
      11,
      650
    ],
    "fov": 70,
    "imageSize": [
      1100,
      825
    ]
  },
  {
    "label": "Residences from the south campus aerial",
    "ref": "https://www.metalocus.es/sites/default/files/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_03.jpg",
    "cam": [
      927,
      81,
      865
    ],
    "look": [
      912,
      14,
      648
    ],
    "fov": 70,
    "imageSize": [
      1100,
      733
    ]
  },
  {
    "label": "Roof garden and court plan from above",
    "ref": "https://www.metalocus.es/sites/default/files/styles/max_2600x2600/public/2026-09/metalocus_mecanoo-rdha_centro-de-sostenibilidad-lawson-de-trinity-college_02_0.jpg",
    "cam": [
      948.8,
      98,
      692.7
    ],
    "look": [
      949.9,
      8,
      692.7
    ],
    "fov": 78,
    "imageSize": [
      1100,
      733
    ]
  }
],
  build(k){devonshire(k);middle(k);wings(k);gardenCourt(k);}
};
export default model;
