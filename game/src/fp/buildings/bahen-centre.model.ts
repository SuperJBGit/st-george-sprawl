import { Vector3 } from 'three';
import type { BuildingModel } from '../kit/models';
import type { Frame, Kit } from '../kit/kit';
import { drawWindowFacades, type FacadeRun } from '../kit/facadeBays';

/*
 * Bahen Centre for Information Technology (40 St George St, Diamond Schmitt, 2002) - FULL model, all sides.
 *
 * Sources
 *  - Street View 33 St George (Aug 2026, h255/h264), 49 St George (May 2019, h200)
 *  - Toronto Society of Architects photos (Tom Arban / Diamond Schmitt): SE elevated (web2), entrance (web5)
 *  - Google Earth 3D (imagery 31 May 2024): from S, SW, SE, N, NE and straight down (plan + roof)
 * St George revision: City 2025 roof rings and licensed street photographs. See the dated model log.
 * Historical plan for the other wings (game metres) from the Earth top-down view (5.77 px/m, grid-aligned) cross-checked with OSM/City:
 *  B1 tall north block 593.3-677.3 x 1293.5-1317.5, 38.2 m (City), solar panels over the whole roof
 *  B2 north wing to Russell St (OSM outline), 20.4 m (City) - "five storeys at the corner"
 *  B3 St George podium 13.00 m (City). Entry glass and canopy meet the separate 14.93 m atrium part.
 *  B4 atrium strip 642.3-681.4 x 1317.5-1322.6, 14.9 m (City), green glass skylight (Earth top/NE)
 *  B5 north-south wing 624.3-642.3 x 1317.5-1356, ~35 m (re-fitted to Earth S, +-1.5 m)
 *  B6 drum at (619.6, 1325.5) r 8.4, ~36.5 m, two big fan units on top (Earth top)
 *  B7 HALF drum at the SW corner: curve r 8.4 about (626, 1354.5) facing west, flat east face at x 627.6 with a
 *     full-height glazed strip, ~37.5 m (Earth S)
 *  B8 west block, STEPPED: front (south) part 591-616 x 1333-1353.6, ~21 m; back part 591-616 x 1317.5-1333, ~28.5 m
 *     (Earth S, +-1.5 m)
 * Facades
 *  - B1 east: seven framed office bays, five rows, blue vents, buff head and glazed corner return.
 *  - B1 south: cream precast, tall narrow vertical window slits in a regular grid, blank top band (Earth S)
 *  - B1 north / west: cream, rows of small punched windows (Earth N, SW)
 *  - B5: cream with ribbon windows; its south end has one column of punched windows (Earth S)
 *  - B8: louvred grid (mullions ~1.5 m, sunshade slats, grey glass) over a solid cream 2-storey base with small square windows
 *  - drums B6/B7: ~10 stacked bands of dark glazing with cream spandrels (Earth S, SW)
 *  - B3 podium / entrance / B2 upper floors: photo-matched details below
 * Uncertain: exact heights of B5-B8 (no City split), window counts on the north face.
 */
// Russell close-up confirms the brick. Matching pale wall fields elsewhere use the same assumed finish.
const WALL_BRICK = 'longBrick:#d8d4bc,#938e7c';
const SMOOTH = 'concrete:#e9e3d6', WHITE = 'paint:#eeeeea';
const CW = 'glass:#43596a', DARKG = 'glass:#1e2429', GRANITE = 'concrete:#2d2f31', GREEN = 'glass:#3f8a6a', RIB = 'glass:#5d7787';
const MULL = 'paint:#d8dbd8', BLACK = 'paint:#1b1c1e', STEP = 'concrete:#7c7d7c', ROOF = 'concrete:#9a9893';
const PV = 'glass:#22304a', MECH = 'concrete:#b8b8b2', OFF = 0.04;

const EARTH = (lat: number, lon: number, alt: number, dist: number, heading: number, tilt: number) => ({ lat, lon, alt, dist, fov: 35, heading, tilt });

/** continuous horizontal ribbon window on every floor */
function ribbons(k: Kit, F: Frame, y0: number, floors: number, fh: number, wh = 1.5) {
  const n = Math.max(1, Math.round((F.len - 0.8) / 1.6));
  for (let f = 0; f < floors; f++) {
    const y = y0 + f * fh + 0.95;
    k.boxF(F, 0.4, y, F.len - 0.8, wh, 0.0, 0.03, RIB);
    for (let i = 0; i <= n; i++) k.boxF(F, 0.4 + ((F.len - 0.8) * i) / n - 0.03, y, 0.06, wh, 0.03, 0.08, MULL);
  }
}
// The west wall retains the earlier opening estimates. The north service wall has its own clerestories.
const b1Windows: FacadeRun[] = [
  { label:'B1 west', a:[593.3-OFF,1293.5], b:[593.3-OFF,1317.5], out:[-1,0],
    bays:5, pitch:4.2, sills:[2.9,6.5,10.1,13.7,17.3,20.9,24.5,28.1,31.7] },
];
const DRUMG = 'glass:#4a5d6c', GREYG = 'glass:#6f7479', LOUV = 'paint:#e6dfd0', LMUL = 'paint:#e2dbca';
/** D-shaped plan: semicircle (r about cx,cz) facing -x, straight sides out to the flat face at flatX */
function dPoly(cx: number, cz: number, r: number, flatX: number, seg = 24): [number, number][] {
  const p: [number, number][] = [[flatX, cz + r]];
  for (let i = 0; i <= seg; i++) { const a = Math.PI / 2 + (i / seg) * Math.PI; p.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); }
  p.push([flatX, cz - r]);
  return p;
}
/** ~10 dark glazed bands (small panes read as a strip) separated by cream spandrels */
function drumBands(h: number, band: (d: number, y0: number, y1: number) => void) {
  const fh = 3.6;
  for (let f = 0; f < 10; f++) band(0.05, 1.0 + f * fh, 2.5 + f * fh);
  band(0.12, h - 0.6, h);
}
/** full drum with stacked window bands and two big fan units on top */
function drum(k: Kit, cx: number, cz: number, r: number, h: number) {
  k.ngon(cx, cz, r, 0, h, WALL_BRICK, 28, ROOF, 0);
  drumBands(h, (d, y0, y1) => k.ngon(cx, cz, r + d, y0, y1, d > 0.1 ? SMOOTH : DRUMG, 28, undefined, 0));
  for (const dx of [-2.3, 2.3]) {
    k.ngon(cx + dx, cz, 1.9, h, h + 1.6, MECH, 16, MECH);
    k.ngon(cx + dx, cz, 1.5, h + 1.6, h + 1.75, 'paint:#55585c', 16, 'paint:#55585c');
  }
}
/** half drum: curved west face, flat east face (glazed strip added by the caller) */
function halfDrum(k: Kit, cx: number, cz: number, r: number, flatX: number, h: number) {
  // College court: six visible rows over a recessed ground floor (web1, study fig. 9).
  const soffit=5.7;
  k.prism(dPoly(cx,cz,r-1.35,flatX-.45),0,soffit,VISION);
  const outline=dPoly(cx,cz,r,flatX);
  k.prism(outline,soffit,h,WALL_BRICK,ROOF);
  k.face(outline.map(([x,z])=>new Vector3(x,soffit,z)),SMOOTH,new Vector3(0,-1,0));
  for(const angle of [105,145,185,225,265]) {
    const a=angle*Math.PI/180;
    k.ngon(cx+(r-.48)*Math.cos(a),cz+(r-.48)*Math.sin(a),.22,.03,soffit,FRAME,12);
  }
  const curve=outline.slice(1,-1);
  for(let i=0;i<curve.length-1;i++){
    const [a,b]=[curve[i],curve[i+1]];
    const face=k.edge(a[0],a[1],b[0],b[1],[(a[0]+b[0])/2-cx,(a[1]+b[1])/2-cz]);
    for(let row=0;row<6;row++){
      const sill=8.25+row*4.05;
      surface(k,face,0,sill,face.len,1.58,.035,DRUMG);
      if(i%2===0) k.boxF(face,.02,sill,.055,1.58,.04,.10,ALLOY);
    }
  }
  const south=k.edge(cx,cz+r,flatX,cz+r,[0,1]);
  for(let row=0;row<6;row++) {
    const sill=8.25+row*4.05;
    k.window(south,.20,sill,south.len-.40,row<2?1.58:2.50,{glass:DRUMG,frame:ALLOY,panes:[2,1]});
  }

  k.box({ cx: flatX - 1.6, cz, w: 3.4, d: 5 }, h, h + 1.7, MECH, MECH);
}
/** louvred grid: mid-grey glass, mullions ~1.5 m, sunshade slats (3 per floor) */
function louvre(k: Kit, F: Frame, y0: number, y1: number, fh: number) {
  k.boxF(F, 0.03, y0, F.len - 0.06, y1 - y0, -0.08, 0.0, GREYG);
  const n = Math.max(1, Math.round(F.len / 1.5));
  for (let c = 0; c <= n; c++) k.boxF(F, Math.min(F.len - 0.16, Math.max(0.06, (F.len * c) / n - 0.05)), y0 + 0.02, 0.1, y1 - y0 - 0.04, 0.0, 0.28, LMUL);
  for (let y = y0; y < y1 - 0.2; y += fh / 4) k.boxF(F, 0, y, F.len, 0.14, 0.0, 0.6, Math.abs((y - y0) % fh) < 0.01 ? LMUL : LOUV);
  k.boxF(F, 0, y1 - 0.1, F.len, 0.1, 0.0, 0.5, LMUL);
}
/** solid base storeys with small square windows */
function baseWindows(k: Kit, F: Frame, step: number, rows: number[]) {
  const n = Math.max(1, Math.floor((F.len - 1) / step));
  const start = (F.len - (n - 1) * step - 1.2) / 2;
  for (const y of rows) for (let i = 0; i < n; i++) k.window(F, start + i * step, y, 1.2, 1.2, { glass: CW, frame: MULL });
}

