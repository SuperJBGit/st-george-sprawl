// Research identifiers for street-facing footprints without baked world names.
// Index plus bounds guard against accidentally assigning a different site after a rebake.
// Verify provisional addresses and ownership against the College corridor notes.
export const collegeSites = [
  [1955, "Design Haus", [551.0, 1455.2, 580.5, 1499.1], "231–237 College at Huron. Register the missing tower and brick podium from the design brief." ],
  [36, "CAMH College Site", [452.7, 1343.3, 526.4, 1416.6], "250 College, Clarke Institute. Separate from the 175 College clinic. Resolve the entrance and tower." ],
  [1177, "Theory Condominiums", [741.3, 1456.8, 779.0, 1490.0], "203 College at Beverley. Include podium, setback tower and side returns." ],
  [1183, "R. Gilmour House", [437.8, 1399.3, 448.0, 1415.3], "252 College. Compare historical images against the current porch and façade." ],
  [184, "Oddfellows Building", [580.6, 1456.2, 602.3, 1504.3], "229 College. Check the rear connection separately from Gage. Verify whether footprint 1552 is a rear structure or belongs to another site." ],
  [749, "College and Spadina southeast bank", [405.9, 1452.8, 421.9, 1488.0], "Former bank at the southeast corner. Separate the attached shops to its east." ],
  [2015, "College southeast bank row west shop", [421.7, 1452.8, 430.2, 1485.5], "First small unit east of the bank. Check its limits against 749 and 1528." ],
  [1528, "College southeast bank row east shop", [430.0, 1452.8, 445.0, 1476.7], "Attached shop immediately west of CampusOne. Keep CampusOne separate." ],
  [748, "College east neighbour of CampusOne", [486.0, 1455.8, 499.1, 1497.3], "Between CampusOne and Lillian H. Smith. Confirm address and separation." ],
  [185, "219 College Street", [650.2, 1459.0, 660.8, 1511.4], "Ross end of the College row. Verify the street number and both returns." ],
  [186, "215 College Street", [674.9, 1459.9, 693.7, 1516.9], "Separate from the Ross and Beverley corner buildings." ],
  [187, "211 College Street", [709.6, 1459.9, 720.1, 1512.3], "Beverley end of the row. Include the side return." ],
  [817, "199 College Street", [784.9, 1459.3, 796.9, 1478.1], "Confirm door numbers and the join with Theory." ],
  [819, "195 College Street", [797.7, 1459.2, 809.7, 1478.0], "Confirm door numbers and separate the adjacent Henry corner." ],
  [818, "College and Henry southwest corner", [810.3, 1459.1, 822.3, 1477.9], "Easternmost low-rise west of Henry. Verify address." ],
  [321, "College and Henry southeast corner", [841.0, 1464.1, 852.2, 1477.5], "Westernmost low-rise east of Henry. Check 67 Henry, footprint 892, separately as a possible rear connection." ],
  [323, "College east of Henry middle storefront", [854.7, 1463.5, 864.9, 1476.5], "Middle low-rise east of Henry. Verify door numbers and both joins." ],
  [322, "College west neighbour of 175", [867.1, 1462.9, 878.3, 1476.1], "Between 323 and the CAMH clinic. Verify the party wall." ],
  [891, "College east neighbour of 175", [894.3, 1457.1, 902.2, 1489.2], "Between the clinic and Communications House. Verify storefront number and entrances."]
];

export function collegeSiteBriefs(world) {
  const sites=new Map();
  for(const [i,label,bounds,note] of collegeSites) {
    const b=world.buildings[i],r=b?.r?.[0];
    if(!r || b.n) continue;
    const xs=r.filter((_,j)=>!(j%2)),zs=r.filter((_,j)=>j%2);
    const actual=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
    if(actual.some((v,j)=>Math.abs(v-bounds[j])>.05)) continue;
    const [x,z,X,Z]=bounds;
    sites.set(label,'College Street. World footprint '+i+' is unnamed. X '+x+'–'+X+', Z '+z+'–'+Z+'. '+note+' See map-pipeline/reference/college-street-facades/status.md. Verify identity and full exterior including winter ground views. Keep the stable claim name and footprint in the packet. No edits to world.json. Return duplicates for merger before building.');
  }
  return sites;
}
