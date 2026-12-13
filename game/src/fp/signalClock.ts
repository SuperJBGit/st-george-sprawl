// 23 seconds go, 3 amber and 3 clearance per axis. Simulation seconds.
export function phase(time:number,eastWest:boolean){
  const elapsed=(time+(eastWest?0:29))%58;
  return elapsed<23?2:elapsed<26?1:0;
}
