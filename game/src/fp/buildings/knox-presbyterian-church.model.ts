import { Vector3 } from 'three';
import type { Kit, Frame, V2, Shape } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const rubble = 'rubble:#bbaf9d,#9c9182', dressed = 'ashlar:#d4c7b3', slate = 'slate:#616574';
const buff = 'brick:#b39a77,#bdb097', wood = 'paint:#583f37', lead = 'paint:#696b69';
const glass = 'paint:#677883', roofMetal = 'paint:#b8b6ad';
type Opening = { centre:number; bottom:number; width:number; height:number; kind:'sash'|'portal'|'lancet'|'louvre'|'slot'|'blind' };
function bay(centre:number,bottom:number,width:number,height:number,kind:Opening['kind']='lancet'):Opening {
  return {centre,bottom,width,height,kind};
}
const rect = (x:number,xx:number,z:number,zz:number) => ({cx:(x+xx)/2,cz:(z+zz)/2,w:xx-x,d:zz-z});
const row = (n:number,start:number,end:number,y:number,w:number,h:number,kind:Opening['kind']='lancet') =>
  Array.from({length:n},(_,i)=>bay(start+(end-start)*(i+.5)/n,y,w,h,kind));

// Cut each aperture through the face. The two staggered stone orders lead down to the sash or door.
function elevation(k:Kit,f:Frame,top:number,openings:Opening[],m=rubble,peak=top) {
  const world = (points:V2[],depth=0)=>points.map(([x,y])=>k.at(f,x,y,depth));
  const shape = (o:Opening):Shape=>o.kind==='sash'?'segmental':o.kind==='slot'?'rect':'pointed';
  const profile = (o:Opening,grow=0)=>k.outline(o.centre-o.width/2,o.bottom,o.width,o.height,shape(o),grow);
  const outer:V2[]=[[0,.025],[f.len,.025],[f.len,top]];
  if(peak>top)outer.push([f.len/2,peak]);
  outer.push([0,top]);
  k.face(world(outer),m,f.n,openings.map(o=>world(profile(o))));
  for(const o of openings){
    const portal=o.kind==='portal', arch=o.kind==='lancet', bell=o.kind==='louvre';
    const depth=portal?.71:bell?.38:arch?.28:.16;
    const loop=profile(o), reveal=profile(o,-(portal?.21:arch?.10:.045));
    const ring=(a:V2[],da:number,b:V2[],db:number,material:string)=>{
      for(let i=0;i<a.length;i++){const j=(i+1)%a.length;
        const inside=f.u.clone().multiplyScalar(o.centre-(a[i][0]+a[j][0])/2);
        inside.y=o.bottom+o.height/2-(a[i][1]+a[j][1])/2;
        k.quad(k.at(f,...a[i],da),k.at(f,...a[j],da),k.at(f,...b[j],db),k.at(f,...b[i],db),material,inside.addScaledVector(f.n,1));}
    };
    k.face(world(profile(o,portal?.22:.095),.09),dressed,f.n,[world(loop,.09)]);
    ring(loop,.09,reveal,-depth*.57,dressed);
    ring(reveal,-depth*.57,reveal,-depth,dressed);
    k.face(world(reveal,-depth),portal?'paint:#4d4946':bell?'paint:#56534f':o.kind==='blind'?'ashlar:#988f80':glass,f.n);
    const x=o.centre-o.width/2,w=o.width,h=o.height,y=o.bottom,back=-depth+.016;
    if(arch || portal){
      const count=portal?2:w>2.5?3:2, margin=portal?.25:.105;
      const clear=w-margin*2, step=clear/count, spring=y+h-w*.79;
      if(portal){
        for(let leaf=0;leaf<2;leaf++){
          const left=x+margin+leaf*step+.045;
          k.face(world(k.outline(left,y+.07,step-.09,2.24),back+.005),wood,f.n);
          for(const fraction of [.2,.5,.8])k.boxF(f,left+step*fraction,y+.23,.035,1.83,back+.009,back+.06,'paint:#74574a');
        }
        for(const inset of [.055,.19]){
          const a=profile(o,inset),b=profile(o,inset-.075);
          const d=inset+.12;
          k.face(world(a,d),dressed,f.n,[world(b,d)]);
          ring(b,d,b,.076,dressed);
        }
      }
      for(let i=1;i<count;i++)k.boxF(f,x+margin+step*i-.05,y+.14,.10,Math.max(.25,spring-y+.32),back,back+.12,dressed);
      {
        const lightHeight=portal?h*.39:Math.min(w*.94,h*.38);
        for(let i=0;i<count;i++){
          const head=k.outline(x+margin+i*step+.06,spring-lightHeight*.47,step-.12,lightHeight,'pointed');
          const smaller=k.outline(x+margin+i*step+.12,spring-lightHeight*.47+.07,step-.24,lightHeight-.18,'pointed');
          k.face(world(head,back+.115),dressed,f.n,[world(smaller,back+.115)]);
        }
        if(arch && w>1.60){
          const r=Math.min(.34,w*.094),centreY=y+h-w*.30;
          const circle=(rad:number):V2[]=>Array.from({length:20},(_,i)=>[o.centre+rad*Math.cos(i*Math.PI/10),centreY+rad*Math.sin(i*Math.PI/10)]);
          k.face(world(circle(r),back+.14),dressed,f.n,[world(circle(r*.72),back+.14)]);
          for(const height of [.19,.36,.53,.67])k.boxF(f,x+.12,y+h*height,w-.24,.033,back+.008,back+.046,lead);
        }
      }
      const yy=portal?y+2.35:y+h*.45;
      k.boxF(f,x+margin,yy,w-2*margin,.075,back+.015,back+.11,portal?dressed:lead);
      if(portal)for(const sign of [-1,1])k.boxF(f,o.centre+sign*.25,y+.85,.05,.44,back+.04,back+.17,'paint:#a6895e');
    }else if(bell){
      for(let sy=y+.18;sy<y+h-w*.78;sy+=.23)k.boxF(f,x+.12,sy,w-.24,.095,back,back+.14,lead);
    }else if(o.kind==='sash'){
      k.boxF(f,o.centre-.034,y+.09,.068,h-.25,back,back+.08,dressed);
      k.boxF(f,x+.08,y+h*.55,w-.16,.07,back,back+.09,dressed);
    }
    if(!portal)k.boxF(f,x-.10,y-.11,w+.2,.105,-.04,.19,dressed);
  }
}
function buttress(k:Kit,f:Frame,t:number,w:number,height:number){
  let y=.045;
  for(const [end,scale,projection] of [[height*.39,1,.69],[height*.76,.87,.48],[height,.71,.28]]){
    k.boxF(f,t-w*scale/2,y,w*scale,end-y-.13,-.015,projection,rubble);
    k.boxF(f,t-w*scale/2-.035,end-.13,w*scale+.07,.12,-.03,projection+.07,dressed);y=end;
  }
}
function gableRoof(k:Kit,f:Frame,eave:number,peak:number,depth:number){
  for(const t of [-.12,f.len+.12]){
    const a=k.at(f,t,eave-.12,.10),b=k.at(f,f.len/2,peak+.08,.10);
    const back=(p:Vector3)=>p.clone().addScaledVector(f.n,-depth);
    k.quad(a,b,back(b),back(a),slate,new Vector3(0,1,0));
    k.quad(a,b,b.clone().add(new Vector3(0,.12,0)),a.clone().add(new Vector3(0,.12,0)),dressed,f.n);
  }
}
function church(k:Kit){
  const east=k.edge(353.43,884.41,353.20,900.33,[1,0]);
  const portals=[2.85,7.94,13.08].map((t,i)=>bay(t,.95,i===1?4.25:3.90,i===1?5.04:4.76,'portal'));
  const lights=[3.12,7.96,12.8].map((t,i)=>bay(t,6.32,3.50,i===1?9.03:7.95));
  elevation(k,east,15.5,[...portals,...lights,...row(4,5.81,10.10,16.6,.72,1.14,'blind')],rubble,21.35);
  for(const p of portals){
    const half=p.width*.57, spring=p.bottom+p.height-p.width*.60, peak=p.bottom+p.height+.77;
    for(const sign of [-1,1]){
      const x=p.centre+sign*half;
      const corners:V2[]=[[x,spring],[p.centre,peak],[p.centre,peak+.19],[x,spring+.19]];
      k.face(corners.map(([t,y])=>k.at(east,t,y,.36)),dressed,east.n);
      k.quad(k.at(east,x,spring,.36),k.at(east,p.centre,peak,.36),k.at(east,p.centre,peak,.02),k.at(east,x,spring,.02),dressed);
    }
  }
  for(let i=0;i<6;i++)k.boxF(east,.26,.025,15.35,(i+1)*.152,.08+(5-i)*.33,.395+(5-i)*.33,dressed);
  for(const t of [.31,5.26,10.51,15.58])buttress(k,east,t,.50,5.83);
  for(const p of portals)for(const sign of [-1,1])for(const inset of [.13,.28]){
    const point=k.at(east,p.centre+sign*(p.width/2+inset),0,.22);
    const cap=p.bottom+p.height-p.width*.76;
    k.ngon(point.x,point.z,.106,.96,cap,dressed,10);
    k.ngon(point.x,point.z,.153,cap,cap+.19,dressed,10);
  }
  const nave=rect(325.76,353.19,880.79,903.71);
  k.gable(nave,12.36,21.12,slate,undefined,.11);
  for(const north of [true,false]){
    const z=north?880.79:903.70,sgn=north?-1:1;
    const start=north?335.68:336.19,end=north?348.60:348.71;
    const f=k.edge(start,z,end,z,[0,sgn]);
    elevation(k,f,12.37,[...row(3,0,f.len,2.3,2.82,8.0),...row(3,0,f.len,.38,1.24,.64,'slot')]);
    for(const t of [.19,f.len/3,2*f.len/3,f.len-.19])buttress(k,f,t,.59,11.75);
    const outer=north?877.99:906.34,left=north?324.71:326.41,right=start;
    const tr=k.edge(left,outer,right,outer,[0,sgn]);
    elevation(k,tr,13.50,[...row(3,.70,tr.len-.70,2.55,2.22,7.36).map((o,i)=>({...o,height:i===1?9.06:o.height})),bay(tr.len*.5,14.08,.54,1.48,'blind')],rubble,17.88);
    gableRoof(k,tr,13.50,17.88,5.48);
    for(const t of [.32,tr.len-.32])buttress(k,tr,t,.72,13.17);
    const side=k.edge(right,outer,right,z,[1,0]);elevation(k,side,13.49,[]);
    const joint=k.edge(left,outer,left,z,[-1,0]);elevation(k,joint,13.48,[]);
  }
  const annex=k.edge(348.67,906.91,356.74,907,[0,1]);
  elevation(k,annex,12.42,[...row(3,2.36,5.77,2.61,.73,3.09),bay(4.05,7.56,1.76,3.62),bay(4.05,13.07,.55,1.30,'blind'),bay(4,.43,1.21,.68,'slot')],rubble,16.2);
  gableRoof(k,annex,12.42,16.2,6.65);
  const ae=k.edge(356.81,900.38,356.74,907,[1,0]);
  elevation(k,ae,12.40,[...row(3,.7,ae.len-.7,2.73,.77,3.1),bay(3.37,7.5,1.74,3.65)]);
  const aw=k.edge(348.67,906.91,348.71,903.77,[-1,0]);elevation(k,aw,12.4,[]);
  const af=k.edge(353.20,900.33,356.81,900.38,[0,-1]);elevation(k,af,12.41,[]);
  for(const [x,z] of [[356.65,900.47],[353.30,900.47]]){k.ngon(x,z,.28,12.38,13.08,dressed,8);k.finial(x,13.07,z,.94,dressed);}
  const tower=rect(348.58,356.23,877.07,884.47);
  for(const side of ['+x','-z','-x','+z'] as const){
    const f=k.side(tower,side);
    elevation(k,f,24.83,[...row(2,.68,f.len-.68,14.69,2.45,8.64,'louvre'),bay(f.len/2,7.43,1.04,2.55),...row(3,1.75,f.len-1.75,2.32,.59,2.04)]);
    for(const t of [.47,f.len-.47])buttress(k,f,t,.79,23.63);
    for(const [y,h] of [[6.98,.18],[14.04,.22],[24.30,.27]])k.band(f,.03,f.len-.03,y,h,.14,dressed);
  }
  k.pyramid(tower,24.93,27.34,slate,.19);
  k.chimney(324.12,898.85,3.9,2.37,15.1,20.86,rubble,dressed);
}
function school(k:Kit){
  const a:V2=[306.33,875.55],b:V2=[306,907.24];
  const rear=k.edge(...a,...b,[-1,0]);
  const pierXs=[3.72,5.05,8.88,11.69,14.42,17.16,19.96,22.78,25.84,27.14];
  const upper=(y:number)=>pierXs.map((x,i)=>bay(x,y,i<2||i>=8?.90:1.31,1.91,'sash'));
  elevation(k,rear,12.67,[...upper(9.84),...upper(5.99),...row(6,4.3,27.3,1.51,1.38,2.52,'sash')],buff);
  const north=k.edge(...a,323.01,875.81,[0,-1]);
  const south=k.edge(306,907.24,314.9,907.35,[0,1]);
  const pr=k.edge(314.9,908.59,326.39,908.73,[0,1]);
  for(const [f,count] of [[north,5],[south,3],[pr,3]] as const){
    const top=row(count,.65,f.len-.65,9.85,1.02,1.79,'sash');
    const mid=row(count,.65,f.len-.65,5.96,1.27,2.09,'sash');
    const low=row(count,.65,f.len-.65,1.67,1.25,2.48,'sash');
    elevation(k,f,12.66,[...top,...mid,...low],buff);
    k.band(f,0,f.len,12.42,.20,.23,wood);
  }
  for(const [x,z,zz] of [[314.9,907.35,908.59],[326.39,906.27,908.73]]){
    const f=k.edge(x,z,x,zz,[x>320?1:-1,0]);elevation(k,f,12.65,[],buff);
  }
  const parapet:V2[]=[[306.33,875.55],[323.01,875.81],[324.72,877.92],[326.32,879.1],[326.39,908.73],[314.90,908.59],[314.9,907.35],[306,907.24]];
  k.face(parapet.map(([x,z])=>new Vector3(x,12.69,z)),slate,new Vector3(0,1,0));
  k.hip(rect(306.48,325.85,876.01,906.98),12.72,14.72,slate,.08);
  k.band(rear,0,rear.len,12.43,.22,.27,wood);
  for(const [x,z,h] of [[311.0,884.2,17.62],[311.8,898.6,17.88],[320.9,877.67,16.44]])k.chimney(x,z,.92,1.24,12.71,h,buff,dressed);
  const points:V2[]=[[306.03,906.58],[306.31,907.48],[307.17,908.14],[309.63,908.17],[310.34,907.57],[310.46,907.28]];
  for(let i=0;i<points.length-1;i++){
    const a=points[i],b=points[i+1],f=k.edge(...a,...b,[(a[0]+b[0])/2-308.3,(a[1]+b[1])/2-906.6]);
    elevation(k,f,4.67,f.len>.72?[bay(f.len/2,1.13,Math.max(.36,f.len-.37),2.17,'sash')]:[],buff);
  }
  k.face(points.map(([x,z])=>new Vector3(x,4.69,z)),slate,new Vector3(0,1,0));
}
function chapel(k:Kit){
  const brick='brick:#594a47,#675b58', coping='concrete:#c4c4bd';
  const plan:V2[]=[[350.3,919.91],[351.20,919.32],[358.96,919.26],[359.62,919.88],[359.70,927.40],[350.57,927.40]];
  k.prism(plan,.028,3.37,brick);
  k.prism(plan,3.38,3.72,'paint:#434947',coping);
  const centre:V2=[355.05,923.33];
  const ring=(scale:number,y:number)=>plan.map(([x,z])=>new Vector3(centre[0]+(x-centre[0])*scale,y,centre[1]+(z-centre[1])*scale));
  const levels=[[1.055,3.73],[1.055,4.06],[.88,4.11],[.65,4.63],[.43,5.57],[.25,6.78],[.15,7.91],[.12,8.34]];
  for(let j=1;j<levels.length;j++){
    const a=ring(levels[j-1][0],levels[j-1][1]),b=ring(levels[j][0],levels[j][1]);
    for(let i=0;i<a.length;i++){const next=(i+1)%a.length;
      k.quad(a[i],a[next],b[next],b[i],j<3?coping:roofMetal,a[i].clone().sub(new Vector3(centre[0],0,centre[1])));}
  }
  for(const [x,z] of [[-.43,-.37],[.40,-.38],[-.40,.39],[.39,.38]])k.ngon(centre[0]+x,centre[1]+z,.096,7.86,9.64,roofMetal,8);
  for(const [x,z] of [[350.5,920.15],[359.44,920.08],[359.46,927.04],[350.64,927.07]])k.box(rect(x-.26,x+.26,z-.24,z+.24),.032,3.70,brick);
  const link=k.edge(345.78,919.76,350.44,919.84,[0,-1]);
  for(let i=0;i<4;i++)k.window(link,i*link.len/4,.17,link.len/4-.045,2.61,{glass:'paint:#566563',frame:lead,panes:[1,2]});
  k.boxF(link,-.06,2.87,link.len+.12,.27,-.71,.22,coping);
  // Preserve the two unnamed Fellowship parts as one low envelope with its plain east wall.
  const fellowship:V2[]=[[314.01,914.18],[345.71,914.03],[345.75,920.87],[350.13,920.85],[350.25,920.04],[350.58,919.79],[350.58,924.69],[346.70,924.70],[346.70,927.18],[345.98,927.18],[345.98,929.05],[314.11,929.20]];
  k.prism(fellowship,.035,6.99,'brick:#ab9988,#b4a18f','flat:#797977');
}
const model: BuildingModel = {
  name: 'Knox Presbyterian Church',
  facades: [
    {label: 'Fellowship Centre east wall', a: [345.71,914.03], b: [345.75,920.87], photos: 2},
    {label: "Spadina triple portal and nave gable", a: [353.43,884.41], b: [353.2,900.33], photos: 1},
    {label: "Spadina belfry east", a: [356.28,877.06], b: [356.12,884.47], photos: 1},
    {label: "North tower return", a: [348.57,877.1], b: [356.28,877.06], photos: 1},
    {label: "North nave bays", a: [335.68,880.74], b: [348.6,880.84], photos: 1},
    {label: "North transept gable", a: [324.71,877.92], b: [335.71,878.05], photos: 1},
    {label: "South stair annex", a: [348.67,906.91], b: [356.74,907], photos: 1},
    {label: "South nave bays", a: [336.19,903.62], b: [348.71,903.77], photos: 1},
    {label: "South transept gable", a: [326.41,906.27], b: [336.16,906.39], photos: 1},
    {label: "Sunday School north", a: [306.33,875.55], b: [317.37,875.69], photos: 1},
    {label: "Sunday School west rear", a: [306.33,875.55], b: [306,907.24], photos: 1},
    {label: "Sunday School south projection", a: [314.9,908.59], b: [326.39,908.73], photos: 1},
    {label: "Chapel north wall", a: [351.2,919.32], b: [358.96,919.26], photos: 1},
    {label: "Chapel Spadina return", a: [359.62,919.88], b: [359.7,927.4], photos: 1}
  ],
  views: [
    {label: "Spadina portals and principal gable", cam: [376,1.65,893], look: [353.4,9.63,892.8], fov: 56, imageSize: [877,896], ref: 'city-2024/p27-0.jpg'},
    {label: "Northeast belfry from Spadina", cam: [365.1,1.65,869.1], look: [352.2,14.7,880.5], fov: 61, imageSize: [1199,1534], ref: 'city-2024/p27-1.jpg'},
    {label: "North nave and transept", cam: [334.2,1.62,851.7], look: [335,8,879.4], fov: 69, imageSize: [1430,759], ref: 'city-2024/p28-0.jpg'},
    {label: "North transept and school joint", cam: [341.2,1.66,860], look: [328,8,878.4], fov: 66, imageSize: [502,317], ref: 'city-2024/p28-1.jpg'},
    {label: "South stair annex and nave", cam: [350.4,1.65,917.55], look: [348.8,7.29,905.2], fov: 84, imageSize: [1074,963], ref: 'city-2024/p29-0.jpg'},
    {label: "South nave looking west", cam: [350.7,1.65,914.3], look: [334.1,7.5,904.9], fov: 74, imageSize: [504,328], ref: 'city-2024/p29-1.jpg'},
    {label: "School southwest corner", cam: [299.5,1.6,916.7], look: [311,7.1,902.3], fov: 78, imageSize: [1430,830], ref: 'city-2024/p30-0.jpg'},
    {label: "School rear from Sussex Mews", cam: [280.7,1.62,891.6], look: [306.2,7.4,891.5], fov: 74, imageSize: [1430,828], ref: 'city-2024/p30-1.jpg'},
    {label: "Chapel looking southwest", cam: [377.3,1.62,915], look: [354.4,4.3,922.3], fov: 56, imageSize: [955,576], ref: 'city-2024/p39-0.jpg'},
    {label: "Chapel looking southeast", cam: [347.7,1.62,909], look: [354.3,4.6,922.8], fov: 68, imageSize: [1399,908], ref: 'city-2024/p39-1.jpg'}
  ],
  build(k){church(k);school(k);chapel(k);}
};
export default model;
