# Wallberg Building · 184 College Street

The first checked overlay covers the south face of the eastern projecting entrance pavilion. The number 184 and the three-line Wallberg Memorial Building inscription identify the entrance in SimonP’s photograph. U of T identifies the building as a 1949 design by Page & Steele and lists both 184 and 200 College Street for engineering departments. The photo shows all three bays at 184.

## Registration and scale

| Item | Basis |
| --- | --- |
| South face, west to east | City massing part 866, game (x,z) (819.36,1424.99) to (837.54,1424.99), length 18.18 m, outward +z |
| Independent footprint check | OSM way 1464898602, corresponding corners near (817.6,1425.1) and (836.5,1424.8) |
| Height | City part mean roof 15.16 m, part maximum 20.66 m. The fitted entrance cornice is approximately 15.3 m high. |
| Bay centres | 4.31, 9.09 and 13.87 m from the west edge. Fitted spacing 4.78 m and outer opening width 3.65 m. |
| Camera | Game eye (811.38,1.364,1439.94), aim (818.597,4.147,1433.018), horizontal field 35.717 degrees. Estimated from a single image. |

In the 960 × 1280 reference, the left and right ends of the three opening heads lie near (247,70)/(436,181), (486,211)/(637,294), and (666,315)/(782,379). Fit the oblique view, repeating bay pitch and head width to these points with the City width, roof and an estimated 1.45 m landing as scale constraints. The control-point fit was about 3.5 pixels RMS per coordinate. This describes the fit at the openings, not survey accuracy. The overlay front sits 0.48 m ahead of the City face to accommodate recessed glass. Jamb depths, glazing divisions in shadow, baluster profiles and step dimensions are approximations. The 2007 source does not establish present-day door hardware or accessibility arrangements.

## Render checks

The saved sheet shows the reference, generic massing, and overlay from the same fitted camera. Both game panels are captures from the Three.js model harness with the same surroundings. The first pass filled too much of the stone bays with glass. The second pass narrowed each window pair to 2.50 m, strengthened its centre mullion, darkened the glazing, added door pulls and kickplates, and extended the landing beneath the threshold. The stone and glass still have more uniform lighting than in the photograph. The model omits the waste bin, fine hardware, and vegetation specific to the 2007 view.

Final static check: 2,032 triangles, eight material groups, zero overlap groups. TypeScript passed with no emit.

## Sources and attribution

