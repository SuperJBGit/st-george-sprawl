# Street fixtures and College Street, 24 November 2026

The map has 2,399 standalone lamp records and 133 signal records. Every pole base projects from an individual source point. The previous bake kept 311 OSM lamp nodes and added 744 lamps at alternating 32 or 40 m intervals. It grouped 83 in-bounds OSM traffic-control nodes into 76 locations, tried four fixed offsets at each, and emitted 300 invented supports.

## College Street

The audit follows the College centreline from St. George/Beverley to King's College Road, with 18 m on either side. It extends 40 m west to include the eastbound Beverley stop and 18 m east to include the King's College corners. The adjacent McCaul stops lie outside it.

| Layer | Previous | Current | Evidence |
| --- | ---: | ---: | --- |
| Standalone lamp poles | 6 | 18 | All six previous positions were generated. All 18 current anchors are classified City poles. The local context assigns 16 road and two pedestrian fixtures. |
| Signal masts | 4 | 3 | Three City combined light/signal poles at operating site PX 0827. Each includes a light on the same mast. |
| Shelters | 0 | 2 | City assets SH-03465 and TR-04033 at TTC stops 815 and 845. |
| Separate stop poles | 0 | 0 | GTFS confirms two boarding locations. The evidence locates the shelters and leaves separate signpost coordinates unresolved. |
| Bike-parking positions | 7 | 37 | Seven OSM bollard nodes and 33 existing City ring records, with three one-to-one matches within 3 m. No City multi-capacity rack record in the audit area. |
| Baked crossings | 5 | 5 | Original coordinates, widths and headings. |
| Tram track lines | 2 | 2 | Original world rail segments, each about 218 m inside the audit area. |

