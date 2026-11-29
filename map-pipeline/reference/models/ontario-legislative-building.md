# Queen’s Park, Ontario Legislative Building

South exterior review, 24 November 2026. The model and the baked City and OSM layers use the name **Ontario Legislative Building**. The public south approach shows the triple sandstone porch, upper gallery, west rose window, east balcony, copper domes and two different gabled pavilions. The overlay also follows the photographed inward returns and the lower east setback.

## Footprint and scale

City of Toronto 3D Massing 2025 has one named part at zero-based index 6. Its best-fit rectangle is 148.30 × 123.55 m, centred at game (1177.24, 1123.31). The baked uniform roof is 26.20 m and the lidar maximum is 55.04 m. The City ring locates the facing pavilions, inner range setbacks and the unequal projections of the two central towers. OSM way 15089986 identifies the building. Coordinates below use metres, X east, Z south and Y up. Contains information licensed under the Open Government Licence – Toronto. Footprint attribution © OpenStreetMap contributors, ODbL. [City 3D Massing](https://open.toronto.ca/dataset/3d-massing/) · [Toronto licence](https://www.toronto.ca/city-government/data-research-maps/open-data/open-data-licence/) · [OSM way](https://www.openstreetmap.org/way/15089986) · [OSM terms](https://www.openstreetmap.org/copyright)

The heights of the projecting mouldings, arches and roof pitches are photo fits. The central ridge is 53.14 m and the two dome finials reach 43.09 m. The photo fit places the centre porch face at Z 1183.51, ahead of a stepped recess in the City outline. The front of the recessed west range follows the outer line of the small projections recorded by the City. The stair runs, column diameters and wall relief are visual estimates.

## Architecture and independent photographs

Richard A. Waite designed the Richardsonian Romanesque building, which opened in 1893. The Legislative Assembly identifies the three entrance arches as pink Credit Valley sandstone. It describes the central carved frieze as 21 m long and distinguishes the west tower’s rose windows from the east tower’s covered balcony. The model represents the south-facing rose, the balcony opening, four circular gallery lights and the central medallion. The carved figures are reduced to shallow relief. [Assembly building history](https://www.ola.org/en/photo/historical-overview) · [Entrance arches](https://www.ola.org/en/photo/front-entrance-arches) · [Assembly exterior description, p. 3](https://www.ola.org/sites/default/files/common/pdf/Restoration%20and%20Modernization%20of%20Ontario%E2%80%99s%20Legislative%20Building%20media%20kit.pdf)

The four source JPEGs are uncropped Wikimedia Commons renditions in `map-pipeline/reference/photos/ontario-legislative-building/`. Architectural surfaces in the game use procedural materials. The comparison sheet resizes the credited photo panels and reprojects the southwest photograph. Each photo panel retains its source licence.

| File | Author and licence evidence | Exterior evidence |
| --- | --- | --- |
| `front24.jpg`, 1280 × 960 | Gatorfan252525, 6 July 2024. [Source and attribution](https://commons.wikimedia.org/wiki/File:View_of_the_front_of_the_Ontario_Legislative_Building_in_July_2024.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Full south front, pavilion gables, inward returns and setback at east. Wide-angle capture shows more of the inner elevations than the distant, tree-obstructed views. |
| `wide21.jpg`, 1280 × 825 | Maksim Sokolov (Maxergon), 13 November 2021. [Source and attribution](https://commons.wikimedia.org/wiki/File:Ontario_Legislative_Building.jpg) · [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) | Southwest lawn view. Independent check on the centre roof, dome silhouette, scale of the wings and separation between the gables. |
| `lund16.jpg`, 1280 × 618 | Ken Lund, 28 September 2016. [Source and attribution](https://commons.wikimedia.org/wiki/File:Ontario_Legislative_Building,_Toronto,_Ontario_(30003267185).jpg) · [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/) | Frontal detail of the lower arcade, fanlights, frieze, attic and tower heads. Trees hide most of the lower range bays. |
| `arch07.jpg`, 1280 × 1707 | Joshuapaquin, 23 May 2007. [Source and attribution](https://commons.wikimedia.org/wiki/File:Ontario_legislative_building_front.JPG) · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) | Close-up of the voussoirs, clustered columns on plinths, recessed side glazing, fanlight divisions, balustrade and relief. Used for detail, without a fitted camera. |

## Cameras

All four are pedestrian-height cameras. The 1.65 m eye height is an assumption. The two frontal fits use corresponding tower bases, band lines, pavilion peaks and roof features, with the City plan fixed. Heights and camera poses are estimated together. The errors below are in-sample RMS per image coordinate. They describe the registration controls and do not measure the accuracy of individual carvings or windows.

| Harness view | Image and lens | Camera → target (X, Y, Z) | Registration |
| --- | --- | --- | --- |
| 0, south forecourt | 1280 × 960, horizontal 108.852° | (1178.798, 1.650, 1221.405) → (1178.479, 13.695, 1183.263) | July 2024 full frame. 5.62 px. The wide lens makes the two inward returns especially clear. |
| 1, southwest lawn | 1200 × 700, horizontal 60° | (1158.653, 1.650, 1279.985) → (1176, 21, 1170) | November 2021. Ten controls with the building levels held fixed, 6.64 px in the source. The original crop is modelled with a level camera, focal length 754.77 px, principal point (640, 713.916), yaw 17.977° east of game north. The comparison reprojects it into the centred game view. |
| 2, south arcade | 1280 × 618, horizontal 73.192° | (1178.930, 1.650, 1238.430) → (1177.023, 13.846, 1200.382) | September 2016 frontal crop. 8.68 px. The real photo has small residual perspective and alignment differences, most visible at the tower crowns. |
| 3, south approach | 1600 × 800, horizontal 85° | (1178.2, 1.65, 1248.4) → (1177, 19.4, 1178.8) | Presentation camera chosen to include both pavilions and the porch at walking height. Produces `game/.renders/queens-park-legislature.jpg`. |

As an independent location check, the Commons camera geotags project to (1178.30, 1226.45) for the forecourt and (1179.15, 1247.50) for the Lund view. Those positions lie 5.07 m and 9.08 m from the image-fitted camera centres, respectively. Both fits put the photographer closer to the building than the geotag.

To reproduce the game render, serve `game` with Vite and open `/model.html?b=Ontario%20Legislative%20Building&v=3&w=1600&h=800`. The photo, City-only baseline and final images for the first three cameras are in `exterior-review.jpg`, alongside the source photos.

## Compared segments and revisions

`coverage.json` alongside the photos contains nine records in the shared coverage map’s `facades` format. Each carries the exact baked name, model segment label, City endpoints, view index and review note. The central-front map segment stretches from (1159.80, 1182.85) to (1194.03, 1184.99). It spans the two projecting tower faces and the recessed entrance as a single coverage line. The other records cover the west and east recessed ranges, the two south pavilion gables, their two inward returns, and both visible faces of the smaller east setback. Only these stretches were reviewed.

1. The City-only baseline showed a continuous generic block and a flat roof. The first overlay established the porch voids, twin domes, gables, window rhythm and range setbacks. Comparison exposed a strip of generic wall between the east range and pavilion. The central roof sat low and the west clerestory had one extra opening.
2. Followed the two mapped faces of the east step, raised the central ridge, separated the two pavilion silhouettes and corrected the west clerestory to four rectangular openings below five roundheads. Widened the arch mouldings, grouped the columns on plinths, added the recessed side lights, divided the upper fanlights and gave the frieze and cornices more depth.
3. The wide forecourt comparison exposed projecting slivers of roof beyond the pavilion shoulders. Moved the eaves to the stepped wall line and adjusted the valleys. A scene scan located a small material overlap at the west eave. Trimmed the return at its junction with the front wall.

Final checks in the staged game on 24 November 2026 passed. `node game/tools/check-building.mjs "Ontario Legislative Building"` reported 18,315 triangles, ten material groups and zero overlap groups. The harness returned an empty array for `zfight([1113, -0.01, 1148, 1245, 55.05, 1189])`, covering the complete authored south frontage with its stairs and roofs. From `game/`, `npx.cmd tsc --noEmit` exited 0.

The north elevation, outer longitudinal walls and rear roof retain City massing. The rendered stone and glass are stylized, and the secondary wings flatten some small setbacks. The source shows deeper shadows beneath the arches and finer sculpture, glazing and stone carving. The gallery flags, exact tracery and individual sculpted figures are omitted. Staged trees obscure much of the centre from the southwest lawn. The compared views retain the staged street furniture and vegetation. Park paths, drives, landscape and walk starts belong to the separate site integration.