const FRAME = 'concrete:#c9c6b7';
const ALLOY = 'metal:#9da7a4', VISION = 'glass:#53666c', OPAL = 'glass:#73887f';
const COBALT = 'glass:#28395b', FIN = 'glass:#304e3d';

// Face coordinates increase to the right from the street. Panes have cut ends at the
// jambs and rails, so each visible square of glass and framing has a single owner.
function surface(k: Kit, f: Frame, x: number, y: number, w: number, h: number, d: number, mat: string) {
  k.quad(k.at(f,x,y,d), k.at(f,x+w,y,d), k.at(f,x+w,y+h,d), k.at(f,x,y+h,d), mat, f.n);
}

/** A shadow box, a narrow side light and a blue vent light within each structural bay. */
function officeWall(k: Kit, f: Frame, base: number, head: number, bays: number, floors: number) {
  const post = 0.21, rail = 0.19;
  const pitch = (f.len - post) / bays, rise = (head - base - rail) / floors;
  for (let c = 0; c <= bays; c++) {
    const t = c * pitch;
    k.boxF(f, t, base, post, head-base, 0.05, 0.67, FRAME);
    if (c === bays) break;
    const x = t + post, width = pitch - post;
    for (let r = 0; r <= floors; r++) {
      const y = base + r * rise;
      k.boxF(f, x, y, width, rail, 0.05, 0.69, FRAME);
      if (r === floors) break;
      const sill = y + rail, h = rise - rail;
      const split = 0.22 * width, bar = 0.061;
      const main = x + split + bar, clear = width - split - bar;
      const stripes = [0, h * 0.16, h * 0.71, h * 0.93, h];
      k.boxF(f, x+split, sill, bar, h, 0.06, 0.22, ALLOY);
      for (let j=0; j<4; j++) {
        const lo = stripes[j], hi = stripes[j+1], band = j===3 ? 0 : 0.055;
        surface(k,f,x,sill+lo,split,hi-lo-band,0.075,j===1 ? DARKG : VISION);
        surface(k,f,main,sill+lo,clear,hi-lo-band,0.075,j===0 || j===3 ? OPAL : VISION);
        if (j===2) {
          const vent = clear*0.26;
          surface(k,f,main+clear*0.57,sill+lo,vent,hi-lo-band,0.085,COBALT);
          for (const offset of [0,vent]) k.boxF(f,main+clear*0.57+offset,sill+lo,0.035,hi-lo-band,0.09,0.13,ALLOY);
        }
        if (band) for (const [a,w] of [[x,split],[main,clear]])
          k.boxF(f,a,sill+hi-band,w,band,0.065,0.17,ALLOY);
      }
    }
  }
}

type Opening = [t: number, y: number, w: number, h: number];
function towerShell(k: Kit) {
  // The stair screen stands forward of the tall block on the north side.
  // Set the wall and roof back behind its opening so sky is visible through the head.
  const ring: [number,number][]=[[593.3,1293.5],[662.18,1293.44],[662.18,1295.27],
    [670.12,1295.27],[670.12,1295.60],[677.23,1295.59],[677.30,1317.52],[593.3,1317.5]];
  k.prism(ring,0,38.2,WALL_BRICK,ROOF);
  const f=k.edge(670.36,1293.44,662.18,1293.44,[0,-1]);
  const rectangle=([t,y,w,h]: Opening,d:number)=>[k.at(f,t,y,d),k.at(f,t+w,y,d),
    k.at(f,t+w,y+h,d),k.at(f,t,y+h,d)];
  const outline: Opening=[0,20.4,f.len,17.8];
  const openings: Opening[]=[[.84,34.8,4.3,2.42],[1.03,31.4,3.90,.55],[1.03,27.8,3.90,.55],[5.66,24.9,.96,6.8]];
  const front=rectangle(outline,0), back=rectangle(outline,-.26);
  k.face(front,WALL_BRICK,f.n,openings.map(o=>rectangle(o,0)));
  k.face(back,WALL_BRICK,f.n.clone().negate(),openings.map(o=>rectangle(o,-.26)));
  for(const rect of [outline,...openings]) {
    const a=rectangle(rect,0), b=rectangle(rect,-.26);
    for(const i of rect===outline ? [2,3] : [0,1,2,3]) {
      // The bottom bears on the wing roof and the west end meets the main wall.
      k.quad(a[i],a[(i+1)%4],b[(i+1)%4],b[i],FRAME);
    }
  }
  // The two slot windows and vertical light have glazing behind their deep reveals.
  for(const [t,y,w,h] of openings.slice(1)) surface(k,f,t,y,w,h,-.33,DARKG);
}

function podiumFront(k: Kit) {
  const f = k.edge(686.86,1314.81,686.73,1279.38,[1,0]);
  const base = 4.10, roof = 13;
  const glassLine = -1.05;
  // Brick and reveals are one perforated skin. The soffit continues past the inset shopfront.
  const holes: Opening[] = [[1.7,6.05,1.55,2.8],[8.0,5.0,7.0,7.15],[17.25,8.95,0.95,3.6],
    [20.05,6.0,2.15,2.55],[24.0,5.22,10.9,3.4]];
  const rect = ([t,y,w,h]: Opening,d: number) =>
    [k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d)];
  k.face(rect([0,base,f.len,roof-base],0),WALL_BRICK,f.n,holes.map(h=>rect(h,0)));
  const rear = -9.36;
  const top = rect([0,base,f.len,roof-base],0), back = rect([0,base,f.len,roof-base],rear);
  k.quad(top[3],top[2],back[2],back[3],ROOF);
  k.quad(back[0],back[1],top[1],top[0],SMOOTH);
  for (const [i,j] of [[0,3],[2,1]] as const) {
    k.quad(top[i],back[i],back[j],top[j],WALL_BRICK);
  }
  for (const [i,hole] of holes.entries()) {
    const [x,y,w,h]=hole, depth = i===1 ? -0.48 : -0.27;
    const mouth=rect(hole,0), inner=rect(hole,depth);
    for (let j=0; j<4; j++) k.quad(mouth[j],mouth[(j+1)%4],inner[(j+1)%4],inner[j],i===1 || j===0 || j===2 ? FRAME : WALL_BRICK);
    surface(k,f,x,y,w,h,depth,i===1 ? DARKG : VISION);
    if (i===1) {
      // Three stacks of pitched glass blades. Each blade ends against its support.
      for (let bay=0; bay<3; bay++) {
        const t=x+bay*w/3+0.055, end=x+(bay+1)*w/3-0.055;
        for (let n=0;n<11;n++) {
          const yy=y+0.24+n*0.64;
          const backY=yy+.17;
          k.quad(k.at(f,t,backY,-.26),k.at(f,end,backY,-.26),k.at(f,end,yy,.27),k.at(f,t,yy,.27),FIN);
          k.quad(k.at(f,t,yy-.024,.27),k.at(f,end,yy-.024,.27),
            k.at(f,end,backY-.024,-.26),k.at(f,t,backY-.024,-.26),'paint:#446c55');
          k.boxF(f,t,yy-0.025,end-t,0.035,0.25,0.28,'paint:#45634e');
        }
      }
      for(let n=0;n<=3;n++) k.boxF(f,x+0.01+n*(w-0.10)/3,y,0.08,h,-0.45,0.17,ALLOY);
    } else if (i===4) {
      officeWall(k,k.edge(k.at(f,x,y).x,k.at(f,x,y).z,k.at(f,x+w,y).x,k.at(f,x+w,y).z,[1,0]),y,y+h,4,1);
    } else {
      if (i===0) surface(k,f,x,y+h*.77,w,h*.23,depth+.016,WALL_BRICK);
      k.boxF(f,x,y+h*.76,w,.065,depth,depth+.06,ALLOY);
    }
  }
  // Arcade on the open lower level. The columns carry the brick above the set-back glass.
  const storeysill=0.55;
  surface(k,f,0,0.018,f.len,storeysill-0.018,glassLine,GRANITE);
  surface(k,f,0,storeysill,f.len,base-storeysill,glassLine,DARKG);
  for (let i=0;i<=20;i++) k.boxF(f,i*(f.len-0.07)/20,storeysill,0.07,base-storeysill,glassLine,glassLine+.12,ALLOY);
  // The winter view resolves the upper transom and dark plinth at the entrance end.
  for (let i=0;i<6;i++) {
    const pitch=(f.len-.07)/20;
    k.boxF(f,i*pitch+.07,3.22,pitch-.07,.055,glassLine+.015,glassLine+.09,ALLOY);
  }
  for (let i=0;i<9;i++) {
    const p=k.at(f,1.35+i*4.03,0,-0.27);
    k.ngon(p.x,p.z,0.27,0.035,base,GRANITE,16);
  }
  // Close the end of the recessed store and the narrow shoulder behind the oriel.
  k.quad(k.at(f,f.len,0.035,glassLine),k.at(f,f.len,base,glassLine),k.at(f,f.len,base,rear),k.at(f,f.len,0.035,rear),WALL_BRICK);
}

