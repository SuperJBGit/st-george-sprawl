# Beauvoir’s local City handoffs · 12 December 2026

This review covers the 36 infrastructure folders present when the Spadina Station portal was released. The subsequent track concrete handoff is integrated below. Stop platform verification, bike lanes and overhead are in progress. Older proposals can represent successive versions of one feature. Apply each once. Use the current saved source as the base for future changes.

## Station approach

The [reviewed patch](../../handoff/infrastructure/spadina-station-portal-20261212/integration.patch) has SHA-256 `0ca4096b0995c524f1d3e6542fcaa564119ee0aa060f0461a644ebdd1f20ba61`. Checked its bytes against the archive. The road cuts, streetcar profile and portal mesh matched the proposed source after line-ending normalization. Only the import and wall registration were added to the newer streetscape. The later Queen’s Park railings remain attached.

The 510 begins descending near Z643. The northbound mouth is at Z557.8, the southbound mouth at Z535.3. The modeled depth of 5.82 m and transition positions are estimates. Both QA points on the progress map are provisional. Use ground views from both flanks to refine retaining panel edges and the actual transition. The covered returns carry streetcars only. The work grants no access to underground garages.

- [City cameras](../../handoff/release-audit/spadina-revisions-dec12.json) 0–7 include both sidewalks, both travel directions, a low view, the transition, overhead and the mouth. [Approach](../../handoff/release-audit/spadina-revisions-dec12-5.jpg) · [Mouth](../../handoff/release-audit/spadina-revisions-dec12-6.jpg) · [Overhead](../../handoff/release-audit/spadina-revisions-dec12-7.jpg)
- [Saved model and hook digests at installation](../../handoff/release-audit/spadina-portal-dec12/installed.json). Coverage changes after installation naturally change the manifest hash.
- [Integrated grade and contact check](../../handoff/release-audit/spadina-portal-dec12/contact.json). All 3,861 profile samples matched, with walker and car contacts only at the appropriate level. The [builder’s articulated-section check](../../handoff/infrastructure/spadina-station-portal-20261212/finaltests.json) has 3,761 section samples. It measures section centres. The staged geometry, track elevation and streetcar update are unchanged in the local build.
- The compiled City loaded all four streetcar directions, the 13,044-triangle portal, traffic, bicycle rental and park railings with zero WebGL and shader errors. The ordinary streetcar reset and junction checks, 750 s traffic simulation, rental, worker streaming and crosswalk tests passed. Run the contact check from the game folder using `node tools/check-contact.mjs`. It passed at 15 through 144 Hz. The map test selected all 87 QA points including both portal controls. Sustained frame rate was not measured.

## Earlier work traced to the saved game

These checks combine comparison with the installer patches, the modules reached from City, existing tests and the current interactive map. They do not independently survey the built dimensions.

| Handoff folders, with date suffix omitted | Installed or superseding implementation |
|---|---|
| spadina-station-portal | spadinaPortal, roads, streetscape and streetcars. See the checks above. |
| philosophers-walk, philosophers-walk-compat | walkTerrain, walkSurvey and walkEntrances. The compatibility update adjusts the TELUS side and supersedes the earlier survey points. |
| back-campus-fences, queens-park-fences, queens-park-grounds | Field fences, three north park rail runs and ground barriers in streetscape. Park surface in roads. 12, 3 and 7 site markers respectively. |
| alumni-gates, college-gates-junction | alumniGates, collegeRoadFixtures and gateRoad. Retained the revised College cycle crossing and rail deck map note. |
| kings-college-road-fleming, kings-college-road-grades | kingsCollegeRoad, collegePavingProfile and collegeRoadApproaches. The approach cuts and paving replace the older simple height hook. |
| college-spadina-intersection, spadina-harbord, spadina-college-to-crescent | collegeSpadinaJunction, spadinaHarbord, collegeCrossings and spadinaApproach. The later intersections retain the surveyed decks and map markers. |
| spadina-sussex-harbord, spadina-sussex-west, sussex-east, sussex-south-transition | motorLanePaint, sussexWestLandings, sussexEastLanding, associated masks, street record and landing markers. |
| glen-morris-south, glen-morris-seam, spadina-east-walk | glenMorrisSouth and spadinaEastWalk with massing and walk paint seam corrections. |
| ursula-north-east-landing, ursula-st-george-nw, ursula-west-south-landing | ursulaEastLanding, ursulaStGeorgeCorner and ursulaSouthLanding, with road openings. |
| bike-share-toronto, rideable-bike-share, ttc-stops-shelters | bikeShare, bikeRental and transitFixtures connected to the City streetscape. Bike rental passed contact, return and respawn tests. |
| campus-landscape, campus-startup-ui, city-smooth | campusLawn, campusCanopy, launchProgress and adaptivePixelRatio in the running game. Current nearGround keeps the worker and extends ground detail to 120 m. |
| flexity, through-traffic, shared-contact, shared-contact-v2, crash-passages | streetcars, traffic, signalClock, trainContact, fleet, physics and towerPassage. Keep later contact and roaming-traffic revisions. |
| wood-correction, library-correction | Academic Wood Tower patch matches. The separately reviewed Lillian H. Smith entrance model has later sculptural corrections. Keep the newer model. |

