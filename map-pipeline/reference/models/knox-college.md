# Knox College exterior review · 24 November 2026

The 17:18:57 stage captures show the integrated roof cut at a modelled eye height of 1.7 m. The final four-view review and triangle measurements appear below. The earlier comparison sheet records a previous stage. [Earlier comparison](knox-college-comparison.jpg) · [Photograph credits and dates](../photos/knox-college/sources.md) · [Registration and dimensions](../details/knox-college.md)

## Earlier modelling feedback

1. **Circle portal, view 0.** The first render matches the sequence from stair to door, window and crest. It shows a band of rectangular windows where Sokolov shows sky. The first model took its width from the OSM step projection. Re-registered the door wall to the 8.79 m City bay, enlarged the piers and applied the scale consistently to the crest, arch and threshold. Added the iron centre rail. Reshaped the shallow door head, which had a dip at the middle in the first render.
2. **Circle vestibule, view 1.** Moreau shows one tall opening on each side, with a common low parapet around the entrance. The first render sets both windows too low and gives the right opening too much width. Registered each flank to its own City segment and revised the window and parapet heights. The shrubs conceal the true sill detail.
3. **St. George tower, view 2.** SimonP’s face and upper south return support the corner piers, projecting three-faced oriel and crenellations. The reference shows greater depth and decoration at the corners and a lighter stone finish. The lower door silhouette and neighbouring dormers are poor checks because of tree cover and the limits of the overlay. The west tower review proposal covers the oriel and upper masonry only.
4. **Chapel and porch return, view 3.** Hernández shows a north-facing chapel gable above and left of the low entrance. The first render shows a flat-topped block there. Added the visible upper end, pointed window with divided lights, buttress tips and sloping coping. Corrected the return label to north. The oblique looks southwest and shows the right-hand side of the projecting entrance. The chapel tower further left and the library roof fall outside this revision.
5. **Portal silhouette before the roof cut.** City part 831 rose to 10.35 m behind the roughly 9.3 m crest and the lower notches. The frontal photograph justified a local roof cut along the sightlines. The bake and final images below record that correction.
6. **Technical check.** TypeScript passed with no emit. The final geometry has 3,856 triangles across 10 material groups. The project's overlap detector returned an empty list on the Knox mesh after the glass apertures were cut from their stone backing. That result covered the Knox mesh alone. The integrated scene result is evaluated below.

| View | Camera → target (x, y, z) | Horizontal FOV | Evidence |
| --- | --- | --- | --- |
| 0 east portal | (813, 1.7, 1137.56) → (781.8, 5.22, 1138.12) | 16.5° | Sokolov. Revised fit to updated pier width. The saved first render used (812, 1.7, 1137.21) → (784, 3.92, 1137.20), 14.9°. |
| 1 Circle near-frontal | (809, 1.7, 1134) → (781, 4.9, 1137.1) | 51° | Moreau. Align the vestibule openings and chapel-side junction. |
| 2 St. George southwest | (696, 1.7, 1157) → (720, 10.6, 1139) | 60° | SimonP. Compare the nearest tower corner, oriel and crown. |
| 3 Circle northeast | (806, 1.7, 1124) → (782, 5.1, 1138) | 55° | Hernández. Check relative position of gable, front piers and visible porch return. |

The coverage proposal covers the Circle portal and the upper west tower. The final review keeps those two intervals. [Proposed intervals](../photos/knox-college/coverage.json)

## Portal sky cut · 24 November 2026

The roof bake resolves the City obstruction identified in feedback 5 for the registered photo sightlines. It traced ascending rays through all 4,984 baked City parts, including unnamed footprints. Only part 831 intercepted the frontal sky. Replay from the staging root with `python map-pipeline/bake_knox_roofs.py` and Shapely 2.1 or newer. [Bake](../../bake_knox_roofs.py) · [Generated subdivisions](../../../game/src/fp/knox-roofs.data.json)

| City index | Source name | Outer ring start (x, z) | Flat coordinate count | Source h | Result |
| --- | --- | --- | ---: | ---: | --- |
| 831 | Knox College | (779.57, 1096.81) | 160 | 10.35 m | Split along the projected sky cut. This key identifies the sole output patch. |
| 829 | Knox College | (720.50, 1151.46) | 108 | 14.45 m | Chapel background behind the south pier when viewed diagonally from camera 3. |
| 996 | McLennan Physical Laboratories | (575.08, 1207.70) | 24 | 63.56 m | Distant background in the full camera 1 sweep. |

