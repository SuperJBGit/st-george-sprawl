# Galbraith Building

## 2026-11-24 · Model-only geometry check

The initial scan reported five coplanar material pairs. The largest was 37.15 m² across the buff and dark brick on the north wall. The north plinth now fits between piers, and the lower brick courses meet the dark infill edge to edge. On the west arcade the backing ends at the soffit, the glazing and frame bars terminate at the piers, and the two entrance treads meet at the riser. Stringcourses start at the wall surface.

`node game/tools/check-building.mjs "Galbraith Building"` returned zero overlap groups across 10,996 triangles and 15 material groups. TypeScript passed. This pass covered the authored model geometry only.

## 2026-11-24 · St. George entrance and photographed returns

The original 60 m frontage rendered as light grey strips with a nearly planar dark entrance. The northwest street view also exposed procedural windows across the stair and loading return. The new west face has 13 pier-to-pier bays over 60.034 m, with a 4.574 m pitch and 0.57 m piers. Two narrow window strips flank each pier. The material between strips is buff brick. A dark spandrel finishes each strip above and below its glass. The exposed glass uses three muted tints. Sashes below the overhang use darker interior values. Brick infill has a mortar texture on both upper and lower lane views.

### Intervals for the progress map

Endpoints below are on the baked City walls in game (X, Z) metres. Detail and review have different extents. The lane shots identify a central section at pedestrian height. An oblique down a lane shows how the wall recedes but gives little evidence for an individual distant opening.

| Model façade label | Authored run and length | Photo-supported review interval |
|---|---|---|
| W face (St George St) | (726.43, 1284.20) → (727.13, 1344.23), 60.034 m | Full upper pier rhythm. Four entrance bays from column centre (726.647, 1302.780) to (726.860, 1321.076), 18.296 m. Trees and street furniture interrupt views of the outer ground bays. |
| N return (stair glazing) | (741.50, 1284.06) → (726.43, 1284.20), 15.071 m | Full run. The tall stair window, broad brick field, small grille and near-corner sash are visible in W2. |
| W return (service door) | (741.43, 1278.53) → (741.50, 1284.06), 5.530 m | Full run. W2 shows the roller door below a plain wall. Door, grille and sash dimensions are estimates. |
| N face (Galbraith Rd lane) | (799.10, 1277.97) → (741.43, 1278.53), 57.673 m | (779.00, 1278.165) → (765.00, 1278.301), 14.001 m. Lower dark brick strips with occasional sash and upper paired glazing. Door locations and the base outside this interval remain unverified. |
| S face (lane by Cumberland House) | (727.13, 1344.23) → (780.88, 1343.68), 53.753 m | Upper bays (764.00, 1343.853) → (775.00, 1343.740), 11.001 m. Lower paired openings reach (772.00, 1343.771), 8.000 m from the same start. The base ribbon reaches (768.00, 1343.812), 4.000 m from the same start. The glazed vertical band farther right has no verified City-part match. |

The north and south long runs already had repeated windows and infill in the inherited model. Their full lengths describe the authored footprint. The shorter review intervals above are conservative limits on assigning detail by sight. The east abutment and courtyard use the existing City mesh.

### City registration and depth

Part 854 supplies the 19.52 m ring and north step. Part 856 is the narrow, unnamed southern extension of the same height. Its western end adds 1.43 m to the west run. The south overlay follows the outer edge of 856. Its small 0.35 m recess west of the reviewed lane interval is simplified. The interior City blocks reach 24.67 and 25.20 m and sit behind the front roofline. The 29.98 m lidar extreme belongs to the complex and does not set the street-wall height.

The west brick is 1.01 m outside the City edge, west piers 1.48 m, and the door screen 0.31 m. This gives 1.17 m of physical arcade recess while keeping the shell. The photos show a deeper vestibule. The shoulder piers sit on a continuous two-riser landing and the entry has a visible soffit and jamb returns. North and south piers project 0.23 m ahead of the side brick. Glass sits 0.53–0.59 m behind the side pier noses. The dates of removal or replacement of individual through-window air conditioners remain unknown.

### Comparison rounds

1. Four baseline frames exposed the repeated pale panes, shallow entrance and false windows around the northwest corner. The registered wall angles identified two successive returns. A **full scene** scan also found 366.59 m² of same-facing surfaces near (726.4, 11.4, 1288.9) despite the original isolated model passing.
2. Rebuilt the pier modules, returns and entry. The first game comparison still had sky-bright glass in the recessed entrance and broad white-looking panes on the south ground floor. Darkened the recessed panes, subdivided the lower sashes and carried the landing continuously through the arcade. Trimmed the service-wall junction to eliminate its 0.03 m² overlap.
3. Inspected all four final views under the game lighting, including both lane directions into the building. The final west soffit, lighter jambs, deeper sash shadows, louvred service detail and separate brick fields read at street height. The fixed-camera pairs are in `game/.renders/galbraith-front-sides-update.jpg`. The independent northwest comparison is in `game/.renders/galbraith-northwest-source-match.jpg`. Model views 8–11 reproduce the four updated frames at 960 × 717.

