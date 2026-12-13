export const builders = ['Tesla', 'Hypatia', 'Curie', 'Volta'];
export const infrastructure = 'Beauvoir';
export const researcher = 'Bernoulli';
export const retiringResearcher = 'Copernicus';
export const repairFloor = 5;
// Specific requests expire once their unique packet has been claimed.
const priorityRepairs = [
  'map-pipeline/reference/photos/knox-college/gap-pass-20261204.md',
  'map-pipeline/reference/photos/university-college/revision-street-gap-20261212-exterior.md',
];
export const repairPriority = packet => {
  const i = priorityRepairs.indexOf(packet);
  return i < 0 ? 0 : priorityRepairs.length - i;
};
export const isRepair = packet => repairPriority(packet) > 0 || packet.split('/').at(-1).startsWith('revision-');
export function openRepairs(rows, builds, reviewed) {
  const claims = new Map(builds.map(b => [b.packet,b.checkpoint]));
  return rows.filter(r => r[3] === 'Packet ready' && isRepair(r[6]) && !reviewed.has(claims.get(r[6])));
}

// One entry per requested photo packet. A completed packet cannot promote later revisions.
export const featuredPackets = [
  'university-of-toronto-schools/gap-pass-20261204.md',
  'intact-centre/whole-exterior-research.md',
  'campusone/whole-exterior-research.md',
  'daniels-building/sources.md',
  'hart-house/remaining-sides.md',
  'wetmore-hall/whole-exterior-research.md',
  'wilson-hall/sources.md',
  'new-residence-new-college/whole-exterior-research.md',
  'trinity-college/whole-exterior-research.md',
  'lawson-centre-for-sustainability/whole-exterior-research.md',
].map(path => 'map-pipeline/reference/photos/' + path);

export function rankBuildPackets(rows, first, repairDue, northOfBloor = new Set()) {
  const featureRank = row => {
    const index = featuredPackets.indexOf(row[6]);
    return index < 0 ? featuredPackets.length : index;
  };
  const streetPriority = r => Number(r[6].includes('/revision-street-gap-') || r[2].includes('Street gap review 2026-12-12'));
  const repairRank = row => Number(repairDue && isRepair(row[6]));
  const focusRank = row => Number(row[2].startsWith('Owner priority.'));
  return [...rows].sort((a,b) =>
    repairPriority(b[6]) - repairPriority(a[6]) ||
    streetPriority(b) - streetPriority(a) ||
    repairRank(b) - repairRank(a) ||
    Number(northOfBloor.has(a[1])) - Number(northOfBloor.has(b[1])) ||
    Number(b[6]===featuredPackets[0]) - Number(a[6]===featuredPackets[0]) ||
    Number(b[2].startsWith('Owner request ')) - Number(a[2].startsWith('Owner request ')) ||
    featureRank(a) - featureRank(b) ||
    Number(first(b)) - Number(first(a)) ||
    focusRank(b) - focusRank(a) ||
    a[5].localeCompare(b[5]));
}