// The retained house occupies anonymous City part 958. The stock massing keeps the
// irregular part behind the street gable, including its unmapped rear openings.
function chadwickHouse(k: Kit) {
  const buff = 'longBrick:#d5bb8e,#af9779', red = 'longBrick:#985541,#926650';
  const slate = 'slate:#45474a', timber = 'paint:#e6e3db', sash = 'glass:#465563';
  const f = k.edge(680.20,1269.53,680.35,1262.93,[1,0]);
  const eave = 9.34, ridge = 14.08, mid = f.len/2;
  const returnDepth = 9.10;
  const point = (u:number,y:number,d:number) => k.at(f,u,y,d);
  const polygon = (coords:number[][], d:number, mat:string) =>
    k.face(coords.map(([u,y])=>point(u,y,d)),mat,f.n);
  polygon([[0,.04],[f.len,.04],[f.len,eave],[mid,ridge],[0,eave]],0,buff);
  for (const u of [0,f.len]) {
    k.quad(point(u,.03,0),point(u,.03,-returnDepth),point(u,eave,-returnDepth),point(u,eave,0),buff);
    k.quad(point(u,eave+.07,.17),point(mid,ridge+.10,.17),
      point(mid,ridge+.10,-returnDepth),point(u,eave+.07,-returnDepth),slate,new Vector3(0,1,0));
  }
  k.face([point(0,eave,-returnDepth),point(mid,ridge,-returnDepth),point(f.len,eave,-returnDepth)],buff);
  const bands = [[.55,.11],[.80,.10],[2.36,.13],[2.59,.08],[3.84,.11],[4.12,.13],
    [4.45,.18],[4.88,.12],[5.05,.09],[7.29,.11],[7.49,.09],[8.63,.19],[8.93,.11]];
  for(const [y,h] of bands) {
    surface(k,f,0,y,f.len,h,.020,red);
    k.quad(point(-.018,y,0),point(-.018,y,-1.65),point(-.018,y+h,-1.65),point(-.018,y+h,0),red);
  }
  // The taper in the City outline continues behind the photographed cheek. Its
  // shallow returns are visible as masonry behind the glazing; openings further
  // into this recess are too occluded to place.
  const jogs: [number,number][] = [[678.65,1269.34],[677.03,1269.80],[676.04,1269.73],
    [676.10,1270.30],[672.03,1270.31],[672.03,1270],[671.20,1270.003],[668.81,1270.01],
    [668.82,1271.60],[668.54,1271.60],[668.14,1272.11],[666.66,1272.01],
    [666.48,1272.10],[666.37,1272.99],[663.73,1273.07],[663.43,1272.80]];
  for(let i=0;i<jogs.length-1;i++) {
    const [a,b]=[jogs[i],jogs[i+1]];
    const cheek=k.edge(a[0],a[1],b[0],b[1],[.4,1]);
    const height=Math.max(a[0],b[0])<=671.20?14.08:9.29;
    surface(k,cheek,0,.035,cheek.len,height,.085,i<4?buff:'concrete:#bcb39f');
    if(i<3) for(const [y,h] of bands) surface(k,cheek,0,y,cheek.len,h,.108,red);
  }
  const shoulder=k.edge(671.23,1270.00,671.23,1262.80,[1,0]);
  surface(k,shoulder,.01,9.32,shoulder.len-.02,4.76,.012,'concrete:#bcb39f');
  // Two tall sashes, two narrow attic lights, and a divided ground sash beside the entry.
  const opening=(u:number,y:number,w:number,h:number,panes:[number,number],arched=true) => {
    k.window(f,u,y,w,h,{glass:sash,frame:timber,surround:timber,sw:.085,proj:.17,
      recess:.065,sill:timber,shape:arched?'segmental':'rect',panes,z:.038});
  };
  function brickHead(u:number,y:number,w:number,rise:number) {
    const arch=(s:number)=>y+rise*(1-((s-.5)*2)**2);
    for(let i=0;i<13;i++) {
      const a=i/13,b=(i+.93)/13;
      polygon([[u+w*a,arch(a)],[u+w*b,arch(b)],[u+w*b+.035*(2*b-1),arch(b)+.22],
        [u+w*a+.035*(2*a-1),arch(a)+.22]],.245,i%3===1?buff:red);
    }
  }
  for(const u of [1.06,4.13]) {
    opening(u,5.18,1.00,2.33,[1,2]);
    brickHead(u-.15,7.29,1.30,.30);
    opening(u+.12,8.96,.77,1.30,[1,2]);
    brickHead(u-.02,10.08,1.04,.23);
  }
  opening(.81,.91,1.90,2.56,[3,2],false);
  opening(3.88,.70,1.52,2.88,[1,1],false);
  surface(k,f,4.03,.76,1.22,2.17,.256,timber);
  surface(k,f,4.28,1.04,.72,1.65,.268,sash);
  k.boxF(f,5.02,1.48,.054,.30,.27,.34,ALLOY);
  for(const [u,w] of [[.67,2.19],[3.73,1.83]]) {
    brickHead(u,3.60,w,.72);
    for (let i=0;i<6;i++) {
      const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
      polygon([[u+w/2,3.6],[u+w/2+.48*w*Math.cos(a),3.60+.63*Math.sin(a)],
        [u+w/2+.48*w*Math.cos(b),3.60+.63*Math.sin(b)]],.06,i%2?buff:'longBrick:#c1a47f,#958470');
    }
  }
  for(let u=.16;u<f.len-.12;u+=.32) {
    surface(k,f,u,4.56,.145,.23,.025,red);
    surface(k,f,u,8.71,.145,.17,.029,red);
  }
  const inset=(y:number)=>(y-eave)*mid/(ridge-eave);
  polygon([[inset(10.63),10.63],[f.len-inset(10.63),10.63],[mid,ridge]],.038,timber);
  for(let y=10.69;y<ridge-.14;y+=.195) {
    const i=inset(y+.045);
    surface(k,f,i,y,f.len-2*i,.045,.064,'paint:#cdcac3');
  }
  for(const u of [0,f.len]) polygon([[u,eave-.06],[mid,ridge+.15],[mid,ridge-.18],
    [u+(u===0?.13:-.13),eave-.21]],.22,timber);
  k.boxF(f,.42,.02,f.len-.87,.64,.025,1.48,GRANITE);
  k.boxF(f,.39,.66,f.len-.81,.075,.017,1.51,STEP);
  for(let i=0;i<4;i++) k.boxF(f,-.88+i*.32,.032,.316,.15*(i+1),.10,1.42,STEP);
  for(const u of [.62,2.40,4.16,5.98]) k.boxF(f,u,.739,.045,.99,1.39,1.45,ALLOY);
  k.boxF(f,.60,1.73,5.46,.052,1.38,1.47,ALLOY);
  for(let i=0;i<3;i++) surface(k,f,.68+i*1.78,.87,1.67,.73,1.412,'clearGlass:#90b9a7');
}

// Frame the two visible planes of the setback. The garden is open to St George.
function gardenJoin(k: Kit) {
  const back=k.edge(661.89,1279.33,661.90,1272.95,[1,0]);
  const south=k.edge(661.82,1279.34,671.44,1279.33,[0,-1]);
  for(const [f,bays] of [[back,3],[south,4]] as const) {
    const bay=f.len/bays;
    for(let i=0;i<bays;i++){
      const u=i*bay;
      for(const [y,h] of [[.16,3.03],[3.59,2.80],[6.58,2.83]]) {
        surface(k,f,u+.04,y,bay-.08,h,.08,y<1?DARKG:VISION);
        k.boxF(f,u+.046,y,.073,h,.09,.24,ALLOY);
      }
      k.boxF(f,u+.07,3.14,bay-.13,.37,.11,.27,FRAME);
    }
    for(const y of [6.41,9.43]) k.boxF(f,.025,y,f.len-.05,.13,.10,.29,ALLOY);
  }
  // Recessed lower curtain wall and the cantilever of the taller pale wing at left.
  const wing=k.edge(671.48,1279.32,677.12,1279.31,[0,-1]);
  for(const [y,h] of [[3.85,2.69],[6.83,2.76],[10.03,2.61],[13.13,2.83],[16.40,2.67]]) {
    surface(k,wing,.04,y,wing.len-.08,h,.105,VISION);
    for(let i=0;i<4;i++) k.boxF(wing,.04+i*1.80,y,.058,h,.12,.26,ALLOY);
    k.boxF(wing,.02,y+h,wing.len-.04,.18,.13,.31,FRAME);
  }
  k.boxF(wing,.04,3.54,wing.len-.08,.26,.07,.38,SMOOTH);
  for(const u of [1.02,2.08,3.16,4.22]) {
    k.window(back,u,.13,.95,2.46,{glass:DARKG,frame:ALLOY,z:.19,panes:[1,1]});
    k.boxF(back,u+.80,.99,.04,.47,.225,.31,ALLOY);
  }
  const plaque=k.edge(679.88,1261.18,679.86,1254.79,[1,0]);
  k.boxF(plaque,3.06,5.03,2.61,2.40,.03,.14,'paint:#314974');
  entranceName(k, k.edge(679.99,1258.12,679.98,1255.51,[1,0]),.072,6.05,'ENGINEERING',.051);
}

