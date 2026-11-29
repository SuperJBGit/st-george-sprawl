# Sandford Fleming Building

## North sash and masonry joints · 2026-11-24

The October 2020 Galbraith Road front view (`st_2020-10_h164_p25_1.jpg`) shows two vertical mullions and one transom per glazed opening, giving three lights across. The model has seven ground-floor sashes and a roll-up door in the second bay from the east, with eight sashes in each upper row. Bay centers are 4.60 m apart. The ground sashes are 3.10 × 4.35 m with the transom centered 54% up the opening. Upper sashes are 2.80 × 2.70 m with the transom at 72%. These are model dimensions.

Measured in view 0 at the reference size of 800 × 729 px, with rows counted from the top:

| Transom center | Photo row (approx.) | Render row | Residual |
| --- | ---: | ---: | ---: |
| Ground floor at x = 301 px | 585 | 572 | 13 px high |
| Middle floor at x = 470 px | 361 | 356 | 5 px high |

The north brick wall now has 24 arch-shaped openings. Its triangulated face measures 384.95038 m², matching the wall rectangle minus the outer arch outlines. The plinth ends at the roll-up opening, and the piers terminate at the adjacent jambs and courses. The stepped wing and east end have separate vertical spans for bases, piers and cornices. The model checker went from five overlap groups to zero (8,964 triangles, 14 material groups). TypeScript passed and all four saved cameras rendered.

The north transom residuals include camera alignment as well as sash placement. The east doorway and base are partly obscured in the May 2021 and August 2024 views. The canopy position, rounded southeast end and courtyard elevations remain unresolved. The south and west faces retain the City massing.

## King’s College Road approach · 2026-11-24

This pass adds the east rotunda, its two shoulders, and the visible upper north return to the current City-mode model. The checked Galbraith Road geometry and existing northeast pavilion are still built by their original functions. The overlay still retains the City shell and rooftop blocks.

### Plan and identity

The world footprint is `world:48`, OpenStreetMap way `13403180` in the project extract. The exact baked name is **Sandford Fleming Building**. The street-facing geometry follows the City 2025 shell in `city:855`, with `city:848` giving the low northeast wing and the outward plan edge at the base of the north shoulder. The low southeast block `city:849` delimits the other end of the south shoulder. The taller `city:850` and `city:853` pieces are interior/roof massing.

Three controls for the arc are the north spring near `(851.71, 1300.18)`, the apex `(861.20, 1310.64)` and the south spring at `(850.00, 1321.18)`. City edges 15–45 and OSM edges 18–30 track the outward curve. The baked City curve approximates a 10.5 m radius near the centre. The built skin uses a 10.94 m radius from `(850.72, 1310.69)`. A wider moulding reaches 12.43 m at the upper projection. The 19.77 m coping approximates the City part’s 19.52 m average roof. The 29.98 m lidar extreme represents higher massing behind the approach.

The north shoulder runs along the outward lower edge `(851.71, 1300.18) → (851.58, 1289.40)`. Its skin is held 0.47 m outboard of that edge through the upper façade to clear the overlaid low piece. Above y = 10.34 m it turns west at the north setback, keyed to the `city:855` corner at `(849.72, 1287.80)`. The superposed City pieces make the exact upper setback depth uncertain. The south shoulder follows `city:855` edges 46–48 from `(850.20, 1332.00)` to `(850.00, 1321.18)`, stopping at the start of the low southeast block.

The Galbraith Building uses `city:854` on the west at the shared seam near X = 799 m. Convocation Hall is across the plaza to the north. The separately named Mechanical Engineering Building starts east of the King’s College Road approach. The Engineering Annex and D. L. Pratt Building frame the south lane. The new mesh follows Sandford Fleming’s own road frontage and stays east of X = 845.2 m.

### Architectural pass

The Farley winter photograph sets the three portal axes, paired column rhythm, recessed upper sashes and silhouette. The centre window is approximately 1.94 × 4.18 m. The three low timber doors are 1.64 × 3.75 m with panel relief, stone reveals and steps. The column shafts have simplified bases, capitals and entasis. The curved cornice includes a downward-facing soffit at y = 16.27 m, fascia steps and simple dentils. The Jphillips23 close view shows those parts above the trees. The north shoulder’s stone entrance, high windows and return use Mutovkin’s oblique. The south shoulder uses the bay rhythm between the rotunda and the crop edge in Farley. Sill levels, widths, treads and course spacing are estimates. Branches interrupt the view of portions of the base and portals. [Per-side photo credits and licence links](../photos/sandford-fleming-building/sources.md)

