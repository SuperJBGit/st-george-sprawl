# Ramsay Wright Building · independent review and Harbord entry amendment

26 November 2026 · Volta · `ramsay-wright-building-20261126T175229992679Z.zip`. World 19. Recommend the local door-frame change on Harbord. Return the Huron uppermost band and the St George camera. Hold the long southern and unphotographed auditorium faces as evidence gaps.

## Matched frames and evidence

The loose gallery and archive contain a legacy Markdown inventory. Its five geographic rows cover the north plaza, east entry, auditorium, Huron and south. Eight model wall labels are registered in `game/src/fp/buildings/ramsay-wright-building.model.ts`; Sol assigned no machine wall IDs. In the archive directory `map-pipeline/reference/photos/ramsay-wright-building/`, see `sources.md`, `builder-review/frames.json` and the following unmodified ordinary-scene frames.

| Frame under builder-review/ | Attributed evidence in sources.md and frames.json | Physical match |
|---|---|---|
| ramsay-wright-building-v0.png | DIALOG renewal photograph Ramsay-Wright-Image3-2600x1734.jpg, local %TEMP%/rw-photo-0.jpg | Harbord entry with ramp on left and glazed inner corner on right. Camera (601.1,1.7,870.7) toward (601.8,7.52,893.4), 69°, 1000 × 667. |
| ramsay-wright-building-v1.png | HRCx / Abaco Glass Ramsay Wright Labs Reno 3, local %TEMP%/rw-photo-2.jpg | Street end, slit, recessed link and auditorium. Camera (699.4,1.67,888.2) toward (675,10.6,885.6), 96°, 940 × 627. Leaf-on trees and a more frontal angle hide the return and roof. |
| ramsay-wright-building-v2.png | SimonP, Ramsay Wright Laboratories.JPG, Wikimedia Commons, CC BY-SA 3.0, local %TEMP%/rw-photo-5.jpg | Huron cross-wing at adjoining world 55. Camera (549,1.66,941) toward (571,12.3,907.2), 70°, 960 × 720. |

The archived `walk-plaza.jpg`, `walk-east-link.jpg` and `walk-huron.jpg` show each lower wall at eye height. ClassFind rw1, rw2, rw5 were unavailable to the builder. This review assigns those links no visual credit.

## Registered physical walls

| Exact model label | Independent disposition and interval in game metres | Map or builder follow-up |
|---|---|---|
| Harbord plaza and entry | provisional, v0, entrance around x596.7–603 at z893.3; adjacent post and spandrel rhythm visible across approximately x590–613 | DIALOG shows glazed leaves with broad pale horizontal rails. The amendment makes the division legible under the projecting canopy. The real ramp has a return and a raised landing across the frontage. The model shows a single straight incline. Obtain a side elevation and revise the ramp, rails and canopy underside. Hold x613–648.4 beyond this comparison. |
| Plaza cross-wing return | provisional, v0, x590.1 z890–893.4 | Pale turning pier, glazed base and upper sash appear at the right edge in both. The frame cannot check the full 11.6 m run to z881.76. Obtain a northward view from the landing. |
| St. George tall end | checked for brick cheeks and recessed slit, v1, x679.5 z893–913.45 | HRCx and frame show tall continuous brick surfaces either side of a deeply set vertical strip. Lower slit and individual floor glazing are simplified. The archived east-before-mask.png records the displaced City windows before the builder’s fix. |
| North return of street bar | returned, v1, z893 x656.9–679.48 | HRCx sees a long diagonal of punched upper windows above pale piers. The registered model view sees nearly the front edge and a tree in front of the base. Move the comparison camera north of the street end until two or more base bays and upper strips are visible together. Hold checked coverage pending that comparison. |
| Recessed east entrance link | provisional, v1, x656.85 z887–891 | Recession behind the auditorium and taller brick end is supported. HRCx shows a small threshold in the distance; the archived walk reveals a wide stair, rails and thin door divisions. Obtain a straight-on external photo for door count, sill and underside. |
| Auditorium east wall | provisional, v1, x675.4 z866–875 | Broad east brick face and pale base are visible under the trees. HRCx shows a continuous green upper band and light fascia. The registered view hides much of it. Reframe the crown and adjoining southwest shoulder to (656.82,884.74) before extending beyond the evidenced brick. |
| Huron cross-wing | returned for the upper band, v2, x570–570.35 z881.91–919.36 | SimonP supports the lower glazed grid, spandrels and three main rows of punched sash. The top strip beneath a deep brick parapet has closely spaced recessed divisions. The render repeats its ordinary sash row and carries it up to a thin cap. Differentiate that top band, rerender v2. Retain lower-storey evidence independently. The adjoining pale building belongs to world 55. |
| Blind south shoulder | provisional, v2, z919.35 x570.35–577.2, visible upper brick only | World 55 masks grade and more of the east end. The photo shows a much larger opaque upper patch above its pale cladding than appears above the City neighbour. Obtain an oblique looking southeast from Huron before extending toward x590.22. |

