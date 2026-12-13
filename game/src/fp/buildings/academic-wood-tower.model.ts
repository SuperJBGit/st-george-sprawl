import type {BuildingModel} from '../kit/models';
import {Vector3 as V} from 'three';
const model:BuildingModel={overlay:true,name:"Academic Wood Tower",
views:[
  {
    "ref": "https://cdn.skyrisecities.com/forum/attachments/img_6408-jpeg.783655/",
    "label": "December Bloor",
    "cam": [
      849.432,
      1.65,
      432.074
    ],
    "look": [
      799.21,
      37.963,
      473.339
    ],
    "fov": 49.886,
    "imageSize": [
      988,
      1280
    ]
  },
  {
    "ref": "https://cdn.skyrisecities.com/forum/attachments/dji_fly_20260731_173042_0393_1785708299338_photo-jpeg.755204/",
    "label": "July alignment",
    "cam": [
      752.78,
      103.0,
      246.761
    ],
    "look": [
      775.499,
      97.399,
      307.661
    ],
    "fov": 79.509,
    "imageSize": [
      1280,
      720
    ]
  },
  {
    "ref": "https://cdn.skyrisecities.com/forum/attachments/img_5668-jpg.777039/",
    "label": "November Devonshire",
    "cam": [
      889.647,
      1.65,
      441.202
    ],
    "look": [
      829.434,
      29.181,
      465.684
    ],
    "fov": 31.71,
    "imageSize": [
      960,
      1280
    ]
  },
  {
    "ref": "https://cdn.skyrisecities.com/sites/default/files/images/articles/2026/02/60453/60453-194305.jpg",
    "label": "Winter approach",
    "cam": [
      904.276,
      1.65,
      433.015
    ],
    "look": [
      850.35,
      16.539,
      469.307
    ],
    "fov": 58.653,
    "imageSize": [
      1280,
      854
    ]
  },
  {
    "ref": "https://cdn.skyrisecities.com/forum/attachments/img_6409-jpeg.783651/",
    "label": "December south",
    "cam": [
      834.159,
      1.65,
      637.162
    ],
    "look": [
      817.01,
      18.663,
      574.464
    ],
    "fov": 26.344,
    "imageSize": [
      961,
      1280
    ]
  },
  {
    "ref": "https://emcgroup.ca/images/projects/project_university_of_toronto_academic_tall_wood_tower/academic-wood-tower-rear-elevation-progress.jpg",
    "label": "EMC west lane",
    "cam": [
      674.621,
      1.65,
      478.458
    ],
    "look": [
      739.588,
      24.553,
      480.518
    ],
    "fov": 43.13,
    "imageSize": [
      950,
      1280
    ]
  },
  {
    "ref": "https://cdn.skyrisecities.com/forum/attachments/img_5668-jpg.777039/",
    "label": "Podium and edge",
    "cam": [
      833,
      1.67,
      469
    ],
    "look": [
      807.75,
      13.6,
      482.5
    ],
    "fov": 61,
    "imageSize": [
      960,
      1280
    ]
  }
],
facades:[
  {
    "label": "North glass",
    "a": [
      775.95,
      470.9
    ],
    "b": [
      807.75,
      470.9
    ],
    "photos": 2
  },
  {
    "label": "Devonshire panels",
    "a": [
      807.75,
      470.9
    ],
    "b": [
      807.75,
      495.2
    ],
    "photos": 2
  },
  {
    "label": "South stacked bands",
    "a": [
      807.75,
      495.2
    ],
    "b": [
      775.95,
      495.2
    ],
    "photos": 1
  },
  {
    "label": "West split panels",
    "a": [
      775.95,
      495.2
    ],
    "b": [
      775.95,
      470.9
    ],
    "photos": 1
  }
],
 build(k){
  // December 2026 construction state. Survey registration unchanged. Six
  // 5.30 m grid spaces, not a measured outside dimension of the cladding.
  const x=775.95,X=807.75,z=470.9,Z=495.2;
  const steel='paint:#303942', reveal='paint:#242b30', skin='paint:#626463',
    joint='paint:#404344', cedar='paint:#caa06c', endGrain='paint:#ad8051',
    soffit='paint:#82694e', slit='glass:#304554', flash='metal:#a5a6a0';
  const N=k.edge(x,z,X,z,[0,-1]),S=k.edge(x,Z,X,Z,[0,1]);
  const top=71,base=20.56,pitch=(top-base)/11,cap=base+10*pitch;
  const bay=(i:number)=>x+i*5.3;
  const down=new V(0,-1,0);
  function slab(a:number,b:number,c:number,d:number,y:number,h:number,m:string,under=m){
   k.prismOut([[a,b],[c,b],[c,d],[a,d]],y,y+h,m,steel);
   k.face([new V(a,y,b),new V(c,y,b),new V(c,y,d),new V(a,y,d)],under,down);
  }
  // Closed glulam members. Deep edge beams have their own underside.
  function beam(a:V,b:V,w:number,m=cedar,depth=w){
   const axis=b.clone().sub(a).normalize();
   const u=new V().crossVectors(axis,Math.abs(axis.y)>.95?new V(1,0,0):new V(0,1,0)).normalize();
   const v=new V().crossVectors(axis,u).multiplyScalar(depth/2);
   u.multiplyScalar(w/2);
   const r=[u.clone().add(v),v.clone().sub(u),u.clone().add(v).negate(),u.clone().sub(v)];
   const p=r.map(t=>a.clone().add(t)),q=r.map(t=>b.clone().add(t));
   for(let j=0;j<4;j++){
    const n=(j+1)%4;
    k.quad(p[j],p[n],q[n],q[j],m,r[j].clone().add(r[n]));
   }
   k.face(p,m===cedar?endGrain:m,axis.clone().negate());k.face(q,m===cedar?endGrain:m,axis);
  }
  // Goldring owns the ground-floor screen, doors, sports box and louvres.
  // Close the tower's own skirt over the retained 7.8 m podium. Dark recessed
  // backing stops the stock textured core shining through the joint.
  slab(x+.19,z+1.57,X-.19,484.64,7.795,12.78,reveal);
  slab(x+5.36,z+1.72,X-.372,488.72,20.49,45.91,reveal);
  slab(x+.05,z+.02,X-.05,484.82,7.85,.38,steel,reveal);
  slab(x-.13,z+.07,X+.13,488.88,19.64,.88,steel,reveal);
  // Structure behind the reflective north wall. The blue cast on framing
  // represents transmission through the tinted outer layer.
  const behind='paint:#42617a',tinted='paint:#66839b';
  const floor=[8.25,12.18,16.22,...Array.from({length:11},(_,j)=>base+j*pitch)];
  const blue=['glass:#294961','glass:#376285','glass:#4277a1','glass:#47769b'];
  for(let i=0;i<floor.length-1;i++){
   const y=floor[i],h=floor[i+1]-y;
   const tone=blue[i<3?0:i<7?1:i<11?2:3];
   k.boxF(N,.172,y,31.456,h-.014,-1.49,-1.15,tone);
   k.boxF(N,.032,y+.04,31.736,.145,-.57,-.285,behind);
   for(let j=0;j<=6;j++){
    const a=x+.31+j*5.196;
    beam(new V(a,y+.06,z+.78),new V(a,y+h-.06,z+.78),.218,tinted);
   }
   k.boxF(N,.01,y+.015,31.78,.079,-.05,.024,behind);
  }
  for(let j=0;j<6;j++){
   const a=x+.31+j*5.196;
   beam(new V(a,cap-(j%2?pitch:0),z+1.06),new V(a+5.196,cap-(j%2?0:pitch),z+1.06),.34,tinted);
  }
  k.quad(new V(x,8.24,z),new V(X,8.24,z),new V(X,cap,z),new V(x,cap,z),'clearGlass:#4478a0',N.n);
  for(let j=0;j<=24;j++)k.boxF(N,j*1.325-.026,8.215,.052,cap-8.19,-.048,.059,steel);
  k.boxF(N,0,cap-.12,31.8,.17,-.47,.082,steel);
  // The narrow east slot is three storeys high. The west reveal is wider
  // and runs further down. No scaffold guide rails or glazed hoist tower.
  for(const side of [-1,1]){
   const A=side<0?x:X,F=k.edge(A,z,A,Z,[side,0]);
   const east=side===1;
   const panel=(a:number,b:number,y:number,h:number,d:number,m=skin)=>{
    if(h<.05){
     // Hairline cladding reveals share the profile of the underlying panel.
     k.quad(k.at(F,a,y,d),k.at(F,b,y,d),k.at(F,b,y+h,d),k.at(F,a,y+h,d),m,F.n);
    }else k.boxF(F,a,y,b-a,h,d-.19,d,m);
   };
   // Recessed podium with three floor edges and a continuous shadow head.
   panel(.12,13.87,8.275,11.465,-.084,reveal);
   for(const [i,y] of [8.27,12.18,16.22].entries()){
    const h=[3.82,3.94,3.33][i];
    for(let j=0;j<5;j++){
     const a=.91+j*2.56;
     panel(a,a+2.524,y,h,.034,skin);
     if(east)for(let n=1;n<10;n++)panel(a,a+2.518,y+n*h/10,.023,.043,joint);
    }
    panel(.92,13.7,y-.032,.078,.08,steel);
   }
   panel(.015,.886,8.245,cap-8.26,.046,slit);
   panel(.888,.958,8.22,cap-8.21,.081,steel);
   panel(13.78,14.06,7.91,12.25,.115,steel);
   panel(.04,13.99,8.13,.098,.166,flash);
   // Deep facade return above the north end of the old athletics hall.
   const limit=east?20.29:18.04;
   if(east)panel(.96,limit,base-.07,cap-base+.09,-.16,joint);
   else{
    // The west slot has visible floor cut ends. Leave the first grid bay
    // open behind it, with recessed structure and cheeks on both jambs.
    panel(.96,9.01,base-.07,cap-base+.09,-.16,joint);
    panel(10.66,limit,base-.07,cap-base+.09,-.16,joint);
    for(const t of [8.92,10.67])k.boxF(F,t,base,.085,cap-base,-.72,.067,joint);
    for(let i=0;i<10;i++){
     const y=base+i*pitch;
     slab(x+.215,z+1.65,x+5.42,488.78,y+.018,.3,endGrain,soffit);
     beam(new V(x+.94,y+.13,z+(i%2?11.26:8.43)),new V(x+.94,y+pitch,z+(i%2?8.43:11.26)),.335);
     beam(new V(x+.96,y+.15,z+10.9),new V(x+.96,y+pitch,z+10.9),.39);
    }
   }
   for(let i=0;i<10;i++){
    const y=base+i*pitch;
    const slot=east?(i>=6&&i<9):true;
    const start=east?16.05:9.01,width=east?.55:1.65;
    const blocks=slot?[[.975,start],[start+width,limit]]:[[.975,limit]];
    for(const [a,b] of blocks){
     const count=Math.max(1,Math.round((b-a)/3.25));
     for(let j=0;j<count;j++){
      const l=a+j*(b-a)/count;
      panel(l,l+(b-a)/count-.035,y+.025,pitch-.055,.089,east?skin:'paint:#b3ad9d');
     }
     for(let n=1;n<13;n++)panel(a,b-.037,y+n*pitch/13,.033,.106,joint);
    }
    if(slot&&east){
     panel(start+.022,start+width-.027,y+.028,pitch-.06,-.084,slit);
     panel(start,start+width,y+.016,.117,.015,steel);
    }
    if(east){
     panel(limit+.018,24.29,y+.008,i<9?1.81:.41,.063,skin);
     if(i<9)for(let n=1;n<5;n++)panel(limit+.022,24.286,y+n*.355,.032,.078,joint);
    }
   }
  }
  // Cover only the north return of the surveyed podium, not the separate
  // heritage building or the far end of the loading lane. The east end shows
  // a pale head over a recessed dark band in the winter construction view.
  const P=k.edge(798.94,470.5,808.47,470.5,[0,-1]);
  k.boxF(P,-.055,.013,9.63,7.79,-.21,.305,joint);
  // Return the screen over the street end so the pre-construction brick
  // proxy cannot show through the lower bay from an oblique approach.
  for(let i=0;i<6;i++){
   k.boxF(P,i*1.588+.005,.103,1.56,3.13,.28,.341,reveal);
   k.boxF(P,i*1.588,.064,.057,3.21,.312,.388,steel);
  }
  for(let j=0;j<14;j++)k.boxF(P,0,.205+.219*j,9.49,.036,.33,.363,joint);
  k.boxF(P,.04,4.56,9.44,2.99,.31,.38,'paint:#acb1ac');
  k.boxF(P,.03,3.27,9.46,1.21,.31,.37,'glass:#36454b');
  for(let j=1;j<6;j++)k.boxF(P,j*1.586,3.25,.049,4.33,.322,.411,steel);
  k.boxF(P,-.05,7.73,10.71,.153,-1.02,.445,steel);
  const E=k.edge(808.5,470.49,808.5,485.45,[1,0]);
  k.boxF(E,-.38,.035,.675,7.77,-.12,.86,steel);
  k.boxF(E,.31,7.748,14.26,.173,-1.01,.85,steel);
  k.boxF(E,.33,7.93,14.19,.157,-.84,.27,reveal);
  // Transfer fascia and its continuous dark soffit span the joint. Keep
  // Goldring's own roof and the narrow shadow gap above it.
  // Shallow beams exposed in the gap between the black louvre cap
  // and the cantilever. Return the fascia up to the older party edge.
  for(const a of [x+.29,X-.29]){
   beam(new V(a,19.11,484.62),new V(a,20.55,490.12),.43,steel,.44);
   beam(new V(a,17.13,485.67),new V(a,20.48,485.67),.41,steel);
  }
  slab(x-.07,484.75,X+.07,Z+.075,base,.47,steel,reveal);
  for(let j=0;j<=6;j++){
   const a=x+.31+j*5.196;
   beam(new V(a,20.735,484.86),new V(a,20.735,495.14),.44,steel,.51);
  }
  // The photographed south is open in places. Do not fill it with the
  // speculative glazing shown on approval perspectives.
  for(let i=0;i<11;i++){
   const y=base+i*pitch;
   if(i)slab(x+.018,488.65,X-.018,Z-.042,y,.29,endGrain,soffit);
   const band=i<9?1.84:.41;
   k.boxF(S,-.075,y+.017,31.95,band,-.331,.096,'paint:#d2cbbc');
   k.boxF(S,-.082,y+.005,31.964,.104,-.35,.132,steel);
   k.boxF(S,-.08,y+band,31.96,.046,-.34,.119,flash);
   if(i<9){
    for(let n=1;n<5;n++)k.boxF(S,-.059,y+.355*n,31.918,.041,.088,.113,joint);
    for(let j=1;j<6;j++)k.boxF(S,j*5.3,y+.12,.048,band-.142,.085,.115,joint);
   }
   // Set glazing back between the two rows of timber columns. Retain
   // dark reveals rather than extending cladding across the open end.
   for(let j=0;j<6;j++){
    const t=.27+j*5.21;
    k.boxF(S,t,y+.31,5.15,pitch-.38,-6.43,-6.265,'glass:#283741');
    k.boxF(S,t+2.56,y+.31,.071,pitch-.41,-6.24,-6.12,steel);
   }
   for(const a of [x+.39,X-.39]){
    const b=a+(a<X-1?1:-1)*.18;
    beam(new V(a,y+.29,489.25),new V(a,y+pitch,489.25),.415);
    beam(new V(b,y+.29,i%2?494.24:489.46),new V(b,y+pitch-.27,i%2?489.46:494.24),.346);
   }
   beam(new V(x+.18,y+pitch-.312,494.48),new V(X-.18,y+pitch-.312,494.48),.475,cedar,.5);
   for(let j=0;j<=6;j++){
    const a=x+.34+5.184*j;
    beam(new V(a,y+.287,494.42),new V(a,y+pitch+.01,494.42),.37);
    beam(new V(a,y+pitch-.285,488.73),new V(a,y+pitch-.285,494.83),.31,cedar,.56);
   }
   for(const s of [-1,1]){
    const a=x+15.9+s*(i%3)*5.18;
    beam(new V(a,y+.22,493.67),new V(a+s*5.18,y+pitch-.11,493.67),.46);
   }
  }
  // Upper double-height truss and flying rakers. The December photos still
  // show open framing. Do not turn the planning roof into an opaque penthouse.
  slab(x+.12,z+.19,X-.12,489.01,cap+.042,.31,steel,soffit);
  // Open two-storey crown. Inner service mass is confined to the
  // central grid, leaving the roof truss and both returns legible.
  slab(x+10.76,481.73,X-10.76,487.65,cap+.359,4.165,reveal);
  for(let j=0;j<7;j++){
   const a=bay(j);
   beam(new V(a,cap+.18,488.68),new V(a,top,488.68),.415);
   beam(new V(a,cap+.18,479.5),new V(a,top,479.5),.4);
   beam(new V(a,top-.29,z+.41),new V(a,top-.29,494.54),.42,cedar,.55);
  }
  slab(x+.035,478.65,X-.035,Z-.073,top-.14,.29,endGrain,soffit);
  beam(new V(x-.1,top,z+.37),new V(X+.1,top,z+.37),.436,cedar,.5);
  // Edge chord and intermediate rails across the open west roof frame.
  beam(new V(x,top+.027,z+.37),new V(x,top+.027,482.06),.385);
  beam(new V(x,top+2.68,z+.37),new V(x,top+2.68,488.85),.285);
  beam(new V(x,top+1.35,z+.37),new V(x,top+1.35,488.85),.235);
  beam(new V(x,top+4.06,z+.37),new V(x,top+4.06,485.46),.235);
  const ridge=76.73,rZ=488.85;
  for(let j=0;j<=6;j++){
   const a=bay(j);
   beam(new V(a,cap,z+.32),new V(a,ridge,z+.32),.418);
   beam(new V(a,ridge,z+.32),new V(a,ridge,rZ),.39,cedar,.49);
   beam(new V(a,top,rZ),new V(a,ridge,rZ),.36);
   if(j<6){
    beam(new V(a,j%2?cap+.18:ridge,z+.62),new V(a+5.3,j%2?ridge:cap+.18,z+.62),.342);
    if(j===2||j===3)beam(new V(a,j===2?top:ridge,rZ+.2),new V(a+5.3,j===2?ridge:top,rZ+.2),.37);
   }
  }
  for(const d of [z+.32,rZ])beam(new V(x-.23,ridge,d),new V(X+.23,ridge,d),.49,cedar,.51);
  for(const a of [x,X]){
   beam(new V(a,cap+.31,rZ),new V(a,top,482.11),.45);
   beam(new V(a,cap+.25,480.3),new V(a,ridge,rZ),.36);
   beam(new V(a,cap+.1,482.12),new V(a,ridge,z+.44),.43);
   beam(new V(a,ridge,rZ),new V(a,cap-.32,Z-.2),.4);
   beam(new V(a,top,482.14),new V(a,top,494.6),.37);
   beam(new V(a,cap,480.32),new V(a,top,480.32),.41);
   for(let i=1;i<6;i++){
    const d=z+.32+(rZ-z-.32)*i/6;
    beam(new V(a,top+.11,d),new V(a,ridge-.11,d),.075,steel);
   }
  }
 }
};
export default model;