### Shared render batch

```powershell
node --preserve-symlinks-main --preserve-symlinks game/tools/capture-building-views.mjs 'Sandford Fleming Building' 4 5 6
```

| View | Reference size | Eye → target (X, Y, Z), m | Horizontal FOV |
| --- | --- | --- | --- |
| 4, Farley frontal | 960 × 637 | (896.37, 2.02, 1313.49) → (866.42, 6.54, 1311.84) | 54.84° |
| 5, Mutovkin northeast oblique | 1024 × 768 | (868.12, 1.40, 1254.14) → (855.18, 6.49, 1281.21) | 54.51° |
| 6, Jphillips23 close view | 740 × 493 | (877.15, 1.90, 1308.71) → (847.23, 22.47, 1310.97) | 51.36° |

Views 4 and 6 are initial pinhole fits using the crown bounds and visible window or door points. View 5 is a coarse registration from the low pavilion corner, tall return and rotunda silhouette. The estimated corner and arc-edge projections can differ from the oblique photo by about 40 px. Views 0–3 retain their historical camera poses, with the actual 800 × 729 dimensions now registered.

Model-only check on the current source passed with 15,780 triangles, 22 material groups and zero coplanar overlap groups. Galbraith and Mechanical Engineering also passed in the same run. TypeScript passed. Model rays at all three arc axes reached the door panels at y = 1.9 m and recessed glass at y = 11.5 m. The upward ray at `(862.36, 14.0, 1310.69)` hit the exposed rotunda soffit at y = 16.27 m. All seven camera records resolved through the current game’s view registration and their JPEG dimensions matched.

The [candidate coverage file](../photos/sandford-fleming-building/candidate-coverage.json) gives exact plan chords, height limits and view indices. The progress-map matcher resolved all 11 records uniquely, totalling 49.50 m along the registered chords. All three new camera eyes are outside the baked City building footprints. Compared renders, full-scene flicker, tree occlusion and ground contact remain for the coordinator’s shared slot. The northeast wing transition is the least certain junction. The west abutment, courtyard, south lane, outer south wing and canopy stay outside this batch’s candidate intervals.

## Shared photo review · 2026-11-24

The first shared capture produced views [4](../photos/sandford-fleming-building/review-v4.jpg), [5](../photos/sandford-fleming-building/review-v5.jpg) and [6](../photos/sandford-fleming-building/review-v6.jpg) at their reference aspect ratios. The first [scene scan](../photos/sandford-fleming-building/scene-check.json) recorded zero groups at a 0.02 m² minimum in `(838, -0.3, 1268)–(875, 27, 1344)`.

- **View 4, Farley.** The crown silhouette and three portal axes line up closely. The model’s right-hand timber opening stood too tall, the stone portal surround was too thin and the stone base lacked the horizontal joints visible between the real doors. The large central sash sill was about 12 px too low. Shortened the doors, widened the surrounds, carried courses through the solid stone between the portals and raised the three upper sills by 0.37 m. The new sash has a high transom and a deeper hood. Game foliage crosses the central and south portals.
- **View 5, Mutovkin.** The first camera put the high roof corner at about (514, 83) instead of (552, 105) and showed too much pavement. The high wall had a misplaced, poorly visible doorway. The lower pavilion had a false flush door at its south end and a vertical gap at the northeast corner. Joined the north and east skins, added the source-visible lower window lights, and replaced the misplaced flush door with a stepped, recessed porch at the pavilion’s northeast corner. The smaller shoulder entry is farther toward the rotunda. The porch’s precise depth and relation to the City polygon are estimates. The high return’s rooftop backdrop has changed since the reference and the panel behind the northeast corner remains less specific than the old photo.
- **View 6, Jphillips23.** The close view confirms the overall band, recessed sash and double column rhythm. The initial shafts looked like stacked ashlar and the tops lacked Ionic scrolls. The new shafts have a continuous limestone finish, narrower paired spacing, and faces for the abacus and paired volutes. The projecting cornice retains its underside. The reference foliage hides the lower storey.

