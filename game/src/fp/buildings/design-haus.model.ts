import type { BuildingModel } from '../kit/models'
import type { Frame,V2 } from '../kit/kit'

const model:BuildingModel={
  name:'Design Haus',overlay:true,
  facades:[
  {
    "label": "College shops and 231",
    "a": [
      551.27,
      1455.28
    ],
    "b": [
      580.22,
      1455.28
    ],
    "photos": 5
  },
  {
    "label": "Huron and 181",
    "a": [
      549.42,
      1478.1
    ],
    "b": [
      549.42,
      1457.16
    ],
    "photos": 5
  },
  {
    "label": "South balcony return",
    "a": [
      570,
      1491.08
    ],
    "b": [
      549.86,
      1491.08
    ],
    "photos": 2
  },
  {
    "label": "East high shoulder",
    "a": [
      570,
      1458.1
    ],
    "b": [
      570,
      1478.9
    ],
    "photos": 1
  },
  {
    "label": "Bevel",
    "a": [
      549.42,
      1457.16
    ],
    "b": [
      551.27,
      1455.28
    ],
    "photos": 3
  },
  {
    "label": "Huron curtain wall",
    "a": [
      549.86,
      1491.08
    ],
    "b": [
      549.86,
      1478.1
    ],
    "photos": 2
  }
],
  views:[
  {
    "label": "Pahwa corner",
    "cam": [
      530.353,
      1.6,
      1425.46
    ],
    "look": [
      549.876,
      8.24,
      1448.239
    ],
    "fov": 59.81,
    "imageSize": [
      1529,
      1000
    ],
    "ref": "https://vikpahwa.com/wp-content/uploads/2021/04/20211222_2021_09743.jpg"
  },
  {
    "label": "Norsworthy skyline",
    "cam": [
      472.491,
      1.6,
      1425.71
    ],
    "look": [
      497.7,
      8.542,
      1441.973
    ],
    "fov": 64.14,
    "imageSize": [
      1692,
      1128
    ],
    "ref": "https://torontosocietyofarchitects.ca/wp-content/uploads/2022/08/lillian-h-smith-branch-toronto-public-library-05-toronto-society-architects-scott-norsworthy.jpg"
  },
  {
    "label": "Bombales south",
    "cam": [
      530.749,
      1.66,
      1514.114
    ],
    "look": [
      550.27,
      10.608,
      1491.334
    ],
    "fov": 66.36,
    "imageSize": [
      1217,
      913
    ],
    "ref": "https://www.livabl.com/articles/wp-content/uploads/2020/07/DesignHaus_Construction5.jpg.webp"
  },
  {
    "label": "College winter corner",
    "fov": 111.42,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=qpNk3znCTMZdRTA5qDN9Wg&heading=125&pitch=7&fov=80",
    "cam": [
      537.965,
      2.5,
      1449.803
    ],
    "look": [
      556.62,
      4.386,
      1473.298
    ]
  },
  {
    "label": "College reverse",
    "fov": 89.42,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=Hp4CZBVdDzdElOn8IX-TQw&heading=236&pitch=16&fov=75",
    "cam": [
      594.814,
      2.5,
      1434.966
    ],
    "look": [
      566.304,
      8.561,
      1444.3
    ]
  },
  {
    "label": "Huron south",
    "fov": 95.75,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=bj1QbYkf0Wq5cteeDohzyA&heading=55&pitch=8&fov=80",
    "cam": [
      531.963,
      2.5,
      1494.453
    ],
    "look": [
      559.394,
      3.517,
      1482.306
    ]
  },
  {
    "label": "College summer corner",
    "fov": 104.33,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=ibzbySUzdX5yPgFnVEluBg&heading=125&pitch=7&fov=75",
    "cam": [
      534.853,
      2.5,
      1448.251
    ],
    "look": [
      553.392,
      4.926,
      1471.837
    ]
  },
  {
    "label": "College seam",
    "fov": 91.41,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=3XcsmTUjFg6omkbIdGpVLQ&heading=236&pitch=16&fov=75",
    "cam": [
      594.532,
      2.5,
      1447.613
    ],
    "look": [
      565.985,
      8.029,
      1456.837
    ]
  }
],
  build(k) {
    const brick='brick:#965e51', stone='paint:#ded8cc', iron='paint:#352f30', trim='paint:#424852'
    const pane='glass:#677071', sky='glass:#858991', rib='paint:#77828c', sp='paint:#a7adb0'
    const rail='glass:#818e93', clay='paint:#c16b4e', dark='paint:#252935'
    const N=k.edge(551.27,1455.28,574.05,1455.28), W=k.edge(549.42,1478.1,549.42,1457.16)
    const B=k.edge(549.42,1457.16,551.27,1455.28)
    const block=(x:number,z:number,w:number,d:number,y:number,h:number,m:string)=>
      k.box({cx:x+w/2,cz:z+d/2,w,d},y,y+h,m,m)
    function sheet(f:Frame,x:number,y:number,w:number,h:number,z:number,m:string){
      k.quad(k.at(f,x,y,z),k.at(f,x+w,y,z),k.at(f,x+w,y+h,z),k.at(f,x,y+h,z),m,f.n)
    }
    function slab(f:Frame,t:number,y:number,w:number,h:number,d:number,m:string){
      k.boxF(f,t,y,w,h,-.03,d,m)
      sheet(f,t,y,w,h,-.03,m)
    }
    function number(f:Frame,mid:number,y:number,z:number,digits:string){
      const lines=[[0,0,.11,.022],[0,.11,.11,.022],[0,.22,.11,.022],[0,.02,.021,.09],[.09,.02,.021,.09],[0,.13,.021,.09],[.09,.13,.021,.09]]
      Array.from(digits).forEach((c,i)=>{
        for(const n of (c==='1'?'46':c==='8'?'0123456':c==='2'?'01236':'01246')){
          const [x,h,a,b]=lines[+n]
          k.boxF(f,mid+.11-i*.15+.11-x-a,y+h,a,b,z,z+.028,stone)
        }
      })
    }
    k.prism([[549.42,1457.16],[551.27,1455.28],[574.05,1455.28],[574.05,1478.1],[549.42,1478.1]],0,11.4,brick,trim)
    function shop(f:Frame,t:number,w:number,door:boolean,awning:boolean,poster:boolean){
      const q=(x:number,y:number,a:number,h:number,s:number,e:number,m:string)=>k.boxF(f,t+x,y,a,h,s,e,m)
      q(0,.025,w,4.15,0,.046,trim)
      q(.09,.09,w-.18,3.12,.046,.073,door?pane:sky)
      const n=Math.max(2,Math.round(w/1.05))
      for(let j=1;j<n;j++)q(j*w/n-.035,.09,.07,3.12,.073,.127,trim)
      q(.06,2.31,w-.12,.088,.133,.166,trim)
      if(door){
        const a=w/n
        for(const x of [a*.15,a*.86])q(x,.16,.04,2.09,.081,.134,iron)
        q(a*.7,.92,.04,.49,.086,.198,stone)
        q(.08,.081,a-.15,.081,.075,.16,iron)
      }
      if(poster){
        for(let j=door?1:0;j<n;j++){
          const a=w/n
          sheet(f,j*a+.107,.22,a-.21,2.03,.144,j%2?'paint:#373b69':'paint:#963533')
          sheet(f,j*a+.114,1.91,a-.23,.15,.159,clay)
          sheet(f,j*a+.19,.45,a-.38,.065,.171,stone)
        }
      }
      for(let j=0;j<6;j++)q(.06,3.37+j*.122,w-.12,.056,.05,.12,iron)
      if(awning){
        slab(f,t-.22,3.29,w+.44,.29,2.47,stone)
        q(-.16,3.59,w+.32,.046,-.01,2.34,sp)
        q(w/2-.43,3.58,.86,.39,2.29,2.38,dark)
        number(f,t+w/2,3.64,2.38,f===W?'181':'231')
      }
    }
    function heritage(f:Frame,count:number){
      const pitch=f.len/count, bevel=f===B
      for(let i=0;i<count;i++){
        const mid=(i+.5)*pitch, width=bevel?1.25:3.55
        const t=mid-width/2, lobby=f===W&&i<2
        shop(f,mid-(pitch-1.06)/2,pitch-1.06,f===N||lobby,f===W&&i===1,bevel||(f===W&&!lobby)||f===N&&i===2)
        const box=(x:number,y:number,w:number,h:number,z:number,d:number,m:string)=>k.boxF(f,x,y,w,h,z,d,m)
        for(const dx of [-1,1])box(mid+dx*(pitch/2-.266)-.263,0,.526,4.24,0,lobby?.76:.305,brick)
        if(!bevel){
          box(mid-pitch/2+.06,3.29,.103,.44,.294,lobby?.86:.43,iron)
          box(mid-pitch/2+.069,3.38,.082,.26,lobby?.86:.43,lobby?.89:.46,stone)
        }
        const sash=(x:number,y:number,w:number,h:number,n:number)=>{
          k.window(f,x,y,w,h,{glass:pane,frame:iron,panes:[n,1],surround:brick,sw:.117,proj:.219,sill:stone})
          for(let j=1;j<n;j++)box(x+w*j/n-.054,y,.108,h,.095,.187,iron)
          for(const h0 of [.6,1.5])box(x,y+h0,w,.065,.103,.138,iron)
          for(const a of [x,x+w-.067])box(a,y,.067,h,.055,.15,iron)
          box(x-.154,y+h+.131,w+.308,.219,0,.268,stone)
        }
        sash(t,5.12,width,1.95,bevel?1:3)
        box(t-.18,7.43,width+.36,.105,0,.32,stone)
        for(let j=0;j<(bevel?4:10);j++)box(t+j*width/(bevel?4:10),7.29,.087,.12,.268,.29,sp)
        const pair=bevel?1:2
        for(let j=0;j<pair;j++){
          const x=t+j*width/pair+.075, w=width/pair-.15
          sash(x,8.46,w,1.85,1)
          box(x,7.69,w,.49,0,.105,clay)
          for(let a=0;a<3;a++){
            const cx=x+(a+.5)*w/3
            for(const r of [1,.57]){
              const z=r===1?.147:.169
              k.face([[0,.186],[.157,0],[0,-.186],[-.157,0]].map(([u,v])=>k.at(f,cx+u*r,7.936+v*r,z)),r===1?brick:clay,f.n)
            }
          }
          for(let a=0;a<5;a++)box(x+a*w/5,10.7,.099,.119,0,.105,brick)
        }
      }
      for(let i=0;i<=count;i++){
        const w=i===0||i===count?.42:.78,t=i===0?0:i===count?f.len-w:i*pitch-w/2
        k.boxF(f,t,4.24,w,7.23,0,.326,brick)
        k.boxF(f,t,11.47,w,.146,0,.366,stone)
      }
      k.boxF(f,.05,11.25,f.len-.1,.146,0,.288,stone)
    }
    heritage(N,4);heritage(W,4);heritage(B,1)
    // Continuous curtain wall. Vertical fins stand forward of the spandrels.
    function curtain(f:Frame,start:number,end:number,n:number,panels:number,bal=false){
      const dy=(end-start)/n, dx=f.len/panels
      for(let j=0;j<n;j++){
        const y=start+j*dy
        sheet(f,0,y,f.len,dy*.215,.032,sp)
        for(const a of [.015,.14,.22,.843])sheet(f,0,y+dy*a,f.len,.065,.066,rib)
        for(let i=0;i<panels;i++)if((i*5+j*3)%9<2)
          sheet(f,i*dx+.02,y+.235*dy,dx-.04,.59*dy,.042,(i+j)%3?pane:'glass:#989999')
        if(bal&&j>0){
          for(let i=1;i<panels-2;i+=7){
            slab(f,i*dx,y,dx*3,.103,.33,rib)
            k.boxF(f,i*dx,y+.103,dx*3,.94,.25,.306,rail)
            k.boxF(f,i*dx,y+1.043,dx*3,.045,.246,.314,rib)
          }
        }
      }
      for(let j=0;j<=panels;j++)k.boxF(f,Math.min(f.len-.062,Math.max(0,j*dx-.031)),start,.062,end-start,.012,.117,rib)
    }
    block(574.05,1455.63,6.17,17.91,0,11.36,sky)
    block(580.22,1455.64,.09,17.79,0,11.4,rib)
    const entry=k.edge(574.05,1455.63,580.22,1455.63)
    shop(entry,.25,5.65,true,true,false)
    for(let j=0;j<4;j++)sheet(entry,.1,4.28+j*.37,5.92,.32,.13,sp)
    curtain(entry,4.23,11.36,2,5)
    block(568.3,1473.5,7.35,5.35,0,11.33,sp)
    block(549.86,1478.1,20.14,12.98,0,11.43,sky)
    // Close the older west wall tail inside the Huron termination.
    block(549.31,1478.09,.62,1.83,0,11.48,brick)
    block(549.26,1478.07,.72,1.91,11.48,.14,stone)
    block(549.21,1476.97,.94,1.39,0,4.12,brick)
    const S=k.edge(570,1491.08,549.86,1491.08)
    curtain(k.edge(549.86,1491.08,549.86,1479.92),0,11.43,3,9,false)
    curtain(S,0,11.43,3,15)
    // Dark rear of the loading recess. No drive-through implied.
    k.boxF(S,4.82,.01,6.37,7.48,0,.166,dark)
    for(const t of [4.53,11.19])k.boxF(S,t,0,.29,7.51,0,.98,rib)
    slab(S,4.51,7.51,6.99,.205,.99,sp)
    for(let i=0;i<16;i++)sheet(S,4.91,.44*i+.29,6.18,.036,.192,trim)
    // 2015 Map 2 sets the step sequence. Screened party faces stay plain.
    const tier:V2[]=[[552.09,1457.9],[557.55,1457.9],[557.55,1456.44],[580.18,1456.44],[580.18,1473.69],[575.83,1473.69],[575.83,1479.61],[580.23,1479.61],[580.23,1486.15],[570.04,1486.15],[570.04,1491.04],[549.92,1491.04],[549.92,1473.18],[552.09,1473.18]]
    k.prism(tier,11.26,24.5,sky,sp)
    k.face(tier.map(([x,z])=>k.at(N,x-551.27,11.26,1455.28-z)),rib)
    for(const i of [0,1,2,8,9,10,11,12,13]){
      const f=k.edge(...tier[i],...tier[(i+1)%tier.length])
      curtain(f,11.52,24.5,5,Math.max(1,Math.round(f.len/1.25)),[2,11].includes(i))
    }
    block(570.12,1479.72,10.13,6.48,0,11.32,rib)
    block(551.72,1458.1,18.28,30.79,24.44,27.56,sky)
    curtain(k.edge(551.72,1458.1,570,1458.1),24.5,52,10,14,true)
    curtain(k.edge(570,1458.1,570,1488.89),24.5,52,10,23)
    curtain(k.edge(551.72,1488.89,551.72,1458.1),24.5,52,10,24,true)
    curtain(k.edge(570,1488.89,551.72,1488.89),24.5,52,10,14)
    block(551.78,1458.16,5.48,21.2,52,6,sky)
    curtain(k.edge(551.78,1479.36,551.78,1458.16),52,58,2,16)
    curtain(k.edge(551.78,1458.16,557.26,1458.16),52,58,2,4)
    block(557.26,1461.59,7.47,17.68,52,4.5,sp)
    for(let j=0;j<15;j++){
      const f=j<5?k.edge(570.04,1491.04,549.92,1491.04):k.edge(570,1488.89,551.72,1488.89)
      const y=j<5?11.52+j*2.596:24.5+(j-5)*2.75
      for(const t of [j<5?1.63:.59,7.02]){
        slab(f,t,y,4.97,.194,1.66,stone)
        k.boxF(f,t,y+.194,4.97,1.01,1.59,1.654,rail)
        for(const u of [t,t+4.9])k.boxF(f,u,y+.194,.07,1.01,0,1.59,rail)
        k.boxF(f,t,y+1.204,4.97,.043,1.56,1.665,rib)
      }
    }
    // Drive canopy, with a closed underside and independent piers.
    const roof=k.edge(570.6,1499.04,570.6,1485.7)
    k.boxF(roof,0,4.43,13.34,.91,-9.68,0,rib)
    sheet(roof,0,4.43,13.34,.91,-9.68,sp)
    for(const x of [570.9,579.38])for(const z of [1486.41,1498.25])block(x,z,.39,.44,0,4.43,stone)
    block(568.6,1478.16,6.87,8.22,0,11.28,rib)
    // Thin site elements stay on building side of both mapped footpaths.
    const leaf='paint:#56744a', turf='paint:#798054', soil='paint:#584438'
    function tree(x:number,z:number){
      k.ngon(x,z,.53,.04,.083,soil,9,soil)
      k.ngon(x,z,.067,.083,3.1,soil,7,soil)
      k.dome(x,z,1.06,2.67,1.52,leaf,7,3)
      k.dome(x,z,1.06,2.67,-.86,leaf,7,2)
      k.dome(x+.38,z-.35,.77,2.59,1.32,leaf,6,3)
    }
    for(const [x,z,w,d] of [[546.88,1457.9,2.06,9.36],[546.92,1479.61,2.62,11.93],[547,1493.1,4.8,2.19],[556.1,1452.84,4.94,1.55]])
      block(x,z,w,d,.003,.049,turf)
    for(const [x,z] of [[547.96,1459.71],[547.97,1466.41],[548.28,1480.86],[548.41,1490.66],[558.64,1453.5]])tree(x,z)
    block(546.95,1472.82,2.02,.68,.008,.149,soil)
    for(let j=0;j<5;j++)k.dome(547.2+j*.37,1473.17,.31,.155,.32,leaf,6,2)
    for(const z of [1462.46,1464.08])block(547.31,z,.31,.085,.052,.38,trim)
    for(let i=0;i<4;i++){
      block(547.18+i*.13,1462.29,.11,2,.432,.052,sp)
      block(547.68,1462.29,.064,2,.501+i*.098,.072,sp)
    }
    block(548.7,1484.04,1.09,3.22,.058,.1,stone)
    for(const z of [1484.21,1487.07])k.ngon(548.89,z,.098,.158,1.21,'paint:#e3b449',8,'paint:#e3b449')
    for(const z of [1484.65,1486.54])k.ngon(549.32,z,.057,.158,1.34,trim,7,trim)
    block(549.24,1484.54,.155,2.2,1.34,.107,trim)
    block(549.19,1485.08,.28,.49,.72,.5,rib)
    block(546.57,1491.64,23.91,1.31,.003,.038,'concrete:#b9b5ab')
    k.ngon(551.29,1494,.066,.052,1.05,trim,7,trim)
    k.ngon(551.29,1494,.092,1.05,1.21,stone,7,stone)
  }
}
export default model