- SimonP, *Wallberg Building.JPG*, own work, 12 September 2007. Wikimedia Commons lists CC BY-SA 3.0. The stored JPG is the 960 px Wikimedia rendition. The evidence sheet resizes it and adds labels. The photograph and its resized panel retain CC BY-SA 3.0. [File and licence evidence](https://commons.wikimedia.org/wiki/File:Wallberg_Building.JPG) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)
- University of Toronto Libraries, [Wallberg Memorial Building](https://exhibits.library.utoronto.ca/exhibits/show/engineering-buildings/wallberg-memorial-building). University of Toronto Engineering, [department addresses](https://www.engineering.utoronto.ca/about/departments-divisions-institutes-centres/).
- Contains information licensed under the Open Government Licence – Toronto. [City of Toronto 3D Massing](https://open.toronto.ca/dataset/3d-massing/). Footprint cross-check © OpenStreetMap contributors, [ODbL attribution](https://www.openstreetmap.org/copyright).

## 24 November 2026 · College and St. George extension

The City rings supply the registration. The long west face, southwest corner, the two breaks at the 200 pavilion and the three 184 bays identify the correct building in the obliques. The corresponding OSM geometry is `world:2273`, way 1464898602, edges 40–51. Its simplified southwest corner is (723.5,1424.0), the west pavilion corners are near (750.8,1425.6) and (770.2,1425.7), and the 184 pavilion is near (817.6,1425.1) to (836.5,1424.8). These are independent plan checks. The overlay follows the City ring coordinates used in the renderer.

- `city:867` supplies the St. George face, west College range, 200 pavilion and first 4.94 m of the central setback. Measured spans are 33.62 m, 28.12 m, 1.38 m for the 200 west return and 18.31 m for the 200 front. The roof part is 16.85 m mean and 24.40 m maximum.
- `city:865` continues the central setback to X 804.90. The part is 18.03 m mean and 24.27 m maximum. `city:866` continues the setback past that point and supplies both 184 pavilion corners and the College-facing shell east of 184. Its mean is 15.16 m and maximum is 20.66 m. The lidar maxima include higher features. The authored canopy edges use the visible stepped profile, with approximate tops at 17.58 m, 17.70 m and 18.07 m over the west range, 200 and the central range.
- The north edge near (818.11,1382.70) to (831.28,1382.77) adjoins the separately named D. L. Pratt Building in the City bake (`city:874` and Wallberg `city:875`). The Engineering Annex (`city:858–860`), Cumberland House (`city:71`), and Lassonde Mining (`city:895`, west limit X 902.80) are separate footprints. Building identities also follow the university’s engineering map. [U of T Engineering buildings map](https://www.engineering.utoronto.ca/wp-content/uploads/sites/28/2015/03/EngineeringMap2009.pdf)

### Source packet and replay

All image sizes refer to the uncropped comparison rendition. The photographs inform geometry, dimensions and colours. Materials are generated in the game. The two new Wikimedia renditions are in the Wallberg packet. The noncommercial Flickr photograph is linked from its source and can be viewed beside the render.

| View | Reference and provenance | Registration and visibility |
| --- | --- | --- |
| 0 · 960 × 1280 | SimonP, 12 September 2007 per Commons, CC BY-SA 3.0. [Photo and licence](https://commons.wikimedia.org/wiki/File:Wallberg_Building.JPG) | Original 184 camera and façade geometry. The far left strip also shows upper brick on the pavilion’s west return. At the far right only a short section of the east range’s roof and top wall clears the trees. |
| 1 · 1024 × 683 | Can Pac Swire, 24 April 2020, CC BY-NC 2.0. Flickr 1024 px rendition. [Photo](https://www.flickr.com/photos/18378305@N00/49814564668/) · [Licence](https://creativecommons.org/licenses/by-nc/2.0/) | Eye (682.809,1.373,1451.936), aim (701.385,3.676,1444.891), horizontal FOV 39.438°. Fitted to the southwest parapet and base, the 200 west step in plan and the far pavilion edge. The near controls agree within about 10 pixels. The distant transition around 184 is foliage-obscured and was only a low-weight alignment check. The first two central bays show lower glazing. Trees and a shelter cut across the remaining lowest row and part of the 200 entrance. |
| 2 · 960 × 640 | Canmenwalker, 2022, CC BY 4.0. Wikimedia 960 px rendition. [Photo and licence](https://commons.wikimedia.org/wiki/File:St._George_St_passes_through_the_UofT_2022.jpg) | Eye (715.675,3.301,1440.419), aim (711.431,2.969,1420.877), horizontal FOV 79.621°. Anchored to the north end of the historic parapet and to the southern stone bay cross-checked in view 1. The southwest corner is outside this crop. The northern base is partly obscured by plantings. |
| 3 · 960 × 640 | Dillan Payne, 12 October 2026, CC BY-SA 4.0. Wikimedia 960 px rendition. [Photo and licence](https://commons.wikimedia.org/wiki/File:College_Street_at_St_George_Street_in_Toronto,_October_12_2026_(03).jpg) | Eye (706.696,3.459,1433.025), aim (726.203,4.993,1437.165), horizontal FOV 65.438°. Approximate fit using the west range’s upper bay centres and the 200 west return. The upper bands, open canopy underside, separated windows in the west range and the projecting 200 return are visible. The tree canopy covers most of 200 and the eastward continuation. |

The 2026 Wallberg Street View image in the local packet was reviewed for orientation. The authored geometry uses the licensed photos above and the City rings. Payne’s opposite-end view near University Avenue has tree cover across the westward building line and supplies no clear east-wall tie point. The 184 east return, the central continuation from X 804.90 to the 184 return, the east range beyond the short roof strip, the north returns and the Pratt connection need closer licensed views.

```powershell
node game/tools/capture-building-views.mjs "Wallberg Building" 0 1 2 3
```

### Candidate coverage for shared review

The endpoints below are (x,z) in game metres. This batch adds approximately 121.4 m of plan intervals, including the upper-only runs. For a partial-height or obstructed area the note delimits the review. Use view 0 also to check that the added west return and distant cornice do not alter the existing 184 face.

| Registered façade label | Candidate endpoints | View | Review target and limits |
| --- | --- | --- | --- |
| St. George Street · west elevation | (724.71,1390.22) → (724.78,1423.84) | 2, 1 | Six three-storey bays, pale plinth and southern tall stone panel. The planting masks parts of the ground band. The roof addition is modelled only on the last 7.87 m toward College, shown in view 1. |
| College Street · west recessed range | (724.78,1423.84) → (752.90,1423.84) | 1, 3 | Six bays, including the wide corner panel, stacked openings, plinth, cap and metal soffit. The canopy and framing depths are estimated. |
| College Street · 200 pavilion west return | (752.90,1423.84) → (752.90,1425.22) | 3, 1 | Short west-facing brick leg and cornice, around Y 1.10–15.30. |
| College Street · 200 entrance pavilion | (752.90,1425.22) → (771.21,1425.22) | 1 | Three deep stone bays, recessed entrance assembly, landing, stairs and side balustrades. The shelter and branches obscure part of the entry and lower ironwork. Door divisions and step depths are estimated. |
| College Street · range between 200 and 184 | (771.21,1423.38) → (804.90,1423.37) | 1 | Five upper stone recesses, cap and canopy. The lower authored section ends at (787.26,1423.375), after the first two bays. The remainder starts at Y 5.86. |
| College Street · 184 pavilion west return | (819.36,1423.415) → (819.36,1424.940) | 0 | Brick strip at Y 10.25–15.18. The tree covers the lower wall. |
| College Street · cornice east of 184 | (841.68,1423.13) → (846.48,1423.13) | 0 | Top brick and cap at Y 14.53–15.99. The foreground trees hide the lower openings. The photo dates to before the roof addition. |

The west and southwest runs use measured bay counts and estimated widths, sill heights and reveal depths. The 200 and middle ranges use stone-lined cavities with explicit heads and undersides. Roof cladding and canopy ribs are simplified. Wall surfaces use approximately 0.52 m of forward clearance from the baked shell. The estimated photo fits and finished model should be compared in the shared renderer at the four registered sizes.

Model-only check on the current project files passed with 7,092 triangles, 16 material groups and zero overlap groups. Sampling 51 points per new registered run gave a maximum plan residual of 0.001 m against the baked Wallberg rings. All four replay entries carry the verified comparison sizes. TypeScript and the coverage check passed. Shared-render review still needs the photo comparison and the scene-wide surface check in game bounds `[723,0,1389,848,21,1431]`.

### Shared photo QA

The first shared v0–v3 batch had zero scene overlap groups at a 0.02 m² threshold in the bounds above. It showed the following differences.

| View | Compared features and correction |
| --- | --- |
| 0 | The three 184 heads, inscription, foreground stair and balcony fronts retain the first checked model's silhouette. A sliver of generic window texture remains on the west return. The roof cap east of 184 starts mid-wall, leaving a gap just beyond the pavilion. Tucked the upper west-return skin toward the original checked corner and extended the east cap behind the pavilion so the photographed visible interval can be reviewed. |
| 1 | The three recesses at 200 and the west-range bay count line up. The recesses look shallow and the glazing is much brighter than the source. The modern roof reads as smooth white strips with exposed patches of City texture at the turns. Deepened the 200 stone reveals, strengthened the window perimeters, darkened the glass and modelled the roof in grey horizontal courses with an open ribbed canopy. |
| 2 | The six St. George upper bay centres align across the visible stretch, including the wider southern stone bay. The lower part of that bay reads as separate panels in the render. Joined those panels with continuous stone jambs, matching the same construction around the College corner. Trees and the signal mask some of the lower façade. |
| 3 | The near west window rhythm and historic parapet run into the 200 projection. The roof underside lacked the narrow repeated open frames shown by Payne. Modelled closer joists and continuous edge rails, and extended the roof panels over the short west return. The foliage limits the lower return and entry comparison. |

The corrected model-only check returned 8,512 triangles, 19 material groups and zero overlap groups. A subsequent project typecheck and the shared coverage validator passed. The first shared scene check applies to the first capture.

### Round 2 handoff

The four `review-r2-vN.jpg` views confirm the original 184 face and nine additional intervals covering 113.18 m in plan. Each record carries the exact endpoints, replay index and verified height band in [checked-coverage.json](../photos/wallberg-building/checked-coverage.json). The 184 face corresponds to the existing shared record. [Round 2 scene check](../photos/wallberg-building/scene-check-r2.json) reports zero groups at the 0.02 m² threshold for bounds `[723,0,1389,848,21,1431]`.

- **Views 1 and 3.** The three upper 200 recesses and the historic brick return read correctly at the projection. The west College bays and the central upper recesses retain their spacing. The muted glazing reads darker and flatter than the photographs. The new roof cladding and underside show the ribbed profile. A visible break at the 200 roof turn remains pending, and the roof addition is outside the credited height bands. Foliage and the shelter limit the 200 entry, balustrades and stair, the last low bays of the west range, and the central lower rows. Those portions remain pending.
- **Views 2 and 1.** The St. George upper bay grouping and the continuous stone jambs at the southern bay match. View 1 supplies the southern end cropped out of view 2. The planted plinth and the far north margin remain outside the credited band and interval.
- **View 0.** The 184 entrance reads as in the earlier check. The short visible cornice to its east now reads continuously. A residual sliver of generic City window texture remains near the west return, so the credit there covers only the visible blank brick patch. The roof strip’s lower masonry, foliage-hidden eastern windows, 184 east return, and the central continuation to 184 remain pending.

### Continuous principal elevations · round 3

The model traces the College-facing edge from the southwest corner at (724.78,1423.84) to the Alumni Gates corner near (869.93,1423.21). From there King's College Road separates Wallberg from Lassonde Mining. Wallberg's exposed east edge goes north 19.47 m to (869.97,1403.74), where the City ring turns west. The nearest X on the separately named Lassonde Mining part is 902.80. At the back, D. L. Pratt abuts a separate north wing near Z 1382.7. Cumberland House and the Engineering Annex have their own footprints. The north-facing rear wings and northward St. George return are a separate assignment.

| Principal run | Baked registration | Geometry applied |
| --- | --- | --- |
| St. George Street | City 867, (724.71,1390.22) to (724.78,1423.84) | Six staggered brick window columns with the tall stone corner panel, continuous plinth and three basement openings toward College. |
| College west range and west pavilion | City 867, (724.78,1423.84) to (752.90,1423.84), then (752.90,1425.22) to (771.21,1425.22) across the 200 front | Six west-range bays and plinth lights. The 200 stair follows the broad landing cheeks in the original plan at about 12.85 m wide. Current stair depth and ironwork remain estimates. |
| College centre and inner returns | City 867/865/866, (771.21,1423.38) to (819.36,1423.37) | Ten full-height recessed stone stacks and aligned plinth lights. Approximate centres from the west end are 3.18 m plus nine pitches of 4.63 m. Added the blank 200 east return and extended the 184 west return to the plinth. |
| 184 entrance | City 866, (819.36,1424.99) to (837.54,1424.99) | The checked front is retained. Both sidewalls meet the recessed ranges. A small corner face bridges the straight authored 184 edge to the 10 mm skew in the City ring. |
| College east range | City 866, (837.54,1423.13) to (869.91,1423.13) | Seven bays, modern dark paired sash, separate upper surrounds, lower stone panels, a continuous tall frame at the corner, and basement openings. The first six centres are spaced at 3.90 m from a 3.07 m offset. The last is 28.05 m from the start. Read from the original plan and checked in the 2018 perspective. |
| King's College Road | City 866, (869.93,1423.21) to (869.97,1403.74) | Three bays at 4.12, 9.62 and 15.12 m from College. The licensed oblique resolves the two near upper bays and the historic plan supplies the north bay position. |

The June 1950 RAIC journal printed p. 194 provides Warner Bros.’ main-entrance photograph and The Photographic Survey’s aerial. Page & Steele’s first-floor plan on p. 195 resolves all ten central positions and the seven College east and three King’s College Road openings. Page 196 shows entrance and interior views. The historic sources establish primary masonry, proportions and basement rhythm. The 1993 Henry Street photograph shows the 184 door and nearby lower opening arrangement before the latest alterations. [RAIC Journal, June 1950, pp. 194–196](https://dalspace.library.dal.ca/bitstreams/a00e3d83-6fd5-472f-b60c-9f919fc4549f/download) · [City report p. 31, figure 10, Archives Series 1465 File 179 Item 53](https://www.toronto.ca/legdocs/mmis/2023/ph/bgrd/backgroundfile-234459.pdf#page=31)

Muskan Sethi’s 2018 winter view establishes the east range’s modern sash subdivisions and the separate upper surrounds over brick. The 1949 Archives view resolves the basement lights, continuous pale plinth and stone panels below the main-floor sash through the portions screened in 2018. Camera 4 uses the uncropped 800 × 533 modern image. Camera 5 uses the uncropped 800 × 514 archive image. Photographs remain linked at UTL. [U of T Libraries, Past and Present Views](https://exhibits.library.utoronto.ca/exhibits/show/engineering-buildings/wallberg-memorial-building/past-and-present-views)

Camera 6 matches the 960 × 640 Wikimedia rendition of 松林 Ｌ’s 26 October 2007 Alumni Gates photograph. It establishes the east corner width, the two southern King’s College Road upper openings, and portions of the limestone near ground. A gate pier and tree mask farther portions. U of T’s 2021 planning sheet shows existing lower masonry in an image of the proposed southeast addition. The proposal is useful for locating the corner and independently checking the masonry below the eave. As-built rooftop massing, canopy and fin details require a current source. [Alumni Gates photograph](https://commons.wikimedia.org/wiki/File:Toronto_IMG_0946_(1776397824).jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) · [Sustainability Lab planning report, printed p. 3](https://governingcouncil.utoronto.ca/system/files/agenda-items/20210311_AB_05.pdf#page=9)

### Principal façades · final comparison and photo gaps

Round 5 captures use the seven registered cameras. Views 4 and 6 show the revised corner recesses, darker heads, broader sash rails and projecting sill bands. The east cornice and corner line match the winter reference within the approximate camera fit. Game glazing is darker and more uniform. View 5 supplies the long window rhythm and the original masonry at the 200 east and 184 east cheeks. View 0 confirms that the added brick corner bridge covers the former City texture sliver at the 184 west joint. Views 1 and 3 show the enlarged 200 stair and the western bays. View 2 confirms the St. George sequence. The freestanding Alumni Gates are outside the façade trace.

All 4,938 rays in the seven-run continuity check hit authored geometry at Y 0.55, 1.7, 4, 7.8, 12.1 and 14.85 m. A separate 8 mm scan near each pavilion end hit all 1,008 rays at the four street-storey heights. The round 5 scene check reports zero overlap groups at the 0.02 m² threshold within `[723,0,1389,872,21,1432]`. These checks establish the sampled geometry continuity. The [local checked coverage](../photos/wallberg-building/checked-coverage.json) records the exact photo-reviewed height bands. Its east range includes the previously separate short `cornice east of 184` record.

| Pending modern detail | Where to take a photo |
| --- | --- |
| 200 door, landing, stair and thresholds | Across the 200 entrance on the clear side of the shelter, roughly (762,1438) looking north. Take a close oblique from the entrance sidewalk showing both stair cheeks, the rail and the door base. |
| Central lower sash and basement, especially X 787.26–804.90 | Along the north College sidewalk inside the tree line, around (796,1433) and (812,1433), facing north. Include the plinth in a second overlapping photo. |
| Bases of the 200 west return and both 184 returns | Immediately beside the returns around X 752.9, 819.36 and 837.55. Photograph below the canopy and show the sidewall from the plinth to the front corner. |
| East College plinth details and current east rooftop profile | Near the Alumni Gates, take a low west-facing sidewalk view of X 837.54–869.91, then take the full east roof from across College near (887,1453). Include the corner and any visible rooftop fins or canopy. |
| King's College Road lower rows and third bay | From the Lassonde side of King's College Road north of the Alumni Gates, around (893,1409) looking west. Frame the wall from Z 1403.74 to 1423.21 from grade through the eave, with a separate view of the northern bay. |
| St. George plinth and north strip below Y 6.42 m | From the St. George sidewalk opposite (724.71,1390.22), approximately (711,1396), looking east. Shoot obliquely beneath the foliage toward College to show all basement lights and the end of the brick face. |

### Continuous street elevations

The City outline gives 145.13 m projected along College Street from St. George to King's College Road. The two projecting entrance pavilions add four short sides to the street-level check. The pedestrian-height scan in the earlier model hit authored geometry at 322 of 581 College positions and zero of 78 positions along King's College Road. Generic window rows were visible through the centre and eastern ranges. The revised scan also caught a narrow vertical seam immediately east of 184, where the new wall stopped short of the pavilion.

Run `node game/tools/check-wallberg-frontage.mjs` from the project root. Sample spacing is at most 25 cm at game heights 0.55, 1.7, 4.0, 7.8, 12.1 and 14.85 m. The basement pass found gaps around the inset sashes and below the 200 west return. Recessed metal frames and a continuous stone base now cover those openings. The revised geometry covers every sampled position on the three streets and all four entrance returns (4,938 ray hits). This measures physical coverage in front of the opaque City shell. The individual wall records give the locations and heights that also passed a photographic comparison.

[Whole College elevation](../photos/wallberg-building/college-elevation-current.jpg) · [Earlier College elevation](../photos/wallberg-building/college-elevation-before.jpg). The long-lens inspection uses a camera at (797.35, 10, 3000) looking toward (797.35, 10, 1424), with 5.68° horizontal field of view and a 1,560 × 310 image. The depth clip of 1,570–1,620 m cuts through foreground streetscape for inspection. The later image also has distance fog disabled. Use the seven photo cameras for ordinary street-level viewing.

### Westbound views and entrance ceilings

Looking west past 200 College exposed a vertical strip of the stock City windows. The projecting City wall extended past the authored brick at a join. The City faces touching the modelled street walls now have plain masonry backing, including their mitred ends. The rear service wall keeps its existing material. Both the 184 and 200 College entrances have closed soffits, trim backs and end caps, with the gaps between the open canopy joists preserved.

With the local game running, use `node game/tools/check-wallberg-views.mjs` from the project root. It isolates visible pixels from the original Wallberg material in the full scene. It found 2,531 such pixels before the repair in the close westbound view and zero afterwards across 23 westbound positions and nine entrance, oblique and overhead views. The rear wall is a positive control. `node game/tools/check-wallberg-frontage.mjs` separately checks the facade coverage and the undersides. [Westbound view before and after](../photos/wallberg-building/westbound-join-comparison.jpg).
