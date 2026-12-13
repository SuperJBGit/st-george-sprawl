# Building modelling playbook

How to turn a photographed building into a hand-built 3D model that matches its photos.
Pilot: `src/fp/buildings/university-college.model.ts` (read it first; copy its structure).

For repeated window bays, use the [builder tools guide](builder-tools.md) to measure spacing from a photo and preview changed cameras. Before integration, run the release packet check to find missing assets and map intervals.

## Delivery plan for the whole campus

Use the [building production queue](building-queue.md) to see the current research and build owners, the next handoff and the evidence required for publication. Researchers finish their packet through the [Sol research queue](sol-research-queue.md), which assigns their next building and replenishes the backlog. After present commitments, route completed first-model packets to builders ahead of optional revisions.

Start with the playable world, which already contains 2,402 footprints and 4,984 City massing
parts across campus and the adjoining blocks. A building can have several massing parts.
Reconcile campus buildings against the [U of T campus map](https://map.utoronto.ca/) by name,
address and footprint. Include University of Toronto Schools explicitly. Track an unnamed annex,
a neighbouring property, a shared podium and a missing campus building separately. A count of
all footprints in the play area is a poor measure of campus completion.

Run `node game/tools/building-worklist.mjs` from the project root to refresh
`map-pipeline/reference/building-worklist.json`. The current bake has 163 campus candidates,
including UTS. The generated inventory records the current number of hand-built models. The candidate list uses map tags and needs
reconciliation with the university directory. Match ambiguous names on the plan before assigning
a photo to a footprint. Geometry keys can change after a footprint is redrawn.

| Pass | Work on one building | Evidence needed to advance |
| --- | --- | --- |
| Identify | Match the campus name and footprint. Assign an identifier to each outward-facing wall run, including recessed wings and courtyard walls. Record neighbours that share a wall. | Plan with the actual edges marked. A diagonal photograph can support two faces. |
| Establish the shell | Compare the existing game model, City parts and, where available, the City's CAD geometry. Register in game metres using separated corners and an independent check point. Inspect the ground datum and roof heights. | Same ground plan and recognisable silhouette in two views. Record discrepancies and identify which dimensions are measured. |
| Gather the exterior | Start with one daylight street-level frontal image, an oblique that exposes depth, and a close view of the entrance. Record source, licence, date, crop, occlusion and wall segment for each. Use additional references for long wings and opposite elevations. | Identify both ends of the visible run against the plan. A tree-obscured or missing side stays on the capture list. |
| Build the façade | Lay out floor lines and groups of bays, then openings, setbacks, arches and stairs. Give repeated windows shared geometry or a repeatable kit pattern. Build the entrance and other unique features individually. Keep unseen sides on their existing massing. | Compare a grey model first. Confirm the opening count, proportions and entrance depth before spending time on materials. |
| Review on foot and by car | Match the source crop and field of view. Fit the camera to separated physical points. Reserve a second angle for checking the result. Compare the roofline, opening rhythm, ground contact, glass and stone under the game's lighting. Drive past in both directions and inspect the entrance on foot. | Save a before/after pair, identify the biggest residual mismatch, and scan for overlapping surfaces. Log the reviewed **segments** and source IDs. An unverified side stays open. |
| Integrate | Build all production pages, check collisions against the actual street front and repeat a fixed drive on the target laptop. Keep reusable master geometry in metres and separate material-only detail from physical relief. | The model loads in free City mode, camera and car clear its frontage, and the route remains responsive. Print readiness is a later, separate check for closed solids, wall thickness and scale. |

### Work in street-sized batches

1. **Pilot on contrasting buildings.** University College tests carved masonry and a complicated silhouette.
   Bahen tests glass, setbacks and different elevations. Galbraith tests repeated bays. Sandford Fleming tests
   a retained historic shell. UTS tests coverage near the campus edge. Time the capture, modelling and review
   separately before estimating effort campus-wide.
2. **Finish one connected route.** Start on St. George Street and Galbraith Road, then Front Campus. Group
   three to five neighbouring buildings so one outing covers both sides of the street. Advance building by
   building along the route. Put missing faces on the next capture route. Extend outwards to UTS and the
   surrounding blocks once that first route passes the in-game check.
3. **Reuse repeated construction.** A worker can catalogue a block, another can build a documented facade,
   and a reviewer can run the saved cameras. Give each modeller a separate building file. Reuse a component
   when two buildings actually share its construction. Enter bay dimensions per wall. A Gothic portal or a
   glazed corner still gets its own geometry.
4. **Track progress by evidence.** Report campus buildings identified, buildings with registered shells,
   documented street-facing length, and reviewed street-facing length. Track courtyard and rear faces
   separately, plus unknown edges. One clear entrance photo earns credit for that entrance only. The
   coverage map's coloured lines describe authored geometry; passing review also needs a dated model log.
   Record checked stretches in `game/public/coverage-evidence.json`. Match the registered building and façade label.
   Give both endpoints when a label repeats or when only part of a wall was reviewed. For a street, enter its exact
   mapped name and the two ends of the inspected route in game metres. Use `detailed` for local work and `checked`
   for an inspected stretch. The interactive map follows the connected road and flags unmatched evidence.
   Give the two limits readable names in `from` and `to`, identify the specific work in `work`,
   and record the inspection or implementation date in `date`. Cycling, sidewalks and fixtures
   on the same road can have different limits and review dates. Run `node game/tools/check-coverage.mjs`
   to catch stale wall labels, ambiguous reviews, missing replay cameras and disconnected street ranges.
   Open `coverage.html` to search the results or `coverage.html?overview` for a campus-wide image with its legend.
5. **Scale rendering separately.** Profile the same drive before and after each block on the Intel Arc laptop.
   Keep silhouettes at distance, merge repeated materials and simplify small relief in distant versions
   when profiling shows a need. Keep detailed near geometry for walking and future fabrication. A software
   browser render can check geometry and screenshots; collect frame-time measurements on the laptop GPU.

### Sources for shareable models

Use original photos, photography whose licence permits the intended use, and public City geometry;
keep credits and terms with each reference. The City's 2025 index places UC, Bahen, Sandford Fleming
and UTS in tile `50H_NORTH`. The complete game boundary also intersects `50J`, `50H_SOUTH1`,
`50H_SOUTH2` and `50H_SOUTH3`. Inspect an individual building before selecting the CAD shell.
[City dataset](https://open.toronto.ca/dataset/3d-massing/) · [City tile index](https://cot-planning.maps.arcgis.com/apps/webappviewer/index.html?id=161511b3fd7943e39465f3d857389aab)

The handoff includes historical Street View and Earth material. Google's published guidelines restrict
creating data from Street View and reconstructing 3D models from Earth output. Record historical provenance
and establish a permitted independent source for geometry intended for distribution. Use the licensed
photos in the comparison workflow below. [Google Geo Guidelines](https://about.google/intl/en-GB_ALL/brand-resource-center/products-and-services/geo-guidelines/)

## Inputs
- `../map-pipeline/reference/details/<slug>.md` - exhaustive written details (walker agent)
- `../map-pipeline/reference/photos/<slug>/` - every photo (Street View + web), filenames carry heading/pitch
- `../map-pipeline/reference/walk/log.jsonl` - per photo: real panorama lat/lon, heading, pitch, fov, occlusion
- `public/world.json` (OSM footprint, `buildings[].n` = name) and `public/massing.json` (City parts: `h` avg,
  `mn`/`mx` lidar min/max roof height, `rr` best-fit rectangle [cx, cz, long, short, angle]) - plan and heights
- `python -I -X utf8 ../map-pipeline/walk_tools.py around LAT LON 60` - what's near a point

## Coordinates
Game metres: X = east-ish, Z = south-ish (+Z is "south" on campus), Y = up. The map is rotated so the street
grid is axis-aligned: building fronts on St. George St face -X or +X, on College St +Z, etc.
`geoTools(world).toGame(lat, lon)` converts. Print a footprint with the snippet in the pilot's history:
load world.json, find `buildings` with `n == name`, simplify(1.0), print coordinates.

## First pass at walking and driving height

The [exterior reviews](coordinator-review-2026-11-25.md) show where an early render saves repeated work across a whole façade.

- **Fit the building around the entrance.** Check a doorway, a distant bay and a roof or grade break against the footprint. Use another angle to judge the setback. At Sandford Fleming the doorway lined up while the curved pavilion crowded it.
- **Build one complete ground-floor bay before repeating it.** Place the door or window behind the wall face. Give the jambs, sill, canopy underside and steps the depth visible in the oblique. Walk past at eye level and look back under the canopy. At Rosebrugh and Medical Sciences the outline was recognizable while the opening still looked flat.
- **Read window depth from the best available oblique.** For each distinct street-level window type, compare the near and far jambs, the underside of the head, the projected sill and the position of the glass relative to the wall. Use brick courses or a frame of known size in the same plane to estimate scale. A dark pane alone does not establish a deep recess. Cut a real opening where the photo shows a reveal, place the frame and glazing at their own depths, and close the sides so the City shell cannot show through. Flush curtain walls and projecting bays should keep the profiles visible in the reference. Check one representative bay before repeating it. In the existing per-view findings cite the photo and camera, the depth cue, the modeled estimate and any uncertainty. Reuse existing frontal and oblique captures if they already show it.
- **Look around the new geometry in the full City scene.** From a corner and a low angle, check where the new work meets the old wall, roof and adjacent building. Look for a backing wall above a gable, stock windows through a new recess, open undersides and flicker. Correct the affected shell segment and keep hidden elevations on the existing massing.
- **Check the pattern at both ends.** Count bays separately between corners, stairs, setbacks and changes of use. Confirm the last bay against a second visible feature before repeating the pattern. Record the supported length and floors when trees or a neighbouring wing hide the rest.
- **Use materials to convey construction.** Match brick course size, stone joints, frame thickness and visible relief under game lighting. Glass varies with sky and viewing angle. Revisit its brightness when reflections obscure the frames or make the opening read as a solid panel. Upper floors can reuse simpler detail while retaining floor spacing and silhouette.

## Workflow (per building)
1. **Read every photo** of the building and its details file. List: massing blocks, storeys, eave/ridge/parapet
   heights, bay counts per facade, window rows per floor (shape, size, grouping, frames, sills, surrounds),
   doors/porches, bands/cornices/parapets, roof type and material, chimneys/dormers/towers, colours (hex).
2. **Scale from the photo**: pick a known width (footprint edge length from world.json) and measure pixel
   heights against it (px per metre). Use City `mx` as a sanity check for the highest point.
3. **Write `src/fp/buildings/<slug>.model.ts`** exporting a `BuildingModel`:
   - `name` = exact OSM/massing name (its massing parts are then hidden); `replaces` for extra names.
   - `views`: one per reference photo: Street View photos use `{ lat, lon, heading, pitch, fov, eye: 2.5 }`
     from the log (panorama's REAL lat/lon); web photos use `cam`/`look` in game coords (estimate, then tune).
   - `build(k, ctx)`: walls from the real footprint (`k.prism(poly, 0, eave, WALL)`) or per-block `k.box`,
     roofs (`gable`, `hip`, `mansard`, `pyramid`, `cone`, `dome`), facades via frames (`k.side(rect, '+z')`
     or `k.edge(ax, az, bx, bz, [outX, outZ])`) and `window`, `windows`, `arcadedWindow`, `band`,
     `corbelTable`, `crenellate`, `crossGable`, `boxF`, `chimney`, `cresting`, `finial`, `ngon`.
   - Materials are strings: `rubble:#hex`, `ashlar:#hex`, `brick:#hex[,#mortar]`, `concrete:#hex`,
     `stucco:#hex`, `siding:#hex`, `slate:#hex`, `slateBand:#a,#b`, `shingle:#hex`, `copper:#hex`,
     `glass[:#hex]`, `iron`, `paint:#hex` (flat colour).
4. **Render each view**: open `http://localhost:5173/model.html?b=<name>&v=<i>&w=<photoW>&h=<photoH>&save=<slug>_v<i>_r<n>.png`
   in a background browser tab, wait for `window.__saved`, then Read `game/.renders/<file>`.
5. **Compare against the photo** side by side and write feedback as a numbered list (proportions first:
   heights, widths, roof pitch; then openings; then materials/colours; then details). Fix, re-render. Repeat
   until the silhouette, storey lines, bay rhythm and roof read the same as the photo. Keep a log in
   `reference/models/<slug>.md` (feedback per round, what changed, what's still off).
6. Run `node game/tools/check-building.mjs "University College"` from the project root, substituting the
   exact model name. It builds that model offline, lists triangle counts and reports overlapping surfaces
   with a point inside each reported intersection. An overlap returns a failing exit code. Then use the
   **in-game flicker check**: in the harness tab run `__harness.zfight([x0, y0, z0, x1, y1, z1])` with a box around
   the building (min corner then max corner). It must return `[]`. Typical causes: two openings drawn in the
   same plane (use `z:` to push the inner one out), chimney caps, sills at ground level, coplanar boxes.
7. `npx tsc --noEmit` must pass.

## Rules
- Describe and model what the photos show; never paste photo pixels into textures.
- Mark tree- or vehicle-obscured wall segments as unknown. Seek another season or viewpoint and retain the
  existing geometry wherever the evidence ends.
- Prefer the most recent photos when a building changed (dates in the log).
- Only model sides the photos show. Unphotographed sides stay as the generic massing: set `overlay: true`
  and add detail only on documented facades, 0.4-0.5 m in front of the massing wall (massing walls are
  pushed out up to ~0.3 m to avoid flicker). Never invent a facade you have not seen.
- One file per building; never edit another building's file or the kit (ask the lead for kit features).

## Front Campus assignment order

On 24 November 2026 the nearest unmodelled candidates to the mapped Front Campus lawn were Gerstein Science Information Centre (about 19 m from its edge), Knox College (20 m) and Simcoe Hall (29 m). These are plan distances to baked building footprints. Use the [landmark reference inventory](../../map-pipeline/reference/landmark-facades.json) to locate the initial licensed views. Recheck the current registry before assigning a building to avoid duplicate work.

* **Gerstein** has a documented north entrance. Establish which wing faces the lawn and record where each photo stops before extending an overlay around the corner.
* **Simcoe Hall** has a photograph looking toward its Circle-facing main entrance. Check the bay count and stone entry against a second view where ivy obscures the brick.
* **Knox College** has a St. George entrance-tower reference. Find a separate view of the Front Campus side and distinguish the chapel, tower and long wings in the plan before modelling that side.
* Once the lawn perimeter is reviewed, follow the approach toward Hart House. Check J. Robert S. Prichard Alumni House and the Louis B. Stewart Observatory against their individual footprints and current photos.

Sol owns photo discovery and registers each source to a frontage. Astra builds the model and resolves ambiguous wings or inconsistent references with the researcher. Record the model and the review result in the building log. Compare matched views of the silhouette, storey lines, bay count and spacing, entrance depth and visible returns. Keep the original reference and before render for the reviewer.

### Draft matching walls in one pass

Select the photographed edges before modelling. From the project root run `node game/tools/draft-facades.mjs edges "Galbraith Building"`. This prints the named OSM footprint and City part IDs, directions and lengths in metres. Append a listed source such as `city:851` to inspect its outer ring. A diagonal photo may anchor two visible walls. Verify the end bays, sill heights, grade, entrance and breaks on each one.

For a new window grid, give the draft tool one JSON file with the exact baked building `name`, a common `pattern` (window `width`, `height` and kit `options`), registered photographic `views` and a `walls` array. Each wall supplies a unique `label`, `source` such as `world:2397`, zero-based `edge`, measured `bays`, `sills` in metres and `views` containing the indices that show it. Optional `span: [start,end]` trims an edge by fractional distance, `pitch` sets centre spacing and `firstCenter` offsets it from the start of the selected span. Use `omit: [{row: 0, bays: [2,3]}]` to reserve a doorway or hidden bays. Indexes start at zero. Supply the appropriate glazing depth (kit option `z`) measured against the local shell.

Run `node game/tools/draft-facades.mjs build measured-building.json`. The editable TypeScript model lands under `game/.renders/facade-drafts/` for inspection. Move a reviewed new model into `src/fp/buildings/`, or integrate the runs into its existing model. Keep the drafting measurements with the sources. Window grids call `drawWindowFacades`. A modeller can instead call `drawFacadeBays` with a custom bay profile for fins, masonry piers or recessed windows. Bahen's north block shows a two-wall example with different counts and storey heights. Model entrances, open passages and undersides individually. Only enter checked coverage after comparing each visible run against its source.

From staging, validate each proposed map packet with `node game/tools/check-candidate.mjs "Building name" path/to/proposal.json`. This checks its wall planes and cameras without changing coverage. Run the full `check-coverage.mjs --sync` in the saved project at release. All captures through `withCapturePage` share a two-browser limit across checkouts. For a separate browser launcher, wrap its whole lifetime in `withRendererSlot` from the same helper.

Batch the inspection cameras once the first pass is ready. With the local game running, use `node game/tools/capture-building-views.mjs "Thomas Fisher Rare Book Library" 0 1` from the project root. Both views render at their registered image sizes from a single scene load in one renderer slot. The PNGs are saved under `game/.renders/`. A source comparison and a wall-specific coverage entry are still required for each credited interval.

Reuse the local source packet across assignments. Sol completes one building-wide inventory before handing that revision to Astra. Each side has a checked source or an explicit gap. Record Packet ready and Build started separately. While Astra models the supported intervals, Sol researches the next queued building. Each model has one geometry owner at a time.

For Wallberg, run `node game/tools/check-wallberg-frontage.mjs` after changing a street-facing wall or pavilion return. It samples the College, St. George and King's College Road elevations and the four short entrance returns at roughly 25 cm intervals, at heights of 0.55, 1.7, 4, 7.8, 12.1 and 14.85 m. A missed ray identifies a location where the original City surface can show through. Inspect any reported stretch in a street view and in a continuous elevation render. Keep the height limits from the photo comparison in the coverage manifest even when every ray hits authored geometry.

Run `node game/tools/check-wallberg-views.mjs` with the game on port 5173 to check the original City texture from westbound driving positions, oblique views and underneath the College Street entrances. The rear service wall provides a positive control. Use both checks when changing Wallberg because a model can intercept frontal rays while a City wall still shows at an oblique angle.

### Hand off each completed frontage

For photo-calibrated views, set `imageSize: [width, height]` to the actual reference crop. The model viewer fits the whole photograph’s aspect ratio when opened from the map. Explicit `w` and `h` query parameters override the fit.

Each worker reports the footprint, changed files, camera and reference dimensions when ready for review. At completion, report the reviewed extent and outstanding gaps so the coordinator can assign the next building or revisit a specific open wall when new evidence arrives. Share two render browsers during normal work. If both are occupied and another building has cameras ready, the coordinator may allocate a third. Release each browser after the batch.

Prioritize geometry seen from sidewalks and vehicles, especially entrances, piers, stairs, projecting volumes and their undersides. On tall buildings, simplify the repeated trim on upper floors while preserving the measured storey heights, major bays, setbacks and silhouette.

### Whole-building façade pass

**Astra signs off on its own final renders before handing work over.** Use the assignment's `capture-building-views.mjs --review SLUG "Registered building"` command on the staging server (use `--port` for its actual port). It renders the ordinary City scene from each calibrated source camera at its reference dimensions and from four corners. For a revision you can pass explicit camera indices covering every changed interval. Include a street-height entrance or public approach and a reverse or oblique that exposes depth where the sources support them.

Open the resulting `builder-review/index.html` and compare the frames at full size. Look for misaligned corners or floor lines, shallow portals, repeated bays drifting across a setback, exposed stock walls, floating steps and missing undersides. Check materials at walking height. Fix discrepancies the evidence resolves and repeat the affected comparisons after the final model change. Keep a before/after pair for a correction and record each final view ID (such as `v3`), what matches, what you changed and any limits in `builder-review/findings.md`. Name each still-hidden side. Record the isolated and surrounding-scene overlap results, TypeScript result and any traversal check for a changed passage. Keep an unresolved visible modelling defect in progress; the coordinator can review a clearly bounded photo gap.

A formal checkpoint verifies the final render files and model digest and includes the gallery and findings. Send the coordinator the gallery path, findings path and verified archive name, plus any limits that affect coverage. Continue from the returned assignment. For crash protection before review, use the checkpoint command with `--draft`.

**Astra builders own the whole photographed exterior on each pass.** Use every registered photo in Sol’s packet. Trace it around the building and build all the features it resolves, including side and rear walls, short corner returns, courtyards and individual visible storeys. A partly hidden elevation can still support a doorway, an upper window row or a length of cornice. Model that fragment and record its endpoints and height. Prioritize street-level relief; simplify repeated details on tall floors. Mark uncertain placement explicitly and retain the City shell where the sources show nothing.

Before handoff, compare each supported side in the game from its photo angle. In the model log, account for each photographed interval as built, already present, or deferred with the specific evidence gap. Ask Sol to search for any missing returns, including leaf-off and pre-construction views.

Before releasing or recycling a builder, preserve any unpublished model, imported helpers, shared-file integration, source packet, matched renders, coverage proposal and test results in the saved project's handoff area. Verify the copies against the staged files and link the checkpoint from the board. Record the reviewer’s verdict and remaining limits there, so another session can recover the work after the worker closes. From the staging root, run `python game/tools/checkpoint-building.py BUILDING-SLUG --saved-project "PATH TO SAVED PROJECT"` and pass `--extra RELATIVE/PATH` for evidence stored outside the model log and photo folder. The command snapshots the shared source, verifies archive hashes, and prints the saved checkpoint path.

The coordinator compares the actual photographs and matched game views, decides which wall intervals qualify, publishes the approved changes, and verifies the saved game and coverage map. Update the production queue on handoff and after verification. Record reusable process changes in this playbook. Check opaque cladding at sidewalk distance and in a nearby crop for correct material, course direction and scale. A project-wide assumption about a finish belongs in the building log.

Give each researcher a building and a first-priority elevation. Inventory the exterior by wing and wall, including the courtyard, against previous checks. Attach the first usable view to the packet, then finish the surrounding elevations and record which ones remain hidden before handing off. For every additional source, record its date, camera direction and visible interval on each wall. One oblique can establish two elevations. Build contiguous bays and returns together. Reuse a measured module where the photographs show the same construction. Record separate wings and courtyards when their elevations differ.

### Recovering obscured and missing elevations

For each unresolved wall, make a second pass after cataloguing the obvious views. Search by a specific sightline, feature or obstruction. A different query returning the same photograph adds no coverage.

1. Trace the opposite sidewalk, corner, adjoining building and facing courtyard. Search their names and addresses, historic names, and the destination visible behind the camera. Check reverse views and backgrounds in street, cycling and campus tour footage. Record the actual viewpoint and timestamp.
2. Follow a different source type. Try winter or early spring, dated event albums, restoration portfolios, contractor progress sets, planning and heritage reports, archived campus maps and library collections. Open full sets and PDF figures. Check side and rear elevations against the built condition. Identify renderings, mirrored shots, obsolete work and temporary obstructions.
3. For a stubborn gap, try a different era or height and another independent source family. Follow promising leads while they reveal new bays or resolve contradictions. Before requesting a field shot, log the distinct searches, failed viewpoints and blocker against that wall. If the view is still hidden, specify a public camera position, direction, season and target feature.
4. Transfer every usable angle with its bounds, image credit, uncertainty and wall ID. Partial details can be provisional. A first result or a few duplicate thumbnails do not exhaust a search. Avoid downloading restricted imagery or stitching guessed features into a checked span.

Sol owns initial photo discovery. Search the building’s current and historical names, then search the specific missing side by its adjoining street, neighbouring building, courtyard or entrance. Open the full gallery and inspect uncropped images. When foliage hides a wall, search the same approach in winter, late autumn and early spring. Record which bays, windows or entrances become visible and which are still obscured by trunks or branches. An architect’s project set, heritage survey, campus event album or a neighbour’s reverse view can reveal a wall missing from the main entrance photos. Register the ends of the visible run and its height against identifiable corners. Cross-check historic views against recent ones before using windows, entrances or additions that may have changed.

Continue while new sources expose additional frontage or resolve an obstruction. When the independent leads for a missing side keep returning the same view, record the gap and a specific field-photo position. Record the links, dates, camera directions and visible endpoints in the packet. Sol sends completion to the coordinator. Deliver one consolidated assignment after the builder finishes and checkpoints the previous revision. Hold routine additions for review. Interrupt only for a correction that invalidates current work. Astra handles disputed wing identification, conflicting evidence, difficult geometry and final visual judgement. Record newly supported intervals separately from existing checks so the gain from a search can be measured.

Run a registered street view and four corner views in the same browser, for example `node game/tools/capture-building-views.mjs --whole-building "Medical Sciences Building" 10 11`. NE, SE, SW and NW are the geographic compass positions of the camera. The surrounding city remains visible. An obstructed wall can use a closer photograph. Record remaining photo gaps and move on once the evidenced geometry is in place.

Use the optional `uncertainFacades` array in `game/public/coverage-evidence.json` for approximate wall intervals. Use the registered building name, wall label, X/Z endpoints, camera index and a note giving the dated source, the uncertain feature and the photo that could resolve it. The map draws a dashed magenta line there. A green line underneath indicates separately checked features on that interval. A new photo can revise or retire the affected uncertainty and add checked evidence. Completely unseen walls retain the City shell.

## From a 360° search to walls in the game

Sol traces the footprint by physical wall, wing, court and return. Record wall-facing directions separately from the photographer’s standing point and bearing. For each missing interval, try a reverse or diagonal from the neighbouring street, leaf-off photos, the architect or an archive, and the adjoining building’s gallery. Use available street and aerial views to confirm attribution. Inspect the complete photo for additional walls. Split a wall by bay or height when the evidence changes. Record neighbour leads in the packet under the neighbour’s name. Each interval can reuse the same diagonal photo.

Next to the assigned Markdown packet, save `<packet-stem>.facades.json`. Its `building` is the assigned name. Each row in `walls` gives `id`, `wall`, `directions`, `sources` (direct URLs or project-relative image paths) and `detail` (visible extent, levels and limits). Record an unseen segment with an empty source list, `searches` and `fieldShot` including where to stand and face, or the access limit. Record dates and credit in the Markdown packet. Run `node game/tools/facade-inventory.mjs research PATH.facades.json "Assigned building"` before handoff.

Astra opens every source in the packet and builds the visible portions, prioritizing street-level details. Where photos of the same wall reveal different features, register the distinct useful cameras. In the final gallery save `builder-review/facade-use.json`, for example:

```json
{"walls":[
  {"id":"east-return","status":"built","label":"East limestone return","views":["v2","v4"],"note":"Grade through cornice, first three bays."},
  {"id":"west-yard","status":"gap","note":"Neighbour hides the service wall. Preserve shell."}
]}
```

Use `provisional` for credible built approximations. For genuinely ambiguous sourced geometry use `deferred` with an explanation and a `fieldShot`. Reuse Sol’s image path or original URL when registering a camera. If the camera uses an archived copy, add its project-relative path beside the original URL on the corresponding inventory row. New checkpoints archive the inventory, wall decisions and final matched frames. For an older Markdown-only packet, reconcile the visible intervals in the gallery findings.

Volta checks the actual photograph, attribution, registered wall label, view and extent independently. Include one line per wall beginning with `[wall-id] checked`, `provisional`, `returned` or `gap` after the bracket. Give the interval, levels and reason on that line. For a mixed verdict split the physical interval in the next handoff or publish the supported subset and describe its limits. The coordinator checks the ordinary city view and draws each accepted interval using its exact endpoints and matched view on the checked or provisional map layer. Recording a Published decision for a new-format checkpoint verifies the corresponding label, building and camera against that layer. Record returned sections and field-shot requests in the dated review so later work can recover them.


## Blender inspection workflow

Run `node game/tools/inspect-in-blender.mjs "University of Toronto Schools"` from the saved project. The output is an OBJ and a companion JSON file under game/.renders/blender. A geometry hash identifies each export. In Blender import the OBJ with forward −Z, up Y, scale 1 and metre units. Save hand edits in a separate .blend file.

The export contains authored geometry with named surface groups. The JSON records their game material keys and the model origin in game metres. For an overlay, the City shell and neighbouring geometry still need to be checked in the ordinary City scene. Texture scale, shaders, surrounding collisions and lighting remain game checks.

Use this inspection for undercuts, roofs, arches, complicated tower corners and undersides. Compare section cuts and oblique views against the source photos. Keep repetitive bays parametric. For a small correction, update the original model and re-export. For a new sculpted part, agree on local placement, dimensions, material mapping and a triangle budget before adding a game importer. The OBJ is a reference mesh. It is not a watertight print file.

Before release, check coincident faces, silhouette, camera matches, lower-floor detail, collision clearance and map intervals. A valid import alone does not establish architectural accuracy.

### Street-level release check

Inspect a car-height approach from both directions and a low corner view for every newly built elevation. Look for ground gaps, daylight behind doors, missing undersides, disconnected returns and stock walls through glass. Retain intentional voids and verify passage clearance separately. Record the affected wall and camera for any unresolved issue. Include only evidence useful to the exterior. An interior belongs in a packet only when it proves a named exterior dimension, opening or connection.

For roads, target a continuous block. Trace sidewalk grade, curb, gutter, lane markings, crossing ends and surface transitions against dated views and the municipal aerial. Reuse one boundary for ground cuts, visible geometry and contact heights. Test the joins from both directions in City with unchanged graphics.

## Existing-building gap review

Use the [gap closure plan](building-gap-plan.md) in the saved checkout. Inspect each assigned building at car height from both approaches and below the overhangs. Use the assembled City view to distinguish actual holes from overlay backing and real openings. Include a close-up of any distinctive sculpture, crest or portal, and compare its silhouette and material with the source. Document each unknown. Return the exact camera and evidence with the checkpoint.

## Street-level release review

Open each matched source photograph beside the final render at a comparable zoom. Under `## Photo comparisons` in builder-review/findings.md, record each vN and its actual filename or URL, visible differences, corrections, and limits. Compare silhouette and ground contact first, then the entrance, proportions, windows and ornaments. For sculpture inspect both the profile and the head-on view. Recapture changed frames. A file check establishes traceability only. The builder still needs to look.

Both low approaches and an upward look under protrusions must show continuous returns and soffits in the assembled scene. Distinguish genuine open passages from missing geometry. A generic wall showing through a finished façade needs repair. Leave unphotographed areas on the original backing and document them separately. Never call a partially built building complete. Use revision-street-gap-YYYYMMDD.md for verified repairs so the dispatcher takes them first.

## The building and its immediate setting

Add important photo-supported adjacent details on your own site, including vegetation, planters, fences, short retaining walls, siding or cladding and side returns. Include them in the assigned building module, with low-cost geometry. Verify existing trees, racks, lamps and grade first. Keep paths, sightlines, approaches and neighboring claims clear. No duplicate trees, blanket greenery or covering up holes. Show both approaches with and without seasonal cover in the evidence when feasible, and cite the photo, position and uncertainties in findings. Flag changes to shared ground, assets or collision for a separate integration. Prioritize real lower walls and entrance geometry.

Run `node game/tools/inspect-site.mjs X Z 8` at the door and each site edge. It lists nearby mapped trees, posts, furniture, walls and road or path centrelines in metres. Also open the assembled City from both directions to catch procedural objects and exact heights. Paths have a width. Keep the entire walk clear. Confirm the wall without vegetation before the final paired views. Record the site details and which parts are approximate. Planting alone earns no new checked wall interval.

For buildings without baked names, the research record supplies a footprint index with bounds. Verify the full ring and inspect the mapped address in `game/public/place-index.json`. Use the assigned name in the model and the inventory. Use the measured facade endpoints, and preserve generic massing on unseen walls. Coordinate any replacement or collision edits separately. Model-local geometry ships through the normal checkpoint.

### Refreshing the address index

The progress map loads game/public/place-index.json separately from the geometry. Run `python map-pipeline/build_place_index.py` after rebaking the world. The script matches the entire rounded vertex set of each unnamed exterior to a unique closed OSM way. It skips ambiguous or clipped matches. The map also checks the ring fingerprint. Raw address labels provide search and street numbers at close zoom. These labels do not imply named institutions or completed geometry.

Record sourced names in [place-names.json](../../map-pipeline/reference/place-names.json), one row per OSM way with the way ID, public label, address, verification URL and optionally a differing model name. Check the actual building, especially at campuses with several sites, and preserve the evidence. Cross-check signage when an address, source or occupant is ambiguous. A working description from the [College queue](../../map-pipeline/reference/college-street-facades/dec12-queue.md) stays private until verified. The map credits OpenStreetMap contributors and links back to each way.

### Match planting seen in front of the building

When a reference shows vegetation obscuring a wall, reproduce the planting visible from that camera. Record which bays it overlaps, the trunk or bed position, crown shape, approximate width, leaf height, spacing, season and confidence. Use other angles and winter views to separate the planting from the architecture. Base height and location on the street survey and photo landmarks. Keep the game's season consistent. If the plant is only a foreground occluder across the road, place it at its actual site or flag it for the street owner.

Check nearby planting and collision with `node game/tools/inspect-site.mjs X Z 8`. Reuse existing instances. Fix misplaced or wrongly scaled ones before adding a duplicate. Preserve door approaches, street signs, cycle lanes and lamp clearances. Use the owning site model for small planted borders and share any street instance changes explicitly with integration. In your findings, pair the matched leafy camera with the identical view with vegetation hidden. Inspect the backing wall, reveals, soffits and ground joins in that bare view. Leave genuinely unknown architecture provisional. Inspect that vegetation is actually visible again in the normal City build.
