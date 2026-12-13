import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';
const model: BuildingModel={
  name:'Toronto Public Library - Lillian H. Smith',overlay:true,
  facades:[
  {
    "label": "College archivolts",
    "a": [
      510.83,
      1454.69
    ],
    "b": [
      519.02,
      1454.79
    ],
    "photos": 1
  },
  {
    "label": "College paired towers",
    "a": [
      500.13,
      1454.55
    ],
    "b": [
      529.89,
      1454.93
    ],
    "photos": 1
  },
  {
    "label": "Huron wall",
    "a": [
      529.89,
      1454.93
    ],
    "b": [
      529.26,
      1485.7
    ],
    "photos": 1
  },
  {
    "label": "Garden return",
    "a": [
      529.26,
      1485.49
    ],
    "b": [
      517.88,
      1485.34
    ],
    "photos": 1
  }
],
  views:[
  {
    "label": "College normal",
    "ref": "ref0.jpeg",
    "cam": [
      515,
      1.64,
      1431
    ],
    "look": [
      515,
      10.5,
      1454
    ],
    "fov": 82,
    "imageSize": [
      1692,
      1128
    ]
  },
  {
    "label": "Northeast",
    "ref": "ref1.jpeg",
    "cam": [
      549,
      1.65,
      1432
    ],
    "look": [
      524,
      8.2,
      1458
    ],
    "fov": 76,
    "imageSize": [
      1692,
      1128
    ]
  },
  {
    "label": "Wide Huron",
    "ref": "ref2.jpeg",
    "cam": [
      551,
      1.62,
      1437
    ],
    "look": [
      523,
      10.8,
      1458
    ],
    "fov": 83,
    "imageSize": [
      1613,
      1210
    ]
  },
  {
    "label": "Huron garden reverse",
    "ref": "ref3.jpeg",
    "cam": [
      545,
      1.65,
      1494
    ],
    "look": [
      529,
      8.7,
      1478
    ],
    "fov": 90,
    "imageSize": [
      1470,
      1103
    ]
  },
  {
    "label": "Northwest",
    "ref": "ref4.jpeg",
    "cam": [
      478,
      1.62,
      1426
    ],
    "look": [
      527,
      9.4,
      1450
    ],
    "fov": 65,
    "imageSize": [
      1692,
      1128
    ]
  },
  {
    "label": "Ativak84 • archivolts",
    "ref": "ativak84-north-entrance-20210204.jpg",
    "cam": [
      515.5,
      1.68,
      1447.35
    ],
    "look": [
      515,
      2.72,
      1455
    ],
    "fov": 77,
    "imageSize": [
      956,
      717
    ]
  }
],
  build(k){
    const [,F,E,S]=model.facades!.map(({a,b})=>k.edge(...a,...b));
    const brick='brick:#d4bca4,#b99881',dark='brick:#514852,#88797a',sill='paint:#d3beaa';
    const steel='paint:#39373a',black='paint:#242227',bronze='paint:#817770',glass='glass:#293336';
    const copper='copper:#74968c',gate='paint:#986337',base='ashlar:#bba899';
    const N=F, c=14.76;
    function block(f:Frame,start:number,w:number,d:number){
      k.boxF(f,start,.016,w,18.217,.033,d,brick);
      k.boxF(f,start+.004,.023,w-.008,.592,d+.01,d+.118,base);
      for(const y of [8.37,9.42,13.34,16.87])k.boxF(f,start+.008,y,w-.016,.103,d+.008,d+.108,sill);
      k.boxF(f,start-.055,17.45,w+.11,.66,d+.012,d+.364,steel);
      k.boxF(f,start-.071,18.12,w+.142,.154,d+.006,d+.451,black);
      const n=Math.round(w/1.234),p=w/n;
      for(let i=0;i<n;i++)for(const y of [14.31,15.98]){
        const x=start+(i+.5)*p;
        const pt=(u:number,v:number)=>k.at(f,x+u,y+v,d+.056);
        k.quad(pt(-p*.492,0),pt(0,.777),pt(p*.492,0),pt(0,-.777),dark,f.n);
      }
    }
    function panes(f:Frame,x:number,y:number,w:number,h:number,cols:number,rows:number,z:number){
      k.boxF(f,x,y,w,h,z,z+.051,glass);
      for(let i=0;i<=cols;i++)k.boxF(f,x+i*w/cols-.036,y+.012,.072,h-.024,z+.055,z+.146,steel);
      for(let j=0;j<=rows;j++)k.boxF(f,x+.014,y+j*h/rows-.036,w-.028,.072,z+.054,z+.148,steel);
    }
    function opening(f:Frame,x:number,y:number,w:number,h:number,z:number,cols=2,rows=3){
      panes(f,x-w/2,y,w,h,cols,rows,z+.079);
      for(const s of [-1,1])k.boxF(f,x+s*(w/2+.118)-.104,y-.045,.208,h+.094,z+.069,z+.377,brick);
      k.boxF(f,x-w/2-.242,y+h+.054,w+.484,.193,z+.068,z+.41,brick);
      k.boxF(f,x-w/2-.204,y-.177,w+.408,.127,z+.067,z+.48,sill);
    }
    function pair(f:Frame,x:number,z:number){
      for(const sign of [-1,1]){
        const t=x+sign*1.81;
        opening(f,t,.63,2.37,7.32,z,2,8);
        opening(f,t,9.98,2.21,2.79,z,2,3);
        k.boxF(f,t-.137,9.83,.274,3.123,z+.224,z+.394,brick);
      }
    }
    block(N,-.39,12.76,1.18);block(N,17.17,12.99,1.19);
    pair(N,6.08,1.18);pair(N,23.54,1.19);
    for(let i=-2;i<=2;i++)opening(N,6.08+i*1.34,14.58,.52,.86,1.251,1,1);
    opening(N,23.54,13.92,2.42,2.71,1.264);
    k.boxF(N,23.4,13.86,.28,2.9,1.482,1.685,brick);
    // Inner curtain wall in the existing 2.4 m City notch.
    panes(N,12.386,5.57,4.76,9.43,5,11,-2.03);
    k.boxF(N,12.35,15.08,4.81,2.73,-2.05,.312,bronze);
    for(const s of [-1,1]){
      const side={o:k.at(N,c+s*2.409,0,-2.03),u:N.n,n:N.u.clone().multiplyScalar(-s),len:3.21};
      k.boxF(side,0,5.45,3.205,12.54,.007,.121,brick);
    }
    // A real soffit wraps over the independent recessed door plane.
    k.boxF(N,c-4.294,.019,8.588,5.85,-.31,1.302,brick);
    k.boxF(N,c-4.33,5.878,8.66,.116,.122,1.42,sill);
    function arch(f:Frame,mid:number,y:number,rx:number,ry:number,z:number,inner:number,finish:string){
      const point=(i:number,r:number,d:number)=>{
        const a=i*Math.PI/64;
        return k.at(f,mid+(rx+r)*Math.cos(a),y+(ry+r)*Math.sin(a),d);
      };
      const profile=[[0,inner],[0,z],[.105,z+.15],[.201,z+.09],[.31,z+.241],[.423,z+.17],[.79,z+.17],[.88,z+.23],[.973,z+.14],[.973,inner]];
      for(let j=1;j<profile.length;j++){
        const [r,d]=profile[j-1],[R,D]=profile[j];
        for(let i=0;i<64;i++){
          const hint=j===1?k.at(f,mid,y,0).sub(point(i,0,0)):j===9?point(i,0,0).sub(k.at(f,mid,y,0)):f.n;
          k.quad(point(i,r,d),point(i+1,r,d),point(i+1,R,D),point(i,R,D),j===1?finish:i%2?brick:sill,hint);
        }
      }
      if(y>.1)for(const s of [-1,1])k.boxF(f,mid+s*(rx+.48)-.48,.01,.96,y-.011,inner,z,base);
    }
    arch(N,c,.03,3.27,3.93,2.38,1.322,'paint:#dad9c9');
    const arc=Array.from({length:65},(_,i)=>k.at(N,c+3.264*Math.cos(i*Math.PI/64),.03+3.923*Math.sin(i*Math.PI/64),1.335));
    k.face(arc,glass,N.n);
    panes(N,c-2.37,.064,4.74,2.438,6,1,1.357);
    for(const s of [-1,1])k.boxF(N,c+s*.161,.905,.049,.655,1.514,1.64,bronze);
    k.boxF(N,c-1.68,.024,3.36,.047,1.56,2.67,base);
    // Hand-built block lettering along the brick band.
    const alphabet:Record<string,string>={T:'111010010010010',O:'111101101101111',R:'110101110101101',N:'101111111111101',P:'110101110100100',U:'101101101101111',B:'110101110101110',L:'100100100100111',I:'111010010010111',C:'111100100100111',A:'010101111101101',Y:'101101010010010'};
    [...'TORONTO PUBLIC LIBRARY'].forEach((letter,i)=>{
      const a=.443+i*.1074;
      [...(alphabet[letter]??'')].forEach((bit,j)=>{
        if(bit==='0')return;
        const p=(s:number,t:number)=>k.at(N,c+(3.873+t)*Math.cos(a+s),.03+(4.533+t)*Math.sin(a+s),2.561);
        const s=(j%3-1)*.013,t=(2-Math.floor(j/3))*.052;
        k.quad(p(s,t),p(s+.012,t),p(s+.012,t+.05),p(s,t+.05),steel,N.n);
      });
    });
    // The College entrance faces north. From the sidewalk Edgar is on the left
    // (east) and Judith is on the right. Local u points towards the doorway.
    // TPL's Vandermolen archive identifies them. Profiles and feather counts estimated.
    const patina='paint:#797a76', polished='paint:#a59880';
    for(const side of [-1,1]){
      const x=c+side*2.74, lion=side===1;
      k.boxF(N,x-.56,.018,1.12,.53,1.51,2.82,base);
      const point=(u:number,y:number,d:number)=>k.at(N,x-u*side,y,d);
      // Cross-sections [height, inward, depth, half-width, half-depth].
      type Slice=[number,number,number,number,number];
      function loft(rows:Slice[],mat=bronze,n=8) {
        const loops=rows.map(([y,u,d,w,r])=>Array.from({length:n},(_,i)=>{
          const a=i*Math.PI*2/n;
          return point(u+w*Math.sin(a),y,d+r*Math.cos(a));
        }));
        for(let j=1;j<loops.length;j++) {
          const a=loops[j-1],b=loops[j],q=rows[j-1],origin=point(q[1],q[0],q[2]);
          for(let i=0;i<n;i++){
            const h=(i+1)%n;
            const normal=a[i].clone().add(a[h]).multiplyScalar(.5).sub(origin);
            k.quad(a[i],a[h],b[h],b[i],mat,normal);
          }
        }
        const up=point(0,1,0).sub(point(0,0,0));
        k.face(loops[loops.length-1],mat,up);
        k.face(loops[0],mat,up.clone().negate());
      }
      function oval(u:number,y:number,d:number,w:number,h:number,r:number,mat=bronze,n=7){
        loft([[-.99,.16],[-.54,.84],[.16,1],[.74,.67],[.993,.11]].map(([t,s])=>[y+h*t,u,d,w*s,r*s]),mat,n);
      }
      loft([[.552,0,2.04,.32,.39],[.68,-.025,1.99,.42,.43],[.96,-.03,2.015,.4,.42],
        [1.21,.015,2.15,.33,.36],[1.4,.055,2.23,.39,.4],[1.62,.09,2.26,.344,.343],
        [1.81,.14,2.31,.214,.19]],bronze,12);
      for(const s of [-1,1]){
        oval(s*.287,.84,1.94,.217,.282,.318,bronze,9);
        const u=s*.175;
        loft([[.59,u,2.59,.123,.127],[.78,u,2.55,.103,.114],[1.01,u,2.49,.128,.141],
          [1.265,u+.022,2.45,.16,.177],[1.45,u+.034,2.32,.146,.157]],patina);
        oval(u,.639,2.62,.158,.107,.15);
        for(let i=-1;i<=1;i++)oval(u+i*.091,.62,2.732-.02*Math.abs(i),.054,.067,.086,polished,6);
        // Swept wings and overlapping ridges, tucked back beneath the archivolt.
        loft([[.94,s*.327,1.94,.053,.157],[1.21,s*.35,2.005,.11,.32],
         [1.54,s*.354,2.05,.115,.359],[1.805,s*.38,1.953,.094,.31],
         [1.98,s*.408,1.813,.047,.205],[2.064,s*.405,1.661,.009,.041]],patina);
        for(let j=0;j<5;j++){
          const d=1.715+j*.118;
          loft([[.999+.059*j,s*.38,d+.155,.012,.016],
            [1.27+.049*j,s*.44,d+.05,.04,.062],[1.574+j*.02,s*.467,d,.032,.052],
            [1.951-j*.062,s*.456,d-.058,.012,.01]],j%2?bronze:patina,6);
        }
      }
      // A local facial axis turned into the arch. Cross sections follow the
      // swept brows, muzzle, lower jaw and hooked bill visible in TPL 1,2,7,8.
      const sweep=(rows:Slice[],mat=bronze,n=10)=>loft(rows.map(([y,f,r,w,h])=>
        [y,.08+.883*f-.469*r,2.342+.469*f+.883*r,w,h]),mat,n);
      const bead=(f:number,r:number,y:number,w:number,h:number,mat=bronze)=>
        oval(.08+.883*f-.469*r,y,2.342+.469*f+.883*r,w,h,w,mat,9);
      const dark='paint:#514e46',light='paint:#958b76';
      if(lion){
        oval(.048,1.788,2.315,.39,.423,.364,patina,14);
        // Locks of mane curl over the cheek and taper in staggered layers.
        for(let j=0;j<13;j++){
          const a=j*.372+.82,fr=.348*Math.cos(a),r=.343*Math.sin(a),t=1.263+.114*Math.cos(3*a);
          sweep([[t,fr+.078,r,.008,.01],[t+.12,fr-.023,r,.061,.076],
            [1.638,fr-.042,r,.112,.104],[1.791,fr+.034,r,.119,.104],
            [1.957,fr+.042,r*.96,.109,.094],[2.113,fr*.76-.04,r*.84,.083,.071],
            [2.232,fr*.51-.119,r*.6,.009,.008]],j%3===0?light:patina,8);
        }
        sweep([[1.586,.23,0,.119,.126],[1.73,.265,0,.2,.22],[1.882,.184,0,.27,.282],
          [2.026,.129,0,.247,.259],[2.138,.072,0,.152,.143]],bronze,13);
        for(const s of [-1,1]){
          bead(.002,s*.249,2.061,.097,.116,patina);
          bead(.375,s*.138,1.913,.051,.039,dark);
          bead(.401,s*.15,1.908,.028,.022,polished);
          sweep([[1.937,.394,s*.109,.061,.051],[1.984,.375,s*.135,.088,.079],
            [2.041,.29,s*.192,.073,.079],[2.061,.204,s*.212,.033,.051]],light);
          bead(.477,s*.085,1.752,.125,.098,light);
        }
        sweep([[1.708,.457,0,.073,.07],[1.804,.488,0,.095,.098],[1.921,.363,0,.097,.081],
          [2.012,.285,0,.09,.071]],patina);
        sweep([[1.761,.579,0,.052,.048],[1.809,.596,0,.066,.086],[1.85,.557,0,.066,.094]],dark);
        sweep([[1.605,.386,0,.107,.129],[1.645,.448,0,.137,.132],[1.69,.473,0,.095,.118]],bronze);
        bead(.504,0,1.669,.081,.018,dark);
      }else{
        sweep([[1.303,-.016,0,.277,.32],[1.54,.034,0,.332,.349],[1.762,.041,0,.298,.288],
          [1.93,.098,0,.283,.264],[2.047,.092,0,.257,.233],[2.137,.05,0,.136,.132]],patina,14);
        for(const s of [-1,1]){
          for(let j=0;j<4;j++){
            const r=s*(.057+.077*j),f=.336-.061*j;
            sweep([[1.174+j*.065,f+.047,r,.008,.01],[1.435+j*.038,f-.025,r,.065,.071],
              [1.599,f+.036,r,.081,.082],[1.764,f+.04,r,.073,.067],[1.922,f-.06,r,.051,.057]],j%2?patina:bronze,7);
          }
          bead(.257,s*.216,1.944,.061,.048,dark);
          bead(.277,s*.235,1.941,.035,.031,polished);
          sweep([[1.926,.412,s*.109,.054,.046],[1.987,.295,s*.198,.141,.063],
            [2.06,.133,s*.236,.111,.053],[2.096,-.031,s*.245,.027,.023]],light);
        }
        sweep([[1.666,.647,0,.011,.012],[1.737,.625,0,.051,.053],[1.811,.519,0,.159,.108],
          [1.883,.441,0,.19,.142],[1.941,.357,0,.113,.097],[1.972,.296,0,.042,.048]],light,13);
        sweep([[1.678,.298,0,.096,.1],[1.754,.422,0,.153,.122],[1.797,.456,0,.128,.119]],dark);
      }
      // Relief on the chest between the front legs.
      for(const s of [-1,1])for(let i=0;i<3;i++){
        const u=.016+s*(.056+i*.092);
        loft([[1.013+.065*i,u,2.505,.009,.012],[1.258,u+.042*s,2.573,.066,.063],
         [1.431,u-.023*s,2.581,.075,.071],[1.611,u,2.529,.058,.056]],i%2?light:patina,7);
      }
    }
    block(E,-1.134,13.47,.53);block(E,12.348,6.11,.327);block(E,18.464,12.54,.63);
    pair(E,6.21,.53);
    opening(E,6.21,13.9,2.45,2.66,.605);
    opening(E,15.39,.658,4.79,7.68,.373,4,8);
    opening(E,15.39,9.92,4.68,2.73,.373,4,3);
    for(let i=-1;i<=1;i++)opening(E,15.39+i*1.51,14.66,.598,.72,.394,1,1);
    for(const x of [21.07,22.74,25.29,26.96])opening(E,x,6.23,.927,2.66,.635,1,3);
    for(const x of [21.91,26.13])opening(E,x,10.04,2.092,2.77,.642);
    for(const x of [19.64,29.16])opening(E,x,.21,1.14,2.68,.661,1,2);
    const g=24.55;
    arch(E,g,2.81,3.014,.905,1.39,.778,base);
    const top=Array.from({length:65},(_,i)=>k.at(E,g+3.009*Math.cos(i*Math.PI/64),2.808+.902*Math.sin(i*Math.PI/64),.789));
    k.face([k.at(E,g-3.01,.03,.789),k.at(E,g+3.01,.03,.789),...top],gate,E.n);
    for(let i=-5;i<=5;i++)k.boxF(E,g+i*.536,.09,.022,2.69,.791,.808,bronze);
    block(S,-.64,S.len+.64,.58);
    k.window(S,6.12,.68,2.48,7.3,{shape:'round',glass,frame:steel,panes:[3,6],surround:brick,sw:.32,z:.61,proj:.42});
    for(const x of [2.14,4.57,9.91])for(const y of [7.04,11.68])opening(S,x,y,.28,1.36,.613,1,1);
    for(let x=.3;x<S.len;x+=.16)k.boxF(S,x,.02,.029,1.374,1.65,1.685,steel);
    k.boxF(S,.23,1.396,S.len-.21,.063,1.625,1.701,steel);
    // Hipped metal panels, central saddle and round dormers.
    k.mansard({cx:514.93,cz:1469.89,w:30.9,d:32.11,rot:.012},18.28,20.75,20.78,4.25,copper);
    for(const x of [506.32,523.63])k.hip({cx:x,cz:1460.42,w:12.6,d:13.17,rot:.012},18.35,21.44,copper,.13);
    k.boxF(N,12.43,17.81,4.65,.43,-3.51,.381,steel);
    k.boxF(N,1.98,18.29,1.78,3.26,-5.8,-4.25,brick);
    k.boxF(N,1.86,21.58,2.02,.186,-5.98,-4.068,steel);
    function port(f:Frame,x:number,z:number){
      const ring=(r:number,d:number)=>Array.from({length:32},(_,i)=>k.at(f,x+r*Math.cos(i*Math.PI/16),19.34+r*Math.sin(i*Math.PI/16),z+d));
      const outside=ring(.95,0),inside=ring(.771,.012),back=ring(.95,-2.58);
      k.face(outside,copper,f.n,[inside]);k.face(inside,glass,f.n);
      for(let i=0;i<32;i++){
        const j=(i+1)%32;
        k.quad(outside[i],back[i],back[j],outside[j],copper,outside[i].clone().sub(k.at(f,x,19.34,z)));
      }
      for(const s of [-1,1]){
        const p=(a:number,b:number)=>k.at(f,x+a,19.34+s*a+b,z+.052);
        k.quad(p(-.54,-.031),p(.54,-.031),p(.54,.031),p(-.54,.031),sill,f.n);
      }
    }
    port(N,6.09,.25);port(N,23.53,.25);port(E,6.21,-.35);port(E,24.12,-.35);
    const pole=k.at(N,23.54,0,-5.39);
    k.ngon(pole.x,pole.z,.032,21.15,23.8,steel,8);
  }
};
export default model;
