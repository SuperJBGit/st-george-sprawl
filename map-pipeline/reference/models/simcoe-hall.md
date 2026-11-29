# Simcoe Hall · King’s College Circle

24 November 2026. The Circle entrance, the two photographed cheeks, three bays of the east wing and four bays plus the blank pier of the north wing occupy **31.36 m** of registered frontage. The centre aligns with a diagonal edge on the baked plan. This pass used the resumed Astra session for the model and photo review. The parent captured both ordinary views on port 5184. [Comparison sheet](../photos/simcoe-hall/circle-comparison.jpg) · [Photographs and licences](../photos/simcoe-hall/credits.md) · [Coverage proposal](../photos/simcoe-hall/coverage.json)

## Plan and height controls

The exact baked name is `Simcoe Hall`, OSM way **10336055**, world index **27**, worklist footprint **fad88d427794bfa711e4**. The two City 2025 massing parts are **835** and **842**, zero-based shapefile records **138628** and **138632**, respectively. Both source polygons also contained portions of the adjoining complex before the bake split them. Source `AVG_HEIGHT` / `MAX_HEIGHT` round to 12.78 / 24.52 m and 15.06 / 26.36 m. These are heights over the source polygons. The maxima do not identify the entrance ridge. The game credits cover City of Toronto Open Government Licence and OpenStreetMap ODbL data.

| Registered face | A → B in game X, Z metres | Length | Visible evidence |
| --- | --- | ---: | --- |
| Circle entrance pavilion | (799.61, 1207.91) → (793.29, 1201.07) | 9.313 m | Paired stone pilasters, three-light upper composition, double doors, glazed fanlight, two entrance columns, segmental door pediment, five-rise stair and the roof pediment. |
| Circle east wing, three rectangular bays | (798.24, 1212.22) → (807.29, 1212.05) | 9.052 m | Three pairs of sash to the baked seam. Hitchcock shows a separate entrance farther east on the continuation assigned to Convocation Hall. |
| Circle north wing, four arched bays | (789.80, 1202.12) → (789.80, 1189.12) | 13.000 m | Four round-headed upper windows over four lower rectangular sash, then the blank projecting pier. Tree cover limits the detail at its outer end. |

The game-metre frame on the entrance runs from left to right as seen from the Circle. Scale comes from its 9.313 m plan span. Perspective fits use the end pilasters, roof apex, threshold, fanlight and upper-window sill, with the two perpendicular wing cornice directions as additional controls. East-wing sash centres fall 1.84, 5.15 and 8.41 m from its inside corner. North-wing centres lie at Z 1201.70, 1198.90, 1195.92 and 1192.84 m. On that wing the facing returns 0.90 m past the registered edge to meet the pavilion cheek.

The pavilion eave is 11.12 m and the ridge is 13.10 m. The wings have a 12.35 m parapet. On the central opening the estimated threshold is 0.84 m, the fanlight spring is 3.23 m and the upper-window sill is 6.09 m. The 1.78 m door width, 0.19 m door recess from the brick face, lamp positions, relief depths, glazing, cap carving and five 0.168 m risers are photo estimates. No measured architectural section was available.

## Matched cameras

| View and full-frame source | Camera X, Y, Z | Look X, Y, Z | Horizontal FOV | Review canvas |
| --- | --- | --- | ---: | --- |
| 0 · SimonP, `simonp-entrance.jpg`, 960 × 720 | (810.030, 1.714, 1178.639) | (799.003, 5.252, 1198.824) | 48.796° | 960 × 720 |
| 1 · Jeff Hitchcock, `hitchcock-circle.jpg`, 4928 × 3264 | (806.521, 1.515, 1183.744) | (796.107, 6.263, 1204.251) | 85.561° | 1200 × 795 |

The source aspect ratios are saved in the model’s `imageSize` fields. The 2015 camera is an image fit. The file’s GPS position transforms to approximately (805.92, 1178.78), about 5.0 m from that fit. Both camera positions and the eye heights are estimates.

## Photo review