The handoff archive and historical files remain under [infrastructure](../../handoff/infrastructure). Raw reference photos and temporary review cameras are excluded from runtime assets.


### Concrete around the 506 and 510 rails · local release

[Photo controls and limitations](../../handoff/infrastructure/spadina-college-concrete-20261212/findings.md) · [Integrated cameras](../../handoff/release-audit/concrete-city-dec12.json) · [Source hashes](../../handoff/release-audit/spadina-concrete-dec12/installed.json)

The rail paving uses the 2025 Toronto aerial survey, 2024 leaf-off controls and street photographs. The [validated patch](../../handoff/infrastructure/spadina-college-concrete-20261212/integration.patch) is e487de834b606d44e670efe729c3cc9f20d8ed79cbf33c4dc6037d89a529bce5. Updated the shared City ground painter, the College–Spadina junction, Harbord and the Alumni Gates deck. The track slab and crossing panels use the same road geometry. The approach meets the existing cut at Z643. The portal mesh, tram movements and collisions were retained. The special surfaces continue to receive their curb, bike lane and crossing paint. Keep remaining stop footprints, bike lane verification and overhead in the subsequent assignment.

The production build, ground streaming, crossing and streetcar junction tests passed. Replayed fifteen ordinary City views and three additional views at the portal. The ten new site notes mark estimated limits from Sussex through Spadina Crescent and the College junction, the south leg of Spadina, and the west, campus and eastern stretches of College. Leave exact repair seams, island limits and switch shapes provisional. Recheck around stopped trams and foliage. The far and near paint is rasterized on existing surfaces, with some texture filtering at grazing angles.

All 97 site markers were selectable, including both portal points and ten track controls. No shader or WebGL errors. The low views retain some rail-edge filtering. Check individual crossing strips against the platform survey.

## Spadina and College streetcar overhead · 2026-12-12 21:57 Toronto

Installed the four reviewed files from spadina-college-overhead-20261212 after the portal and track concrete. Patch SHA-256 35d9757d6357cefbd179d67588985befb60e2144d0f4aef633971d6ddc6d6bf0. Checked every input and output against hashes.json. The earlier short wire run has been replaced. The portal still handles the line below Z643. The scene includes one hardware mesh and one wire mesh. The 117 spans reuse existing lamp anchors where possible. The 19 new inner supports have individual bases on Spadina Crescent.

The handoff paragraph saying new poles have no collision is outdated. The supplied streetscape hook calls crescentPoles once. The installed collision grid has eight edges per new base and passed 304 contact and clearance probes. Provisional estimates include exact pole stationing, contact wire height, attachment type and switch hardware. The archived checks of moving collectors found small vertical gaps in the sampled positions. Wires can lose contrast against trees at distance.

Replayed the ordinary City entry, portal tie, both corridors, junction, curves and both approaches. See handoff/release-audit/overhead-city-dec12.json and matching numbered frames. The map includes ten provisional overhead points in addition to the ten concrete and two portal points. Tested the game build, coverage, ground streaming, College junction and complete tram runs in both directions on both streets. The stop and cycle lane survey remains a separate assignment.

## College and Spadina · stops and cycle lanes · 13 December 2026

The saved City build now uses all three patches from [the boarding and cycling handoff](../../handoff/infrastructure/spadina-college-bike-stops-20261213/findings.md). All four applied file hashes matched. 40 boarding fixtures were inspected. Use the [boarding register](../../handoff/infrastructure/spadina-college-bike-stops-20261213/boarding13.csv) for individual evidence and limits. References include 2025 City orthophotos, 2024 leaf-off coverage, ESRI imagery of uncertain date and street views. Keep the sources outside the game.

The new paving is limited to visible boarding areas. The cycle marks follow the saved curbs. Platform elevations, raised separator profiles, hidden stops and exact widths still need field checks. The live map has nine extra “Cycle and stop review” sites. All were selectable among 116 sites. There was no change to garage access.