The W2 camera was fitted to four corner points and three west pier heads. Eye (693.65, 1.73, 1264.47), target (740.54, 9.43, 1301.11), horizontal field of view 55.98°. RMS image distance is 6.0 px over those seven manually picked points. Two held-out pier heads miss by 8.5 and 3.2 px. The held-out foot of the loading return misses by 13.6 px. The north and south lane review cameras are pedestrian inspection angles. Materials remain lighting estimates. Vegetation, foreground neighbours and the post-2019 forecourt contribute to the remaining differences.

`node game/tools/check-building.mjs "Galbraith Building"` returned 9,328 triangles, 14 material groups and zero overlap groups. The City-viewer scan `__harness.zfight([722,-0.1,1275,800,31,1347])` returned `[]`. The full game passed `npx --no-install tsc --noEmit` from `game/`. Galbraith and its transitive dependencies also passed an isolated check using the same compiler options.


### South image attribution and occlusion

Pixel coordinates use the top-left of the stored image as (0, 0).

* **S1, 960 × 717.** The blue plaque at approximately x=295–390, y=347–396 reads “Engineering Annex / 11 King’s College Road.” The dark brick entrance, projecting bay and receding side wall on the left belong to the Annex. Its baked footprint spans X=772.5–816.1, Z=1348.7–1368.5. The light façade at the right edge is foreground. The narrow, receding strip at roughly x=755–797, y=342–516 is too foreshortened to register to a specific Galbraith wall. The distant blue building above the lane is also unidentified here. S1 supplies street context only and contributes zero pixels to the Galbraith geometry measurements or coverage count.
* **Archived August 2025 scan, 800 × 729.** The camera is south of Galbraith looking north at its south elevation. At the upper storeys a clear sample lies at x=385–605, y=305–440. Lower paired openings are visible at x=386–568, y=448–568. A short base ribbon can be seen at x=375–486, y=584–606. The frame narrows between Cumberland House on the left and the Annex on the right. The van hides the lower-right base. The separate glazed strip at the far right is outside the credited interval.
* Intersecting those pixel rays with the outer City wall of part 856, using the recorded 75° horizontal field, 25° pitch and 2.5 m eye, gives approximate horizontal extents. Rounding **inward** gives X=764–775 for upper bays, X=764–772 for lower openings and X=764–768 for the base. The camera calibration and occluding edges limit these estimates. For a single line common to the visible upper, lower and base samples, use only (764.00, 1343.853) → (768.00, 1343.812). The 53.753 m overlay length describes inherited coverage.

### Independent reference photographs

The four files in `map-pipeline/reference/photos/galbraith-building/web/` are unmodified 960 px Commons thumbnails of B Sutherland’s 2011 photographs. The architect’s image is linked for comparison. No photographic pixels are used in game materials.

