import { laboratoryPane } from '../kit/laboratoryGlass';
import { drawFacadeBays, type FacadeRun } from '../kit/facadeBays';
import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const BRONZE = 'paint:#746456', MULLION = 'paint:#747674', SCREEN = 'paint:#7e7062';
const GLASS = 'glass:#688695', LOBBY = 'glass:#455553', SOFFIT = 'concrete:#b5af9e';
const BRICK = 'brick:#9e8b68,#a49478', BANDS = 'concrete:#a59c88', GREEN = 'paint:#3c6260';
const AUGUST = 'https://urbantoronto.ca/forum/attachments/';
const PHOTO_DIR = '../map-pipeline/reference/photos/lash-miller-chemical-laboratories/';
const LEVELS = [4.82, 10.48, 15.85, 21.04];

interface Frontage {
  label: string;
  a: V2;
  b: V2;
  out: V2;
  photos: number;
  inserts: number[][];
}

const ADDITION: Frontage[] = [
  {
    label: 'Expansion, Willcocks curtain wall', a: [683.44, 1052.69], b: [641.96, 1053], out: [0, -1], photos: 3,
    inserts: [[0.13, 0.25, 0.39, 0.50, 0.63, 0.77, 0.90], [0.14, 0.25, 0.35, 0.46, 0.59, 0.68, 0.79, 0.90],
      [0.12, 0.25, 0.40, 0.53, 0.60, 0.70, 0.84, 0.94]],
  },
  {
    label: 'Expansion, St. George curtain wall', a: [683.73, 1083.40], b: [683.44, 1052.69], out: [1, 0], photos: 2,
    inserts: [[0.18, 0.34, 0.49, 0.70, 0.85], [0.19, 0.39, 0.52, 0.68, 0.85], [0.17, 0.35, 0.53, 0.68, 0.85]],
  },
  {
    label: 'Expansion, Willcocks west corner return', a: [641.96, 1053], b: [642.14, 1071.85], out: [-1, 0], photos: 1,
    inserts: [[0.32, 0.57, 0.77], [0.24, 0.56, 0.77], [0.18, 0.48, 0.74]],
  },
  {
    label: 'Expansion, St. George south return', a: [673.31, 1083.48], b: [683.73, 1083.40], out: [0, 1], photos: 1,
    inserts: [[0.22, 0.62], [0.27, 0.61], [0.26, 0.60]],
  },
];
const ORIGINAL = { label: 'Original laboratory, Willcocks upper bays',
  a: [574.58, 1072.35] as V2, b: [642.14, 1071.85] as V2, photos: 2 };