### View 5 revised camera

The fixed controls were sampled on the original model and the 1024 × 768 reference. The fit held the horizontal and vertical centre at the image centre and allowed eye, yaw, pitch and horizontal field of view to vary. The coping/cornice corners carried more weight than the portal, whose stone edge is less certain. The final 1.20 m eye is at the bottom of the allowed range and the model’s flat ground datum may contribute to that result. Photos and model share the same full-frame crop. Upper wing silhouette and doorway positions were also used to judge the fit. The far rotunda’s left tangent remains a holdout because the source foliage interrupts the visible outline.

| Control | Photo px | Initial projection px | Revised projection px |
| --- | --- | --- | --- |
| Low pavilion roof corner | (789, 147) | (791, 172) | (789, 152) |
| Low pavilion masonry corner near cornice | (789, 230) | (796, 251) | (794, 228) |
| High shoulder coping corner | (552, 105) | (513, 83) | (532, 101) |
| High shoulder cornice corner | (551, 149) | (506, 129) | (526, 143) |
| Smaller portal threshold | (479, 552) | (475, 576) | (502, 551) |

The replay eye is `(865.94, 1.20, 1256.53)`, aimed at `(854.45, 6.57, 1284.24)` with a 62.83° horizontal FOV. For the five controls above, the image-plane RMS went from approximately 35 to 18 px. The high coping corner remains about 20 px left of the source and the original portal threshold is about 23 px right. The smaller portal geometry was subsequently moved 0.80 m toward the rotunda. The projection figures above keep the fixed initial anchor.

The corrected source passed the model checker at 21,168 triangles and 23 material groups with zero overlap groups. TypeScript passed.

The first shared comparison supports five unchanged upper-wall intervals, totalling 21.36 plan metres. The building-local [checked coverage](../photos/sandford-fleming-building/checked-coverage.json) records the central rotunda crown and the visible north shoulder cornice and parapet, with height limits and replay views. All five records match uniquely under the shared map's resolver. The repaired columns, portals, northeast pavilion junction and high return await the corrected captures and scene scan. The three refreshed captures were requested as `review-r2-v4.jpg`, `review-r2-v5.jpg` and `review-r2-v6.jpg`.

### Round two shared comparison and setback trace

The refreshed captures are [4](../photos/sandford-fleming-building/review-r2-v4.jpg), [5](../photos/sandford-fleming-building/review-r2-v5.jpg) and [6](../photos/sandford-fleming-building/review-r2-v6.jpg). The [shared scan](../photos/sandford-fleming-building/scene-check-r2.json) returned zero coplanar groups at 0.02 m² in the same exterior bounds.

- **View 4.** All three portal axes read in the expected positions. The exposed north portal at screen right has its timber opening and threshold at the winter reference heights within a few pixels. Summer tree cover hides portions of the other two. The central sash sill now lines up within approximately 5 px. The exposed curved trim has the expected crown width and continuous parapet.
- **View 5.** The northeast corner seam is closed, and the recessed porch and three lower lights now separate the near pavilion from the tall shoulder. The revised roof corner is about (533, 102) in the render compared with (552, 105) in the reference. The porch opening is left of its photographed centre by roughly 65 px. The smaller shoulder door is close at threshold height, but its thin frame lacks the projecting stone head visible in the reference. The far tangent of the rotunda is still about 110 px too far right in this oblique, while the frontal and close captures confirm the crown's width. The oblique does not establish the hidden arc or its lower wall.
- **View 6.** Smooth shafts, caps, high transom, stone head and curved soffit are now individually legible. The exact stone profiles and the apparent parapet height in this very low camera remain approximate. The lower storey in this view is obscured.

The tall northeast arris from City part 855 is (849.72, 1287.80). Part 848 overlaps it at lower height, continuing to the pavilion corner and the east plane around X = 851.6 m. At the registered view 5 camera, the round-two coping corner projects near (532, 101). The unshifted City tall arris projects near (579, 121) at its own City height. The line between the exposed lower skin and the City tall arris brackets the photographed corner. The short high return was moved inward 0.91 m to X = 851.12 while its lower front joins the existing skin. The new position is an image-guided estimate within that setback, and retains the City's wall behind it. The smaller door moves 0.40 m toward the rotunda, with a stepped stone cap. The porch opening moves north and inward 0.58 m relative to the outboard overlay. Its lower timber leaves and dark upper glazing replace the blue sheet-glass appearance in round two.

