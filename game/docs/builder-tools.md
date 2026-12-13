# Building authoring tools

Run commands from the project root. These tools run during authoring. They add no code to the playable bundle.

## Measure a photographed window run

Open [the point picker](../tools/mark-facade.html) directly in a browser. Pick the local reference photo and a measurement spec. The [Health Sciences pilot spec](../tools/examples/health-sciences-college-wall.json) uses Scott Norsworthy’s College Street photograph, linked in its `view.ref`. Use the original 2000 × 1078 image for the supplied marks.

For a new building, copy the spec. Use `node game/tools/draft-facades.mjs edges "Building name"` to locate the baked edge. Set the wall label, source, edge, fractional span, number of matching bays and source camera. The calibration rectangle needs a known width, height and lower elevation in metres. Mark corners in wall direction, which may be reversed on screen. Set `startOffsetMetres` to the distance along the run from its start to the calibration rectangle’s starting side. Set the spec’s size and base elevation from independent dimensions when available. Record the source and uncertainty in `calibrationNote`.

Click the four corners on one wall plane, then the first opening’s lower start, its diagonally opposite upper corner, and the last matching opening’s lower start on the same row. Optionally click the sill of each further row that repeats this pattern. Use separate runs for changes in bay spacing or window height. Save the marked JSON.

```powershell
$cfg = Get-Content handoff/builder-workspaces.json -Raw | ConvertFrom-Json
& $cfg.python game/tools/measure-facade.py game/tools/examples/health-sciences-college-wall.json "C:\path\to\original.jpg" game/.renders/measurement-health
node game/tools/draft-facades.mjs build game/.renders/measurement-health/plan.json
```

The output contains a rectified image and an editable plan. The draft generator writes under `game/.renders/facade-drafts` and refuses to replace an existing draft. A shrunken copy of the photo will invalidate stored coordinates. Rectification measures dimensions on a single plane. Use another view for sill projection, door setbacks and glass recesses.

The pilot covers ten bays on one upper row. It measured 1.841 m pitch against 1.867 m in the accepted model. Window width measured 1.408 m against approximately 1.498 m for a full opening at that level. The opening height measured 3.56 m. The calibration borrows the model’s dimensions, so the pitch comparison checks relative spacing only. The pilot did not replace the accepted façade or establish time savings.

## Preview just the views that changed

Run the renderer against the checkout containing your edited model. Port 4174 serves the released laptop build. Use the staging dev server’s port when testing unreleased edits.

```powershell
node game/tools/capture-building-views.mjs --port 4174 --preview "Health Sciences Building" 0 1
```

Open `game/.renders/previews/health-sciences-building/index.html`. Each view has a photo/render switch. For a web reference, use **Open original source**, then select a local copy. A local file is displayed only in that browser session. A local project photograph can load directly. Use `--photo-folder SLUG` when the registered building name differs from its reference folder. Final checkpoint galleries still use `--review SLUG` and all required views.

## Check a local release

```powershell
$cfg = Get-Content handoff/builder-workspaces.json -Raw | ConvertFrom-Json
& $cfg.python game/tools/check-release-packet.py "handoff/worker-checkpoints/CHECKPOINT.zip"
& $cfg.python game/tools/check-release-packet.py "handoff/worker-checkpoints/CHECKPOINT.zip" --integrated
```

The first run checks the archive manifest, gallery hashes, runtime imports, scoped shared patches and proposed checked/provisional map intervals. It prints missing files and local differences for the coordinator without writing files. After integration, `--integrated` returns a failing exit code if differences still need explanation. Inspect legitimate newer shared edits rather than replacing them wholesale. An existing reviewer amendment directs the coordinator to the amended model and report for manual verification.

Builders can put `release-files.json` in `builder-review` with a `runtime` array of owned project-relative paths. Declare assets loaded by URL or runtime name there. Reviewed checkpoints automatically include those files and flag missing declared files before packaging. Include a scoped integration patch for changes to shared runtime modules. Dynamic paths cannot be inferred reliably. Complete the ordinary City, geometry and clickable-map checks before recording a release.
