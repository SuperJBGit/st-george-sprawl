import type {BuildingModel} from '../kit/models'

// World 2015. The low College face only. Keep 749, 1528 and City rear 2860 separate.
const digits:Record<string,number[]>={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[14,4,4,4,4,4,14],
 K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],N:[17,25,25,21,19,19,17],
 O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
};

const model:BuildingModel={
 name:'College southeast bank row west shop',overlay:true,
 facades:[{label:'College dental shop',a:[421.7,1452.8],b:[430,1452.8],photos:6}],
 views:[
  {
    "label": "April frontage",
    "cam": [
      416.32,
      2.5,
      1430.95
    ],
    "look": [
      416.3,
      2.6,
      1453
    ],
    "fov": 104,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=8eU-yQM5Cnqwr_4_NCwH7w&heading=164&pitch=2&fov=73"
  },
  {
    "label": "Summer",
    "cam": [
      417.18,
      2.5,
      1430.38
    ],
    "look": [
      417.2,
      2.88,
      1453
    ],
    "fov": 106,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=S7oLnT9vQuKGmmEYrOFUOw&heading=164&pitch=2&fov=75"
  },
  {
    "label": "Spadina junction",
    "cam": [
      387.63,
      2.5,
      1428.15
    ],
    "look": [
      399.85,
      3.55,
      1453
    ],
    "fov": 78,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=jcCJ5nnwsfOPAMK2MjVduA&heading=139&pitch=2&fov=57"
  },
  {
    "label": "Shelter reverse",
    "cam": [
      436.32,
      2.5,
      1430.59
    ],
    "look": [
      425.58,
      3.52,
      1453
    ],
    "fov": 103,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=7FGnrKgwyRQfenBywLivWg&heading=190&pitch=4&fov=86"
  },
  {
    "label": "Rear limit",
    "cam": [
      375.73,
      2.5,
      1487.43
    ],
    "look": [
      406,
      5.62,
      1483.2
    ],
    "fov": 96,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=NckvDm_2jXfeA9IP3GMbrA&heading=66&pitch=7&fov=82"
  },
  {
    "label": "April detail",
    "cam": [
      416.32,
      2.5,
      1430.95
    ],
    "look": [
      422.97,
      3.459,
      1453
    ],
    "fov": 47,
    "imageSize": [
      1280,
      720
    ],
    "ref": "https://www.google.com/maps/@?api=1&map_action=pano&pano=8eU-yQM5Cnqwr_4_NCwH7w&heading=145&pitch=3&fov=28"
  },
  {
    "label": "Bank pier",
    "cam": [
      387.63,
      2.5,
      1428.15
    ],
    "look": [
      403.573,
      2.151,
      1440.23
    ],
    "fov": 20,
    "imageSize": [
      760,
      507
    ],
    "ref": "../map-pipeline/reference/photos/college-and-spadina-southeast-bank/builder-review/ref10.jpg"
  }
],
 build(k){
  const f=k.edge(421.72,1453.04,429.985,1453.04),west=false
  const charcoal='paint:#404043',trim='metal:#8b918c',black='paint:#191c20',grey='concrete:#8c8478',mint='litSurface:#369578',paper='litSurface:#efeede',dark='glass:#242a29'
  const plane=(x:number,y:number,w:number,h:number,d:number,m:string)=>
    k.quad(k.at(f,x,y,d),k.at(f,x+w,y,d),k.at(f,x+w,y+h,d),k.at(f,x,y+h,d),m,f.n);
  const box=(x:number,y:number,w:number,h:number,a:number,b:number,m:string)=>k.boxF(f,x,y,w,h,a,b,m);
  function lettering(title:string,x:number,y:number,w:number,h:number,d:number,m:string) {
    const u=w/(title.length*6-1),v=h/7;
    for(let i=0;i<title.length;i++){
      const glyph=digits[title[i]];
      if(!glyph)continue;
      for(let row=0;row<7;row++){
        for(let j=0;j<5;j++){
          if(!(glyph[row]&(16>>j)))continue;
          const start=j;
          while(j<4 && glyph[row]&(8>>j))j++;
          plane(x+(west?(i*6+start)*u:w-(i*6+j+1)*u),y+v*(6-row),u*(j-start+1),v,d,m);
        }
      }
    }
  }

  // Shallow inclined end pane beside the recessed doors.
  box(0,.002,8.265,6.891,-1.32,-.534,charcoal)
  box(0,3.09,8.265,3.803,-.524,.014,charcoal)
  box(.002,.008,.302,3.077,-.529,.032,charcoal)
  box(7.821,.004,.444,3.084,-.53,.034,charcoal)
  box(2.647,.001,5.184,.71,-.533,.024,charcoal)
  box(.274,.003,2.37,.079,-.532,.06,grey)
  box(2.428,.091,.045,2.884,-.526,-.344,trim)
  box(.268,2.975,7.556,.114,-.531,.08,black)
  for(const x of [.304,1.386]){
    box(x,.086,1.059,2.876,-.528,-.437,x<1?'glass:#845838':dark)
    for(const t of [x,x+1.009])box(t,.089,.05,2.87,-.43,-.302,trim)
    for(const y of [.093,2.245,2.855])box(x+.051,y,.952,.075,-.429,-.301,trim)
    box(x+.061,1.145,.933,.059,-.421,-.287,trim)
    box(x+.115,.865,.03,.624,-.288,-.242,black)
  }
  box(1.48,.947,.37,.153,-.409,-.362,paper)
  const bevel=k.edge(424.17,1453.403,424.394,1453.022)
  k.boxF(bevel,0,.074,bevel.len,.632,-.185,.016,charcoal)
  k.boxF(bevel,0,.719,bevel.len,2.249,-.114,.022,dark)
  for(const y of [.72,2.225,2.903])k.boxF(bevel,0,y,bevel.len,.061,.023,.061,trim)
  for(const x of [2.447,2.655,4.48,6.12,7.77])box(x,.716,.053,2.253,-.427,.087,trim)
  for(const y of [.718,2.91])box(2.71,y,5.05,.058,-.51,.08,trim)
  box(2.711,.781,5.058,2.118,-.519,.004,'glass:#737c76')
  // Simplified applied vinyl. No photograph or texture dependency.
  plane(2.72,.809,1.748,.735,.027,'paint:#559245')
  lettering('DENTAL',2.86,1.735,1.44,.188,.044,paper)
  plane(4.804,1.393,.736,.758,.025,'paint:#537692')
  plane(4.844,1.565,.656,.542,.033,paper)
  lettering('CDCP',4.9,1.7,.538,.157,.045,black)
  plane(6.181,.805,1.554,2.078,.023,'paint:#392f2e')
  const oval=(x:number,y:number,w:number,h:number,z:number,m:string)=>k.face(Array.from({length:20},(_,j)=>k.at(f,x+w*Math.cos(j*Math.PI/10),y+h*Math.sin(j*Math.PI/10),z)),m,f.n)
  const warm='litSurface:#deb393'
  oval(6.95,1.948,.651,.812,.033,warm)
  plane(6.679,.824,.521,.508,.031,warm)
  for(const x of [6.692,7.21]){
    oval(x,2.273,.153,.044,.038,'paint:#654537')
    oval(x,2.141,.128,.058,.042,paper)
    oval(x,2.143,.061,.059,.052,'paint:#4e403c')
    oval(x+.015,2.165,.017,.017,.063,paper)
  }
  oval(6.951,1.91,.084,.037,.042,'paint:#b07b66')
  oval(6.954,1.656,.307,.154,.043,'paint:#a4534e')
  oval(6.954,1.707,.274,.093,.057,paper)
  for(const x of [6.32,7.46])plane(x,.812,.119,.155,.034,paper)
  // Closed sign box with shallow fascia returns and underside downlights.
  box(.011,3.094,8.208,1.171,.019,.477,black)
  box(.046,3.126,8.134,1.099,.478,.513,mint)
  lettering('COLLEGE STREET',3.866,3.602,3.296,.354,.523,paper)
  lettering('DENTAL',1.271,3.575,2.447,.482,.528,paper)
  lettering('CA',.477,3.582,.548,.364,.532,paper)
  oval(1.111,3.61,.051,.051,.541,paper)
  for(const x of [.427,7.817])box(x,3.005,.099,.077,.28,.38,paper)
  for(const s of [-1,1]){
    oval(7.64+s*.112,3.836,.147,.178,.524,paper)
    oval(7.64+s*.109,3.603,.067,.181,.531,paper)
  }
  // Project the wall in strips so the blind faces sit behind real dark jambs.
  for(const [x,w] of [[0,.753],[3.252,2.03],[7.66,.605]])box(x,4.297,w,2.493,.016,.156,charcoal)
  for(const [x,w] of [[.757,2.491],[5.287,2.368]]){
    for(const [y,h] of [[4.299,.446],[6.149,.641]])box(x,y,w,h,.018,.156,charcoal)
    box(x,4.75,w,1.387,.017,.043,dark)
    for(const t of [x,x+w*.5,x+w-.043])box(t,4.764,.041,1.352,.049,.151,trim)
    for(const y of [4.764,5.209,6.065])box(x+.044,y,w-.091,.041,.046,.145,trim)
    for(let i=0;i<2;i++){
      const h=x>4&&i===0?.934:1.221
      box(x+.052+i*w*.5,6.054-h,w*.5-.109,h,.052,.075,'paint:#bfc1b9')
      for(let j=1;j<10;j++)plane(x+.056+i*w*.5,6.054-h*j/10,w*.5-.12,.013,.085,'paint:#949790')
    }
    box(x-.035,4.666,w+.072,.074,.16,.249,trim)
  }
  box(.039,6.795,8.183,.163,-1.342,.207,black)
  box(.026,6.964,8.207,.074,-7.238,.226,charcoal)
  for(const x of [.006,8.085])box(x,5.955,.17,1.005,-7.222,-1.345,charcoal)
 }
}
export default model
