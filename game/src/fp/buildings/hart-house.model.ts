import type { Frame, Kit, V2 } from '../kit/kit';
import type { BuildingModel } from '../kit/models';

// Hart House Circle terrace. City part 793 resolves both canted bays.
// See reference/models/hart-house.md for the registration and photo credits.
const corners: V2[] = [[979.27, 952.02], [980.38, 953.27], [983.07, 953.33],
  [984.15, 952.32], [993.98, 952.40], [995.32, 953.20], [997.40, 953.16],
  [998.20, 952.31], [1007.91, 952.21]];
const visibleEdges = [0, 1, 3, 4, 5, 7];
const field = 'rubble:#716655,#807769', dress = 'ashlar:#c3ac82';
const bevel = 'paint:#a38c68', shade = 'paint:#8f7757', lead = 'paint:#343839';
const glass = 'glass:#303737';

function panel(k: Kit, f: Frame, points: V2[], depth: number, mat: string) {
  k.face(points.map(([x, y]) => k.at(f, x, y, depth)), mat, f.n);
}

function rect(k: Kit, f: Frame, x: number, y: number, w: number, h: number, d: number, mat: string) {
  panel(k, f, [[x,y], [x+w,y], [x+w,y+h], [x,y+h]], d, mat);
}

// Each glass opening sits behind a splayed stone reveal. The twin cusp tips
// and raised centre lobe form the small trefoils seen under each transom.
function headProfile(cusped: boolean) {
  return cusped ? [[0,0],[.07,.42],[.17,.61],[.28,.56],[.32,.40],
    [.37,.78],[.5,1],[.63,.78],[.68,.40],[.72,.56],[.83,.61],[.93,.42],[1,0]]
    : [[0,0],[.12,.66],[.30,.95],[.7,.95],[.88,.66],[1,0]];
}
function light(k: Kit, f: Frame, x: number, y: number, w: number, h: number, cusped: boolean) {
  const arch = cusped ? 0.20 : 0.095;
  const head = headProfile(cusped);
  function contour(inset: number): V2[] {
    const left = x+inset, right = x+w-inset, top = y+h-inset;
    return [[left,y+inset], ...head.map(([t,v]): V2 =>
      [left+(right-left)*t, top-arch*(1-v)]), [right,y+inset]];
  }
  const outer = contour(0), inner = contour(.035);
  const front = outer.map(([t,v]) => k.at(f,t,v,.145));
  const back = inner.map(([t,v]) => k.at(f,t,v,.073));
  for (let i=0; i<front.length; i++) {
    const j=(i+1)%front.length;
    k.quad(front[i],front[j],back[j],back[i],bevel,f.n);
  }
  panel(k,f,inner,.073,glass);
  const rows = Math.max(2, Math.round(h/.28));
  for (let i=1; i<rows; i++) rect(k,f,x+.04,y+h*i/rows,w-.08,.013,.088,lead);
  for (const t of [.33,.67]) rect(k,f,x+w*t,y+.035,.012,h-arch-.045,.093,lead);
}

