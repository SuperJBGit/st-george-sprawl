# Cumberland House · exterior model

## Registration · November 24, 2026

Cumberland House, 33 St. George Street, is OSM way 141692092, baked world footprint 646 and 2025 City part 71. The City part has mean height 9.02 m and a 14.89 m recorded maximum. Wallberg is south across the gap, and Galbraith is north across the lane. The August 2026 image shows Wallberg's brick wall on the right and a tree-screened line to Cumberland about 40 m away. Source credits and full photo limits are in the [building packet](../photos/cumberland-house/references.md).

The primary plan controls are the west bay's two splays and straight leading edge, the change of plane at the entrance, and the south and west sides of the veranda. RENEW's key plans distinguish the roof footprint from the masonry. The local shell retains the unexposed City ring and its 9.02 m mean height. The plan-supported west block removes the extruded solid from the exposed porch depth and sets the upper wall behind the bay and entry. Finished eave 9.84 m, ridge 12.32 m and chimney top 14.75 m are estimates constrained by the photographs and City maximum. The far end of the south porch and the east and back elevations retain simplified massing.

| Span | Registered limits, game X/Z | Review limits |
| --- | --- | --- |
| Upper west | (741.06, 1358.49) to (741.18, 1377.31) | Five sashes, shutters, cornice and visible roof above. |
| Bay and splays | (738.49, 1358.50) to (737.42, 1359.85); (736.84, 1359.85) to (737.06, 1364.47); (737.66, 1364.49) to (738.61, 1365.34) | One light per splay, two on the straight front, bracketed head and exposed stone base. Planting screens the base. |
| Entry | (738.61, 1365.34) to (738.66, 1370.44) | Door and transom, sidelights, canopy, six estimated risers and railings. Stair geometry is exterior detail. |
| South veranda and visible return | (739.61, 1370.43) to (739.71, 1379.54) to (743.21, 1379.51) | Open columns, balustrade and low roof. Branches and plaque screen portions of the porch. |
| North shoulder and covered porch | (741.06, 1358.49) to (746.90, 1358.49); (738.46, 1352.73) to (738.49, 1358.50) | Show the bare north shoulder and near porch. Farther north masonry openings are screened. |

## Replay

Both image previews are 960 × 720. View 0 fits seven approximate roof, bay, entry and porch controls in the 2023 frontal image, about 6.3 px RMS per coordinate. View 1 uses the same plan and seven approximate controls in the SimonP oblique, about 12.9 px RMS per coordinate. These are fitting residuals and the positions, field of view and height assumptions are estimates.

Open `model.html?b=Cumberland+House&v=0` or `v=1`. The registry retains the City footprint for collision. Current photos of the east entrance, north side behind the Galbraith lane, and the full south veranda from Wallberg would establish the remaining elevations. The historical description alone supplies their orientation.

## Checks

Both 960 × 720 scenes were compared and repeated after lightening the masonry and plinth, revising the sash subdivisions, closing the bay cornice gaps, and shifting the visible dormers and chimneys. The model checker returned 4,032 triangles, 16 material groups and zero overlap groups. TypeScript passed. The scene checker returned no overlaps in (734, −0.1, 1348) to (766, 15, 1381). Captures are `game/.renders/cumberland-review-v0.png` and `cumberland-review-v1.png`.

View 0 confirms the bay composition and general street scale. The game’s fuller foliage screens the entrance and right half of the upper storey. View 1 confirms the entrance, projecting bay, north shoulder and near veranda. Perspective and shadow still differ, and the high end of the chimney extends beyond the render crop. The recessed porch wing, far veranda turn, specific roof details and thresholds are outside checked coverage. Six clipped spans are in [local checked coverage](../photos/cumberland-house/checked-coverage.json).

## 25 November 2026 · St. George bay and veranda

The [west source packet](../photos/cumberland-house/references.md) identifies the south splay against the left jamb of the modern entrance in RENEW's winter photograph. SimonP shows the slender centre column with a stone base and capital between the two broad front sashes. All three bay planes now share three-by-four glazing, sill and paired cornice brackets. The upper west cornice and short north shoulder share their bracket rhythm. The door has panel relief and a deeper pale soffit. The west veranda and near south turn share a lined underside, roof seams, shaped balusters and brackets. Counts and projection depths are estimates.

| Run in game X/Z | Height and review |
|---|---|
| (737.66,1364.49) to (738.61,1365.34), south splay | Authored Y1.39–5.20. View 2 resolves the narrow sash and stone sill, approximately Y1.39–4.29. Retain the joining cornice as provisional where leaves screen it. |
| (738.61,1365.34) to (738.66,1370.44), west entry | Y0.15–5.18 overall. View 2 confirms the steps, door and high transom between the splay and tree trunk. The right sidelight, rail and upper soffit are interrupted. |
| (739.61,1370.43) to (739.71,1379.54), west veranda | Authored Y0.52–4.30 to the last post in Daeva's photo. View 2 shows the near soffit edge and rail through the cropped right edge. Retain the old checked limit Z1376.03. The return toward (743.21,1379.51) is provisional. |
| (741.06,1358.49) to (746.90,1358.49), north shoulder | Brackets on the near cornice Y8.92–9.84; view 1 exposes the corner. The dark porch behind the hedge and the far shoulder lack a comparable street view. |
| East lane, (765.34,1370.09) to (765.21,1358.05) | Oblique, at the near corner only. The August 2025 source identifies Cumberland's buff pier and low porch in the left foreground. The wall behind belongs to Galbraith. Full opening stations and return depth remain unresolved. |

[Before, after and four diagonal inspections](../photos/cumberland-house/west-frontage/). The review-v0/v1 images are the starting model. Astra v0/v1 repeat those poses. All seven final views were captured in one ordinary scene load. View 0 cam (707.15,1.56,1369.77), target (746.93,4.47,1366.77), FOV 57.90°. View 1 cam (727.24,3.14,1356.05), target (759.92,8.78,1378.41), FOV 60.79°. Both are 960 × 720. View 2 cam (725.41,1.97,1367.45), target (764.78,8.98,1368.36), FOV 63.68° at 680 × 679. Its eight approximate photo controls across the two upper sashes, eave, bay corners, entry cornice, threshold and transom give 9.8 px RMS per coordinate. The upper southeast eave misses by about 23 px horizontally. In the game a central trunk masks the right jamb and leaves hide much of the cornice. The northeast and southeast inspections show the simplified rear shell; Galbraith cuts across the northwest overview.

TypeScript passed, with 5,938 model triangles, 17 material groups and zero overlapping-face groups. Ordinary scene scan bounds (734,−0.1,1348) to (766,15,1381) returned zero hits. Shared coverage remains with the publisher.
