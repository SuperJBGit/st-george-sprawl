# Motor lane paint

The staging bake emits 323 continuous yellow runs, 1,571 white dashes and two left-turn arrows on 210 OSM ways across 25 named streets. Another 76 registered ways have no motor paint after the evidence and clearance checks. Registration uses the current street name, complete clipped axis and deck width to replace the corresponding legacy MapPainter strokes. The ground texture retains existing paint elsewhere.

## Geometry and evidence

The source is the shipped `map-pipeline/raw/osm_wide.json`, © OpenStreetMap contributors under the ODbL. Direction is relative to the OSM way. Directional lane counts take precedence. For an undivided two-way road with an even lane count and no directional breakdown, the model assumes an even split. Two-way residential lane counts alone do not establish a painted centreline. Arrow placement requires a dedicated OSM turn lane aligned with a documented painted approach. Only southbound St. George at Bloor and Harbord/Hoskin qualified. The arrow outlines and placements are original approximations. [OSM lane counts](https://wiki.openstreetmap.org/wiki/Key:lanes) · [Toronto's report on the St. George approaches](https://www.toronto.ca/legdocs/minutes/council/appa/cc980729/ud9rpt.htm)

White separates same-direction traffic, yellow opposing traffic. The model uses a 10 cm pigment width and a 3 m dash with a 6 m gap. Those are supported Toronto marking dimensions. The model adapts lateral placement to the rendered asphalt width, caps it at a numeric OSM width where available and reserves space for mapped curbside uses. The positions and paint condition are estimates. [City marking guidance](https://www.toronto.ca/services-payments/streets-parking-transportation/road-maintenance/pavement-markings-signs/) · [Toronto drawing 421G-2901, marking legend](https://www.toronto.ca/legdocs/mmis/2018/te/bgrd/backgroundfile-113319.pdf)

### College Street

The City documents two motor lanes each way with TTC in the median lanes between Spadina and Bay. On tagged shared-track sections the bake samples the two mapped track axes every two metres. The centreline follows their midpoint. A white divider requires room for two modelled motor lanes on its side, each at least 2.8 m wide, outside the College cycle paint and clear of the railheads. This fit threshold is a rendering choice. The generic 14.2 m deck often includes both cycle facilities. It cannot reproduce that entire cross-section to scale. [College Street project presentation, pp. 43–44](https://www.toronto.ca/wp-content/uploads/2023/03/87c8-College-Stakeholder-and-Public-Consultation-slide-deck-for-websiteAccessible-1.pdf)

The result is **72.0 m of white pigment** on College, in 24 three-metre dashes, all on way 33023075 east of Bay. Its model axis runs from (1571.9, 1446.3) to (1699.4, 1446.8). There is zero white-divider coverage between Spadina and Bay. Across College the yellow paint totals about 1.28 km. Both directions' dashes, every gap and the individual glyph outlines are available in the geometry export.

## Rebuild and consume

From the project root, run the following with Shapely 2.1 installed.

```sh
python map-pipeline/bake_motor_lane_paint.py --ranges game/.renders/motor-lane-ranges.csv
```

The generated JSON lives in `game/src/world/motorLanePaint.data.json`. Each way contains its OSM ID, street name, road axis in game X/Z metres, deck width, forward and backward counts, original lane-related tags and painted features. The CSV lists exact way ends and outermost paint coordinates by feature kind. For intermittent or parallel marks, use the actual runs in the JSON.

`activeMotorLanes(world.roads)` in `src/world/motorLanePaint.ts` selects the geometry registered to that game's roads. Its features expose `{street, wayId, kind, options, runs}`. A run is a flat X/Z polyline. Each dash is a separate run, and each arrow run is a closed polygon. The shared 3D renderer clips this geometry to the crown triangles and draws one mesh. Each stripe samples the existing asphalt grain and uses screen-space derivatives to filter subpixel edges. The 2D map draws the same post-gap paths.

## Tested clarity and limits

The matched 900 × 520 harness views and two first-person City views on Intel Arc 140V show distinct dash ends, the St. George arrowhead and a clear gap at the Bloor crossing. The motor paint follows the deck triangles independently of the ground canvas resolution. A 10 cm stripe eventually projects to less than one pixel. The shader filters and fades it at that distance to limit flicker. These checks cover motor paint on the registered ways. The low-resolution legacy strokes elsewhere retain their original appearance. [Matched render sheet](../.renders/motor-lane-paint.jpg)
