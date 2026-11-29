# Better Living Homes · Sherwood Tower · independent review · 26 November 2026

**Verdict — the revised lobby door assembly is usable.** All three builder proposals resolve on their named model walls. Narrow them to the photographed levels and intervals below. Return the stock window strips flanking the east facade and the unresolved balcony backing walls. Keep the west rear and most of the north drive as gaps.

Checkpoint `better-living-homes-20261126T195827920650Z.zip` in `handoff/worker-checkpoints/`. The baked building is **Better Living Homes**, Sherwood Tower at 206 St. George, World 257, City parts 4773–4775. This legacy packet has a Markdown inventory and three proposed uncertain facades. Coordinates are game metres (x,z).

## Full-size views and evidence

Archive root `map-pipeline/reference/photos/better-living-homes/`. The four ordinary frames below are in `builder-review/` with prefix `better-living-homes-` and extension `.png`. Exact cameras are in `builder-review/frames.json`. Credits are in `whole-exterior-research.md`. The named photos are at the archive root.

| Matched frame | Source | Comparison |
|---|---|---|
| v0 | `1427213908_315.JPG`, Better Living Homes owner gallery, 768 × 512 | The photo shows a central pair of full-height glazed doors with paired pulls, fixed sidelights, high transom and 206 on the right. The submitted six equal two-pane windows put the horizontal division at pull height. The amended v0 restores the door arrangement. The canopy and strips are visible. The game lobby is farther right in frame, its left dark louvres read as solid, and reflected light in the real glass reveals the vestibule more clearly. |
| v1 | `1427213914_314.JPG`, same owner, 512 × 768 | Two solid buff piers frame a central curtain wall with repeated narrow horizontal window bands. The game places strips of generic windows *outside both buff piers* before the balcony ends. They are conspicuous near the roof. The City penthouse projects above the roofline here. The owner shot affords no comparable clear view of the penthouse. |
| v2 | `1427214203_309.JPG`, same owner, 512 × 768 | The garden corner has a deep masonry retaining wall, heavier end posts, short pickets with pointed tops, lawn and property sign. The model has widely spaced thin posts and a nearly empty paved foreground. The garden photograph faces along the edge. Use it for the planter corner only. |
| v3 | `sherwood-towers-206-st-george-st-normal-6511bc888e0aa9.08341425.jpg`, Property.ca listing, 640 × 480 | Confirms the east end, south projecting slabs, rails, ground piers and separate low brick neighbour across the driveway. The model exposes stock frame bands behind the rails. A foreground street lamp crosses the east curtain wall. Rail spacing, ground bays and the lower far-west end cannot be established from this frame. |

The owners and listing provide no individual photographer or exposure date. Ken Bell's `AModel1.jpg` shows an architectural model. It provides historical massing context only. The four saved `builder-review/better-living-homes-from-{ne,se,sw,nw}.png` corners show where the south slabs end, the short upper north returns, the stock west wall and rooftop setbacks.

## Wall decisions and map follow-up

| Wall | Independent decision |
|---|---|
| East curtain wall and buff piers, x672.81, z31.60–49.53 | **Checked for the central upper field only**, approximately z35.2–45.9 at Y10–33.7, v1 corroborated by v3. Both real brick piers appear unpierced. Return the outer window strips, the corner backing under the slab noses and the abrupt lower junction. Recheck the facade across St. George with the tree clear of the lower storeys. |
| East lobby and approach | **Provisional**. The submitted (672.81,34.5)–(672.81,43.5), v0, resolves. Proposed amended door marker (672.81,35.05)–(672.81,37.82), v0. Its Y0.12–2.78 assembly has full-height leaves, a narrow frame and separate high transom. v0 supports an east-facing canopy and supports. Confirm the recess, address contrast, left louvres and canopy support spacing with an oblique from across St. George. Site work on the boulder, rail, planting and property sign remains separate. |
| South balcony stack | **Provisional**, v3. The submitted (645,51.05)–(672.40,51.10) resolves. Restrict the proposed marker to (650,51.06)–(670.90,51.10) for slab/guard bands above Y3.5. The additional low view sees exposed stock window heads above the lower overlay. Register and photograph the backing walls, openings and piers from the public south driveway mouth, looking northwest. No checked lower elevation west of x650. |
| North balcony ends | **Provisional**, v1. The submitted (669,29.75)–(672.54,29.80) resolves, but the street photo shows only upper noses above the trees. Proposed (671.35,29.78)–(672.53,29.80), upper levels only. The north wall behind x669, including the offset toward (638.39,31.74), is a gap. From (688,20) look southwest along the drive to establish slab depth, extent and lower openings. |
| West rear, roof plant and service recesses | **Gap** on x638.38–638.39, z31.74–49.26, and the adjoining low returns. The walking-height frame shows repeated stock windows. The archived aerial corners establish the setbacks, not rear openings or a court. Request an owner view facing east from behind x638. No public route to that rear station is evidenced. |

Additional original-model 960 × 720, 68° street-height checks are in staging `game/.renders/`. `independent-sherwood-195827-west-rear.png` looks from (632,1.7,40) to (638.4,3.3,40), showing the stock rear bands. `independent-sherwood-195827-north-drive.png` looks from (649.5,1.7,25.1) to (653.2,4.2,29.8), showing stock windows behind the short modeled end. `independent-sherwood-195827-south-soffit.png` looks from (665.8,1.7,54.8) to (660.6,3.3,50.7), showing continuous slab undersides, buff piers and the strip of stock heads visible above the lower glazing.

## Amendment and tests

The 14:59 Toronto board showed Curie on Donnelly Centre and Volta on this review. The isolated revision starts from the preserved archive and changes the lobby glazing, pull positions and location of the 206 numerals. The paired frames use v0 at (693,1.65,38.3) → (674,1.68,38.5), 40°, 768 × 512. The revised frame shows the pulls meeting at the centre and clear glazing between threshold and door head. A second frontal or shallow oblique should include the two end jambs and canopy soffit to resolve the inset, width and visibility of the numerals.

Saved in `handoff/worker-checkpoints/reviewer-amendments/better-living-homes-20261126T195827920650Z/` are `better-living-homes.model.ts`, this note, `better-living-homes-v0-before.png`, `better-living-homes-v0-after.png`, `render-checks.json` and `provisional-coverage.json`.

| Artifact | SHA-256 |
|---|---|
| Original ZIP | `528a2fc987141faf5a1d6cdce8691b7aa1dfbbee9db64f63cf48950383387b9b` |
| Base model | `e510c9ec935660957ee72d389683f6cae3f78e8ec82d5c7e0f169041b66553e2` |
| Revised model | `ab37dfd2f2d4004abf1d7919085a42ed5d1150cb3a6e2ae16eb0e825a19f6e18` |

The archived builder check counted 15,899 triangles, 16 material groups and zero isolated overlaps, with zero City hits in (638,0,28)–(684,42,54). The revised model passed TypeScript and the isolated geometry check with 15,857 triangles, 16 groups and zero overlaps. Both independent v0 lobby-region scans from (672,0,33) to (677,4.1,40) returned zero hits. All three proposed narrowed markers resolve on their named walls and cameras. No additional pedestrian traversal claim.
