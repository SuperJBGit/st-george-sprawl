# Clara Benson Building · independent review

26 November 2026 · Volta · `clara-benson-building-20261126T183429654481Z.zip`. Accept the Huron lobby at its photographed limits. Ten of twelve checked proposals and three of five provisional proposals resolve to the archive’s registered map geometry. Return the four nonmatching roof rows. The two unresolved vertical roof faces and two reverse coping lines turn away from the single line registered for this label.

## Source and render register

The archive and loose gallery use a legacy Markdown inventory without Sol wall IDs. Its named exposures are Harbord, Huron, Classic, roof returns and the west join. See `map-pipeline/reference/photos/clara-benson-building/sources.md`, `credits.md`, `coverage.json` and `builder-review/frames.json` in the checkpoint. The exact matched PNGs are `builder-review/clara-benson-building-v0.png` through `-v3.png` in that directory.

| View and source | Independent comparison |
|---|---|
| v0, 1050 × 626. SimonP, 28 June 2009, CC BY-SA 3.0, archived simonp-2009.jpg | Five Harbord opening banks, separate low slit, near Huron curtain bays and the stepped roof agree. The photo was taken through glass. Reflections obscure the lower Huron run, and the bus crosses the Harbord plinth. Pale edges on the roof do not document the reverse wall below. |
| v1, 660 × 433. 320 Huron entry photograph published Feb 2026, photographer and exposure unreported, %TEMP%/beau-clara-recent.png | Two framed leaves at right, fixed sidelights, header lamps, stone surround, plaque, ring stands and paved landing match. Dark glazing obscures reveal depth. The photo shows a pole and more irregular stand spacing. |
| v2, 1004 × 850. Toronto Swim Club 2019 guide p3 Classic image, %TEMP%/clara-club-p3-1.jpg | Five high groups extend above a mostly blind brick wall. The image ends within the service opening; it gives the grille and hood edge, not a full door width. The labelled entrance to the west belongs to Warren Stevens. A narrow vertical red stock strip is visible at that junction in the render. |
| v3, 547 × 820. Taylor Wilcox for U of T KPE, filename 3 Nov 2023, %TEMP%/beau-clara-door.jpg | Two lines on a single pane against an aluminium jamb. Model uses thin uppercase lettering; source has mixed-case, heavier lettering. The pane, address and placement are supported. Exact typography and historic decals remain approximate. |

## Proposed coverage against each wall

Coordinates are game metres. The first five labels below exactly match `game/src/fp/buildings/clara-benson-building.model.ts`. I tested every submitted row with the checkpoint’s actual `MODELS` and `faceInterval` and verified the matched reference exists. Geometry matching and photographic support are independent.

| Model label | Disposition, interval and physical limit | Map action |
|---|---|---|
| Harbord two-tier gym and corner slit | checked v0. x500.98–531.06 z853.5, lower y2.53–5.69 and upper y11.12–13.23. Separate x535–545.76 y1.80–2.58 low slit. Coping x531.17–546.27 y11.42–11.56. | All three rows match. Preserve the separate vertical bands and bus-screened footing. |
| Huron curtain, separate lights and fascia | checked v0 for z853.55–871.35, y5.39–11.42, and z873–889.2, y5.70–6.64, x≈546.3. Upper head and paired openings farther south are provisional. | Two checked rows and the provisional z871.35–929.7 row match. Limit provisional wording to the head silhouette and intermittent upper lights. Grade south of the lobby is a gap. |
| 320 Huron lobby and nameplate | checked v1 for z889.08–897.43 entrance and z898.30–900.20 short slit; checked v3 only for the sidelight lettering z894.12–895.07. | All three rows match. Restrict v3 to the pane itself. Modern sign font, lamp face and reveal depth remain estimated. |
| Classic Avenue gym and service fragment | provisional v2 for upper five bays x501.07–531.11 near z934.2, y7.86–11.42. Second provisional fragment x532.84–534.05, y0.05–4.04. | Both rows match. Keep the cropped hood, grille and door edge separate from the upper wall. The eastern x534.05–546.6 remains unphotographed. |
| Raised gym roof and stepped returns | v0, y11.50–13.97. Checked visible first and long runs; two proposed checked jogs and two proposed reverse coping rows are returned for corrected registration. | Details below. Avoid extending silhouette credit down the reverse walls. |

**Roof segments, in submitted order.** The first run (531.17,853.48)–(531.15,859.77) and long run (531.22,872.36)–(531.27,912.44) match the registered line and are visible in v0. The short jog (531.15,859.77)–(534.93,859.88) and parallel offset run (534.93,859.88)–(535.05,872.52) show exposed upper brick in v0 but fail the map line test. The reverse edges (535.05,872.52)–(531.22,872.36) and (531.27,912.44)–(506.59,912.47) also fail. Assign those four physical segments separate registered labels and endpoints; resubmit the last two as coping silhouettes only. Verify each against v0.

## Rear and junction inspection

All three supplemental frames use the unmodified archive, SHA-256 `9B5A6DCA5CB3A9CC47E76745020846810C7D99797BE85B1200E04A11E06B8902`, in the ordinary scene. Each is 960 × 720 at 68°.

| Staging frame | Finding and remaining photograph |
|---|---|
| game/.renders/independent-benson-183429-classic-east.png | From (548.3,1.68,940.4) toward (533.8,4.3,934.1), the fragment ends abruptly amid red City windows. Keep x534.05–546.6 on Classic as a gap. Obtain an overlapping public-side frame of the full service opening and corner. |
| game/.renders/independent-benson-183429-huron-south.png | From (561.8,1.68,911) toward (546.55,4,916), buff brick and upper slit bays alternate with dark stock-window strips. Mark the lower south Huron approach beyond z900.2 as a gap. A ground-level public image would establish the actual grade treatment. |
| game/.renders/independent-benson-183429-northwest.png | From (495,1.68,845) toward (500,4,860), the buff north wall turns into a visibly generic red-brick shoulder between the buildings. Gap for the exposed shoulder; embedded reaches adjoining Athletic Centre parts 1056/1059 are shared walls. Obtain a leaf-off Harbord oblique before extending coverage. No open courtyard was identified. |

The builder reported TypeScript passed and 3,247 triangles, 34 material groups and zero isolated overlap groups. The archived `bounded-scene.json` records zero hits above 0.02 m² within (499.4,0.015,852.6)–(554,15.72,935.1). No geometry amendment was needed to accept the photographed lobby. Return the roof registry rows to the builder, retaining the three ground-level gaps. Coordinator owns release.
