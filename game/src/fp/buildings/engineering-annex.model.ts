import type { Frame, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

const east: V2 = [1,0], north: V2 = [0,-1];
const brick = 'brick:#907c67,#7b6c60', piers = 'brick:#958673,#807466';
const inset = 'brick:#685c50,#716252', stone = 'ashlar:#b5a58e';
const darkStone = 'ashlar:#756656', glass = 'glass:#4b5756', darkGlass = 'paint:#63645c', steel = 'paint:#35342f';
const pale = 'paint:#b9b8a6', bronze = 'paint:#54483a', copper = 'paint:#5a9f91';
const blue = 'paint:#35669b', roof = 'paint:#535454';
const exhibit = "https://exhibits.library.utoronto.ca/items/show/4797";

function wall(label: string, a: V2, b: V2, out: V2, photos=2) { return { label, a, b, out, photos }; }
const eastUpper = wall('King’s College Road upper arches', [810.69,1350.22], [810.72,1361.12], east);
const eastBank = wall('King’s College Road visible industrial window bank', [810.65,1356.53], [810.69,1360.78], east);
const eastButtress = wall('King’s College Road north corner pier', [810.69,1350.22], [810.70,1352.09], east);
const entrance = wall('King’s College Road projecting entrance', [812.34,1352.96], [812.26,1355.61], east);
const entranceNorth = wall('Projecting entrance north splay', [810.70,1352.09], [812.34,1352.96], east);
const northLane = wall('North lane, exposed main range', [810.69,1350.22], [789.25,1350.36], north);
const entranceSouth=wall('Entrance south splay',[812.26,1355.61],[810.65,1356.53],[.5,1]);
const westLow=wall('Cumberland low return',[772.89,1350.46],[772.97,1360],[-1,0],1);
const westHigh=wall('Cumberland upper arches',[778.85,1350.42],[778.85,1355.5],[-1,0],1);
const top = 12.79;
const signs: Record<string,string> = {
  A:'010101111101101', C:'111100100100111', D:'110101101101110', E:'111100110100111',
  G:'111100101101111', I:'111010010010111', K:'101101110101101', L:'100100100100111',
  N:'101111111111101', O:'111101101101111', R:'110101110101101', S:'111100111001111',
  X:'101101010101101', '1':'010110010010111', "'":'010010000000000',
};

export default {
  name: 'Engineering Annex',
  facades: [eastUpper,eastBank,eastButtress,entrance,entranceNorth,northLane,entranceSouth,westLow,westHigh],
  views: [{
    label: 'King’s College Road and north lane, B Sutherland, 2011',
    ref: '../map-pipeline/reference/photos/engineering-annex/sutherland-2011.jpg',
    cam: [832.16,1.85,1346.28], look: [793.76,7.62,1355.85], fov: 48.66, imageSize: [1024,765],
  }, {
    label: 'King’s College Road entry, Muskan Sethi, 2018',
    ref: exhibit,
    cam: [830.13,1.34,1346.47], look: [792.61,9.48,1360.14], fov: 34.70, imageSize: [677,800],
  },
    {"cam": [816, 1.68, 1358.32], "look": [811.69, 5.98, 1355.14], "fov": 44, "imageSize": [694, 780], "label": "Southeast console", "ref": "https://www.engineering.utoronto.ca/wp-content/uploads/sites/28/2024/12/18013-UofT-Engineering_Final-Book-LowRes-3.pdf#page=67"},
    {"cam": [815.58, 2.51, 1364.75], "look": [815.69, 6.55, 1354.44], "fov": 79, "imageSize": [800, 729], "label": "South cheek", "ref": "https://www.google.com/maps/@43.6596264,-79.3951614,106a,75y,344h,112t/data=!3m7!1e1!3m5!1sArnLM6wP5qm7vozMSH1VrQ!2e0"},
    {"cam": [767.12, 2.51, 1370.5], "look": [766.63, 11.83, 1350.5], "fov": 79, "imageSize": [800, 729], "label": "Cumberland reverse", "ref": "https://www.google.com/maps/@43.6594372,-79.3957294,106a,75y,342h,115t/data=!3m7!1e1!3m5!1sztGv4laIbDCWccSolAkz9g!2e0"},
    {"cam": [820, 1.32, 1346], "look": [811, 4, 1354], "fov": 83, "imageSize": [810, 540], "label": "North approach"},
    {"cam": [815, 1.32, 1362], "look": [811, 3.6, 1354], "fov": 83, "imageSize": [810, 540], "label": "South approach"},
    {"cam": [815.9, 1.32, 1355.6], "look": [812, 2.03, 1354.41], "fov": 83, "imageSize": [810, 540], "label": "Sill and doorway"},
    {"cam": [814.1, 1.32, 1357], "look": [811.6, 5.18, 1355.98], "fov": 83, "imageSize": [810, 540], "label": "Moulded return"},
    {"cam": [814.6, 1.32, 1353.71], "look": [812.13, 5.08, 1354.2], "fov": 83, "imageSize": [810, 540], "label": "Address and dentils"},
    {"cam": [813.1, 1.32, 1358], "look": [811, 2.62, 1358.85], "fov": 83, "imageSize": [810, 540], "label": "Ironwork"},
    {"cam": [807, 1.32, 1345], "look": [798, 4.4, 1350], "fov": 83, "imageSize": [810, 540], "label": "North lane"},
    {"cam": [781, 1.32, 1347.93], "look": [798, 6, 1350], "fov": 83, "imageSize": [810, 540], "label": "Lane reverse"},
    {"cam": [766, 1.32, 1368], "look": [773, 4.1, 1355], "fov": 83, "imageSize": [810, 540], "label": "West south"},
    {"cam": [767, 1.32, 1348], "look": [775, 4.23, 1356], "fov": 83, "imageSize": [810, 540], "label": "West north"},
    {"cam": [766.65, 1.32, 1360], "look": [779, 10.8, 1353], "fov": 83, "imageSize": [810, 540], "label": "West arches"},
    {"cam": [786, 1.32, 1370.54], "look": [795, 3.3, 1369], "fov": 83, "imageSize": [810, 540], "label": "Rear service"},
    {"cam": [774, 1.32, 1370.65], "look": [788, 6, 1369], "fov": 83, "imageSize": [810, 540], "label": "Southwest"},
    {"cam": [812, 1.32, 1348], "look": [810, 9, 1353], "fov": 83, "imageSize": [810, 540], "label": "Corner frieze"},
    {"cam": [815, 1.32, 1354], "look": [812, 8.9, 1354], "fov": 83, "imageSize": [810, 540], "label": "Copper coping"},
    {"cam": [814.4, 1.32, 1352.26], "look": [811.8, 4, 1353], "fov": 83, "imageSize": [810, 540], "label": "North cheek"},
  ],
  build(k,{ parts }) {
    const base = parts.find(part => part.h === 10.03);
    const main = parts.find(part => part.h === 10.88);
    if (!base || !main) throw Error('Missing Engineering Annex City parts');
    const ring = (part: typeof base) => {
      const points: V2[] = [];
      for (let i=0; i<part.r[0].length; i+=2) points.push([part.r[0][i],part.r[0][i+1]]);
      return points;
    };
    // Split 858 at the actual western setback. Do not let its coarse footprint
    // fill the space between the 860 roof and the high west elevation.
    const low=parts.find(part=>part.h===5.72);
    if(!low)throw Error('Missing Annex low part');
    const highRing=ring(main);
    k.prism(highRing,0,top,brick,roof);
    k.prism(ring(low),0,low.h,'brick:#cdbca2,#c6b496',roof);
    k.prism([entranceNorth.a,entrance.a,entrance.b,eastBank.a],0,9.12,brick,roof);
    function frame(run: typeof entrance, offset=0.026) {
      const f = k.edge(...run.a,...run.b,run.out);
      f.o.addScaledVector(f.n,offset);
      return f;
    }
    function panel(f: Frame,t: number,y: number,w: number,h: number,d: number, mat: string) {
      k.quad(k.at(f,t,y,d),k.at(f,t+w,y,d),k.at(f,t+w,y+h,d),k.at(f,t,y+h,d),mat,f.n);
    }
    function lintel(f: Frame,t: number,y: number,w: number,depth=0.14) {
      k.boxF(f,t,y,w,0.20,0.015,depth,stone);
    }
    function window(f: Frame,center: number,y: number,w: number,h: number,panes: [number,number],arched=false) {
      const start = center-w/2;
      k.window(f,start,y,w,h,{ shape:arched?'round':'rect', glass:arched?glass:darkGlass, frame:arched?pale:steel,
        surround:arched?stone:inset, sill:stone, sw:arched?0.078:0.12, proj:0.11, panes });
      if (arched) {
        k.boxF(f,start+0.025,y+h-w/2-0.032,w-0.05,0.057,0.077,0.117,pale);
        const head=y+h-w/2;
        const point=(i:number,r:number)=>k.at(f,center+Math.cos(i*Math.PI/10)*w*r,head+Math.sin(i*Math.PI/10)*w*r,.116);
        for(let i=0;i<10;i++)k.quad(point(i,.438),point(i+1,.438),point(i+1,.478),point(i,.478),pale,f.n);
        for (const z of [0.30,0.70]) {
          k.boxF(f,start+z*w-0.023,y+h-w/2,w*0.046,w*0.411,0.074,0.113,pale);
        }
      }
    }
    function roofFrieze(f: Frame,start: number,end: number) {
      k.boxF(f,start,12.58,end-start,0.18,0.025,0.175,piers);
      k.boxF(f,start,12.76,end-start,0.10,0.04,0.205,copper);
      const count = Math.max(1,Math.round((end-start)/0.43));
      const pitch = (end-start)/count;
      for (let i=0; i<count; i++) {
        const t = start+i*pitch;
        const arch = k.outline(t+0.035,11.73,pitch-0.07,0.44,'round');
        k.face(arch.map(([a,y])=>k.at(f,a,y,0.035)),inset,f.n);
        k.boxF(f,t+0.032,12.23,pitch*0.39,0.17,0.044,0.13,piers);
      }
    }
    const upper = frame(eastUpper);
    roofFrieze(upper,-0.026,upper.len);
    for (const y of [8.95,11.38]) lintel(upper,0,y,upper.len,0.11);
    for (const z of [1352.49,1353.81,1355.14,1358.12,1359.51]) {
      window(upper,z-1350.22,9.13,0.82,1.83,[3,3],true);
    }
    for (const t of [0.24,6.31]) {
      k.boxF(upper,t,9.21,0.28,2.64,0.02,0.20,piers);
      lintel(upper,t-0.09,11.80,0.46,0.23);
    }
    const buttress = frame(eastButtress);
    lintel(buttress,-0.026,7.68,buttress.len+0.026);

    const bank = frame(eastBank);
    window(bank,bank.len/2,5.77,3.73,2.01,[7,4]);
    for (const t of [1.59,2.76]) window(bank,t,1.70,0.78,2.64,[2,4]);
    for (const y of [4.72,8.07]) lintel(bank,0,y,bank.len,0.13);

    const door = frame(entrance);
    const splay = frame(entranceNorth);
    const center = door.len/2;
    const dressed='paint:#927760';
    const cheek=frame(entranceSouth);
    // Mitred continuous stone and copper courses with visible beds and soffits.
    const up=k.at(door,0,1).sub(k.at(door,0,0));
    const runs=[splay,door,cheek];
    function profile(y:number,h:number,inner:number,outer:number,m:string){
      for(let i=0;i<3;i++){
        const f=runs[i];
        function p(right:boolean,d:number,Y:number){
          const end=k.at(f,right?f.len:0,Y,d),adj=runs[i+(right?1:-1)];
          if(adj){
            const shift=(d+.026)*adj.n.dot(f.u)/(1+f.n.dot(adj.n));
            end.addScaledVector(f.u,shift);
          }else end.addScaledVector(f.u,right?.048:-.048);
          return end;
        }
        const a=p(false,inner,y),b=p(true,inner,y),c=p(true,outer,y),e=p(false,outer,y);
        const A=p(false,inner,y+h),B=p(true,inner,y+h),C=p(true,outer,y+h),E=p(false,outer,y+h);
        k.quad(e,c,C,E,m,f.n);k.quad(a,b,c,e,m,up.clone().negate());k.quad(A,E,C,B,m,up);
        if(i===0)k.quad(a,e,E,A,m,f.u.clone().negate());
        if(i===2)k.quad(b,B,C,c,m,f.u);
      }
    }
    // The dressed stone wraps the two exposed lower arrises. Each short
    // solid meets the same mitre as the full-width header above.
    for(const [i,f] of runs.entries()){
      for(const dir of [-1,1]){
        const adj=runs[i+dir];
        if(!adj)continue;
        const end=dir>0?f.len:0;
        const join=.197*adj.n.dot(f.u)/(1+f.n.dot(adj.n));
        k.boxF(f,Math.min(end+join,end-dir*.205),.493,Math.abs(join+dir*.205),3.516,-.026,.171,dressed);
      }
    }
    profile(.027,.502,-.058,.154,darkStone);
    for(const [y,h,p] of [[4.004,.092,.236],[4.097,.129,.266],[4.228,.093,.216],[4.32,.953,.145],
      [5.269,.077,.194],[5.348,.088,.245],[5.437,.111,.29],[5.55,.129,.372],[7.873,.205,.198],[8.877,.056,.105],[8.934,.104,.143]]){
      profile(y,h,-.037,p,y<5.5?darkStone:dressed);
    }
    profile(5.676,.064,-.038,.402,copper);
    profile(9.038,.096,-.042,.283,copper);
    // Blank recessed side panels. Address belongs only to the east.
    for(const f of [cheek,splay]){
      const w=f.len;
      for(const t of [.127,w-.203])k.boxF(f,t,4.399,.076,.754,.144,.203,darkStone);
      for(const y of [4.402,5.108])k.boxF(f,.191,y,w-.382,.051,.148,.199,dressed);
      for(const t of [.251,w-.293])k.boxF(f,t,4.492,.042,.577,.146,.176,dressed);
      for(const y of [4.487,5.035])k.boxF(f,.258,y,w-.517,.033,.144,.177,darkStone);
      for(const t of [.091,w-.335]){
        k.boxF(f,t,.469,.244,3.532,-.018,.194,dressed);
        for(const [y,d] of [[.55,.253],[3.842,.221],[3.937,.273]])k.boxF(f,t-.029,y,.302,.079,.009,d,dressed);
      }
      for(const [y,h,wid,cols,rows] of [[1.363,2.418,1.027,2,3],[5.778,2.014,.974,3,4]]){
        const t=(w-wid)/2;
        k.window(f,t,y,wid,h,{glass,frame:steel,panes:[cols,rows],surround:bronze,sw:.073,sill:stone,proj:.167});
        for(const x of [t-.063,t+wid+.007])k.boxF(f,x,y,.051,h,.014,.185,steel);
        if(y<2)k.boxF(f,t,3.123,wid,.083,.075,.166,bronze);
      }
    }
    // Scrolled stone consoles and dentils flanking the sign in Ehrenworth.
    for(const c of [.139,door.len-.139]){
      for(let j=0;j<8;j++){
        const y=4.266+j*.126,depth=.268+.083*(j/7)**2;
        k.boxF(door,c-.106,y,.212,.127,.071,depth,darkStone);
        for(const t of [c-.104,c+.072])k.boxF(door,t,y,.032,.126,depth-.005,depth+.024,dressed);
      }
      const ring=(r:number,d:number)=>Array.from({length:12},(_,j)=>k.at(door,c+Math.cos(j*Math.PI/6)*r,5.14+Math.sin(j*Math.PI/6)*r,d));
      k.face(ring(.087,.352),stone,door.n);
      k.face(ring(.062,.355),darkStone,door.n);
      for(const y of [4.214,4.305,5.252])k.boxF(door,c-.132,y,.264,.059,.17,.353,dressed);
      for(let i=0;i<5;i++)k.boxF(door,c-.114+.046*i,4.107,.034,.097,.242,.335,darkStone);
    }
    for(const t of [.142,door.len-.382]){
      k.boxF(door,t,.523,.24,3.467,.049,.226,dressed);
      k.boxF(door,t-.037,3.892,.314,.124,.02,.293,darkStone);
      k.boxF(door,t-.049,3.823,.338,.081,.02,.265,dressed);
    }
    for(const t of [.413,door.len-.649]){
      panel(door,t,.723,.221,3.07,.078,glass);
      for(const y of [.68,1.19,3.06,3.742])k.boxF(door,t,y,.218,.056,.068,.135,bronze);
    }
    k.boxF(door,center+.432,1.356,.044,.32,.099,.197,'metal:#99856d');
    for(const t of [center-.424,center+.391])k.boxF(door,t,1.084,.033,1.582,.112,.148,steel);
    // Inward tilted industrial vent with triangular side cheeks.
    const vent=(x:number,y:number,d:number)=>k.at(door,x,y,d);
    const left=center-.712,right=center+.712;
    k.quad(vent(left,6.411,.281),vent(right,6.411,.281),vent(right,7.048,.132),vent(left,7.048,.132),glass,door.n);
    for(const t of [left,right]){
      k.face([vent(t,6.411,.12),vent(t,6.411,.281),vent(t,7.048,.132)],steel);
    }
    for(let i=0;i<=4;i++){
      const t=left+(right-left)*i/4;
      k.quad(vent(t,6.41,.29),vent(t+.026,6.41,.29),vent(t+.026,7.05,.141),vent(t,7.05,.141),steel,door.n);
    }
    k.boxF(door,left-.024,6.384,1.478,.051,.106,.304,steel);
    k.boxF(door,left-.024,7.039,1.478,.051,.095,.164,steel);
    k.boxF(door,center-0.69,0.54,1.38,2.56,0.025,0.10,bronze);
    panel(door,center-0.41,1.13,0.82,1.50,0.112,darkGlass);
    k.boxF(door,center-0.68,3.13,1.36,0.66,0.03,0.055,steel);
    panel(door,center-0.61,3.20,1.22,0.51,0.066,darkGlass);
    k.boxF(door,.292,4.473,door.len-.584,.704,.139,.199,bronze);
    for(const t of [center-.483,center+.451])k.boxF(door,t,.616,.032,2.431,.089,.144,bronze);
    for(const y of [.631,1.064,2.665,3.017])k.boxF(door,center-.458,y,.916,.053,.095,.151,bronze);
    panel(door,center-.412,.705,.824,.325,.114,'paint:#42382d');
    for(const t of [center-.208,center+.186])k.boxF(door,t,2.683,.022,.36,.093,.121,steel);
    panel(door,center-.423,2.735,.846,.238,.111,darkGlass);
    panel(door,0.30,4.49,door.len-0.60,0.67,0.217,blue);
    for (const [line,y,pitch] of [['ENGINEERING ANNEX',4.93,0.024],["11 KING'S COLLEGE RD",4.62,0.020]] as const) {
      const left = center+(line.length*4-1)*pitch/2;
      for (const [i,letter] of [...line].entries()) {
        const glyph = signs[letter];
        if (!glyph) continue;
        for (const [j,bit] of [...glyph].entries()) {
          if (bit==='1') panel(door,left-(4*i+j%3+1)*pitch,y+(4-Math.floor(j/3))*pitch,pitch,pitch,0.226,pale);
        }
      }
    }
    k.boxF(door,center-0.35,8.13,0.70,1.05,0.023,0.215,dressed);
    k.boxF(door,center-.414,9.132,.828,.103,-.139,.284,copper);
    for(let i=0;i<14;i++)k.boxF(door,.052+.19*i,5.449,.105,.108,.253,.353,dressed);
    window(door,center,5.783,door.len-0.72,1.995,[6,4]);
    // Cast-iron fence on the short enclosed strip under the east windows.
    // Stop before the covered link and well inside the north-south walk.
    for(const f of [
      k.edge(811.69,1356.86,811.71,1360.57,[1,0]),
      k.edge(810.685,1356.86,811.69,1356.86,[0,-1])
    ]){
      for(const y of [.213,1.279])k.boxF(f,0,y,f.len,.061,-.04,.041,steel);
      const n=Math.ceil(f.len/.139);
      for(let j=0;j<=n;j++){
        const t=j*f.len/n;
        k.boxF(f,t-.014,.036,.029,1.369,-.014,.021,steel);
        const p=k.at(f,t,1.4);
        k.cone(p.x,p.z,.038,1.382,1.483,steel,5);
      }
    }
    for(const [f,t] of [[buttress,1.652],[bank,.174]] as const){
      const p=k.at(f,t,.2,.259);
      k.ngon(p.x,p.z,.07,.122,8.397,'paint:#527b68',8,copper);
      for(const y of [.268,2.261,4.024,6.865])k.boxF(f,t-.084,y,.168,.053,.001,.343,bronze);
      k.boxF(f,t-.17,8.13,.339,.261,.035,.344,copper);
    }
    k.boxF(buttress,.497,1.92,.574,.799,.071,.124,pale);
    for(let j=0;j<6;j++)panel(buttress,.556,2.05+j*.106,.434,.029,.134,steel);
    for(const t of [.22,bank.len-.206])k.boxF(bank,t,1.361,.162,3.261,.007,.135,piers);
    // Close return at ends of north / east stone belts.
    for(const y of [4.686,8.93,11.378]){
      k.boxF(buttress,-.137,y,buttress.len+.132,.193,-.056,.107,stone);
    }
    const lowWest=frame(westLow),highWest=frame(westHigh);
    const buff='brick:#d4c6ac,#bba689';
    for(const c of [2.02,7.43]){
      window(lowWest,c,1.64,2.18,2.22,[4,4]);
      lintel(lowWest,c-1.24,3.97,2.48,.153);
      k.boxF(lowWest,c-1.25,1.42,2.50,.146,.013,.256,stone);
    }
    for(const t of [.16,4.39,9.1])k.boxF(lowWest,t,.23,.39,5.36,-.06,.175,buff);
    k.boxF(lowWest,0,5.5,lowWest.len,.225,.017,.232,'paint:#786256');
    k.boxF(lowWest,.15,4.22,.18,.215,.079,.239,bronze);
    roofFrieze(highWest,0,highWest.len);
    for(const y of [8.93,11.38])lintel(highWest,0,y,highWest.len,.131);
    for(const c of [1.104,2.764,4.394])window(highWest,c,9.123,.854,1.941,[2,4],true);
    for(const t of [.04,4.91])k.boxF(highWest,t,8.83,.182,2.909,.018,.196,piers);
    for (let i=0; i<3; i++) {
      const d=0.10+i*0.29;
      k.boxF(door,0.09,0,door.len-0.18,(3-i)*0.18,d,d+0.29,stone);
      k.boxF(door,.078,(3-i)*.18-.047,door.len-.156,.042,d+.284,d+.314,darkStone);
    }
    for (const t of [0.27,door.len-0.27]) {
      k.boxF(door,t,0.54,0.045,0.79,0.15,0.20,steel);
      k.boxF(door,t,0.18,0.045,0.71,0.90,0.95,steel);
      const rail=k.edge(...([k.at(door,t+.023,0,.18),k.at(door,t+.023,0,.928)].flatMap(p=>[p.x,p.z]) as [number,number,number,number]),[0,1]);
      for(let i=0;i<16;i++)k.boxF(rail,i*.047,1.277-.026*i,.049,.067,-.025,.025,steel);
    }

    const lane = frame(northLane);
    roofFrieze(lane,-0.026,lane.len);
    for (const y of [0.68,4.69,8.93]) lintel(lane,-0.026,y,lane.len+0.026,0.11);
    for (const [i,center] of [3.80,9.35,14.87].entries()) {
      window(lane,center,5.26,2.57,2.56,[5,4]);
      window(lane,center,8.99,0.85,1.95,[3,3],true);
      if (i===0) {
        const w=1.79, t=center-w/2;
        panel(lane,t,1.35,w,2.57,0.051,bronze);
        for (let j=0; j<12; j++) k.boxF(lane,t,1.43+j*0.20,w,0.045,0.053,0.128,darkStone);
        lintel(lane,t-0.12,1.17,w+0.24);
      } else {
        window(lane,center,1.42,2.39,2.44,[4,4]);
      }
      k.boxF(lane,center+2.50,0.92,0.33,10.77,0.018,0.18,piers);
    }
  },
} satisfies BuildingModel;
