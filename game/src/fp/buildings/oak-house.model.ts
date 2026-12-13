import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';

// World 2193. Keep the west City service backing and separate 54 Sussex.
const model: BuildingModel = {
  name:'Oak House',overlay:true,
  facades:[
  {
    "label": "Spadina recessed 700 entrance",
    "a": [
      360.2,
      638.8
    ],
    "b": [
      360.1,
      645
    ],
    "photos": 1
  },
  {
    "label": "Spadina podium",
    "a": [
      364,
      610.6
    ],
    "b": [
      364.3,
      638.8
    ],
    "photos": 1
  },
  {
    "label": "Retained east storefront",
    "a": [
      364.6,
      645
    ],
    "b": [
      364.5,
      652.7
    ],
    "photos": 1
  },
  {
    "label": "Retained Sussex brick",
    "a": [
      349.8,
      652.7
    ],
    "b": [
      364.5,
      652.7
    ],
    "photos": 1
  },
  {
    "label": "Sussex modern bays",
    "a": [
      331,
      654.2
    ],
    "b": [
      348.6,
      654.4
    ],
    "photos": 1
  },
  {
    "label": "Tower east split",
    "a": [
      360,
      622.5
    ],
    "b": [
      360,
      647.5
    ],
    "photos": 1
  },
  {
    "label": "Tower south setback",
    "a": [
      332,
      647.5
    ],
    "b": [
      360,
      647.5
    ],
    "photos": 1
  },
  {
    "label": "North tower",
    "a": [
      332,
      622.5
    ],
    "b": [
      360,
      622.5
    ],
    "photos": 1
  },
  {
    "label": "West split tower",
    "a": [
      332,
      622.5
    ],
    "b": [
      332,
      647.5
    ],
    "photos": 3
  },
  {
    "label": "Mews southwest return",
    "a": [
      331,
      651.61
    ],
    "b": [
      331,
      654.25
    ],
    "photos": 2
  },
  {
    "label": "North podium return",
    "a": [
      357.8,
      610.6
    ],
    "b": [
      364,
      610.6
    ],
    "photos": 2
  }
],
  views:[
  {
    "cam": [
      407,
      1.66,
      634
    ],
    "look": [
      360,
      27,
      634
    ],
    "fov": 63,
    "imageSize": [
      933,
      1400
    ],
    "label": "Tom Arban \u00b7 Full Spadina",
    "ref": "map-pipeline/reference/photos/oak-house/builder-review/0.jpg"
  },
  {
    "cam": [
      372,
      1.65,
      638.41
    ],
    "look": [
      362,
      6.18,
      643.51
    ],
    "fov": 61,
    "imageSize": [
      951,
      1400
    ],
    "label": "Tom Arban \u00b7 700 entrance",
    "ref": "map-pipeline/reference/photos/oak-house/builder-review/1.jpg"
  },
  {
    "cam": [
      394,
      1.65,
      668
    ],
    "look": [
      361,
      10,
      639
    ],
    "fov": 49,
    "imageSize": [
      1440,
      867
    ],
    "label": "Tom Arban \u00b7 Retained junction",
    "ref": "map-pipeline/reference/photos/oak-house/builder-review/2.jpg"
  },
  {
    "cam": [
      342,
      1.7,
      667
    ],
    "look": [
      351,
      8.62,
      652
    ],
    "fov": 56,
    "imageSize": [
      962,
      1400
    ],
    "label": "Tom Arban \u00b7 Sussex base",
    "ref": "map-pipeline/reference/photos/oak-house/builder-review/6.jpg"
  },
  {
    "cam": [
      406,
      1.65,
      674
    ],
    "look": [
      348,
      29.2,
      636
    ],
    "fov": 48,
    "imageSize": [
      909,
      1400
    ],
    "label": "Tom Arban \u00b7 Split towers",
    "ref": "map-pipeline/reference/photos/oak-house/builder-review/7.jpg"
  },
  {
    "cam": [
      395,
      1.7,
      543
    ],
    "look": [
      360,
      30,
      629
    ],
    "fov": 56,
    "imageSize": [
      1330,
      1400
    ],
    "label": "Tom Arban \u00b7 North reverse",
    "ref": "map-pipeline/reference/photos/oak-house/builder-review/11.jpg"
  },
  {
    "label": "W1 / Paclo",
    "cam": [
      316,
      1.62,
      628.5
    ],
    "look": [
      332,
      33,
      635.6
    ],
    "fov": 46,
    "imageSize": [
      960,
      1280
    ],
    "ref": "https://cdn.skyrisecities.com/sites/default/files/images/articles/2025/04/58409/58409-182914.jpg"
  },
  {
    "label": "W2 / AlbertC",
    "cam": [
      228,
      1.66,
      551
    ],
    "look": [
      344,
      28,
      633
    ],
    "fov": 44,
    "imageSize": [
      960,
      1280
    ],
    "ref": "https://urbantoronto.ca/forum/attachments/20260309_154321-jpg.720735/"
  },
  {
    "label": "W3 / A Torontonian Now",
    "cam": [
      232,
      1.67,
      560
    ],
    "look": [
      345,
      34,
      635
    ],
    "fov": 78,
    "imageSize": [
      1126,
      848
    ],
    "ref": "https://urbantoronto.ca/forum/attachments/pxl_20251214_211632821-jpg.706102/"
  },
  {
    "label": "SW1",
    "fov": 77,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=3RmU5EhS3EC6beL6QxU_9w&heading=32&pitch=10&fov=90",
    "cam": [
      323,
      2.41,
      667
    ],
    "look": [
      332,
      5.14,
      653
    ]
  },
  {
    "label": "SW2",
    "fov": 63,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=d1-slxE6gXCY592uBESzXQ&heading=348&pitch=8&fov=84",
    "cam": [
      337,
      2.41,
      666
    ],
    "look": [
      335,
      4.22,
      654
    ]
  },
  {
    "label": "N1",
    "fov": 76,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=MbC3o7f1ASkskXqXPghzhQ&heading=230&pitch=7&fov=87",
    "cam": [
      377,
      2.41,
      602
    ],
    "look": [
      362,
      4.3,
      609
    ]
  },
  {
    "label": "R1",
    "lat": 43.6648851,
    "lon": -79.4047092,
    "heading": 91,
    "pitch": 8,
    "fov": 90,
    "eye": 2.41,
    "imageSize": [
      860,
      560
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=R1dLmA_951DM_cJyUPXnMw&heading=91&pitch=8&fov=90"
  },
  {
    "label": "N3 / north corner",
    "cam": [
      392,
      1.63,
      582
    ],
    "look": [
      360,
      16.14,
      619
    ],
    "fov": 42,
    "imageSize": [
      933,
      1400
    ],
    "ref": "https://dsai.ca/wp-content/uploads/Spadina-Sussex-residence-exterior-17.jpg"
  },
  {
    "label": "Mews north",
    "cam": [
      326,
      1.32,
      616
    ],
    "look": [
      331,
      3.34,
      633
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Mews south",
    "cam": [
      326,
      1.32,
      654
    ],
    "look": [
      331,
      3.34,
      638
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Southwest foot",
    "cam": [
      326,
      1.32,
      659
    ],
    "look": [
      333,
      4.72,
      653
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "North west",
    "cam": [
      329,
      1.32,
      608.5
    ],
    "look": [
      344,
      4,
      610
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "North east",
    "cam": [
      368,
      1.32,
      607
    ],
    "look": [
      359,
      4,
      611
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Spadina southbound",
    "cam": [
      368,
      1.32,
      613
    ],
    "look": [
      364,
      3,
      628
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Spadina northbound",
    "cam": [
      368,
      1.32,
      652
    ],
    "look": [
      363,
      3,
      638
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Canopy",
    "cam": [
      365,
      1.32,
      641.35
    ],
    "look": [
      361,
      3.78,
      641.8
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Soffit",
    "cam": [
      362,
      1.32,
      642.18
    ],
    "look": [
      362.36,
      3.86,
      641.62
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Historic jamb",
    "cam": [
      363.8,
      1.32,
      643.35
    ],
    "look": [
      361,
      2.98,
      645
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Shopfront",
    "cam": [
      368,
      1.32,
      646.77
    ],
    "look": [
      364,
      2.53,
      649.45
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Sussex westbound",
    "cam": [
      365,
      1.32,
      657
    ],
    "look": [
      353,
      3.77,
      652.7
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Sussex eastbound",
    "cam": [
      337,
      1.32,
      659
    ],
    "look": [
      350,
      3.91,
      654
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Dentils",
    "cam": [
      359,
      1.38,
      658
    ],
    "look": [
      357,
      10.97,
      652.7
    ],
    "fov": 83,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Cleft",
    "cam": [
      322,
      1.32,
      634.75
    ],
    "look": [
      332,
      26,
      635.6
    ],
    "fov": 68,
    "imageSize": [
      860,
      560
    ]
  },
  {
    "label": "Upper reveal",
    "cam": [
      367,
      1.32,
      630
    ],
    "look": [
      364,
      6.21,
      632
    ],
    "fov": 74,
    "imageSize": [
      860,
      560
    ]
  }
],
  build(k){
    const brick='brick:#ae7667,#996658', old='brick:#a55240,#893c36', cap='concrete:#e8d8bf';
    const stone='ashlar:#ebc696', steel='metal:#272428', pane='glass:#253237', lit='glass:#977f60';
    const E=(x:number,z:number,l:number)=>k.edge(x,z,x,z+l,[1,0]);
    const S=(x:number,z:number,l:number)=>k.edge(x,z,x+l,z,[0,1]);
    function face(f:Frame,x:number,y:number,w:number,h:number,d:number,m:string){
      k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);
    }
    function grid(f:Frame,y:number,h:number,n:number,rails:number[],d=0){
      face(f,0,y,f.len,h,d,pane);
      for(let i=0;i<=n;i++) k.boxF(f,i*(f.len-.078)/n,y,.078,h,d+.01,d+.14,steel);
      for(const t of rails) k.boxF(f,.01,t,f.len-.02,.088,d+.15,d+.21,steel);
    }
    // Separate shoulders with a dark back plane through the slot.
    function upper(f:Frame,low:number,high:number,bays:number,floors:number){
      const w=f.len/bays,h=(high-low)/floors;
      for(let i=0;i<bays;i++){
        const t=w*(i+.5),x=t-.585;
        face(f,x,low+.06,1.17,high-low-.12,.045,steel);
        for(let j=0;j<floors;j++){
          const y=low+j*h;
          face(f,x+.042,y+.29,1.086,h-.59,.079,(i*19+j*7)%29===4?lit:pane);
          face(f,x+.05,y+h-.89,1.07,.062,.109,cap);
        }
        k.boxF(f,x-.105,low+.033,.112,high-low-.066,0,.26,cap);
        k.boxF(f,x+1.17,low+.042,.093,high-low-.084,0,.18,steel);
      }
      for(let j=0;j<=floors;j+=2) k.boxF(f,.005,low+j*h-.07,f.len-.01,.151,.27,.39,cap);
    }
    const a=E(360,622.5,11.8), b=E(360,636.9,10.6);
    const south=S(332,647.5,28), north=k.edge(332,622.5,360,622.5,[0,-1]);
    k.boxF(a,0,13.22,11.8,63.68,-28,0,brick);
    k.boxF(b,0,15.32,10.6,52.96,-28,0,brick);
    k.boxF(a,11.77,13.23,2.66,50.91,-24,-2,steel);
    const slot=E(358.04,634.3,2.6);
    grid(slot,13.25,50.87,2,Array.from({length:16},(_,i)=>16+i*3.14));
    upper(a,13.22,76.9,5,20);upper(b,15.32,68.28,4,16);
    upper(south,15.32,68.28,10,16);upper(north,13.22,76.9,10,20);
    // Three east shopfront modules with a recessed dark joint between each.
    const front=E(364.3,610.6,28.2);
    k.boxF(front,0,10.05,28.2,3.16,-33.2,-.54,brick);
    grid(front,.04,13.07,24,[.22,3.23,4.04,7.85,10.48,12.98],-.47);
    for(let i=0;i<3;i++){
      const t=.12+i*9.5;
      for(let j=0;j<=3;j++){
        const x=t+j*2.68;
        k.boxF(front,x,4.11,.86,8.91,-.46,.07,brick);
        k.boxF(front,x+.85,4.13,.134,8.89,.07,.28,cap);
      }
      for(const y of [4.02,7.88,12.99]) k.boxF(front,t-.035,y,9.07,.21,-.41,.34,cap);
      k.boxF(front,t+.33,.08,.38,3.94,-.45,.05,steel);
    }
    const base=S(331,654.4,17.6);
    k.boxF(base,0,.025,17.6,13.16,-2.86,0,brick);
    k.boxF(base,.01,10.52,17.58,2.66,-15.6,-2.86,brick);
    grid(base,.08,12.89,10,[3.9,8.31,12.75],.02);
    for(let i=0;i<=5;i++) k.boxF(base,i*3.31-.016,.09,1.045,12.98,.19,.49,brick);
    for(const y of [4.03,8.19,13.08]) k.boxF(base,0,y,17.6,.178,.5,.61,cap);
    for(let j=0;j<5;j++){
      k.boxF(base,1.071+j*3.31,.105,.48,12.911,.113,.37,brick);
      k.boxF(base,2.836+j*3.31,.108,.446,12.908,.134,.361,brick);
      for(const floor of [3.061,7.307,12.004])k.boxF(base,1.551+j*3.31,floor,1.282,.084,.068,.192,steel);
    }
    // A glazed clerestory carries the shorter volume above 698.
    const band=S(332,652.21,27.7);
    k.boxF(band,0,12.389,27.7,2.921,-15.665,0,steel);
    grid(band,12.42,2.86,26,[12.55,15.12],.028);
    const darkDoor='glass:#483929';
    const lobby=E(360.18,638.8,6.2);
    grid(lobby,.05,15.21,6,[.35,2.87,4.16,9.44,14.96],.01);
    for(let i=0;i<2;i++){
      const x=1.97+i*1.1;
      face(lobby,x,.08,1.07,2.71,.23,darkDoor);
      k.boxF(lobby,x,.09,.075,2.7,.23,.32,steel);
      k.boxF(lobby,x+.78,1.02,.038,.73,.31,.42,cap);
    }
    k.boxF(lobby,.05,3.8,6.03,.41,.19,4.39,steel);
    k.boxF(lobby,.08,3.74,5.96,.06,.27,4.34,'paint:#a08461');
    for(let i=0;i<5;i++) face(lobby,.14+i*1.17,3.84,.021,.33,4.4,cap);
    k.boxF(lobby,.12,.012,5.91,.078,.22,4.24,cap);
    const cheek=k.edge(360.18,638.8,364.3,638.8,[0,1]);
    grid(cheek,.07,12.98,4,[4.1,7.86,12.74],.035);
    // Backing behind retained brick and the glazed recess.
    k.boxF(front,.01,.035,28.18,10.015,-5.94,-.53,brick);
    k.boxF(lobby,.007,.022,6.18,10.49,-10.43,-.02,steel);
    k.boxF(lobby,.01,10.52,6.16,4.76,-.46,-.022,steel);
    k.boxF(front,.03,6.87,28.14,3.18,-33.19,-5.94,brick);
    k.boxF(front,25.35,.024,2.84,6.82,-33.18,-5.96,brick);
    const historic=E(364.6,645,7.7);
    k.boxF(historic,0,.018,7.7,12.34,-16,0,old);
    for(const f of [historic,S(348.6,652.7,16)]){
      const east=f===historic;
      for(const y of [3.68,7.69,11.83,12.28])
        k.boxF(f,.012,y,f.len-.024,.18,0,y>11?.42:.2,y>11?old:stone);
      for(const y of [5.73,9.43]) face(f,0,y,f.len,.112,.024,stone);
      for(const t of east?[1.35,3.85,6.35]:[2.43,5.68,9.42,12.87]){
        for(const y of [4.31,8.14]){
          k.window(f,t-.49,y,.98,2.12,{z:.04,glass:pane,surround:stone,sw:.115,proj:.132});
          face(f,t-.48,y+1.59,.96,.083,.19,steel);
          for(let j=0;j<7;j++){
            const u=j/6;
            face(f,t-.68+j*.194,y+2.12+.13*4*u*(1-u),.196,.18,.208,stone);
          }
        }
        k.boxF(f,t-.11,10.99,.22,1.38,.21,.48,old);
      }
      for(let i=0;i<Math.floor(f.len/.29);i++) k.boxF(f,.04+i*.29,11.56,.14,.23,.017,.24,stone);
      const start=east?0:10.71,w=f.len-start;
      face(f,start,.03,w,3.47,.037,steel);
      for(let i=0;i<4;i++){
        const x=start+i*w/4;
        face(f,x+.13,.36,w/4-.26,2.66,.09,pane);
        k.boxF(f,x,.06,.133,3.32,.09,.36,steel);
      }
      k.boxF(f,start,3.12,w,.49,.06,.41,steel);
    }
    const funston=S(348.6,652.7,16);
    k.boxF(funston,.916,.038,3.116,3.436,.014,.175,steel);
    for(let j=0;j<2;j++)k.window(funston,1.069+j*1.425,.232,1.367,2.961,{z:.18,glass:pane,surround:steel,sw:.076,proj:.125});
    k.window(funston,5.183,.671,.999,2.164,{z:.048,glass:pane,surround:stone,sw:.115,proj:.154});
    k.boxF(funston,5.192,2.13,.981,.072,.088,.201,steel);
    for(const x of [353.3,356.38,362.94]){
      k.box({cx:x,cz:653.61,w:1.019,d:.739},-.037,.574,cap,steel);
      k.ngon(x,653.61,.326,.564,.725,'paint:#576d3c',6);
    }
    const transom=E(364.074,645.08,7.29);
    k.boxF(transom,.002,12.453,7.278,2.789,-4.107,.002,steel);
    grid(transom,12.546,2.719,7,[15.122],.026);
    k.boxF(transom,.01,15.247,7.268,.103,-4.102,.279,cap);
    for(let j=0;j<7;j++)k.boxF(transom,.083+j*1.025,12.57,.118,2.651,.186,.347,'metal:#987658');
    for(let j=0;j<5;j++){
      k.boxF(lobby,.52+j*1.241,3.716,.119,.026,3.25,3.39,'paint:#ffe5ae');
      k.boxF(lobby,.561+j*1.241,3.731,.016,.474,.28,4.411,steel);
    }
    // 700 numerals above the inner doors.
    for(let i=0;i<3;i++){
      const x=3.36-i*.32;
      face(lobby,x,3.36,.25,.045,.272,cap);
      face(lobby,x,3.03,.04,.33,.272,cap);
      if(i){face(lobby,x+.21,3.03,.04,.33,.272,cap);face(lobby,x,3,.25,.03,.272,cap);}
    }

    // West edges of the two original boxes were open. W1 shows four vertical groups
    // on the taller shoulder, with the central glass set behind both leading edges.
    const W=(x:number,z:number,l:number)=>k.edge(x,z,x,z+l,[-1,0]);
    const tall=W(332,622.5,11.8), short=W(332,636.9,10.6);
    face(tall,0,13.209,11.8,63.691,0,brick);
    face(short,0,15.31,10.6,52.97,0,brick);
    upper(tall,13.22,76.9,4,20);upper(short,15.32,68.28,4,16);
    const slotW=W(335.96,634.3,2.6);
    grid(slotW,13.23,50.91,3,Array.from({length:16},(_,i)=>16+i*3.14));
    for(let i=0;i<16;i++)k.boxF(slotW,.02,15.91+i*3.14,2.56,.052,.214,.323,cap);
    // Retain a plain backing in the screened service areas without guessing door stations.
    const west=W(330.332,610.003,44.396), service=k.edge(330.331,610.002,364.31,610.002);
    k.boxF(west,0,-.102,west.len,13.296,-1.754,0,brick);
    k.boxF(service,0,-.094,service.len,13.294,-.639,0,brick);
    for(const y of [4.022,7.89,13.011]){
      k.boxF(service,27.42,y,6.593,.168,-.022,.171,cap);
      k.boxF(west,40.28,y,4.148,.163,-.018,.161,cap);
    }
    k.boxF(service,33.759,-.072,.242,13.259,-.676,.024,brick);
    // Last fixed brick pier at the mews corner. SW1 leaves the rest behind hoarding.
    k.boxF(west,42.061,.012,2.31,13.003,-.078,.063,brick);
    k.boxF(base,-.682,-.062,.704,13.243,-.655,.024,brick);
    // Solid returns into the historic joint and the side of the 700 recess.
    const redWall=k.edge(360.09,644.986,364.615,644.986,[0,-1]);
    k.boxF(redWall,0,-.069,redWall.len,12.445,-.119,.012,old);
    const recessTop=k.edge(360.08,644.972,364.581,644.972,[0,-1]);
    k.boxF(recessTop,0,12.377,2.116,2.888,-.134,.002,steel);
    k.boxF(lobby,.086,15.213,6.005,.219,-.413,.364,steel);
    for(let j=0;j<6;j++){
      k.boxF(lobby,.249+j*1.087,4.205,.104,10.997,.061,.242,'metal:#8b7353');
      k.boxF(lobby,.228+j*1.087,15.136,.139,.067,.25,.313,'paint:#ffdb93');
    }
    for(let j=0;j<21;j++)k.boxF(band,.256+j*1.296,12.481,.143,2.714,.227,.413,'metal:#977a51');
    // Restore the shop cornice relief and the return above each of the arched heads.
    for(const f of [historic,S(348.6,652.7,16)]){
      k.boxF(f,-.012,12.459,f.len+.024,.119,-.046,.482,old);
      for(let j=0;j<Math.floor(f.len/.735);j++)k.boxF(f,.116+.735*j,11.225,.234,.287,.015,.295,old);
    }
    // Pale planters and the small forecourt tree south of 710, outside path 764.
    const green=['paint:#556738','paint:#425533','paint:#657844'];
    for(const z of [617.74,630.65,645.64]){
      k.box({cx:365.302,cz:z,w:.787,d:1.141},-.033,.608,cap,steel);
      for(let j=0;j<3;j++)k.ngon(365.296,z-.328+j*.326,.249,.601,.773+j*.054,green[j],6,green[j]);
    }
    k.ngon(365.91,621.49,.072,-.023,3.003,'paint:#66493b',7);
    for(let j=0;j<6;j++){
      const x=365.91+.444*Math.sin(2.34*j),z=621.49+.469*Math.cos(2.34*j);
      k.ngon(x,z,.746,2.28+j*.29,3.152+j*.292,green[j%3],7,green[j%3]);
    }
  }
};
export default model;
