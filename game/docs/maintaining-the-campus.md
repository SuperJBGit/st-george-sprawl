# Maintaining the campus

The [building production queue](building-queue.md) lists current owners, handoffs and the path from photo research to published walls.

## Missing sides of existing buildings

Bernoulli's queue checks outer and court footprint edges against bounded map records. Runs of at least six metres without a matching interval are leads. Compare each lead to the actual model, the last build and unpublished packets. A missing map label may describe an already-built wall. Group real missing walls into one new research packet with the exact building name and a fresh filename. For each supported wall record sources, endpoints, visible height, occlusions and a matched view. Use finish for a mixed packet with buildable evidence. Use field when a specific new photograph is needed. Builders implement supported intervals on the existing model and record them in the gallery and progress map; the coordinator handles already-built intervals that only lack map evidence.

## Builder assignment order

Above five open corrections, builders take eligible repairs. Otherwise, after three ordinary claims an eligible repair takes the next automatic slot. On other claims the dispatcher takes the next eligible packet in the featured list in `game/tools/campus-roster.mjs`, then first exterior models, then further passes. Within the same class, owner-tagged packets and then the oldest ready packet go first. Each featured entry names one specific packet and expires when claimed. Active claims are recovered before ranking.

## Builder self-check and coordinator release

The builder compares the final views to the photographs once and sends the coordinator the verified checkpoint, gallery, proposed checked and provisional intervals, and any gaps. The coordinator reuses this evidence, verifies integrated geometry and map records, and records the release. Re-render a changed view or investigate a specific visible defect. Ask Volta for a second opinion only when the question changes a release decision. An existing independent report or amendment still applies to its checkpoint. The two renderer slots limit simultaneous browser processes and are shared across workers.

## Recovering staged and archived work

The coordinator runs `game/tools/audit-release.py` each production check and again after recovery. The [release queue](../../handoff/release-audit/README.md) lists model dispositions and shared runtime differences. The [per-file inventory](../../handoff/release-audit/inventory.json) gives staging or checkpoint provenance, saved hashes and outstanding wall intervals. Reviewed model work can predate the builder ledger. Look in building photo subfolders for west-passage, court and block-review packets. An old board decision can still require integration.

Recover the oldest actionable legacy release alongside new visual reports. Keep an active builder on its current claim. Check the exact wall, vertical limits, camera and required roof, material or collision dependencies. Preserve newer reviewer amendments. Build the saved checkout, verify the ordinary city and map, record the release against its checkpoint where available, then rerun the audit. Archive-only evidence and older model snapshots can remain outside the playable bundle.

## Walk or drive

From the project root, run the following commands. Node 26 serves the game through Vite. Use the address and port Vite prints, normally localhost on port 5173.

```sh
npm --prefix game ci
npm --prefix game run dev
```

Open the site root or `/fp.html` and choose **Play campus**, or open `/fp.html?mode=city` directly. The normal start is beside a car on King’s College Road by Sandford Fleming. Click the scene to look, use WASD to move or drive, E to enter or leave a car, C to change driving camera and R to respawn. Settings contains graphics quality and the optional Google tiles mode. The earlier 2D game is available at `/classic.html` or `/?mode=2d`. The saved inspection cameras use `/model.html`.

| Start on foot | Path on the same server |
| --- | --- |
| South approach to the legislature | `/fp.html?mode=city&place=queens-park` |
| Queen’s Park north promenade | `/fp.html?mode=city&place=queens-park-north` |
| Bahen frontage | `/fp.html?mode=city&place=bahen` |
| Galbraith frontage | `/fp.html?mode=city&place=galbraith` |
| Hart House garage approach to the Wellesley underpass | `/fp.html?mode=city&place=hart-house-passage` |

The [shared public starts](../src/fp/campusVisits.ts) hold walk positions, facing directions and map labels. The library and college starts snap to the nearest mapped pedestrian path. Use `place=gerstein`, `gerstein-tower`, `knox`, `simcoe`, `robarts` or `robarts-common` in the City URL to walk those frontages. An unrecognised place falls back to the normal start. [Game entry and named starts](../src/fp/main.ts)

At the Hart House start, press E beside the car. Follow the lower service road east beneath Queen’s Park Crescent West to Wellesley. R restores the demo car to its starting position. This represents the outdoor approach to the Front Campus garage. The deck elevation and soffit clearance are estimates.

### Underground parking audit · 25 November 2026