function curtainWall(k: Kit, run: Frontage) {
  const datum = k.edge(...run.a, ...run.b, run.out);
  const corner = (point: V2): V2 => {
    const neighbor = ADDITION.find(other => other !== run &&
      [other.a, other.b].some(([x, z]) => x === point[0] && z === point[1]));
    const miter = datum.n.clone();
    if (neighbor) {
      const normal = k.edge(...neighbor.a, ...neighbor.b, neighbor.out).n;
      miter.add(normal).multiplyScalar(1 / (1 + datum.n.dot(normal)));
    }
    return [point[0] + 0.63 * miter.x, point[1] + 0.63 * miter.z];
  };
  const f = k.edge(...corner(run.a), ...corner(run.b), run.out);
  // A narrow ground setback leaves a visible soffit ahead of the ground glass.
  // The doors themselves remain on the City shell where site hoarding covers them.
  k.boxF(f, 0, 0.05, f.len, LEVELS[0] - 0.13, -0.37, -0.30, LOBBY);
  k.boxF(f, 0, 0, f.len, 0.20, -0.37, -0.23, SOFFIT);
  const columns = Math.max(2, Math.round(f.len / 5.3));
  for (let i = 0; i <= columns; i++) {
    const t = Math.min(f.len - 0.28, Math.max(0, i * f.len / columns - 0.14));
    k.boxF(f, t, 0.2, 0.28, LEVELS[0] - 0.32, -0.28, -0.05, SOFFIT);
  }
  k.boxF(f, 0, LEVELS[0] - 0.105, f.len, 0.10, -0.40, 0.21, SOFFIT);
  for (const level of LEVELS) k.boxF(f, 0, level, f.len, 0.105, -0.16, 0.16, BRONZE);
  for (let row = 0; row < 3; row++) {
    const sill = LEVELS[row] + 0.11, height = LEVELS[row + 1] - sill - 0.009;
    const opaque = Math.min(0.94, f.len * 0.047);
    const boundaries = run.inserts[row].map(fraction => fraction * f.len);
    let from = 0;
    for (const center of [...boundaries, f.len + opaque / 2]) {
      const to = center - opaque / 2;
      const width = to - from - 0.02;
      const cells = Math.max(1, Math.round(width / 1.55));
      k.window(f, from + 0.01, sill, width, height, {
        glass: row === 0 ? 'glass:#587279' : GLASS, frame: MULLION, panes: [cells, 1],
      });
      if (center < f.len) k.boxF(f, to, sill, opaque, height, 0.012, 0.11, SCREEN);
      from = center + opaque / 2;
    }
    for (const end of [0.015, f.len - 0.085]) k.boxF(f, end, sill, 0.07, height, 0.085, 0.15, BRONZE);
  }
  // Cover the City shell's generic attic windows with an opaque mechanical finish.
  // The baked roof envelope is retained, including where site photos show a setback.
  const screenStart = LEVELS[3] + 0.14;
  k.boxF(datum, 0, screenStart, datum.len, 27.84 - screenStart, 0.16, 0.34, SCREEN);
  for (let y = screenStart + 1.03; y < 27.57; y += 1.24) {
    k.boxF(datum, 0.07, y, datum.len - 0.14, 0.033, 0.345, 0.39, BRONZE);
  }
  if (run.out[0] > 0 || run.out[1] > 0) {
    for (let y = screenStart + 0.27; y < 27.48; y += 0.26) {
      k.boxF(datum, datum.len * 0.15, y, datum.len * 0.70, 0.068, 0.35, 0.42, BRONZE);
    }
  }
}

/** Retained upper masonry on Willcocks. The original photographed podium was altered. */
function originalWall(k: Kit) {
  const base = k.edge(...ORIGINAL.a, ...ORIGINAL.b, [0, -1]);
  const f = { ...base, o: base.o.clone().addScaledVector(base.n, 0.46) };
  const a: V2 = [f.o.x, f.o.z], end = k.at(f, f.len, 0), b: V2 = [end.x, end.z];
  const bays = 16, pitch = f.len / bays;
  const sills = [5.79, 10.18, 14.57, 18.96, 23.35];
  k.boxF(f, 0, 5.35, f.len, 22.41, -0.08, 0, BRICK);
  for (let i = 0; i <= bays; i++) {
    const t = Math.max(0, pitch * i - 0.09), to = Math.min(f.len, pitch * i + 0.09);
    k.boxF(f, t, 5.37, to - t, 22.38, 0.013, 0.14, BANDS);
  }
  for (const sill of sills) k.boxF(f, 0, sill - 0.22, f.len, 0.17, 0.012, 0.095, BANDS);
  drawFacadeBays(k, [{ label: ORIGINAL.label, a, b, out: [0, -1], bays, sills } satisfies FacadeRun],
    (wall, center, sill) => {
      k.boxF(wall, center - 0.79, sill, 1.58, 0.98, 0.026, 0.078, GREEN);
      k.window(wall, center - 0.79, sill + 1.015, 1.58, 1.93,
        { glass: 'glass:#626d66', frame: 'paint:#b9c1ba', panes: [1, 2] });
      k.boxF(wall, center - 0.82, sill - 0.058, 1.64, 0.055, 0.03, 0.127, BANDS);
    });
  k.boxF(f, 0, 27.7, f.len, 0.12, -0.10, 0.22, BANDS);
}

