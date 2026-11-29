import type { Frame, Kit } from '../kit/kit';

const concrete = 'concrete:#e6ddd0';
const panel = 'concrete:#c8c0b2';
const frame = 'paint:#444c4d';
const shadow = 'paint:#514f48';
const glass = 'glass:#607479';

function surface(k: Kit, f: Frame, t: number, y: number, w: number, h: number, depth: number, mat: string) {
  k.quad(k.at(f,t,y,depth),k.at(f,t+w,y,depth),k.at(f,t+w,y+h,depth),k.at(f,t,y+h,depth),mat,f.n);
}

// Figures 15, 18 and 19 show long formed ribs with staggered breaks and different projections.
export function drawTowerPanelRibs(k: Kit, f: Frame, t: number, y: number, width: number, height: number) {
  const count=Math.max(1,Math.round(width/.27));
  const pitch=width/count;
  for (let i=0;i<count;i++) {
    const u=t+(i+.19)*pitch;
    const depth=[.15,.225,.19,.26][i%4];
    const split=[.28,.60,.43,.74,.51][i%5]*height;
    const lower=.09*height;
    const upper=.91*height;
    k.boxF(f,u,y+lower,pitch*.43,split-lower,.018,depth,panel);
    k.boxF(f,u+(i%3===0 ? pitch*.16 : 0),y+split+.09*height,
      pitch*.43,upper-split-.09*height,.018,depth-.043,concrete);
  }
}

export function buildNorthTowerPanels(k: Kit, f: Frame, bays: number) {
  const sill=4.6, pitch=4.6, cell=f.len/bays;
  surface(k,f,0,sill,f.len,35.97-sill,0,panel);
  for (let i=0;i<bays;i++) {
    const t=i*cell;
    const inset=cell*.17;
    const opening=cell-2*inset;
    for (let row=0;row<5;row++) {
      const bottom=sill+row*pitch;
      const y=bottom+.54;
      const height=1.94;
      surface(k,f,t+inset,y,opening,height,.045,frame);
      for (let pane=0;pane<2;pane++) {
        surface(k,f,t+inset+opening*pane/2+.063,y+.075,opening/2-.126,height-.15,.063,glass);
      }
      k.boxF(f,t+inset-.04,y-.10,opening+.08,.10,.015,.22,concrete);
      drawTowerPanelRibs(k,f,t+.025,bottom,inset-.07,pitch);
      drawTowerPanelRibs(k,f,t+cell-inset+.045,bottom,inset-.07,pitch);
      drawTowerPanelRibs(k,f,t+inset,bottom+2.59,opening,1.97);
    }
  }
  // Upper gallery. Deep shadow is backed by the retained City solid.
  surface(k,f,0,27.6,f.len,2.30,.035,shadow);
  const slots=Math.max(2,Math.round(f.len/8));
  for(let i=0;i<=slots;i++){
    k.boxF(f,i*(f.len-.43)/slots,27.6,.43,2.30,.04,.56,concrete);
  }
  k.boxF(f,0,27.38,f.len,.22,.015,.57,concrete);
  k.boxF(f,0,29.90,f.len,.44,.015,.57,concrete);
  drawTowerPanelRibs(k,f,.04,30.55,f.len-.08,4.92);
}
