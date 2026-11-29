import { laboratoryPane } from '../kit/laboratoryGlass';
import { facadeInscription } from '../kit/facadeInscription';
import type { Frame, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';
import { buildMedicalSciencesExtension } from './medical-sciences-extension';
import { buildNorthTowerPanels, drawTowerPanelRibs } from './medical-sciences-tower-panels';
import { buildTemertyWindows } from './medical-sciences-temerty';

// Baked City ring edges, in game metres. See the numbered parts and source figures in the model log.
const north: V2 = [0, -1], west: V2 = [-1, 0], south: V2 = [0, 1], east: V2 = [1, 0];
function run(label: string, a: V2, b: V2, out: V2, photos: number) { return { label, a, b, out, photos }; }
const auditorium = [
  run('Macleod Auditorium, north panel', [1012.36,1208.04], [981.63,1208.26], north, 1),
  run('Macleod Auditorium, west projection', [981.63,1208.26], [981.76,1222.42], west, 2),
  run('Macleod Auditorium, west setback', [984.26,1222.40], [984.32,1228.74], west, 2),
  run('Macleod Auditorium, west return', [986.32,1228.72], [986.32,1234.68], west, 2),
  run('Macleod Auditorium, south fins facing terrace', [986.32,1234.68], [1013.7,1234.63], south, 1),
];
const auditoriumReturns = [
  run('Macleod Auditorium, first glazed return', [981.76,1222.42], [984.26,1222.40], south, 1),
  run('Macleod Auditorium, second glazed return', [984.32,1228.74], [986.32,1228.72], south, 1),
];
const hallEast = [
  run('Macleod Auditorium, short south step', [1013.70,1234.63], [1013.70,1234.28], east, 1),
  run('Macleod Auditorium, blank south end', [1013.70,1234.28], [1020.02,1234.24], south, 1),
  run('Macleod Auditorium, southeast cheek', [1020.02,1234.24], [1019.98,1229.89], east, 1),
];
const wing = run('West laboratories and stair, north face', [961.10,1231.12], [905.17,1231.52], north, 2);
// City part 924, edge 19, read from the west corner toward the lane.
const wingSouth = run('West laboratories, south third-floor window run', [905.70,1303.11], [942.94,1302.59], south, 2);
const wingCorners = [
  run('West laboratories, northwest ribbon return', [905.17,1231.52], [905.21,1236.23], west, 2),
  run('West laboratories, southwest ribbon return', [905.70,1303.11], [905.64,1297.29], west, 2),
  run('West laboratories, southwest corner ribbon', [905.64,1297.29], [901.17,1297.33], south, 2),
];
const wingBalconies = run('West laboratories, central west balconies', [900.83,1260.26], [900.93,1270.26], west, 1);
const wingWestPanels = [
  run('West laboratories, west wall north of balconies', [900.69,1244.26], [900.83,1260.26], west, 1),
  run('West laboratories, west wall south of balconies', [900.93,1270.26], [901.09,1288.26], west, 1),
];
const plant = run('West wing upper block, north face', [948.73,1242.56], [917.17,1242.39], north, 1);
const plantEnd = run('West wing upper block, visible east cheek', [948.76,1250.56], [948.73,1242.56], east, 1);
const entrance = run('Circle entrance canopy', [986.34,1230.94], [961.32,1231.12], north, 3);
const lobby = run('Circle lobby, upper glazing', [986.32,1234.68], [961.2,1234.23], north, 3);
const circleDoors = run('Circle entrance, public door bank and soffit', [984.64,1230.9522], [962.12,1231.1142], north, 3);
const towers = [
  run('Laboratory towers, west step facing Circle', [989.98,1267.75], [950.85,1267.98], north, 3),
  run('Laboratory towers, middle step facing Circle', [1026.79,1275.82], [992.56,1276.16], north, 3),
];
const park = run('Queen’s Park Crescent, north end of east elevation', [1073.4,1299.74], [1073.31,1286.62], east, 1);
const parkReturn = run('Welcome Path east approach, lower north return', [1073.31,1286.62], [1052.20,1286.8293], north, 1);
const parkCore = run('Queen’s Park projecting bay, visible north end', [1076.55,1304.99], [1076.42,1299.69], east, 1);
const courtGlazing = run('Middle laboratory tower, courtyard ground glazing', [1005.20,1276.04], [1026.37,1275.82], north, 1);
const laneShoulder = run('West laboratory tower, upper lane-facing return', [950.99,1293.20], [951.07,1306.34], west, 1);
const laneBase = run('West laboratory tower, lane plinth relief', [942.95,1306.40], [951.07,1306.34], south, 1);
const laneBaseReturn = run('West laboratory tower, lane plinth west return', [942.94,1302.59], [942.95,1306.40], west, 1);
const laneCorner = run('West laboratory tower, south corner relief', [951.31,1306.34], [956.10,1306.28], south, 1);
const linkGlazing = run('Donnelly connection, south ground glazing', [1007.20,1331.10], [1020.21,1331.00], south, 1);
const linkReturn = run('Donnelly connection, southeast glazed return', [1022.29,1329.49], [1031.47,1322.14], south, 1);
const eastTowerSouth = run('East laboratory tower, south glazed base and upper bays', [1034.79,1325.34], [1067.50,1324.88], south, 2);
const stone = 'concrete:#e6ddd0', carved = 'concrete:#c8c0b2', reveal = 'paint:#514f48';
const glass = 'glass:#607479', metal = 'paint:#444c4d', joint = 'paint:#908c83';
const report = 'https://www.toronto.ca/legdocs/mmis/2025/pb/bgrd/backgroundfile-259202.pdf';

export default {
  name: 'Medical Sciences Building', overlay: true,
  facades: [
    ...auditorium, ...auditoriumReturns, wing, plant, plantEnd, entrance, lobby, ...towers, park, parkCore, wingSouth,
    ...hallEast, ...wingCorners, wingBalconies, ...wingWestPanels, courtGlazing, laneShoulder, laneBase,
    laneBaseReturn, laneCorner, linkGlazing, linkReturn, eastTowerSouth, circleDoors, parkReturn,
  ],
  views: [{
    label: 'Circle from northwest, Bahga 2018, fitted at 960 × 640',
    cam: [964.75,1.66,1173.30], look: [970.00,4.53,1233.00], fov: 60.75,
    ref: '../map-pipeline/reference/photos/medical-sciences-building/web/bahga-northwest.jpg',
    imageSize: [960,640],
  }, {
    label: 'Circle entrance plaza, Bahga 2018, fitted at 960 × 640',
    cam: [958.85,1.71,1208.43], look: [984.58,-1.24,1262.55], fov: 75.46,
    ref: '../map-pipeline/reference/photos/medical-sciences-building/web/bahga-plaza.jpg',
    imageSize: [960,640],
  }, {
    label: 'West laboratories from the south lane, ERA 2023, figure 14',
    cam: [933.24,6.69,1315.55], look: [916.43,6.97,1257.95], fov: 107.72,
    ref: report + '#page=37',
    imageSize: [768,457],
  }, {
    label: 'West laboratories from King’s College Road, ERA 2023, figure 13',
    cam: [844.75,1.70,1266.25], look: [900.90,9.40,1266.25], fov: 60,
    ref: report + '#page=37', imageSize: [768,460],
  }, {
    label: 'Macleod Auditorium from the terrace, Heritage Planning 2025, figure 11',
    cam: [1024,2.40,1252], look: [1005,7.10,1234], fov: 80,
    ref: report + '#page=36', imageSize: [650,442],
  }, {
    label: 'Middle laboratory tower from the court, Heritage Planning 2025, figure 15',
    cam: [1011.60,1.90,1250], look: [1011.60,14.30,1276], fov: 58,
    ref: report + '#page=38', imageSize: [410,547],
  }, {
    label: 'Laboratory tower returns from King’s College Road, Heritage Planning 2025, figure 17',
    cam: [909,2.00,1318], look: [969,10.50,1313], fov: 75,
    ref: report + '#page=39', imageSize: [435,485],
  }, {
    label: 'East laboratory tower and Donnelly link from the south, Heritage Planning 2025, figure 20',
    cam: [1082,2.20,1340], look: [1040,9.75,1323], fov: 61,
    ref: report + '#page=40', imageSize: [587,393],
  }, {
    label: 'Temerty Plaza, present entrance and canopy · Heritage Planning 2025, Figure 8',
    cam: [947.455,2.168,1187], look: [955.590,5.604,1204.945], fov: 47.457,
    ref: report + '#page=34', imageSize: [887,636],
  }, {
    label: 'Macleod west steps and tall slit returns · Heritage Planning 2025, Figure 10',
    cam: [965.028,1.706,1228], look: [983.514,5.273,1221.252], fov: 62.848,
    ref: report + '#page=35', imageSize: [885,656],
  }, {
    label: 'West laboratory lower ribbons from Temerty Plaza · Heritage Planning 2025, Figure 12',
    cam: [960.923,1.408,1188.789], look: [949.895,4.718,1205.142], fov: 44.960,
    ref: report + '#page=36', imageSize: [838,564],
  }, {
    label: 'Lower east corner and the public Welcome Path approach · Temerty Medicine, December 2024',
    cam: [1092.004,1.00,1277.757], look: [1073.809,3.751,1285.592], fov: 57.157,
    ref: 'https://temertymedicine.utoronto.ca/sites/default/files/styles/scale_width_1750/public/assets/news/image/20241216_MSB_IMG_0076.jpg?itok=rzPW3Oqa',
    imageSize: [1750,984],
  }, {
    label: 'Queen’s Park, east tower and upper relief · Heritage Planning 2025, Figure 16',
    cam: [1159.111,2.5,1296.957], look: [1139.371,5.619,1296.168], fov: 21.433,
    ref: report + '#page=38', imageSize: [410,547],
  }, {
    label: 'Macleod west stepped panels · Heritage Planning 2025, Figure 10',
    cam: [964.634,2.4,1230], look: [982.572,5.691,1221.791], fov: 58.317,
    ref: report + '#page=35', imageSize: [885,656],
  }],
  build(k) {
    function frame(r: typeof wing, endLap=0) {
      const f = k.edge(...r.a, ...r.b, r.out);
      f.o.addScaledVector(f.n, 0.45);
      f.o.addScaledVector(f.u,-endLap);
      f.len+=2*endLap;
      return f;
    }
    // Thin facing panels. Structural projections, soffits and piers have their own returns.
    function panel(f: Frame, t: number, y: number, w: number, h: number, d: number, mat: string) {
      k.quad(k.at(f,t,y,d), k.at(f,t+w,y,d), k.at(f,t+w,y+h,d), k.at(f,t,y+h,d), mat, f.n);
    }
    function ashPanels(f: Frame, start: number, y: number, width: number, height: number, cols: number, rows: number, facing=stone) {
      panel(f,start,y,width,height,0,joint);
      const w = width / cols, h = height / rows;
      for (let i=0; i<cols; i++) for (let j=0; j<rows; j++) {
        panel(f,start+i*w+0.014,y+j*h+0.014,w-0.028,h-0.028,0.045,facing);
      }
    }
    // Broken raised and recessed rectangular ribs abstract the cast panels visible in the photographs.
    function relief(f: Frame, t: number, y: number, w: number, h: number, depth: number, cells: number) {
      k.boxF(f,t,y,w,h,depth,depth+0.12,carved);
      const pitch = w / cells;
      for (let i=0; i<cells; i++) {
        const left=t+(i+0.10)*pitch, bottom=y+h*(i%2 ? 0.12 : 0.25);
        const rib=Math.min(0.13, pitch*0.12);
        k.boxF(f,left,bottom,rib,y+h*0.93-bottom,depth+0.12,depth+0.22,stone);
        k.boxF(f,left+rib,y+h*0.93-rib,pitch*0.56,rib,depth+0.12,depth+0.22,stone);
        k.boxF(f,left+pitch*0.48,y+h*0.06,rib,h*0.58,depth+0.12,depth+0.20,stone);
      }
    }
    function ribbon(f: Frame, t: number, y: number, w: number, h: number, panes: number, depth=0.08, glazing=glass) {
      const step=w/panes;
      panel(f,t,y,w,0.065,depth+0.04,metal);
      panel(f,t,y+h-0.065,w,0.065,depth+0.04,metal);
      for (let i=0; i<panes; i++) {
        const left=t+i*step;
        panel(f,left,y+0.065,0.046,h-0.13,depth+0.04,metal);
        if (glazing==='labGlassLow') laboratoryPane(k,f,left+.046,y+.065,step-.092,h-.13,depth,true);
        else panel(f,left+0.046,y+0.065,step-0.092,h-0.13,depth,glazing);
        panel(f,left+step-0.046,y+0.065,0.046,h-0.13,depth+0.04,metal);
      }
    }
    function recessedRibbon(f: Frame, t: number, y: number, w: number, h: number, panes: number, depth: number, glazing=glass) {
      ribbon(f,t,y,w,h,panes,depth,glazing);
      const opening=k.outline(t,y,w,h);
      for (const [i,a] of opening.entries()) {
        const b=opening[(i+1)%opening.length];
        const inward=f.u.clone().multiplyScalar(a[1]-b[1]).setY(b[0]-a[0]);
        k.quad(k.at(f,...a,.045),k.at(f,...b,.045),
          k.at(f,...b,depth),k.at(f,...a,depth),carved,inward);
      }
    }
    function faceWithOpenings(f: Frame, y: number, h: number, openings: V2[][]) {
      const rect=k.outline(0,y,f.len,h);
      const points=(loop: V2[])=>loop.map(([t,y])=>k.at(f,t,y,.045));
      k.face(points(rect),stone,f.n,openings.map(points));
    }
    function join(f: Frame, t: number, g: Frame, u: number, lo: number, hi: number) {
      const a=k.at(f,t,lo,.045), b=k.at(g,u,lo,.045);
      k.quad(a,b,b.clone().setY(hi),a.clone().setY(hi),stone,f.n.clone().add(g.n));
    }

    // Macleod's stepped sides are flush precast, with vertical glazing in the returns.
    const auditoriumNorth=frame(auditorium[0]);
    const light=k.outline(23.82,1.58,2.71,8.45);
    faceWithOpenings(auditoriumNorth,0,12.61,[light]);
    join(auditoriumNorth,auditoriumNorth.len,frame(auditorium[1],.45),0,0,12.61);
    recessedRibbon(auditoriumNorth,23.82,1.58,2.71,8.45,1,-.22,'paint:#394a47');
    for (const y of [3.86,6.94]) k.boxF(auditoriumNorth,23.82,y,2.71,.17,-.22,-.10,metal);
    // Keep panel joints within the blank surround, clear of the photographed light.
    for (const [u,w] of [[0,23.82],[26.53,auditoriumNorth.len-26.53]]) {
      for(let t=u+1.08;t<u+w-.12;t+=1.10) panel(auditoriumNorth,t,.03,.014,12.52,.051,joint);
    }
    for(const y of [3.16,6.31,9.46]) {
      panel(auditoriumNorth,0,y,23.82,.018,.052,joint);
      panel(auditoriumNorth,26.53,y,auditoriumNorth.len-26.53,.018,.052,joint);
    }
    for (const r of auditorium.slice(1,4)) {
      const f=frame(r,0.45);
      ashPanels(f,0,0,f.len,12.61,Math.max(1,Math.round(f.len/2.3)),4);
    }
    for (const [i,r] of auditoriumReturns.entries()) {
      const f=frame(r), t=0.42, width=i===0 ? .68 : .53;
      const sill=1.20, height=i===0 ? 8.58 : 8.94;
      faceWithOpenings(f,0,12.61,[k.outline(t,sill,width,height)]);
      recessedRibbon(f,t,sill,width,height,1,-.19,'paint:#38454a');
      for (const end of [0,f.len]) {
        const neighboringFace=frame(auditorium[i+(end>0 ? 2 : 1)],0.45);
        join(f,end,neighboringFace,end>0 ? .45 : neighboringFace.len-.45,0,12.60);
      }
    }
    const southHall=frame(auditorium[4]);
    ashPanels(southHall,0,0,southHall.len,12.61,12,4);
    // Figure 11 resolves the blank cheek beyond the fins and the adjacent roof step.
    ashPanels(southHall,southHall.len,1.2,0.45,11.41,1,4);
    for (const [i, run] of hallEast.entries()) {
      const wall = frame(run,0.45);
      ashPanels(wall,0,1.2,wall.len,11.41,[1,4,3][i],4);
    }

    const lab=frame(wing), stairWidth=11.8;
    ashPanels(lab,0,0,stairWidth,15.07,4,4);
    panel(lab,stairWidth,4.53,lab.len-stairWidth,15.07-4.53,0,stone);
    const lowLab={...lab,o:k.at(lab,stairWidth,0),len:lab.len-stairWidth};
    ashPanels(lowLab,0,0,lowLab.len,2.9,Math.round(lowLab.len/1.43),2);
    const posts=[0,3.30,13.05,22.17,31.50,39.35,lowLab.len];
    const lowOpenings: V2[][]=[];
    for(let i=0;i<posts.length-1;i++) {
      const left=posts[i]+.33, width=posts[i+1]-posts[i]-.70;
      lowOpenings.push(k.outline(left,2.92,width,1.59));
      recessedRibbon(lowLab,left,2.92,width,1.59,Math.max(1,Math.round(width/2.6)),-.17,'labGlassLow');
    }
    faceWithOpenings(lowLab,2.9,1.63,lowOpenings);
    for(let t=.32;t<lowLab.len-.05;t+=.59) {
      panel(lowLab,t,.18,.042,2.68,.058,joint);
    }
    // Fig. 14 shows two isolated lights followed by three, all on one level.
    const southLab = frame(wingSouth);
    const sill = 11.65, opening = 1.20, head = sill + opening;
    // Below the windows the panel field is blind down to the photographed base line.
    ashPanels(southLab,0,5.65,southLab.len,3.50,28,1);
    ashPanels(southLab,0,1.45,southLab.len,4.20,28,1);
    // Suppress the false glazing just below the seam without adding joints or openings behind the fence.
    panel(southLab,0,0.50,southLab.len,0.95,0,carved);
    ashPanels(southLab,0,9.15,southLab.len,sill-9.15,28,1);
    ashPanels(southLab,0,head,southLab.len,15.07-head,28,1);
    let pierStart = 0;
    for (const center of [5.23, 8.43, 14.53, 17.48, 20.36]) {
      const left = center - opening / 2;
      ashPanels(southLab,pierStart,sill,left-pierStart,opening,Math.round((left-pierStart)/1.3),1);
      ribbon(southLab,left,sill,opening,opening,1,-0.03);
      pierStart = left + opening;
    }
    ashPanels(southLab,pierStart,sill,southLab.len-pierStart,opening,12,1);

    // Three ribbons turn the two west corners. The wall between those corners is largely screened.
    for (const [i, run] of wingCorners.entries()) {
      const corner = frame(run);
      const base = i === 0 ? 0 : 2.6;
      ashPanels(corner,0,base,corner.len,15.07-base,3,4);
      for (const y of [2.9,7.28,11.66]) {
        ribbon(corner,0.10,y,corner.len-0.20,1.63,2);
        k.boxF(corner,0.10,y+1.63,corner.len-0.20,0.19,0.05,0.34,carved);
      }
    }
    const balconies = frame(wingBalconies);
    ashPanels(balconies,0,2.65,balconies.len,12.42,8,4);
    for (const run of wingWestPanels) {
      const wall = frame(run);
      ashPanels(wall,0,3.80,wall.len,11.27,Math.round(wall.len/1.35),4);
    }
    for (const y of [2.90,7.28,11.66]) {
      ribbon(balconies,0.40,y+0.32,balconies.len-0.80,1.42,4,0.055,reveal);
      k.boxF(balconies,0.20,y,balconies.len-0.40,0.32,0.055,0.83,carved);
      k.boxF(balconies,0.20,y+1.74,balconies.len-0.40,0.24,0.055,0.83,stone);
    }

    const upper=frame(plant);
    ashPanels(upper,0,15.13,upper.len,24.17-15.13,8,2,'castPanel:#d3d0c8');
    const cheek=frame(plantEnd,0.45);
    ashPanels(cheek,0,15.13,cheek.len,24.17-15.13,8,2,'castPanel:#d3d0c8');

    // The front of the low baked canopy solid bounds the deepest visible entrance glazing.
    const front=frame(entrance), rear=frame(lobby);
    const supports=[.10,5.77,11.02,18.68,24.90];
    panel(front,0,.86,front.len,3.04,-.17,reveal);
    for (let i=0;i<supports.length-1;i++) {
      const t=supports[i]+.32, w=supports[i+1]-supports[i]-.60;
      ribbon(front,t,.87,w,2.42,4,-.13,'paint:#3c4b49');
      ribbon(front,t,3.29,w,.58,4,-.13,'paint:#54645e');
      panel(front,t,.87,w,.18,-.075,metal);
      if(i>=2) {
        // Two paired doors between fixed sidelights. Figure 8 and the 2018
        // oblique both show the heads and dark frames inside the column line.
        const mid=t+w/2, leaf=.88, head=3.06;
        for(const side of [-1,1]) {
          const left=side<0 ? mid-leaf : mid;
          panel(front,left+.04,1.03,leaf-.08,head-1.08,-.048,'paint:#52605b');
          panel(front,left+.04,1.04,leaf-.08,.62,-.038,'paint:#3f4944');
          k.boxF(front,left+.04,1.02,leaf-.08,.12,-.04,-.018,metal);
        }
        for(const offset of [-leaf,0,leaf]) k.boxF(front,mid+offset-.026,.89,.052,head-.89,-.04,-.012,metal);
        k.boxF(front,mid-leaf,head,2*leaf,.074,-.04,-.012,metal);
        for(const dx of [-.115,.085]) k.boxF(front,t+w/2+dx,1.77,.032,.34,-.09,.026,carved);
      }
    }
    k.boxF(front,0,3.90,front.len,0.22,-.18,1.46,stone);
    // The canopy has narrow interrupted vertical ribs within panel joints.
    // The broad hooked pattern on the tower fields belongs to a different panel.
    k.boxF(front,0,4.12,front.len,1.75,1.32,1.44,carved);
    const panelPitch=front.len/12;
    for(let i=0;i<12;i++) {
      const start=i*panelPitch;
      panel(front,start+.015,4.17,panelPitch-.03,1.64,1.45,'concrete:#cfc9bd');
      for(let j=0;j<6;j++) {
        const t=start+(j+.5)*panelPitch/6;
        const split=[.37,.80,1.13,.58][(i+j)%4];
        k.boxF(front,t,4.22,.066,split,1.452,1.53,stone);
        k.boxF(front,t+.055,4.30+split,.066,1.45-split,1.452,1.53,stone);
        if(j%2===0) k.boxF(front,t+.070,4.21+split,.16,.045,1.452,1.523,stone);
      }
    }
    for (const t of supports.slice(1,-1)) {
      k.boxF(front,t-.24,.86,.48,3.04,.64,1.25,carved);
      k.boxF(front,t+.96,3.824,.27,.067,.55,.82,metal);
      k.boxF(front,t+.99,3.806,.21,.018,.59,.78,stone);
    }
    // Visible plaza flight only. The City solids and Welcome Path cut remain untouched.
    k.boxF(front,0,0,front.len,.86,-.17,1.62,stone);
    for (let i=0;i<5;i++) {
      const first=1.62+i*.39;
      k.boxF(front,11.95,0,12.45,.86-.143*(i+1),first,first+.39,stone);
    }
    for (const t of [12.11,15.86,19.92,24.22]) {
      for (const [depth,floor] of [[1.41,.86],[2.38,.574],[3.51,.145]]) {
        k.boxF(front,t-.018,floor,.036,.76,depth-.025,depth+.025,metal);
      }
      const high=k.at(front,t,1.62,1.41), low=k.at(front,t,.905,3.51);
      k.quad(high,low,low.clone().setY(.942),high.clone().setY(1.657),metal,front.u);
      k.quad(high.clone().addScaledVector(front.u,-.023),low.clone().addScaledVector(front.u,-.023),
        low.clone().addScaledVector(front.u,.023),high.clone().addScaledVector(front.u,.023),metal);
    }
    const quadEnd=k.outline(0,3.90,front.len,.22);
    k.face(quadEnd.map(([t,y])=>k.at(front,t,y,-.18)),stone,front.n.clone().negate());
    // The plaza ribbon reflects daylight above the canopy. Deep piers separate
    // broad fixed lights and the narrow operable sash visible in Figure 8.
    const lobbyPitch=rear.len/5;
    for(let i=0;i<5;i++) {
      const t=i*lobbyPitch+.18, w=lobbyPitch-.36, narrow=w*.24;
      ribbon(rear,t,5.80,narrow,2.25,1,.08,'glass:#536968');
      panel(rear,t+.05,6.04,narrow-.1,.12,.134,metal);
      ribbon(rear,t+narrow,5.80,w-narrow,2.25,2,.08,i%2 ? 'glass:#8a9d98' : 'glass:#6d8380');
    }
    k.boxF(rear,0,8.05,rear.len,2.25,0.02,0.32,stone);
    facadeInscription(k,rear,'TEMERTY FACULTY OF MEDICINE',12.0,9.39,.52,.345,'paint:#272825',.38,.065);
    for (let i=1; i<5; i++) k.boxF(rear,i*lobbyPitch-.18,5.80,.36,2.25,.15,.30,stone);

    function eastTower(f: Frame) {
      const top=35.97, sill=7.45, pitch=(27.6-sill)/5;
      panel(f,0,sill,f.len,top-sill,0,carved);
      for (let j=0; j<5; j++) {
        const y=sill+j*pitch;
        const sashWidth=f.len*0.42;
        ribbon(f,0.18,y+0.55,sashWidth,2.1,4);
        relief(f,sashWidth+0.36,y+0.12,f.len-sashWidth-0.36,pitch-0.24,0.025,7);
      }
      const slotY=sill+5*pitch, slotHeight=2.30;
      panel(f,0,slotY,f.len,slotHeight,0.06,reveal);
      const openings=Math.max(2,Math.round(f.len/7.3));
      for (let i=0; i<=openings; i++) {
        const t=i*(f.len-0.45)/openings;
        k.boxF(f,t,slotY,0.45,slotHeight,0.08,0.46,stone);
      }
      relief(f,0,slotY+slotHeight,f.len,top-slotY-slotHeight,0.06,9);
    }
    buildNorthTowerPanels(k,frame(towers[0]),10);
    buildNorthTowerPanels(k,frame(towers[1]),9);
    const eastCorner=frame(park), northCorner=frame(parkReturn);
    eastTower(eastCorner);
    for (const wall of [eastCorner,northCorner]) {
      const apron=wall===eastCorner ? wall.len : 10.24;
      panel(wall,0,0,wall.len,1.18,0,reveal);
      if(apron<wall.len) panel(wall,apron,1.18,wall.len-apron,2.02,.045,stone);
      k.boxF(wall,0,3.20,wall.len,.14,.03,.43,carved);
      buildTemertyWindows(k,wall,wall===eastCorner);
    }
    join(eastCorner,eastCorner.len,northCorner,0,0,7.45);
    const cornerE=k.at(eastCorner,eastCorner.len,3.34,.38);
    const cornerN=k.at(northCorner,0,3.34,.38);
    k.quad(cornerE,cornerN,cornerN.clone().setY(7.45),cornerE.clone().setY(7.45),
      stone,eastCorner.n.clone().add(northCorner.n));
    // Fig. 16: the projecting section has its own raised sill levels and a smooth lower apron.
    const core=frame(parkCore);
    ashPanels(core,0,0,core.len,28.55,3,7);
    for (let j=0; j<5; j++) {
      const y=9.25+j*4.03;
      ribbon(core,core.len-2.72,y,2.34,2.04,2);
      relief(core,core.len-2.8,y+2.10,2.48,1.20,0.06,4);
    }

    // Figure 15 documents open ground-floor bays between the two flanking court volumes.
    const court = frame(courtGlazing);
    const courtBay = court.len / 4;
    for (let i=0; i<4; i++) {
      const t = i * courtBay;
      ribbon(court,t+0.55,0.65,courtBay-0.70,3.00,3,0.025);
      k.boxF(court,t+0.12,0,0.43,3.65,0.02,0.32,stone);
    }
    panel(court,0,0,court.len,0.65,0,carved);
    k.boxF(court,0,3.65,court.len,0.95,0,0.32,stone);

    // The near lane tower’s exposed return and low shoulder have mostly blind sculptural panels.
    const shoulder = frame(laneShoulder);
    panel(shoulder,0,24.65,shoulder.len,11.32,0,carved);
    relief(shoulder,0,24.65,shoulder.len,2.82,0.025,13);
    panel(shoulder,shoulder.len-8.35,27.60,7.95,2.30,0.06,reveal);
    relief(shoulder,0,29.98,shoulder.len,5.99,0.06,16);
    for (const [run, bottom, top] of [[laneBase,4.4,24.59],[laneBaseReturn,4.4,24.59],[laneCorner,6.6,29.9]] as const) {
      const wall = frame(run);
      panel(wall,0,bottom,wall.len,top-bottom,0,carved);
      const level = (top-bottom) / 5;
      for (let i=0; i<5; i++) relief(wall,0,bottom+i*level+0.08,wall.len,level-0.16,0.025,Math.round(wall.len));
    }
    const laneCap = frame(laneCorner);
    relief(laneCap,0,29.98,laneCap.len,5.99,0.06,6);

    // Figure 20 resolves the glazed low link and the visible part of the south tower wall.
    for (const run of [linkGlazing, linkReturn]) {
      const link = frame(run);
      panel(link,0,3.05,link.len,5.85,0,carved);
      ribbon(link,0.12,3.35,link.len-0.24,4.06,8,0.055);
      k.boxF(link,0,7.41,link.len,1.49,0.02,0.37,stone);
    }
    const nearTower = frame(eastTowerSouth);
    panel(nearTower,0,2.85,nearTower.len,33.12,0,carved);
    const shopBay = nearTower.len / 6;
    for (let i=0; i<6; i++) {
      const t = i * shopBay;
      ribbon(nearTower,t+0.34,3.42,shopBay-0.65,3.70,3,0.035);
      k.boxF(nearTower,t+0.06,3.42,0.28,3.70,0.04,0.32,stone);
    }
    k.boxF(nearTower,0,7.12,nearTower.len,1.42,0.05,0.29,stone);
    const cell = nearTower.len / 8;
    for (let row=0; row<5; row++) {
      const y = 8.54 + row * 3.81;
      for (let i=0; i<8; i++) {
        const t = i * cell;
        ribbon(nearTower,t+(cell-1.60)/2,y+0.54,1.60,2.08,2,0.055);
        drawTowerPanelRibs(k,nearTower,t+.07,y,cell*.28,3.77);
        drawTowerPanelRibs(k,nearTower,t+cell*.72-.07,y,cell*.28,3.77);
        drawTowerPanelRibs(k,nearTower,t+cell*.28+.07,y+2.69,cell*.44-.14,1.02);
      }
    }
    panel(nearTower,0,27.95,nearTower.len,1.90,0.055,reveal);
    for (let i=0; i<5; i++) k.boxF(nearTower,i*(nearTower.len-0.32)/4,27.95,0.32,1.90,0.06,0.36,stone);
    relief(nearTower,0,29.96,nearTower.len,6.01,0.045,25);
    buildMedicalSciencesExtension(k);
  },
} satisfies BuildingModel;
