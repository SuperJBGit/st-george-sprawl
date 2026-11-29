# Wycliffe College · independent review · 26 November 2026

Checkpoint `wycliffe-college-20261126T165438352248Z.zip`, world 2395, City feature 796. **Return the Hoskin porch, chapel junction and west roof profile for revision.** The archive supports individual window groups, the portal position and the projecting apse.

## Views and evidence

All paths below are within the named ZIP except the three cached College photographs. Under `map-pipeline/reference/photos/wycliffe-college/builder-review/` the full-size ordinary views are `wycliffe-college-v0.png` through `wycliffe-college-v6.png`. Camera controls and exact photo URLs are in `frames.json`; attribution and licence details are in `../sources.md`.

| View | Comparison photograph |
| --- | --- |
| v0 Hoskin oblique | Randy OHC, `../randy-ohc-hoskin.jpg`, CC BY 2.0 |
| v1 signed porch | Wycliffe College, `Wycliffe_Font_Entrance_edited_3.jpg`, cached at `%TEMP%/hyp-wycliffe/5.jpg` |
| v2 apse | B. Sutherland, `../sutherland-chapel.jpg`, CC BY 2.0 |
| v3 west chapel | College chapel exterior, cached at `%TEMP%/hyp-wycliffe/6.jpg` |
| v4 east chapel | College spring exterior, cached at `%TEMP%/hyp-wycliffe/7.jpg` |
| v5 northeast gable | Jeff Hitchcock, `../hitchcock-east-gable.jpg`, CC BY 2.0 |
| v6 Back Campus | Embassy, `../back-campus-field-crop.jpg`, public domain |

## Supported intervals and builder actions

- **Hoskin.** V0 supports the west pavilion at X934.26–944.57, Z836.38, the setback and exposed groups along X946.85–995.66, Z839.3, and the east gable at X996.13–1006.11, Z836.18. Trees limit the street-level reading. V1 supports the centred stair, recessed door and shadow beneath the lettered arch around X962.1–964.9. The model shows daylight through the sides of the stair where the photograph shows stone cheeks beneath black rails. Add the cheeks, articulate the column capitals and arch shoulders, and compare the door setback and soffit in the same view. The 1.7 m porch depth remains an estimate.
- **Northeast corner.** V5 supports four round heads below, two rows of three upper windows and the attic slit on the gable, plus the projecting return toward (1006.30,851.60). The lower sash divisions and projecting surrounds are weak. Inspect the dotted vertical edge at this corner and at the v3 chapel gable from both sides. Check for a coincident surface before changing the mesh.
- **Chapel.** The apse centred at (1024.01,837.42) projects about 4.6 m past the City end. A tree interrupts its centre in v2. V3 supports the three rising west windows near X1017–1019, Z837–851.5. V4 supports the four east bays, buttresses and corbel row near X1028, Z837–852. Fence, sign and foliage obscure parts of the base. At the south end of both views, tall neighbouring windows rise above the photographed sloped link. Reconcile that silhouette and rerender with the neighbour present.
- **Back Campus.** Along (934.26,836.38)–(933.87,858.59), v6 supports the visible paired windows and central lower arch. The render exposes more wall and less roof than the field photograph. Check camera registration against the eaves before adjusting the roof. Leave the fence-hidden base, court feature 795, inner returns and south tower unresolved.

The authored extents are in `map-pipeline/reference/models/wycliffe-college.md`. The packet contains no separate coverage proposal. In `builder-review/findings.md` the builder records a TypeScript pass, 18,090 triangles, 15 materials and zero isolated and regional overlaps (X933–1029, Z832–878, Y0–23). These are archived results. The views establish the stair position but do not demonstrate traversal.
