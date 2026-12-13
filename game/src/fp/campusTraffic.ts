import type {World} from '../world/types';

export type Point={x:number;y:number};
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export type Light={s:number;eastWest:boolean;rail?:Point};
export type Junction={name:string;owner:number};
export type TrafficPath={
  length:number;
  at:(s:number)=>Point;
  stops:Light[];
  road:string;
  junction?:Junction;
  entry?:number;
  clear?:number;
  bend?:boolean;
  exitsMap?:boolean;
  next?:TrafficPath[];
};

function shift(p:Point,h:number,d:number){
  return {x:p.x-d*Math.sin(h),y:p.y+d*Math.cos(h)};
}
function heading(a:Point,b:Point){return Math.atan2(b.y-a.y,b.x-a.x)}

// All distances are measured along the lane, including on the bends at Harbord.
export function measure(points:Point[]){
  const metres=[0];
  for(let i=1;i<points.length;i++)metres.push(metres[i-1]+distance(points[i-1],points[i]));
  const length=metres.at(-1)!;
  function at(s:number){
    let a=0,b=points.length-1;
    while(b-a>1){const m=(a+b)>>1;if(metres[m]<=s)a=m;else b=m}
    const t=(s-metres[a])/(metres[b]-metres[a]);
    return {x:points[a].x+t*(points[b].x-points[a].x),y:points[a].y+t*(points[b].y-points[a].y)};
  }
  function project(p:Point){
    let best=Infinity,s=0;
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i],l=metres[i]-metres[i-1];
      const u=Math.max(0,Math.min(l,((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/l));
      const d=Math.hypot(p.x-a.x-u*(b.x-a.x)/l,p.y-a.y-u*(b.y-a.y)/l);
      if(d<best){best=d;s=metres[i-1]+u}
    }
    return {s,d:best};
  }
  function slice(lo:number,hi:number){
    return [at(lo),...points.filter((_,i)=>metres[i]>lo+.01&&metres[i]<hi-.01),at(hi)];
  }
  return {length,at,project,slice};
}

type Lane=ReturnType<typeof measure>&{from:string;to:string;name:string;ew:boolean;choices:TrafficPath[]};
type Way=number|[number,number,number?];