The four transverse curb caps at game Z656.72, 664.32, 1669.05 and 1676.63 are gone. A bin and its collision post at X417.18, Z1426.10 were obstructing the westbound lane. Only this placement was suppressed. The static retest cleared 10,495 of 10,496 probes, with the other circle touching the west boundary. It did not represent parked cars.

Read [the City cameras](../../handoff/release-audit/bike-stops-dec13.json) with the matching numbered JPEGs. Views 0–11 show the stop and cycling surfaces. 12–16 check both rail crossings. 19 and 21–23 check the cleared bin site. In 17, 18 and 20 the obstructions correspond to cars in the world data at (152.9,1431.2), (1154.6,1438.9) and (117.1,1418.9). Beauvoir owns the parked-car clearance correction. Check car extents in addition to static wall hits.

The junction and ground streaming tests passed. All four streetcar directions completed at least two full resets. The City run returned WebGL 0 and loaded both lines in both directions.

## College junction · overhead joins · 13 December 2026

Applied only streetcarOverhead.ts from the [five-wire correction](../../handoff/infrastructure/spadina-college-wire-joins-20261213/findings.md). The old overhead and all four cycling and stop source files matched the reviewed inputs. Three northern and two southern turn ends now meet existing through-wire stations. The support geometry and suspended contact mesh remain separate batches. The wire fittings are estimates, including their attachment heights. Keep the existing College junction point on the map for future inspection.

[Matched views and checks](../../handoff/infrastructure/spadina-college-wire-joins-20261213/gallery.html) cover both approaches, portal and collector. The handoff measured 70 extra triangles, no extra draw calls and zero collector failures in 2,888 samples of the operating lines. Those vehicles travel straight through the junction. The turn connections are geometry checks. [The live City cameras](../../handoff/release-audit/wire-joins-dec13.json) cover the north and south approaches, crossing, opposite directions on College and portal. Verified all ten endpoints directly in the City mesh. Recheck the joins after any change to overhead.data.json station order.

## College · bicycle clearance and parking · 2026-12-13 13:42 Toronto

Integrated [the parking handoff](../../handoff/infrastructure/college-cycle-parking-20261213/findings.md) in traffic.ts after moving vehicles are assigned. Checked the patch and hashes and compared the before and after views with 2025 Toronto orthophotos. The 12 replacement positions are approximations, identified on the map for west, middle and east College. Preserve car indices, the player spawn and Classic spawns. Recheck against parked extents after any traffic allocation or bike lane change.

In the ordinary City build all 12 moves were present with 147 parked vehicles and four streetcars. The worker's two-way lane replay dropped from 375 parked-car contacts to zero across 13,074 samples. Two western boundary responses remain. The 750-second traffic run had no tram hits, wall or fixture failures or long stops. Both directions on each line reset offscreen. The type check, production build, City visuals, map selections and ground scan passed. [City poses and measured results](../../handoff/release-audit/college-clearance-dec13.json) sit alongside the approach views. Runtime backup is under handoff/release-audit/college-parking-dec13. The reversible patch is in the parking handoff.

## Progress map · improved streetscapes · 2026-12-13 15:10 Toronto

Open [all layers](http://127.0.0.1:4174/coverage.html), [track and wire corridors](http://127.0.0.1:4174/coverage.html?streets=rail), [bike lanes](http://127.0.0.1:4174/coverage.html?streets=cycle), [boarding surfaces](http://127.0.0.1:4174/coverage.html?streets=stop) or [existing roads and walks](http://127.0.0.1:4174/coverage.html?streets=roads). Focused layers hide unrelated labels and pins. Choose All layers to return to the full campus.

The 21 new sections link 31 existing site observations. Their in-game extents are provisional. The 26 road records retain their own checked or local status. Rail paths indicate corridors for concrete and overhead, with both portal tracks drawn separately. They do not locate individual wire supports. Cycle paths show painted edges and stop lines show the lengths of the boarding surfaces.

Maintain the extents and site names in game/src/fp/progressStreets.ts when survey limits change. Rail geometry comes from world.rails, cycling from collegeCycleways.data.ts and the same crossing test as the painter, and platforms from the two stopPaving.ts arrays. Preserve disconnected runs. The progress map is independent of the driving renderer. For a new release, verify the sidebar links, map selection and search on desktop and mobile. Review handoff/release-audit/streetscape-map-dec13 for the grouped checks and screenshots.
