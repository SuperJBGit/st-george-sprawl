# Gerstein · entrance landings and southwest stone returns

The starting checkpoint had five coverage records, Samuel's west entry and sash banks, the upper west and north tower faces, and the first historic reading-room bays. This pass retains those records and the calibrated Circle views. It adds depth to both street-level approaches and uses the southwest source for the separate gabled wing. [Checkpoint](../../../models/gerstein-science-information-centre.md) · [Original coverage](../coverage.json)

## Sources and model limits

Sarbjit Bahga photographed all three new sources on 7 June 2018. The local copies are proportionally resized full frames. The vertical tower photo is oriented upright. All three retain [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

| Local reference | Source | What it resolves |
| --- | --- | --- |
| [bahga-southwest.jpg](bahga-southwest.jpg), 960 × 576 | [Southwest view](https://commons.wikimedia.org/wiki/File:Gerstein_Science_Information_Centre._View_from_south-west.jpg), 5182 × 3110 | The west gable's triplet and the contiguous seven-arch run around the south corner. The ramp and planting conceal much of the south basement. |
| [bahga-tower-door.jpg](bahga-tower-door.jpg), 640 × 960 | [Historic entrance](https://commons.wikimedia.org/wiki/File:Entrance_to_Gerstein_Science_Information_Centre.jpg), 3456 × 5184 display | Dark double doors, scroll pattern, bracket lamp and the outer moulding's relief. Ivy masks the right jamb and the bottom of the photograph crops the stair. |
| [bahga-samuel-steps.jpg](bahga-samuel-steps.jpg), 960 × 640 | [Samuel entrance](https://commons.wikimedia.org/wiki/File:Entrance_to_Sigmund_Samuel_Library.jpg), 5184 × 3456 | Exposed stone stair end and landing. The hedge and receptacle hide the far end. The original front comparison supplies the stair's transverse scale. |

World 2401 and City 939/946 register the southwest corner at (983.01, 1194.60). The west wall runs to (982.90, 1183.99), and the south wall runs to (1003.85, 1194.50). The model facing clears the overlapping City walls by roughly 0.4 m. The first southwest camera fit uses the three massing corners and the photographed eave points, with the eye held near walking height. The southeast base is partially hidden behind the ramp, so its vertical fit has lower weight.

The west gable has three arched lights, three upper rectangular sashes and two readable lower windows. The south run has seven middle arches, three grouped upper arches, four flanking rectangular sashes and five partially visible basement heads. The first implementation carries the original stone material recipes around the corner. The arrangement of the visible openings comes from the photo. Sill heights and stone relief are image estimates. The hidden west court, deep Samuel return and lower north tower return still need direct photographs.

## Replay

| View | Eye → aim in game metres | Horizontal FOV | Output |
| --- | --- | --- | --- |
| 0, Samuel matched | (950.518, 1.65, 1117.852) → (970.465, 5.491, 1116.404) | 66.864° | [960 × 636](samuel-matched.png) |
| 3, southwest matched | (959.43, 1.65, 1207.65) → (984.06, 5.00, 1187.50) | 64.25° | [960 × 576](southwest-matched.png) |
| 4, ordinary historic entrance | (967.50, 1.67, 1152.40) → (975.30, 3.50, 1150.56) | 60° | [960 × 720](historic-entrance-walk.png) |
| 5, ordinary south return | (973.50, 1.67, 1201.83) → (990.50, 5.10, 1192.10) | 76° | [960 × 640](south-return-walk.png) |
| 6, Morrison source fit | (1085.06, 1.75, 1047.47) → (1062.01, 6.10, 1066.17) | 36.50° | 960 × 677, foreground wall blocks the sightline |
| 7, ordinary Morrison approach | (1053.25, 1.67, 1064.70) → (1029.85, 6.85, 1096.00) | 71° | [960 × 640](morrison-walk.png) |
| 8, historic portal relief | (968.52, 1.69, 1149.98) → (983.03, 12.32, 1150.69) | 50.01° | [640 × 960](historic-entrance-matched.png) |

## First builder packet · 25 November 2026

| Face | Prior coverage and ready geometry | Limits and next revision |
| --- | --- | --- |
| Samuel west entrance | Checkpoint view 0 covered the portal between (974.75586, 1113.89) and (975.01917, 1126.58). The new oblique supports closing the stair sides and exposed landing cheek at grade to Y 1.15. | Bahga 2018 supplies the exposed stair end. Raysonho 2015 controls rise and grade. The hedge and bin screen the other end. The short return on the south side is still open. |
| Historic west tower portal | The existing record covered the upper tower and left the entrance partly obscured. The lower door, bracket lamp and moulding are authored on the existing west face. Proposed plan chord (975.95, 1149.20)–(975.90, 1152.03), Y 1.65–4.35. | In view 8, the lamp top is around (345, 659) versus (348, 665) in Bahga. The outer arch relief lands about 45–55 px low and the stone relief is simplified. The frame cuts the stair toe. Use the ordinary view to inspect the landing. Provisional three-rise stair based on the existing Y 0.41 threshold and visible handrails. |
| Historic southwest gable | Newly authored on City 939/946 west edge. The matched span proposed for coverage is (982.92, 1186.10)–(983.00, 1193.10), at Y 5.85–7.25 and Y 8.30–10.92. | Bahga 2018 resolves the arch heads and upper rectangular row. The apex is about (494, 18) versus (500, 15). The west triplet's lower sill is partly tree-screened. The matched roof line was restored by replacing only the photographed southwest strip of City roof. |
| Historic south stone return | Newly authored from (983.01, 1194.60) to (1003.85, 1194.50). Proposed checked interval (984.33, 1194.59367)–(1002.53, 1194.50633), Y 3.23–11.42, limited to visible arch and sash rows. | Bahga 2018 resolves the seven middle arches, grouped upper arches and flanking sashes. The ramp and snow-free planting edge screen the basement. Five basement heads and their depths remain provisional. Stock City walls farther east remain visible in the SE overview. |
| Morrison east and north | Previously City-only. Architectural daylight and dusk frames establish the continuous east glazed run (1029.17, 1077.74)–(1029.37, 1118.79), Y 2.11–16.87, and the glazed north terminal return (1022.56, 1077.76)–(1029.17, 1077.74), Y 5.62–16.87. The 2003 university article identifies Morrison as the east addition. | All new intervals are provisional. The primary fit is blocked by a game foreground wall. View 7 shows the proportions at 1.67 m without clipping, with trees interrupting the far end. Bay depth, low rectangular recesses and the copper barrel depth remain estimates. The two published frames share almost the same sightline. [University account](https://magazine.utoronto.ca/campus/places/u-of-t-gerstein-library-addition-morrison-pavilion/) · [ACO daylight](https://www.acotoronto.ca/images/buildings/Large/MorrisonPavilion.jpg) · [ACO dusk](https://www.acotoronto.ca/images/buildings/Large/MorrisonPavilionR.jpg) · [2004 OAA award record](https://architecture-excellence.org/entity/morrison-pavilion-at-the-gerstein-science-information-centre-university-of-toronto/) |

The ACO/award views are linked architectural references. The daylight photo appears in the award archive credited to Architectural Ontario. The capture dates and reuse terms are unstated. Both show the same east and north elevations. Dusk reveals interior mullions and the low north opening through shadows. The labelled city model bounds cover X approximately 974–1047, Z 1077–1195, and Y 0–26.60 m. Roof clip geometry is confined to the affected named source pieces and the existing generator's area check passed.

The saved ordinary scene reports [no overlap groups](scene-check.json) in the Samuel, tower, southwest and Morrison boxes. [Four diagonal cameras](gerstein-side-final-overview.json) and [NE](gerstein-side-final-from-ne.png), [SE](gerstein-side-final-from-se.png), [SW](gerstein-side-final-from-sw.png), [NW](gerstein-side-final-from-nw.png) are inspection artifacts. They do not add checked lengths.

## Source inventory and release boundary

| Approach | Status and footprint tie |
| --- | --- |
| N · Hart House Circle | Part visible. The Morrison north tower return is visible from NE. The broad Samuel/loading side west of the tower is outside those frames. The campus geology walk identifies the loading dock and stone but does not provide a registered whole-wall elevation in this packet. |
| NE · Hart House Circle / Queen's Park path | Part visible. ACO day and dusk show Morrison's east wall and adjacent north tower return, City 935. Game trees and a foreground block limit the matched sightline. |
| E · Queen's Park park path | Part visible. Morrison's north glazed run is supported. The faceted middle projection and the deeper stacked east and southeast volumes are outside that credit. |
| SE · Anatomy Lane toward Queen's Park Crescent West | Neighbor obstruction or no source. The wider overview displays the volumes and backs, while the verified source looks at the southwest wing from the opposite end. |
| S · Anatomy Lane | Matched on the historic south stone run through X 1002.53. The screened basement and adjoining stack/service wall still need a square-on source. |
| SW · Circle to Anatomy Lane | Matched on the west gable and the adjoining return. Bahga's photograph ties both corners and the south cross gable to City 939/946. |
| W · King's College Circle | Matched at the Samuel main entrance and historic tower relief. SimonP and Bahga support the parapet, porch and portions of the original reading room. Trees and other foreground objects limit the intervening link and court. |
| NW · northern Circle path | Part visible. SimonP establishes the upper north tower return. Bahga's wider northwest angle shows an arched door and a different gable through two trees. Its end bay could not be tied independently to the stepped City wall, so it supplies no additional geometry or credit at release. |

The source search covered the existing Raysonho and SimonP plates, Bahga's Commons entrance and diagonal views, the university library history, the ACO and OAA award photographs, the campus geology walks and the Medical Sciences/Anatomy Lane approach. The daytime award image duplicates the ACO daylight view. Neither the campus walk metadata nor the neighboring-building search provided a registered, modern lower-service elevation. [Bahga northwest candidate](https://commons.wikimedia.org/wiki/File:Gerstein_Science_Information_Centre._View_from_north-west.jpg) · [Campus geology walk](https://storymaps.arcgis.com/stories/acde588702d445a8bbb61516e8fd34da) · [U of T building history](https://exhibits.library.utoronto.ca/exhibits/show/utl125/library-buildings/sigmund-samuel-gerstein)

Checkpoint files are `game/src/fp/buildings/gerstein-science-information-centre.model.ts`, `game/src/fp/buildings/gerstein-historic.ts`, `map-pipeline/bake_gerstein_roofs.py` and its generated `game/src/fp/gerstein-roofs.data.json`. No further geometry work is part of this packet.

### Most useful field photo

From the public Anatomy Lane sidewalk on the Medical Sciences side, stand near (1009, 1201) and look north-northwest across the exposed Gerstein south wall. Include the completed gable corner on the left, the first three bays of the adjoining stack/service wing, their grade and the join returning east. A second useful image is from the paved Circle path between the entrances, near (976, 1135), looking northeast into the 5.70 m Samuel return from (976.44, 1126.65) to (982.14, 1126.77).