| Location | What the real-world evidence establishes | Playable extent and next check |
| --- | --- | --- |
| Landmark Garage, 35 Hart House Circle | The garage is under King’s College Circle. Its vehicle route comes from Wellesley Street West through the underpass. [U of T’s illustrated access directions](https://transportation.utoronto.ca/landmark-hart-house-circle/) | From the service court, an exterior ramp descends west about 27 m to the first covered threshold. The visible slot and retaining walls match the [supplied oblique](../../map-pipeline/reference/photos/landmark-garage/supplied-garage-oblique.png) and the [2025 City orthophoto](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2025_color_8cm/MapServer). Its estimated 3.24 m fall ends at a solid shutter. The curved walk and surrounding garden stay at grade. [Drive the Landmark approach](http://127.0.0.1:5173/fp.html?mode=city&place=landmark-garage). |
| McLennan Physics, Lot B | U of T identifies underground parking at 60 St. George Street and lists 12 ft clearance. Matthew Gerry’s photograph shows the sunken approach and its clearance bar beside the courtyard. The listed address is the facility address. [U of T permit listing](https://transportation.utoronto.ca/faculty-staff-parking-permits/) · [U of T locations and clearances](https://transportation.utoronto.ca/parking-map-rates/) · [Gerry’s courtyard photograph](https://www.physics.utoronto.ca/media/images/Matthew_Gerry.original.jpg) | A 5 m wide driveway runs north from Ursula Franklin Street. Its open ramp descends about 4.0 m in 35.5 m to a closed portal. The fall is estimated from the [entrance photograph](https://transportation.utoronto.ca/wp-content/uploads/60-St-George-St.jpg) and the 2024 City aerial. Vehicles can reverse back to the public road. [Drive the Physics approach](http://127.0.0.1:5173/fp.html?mode=city&place=physics-garage). |

[Both game entrances, from the playable starts](../../map-pipeline/reference/photos/landmark-garage/game-entrances.jpg). The production drive reached each shutter, then reversed to street level. The road test sampled 168 Landmark and 213 Physics surface points, drove and walked both directions, and verified the separate Wellesley crossing levels. Run `node game/tools/check-parking-approaches.mjs` after changing an approach.

For either garage, edit the measured plan points and estimated vertical stations in [parkingLocations.ts](../src/fp/parkingLocations.ts). The road mesh and tyre/foot height use the same triangles. The terrain cut removes the old flat road and its paint. The side walls and portal contribute to both actor and camera collision.

## Trinity Quad driving route

Open [the Trinity Quad driving start](http://127.0.0.1:5173/fp.html?mode=city&place=trinity-quad), press E beside the car on Hoskin and follow the east approach north. Turn toward the Henderson Tower opening and line up before entering. The open grille is a gameplay choice. The passage inside uses an estimated profile. The interactive map records this at the courtyard gateway. With the game running, use `node game/tools/check-trinity-drive.mjs` to replay the route with normal car controls and collisions.

## What to edit

| Layer | Source of a change | Runtime data or result |
| --- | --- | --- |
| Plan and massing | [Raw extracts](../../map-pipeline/raw), [name and style overrides](../../map-pipeline/overrides.json), [world bake](../../map-pipeline/bake_world.py) and [City massing bake](../../map-pipeline/bake_massing.py) | `game/public/world.json` holds footprints, roads, paths, greens, rails, vehicles and spawn. `massing.json` holds City parts, outlines and roof heights. |
| Streets and planting | [Street bake](../../map-pipeline/bake_street.py) combines OSM with City point inventories and local reviews. The [deck bake](../../map-pipeline/bake_roads.py) reads the baked world and street crossings. | `game/public/street.json` supplies placed assets. `road-mesh.json` supplies physical road triangles and curb runs. Local paint and sidewalk bakes also generate data under `game/src/`. |
| Authored geometry | [Building models](../src/fp/buildings), [kit and materials](../src/fp/kit), [road surfaces](../src/fp/roads.ts) and [campus ground](../src/fp/campusGround.ts) | Three.js builds the playable scene and model viewer from these files. `game/dist/` is the production build. |
| Evidence and review | Put references and credits in [photos](../../map-pipeline/reference/photos), observations in [details](../../map-pipeline/reference/details), and camera fits, comparisons and limits in [model logs](../../map-pipeline/reference/models). Edit the [coverage manifest](../public/coverage-evidence.json) for inspected extents. | `game/.renders/` holds review images and map exports. The generated [worklist](../../map-pipeline/reference/building-worklist.json) indexes available evidence. |

Game coordinates are metres, with X roughly east, Z roughly south and Y up. Many baked two-dimensional records call the second coordinate `y`. Use `geoTools(world).toGame(lat, lon)` to apply the project’s origin and rotation. Record the source ID, dataset version or imagery date, licence, registration controls and any inferred widths, heights or finishes. An aerial crown, mapped pole and estimated lamp arm each support a different claim. [Coordinate conversion and model schema](../src/fp/kit/models.ts)

## Add or revise a building

1. Match the campus address to the OSM footprint and exact City part name. Inspect individual rings, shared walls, the average roof height `h` and lidar maximum `mx`. Register separated corners and check a further point. A large uniform City part can contain several wings.
2. Collect a licensed frontal photograph, an oblique for depth and a detail view where available. Record photographer, date, original source, licence, visible wall endpoints, visible floors, crop and obstructions. Original or CC BY / CC BY-SA photos with attribution are suitable choices. Published descriptions help identify distinctive features. Keep map-service imagery out of textures and use independent evidence for geometry.
3. Add or edit one `<slug>.model.ts` in the building directory. Use `overlay: true` for partial coverage. Lay out the silhouette, storey lines and bay rhythm first. Then build projecting or recessed entrances, openings, reveals, glazing and material changes. Register each façade’s endpoints and photo count in `facades`, and the source camera in `views`. A visible upper storey can be modelled above an obscured shopfront or tree canopy. Give the log the actual height interval and keep the hidden lower wall, courtyard or back on the City shell.
4. Render the old and new geometry at the same camera and image dimensions in the current viewer. For example, `/model.html?b=Ontario%20Legislative%20Building&v=0&w=1280&h=960&save=legislature-review.png` saves into `game/.renders/` on the dev server. Compare the reference and render with [compare.py](../tools/compare.py) or [stack.py](../tools/stack.py). Correct proportions and rooflines before adjusting openings, colours or fine relief. Repeat from a second angle. Check the ordinary walking or driving view for occlusion, flicker and ground contact.
5. Run the model checker and TypeScript. In the model viewer run `__harness.zfight([minX,minY,minZ,maxX,maxY,maxZ])` around the authored exterior to include the surrounding scene. Record the actual results, camera fit, remaining differences and review extent in the log. Add only the checked interval to the map. [Full modelling playbook](modelling-playbook.md) · [Example with photo licences, cameras and revisions](../../map-pipeline/reference/models/ontario-legislative-building.md)

## Add a road, crossing or sidewalk

1. Identify the named OSM way, its direction, intersections and endpoints. For a walkway, distinguish a linear path from a mapped paved area with holes. Look for a tagged width, a City sidewalk polygon or a registered, dated public orthophoto. Record which edge is measured, inferred or hidden, and which side of the street the evidence covers.
2. Update the source extract or the corresponding bake rule. A new motor way belongs in the world road network, a walking way in paths. Match any crossing node in the street data to the correct road and heading. Rebuild the affected outputs in dependency order below. The road bake unions junctions, builds an estimated crown and gutter, and opens curbs at crossings and connecting path ends. Gameplay samples the physical deck height. Inspect both curb cuts, grades, rail intersections and the join to existing pavement.
3. For painted lanes, retain the source way ID, lane count, direction and turn tags. Keep estimated stroke widths, dash lengths and inferred placement explicit. Rebuild after a geometry or crossing change. The motor bake writes `game/src/world/motorLanePaint.data.json`. College cycleway paint has its own layer. The street-data bake provides crossing positions and the marking bake writes `game/src/fp/crossing-markings.data.json` from OSM tags. City entry points call `buildGroundWithCrossings` in the historic `collegeCrossings.ts` module. It clips the supported stripe pattern to the crowned deck. [Motor-lane bake](../../map-pipeline/bake_motor_lane_paint.py) · [College cycleway bake](../../map-pipeline/bake_college_cycleways.py) · [Crossing evidence, patterns and maintenance](../../map-pipeline/crossing-markings.md) · [Crossing mesh](../src/fp/collegeCrossings.ts)
4. For a sidewalk, supply the City WGS84 archive to the sidewalk bake. Register the actual polygon, retain planting holes, and clip against the road, curbs, buildings, greens and specialized frontage work. For example, the Bahen and Galbraith frontage log distinguishes City polygon boundaries from estimated concrete joints. Check an overhead view and a repeatable curb-height before/after. Give the map the centreline limits and identify the side and treatment in the note. The campus bake writes `game/src/fp/campusSidewalks.data.json`. [Campus sidewalk sources and review](../../map-pipeline/campus-sidewalks.md) · [Campus sidewalk bake](../../map-pipeline/bake_campus_sidewalks.py) · [St. George frontage bake](../../map-pipeline/bake_stgeorge_sidewalks.py) · [Frontage sources, archive and checks](../../map-pipeline/stgeorge-sidewalks.md)
5. Place fixtures against a supported anchor. The source notes distinguish a City pole from an OSM control node and a TTC boarding location from a surveyed shelter. Review duplicates, orientation, combined signal/light masts and clearance. Record unresolved head counts or arm directions. [Fixture sources and offline verification](../../map-pipeline/fixture-sources.md)

Rebuild only the layers affected. The commands below assume the project root, the named raw extracts, Python with Pillow, pyshp 2.x and Shapely 2.1 or later. The massing argument is the base path of the City shapefile set. Substitute the downloaded sidewalk archive path in the last two commands.

```sh
python map-pipeline/bake_world.py map-pipeline/raw/osm_wide.json map-pipeline/overrides.json game/public/world.json
python map-pipeline/bake_massing.py map-pipeline/raw/massing2025/3DMassingShapefile_2025_WGS84 game/public/world.json map-pipeline/overrides.json game/public/massing.json
python map-pipeline/bake_street.py map-pipeline/raw/osm_street.json game/public/world.json game/public/massing.json game/public/street.json
python map-pipeline/bake_crossing_markings.py
python map-pipeline/bake_roads.py
python map-pipeline/bake_college_cycleways.py
python map-pipeline/bake_motor_lane_paint.py
python map-pipeline/bake_stgeorge_sidewalks.py sidewalks-4326.zip
python map-pipeline/bake_campus_sidewalks.py sidewalks-4326.zip
```

The [motor-lane source and review log](motor-lane-paint.md) explains directional tags, inferred lane splits, clipped paint runs and the stretches where the available evidence or clearance leaves a gap.

### Close-range ground clarity

City uses 3 pixels per metre across the map, 9.6 in the 120 m middle window and 24 in the central 48 m. Ground and crowned asphalt share the same detail windows. Each window binds four 580 × 580 pixel textures, about 6.8 MiB per set including mipmaps, plus the separate spare slots. A normal update uploads at most one tile per callback. Cold starts and teleports can fill the foreground immediately, and saved model views can request both windows at once. Above 80 m both windows yield to the base map. Keep raster changes in the shared painter so both windows inherit sidewalk masks, road paint exclusions and grass. [Near-ground renderer](../src/fp/nearGround.ts) · [Shared ground paint](../src/fp/massing.ts)

The saved comparison shows distinct College railheads, a readable bicycle stencil and a sharper boundary between the Back Campus path and turf after a camera jump. The cockpit pair shows the markings at driving height. These views cover those surfaces and camera positions. [Before and after images](../.renders/near-ground-clarity.jpg)

**Saved eastbound College drive, 24 November 2026.** Each row is one pass from X 752 to approximately X 822 at Z 1448.2, in an 800 × 480 cockpit view at pixel ratio 1 on an Intel Arc 140V using Edge/D3D11. Frame intervals are elapsed milliseconds. The paint timer measures CPU time spent drawing one tile to its canvas.

| Setting | Travel | Frames | Median interval | 95th percentile | Longest interval | Tile repaints | Longest tile paint |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Base only, 3 px/m | 70.1 m | 279 | 11.3 ms | 14.5 ms | 24.6 ms | 0 | — |
| Near tiles, 24 px/m | 70.3 m | 220 | 14.2 ms | 25.3 ms | 67.4 ms | 6 | 0.5 ms |
| Finer trial, 48 px/m | 70.9 m | 174 | 16.9 ms | 29.7 ms | 86.9 ms | 8 | 0.7 ms |

The 24 px/m run’s 95th percentile rose by 10.8 ms over baseline. The images and timings predate the deployed shader’s change to sample only the near texture in the fully detailed region. The repeat on the deployed shader is recorded below. The saved runs give neither repeat-to-repeat variation nor a separate GPU upload timing, so the frame-time increase cannot be attributed to tile painting alone.

**Deployed shader, same route and laptop.** In sequential runs the car covered 70.09 m at buffer ratio 1 in each configuration. With detail disabled, median and 95th-percentile intervals were 8.3 and 8.7 ms across 387 frames. With detail enabled they were 8.3 and 8.8 ms across 383 frames. The six repaints took at most 0.6 ms each. Longest intervals were 43.0 and 44.6 ms. One pair of runs describes this route under the measured load. [Recorded GPU, timings and repaint samples](../../map-pipeline/reference/college-ground-performance.json)

**Replay the 70 m drive.** In a fresh City session at `/fp.html?mode=city`, enter the starter car with E and select the cockpit with C. Use an 800 × 480 viewport at device pixel ratio 1. With the tab visible, run this single command in its developer console on each build under comparison. It reports frame intervals and the distance actually covered. Record the returned buffer size so adaptive resolution is visible in the comparison.

```js
await (async () => {
  const { driving: car, keys, renderer } = window.__fp;
  if (!car) throw Error('Enter the starter car first.');
  const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
  Object.assign(car, { x: 752, y: 1448.2, h: 0, vx: 0, vy: 0, w: 0, steer: 0 });
  for (let i = 0; i < 12; i++) await nextFrame();
  let last = await nextFrame();
  const intervals = [];
  car.vx = 17;
  keys.add('KeyW');
  try {
    while (car.x < 822 && intervals.length < 600) {
      const now = await nextFrame();
      intervals.push(now - last);
      last = now;
    }
  } finally {
    keys.delete('KeyW');
    car.vx = car.vy = 0;
  }
  const steady = intervals.slice(3).sort((a, b) => a - b);
  const percentile = q => steady[Math.floor(q * (steady.length - 1))];
  return { metres: car.x - 752, frames: intervals.length, medianMs: percentile(0.5),
    p95Ms: percentile(0.95), longestMs: steady.at(-1),
    buffer: [renderer.domElement.width, renderer.domElement.height] };
})()
```

## Parks, trees and cars

Front Campus lawn and the Back Campus verges follow OSM polygon IDs. The synthetic pitches fit the mapped enclosure and dividing walk, with estimated runoffs. King’s College Circle has dedicated paving polygons. Queen’s Park combines mapped surface-tagged walks, grass plots and dated City aerial controls for the north oval and island. Keep the dated trace, distinguish tagged from estimated widths, and rebuild the world before inspecting the public walk. [Ground materials](../src/fp/campusGround.ts) · [Queen’s Park sources and review area](../../map-pipeline/queens-park.md) · [Aerial controls](../../map-pipeline/raw/queens-park-2025.json)

Tree positions come from individual OSM nodes, City tree points and scoped aerial reviews. The bake checks footprint and pavement clearance and resolves cross-source duplicates. A vegetation-screened City point has weaker evidence than an individually reviewed tree. Size and species can remain estimates even at a confirmed position. Run the tree and fixture verifiers after changing either inventory or its masks. [Tree sources and review rules](../../map-pipeline/tree-sources.md)

The world bake places the parked fleet. Vehicle dynamics live in the [Car entity](../src/entities/Car.ts), exterior geometry in [carModel.ts](../src/fp/carModel.ts), the driving interior in [carCockpit.ts](../src/fp/carCockpit.ts) and instance rendering in [fleet.ts](../src/fp/fleet.ts). After changes to cars, walls or road clearances, test entry, driving, camera changes and exit beside the starter car. Check an obstructed door and the opposite side. [Vehicle access rules](../src/entities/vehicleAccess.ts)

## Verify and publish the review

From the project root, choose the checks for the affected layers. Omit the quoted building name to check all registered models. The production build includes TypeScript checking. Use `npm --prefix game run preview` to inspect the built pages.

```sh
node game/tools/check-building.mjs "Ontario Legislative Building"
node game/tools/check-vehicle-access.mjs
node game/tools/check-crosswalks.mjs
node game/tools/check-wellesley-overpass.mjs
python map-pipeline/verify_tree_bake.py
python map-pipeline/verify_fixture_bake.py
node game/tools/check-coverage.mjs
npm --prefix game run typecheck
npm --prefix game run build
```

Open `/coverage.html` for the searchable interactive map. Select a footprint, wall, road, marking or QA site to read its evidence and remaining work. A link such as `/coverage.html?q=physics+labs` opens the first search result directly. Open `?overview` for the campus print layout, `?overview=engineering` for the engineering detail, or `?render` for the 3D overhead view, all on `/coverage.html`.

When a contributor hands back a building, run `node game/tools/check-coverage.mjs --sync` before publishing. It checks the exact walls and views, then merges missing intervals from building-local `checked-coverage.json` and `coverage.json` files into the public manifest. Keep unreviewed proposals in candidate files. Running the check without `--sync` flags any completed records still waiting for publication. Publish the model, its supporting files and the manifest together, then check the building in the live map.

| Map record | What the review establishes |
| --- | --- |
| Base footprint, mapped road, physical deck or generated marking | The corresponding geometry exists. A photo dot identifies a viewpoint. Neither supplies a visual review by itself. |
| City sidewalk surface / tagged motor-lane paint | The highlighted polygons and strokes are the implemented extent. Sidewalk footprints come from City mapping. Motor lane arrangements come from tags. Stroke and joint placement can be estimated. A separate checked record identifies the treatment someone inspected. |
| Modelled façade / checked façade | A model declares its wall in `facades`. A matching manifest entry credits the reviewed interval. Supply the exact building name and label, both endpoints for a partial or repeated wall, the view index and a note naming visible floors and remaining gaps. |
| Local street detail / checked street stretch | Use `detailed` for implemented work and `checked` for the work inspected. Give the exact road name, connected centreline endpoints `a` and `b`, readable limits `from` and `to`, specific `work`, `date` and `note`. Sidewalk, cycling, markings and fixtures can each have different extents along the same street. |
| QA site | A point and note locate a particular landscape or streetscape observation. Scope the claim to its documented area. |

Update the dated source and model logs by hand, then refresh the worklist. The interactive and print layouts read current model metadata and baked data when opened. With the dev server running, export the two print images from the project root. The optional port defaults to 5173. Set `CHROMIUM_PATH` to a custom Edge, Chrome or Chromium executable if needed.

```sh
node game/tools/building-worklist.mjs
node game/tools/check-coverage.mjs
node game/tools/capture-progress-map.mjs 5173
```

The exporter writes `game/.renders/campus-progress-map.png` and `game/.renders/campus-progress-engineering.png`. Inspect the legend, extent and review notes before sharing. The worklist’s artifact status reports which logs and comparisons exist. The dated review describes what was actually checked. [Worklist generator](../tools/building-worklist.mjs) · [Progress-map exporter](../tools/capture-progress-map.mjs)

Physical 3D printing is a separate, pending stage. The game uses open surfaces, overlays and intersecting trim. A fabrication pass still needs closed solids, manifold and wall-thickness checks at the intended scale, an export and a physical test print.

## College and Spadina streetcars

Open `fp.html?mode=city&place=college-spadina` for the northeast sidewalk at the intersection (baked path 139). Four five-section vehicles follow the directed tram ways in `world.rails`. Both College ends and the south Spadina end clip vehicles at the playable boundary. The north Spadina tracks descend at the mapped tunnel approach, with an estimated vertical profile. The crossing uses a simple two-phase cycle. Streetcars are moving scenery with no boarding or player collision.

After a rail rebake, run `node game/tools/check-streetcars.mjs`. It traces each route, checks direction, articulation on the crescent, intersection conflicts and fully hidden resets. If the map boundary or portal moves, update the anchors in `src/fp/streetcars.ts`.

## Road detail distance and loading

The moving near window is 48 m across at 24 pixels per metre. The new middle window is 120 m across at 9.6 pixels per metre, 2.5 times the old span. Both snap to grid cells, so these dimensions describe the width of the square, not a fixed radius. The detailed Spadina strip retains precedence over the middle layer. The base texture, road triangles, sidewalk height, camera clipping distance and crossing paint stay independent.

The two windows share a painter, worker and upload scheduler in [nearGround.ts](../src/fp/nearGround.ts). Each tile carries 576 interior pixels, plus a two-pixel sampling border on each side. The outer window adds eight 580-pixel-square canvases including its spares. Four are bound at once. The foreground has priority, and the first four foreground textures can be prepared immediately. During ordinary movement, upload at most one new tile per callback. Keep the old window until all four replacement cells are ready. If the worker fails, the idle fallback uses the same limits. The analytic lane shader in [motorLaneMesh.ts](../src/fp/motorLaneMesh.ts) fades later while keeping subpixel coverage.

Run `node game/tools/check-ground-streaming.mjs` and `node game/tools/check-crosswalks.mjs` and the full production build. Drive across two grid boundaries and reverse on a marked street. Look for abrupt changes in lane width, missing crossing stripes, seams and suspension kicks. Inspect the St. George and Harbord and Spadina and College approaches. In City, the terrain group exposes detailStats for foreground and middle uploads, background work and fallback work. A cold start or teleport can load multiple foreground tiles immediately. A routine drive should not.
