# University College · Front Campus

## November 24, 2026 · south entrance and tower

1. The handoff already had the tower, pavilions, porch, paired openings and a banded roof.
   In the southwest lawn render the large paired tower window ended halfway down the glass.
   The model's footprint rises to the eave at z ≈ 1047.0 m, ahead of the former tower front at
   z = 1046.5 m. Moving the tower's south plane to 1047.1 m preserved its back edge and exposed
   the complete opening. This was a geometry error, visible with the existing renderer.
2. The licensed south-front photo shows three separately arched, louvred belfry openings.
   The old model filled the area above all three with a single pale block. The south elevation
   now uses individual arch surrounds and horizontal slats shaped to each opening.
3. On the walk the original door was a brown face projecting from the porch. The reference has
   a deep portal, graduated stone mouldings, a shallow timber door head beneath a tympanum,
   a field of repeating small arches, and short caps on the flanking turrets. The model now
   builds these elements in relief. The 0.85 m recession to the door is an estimate.
4. The photographed fieldstone is darker than its joints. The original procedural stone used
   dark joints. The UC material now specifies the mortar separately. Roof slate, vegetation,
   detailed sculpture and the apparent spire height still differ. Frontal details elsewhere
   on campus and the other UC elevations need their own evidence and review.

View 3 in the model harness uses a 1024 × 683 frame. Its camera is an estimate fitted to the
tower, pavilion tops and porch threshold, with eye height held at 1.6 m. The six selected
landmarks have roughly 8 px RMS per coordinate of fitting error. This is the camera-fit error
on those points, not an independent accuracy measurement. The pedestrian test uses
`cam=[875.5,1.65,1063.5]`, `look=[879.45,3.3,1049]`, and horizontal FOV 48°.
The two comparisons use the same cameras before and after the edit.

Photos in `../photos/university-college/web/` use the photographer's original and published
1024 px version of **University College south front central block**, Can Pac Swire, May 30, 2026.
The comparison sheet contains a resized reference beside an independently modelled render.
Photo and resized photo are licensed CC BY-SA 4.0. Additional scale checks for the rear and
courtyard need independent sources. [Photographer](https://www.flickr.com/photos/18378305@N00/55304503073/) · [File and licence record](https://commons.wikimedia.org/wiki/File:University_College_south_front_central_block.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)

## East frontage, 24 November 2026

The previous model authored the full massing and south facade details. Its two explicit checked records cover 7.40 m of south porch and 9.90 m of main tower. The previous east stair and Senate tower were simple solids. The new work follows City footprint 7 and surveyed parts 805/806 along the Circle. The east stair/gable, connecting range, Senate entrance and two stretches of its north wing now have registered wall geometry. The checked south geometry and its original camera indices are retained.

Compared baseline, R1 and final in the two full-frame cameras. The baseline omitted the east windows and portal. R1 established the silhouette and bay count, but the existing hip cut across the stair gable and an old prism intersected the apse. The final trims those intersections, revises the northern segmental heads and adds differentiated jambs, sash rails and portal imposts. In view 4 the four attic lights, three main arches, two lower pairs and staggered stair lights read together. In view 5 the Senate spire and the single/pair/single/triple rhythm register. The photo shows brighter window reveals, deeper shadow, more irregular stonework and a steeper grass/stair approach. The large northern roof plane is substantially more visible in Penyalai than in the final. Its pitch and the exact grade and thresholds remain open.

[Seven horizontal review intervals and vertical limits](../photos/university-college/coverage.json) total 41.90 m. The shaded doorway foot, obscured southern bay, roofs, belfry rear, unseen stair facets and apse base contribute no additional length. The upper ranges receive upper-storey credit only. Exact cameras, sources and all comparison filenames are in the [east photo packet](../photos/university-college/east-sources.md).

Model validation, baseline / R1 / final: 21,829 / 34,333 / 36,226 triangles, 23 / 28 / 30 material groups. Final model check passed. Bounded ordinary-scene scan found zero overlap groups at minimum area 0.02 m², x 916–930, y 0–36, z 965–1045. TypeScript passed.

## 25 November 2026, whole-building checkpoint

Started by 00:57 Toronto. Built (Astra) 01:13 Toronto. Re-registered the northwest kitchen, Croft drum, Laidlaw museum and terrace, and copper lift. Fourteen newly reviewed wall segments total 73.08 m with per-view height limits. Ten matched street frames and four diagonal overviews are in the packet. TypeScript passed. The 83,847-triangle final had zero model and bounded scene overlap groups. [Review, credits and outstanding differences](../photos/university-college/whole-building/README.md) and [exact intervals](../photos/university-college/whole-building/checked-coverage.json).
