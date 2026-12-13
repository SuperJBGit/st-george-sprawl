import { streetLayers, streetUpgrades, type StreetLayer, type StreetUpgrade } from './progressStreets';
import { campusVisits } from './campusVisits';
import './progressMap.css';
import { bboxOf, pointInRing, type BBox, type ParkWalkSurface, type Road, type World } from '../world/types';
import { activeMotorLanes, type MotorLaneFeature } from '../world/motorLanePaint';
import sidewalkTiles from './campusSidewalks.data.json';
import { geoTools, MODELS, type BuildingModel } from './kit/models';
import type { RoadMeshData } from './roads';
import { faceInterval, projection, streetRoute, type Evidence, type Point, type StreetEvidence } from './progressGeometry';

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id)! as T;
const svg = document.querySelector<SVGSVGElement>('#map')!;
const ns = 'http://www.w3.org/2000/svg';
function shape<K extends keyof SVGElementTagNameMap>(tag: K, parent: SVGElement, attrs: Record<string, string | number> = {}) {
  const element = document.createElementNS(ns, tag);
  for (const [k, v] of Object.entries(attrs)) element.setAttribute(k, String(v));
  parent.append(element);
  return element;
}
function html<K extends keyof HTMLElementTagNameMap>(tag: K, parent: HTMLElement, value?: string) {
  const element = document.createElement(tag);
  if (value !== undefined) element.textContent = value;
  parent.append(element);
  return element;
}
async function json<T>(name: string): Promise<T> {
  const response = await fetch(name, { cache: 'no-cache' });
  if (!response.ok) throw Error(name + ' · ' + response.status);
  return response.json();
}
const notices: string[] = [];
type Place = {way:number, ring:number, address:string, name?:string, source?:string, model?:string};
function ringKey(ring:number[]){
  let sig=2166136261;
  for(const value of ring) sig=Math.imul(sig ^ Math.round(value*10),16777619);
  return sig>>>0;
}
const [world, mesh, evidence, walkLog, places] = await Promise.all([
  json<World>('world.json'), json<RoadMeshData>('road-mesh.json'),
  json<Evidence>('coverage-evidence.json').then(e => {
    if (![e.facades, e.streets, e.sites].every(Array.isArray)) throw Error('Invalid manifest');
    return e;
  }).catch(() => { notices.push('Review manifest unavailable. Checked coverage is unknown.'); return { facades: [], streets: [], sites: [] } as Evidence; }),
  json<[number, number, number][]>('walk-log.json').catch(() => { notices.push('Photo walk log unavailable.'); return []; }),
  json<Record<number,Place>>('place-index.json').catch(()=>{notices.push('Building address index unavailable.');return {} as Record<number,Place>;}),
]);
const colour = { park: '#d1ddc1', path: '#fdfbf2', road: '#a2917b', deck: '#9dabb0', roof: '#bfc3bb',
  local: '#5b61a5', checkedRoad: '#164f9b', face: '#ae5019', checkedFace: '#007d69', uncertainFace: '#a02778', site: '#742c83', photo: '#794e70' };
const group = (id: string) => shape('g', svg, { id });
const parks = group('parks'), paths = group('footways'), sidewalks = group('city-sidewalks'), paving = group('granite-paving'), parkWalks=group('queens-park-walks');
const roads = group('mapped-roads'), decks = group('road-decks');
const roadHits = group('road-picks'), paintLayer=group('motor-lane-paint'), buildings = group('footprints'), upgradeLayer = group('improved-streetscapes'), streetMarks = group('street-evidence');
const faces = group('facades'), photoDots = group('walk-photos'), sites = group('qa-sites'), selectionLayer = group('selection-outline'), labels = group('map-labels');
selectionLayer.style.pointerEvents = labels.style.pointerEvents = 'none';
type Geometry = { d: string; box: BBox };
type Feature = Geometry & { title: string; stage: string; evidence: string; residual: string; kind: string;
  place?: Place; subtitle?: string; priority?: number; model?: BuildingModel; view?: number; searchable?: boolean; related?: number[];
  road?: Road; point?: Point; route?: Point[]; record?: StreetEvidence; metres?: number; covering?: number[]; ways?:number[];
  paint?: MotorLaneFeature; paintStreet?: string; surfaceRef?: string };
const features: Feature[] = [];
function register(f: Feature) { features.push(f); return features.length - 1; }
const line = (p: number[]) => 'M' + p.join(' ');
const polygon = (rings: number[][]) => rings.map(r => line(r) + 'Z').join('');
const midpoint = (b: BBox): Point => [(b[0]+b[2])/2, (b[1]+b[3])/2];
const bounds = (boxes: BBox[]): BBox => boxes.reduce<BBox>((a,b) =>
  [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])], [Infinity,Infinity,-Infinity,-Infinity]);
const outline = (points: number[]): Geometry => ({ d: line(points), box: bboxOf(points) });
function markedLine(parent: SVGElement, id: number, stroke: string, width: number, dash = '') {
  const d = features[id].d;
  shape('path', parent, { d, fill:'none', stroke, 'stroke-width':width, 'stroke-dasharray':dash,
    'vector-effect':'non-scaling-stroke', 'stroke-linecap':'butt', 'data-id':id });
  shape('path', parent, { d, fill:'none', stroke:'transparent', 'stroke-width':Math.max(9,width),
    'vector-effect':'non-scaling-stroke', 'pointer-events':'stroke', 'data-id':id });
}
for (const g of world.greens) shape('path', parks, { d:polygon(g.r), fill:g.k==='pitch'?'#bed1ae':colour.park, 'fill-rule':'evenodd' });
for (const p of world.paths) {
  if(p.circlePaving && world.circlePaving?.length)continue;
  const id=register({...outline(p.p),title:'Campus footpath',stage:'Mapped footpath',kind:'path',searchable:false,
    evidence:'Baked OSM walking path · width '+p.w+' m.',residual:'Landscape observations are recorded at individual QA sites.'});
  shape('path', paths, { d:features[id].d, fill:'none', stroke:colour.path, 'stroke-width':p.w,'data-id':id });
}
const stone=world.circlePaving??[];
const ringArea=(r:number[])=>{
  let twice=0;
  for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)twice+=r[j]*r[i+1]-r[i]*r[j+1];
  return Math.abs(twice)/2;
};
const patchArea=([outer,...holes]:number[][])=>ringArea(outer)-holes.reduce((s,r)=>s+ringArea(r),0);
// The sidewalk renderer stores indexed triangles in tile-local centimetres.
// Keep the same vertices and gaps. Tiles carry no street-level review or way ID.
const sidewalkColour='#d8c6aa', sidewalkIds:number[]=[];
let sidewalkArea=0;
for(const [x,z,vertices,indices] of sidewalkTiles as [number,number,number[],number[]][]){
  const verticesXZ:Point[]=[];
  for(let i=0;i<vertices.length;i+=3)verticesXZ.push([vertices[i],vertices[i+1]]);
  const triangles:string[]=[];
  let area=0;
  for(let i=0;i<indices.length;i+=3){
    const a=verticesXZ[indices[i]],b=verticesXZ[indices[i+1]],c=verticesXZ[indices[i+2]];
    area+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/20000;
    triangles.push('M'+a.join(' ')+' '+b.join(' ')+' '+c.join(' ')+'Z');
  }
  if(!triangles.length)continue;
  sidewalkArea+=area;
  const [west,north,east,south]=bboxOf(verticesXZ.flat()),ref='city-sidewalk-'+sidewalkIds.length;
  const id=register({title:'City sidewalks',stage:'Mapped sidewalk surface',kind:'paving',searchable:false,
    box:[x+west/100,z+north/100,x+east/100,z+south/100],d:'',surfaceRef:ref,
    evidence:Math.round(area).toLocaleString()+' m² of City of Toronto sidewalk mesh in this tile. Only the coloured triangles carry this surface.',
    residual:'Concrete joints and finish are estimated. Consult street records for checks on individual blocks.'});
  sidewalkIds.push(id);
  shape('path',sidewalks,{id:ref,d:triangles.join(''),transform:'translate('+x+' '+z+') scale(.01)',fill:'currentColor','data-id':id});
}
sidewalks.style.color=sidewalkColour;
const sidewalkNetwork=sidewalkIds.length?register({title:'City sidewalks',stage:'Mapped sidewalk surface',kind:'paving',
  d:'',box:bounds(sidewalkIds.map(id=>features[id].box)),surfaceRef:'city-sidewalks',
  evidence:Math.round(sidewalkArea).toLocaleString()+' m² of City sidewalk polygons across '+sidewalkIds.length+' occupied tiles. Select a paved area for its local extent.',
  residual:'Joints and finish are estimated. Block-level inspections are recorded under the relevant street.'}):undefined;
