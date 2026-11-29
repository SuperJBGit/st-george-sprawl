# 256 McCaul St · 26 November 2026

**Verdict — accept the photographed opening groups and bounded wall bands. Keep door depth, thresholds and the lower ghost sign provisional.** The corrected storefront no longer shows the stock stone wall through its glazing. The canopies, inset mouths and yellow corner guard read separately. At street height the opaque panes and thin reveals still understate the deep shadow in both photographs.

**Checkpoint.** `C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/256-mccaul-st-20261126T162747676882Z.zip`. Within `map-pipeline/reference/photos/256-mccaul-st/builder-review/` the exact PNGs are `256-mccaul-st-v0.png` through `256-mccaul-st-v3.png` and `256-mccaul-st-from-{ne,se,sw,nw}.png`. All eight independently matched the SHA-256 entries in `frames.json`. Compare `r1-before-correction-v0.jpg` with final v0 at the street and lane mouths. The manifest links the source photographs. V0 is Toronto Journey 416 (2019); v1 is Simon Pulsifer/SimonP (January 2009), archived as `../simonp-south-2009.jpg`; v2 is Muskan Sethi (2018); v3 is Toronto Journey 416 (2022). The latter three publisher inspection copies outside the ZIP, where applicable, include `%TEMP%/256-sol-y19.jpg`, `256-sol-sethi.jpg` and `256-sol-y22.jpg`.

| Candidate endpoints X/Z, metres | Decision and height Y |
| --- | --- |
| Street (921.876,1503.189) → (922.353,1521.263) | Support Y 5.16–6.94, 8.47–10.54, 12.03–14.10 and 15.66–17.73. V2 establishes separate groups of three, four and one above the shops, then two ribbons and a single above. The narrow intermediate brick piers and lower sash divisions are more pronounced in Sethi. |
| North shop (921.874,1503.119) → (922.024,1508.807) | Support three divisions and head, Y 0.95–3.82, v0/v2. Reflections and sill depth uncertain. |
| Middle shop and door (922.064,1510.307) → (922.264,1517.924) | Support head, door mouth and shop group, Y 1.45–3.82, v0/v2. The source shows the right jamb turning into shadow. Cars cover the sill. |
| South portal (922.304,1519.423) → (922.368,1521.853) | Support location, head and exposed cheek, Y 0.70–3.81, v1 with v0/v2. Door setback, foot and soffit depth remain open. |
| South brick cheek (921.990,1524.590) → (914.942,1524.745) | Support blank brick, coping and pipe location, Y 3.25–19.24, v1. The checkpoint pipe is disproportionately bright. |
| Workshop (884.300,1518.848) → (904.070,1518.770) | Support five bay groups and structural frame at Y 5.12–7.04, 9.01–10.90, 12.96–14.35 and 16.66–17.93. SimonP documents the 2009 configuration. Parked cars, utilities and the projecting cheek limit the lower and east ends. |
| North sign (921.560,1500.692) → (916.160,1500.730) | Support location, symbol and upper text field at Y 13–18.95. V3 reproduces the roof masking the lower sign. Source paint is much more weathered and layered. |
| North upper light (915.130,1500.737) → (913.930,1500.746) | Support first arch only, Y 16.13–17.81, v3. Communications House hides most of the second. |
| North lane mouth (921.320,1500.693) → (919.050,1500.710) | Support the dark opening, Y 0.75–3.51, v0. The facing and stock sash just inside the lane are visible in the game; the photo cannot resolve that return. |

**Return if claiming more detail.** Compare the door backs, head projection and soffit from the opposite sidewalk with a clear threshold photo. Revisit the workshop with a recent south oblique before assigning its current sash or service layout. Exclude the north middle, west end and roof depth. The NE and SE overviews expose where original City finishes resume.

**Tests.** Archived builder findings report project-wide TypeScript passed, 3,703 triangles, 26 materials and zero isolated overlaps. `../scene.json` records zero groups above 0.02 m² within (883,0.02,1500)–(923.1,23.5,1525.2). The earlier stock-wall defect was visible despite being primarily an occlusion issue; final v0 and v2 visibly clear the affected panels.