function lotCPortal(k:Kit) {
  const concrete='concrete:#a49f90', jamb='concrete:#848077';
  const f=k.edge(587.58,1369.45,587.58,1377.40,[-1,0]);
  // Architectural head and exterior jambs. The mapped access has no surveyed grade.
  k.boxF(f,-.24,2.96,f.len+.48,.54,-.47,.38,concrete);
  surface(k,f,.025,.075,f.len-.05,2.88,-1.20,'paint:#2a3036');
  k.quad(k.at(f,0,2.95,.34),k.at(f,f.len,2.95,.34),k.at(f,f.len,2.95,-1.21),
    k.at(f,0,2.95,-1.21),jamb,new Vector3(0,-1,0));
  for(const u of [-.13,f.len+.13]) {
    const side=u<0?-1:1;
    const at=(v:number,y:number,d:number)=>k.at(f,u+side*v,y,d);
    for(const v of [0,.26]) k.quad(at(v,.02,-1.24),at(v,.02,22.0),at(v,.31,22.0),at(v,3.11,-1.24),concrete);
    k.quad(at(0,3.11,-1.24),at(0,.31,22),at(.26,.31,22),at(.26,3.11,-1.24),jamb,new Vector3(0,1,0));
    for(const d of [3,8.4,13.8]) {
      const y=1.45-.062*d;
      k.quad(at(-.013,y,d),at(-.013,y,d+.38),at(-.013,y+.16,d+.38),at(-.013,y+.16,d),FRAME);
    }
  }
  for(const u of [.08,1.58,3.11,4.65,6.22,7.81]) k.boxF(f,u,3.50,.055,.75,.05,.11,ALLOY);
  for(const y of [3.80,4.25]) k.boxF(f,-.055,y,f.len+.11,.045,.025,.13,ALLOY);
  // The owner photograph places the destination plates on the concrete head.
  // The changing message occupies a separate dark display above their centre.
  const destination = (u: number, width: number, top: string, bottom: string) => {
    k.boxF(f, u, 2.98, width, .34, .39, .435, WHITE);
    const a = k.at(f, u, 0, 0), b = k.at(f, u + width, 0, 0);
    const panel = k.edge(a.x, a.z, b.x, b.z, [-1, 0]);
    entranceName(k, panel, .445, 3.15, top, .026, 'paint:#263352');
    entranceName(k, panel, .445, 3.00, bottom, .026, 'paint:#263352');
  };
  destination(.48, 2.25, 'PARKING', 'GARAGE');
  destination(5.00, 1.68, 'LOADING', 'DOCK');
  k.boxF(f, 2.91, 3.22, 2.00, .27, .39, .44, 'paint:#22252a');

}

function courtThresholds(k:Kit, f:Frame) {
  for(let i=0;i<4;i++) {
    const u=16.20+i*2.10;
    for(const off of [.84,1.15]) k.boxF(f,u+off,1.02,.045,.40,.14,.23,ALLOY);
    k.boxF(f,u+.08,2.67,1.84,.09,.10,.25,FRAME);
  }
  k.boxF(f,16.12,.025,8.32,.10,.12,.63,STEP);
  k.boxF(f,9.85,2.72,2.05,.16,.06,.29,FRAME);
  for(let i=2;i<12;i++) {
    const a=Math.PI/2+i*Math.PI/24,b=a+Math.PI/24;
    const r=7.05;
    const edge=k.edge(626+Math.cos(a)*r,1354.5+Math.sin(a)*r,
      626+Math.cos(b)*r,1354.5+Math.sin(b)*r,[Math.cos((a+b)/2),Math.sin((a+b)/2)]);
    k.boxF(edge,.012,.15,.058,5.40,.02,.11,ALLOY);
    for(const y of [2.76,4.51]) k.boxF(edge,.018,y,edge.len-.035,.072,.03,.12,FRAME);
  }
}

// Small capitals on the hanging steel fascia. Each lit letter is a set of contiguous
// strokes, in metres on the face. No photograph or external font enters the render.
function entranceName(k: Kit, f: Frame, d: number, y: number, name = 'BAHEN CENTRE FOR INFORMATION TECHNOLOGY', unit = .026, ink = WHITE) {
  const glyph: Record<string,string> = {
    A:'2/5/7/5/5',B:'6/5/6/5/6',C:'3/4/4/4/3',E:'7/4/6/4/7',F:'7/4/6/4/4',
    D:'6/5/5/5/6',K:'5/5/6/5/5',P:'6/5/6/4/4',U:'5/5/5/5/7',G:'3/4/5/5/3',H:'5/5/7/5/5',I:'7/2/2/2/7',L:'4/4/4/4/7',M:'h/r/l/h/h',
    N:'h/p/l/j/h',O:'2/5/5/5/2',R:'6/5/6/5/5',T:'7/2/2/2/2',Y:'5/5/2/2/2',
  };
  const width=(ch:string)=>ch==='M'||ch==='N'?5:3;
  let t=(f.len-name.split('').reduce((a,ch)=>a+width(ch)+1,0)*unit)/2;
  for (const ch of name) {
    const cols=width(ch);
    glyph[ch]?.split('/').forEach((row,r)=>{
      const mask=parseInt(row,36);
      for(let j=0;j<cols;j++) if(mask & (1<<(cols-1-j))) {
        const start=j;
        while(j+1<cols && (mask & (1<<(cols-2-j)))) j++;
        surface(k,f,t+start*unit,y+(4-r)*unit,(j-start+1)*unit,unit,d,ink);
      }
    });
    t+=(cols+1)*unit;
  }
}

/** Part 14.93 is the narrow atrium at Koffler. The upper glass room projects over
 * the arcade on its north jamb. The canopy and door bank occupy the bay beside it. */