### Round three and checked limits

The final fixes were captured with one instance of the project capture tool in [view 5](../photos/sandford-fleming-building/review-r3-v5.jpg) and [view 4](../photos/sandford-fleming-building/review-r3-v4.jpg). The shared Vite instance was serving the earlier source, so this capture used the current workspace through a local Vite instance. The [scene scan](../photos/sandford-fleming-building/scene-check-r3.json) found zero coplanar groups within the original bounds and threshold. TypeScript passed, and Sandford's model-only checker found zero overlaps across 21,238 triangles and 24 material groups.

The high coping corner now lands near (554, 105), close to the reference's (552, 105). The short inset still creates a visible break in the line approaching the corner, where the source shows a more continuous rise. The narrow shoulder doorway sits near the correct threshold, but its stone head remains about 20 px low in the oblique. Both areas stay outside the checked limits.

The pavilion porch now puts the dark arched opening and timber leaves within about 10 px of the source in view 5. Its front elevation is visibly recessed and the stairs meet the pavement. The side return's projection remains estimated. Credit applies only to the visible front segment from (852.84, 1271.96) to (852.84, 1269.60), at y = 0.68–5.47 m. That chord lies on the authored porch plane, with the adjacent pavilion registered to the City footprint.

The [checked coverage](../photos/sandford-fleming-building/checked-coverage.json) now contains nine records across 29.87 unique plan metres. It includes the demonstrated central rotunda upper bays and trim, the visible adjacent arc trim, the exposed north rotunda portal, the upper north shoulder extent, and the observed porch front. The portal is a separate height range within a previously credited plan chord and adds no plan length. The map resolver matched each record to a single chord and a sized camera. The hidden courtyard, west abutment, outer south wing and unexposed portions of the rotunda base lack checked coverage.

### Continuous front, smaller door cap and south lane

The last east-approach pass holds view 5's eye, aim and 62.83° FOV fixed. The upper north shoulder now runs in one plane from (852.18, 1300.18) at the rotunda to (851.12, 1287.38) at the visible corner. Its cornice members miter into the north return. The lower shoulder remains on the former projection, with the change of plane at y = 10.37 m behind the northeast pavilion. The new roofline removes the visible break before the tall corner. The [oblique comparison](../photos/sandford-fleming-building/review-r4-v5.jpg) puts the coping corner near (553, 104), against (552, 105) in the reference. The [frontal reshoot](../photos/sandford-fleming-building/review-r4-v4.jpg) confirmed the prior north shoulder interval from Z 1299.00 to 1291.30 and the rotunda.

The smaller doorway's cap rises from y = 6.12 m to 6.98 m. The new position projects near (478, 407) for a photo control near (478, 410–411), and the oblique comparison shows the corrected height. The threshold projects near (492, 551) against (479, 552). The door is still visually narrow in the oblique. The source confirms the projecting cap and its height, while its aperture width, reveal and underlying plan remain approximate. The added checked record applies to the cap at y = 6.66–6.98 m. The upper return's checked corner and cornice run along the registered City edge at y = 16.33–19.74 m. The [east-approach scene check](../photos/sandford-fleming-building/scene-check-r4.json) found zero coplanar groups at the prior threshold and bounds.

For the opposite approach, Sutherland's 2011 photograph shows the Annex entrance in front of Sandford's four rows of arched openings. The August 2024 view through the passage between Engineering Annex and D. L. Pratt shows only two complete axes from floor to roof. The [source notes](../photos/sandford-fleming-building/sources.md) record both references. The two axes are approximately X = 811.28 and 816.02 m. Ground at photo row 600 and the roofline near row 229 constrain view 7 to pitch 20.84° and horizontal FOV 82.35° at the original panorama station and a 2.50 m eye. The view and the four sill levels are image-fit estimates. The model reuses the building's arched sash recipe across the two axes. The named Sandford City part 855 fixes identity, while the unnamed tapered strip 857 supplies the actual outward wall. A first view exposed generic brown cells ahead of the new skin. Following the outer strip and placing the skin 0.26 m outboard removed those interruptions in the [final south-lane capture](../photos/sandford-fleming-building/review-r5-v7.jpg). The final [south-lane scene scan](../photos/sandford-fleming-building/scene-check-south-lane-final.json) found zero coplanar groups in (807, −0.3, 1337)–(821, 23, 1344). Four sills and the stone bands align within roughly 5–11 px. The shorter reviewed interval runs from (809.55, 1341.231) to (817.75, 1341.159), at y = 0.29–19.63 m. It excludes adjacent windows and the foreground Annex and Pratt walls.

