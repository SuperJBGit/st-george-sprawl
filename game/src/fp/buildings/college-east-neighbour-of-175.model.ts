import type {Kit,Frame} from '../kit/kit';
import type {BuildingModel} from '../kit/models';

const chalk='paint:#e2dbcf', buff='brick:#decdb5,#d5c3a9',black='paint:#27272c',ink='paint:#141a21', ash='paint:#888781',brass='paint:#b48b59',pale='paint:#d4cec0', tin='paint:#a5acb2';
function build(k:Kit){
  const n=k.edge(894.205,1457.19,902.388,1457.19),e=k.edge(902.368,1457.19,902.609,1489.941),r=k.edge(894.494,1489.941,902.609,1489.941,[0,1]),w=k.edge(894.205,1457.19,894.261,1462.77,[-1,0]);
  function pane(f:Frame,t:number,y:number,a:number,h:number,b:number,d:number,m:string){
    k.boxF(f,t,y,a,h,b,d,m);
  }
  function reveal(f:Frame,x:number,y:number,a:number,h:number,d:number,m:string,blind=false){
    pane(f,x,y,a,h,d-.079,d,'paint:#36414a');
    for(const u of [x,x+a-.065])pane(f,u,y,.065,h,d-.003,d+.072,m);
    for(const v of [y,y+h-.071])pane(f,x+.065,v,a-.13,.071,d,d+.069,m);
    if(blind)pane(f,x+.072,y+h*.34,a-.144,h*.66-.079,d+.002,d+.009,'paint:#827f75');
    pane(f,x+.068,y+.424,a-.136,.044,d+.011,d+.054,m);
    pane(f,x+a*.49,y+.07,.042,.354,d+.006,d+.052,m);
  }
  const front=(x:number,y:number,a:number,h:number,b:number,d:number,m:string)=>{
    const z=(q:number)=>q<-.33&&q>-1.6?-.33+(q+.33)*.161:q;
    pane(n,x*1.041,y,a*1.041,h,z(b),z(d),m);
  };
  // College recess with full-width lintel, enclosed jambs and soffit.
  for(const x of [0,7.34]){
    front(x,.004,.52,8.096,-1.39,.023,buff);
    front(x+.009,.012,.501,3.477,.024,.04,chalk);
    front(x+.037,1.272,.445,.53,.043,.087,'paint:#936f4e');
  }
  front(.52,3.421,6.82,.177,-1.388,.079,ink);
  front(.52,.005,6.82,.041,-1.38,-.015,'paint:#89837b');
  front(.52,.046,6.82,3.375,-1.448,-1.323,black);
  for(const [i,x,a] of [[0,.55,.814],[1,1.432,1.787],[2,3.29,.947],[3,4.293,.947],[4,5.31,1.981]]){
    front(x,.127,a,2.643,-1.326,-1.286,'paint:#616a6c');
    front(x,2.849,a,.436,-1.324,-1.293,'paint:#4b5a66');
    front(x-.03,.047,.065,3.36,-1.29,-1.167,ink);
    front(x,.114,a,i===2||i===3?.242:.637,-1.29,-1.201,black);
    front(x,2.767,a,.082,-1.292,-1.182,ink);
    if(i===2||i===3){
      front(x+(i===2?.811:.093),.878,.031,.48,-1.208,-1.122,tin);
      front(x+.38,1.54,.16,.219,-1.22,-1.194,pale);
    }
    if(i===1||i===4){
      for(let j=0;j<16;j++){
        const t=j*Math.PI/8;
        front(x+a*.5+.384*Math.cos(t),1.854+.433*Math.sin(t),.067,.086,-1.22,-1.194,brass);
      }
      front(x+a*.5-.047,1.648,.133,.433,-1.22,-1.194,brass);
      front(x+a*.5-.245,1.17,.55,.048,-1.22,-1.194,brass);
    }
  }
  front(.522,3.598,6.816,1.308,-.847,.084,black);
  const colors=['#a6a29b','#8e8c87','#b9b7af','#a9a6a1','#777672'];
  for(let j=0;j<7;j++)for(let i=0;i<4;i++)front(.53+i*1.699,3.633+j*.181,1.694,.174,.085,.098,'paint:'+colors[(i*3+j*4+i*j)%5]);
  // Two lines of faded copper lettering. No assumed tenant name.
  for(let j=0;j<2;j++)for(let i=0;i<6+j*4;i++){
    const x=3.93+(i-3-2*j)*.154,y=3.984+j*.287;
    front(x,y,.034,.202,.099,.121,'paint:#bf8d61');
    front(x,y+(i%3)*.077,.117,.033,.098,.12,'paint:#bf8d61');
    if(i%3)front(x+.093,y+.01,.029,.157,.099,.119,'paint:#bf8d61');
  }
  front(.52,4.916,6.819,.106,-.58,.156,ink);
  front(.52,5.022,6.817,2.131,-.626,-.334,black);
  for(let i=0;i<7;i++){
    const x=.574+i*.961;
    front(x,5.139,.899,1.84,-.336,-.305,i%3?'paint:#c2c9c5':'paint:#b2bac0');
    front(x-.052,5.052,.068,2.01,-.315,-.196,ink);
    front(x,5.225,.899,.049,-.303,-.25,black);
    if(i%2)front(x+.253,5.091,.037,.411,-.288,-.167,tin);
  }
  front(.52,7.153,6.82,.956,-.785,.004,black);
  front(.52,7.096,6.82,.082,-.33,.064,ink);
  front(-.065,8.109,7.995,.142,-.813,.116,pale);
  // East elevation. Continuous reveals in a solid strip.
  pane(e,0,.01,32.752,3.448,-.37,.041,'paint:#323338');
  pane(e,0,3.458,32.752,1.428,-.366,.044,chalk);
  let last=0;
  for(const [x,a] of [[2.35,.688],[4.674,1.221],[8.59,1.221],[12.56,1.221],[16.965,.619],[20.79,1.128],[26.58,1.094]]){
    pane(e,last,4.886,x-last,1.692,-.368,.047,chalk);
    reveal(e,x,4.886,a,1.692,-.154,black);
    pane(e,x-.063,4.795,a+.126,.09,-.227,.135,pale);
    last=x+a;
  }
  pane(e,last,4.886,32.752-last,1.692,-.369,.045,chalk);
  pane(e,0,6.578,32.752,1.529,-.37,.045,chalk);
  pane(e,.743,8.107,32.05,.132,-.431,.133,pale);
  pane(e,.021,.005,1.303,8.1,.048,.073,buff);
  for(let j=0;j<6;j++)pane(e,.89+j*.12,5.43+j*.394,.142,.453,.079,.178,'paint:#765342');
  pane(e,.89,.015,.13,5.417,.077,.175,'paint:#765342');
  pane(w,0,.015,5.576,8.094,-.35,.03,black);
  pane(w,.753,8.109,4.823,.126,-.46,.11,pale);
  pane(w,.009,.018,1.26,8.084,.035,.062,buff);
  pane(w,0,.008,5.569,1.481,.064,.091,'paint:#938777');
  for(let j=0;j<5;j++)for(let i=0;i<11;i++){
    const x=i*.5+(j%2)*.117;
    pane(w,x,.039+j*.284,.456,.252,.094,.123,'paint:'+['#675844','#746554','#79674e','#635947'][(i+3*j)%4]);
  }
  front(-.115,.013,.138,1.479,-.41,.046,pale);
  front(.031,3.289,.062,.88,.039,.807,black);
  front(.022,3.252,.089,.737,.234,.937,ink);
  for(const t of [.013,.114]){
    front(t,3.332,.012,.596,.291,.88,pale);
    for(let j=0;j<7;j++)for(const q of (j===3?[1]:[1,-1]))front(t<.05?t-.009:t+.014,3.379+j*.07,.007,.054,.54+q*(j-3)*.061,.61+q*(j-3)*.061,black);
  }
  // Rear lane. Stair-step and exposed equipment as photographed in R1.
  const back=(x:number,y:number,a:number,h:number,b:number,d:number,m:string)=>pane(r,x*1.0337,y,a*1.0337,h,b,d,m);
  back(0,.007,.43,2.379,-.434,.04,chalk);
  back(1.552,.007,6.296,2.379,-.437,.039,chalk);
  back(.43,.01,1.122,2.376,-.382,-.218,ink);
  back(.481,.139,1.019,2.164,-.216,-.186,black);
  back(.91,1.788,.161,.074,-.183,-.152,pale);
  back(.526,.969,.073,.13,-.181,-.098,tin);
  back(.34,.008,1.341,.104,-.212,.459,ash);
  for(let i=0;i<5;i++)back(.39,.034,1.19,.044,.461+i*.142,.589+i*.142,'paint:#746d5f');
  back(0,2.386,7.85,2.456,-.439,.041,chalk);
  back(1.627,3.06,.825,.398,.044,.128,ink);
  for(let i=0;i<5;i++)back(1.637,3.068+i*.076,.803,.039,.129,.179,ash);
  for(const [x,a] of [[0,2.04],[3.55,1.351],[6.52,1.33]])back(x,4.842,a,1.62,-.432,.044,chalk);
  for(const [x,a] of [[2.04,1.51],[4.901,1.619]]){
    reveal(r,x*1.0337,4.842,a*1.0337,1.62,-.161,'paint:#493f37',true);
    back(x-.105,4.741,a+.21,.097,-.198,.204,pale);
  }
  back(0,6.462,7.85,1.315,-.439,.049,chalk);
  back(0,7.777,3.411,1.564,-1.853,.054,chalk);
  back(-.044,9.341,3.492,.162,-1.886,.165,pale);
  back(3.414,7.777,4.44,.147,-.448,.153,pale);
  back(7.013,.012,.874,9.731,-.229,.601,'brick:#b9a57e,#b6ad9a');
  back(6.951,9.743,1.02,.151,-.285,.669,ash);
  back(2.254,7.535,.686,2.263,-.103,.694,'paint:#d6c5ac');
  back(2.218,9.798,.777,.147,-.16,.732,ash);
  for(const y of [7.75,8.263,9.154])back(2.238,y,.721,.051,-.107,.711,tin);
  back(3.667,2.367,.573,5.922,.056,.433,'paint:#cdcac5');
  for(let i=0;i<7;i++)back(3.639,2.936+i*.819,.627,.044,.049,.455,tin);
  back(4.844,1.269,1.528,1.396,.052,.087,ink);
  back(2.786,.04,3.944,1.373,.297,1.673,'paint:#90847b');
  back(2.73,1.413,4.053,.099,.22,1.725,tin);
  for(const x of [3.037,5.143]){
    back(x,1.512,.79,.977,.139,1.171,tin);
    for(let j=0;j<4;j++)back(x+.018,2.489+j*.097,.754,.097,.1,.997-j*.139,j%2?ash:tin);
    for(let j=0;j<3;j++)back(x-.011,1.621+j*.32,.813,.026,.126,1.183,ash);
  }
  back(3.803,2.451,.463,.442,.097,.892,tin);
  for(let j=0;j<3;j++)back(2.78+j*1.184,.154,.021,1.227,1.668,1.694,ash);
  back(3.84,1.12,.539,.228,1.676,1.691,pale);
  back(2.92,.012,3.464,1.348,1.713,1.774,'paint:#666b6c');
  for(let i=0;i<6;i++)back(7.227+(i%3)*.168,.015,.207,.071+(i%3)*.037,1.19+.216*i,1.529+.216*i,'paint:#738048');
  // S3 shows the blank last section stepping back above the service door.
  const tail=k.edge(894.29,1483.33,894.493,1489.941,[-1,0]);
  pane(tail,0,.013,6.63,8.095,-.345,.053,chalk);
  pane(tail,-.023,8.108,4.788,.136,-.343,.114,pale);
  pane(tail,4.069,8.116,2.229,1.224,-.281,.057,chalk);
  pane(tail,4.052,9.34,2.166,.157,-.285,.093,pale);
  back(.018,8.131,3.37,1.191,-2.532,-1.84,chalk);
  back(.001,9.322,3.411,.158,-2.58,-1.881,pale);
  back(.151,7.721,7.34,.049,-1.178,-.302,ash);
  back(2.938,2.557,1.165,.368,.287,.843,tin);
  back(2.962,1.519,.791,1.03,1.179,1.284,ash);
  back(3.861,1.52,.087,.887,.297,.992,tin);
  // Flat cap and back of the upper fascia. Deep west remains untouched.
  front(.24,7.931,7.611,.162,-31.667,-.626,ash);
}

