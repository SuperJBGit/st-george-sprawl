# Lambda Chi Alpha · independent review · 26 November 2026

**Verdict — the east oval-light amendment is usable. Return the front porch, south fire stair, north junction and rear entrance for model work.** All three submitted uncertain intervals resolve geometrically. The matched frames support only parts of them. The rear court supplies unusually clear evidence of the ground door.

Checkpoint `lambda-chi-alpha-20261126T192338514732Z.zip` in `handoff/worker-checkpoints/`. This legacy gallery covers the W. Murray Alexander House, 152 St. George Street, World 101, City part 113. Physical wall names below are the model labels. Coordinates use game metres (x,z).

## Exact matched views and photographs

In the ZIP, `map-pipeline/reference/photos/lambda-chi-alpha/` contains all seven credited photographs, `sources.md`, `provisional-coverage.json` and `builder-review/frames.json`. The ordinary frames are `builder-review/lambda-chi-alpha-v0.png` through `builder-review/lambda-chi-alpha-v6.png`. I compared each at its saved dimensions.

| Frame | Attributed archive photograph | What the pair shows |
|---|---|---|
| v0 | Adam Wynne, 3 May 2020, `854ef4e7.jpg` | The canted bay, recessed porch and five attic lights are in order. One narrow vertical oval is visible between the bay and the arch. The baseline shows two round-headed sashes. The photo also shows a deep gable overhang, shingle pattern and a substantial arch with a keystone. The game gable is flat brick and the arch surround is thin. |
| v1 | Google Street View via ACO, May 2019, `WzvrFTCJ9Z.jpg` | Confirms one oval and the arched opening into a porch with a round corner support and moulded capital. The model has square posts and a black rectangle across the recess. The foreground game pole crosses the steps. |
| v2 | Adam Wynne, 3 Oct 2022, `2nSa8KwO7V.jpg` | Two porch arches share a round stone support. The north wall has three narrow lower arched lights, unequal in height, and a separate pitched hood. In the game a vertical strip of stock brick and stock windows cuts the north gable join. The side hood reads as a small triangular end against a flat door. |
| v3 | Google Street View via ACO, May 2019, `726e5bf5.jpg` | The upper north gable, porch turn and separate side entrance can be distinguished in the source. A City tree conceals the porch and most of the forward wall in this render. The source also shows a dormer above the long north roof. |
| v4 | Google Street View via ACO, Apr 2014, `ciSHay6EG4.jpg` | The leaf-off view separates the copper-green cap, turret sash, capped stack, straight steel flights, landings and upper south gable. Gluskin and a game tree screen the lower south elevation and much of the stair. |
| v5 | Google Street View via ACO, May 2009, `47c1ff5f.jpg` | The source shows an upper landing against the turret and a diagonal flight down to another landing. In the render the tree screens the turret and the stair fragments peep out at grade. |
| v6 | Google Street View via ACO, May 2019 rear court, `pOomAGNvVy.jpg` | The grey solid metal door has a handle. A projecting glazed room with a broad opaque apron and pitched hood sits above it. The model uses a two-pane sash for the door. Its taller second gable dominates the source silhouette, the basement slit is missing at the adjacent wall and generic City windows cut the southern end. |

The four ordinary corners are `builder-review/lambda-chi-alpha-from-{ne,se,sw,nw}.png`. The NE frame separates the north building and the porch opening, SE and SW show Gluskin's screen across the south side, and NW looks down over the joining roofs. None substitutes for a pedestrian view through the side gap.

## Wall decisions and map follow-up

