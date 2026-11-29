// Local surface coordinates follow the skew crossing of OSM 4000038 and 8101705.
// U increases east across the crescent. S increases south across Wellesley.
export const bridge = {
  cx: 1075.8, cz: 1039.46, skew: .1625, west: -9.15, curb: -6.65, east: 5.35,
  halfOpening: 7.75, halfLength: 18.8, runOut: 80.8, rise: 4.65,
};
const axis = [[945.69,1074.83],[949.06,1074.8],[1019.28,1075.96],[1056.84,1075.64],
  [1087.72,1075.59],[1103.79,1076.27],[1109.99,1077.68],[1116.77,1079.14],[1156.35,1088.35]];
function axisX(z: number) {
  for (let i=1;i<axis.length;i++) if (z<=axis[i][0]) {
    const [az,ax]=axis[i-1], [bz,bx]=axis[i];
    return ax+(bx-ax)*(z-az)/(bz-az);
  }
  return axis.at(-1)![1];
}
export function bridgeXZ(u: number, s: number): [number,number] {
  let x = bridge.cx + u;
  for (let i=0;i<4;i++) x = axisX(bridge.cz + s + bridge.skew*(x-bridge.cx)) + u;
  return [x, bridge.cz+s+bridge.skew*(x-bridge.cx)];
}
export function bridgeUV(x: number,z: number): [number,number] {
  return [x-axisX(z),z-bridge.cz-bridge.skew*(x-bridge.cx)];
}
const unit=(n:number)=>Math.max(0,Math.min(1,n));
export function grade(s: number) {
  return unit((bridge.runOut-Math.abs(s))/(bridge.runOut-bridge.halfLength));
}
export function deckY(s:number) { return .09 + bridge.rise*grade(s); }
export function bankY(u:number,s:number) {
  const side=u<bridge.west?(bridge.west-u)/12:(u-bridge.east)/10;
  const wing=unit((Math.abs(s)-bridge.halfOpening)/(bridge.halfLength-bridge.halfOpening));
  return deckY(s)*(1-unit(side))*wing;
}
export function lowerY(u: number,s: number) {
  const taper=unit(Math.min((u+19)/7,(14-u)/6));
  return .09+taper*(Math.abs(s)>4.15?.24:.115);
}
export function soffit(s: number) {
  const t=s/bridge.halfOpening;
  return 4.22-.62*t*t;
}

/** Crossing surfaces accept the previous physics height to keep movement on
 * the same level while the plan coordinates coincide. */
export function bridgeHeight(x:number,z:number,near:number,base:number) {
  if (x<1048 || x>1100 || z<955 || z>1124) return base;
  const [u,s]=bridgeUV(x,z);
  if (Math.abs(s)>bridge.runOut || u<bridge.west-12 || u>bridge.east+10) return base;
  if (Math.abs(s)<bridge.halfOpening && (u<bridge.west || u>bridge.east || near<2.25)) {
    return u>=-19 && u<=14 ? Math.max(base,lowerY(u,s)) : base;
  }
  if (u<bridge.west || u>bridge.east) return Math.max(base,bankY(u,s));
  return Math.max(base,deckY(s)+(u<=bridge.curb?.13*grade(s):0));
}