const model:BuildingModel={name:"College east neighbour of 175",overlay:true,build,
  facades:[{"label":"College entry","a":[894.29,1457.19],"b":[902.15,1457.19],"photos":3},{"label":"East parking strip","a":[902.15,1457.19],"b":[902.39,1489.55],"photos":2},{"label":"Clinic return","a":[894.29,1457.19],"b":[894.34,1462.77],"photos":1},{"label":"Service lane","a":[894.54,1489.55],"b":[902.39,1489.55],"photos":3}],
  views:[
  {"label":"N1","cam":[909.25,2.51,1446],"look":[895,3.82,1461.4],"fov":114,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=-CKgXfB1H-0jWojn6w925A&heading=207&pitch=4&fov=77"},
  {"label":"N2","cam":[877.28,2.51,1446.12],"look":[889.28,4.13,1464.7],"fov":101,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=3BOtyN9rSKDqAJ9VOci-hw&heading=132&pitch=5&fov=67"},
  {"label":"R1","cam":[898.35,2.57,1498.23],"look":[897.76,3.36,1488.12],"fov":119,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=o9IDNhQXvQVQBrIgXYF0tw&heading=338.3&pitch=4.88&fov=76"},
  {"label":"S1","cam":[910.33,2.45,1450.3],"look":[897,4.54,1466.6],"fov":112,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=YBQWgciLAMe-m9lLRC9UZQ&heading=207&pitch=4&fov=75"},
  {"label":"S2","cam":[870.6,2.51,1498.6],"look":[889.2,4.3,1491.72],"fov":97,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=Fk5V5IoG2gj8pmsk0bNhRQ&heading=51&pitch=5&fov=72"},
  {"label":"S3","cam":[872.71,2.51,1499.13],"look":[891.3,4.3,1492.07],"fov":99,"imageSize":[1280,720],"ref":"https://www.google.com/maps/@?api=1&map_action=pano&pano=1b-MnRo3KLCxeG21Eon96A&heading=51&pitch=5&fov=74"},
  {"label":"Low west","cam":[891,1.31,1453],"look":[896,3,1457.4],"fov":85,"imageSize":[960,600]},
  {"label":"Low east","cam":[905,1.32,1453.4],"look":[900,3.6,1457.6],"fov":89,"imageSize":[960,600]},
  {"label":"Entry soffit","cam":[898.53,1.34,1454.75],"look":[898.6,2.54,1458.1],"fov":92,"imageSize":[960,600]},
  {"label":"Clinic joint","cam":[892.47,1.53,1455.46],"look":[894.7,3.67,1460.19],"fov":82,"imageSize":[960,600]},
  {"label":"East returns","cam":[905.4,1.37,1460],"look":[902.3,4.29,1472],"fov":95,"imageSize":[960,600]},
  {"label":"Stack base","cam":[905,1.32,1493],"look":[901.4,3.32,1489],"fov":93,"imageSize":[960,600]},
  {"label":"Service approach","cam":[891,1.36,1493.2],"look":[896,2.43,1489.3],"fov":94,"imageSize":[960,600]},
  {"label":"Rear lintel","cam":[895.46,1.48,1491.35],"look":[895.58,3.85,1489],"fov":90,"imageSize":[960,600]},
  {"label":"Rear seam","cam":[894.21,1.42,1491.87],"look":[894.55,3.74,1484.03],"fov":88,"imageSize":[960,600]},
  {"label":"Glazing","cam":[899.4,1.3,1453.2],"look":[897.6,5.2,1457],"fov":79,"imageSize":[960,600]},
  ]
};
export default model;