The building-only check reported 23,401 triangles, 25 material groups and zero overlaps. The local checked file now has 12 records across 42.59 unique plan metres. The south-lane extension stops at the two confirmed bays. The other south walls, low south pavilion and west abutment remain outside coverage.

### Shoulder aperture and southeast pavilion return

The north shoulder uses the existing view 5 camera. The small aperture moves 0.55 m toward the rotunda along its wall and its visible leaf advances from 0.07 m behind the shoulder facing to approximately 0.35 m in front, within the projected stone surround. The new 2.08 m clear opening has a segmental head, a glazed upper section and a sill at Y 0.30 m. Two short stone treads connect it to the model grade. The previously reviewed cap remains on its original geometry. The dimensions and shallow reveal are image estimates.

The southeast pavilion uses City part 849. The east face runs from (852.15, 1346.92) to (852.13, 1341.50). The south return runs from that corner to (841.40, 1346.88). The outer skin stands 0.43 m from the baked wall and meets at its exposed corner. The ACO photo supports three upper south axes, two lower south axes and one near east axis, plus the quoins and shared stone courses. The north continuation and basement openings retain City massing. View 8 is the unmodified 900 × 562 ACO image, cam (884.07, 6.79, 1365.42), look (858.55, 9.93, 1334.78), horizontal FOV 57.09°. Its elevated eye is an estimate from the source geometry. [Reference and limits](../photos/sandford-fleming-building/sources.md)

| Control | Source px | Before px | Final px |
| --- | --- | --- | --- |
| View 5 small doorway threshold centre | (478, 557) | (492, 551) | (477, 553) |
| View 5 highest point of the dark aperture | about (478, 454) | square head | about (479, 454) |
| View 5 dark aperture width near row 500 | about 22 px | about 7–8 px | about 13–15 px |
| View 8 southeast corner of the middle belt | about (143, 321) | — | about (145, 324) |
| View 8 southeast corner of the upper parapet | about (148, 169) | — | about (148, 156) |
| View 8 southeast corner of the base table | about (143, 432) | — | about (145, 448) |

Pixel picks have a few pixels of uncertainty. The threshold offset falls from about 15 px to about 4 px. The aperture remains narrow in projection. The significant roof and base-table residuals limit the pavilion’s checked bands. The ordinary view 8 is foliage-screened. A diagnostic at the same camera temporarily masked ten deciduous crowns in the inspection scene, leaving trunks and building geometry visible. The three saved scene views and the diagnostic are `game/.renders/sandford-infill-v4.png`, `v5.png`, `v8.png` and `v8-crown-masked.png`. The scene checker found no groups at 0.02 m² in (838, −0.3, 1286)–(875, 27, 1348). Four local wall-and-height records supplement the original 12.

## 25 November 2026 · southeast pavilion and signed shoulder doorway

World footprint 48, City 849 (low pavilion) and City 855 (shoulder). The new east frontage continues from Z 1341.50 to 1334.00 m. Lower and upper sash centres are at Z 1340.40 and 1335.00. The middle upper sash has the shallow hood visible in the Krawczyk winter oblique and Baker snow frame. Three basement lights sit below the raised table. On the shoulder the lower centre window stack has given way to a pair of glazed timber doors, a crested and lettered transom, flanking stonework, projecting cap, seven treads and two sloping cheeks. The shoulder centre at Z 1326.40 comes from the oblique. The 1.12 m threshold, riser heights, aperture width and cheek projection are estimates. [Bernoulli’s sources and measured limits](../photos/sandford-fleming-building/south-lane/research.md)