function entrance(k: Kit) {
  const vestibule=k.edge(684.0,1323.53,684.0,1317.85,[1,0]);
  const oriel=k.edge(688.06,1317.85,688.06,1314.81,[1,0]);
  const cheek=k.edge(684,1317.85,688.06,1317.85,[0,1]);
  const end=k.edge(688.06,1314.81,686.86,1314.81,[0,-1]);
  const slab=4.62, glassSill=5.26, cap=13.70, middle=9.42;
  // The glazed cheek reads through its edge bars and the exposed intermediate slab.
  for (const [f,n] of [[oriel,3],[cheek,3],[end,1]] as const) {
    const pitch=f.len/n;
    for(let i=0;i<n;i++) {
      const t=i*pitch;
      for (const [lo,hi] of [[glassSill,middle],[middle+.19,cap-.08]]) {
        const glassDepth=-.14, sill=lo+.52, light=hi-.63;
        const pane=f===end || lo>middle ? VISION : 'glass:#40595a';
        surface(k,f,t,lo,pitch,sill-lo,glassDepth,OPAL);
        surface(k,f,t,sill,pitch,light-sill,glassDepth,pane);
        surface(k,f,t,light,pitch,hi-light,glassDepth,'glass:#506c6c');
        k.boxF(f,t,lo,pitch,.055,glassDepth,.058,ALLOY);
        k.boxF(f,t+pitch-.031,lo,.031,hi-lo,.017,.054,ALLOY);
        k.boxF(f,t,hi-.63,pitch-.031,.027,glassDepth,.028,ALLOY);
      }
    }
    surface(k,f,0,slab,f.len,glassSill-slab,0,ALLOY);
    for(const [lo,h] of [[middle,.19],[cap-.08,.08]])
      k.boxF(f,0,lo,f.len,h,-.165,.075,ALLOY);
  }
  const corners=[k.at(oriel,0,slab),k.at(oriel,oriel.len,slab),k.at(oriel,oriel.len,slab,-4.06),k.at(oriel,0,slab,-4.06)];
  k.face([...corners].reverse(),SMOOTH);
  k.face(corners.map(p=>p.clone().setY(cap-.055)),ROOF);
  const pier=k.at(oriel,0.6,0,-1.0);
  k.ngon(pier.x,pier.z,.36,.035,slab,GRANITE,20);
  // Ground-level glass continues behind the corner and returns at the recessed doors.
  const baseF=k.edge(685.81,1317.85,685.81,1314.81,[1,0]);
  surface(k,baseF,0,.04,baseF.len,slab-.04,0,DARKG);
  for(let i=0;i<=2;i++) k.boxF(baseF,i*(baseF.len-.08)/2,.04,.08,slab-.04,0,.09,ALLOY);
  const jamb=k.edge(684,1317.85,685.81,1317.85,[0,1]);
  surface(k,jamb,0,.72,jamb.len,slab-.72,0,DARKG);
  // Full-height atrium glass behind the canopy. Its dimensions follow the City strip.
  surface(k,vestibule,0,.72,vestibule.len,14.12-.72,0,VISION);
  for(let i=0;i<=3;i++) k.boxF(vestibule,i*(vestibule.len-.10)/3,3.32,.10,10.8,.025,.16,ALLOY);
  for(const y of [5.26,9.42,13.86]) k.boxF(vestibule,0,y,vestibule.len,.13,.18,.24,ALLOY);
  const south=k.edge(677.2,1323.53,684,1323.53,[0,1]);
  surface(k,south,0,.035,south.len,14.08,0,WALL_BRICK);
  k.face([k.at(vestibule,0,14.12),k.at(vestibule,vestibule.len,14.12),
    k.at(vestibule,vestibule.len,14.12,-6.8),k.at(vestibule,0,14.12,-6.8)],ROOF);
  const landing=.72, step=.18, doorsill=landing+.012, doorHeight=2.42;
  const leaf=1.08, start=(vestibule.len-4*leaf)/2;
  k.boxF(vestibule,start-.13,doorsill,4*leaf+.26,doorHeight+.17,.035,.14,ALLOY);
  for(let i=0;i<4;i++){
    const t=start+i*leaf;
    k.boxF(vestibule,t,doorsill,leaf-.014,doorHeight,.14,.185,ALLOY);
    surface(k,vestibule,t+.087,doorsill+.24,leaf-.19,doorHeight-.35,.193,DARKG);
    k.boxF(vestibule,t+.12,doorsill+.96,leaf-.25,.052,.194,.234,ALLOY);
  }
  // Disjoint tread strips, each with one exposed riser. The upper strip is the landing.
  for(let i=0;i<4;i++) {
    const startD=i===0 ? -.01 : 1.65+(i-1)*.35, endD=1.65+i*.35;
    k.boxF(vestibule,-.05,.035,vestibule.len+.1,landing-i*step-.035,startD,endD,STEP);
  }
  for(const t of [.12,vestibule.len-.13]) {
    const rail=(d:number)=>1.67-.37*(d-1.33);
    for (const [d,foot] of [[1.33,.72],[2.12,.36],[2.63,.18]])
      k.boxF(vestibule,t,foot,.043,rail(d)-foot,d,d+.045,ALLOY);
    k.quad(k.at(vestibule,t,rail(1.23),1.23),k.at(vestibule,t,rail(2.78),2.78),
      k.at(vestibule,t,rail(2.78)+.046,2.78),k.at(vestibule,t,rail(1.23)+.046,1.23),ALLOY);
  }
  // Inclined steel fasciae sit under separate sheets of glass and above the name band.
  const canopyDepth=4.06, rib=.08, panel=(vestibule.len-.24-rib)/6;
  const cy=(d:number)=>3.91+.29*d;
  for(let i=0;i<=6;i++){
    const t=.12+i*panel;
    for(const a of [t,t+rib]) k.quad(k.at(vestibule,a,cy(0)-.26,0),k.at(vestibule,a,cy(canopyDepth)-.26,canopyDepth),
      k.at(vestibule,a,cy(canopyDepth),canopyDepth),k.at(vestibule,a,cy(0),0),BLACK);
    k.quad(k.at(vestibule,t,cy(0)-.26,0),k.at(vestibule,t+rib,cy(0)-.26,0),
      k.at(vestibule,t+rib,cy(canopyDepth)-.26,canopyDepth),k.at(vestibule,t,cy(canopyDepth)-.26,canopyDepth),BLACK);
    if(i<6) k.quad(k.at(vestibule,t+rib,cy(0),0),k.at(vestibule,t+panel,cy(0),0),
      k.at(vestibule,t+panel,cy(canopyDepth),canopyDepth),k.at(vestibule,t+rib,cy(canopyDepth),canopyDepth),'glass:#8ba5a4',vestibule.n.clone().set(0,1,0));
    // Separate lower glazing skin and the exposed ends of the seven projecting ribs.
    if (i<6) k.quad(k.at(vestibule,t+rib,cy(0)-.024,0),
      k.at(vestibule,t+rib,cy(canopyDepth)-.024,canopyDepth),
      k.at(vestibule,t+panel,cy(canopyDepth)-.024,canopyDepth),
      k.at(vestibule,t+panel,cy(0)-.024,0),'glass:#79908f',vestibule.n.clone().set(0,-1,0));
    surface(k,vestibule,t,cy(canopyDepth)-.26,rib,.22,canopyDepth,BLACK);
  }
  const lip=cy(canopyDepth);
  k.boxF(vestibule,.08,lip-.04,vestibule.len-.16,.09,canopyDepth-.08,canopyDepth+.055,ALLOY);
  for (const d of [1.35,2.7]) k.boxF(vestibule,.14,cy(d)-.095,vestibule.len-.28,.06,d-.035,d+.035,ALLOY);
  for (const t of [.12+panel,.12+5*panel]) {
    const rod=(a:number,d:number)=>k.at(vestibule,t+a,6.58+(lip-6.58)*d/canopyDepth,d);
    k.quad(rod(-.018,0),rod(.018,0),rod(.018,canopyDepth),rod(-.018,canopyDepth),ALLOY);
  }
  // Fascia suspended below the canopy. Keep the air slot and its stanchions visible.
  const signD=2.62, signY=3.39;
  k.boxF(vestibule,0,signY,vestibule.len,.28,signD-.08,signD,BLACK);
  entranceName(k,vestibule,signD+.012,signY+.074);
  for(const t of [.12,vestibule.len/2,vestibule.len-.17])
    k.boxF(vestibule,t,signY+.28,.05,cy(signD)-.26-(signY+.28),signD-.07,signD-.02,BLACK);
  // Inclined access walk against the arcade, with a sloping handrail on the street edge.
  const ramp=k.edge(686.50,1317.73,686.50,1307.13,[1,0]);
  const deck=(t:number)=>.045+.675*(1-t/ramp.len);
  k.quad(k.at(ramp,0,deck(0),-.65),k.at(ramp,ramp.len,deck(ramp.len),-.65),
    k.at(ramp,ramp.len,deck(ramp.len),.64),k.at(ramp,0,deck(0),.64),STEP);
  k.quad(k.at(ramp,0,.025,.64),k.at(ramp,ramp.len,.025,.64),k.at(ramp,ramp.len,deck(ramp.len),.64),k.at(ramp,0,deck(0),.64),GRANITE);
  for(let i=0;i<=6;i++) {
    const t=i*(ramp.len-.05)/6,y=deck(t);
    k.boxF(ramp,t,y,.045,.95,.56,.61,ALLOY);
  }
  k.quad(k.at(ramp,0,deck(0)+.9,.60),k.at(ramp,ramp.len,deck(ramp.len)+.9,.60),
    k.at(ramp,ramp.len,deck(ramp.len)+.96,.60),k.at(ramp,0,deck(0)+.96,.60),ALLOY);
}

