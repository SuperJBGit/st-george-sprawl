import type { Frame, Kit, V2 } from '../kit/kit';
import { facadeInscription } from '../kit/facadeInscription';

// View 11: east and north sides of the same reading-room corner. Coordinates
// use each existing City wall frame, starting .45 m outside the baked shell.
const stone = 'concrete:#e8e0d0', jamb = 'concrete:#c9c0a9';
const metal = 'paint:#34332e', glass = 'clearGlass:#bac5be';
const sill = 3.54, head = 5.25, faceDepth = .38;
const roomColours = ['paint:#8f764e','paint:#c1a177','paint:#c8ab72'];

export function buildTemertyWindows(k: Kit, f: Frame, signFace: boolean) {
  function surface(t: number, y: number, w: number, h: number, d: number, mat: string) {
    k.quad(k.at(f,t,y,d), k.at(f,t+w,y,d), k.at(f,t+w,y+h,d), k.at(f,t,y+h,d), mat, f.n);
  }
  // On the sign face the middle pier is visibly wider than a mullion. The
  // windows in the return continue past the end of the sculpted balcony.
  const bays = signFace ? [[2.65,7.22],[8.25,12.54]] :
    [[.24,3.84],[4.38,7.93],[8.49,12.09],[12.66,16.17],[16.75,f.len-.46]];
  const outlines: V2[][] = bays.map(([a,b]) => k.outline(a,sill,b-a,head-sill));
  const points = (loop: V2[]) => loop.map(([t,y]) => k.at(f,t,y,faceDepth));
  k.face(points(k.outline(0,3.34,f.len,7.45-3.34)),stone,f.n,outlines.map(points));
  for (const [bay,[left,right]] of bays.entries()) {
    const w=right-left, h=head-sill, back=-.115, glazing=.065;
    const loop=outlines[bay];
    for (let i=0;i<loop.length;i++) {
      const a=loop[i], b=loop[(i+1)%loop.length];
      k.quad(k.at(f,...a,faceDepth),k.at(f,...b,faceDepth),k.at(f,...b,back),k.at(f,...a,back),jamb);
    }
    surface(left,sill,w,h,back,roomColours[Math.min(bay,2)]);
    // Warm reflected ceiling above a darker occupied band, with a narrow
    // line of interior light visible in the east bay of the published photo.
    surface(left,sill,w,.28,back+.010,'paint:#60605a');
    surface(left,head-.40,w,.40,back+.013,'paint:#776a55');
    if ((signFace && bay===1) || (!signFace && bay<3)) {
      surface(left+.05,head-.61,w-.10,.072,back+.020,'litSurface:#ffd889');
      surface(left+.05,head-.39,w-.10,.038,back+.021,'litSurface:#ffedbf');
    }
    if (signFace) {
      const curtainWidth = bay===0 ? .42 : .48;
      surface(left+.08,sill+.02,curtainWidth,h-.04,-.069,'paint:#b6bdb4');
      for (let t=.12;t<curtainWidth;t+=.075) {
        surface(left+t,sill+.04,.020,h-.08,-.06,'paint:#8e9c98');
      }
    }
    surface(left+.02,sill+.02,w-.04,h-.04,glazing,glass);
    const panes = signFace ? 3 : 2;
    for (let i=1;i<panes;i++) {
      const t=left+i*w/panes-.034;
      k.boxF(f,t,sill+.036,.068,h-.072,glazing+.012,.16,metal);
    }
    surface(left,sill,w,.036,.17,metal);
    surface(left,head-.036,w,.036,.17,metal);
  }
  if (signFace) {
    facadeInscription(k,f,'TEMERTY FACULTY OF MEDICINE',9.19,5.51,.365,.415,'paint:#272825',.253,.047);
  }
}