const stoneArea=Math.round(stone.reduce((sum,r)=>sum+patchArea(r),0));
const defs=shape('defs',svg);
function surfaceHatch(id:string,tint:string,ink:string){
  const hatch=shape('pattern',defs,{id,patternUnits:'userSpaceOnUse',width:4,height:4});
  shape('rect',hatch,{width:4,height:4,fill:tint});
  shape('path',hatch,{d:'M-1 1L1 -1M0 4L4 0M3 5L5 3',fill:'none',stroke:ink,'stroke-width':0.7});
  return 'url(#'+id+')';
}
let graniteId:number|undefined;
if(stone.length){
  const d=stone.map(polygon).join('');
  graniteId=register({title:'King’s College Circle granite paving',stage:'Pedestrian landscape detail',kind:'paving',d,
    box:bounds(stone.map(r=>bboxOf(r[0]))),evidence:'Mapped lane (519 m), adjoining plazas and connecting walks. The baked granite polygons cover '+stoneArea.toLocaleString()+' m² after clipping roads, buildings and planted areas.',
    residual:'Individual slab joints and colours are representative. Site reviews are point observations.'});
  shape('path',paving,{d,fill:surfaceHatch('granite-hatch','#dfcdb7','#b49a81'),'fill-rule':'evenodd',stroke:'#a58d75','stroke-width':0.45,'data-id':graniteId});
}
const walkStyles:[ParkWalkSurface,string,string,string][]=[
  ['asphalt','Asphalt','#b6b4ae','#8e8c87'],['concrete','Concrete','#d6d2c9','#ada99f'],
  ['fine_gravel','Fine gravel','#d6c6a6','#b3a185'],['paving_stones','Paving stones','#d5bfb1','#ad958a'],
];
const surfaceIds:number[]=[];
for(const [surface,name,tint,ink] of walkStyles){
  const patches=(world.queensParkWalks??[]).filter(p=>p.surface===surface);
  if(!patches.length)continue;
  const ways=[...new Set(patches.flatMap(p=>p.ways))].sort((a,b)=>a-b);
  const area=Math.round(patches.reduce((sum,p)=>sum+patchArea(p.r),0));
  const id=register({title:'Queen’s Park walks · '+name,kind:'paving',stage:'Pedestrian landscape detail',ways,
    d:patches.map(p=>polygon(p.r)).join(''),box:bounds(patches.map(p=>bboxOf(p.r[0]))),
    evidence:name+' · '+area.toLocaleString()+' m² in '+patches.length+' clipped '+(patches.length===1?'polygon':'polygons')+' from '+ways.length+' mapped '+(ways.length===1?'way.':'ways.'),
    residual:'Path widths include estimates. The joint spacing and surface finish are representative.'});
  const fill=surfaceHatch('walk-'+surface,tint,ink);
  for(const p of patches)shape('path',parkWalks,{d:polygon(p.r),fill,'fill-rule':'evenodd',stroke:ink,'stroke-width':0.4,'data-id':id,'data-surface':surface});
  surfaceIds.push(id);
}
const namedRoads = new Map<string, number[]>();
const groupId = (map: Map<string, number[]>, name: string, id: number) => { const ids = map.get(name) ?? []; ids.push(id); map.set(name, ids); };
const markingName={centre:'Centre line',divider:'Lane divider','turn-arrow':'Turn arrow'};
const paintByStreet=new Map<string,number[]>(),paintStreetIds=new Map<string,number>();
const paintWays=new Set<number>();
const paintColour='#816727';
for(const paint of activeMotorLanes(world.roads)){
  const runs=paint.runs.filter(r=>r.length>=4);
  if(!runs.length)continue;
  const filled=paint.options.pattern==='filled';
  const street=paint.street||'Unnamed road',d=runs.map(r=>line(r)+(filled?'Z':'')).join('');
  const id=register({title:street,subtitle:markingName[paint.kind],stage:'Motor-lane paint from mapped tags',kind:'motor',d,
    box:bounds(runs.map(r=>bboxOf(r))),paint,paintStreet:street,ways:[paint.wayId],searchable:false,
    evidence:'Renderer geometry for OSM way '+paint.wayId+' · '+runs.length+' clipped paint '+(runs.length===1?'run.':'runs.'),
    residual:'Paint placement follows the mapped lane arrangement. Visual checks are recorded separately by work and limits.'});
  groupId(paintByStreet,street,id);paintWays.add(paint.wayId);
  const mark=shape('path',paintLayer,{d,fill:filled?paintColour:'none',stroke:filled?'none':paintColour,'stroke-linecap':'butt',
    'data-id':id,'data-way':paint.wayId,'data-kind':paint.kind});
  if(!filled)mark.style.strokeWidth='max('+paint.options.width+'px,var(--motor-width))';
}
for(const [street,ids] of paintByStreet){
  const ways=[...new Set(ids.map(id=>features[id].paint!.wayId))];
  const id=register({title:street+' · motor-lane paint',kind:'motorStreet',stage:'Motor-lane paint from mapped tags',
    d:ids.map(i=>features[i].d).join(''),box:bounds(ids.map(i=>features[i].box)),paintStreet:street,related:ids,
    evidence:ways.length+' source '+(ways.length===1?'way':'ways')+' with rendered markings. Select an entry for its marking type, options and exact runs.',
    residual:'Coverage is limited to the highlighted paint geometry. Visual inspection requires a scoped review record.'});
  paintStreetIds.set(street,id);
}
for (const r of world.roads) {
  const id = register({ ...outline(r.p), title:r.n || 'Unnamed road', stage:'Mapped road', evidence:'Baked OpenStreetMap centreline.',
    residual:'Local detailing and inspection need a record for this stretch.', kind:'road', road:r, searchable:false });
  if (r.n) groupId(namedRoads,r.n,id);
  shape('path', roads, { d:features[id].d, fill:'none', stroke:colour.road, 'stroke-width':r.w, 'stroke-linejoin':'round' });
  shape('path', roadHits, { d:features[id].d, fill:'none', stroke:'transparent', 'stroke-width':r.w, 'data-id':id });
}
const deckTiles: {path: SVGPathElement; box: BBox}[] = [];
const paintClip=shape('clipPath',defs,{id:'motor-deck-clip',clipPathUnits:'userSpaceOnUse'});
paintLayer.setAttribute('clip-path','url(#motor-deck-clip)');
let deckTriangles = 0;
for (const tile of mesh.tiles) {
  const cmds: string[] = [];
  for (let i=0; i<tile.indices.length; i+=3) {
    const [a,b,c] = [tile.indices[i]*3,tile.indices[i+1]*3,tile.indices[i+2]*3], v=tile.xyz;
    if ((v[b+2]-v[a+2])*(v[c]-v[a]) <= (v[b]-v[a])*(v[c+2]-v[a+2])) continue;
    cmds.push('M'+v[a]+' '+v[a+2]+' '+v[b]+' '+v[b+2]+' '+v[c]+' '+v[c+2]+'Z'); deckTriangles++;
  }
  if (cmds.length){
    const id='road-deck-'+deckTiles.length;
    deckTiles.push({path:shape('path', decks, { id,d:cmds.join(''), fill:colour.deck }),box:[tile.x0,tile.z0,tile.x0+tile.w,tile.z0+tile.h]});
    shape('use',paintClip,{href:'#'+id});
  }
}
const models = new Map(MODELS.map(m=>[m.name,m]));
const namedBuildings = new Map<string, number[]>(), buildingLabels: number[] = [], campusBoxes: BBox[] = [];
const footprintRings = new Map<number, number[][]>();
for (const [i,b] of world.buildings.entries()) {
  const candidate=places[i];
  const place=!b.n && candidate && candidate.ring===ringKey(b.r[0]) ? candidate : undefined;
  const title=b.n || place?.name || place?.address;
  const key=place?.model || title;
  const box=bboxOf(b.r[0]), model=key ? models.get(key) : undefined;
  const id=register({ d:polygon(b.r), box, title:title || 'Unnamed building', stage:'Base footprint', kind:'building', model, place,
    subtitle:place?.name ? place.address : undefined,
    evidence:'OSM building footprint · mapped height '+b.ht.toFixed(1)+' m.'+(place&&!place.name?' Address from OpenStreetMap.':''),
    residual:'Inspect coloured wall stretches for individual façade progress.', searchable:!!title });
  if (b.k==='uoft' || model) campusBoxes.push(box);
  if (key) { groupId(namedBuildings,key,id); buildingLabels.push(id); footprintRings.set(id,b.r); }
  const fill=b.ht>36?'#a9afa9':b.ht>16?'#b9beb7':colour.roof;
  shape('path', buildings, {d:features[id].d,fill,stroke:'#929a90','stroke-width':0.65,'fill-rule':'evenodd','data-id':id});
}
const faceIds: number[] = [], byBuilding = new Map<string,number[]>(), checkedWallIds: number[] = [];
function attachWall(name:string,id:number,a:Point,b:Point){
  const mid:Point=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  let best:number|undefined,bestScore=Infinity;
  for(const candidate of namedBuildings.get(name)??[]){
    const rings=footprintRings.get(candidate)!;
    const offsets=[a,mid,b].map(p=>{
      let distance=Infinity;
      for(const r of rings)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
        distance=Math.min(distance,projection(p,[r[j],r[j+1]],[r[i],r[i+1]]).distance);
      }
      return distance;
    });
    // Some registered faces are inset from the OSM shell. A remote namesake must never inherit them.
    const inside=pointInRing(rings[0],...mid)&&!rings.slice(1).some(r=>pointInRing(r,...mid));
    if(!inside && offsets[1]>6)continue;
    const score=(offsets[0]+2*offsets[1]+offsets[2])/4;
    if(score<bestScore){bestScore=score;best=candidate;}
  }
  if(best!==undefined)(features[best].related??=[]).push(id);
}
const matchedFaces = new Set<number>(), uncertainWallIds: number[] = [];
const wallEvidence = [...evidence.facades, ...(evidence.uncertainFacades ?? [])];
let registeredFaces=0;
for (const m of MODELS) for (const f of m.facades ?? []) {
  registeredFaces++;
  const records = wallEvidence.flatMap((entry,index) => {
    if (entry.building!==m.name || entry.label!==f.label) return [];
    const interval=faceInterval(f.a,f.b,entry);
    if (!interval) return [];
    matchedFaces.add(index); return [{ interval,entry, uncertain: index>=evidence.facades.length }];
  });
  const limits = [...new Set([0,1,...records.flatMap(e=>e.interval)])].sort((a,b)=>a-b);
  const at=(t:number):Point=>[f.a[0]+(f.b[0]-f.a[0])*t,f.a[1]+(f.b[1]-f.a[1])*t];
  for(let i=1;i<limits.length;i++){
    const lo=limits[i-1],hi=limits[i],mid=(lo+hi)/2, notes=records.filter(r=>r.interval[0]<=mid && r.interval[1]>=mid);
    const checked=notes.some(r=>!r.uncertain), uncertain=notes.some(r=>r.uncertain);
    const ref=notes.find(r=>r.uncertain && r.entry.view!==undefined)?.entry.view ?? notes.find(r=>r.entry.view!==undefined)?.entry.view;
    const stage=uncertain ? (checked ? 'Checked façade · uncertain details' : 'Uncertain façade') : (checked ? 'Checked façade' : 'Modelled façade');
    const id=register({...outline([...at(lo),...at(hi)]),title:f.label,subtitle:m.name,stage,
      kind:'face',model:m,view:ref,evidence:[f.photos+' registered façade photo'+(f.photos===1?'':'s')+'.',...notes.map(r=>(r.uncertain?'Uncertain: ':'')+r.entry.note)].join(' '),
      residual:checked?'Review applies to this highlighted wall interval.':'A segment-level review has yet to be recorded.'});
    faceIds.push(id);groupId(byBuilding,m.name,id);attachWall(m.name,id,at(lo),at(hi));if(checked)checkedWallIds.push(id);
    if (checked || !uncertain) markedLine(faces,id,checked?colour.checkedFace:colour.face,checked?4.5:3.1);
    if (uncertain) {
      uncertainWallIds.push(id);
      markedLine(faces,id,colour.uncertainFace,checked?2.8:3.8,'5 4');
    }
  }
}
for (const ids of namedBuildings.values()) for (const id of ids) {
  const footprint = features[id], walls = footprint.related;
  if (!walls?.length) continue;
  const checked = walls.filter(wall => features[wall].stage.startsWith('Checked façade')).length;
  footprint.stage = checked ? 'Partly photo-reviewed building' : 'Modelled building';
  footprint.evidence += ' ' + countOf(walls.length, 'modelled wall interval') + ', ' + checked + ' photo-reviewed. Select an interval for the floors and camera covered.';
}
const streetIds:number[]=[];
const recordsByStreet=new Map<string,number[]>();
const streetPins: {node:SVGCircleElement; length:number}[]=[];
for(const record of [...evidence.streets].sort((a,b)=>Number(a.stage==='checked')-Number(b.stage==='checked'))){
  const route=streetRoute(world.roads,record);
  if (!route) {notices.push('Unmatched street range · '+record.name);continue;}
  const checked=record.stage==='checked';
  const id=register({...outline(route.flat()),title:record.name,stage:checked?'Checked street stretch':'Local street detail',
    kind:'stretch',route,record,evidence:record.note,residual:checked?'Review applies between the two recorded limits.':'Only the work and limits described in this record are documented.'});
  groupId(recordsByStreet,record.name,id);
  streetIds.push(id);markedLine(streetMarks,id,checked?colour.checkedRoad:colour.local,checked?5:3.5,checked?'':'7 2');
  const lengths=route.slice(1).map((p,i)=>Math.hypot(p[0]-route[i][0],p[1]-route[i][1]));
  const length=lengths.reduce((a,b)=>a+b,0);
  features[id].metres=length;
  let half=length/2,edge=0;
  while(edge<lengths.length-1 && half>lengths[edge])half-=lengths[edge++];
  const t=half/lengths[edge],a=route[edge],b=route[edge+1];
  const node=shape('circle',streetMarks,{cx:a[0]+t*(b[0]-a[0]),cy:a[1]+t*(b[1]-a[1]),r:4,
    fill:'#fff',stroke:checked?colour.checkedRoad:colour.local,'stroke-width':2,'vector-effect':'non-scaling-stroke','data-id':id});
  streetPins.push({node,length});
}
for(const [index,e] of wallEvidence.entries())if(!matchedFaces.has(index))notices.push('Unmatched façade · '+e.building+' / '+e.label);
for(const [name,ids] of namedRoads){
  const related=streetIds.filter(id=>features[id].title===name);
  register({title:name,stage:'Mapped street',kind:'street',d:ids.map(id=>features[id].d).join(''),box:bounds(ids.map(id=>features[id].box)),related,
    evidence:ids.length+' named OSM way'+(ids.length===1?'':'s')+' in the map.',residual:'Individual recorded stretches are listed separately.'});
}
const geo=geoTools(world), markerIds:number[]=[];
function marker(parent:SVGElement,p:Point,feature:Omit<Feature,'d'|'box'|'point'>,fill:string){
  const id=register({...feature,point:p,box:[...p,...p],d:''});
  markerIds.push(id);
  return shape('circle',parent,{cx:p[0],cy:p[1],r:3,fill,stroke:'#fff','stroke-width':1.2,'vector-effect':'non-scaling-stroke','data-id':id});
}
for(const [lat,lon,heading] of walkLog)marker(photoDots,geo.toGame(lat,lon),{title:'Street View walk',kind:'photo',stage:'Photo viewpoint',searchable:false,
  evidence:'Panorama at '+lat+', '+lon+' · heading '+heading+'°.',residual:'The viewpoint records a photograph. Review status comes from a matching segment record.'},colour.photo);
