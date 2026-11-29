# Enrolment Services · independent review · 26 November 2026

Checkpoint `enrolment-services-20261126T170218488617Z.zip`. World 526, OSM 122198261, City 4771/4772. **Recommend provisional integration of the St. George frontage and visible eastern part of the Jackman return.** The entrance position, sequence of bays and way the stair meets the ramp are supported. The projecting corner and main roof need a coordinated review before those junctions receive detailed credit.

## Evidence and camera matches

Inside this ZIP, `map-pipeline/reference/photos/enrolment-services/builder-review/enrolment-services-v0.png`, `enrolment-services-v1.png` and `enrolment-services-v2.png` are the full-size ordinary renders. The latter two are in the same directory as the first. `frames.json` records the camera, dimensions and digest for each. `../exterior-source-research.md` identifies the sources. No separate proposed coverage file was supplied.

- V0, 1000 × 859. Bob Krawczyk’s ACO winter frontage shows two groups of three upstairs, narrow flanks and a green dormer. The real main ridge rises clearly above the dormer; the rendered peak barely clears it and a green strip crosses the roof. Correct the roof planes and trim together against v0 and v1. [ACO photograph](https://www.acotoronto.ca/images/buildings/Large/172StGeorge.jpg)
- V1, 960 × 724. SimonP, 16 January 2010, CC BY-SA 3.0, archived as `../simonp-172-winter.jpg`. The corner glazing turns continuously above brick spandrels. In v0 and v2 a pale vertical strip cuts through the spandrels on the narrow facet. Check the City surface and turret return from both sides. On the south wall v1 supports the two visible window stacks and dormer. A tree conceals much of the lower corner. The unraised SE and SW overviews are obstructed; `comparison/raised-se.jpg` and `comparison/raised-sw.jpg` show how the authored roof meets the retained block. [SimonP original](https://commons.wikimedia.org/wiki/File:172_St._George_Street.JPG)
- V2, 1024 × 768. The Registrar photo shows three curved yellow-edged nosings, the ramp entering the landing from the south, a straight outer lintel, brick side reveals and a shallow curved head above the glazed door. In the replay the steps are narrower in frame, the head appears as a heavy dark arc and the door reads almost opaque. Re-register the near camera on the lintel ends and bottom nosing before resizing any approach geometry. A lateral view including jamb, soffit and threshold would settle depth and slope. Photograph hosted May 2025, exposure date unknown. [Registrar photograph](https://www.registrar.utoronto.ca/wp-content/uploads/2025/05/Registrars-Office-172.jpg)

## Supported intervals and proposed map markers

On **St. George · north end and central entrance**, (677.25,336.53)–(678.70,347.59), support the visible floor divisions and opening rhythm. On **St. George · south bay and glazed corner tower**, (678.70,347.59) to the turn at (677.48,355.21), support the glazed facets, spandrel levels and cap form. On **Jackman side · south return and dormer**, support the window groups above the vegetation near X671.9 and X668.6. The side photograph gives insufficient control for continuous ground-level coverage or the last roughly 3 m at the west end. Rear and north-gap walls remain unverified.

Proposed `uncertainFacades` for coordinator review, all on Enrolment Services, endpoints in X/Z on the registered map lines:

| Wall label | a → b | View | Evidence, approximation and resolving check |
| --- | --- | --- | --- |
| St. George · north end and central entrance | (677.91,341.55) → (678.48,345.91) | 2 | Registrar entrance, hosted 2025. Three nosings and ramp are visible. Obtain a side view with the door plane and lowest tread to establish recess and slope. |
| St. George · south bay and glazed corner tower | (678.13,351.14) → (677.55,354.76) | 1 | SimonP 2010 and Krawczyk winter front show continuous spandrels. Recheck the exposed City strip and cap-to-main-roof junction from the matching diagonal. |
| Jackman side · south return and dormer | (666.30,354.51) → (669.30,354.70) | 1 | Winter diagonal loses the western endpoint behind planting and Jackman. A return view looking east along the wall would fix the last bay and base. |

The checkpoint records 3,096 triangles, 19 material groups, zero isolated and ordinary-region overlaps (X654–683, Z336–356, Y0–18), and a TypeScript pass in `builder-review/findings.md`. Those archived checks do not establish portal depth or ramp traversal. The roof and adjoining City geometry belong together in the builder revision.
