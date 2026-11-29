# St. George Street sidewalks at Bahen and Galbraith

## Reviewed frontage

The two runs start on a cross-section 7 game metres south of the Galbraith Road intersection and end beside the south return of Galbraith Building, opposite the south wing of Bahen. Each covers 62 m along St. George Street. For the coverage map, the OSM road centreline runs from **(703.21, 1279.00)** to **(705.14, 1341.00)**. The block continues south to College Street beyond this review.

| Sidewalk | City polygon OBJECTID | OSM through-walk endpoints (game X, Z) | Finished area |
| --- | --- | --- | ---: |
| West pavement along Bahen’s east face | 11962 | (696.88, 1279.00) to (696.98, 1341.00) | 413.52 m² |
| East pavement along Galbraith’s west face | 11964 | (710.06, 1279.00) to (710.15, 1341.00) | 148.89 m² |

## Geometry and finish

Toronto’s physical sidewalk polygons supply the boundary vertices and planting openings. The archive dates the two feature geometries to January and June 2021, respectively. The 2025 8 cm City orthophoto shows the west frontage splitting around planting beds and widening at Bahen’s entrance. The east frontage has a narrower through-walk and several street-side recesses. Tree crowns and shadows conceal some ground edges. The bake retains the mapped outline there and clips it to the game’s road deck, curb envelope, greens, OSM buildings and City massing. The new surface sits 14 mm above the base-map paint. This is a render offset. The curb profile and the pedestrian height model are existing game geometry. [City physical sidewalk polygons, Open Government Licence – Toronto](https://open.toronto.ca/dataset/topographic-mapping-physical-area-of-sidewalks/) · [2025 City orthoimagery](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2025_color_8cm/MapServer)

The imagery check used EPSG:3857 export bounds `-8838446,5412863,-8838346,5413013` at 800 × 1200 pixels, reviewed north-up in the game grid. The delivered material is procedurally drawn. The local OSM extract tags the two main ways 204341168 and 546145319 as concrete sidewalks alongside St George Street. Way 1323304606 records the parallel approach on the Bahen side. The OSM walk coordinates above identify the reviewed length. City polygons define the actual fill. Contains information from the City of Toronto and © OpenStreetMap contributors.

Slab lengths (1.5 m), joint phase, approximate 6 m expansion rhythm, edge widths (18 cm streetward and 11 cm at the back and planting pockets), texture and colours are estimates. Toronto’s TS 3.70 specifies transverse contraction joints, expansion joints at a maximum of 6 m, and a longitudinal contraction joint 1.5 m from the curb on slabs at least 3 m wide. The bake limits the longitudinal joint to full transverse bays with at least 3 m of paved width. Actual individual joint positions and edge finishes have no survey control here. [City concrete sidewalk specification, section 3.70.07.11](https://www.toronto.ca/wp-content/uploads/2025/09/90ea-ecs-specs-roadspecs-TS-3.70-Sep2025.pdf)

## Reproduce and check

Download the WGS84 shapefile resource named **Sidewalks - 4326.zip**. The generated data header records the full archive SHA-256. Run from the project root with Python, pyshp 2.x and Shapely 2.1 or newer. [City shapefile](https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/02e9d0b9-a7c8-45e6-9200-ba17decf65c6/resource/fca82162-ab4f-4d8b-be16-676d802efee9/download/sidewalks-4326.zip)

```powershell
python map-pipeline/bake_stgeorge_sidewalks.py sidewalks-4326.zip
```

The bake checks both feature IDs, triangulated coverage, overlap and clearance after millimetre coordinate rounding. The final comparison in `game/.renders/stgeorge-sidewalks.jpg` shows two matched cameras in playable City mode. The comparison toggles just the sidewalk mesh in the same scene. The Bahen camera is at (694.9, 2.15, 1307.5), looking toward (691.6, 0.35, 1318.3) at 72° horizontal FOV. The Galbraith camera is at (711.55, 2.05, 1315), looking toward (712.0, 0.42, 1305.1) at 74°. Each image is 880 × 560. On the Intel Arc 140V, enabling the mesh added one draw call and 1,442 triangles at each camera.