| Model wall and physical interval | Decision and action |
|---|---|
| East porch and canted bay, (678.97,544.20)–(678.93,553.92) | **Returned at the entrance.** v0/v1 establish the canted bay and raised light, stair and five attic lights. The projected bay front is physically near x680.28. Give its facets separate lines before mapping their sash. The changed oval alone is provisional on the east wall at (678.957,547.36)–(678.954,547.94), v1. Rebuild the deep arch, column, capital, connected north opening and visible recess. Obtain an oblique showing both arches and stair foot together. Recheck the front gable material against v0. |
| North porch return, (678.97,544.20)–(669.97,543.82) | **Returned at porch and join.** v2 supports the three lower openings and a shared corner column. Compare the arch intrados, the return through the corner, stock apertures and unequal light heights before mapping. The game shows a bright stock brick strip with four tiers of glazing at the offset. |
| North side entrance and gable, (669.97,542.45)–(658.64,542.37) | **Provisional, upper portion only.** Submitted v3 row resolves but its full 11.33 m includes concealed ground. Narrow proposed upper marker to (666.40,542.42)–(661.70,542.39). Reframe from the public sidewalk near (690,537) looking southwest for the hood, gable support and lower western openings. |
| South turret and stair, (678.93,553.92)–(671.72,553.87) | **Returned.** v4/v5 support a round turret with openings and an articulated external stair. The model generates 26 separate treads wrapping around a blank cylinder. Replace the winding treads with the photographed flights, stringers, guards and landings. Check which landing meets which opening and render the underside. |
| South projecting gable, (671.71,555.45)–(661.86,555.39) | **Gap at lower levels.** The submitted full v4 row resolves but the ordinary frame hides almost all of the gable behind Gluskin and foliage. Hold the row until a matched view sees the upper sash on this exact wall. From the public sidewalk near (690,558) look northwest past the front fence in leaf-off conditions. |
| West glazed projection, (654.81,544.88)–(654.79,548.58) | **Provisional above the ground door.** Submitted v6 row resolves. Narrow it to (654.81,545.40)–(654.79,548.20), glazing and roof only. Return the opaque metal door, handle, brick base and glazed box apron. An oblique from the accessible side of the court entrance would establish projection and canopy depth. |
| West stacked sash, (658.18,548.60)–(658.16,552.72) | **Provisional for the vertical stack.** v6 shows two narrow sash and a separate basement aperture. Fit their sills against the same court grade and check the roof crossing and missing opening. The short connecting wall from (654.79,548.58) toward (658.18,548.60), the farther south service recess and their ground openings remain gaps. No inner court other than the rear parking court is established. |

Independent archived-model street-height views are in staging `game/.renders/`. All use 960 × 720 and 68°.

| Exact frame | Camera → target | Result |
|---|---|---|
| `independent-lambda-192338-porch-soffit.png` | (681.6,1.70,544.8) → (678.1,3.7,545.3) | Dark flat backing directly behind the rubble-textured arch. A thin brick edge is visible above it. |
| `independent-lambda-192338-south-stair.png` | (672.6,1.70,559.8) → (668.5,3.1,555.4) | The neighbour blocks the sightline. This view earns no stair coverage. |
| `independent-lambda-192338-turret-base.png` | (677.9,1.72,555.1) → (674.1,3.7,554.85) | The cylinder is blank. Daylight separates the thin disconnected treads above it. |
| `independent-lambda-192338-rear-return.png` | (653.4,1.70,552.1) → (658.16,2.8,550.5) | Stacked sash, heavy stone base and adjoining stock window planes. The photo shows a basement aperture. |

## Saved amendment and checks

The 14:44 Toronto board assigned Curie to Better Living Homes and Volta to this review. The isolated amendment replaces the two small east sashes with a single dark recessed oval, a narrow surround and a shallow reveal. Use v1 to judge the height and relation to the porch. The aperture profile is clear in v0/v1. A straight-on street-level detail would resolve the surround finish, dimensions and depth.

Saved under `handoff/worker-checkpoints/reviewer-amendments/lambda-chi-alpha-20261126T192338514732Z/` are `lambda-chi-alpha.model.ts`, this note, `lambda-chi-alpha-v1-before.png`, `lambda-chi-alpha-v1-after.png`, `render-checks.json` and `provisional-coverage.json`. The pair uses (697,2.5,555) → (679,7.6,549), 60°, 900 × 711. The revised image shows one oval left of the entrance.

| Artifact | SHA-256 |
|---|---|
| Original ZIP | `757fe794581687907e9df6fadd1d55f641c168a52fefcdb7d9eb5716edf91a78` |
| Base model | `4c1162991eea058a359f56717d2839b0308fbb55c30b1d3ae7a150b8b73f0e32` |
| Revised model | `8edb39bf1bdca0f5f87cca21b9ffc2f3580e3d46975abac2ea9058dbabf1837e` |

The base builder reported 4,007 triangles, nine material groups, zero isolated overlap groups and a clear City region (654,0,541)–(683,16,558). The revised model passed TypeScript with 3,867 triangles, 11 materials and zero overlap groups. Both independent paired scans at (678,0,545)–(681.1,5.2,550) were clear. The three narrow proposed intervals resolve on their respective model labels and matched cameras. The checkpoint has no recorded stair traversal test.
