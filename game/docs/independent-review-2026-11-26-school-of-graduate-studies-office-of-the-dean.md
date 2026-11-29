# School of Graduate Studies – Office of the Dean · 2026-11-26

Volta independently reviewed `school-of-graduate-studies-office-of-the-dean-20261126T184332648988Z.zip`. **The revised stone-level sash is usable.** Keep the porch and near southern bay provisional. Return the far bay, the street approach and the clearance of the north-side and rear walls for further work. This legacy loose gallery has five registered model labels. The source inventory describes four physical exposures.

## Exact frames and evidence

In the ZIP, `map-pipeline/reference/photos/school-of-graduate-studies-office-of-the-dean/builder-review/` holds `school-of-graduate-studies-office-of-the-dean-v0.png` (900 × 695), `school-of-graduate-studies-office-of-the-dean-v1.png` (600 × 800) and `school-of-graduate-studies-office-of-the-dean-v2.png` (650 × 480), plus the four `from-ne/nw/se/sw` overviews and `frames.json`. The photos and site plan are attributed in the adjoining `sources.md`.

- v0 and v2 use the same bare-branch southwest photograph by Bob Krawczyk. v0 registers the whole house. v2 crops in on the arch and side bays. The tall stack and roof eave step down toward the rear. The model roof truncates the visual separation above the southern bays, particularly the far stack against the blocky City geometry. [ACO photograph](https://www.acotoronto.ca/images/buildings/Large/c7q13bie5P.jpg)
- v1 uses SimonP's 12 September 2009 summer southwest oblique. The side of the front bay, arch springing, cornice, leaded upper room and planting beside the approach are legible. The photograph shows a narrow footpath crossing a lawn. In all three City frames a dark strip with curbs runs directly past the stair. The sign and planting partly conceal the source threshold. [SimonP, CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:School_of_Graduate_Studies.JPG)
- The plan locates 65 St. George between Wilson and the separate MacDonald–Mowat House, with Prichard Alumni House to the east. The south space is a shared approach between distinct buildings. [Campus & Facilities Planning, September 2015, existing site plan, PDF page 29](https://governingcouncil.utoronto.ca/system/files/ogc/agendas/a1021-5i-2015-2016ex.pdf#page=29)

## Wall decisions and follow-up

Intervals use (x,z) game metres. The three narrow provisional markers in `provisional-coverage.json` passed registered building, label, interval and view checks.

| Model label or physical exposure | Verdict | Compared interval and map follow-up |
|---|---|---|
| St. George · stone base and timbered gable bay | Checked, projecting bay only | (718.28,1063.91)–(718.36,1072.01), v0. The stone plinth, grouped ground sash, timber grid, attic light and gable are identifiable. The amended west ground sash has taller lower lights. Upper gable carving, bargeboard thickness and eave shadow remain simplified. The recessed half toward z1057.83 only has a partly visible plinth. Leave that half open. |
| Front bay · south cheek | Provisional | (718.36,1072.01)–(721.15,1071.99), v1. SimonP shows the narrow ground sash with its high transom and the timber-grid upper cheek. Mark (718.55,1072.01)–(720.90,1071.99), v1. A straight-on detail would refine the thickness of the stone head and sill. |
| Shared approach · arched porch and glazed upper bay | Provisional | West opening (721.88,1071.58)–(721.88,1075.30), v1. The outer cheek continues to (726.00,1075.30). v2 shows the modeled front opening, two side arches, underside and landing. The west front in v1 has a flatter cornice and brighter glazing than the photograph. Mark (721.88,1071.90)–(721.88,1074.93), v1. Obtain a landing-height oblique showing the soffit, recessed door and side-arch profiles. |
| South wall · masonry and projecting sash bays | Provisional near x728–731, return far bay | From (723.12,1072.10) toward (740.20,1073.58), v2. Near upper projection and row of low rectangular lights are supported. Mark (727.60,1072.49)–(730.80,1072.77), v2. Inspect the x735–739.42 projection from the south walk. Its modeled lower lights extend close to the main sill and the upper trim abuts stock brick. Krawczyk shows strong separation of the sill, projecting bay, basement opening and roof edge. Match their heights and recesses with a closer oblique. |
| Wilson side · front roof shoulder and chimney | Provisional roof only | (720.75,1057.83)–(731.91,1057.75), v0. The streetward shoulder and tall red chimney show through branches. No grade-level coverage on this line. A southeast-facing frame from (710,1051.7) should tie the stack to the north facade. |
| North stepped wall and City 819 block | Gap | Beyond the chimney, around (740.24,1059.67) to the low rear projection. Generic brick, four-pane lights and strip trim occupy the pedestrian view. Obtain north passage photos of the footing, setbacks and openings. |
| East end and final southern jog | Gap | x746.10–747.55, z1064.55–1072.50, including the return beyond x740. The rear camera shows stock lights across the step. Photograph facing west from the public end of the Prichard gap and northeast from (735,1076). Keep the two houses distinct on the map. |

Supplemental exact-base ordinary-scene frames are in staging `game/.renders/`. All are 960 × 720, FOV 68°. `independent-dean-184332-wilson-side.png` looks from (732,1.7,1053) toward (730,3.5,1058). `independent-dean-184332-alumni-rear.png` looks from (752,1.7,1067) toward (745,3.2,1068). `independent-dean-184332-south-return.png` looks from (744,1.7,1078) toward (739,3.3,1073.8) and shows the abrupt change from the authored sash bay to the generic model. Return the shared footpath and lawn to the street/landscape owner with the plan and v0/v1.

## Isolated amendment

The 13:54 board had no same-building builder. ZIP and staging model digests agreed at inspection. The revised model raises the intermediate horizontal division to approximately three-quarters height on the ground sash of the west bay and south cheek. SimonP shows this especially clearly on the cheek, and Krawczyk shows the transoms across the front. The upper sash and other elevations retain their original dimensions. The amendment folder is `handoff/worker-checkpoints/reviewer-amendments/school-of-graduate-studies-office-of-the-dean-20261126T184332648988Z/`.

| Item | SHA-256 |
|---|---|
| Original ZIP | `acbd09067b21208e0e05bff9f025fb1b5800885df27381097077a7bfa109af27` |
| Exact base model | `9f49757e9f3d575e6e5f8b67de2fe01cae95fb5fa574211fece648a0c69859b3` |
| Revised `school-of-graduate-studies-office-of-the-dean.model.ts` | `71727c409782ffe68bdb99abcd0c8c4d4b04b9055a722fb88b825e465f350234` |
| `school-of-graduate-studies-office-of-the-dean-v1-before.png`, exact gallery digest | `373adeee10660be366e3ad1087f64948525f13da1cda9dac5f653c50152aadc8` |
| `school-of-graduate-studies-office-of-the-dean-v1-after.png` | `d7b15fc6ed399b8e0dbc92c822d2c5a7736bc369aac666098d022bc5967d3d58` |

Both renders used v1, (710.3,1.66,1082.9) toward (722.2,6.73,1070.2), FOV 57°. The revised v1 shows the raised division on both faces. Both bounded ordinary-scene scans from (716,0,1056) to (749,17,1077) reported zero overlaps. See `render-checks.json`. Revised TypeScript and the isolated model check passed with 4,242 triangles, ten material groups and zero overlap groups. Coordinator owns integration and publication.