| Elevation | Result of the whole-building review |
| --- | --- |
| Southeast pavilion east, City 849 | View 8 supports the two upper sash axes over the new 7.50 m run. At the lower level the middle bay is readable. Branches interrupt the far lower jamb, so its proposal covers only the head and upper sash. Only the visible core of the nearest basement light is proposed. The two farther basement lights, exact grilles, and the last junction toward Z 1332.87 remain provisional. |
| East-facing south shoulder, City 855 | The new 2.70 m proposal spans the stone surround and signed aperture at Y 1.12–6.12 m. The ECP photograph corroborates glazed leaves, timber rails, stair noses and sloping cheeks. The visible crest is simplified; seven separate rises share the estimated total height. |
| South pavilion return and tall lane, Cities 849 and 857 | The south return’s two near upper axes and shorter lower check retain their previous limits. The partial third upper light is already authored. View 7 still exposes the two complete tall lane axes X 809.55–817.75. Pratt and the Annex screen the next bays. |
| North, northeast and rotunda | Replayed views 0–6 against their registered sources. Prior checks on the north lane, porch, returned cornice, north shoulder and rotunda stand. Winter branches and summer crowns conceal different portions. The new shoulder fit supplies no additional rotunda arc. |
| West and courtyard | Four ordinary-city overviews show the adjoining massing. The packet supplies no current, attributable west or interior courtyard opening pattern. |

**Camera comparison.** Ten ordinary views have full source, before and revised frames. Views 8 and 9 also have separate deciduous-crown diagnostics; trunks, neighbouring buildings and City walls remain visible. The first round showed sky-bright basement glass and stair edges that disappeared into the stone. The revised basement lights are darker and the treads have separate nosings. At the original 900 × 562 view 8 the two modelled lower sash centres project to (276, 388) and (358, 384). Bernoulli’s approximate source picks are (272, 392) and (353, 373). The upper sash centres project to (278, 278) and (359, 284); the source rays pass through their axes near (270, 293) and (350, 307). Those picks establish the stations more securely than the heights. The game crowns cover much of the pavilion in the ordinary view.

Baker view 9 uses the complete 1140 × 760 source. It is a local door fit, using an assumed eye of (876.0, 1.7, 1326.4), aim (851, 3.65, 1324.08), horizontal FOV 53.13°. On a 900 × 600 comparison the threshold centre and cap project at about (366,391) and (367,210); the photo gives approximately (366,392) and (366,208). These are fit controls. The nearest pavilion upper sill projects at x≈31 versus x≈253 in the photograph. This substantial horizontal residual prevents using Baker for a second measurement of the gap between the pavilion and door. View 8 supplies the plan stations. A square-on sidewalk photograph with both corners and the threshold visible would resolve the discrepancy. [All ten source comparisons](../photos/sandford-fleming-building/south-lane/comparisons.html) · [Five proposed wall-and-height intervals](../photos/sandford-fleming-building/south-lane/proposed-coverage.json)

**Gameplay and validation.** The player approached along the seven steps from X 863 at Z 1326.4 and reached (851.106,1326.388) with a 2.813 m eye. The controlled car travelled 49.07 m south and 49.32 m north along King’s College Road and the player exited. TypeScript and all eight vehicle-access checks passed. The model has 26,019 triangles in 32 material groups with zero overlap groups; the ordinary east/southeast scene scan also returned zero. The five candidates and all sixteen existing Sandford records each match one registered wall and view. Coordinator review is pending. [Player-height approach](../photos/sandford-fleming-building/south-lane/approach.jpg) · [Drive](../photos/sandford-fleming-building/south-lane/drive.json) · [Scene scan](../photos/sandford-fleming-building/south-lane/check.json) · [NE](../photos/sandford-fleming-building/south-lane/after-from-ne.jpg) · [SE](../photos/sandford-fleming-building/south-lane/after-from-se.jpg) · [SW](../photos/sandford-fleming-building/south-lane/after-from-sw.jpg) · [NW](../photos/sandford-fleming-building/south-lane/after-from-nw.jpg)

The session release files are the [frontage geometry](../../../game/src/fp/buildings/sandford-fleming-approach.ts), [registered views](../../../game/src/fp/buildings/sandford-fleming-building.model.ts), [stair dimensions and walking collision](../../../game/src/fp/sandfordShoulderStair.ts), and the Sandford stair import, wall registration and height lookup in [City gameplay](../../../game/src/fp/main.ts).