function windowGroup(k: Kit, f: Frame, left: number, width: number, count: number, bay: boolean) {
  const bottom = bay ? 2.96 : 3.12, top = 8.72;
  const jamb = .115, bar = .09;
  const pitch = (width-2*jamb+bar)/count;
  // A single perforated face forms jambs, transoms and the webs between cusps.
  const courses = [[bottom+.10, 4.13], [4.23, bay ? 4.91 : 5.03],
    [6.43, 7.66], [7.76, top-.12]];
  const panels = bay ? [[bottom,top]] : [[bottom,5.14],[6.31,top]];
  const openings = [];
  for (const [low,high] of panels) {
    const outlines: ReturnType<Kit['at']>[][] = [];
    for (let col=0; col<count; col++) {
      const x=left+jamb+pitch*col, w=pitch-bar;
      for (const [lo,hi] of courses.filter(([a,b]) => a>=low && b<=high)) {
        // Perforate with a rectangular aperture; the spandrel above the cusps
        // is filled separately so the recessed glass is visible through it.
        outlines.push([[x,lo],[x+w,lo],[x+w,hi],[x,hi]].map(([t,v])=>k.at(f,t,v,.145)));
        const cusp = lo>=6;
        light(k,f,x,lo,w,hi-lo,cusp);
        const a = cusp ? .20 : .095;
        const profile = headProfile(cusp);
        panel(k,f,[[x,hi+.001],[x+w,hi+.001],...profile.slice().reverse().map(([t,v]):V2=>[x+w*t,hi-a*(1-v)])],.146,dress);
      }
    }
    const frame=[[left,low],[left+width,low],[left+width,high],[left,high]];
    k.face(frame.map(([t,v])=>k.at(f,t,v,.145)),dress,f.n,outlines);
    openings.push(frame.map(([t,v])=>k.at(f,t,v)));
    for (const [x,s] of [[left,-1],[left+width,1]]) {
      k.quad(k.at(f,x,low,.145),k.at(f,x,high,.145),k.at(f,x+s*.10,high,.01),k.at(f,x+s*.10,low,.01),bevel,f.n);
    }
    k.boxF(f,left-.055,low-.09,width+.11,.085,.005,.20,dress);
    k.boxF(f,left-.09,high+.015,width+.18,.095,.008,.205,dress);
    if (!bay) for (const x of [left-.09,left+width+.015]) k.boxF(f,x,high-.11,.075,.12,.025,.185,dress);
  }
  if (bay) for (let col=0; col<count; col++) {
    const x=left+jamb+pitch*col, w=pitch-bar, mid=x+w/2;
    // Blind niches and shield blanks; heraldic devices are unresolved.
    for (const t of [.29,.71]) {
      const c=x+w*t, r=w*.15;
      panel(k,f,[[c-r,5.77],[c+r,5.77],[c+r,6.16],[c,6.32],[c-r,6.16]],.178,bevel);
    }
    const r=Math.min(.22,w*.32);
    const shield: V2[]=[[mid-r,5.68],[mid,5.64],[mid+r,5.68],[mid+r*.88,5.42],
      [mid+r*.57,5.32],[mid,5.23],[mid-r*.57,5.32],[mid-r*.88,5.42]];
    panel(k,f,shield,.232,dress);
    for(let i=0;i<shield.length;i++) {
      const a=shield[i], b=shield[(i+1)%shield.length];
      k.quad(k.at(f,...a,.157),k.at(f,...b,.157),k.at(f,...b,.232),k.at(f,...a,.232),shade);
    }
  }
  return openings;
}

const model: BuildingModel = {
  name:'Hart House', overlay:true,
  facades:visibleEdges.map(i=>({label:'South terrace, canted bays and paired windows',a:corners[i],b:corners[i+1],photos:i<2?1:2})),
  views:[
    {label:'Ken Lund, south terrace and twin bays',cam:[973.42,1.7,960.66],look:[982.27,3.65,956.02],fov:48.1,ref:'map-pipeline/reference/photos/hart-house/lund-south-59014.jpg'},
    {label:'Ken Lund, eastern bay and paired windows',cam:[980.27,1.7,963.26],look:[988.75,3.92,957.97],fov:43.55,ref:'map-pipeline/reference/photos/hart-house/lund-south-59434.jpg'},
  ],
  build(k) {
    for (const i of visibleEdges) {
      const [x,z]=corners[i], [xx,zz]=corners[i+1];
      const f=k.edge(x,z+.48,xx,zz+.48,[0,1]);
      k.boxF(f,.006,2.25,f.len-.012,.10,-.007,.11,dress);
      const back=k.edge(x,z-.08,xx,zz-.08,[0,1]);
      k.quad(k.at(f,0,10.57),k.at(f,f.len,10.57),k.at(back,f.len,10.57),k.at(back,0,10.57),field);
      for (const [t,neighbor] of [[0,i-1],[f.len,i+1]]) {
        if (!visibleEdges.includes(neighbor))
          k.quad(k.at(f,t,2.23),k.at(back,t,2.23),k.at(back,t,10.57),k.at(f,t,10.57),field);
      }
      k.boxF(f,.012,9.12,f.len-.024,.13,.002,.13,bevel);
      for(let t=1.0;t<f.len;t+=2.45) {
        const r=.09;
        panel(k,f,[[t-r,9.16],[t-r,9.03],[t,8.94],[t+r,9.03],[t+r,9.16]],.172,dress);
      }
      const openings = [];
      if (i===3 || i===7) {
        for (const at of [.32,.70]) openings.push(...windowGroup(k,f,f.len*at-.82,1.64,2,false));
      } else {
        const wide=i===1 || i===5;
        const width=wide ? f.len-.21 : Math.min(.94,f.len-.21);
        openings.push(...windowGroup(k,f,(f.len-width)/2,width,wide ? 3 : 1,true));
      }
      k.face([[0,2.23],[f.len,2.23],[f.len,10.57],[0,10.57]].map(([t,y])=>k.at(f,t,y)),field,f.n,openings);
    }
  },
};
export default model;