const siteIds:number[]=[];
for(const s of evidence.sites){const dot=marker(sites,[s.x,s.z],{title:s.name,kind:'site',stage:'Photo / landscape QA site',evidence:s.note,
  residual:'Point observation. Inspect nearby geometry for its own progress.'},colour.site);
  const id=Number(dot.dataset.id);siteIds.push(id);
  if(graniteId!==undefined && norm(s.name)==='kings college circle granite'){
    features[id].related=[graniteId];features[graniteId].related=[id];
  }
}


const upgrades = new Map<number, StreetUpgrade>();
const streetProducts = new Map<string,number[]>();
const layerNodes = new Map<StreetLayer,SVGGElement>();
const categories = Object.keys(streetLayers) as StreetLayer[];
for (const key of categories) layerNodes.set(key,shape('g',upgradeLayer,{'data-layer':key}));

for(const u of streetUpgrades(world)){
  if(!u.runs.length){ notices.push('Missing geometry · '+u.title); continue; }
  const related = siteIds.filter(id=>u.sites.includes(features[id].title));
  if(related.length!==u.sites.length) notices.push('Missing review · '+u.title);
  const id=register({kind:'upgrade',title:u.title,stage:'In game · provisional',
    subtitle:streetLayers[u.layer].label+' · '+u.date,related,
    d:u.runs.map(line).join(''),box:bounds(u.runs.map(p=>bboxOf(p))),
    evidence:u.summary,residual:u.next});
  for(const sid of related){
    (features[sid].related??=[]).push(id);
  }
  for(const street of u.streets) groupId(streetProducts,street,id);
  upgrades.set(id,u);
  const layer=layerNodes.get(u.layer)!;
  const route=shape('path',layer,{d:features[id].d,fill:'none',stroke:streetLayers[u.layer].colour,
    'stroke-width':u.layer==='stop'?5:u.layer==='cycle'?2.5:3,'stroke-linejoin':'round',
    'stroke-linecap':'butt','data-id':id,'vector-effect':'non-scaling-stroke'});
  shape('title',route).textContent=u.title+' · '+streetLayers[u.layer].label+' · provisional';
}
const filters=byId('streetFilters'),lst=byId('upgradeList');
const toggles=new Map<string,HTMLButtonElement>();
let mode='all';
function filterStreets(key:string,focus:boolean){
  mode=key;
  for(const [k,toggle] of toggles) toggle.setAttribute('aria-pressed',String(key===k));
  const solo=layerNodes.has(key as StreetLayer);
  for(const [k,el] of layerNodes) el.style.display=key==='all'||k===key?'':'none';
  streetMarks.style.display=solo?'none':'';
  for(const group of [faces,sites,photoDots]) group.style.display=solo||key==='roads'?'none':'';
  if(paintToggle){paintToggle.disabled=solo;paintLayer.style.display=(!solo&&paintToggle.checked)?'':'none';}
  const ids=key==='roads'?streetIds:[...upgrades.keys()].filter(i=>key==='all'||upgrades.get(i)!.layer===key);
  const list=byId<HTMLDetailsElement>('streetList');
  byId('streetCount').textContent=key==='roads'?'Road and sidewalk records ('+ids.length+')':'Improved sections ('+ids.length+')';
  lst.replaceChildren();
  for(const id of ids){
    const u=upgrades.get(id),f=features[id];
    const button=resultButton(lst,id,u?u.title:f.title+' · '+recordScope(f.record!));
    const tag=html('small',button,u?streetLayers[u.layer].label:f.stage);
    tag.style.color=u?streetLayers[u.layer].colour:colour.checkedRoad;
  }
  if(!focus){redraw();return;}
  list.open=false;
  selected=undefined;selectionLayer.replaceChildren();
  const panel=byId('selection');panel.replaceChildren();
  html('h2',panel,solo?streetLayers[key as StreetLayer].label:key==='roads'?'Roads & sidewalks':'Inspection');
  html('p',panel,solo?'Select a line to see what was built and what still needs a field check.':key==='roads'?'Dashed lines show local details. Solid blue lines show inspected stretches.':'Select a building, street, façade or site to inspect the evidence.');
  if(key==='all')home();
  else if(ids.length){userView=true;fitBox(bounds(ids.map(id=>features[id].box)),36,4);}
}
function initStreetFilters(){
  for(const [key,caption]of [['all','All layers'],...categories.map(k=>[k,streetLayers[k].label]),['roads','Roads & walks']]){
    const toggle=html('button',filters);
    toggle.type='button';toggle.dataset.filter=key;
    if(key!=='all')toggle.style.setProperty('--layer',key==='roads'?colour.checkedRoad:streetLayers[key as StreetLayer].colour);
    toggle.textContent=caption;toggle.addEventListener('click',()=>filterStreets(mode===key?'all':key,true));
    toggles.set(key,toggle);
  }
  const key=new URLSearchParams(location.search).get('streets')||'all';
  const initial=!overviewImage&&toggles.has(key)?key:'all';
  filterStreets(initial,initial!=='all');
  lst.addEventListener('click',event=>{
    if((event.target as Element).closest('button'))byId<HTMLDetailsElement>('streetList').open=false;
  });
}

