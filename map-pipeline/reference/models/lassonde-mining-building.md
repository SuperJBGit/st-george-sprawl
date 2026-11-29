# Lassonde Mining Building · College Street

The subject is the projecting central pavilion and the recessed range immediately west of it at 170 College Street. City part 895 has a single contiguous footprint. OSM way 12873543 independently shows the central projection between the two setbacks. The CC BY photographs look across College Street towards the north-east. Streetcar wires, the stairs, the east end pavilion and the taller building behind it distinguish this elevation from King's College Road.

## References

- B Sutherland, *Mining Building University of Toronto*, 5 May 2011, Flickr 5769707885. Wide view of both runs. The westernmost arch is partly cut by the frame. [Photograph and CC BY 2.0 record](https://commons.wikimedia.org/wiki/File:Mining_Building_University_of_Toronto_(5769707885).jpg)
- B Sutherland, *Mining Building Renovation University of Toronto*, Flickr 5769707619. Oblique detail of the brick shafts, projecting bases, capitals and central paired sash surround. Both locally saved images are the photographer's unmodified 1024 px Flickr renditions. The review sheet resizes the wide view. [Photograph and licence record](https://commons.wikimedia.org/wiki/File:Mining_Building_Renovation_University_of_Toronto_(5769707619).jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- U of T identifies the Edwardian Classical masonry building and the renovation of the attic. Scaffolding obscures much of the entry in the photographs. Coverage stops above those openings. [University project description](https://updc.utoronto.ca/project/lassonde-mining-building/)
- Contains information licensed under the Open Government Licence – Toronto. City 2025 massing supplies the game-space edges below and the 22.42 m average roof plane. The maximum of 32.25 m applies to the entire part. [City 3D massing](https://open.toronto.ca/dataset/3d-massing/) · [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)

## Layout recorded before modelling

| Run, west to east | City endpoints (X,Z metres) | Width | Photo layout |
|---|---|---:|---|
| Recessed west range | (921.34,1421.50) → (935.82,1421.44) | 14.48 m | Three upper round arches over pairs of rectangular sashes. Upper centres read near columns 40, 171 and 291 px in the wide view; nominal bay pitch 4.83 m. |
| Central pavilion | (935.84,1424.62) → (953.01,1424.55) | 17.17 m | Four giant engaged columns enclose three groups. Broad outer openings flank two narrower central sashes. Curved pediment over the middle pair on the lower of the two upper storeys. |

The City setback between runs is 3.18 m. The OSM central face spans (935.3,1424.5) to (953.5,1424.2). Widths and setbacks are plan measurements. Heights are estimates from the wide view with a 1.7 m eye and the generic roof datum. The initial perspective fit uses the pavilion corners, base course and three arch centres, with a 13.5 px RMS coordinate residual. At the central axis the sill and head picks at rows 465/377 and 349/284 imply about 11.1/15.0 m and 16.3/19.4 m respectively. The wide eave, lower entry, rooftop addition and north wings require separate evidence for their present form.

## Render review and QA

1. Rendered the complete city at 1024 × 765 with the overlay hidden and visible, from the same camera. The first comparison showed oversized arch heads, bright blue glazing, thin sash bars and a sky slit along the pediment rake.
2. Lowered the arch crowns, shifted the three bay centres 0.22 m east, darkened the glazing, widened the sashes and joined the rake to the pediment. Substituted tapered cornice brackets and reran both overlap checks. The saved sheet is `reference/photos/lassonde-mining-building/college-before-after.jpg`. The main residuals are uniform window reflections and generic massing visible at the covered entrance, east range and short recessed returns.
3. Final geometry check: 2,934 triangles, seven material groups, zero overlap groups. In-scene flicker query [921,5,1421,954,26,1427] returned []. The final whole-game TypeScript run reported TS2345 in the concurrent vehicle edit at carModel.ts:68. No diagnostic named the Lassonde model.

## King’s College Road and College returns · November 24, 2026

Lassonde is world 40, OSM way 12873543 and City part 895. The projecting west entrance is the City reach from **(902.80, 1405.70)** to **(902.89, 1420.25)**. The north and south cheeks are about 1.2 m deep. Wallberg is world 2273 across King’s College Road, with its east end near X 868.6 and the road centreline near X 882. The west pediment has brick pilasters and a separate accessible door. The College pediment is identifiable by the giant engaged columns and its central stair. [City heritage report](https://www.toronto.ca/legdocs/mmis/2010/pb/bgrd/backgroundfile-31668.pdf) · [U of T west entrance renovation](https://www.engineering.utoronto.ca/wp-content/uploads/2015/02/Annual-Report-2010-Full1.pdf)

| View | Source and coverage | Native packet size |
| --- | --- | --- |
| 1 | Terence Tourangeau, November 27, 2011, published by U of T. West oblique, last two paired window groups north of the stair, pavilion and brief glimpse of the southwest wing. Linked publication photograph. [Image](https://updc.utoronto.ca/wp-content/uploads/2018/04/UofT8117_20111127_LassondeMiningBuilding_008-746x420.jpg) · [Credit](https://updc.utoronto.ca/project/lassonde-mining-building/) | 746 × 420 |
| 2 | Skulepedia, approximately 2017, photographer unlisted in the article. West porch, original stair, small modern accessible doorway to its north, paired sashes and pediment. Linked image. [Article and caption](https://skulepedia.ca/wiki/Lassonde_Mining_Building) | 1600 × 2056 |
| 3 | Bob Krawczyk, ACO Toronto, undated. College staircase, arched door and upper east recess. Linked publication photograph. [Image](https://www.acotoronto.ca/images/buildings/Large/a2db72b2.jpg) · [Credit](https://www.acotoronto.ca/building.php?ID=2292) | 900 × 619 |
| 4 | SimonP, September 2009 per Wikimedia’s structured record, southwest oblique showing the central and east west-facing returns. The packet holds the 1600 px Skulepedia rendition. [Commons source and licence](https://commons.wikimedia.org/wiki/File:Mining_Building.JPG) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 1600 × 2133 |

The packet also holds Raysonho’s 2017 [west doorway detail](https://commons.wikimedia.org/wiki/File:LassondeMiningBuilding.jpg) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/) and B Sutherland’s May 2011 [west scaffolding view](https://commons.wikimedia.org/wiki/File:Mining_Building_University_of_Toronto_(5769708209).jpg) under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Both are uncut 960 px renditions. The existing Sutherland College packet independently shows the two pavilion setbacks and confirms the arch rhythm later seen by Krawczyk.

The two previously checked College bays keep their original geometry. New work uses City wall lines with approximately 0.39–0.48 m outward facing offsets and photos for the stair, sashes and trim. West stair rises 2.85 m over 5.25 m, and College stair rises 3.15 m over 6.30 m. These are model estimates. Round 1 exposed the north and central seams and a tree occupied the close west camera. Round 2 closes the central join, strengthens the wood stiles and moves the camera past the tree. In the College comparison, the door threshold falls near y 433 versus y 435 in the source and the stair foot is about 20 px high. The west view resolves the two distinct doors and the stair, with a foreshortening and height mismatch and a thin sky slit still at the west rake.

Seven scoped stretches passed and have exact endpoints in [checked coverage](../photos/lassonde-mining-building/checked-coverage.json). The west pediment seam and attic, exact accessible ramp, west pavilion south cheek, obstructed lower wall on the returns, east end pavilion face and pre-renovation arch beneath the College stair remain open. The two-stage comparison uses `review-r2-v1.jpg` through `review-r2-v4.jpg`. The model-only check returned 7,278 triangles, 12 material groups and zero overlap groups. The final TypeScript run passed. The [round 2 scene check](../photos/lassonde-mining-building/scene-check-r2.json) returned zero hits at 0.02 m².
