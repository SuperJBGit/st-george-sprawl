import type { BuildingModel } from '../kit/models';
import type { Frame } from '../kit/kit';

// World 138 / City 560. No replacement of the party edge or Soldier's Memorial Slype.
const model:BuildingModel={
  name:'Teefy Hall', overlay:true,
  facades:[
  {
    "label": "Crescent gable",
    "a": [
      1311.24,
      860.6
    ],
    "b": [
      1311.04,
      850.26
    ],
    "photos": 1
  },
  {
    "label": "South chapel-profile door",
    "a": [
      1317.24,
      860.5
    ],
    "b": [
      1312.74,
      860.575
    ],
    "photos": 1
  },
  {
    "label": "South grouped lights",
    "a": [
      1334.24,
      860.218
    ],
    "b": [
      1317.24,
      860.5
    ],
    "photos": 1
  },
  {
    "label": "Court lightwell",
    "a": [
      1311.04,
      850.26
    ],
    "b": [
      1331.04,
      849.93
    ],
    "photos": 1
  },
  {
    "label": "Court back",
    "a": [
      1331.04,
      849.93
    ],
    "b": [
      1330.85,
      839.7
    ],
    "photos": 1
  },
  {
    "label": "Fisher frontage",
    "a": [
      1340.95,
      839.5
    ],
    "b": [
      1341.34,
      860.1
    ],
    "photos": 1
  }
],
  views:[
  {
    "label": "Southwest entrance",
    "ref": "simonp-2009-southwest.jpg",
    "cam": [
      1297,
      1.58,
      877
    ],
    "look": [
      1319,
      7.6,
      859
    ],
    "fov": 67,
    "imageSize": [
      960,
      720
    ]
  },
  {
    "label": "West court",
    "ref": "hitchcock-2015-west-court.jpg",
    "cam": [
      1314,
      1.6,
      835
    ],
    "look": [
      1327,
      6,
      848
    ],
    "fov": 85,
    "imageSize": [
      720,
      477
    ]
  },
  {
    "label": "Fisher • Quad",
    "ref": "hitchcock-2015-east-quad.jpg",
    "cam": [
      1363,
      1.62,
      833
    ],
    "look": [
      1340,
      5.9,
      852
    ],
    "fov": 82,
    "imageSize": [
      720,
      477
    ]
  }
],
  build(k){
    const W=k.edge(1311.24,860.6,1311.04,850.26), S=k.edge(1341.34,860.1,1311.24,860.6);
    const N=k.edge(1311.04,850.26,1331.04,849.93), C=k.edge(1331.04,849.93,1330.82,838.22);
    const E=k.edge(1340.89,836.3,1341.34,860.1);
    const wall='ashlar:#c2b294',stone='ashlar:#d9c9a9',trim='paint:#d8c9ad',copper='paint:#517768';
    const wood='paint:#643821',iron='paint:#302e2b',roof='slate:#575754',glass='glass:#374044';
    const offset=(F:Frame,d:number)=>({...F,o:F.o.clone().addScaledVector(F.n,d)});
    function skin(F:Frame,l:number,r:number,h:number){
      k.boxF(F,l,.013,r-l,h-.013,.046,.365,wall);
      const stop=F===S?26.38:F===E?8.08:undefined;
      if(stop===undefined)k.boxF(F,l+.008,1.49,r-l-.016,.13,.37,.461,stone);
      else {
        const half=F===S?.99:.77;
        k.boxF(F,l+.008,1.49,stop-half-l-.008,.13,.37,.461,stone);
        k.boxF(F,stop+half,1.49,r-stop-half-.008,.13,.37,.461,stone);
      }
      k.boxF(F,l+.012,h-.21,r-l-.024,.17,.372,.55,copper);
    }
    skin(W,-.33,W.len+.33,12.21);
    skin(S,6.93,S.len+.32,12.23);
    skin(N,-.32,N.len,12.24);
    skin(C,.01,13.46,12.26);
    skin(E,.06,E.len,12.27);
    // Keep the unsurveyed shared arch clear of new opening claims.
    for(const [F,x] of [[E,2.24],[C,11.33]] as const){
      k.boxF(F,x,.06,.5,6.12,.38,.78,wall);
      k.boxF(F,x-.052,6.19,.6,.19,.37,.85,stone);
      group(F,x+.24,7.51,2,2.55,.8);
    }
    k.gable({cx:1323.87,cz:855.21,w:25.93,d:11.18,rot:-.0166},12.31,18.51,roof,wall,.18);
    k.gable({cx:1336.12,cz:848.25,w:23.55,d:10.81,rot:Math.PI/2-.019},12.33,18.54,roof,wall,.19);
    function group(F:Frame,c:number,y:number,n:number,h:number,p=.74,z=.39){
      const start=c-p*n/2,w=n*p;
      k.boxF(F,start-.09,y-.15,w+.18,.144,z-.023,z+.344,stone);
      k.boxF(F,start-.067,y+h+.012,w+.134,.105,z-.022,z+.239,stone);
      for(let i=0;i<n;i++){
        const x=start+i*p;
        k.boxF(F,x+.036,y,p-.072,h,z,z+.046,glass);
        k.boxF(F,x+p/2-.018,y+.017,.036,h-.034,z+.05,z+.09,iron);
        if(h>1.5){
          k.boxF(F,x+.058,y+h*.68,p-.116,.112,z+.05,z+.204,trim);
          for(const f of [.24,.48,.84])k.boxF(F,x+.06,y+h*f,p-.12,.028,z+.051,z+.079,iron);
        }
      }
      for(let i=0;i<=n;i++)k.boxF(F,start+i*p-.073,y,.146,h,z-.016,z+.25,stone);
    }
    function rail(F:Frame,x:number,w:number,y:number,z:number){
      const n=Math.ceil(w/.29);
      for(let i=0;i<=n;i++)k.boxF(F,x+i*w/n,y,.027,1.15,z,z+.031,iron);
      k.boxF(F,x-.03,y+1.154,w+.09,.043,z-.012,z+.046,iron);
    }
    function door(F:Frame,x:number,pointed:boolean){
      const y=pointed?.96:.48,w=pointed?1.98:1.54,h=pointed?4.04:2.63;
      const shape=pointed?'pointed':'rect';
      const ring=(extra:number,d:number)=>k.outline(x-w/2,y,w,h,shape,extra).map(([u,v])=>k.at(F,u,v,d));
      k.face(ring(0,.414),wood,F.n);
      const limits=[[0,.415],[0,.83],[.095,.9],[.139,.86],[.233,.97],[.325,.98],[.325,.372]];
      for(let j=1;j<limits.length;j++){
        const a=ring(limits[j-1][0],limits[j-1][1]),b=ring(limits[j][0],limits[j][1]);
        for(let i=1;i<a.length;i++){
          const q=(i+1)%a.length;
          const hint=F.n.clone();
          if(j===1||j===6)hint.copy(k.at(F,x,y+1.2,0).sub(a[i])).multiplyScalar(j===1?1:-1);
          k.quad(a[i],a[q],b[q],b[i],j===1?wall:stone,hint);
        }
      }
      k.boxF(F,x-.022,y,.044,h-.02,.42,.46,iron);
      for(const side of [-1,1]){
        k.boxF(F,x+side*.18-.03,y+.84,.06,.33,.45,.51,iron);
        const u=x+side*(w/2+.66);
        k.boxF(F,u-.038,y+2.12,.076,.072,.376,.97,iron);
        k.boxF(F,u-.114,y+1.72,.228,.39,.78,1.02,'paint:#ede2ba');
        for(const h0 of [1.66,2.115])k.boxF(F,u-.145,y+h0,.29,.049,.74,1.06,iron);
      }
      if(!pointed){
        group(F,x,y+2.16,3,.4,.49,.428);
        k.boxF(F,x-.26,y+3.05,.52,.52,.38,.68,stone);
      }
      const steps=pointed?6:3;
      for(let i=0;i<steps;i++)
        k.boxF(F,x-1.48,.009+i*.16,2.96,.154,.372,1.99+(steps-i-1)*.32,stone);
      for(const u of [x-1.42,x+1.42]){
        for(let j=0;j<3;j++)k.boxF(F,u,y,.04,1,.68+j*.62,.72+j*.62,iron);
        k.boxF(F,u-.008,y+1,.056,.054,.64,2.02,iron);
        const end=1.99+(steps-1)*.32;
        k.boxF(F,u,.16,.04,1,end-.03,end+.02,iron);
        for(const side of [0,.04]){
          const a=k.at(F,u+side,y+1,1.96),b=k.at(F,u+side,1.16,end);
          k.quad(a,b,k.at(F,u+side,1.22,end),k.at(F,u+side,y+1.06,1.96),iron,F.u.clone().multiplyScalar(side?1:-1));
        }
      }
    }
    function stack(F:Frame,c:number,n:number,tall=false){
      group(F,c,.23,n,.94);
      group(F,c,2.17,n,tall?3.73:2.79);
      group(F,c,7.12,n,tall?3.56:2.7);
    }
    stack(W,5.29,6,true);
    group(W,5.29,12.65,4,2.21,.72,.735);
    rail(W,.2,9.9,.018,1.14);
    for(const x of [.12,9.51])k.boxF(W,x,.016,.66,9.32,.376,.62,wall);
    door(S,26.38,true);
    group(S,26.38,7.26,2,2.81,.97);
    for(const x of [21.24,16.57])stack(S,x,2);
    stack(S,10.47,4,true);
    for(const [x,w] of [[6.99,16.89],[28.42,1.51]])rail(S,x,w,.018,1.18);
    for(const [x,w,peak] of [[21.24,3.65,15.87],[10.47,6.76,18.4]]){
      k.crossGable(offset(S,.69),x-w/2,w,11.89,peak,wall,roof,stone,5.62);
      group(S,x,12.38,w>5?4:2,1.89,.79,.75);
    }
    function dormer(F:Frame,x:number){
      k.boxF(F,x-1.06,12.39,2.12,2.42,-3.14,.19,trim);
      k.crossGable(offset(F,.21),x-1.08,2.16,14.81,15.56,wall,roof,copper,3.63);
      group(F,x,12.68,2,1.84,.85,.222);
    }
    for(const x of [16.57,26.38])dormer(S,x);
    for(const x of [.61,8.44,15.33])stack(N,x+2.24,6,true);
    rail(N,.15,19.38,.019,1.13);
    for(const x of [1.96,5.07,8.62])stack(C,x,2);
    for(const x of [4.65,11.55,15.22,18.6,21.82])stack(E,x,x>16?3:2);
    door(E,8.08,false);
    group(E,8.08,4.5,2,2.1);
    group(E,8.08,8.25,2,2.11);
    for(const x of [6.8,13.65,20.54])dormer(E,x);
    for(const [F,x] of [[S,29.87],[S,7.17],[N,7.12],[C,3.66],[E,13.65]] as const)
      k.boxF(F,x,.19,.133,11.91,.55,.691,copper);
  }
};
export default model;