function countOf(n:number,unit:string){return n.toLocaleString()+' '+unit+(n===1?'':'s');}
const overviewImage=new URLSearchParams(location.search).has('overview');
let paintToggle:HTMLInputElement|undefined;
const keyRows: [string,string,string,string][]=[
 ['Mapped road',colour.road,'line',countOf(world.roads.length,'way')],['3D road deck',colour.deck,'',countOf(deckTiles.length,'tile')],
 ['Motor-lane paint · tagged',paintColour,'line',countOf(paintWays.size,'way')],
 ['Local street detail',colour.local,'line',countOf(streetIds.filter(id=>features[id].stage==='Local street detail').length,'range')],
 ['Checked street',colour.checkedRoad,'line',countOf(streetIds.filter(id=>features[id].stage==='Checked street stretch').length,'range')],
 ['Base footprint',colour.roof,'',world.buildings.length.toLocaleString()],
 ['Modelled façade',colour.face,'line',registeredFaces+' registered'],
 ['Uncertain façade',colour.uncertainFace,'line',countOf(uncertainWallIds.length,'interval')],
 ['Checked façade',colour.checkedFace,'line',countOf(checkedWallIds.length,'interval')],
 ['Photo / landscape QA',colour.site,'dot',countOf(siteIds.length,'site')],['Walk photograph',colour.photo,'dot',countOf(walkLog.length,'view')],
 ['Granite paving','#dfcdb7','hatch',stoneArea.toLocaleString()+' m²'],
 ['Queen’s Park walks','#ccc4b6','hatch',countOf(surfaceIds.length,'surface')],
 ['City sidewalk surface',sidewalkColour,'',Math.round(sidewalkArea).toLocaleString()+' m²'],
 ['Park or playing field',colour.park,'',''],['Footpath',colour.path,'line','']];
