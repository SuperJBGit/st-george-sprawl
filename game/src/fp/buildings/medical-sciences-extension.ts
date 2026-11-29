import type { Frame, Kit } from '../kit/kit';
import { laboratoryPane } from '../kit/laboratoryGlass';

const concrete = 'concrete:#e6ddd0';
const precast = 'concrete:#c8c0b2';
const seam = 'paint:#908c83';
const metal = 'paint:#444c4d';
const glass = 'glass:#607479';

function face(k: Kit, f: Frame, t: number, y: number, w: number, h: number, d: number, material: string) {
  k.quad(k.at(f,t,y,d), k.at(f,t+w,y,d), k.at(f,t+w,y+h,d), k.at(f,t,y+h,d), material, f.n);
}

function ribs(k: Kit, f: Frame, t: number, y: number, width: number, height: number, depth: number) {
  const count = Math.max(1, Math.round(width/.31));
  const pitch = width/count;
  for (let i=0;i<count;i++) {
    const u=t+i*pitch+.04;
    const foot=[.10,.26,.14,.37,.18][i%5];
    const head=[.91,.80,.94,.87,.74][i%5];
    k.boxF(f,u,y+height*foot,pitch*.38,height*(head-foot),depth,depth+.065+(i%3)*.026,concrete);
    if (i%3===0) {
      k.boxF(f,u+pitch*.45,y+height*.18,pitch*.24,height*.18,depth,depth+.055,precast);
    }
  }
}

export function buildMedicalSciencesExtension(k: Kit) {
  // Figure 12. The same major concrete piers divide all three laboratory ribbons.
  const lab = k.edge(961.10,1231.12,905.17,1231.52,[0,-1]);
  lab.o.addScaledVector(lab.n,.45);
  const first = 11.8;
  const piers = [first,15.10,24.85,33.97,43.30,51.15,lab.len];
  const width=lab.len-first;
  for (const [bottom,top] of [[4.53,7.28],[8.91,11.66],[13.29,15.07]]) {
    const height=top-bottom;
    k.boxF(lab,first,bottom,width,height,0,.64,'castPanel:#d3d0c8');
    // A darker cast underside and a small drip groove read in the raking approach.
    const underside=k.outline(first,.16,width,.44);
    k.face(underside.map(([t,d])=>k.at(lab,t,bottom-.005,d)), 'paint:#77756d', lab.n.clone().set(0,-1,0));
    k.boxF(lab,first,bottom-.028,width,.028,.48,.52,'paint:#666760');
    for (let t=first+.32;t<lab.len-.05;t+=.59) {
      face(k,lab,t,bottom+.12,.017,height-.24,.644,'paint:#9c988e');
    }
  }
  for (const y of [7.28,11.66]) {
    k.boxF(lab,first,y,width,.073,.015,.31,concrete);
    for (const t of piers.slice(1,-1)) {
      k.boxF(lab,t-.25,y+.073,.50,1.557,.016,.41,concrete);
    }
    for (let i=0;i<piers.length-1;i++) {
      const left = piers[i]+.25;
      const w = piers[i+1]-piers[i]-.50;
      const count = Math.max(1,Math.round(w/2.6));
      face(k,lab,left,y+.073,w,1.557,.024,metal);
      for (let pane=0;pane<count;pane++) {
        const pitch=w/count;
        laboratoryPane(k,lab,left+pane*pitch+.034,y+.122,pitch-.068,1.386,.048,false);
      }
    }
  }

  // Figure 11. Two stacked rows of projecting vertical fins before the blank corner.
  const terrace = k.edge(986.32,1234.68,1013.70,1234.63,[0,1]);
  terrace.o.addScaledVector(terrace.n,.45);
  for (let i=0;i<16;i++) {
    const t=4.15+i*1.44;
    for (const y of [1.2,5.3]) {
      face(k,terrace,t,y,.48,2.70,.079,metal);
      face(k,terrace,t+.035,y+.056,.41,2.588,.096,'paint:#38454a');
      k.boxF(terrace,t-.14,y-.06,.14,2.82,.055,.39,concrete);
    }
  }

  // Figure 10. The taller west panels have closely spaced vertical mould seams.
  for (const f of [
    k.edge(981.63,1208.26,981.76,1222.42,[-1,0]),
    k.edge(984.26,1222.40,984.32,1228.74,[-1,0]),
    k.edge(986.32,1228.72,986.32,1234.68,[-1,0]),
  ]) {
    f.o.addScaledVector(f.n,.45);
    const count=Math.round(f.len/.86);
    for (let i=1;i<count;i++) {
      face(k,f,i*f.len/count-.008,1.83,.016,10.13,.054,seam);
    }
  }

  // December oblique. Pick the north-facing bays from the near corner only.
  const east=k.edge(1073.4,1299.74,1073.31,1286.62,[1,0]);
  const near=k.edge(1073.31,1286.62,1052.20,1286.8293,[0,-1]);
  for (const f of [east,near]) f.o.addScaledVector(f.n,.45);
  for (const [f,length] of [[east,east.len],[near,10.24]] as const) {
    k.boxF(f,0,1.18,length,2.02,.17,.29,precast);
    const cells=Math.round(length/.52);
    const step=length/cells;
    for (let i=0;i<cells;i++) {
      const t=i*step+.05;
      const split=i%3===1 ? 2.03 : 2.34;
      k.boxF(f,t,1.29,.11,split-1.29,.29,.385,concrete);
      k.boxF(f,t+.18,split+.12,.10,3.05-split-.12,.29,.385,concrete);
      k.boxF(f,t+.11,split-.10,.22,.10,.29,.385,concrete);
      k.boxF(f,t+.06,2.94,.12,.11,.29,.385,concrete);
    }
    for (let t=.59;t<length-.02;t+=1.19) face(k,f,t,.31,.019,.85,.025,seam);
  }
  const a=k.at(east,east.len,1.18,.29), b=k.at(near,0,1.18,.29);
  const normal=east.n.clone().add(near.n);
  k.quad(a,b,b.clone().setY(3.20),a.clone().setY(3.20),precast,normal);
  k.quad(a,k.at(east,east.len,1.18,.17),k.at(near,0,1.18,.17),b,precast,near.n.clone().set(0,-1,0));

  const bays=6, pitch=2.57, start=0;
  face(k,near,start,7.45,bays*pitch,7.98,.035,precast);
  const upperCorner=k.at(east,east.len,7.45,.035);
  const upperReturn=k.at(near,0,7.45,.035);
  k.quad(upperCorner,upperReturn,upperReturn.clone().setY(15.43),upperCorner.clone().setY(15.43),precast,normal);
  for (const bottom of [7.45,11.44]) {
    for (let i=0;i<bays;i++) {
      const t=start+i*pitch;
      const aperture=t+.23, sill=bottom+.15, height=1.78;
      face(k,near,aperture,sill,.69,height,.060,metal);
      face(k,near,aperture+.047,sill+.058,.596,height-.116,.073,glass);
      k.boxF(near,aperture-.075,sill-.10,.84,.10,.044,.22,concrete);
      k.boxF(near,aperture,sill+height,.69,.073,.045,.15,concrete);
      ribs(k,near,t+1.03,bottom+.08,pitch-1.03,3.82,.041);
      ribs(k,near,t+.20,sill+height+.12,.76,1.70,.041);
    }
  }
}
