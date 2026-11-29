# Campus roadside sidewalks

## Current 3D edge pass

The current mesh covers 80,023.33 m² from 97 ground-level City sidewalk features across 52 populated tiles. The 18 selected streets include both Queen’s Park crescents, University Avenue, Avenue Road and Queen’s Park. The selection window extends 16 m from the nominal road half-width to capture wide Bloor boulevards. Only City sidewalk inside that window is eligible. Within their respective selection windows, Crescent East has 1,824.1 m² of finished sidewalk, Crescent West 1,841.2 m² and University Avenue 4,151.6 m². Intersecting street windows can count the same corner. At the crescents, two park land-use envelopes contain surveyed sidewalk. Detailed planting areas, City/OSM buildings, bespoke park walks, road decks and physical curb clearance still clip the surface.

At Huron x 535–537, z 1511, the City west sidewalk measures 1.63 m across. The former 3-pixels-per-metre ground texture drew a 2.4 m wide OSM footway there. Its filtered edges remained visible beside the mesh. At Bloor x 443.4, z 434.3, 4.30 m² of a 1.2 m radius sample around the mapped footway centre fell outside the previous mesh. The old corridor cutoff also truncated the City's mapped sidewalk.

The bake now outputs partial or complete replacements for 367 parallel fallback paths. It keeps transverse links and path runs away from the physical layer. A second mask clips the ground painter’s widened curb stroke within 2.2 m of the surveyed surfaces. The 3D ground painter uses an inset, muted pavement fill for the far LOD. The 2D callers use their existing path and curb paint. None of these masks change crossing geometry. Mesh coordinates remain planar; review grade separation independently at the Hart House overpass.

The current mesh has 79,395 triangles and occupies 2,119,516 bytes as source JSON. The path replacements and tile masks occupy 308,138 bytes. Render comparisons use the same ground builder as fp.html. Both the before and after panels have the physical sidewalk layer enabled. Capture resolution was 880 × 540, with identical camera settings per pair. Hardware frame timing is pending.

| Camera | Eye → target (game x,y,z) | Horizontal FOV | Visible sidewalk draws / triangles |
| --- | --- | ---: | ---: |
| Bloor West south sidewalk | (446,1.67,435.1) → (434,.25,433.8) | 75° | 5 / 6,265 |
| Huron west sidewalk south of College | (535.2,1.60,1511) → (535.2,.2,1521) | 76° | 4 / 6,346 |
| Queen’s Park east spot-check | (1275.4,1.65,878.9) → (1273.9,.7,863.2) | 76° | 4 / 7,000 |

Matched comparison: `game/.renders/campus-sidewalk-edges.jpg`. Final integrated TypeScript check passed. Regenerate both datasets with the bake command below.

## First-pass baseline


The game draws 61,899.98 m² from 78 City ground-level sidewalk features near 13 streets. The imported polygons have 39 interior rings after corridor and world clipping, before local exclusions. The bake retains planting openings, street-corner outlines and recesses present in those polygons. It does not infer ramp slopes or tactile tiles. The game keeps its existing curb elevations and pedestrian height model.

The selection follows College, Harbord, Hoskin, Huron, St. George, Bloor West, Spadina Avenue, Devonshire Place, Russell, Ursula Franklin, Bancroft, Willcocks Street and Sussex. It extends up to 9 m beyond the nominal mapped road half-width. Intersecting roads, mapped service drives, curb envelopes, both bespoke St. George windows, building footprints, greens, Queen’s Park walks and circle paving are subtracted. The extent in game metres is x 0–1699.4 and z 0–1833.4. The mesh polygons give the precise coverage for the tracker, including gaps. Site changes or private driveway crossings missing from both source maps are unverified.

Reproduce with Python, pyshp and Shapely 2.1 using `python map-pipeline/bake_campus_sidewalks.py sidewalks-4326.zip`. The WGS84 source archive SHA-256 was `bc54cfde8fb28c8b3343d14cd64ddca64130e9339e0bb2eea3196000f704c2a9`. The bake checks clip-mask intersection, snapping displacement and triangulated area. Contains information licensed under the Open Government Licence – Toronto, and © OpenStreetMap contributors. [City Physical Area of Sidewalks](https://open.toronto.ca/dataset/topographic-mapping-physical-area-of-sidewalks/) · [OSM attribution](https://www.openstreetmap.org/copyright)

## Game and tracker geometry

Each entry of `game/src/fp/campusSidewalks.data.json` is [tileX, tileZ, vertices, indices]. Vertices are triples [localXcm, localZcm, finish]. Add the origin in metres to the local centimetres divided by 100. Indices address triples of vertices. The low finish bit marks the inner 10.5 cm border and the second bit selects east–west slab orientation. Sawcut pattern, colour and border width are estimated finishes. All 43 populated tiles share one material and one mipmapped texture. The 212.5 m tile surfaces sit 14 mm above ground. Distance LOD switches to the base ground beyond 385 m from a tile centre with 8% hysteresis.

## Render verification

`game/.renders/campus-sidewalks.jpg` shows the same live harness scene with the sidewalk group hidden and visible. Both views were captured at 880 × 540 with headless Edge and SwiftShader. Mesh render callbacks counted the additional main-camera submissions. The full mesh is 62,104 triangles and its source JSON is 1,654,442 bytes. These are geometry costs; hardware frame timing is pending canonical testing.

| View | Eye and target in game metres | Horizontal FOV | Added draws | Added triangles |
| --- | --- | ---: | ---: | ---: |
| Walking, College north side | (770, 1.68, 1436.8) toward (788, .85, 1437.6) | 75° | 2 | 3,429 |
| Driving, St. George | (702.4, 1.22, 998) toward (695.1, .67, 976) | 76° | 4 | 8,279 |

The first walking review showed longitudinal joints along College because one connected polygon included a turn. The revision orients each triangle using the nearest road segment. The final comparison shows transverse joints and a defined border along College. At driving height the border is subtler and the mapped surface stays behind the curb. The final integrated TypeScript check passed.
