# St. George tree locations, 24 November 2026

The street layer contains 3,280 individual positions. Of these, 1,650 come from OSM tree nodes, 1,629 from Toronto's topographic tree points, and one from a separately identifiable crown on the 2025 City orthophoto. Game coordinates are rounded to 0.01 m for serialization. Actual trunk positions and observation dates have substantially more uncertainty.

| Review footprint | Previous bake | Current bake | Individual position sources |
| --- | ---: | ---: | --- |
| Front Campus and its immediate approaches | 97 | 95 | 86 OSM, 8 City points, 1 aerial pick |
| Back Campus turf and its perimeter | 8 | 34 | 7 OSM, 27 City points |
| Reviewed portion of Hart House Circle | 21 | 25 | 15 OSM, 10 City points |
| Rest of game map | 1,655 | 3,126 | 1,542 OSM, 1,584 City points |

The review polygons are recorded in WGS84 in `raw/campus-tree-review.json`. The smaller OSM polygon named Front Campus contains 79 trees, including edge plantings. The central 96 × 90 m open-lawn check rectangle contains zero. The 12,738 m² Back Campus Fields polygon, OSM way 890560465, also contains zero.

## Coordinate sources

- **OpenStreetMap contributors, ODbL.** The 23 November 2026 street extract has 3,665 individual tree nodes, 9 tree-row ways and 20 wood ways across its full extent. A replay of the previous bake reproduced all 1,781 tuples. It emitted 1,756 individual nodes, 6 placements at 8 m intervals along rows and 19 random woodland placements. The new bake uses the individual nodes. Node tags and the extract date give incomplete information about how or when a tree was located. [OpenStreetMap attribution and licence](https://www.openstreetmap.org/copyright)
- **City of Toronto, Topographic Mapping – Physical location of trees.** Contains information licensed under the Open Government Licence – Toronto. The City describes aerial identification and automated LiDAR extraction. Buildings, shadow, change and detection errors limit coverage. The Tree Point resource was modified on 7 August 2026. All 4,468 points clipped to this game have a 2021 `LAST_GEOME` year. That field dates a geometry edit. The extract preserves the original WGS84 geometry, object ID, edit field and derived height. [City dataset](https://open.toronto.ca/dataset/topographic-mapping-physical-location-of-trees/) · [Toronto licence](https://open.toronto.ca/open-data-licence/)
- **City of Toronto, 2025 colour orthophotography.** The City's open Web Map Services package publishes orthorectified imagery. We used its dated 2025 8 cm service. For the campus review, the EPSG:3857 export covers `-8838637,5412990,-8837953,5413803` at 2,736 × 3,252 pixels. Overlay the review coordinates on that export in a GIS. The field review used a game-aligned crop at 5 pixels per game metre. The original photo resolution, canopy displacement, shadows and shared crowns limit the location of a trunk. [City imagery package](https://open.toronto.ca/dataset/web-map-services/) · [Dated imagery service](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2025_color_8cm/MapServer)
- **University sources and exclusions.** U of T's published campus master plan shows its 2008 inventory. The university describes newer Landmark plantings around King's College Circle and Hart House. I could not establish a current, openly reusable campus inventory of individual coordinates. The separate municipal maintenance inventory mixes physical positions with parcel-address geocodes. The bake uses the topographic product for positions. [U of T master plan, p. 62](https://updc.utoronto.ca/wp-content/uploads/2016/03/StG-MP-OppChall_Apr2015.pdf) · [Landmark planting information](https://defygravitycampaign.utoronto.ca/frequently-asked-questions-about-the-landmark-project/) · [Municipal street-tree inventory](https://open.toronto.ca/dataset/street-tree-data/)

## Selection and appearance

Inside the three review polygons, each accepted source ID was checked against a visible planting or canopy. Records carry `[id, scale_or_null, longitude, latitude]`. A changed ID/position pairing needs fresh review. The three independently picked crowns carry `[label, longitude, latitude, scale]`. One passes clearance. The two conflicting picks remain recorded with their bake decisions available in the audit. Small circles in planting beds, occluded trees and overlapping crowns leave some individuals unresolved.

Outside those polygons, OSM nodes retain their source positions. For older City points, `screen_tree_points.py` samples a two-ground-metre disk on 35 dated orthophoto exports. A pixel counts as green when G > 30, G − R ≥ 5 and G − B ≥ 7. A rounded green fraction below 35% excludes a candidate. This coarse vegetation check excluded 2,041 older points. Grass can pass and shadow, sparse foliage or purple leaves can fail. City-only positions in this area have **aerial vegetation support** with unverified individual survival. An OSM-only position elsewhere can still be stale.

The bake tests trunk centres against massing (0.8 m clearance), building polygons with courtyard holes, sports areas, paved polygons, roads and paths. A pedestrian plaza tagged `area=yes` occupies its polygon. Treating its boundary as a 4 m walkway would falsely exclude 22 reviewed Front Campus points in adjacent planting beds. Normal linear paths and roads use half the game's mapped width. Cross-source matches within 5 m yield to an accepted OSM point, then to an individually reviewed aerial pick. Same-source limits are 0.75 m for OSM and 2 m for City detections. This suppressed 425 candidates. Close neighbouring trees can merge and detached canopy peaks can still represent one large tree.

`raw/osm-tree-appearance.json` records the old seeded size and variant by individual OSM node ID. Of the 1,623 emitted positions shared with the previous bake, 1,555 retain the entire tuple and 68 received a reviewed visual scale. Other sizes and unknown foliage types use game defaults. Scale and species certainty are independent of the coordinate evidence.

**University College southwest camera.** OSM node 13076718904 at game (826.55, 1163.07) lies 7.18 m from the estimated camera. The 2025 image shows a small planting there. Its game scale changed from 0.78 to an estimated 0.18 at the original position. Older node 1258696199 at (811.74, 1164.33) lies on visible paving and was omitted. The licensed May 2026 ground photo provides a separate check on the absence of a mature foreground canopy. Before/after 1,024 × 683 harness frames used camera (825.95, 1.6, 1170.22), look (881.09, 19.99, 1042.86) and horizontal field of view 29.93°. The old canopy filled the upper-left corner. The corrected frame clears the roof and sky. [Can Pac Swire, south front, 30 May 2026, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:University_College_south_front_central_block.jpg)

## Reproduce

Run from `map-pipeline/` with Python 3.11+ and Shapely 2.x. The normal bake uses the checked-in extracts offline. The audit records every input ID, projected position, review area, decision, matched duplicate and applicable foliage score.

```powershell
python bake_street.py raw/osm_street.json ../game/public/world.json ../game/public/massing.json ../game/public/street.json --tree-audit "$env:TEMP/tree-audit.jsonl"
python verify_tree_bake.py
```

The verifier checks the complete rebake byte for byte, each accepted point against its original coordinates, overlap thresholds, ground clearance, both campus fields and the UC foreground. Its digest covers the format version and all 4,426 non-tree records in the fixture bake validated by `verify_fixture_bake.py`.

To reproduce the two City source extracts, install pyshp 2.x and Pillow and download the City archive. The published snapshot has SHA-256 `27ef7ee5139f7191bfbbb164519a23b15cbab4761e617471d75b75af72da7472`. The City can replace the file at the same address. The offline extract preserves the version used here. The foliage file records the SHA-256 of each dated JPEG. Both extract steps reproduced the saved extracts byte for byte from the same input bytes. [City WGS84 archive](https://ckan0.cf.opendata.inter.prod-toronto.ca/dataset/84f16008-8040-40ba-844d-c1d3863b80f6/resource/16f63d08-22e3-4957-a6b9-f78bf2af46da/download/tree_wgs84.zip)

```powershell
python extract_tree_points.py tree_wgs84.zip ../game/public/world.json raw/toronto-tree-points.json
python screen_tree_points.py raw/toronto-tree-points.json "$env:TEMP/toronto-tree-ortho-2025" raw/tree-foliage-2025.json
```
