/** City walking starts in game metres. Each coordinates the game with its progress-map link. */
export interface CampusVisit {
  place: string;
  label: string;
  x: number;
  y: number;
  heading: number;
  pitch: number;
  match: RegExp;
  car?: [number, number, number];
}
export const campusVisits: CampusVisit[] = [
  {place:'campus-traffic',label:'St. George and Harbord traffic',x:688.7,y:811.1,heading:.50,pitch:-.055,match:/st\. george and harbord traffic/i},
  {place:'college-spadina',label:'College and Spadina streetcars',x:402.9,y:1421,heading:2.73,pitch:-.02,match:/college and spadina streetcars/i},
  {place:'trinity-quad',label:'Trinity Quad driving approach',x:999.2,y:813.3,heading:-Math.PI/2,pitch:0,
    car:[1001,813.3,-Math.PI/2],match:/trinity quad|henderson tower courtyard gateway/i},
  {place:'landmark-garage',label:'Landmark garage ramp',x:1006.8,y:1072.45,heading:3.10,pitch:-.13,
    car:[1006.8,1074.25,Math.PI],match:/landmark garage ramp/i},
  {place:'physics-garage',label:'McLennan Physics Lot B ramp',x:633.80,y:1230.9,heading:-1.66,pitch:-.12,
    car:[632,1230.9,-Math.PI/2],match:/physics lot b ramp/i},
  {place:'hart-house-passage',label:'Hart House garage approach',x:989,y:1072.55,heading:.017,pitch:-.03,
    car:[989,1074.35,.017],match:/wellesley underpass|hart house garage/i},
  {place:'bahen',label:'Bahen frontage',x:710.24,y:1325.96,heading:Math.atan2(-14,-24),pitch:.22,match:/\bbahen\b/i},
  {place:'galbraith',label:'Galbraith frontage',x:697,y:1326,heading:Math.atan2(-12,31),pitch:.20,match:/\bgalbraith\b/i},
  // Baked pedestrian path 191, 2.4 m east of the registered Manek courtyard camera.
  {place:'mclennan-courtyard',label:'McLennan courtyard walk',x:641.042,y:1167.19,
    heading:Math.atan2(-36.35,-18.792),pitch:.047,match:/mclennan.*courtyard|courtyard laboratory wing/i},
  {place:'queens-park',label:'Legislature south approach',x:1177.82,y:1240,heading:-Math.PI/2,pitch:.29,match:/ontario legislative building|legislative building forecourt/i},
  {place:'queens-park-north',label:'Queen’s Park north promenade',x:1176.41,y:824.13,heading:Math.atan2(86,-2),pitch:-.025,match:/queen.s park north promenade/i},
  // Orthogonal projections onto baked pedestrian paths 2292, 2290, 2291, 2294, 747 and 769.
  {place:'gerstein-tower',label:'Gerstein historic tower',x:947.20,y:1150.90,heading:-.013,pitch:.29,match:/gerstein.*historic library/i},
  {place:'gerstein',label:'Gerstein glass entrance',x:951.16,y:1115.05,heading:.167,pitch:.16,match:/gerstein/i},
  {place:'knox',label:'Knox College Circle entrance',x:813.29,y:1136.17,heading:3.115,pitch:.15,match:/knox college/i},
  {place:'simcoe',label:'Simcoe Hall Circle frontage',x:808.90,y:1181.88,heading:2.078,pitch:.17,match:/simcoe hall/i},
  {place:'robarts-common',label:'Robarts Common south entrance',x:564.24,y:829.73,heading:-1.313,pitch:.23,match:/robarts common/i},
  {place:'robarts-harbord',label:'Original Robarts, Harbord entrance stair',x:636.5,y:823.8,heading:-1.54,pitch:.17,match:/harbord entrance below fisher/i},
  {place:'robarts',label:'Robarts from Huron sidewalk',x:548.25,y:872.90,heading:-.962,pitch:.27,match:/robarts library/i},
];