1. **First render.** The pediment apex and the upper window fell close to the photographic landmarks. In both views, a flat City storey with rectangular windows extended above the pediment and flanking parapets. The inboard window of each wing was partly hidden behind a spur in the City outline. The stair toe and rail were too close to the doors. In Hitchcock’s view the first mast ended near row 151, against row 74 in the photo.
2. **Corrected roof and entry.** The second pair shows sky directly behind the two rakes and a continuous flagstaff rising behind the pediment. The nearest rectangular and round-headed wing windows are visible. The longer landing moved the rail and lamps toward their photographed positions. The paired pilasters have lighter, horizontally jointed stone shafts. In the 960-pixel view the apex is around (452, 110), versus (446, 112) in SimonP. The model threshold is around row 556, approximately 6 px above the photographed threshold. In Hitchcock’s view the apex is around (581, 210), versus (578, 210), and the flagstaff top and threshold fall within about 2 px vertically. The model’s left rake foot is roughly 9 px inboard in that view. These are hand-picked image coordinates.
3. **Outer pier and inside corner.** The wider second render revealed a generic opening beyond the fourth arch. Hitchcock’s full-resolution right edge shows a broad unpierced brick pier with horizontal courses. The facing now extends to Z 1189.12. A narrow strip of generic windows at the inside corner also required more clearance behind the visible cheek.

The striped block high above the right wing is the Myhal Centre. Rays from pixels (800, 192), (880, 118) and (980, 82) in the 1200-pixel view hit its City part 1906. The building at the far left is the adjoining Convocation Hall shell. Its large dark bays differ from the smaller sash and auxiliary doorway in Hitchcock’s photograph. Neither adjoining structure is part of this proposal.

