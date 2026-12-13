import { SegmentGrid } from '../world/SegmentGrid';

// Edward Johnson west bridge, path 67. Match the detailed model's deck frame.
// Its west toe meets the Walk. The top terminates at the existing wall.
const x0 = 1053.162, z0 = 648.289;
const dx = 1031.318-x0, dz = 647.503-z0;
const length = Math.hypot(dx, dz), ux = dx/length, uz = dz/length;
const rail = 1.797;

export function musicBridgeHeight(x:number, z:number):number | undefined {
  if (x < 1031 || x > 1053.5 || z < 645 || z > 651) return;
  const along = (x-x0)*ux + (z-z0)*uz;
  const across = (x-x0)*uz - (z-z0)*ux;
  if (along < -1e-6 || along > length+1e-6 || Math.abs(across) > rail) return;
  return 1.153 - .051*along;
}

export function addMusicBridgeRails(walls:SegmentGrid) {
  const x=(u:number,v:number)=>x0+ux*u+uz*v;
  const z=(u:number,v:number)=>z0+uz*u-ux*v;
  for (const v of [-rail,rail]) walls.add(x(0,v),z(0,v),x(length,v),z(length,v));
  // Vehicles stay on the level path. Leave the ramp open to people and bikes.
  const cars=new SegmentGrid(8);
  cars.add(x(length,-rail),z(length,-rail),x(length,rail),z(length,rail));
  cars.finalize();
  return cars;
}
