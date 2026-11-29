# Macdonald-Mullard House · independent review · 2026-11-26

Checkpoint `macdonald-mullard-house-20261126T190422274261Z.zip`. Reviewed by Volta. The baked name is Macdonald-Mullard House. The photographs identify the house at 63 St George as MacDonald–Mowat House. **Return the coverage registration.** Of 16 proposed checked intervals, one resolves against its named model wall. Of four proposed provisional intervals, one resolves. The photographed entrance, garden room and bays are identifiable, but their distinct physical planes have been assigned to long diagonal registry lines.

## Evidence and registration

In `map-pipeline/reference/photos/macdonald-mullard-house/`, the exact ordinary-scene gallery is `builder-review/macdonald-mullard-house-v0.png` through `-v4.png`. Paths, camera coordinates and native sizes are in `builder-review/frames.json`. The photo inventory is `sources.md`, with attribution and reuse in `credits.md`. The loose gallery has the legacy Markdown inventory.

- **v0, 600 × 400.** U of T's 2015 photograph fixes the width of the paired bays, keyed hoods, low garden room and the sign at the edge of the path. In the render the masonry appears much darker, the front bay apron is shallow and the sign panel lacks the source's divisions. The cornice and opening axes agree well enough to identify both wall planes. [University photograph](https://www.utoronto.ca/sites/default/files/picpath/2015-12-09-sgs-renovations-exterior.jpg)
- **v1, 640 × 480.** Alan L. Brown's winter view ties the south garden room to the projecting stair entrance. Branches and snow obscure the plinth. The game gives a clearer view toward the northern neighbour at 65. The field of view establishes the stepped volumes but offers little detail at the door. [Winter oblique](https://torontoplaques.ca/Graphics/Macdonald-Mowat_House.jpg)
- **v2, 650 × 488.** Andrew Ruppenstein's 2010 photo shows the stair, landing, door, barrel canopy, two upper oriels and the retained garden. In the render the lower step reads dark and steep, the retaining face has conspicuous stone blocks, and the garden room lacks the long ledge beneath its south sash. The photo shows a lighter broad stair, lower-profile handrails and a plain retaining face beyond the landing. Date a current field image before changing the rail layout or threshold. [South entrance](https://www.hmdb.org/Photos1/132/Photo132554.jpg?11252005)
- **v3, 695 × 860, and v4, 960 × 1200.** M.O. Hammond, Archives of Ontario, 1926, `hammond-1926-nw.jpg` and `hammond-1926-sw.jpg`. v3 supports the north attic, cornice return and stack silhouettes. Much of the lower bay is behind the historic fence in the photograph and a tree blocks the same part of the game. v4 confirms upper oriel placement and lower canted mass before the south entrance alterations. The surviving fabric and current openings need separate confirmation.

## Map decision for each proposed interval

The exact archived model digest was `7903722272a575dc7f27e5f73fa8b4b44e3faa16a49c71baf1f3acc739a291a0`. I tested each `coverage.json` row with the archive's registered building, label, matched vN and `faceInterval` projection. Returned entries have a photo and a valid camera reference, but fail to resolve on their named registry line. Split the registry into actual wall planes at these coordinates, retain the vertical limits in the builder's JSON, then rerun the projection and inspect the map. Snapping the projections onto the diagonals would credit the wrong physical walls.

| Proposal row | Exact model wall label | Physical interval (x,z), matched view | Decision | Visual limit and follow-up |
|---|---|---|---|---|
| facades 1 | St George paired sash and canted bay | (724.48,1084.11)–(724.61,1091.21), v0 | Checked | Visible recessed upper and lower sash. Exclude the clipped northern plinth. |
| facades 2 | St George paired sash and canted bay | (723.69,1091.23)–(723.84,1099.58), v0 | Returned | Upper pair and attic on the projected plane are visible in v0. |
| facades 3 | St George paired sash and canted bay | (723.12,1092.88)–(722.16,1094.04), v3 | Returned | Historic fence conceals the foot and the game tree covers much of the chamfer in v3. Confirm current finish with v0. |
| facades 4 | St George paired sash and canted bay | (722.16,1094.04)–(722.2,1095.96), v0 | Returned | Front bay light and apron read in v0. |
| facades 5 | St George paired sash and canted bay | (722.2,1095.96)–(723.13,1097.07), v0 | Returned | Southern canted light and cap read in v0/v4. |
| facades 6 | Front room and south garden return | (724.1,1099.53)–(724.16,1103.29), v0 | Returned | Single west sash and garden-room cornice show in v0. |
| facades 7 | Front room and south garden return | (725.68,1103.27)–(728.57,1103.22), v2 | Returned | Stone base and sash show to the east of the shrub in v2. Match the continuous horizontal sill course. |
| facades 8 | Knox-facing stair, vault and oriels | (727.25,1099.525)–(730.65,1099.47), v2 | Returned | South upper lights show through branches. Keep the screened western extent provisional. |
| facades 9 | Knox-facing stair, vault and oriels | (729.89,1100.02)–(729.9,1101), v2 | Returned | Oriel west cheek and underside show in v2. |
| facades 10 | Knox-facing stair, vault and oriels | (729.9,1101)–(730.34,1101.44), v2 | Returned | Modelled facets are sharper than the curved layered crowns in v2. |
| facades 11 | Knox-facing stair, vault and oriels | (730.9,1102.1)–(731.36,1102.55), v2 | Returned | The nearer oriel underside is visible. Its bracket profiles need a close-up. |
| facades 12 | Knox-facing stair, vault and oriels | (731.36,1102.55)–(732.7,1102.53), v2 | Returned | Outer oriel face and narrow sash have direct control. |
| facades 13 | Knox-facing stair, vault and oriels | (731.72,1101.706)–(733.85,1101.698), v2 | Returned | Barrel canopy and door sit at the stair head. The game canopy reads detached from the door head. Match the deep spandrel and rectangular transom shadow. |
| facades 14 | Knox-facing stair, vault and oriels | (734.28,1101.78)–(740.25,1101.68), v2 | Returned | Paired arch heads and cornice are identifiable. Restrict the ivy-covered eastern extent. |
| facades 15 | Knox-facing stair, vault and oriels | (735.74,1102.07)–(736.54,1102.8), v2 | Returned | West facet and raised cornice can be seen beside the door. |
| facades 16 | Knox-facing stair, vault and oriels | (736.54,1102.8)–(738.07,1102.77), v2 | Returned | Lower front light and cap are visible before the conifer. Exclude the obscured far east return. |
| uncertainFacades 1 | North cornice above the passage | (724.48,1084.11)–(731.56,1084.09), v3 | Provisional | Historic attic and cornice only, Y9.66–12.94. Obtain current roof and side view. |
| uncertainFacades 2 | St George paired sash and canted bay | (724.61,1091.21)–(723.69,1091.23), v3 | Returned | The short setback is perpendicular to its registered facade. Obtain an oblique of this cheek. |
| uncertainFacades 3 | Knox-facing stair, vault and oriels | (728.57,1104.62)–(731.05,1104.62), v2 | Returned | Eight treads are a modeled estimate. Verify the landing, risers and rail at grade. |
| uncertainFacades 4 | Knox-facing stair, vault and oriels | (735.74,1102.91)–(739.65,1102.87), v2 | Returned | The source shows a plain retaining face and a fine iron railing. The visible game wall looks like the patterned stair plinth. Check for concealment from this angle. |

## Rear and court

Three supplemental 960 × 720 ordinary-scene views at FOV 68° use the exact base. In staging `game/.renders/independent-mowat-190422-north-grade.png` looks from (733,1.7,1080.8) toward (732,3.8,1085). The north lower elevation toward 65 has generic brick and four-pane openings. Record a continuous current view from around (710,1077.3) including the former escape and the grade. `game/.renders/independent-mowat-190422-rear-east.png` looks from (755,1.7,1094) toward (748.1,3.4,1092) and shows a stock brick opening at close range. `game/.renders/independent-mowat-190422-south-join.png` looks from (746.8,1.7,1106) toward (742.7,3.3,1100) and shows the abrupt transition from buff masonry to generic red brick at the rear jog. City 825 and the south cheek beyond x741 remain gaps. Obtain a wider northwest-looking photograph along the rear path capturing both the corner and the join. There is no photographed enclosed inner court.

## Checks and builder return

The archived `bounded-scene.json` shows zero groups over (712.80,0.021,1082)–(753.94,13.95,1104.9), minimum overlap 0.02 m². The builder records TypeScript passing, 8,139 triangles, 24 material groups, zero isolated overlaps and six stair, landing, door, rail and path checks. The eight tested tread heights run from 0.209 to 1.357 m. These are model heights. Ask for a measured rise/run and post-restoration door and retaining-wall photographs. The coverage failure concerns 18 separate proposed spans and requires a coordinated registry revision. This handoff contains a review note only.
