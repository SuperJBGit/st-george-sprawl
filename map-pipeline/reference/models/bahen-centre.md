# Bahen Centre - model log

## 2026-11-24 - Round 1 against Earth "from S" (camera re-fitted)
Camera: view 4 re-fitted to B1's four roof corners (residual < 4 px). The original URL values (212 d, 344 h, 72 t)
were the requested ones, not Earth's final camera. Heights below come from projecting candidate points through the
fitted camera and matching the Earth pixels (estimates, about +-1.5 m). City lidar gives one 38.2 m part for the whole
south complex (MAX 38.2), so nothing there can be taller than ~38.2 m.

Sheets: `game/.renders/compare_bahen_S_fit.png`, `game/.renders/bahen_S_fit_stack.png` (Earth above, game below).
Roofs don't matter (user); only walls/façades.

Feedback (proportions first):
1. **Front (SW) drum B7 is far too short.** Earth: its top rim sits about one storey below B1's roof line and it has
   ~10 storeys of window bands. Game: 30 m. Set ~37.5 m (stay under the City max 38.2). The rear drum B6 likewise
   reaches roughly B1's level (its fan units sit just under B1's parapet line): ~36-37 m.
2. **B7 is a half-drum, not a full cylinder.** Curved face to the west/south-west, flat face on the east side with a
   full-height vertical glazed strip (narrow glass column, ~4-5 m wide) and a fan box on top at the east end. Its plan
   extent in the image is ~1.7 m further west than the game's drum.
3. **West block is stepped, not one 25 m box (B8).** Front (south) part ~21 m (about 6 storeys); behind it a taller
   part ~28-29 m (about 8 storeys) whose front wall is roughly 8-15 m north of the south face (z ~1325-1335).
   The south face's west edge is ~2 m further west than the game's (x ~591).
4. **West-block façades are a louvred grid, not ribbon windows.** Light cream/grey: regular vertical mullions
   (~1.5 m spacing) with dense horizontal sunshade louvres across each floor, glass behind reading mid-grey.
   Same treatment on the upper (back) part's south face.
5. **West-block base:** the bottom ~2 storeys of the front part are solid cream masonry with a few small square
   punched windows (~1.2 m), not glazing.