/** The east glass corner faces St George. The long inset and display face Russell. */
function russellFront(k: Kit) {
  const f = k.edge(679.25,1251.58,665.38,1251.60,[0,-1]);
  const clear = 'clearGlass:#9cc3bb', fin = 'paint:#505b59', jamb = 'paint:#c2bdab';
  const liner = 'paint:#484b43', reveal = .52;
  const rect = (face: Frame, [t,y,w,h]: Opening, depth: number) =>
    [k.at(face,t,y,depth),k.at(face,t+w,y,depth),k.at(face,t+w,y+h,depth),k.at(face,t,y+h,depth)];
  const strip: Opening = [1.78,16.38,9.84,1.51];
  const display: Opening = [2.14,2.84,5.02,7.30];
  const base = 2.14;
  k.face(rect(f,[0,base,f.len,20.4-base],0),WALL_BRICK,f.n,[rect(f,strip,0),rect(f,display,0)]);
  for(const station of [0,f.len]) k.quad(k.at(f,station,base,0),k.at(f,station,base,-.24),
    k.at(f,station,20.4,-.24),k.at(f,station,20.4,0),WALL_BRICK);
  function lineOpening(hole: Opening, depth: number) {
    const front=rect(f,hole,0), back=rect(f,hole,-depth);
    for(let j=0;j<4;j++) k.quad(front[j],front[(j+1)%4],back[(j+1)%4],back[j],j%2===0 ? jamb : WALL_BRICK);
  }
  lineOpening(strip,reveal);
  lineOpening(display,.84);
  const [t,y,w,h]=strip;
  surface(k,f,t,y,w,h,-reveal,liner);
  for(let i=0;i<5;i++) {
    const x=t+.07+i*(w-.14)/5, pane=(w-.14)/5-.047;
    surface(k,f,x,y+.06,pane,h-.18,-reveal+.035,i%2===0 ? VISION : CW);
    surface(k,f,x,y+.06,pane,.24,-reveal+.041,'glass:#364849');
  }
  // Slender jointed edge in front of the smooth soffit.
  const joints=Math.ceil(w/.30);
  for(let i=0;i<joints;i++) k.boxF(f,t+i*w/joints,y+h-.014,w/joints-.008,.114,-.02,.031,jamb);

  const [bt,by,bw,bh]=display, division=7.39, projection=.78;
  surface(k,f,bt,by,bw,bh,-.80,'glass:#36484a');
  for(let i=0;i<2;i++) surface(k,f,bt+.05+i*bw/2,division+.03,bw/2-.09,by+bh-division-.11,-.36,i ? VISION : CW);
  k.boxF(f,bt,division-.10,bw,.10,-.78,-.29,fin);
  k.boxF(f,bt,by,bw,.33,-.82,projection,ALLOY);
  k.boxF(f,bt+.12,by+.33,bw-.24,.15,-.69,projection-.12,liner);
  // Interior back, ceiling and framing stay visible through three sides of the display.
  for(const station of [.18,bw*.5,bw-.18]) k.boxF(f,bt+station-.03,by+.45,.06,division-by-.45,-.74,-.63,ALLOY);
  k.boxF(f,bt,division-.045,bw,.045,-.30,projection-.014,fin);
  surface(k,f,bt,by+.33,bw,division-by-.33,projection,clear);
  for(const x of [bt,bt+bw]) {
    k.quad(k.at(f,x,by+.33,projection),k.at(f,x,division,projection),k.at(f,x,division,-.28),k.at(f,x,by+.33,-.28),clear);
    k.boxF(f,x-.025,by+.33,.05,division-by-.33,projection-.04,projection+.015,fin);
  }
  k.boxF(f,bt+bw*.50-.017,by+.33,.034,division-by-.33,projection-.02,projection+.017,fin);

  // Deep shadow at grade behind load-bearing piers and a single continuous pale soffit.
  k.quad(k.at(f,0,base,0),k.at(f,f.len,base,0),k.at(f,f.len,base,-1.38),k.at(f,0,base,-1.38),SMOOTH);
  surface(k,f,0,.04,f.len,base-.04,-1.35,DARKG);
  for(const [station,width] of [[.03,.57],[2.63,.84],[8.31,.89],[13.03,.81]]) {
    k.boxF(f,station,.04,width,base-.052,-1.28,-.06,WALL_BRICK);
  }
  for(let station=1.30;station<f.len;station+=1.55) k.boxF(f,station,.08,.045,base-.12,-1.34,-1.28,fin);

  function glazedReturn(face: Frame, bottom: number, top: number, landings: number[], back: number) {
    surface(k,face,0,bottom,face.len,top-bottom,back,'glass:#475d60');
    for(const level of landings) {
      k.boxF(face,.02,level,face.len-.04,.19,back+.03,.19,'paint:#687374');
      surface(k,face,.07,level+.20,face.len-.14,.33,back+.12,'paint:#84918c');
      if(level+1.34<top) {
        surface(k,face,.10,level+.56,face.len*.43,1.04,back+.04,'glass:#314346');
        k.boxF(face,.10,level+1.29,face.len-.20,.038,back+.28,back+.33,fin);
      }
    }
    for (const station of [.06,face.len*.49,face.len-.09]) {
      k.boxF(face,station,bottom,.045,top-bottom,back+.06,back+.16,ALLOY);
      k.boxF(face,station,bottom,.027,top-bottom,.30,.335,fin);
    }
    surface(k,face,0,bottom,face.len,top-bottom,.32,clear);
    for(const level of landings) k.boxF(face,0,level+.16,face.len,.042,.30,.345,fin);
    for(const station of [0,face.len]) k.quad(k.at(face,station,bottom,back),k.at(face,station,bottom,.32),
      k.at(face,station,top,.32),k.at(face,station,top,back),clear);
  }
  const east=k.edge(679.26,1254.79,679.25,1251.58,[1,0]);
  glazedReturn(east,.18,20.36,[.22,4.42,7.60,11.84,15.98,19.98],-.82);
  surface(k,east,0,.16,1.46,4.18,.35,'metal:#8d9692');
  // A slender transparent end is visible past the masonry arris on the north face.
  const cornerEnd=k.edge(679.57,1251.56,679.25,1251.56,[0,-1]);
  surface(k,cornerEnd,0,.18,cornerEnd.len,20.18,.002,clear);
  const step=k.edge(665.38,1251.60,663.58,1251.60,[0,-1]);
  glazedReturn(step,6.22,19.71,[6.24,11.84,15.98,19.36],-.78);
  surface(k,step,0,.05,step.len,6.16,-.45,WALL_BRICK);

  const west=k.edge(663.58,1250.90,656.89,1250.92,[0,-1]);
  const westLight: Opening=[1.80,7.65,2.80,2.04], slit: Opening=[1.04,12.05,.65,1.73];
  k.face(rect(west,[0,.04,west.len,14.96],0),WALL_BRICK,west.n,[rect(west,westLight,0),rect(west,slit,0)]);
  for(const hole of [westLight,slit]) {
    const front=rect(west,hole,0), back=rect(west,hole,-.26);
    for(let j=0;j<4;j++) k.quad(front[j],front[(j+1)%4],back[(j+1)%4],back[j],jamb);
    surface(k,west,...hole,-.26,VISION);
  }
  k.boxF(west,westLight[0]+westLight[2]*.5,westLight[1],.05,westLight[3],-.24,-.16,ALLOY);
  glazedReturn(west,15.02,19.70,[15.05,18.78],-.73);
  const nose=k.edge(659.50,1250.64,657.20,1250.64,[0,-1]);
  glazedReturn(nose,15.15,20.04,[15.18,19.54],-.12);
  k.boxF(nose,0,14.89,nose.len,.24,-.48,.39,jamb);
  const cheek=k.edge(656.89,1250.42,656.90,1253.53,[-1,0]);
  surface(k,cheek,0,0,cheek.len,20.4,0,WALL_BRICK);
  k.quad(k.at(west,0,19.70,-.76),k.at(west,west.len,19.70,-.76),
    k.at(west,west.len,19.70,-2.66),k.at(west,0,19.70,-2.66),ROOF);
  k.quad(k.at(step,0,19.71,-.80),k.at(step,step.len,19.71,-.80),
    k.at(step,step.len,19.71,-1.94),k.at(step,0,19.71,-1.94),ROOF);
  // Complete the short upper plate over the backed-off shell, up to the photographed roof edges.
  k.face([[656.89,1250.42],[657.20,1250.42],[657.20,1253.53],[656.89,1253.53]].map(([x,z])=>new Vector3(x,20.4,z)),ROOF);
  k.face([k.at(f,0,20.4,0),k.at(f,f.len,20.4,0),k.at(f,f.len,20.4,-1.92),k.at(f,0,20.4,-1.92)],ROOF);
}