## Omitted walls at pedestrian height

Three independent views of the archive model were captured at 960 × 720 and 68°. The filenames below are under staging `game/.renders/`.

| Physical surface | Supplemental view and result | Field follow-up |
|---|---|---|
| Southern long bar at z914 x590–679, lower step at z925 x616–658 | gap. `independent-ramsay-175229-south-east.png`, (683,1.7,924) toward (657,6,914), shows a blank brick plane behind two trees. The Huron and St George photos establish endpoints only. | Photograph northwest from the former Classic Avenue alignment and southeast from Huron, tracing exposed and abutting portions separately. |
| Auditorium northern facets in x642–675 z854.5–865 | gap. `independent-ramsay-175229-north-facets.png`, (657,1.7,847) toward (654,4,859), shows continuous brick with pale base and fascia. | Obtain overlapping Harbord photos in both directions. Keep finish and openings unverified around the turn. |
| Inner western auditorium wall and connector, x642–648 z870–893 | gap. `independent-ramsay-175229-inner-west.png`, (635,1.7,877) toward (646,3.5,880), shows a blank return into a dark connector. | Seek public plaza obliques resolving openings, wall steps and the underside at the connection. |

## Amendment and checks

The 12:57 Toronto canonical board assigned all builders elsewhere. Parent ZIP SHA-256 `676134E68D7DD1CA884F3D5995618CD8301819CC4128D76A7B09C314FC17D484`. Base file and staging digest `7862F04FEB83AD973928A4B6DC62AA44B88736EA3E0F49181B43680AD7D61AE0`. Revised model SHA-256 `0B9D62877E2F4399EEFCFFC439926EFA047ED709C29CF1FFFAA4BB1FB5C3686F`. The local change uses the four existing glazed divisions on the Harbord entrance and adds vertical stiles, middle and lower rails. Width and finish are estimated from DIALOG. The separate east entrance has different evidence.

In `handoff/worker-checkpoints/reviewer-amendments/ramsay-wright-building-20261126T175229992679Z/`, compare `ramsay-wright-building-v0-before.png` and `ramsay-wright-building-v0-after.png`. The base replay matches the exact archived PNG SHA-256. The change is visible on the lower bank of glass doors under the canopy. TypeScript passed. The revised model has 14,737 triangles, 11 material groups and zero isolated overlap groups. Both restricted City scans over (589,0,880) to (649,26,895) returned zero hits. See `render-checks.json` and the five registry-validated proposals in `provisional-coverage.json`.

The parent builder reported 14,577 triangles and zero overlaps. The archived `scene-check.json` has four empty hit arrays and `walks.json` records 1.44 m, 1.02 m and 1.03 m approaches. Those movements confirm the approach samples only. The coordinator owns release.
