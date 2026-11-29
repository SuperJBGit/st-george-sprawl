# Engineering Annex · exterior model

## Registration · November 24, 2026

The sign, address and University exhibit identify 11 King’s College Road as world:125, OSM way 23433288 and the three named City parts 858, 859 and 860. Their baked mean heights are 10.03, 10.88 and 5.72 m. The City maximum at the main block is 14.86 m. The signed bay is on the east, the receding photographed wall faces north, and the building beyond the west gap is Cumberland House. Wallberg has separate parts farther south. [Source packet](../photos/engineering-annex/references.md)

The east and north eave controls from two modern photographs support a main coping about Y 12.86 m. The model retains the 858/859 envelope on hidden faces and the baked rear roof step. Part 860 lies inside that shell. The east entry uses the 858 plan and its documented north splay, with the bay roof set separately from the main block. The smaller scale and obliquity of the north lane limit the reproduced window band to the near three bays. Heights and bay spacing are estimates from the photographs.

| Detail | Game X/Z endpoints | Height and coverage limit |
| --- | --- | --- |
| East upper fascia, arches and north pier | (810.69, 1350.22) to (810.72, 1361.12); pier ends at (810.70, 1352.09) | Main arches and brick frieze above Y 8.95. The last south arch is screened by the elevated connector. The corner pier runs down to grade. |
| Exposed east industrial glazing | (810.65, 1356.53) to (810.69, 1360.78) | Y 1.36–8.95, including two lower lights and the wider factory sash. The van in 2011 and the bridge hide the adjacent south bays. |
| Projecting entrance and the north splay | (812.34, 1352.96) to (812.26, 1355.61); splay to (810.70, 1352.09) | Up to Y 9.15, including stone columns, stairs, blue sign panel, multi-light meeting-room window and cap. Retain the screened south splay. |
| North lane | (810.69, 1350.22) to (789.25, 1350.36) | Y 0.64–12.86, with three approximate window axes. The near louvre is evidenced by both modern photos. Reserve the west end and 860. |

## Replay and limits

Open `model.html?b=Engineering+Annex&v=0` for the original 1,024 × 765 Sutherland frame or `v=1` for the 677 × 800 Sethi exhibit image. The registered cameras fit the east roof corner and far north roof control, the two visible bay corners at both copper courses, and the door threshold. They are approximate, particularly at the farther north openings.

The south and west walls, area behind the connector, and the bay’s south splay need current cleared views. The 1926 photograph establishes the historical rhythm and location of the third storey, but later fabric behind the connector is undocumented.

## Scene comparison

The first renders exposed false red brick around the bay and a generic window projecting above its coping. Splitting the local shell at the two roof levels and modelling the bay separately resolved those artifacts. The final detail also reduces reflections on the industrial sashes and puts the address lettering on the blue sign. The game foreground, connector and side-light conditions differ from the source. The two scene views support seven limited intervals in [local checked coverage](../photos/engineering-annex/checked-coverage.json).

Frames are `game/.renders/engineering-annex-review-v0.png` and `engineering-annex-review-v1.png`. The final model check returned 5,636 triangles, 13 material groups and zero overlap groups. The scene check returned no overlaps in (771, −0.1, 1348) to (815, 15, 1372), and TypeScript passed. The existing buildings on either side, the original collision rings and shared progress manifest are untouched.
