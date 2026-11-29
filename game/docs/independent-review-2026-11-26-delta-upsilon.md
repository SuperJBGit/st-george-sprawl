# Delta Upsilon · independent review · 2026-11-26

Exact checkpoint `delta-upsilon-20261126T190305175718Z.zip`, 182 St George, City 3674. Volta. **Usable amendment to the detached approach stair.** The twin front bows and central porch have photographic support. The north and south returns remain provisional at the front corners. The long sides and west yard have no matched ground-level photograph.

## Evidence and wall decisions

Archive gallery `map-pipeline/reference/photos/delta-upsilon/builder-review/`. Exact camera and image data in `frames.json`. The adjoining `whole-exterior-research.md` is the legacy inventory. The loose gallery contains no wall-ID manifest.

| Exact frame | Attributed source | Comparison |
|---|---|---|
| `delta-upsilon-v0.png`, 1024 × 768 | [Toronto chapter, snow-free front](https://dutoronto.org/images/H1.webp) | Two tiers of narrow leaded lights follow the curved limestone bays. The door, blue sign, underside, pierced terrace and five-light dormer occupy their recognizable positions. The photo shows a warm continuous stone face with finer joints. The model exaggerates the blank spandrel height and limestone texture. |
| `delta-upsilon-v1.png`, 960 × 720 | [Toronto chapter, winter approach](https://dutoronto.org/images/snow.webp) | The photograph separates the shallow lower stair and its two solid cheeks from the broad stair between the porch columns. The ZIP's lower stair had two exposed treads without cheeks. In both game frames a leafy tree screens the southern bow. The photo's large winter trunk is on the opposite side of the entrance. |
| `delta-upsilon-v2.png`, 900 × 600 | [James McCreath, winter view of 180 St George](https://jamesmccreath.ca/wp-content/uploads/2016/10/180_St.George-4.jpg) | The dark turret belongs to Zeta Psi at 180. Beyond it the pale turn of 182 and its two rows of lights are identifiable. The stock neighbour has a different roof and openings, exposing too much of 182's straight wall. |
| `delta-upsilon-v3.png`, 820 × 610 | Detail of the chapter's snow-free photo used in v0 | In the exact game frame, canopy foliage obscures much of the name. The pendant, columns and recessed door remain visible. The game door's elaborate small grilles and simple lower panels differ from the two glazed lights and recessed wood panels in the photo. Capture a second approach just outside the foliage for the inscription, soffit boarding and door hardware. |

| Physical interval, metres (x,z) | Verdict | Map disposition and resolving shot |
|---|---|---|
| St. George · twin limestone bows and central porch, (677.21,236.32)–(677.28,250.02) | Checked for the paired bows and central porch form, provisional stair fit | v0/v1 cover the front from grade to eaves and dormer. Mark only the entrance axis (677.24,242.05)–(677.25,244.31), v1, for the revised detached stair. Obtain a snow-free side view with all risers, both cheeks, the path and threshold. |
| South · first limestone return | Provisional | (677.24,250.02)–(676.55,250.02), v2, covers the first bend. The dark neighbour and tree screen the lower return. Photograph from (688.2,253) toward the gap to assign the side steps and downpipe. |
| North · first limestone return | Provisional | (677.18,236.32)–(676.57,236.29), v0. The outer light, eave edge and pale return show in the colour frame. From (688.1,233) look west-southwest along the grade to identify the material change. |
| North lane beyond x676.26 | Gap | Past (669.21,236.01) to (660.42,235.95), jog to (660.39,237.96) and west to (656.27,237.98). The pedestrian frame shows generic lights and a window cut by the jog. Obtain a north-side sequence from the lane mouth. |
| Straight south wall | Gap | From x676.33 to (656.33,250.08). The game's siding and generic rectangular lights extend behind 180. Request a leaf-off view along the side. |
| West rear and yard | Gap | (656.27,237.98)–(656.33,250.08). Generic sash rows are visible at grade. Request a chapter photograph facing east across the yard including this elevation and the northwest jog. The historical permit does not establish a surviving garage. |

Supplemental base-model views in staging `game/.renders/`, each 960 × 720, FOV 68°: `independent-upsilon-190305-north-jog.png` from (664.3,1.7,231.6) toward (660.4,3.5,237.96), `independent-upsilon-190305-south-gap.png` from (670,1.7,253.8) toward (669.4,3.2,250.04), and `independent-upsilon-190305-west-yard.png` from (650.9,1.7,244) toward (656.3,3.6,244.1).

## Amendment, checks and remaining return

The 14:17 canonical board had no active builder on 182. Tesla's assignment was the adjacent Zeta Psi. The staging model matched the exact ZIP base. The revision adds the third lower tread, flanks all three with solid cheeks and meets the intervening path at the top. The winter photo supports their form. Snow conceals the exact rise, run, cheek width and grade. In revised v1 the right cheek and three levels are distinguishable. The tree obscures the left edge. Return the broader window-to-stone proportions and near-front landscaping to the builder.

Saved directory `handoff/worker-checkpoints/reviewer-amendments/delta-upsilon-20261126T190305175718Z/`. Before and after use v1, (702.1,1.68,237.08) toward (678.2,5.67,243.18), FOV 56°.

| Item | SHA-256 |
|---|---|
| Original ZIP | `7c488f17c77ffabcbbccd6e6e62f77151b0bfc7247f2a586bf845867d08252a8` |
| Base model | `59d017649aab4ac92d31b9900ac948141def92d8df83c5fa074b3c34d3b70e1d` |
| Revised `delta-upsilon.model.ts` | `6cf6f666a3739b398c61597edb37b48885cce6247da019b4864adde090075bfd` |
| `delta-upsilon-v1-before.png`, exact archive match | `eb30561ca81d51656c0d81d8b23fab6a9b57a7af1e3fe2b97f14516ca03ea847` |
| `delta-upsilon-v1-after.png` | `01ff0d7ab2ad37d46ae2137e79b1ee92d4d2a0fb0972b01b65a12e60cdeef429` |

Revised geometry had 6,024 triangles, 13 material groups and zero isolated overlap groups. Both ordinary-scene scans over (676,0,235)–(685.5,7,251) returned zero hits. All three proposed markers resolved against the building, exact labels and cameras. See `render-checks.json` and `provisional-coverage.json`. Full TypeScript on both the exact base and the revision reported the same two errors in `delta-kappa-epsilon.model.ts` at lines 5 and 30 (unused wood material and unsupported segment shape). The revised archive passed the same TypeScript configuration with that one unrelated file excluded. Integrate against a clean typechecked release. Coordinator owns publication.