Toronto documents at-grade separated cycle tracks from Spadina to Bay. Its description places the integrated cycle/streetcar platforms in the Manning-to-Spadina section. The 2025 aerial shows the College track pair, junction markings and the curbside boarding areas on the audited block. [City College Street Upgrades](https://www.toronto.ca/services-payments/streets-parking-transportation/cycling-in-toronto/cycling-infrastructure-definitions/college-street-upgrades/)

**St. George/Beverley.** City IDs 129277, 129283 and 129289 align with visible support groups on the 2025 aerial. The model assigns a single primary head to each, using OSM incoming ways 446790437, 249842977 and 4652034, respectively. This is a partial reconstruction of a skew junction. Arm reach, indication facing, and the omission of unresolved secondary/pedestrian heads are modelling decisions. King's College Road has a mapped crossing and no supported traffic-signal mast in this bake.

**Transit.** The November TTC feed spans 1 November through 21 December 2026. Its stop times and trips place 506/306 eastbound at 815 (Beverley) and westbound at 845 (St. George). The south-side City shelter point is about 16 m east of the identifiable glass roof. The bake uses the roof centre, read at pixel (62,425) in a game-aligned audit image starting at (677,1411), at 10 pixels per metre: game (683.2,1453.5). The north-side shelter retains its inventory coordinate. The source export used EPSG:3857 bounds `-8838395,5412715,-8838065,5412890`, size 2640 × 1400, from the dated City service. [TTC feed](https://open.toronto.ca/dataset/ttc-routes-and-schedules/) · [City shelter inventory](https://open.toronto.ca/dataset/street-furniture-transit-shelter/) · [2025 City orthophoto](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2025_color_8cm/MapServer)

**Bicycle parking.** Existing City ring IDs BP-27389, BP-46494 and BP-46496 match existing OSM points. The bake retains those OSM positions and adds the 30 other City records. Nearby rings with separate asset IDs often are separate stands. Tree cover and coordinate offsets leave some possible cross-inventory matches unresolved. Ring orientation toward College is estimated. [City locking-ring inventory](https://open.toronto.ca/dataset/street-furniture-bicycle-parking/) · [Multi-capacity rack inventory](https://open.toronto.ca/dataset/bicycle-parking-racks/)

## Map-wide sources and contract

Contains information licensed under the Open Government Licence – Toronto. The City pole CSV is a 23 November 2026 publication. All 3,017 clipped records have a 2021 geometry-maintenance date. The City describes manual aerial digitization, nominal ±30 cm ground accuracy and gaps from shadow, buildings and construction. This bake has no independent survey of current supports. [Topographic Mapping – Poles](https://open.toronto.ca/dataset/topographic-mapping-poles/) · [Toronto licence](https://open.toronto.ca/open-data-licence/)

- **Lamps** use `[x,z,armHeadingRad,kind?]`. Kinds are `"pedestrian"` and `"road"`. There are 2,241 City and 158 OSM standalone anchors. City code 6004 explicitly identifies pedestrian fixtures. For other mapped lights, a pole within 6 m of the estimated motor-road edge uses a road fixture. Otherwise a mapped walking route or plaza within 6 m supports a pedestrian fixture. There are 1,612 road, 479 pedestrian and 308 untyped records. Numeric OSM compass directions take precedence when associated. Other headings toward a street or walking route are estimates. Fixture size, manufacturer and exact arm shape are unresolved.
- **Signals** use `[x,z,armHeadingRad,armLengthM,faceHeadingRad,hasRoadLight?]`. Zero radians points toward +X and π/2 toward +Z. The arm runs from the support to the head. The face points upstream toward the driver. Of 133 supports at 45 operating sites, 67 carry a shared street light. City class 6008 identifies a signal pole and 6005 a combined pole. City 6006 identifies a street light. All 417 miscellaneous supports were excluded. A combined pole with an unresolved approach can still supply a standalone lamp.
- **Approach inference.** The City's operating-site data confirms traffic control. A nearby OSM control node shared by at least three road links can register the junction centre. Incoming tangents respect mapped one-way direction. The model selects a far-right support for at most one primary per direction, with an estimated reach of 1.2–6.5 m. The three reviewed College approaches have explicit support-to-way associations. OSM traffic-control points alone supply no mast coordinates. The City guideline describes primary and secondary placement. Actual head counts, mast bearings, reach, controller state and phase timing are unavailable. [City signal inventory](https://open.toronto.ca/dataset/traffic-signals-tabular/) · [Toronto signal design guidance, §03.06](https://www.toronto.ca/wp-content/uploads/2025/09/97a1-ts-specs-tcspecs-TTR-801.320-Sep2025.pdf)
- **Gaps.** Historical points inside the redeveloped Front Campus and Hart House review footprints are held pending current pole evidence. Possible Back Campus sports lights within 8 m of the turf are held separately. Buildings, playing surfaces and carriageway interiors are checked before emitting. The bake merges City supports within 1 m and suppresses OSM duplicates within 4 m of an accepted City base or 1 m of an accepted OSM base. Map data © OpenStreetMap contributors, ODbL. [OSM licence](https://www.openstreetmap.org/copyright)

## Reproduce

Run from `map-pipeline/` with the project's Python and Shapely 2.x. The normal bake works offline. The fixture audit records accepted coordinates, classification/heading basis, City operating site, incoming OSM way, duplicates and exclusions.

```powershell
python bake_street.py raw/osm_street.json ../game/public/world.json ../game/public/massing.json ../game/public/street.json --fixture-audit "$env:TEMP/fixture-audit.jsonl"
python verify_fixture_bake.py
```

The verifier rebakes byte for byte, checks the source of every emitted fixture and checks the pre-patch street digest after accounting for lamps, signals and the College-only additions. This covers the complete tree array, all 470 crossings, and all pre-existing shelter and bike records. The standalone tree verifier also checks every non-tree field against the digest of this fixture bake.

For source refreshes, download the WGS84 CSV resources and the TTC schedule ZIP from the linked catalogues. Both short extract files carry the SHA-256 of each full input. The immutable snapshot for this patch is the checked-in local extract.

```powershell
python extract_fixture_points.py poles-4326.csv traffic-signal-4326.csv ../game/public/world.json raw/toronto-fixture-points.json
python college_fixtures.py ../game/public/world.json transit-shelter-data-4326.csv street-furniture-bicycle-parking-data-4326.csv bicycle-parking-racks-data-4326.csv ttc.zip raw/college-fixture-points.json
```