// Older courtyard wings. Dimensions follow the common City south edge and the
// west outline of part 1896. The two registrations overlap across the upper rows.
const CROSS = { label: 'Original laboratory, courtyard south window grid',
  a: [605.48,1090.400] as V2, b: [644.8,1090.103] as V2, photos: 2 };
const DAVENPORT = { label: 'Davenport, west courtyard glass and ribbon',
  a: [645.25,1108.84] as V2, b: [645.59,1145.45] as V2, photos: 2 };
const PALE = 'paint:#c5c4ba', COURT_BRICK = 'brick:#bd9c70,#bcaa89';

function crossWing(k: Kit) {
  const f=k.edge(...CROSS.a,...CROSS.b,[0,1]);
  const pitch=3.38, width=1.73;
  // The Physics wing screens progressively more of the western end on lower
  // floors. Stop the courses at the visible bays instead of filling that wall.
  const starts=[3*pitch,2*pitch,2*pitch,pitch,0];
  const last=4*pitch;
  k.boxF(f,last,.035,f.len-last,4.685,.39,.50,COURT_BRICK);
  // The repeated louvre at x622.72 fixes the horizontal scale in Marc-Ali's
  // nearly frontal view. The pale enclosure aligns below it; the red door
  // is three modules east. The left foreground pavilion belongs to the court.
  k.boxF(f,last,3.97,f.len-last,.54,.51,.56,GREEN);
  const enclosure = 622.72 - CROSS.a[0];
  k.boxF(f,enclosure-.99,.08,1.98,3.32,.54,.95,'paint:#e1ded4');
  k.boxF(f,enclosure-1.48,3.41,2.50,.22,.51,1.26,PALE);
  const door = enclosure + 3*pitch;
  k.window(f,door-.66,.13,1.32,2.52,{z:.54,glass:LOBBY,
    surround:'paint:#915049',sw:.11,proj:.16});
  k.boxF(f,door-.78,2.82,1.56,1.01,.54,.59,GREEN);
  for (let i=0;i<3;i++) {
    const t=door+3.45+i*pitch;
    k.window(f,t,1.62,pitch-.37,2.18,{z:.54,glass:'glass:#899b9c',frame:PALE,panes:[2,1]});
  }
  for(let row=0;row<5;row++){
    const sill=5.12+row*4.43;
    const start=starts[row], bottom=row===0?4.72:sill-.40;
    k.boxF(f,start,bottom,f.len-start,(row===4?27.46:sill+4.03)-bottom,.39,.50,COURT_BRICK);
    k.boxF(f,start,sill-.32,f.len-start,.28,.51,.67,BANDS);
    for(let i=0;i<12;i++){
      const centre=.34+i*pitch;
      const l=Math.max(start+.01,centre-width/2),r=Math.min(f.len-.01,centre+width/2);
      if(r-l<.14) continue;
      k.boxF(f,l-.008,sill,r-l+.016,3.80,.52,.59,PALE);
      if(i===5){
        k.boxF(f,l+.045,sill+.05,r-l-.09,3.67,.60,.64,'paint:#948e86');
        for(let j=0;j<20;j++) k.boxF(f,l+.055,sill+.095+j*.18,r-l-.11,.055,.65,.69,PALE);
      }else{
        k.boxF(f,l+.04,sill+.04,r-l-.08,1.26,.60,.635,'paint:#678b79');
        k.boxF(f,l+.04,sill+1.37,r-l-.08,2.38,.60,.635,
          (i+row)%4===0?'paint:#c5bda5':'glass:#889797');
      }
      const joint=centre+pitch/2;
      if(joint<f.len-.12) k.boxF(f,joint-.09,sill-.015,.18,4.06,.52,.66,BANDS);
    }
  }
  k.boxF(f,0,27.46,f.len,.24,.38,.79,PALE);
  // Gerry and Manek expose the enclosed service strip over the eastern grid.
  // Its skin and coping follow the retained City envelope. Roof plant is unresolved.
  k.boxF(f,last,27.70,f.len-last,3.72,.35,.51,COURT_BRICK);
  for(let t=last+1.7;t<f.len-.9;t+=3.45)
    k.window(f,t,29.55,.91,.65,{z:.49,glass:'paint:#646864',frame:PALE,panes:[1,1]});
  k.boxF(f,last,31.42,f.len-last,.18,.30,.83,PALE);
}