// Explicit motor connections only. In particular there is no through link at
// Willcocks Common, the Hart House passage or the paths on Front Campus.
export function makeCampusLanes(world:World){
  const lanes:Lane[]=[];
  const junctions=new Map<string,Junction>();
  const corners=new Map<string,Point>();
  function connect(from:string,to:string,name:string,ways:Way[],ew:boolean,oneWay=false,offset=1.55){
    const line:Point[]=[];
    for(const way of ways){
      const [id,start,end]=typeof way==='number'?[way,0,undefined]:way;
      const r=world.roads[Math.abs(id)];
      if(!r?.n||(!name.includes(r.n)&&!r.n.includes(name))||(r.o&&(!oneWay||id<0)))
        throw Error('Recheck campus lane '+id+' on '+name);
      const p=Array.from({length:r.p.length/2},(_,i)=>({x:r.p[i*2],y:r.p[i*2+1]})).slice(start,end);
      if(id<0)p.reverse();
      if(line.length&&distance(line.at(-1)!,p[0])>.25)throw Error('Disconnected way '+id);
      line.push(...p.slice(line.length?1:0));
    }
    for(const [key,p] of [[from,line[0]],[to,line.at(-1)!]] as const){
      if(key.startsWith('@'))continue;
      if(corners.has(key)&&distance(corners.get(key)!,p)>.3)throw Error('Disconnected junction '+key);
      corners.set(key,p);junctions.set(key,{name:key,owner:-1});
    }
    function add(from:string,to:string,points:Point[]){
      const lane=points.map((p,i)=>shift(p,heading(points[Math.max(0,i-1)],points[Math.min(points.length-1,i+1)]),offset));
      lanes.push({...measure(lane),from,to,name,ew,choices:[]});
    }
    add(from,to,line);
    if(!oneWay)add(to,from,line.reverse());
  }
  // Codes pair a street (Bloor/Sussex/Harbord/Ursula) with its cross street.
  connect('BH','BG','Bloor Street West',[775,481,712,787],true);
  connect('BG','BD','Bloor Street West',[788,0,632],true);
  connect('BD','BQ','Bloor Street West',[772,468,789,357,790,358,791,575],true);
  connect('SH','SG','Sussex Avenue',[[24,6]],true);
  connect('HH','HG','Harbord Street',[626,364],true);
  connect('HG','HD','Hoskin Avenue',[-158,[365,0,3]],true);
  connect('HD','HQ','Hoskin Avenue',[[365,2],461,462,762],true);
  connect('UH','UG','Ursula Franklin Street',[[368,6]],true);
  connect('BH','SH','Huron Street',[[21,0,11]],false);
  connect('SH','HH','Huron Street',[[21,10],550],false);
  connect('HH','UH','Huron Street',[851,850,177],false);
  connect('BG','SG','St. George Street',[711,813,[20,0,7]],false);
  connect('SG','HG','St. George Street',[[20,6],570],false);
  connect('HG','UG','St. George Street',[-535,624,569,625,862,880],false);
  connect('UG','@beverley','St. George Street / Beverley Street',[861,241,512,64,511],false);
  connect('BD','HD','Devonshire Place',[411,319],false,true,0);
  connect('BQ','HQ',"Queen's Park Crescent West",[-508,-255,-85,84,1,197],false,true,1.65);
  connect('HQ','@university',"Queen's Park Crescent West / University Avenue",[196,188,3,2,189,472,7,726,266,602,200,883,846,94],false,true,0);
  connect('@university','BQ',"Queen's Park Crescent East / University Avenue",[214,8,263,199,267,187,701,198,506,777,6,85,255,508],false,true,1.65);

  const signalNodes=new Set(['BH','BG','BQ','HH','HG','HQ']);
  // Extra crossings within a block. College carries streetcars even at a red
  // light here. Check the train itself before committing to a crossing.
  const crossings=[[901,420],[929,813],[702,1048],[704,1321],[1289,1042],[722.6,1443.4],[1174.9,1444.3],[1195.6,1444.2],[1181,1711],[1201,1711]];
  for(const a of lanes){
    if(a.to.startsWith('@'))continue;
    const key=a.to, node=junctions.get(key)!;
    const trim=9;
    const first=a.slice(a.from.startsWith('@')?-14:a.length/2,a.length-trim);
    const p=first.at(-1)!,h=heading(a.at(a.length-trim-2),p);
    for(const b of lanes){
      if(b.from!==key||a.from===b.to)continue; // no U-turns
      const terminal=b.to.startsWith('@');
      const last=b.slice(trim,terminal?b.length+14:b.length/2);
      const q=last[0],g=heading(q,b.at(trim+2));
      // Both crescents share the same two-way approach south of Bloor.
      // Check actual bearings too, even when endpoint names differ.
      if(Math.cos(g-h)<-.85)continue;
      const entry=measure(first).length;
      const line=first.slice();
      // Cubic with matching lane tangents. Endpoints are shared by all choices
      // halfway down the next block so replanning cannot jump a vehicle.
      const arm=distance(p,q)*.4;
      for(let j=1;j<16;j++){
        const t=j/16,u=1-t,s=t*t*(3-2*t),k=3*t*u*arm;
        line.push({x:p.x+(q.x-p.x)*s+k*(u*Math.cos(h)-t*Math.cos(g)),
          y:p.y+(q.y-p.y)*s+k*(u*Math.sin(h)-t*Math.sin(g))});
      }
      line.push(...last);
      const path=measure(line);
      const clear=path.length-measure(last).length;
      const stops:Light[]=[];
      if(signalNodes.has(key))stops.push({s:entry-5,eastWest:a.ew});
      for(const [x,y] of crossings){
        const {s,d}=path.project({x,y});
        if(d<4&&s>16&&s<path.length-2){
          const rail=y>1430&&y<1460;
          stops.push({s:s-(rail?19:12),eastWest:s<entry?a.ew:b.ew,rail:rail?{x,y}:undefined});
        }
      }
      const next=terminal?lanes.find(l=>l.from===b.to)!.choices:b.choices;
      a.choices.push({at:path.at,length:path.length,road:a.name,stops,junction:node,
        entry,clear,bend:Math.cos(g-h)<.80,exitsMap:terminal,next});
    }
    if(!a.choices.length)throw Error('No exit from '+key);
  }
  // Spawn on open portions of both short and long blocks. Use the same stock
  // cars that otherwise obstruct the travel lanes on two-way streets.
  const starts:{path:TrafficPath;s:number}[]=[];
  for(const lane of lanes){
    if(!lane.choices.length)continue;
    const path=lane.choices[starts.length%lane.choices.length];
    const n=lane.from.startsWith('@')?Math.ceil(lane.length/225):1;
    for(let j=0;j<n;j++){
      const s=lane.from.startsWith('@')?path.entry!*(j+.36)/n:0;
      starts.push({path,s});
    }
  }
  const seeded=new Set<TrafficPath[]>();
  for(const lane of lanes){
    // Seed the outbound ends too, so a new game has traffic by Bahen and
    // the Legislature without waiting for the first trip from the north.
    const path=lane.choices.find(p=>p.exitsMap);
    if(path?.next&&!seeded.has(path.next)){
      seeded.add(path.next);
      for(let s=path.clear!+80;s<path.length-60;s+=182)starts.push({path,s});
    }
  }
  return {starts,lanes};
}
