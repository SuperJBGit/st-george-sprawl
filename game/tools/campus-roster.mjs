export const builders = ['Tesla', 'Hypatia', 'Beauvoir', 'Curie'];
export const researcher = 'Bernoulli';
export const retiringResearcher = 'Copernicus';
export const repairFloor = 5;
export const isRepair = packet => packet.split('/').at(-1).startsWith('revision-');
export function openRepairs(rows, builds, reviewed) {
  const claims = new Map(builds.map(b => [b.packet,b.checkpoint]));
  return rows.filter(r => r[3] === 'Packet ready' && isRepair(r[6]) && !reviewed.has(claims.get(r[6])));
}
