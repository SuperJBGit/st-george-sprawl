import type { BBox, World } from '../world/types';
import { boundaries } from './collegeCycleways.data';
import { outsideCrossing, boardingMedians, boardingIslands } from './stopPaving';

export const streetLayers = {
  rail: { label: 'Tracks & wires', colour: '#bc5014' },
  cycle: { label: 'Bike lanes', colour: '#008169' },
  stop: { label: 'Stop paving', colour: '#993c81' },
};
export type StreetLayer = keyof typeof streetLayers;
export type StreetUpgrade = {
  layer: StreetLayer; title: string; streets: string[]; sites: string[];
  runs: number[][]; summary: string; date: string; next: string;
};

// Clip each actual rail or painted line separately. Never span a gap between
// sides of a platform, a crossover, or the two forks of Spadina Crescent.
function crop(paths: number[][], [x0,z0,x1,z1]: BBox) {
  const result: number[][] = [];
  for (const path of paths) {
    let active: number[] | undefined;
    for (let i=2;i<path.length;i+=2) {
      const x=path[i-2], z=path[i-1], dx=path[i]-x, dz=path[i+1]-z;
      let start=0, end=1;
      for (const [origin,d,lo,hi] of [[x,dx,x0,x1],[z,dz,z0,z1]]) {
        if (!d) { if (origin<lo || origin>hi) end=-1; continue; }
        const a=(lo-origin)/d, b=(hi-origin)/d;
        start=Math.max(start,Math.min(a,b));
        end=Math.min(end,Math.max(a,b));
      }
      if (start>=end || (!dx && !dz)) { active=undefined; continue; }
      if (!active || start>0) {
        active=[x+dx*start,z+dz*start];
        result.push(active);
      }
      active.push(x+dx*end,z+dz*end);
      if (end<1) active=undefined;
    }
  }
  return result;
}

const S='Spadina Avenue', C='College Street', R='Spadina Crescent';
const trackRanges: [string, BBox, string[]][] = [
  ['Sussex to Harbord',[317,643,452,855],[S]],
  ['Harbord to Crescent',[317,855,452,1135.3],[S]],
  ['Crescent west',[317,1136.6,385,1326],[S,R]],
  ['Crescent east',[385,1135.3,452,1325.9],[S,R]],
  ['Crescent to College',[317,1326,452,1405.8],[S]],
  ['College junction',[356.8,1405.8,416,1463.1],[S,C]],
  ['Spadina south',[317,1463.1,452,1833.4],[S]],
  ['College west',[0,1413,356.8,1455],[C]],
  ['College campus',[416,1413,895,1455],[C]],
  ['College east',[895,1413,1699.4,1455],[C]],
];
export function streetUpgrades(world: Pick<World,'rails'>) {
  const records: StreetUpgrade[]=[];
  const rails=world.rails;
  for (const [name,box,streets] of trackRanges) {
    const junction=name==='College junction';
    records.push({layer:'rail',streets,title:(streets.length===2&&junction?'College & Spadina':name.startsWith('College')||name.startsWith('Spadina')?name:'Spadina · '+name),
      runs:crop(rails,box),sites:['Track concrete · '+name,'TTC overhead · '+name],
      date:junction?'13 Dec 2026':'12 Dec 2026',
      summary:'Concrete track bed, poles and overhead contact wire along the streetcar tracks.'+
        (junction?' Includes switch curves and the repaired wire joins. Service runs straight through.':'')+
        ' The lines follow the rails and show the extent of the work.',
      next:'Check slab edges, pole bases and wire heights against street-level photos.'});
  }
  for(const north of [true,false]){
    const site=north?'510 northbound':'510 southbound';
    records.push({layer:'rail',streets:[S],title:'Spadina portal · '+site,sites:[site],date:'12 Dec 2026',
      runs:crop(rails,north?[385,557.8,390,643]:[379,535.3,385,643]),
      summary:'Bloor–Spadina tunnel approach with a descending track, retaining walls and portal.',
      next:'Check the slope and location of the tunnel mouth on this side.'});
  }
  const cycles=boundaries.map(r=>r[3]).filter(p=>outsideCrossing(p));
  const cycleRanges:[string,number,number][]=[['College west',0,358.24],['College middle',412.09,1162],['College east',1209,1556]];
  for(const [name,start,end] of cycleRanges){
    records.push({layer:'cycle',streets:[C],title:name+' · bike lanes',date:'13 Dec 2026',
      runs:crop(cycles,[start,1413,end,1455]),sites:['Cycle and stop review · '+name],
      summary:'Cycle markings and clearance from parked cars. The map follows the painted edges and leaves breaks at unmarked crossings.'+
        (start===1209?' Only the mapped single lines are shown here.':''),
      next:'Confirm curb clearances and separator profiles. Replacement parking positions are approximate.'});
  }
  const stops=new Map<string,number[][]>();
  for(const [rows,vertical] of [[boardingMedians,true],[boardingIslands,false]] as const){
    for(const [a,b,p,q,out] of rows){
      const name=!vertical?'College islands':a<750?'Sussex':a<960?'Harbord':a<1200?'Willcocks':a<1600?'College north and south':'South crossing';
      const first=(p+out)/2,last=(q+out)/2;
      if (!stops.has(name)) stops.set(name,[]);
      stops.get(name)!.push(vertical?[first,a,last,b]:[a,first,b,last]);
    }
  }
  for(const [name,runs] of stops){
    const college=name.startsWith('College');
    records.push({layer:'stop',streets:college?[S,C]:[S],title:(college?'':'Spadina · ')+name+' · stop paving',
      runs,sites:['Cycle and stop review · '+name],date:'13 Dec 2026',
      summary:'Concrete streetcar boarding surfaces. Each line follows the length of one paved boarding area.',
      next:'Confirm platform height, taper and curb clearance on site.'});
  }
  return records;
}