const model: BuildingModel = {
  name: 'Bahen Centre for Information Technology',
  facades: [
    {label:'Chadwick street gable and landing', a:[680.20,1269.53],b:[680.35,1262.93],photos:4},
    {label:'Chadwick garden glazed return',a:[661.90,1272.95],b:[661.89,1279.33],photos:2},
    {label:'Garden south inner face',a:[661.82,1279.34],b:[671.44,1279.33],photos:2},
    {label:'Lot C external portal',a:[587.58,1369.45],b:[587.58,1377.40],photos:1},
    { label: 'B1 east (glass grid)', a: [677.30, 1317.52], b: [677.23, 1295.59], photos: 6 },
    { label: 'B1 south (slit windows)', a: [593.3, 1317.5], b: [677.3, 1317.5], photos: 3 },
    { label: 'B1 north', a: [677.3, 1293.5], b: [593.3, 1293.5], photos: 2 },
    { label: 'B1 west', a: [593.3, 1293.5], b: [593.3, 1317.5], photos: 1 },
    { label: 'Podium + entrance (St George)', a: [686.86, 1314.81], b: [686.73, 1279.38], photos: 6 },
    { label: 'Atrium entrance and suspended canopy', a: [684, 1323.53], b: [684, 1317.85], photos: 3 },
    { label: 'Entrance oriel (street face)', a: [688.06, 1317.85], b: [688.06, 1314.81], photos: 4 },
    { label: 'Entrance oriel (south return)', a: [684, 1317.85], b: [688.06, 1317.85], photos: 3 },
    { label: 'Entrance oriel (north return)', a: [688.06, 1314.81], b: [686.86, 1314.81], photos: 2 },
    { label: 'B1 east grid (south return)', a: [675.85, 1317.545], b: [677.30, 1317.545], photos: 2 },
    { label: 'B1 east grid (north return)', a: [677.23, 1295.59], b: [670.12, 1295.60], photos: 1 },
    { label: 'B1 north stair screen', a: [670.36, 1293.44], b: [662.18, 1293.44], photos: 1 },
    { label: 'North wing (upper St George bays)', a: [677.23, 1295.59], b: [677.17, 1279.40], photos: 2 },
    { label: 'North wing', a: [665.38, 1251.60], b: [679.25, 1251.58], photos: 1 },
    { label: 'West block + drums (south/west)', a: [591.0, 1353.6], b: [636.0, 1362.9], photos: 3 },
  ],
  views: [
    { label: 'SV 33 St George St, Aug 2026, h255 p25 fov90', lat: 43.6596687, lon: -79.3966122, heading: 255, pitch: 25, fov: 90, eye: 2.5, ref: '../map-pipeline/reference/photos/bahen-centre/st_Aug-2026_h255_p25_006.jpg' },
    { label: 'TSA photo, elevated from the SE across St George', cam: [738.553, 23.271, 1358.733], look: [718.626, 19.865, 1333.696], fov: 54.376, imageSize: [900,676], ref: '../map-pipeline/reference/photos/bahen-centre/web/web2_s.jpg' },
    { label: 'Entrance, winter (web5)', cam: [695.743, 1.494, 1326.279], look: [673.504, 11.261, 1303.27], fov: 65.997, imageSize: [800,533], ref: '../map-pipeline/reference/photos/bahen-centre/web/web5_s.jpg' },
    { label: 'Earth from SE', earth: EARTH(43.65963554, -79.39719834, 136.35, 113.13, -55.86, 69.21), ref: '../map-pipeline/reference/photos/bahen-centre/earth/ge_2024-05_h-56_t69_se.jpg' },
    { label: 'Earth from S', earth: EARTH(43.659628, -79.397455, 121.0, 248.9, 345.75, 73.53), ref: '../map-pipeline/reference/photos/bahen-centre/earth/ge_2024-05_from-S_h344_t72.jpg' },   // URL params were the requested ones; camera re-fitted to B1's 4 roof corners (<4 px)
    { label: 'Earth from SW', earth: EARTH(43.65923319, -79.39739267, 145.31, 162.41, 42.11, 72), ref: '../map-pipeline/reference/photos/bahen-centre/earth/ge_2024-05_from-SW_h42_t72.jpg' },
    { label: 'Earth from N', earth: EARTH(43.659628, -79.397455, 125.7, 212, 166, 72), ref: '../map-pipeline/reference/photos/bahen-centre/earth/ge_2024-05_from-N_h166_t72.jpg' },
    { label: 'Earth from NE', earth: EARTH(43.659628, -79.397455, 125.7, 212, 225, 60), ref: '../map-pipeline/reference/photos/bahen-centre/earth/ge_2024-05_from-NE_h225_t60.jpg' },
    { label: 'Earth top-down', earth: EARTH(43.659628, -79.397455, 110, 230, 343.8, 0.5), ref: '../map-pipeline/reference/photos/bahen-centre/earth/ge_2024-05_top_h344_t0.jpg' },
    { label: 'St George from the northeast, Sabrerider (2006)', cam: [726.53, 1.7, 1262.549], look: [703.002, 10.256, 1284.238], fov: 40.085, ref: 'https://commons.wikimedia.org/wiki/File:Bahen_Front_View.jpg' },
    { label: 'Russell street edge, looking south at the stepped north end', cam: [667,1.70,1233], look: [667,8.8,1252], fov: 75, imageSize: [900,650] },
    { label: 'Russell east approach, driver eye', cam: [689,1.30,1238], look: [668,7,1254], fov: 70, imageSize: [900,650] },
    { label: 'St George arcade, northbound driver eye', cam: [700,1.30,1336], look: [686,4.8,1314], fov: 65, imageSize: [900,650] },
    { label: 'North garden, 14.10 m return from the east', cam: [688,1.70,1271], look: [671,8.6,1263], fov: 80, imageSize: [900,650] },
    { label: 'Russell intersection, May 2019 identification view', lat: 43.6605996, lon: -79.3969912, heading: 200, pitch: 10, fov: 90, eye: 2.5, imageSize: [800,775], ref: '../map-pipeline/reference/photos/bahen-centre/st_May-2019_h200_p10_018.jpg' },
    { label: 'College lane past Fields and Koffler, looking north', cam: [624,1.7,1410], look: [626,13.2,1356], fov: 52, imageSize: [725,900], ref: '../map-pipeline/reference/photos/bahen-centre/web/web1_s.jpg' },
    { label: 'South court near Fields, louvre and entrance', cam: [608,1.7,1375], look: [611,9.2,1353.6], fov: 75, imageSize: [800,700] },
    { label: 'St George facing north wing and retained house', cam: [704,1.7,1265], look: [679,9.3,1263], fov: 60, imageSize: [800,800] },
    { label: 'Service court behind steam plant, B1 north glazing', cam: [617,1.7,1278], look: [623,25,1293.5], fov: 72, imageSize: [800,800] },
    { label: 'Russell and St George · supplied portrait, northeast approach', cam: [711.890,1.70,1214.523], look: [692.614,2.394,1237.500], fov: 42.703, imageSize: [640,956], ref: '../map-pipeline/reference/photos/bahen-centre/north-and-st-george/user-russell-corner.png' },
    { label: 'Russell upper inset · masonry and soffit inspection', cam: [682.9,15.7,1244.0], look: [676.40,17.44,1251.55], fov: 10, imageSize: [916,552] },
    { label: 'Russell upper inset · detail from portrait eye', cam: [711.890,1.70,1214.523], look: [691.987,10.645,1235.110], fov: 3.945, imageSize: [916,552], ref: '../map-pipeline/reference/photos/bahen-centre/north-and-st-george/user-russell-brick.png' },
    { label: 'Russell north sidewalk opposite the full frontage', cam: [669,1.70,1229.50], look: [668,9.7,1251.57], fov: 74, imageSize: [900,650] },
    {"label": "Chadwick · university library street front", "cam": [696, 1.72, 1259.5], "look": [678.6, 6.3, 1267], "fov": 64, "imageSize": [800, 533], "ref": "https://exhibits.library.utoronto.ca/files/fullsize/4b94922fe5d41816173c767e1fada86d.jpg"},
    {"label": "Chadwick · university garden and glazed join", "cam": [693, 1.7, 1268], "look": [671.8, 6.2, 1270], "fov": 71, "imageSize": [746, 420], "ref": "https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT5033_20140620_BahenCentre_4416-746x420.jpg"},
    {"label": "Russell · winter view to Chadwick", "cam": [707.7, 1.72, 1228.8], "look": [678.1, 11.6, 1262.9], "fov": 62, "imageSize": [640, 480], "ref": "https://w.tboake.com/sustain_casestudies/bahen/Dscn2858.jpg"},
    {"label": "Faculty · retained house and northeast corner", "cam": [692.6, 1.65, 1245.8], "look": [678.3, 10.8, 1263.6], "fov": 67, "imageSize": [465, 680], "ref": "https://www.engineering.utoronto.ca/wp-content/uploads/sites/28/2024/12/18013-UofT-Engineering_Final-Book-LowRes-3.pdf#page=61"},
    {"label": "College court · louvre block entrance bank", "cam": [603, 1.65, 1381.5], "look": [610.6, 8.3, 1354.3], "fov": 67, "imageSize": [640, 480], "ref": "https://w.tboake.com/sustain_casestudies/bahen/13.jpg"},
    {"label": "Lot C · exterior portal from Huron", "cam": [550.5, 1.67, 1372.6], "look": [588.4, 2.62, 1373.4], "fov": 43, "imageSize": [800, 534], "ref": "https://transportation.utoronto.ca/wp-content/uploads/213-Huron-St.jpg"},
    {"label": "College approach · drum and recessed door bank", "cam": [618, 1.7, 1395.7], "look": [623, 15.3, 1357], "fov": 57, "imageSize": [585, 850], "ref": "https://www.acotoronto.ca/images/buildings/Large/BahenCentre3.jpg"},
    {"label": "Chadwick front below street canopy", "cam": [688.4, 1.65, 1259.8], "look": [678.9, 6.45, 1266.1], "fov": 81, "imageSize": [800, 533], "ref": "https://exhibits.library.utoronto.ca/files/fullsize/4b94922fe5d41816173c767e1fada86d.jpg"},
    {"label": "Chadwick south cheek and garden doors", "cam": [689, 1.7, 1274.8], "look": [674, 6.5, 1267.9], "fov": 73, "imageSize": [746, 420], "ref": "https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT5033_20140620_BahenCentre_4416-746x420.jpg"},
    {"label": "College ground doors and service leaf", "cam": [604.2, 1.7, 1367.4], "look": [611, 4.9, 1353.6], "fov": 63, "imageSize": [640, 480], "ref": "https://w.tboake.com/sustain_casestudies/bahen/13.jpg"},
    {"label": "Huron sidewalk approach to Lot C head and jambs", "cam": [562.8, 1.68, 1370.75], "look": [587.58, 2.11, 1373.5], "fov": 39, "imageSize": [800, 534], "ref": "https://transportation.utoronto.ca/wp-content/uploads/213-Huron-St.jpg"},
  ],
  build(k) {
    chadwickHouse(k);
    gardenJoin(k);
    lotCPortal(k);
    // ================= volumes =================
    towerShell(k);
    k.prism([
      [653.1,1293.5],[653.74,1278.49],[654.24,1278.49],[654.24,1279.43],[656.49,1279.43],
      [656.42,1253.55],[678.37,1253.55],[678.37,1254.79],[679.81,1254.79],[679.83,1261.18],
      [679.29,1261.18],[679.29,1261.83],[661.75,1261.86],[661.79,1272.88],[661.80,1275.69],
      [661.67,1275.69],[661.68,1279.42],[677.17,1279.40],[677.23,1295.59],
      [670.12,1295.60],[670.11,1293.5]
    ],0,20.4,WALL_BRICK,ROOF);
    // City part 959 is a lower L-shaped ledge on the garden side of part 960.
    k.prism([[662.6,1271.6],[662.2,1271.6],[662.2,1272.5],[661.79,1272.51],
      [661.75,1261.86],[678.99,1261.83],[680.16,1261.83],[680.19,1262.90],
      [662.91,1262.70],[662.60,1271.29]],0,14.10,WALL_BRICK,ROOF);
    podiumFront(k);
    const B5 = { cx: (624.3 + 642.3) / 2, cz: (1317.5 + 1356) / 2, w: 18, d: 1356 - 1317.5 };
    k.box(B5, 0, 33.5, WALL_BRICK, ROOF);
    const WX = 591.0, ZS = 1353.6, ZM = 1342.0, FH = 19.5, BH = 28.5;
    k.box({ cx: (WX + 616) / 2, cz: (1317.5 + ZM) / 2, w: 616 - WX, d: ZM - 1317.5 }, 0, BH, WALL_BRICK, ROOF);              // back (taller) part
    k.box({ cx: (WX + 616) / 2, cz: (ZM - 0.04 + ZS) / 2, w: 616 - WX, d: ZS - ZM + 0.04 }, 0, FH, WALL_BRICK, ROOF);     // front part (4 cm overlap, no shared plane)
    drum(k, 619.6, 1325.5, 8.4, 36.5);
    halfDrum(k, 626.0, 1354.5, 8.4, 629.4, 37.5);
    const G = k.edge(629.4 + OFF, 1362.9, 629.4 + OFF, 1356, [1, 0]);               // glazed strip on the flat east face
    k.boxF(G, 1.2, 0.8, 4.5, 36.0, -0.08, 0.0, CW);
    for (let i = 0; i <= 4; i++) k.boxF(G, 1.2 + (4.5 * i) / 4 - 0.06, 0.8, 0.12, 36.0, 0.0, 0.25, WHITE);
    for (let y = 0.8; y < 36.8; y += 3.6) k.boxF(G, 1.14, y - 0.06, 4.62, 0.12, 0.0, 0.25, WHITE);
    // atrium: low glass-walled strip with a green glass skylight ridge
    const A = { cx: (642.3 + 677.2) / 2, cz: (1317.5 + 1322.6) / 2, w: 677.2 - 642.3, d: 1322.6 - 1317.5 };   // stops at the podium (no shared wall)
    k.box(A, 0, 14.9, WALL_BRICK, ROOF);
    k.gable(A, 14.9, 16.4, GREEN, 'glass:#9db8c2', 0.1);
    for (let x = 643; x < 677; x += 2.4) k.box({ cx: x, cz: A.cz, w: 0.12, d: A.d + 0.2 }, 14.9, 16.45, MULL);

    // ================= B1 tall block =================
    // The last seven metres of the tower return follow the City's 2.15 m notch.
    const T = k.edge(677.30,1317.52,677.23,1295.59,[1,0]);
    officeWall(k,T,13.45,32.80,7,5);
    k.boxF(T,0,32.8,T.len,5.4,.04,.16,WALL_BRICK);
    const southCorner=k.edge(675.85,1317.545,677.30,1317.545,[0,1]);
    officeWall(k,southCorner,13.45,32.80,1,5);
    const northReturn=k.edge(677.23,1295.59,670.12,1295.60,[0,-1]);
    // Pale return with a deep, dark vertical strip near the recessed stair wall.
    surface(k,northReturn,0,20.43,northReturn.len,17.77,.04,WALL_BRICK);
    k.boxF(northReturn,5.42,20.50,1.32,14.2,.06,.11,DARKG);
    for (let y=21; y<34.7; y+=1.86) k.boxF(northReturn,5.42,y,1.32,.065,.11,.17,ALLOY);

    const S1 = k.edge(593.3, 1317.5 + OFF, 677.3, 1317.5 + OFF, [0, 1]);           // south: slit windows (Earth S)
    const cols = Math.round(S1.len / 2.4);
    for (let f = 0; f < 9; f++) for (let c = 0; c < cols; c++) if (c * (S1.len / cols) + 593.3 < 636) k.window(S1, c * (S1.len / cols) + 0.85, 2.0 + f * 3.6, 0.7, 2.7, { glass: CW, frame: MULL });
    // x 636-650: plain cream with a few small windows; x 650-677.3: framed louvred curtain wall 15.8-32 m (Earth S)
    for (const x of [638.5, 643.5, 648]) for (const y of [20, 24, 28]) k.window(S1, x - 593.3, y, 1.2, 1.2, { glass: CW, frame: MULL });
    louvre(k, k.edge(650, 1317.5 + OFF, 669.8, 1317.5 + OFF, [0, 1]), 15.8, 32.0, 3.5);
    for (let y=15.2; y<33; y+=3.87) k.boxF(S1,671.1-593.3,y,2.15,.56,.035,.08,DARKG);
    k.boxF(S1, 0, 34.6, S1.len, 0.25, 0, 0.12, SMOOTH);
    // City 956 repeats at 8.98 m; Fig. 13 shows a narrow clerestory over the
    // offset square light. The plant hides the lower service elevation.
    const service=k.edge(653.1,1293.45,593.3,1293.5,[0,-1]);
    for(let bay=0;bay<6;bay++) for(const sill of [21.2,25.05,28.9,32.75]){
      const start=2.2+bay*8.98;
      k.window(service,start,sill+2.0,7.50,.72,{glass:DARKG,frame:ALLOY,panes:[4,1]});
      k.window(service,start+.15,sill,1.95,1.42,{glass:VISION,frame:ALLOY,panes:[2,1]});
    }
    drawWindowFacades(k, {width:1.3,height:1.1,options:{glass:CW,frame:MULL}}, b1Windows);
    k.boxF(S1, -0.2, 38.35 - 0.65, S1.len + 0.4, 0.65, -0.05, 0.25, SMOOTH);
    // roof: solar panel rows (Earth top-down) and a few rooftop units
    for (let z = 1295.5; z < 1316; z += 2.4) for (let x = 596; x < 675; x += 6.2) k.box({ cx: x + 2.8, cz: z, w: 5.6, d: 1.7 }, 38.25, 38.55, PV);
    for (const [x, z] of [[600, 1300], [612, 1312], [640, 1301]]) k.box({ cx: x, cz: z, w: 3.2, d: 2.4 }, 38.6, 40.0, MECH, MECH);

    // ================= B5 ribbons; B8 louvred grid over a solid base (Earth S, SW) =================
    ribbons(k, k.edge(624.3 - OFF, 1317.5, 624.3 - OFF, 1356, [-1, 0]), 0, 8, 4.3);
    ribbons(k, k.edge(642.3 + OFF, 1356, 642.3 + OFF, 1322.6, [1, 0]), 0, 8, 4.3);
    const BS = k.edge(629.4, 1356 + OFF, 642.3, 1356 + OFF, [0, 1]);                // B5 south end: one column of punched windows
    for (let f = 0; f < 8; f++) k.window(BS, 2.6, 2.2 + f * 4.0, 1.2, 2.2, { glass: CW, frame: MULL });
    for (const [F, h] of [[k.side(B5, '+x'), 33.5], [k.side(B5, '-x'), 33.5]] as [Frame, number][]) k.boxF(F, -0.2, h - 0.6, F.len + 0.4, 0.75, -0.05, 0.25, SMOOTH);
    const S8 = k.edge(WX, ZS + OFF, 616, ZS + OFF, [0, 1]);                         // front part, south
    // Fig. 15 shows the court entrance under the last louvre bays.
    for(const t of [2.0,6.1,10.2]) k.window(S8,t,4.8,.92,1.45,{glass:VISION,frame:ALLOY});
    k.window(S8,9.9,.07,1.9,2.55,{glass:OPAL,frame:FRAME});
    for(let i=0;i<4;i++) {
      const t=16.20+i*2.10;
      k.window(S8,t,.09,2.02,2.58,{glass:DARKG,frame:ALLOY,panes:[2,1]});
      surface(k,S8,t,2.82,2.02,3.86,.06,VISION);
      for(const y of [3.6,4.55,5.5,6.45]) k.boxF(S8,t,y,2.02,.08,.075,.22,ALLOY);
    }
    courtThresholds(k,S8);
    louvre(k, S8, 7.0, FH - 0.7, 3.5);
    const W8 = k.edge(WX - OFF, ZS, WX - OFF, ZM, [-1, 0]);                          // front part, west
    baseWindows(k, W8, 3.2, [1.3, 4.8]);
    louvre(k, W8, 7.0, FH - 0.7, 3.5);
    const SB = k.edge(WX, ZM + OFF, 616, ZM + OFF, [0, 1]);                          // back part, south (above the front roof)
    louvre(k, SB, FH + 0.3, BH - 0.7, 3.5);
    const WB = k.edge(WX - OFF, ZM, WX - OFF, 1317.5, [-1, 0]);                      // back part, west
    baseWindows(k, WB, 3.2, [1.3, 4.8]);
    louvre(k, WB, 7.0, BH - 0.7, 3.5);
    for (const F of [S8, W8, SB, WB]) { const top = F === S8 || F === W8 ? FH : BH; k.boxF(F, -0.2, top - 0.7, F.len + 0.4, 0.75, -0.05, 0.25, SMOOTH); }

    // ================= north wing (five storeys at the Russell / St George corner) =================
    const N = k.edge(677.23,1295.59,677.17,1279.40,[1,0]);
    officeWall(k,N,13.08,20.10,4,2);
    k.boxF(N,0,20.10,N.len,.30,.05,.17,SMOOTH);
    russellFront(k);
    const punched={glass:VISION,frame:ALLOY,surround:FRAME,sw:.13,proj:.19};
    const eastCheek=k.edge(679.83,1261.18,679.81,1254.79,[1,0]);
    officeWall(k,eastCheek,13.15,20.22,2,2);
    k.window(eastCheek,.6,5.2,2.15,2.2,punched);
    k.window(eastCheek,.68,.21,2.04,2.4,{glass:DARKG,frame:ALLOY,panes:[2,1]});
    k.window(eastCheek,3.32,.79,2.42,.64,{glass:DARKG,frame:ALLOY,panes:[2,1]});
    entrance(k);
  },
};
export default model;