| ID and local file | Evidence | Source and terms |
|---|---|---|
| W1 · `entrance-2011.jpg` | Entry columns, recessed door screen, divided glazing, sash units | [B Sutherland, 5769843799](https://commons.wikimedia.org/wiki/File:Galbraith_Building_(5769843799).jpg), author-applied Public Domain Mark as documented on Commons |
| W2 · `northwest-2011.jpg` | Camera match, stair sash, brick grille, loading door, near west piers | [B Sutherland, 5770384438](https://commons.wikimedia.org/wiki/File:Galbraith_Building_(5770384438).jpg), author-applied Public Domain Mark as documented on Commons |
| W3 · `west-bays-2011.jpg` | Whole upper west bay count and northwest corner from farther back | [B Sutherland, 5769834751](https://commons.wikimedia.org/wiki/File:Galbraith_Building_(5769834751).jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |
| S1 · `south-lane-2011.jpg` | Engineering Annex identification and lane context only. Zero Galbraith wall metres credited from this photograph. See the south image attribution above. | [B Sutherland, 5769827745](https://commons.wikimedia.org/wiki/File:Engineering_Annex_(5769827745).jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) |

The current frontcourt elevation confirms the four entry bays, dark door screen and updated steps. Its architect documents the landscape renewal and sculpture relocation. The U of T archive credits Page and Steele and dates the building to 1960. [gh3* project and elevation](https://www.gh3.ca/work/uoft-galbraith-landscape) · [U of T Archives exhibit](https://exhibits.library.utoronto.ca/exhibits/show/engineering-buildings/galbraith-building)

Existing lane captures `st_2020-10_h164_p25_1.jpg` and `st_2025-08_h342_p25_1.jpg` document which parts of the inherited north and south work can be seen. The new geometry uses the City shell, independently photographed façade system and existing model rhythms. The historical handoff's seven-storey guess predates the City registration.

## 25 November 2026 · Galbraith whole-building handoff

The released west entrance now has a walkable, four-bay undercroft. In the gh3* 2000 × 1160 plan, three pier centres span about 187 pixels and two registered bays span 9.148 m. The rear face sits about 135 pixels behind the pier line. This fixes the pier-centre to screen depth at 6.60 m and puts the leading paving edge about 14.2 m forward. The clear width is 17.73 m. Depth from the projecting pier nose to the screen is 7.23 m. The earlier 1.17 m value used the nose as its datum. [Photographs, drawing, authorship and camera controls](../photos/galbraith-building/frontcourt/photo-handoff.md)

| Elevation | Reviewed extent and remaining gaps |
| --- | --- |
| West porch | Views 12–15 cover the 18.30 m four-bay span, two double-leaf door sets, fixed outer lights, sign band, fascia, soffit and back plinth. Each exposed cheek has 5.97 m of checked run, approximately Y 0.87–5.78. The frontal, oblique and contractor photographs establish the arrangement. Cheek finish, door divisions, fixture dimensions, individual riser heights and precise paving slopes remain estimates. |
| West shoulders | North Z 1295.30–1302.78 and south Z 1321.076–1329.60, Y 1.63–6.50. The model carries the lower sash rhythm and lighter basement divisions beside the entry. Shrubs obscure the basement ends. The contractor view resolves the light-framed south ribbon better than the north. Wall credit excludes both basement strips. |
| Northwest returns | Rechecked W2 and registered view 9. The 15.07 m stair return and 5.53 m service return retain their earlier limits. The loading opening belongs to this corner. The roof edge, grille and door dimensions still have the uncertainties recorded above. |
| North lane | View 10 and the October 2020 packet show the paired upper strips and dark infill. Keep the 14.00 m interval X 765–779. The packet leaves the outer ground bays unresolved. |
| South lane | View 11 and the August 2025 packet support X 764–775 upstairs, X 764–772 at the lower openings and X 764–768 at the base. The signed doorway in Sutherland S1 belongs to the Engineering Annex. The far glazed strip lacks an independent part identification. |
| East and courtyard | NE/SE overviews show the adjoining massing and courtyard at roof level. Street-level evidence for these faces is still missing. |

**Renderer review.** Views 12 and 13 reuse the researcher's registered fits at 1500 × 1001 and 1500 × 1004. Approximate 14/15 px control residuals are from that fit. View 14 reproduces the 1280 × 850 sidewalk baseline. View 15 looks along the door screen at a 2.56 m world eye from inside the porch. The second render pass reduced the speckle on the cheeks and paving, added large slab joints and varied the transom glass. The close photo still shows stronger interior reflections, warmer light and finer granite edges. The exact grade, tactile studs, sculpture and planting are outside this geometry review. The streetscape pole interrupts the frontal game view. All four overview images include the surrounding city. [Matched before/after](../photos/galbraith-building/frontcourt/galbraith-court-comparison.jpg) · [Returns and inside](../photos/galbraith-building/frontcourt/galbraith-court-returns.jpg) · [Four overviews](../photos/galbraith-building/frontcourt/galbraith-court-overviews.jpg)

**Gameplay and checks.** Ordinary City mode carried the player from X 717 through the former wall at Z 1310 to X 732.12, where sustained forward movement met the rear screen. Eye height settled at 2.565 m. The starter car drove 49.14 m south and 49.02 m north along St. George. On a separate approach into the porch the original vehicle wall stopped its centre at X 724.43, and the player exited. TypeScript passed. The model checker found 9,926 triangles, 24 material groups and zero overlap groups. The ordinary-scene scan returned an empty array for [710, 0.04, 1295, 733.2, 6.51, 1330]. All eight vehicle-access checks passed. Four local review entries each resolve to one registered wall and camera. The coordinator rechecked the repaired Soldiers' Tower registrations during the release. [Walking trace and cameras](../photos/galbraith-building/frontcourt/galbraith-court-checks.json) · [Player view](../photos/galbraith-building/frontcourt/galbraith-court-walk.jpg) · [Drive results](../photos/galbraith-building/frontcourt/galbraith-court-drive.json)

**Coordinator file set.** Copy the Galbraith building model, new court geometry controls, and the Galbraith hunks in the shared massing and walking code together. The Wilson wall-strip helper now accepts the clipping interval and lintel height; Wilson still supplies its original interval and 4.02 m lintel. Galbraith clips only the matching west edge of City part 854. Part 856 supplies the southern extension of the facade. The central map and saved project are coordinator-owned. [Building geometry](../../../game/src/fp/buildings/galbraith-building.model.ts) · [Court dimensions and collision](../../../game/src/fp/galbraithCourt.ts) · [City shell](../../../game/src/fp/massing.ts) · [Wall clipping helper](../../../game/src/fp/wilsonPassage.ts) · [Gameplay integration](../../../game/src/fp/main.ts) · [Building-local reviewed intervals](../photos/galbraith-building/checked-coverage.json)