The model uses the 2015 flagstaff height and the university’s documented cleaned brick and ivy removal. SimonP’s foreground ivy covers much of the actual wall in 2008. The rendered glass has a more even blue cast, the stone carving has less relief, and the fanlight tracery and crest are simpler than in both photographs. The game’s grass, benches and granite paving differ substantially from the historic paved forecourt. The north end wall, other exterior faces, roof areas beyond the visible strips, and interior are outside the review. [U of T restoration account](https://www.utoronto.ca/news/more-spring-cleaning-simcoe-hall-and-convocation-hall-undergo-delicate-restoration-work)

## City profiles and checks

The standalone bake subdivides the two Simcoe roof polygons against the registered sightlines and removes 5.47 m² of erroneous shoulder footprint from view on each layer. Those shoulder caps sit below grade. Hidden roof heights beneath the visible caps are estimates. Of the 1958.89 m² lower polygon, 1893.33 m² keeps its original height. Of the 1961.38 m² upper polygon, 1669.81 m² keeps its original height. Checks on the serialized data found less than 0.000012 m² symmetric difference from either source footprint and verified complete non-overlapping roof triangulations. The source rings and the original collision bake remain available. [Roof-profile generator](../../bake_simcoe_roofs.py) · [Roof-profile data](../../../game/src/fp/simcoe-roofs.data.json)

The model-only checker reported **5,932 triangles, 24 material groups and zero overlap groups**. The project passed TypeScript with `--noEmit`. The parent’s recorded whole-frontage check found **zero hits** at 0.02 m² for bounds `[770, 0.15, 1187, 820, 25, 1230]`. [Scene check](../photos/simcoe-hall/scene-check.json)

The comparison sheet uses the shared captures taken after the first roof correction. The last blank-pier extension and inside-corner clearance were verified separately against the production City mesh and authored facade at the saved camera. That bounded check also found zero intersections. A later shared image would provide a visual check on those two local changes.

## North, west and Galbraith Road sides · November 24, 2026

The audit found three previously published Circle intervals covering the diagonal pavilion and both short cheeks, three rectangular bays to the Convocation boundary, and four arched bays and the blank pier on the other side. The City report confirms the wing and bridge boundaries. ERA Architects’ separate frames establish the north end, west Council Chamber wall, west central sash range, and south end and east stair return. The baked Simcoe edges come from City 835 and 842 and independently check against world 27 where the coarser OSM line preserves the corners. [Photo provenance and exact PDF pages](../photos/simcoe-hall/credits.md) · [City designation report](https://www.toronto.ca/legdocs/mmis/2026/pb/bgrd/backgroundfile-289429.pdf)

| View and frame | Registered camera → aim, horizontal FOV | Controls and visible limits |
| --- | --- | --- |
| 2 · 581 × 357 | (764.509, 1.000, 1183.027) → (779.496, 8.954, 1193.615), 79.30° | The north corner and three upper arch centres align. The gray-green service door now sits behind the landing below a continuous bridge underside. Tree cover limits the north base. The actual stair and bridge trim are more articulated. [Render](../photos/simcoe-hall/review-r4-v2.jpg) |
| 3 · 582 × 355 | (767.000, 3.000, 1200.077) → (785.474, 10.601, 1199.100), 107.734° | Fitted to the four Council Chamber arch centres, lower sashes and cornice turn. The four separated heads and aprons read through the game view. The right cornice turn lands inward of the source. The source screens most end-bay details at grade. [Render](../photos/simcoe-hall/review-r4-v3.jpg) |
| 4 · 582 × 357 | (767.000, 2.554, 1202.000) → (778.413, 12.151, 1188.672), 125° | The second west photo confirms the recess rhythm and bridge connection. The shot uses a wide game FOV to fit the narrow baked gap to Myhal. The neighboring wall profile and vegetation differ from the source. [Render](../photos/simcoe-hall/review-r4-v4.jpg) |
| 5 · 601 × 369 | (765.902, 1.000, 1246.463) → (777.446, 8.102, 1231.756), 77.653° | Camera fitted to seven upper and lower sash centres. The checked range contains the nine complete upper bays between the two visibility limits and the visible lower bays nearest the camera. The base stays screened and the distant sash rhythm is an estimate. [Render](../photos/simcoe-hall/review-r4-v5.jpg) |
| 6 · 601 × 369 | (782.820, 3.200, 1276.600) → (782.632, 7.954, 1257.174), 83.146° | The full six-bay south block now shows the paired arches, two infilled upper openings, six lower sashes and continuous eave. The wider camera clears the Galbraith Building across the road. Individual basement recesses and masonry lines are simplified. [Render](../photos/simcoe-hall/review-r4-v6.jpg) |
| 7 · 582 × 358 | (797.339, 2.401, 1276.600) → (788.301, 7.454, 1259.489), 87.256° | South corner, eave, near return arches and stair entrance are visible from the public lane. The door threshold lands somewhat higher in-frame than in the source. The inner cheek and its far junction remain pending. [Render](../photos/simcoe-hall/review-r4-v7.jpg) |

The first render found both south eyes inside neighboring buildings. The revised cameras are outside all baked City rings. The photographs and duplicate outline geometry resolve the anonymous southern render strips 837 and 845 as source clipping remnants. The bridgeway spans the geometry of anonymous City pieces 833 and 844, which had filled the air below it. The Simcoe profile lowers those four signatures below grade for rendering and preserves the baked rings and collision data. The same profile limits the visible roof trims and service landing clearance to the documented sides. The standalone generator verifies area conservation for both named City polygons. [Simcoe roof-profile generator](../../bake_simcoe_roofs.py)

The final model check found 12,521 triangles, 29 material groups and zero coplanar overlap groups. TypeScript passed, and the sampled [City scene](../photos/simcoe-hall/scene-check-r4.json) had zero overlap groups. Three offline rays verified open air under the bridge, the closed deck underside at Y 4.85 m, and the recessed south door behind the stone face. The shared renderer was released. Gameplay collision through the bridge path still uses the existing bake.

The [checked packet](../photos/simcoe-hall/checked-coverage.json) records seven new intervals with exact endpoints. The inner stair cheek, southwesterly west-wall continuation, foliage-screened bases, unseen service and courtyard walls, and the Convocation and Myhal façades remain outside the credit.
