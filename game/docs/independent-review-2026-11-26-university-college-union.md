# University College Union · independent review · 2026-11-26

Checkpoint `university-college-union-20261126T183611910208Z.zip`. Volta. Verdict **usable localized porch amendment, provisional frontage, fieldwork required on the court and Whitney sides**. The loose gallery uses the legacy format. Its three model labels and the intervening physical walls are recorded below.

## Evidence and ordinary-scene comparisons

Archive paths below start at `map-pipeline/reference/photos/university-college-union/`. Camera, native dimensions and image digests are in `builder-review/frames.json`. Attribution is in `sources.md`.

| Exact archived frame | Matched photograph | What can be read |
|---|---|---|
| `builder-review/university-college-union-v0.png`, 2304 × 3072 | SimonP, [University College Union](https://upload.wikimedia.org/wikipedia/commons/0/00/University_College_Union.JPG) | The house has a strongly bowed two-storey bay, broad sash openings, projecting pale bands, a shaded entrance and an open rafter canopy above the balcony. The game tree covers most of the small gable. |
| `builder-review/university-college-union-v1.png`, 750 × 420 | Makeda Marc-Ali, [Morrison Hall field view, U of T project gallery](https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT546_20050923_MorrisonHallResidence_017.jpg) | At far right beyond Morrison's glass wing the lower sash pair, tighter upper pair, ivy and hip are legible. The crop excludes the rest of the Union's field wall. |
| `builder-review/university-college-union-v2.png`, 1800 × 1342 | Mike Russell, [winter panorama](https://upload.wikimedia.org/wikipedia/commons/1/18/Hart_house_uc_backyard_u_of_t.jpg), also `../morrison-hall/north-russell.jpg` | Whitney screens the lower Union. The two roof masses and their relative heights are visible. |

## Physical walls and map follow-up

Game coordinates are (x,z) in metres. `provisional-coverage.json` in the amendment supplies the three narrow intervals whose labels and camera indices were verified.

| Model wall or physical interval | Verdict | Evidence and next action |
|---|---|---|
| St George curved bay and balcony porch, (718.46,905.70) to (721.11,920.77) | Provisional | v0 supports the two-storey bay at z906.94–911.34 and balcony at z911.47–917.08. The model's narrower sash and faceted bow understate the projection. The amended canopy reads open. Mark only (719.60,912.18)–(720.45,917.00), v0, for the approximate porch. Obtain a square-on street view showing the door, return soffit and bottom riser. Widen sash to photographed proportions, refine the belt profiles and check the apparent separation under the dormer caps. |
| Whitney side gable, (718.46,905.70) to (725.45,905.61) | Provisional | v0 shows the streetward shoulder in the photo. Foliage conceals much of the model. Mark (718.60,905.70)–(721.60,905.66), v0. v2 contributes only the roof silhouette. Get a leaf-off oblique from (709.7,900) showing the sill and grade. |
| Back Campus southern sash group, (770.42,914.80) to (770.53,921.46) | Provisional | v1 supports the paired openings on both floors and the hip. Mark (770.43,915.30)–(770.51,920.20), v1. Obtain a closer field photograph for sash divisions and ivy limits. |
| North Whitney steps, from the near gable past x730–746 and the x746–754 projection near z899.6 to (770.26,903.34) | Gap | The pedestrian frame shows blank brick within the passage. Obtain a continuous north-side sequence including recesses and ground-floor access. Keep this stretch open on the map. |
| Northern field end, (770.26,903.34) to (770.42,914.80) | Gap | Only the southern edge catches the modelled window groups. Request a southwest-facing image from about (777.4,903.9) tying the corner to v1. |
| South Morrison court, (721.11,920.77) to the setback at x735.03, along z914.42 from x734.94–743.11, then east to (770.53,921.46) | Gap | v0 and v1 support terminal shoulders only. The street-level recess is visible as plain red wall behind a tree. Request opposing obliques from the cross-path around (747,925.5), including thresholds, returns and lower windows. |

Supplemental ordinary-scene frames used the exact ZIP model, FOV 68°, 960 × 720. In staging under `game/.renders/` they are `independent-union-183611-morrison-recess.png` from (743,1.7,925) toward (739,4,915), `independent-union-183611-whitney-step.png` from (757,1.7,895) toward (747,4,901), and `independent-union-183611-field-north.png` from (778,1.7,904) toward (770,4,908). These establish where a pedestrian sees unfinished walls.

## Amendment and checks

The saved board showed no active Union builder. The private revision replaces the solid upper canopy sheet with front and rear support beams carrying the seven exposed rafters. The lower porch retains its balcony floor and soffit. Rafter spacing, post profiles and stair width remain estimates. The staging model matched the ZIP base at inspection. The amendment is in `handoff/worker-checkpoints/reviewer-amendments/university-college-union-20261126T183611910208Z/` beside its immutable parent archive.

| SHA-256 | Digest |
|---|---|
| Original ZIP | `732A725A568BA092DE24186B6DCD0E136C12204AD09448CC9851CCFC3F55F7B1` |
| Base model | `52714014F98FB1665A8EA4FD3EE6DF96BE1F3C1A1CF0B8CD2B337D66C3CB572E` |
| Revised `university-college-union.model.ts` | `400F282F4C4364D13204569819B47F6DC5817975AA844AFAD702970AF4EFA6D3` |
| `university-college-union-v0-before.png`, exact archived v0 match | `0ba761c115aef2d72bee42ee9b3ab5326c55994dc1e8b361a2063bafd208ae68` |
| `university-college-union-v0-after.png` | `8caf948fdc2d7eedc096933d8542165adaae2d51fd0c7b9295fd87c30bc1dc23` |

Before and after use (706.7,1.62,915.4) toward (718.82,5.66,910.35), FOV 54°. In the revised full-size v0, individual rafters are visible against the roof behind. TypeScript passed. The isolated revised model has 1,990 triangles, nine material groups and zero overlap groups (base 1,980 triangles). Both ordinary-scene scans of (716,0,904)–(726,13,922) had zero hits. See `render-checks.json`. The builder's `scene-check.json` also records two clean bounded scans, and `walks.json` records public approach advances of 1.28 m and 1.02 m. Integration and map decisions remain with the coordinator.