function davenport(k:Kit) {
  const f=k.edge(...DAVENPORT.a,...DAVENPORT.b,[-1,0]);
  const span=f.len, grid=span/23;
  k.boxF(f,0,.04,span,9.60,.22,.39,COURT_BRICK);
  for(const [y,h] of [[2.72,1.05],[8.20,1.30]]){
    laboratoryPane(k,f,0,y,span,h,.43,true);
    for(let j=0;j<47;j++) k.boxF(f,j*span/47,y,.047,h,.45,.50,PALE);
    for(const yy of [y-.065,y+h]) k.boxF(f,0,yy,span,.06,.42,.54,PALE);
  }
  for(let i=1;i<8;i++) k.boxF(f,i*span/8,3.80,.07,4.36,.40,.45,MULLION);
  // The installed curtain hangs forward of the clerestory; the visible base
  // and underside run to the brown projecting bay at the north turn.
  k.boxF(f,0,9.67,span,.17,.28,.87,BRONZE);
  const top=23.43;
  laboratoryPane(k,f,0,9.84,span,top-9.84,.78,false);
  for(let i=0;i<=23;i++){
    k.boxF(f,Math.min(i*grid,span-.083),9.84,.083,top-9.84,.79,.92,PALE);
  }
  for(const y of [10.86,13.08,15.16,17.44,19.52,21.67,top]) k.boxF(f,0,y,span,.072,.80,.88,PALE);

  // Partial City arc; the underside and two narrow slit bands are visible.
  // The radial offset and band elevations are approximate in both photographs.
  const turn:V2[]=[[642.61,1098.81],[642.99,1102.48],[644.04,1105.81],[644.74,1107.56],DAVENPORT.a];
  const outer=turn.map(([x,z]):V2=>[x-.94,z]);
  for(let i=1;i<outer.length;i++){
    const g=k.edge(...outer[i-1],...outer[i],[-1,0]);
    const bronze='paint:#685047';
    k.boxF(g,.002,.05,g.len-.004,7.085,-.55,-.39,COURT_BRICK);
    for(const [y,h] of [[7.14,1.55],[9.85,4.37],[15.53,7.91]]){
      k.boxF(g,0,y,g.len,h,-.14,0,bronze);
      const strips=Math.ceil(g.len/.27);
      for(let j=0;j<strips;j++) k.boxF(g,(j+.36)*g.len/strips,y,.035,h,.01,.047,BRONZE);
    }
    for(const [y,h] of [[8.69,1.16],[14.22,1.31]]) laboratoryPane(k,g,0,y,g.len,h,-.08,true);
    const down=g.n.clone().set(0,-1,0);
    k.quad(k.at(g,0,7.14,-.15),k.at(g,g.len,7.14,-.15),
      k.at(g,g.len,7.14,-1.12),k.at(g,0,7.14,-1.12),bronze,down);
  }
}

// City 1896, east perimeter clockwise through the entrance and garden blade.
// Each strip is mitred at the actual turn; the short returns stay separate.
const SOUTH_RING: V2[] = [[681.47,1095.88],[682.01,1152.91],[678.50,1152.94],
  [678.49,1151.78],[672.95,1151.82],[673.02,1159.22],[668.49,1159.25],
  [668.47,1156.60],[656.18,1156.69],[656.14,1151.94],[646.01,1152.01],
  [645.98,1149.11],[644.11,1149.13],[644.08,1145.46],DAVENPORT.b];
