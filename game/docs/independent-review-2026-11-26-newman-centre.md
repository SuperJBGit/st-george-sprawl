# Newman Centre · independent review and Hoskin sash amendment · 26 November 2026

Parent `newman-centre-20261126T172406899166Z.zip`. World 96, City 746, OSM 22201015. **Recommend the corrected Hoskin attic lights and provisional acceptance of the photographed porch, bays, tower silhouettes and east cheek.** Return the west porch reveals, lower masonry and side openings for a coordinated detail pass.

## Evidence and wall limits

The ZIP contains `map-pipeline/reference/photos/newman-centre/builder-review/newman-centre-v0.png` through `-v7.png`, plus the `newman-centre-from-{ne,se,sw,nw}.png` views in that directory. Camera data, PNG digests and exact linked sources are in `frames.json`. Attribution and field stations are in `../exterior-source-research.md`. There is no separate coverage proposal in the packet.

| Frames and comparison photographs | Supported features and return items |
| --- | --- |
| V0 Thomas1313 2020, `../door.jpg`; v2 OHT west, ACO `BC1l6IQIV1.jpg` (local comparison `%TEMP%/newman-photo-5.jpg`) | X717.74–717.77, Z780.12–789.35. The arch, stairs, rail on the right, recessed door and two-storey canted bay line up in order. In v0 the approach to the door looks shallower and brighter than the photo. The flanking brick is blank where the source shows a return arch and successive shafts. The model’s bay glazing also occupies more of the front than in the source. Support stair/door axis and bay form; return the reveal, stone capital profiles and opening widths. A landing-height oblique showing the jamb transition and inside soffit would fix the depth. |
| V1 abdallahh, March 2011, `../hoskin.jpg`; v5 GoginkLobabi, April 2017, `../south-2017.jpg`; v7 Good Old Pete, October 2023, `../southwest-2023.jpg` | X725.73–730.79 at Z795.97–796.02 supports the vertical divisions beneath the Hoskin gable and its three attic lights. V7 supports three storeys on the west turret, including the horizontal stone base. The photographed band relief, pediment beside the turret and deep verge are much stronger. V1 and v5 support the ballroom bow out to Z802.57, dark cornice and stone window surrounds. A small basement window is visible in the 2017 source; the render leaves a broad plain base. Check the sash against the actual curved plinth before claiming basement coverage. |
| V3 Krawczyk, ACO `gkmwAReZPo.jpg` (`%TEMP%/newman-photo-6.jpg`); v6 Pjposullivan 2015, `../church-2015.jpg` | The ballroom east cheek (739.35,798.83)–(739.47,801.23) and roughly the southern 3 m of the X749 east return support upper mass, chimney, projecting upper sash and veranda position. The game tree blocks much of the veranda in both views. V6 looks mainly at the neighbouring church, whose gable differs conspicuously. Use v3 for the exposed rear-wing windows. A reverse down the church drive would resolve the first veranda turn, base and basement grade. |
| V4 Arban 2014, architectural overview (`%TEMP%/newman-photo-7.jpg`) | Newman is right of the Rotman hall and Downey is left. This identifies the roofs. The north service threshold remains hidden. |

## Amendment and verification

The canonical board had Tesla on Innis College. On the isolated checkpoint model I moved the three sash lights onto the straight Hoskin gable plane at Z796.05. Their old frame followed the angled survey edge below, which put brick over two lights. The exact v1 replay now shows three fully glazed openings. The change covers X727.25–729.73, Y10.12–11.12 on **Hoskin gabled bay**. V1 eye (726.3,1.70,822.4), target (730,7.85,792), horizontal FOV 64°, 1000 × 664. The original replay matches the archived PNG byte for byte. A closer square view would resolve the muntins and surrounding timber. [Before](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/newman-centre-20261126T172406899166Z/newman-centre-v1-before.png>) · [After](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/newman-centre-20261126T172406899166Z/newman-centre-v1-after.png>) · [Saved model and evidence](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/newman-centre-20261126T172406899166Z>)

| SHA-256 | Digest |
| --- | --- |
| Parent ZIP | `9ba87e49d221ff026876c9e38b658cac4e55e7a644f0dc58fc8ea3bb054b0cf4` |
| Base model | `585c681e8e92ba4503ac0a75c44ce5d85252eee39f2f9bb8a875bd6fa58da296` |
| Revised model | `9b82369a5dd026671e5c671a0d744f09e35858f584edfe66358a9a2cf3ed25b2` |

Revised TypeScript passed, with 6,188 triangles, 11 material groups, zero model overlaps and zero ordinary City overlaps in X715–750, Z779–803, Y0.01–18. The builder’s three roughly one-metre exterior walk traces are saved in `../walks.json`; they establish approach movement only. Both served model hashes matched. Three proposed `uncertainFacades` records validated against the registry, marking the west arch, Hoskin attic and 2.40 m ballroom cheek in `provisional-coverage.json`.
