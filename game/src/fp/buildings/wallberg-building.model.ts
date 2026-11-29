import { facadeInscription } from '../kit/facadeInscription';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { buildWallbergCollege, wallbergCollegeFacades, wallbergCollegeViews } from './wallberg-building-college';
import { closeReveal, closedTrim } from './wallberg-building-facade';

// The 184 doorway identifies the eastern College Street pavilion. See the
// building log for the photograph, control points and estimated depths.
const west: V2 = [819.36, 1424.99], east: V2 = [837.54, 1424.99];
const width = east[0] - west[0], middle = width / 2;
const opening = 3.65, pitch = 4.78, landing = 1.45, head = 14.31;
const brick = 'brick:#795951,#988477', limestone = 'ashlar:#d6c9ac';
const dressed = 'paint:#b8ac93', sill = 'paint:#898070', metal = 'paint:#d2caba';
const bronze = 'metal:#584f43', glass = 'glass:#24282a', entryGlass = 'glass:#171a19';

function rect(x: number, y: number, w: number, h: number): V2[] {
  return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
}
function face(k: Kit, f: Frame, points: V2[], depth: number, mat: string) {
  k.face(points.map(([t,y]) => k.at(f,t,y,depth)),mat,f.n);
}

function windowPair(k: Kit,f: Frame,c: number,bottom: number,top: number) {
  const w=opening-1.15, x=c-w/2;
  face(k,f,rect(x,bottom,w,top-bottom),-.29,glass);
  for(let i=0;i<=4;i++) {
    const bar=i===2?.17:.048;
    k.boxF(f,x+i*w/4-bar/2,bottom,bar,top-bottom,-.281,-.235,metal);
  }
  for(const frac of [0,.18,.52,.76,1]) {
    k.boxF(f,x,bottom+(top-bottom)*frac-.023,w,.046,-.225,-.195,metal);
  }
  k.boxF(f,x-.045,bottom-.08,w+.09,.075,-.273,-.113,sill);
}

function balustrade(k: Kit,f: Frame,c: number) {
  const w=opening+.05,x=c-w/2;
  k.boxF(f,x,1.6,w,.26,-.04,.30,limestone);
  k.boxF(f,x,2.94,w,.12,-.05,.31,dressed);
  for(let j=0;j<8;j++) {
    const t=x+(j+.5)*w/8;
    const profile:V2[]=[[-.15,1.86],[-.16,2.03],[-.10,2.23],[-.07,2.40],[-.10,2.79],[-.14,2.94],
      [.14,2.94],[.10,2.79],[.07,2.40],[.10,2.23],[.16,2.03],[.15,1.86]].map(([a,b])=>[t+a,b]);
    face(k,f,profile,.25,limestone);
    for(let i=0;i<profile.length;i++) {
      const a=profile[i],b=profile[(i+1)%profile.length];
      k.quad(k.at(f,...a,.25),k.at(f,...b,.25),k.at(f,...b,-.015),k.at(f,...a,-.015),dressed);
    }
  }
}

const model: BuildingModel={
  name:'Wallberg Building',overlay:true,
  facades:[{label:'College Street · 184 entrance pavilion',a:west,b:east,photos:1}, ...wallbergCollegeFacades],
  views:[{label:'SimonP · 184 College Street entrance',cam:[811.38,1.364,1439.94],look:[818.597,4.147,1433.018],
    fov:35.717,imageSize:[960,1280],ref:'map-pipeline/reference/photos/wallberg-building/simonp-184.jpg'}, ...wallbergCollegeViews],
  build(k) {
    const f=k.edge(west[0],west[1]+.48,east[0],east[1]+.48,[0,1]);
    const centres=[middle-pitch,middle,middle+pitch];
    const pts=(poly:V2[],d:number)=>poly.map(([x,y])=>k.at(f,x,y,d));
    const apertures=centres.map(c=>rect(c-opening/2,landing,opening,head-landing));
    k.face(pts(rect(0,.02,width,15.18),0),brick,f.n,apertures.map(a=>pts(a,0)));
    closedTrim(k,f,-.08,15.198,width+.16,.132,-.52,.16,sill);
    for(const t of [0,width])
      k.quad(k.at(f,t,.02),k.at(f,t,.02,-.51),k.at(f,t,15.20,-.51),k.at(f,t,15.20),brick);

    for(const [j,c] of centres.entries()) {
      const x=c-opening/2, back=-.32;
      const outer=apertures[j], inner=rect(x+.22,landing,opening-.44,head-landing-.26);
      closeReveal(k,f,outer,inner,0,back,limestone,dressed,'landing');
      const flatWidth=opening-.44;
      face(k,f,inner,back,dressed);
      k.boxF(f,x-.08,head+.015,opening+.16,.11,-.03,.17,sill);
      windowPair(k,f,c,10.65,13.63);
      windowPair(k,f,c,7.42,9.88);
      if(j!==1) {
        windowPair(k,f,c,3.10,5.90);
        balustrade(k,f,c);
        continue;
      }
      const l=c-flatWidth/2;
      face(k,f,rect(l,landing,flatWidth,5.99-landing),-.283,entryGlass);
      for(const t of [l,c,l+flatWidth])
        k.boxF(f,t-.042,landing,.084,5.99-landing,-.272,-.17,bronze);
      k.boxF(f,l,4.21,flatWidth,.25,-.269,-.16,bronze);
      closedTrim(k,f,l,5.91,flatWidth,.11,-.319,-.17,bronze);
      for(const sign of [-1,1]) {
        k.boxF(f,c+sign*.21-.024,2.03,.048,.67,-.278,-.118,bronze);
        k.boxF(f,c+sign*flatWidth/4-flatWidth*.22,1.46,flatWidth*.44,.19,-.28,-.255,bronze);
      }
      for(const offset of [-.75,.75]) {
        const t=c+offset;
        const diamond:V2[]=[[t,5.86],[t+.49,5.45],[t+.49,4.96],[t,4.49],[t-.49,4.96],[t-.49,5.45]];
        for(let i=0;i<diamond.length;i++){
          const a=diamond[i],b=diamond[(i+1)%diamond.length];
          k.quad(k.at(f,...a,-.16),k.at(f,...b,-.16),k.at(f,b[0]+.032,b[1],-.16),k.at(f,a[0]+.032,a[1],-.16),metal,f.n);
        }
      }
      for(const [i,line] of ['WALLBERG','MEMORIAL','BUILDING'].entries())
        facadeInscription(k,f,line,middle,7.00-i*.34,.265,-.307,sill);
      facadeInscription(k,f,'184',middle,4.24,.17,-.14,limestone);
    }
    k.boxF(f,.12,.035,width-.24,landing-.035,-.40,1.15,limestone);
    const stairWidth=5.3;
    for(let step=1;step<=8;step++) {
      const y=landing-step*landing/9, d=1.15+(step-1)*.33;
      k.boxF(f,middle-stairWidth/2,.035,stairWidth,y-.035,d,d+.33,limestone);
    }
    buildWallbergCollege(k);
  },
};
export default model;