const SOUTH_LABELS = ['Davenport, east brick and projecting glazing',
  'Davenport, silver end bay','Davenport, silver bay reveal','Davenport, bronze entrance and steps',
  'Davenport, east side of louvred tower','Davenport, louvred tower front','Davenport, tower west return',
  'Davenport, pale south laboratory wall','Davenport, inset glazed garden return',
  'Davenport, garden south bays','Davenport, bronze garden corner','Davenport, bronze corner return',
  'Davenport, projecting garden blade','Davenport, blade north return'];
const WING_FACADES = SOUTH_LABELS.map((label,i)=>({label,a:SOUTH_RING[i],b:SOUTH_RING[i+1],photos:2}));
const SILVER='paint:#c7d2d0', COPPER='paint:#745043', SAND='stucco:#c7b9a7';

function davenportEnd(k: Kit) {
  const edges = WING_FACADES.map(({a,b})=>k.edge(...a,...b));
  // The perimeter runs clockwise in X/Z, so its right normals point outside.
  function insetCorner(i:number, d:number):V2 {
    const prev=edges[Math.max(0,i-1)].n, next=edges[Math.min(i,edges.length-1)].n;
    const scale=d/(1+prev.dot(next)), [x,z]=SOUTH_RING[i];
    return [x+(prev.x+next.x)*scale,z+(prev.z+next.z)*scale];
  }
  function plane(i:number,d:number) {
    return k.edge(...insetCorner(i,d),...insetCorner(i+1,d));
  }
  function skin(i:number,low:number,high:number,d:number,material:string,start=0) {
    const f=plane(i,d);
    k.quad(k.at(f,start,low),k.at(f,f.len,low),k.at(f,f.len,high),k.at(f,start,high),material,f.n);
  }
  function underside(i:number,y:number,back:number,front:number,start=0) {
    const f=plane(i,front), b=plane(i,back);
    k.quad(k.at(b,start,y),k.at(b,b.len,y),k.at(f,f.len,y),k.at(f,start,y),SOFFIT,f.n.clone().set(0,-1,0));
  }
  function bars(f:Frame,low:number,high:number,step:number,depth:number,mat:string) {
    for(let t=step;t<f.len-.1;t+=step) k.boxF(f,t,low,.075,high-low,.015,depth,mat);
  }
  // The street photograph loses individual lights toward the north. Carry
  // only the photographed upper envelope beyond the last resolved modules.
  const eastStart=37.10;
  for(const i of [0,1,2]) {
    const start=i===0?eastStart:0;
    skin(i,.04,10.55,.47,COURT_BRICK,start);
    skin(i,10.55,23.43,1.10,SILVER);
    underside(i,10.55,.43,1.10);
    const f=plane(i,1.12);
    for(const y of [12.1,17.35]) {
      if(i===0) laboratoryPane(k,f,0,y,f.len,3.65,.02,false);
      else skin(i,y,y+3.65,1.145,'glass:#547d80');
      if(i!==2) k.boxF(f,start,y+1.60,f.len-start,.075,.043,.11,SILVER);
    }
    const pitch=i===0?2.12:Math.max(1,f.len/3);
    for(let t=start+.10;t<f.len-.09;t+=pitch)
      k.boxF(f,t,10.58,.092,12.72,.13,.26,SILVER);
    skin(i,23.43,23.60,1.16,SILVER);
  }
  const east=plane(0,.49);
  for(const [y,h] of [[2.72,1.08],[8.53,1.24]]) {
    laboratoryPane(k,east,eastStart,y,east.len-eastStart,h,.04,true);
    for(let t=eastStart+.10;t<east.len-.08;t+=1.10)
      k.boxF(east,t,y,.052,h,.095,.15,SILVER);
    k.boxF(east,eastStart,y-.09,east.len-eastStart,.075,.03,.22,PALE);
  }
  // Bronze canopy: doorway on the recessed brick plane, with a separate
  // projecting lip, shaded soffit and landing on the south approach.
  // Keep the brick jamb behind the whole box. A mitre at the canopy depth
  // would narrow its front between these two re-entrant corners and expose
  // the City's stock window pattern down its sides in the walking view.
  for(const i of [2,3,4]) skin(i,.037,23.46,.405,COURT_BRICK);
  skin(3,.04,23.47,.46,COURT_BRICK);
  const entry=plane(3,.49);
  k.window(entry,entry.len-2.06,.78,1.55,2.72,{glass:'paint:#344448',frame:BRONZE,
    panes:[2,1],surround:COPPER,sw:.12,proj:.30});
  k.boxF(entry,0,3.87,entry.len,19.60,-.019,1.06,COPPER);
  const box={...entry,o:entry.o.clone().addScaledVector(entry.n,1.08)};
  bars(box,3.94,23.43,.53,.052,'paint:#65493d');
  for(const y of [13.2,18.5])
    k.window(box,.24,y,box.len*.54,2.13,{z:.09,glass:'glass:#557777',frame:BRONZE,panes:[2,1]});
  const stair=k.edge(678.23,1153.85,673.50,1153.89,[0,1]);
  k.boxF(stair,0,.04,stair.len,.72,-1.63,.05,SOFFIT);
  for(let j=0;j<5;j++)
    k.boxF(stair,0,.03+j*.002,stair.len,.60-j*.12,.06+j*.35,.40+j*.35,SOFFIT);
  for(const t of [-.38,stair.len+.02]) k.boxF(stair,t,.025,.34,.79,-1.58,1.85,SOFFIT);

  // ACO shows daylight beneath the louvres on both planes of the tower.
  for(const i of [4,5,6]) {
    skin(i,.04,10.42,.45,COURT_BRICK);
    skin(i,10.42,25.12,1.02,'glass:#496d71');
    underside(i,10.42,.44,1.02);
    const f=plane(i,1.035);
    bars(f,10.48,25.08,1.45,.12,SILVER);
    for(let y=10.58;y<25;y+=.55) k.boxF(f,.02,y,f.len-.04,.092,.15,.45,SILVER);
    skin(i,25.12,25.34,1.08,SILVER);
  }
  for(const i of [7,8,9]) {
    skin(i,.04,9.72,.48,COURT_BRICK);
    skin(i,9.72,23.47,.74,SAND);
    underside(i,9.72,.46,.74);
    const f=plane(i,.76);
    for(const y of [13.15,18.72]) {
      if(i===8) {
        laboratoryPane(k,f,0,y,f.len,2.45,.027,false);
        k.boxF(f,.03,y+1.38,f.len-.06,.082,.06,.13,SILVER);
      } else {
        for(const frac of [0.25,0.49])
          k.window(f,f.len*frac,y,1.35,2.07,{glass:'glass:#557673',surround:SAND,
            frame:PALE,panes:[1,1],sw:.065,proj:.13});
      }
    }
  }
  for(const i of [10,11,12,13]) {
    skin(i,.04,4.18,.48,COURT_BRICK);
    skin(i,4.18,23.49,.89,COPPER);
    underside(i,4.18,.46,.89);
    const f=plane(i,.91);
    bars(f,4.24,23.44,.30,.057,'paint:#5d463c');
    if(i===10 || i===11) for(const y of [13.1,18.65])
      laboratoryPane(k,f,.03,y,f.len-.06,2.26,.085,false);
  }
  // The separate 1900 rooftop screen is visible behind the pale south bays.
  const roof=k.edge(658.51,1151.86,670.21,1151.77,[0,1]);
  k.boxF(roof,0,23.64,roof.len,4.30,.36,.45,MULLION);
  for(let y=23.80;y<27.9;y+=.23) k.boxF(roof,.03,y,roof.len-.06,.07,.47,.58,SILVER);
}

