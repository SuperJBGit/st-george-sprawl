# Early Learning Centre (Glen Morris) independent review

26 November 2026 · Volta · `early-learning-centre-glen-morris-20261126T182658636807Z.zip` · world 134, City 1042. The front stair handrail amendment is usable. Return the south stair and lower rear wall for a second pass. The neighbouring west elevation remains a gap.

## Evidence and scope

Legacy Markdown inventory, four Sol exposures, five exact model labels. The loose gallery contains no facade-use.json. In the archive, `map-pipeline/reference/photos/early-learning-centre-glen-morris/sources.md` holds the credited links. The ordinary-scene frames are `builder-review/early-learning-centre-glen-morris-vN.png` under that directory. `builder-review/frames.json` lists all camera and image controls. Model register in `game/src/fp/buildings/early-learning-centre-glen-morris.model.ts`.

| View | Attributed source and local comparison | What the pair shows |
|---|---|---|
| v0 | Tom Arban, TSA 01, %TEMP%/elc-0.jpg | Dark street base with two horizontal openings, timber terrace end, taller silver stair volume. Mature game tree masks a section of guard. Rendition has flatter, darker panels and a more opaque guard. |
| v1 | Bob Krawczyk, ACO EarlyLearningCentre1.jpg, %TEMP%/elc-1.jpg | Low approach stairs, flanking handrails, lower glazed lobby and taller stair. Model originally had no inclined rail on the steps. Tall east-facing roof slot, wood insert and door divisions have limited definition. |
| v2 | Arban, TSA 02, %TEMP%/elc-3.jpg | Taller east box abuts shallow entrance canopy and low wing. Model leaves substantially more uninterrupted glass between its opaque panels. The door reads as a large window. |
| v3 | Arban, TSA 03, %TEMP%/elc-4.jpg | Two bands turn the southeast box. In the photo the silver panels nearly fill two large bays, with narrow glazing at the corners and a continuous clerestory. In the model the cladding floats as smaller patches in a broader glazed grid. |
| v4 | Arban, TSA 09 dusk, %TEMP%/elc-5.jpg | Rear projecting stair enclosure and separate pavilions are identifiable. Real glazing separates lower door groups and reveals additional stair structure. A foreground game pole crosses one junction. |
| v5 | Arban, TSA 04, %TEMP%/elc-6.jpg | Elevated rear stair and lower flight. Photo shows stringers, supporting posts, upper stair flight and broad wood-faced steps beside glazed doors. Render has an opaque box below the landing, individual pale treads and a blank dark return. |

## Wall verdicts

| Registered model label or omitted surface | Verdict and interval in game metres | Map follow-up |
|---|---|---|
| North street pavilion and terrace | checked for dark base, two slit openings and timber end, v0, x478.41–499.37 z761.85–761.97. Terrace glass and backing provisional. | Proposed uncertainty applies to x479–487, v0. Side-on image would resolve setback, soffit and transparent guard. |
| North stair, lobby and silver bays | provisional, v1, x465.77–478.41 around z763.4–764.1. Profile, upper and lower glazed volumes, cladding joints and stair approach are supported. | Proposed interval x473.15–477.95, v1. Verify recessed lobby leaf subdivisions, contrasts, panel returns and cap projection. |
| East parking edge | provisional, v2, (499.37,761.97)–(500.91,772.48), especially lower opening near z765.3–768.7 | Canopy and projecting metal box are supported. Reconcile door, sidelight, base and awning projection using the visible parking-side photograph. |
| East stepped return | provisional, v3, x496.73–496.42 z772.46–782.69, strongest at z777.8–782.69 | Resize the solid cladding and reduce broad glass around it. Preserve the horizontal strips across the corner. The outward shoulder to x500.91 needs its own registered plane before extension. |
| Rear glazed pavilions and stair | returned, v3/v4/v5, x467.04–496.42 around z777.93–783.25 | Split the recessed glazing, projecting stair at x474.15–477.02 and southeast pavilion into their true planes. Add the source-visible upper flight/stringer, open supports and adjacent raised rear threshold. Rerender v4 and v5. The rear function also emits the stair-west and upper-rear windows once before and twice inside the rail-side loop. Remove the repeated calls and rerun geometry checks. |
| West corner returns and intermediate wall | gap, x465.77–467.06 z764.13–777.93, with the step toward x474.15 | End glimpses establish shape only. Eye-height archive render `game/.renders/independent-elc-182658-west-return.png`, (459.8,1.67,755.8) toward (466.6,4.1,768.5), 960 × 720 at 68°, shows a sliver of the centre behind the adjacent brick shell and trees. Obtain a leaf-off public-street image for any exposed interval. Keep the unseen run unmarked. |

## Reviewer amendment

The 13:27 canonical board listed Tesla on University College Union and all other builders elsewhere. The base came from the immutable ZIP. SHA-256 digests follow.

| Item | SHA-256 |
|---|---|
| Original archive | 64A744B78190EE16920C19CB728AD564D82FBBBD48AA12F4F4870BCD8E97BAFB |
| Base model, also matching staging before work | DFDB33058C523F529C1B5BF44E2E393725FD6D62FC12ED4BA9E9CABD3D1F1FED |
| Revised private copy | 53D81C5B37F15FE7A6C5E8545D25F5BD13E1DF691823A906682185B29CC7AD05 |

The change adds a descending rail and two posts along each outside edge of the front stair. Their placement is supported by Krawczyk and Arban. Exact rail section, height and landing return remain estimates. The v1 camera is (470.6,1.66,749.4) toward (475.2,4.98,764.3), 66°, 1000 × 760. Both rails are visible at the stair edges. The base replay matches the archived PNG digest exactly.

Durable packet `handoff/worker-checkpoints/reviewer-amendments/early-learning-centre-glen-morris-20261126T182658636807Z/` contains the revised module, this note, `early-learning-centre-glen-morris-v1-before.png`, `early-learning-centre-glen-morris-v1-after.png`, `render-checks.json` and four narrow registry-validated markers in `provisional-coverage.json`.

TypeScript passed. Revised model check counted 3,275 triangles, nine material groups and zero isolated overlap groups. Both ordinary-scene scans over (465,0,760)–(482,12,766) returned zero hits. The parent builder counted 3,231 triangles, three empty regional scan results and two 1.09 m approach walks, documented in `scene-check.json` and `walks.json`. Treat the separately observed duplicate window construction as open despite the broad scan result. Coordinator owns release.