for(const [name,c,style,count] of keyRows){
  const row=html('div',byId('legend'));row.className='keyRow';
  const swatch=html('i',row);swatch.className='sample '+style;
  if(style==='line') {swatch.style.borderColor=c;if(name==='Local street detail'||name==='Uncertain façade')swatch.style.borderTopStyle='dashed';}
  else swatch.style.background=c;
  if(style==='hatch')swatch.style.background='repeating-linear-gradient(135deg,'+c+' 0 3px,#ab9785 3px 4px)';
  if(name==='Footpath')swatch.style.boxShadow='0 0 0 1px #aaa99b';
  if(name==='Motor-lane paint · tagged' && !overviewImage){
    const label=html('label',row);
    paintToggle=html('input',label);paintToggle.type='checkbox';paintToggle.checked=true;
    label.append(' '+name);
    paintToggle.addEventListener('change',()=>{paintLayer.style.display=paintToggle!.checked?'':'none';});
  }else html('span',row,name);
  html('span',row,count);
}
byId('totals').textContent=byBuilding.size+' buildings with registered façade geometry. Checks apply to the marked intervals.';
byId('notice').textContent=notices.join(' · ');
if(overviewImage)document.body.classList.add('overviewImage');
const engineering=new URLSearchParams(location.search).get('overview')==='engineering';
if(overviewImage){
  const ledger=html('section',document.querySelector('aside')!);ledger.id='printLedger';
  html('h2',ledger,'Recorded street ranges');
  for(const [name,ids] of [...recordsByStreet].slice(0,6)){
    const local=ids.filter(id=>features[id].record!.stage==='detailed');
    html('h3',ledger,name);
    html('p',ledger,[local.length?local.length+' detailed':'',ids.length>local.length?(ids.length-local.length)+' checked':''].filter(Boolean).join(' · '));
    for(const id of local.slice(0,2)){
      const f=features[id];
      html('small',ledger,recordScope(f.record!)+' · '+f.metres!.toFixed(1)+' m');
    }
  }
  if(recordsByStreet.size>6)html('p',ledger,(recordsByStreet.size-6)+' more streets in the interactive index.');
  html('h2',ledger,'Checked façade intervals');
  const grouped=new Map<string,Map<string,number>>();
  for(const id of checkedWallIds){
    const f=features[id],name=shortName(f.model!.name);
    const displayNames=grouped.get(name)??new Map<string,number>();
    displayNames.set(f.title,(displayNames.get(f.title)??0)+1);grouped.set(name,displayNames);
  }
  for(const [building,displayNames] of grouped){
    const count=[...displayNames.values()].reduce((a,b)=>a+b,0);
    const row=html('p',ledger,building+' · ');html('strong',row,countOf(count,'segment'));
    for(const [caption,n] of displayNames)if(n>1){row.append(document.createTextNode(' '));html('small',row,caption+' ×'+n);}
  }
  if(engineering)document.querySelector('h1')!.textContent='Engineering precinct progress';
}
const search=byId<HTMLInputElement>('search'), results=byId('results');
function resultButton(parent:HTMLElement,id:number,caption:string){
  const button=html('button',parent,caption);button.type='button';button.className='item';
  button.addEventListener('click',()=>{
    choose(features[id],true);results.replaceChildren();
    if (upgrades.has(id)||lst.contains(button)) byId('selection').scrollIntoView({block:'nearest'});
  });
  return button;
}
const index=byId('stretches');
function recordScope(r:StreetEvidence){return r.work?.trim()||(r.stage==='checked'?'Street inspection':'Local street detail');}
function boundary(p:Point){
  return 'game x '+p[0].toFixed(1)+', z '+p[1].toFixed(1);
}
function extentText(f:Feature){
  const r=f.record!,route=f.route!;
  return (r.from||boundary(route[0]))+' → '+(r.to||boundary(route[route.length-1]));
}
function qaRenderUrl(camera:StreetEvidence['camera']){
  if(!camera)return;
  const {cam,look,fov}=camera;
  const triple=(p:unknown)=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
  if(!triple(cam)||!triple(look)||!Number.isFinite(fov)||fov<=0||fov>=180||cam.every((v,i)=>v===look[i]))return;
  return 'model.html?'+new URLSearchParams({cam:cam.join(','),look:look.join(','),fov:String(fov),w:'1024',h:'683'});
}
function openLink(parent:HTMLElement,label:string,url:string){
  const a=html('a',parent,label);
  a.className='replay';a.href=url;a.target='_blank';a.rel='noopener';
}
// Named public walking starts supported by fp.html?mode=city. The parking start comes from the loaded world.
const cityStarts=[
  ...campusVisits.map(visit=>({...visit,z:visit.y})),
  {place:'',label:'King’s College Road parked car',x:world.spawn.x,z:world.spawn.y,match:/king.s college road|sandford fleming/i},
];
function streetLinks(parent:HTMLElement,f:Feature){
  const camera=f.record?.camera,url=qaRenderUrl(camera);
  if(url)openLink(parent,'Open matched QA render',url);
  const name=f.record?recordScope(f.record):[f.model?.name,f.title].filter(Boolean).join(' · ');
  let start=cityStarts.find(s=>s.match.test(name));
  if(!start && (f.record||f.kind==='site'||f.kind==='upgrade')){
    const p:Point=camera&&url?[camera.cam[0],camera.cam[2]]:f.point??midpoint(f.box);
    let nearest=180;
    for(const s of cityStarts){
      const distance=Math.hypot(s.x-p[0],s.z-p[1]);
      if(distance<nearest){nearest=distance;start=s;}
    }
  }
  if(start)openLink(parent,'Open city start · '+start.label,'fp.html?mode=city'+(start.place?'&place='+start.place:''));
}
function recordCard(parent:HTMLElement,id:number,open=false){
  const f=features[id],r=f.record!,detail=html('details',parent);detail.className='recordCard';detail.open=open;
  const summary=html('summary',detail,recordScope(r));
  html('small',summary,' · '+(r.stage==='checked'?'Checked':'Local detail')+(r.date?' · '+r.date:''));
  html('p',detail,extentText(f));
  html('small',detail,f.metres!.toFixed(1)+' m along the centreline'+(r.date?'':' · Date unrecorded'));
  html('p',detail,r.note);streetLinks(detail,f);resultButton(detail,id,'Inspect this range');
}
function indexGroup(title:string,ids:number[]){
  if(!ids.length)return;
  const detail=html('details',index);html('summary',detail,title+' ('+ids.length+')');
  for(const id of ids){const f=features[id],button=resultButton(detail,id,(f.model?shortName(f.model.name)+' · ':'')+f.title);
    if(f.kind==='face')html('small',button,' · '+f.d.slice(1).split(' ').map(v=>Number(v).toFixed(1)).join(', '));
    if(f.kind==='stretch')html('small',button,' · '+f.stage+' · '+f.evidence.split('.')[0]);}
}
for(const [name,ids] of [...recordsByStreet].sort(([a],[b])=>a.localeCompare(b))){
  const detail=html('details',index);detail.className='streetGroup';
  html('summary',detail,name+' · '+countOf(ids.length,'record'));
  for(const id of ids)recordCard(detail,id);
}
indexGroup('Uncertain façades',uncertainWallIds);indexGroup('Checked façades',checkedWallIds);indexGroup('QA sites',siteIds);
indexGroup('Pedestrian surfaces',[graniteId,...surfaceIds,sidewalkNetwork].filter((id):id is number=>id!==undefined));
indexGroup('Motor-lane paint by street',[...paintStreetIds].sort(([a],[b])=>a.localeCompare(b)).map(([,id])=>id));
if(!overviewImage){
  byId('evidenceIndex').querySelector('h2')!.textContent='Evidence by street and façade';
  byId('selection').after(byId('evidenceIndex'));
}
function shortName(n:string){return n==='University of Toronto Schools'?'University of Toronto Schools (UTS)':n.replace(/ for (Information Technology|Engineering Innovation and Entrepreneurship)$/, '');}
function norm(n:string){return n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').toLowerCase();}
function searchNow(){
  results.replaceChildren();
  const q=norm(search.value.trim()).replace(/\bst\./g,'st');if(!q)return;
  const hits=features.flatMap((f,id)=>{
    if(f.searchable===false)return [];
    const name=norm(shortName(f.title)).replace(/\bst\./g,'st'), context=norm(f.subtitle||'').replace(/\bst\./g,'st'),stage=norm(f.stage);
    const scope=f.record?norm([f.record.work,f.record.from,f.record.to,f.record.date].filter(Boolean).join(' ')):'';
    const alias=f.model?.name==='McLennan Physical Laboratories'?'physics labs physics building mclennan labs burton tower':'';
    const product=upgrades.get(id);
    const terms=[name,context,stage,scope,alias,product?norm([...product.streets,product.summary,product.sites.join(' '),'improved streetscapes', product.layer==='stop'?'streetcar stops concrete platforms':product.layer==='rail'?'streetcar tracks wires':'cycling bicycle lanes'].join(' ')):'',norm(f.place?.model||'')].join(' ');
    if(!q.replace(/_/g,' ').split(/\s+/).every(term=>terms.includes(term)))return [];
    const work=norm(f.record?.work??'');
    const rank=name===q||work===q||(f.place&&context===q)?0:name.startsWith(q)||work.startsWith(q)?1:name.includes(q)||work.includes(q)?2:3;
    return [{id,rank:rank*10+(f.kind==='street'?-1:f.kind==='stretch'||f.kind==='building'||f.kind==='site'?0:1)}];
  }).sort((a,b)=>a.rank-b.rank);
  if(!hits.length){html('p',results,'No matching places or stretches.');return;}
  for(const {id} of hits.slice(0,16)){
    const f=features[id],button=resultButton(results,id,shortName(f.title));html('small',button,(f.record?recordScope(f.record)+' · ':'')+(f.subtitle?shortName(f.subtitle)+' · ':'')+f.stage+
      (f.kind==='face'?' · x '+f.box[0].toFixed(1)+', z '+f.box[1].toFixed(1):''));
  }
  if(hits.length>16)html('small',results,'Showing 16 of '+hits.length+' matches.');
}
search.addEventListener('input',searchNow);
byId('searchForm').addEventListener('submit',e=>{e.preventDefault();if(!results.childElementCount)searchNow();results.querySelector('button')?.click();});
search.addEventListener('keydown',e=>{if(e.key==='Escape'){search.value='';results.replaceChildren();}if(e.key==='ArrowDown')results.querySelector('button')?.focus();});

let cx=0,cz=0,zoom=1,minZoom=0.1,frame=0,userView=false;
const campus=engineering?bounds(faceIds.filter(id=>/^(Bahen|Galbraith|Sandford|Myhal|Medical Sciences|McLennan)/.test(features[id].model!.name)).map(id=>features[id].box)):
  bounds([...campusBoxes,...faceIds.map(id=>features[id].box),...siteIds.map(id=>features[id].box)]);
function fitBox(b:BBox,pad:number,limit=18){
  const w=svg.clientWidth,h=svg.clientHeight;if(!w||!h)return;
  [cx,cz]=midpoint(b);
  zoom=Math.max(minZoom,Math.min(limit,(w-2*pad)/Math.max(1,b[2]-b[0]),(h-2*pad)/Math.max(1,b[3]-b[1])));
  redraw();
}
function home(){
  userView=false;minZoom=Math.min(svg.clientWidth/world.w,svg.clientHeight/world.h)*.65;fitBox(campus,32);
  const clampCentre=(c:number,span:number,limit:number)=>span>=limit?limit/2:Math.max(span/2,Math.min(limit-span/2,c));
  cx=clampCentre(cx,svg.clientWidth/zoom,world.w);cz=clampCentre(cz,svg.clientHeight/zoom,world.h);
}
function scaleAt(factor:number,x=svg.clientWidth/2,y=svg.clientHeight/2){
  userView=true;const old=zoom;zoom=Math.min(24,Math.max(minZoom,zoom*factor));
  cx+=(x-svg.clientWidth/2)*(1/old-1/zoom);cz+=(y-svg.clientHeight/2)*(1/old-1/zoom);redraw();
}
function screenPoint(clientX:number,clientY:number):Point{
  const r=svg.getBoundingClientRect();return [cx+(clientX-r.left-r.width/2)/zoom,cz+(clientY-r.top-r.height/2)/zoom];
}
function inBox(p:Point,b:BBox,pad=0){return p[0]>=b[0]-pad&&p[0]<=b[2]+pad&&p[1]>=b[1]-pad&&p[1]<=b[3]+pad;}
const modelLabels=[...namedBuildings.values()].map(ids=>ids.find(id=>features[id].related?.length)).filter((id):id is number=>id!==undefined);
const namedStreetLabels=[...namedRoads].map(([name,ids])=>{
  const candidates=ids.flatMap(id=>{const r=features[id].road!,parts=[];
    for(let i=2;i<r.p.length;i+=2){const dx=r.p[i]-r.p[i-2],dz=r.p[i+1]-r.p[i-1];
      parts.push({p:[(r.p[i]+r.p[i-2])/2,(r.p[i+1]+r.p[i-1])/2] as Point,angle:Math.atan2(dz,dx)*180/Math.PI,length:Math.hypot(dx,dz)});}
    return parts;
  }).sort((a,b)=>b.length-a.length);
  return {name,candidates};
});
let selected:Feature|undefined;
function redraw(){
  cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
    const w=svg.clientWidth,h=svg.clientHeight;if(!w||!h)return;
    const view:BBox=[cx-w/(2*zoom),cz-h/(2*zoom),cx+w/(2*zoom),cz+h/(2*zoom)];
    svg.setAttribute('viewBox',[view[0],view[1],w/zoom,h/zoom].join(' '));
    paintLayer.style.setProperty('--motor-width',(1.1/zoom)+'px');
    for(const pin of streetPins)pin.node.setAttribute('r',String((pin.length*zoom<22?4.4:0)/zoom));
    for(const id of markerIds){
      const f=features[id],el=(f.kind==='site'?sites:photoDots).querySelector('[data-id="'+id+'"]');
      el?.setAttribute('r',String((f.kind==='site'?5.3:2.8)/zoom));
    }
    labels.replaceChildren();const occupied:BBox[]=[];
    function label(name:string,p:Point,kind:string,size:number,angle=0){
      if(!inBox(p,view))return;
      const x=(p[0]-view[0])*zoom,y=(p[1]-view[1])*zoom,wide=Math.min(340,name.length*size*.51)+6;
      const t=angle*Math.PI/180,hw=(Math.abs(Math.cos(t))*wide+Math.abs(Math.sin(t))*size)/2,hh=(Math.abs(Math.sin(t))*wide+Math.abs(Math.cos(t))*size)/2;
      const box:BBox=[x-hw,y-hh-2,x+hw,y+hh+2];
      if(box[0]<1||box[2]>w-1||box[1]<1||box[3]>h-20||occupied.some(b=>b[0]<box[2]&&b[2]>box[0]&&b[1]<box[3]&&b[3]>box[1]))return;
      occupied.push(box);
      const el=shape('text',labels,{x:p[0],y:p[1],class:'mapLabel '+kind,'font-size':size/zoom,'text-anchor':'middle',
        'dominant-baseline':'central','stroke-width':3/zoom,transform:'rotate('+angle+' '+p[0]+' '+p[1]+')'});
      el.style.strokeWidth=String(3/zoom);el.textContent=name;return true;
    }
    if(mode==='all')for(const id of siteIds){const f=features[id];label(f.title,[f.point![0],f.point![1]-12/zoom],'feature',11);}
    if(mode!=='all'&&mode!=='roads'){
      for (const [id,entry] of upgrades) {
        if(entry.layer!==mode)continue;
        const [x,z]=midpoint(features[id].box);
        const text=features[id].title.replace(/^Spadina · /,'').replace(/ · (stop paving|bike lanes)$/,'');
        const offset=entry.layer==='cycle'?25:15;
        label(text,[x,z-offset/zoom],'feature',12);
      }
    }
    if(mode==='all'||zoom>1.25)for(const id of modelLabels){
      const f=features[id],p=midpoint(f.box);
      for(const offset of [0,-15,15,-30,30]){
        if(label(shortName(f.title),[p[0],p[1]+offset/zoom],'feature',zoom<1?10:12)){
          if(offset)labels.prepend(shape('path',labels,{d:line([...p,p[0],p[1]+offset/zoom]),stroke:'#57665e','stroke-width':1/zoom}));
          break;
        }
      }
    }
    if(mode==='all'&&zoom>3)for(const id of faceIds){const f=features[id],p=midpoint(f.box);label(f.title,[p[0],p[1]-8/zoom],'feature',11);}
    for(const street of namedStreetLabels){
      const major=/^(College Street|St\. George Street|Bloor Street West|King's College Road|Spadina Avenue|Harbord Street|Queen's Park)/.test(street.name);
      for(const run of street.candidates){
        if(!inBox(run.p,view)||run.length*zoom<(major?22:Math.max(60,street.name.length*5)))continue;
        let angle=run.angle;if(angle>90)angle-=180;if(angle< -90)angle+=180;
        if(label(street.name,run.p,'street',11,angle))break;
      }
    }
    if(zoom>(mode==='all' ? .8 : 2.7))for(const id of buildingLabels){
      const f=features[id];
      if(!f.model && (!f.place || f.place.name))label(f.title,midpoint(f.box),'',11);
    }
    // Street numbers are a last-priority layer. Preserve model, street and landmark labels.
    if(mode==='all'&&zoom>2.4)for(const id of buildingLabels){
      const f=features[id];
      if(f.place && !f.place.name && !f.model)label(f.place.address.split(' ')[0],midpoint(f.box),'',10);
    }
    const units=[1,2,5,10,20,50,100,200,500,1000].filter(n=>n*zoom<=100);
    const meters=units.at(-1)??1;byId('scale').textContent=meters+' m';byId('scale').style.width=meters*zoom+'px';
    if(selected?.point)selectionLayer.querySelector('circle')?.setAttribute('r',String(9/zoom));
  });
}
function choose(f:Feature,focus=false){
  const current=f.kind==='upgrade'?upgrades.get(features.indexOf(f)):undefined;
  if(current&&mode!=='all'&&mode!==current.layer)filterStreets(current.layer,false);
  else if(!current&&mode!=='all'&&!(mode==='roads'&&['street','stretch','road','overlap','motor','motorStreet'].includes(f.kind)))filterStreets('all',false);
  selected=f;selectionLayer.replaceChildren();
  if(f.paintStreet)selectionLayer.setAttribute('clip-path','url(#motor-deck-clip)');
  else selectionLayer.removeAttribute('clip-path');
  if(f.paintStreet && paintToggle){paintToggle.checked=true;paintLayer.style.display='';}
  if(f.surfaceRef){
    const refs=f.surfaceRef==='city-sidewalks'?sidewalkIds.map(id=>features[id].surfaceRef!):[f.surfaceRef];
    for(const ref of refs)shape('use',selectionLayer,{href:'#'+ref,color:'#885d2d'});
  }else if(current){
    for (const [stroke,width] of [['#fff',8],[streetLayers[current.layer].colour,5]] as const) {
      shape('path',selectionLayer,{d:f.d,fill:'none',stroke,'stroke-width':width,'stroke-linejoin':'round',
        'vector-effect':'non-scaling-stroke'});
    }
  }
  else if(f.point)shape('circle',selectionLayer,{cx:f.point[0],cy:f.point[1],r:9/zoom,fill:'none',stroke:'#21222a','stroke-width':2,'vector-effect':'non-scaling-stroke'});
  else for(const [stroke,width] of [['#fff',6],['#302434',2]] as const)shape('path',selectionLayer,
    {d:f.d,fill:'none',stroke,'stroke-width':width,'stroke-dasharray':width===2?'5 3':'','vector-effect':'non-scaling-stroke'});
  if(focus){userView=true;const pad=Math.min(75,svg.clientWidth*.15,svg.clientHeight*.15);fitBox(f.box,pad,f.kind==='face'||f.kind==='stretch'?8:4);}
  const panel=byId('selection');panel.replaceChildren();
  html('span',panel,f.stage).className='stage';html('h2',panel,f.title);if(f.subtitle)html('p',panel,f.subtitle);
  if(f.record){
    html('h3',panel,recordScope(f.record));html('p',panel,extentText(f));
    html('small',panel,f.metres!.toFixed(1)+' m · '+(f.record.date||'Date unrecorded'));
  }
  const dl=html('dl',panel);html('dt',dl,'Evidence');html('dd',dl,f.evidence);
  const residual=f.evidence.split(/(?<=[.!?])\s+/).filter(s=>/\b(still|residual|uncertain|estimate[sd]?|needs? refinement)\b/i.test(s));
  html('dt',dl,'Residual / scope');html('dd',dl,residual.length?residual.join(' '):f.residual);
  if(f.place){
    if(f.place.source?.startsWith('https://'))openLink(panel,'Building name source ↗',f.place.source);
    openLink(panel,'OpenStreetMap footprint ↗','https://www.openstreetmap.org/way/'+f.place.way);
  }
  if(f.ways?.length){
    const d=html('details',panel);html('summary',d,'Source OSM ways ('+f.ways.length+')');
    html('p',d,f.ways.join(', '));
  }
  if(f.paint){
    const options=f.paint.options,dl=html('dl',panel);
    html('dt',dl,'Paint');html('dd',dl,options.colour+' · '+options.pattern+(options.width?' · '+options.width+' m wide':''));
    html('dt',dl,'Lane allocation');html('dd',dl,options.forward+' forward / '+options.backward+' backward · '+options.deckWidth+' m deck');
    html('dt',dl,'OSM tags');html('dd',dl,Object.entries(options.tags).map(([k,v])=>k+'='+v).join(' · '));
  }
  if(f.view!==undefined && f.model?.views?.[f.view]){
    openLink(panel,'Open matched view · '+f.model.views[f.view].label,'model.html?'+new URLSearchParams({b:f.model.name,v:String(f.view)}));
  }
  streetLinks(panel,f);
  if (current) {
    const checks=html('details',panel);
    html('summary',checks,'Field checks ('+f.related!.length+')');
    for (const id of f.related!)resultButton(checks,id,features[id].title);
  }else if(f.kind==='motorStreet'){
    const d=html('details',panel);html('summary',d,'Source markings ('+f.related!.length+')');
    for(const id of f.related!){const p=features[id].paint!;resultButton(d,id,markingName[p.kind]+' · way '+p.wayId);}
  }else if(f.covering?.length){
    for(const id of f.covering)recordCard(panel,id,true);
  }else if(f.kind==='street' && f.related?.length){
    for(const id of f.related)recordCard(panel,id);
  }else if(f.related?.length){const d=html('details',panel);html('summary',d,'Related features ('+f.related.length+')');
    for(const id of f.related){const part=features[id],button=resultButton(d,id,part.title+' · '+part.stage);
      if(part.kind==='face')html('small',button,' · '+part.d.slice(1).split(' ').map(v=>Number(v).toFixed(1)).join(', '));}}
  const street=f.paintStreet??f.record?.name??f.road?.n??(f.kind==='street'||f.kind==='overlap'?f.title:undefined);
  if (street && streetProducts.has(street)) {
    const list=html('details',panel);const ids=streetProducts.get(street)!;
    html('summary',list,'Improved streetscapes ('+ids.length+')');
    for(const id of ids)resultButton(list,id,features[id].title+' · '+streetLayers[upgrades.get(id)!.layer].label);
  }
  if(street && (f.paintStreet||f.road)){
    const ids=(recordsByStreet.get(street)??[]).filter(id=>qaRenderUrl(features[id].record?.camera));
    if(ids.length){
      const reviews=html('details',panel);
      html('summary',reviews,'Matched QA views on '+street+' ('+ids.length+')');
      for(const id of ids)recordCard(reviews,id);
    }
  }
  const painted=street?paintStreetIds.get(street):undefined;
  if(painted!==undefined && f.kind!=='motorStreet')resultButton(panel,painted,'Inspect mapped motor-lane paint on '+street);
  if(!overviewImage)panel.parentElement!.scrollTop=0;
}
function inspect(target:Element|null,p:Point){
  const hit=target?.closest<SVGElement>('[data-id]'),f=hit?features[Number(hit.dataset.id)]:undefined;
  if(f?.kind==='stretch'){
    // Project the pointer onto the picked line before testing coverage. Pixel hit padding must
    // neither drop a coincident range nor extend a check past its recorded end.
    const route=f.route!,hits=route.slice(1).map((b,i)=>projection(p,route[i],b));
    const at=hits.reduce((a,b)=>a.distance<b.distance?a:b).point;
    const covering=(recordsByStreet.get(f.title)??[]).filter(id=>features[id].route!.some((b,i,r)=>i>0&&projection(at,r[i-1],b).distance<0.02));
    if(covering.length>1){
      choose({title:f.title,stage:countOf(covering.length,'record')+' at this point',point:at,box:[...at,...at],d:'',kind:'overlap',covering,
        evidence:'Each record below covers the selected centreline point.',residual:'Each scope has its own limits and review stage.'});
    }else choose(f);
    return;
  }
  if(f && f.kind!=='road'){choose(f);return;}
  const deck=deckTiles.some(t=>inBox(p,t.box)&&t.path.isPointInFill(new DOMPoint(...p)));
  if(f?.road){
    const coords=f.road.p;let distance=Infinity,seg:number[]=[];
    for(let i=2;i<coords.length;i+=2){const a:Point=[coords[i-2],coords[i-1]],b:Point=[coords[i],coords[i+1]],d=projection(p,a,b).distance;
      if(d<distance){distance=d;seg=[...a,...b];}}
    choose({...f,...outline(seg),stage:deck?'3D road deck':'Mapped road',evidence:deck?'Mapped centreline and baked 3D asphalt at the selected point.':f.evidence});return;
  }
  if(deck){choose({point:p,box:[...p,...p],d:'',title:'Road surface',stage:'3D road deck',kind:'deck',evidence:'Selected point lies inside the baked road triangles.',residual:'Local detailing and checks require a street range record.'});return;}
  const green=world.greens.find(g=>pointInRing(g.r[0],...p)&&!g.r.slice(1).some(r=>pointInRing(r,...p)));
  if(green){choose({d:polygon(green.r),box:bboxOf(green.r[0]),title:green.k==='pitch'?'Playing field':'Park / green space',kind:'park',stage:'Mapped landscape',evidence:'Baked OpenStreetMap polygon.',residual:'See QA site markers for local observations.'});return;}
  selected=undefined;selectionLayer.replaceChildren();byId('selection').replaceChildren();html('h2',byId('selection'),'Inspection');html('p',byId('selection'),'Select a building, façade, street or QA site.');
}
let drag:{x:number;y:number;cx:number;cz:number;id:number;moved:boolean}|undefined;
svg.addEventListener('pointerdown',e=>{if(e.button!==0||drag)return;svg.focus({preventScroll:true});
  drag={x:e.clientX,y:e.clientY,cx,cz,id:e.pointerId,moved:false};svg.setPointerCapture(e.pointerId);});
svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>3)drag.moved=true;
  if(drag.moved){userView=true;cx=drag.cx-dx/zoom;cz=drag.cz-dy/zoom;svg.classList.add('drag');redraw();}});
svg.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const click=!drag.moved;drag=undefined;
  svg.releasePointerCapture(e.pointerId);svg.classList.remove('drag');
  if(click)inspect(document.elementFromPoint(e.clientX,e.clientY),screenPoint(e.clientX,e.clientY));});
svg.addEventListener('pointercancel',()=>{drag=undefined;svg.classList.remove('drag');});
svg.addEventListener('wheel',e=>{e.preventDefault();const rect=svg.getBoundingClientRect();
  scaleAt(Math.exp(-Math.max(-400,Math.min(400,e.deltaY*(e.deltaMode===1?16:1)))*.002),e.clientX-rect.left,e.clientY-rect.top);},{passive:false});
byId('zoomIn').onclick=()=>scaleAt(1.6);byId('zoomOut').onclick=()=>scaleAt(1/1.6);byId('fit').onclick=home;
svg.addEventListener('keydown',e=>{
  const moves:Record<string,Point>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(moves[e.key]){e.preventDefault();userView=true;cx+=moves[e.key][0]*80/zoom;cz+=moves[e.key][1]*80/zoom;redraw();}
  if(e.key==='+'||e.key==='=')scaleAt(1.6);if(e.key==='-')scaleAt(1/1.6);if(e.key==='Home'){e.preventDefault();home();}
});
new ResizeObserver(()=>{if(userView)redraw();else home();}).observe(svg);
svg.setAttribute('aria-description',deckTriangles.toLocaleString()+' road deck triangles. Search also provides keyboard access to named features.');
home();
initStreetFilters();
const initialQuery = new URLSearchParams(location.search).get('q');
if (initialQuery && !overviewImage) {
  search.value = initialQuery;
  searchNow();
  results.querySelector('button')?.click();
}