const model: BuildingModel = {
  name: 'Lash Miller Chemical Laboratories',
  overlay: true,
  facades: [...ADDITION.map(({ label, a, b, photos }) => ({ label, a, b, photos })), ORIGINAL, CROSS, DAVENPORT, ...WING_FACADES],
  views: [
    { label: 'Willcocks wall during cladding, 14 August 2026', imageSize: [1280,960],
      cam: [675.83,1.35,1019.73], look: [669.89,10.78,1049.13], fov: 69.37, ref: AUGUST + '20260814_182015-jpg.758423/' },
    { label: 'Willcocks west return and original wing, 14 August 2026', imageSize: [1280,960],
      cam: [633.29,1.35,1031.28], look: [653.89,11.30,1053.09], fov: 71.36, ref: AUGUST + '20260814_182119-jpg.758425/' },
    { label: 'St. George southeast corner and joint, 14 August 2026', imageSize: [960,1280],
      cam: [694.60,1.35,1097.25], look: [674.24,15.15,1075.23], fov: 63.24, ref: AUGUST + '20260814_181909-jpg.758422/' },
    { label: 'Original wing before northeast expansion (Mutovkin, 2001)', imageSize: [1024,768],
      cam: [695.0,1.7,1040.7], look: [639,11,1073], fov: 72, ref: PHOTO_DIR + 'source-50945598236.jpg' },
    { label:'Gerry, Ursula Franklin approach to Davenport', imageSize:[2016,1512],
      cam:[629.25,1.28,1209.18], look:[630.09,4.78,1189.51], fov:52.82,
      ref:'https://www.physics.utoronto.ca/media/images/Matthew_Gerry.original.jpg' },
    { label:'Manek, Davenport west and original south wing', imageSize:[2016,1512],
      cam:[638.64,1.67,1167.28], look:[622.25,3.61,1130.84], fov:72.64,
      ref:'https://www.physics.utoronto.ca/media/images/Sheela_Manek_MP_UG_Wing_2.original.jpg' },
    { label: 'Thomaidis, Davenport street and south end, December 2012', imageSize: [750, 420],
      cam: [691.62, 1.65, 1182.81], look: [677.84, 12.16, 1156.16], fov: 69.64,
      ref: 'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT13382_20121206_CampusImages_-7.jpg' },
    { label: 'ACO, stair and suspended bays from southeast', imageSize: [836, 1000],
      cam: [691.55, 1.65, 1189.33], look: [678.36, 10.93, 1162.39], fov: 36.68,
      ref: 'https://tobuilt.acontario.ca/images/buildings/Large/LashMiller2.jpg' },
    { label: 'Thomaidis, west glass and stepped south end, December 2012', imageSize: [750, 420],
      cam: [624, 1.65, 1172], look: [644, 8.6, 1150], fov: 81,
      ref: 'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT13383_20121206_CampusImages_-8.jpg' },
    { label: 'Marc-Ali, Davenport garden and cross-wing base, August 2006', imageSize: [750, 420],
      cam: [634, 1.65, 1162.5], look: [634.8, 3.05, 1132.5], fov: 49,
      ref: 'https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT323_20060822_DavenportGarden_9916.jpg' },
    { label: 'ACO entrance detail, closer sidewalk check of jamb, stair and soffit', imageSize: [836, 1000],
      cam: [682.5, 1.7, 1165.2], look: [676.8, 3.3, 1153.2], fov: 63,
      ref: 'https://tobuilt.acontario.ca/images/buildings/Large/LashMiller2.jpg' },
  ],
  build(k) {
    for (const span of ADDITION) curtainWall(k, span);
    originalWall(k);
    crossWing(k);
    davenport(k);
    davenportEnd(k);
  },
};
export default model;
