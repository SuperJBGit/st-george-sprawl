import { Vector3 } from 'three';
import type { Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const brick='brick:#a06956,#937c6e', endBrick='brick:#9b604e,#887369';
const slab='ashlar:#c7bfb0', cap='paint:#c4bfb2', concrete='stucco:#a99e8e';
const soffit='paint:#968b7c', sash='metal:#675d54', dark='paint:#403f3b';
const glass='glass:#38434b', shade='glass:#303737', wood='paint:#815a42';
const up=new Vector3(0,1,0), down=new Vector3(0,-1,0);
const court:V2[]=[[428.46,965.95],[430.14,966.86],[431.18,970.08],[433.68,979.5],[435.68,987.08],[436.05,988.08],[436.32,989.12],[436.51,990.18],[436.59,991.25],[436.57,992.33],[436.45,993.39],[436.33,994.08],[436.03,995.43],[435.64,996.76],[435.15,998.05],[434.57,999.31],[433.91,1000.52],[433.16,1001.68],[433.06,1001.81],[432.46,1002.62],[431.93,1003.48],[431.5,1004.39],[431.15,1005.34],[431.06,1005.67],[430.88,1006.64],[430.79,1007.62],[430.81,1008.6],[430.92,1009.57],[431.07,1010.42],[431.3,1011.14],[431.62,1011.82],[432.03,1012.46],[432.22,1012.71],[432.91,1013.47],[433.66,1014.16],[434.48,1014.77],[444.58,1020.61],[445.27,1020.96],[446.01,1021.22],[446.77,1021.38],[447.55,1021.44],[448.32,1021.41],[448.5,1021.39],[449.35,1021.35],[450.2,1021.21],[451.03,1020.97],[451.82,1020.64],[452.57,1020.22],[453.27,1019.72],[453.88,1019.15],[454.95,1017.85],[455.94,1016.48],[456.77,1015.17],[457.53,1014.35],[458.35,1013.59],[459.24,1012.92],[460.18,1012.32],[461.17,1011.81],[461.28,1011.76],[463.21,1011.04],[465.17,1010.41],[467.16,1009.87],[468.94,1009.48],[478.34,1006.93],[484.36,1005.33],[485.24,1004.99],[486.09,1004.57],[486.89,1004.07],[487.64,1003.49],[488.1,1003.08],[488.76,1002.27],[489.34,1001.39],[489.84,1000.47],[490.25,999.5],[492.51,991.8]];
const street:V2[]=[[421.24,1035.24],[468.50,1035.39],[468.42,1026.50],[502.59,1026.53],[502.82,1003.93]];
const west:V2[]=[[413.66,1031.14],[414.02,1014.87]];
const spine:V2[]=[[420.05,1033.08],[420.16,1019.90]];
const upperSpadina:V2[]=[[420.16,1019.90],[417.13,1019.90],[417.13,1014.95],[417.13,1010.70],[418.62,1010.75],[418.57,1001.64],[419.92,1001.73],[419.92,996.44],[423.79,996.44],[423.74,979.34],[421.03,979.15]];
const service:V2[]=[[421.03,979.06],[421.17,965.86],[428.46,965.95]];
const classic:V2[]=[[412.07,954.14],[417.4,954.18],[417.7,951.09],[428.06,951.07],[431.56,966.88]];
const toe:V2[]=[[492.51,991.80],[501.02,991.79],[501.0,988.29],[501.70,988.29],[501.75,1003.93]];
const labels={
  corner:'Spadina southwest brick pier and short ribbon return',
  west:'Willcocks west range and nine-metre setback',
  library:'Ivey Library wing, south and east return',
  plaza:'Willcocks plaza canopy and lettered pylons',
  southCourt:'South courtyard arc above the berm',
  westCourt:'West courtyard residence ribbons',
  eastToe:'Court-facing toe beside the pedestrian approach',
  service:'Spadina upper service wing',
  classic:'Classic Avenue low north roof edge',
  roof:'West arm roof at the Wetmore junction',
};
type Facade=NonNullable<BuildingModel['facades']>[number];
function segments(label:string,points:V2[],photos:number):Facade[] {
  return points.slice(1).map((b,i)=>({label,a:points[i],b,photos}));
}
function through(points:V2[],first:number,last:number):V2[] {
  const a=points.findIndex(p=>p[0]===first),b=points.findIndex(p=>p[0]===last);
  return points.slice(a,b+1);
}
const westCourt=through(court,428.46,433.66),southCourt=through(court,433.66,484.36),eastCourt=through(court,484.36,492.51);
// The map uses the long chords between surveyed changes in direction. The mesh
// keeps every sampled City curve point and mitres intermediate offsets.
function mapCurve(pts:V2[]):V2[] {
  const result=[pts[0]];
  for (const p of pts.slice(1,-1)) {
    const last=result[result.length-1];
    if(Math.hypot(p[0]-last[0],p[1]-last[1])>=4.1)result.push(p);
  }
  if(Math.hypot(pts.at(-1)![0]-result.at(-1)![0],pts.at(-1)![1]-result.at(-1)![1])<1.2)result.pop();
  result.push(pts.at(-1)!);
  return result;
}
const lowWest:V2[]=[[412.1,964.94],[412.13,979.04],[411.26,979.05],[411.16,1001.06],[410.99,1014.46]];
const baseLabel='Spadina low brick, stair and service recess';
function spadinaBase(k:Kit){
  const w=new RibbonWall(k,lowWest,-1);
  const [,joint,a,b,c]=w.lengths;
  const stair=joint-6.46;
  w.face(0,stair,.02,4.43,.33,endBrick);
  w.band(0,stair,4.43,4.515,.394,cap);
  w.face(stair,joint,.015,2.66,.46,endBrick);
  const door=joint-1.89;
  w.lights(door,door+1.33,.04,2.428,2,.473,.641,'paint:#784b42');
  w.band(door-.06,door+1.39,2.438,2.538,.67,concrete);
  w.face(stair,a,2.66,7.45,.465,'paint:#b7af96');
  w.band(stair,a,7.45,7.68,.543,cap);
  w.face(joint,a,.025,2.66,.47,endBrick);
  for(let i=1;i<9;i++)w.face(stair,a,2.66+i*.53,2.68+i*.53,.482,sash);
  for(const x of [stair+.35,joint-1.65]){
    w.lights(x,x+1.29,3.28,6.63,2,.501,.55,glass);
    for(let r=1;r<6;r++)w.face(x,x+1.29,3.28+r*.56,3.319+r*.56,.578,sash);
  }
  const serviceStart=c-5.51;
  w.face(a,serviceStart,.017,.214,.46,slab);
  w.face(a,serviceStart,.214,4.044,.446,endBrick);
  w.lights(a,serviceStart,4.044,4.544,2.38,.335,.46,shade);
  w.band(a,serviceStart,4.551,5.055,.762,concrete);
  w.lights(a,b,5.062,7.705,2.19,.362,.68,shade);
  for(let i=0;i<=5;i++){
    const t=a+.12+(b-a-.24)*i/5;
    w.face(t-.115,t+.115,5.055,7.713,.741,slab);
    w.jamb(t-.115,5.055,7.713,.366,.741,soffit,-1);
    w.jamb(t+.115,5.055,7.713,.366,.741,soffit,1);
  }
  w.band(a,b,7.713,8.117,.783,cap);
  w.face(b,serviceStart,5.055,7.42,.437,endBrick);
  w.face(serviceStart,c,5.055,5.48,.437,endBrick);
  w.lights(serviceStart,c,5.48,6.584,2.85,.318,.467,shade);
  w.face(serviceStart,c,6.584,7.42,.437,endBrick);
  // Short service return in the winter oblique, no door inferred.
  const side=new RibbonWall(k,[[414.03,1014.43],[410.99,1014.46],[410.99,1014.22]],1);
  side.face(0,side.length,.012,4.549,.281,concrete);
  side.band(0,side.length,4.557,5.049,.355,cap);
  side.face(0,side.length,5.054,8.092,.282,endBrick);
  side.jamb(0,.011,8.093,-.257,.28,endBrick,-1);
  w.jamb(c,5.056,8.087,-.32,.45,endBrick,1);
  w.band(serviceStart,c,4.552,5.054,1.129,concrete);
  w.face(serviceStart,c,.011,.232,.414,slab);
  w.lights(serviceStart,c,.232,2.413,2.75,.24,.53,dark);
  w.band(serviceStart,c,2.421,2.671,.694,slab);
  w.lights(serviceStart,c,2.679,4.545,1.36,.226,.512,shade);
  for(const x of [serviceStart,c])w.jamb(x,.021,4.55,.228,1.125,concrete,x===c?-1:1);
  w.shelf(stair,a,2.66,.12,.464,soffit,false);
  w.jamb(stair,2.668,7.449,-.12,.46,concrete,-1);
  w.jamb(0,.021,4.43,-.23,.33,endBrick,-1);
}

export const wilsonFacades:Facade[]=[
  ...segments(baseLabel,lowWest,2),
  ...segments(labels.corner,west,2),...segments(labels.corner,spine,2),
  ...segments(labels.west,street.slice(0,3),3),...segments(labels.library,street.slice(2),2),
  ...segments(labels.plaza,[[473.5,1035.4],[510.7,1035.4]],2),
  ...segments(labels.westCourt,mapCurve(westCourt),3),...segments(labels.southCourt,mapCurve(southCourt),3),
  ...segments(labels.eastToe,mapCurve(eastCourt),2),...segments(labels.eastToe,toe,2),
  ...segments(labels.service,upperSpadina,1),...segments(labels.service,service.slice(0,2),2),...segments(labels.classic,classic,1),
  ...segments(labels.roof,service.slice(1),1),
];

/** Profile swept along an open footprint boundary. Miter the normal once at
 * each City vertex so glass, sill and underside share endpoints on the curves. */
class RibbonWall {
  readonly lengths:number[]=[0];
  readonly normals:V2[];
  readonly edges:V2[]=[];
  readonly length:number;
  constructor(readonly k:Kit, readonly points:V2[], sign:number) {
    for(let i=1;i<points.length;i++){
      const dx=points[i][0]-points[i-1][0],dz=points[i][1]-points[i-1][1],len=Math.hypot(dx,dz);
      this.lengths.push(this.lengths[i-1]+len);this.edges.push([sign*dz/len,-sign*dx/len]);
    }
    this.length=this.lengths[this.lengths.length-1];
    this.normals=points.map((_,i)=>{
      const a=this.edges[Math.max(0,i-1)],b=this.edges[Math.min(i,this.edges.length-1)];
      const divisor=Math.max(.15,1+a[0]*b[0]+a[1]*b[1]);
      return [(a[0]+b[0])/divisor,(a[1]+b[1])/divisor];
    });
  }
  position(i:number,t:number,y:number,d:number) {
    const f=(t-this.lengths[i])/(this.lengths[i+1]-this.lengths[i]);
    const a=this.points[i],b=this.points[i+1],p=this.normals[i],q=this.normals[i+1];
    return new Vector3((1-f)*(a[0]+d*p[0])+f*(b[0]+d*q[0]),y,(1-f)*(a[1]+d*p[1])+f*(b[1]+d*q[1]));
  }
  private sweep(t0:number,t1:number,y0:number,d0:number,y1:number,d1:number,material:string,horizontal?:Vector3) {
    for(let i=0;i<this.edges.length;i++){
      const a=Math.max(t0,this.lengths[i]),b=Math.min(t1,this.lengths[i+1]);if(b-a<.0001)continue;
      const hint=horizontal??new Vector3(this.edges[i][0],0,this.edges[i][1]);
      this.k.quad(this.position(i,a,y0,d0),this.position(i,b,y0,d0),this.position(i,b,y1,d1),this.position(i,a,y1,d1),material,hint);
    }
  }
  face(a:number,b:number,base:number,top:number,d:number,material:string) {
    this.sweep(a,b,base,d,top,d,material);
  }
  shelf(a:number,b:number,y:number,inside:number,outside:number,material:string,upper:boolean) {
    this.sweep(a,b,y,inside,y,outside,material,upper?up:down);
  }
  band(a:number,b:number,y:number,top:number,depth:number,material:string) {
    this.face(a,b,y,top,depth,material);
    this.shelf(a,b,y,.155,depth,soffit,false);
    this.shelf(a,b,top,.155,depth,cap,true);
  }
  jamb(t:number,y:number,top:number,inner:number,outer:number,material:string,sign:number) {
    let i=this.lengths.findIndex(s=>s>t)-1;if(i<0)i=this.edges.length-1;
    const e=this.points[i],f=this.points[i+1];
    this.k.quad(this.position(i,t,y,inner),this.position(i,t,top,inner),this.position(i,t,top,outer),this.position(i,t,y,outer),material,new Vector3((f[0]-e[0])*sign,0,(f[1]-e[1])*sign));
  }
  lights(a:number,b:number,y:number,top:number,pitch:number,d:number,front:number,material:string,alternating=false) {
    const n=Math.max(1,Math.round((b-a)/pitch));
    this.shelf(a,b,y,d,front+.035,slab,true);this.shelf(a,b,top,d,front,soffit,false);
    this.jamb(a,y,top,d,front,soffit,1);this.jamb(b,y,top,d,front,soffit,-1);
    for(let i=0;i<n;i++){
      const left=a+(b-a)*i/n,right=a+(b-a)*(i+1)/n;
      this.face(left,right,y,top,d,alternating&&i%7===2?'glass:#788483':material);
      this.face(left,left+.060,y,top,d+.065,sash);
      this.jamb(left+.06,y,top,d,d+.065,sash,1);
      if(alternating&&i%2===0){
        const split=right-.43;
        this.face(split,split+.045,y,top,d+.05,sash);
      }
    }
  }
}

function residence(w:RibbonWall,a:number,b:number,gradeTop:number,roof:number,rows:number,courtSide:boolean) {
  const edge=roof-(courtSide?.63:2.08),pitch=(edge-gradeTop)/rows;
  for(let r=0;r<rows;r++){
    const bottom=gradeTop+r*pitch,head=bottom+pitch-.09,sill=head-(courtSide?1.03:1.02);
    w.face(a,b,bottom,sill,.52,brick);
    w.lights(a,b,sill,head,courtSide?2.15:2.33,.19,.52,glass,true);
    w.face(a,b,head,bottom+pitch,.60,slab);
    w.shelf(a,b,head,.52,.60,soffit,false);
    w.shelf(a,b,bottom+pitch,.52,.60,cap,true);
  }
  w.face(a,b,edge,roof,.55,courtSide?cap:brick);
  w.band(a,b,roof,roof+.085,.62,cap);
}
function arcade(w:RibbonWall,a:number,b:number,top:number,pitch:number,round:boolean,low=.18) {
  const depth=.22;
  w.lights(a,b,low,top-.20,1.55,depth,.31,shade);
  if(low===.18)w.face(a,b,.015,low,.36,concrete);
  const lip=w.points===court?1.058:(round?.995:.79);
  w.shelf(a,b,top,.568,lip,cap,true);

  w.face(a,b,top-.20,top,lip,cap);
  w.shelf(a,b,top-.20,.218,lip,soffit,false);
  const count=Math.max(1,Math.round((b-a)/pitch));
  for(let n=0;n<count;n++){
    const t=a+(n+.5)*(b-a)/count;let i=w.lengths.findIndex(s=>s>t)-1;if(i<0)i=w.edges.length-1;
    if(round){
      const p=w.position(i,t,0,.70);w.k.ngon(p.x,p.z,.249,low===.18?.012:low,top-.20,cap,12);
    }else{
      const half=w.points===court?.134:.23;
      const nose=w.points===court?1.04:.76;
      w.face(t-half,t+half,low===.18?.015:low,top-.20,nose,cap);
      w.jamb(t-half,low===.18?.015:low,top-.20,depth+.015,nose,cap,-1);w.jamb(t+half,low===.18?.015:low,top-.20,depth+.015,nose,cap,1);
    }
  }
}
function outer(k:Kit) {
  const w=new RibbonWall(k,street,-1);
  residence(w,0,w.length,6.00,18.18,3,false);
  const end=w.lengths[1]-.12;
  // ClassFind shows an open corner under the 30 lintel.
  const step=w.lengths[1];
  arcade(w,.03,step-3.18,3.05,4.65,false);
  w.lights(step-3.18,step+.015,.084,2.842,1.02,.196,.354,shade);
  w.face(step-3.18,step+.015,.013,.084,.347,slab);
  w.face(step-3.18,step+.015,2.842,3.05,.59,cap);
  w.shelf(step-3.18,step+.015,2.842,.365,.59,soffit,false);
  w.face(.03,end,3.05,3.71,.74,concrete);
  w.shelf(.03,end,3.05,.59,.74,soffit,false);
  w.shelf(.03,end,3.71,.345,.74,cap,true);
  arcade(w,.03,end,6.0,4.65,false,3.71);
  const landing=step+3.45;
  w.lights(step+.015,landing,.086,2.846,1.08,.196,.357,shade);
  w.face(step+.015,landing,.009,.086,.361,slab);
  w.face(step+.015,landing,2.846,3.05,.593,cap);
  w.shelf(step+.015,landing,2.846,.358,.599,soffit,false);
  w.face(end,landing,3.05,3.71,.744,concrete);
  w.shelf(end,landing,3.05,.592,.744,soffit,false);
  w.lights(end,landing,3.715,5.796,1.53,.218,.354,glass);
  w.face(end,landing,5.796,6,.598,slab);
  arcade(w,landing+.01,w.lengths[2]-.10,6.0,3.35,false);
  const entry=k.edge(468.50,1035.39,468.42,1026.50,[1,0]);
  for(const [x,y,width,height] of [[.125,3.19,.357,.066],[.125,3.37,.357,.066],[.125,3.55,.357,.066],[.415,3.256,.067,.114],[.415,3.436,.067,.114],[.566,3.19,.34,.066],[.566,3.55,.34,.066],[.566,3.256,.066,.294],[.84,3.256,.066,.294]])
    k.boxF(entry,x,y,width,height,.751,.792,dark);
  for(let i=0;i<2;i++){
    const t=.32+i*.947;
    k.boxF(entry,t,.108,.932,2.69,.365,.452,'paint:#493a30');
    const slot=t+(i?.143:.671);
    k.boxF(entry,slot,.583,.111,1.713,.455,.469,glass);
    k.boxF(entry,t+(i?.064:.814),1.026,.036,.554,.472,.545,sash);
    for(const x of [.13,.31,.5,.8])if(Math.abs(t+x-slot)>.12)k.boxF(entry,t+x,.131,.012,2.634,.454,.459,dark);
  }
  k.boxF(entry,.228,.013,2.136,.087,.362,.838,slab);
  k.boxF(entry,-.694,2.822,4.105,.036,.188,1.062,soffit);
  k.boxF(entry,-.694,2.861,4.105,.184,.603,1.063,cap);
  k.boxF(entry,.991,2.752,.461,.091,.485,.817,cap);
  // A distinct raised lintel runs around the library corner above the low approach.
  const a=w.lengths[2],b=w.length;
  // Ivey south opening. The path centre at x501.6 lands in the recessed bay.
  const c=w.lengths[3], start=c-7.48, opening=c-3.23;
  arcade(w,a+.05,start,2.95,3.42,false);
  w.face(start,opening,.012,2.95,.795,concrete);
  for(let t=start;t<opening;t+=1.28)w.face(t,t+.019,.014,2.948,.802,soffit);
  w.jamb(start,.012,2.95,.18,.795,concrete,-1);
  w.jamb(opening,.012,2.95,.128,.795,slab,1);
  w.face(opening,c,.014,2.95,.132,dark);
  w.face(opening+1.08,c-.38,.07,2.45,.165,wood);
  w.face(opening+1.08,c-.38,.07,.16,.183,sash);
  for(const x of [opening+1.10,c-.42])w.face(x,x+.036,.07,2.46,.194,sash);
  w.face(c-.72,c-.665,.75,1.59,.202,dark);
  for(let t=opening+1.2;t<c-.44;t+=.154)w.face(t,t+.008,.167,2.44,.174,'paint:#60422e');
  w.shelf(opening,c,2.95,.128,.84,soffit,false);
  w.shelf(opening,c,.062,.127,.825,slab,true);
  w.face(opening,c,.012,.062,.825,slab);
  w.face(c,c+1.57,.012,2.95,.191,concrete);
  w.jamb(c,.012,2.95,.13,.191,concrete,1);
  w.face(c+1.57,c+2.37,.014,2.95,.772,slab);
  w.jamb(c+1.57,.014,2.95,.188,.772,concrete,-1);
  w.jamb(c+2.37,.014,2.95,.19,.772,concrete,1);
  w.shelf(c,c+2.37,2.95,.17,.84,soffit,false);
  arcade(w,c+2.37,b-.03,2.95,3.42,false);
  const south=k.edge(502.59,1026.53,468.42,1026.5,[0,1]);
  k.boxF(south,.28,2.61,.39,.126,.19,.267,'paint:#f5e7b8');
  // Low timber seat against the solid panels, clear of the door path.
  k.boxF(south,3.48,.045,3.46,.30,.886,1.224,concrete);
  for(let j=0;j<4;j++)k.boxF(south,3.35,.346,3.72,.09,.829+j*.133,.945+j*.133,wood);
  // July low planting along the east glass. Remain west of the northbound path.
  for(let j=0;j<8;j++){
    const x=504.21+.15*Math.cos(j*2),z=1023.14-j*.64,h=.42+.13*Math.sin(j*2);
    k.ngon(x,z,.42,.021,h,j%2?'paint:#7c9147':'paint:#91a052',7,'paint:#a2ab5b');
    k.ngon(x+.23,z+.19,.267,.041,h*.77,'paint:#798b42',6,'paint:#99a94c');
  }
  w.face(a,b,2.95,3.72,.84,concrete);

  w.shelf(a,b,3.72,.345,.84,cap,true);
  arcade(w,a+.03,b-.03,6.00,3.24,false,3.72);
  // The short concrete fins over the older library approach are clear in the 2011 oblique.
  for(let t=w.lengths[3]-12.4;t<w.lengths[3]-4.3;t+=.42)w.jamb(t,3.74,5.79,.33,.82,slab,1);
  // Street View 2020 and 2024 show 20 on the south face of the beam.
  const sign=k.edge(500.20,1026.528,502.59,1026.53,[0,1]);
  for(const [x,y,width,height] of [[0,.39,.47,.095],[.376,.195,.094,.21],[0,.195,.47,.09],[0,.08,.094,.15],[0,0,.47,.095],[.56,0,.46,.095],[.56,.39,.46,.095],[.56,.09,.089,.308],[.931,.09,.089,.308]])
    k.boxF(sign,1.15+x,3.096+y,width,height,.843,.889,dark);
}
function sideWalls(k:Kit) {
  const southwest=new RibbonWall(k,spine,1);
  southwest.face(0,southwest.length,.015,17.84,.49,endBrick);
  southwest.band(0,southwest.length,17.86,17.96,.55,cap);
  // The tall blind pier sits behind a lower brick box. The continuous lights
  // turn only its south corner; the west wall has staggered punched openings.
  const lowPath:V2[]=[[420.05,1033.08],[419.33,1033.02],[419.32,1031.10],west[0],west[1]];
  const low=new RibbonWall(k,lowPath,1),turn=low.lengths[3],L=low.length;
  const punched=(a:number,b:number,y:number,h:number)=>{
    low.lights(a,b,y,y+h,1.4,.19,.50,shade);
    low.face(a,b,y-.10,y,.56,cap);low.face(a,b,y+h,y+h+.10,.56,cap);
    low.jamb(a,y-.10,y+h+.10,.19,.56,slab,-1);
    low.jamb(b,y-.10,y+h+.10,.19,.56,slab,1);
  };
  // Gentle step between the two City wall heights is visible in the winter oblique.
  const lower=4.38;
  low.face(0,turn+.8,.02,lower,.43,concrete);
  low.face(turn+.8,L,.02,lower,.48,endBrick);
  const bandEnd=turn+2.55;
  let last=lower;
  for(const [y,h,x] of [[6.50,1.12,turn+12.1],[9.52,1.13,turn+7.25],[12.22,.92,turn+9.82]]){
    low.face(0,L,last,y-.10,.48,endBrick);
    low.lights(0,bandEnd,y-.10,y+h+.10,1.35,.19,.50,glass,true);
    low.face(bandEnd,x,y-.10,y+h+.10,.48,endBrick);
    punched(x,x+1.70,y,h);
    low.face(x+1.70,L,y-.10,y+h+.10,.48,endBrick);
    last=y+h+.10;
  }
  low.face(0,L,last,14.48,.48,endBrick);
  low.band(0,L,14.535,14.61,.56,cap);
  const join=new RibbonWall(k,[[421.24,1035.24],[421.54,1033.2],[420.05,1033.08]],1);
  residence(join,0,join.lengths[1],6,18.18,3,false);
  join.face(join.lengths[1],join.length,.02,17.84,.53,endBrick);
  arcade(join,.03,join.lengths[1]-.05,6,2.4,false);
  // Plain upper western service mass and its exposed roof steps. Lower walls
  // behind the Spadina trees retain the City envelope.
  for(const [path,roof,bottom,sign] of [
    [service.slice(0,2),17.84,9.53,1], [[[411.03,979.15],[411.16,1001.06]],9.50,8.12,-1],
    [[[411.16,1001.06],[410.99,1014.46]],8.10,7.42,-1],
    [[service[1],service[2]],17.84,17.18,1],
  ] as [V2[],number,number,number][]){
    const wall=new RibbonWall(k,path,sign);
    // These service paths use different City ring directions. Choose the
    // exterior of each western wall and the north side of the roof junction.
    wall.face(0,wall.length,bottom,roof,.28,endBrick);
    wall.band(0,wall.length,roof,roof+.075,.39,cap);
  }
  const backing=new RibbonWall(k,upperSpadina,1);
  for(let i=0;i<upperSpadina.length-1;i++){
    const base=i<2?14.49:i<5?8.12:9.54;
    backing.face(backing.lengths[i],backing.lengths[i+1],base,17.84,.28,endBrick);
  }
  backing.band(0,backing.length,17.84,17.915,.39,cap);
  const north=new RibbonWall(k,classic,1);
  north.face(0,north.length,3.81,4.43,.24,endBrick);
  north.band(0,north.length,4.43,4.51,.33,cap);
}

const strokes:Record<string,string[]>={
  N:['00 05 40 45'], E:['45 05 00 40','03 33'], W:['05 10 22 30 45'],
  C:['45 15 04 01 10 40'], O:['10 01 04 15 35 44 41 30 10'],
  I:['20 25'], S:['45 15 04 03 43 41 30 00'], H:['05 00','45 40','03 43'], A:['00 25 40','12 32'],
  L:['05 00 40'], G:['45 15 04 01 10 40 43 23'],
};
function pylonLetters(k:Kit,x:number,z:number){
  const f=k.edge(x,z+.73,x,z-.73,[-1,0]);
  const word='NEW COLLEGE',pitch=.224,scale=.038;
  for(const [i,letter] of [...word].entries())for(const path of strokes[letter]??[]){
    const pts=path.split(' ').map(p=>[.32+Number(p[1])*scale,.88+i*pitch+Number(p[0])*scale]);
    for(let j=1;j<pts.length;j++){
      const [a,b]=pts[j-1],[c,d]=pts[j],len=Math.hypot(c-a,d-b);
      const nx=(b-d)*.010/len,ny=(c-a)*.010/len;
      k.quad(k.at(f,a+nx,b+ny,.009),k.at(f,c+nx,d+ny,.009),k.at(f,c-nx,d-ny,.009),k.at(f,a-nx,b-ny,.009),dark,f.n);
    }
  }
}
function plaza(k:Kit) {
  const roof=k.edge(473.5,1035.40,510.70,1035.40,[0,1]),cy=3.63;
  k.boxF(roof,0,cy,roof.len,.27,-4.50,0,cap);
  k.boxF(roof,.03,.056,roof.len-.06,.058,-4.47,-.03,'ashlar:#b5afa4');
  // Rounded planting pocket west of first pylon, between path edges.
  k.ngon(473.58,1034.87,1.19,.012,.245,concrete,12,cap);
  k.ngon(473.58,1034.87,1.06,.246,.264,dark,12,dark);
  for(let i=0;i<13;i++){
    const x=473.58+.22*Math.sqrt(i)*Math.cos(i*2.4),z=1034.87+.22*Math.sqrt(i)*Math.sin(i*2.4);
    k.ngon(x,z,.255,.26,.415+.054*Math.cos(i),i%3?'paint:#65773b':'paint:#939347',6,'paint:#95a547');
  }
  // Seven support stations on the 2025 plan. The shelter is freestanding.
  for(const x of [476.3,481.55,486.85,492.05,497.3,502.6,507.95]){
    const z=1033.34,face=k.edge(x-.66,z+.76,x+.66,z+.76,[0,1]);
    k.boxF(face,0,.035,face.len,cy-.035,-1.52,0,concrete);
    pylonLetters(k,x-.66,z);
    for(let s=0;s<5;s++)k.boxF(face,-.28,.43,face.len+.56,.14,.005+s*.096,.085+s*.096,wood);
    k.boxF(face,.11,.055,face.len-.22,.375,.035,.275,concrete);
    // Vertechs reverse shows seats wrapping around the north and side edges.
    k.boxF(face,-.28,.43,face.len+.56,.14,-2.004,-1.526,wood);
    k.boxF(face,.11,.055,face.len-.22,.375,-1.795,-1.555,concrete);
    for(const x0 of [-.283,face.len+.003]){
      k.boxF(face,x0,.43,.28,.14,-1.525,.004,wood);
      k.boxF(face,x0+.038,.055,.204,.375,-1.488,-.035,concrete);
    }
  }
}

/**
 * South court lawn between the surveyed concave wall and the mapped 1.7 m
 * footway. Each section ends on the building side of the path shoulder.
 * Heights interpolate the low retaining cheek and the mound in the two photos.
 */
function courtyardLawn(k:Kit){
  const path:V2[]=[[430.1,1008.9],[442.2,1002.6],[447,1001.8],[454.8,1005.1],[463.4,1002.6]];
  const rear=through(court,433.66,463.21);
  function atX(line:V2[],x:number){
    const end=line.findIndex(p=>p[0]>=x);
    if(end<1)return line[end<0?line.length-1:0][1];
    const [a,b]=[line[end-1],line[end]];
    return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  }
  const sections=[434.6,436.4,438.8,442.2,444.58,447,448.32,450.2,452.57,454.8,456.77,458.35,460.18,461.17,462.4].map(x=>{
    const back=atX(rear,x)-.95,weight=Math.min(1,(x-434.6)/6,(462.4-x)/5);
    const front=back-weight*(back-atX(path,x)-1.30)-.08;
    return [new Vector3(x,.055,front),new Vector3(x,.08+.68*weight,front),
      new Vector3(x,.10+2.13*weight,.48*front+.52*back),new Vector3(x,.08+1.57*weight,back)];
  });
  for(let i=1;i<sections.length;i++){
    const a=sections[i-1],b=sections[i];
    k.quad(a[0],b[0],b[1],a[1],concrete,new Vector3(0,0,-1));
    const edge=k.edge(a[1].x,a[1].z,b[1].x,b[1].z,[0,-1]);
    const offset=(v:Vector3,y:number,z:number)=>new Vector3(v.x,v.y+y,v.z+z);
    k.quad(offset(a[1],0,-.032),offset(b[1],0,-.032),offset(b[1],.077,-.032),offset(a[1],.077,-.032),slab,edge.n);
    k.quad(offset(a[1],.077,-.032),offset(b[1],.077,-.032),offset(b[1],.077,.21),offset(a[1],.077,.21),cap,up);
    k.quad(offset(a[1],0,.21),offset(b[1],0,.21),offset(b[1],.077,.21),offset(a[1],.077,.21),slab,new Vector3(0,0,1));
    if(i===1||i===sections.length-1){
      const s=i===1?a:b;
      k.quad(s[0],s[1],s[2],s[3],concrete,new Vector3(i===1?-1:1,0,0));
    }
    for(let j=1;j<3;j++)k.quad(a[j],b[j],b[j+1],a[j+1],'paint:#608247',up);
  }
}

export function buildWilson(k:Kit){
  outer(k);sideWalls(k);spadinaBase(k);plaza(k);courtyardLawn(k);
  const curved=new RibbonWall(k,court,1);
  const split=curved.lengths[court.findIndex(p=>p[0]===433.66)];
  residence(curved,0,split,4.28,17.84,4,true);
  residence(curved,split,curved.length,5.64,17.84,4,true);
  // The admissions reverse separates the lower bank from the court fins that
  // be seen around the bend from the berm into the south range.
  const station=(x:number)=>curved.lengths[court.findIndex(p=>p[0]===x)];
  const joint=station(435.68),turn=station(430.79);
  const end=joint+3.12;
  curved.face(joint-2.52,joint,.015,1.033,.537,cap);
  curved.face(joint-2.52,joint,1.033,4.28,.534,endBrick);
  curved.lights(station(433.68),joint-2.52,.59,4.28,1.85,.243,.52,glass);
  curved.face(station(433.68),joint-2.52,.014,.59,.479,cap);
  curved.lights(joint,end,.044,2.432,1.55,.236,.622,'paint:#704b31');
  const glyph=(x:number,y:number)=>{
    const t=end-x;
    return curved.position(curved.lengths.findIndex(v=>v>t)-1,t,y,.781);
  };
  curved.face(joint+.08,end-.08,.128,.245,.272,sash);
  for(const x of [joint+1.351,joint+1.692]){
    curved.face(x,x+.051,.891,1.511,.341,slab);
    curved.jamb(x,.891,1.511,.238,.341,sash,-1);
    curved.jamb(x+.051,.891,1.511,.238,.341,sash,1);
  }
  for(const [i,ch] of [...'WILSON HALL'].entries())for(const path of strokes[ch]??[]){
    const pts=path.split(' ').map(p=>[.41+i*.212+Number(p[0])*.034,2.604+Number(p[1])*.035]);
    for(let j=1;j<pts.length;j++){
      const [a,b]=pts[j-1],[c,d]=pts[j],len=Math.hypot(c-a,d-b);
      const nx=(b-d)*.013/len,ny=(c-a)*.013/len;
      k.quad(glyph(a+nx,b+ny),glyph(c+nx,d+ny),glyph(c-nx,d-ny),glyph(a-nx,b-ny),dark,new Vector3(1,0,0));
    }
  }
  curved.band(joint,end,2.44,2.94,.763,slab);
  curved.lights(joint,end,2.948,4.28,1.55,.233,.55,glass);
  curved.face(end,turn,.018,2.70,.578,cap);
  for(const y of [.87,1.74])curved.face(end,turn,y,y+.025,.594,soffit);
  const count=Math.round((turn-end)/1.63);
  for(let i=1;i<count;i++){
    const x=end+i*(turn-end)/count;
    curved.face(x,x+.018,.02,2.70,.585,soffit);
  }
  curved.band(end,turn,2.70,2.86,.667,cap);
  arcade(curved,end,turn,4.28,3.4,true,2.868);
  arcade(curved,station(430.79),station(433.66),4.28,3.45,true);
  const bend=station(461.28),start=station(433.66);
  // Norsworthy and Admissions show round lower posts, heavy lip and flat fins above.
  const tangent=station(484.36);
  arcade(curved,start,bend,2.58,3.78,true);
  arcade(curved,bend,tangent,2.58,3.63,true);
  curved.face(start,tangent,2.58,3.19,1.071,concrete);
  curved.shelf(start,tangent,2.58,.19,1.071,soffit,false);
  curved.shelf(start,tangent,3.19,.345,1.071,cap,true);
  arcade(curved,start,tangent,5.64,2.91,false,3.19);
  for(const [t,s] of [[start,-1],[tangent,1]]){
    if(t===start)curved.jamb(t,2.58,3.19,.03,1.071,concrete,s);
    curved.jamb(t,.012,5.64,.012,.182,concrete,s);
  }
  // The upper edge continues through the bend. Do not infer the hidden ground line.
  // Summer residence photo, left edge. Dark kick panels above a pale deck.
  const last=station(488.76);
  curved.face(tangent,last,2.58,3.19,1.069,concrete);
  curved.shelf(tangent,last,2.58,.12,1.069,soffit,false);
  curved.shelf(tangent,last,3.19,.263,1.069,cap,true);
  curved.face(tangent,last,3.19,3.69,.271,sash);
  arcade(curved,tangent,last,5.64,2.82,false,3.69);
  curved.jamb(last,2.58,3.19,.08,1.069,slab,1);
  curved.jamb(last,3.19,5.64,.01,.26,slab,1);
  curved.band(last,curved.length,5.44,5.64,.594,cap);
  const east=new RibbonWall(k,toe,1);
  residence(east,0,east.length,5.64,17.84,4,true);
  arcade(east,.04,8.36,5.64,3.70,false);
  east.band(8.36,east.length,5.44,5.64,.597,cap);
}
