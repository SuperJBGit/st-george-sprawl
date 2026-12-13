import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';
const model: BuildingModel={
  name:'Elmsley Hall',overlay:true,
  facades:[{"label":"Porter recess","a":[1406.3,693.4],"b":[1413.82,693.39],"photos":1},{"label":"Residence east","a":[1407,727.31],"b":[1407.13,756.57],"photos":1},{"label":"South stepped bays","a":[1402.48,760.92],"b":[1397.52,760.93],"photos":1}],
  views:[{"label":"Porter approach","ref":"portal.jpg","cam":[1416.2,1.54,687.97],"look":[1407.46,1.70,693.4],"fov":65,"imageSize":[1115,836]},{"label":"Commons southeast","ref":"commons.jpg","cam":[1411.5,1.66,788],"look":[1402,10.86,765],"fov":52,"imageSize":[2304,3072]},{"label":"City courtyard","ref":"city4.jpeg","cam":[1416,1.63,794],"look":[1399,9.4,769],"fov":65,"imageSize":[506,328]},{"label":"Tower context","ref":"blog.jpg","cam":[1409,1.63,790],"look":[1401,11.8,772],"fov":64,"imageSize":[464,640]},
    {"label": "Audit 46 \u00b7 identical close camera", "ref": "street-46.jpg", "cam": [1402.0120926848442, 1.18, 766.9209555558389], "look": [1400, 2.25, 760.925], "fov": 94, "imageSize": [512, 304]},
    {"label": "East approach \u00b7 south step returns", "ref": "commons.jpg", "cam": [1415, 1.32, 768], "look": [1402.8, 2.1, 759.7], "fov": 74, "imageSize": [1000, 660]},
    {"label": "West approach \u00b7 centre step", "ref": "street-46.jpg", "cam": [1393.6, 1.32, 766.6], "look": [1399.9, 2.1, 760.91], "fov": 81, "imageSize": [1000, 660]},
    {"label": "South passage approach", "ref": "commons.jpg", "cam": [1409.6, 1.35, 782.6], "look": [1408, 2.2, 759.8], "fov": 75, "imageSize": [990, 690]},
    {"label": "Court reverse \u00b7 passage sightline", "ref": "lai0.jpg", "cam": [1418, 1.45, 750], "look": [1417, 2.5, 775], "fov": 82, "imageSize": [960, 720]},
    {"label": "Inside east turn \u00b7 low view", "ref": "commons.jpg", "cam": [1408.55, 1.25, 759.45], "look": [1405.1, 2.68, 757.05], "fov": 95, "imageSize": [960, 720]},
    {"label": "Brennan entrance context", "ref": "lai1.jpg", "cam": [1412, 1.63, 800], "look": [1430, 4.4, 795], "fov": 76, "imageSize": [960, 720]},
    {"label":"Underside and step joint","ref":"street-46.jpg","cam":[1404.3,0.45,763.5],"look":[1402.48,3.71,760.92],"fov":89,"imageSize":[960,720]}],
  build(k){
    const [P,E,S]=model.facades!.map(({a,b})=>k.edge(...a,...b));
    const brick='ashlar:#c3b9a4',sill='ashlar:#e3daca',steel='paint:#45474a',glass='glass:#354047';
    function panes(f:Frame,x:number,y:number,w:number,h:number,cols:number,rows:number,z:number){
      k.boxF(f,x,y,w,h,z,z+.051,glass);
      for(let i=0;i<=cols;i++)k.boxF(f,x+i*w/cols-.036,y+.012,.072,h-.024,z+.055,z+.146,steel);
      for(let j=0;j<=rows;j++)k.boxF(f,x+.014,y+j*h/rows-.036,w-.028,.072,z+.054,z+.148,steel);
    }
    k.boxF(P,P.len-.027,.021,1.017,5.659,-.115,1.969,brick);
    const dark='paint:#575144';
    // Porter: two orders of stone, full side returns and a shaded recess.
    const c=P.len/2;
    k.boxF(P,0,.015,P.len,5.691,-.17,.261,brick);
    k.boxF(P,c-2.436,.026,4.872,3.273,.277,.334,'ashlar:#96896e');
    for(const s of [-1,1]){
      const start=s===1?c+2.438:0;
      k.boxF(P,start,.019,c-2.438,3.376,.268,1.973,brick);
      k.boxF(P,c+s*2.511-.083,.031,.166,3.168,.356,2.116,sill);
      k.boxF(P,c+s*2.827-.304,.015,.608,3.407,.367,2.272,brick);
      k.boxF(P,c+s*2.835-.347,3.417,.694,.168,.36,2.365,sill);
      k.boxF(P,c+s*1.56-.728,3.649,1.456,.124,1.965,2.193,sill);
    }
    k.boxF(P,0,3.381,P.len,2.246,.242,1.963,brick);
    for(const s of [-1,1])panes(P,c+s*1.56-.654,3.804,1.308,1.597,2,1,1.985);
    k.boxF(P,c-2.448,3.09,4.896,.407,.345,2.051,sill);
    k.boxF(P,c-2.616,3.268,5.232,.194,.543,2.168,brick);
    k.boxF(P,c-3.046,3.471,6.092,.115,.548,2.306,sill);
    k.boxF(P,c-3.581,3.617,7.162,.091,.405,2.149,dark);
    for(let i=0;i<2;i++)k.boxF(P,c-2.414,.007,4.828,.24-i*.119,.349,2.646+.313*i,sill);
    for(let i=0;i<10;i++)k.boxF(P,P.len-.47,1.127+.032*i,.386,.017,1.984,2.039,steel);
    // College exterior, portal.jpg. The near arms are quartered and
    // opposite the second small escutcheon. The tree and leaves are reliefs.
    const azure='paint:#14609d',snow='paint:#f0eee3',gilt='paint:#b89d64';
    function shape(x:number,y:number,d:number,points:number[][],material:string){
      k.face(points.map(([u,v])=>k.at(P,c+x+u,y+v,d)),material,P.n);
    }
    function diagonal(x:number,y:number,a:number,b:number,w:number,d:number,mat:string){
      shape(x,y,d,[[0,-w],[a,b-w],[a,b+w],[0,w]],mat);
    }
    for(const sign of [-1,1]){
      const x=sign*2.817;
      k.boxF(P,c+x-.285,1.287,.57,1.027,2.265,2.314,sill);
      shape(x,1.318,2.332,[[-.242,.926],[.242,.926],[.23,.334],[.152,.147],[0,0],[-.154,.146],[-.229,.335]],steel);
      shape(x,1.343,2.344,[[-.223,.883],[.223,.883],[.209,.32],[.142,.149],[0,0],[-.14,.148],[-.211,.318]],snow);
      if(sign<0){
        for(const dir of [-1,1])diagonal(x+dir*.196,2.146,-dir*.351,-.585,.044,2.361,steel);
        continue;
      }
      shape(x,1.343,2.352,[[-.221,.883],[0,.883],[0,.468],[-.217,.468]],azure);
      shape(x,1.343,2.353,[[0,.468],[.217,.468],[.209,.32],[.142,.149],[0,0]],azure);
      k.boxF(P,c+x+.087,1.845,.048,.353,2.355,2.382,azure);
      k.boxF(P,c+x+.022,1.991,.176,.055,2.356,2.383,azure);
      for(const t of [-.184,-.104])k.boxF(P,c+x+t,1.909,.069,.245,2.354,2.385,snow);
      k.boxF(P,c+x-.113,1.424,.023,.274,2.353,2.38,steel);
      for(const side of [-1,1])for(let i=0;i<4;i++){
        diagonal(x-.102,1.539+i*.04,side*(.089-i*.012),.081,.017,2.389,steel);
        diagonal(x+.114+side*.008,1.478+i*.072,side*(.039+i*.004),.062,.015,2.393,gilt);
      }
    }
    // Continuous soffit under the lintel. Fine tooling visible beside
    // the badge, without blocking either stone return or the stair.
    k.boxF(P,c-2.445,3.055,4.89,.033,.261,2.046,sill);
    for(let i=0;i<14;i++)k.boxF(P,P.len+.147,1.138+.034*i,.49,.011,1.963,1.997,dark);
    const leaf='paint:#455d32',boxwood='paint:#677a3d',pot='paint:#413e37';
    for(const sign of [-1,1]){
      const x=c+sign*2.931;
      const v=k.at(P,x,0,2.707);
      k.ngon(v.x,v.z,.187,.366,.707,pot,10);
      k.ngon(v.x,v.z,.21,.664,.727,dark,10);
      k.ngon(v.x,v.z,.22,.724,.827,leaf,9);
      for(let j=0;j<9;j++){
        const a=j*2.4,t=.18*Math.sin(a),u=.18*Math.cos(a);
        k.ngon(v.x+t,v.z+u,.047,.791,.86+.043*Math.cos(j),'paint:#a090bc',5);
      }
      for(let j=0;j<4;j++){
        const h=k.at(P,x+sign*(.29+j*.305),0,2.764);
        k.ngon(h.x,h.z,.254,.048,.457+.047*Math.sin(j),j%2?leaf:boxwood,7);
      }
    }
    // Narrow evergreen on the east flank, outside the stair.
    const sprig=k.at(P,P.len+.314,0,2.345);
    for(let i=0;i<8;i++){
      k.ngon(sprig.x,sprig.z,.201-.022*i,.095+i*.221,.45+i*.221,leaf,6);
      for(let j=0;j<4;j++){
        const a=j*1.571+i*2.39,t=.206-i*.024;
        k.ngon(sprig.x+t*Math.cos(a),sprig.z+t*Math.sin(a),.095-.011*i,.18+i*.221,.395+i*.221+.09*Math.sin(a),j%2?leaf:boxwood,5);
      }
    }
    for(const s of [-1,1])k.boxF(P,c+s*2.943-.519,.021,1.038,.342,2.318,3.017,brick);
    // Southern end of the residence. Keep the adjoining chimney and passage separate.
    function range(f:Frame,centres:number[],wide:number,y0:number,h:number){
      // Carry the skin past the outward-offset City corners at the south end.
      const start=f===E?0:-.166;
      k.boxF(f,start,y0,f.len+.166-start,h-y0,-.122,.21,brick);
      k.boxF(f,-.038,h+.008,f.len+.076,.141,-.154,.351,sill);
      for(const x of centres)for(const y of [1.04,4.19,7.34,10.49]){
        if(y<y0)continue;
        panes(f,x-wide/2,y,wide,1.674,2,1,.231);
        k.boxF(f,x-wide/2-.081,y-.124,wide+.162,.115,.226,.563,sill);
        for(const s of [-1,1])k.boxF(f,x+s*(wide/2+.091)-.041,y-.006,.082,1.738,.223,.445,brick);
      }
    }
    range(E,Array.from({length:10},(_,i)=>1.47+i*2.927),1.169,.018,13.842);
    for(let i=1;i<5;i++)k.boxF(E,i*5.853-.157,.026,.314,13.747,.229,.502,sill);
    // 12 Dec audit 46. The planted link hides this storey in the southeast
    // photographs. Return the existing finish along City 1490 only, with no
    // inferred ground windows, doors or structure across the approach.
    function base(f:Frame,top:number){
      k.boxF(f,-.166,.008,f.len+.332,top-.008,-.105,.208,brick);
    }
    base(S,3.58);
    range(S,[1.019,2.491,3.961],1.126,3.58,14.475);
    const corner=k.edge(1407.13,756.57,1405.16,756.58);
    base(corner,3.575);
    range(corner,[1.286],.921,3.575,13.825);
    const flank=k.edge(1405.16,756.58,1405.18,760.32);
    base(flank,3.552);
    range(flank,[],0,3.552,14.039);
    const fin=k.edge(1405.18,760.32,1402.47,760.33);
    base(fin,3.564);
    range(fin,[],0,3.564,14.111);
    // 0.59 and 0.83 m reveals of the centre projection, then the west
    // shoulder visible at the edge of 46. No continuation onto the west wall.
    base(k.edge(1402.47,760.33,1402.48,760.92),3.579);
    base(k.edge(1397.52,760.93,1397.52,760.10),3.576);
    base(k.edge(1397.52,760.10,1394.70,760.11),3.58);
    // Fold the finish just around the arris. Do not infer the hidden west run.
    base(k.edge(1394.70,760.11,1394.698,759.76),3.58);
    k.boxF(S,-.11,3.587,.267,10.802,-.624,.567,brick);
    k.boxF(S,S.len-.169,3.581,.253,10.799,-.788,.549,brick);
  }
};
export default model;