6. **Drum window bands:** ~10 bands, each a continuous horizontal strip of small square-ish panes with cream
   spandrels between (game's bands are too few and too pale blue).
7. **Narrow block east of the drum (B5's south end):** tall cream wall with a single stacked column of punched
   windows on its south face; reaches ~33-36 m (game 31 m).
Not judged from this view: north, west and east faces (Earth N/NE/W/E captures pending), ground-floor entrances
on the south side (hidden by the Koffler roof).

## 2026-11-24 - Round 2 (items 1-7 implemented, 3 render rounds)
Stack: `game/.renders/bahen_S_stack_r4.png` (Earth above, game below). zfight over [585,-1,1245,700,45,1370] = []; tsc clean.
1. Heights: B7 37.5 m, B6 36.5 m, B5 35 m (all under the City max 38.2). Done.
2. B7 is now a half drum: semicircle r 8.4 about (626, 1354.5) facing west (1.6 m further west than before), plus straight
   sides to a flat east face at x 629.4 (moved from 627.6 so the east side reads as wide as in Earth), with a full-height
   glazed strip (4.5 m wide, white mullions every 1.1 m, transoms per storey) and a fan box on top at the east end. Done.
3. Stepped west block: front part 591-616 x 1333-1353.6 at 21 m, back part 591-616 x 1317.5-1333 at 28.5 m (west edge now
   x 591, ~2.3 m beyond B1's west face). Done. Split z (1333) and heights are estimates (+-1.5 m).
4. Louvred grid (grey glass, mullions ~1.5 m, 4 sunshade slats per 3.5 m floor, cream) on the front part's south and west
   faces and the back part's south (above the front roof) and west faces. Done.
5. Two solid cream base storeys (7 m) with small 1.2 m square windows (2 rows). Done.
6. Drum bands: 10 dark blue-grey bands (1.5 m) with cream spandrels per drum (was 7 pale). Partly: they read as strips
   from the facets only; no individual panes or mullions.
7. B5 south end: 35 m, one column of 8 punched windows (1.2 x 2.2 m) at x ~632. Done; the column's x position is a guess.
Still off: louvre reads flatter and bluer than Earth's pale cream/grey texture; the B5 south-end window column spacing and
width unverified; drum bases are hidden by the Koffler roof in both; B6 is still a full cylinder (not checked against other
views); north/west/east faces not judged.

## 2026-11-24 - Round 3 feedback (lead review of bahen_S_stack_r4.png)
Massing now reads right: drum heights, half-drum, stepped west block. Remaining, from the same Earth "from S" view:
1. **West block split is too far north.** Earth's lower roof is shallow (about 25 px deep vs the game's 45 px) and the
   upper block's south face shows ~85 px tall vs the game's 45 px. Move the split to z ~1342 (front part ~1342-1353.6)
   and lower the front part to ~19.5 m. Keep the back part ~28.5-29 m.
2. **B1 south façade is not uniform slits.** Visible part (east of the drums): from x ~650 to the SE corner (677.3), a
   framed louvred curtain-wall panel (vertical mullions plus horizontal sunshade bands, like the west block's grid)
   from ~13 m to ~32 m; above it a plain cream band to the parapet. From x ~636 to ~650 the wall is plain cream with
   a few small windows. West of the drums is hidden in this view: leave it as it is.
3. **B5 narrow south block** reads ~1.5-2 m too tall: set ~33.5 m.
4. Louvre grids read bluish: make the slats and mullions cream (#e6dfd0-ish) and the glass behind mid-grey, so the
   face reads pale cream with a fine grid, as in Earth.

## 2026-11-24 - Round 3 result (1 render round)
Stack: `game/.renders/bahen_S_stack_r5.png` (Earth above, game below). zfight [585,-1,1245,700,45,1370] = []; tsc clean.
1. West-block split moved to z 1342; front part 19.5 m, back part 28.5 m. Done (lower roof now shallow, upper south face taller).
2. B1 south: slits kept only west of x 636; x 636-650 plain cream with 3x3 small 1.2 m windows (positions are guesses);
   x 650-677.3 framed louvred panel 15.8-32 m (starts at 15.8 not 13 because the atrium roof hides/occupies the lower part),
   plain cream band above to the parapet. West of the drums unchanged. Done.
3. B5 35 -> 33.5 m (south-end window column respaced 4.0 m, top at 32.4 m). Done.
4. Louvre slats/mullions now cream (#e6dfd0 / #e2dbca) over darker mid-grey glass (#6f7479). Done.
Still off: louvre contrast/texture only judged at this resolution; B1 south x 636-650 window layout and the 15.8 m panel start are estimates.


## St. George Street frontage review, 24 November 2026

The east entrance at **40 St. George Street** opens beside Koffler at the south end of the low street wall. The projecting two-storey glazed room occupies the **north jamb** of the door bay. The front of the canopy crosses the doors. Its steel name fascia hangs below the glass. The seven-bay office front is further west, behind the podium. Diamond Schmitt completed Bahen in 2002. [University project record](https://updc.utoronto.ca/project/bahen-centre/) · [TSA gallery and architect credits](https://torontosocietyofarchitects.ca/buildings/bahen-centre-for-information-technology-university-of-toronto/)

### Reference register

| ID | View and use | Credit and terms |
|---|---|---|
| P1 | Northeast from St. George, 20 January 2006. Counted structural bays, narrow side lights, blue high lights, recessed screen, end of upper wing and north stair screen. The truck hides the arcade. | Sabrerider, own work, [Bahen Front View](https://commons.wikimedia.org/wiki/File:Bahen_Front_View.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). |
| P2 | Across St. George, 24 March 2008. The entrance doors, overhead glazing, two-storey box, exposed intermediate floor, narrow glazed south corner and square podium opening can be distinguished. | Nayuki, [Bahen Centre and Ken Ho’s fast food truck](https://commons.wikimedia.org/wiki/File:Bahen_Centre_for_Information_Technology_and_Ken_Ho%27s_fast_food_truck.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). |
| P3 | Doorway, 17 May 2017. Glazed leaves, kick plates, push rails, steel ribs, independent sign and granite pier. The event banner occludes part of the left jamb. | Raysonho @ Open Grid Scheduler / Grid Engine, own work, [IWOCL2017](https://commons.wikimedia.org/wiki/File:IWOCL2017.jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/). |
| P4 | Along the podium from the north, 18 May 2017. Glazed box return and floor edge, brick reveal over the first punched window, shaded storefront, stair and accessible approach. | Raysonho @ Open Grid Scheduler / Grid Engine, own work, [EngineeringScienceBahenBuilding](https://commons.wikimedia.org/wiki/File:EngineeringScienceBahenBuilding.jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/). |
| A1, A2 | Existing web2 (elevated southeast) and web5 (winter entrance) used privately to register the cameras and review the hierarchy. A1 shows the secondary south glazing and the lower north wing. A2 separates the canopy leading edge from the sign. | A1 Tom Arban, courtesy of Diamond Schmitt. A2 credited courtesy of Diamond Schmitt. The delivered JPG contains four original game renders. [TSA gallery](https://torontosocietyofarchitects.ca/buildings/bahen-centre-for-information-technology-university-of-toronto/) |

The [Waterloo architectural case-study gallery](https://w.tboake.com/sustain_casestudies/bahen_gallery.html) identifies the oblique glass shading devices and distinguishes them from the metal louvres on other faces. Photo pixels are absent from the model materials and the review sheet. The geometry inputs for this pass were the City roof rings, the OSM outline and P1–P4. The older Earth-based work on the other wings retains its historical provenance.

### Dimensions and changes

* **Survey constraints.** The east edge of the 38.20 m City mass is (677.30, 1317.52) to (677.23, 1295.59), length 21.93 m. The 13.00 m part ends at (686.71, 1317.40), beside the separate atrium polygon with maximum 14.93 m. The latter extends to x 688.06–688.08 and z 1323.52 beside Koffler. Its roof extent and the inset OSM door-side footprint describe different levels. The north wing reaches 20.40 m. The City return has a 2.15 m plan step at the north end of the tower. [Toronto 3D Massing, Open Government Licence – Toronto](https://open.toronto.ca/dataset/3d-massing/) · [OSM way 141691917, © OpenStreetMap contributors](https://www.openstreetmap.org/way/141691917)
* **Office front.** Seven primary bays across five floors replace a six-by-six uniform blue grid. Structural posts are 0.21 m wide on 3.10 m centres. Floor rails and posts stand about 0.60 m in front of the glass. Each bay contains a narrow side light, vision pane, opaque sill band and small blue upper light. Head at 32.80 m under the continuous buff parapet. The street-end module turns the south corner. The nearer north flank steps into a slotted stair screen with a through-opening at the head. The lower north wing carries four bays across two rows.
* **Street wall.** The lower glass now sits 1.05 m behind the upper wall. A real soffit spans over the granite arcade. The brick face has cut reveals, a grouped northern ribbon and a 7.00 × 7.15 m screen with three stacks of eleven tilted blades. The boxed room projects 1.20 m beyond the main podium face and 4.06 m beyond the door plane. Its street width is 3.04 m, with a floor edge at 9.42 m and cap at 13.70 m. All glass is modelled with the current kit’s opaque reflective material.
* **Entrance.** Four 1.08 × 2.42 m glazed leaves on a 0.72 m landing, four 0.18 m rises, separate inclined handrails and a sloping side approach. The independently framed glass canopy extends 4.06 m over the steps. Its leading edge is about 5.1 m above grade. The black name band hangs lower and back from that edge. The letters are original mesh strokes. The aperture positions, door sizes, reveals, glass depths, access slope and attachment details are photo-scaled estimates.

### Lit render review

Review sheet: `game/.renders/bahen-st-george-update.jpg`. The left column uses the original module (14,763 triangles, 24 material batches). The right uses the revision. Both columns use the same two fitted poses, fixed canvas sizes, sun, environment and shadow settings in the current model harness. The elevated camera uses a 40 m foreground clip. The entrance comparison uses the normal 0.20 m near plane. One foreground tree (692.15,1324.09) was omitted in both temporary entrance renders so the four leaves and canopy are visible, as in the winter reference. Gameplay foliage is unaffected.

1. **Baseline.** In A2 brick filled the doorway and storefront behind the columns. The steps ended at a blank wall. In A1 the luminous box masked the entrance width, and a uniform grid hid the narrower window units and floor depths.
2. **First revision.** The first lit render exposed the four doors, but the blades read too light, the intermediate floor disappeared in the glass and the canopy edge sat too low. Thinner support tracks and 24 mm blades with darker undersides, recessed panes around the slab, a continuous canopy lip and a higher outer edge restored those silhouettes. The northeast check exposed the missing pierced stair screen on the near return.
3. **Final.** In the 900 × 676 elevated view the seven roof, grid-head, parapet and soffit controls project within **6.1 px RMS** of the privately inspected A1 crop. The tower SE roof target is (166,54), projected (165,53). The southern podium soffit target is (286,500), projected (282,492). In the 800 × 533 entrance view the nine door, canopy, oriel and sign controls project within **19.0 px RMS**, down from 30.2 px before the last camera fit. Near canopy tip target (125,164), projected (132,164). North oriel underside target (531,310), projected (507,291). These are residuals against calibration points. View 9 provides a separate northeast check on the tower and stair return.
4. **Checks.** The final model checker reported 22,465 triangles, 32 material groups and zero overlap groups. Live scans returned `[]` for the building [585,−0.1,1245] to [692,41,1365] and the street frontage [674,−0.1,1278] to [692,38.25,1324]. The checker tests same-facing overlaps between different meshes/materials at its default 0.02 m² triangle-intersection threshold. Full project TypeScript check passed.

### Reviewed map segments

The (x,z) endpoints and labels below match the registered model for **Bahen Centre for Information Technology**. They describe the elevations visible in these views. The close glazing, canopy and podium are different planes.

| Exact registered label | Start → end, game metres | View and evidence |
|---|---|---|
| B1 east (glass grid) | (677.30,1317.52) → (677.23,1295.59) | 1, 9 · A1, P1, P2. Upper floors only. |
| B1 east grid (south return) | (675.85,1317.545) → (677.30,1317.545) | 1 · A1, P2. Corner module only. |
| B1 east grid (north return) | (677.23,1295.59) → (670.12,1295.60) | 9 · P1. Visible upper cheek and dark vertical strip. |
| B1 north stair screen | (670.36,1293.44) → (662.18,1293.44) | 9 · P1. Upper openings and stepped head. |
| North wing (upper St George bays) | (677.23,1295.59) → (677.17,1279.40) | 1, 9 · A1, P1. Two rows above the podium. |
| Podium + entrance (St George) | (686.86,1314.81) → (686.73,1279.38) | 1, 2 · A1, A2, P1, P2, P4. Screen, brick and arcade. Trees obscure portions of the northern storefront. |
| Entrance oriel (street face) | (688.06,1317.85) → (688.06,1314.81) | 1, 2 · A1, A2, P2, P4. Two glass storeys. |
| Entrance oriel (south return) | (684,1317.85) → (688.06,1317.85) | 1, 2 · A1, A2, P2. |
| Entrance oriel (north return) | (688.06,1314.81) → (686.86,1314.81) | 9 · P1, P4. Short projecting cheek. |
| Atrium entrance and suspended canopy | (684,1323.53) → (684,1317.85) | 2 · A2, P2, P3. Steps, four leaves, fascia and overhead structure. |

**Open questions.** The projected north underside of the oriel is still about 30 px from its A2 target. The City file measures roofs and gives no surveyed door plane, actual canopy fixings or stair dimensions. The kit glass hides the occupied rooms and the louvers look denser or lighter with view direction. The northeast photograph supports the screen openings but does not reveal the structure behind them. A measured entrance section and a leafless northern storefront photograph would resolve the largest remaining uncertainties.


## Russell Street end and St. George sidewalk, 24 November 2026

**Russell Street.** The north wall of world footprint 645 (OSM way 141691917) is reached across the south sidewalk of Russell, now Ursula Franklin Street. The historical May 2019 intersection view includes the projecting modern Bahen wing, the retained house toward St. George and the steam plant chimney farther west. The architect’s site plan in web3 locates the north volume and garden. The earlier “North wing” line ran diagonally through the building. Its replacement follows the 13.87 m north face of City part 960. The façade steps on either side and the return into the garden follow the City roof survey. The height where each roof projects over the ground footprint is an estimate. [University site description](https://updc.utoronto.ca/project/bahen-centre/) · [Architect’s site plan, TSA](https://torontosocietyofarchitects.ca/buildings/bahen-centre-for-information-technology-university-of-toronto/)

| Run | Game (x,z) endpoints | Height and evidence limit |
|---|---|---|
| Russell main face | (665.38,1251.60) → (679.25,1251.58) | 0–20.40 m. Corrected shell; four inherited glazing bands remain provisional. |
| Russell west jamb and stepped end | (665.38,1251.60) via (662.88,1251.90) → (656.89,1250.42) | 0–20.40 m. City plan breaks only. Opening counts and grade are unresolved. |
| Russell east return | (679.25,1251.58) via (679.26,1254.79) and (679.81,1254.79) → (679.83,1261.18) | 0–20.40 m. Surveyed step in the cheek. Cladding and windows await an independent elevation. |
| Garden-side low return | (680.19,1262.90) → (662.91,1262.70) then (662.60,1271.29) | 0–14.10 m, City part 959. The higher part 960 steps back to (679.29,1261.83) → (661.75,1261.86). A separate lower roof now meets the turn. The camera shows the relief chiefly at the east end. Ground openings behind the house remain unresolved. |

**St. George Street.** The glazed oriel’s metal skirt now extends below the glass sill at 5.26 m to a continuous soffit at 4.62 m, over the original (684.00–688.06,1314.81–1317.85) envelope. The old soffit stood at 5.06 m. Its new underside faces the walking camera. The glazed canopy at (684.00,1323.53) → (684.00,1317.85) projects 4.06 m, rising from 3.91 to 5.09 m. It has six separate 24 mm lower skins and closed leading ends on the seven steel ribs. The six entrance-adjacent storefront panels have a head transom from 3.220 to 3.275 m at the recessed glass line, approximately (685.81,1314.81) → (685.77,1304.20). These depths and heights are photographic estimates. The canopy suspensions, tree-covered bays and full northern shopfront remain open.

At the fixed A2 winter camera, the north underside control moves from (507.36,290.88) to (508.35,309.74) against (531,310). Error falls from 30.41 to 22.65 pixels; the remaining error is almost entirely horizontal. P2 shows the oriel over the pier and the glass extending to the corner. Its street view does not establish a new survey position for the north jamb. The door plane, cap and two-storey glass sill retain their prior controls.

**Evidence packet.** [Geometry comparisons and licensed references](../photos/bahen-centre/north-and-st-george/). The PNG pairs show the pre-edit and revised Bahen triangles with the same perspective, model-only depth buffer and flat lighting. Each half has its native camera dimensions below a 28 px heading. They isolate geometry; a lit staging comparison, campus obstruction check and live scene overlap scan are pending the coordinator’s renderer allocation.

| View | Eye → aim (x,y,z), game metres | Horizontal field / pixels |
|---|---|---|
| 2, winter entrance | (695.743,1.494,1326.279) → (673.504,11.261,1303.270) | 65.997°, 800 × 533 |
| 10, Russell sidewalk | (667,1.70,1233) → (667,8.8,1252) | 75°, 900 × 650 |
| 11, Russell driver | (689,1.30,1238) → (668,7,1254) | 70°, 900 × 650 |
| 12, St. George driver | (700,1.30,1336) → (686,4.8,1314) | 65°, 900 × 650 |
| 13, garden-side return | (688,1.70,1271) → (671,8.6,1263) | 80°, 900 × 650 |
| 14, historical identification camera | 43.6605996, −79.3969912; eye 2.50 m, heading 200°, pitch 10° | 90°, 800 × 775 historical screenshot including interface |

View 1 retains its elevated A1 fit and now declares its 900 × 676 crop. View 9 remains the independent St. George northeast angle. The two additional packet photographs are scaled copies of the existing Commons references. P2, **nayuki-st-george.jpg**, Nayuki, 24 March 2008, shows the entrance face and pier above the food truck. P3, **raysonho-entrance.jpg**, Raysonho, 17 May 2017, identifies the four-leaf entrance and the canopy framing beside Koffler. Their source and licence links are in the reference register above. The historical panoramic imagery was used for identification only. No photo was applied to the mesh.

TypeScript passed; the full Bahen model yielded 22,412 triangles, 33 material groups and zero overlapping face groups in the offline checker. The City segments and the preliminary Russell glazing should remain distinct in the central review. No new stretch is proposed as photo-checked at grade.

### Staging lit review, 24 November 2026

Eight [ordinary scene pairs](../photos/bahen-centre/north-and-st-george/) were captured on port 5184. Each JPEG has the pre-edit Bahen on the left and the revised Bahen on the right. Each pair uses the same scene, perspective, lighting, near plane and vegetation. Views 1 and 9 add the elevated and northeast controls to the six street and garden views in the camera table. View 9 uses 900 × 675, with eye (726.53,1.70,1262.549), aim (703.002,10.256,1284.238), and horizontal field 40.085°. The building-wide [live overlap result](../photos/bahen-centre/north-and-st-george/lit-overlap.json) was empty at the 0.02 m² threshold.

* **Russell.** Views 10, 11 and 14 show the main glazing ending at the plan break and the two stepped cheeks reading separately from the sidewalk and eastern approach. The May 2019 identification photo shows a narrow upper opening, a projecting glazed bay and a more articulated low base. Four similar horizontal bands remain an evident mismatch. The revised footprint and 20.40 m roof are ready for integration. Russell fenestration and grade-level detailing remain open for an independently licensed frontal or oblique reference.
* **Garden.** In view 13 the neighbouring brick house conceals most of the 14.10 m return. The geometry-only pair records its exposed step; the ordinary scene confirms the occlusion. No photographic coverage credit for that lower wall.
* **St. George entrance.** In view 2 the lower metal edge reads below the glass sill and the store transoms are visible behind the first columns. The winter photograph resolves the oriel corner and canopy through leafless branches. Summer foliage in the ordinary scene masks much of the door bank and canopy. The model-only view resolves the fascia and rib ends for comparison with P2 and P3. The residual at the north underside control is 22.65 px. View 12 shows the approach and continuous arcade; the nearest tree masks the canopy from the driving lane.
* **Independent angles.** The seven-bay tower remains visible in elevated view 1. A foreground building covers part of the podium. View 9 is obstructed at its registered pose with the standard near plane and provides no additional frontage credit.

Ready for central integration with the above review limits. The eight lit pairs supersede the earlier pending status.

## Whole-building review · 24 November 2026

The [capture manifest](../photos/bahen-centre/north-and-st-george/whole-building-review.json) stores the exact cameras, eye heights, aims, horizontal fields, raster sizes and live scan. Four true-compass diagonal overviews and seven street views came from a single ordinary staging scene. The overviews inspect massing and neighbour occlusion. Street headings below are approximate grid directions; the registered vectors in the manifest replay them exactly.

**New source.** The architectural case study identifies the College approach between Fields and Koffler in the plan (fig. 4), shows the east return beside the retained house (fig. 6), distinguishes a design rendering (fig. 8) from the built drum (fig. 9), and shows the Russell upper openings and glazed projection (fig. 25). The screen and granite arcade in fig. 12 identify the east podium despite the caption grouping it with west-facing treatments. Fig. 13 shows the narrow north clerestories paired with lower punched lights. The south-facing stepped louvre wall and door bank are visible beside the curved drum in the bottom-left frame of figs. 12–15. Image credits: Diamond Schmitt for figs. 4 and 8; Nathaniel Lloyd for figs. 6, 12–15; Dynamic Graphics Project for figs. 9 and 25. The case study is linked for comparison. None of its illustrations is redistributed or sampled for materials. Geometry uses the City roof rings, the existing model and estimated openings. [Case study, pp. 3, 5, 7 and 13](https://www.tboake.com/sustain_casestudies/edited/Bahen-Centre.pdf)

**References checked.** Existing TSA web1 is the College lane photograph looking north, web2 is elevated southeast, web3 is the plan, web4 a section and web5 the winter entrance. P1–P4 cover the St. George frontage. The May 2019 panorama identifies the Russell corner. Existing Earth N, NE, E, S, SW and W images are historical massing checks. A focused search for the College approach, south drum, Fields courtyard and service elevations led to the Waterloo study. The Fields Institute architect’s project describes its own courtyard; the Fields entrance, rainwater channel, Koffler brickwork and steam chimney were excluded from Bahen’s façade work. [TSA gallery](https://torontosocietyofarchitects.ca/buildings/bahen-centre-for-information-technology-university-of-toronto/) · [Fields project](https://thomaspaynearc.com/project/the-fields-institute/)

| Observer | Actual faces, current review and limits | Useful missing street photograph |
|---|---|---|
| N | **Part visible.** View 10, Russell sidewalk facing south. The 13.87 m principal north plane carries a high slot, projecting lower box and glazed base. West jamb has separate upper glazing. Fig. 25 crops the grade. | Opposite the wing on Russell/Ursula Franklin, face south and include the pavement and both jambs. |
| NE | **Part visible.** View 14 locates the north face and east cheek against the tower behind. View 17 checks the two upper rows on the cheek and the vertical glazed corner. The house and street trees screen the lower return. | From the east sidewalk of St. George opposite the house, face west in leaf-off conditions. |
| E | **Matched**, east entrance, visible canopy edge and arcade as bounded in the preceding St. George review (P2–P4 and web5, view 2). **Tree obstruction** over doorway and canopy underside in normal summer lighting. | Beneath the canopy at the top landing, face east for the fixings and underside. |
| SE | **Part visible.** Web2 and view 1 show the east office face and upper south corner. Koffler screens the atrium base. The east-west atrium’s interior brick wall belongs to Koffler. | From the south court beside Koffler, look northwest toward the atrium exterior. |
| S | **Matched construction, provisional extent.** View 15 looks north through the College lane at the six curved glazing rows and recessed ground floor on B7. Web1 and fig. 9 establish the band count. Recess depths and the few openings around the flat flank are estimates; the photograph’s upper open side and thin masonry fins still differ. | At the court end of the College lane, look north then northeast for the return and entrance jambs. |
| SW | **Part visible.** View 16 checks the south entrance and stepped B8 screen behind Fields. The upper and lower louvres share the existing kit. The source shows deeper screens and darker inset glazing. The rear drum B6 is a separate volume with **no street source** establishing its bay count. | From the Fields court’s west side, look northeast toward the joint between the two drums. |
| W | **Neighbour obstruction.** Historic west aerial supports the position of B8 and B1. The Huron frontage and neighbouring roofs conceal the lower west service face. Fig. 12 shows the east arcade. Existing west shell retained. | From the public Huron-side approach, look east along the service lane at the west end; capture only what the lane exposes. |
| NW | **Part visible.** View 18 checks the high B1 north openings, independent of the separate Russell wing. Fig. 13 shows the repeated slot and offset square light. The steam plant obscures the lower run and the far west return. | From the accessible Russell-side lane west of the plant, look southeast at the tower’s west/north corner. The upper courts also lack a street-level source. |

**Dated provisional runs.** The following are editable estimates as of 24 November. Checked construction refers only to features named in the table. The south court source poses are approximate and have no pixel-fit error estimate.

| Geometry in game metres | Source, estimated heights and outstanding mismatch |
|---|---|
| Russell (679.25,1251.58) → (665.38,1251.60), and west step (663.58,1250.90) → (659.49,1250.91) | Fig. 25 and City 960. Slot sill 16.65 m, lower box 4.15–10.45 m, jamb glazing 16.2–19.4 m. Box projection, base width and mullion locations provisional. View 10 resolves the openings separately. |
| East return (679.83,1261.18) → (679.81,1254.79) and corner to (679.25,1251.58) | Fig. 6, City 960. Two repeated upper office bays, 13.15–20.22 m, and glazed edge 2.64–20.16 m. The game trees cover much of the lower opening in view 17. The garden beyond remains on the existing shell. |
| B7 curve about (626,1354.5), radius 8.4 m, from (626,1362.9) round the west side to (626,1346.1) | Web1 and fig. 9 show the southern and southwestern portions. Six 1.58 m vision bands from sill 8.25 m at 4.05 m pitch; 5.70 m soffit, recessed glazing and supports. Continuation behind the curve is provisional. The landings, column count and rear drum were not matched. |
| South louvre wing (591,1353.64) → (616,1353.64) | Study courtyard photo and City shell. Four estimated door/transom modules occupy x 607.20–615.52, y 0.09–6.68 m. Small punched lights sit west of the doors. The court grade, lighting, stair and neighbouring landscape still differ. |
| North B1 service face (653.1,1293.45) toward (593.3,1293.5) | Fig. 13 and City 956. Six 8.98 m modules; four rows at 21.20–35.47 m. The photograph shows the repeated motif across a subset. Its extension across the six modules and row heights are provisional. The lower service wall is unresolved. |

**Validation.** TypeScript passed. The offline model check counted 24,691 triangles, 33 material groups and zero overlapping-face groups. The ordinary city scan returned zero hits across (585,−0.1,1245) to (692,41,1365). Four diagonal inspection photographs, street comparisons and the manifest are in the [Bahen review packet](../photos/bahen-centre/north-and-st-george/). The previous Russell four-band finding and ten-band description of the front drum are superseded by this dated pass.

## 2026-11-25 · Russell projecting bay and St. George return

The Dynamic Graphics Project photograph on printed page 1 (PDF page 3) and Nathaniel Lloyd's Figure 1 on printed page 2 (PDF page 4) show the corner beyond the earlier Figure 25 crop. The skirt below the projecting glass, the recessed upper light and the pale piers at grade distinguish the north-facing Russell bay. The short horizontal opening around the corner belongs to the east-facing St. George return. The study photographs have no verified exposure date here. [Waterloo case study](https://www.tboake.com/sustain_casestudies/edited/Bahen-Centre.pdf)

On Russell, X676.65 to 672.30 at Z≈1251.58, the skirt occupies Y3.20–3.81, projecting glass Y3.81–7.65 and recessed upper glass Y7.84–10.45. Projection of 0.68 m, pier widths and sill heights are estimates. On the St. George cheek the short slot spans Z≈1255.44–1257.86 at X≈679.82, Y0.79–1.43. Corner glazing steps from an inset lower light at Y2.65–4.60 to a projecting upper assembly at Y4.75–20.16. These are provisional extents. Trees screen the lower cheek in view 17. The two photographs establish its placement more securely than its depth.

Before/after pairs in the [comparison folder](../photos/bahen-centre/north-and-st-george/) are street-v10 / corner-1125-v10, street-v14 / corner-1125-v14 and street-v17 / corner-1125-v17 (JPG). View 10 best resolves the now separate glass levels and base piers. View 14 retains the corner silhouette on the approach. View 17 shows the exposed end of the low opening between trees. A new independent pixel fit of the historical approach was not obtained. Exact camera poses, image sizes and live scan bounds are in [corner-1125-poses.json](../photos/bahen-centre/north-and-st-george/corner-1125-poses.json). Eye heights are 1.70, 2.50 and 1.70 m respectively.

TypeScript passed. The model scan counted 24,737 triangles, 33 material groups and zero overlapping-face groups. The ordinary game scan returned zero hits inside (585,−0.1,1245) to (692,41,1365).

## 25 November 2026 · Russell elevation, owner portrait re-review

[Private full portrait, matched earlier and corrected game, plus the north sidewalk](../photos/bahen-centre/north-and-st-george/russell-portrait-comparison.jpg) · [Inset brick and soffit detail](../photos/bahen-centre/north-and-st-george/russell-brick-comparison.jpg) · [Waterloo study, architectural and May 2019 approach comparisons](../photos/bahen-centre/north-and-st-george/russell-walking-comparison.jpg). The owner supplied both private reference frames. Photographer and exposure date are unknown. The portrait row preserves all 640 × 956 pixels; its second row uses the same crop in all three frames. Keep the private comparisons in the review packet. All game materials are procedural.

### Registration and visual controls

The main white plane carries the strip and display and faces Russell. From the northeast, the St George glass corner and the recessed office fins appear to its **left**. The glazed reveal, separate western wall and upper projecting glass are on its **right**. Lloyd's leaf-off Figure 1 shows the retained house south of the corner on St George, between modern volumes. The brick building at the right of the head-on Russell inspection lies in the steam-plant direction. Tom Arban's elevated frame supplies St George context, with Russell at its far right. The foreground corner of that photograph is a different end of the building. [Lloyd study, Figures 1 and 25 and DGP Quick Facts](https://www.tboake.com/sustain_casestudies/edited/Bahen-Centre.pdf) · [Arban/Toronto Society of Architects](https://torontosocietyofarchitects.ca/buildings/bahen-centre-for-information-technology-university-of-toronto/).

For the whole portrait, view 19, fix eye at a plausible 1.70 m and solve camera X/Z, yaw, pitch and focal length against the City wall endpoints. Fit controls were the main north parapet corners (341,192) and (481,240), their two grade intersections (344,526) and approximately (499,512), the two east office roof/jamb intersections (234,234) and (293,205), and the far upper step (537,249). The last control had reduced weight. The western grade pick is uncertain behind people/planting. Unweighted RMS is 5.6 pixels per coordinate, with the largest single residual about 13 px at that grade pick. Fitted eye (711.890,1.70,1214.523), target (692.614,2.394,1237.500), true heading 203.85°, pitch +1.33°, horizontal FOV 42.703°. The centre ray passes through the intersection approach. Independent plan checks place the St George / Ursula Franklin (historic Russell) centreline junction (701.6,1235.5) near pixel (118,558), and the north crossing centre near (363,593), in the foreground roadway. These provide an orientation check. The lamp, foliage and paving geometry differ; their pixels were excluded from the camera solution.

View 10 points along positive game Z (true 163.85°), about 40° from the source bearing. Its 1.70 m eye at (667,1233) lies inside the north edge of the 7.6 m road. View 22 is the separate public **sidewalk** inspection, (669,1.70,1229.50), about 5.9 m north of the centreline and 2.1 m beyond the carriageway. The existing May 2019 registration looks at 200° with a 90° horizontal FOV from a different position. Its smaller apparent building is a framing difference. It is useful for intersection identification, with a weaker façade fit. [Earlier cameras](../photos/bahen-centre/north-and-st-george/russell-before-poses.json) · [Final cameras including the two detail views, sidewalk and ordinary scan](../photos/bahen-centre/north-and-st-george/russell-after-poses.json).

### Geometry verdict in game metres

| X/Z run | Before, correction and sign-off limits |
|---|---|
| Main north wall (679.25,1251.58) → (665.38,1251.60) | The unbroken concrete shell carried surface-mounted windows. The brick plane now ends at Y2.14 over a recessed base. Its cut upper strip spans X677.47–667.63 and Y16.38–17.89, with 0.52 m reveal to the back and a separately jointed lintel. The older strip was 8.60 m wide; the corrected opening is 9.84 m. Sign off on its placement, long proportions, separate head and shaded reveal. Reveal depth is estimated. The head-on source does not establish additional openings in the pale field. |
| Display on the same wall, X677.11–672.09 | The old opaque 4.35 m box plus flush upper light read as two blue rectangles. The new 5.02 m opening runs from Y2.84–10.14. At Y7.39 it steps from the recessed upper pair to three clear lower faces, a framed interior and projecting tray. Projection is estimated at 0.78 m. Upper left of the opening now lands around (366,364), close to (367,365) in the portrait. Sign off on the step and footprint within the visible opening. Interior contents are unresolved. |
| St George corner (679.26,1254.79) → (679.25,1251.58) and adjoining office bay to (679.83,1261.18) | The original single opaque panel had a few horizontal bars. The corner now has a transparent skin, inner glazing, separate landing edges and mullions. The adjacent office fins step behind it in the matched approach. Sign off on the visible sequence and storey rhythm. The lower pedestal and landing depths are provisional. |
| Western part of Russell, X665.38–656.89 at Z1250.42–1251.60 | Restored the dark vertical recess, separate lower pier wall with its two lights, broad upper glass and projecting end light with a soffit. Figure 25 (DGP) is the clearest independent view of the band above Y15. Trees, the pole and the neighbouring brick structure screen parts of the lower and westernmost termination. Sign off on the exposed order of these elements. The west cheek, glass projection and lower continuation remain provisional. |
| Grade beneath main plane | Front piers stand ahead of dark, set-back glazing. In the winter study and portrait, people, street furniture and tree trunks interrupt the bases. Sign off on the continuous soffit datum and alternating pier/recess arrangement. Individual pier widths and concealed back wall remain estimates. |

The owner's close-up shows thin, pale running-bond units. The specified longBrick material now covers Bahen's formerly pale opaque masonry, including intervening brick piers. Extension to faces without a masonry close-up is an assumed finish and adds no checked interval. Cast frames, heads, soffits, roofs and paving retain distinct finishes. The kit uses world-metre planar UVs. On these vertical planes V increases with height, the beds run horizontally and alternate rows offset half a brick. The shared 1.024 m tile has sixteen courses and three units across. In the 916 × 552 detail from the **same portrait eye**, view 21, the bed repetition measures approximately 15 px against 13 px in the supplied detail; the dominant horizontal unit repetition is roughly 57–60 px against 62 px. This is a same-feature scale check. The source close-up has its own unknown lens and angle. The rendered beds slope about 0.30 px/px in this perspective versus 0.23 in that photograph. The jamb meets the lintel near (205,158) in both. Lighting leaves the north face darker than either supplied photograph and the game glass has fewer reflections. The taller background roof at left also reads roughly 35–40 px high in the portrait registration. These differences remain open.

TypeScript passed. Model check: 25,677 triangles, 43 material groups, zero overlap groups. Final ordinary scene scan returned zero hits across (585,−0.1,1245)–(692,41,1365). The screen captures use unaltered scene lighting and street objects. No whole-wall coverage entry was added.