**Sightlines.** Use the camera eyes in the table above. The two end controls on the overlay plane are (781.79, 1142.51) and (781.63, 1133.72). Interpolate between them across Sokolov source columns 13–947. Above the stair datum, a source row v corresponds approximately to (1151 − v) × 0.009413 m. The two low sky notches span columns 234–341 and 617–714 at row 219. The armorial crest reaches row 165 and the four pier tips reach row 91. These are rectified model controls, not screen-pixel coordinates in the game. Camera 0 checks the entire 934 px span. Cameras 1 and 3 check columns 260–714, which cover the central crest and adjoining sky, clear of the southern background structures. The wider oblique sweeps found parts 996 and 829 respectively. No unnamed sliver intercepted the tested notch rays.

**Extent.** Each cut ends where the ascending sightline clears the original roof, including the renderer's maximum 0.036 m height bias. The strips have 0.16 m plan clearance for wall offsets. Bounds are x = 774.3141–781.3100 and z = 1132.6852–1144.0374. The two packed pieces have 2,907.868295 m² at the original 10.35 m height and 51.181504 m² at 8.62 m, an estimated hidden roof height. The original footprint is 2,959.049800 m². The symmetric difference after coordinate rounding is under 0.000001 m². Triangle coverage and piece-overlap checks pass for both pieces.

**Geometric verification.** Replaying the City's wall offsets and index-specific roof heights at 0.25 source-pixel spacing gave a hit on 831 in every tested view before substitution and zero City hits in the stated intervals afterwards.

## Final saved views and contact check · 24 November 2026

1. **East portal.** Sky is visible between the central crest and the paired pier caps on both sides. The band of City windows previously visible above the doorway has cleared. The crest, arch, door and stair align with Sokolov's frontal composition. Carving and glazing remain simplified. Foliage covers part of the left pier and the bench obscures the lower right stair. [Final view 0](../photos/knox-college/review-v0.jpg) · [Sokolov reference](../photos/knox-college/sokolov-2021.jpg)
2. **Circle vestibule.** The two side openings flank the lower entrance and the chapel gable rises on the left. Both notch openings read against sky from this angle. The flanking windows have simpler tracery, and generic upper walls remain visible beyond the porch. [Final view 1](../photos/knox-college/review-v1.jpg) · [Moreau reference](../photos/knox-college/circle-front.jpg)
3. **St. George.** The three-face oriel, corner piers and upper south return identify the residence tower. The model's stone reads darker and the adjacent residential roofs and dormers remain generic. This view is independent of the Circle roof cut. [Final view 2](../photos/knox-college/review-v2.jpg) · [SimonP reference](../photos/knox-college/simonp-2005.jpg)
4. **Circle oblique.** The chapel gable appears behind and to the left of the entrance. The crest and visible porch return separate the nearer entrance from the chapel. The distant chapel tower and the side-wing rooflines remain incomplete. [Final view 3](../photos/knox-college/review-v3.jpg) · [Hernández reference](../photos/knox-college/circle-oblique.jpg)

**Final full-scene scan.** The corrected checker compares the actual triangle planes. It returned zero hits in the Knox review bounds (766, 0.1, 1128) through (786, 19, 1155) at the 0.02 m² threshold. [Saved scene-check report](../photos/knox-college/scene-check.json)

**Earlier diagnostic.** The previous checker grouped a City part 827 wall triangle and a chapel-side rubble triangle in the same rounded plane bucket (50, 0, −1, 252308). It reported a projected overlap of 0.093075 m² near (779.84993, 7.55283, 1143.90736). The rubble vertices measured +0.427213, +0.427214 and +0.427173 m from the City plane, confirming the physical clearance.

## Block and court revision · 2026-11-25 17:42 -0500 Toronto

14 new intervals span 107.03 m along the stated height bands. Of this, 3.70 m falls below the earlier upper-tower check, so 103.33 m is newly checked in plan. The two previous intervals are retained. New work covers the Circle chapel, Caven reading room, both cloister faces, inner south and north court bays, St. George stair and adjacent windows. Stack location, south court door position, far flanks and belfry feet remain provisional.

[Matched comparisons and differences](../photos/knox-college/block-review/README.md) · [Proposed intervals awaiting wall-label reconciliation](../photos/knox-college/block-review/proposed-coverage.json) · [Full-scene check](../photos/knox-college/block-review/scene.json)
