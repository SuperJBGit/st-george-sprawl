# Pedestrian crossing paint

The 3D game, model viewer and 3D coverage render use the same pedestrian markings. Crossing paint is triangle geometry projected onto the road surface. Its height follows the asphalt crown across tile and intersection seams. The renderer submits a single mesh for these stripes and relies on multisample antialiasing at the silhouette. The same markings can be inspected at walking or driving height.

## Evidence and appearance

The shipped street layer contains crossing centres, road headings and modelled widths. The supplementary bake joins these centres to the pedestrian crossing nodes in the raw OpenStreetMap extract using the same projection and centimetre rounding as the street bake. Each row stores the game X and Z in metres, OSM node ID and normalized marking type. Rebuild both layers when the underlying map changes. An unresolved or ambiguous source match fails the supplementary bake. [Street bake](bake_street.py) · [Marking registration](bake_crossing_markings.py) · [OpenStreetMap attribution](https://www.openstreetmap.org/copyright)

| Source pattern | Game treatment |
| --- | --- |
| Ladder | Two transverse edge lines enclosing a series of long bars. |
| Zebra | Long parallel bars. |
| Lines, including lines with a contrasting surface | Two transverse edge lines. The contrasting paving finish needs separate evidence. |
| Marked, pattern unspecified | A pair of edge lines represents an explicitly mapped marked crossing. Its precise pattern remains an estimate. |
| Unmarked, surface only, or unspecified | The game adds no white paint. |
| Dots | Paired rows of 0.4 m squares. The tag identifies dotted transverse lines. The square width and gap follow the Ontario crossride diagram and are approximate here. [Ontario Traffic Manual, Book 18](https://ontario-traffic-council.s3.amazonaws.com/uploads/2021/11/cwug-OTM-Book-18-Oct-5-2021-Digital-final.pdf) |

Lengths, stripe widths, spacing and the alignment perpendicular to the road are representative. The OSM tags establish the pattern. The existing model supplies the road width. A crossing with an estimated width or an occluded photograph should retain that uncertainty in its review entry. Only portions intersecting an actual road-deck triangle receive paint. [3D crossing geometry](../game/src/fp/collegeCrossings.ts)

## Reproduce and check

From the project root, run the following after the standard world and street bakes. Python uses the geospatial dependencies listed in the maintenance guide.

```powershell
python map-pipeline/bake_crossing_markings.py
npm --prefix game run build
```

Two repeatable inspection views use a 1024 × 683 canvas and 65° horizontal field of view. At Bloor West the ladder corresponds to node 389678101. On Queen’s Park Crescent West the roadway ladder is node 299625330. Compare the bar ends, both transverse edge lines and the curb approaches at identical framing. The source table also lists nodes with explicit unmarked tags for negative checks. [Bloor camera](http://127.0.0.1:5173/model.html?cam=1150.8,1.6,424.2&look=1171.2,1.1,424.3&fov=65&w=1024&h=683) · [Queen’s Park camera](http://127.0.0.1:5173/model.html?cam=1076.3,1.6,941&look=1076.6,1.1,971&fov=65&w=1024&h=683) · [Maintenance guide](../game/docs/maintaining-the-campus.md)

## Matched-frame sharpness check

At native 1024 × 683, one bar edge on each camera was sampled along image row 475. The Bloor window spans X 470–520, and the Queen’s Park window spans X 530–585. The median luminance of the three pixels at each end defines the local white and asphalt levels. Linear interpolation gives the width of the 90% to 10% transition. Bloor improved from 24.43 px to 1.46 px. Queen’s Park improved from 23.65 px to 1.47 px. These measurements describe the two sampled edges at their recorded viewing distances. The earlier input files end in `_after.png` because the motor-lane upgrade had already landed. The updated files end in `_crossings.png`. [Matched image sheet](../game/.renders/crosswalks-before-after.jpg)
