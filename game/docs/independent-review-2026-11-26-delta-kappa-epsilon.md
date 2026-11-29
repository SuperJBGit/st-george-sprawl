# Delta Kappa Epsilon · independent visual review · 26 November 2026

**Verdict — return the Lowther entrance and north fire escape to the builder.** The separate basement-light amendment is usable for integration. It corrects the blank plinth under the western Lowther sash. Keep its mapped interval provisional until the reveal and sill can be measured. Keep the east rear open for evidence.

Checkpoint `delta-kappa-epsilon-20261126T191452948396Z.zip` in `handoff/worker-checkpoints/`. This legacy gallery supplies named walls and five matched cameras. Coordinates below are game metres (x,z). The registered building is **Delta Kappa Epsilon**. The adjoining apartment belongs to its own footprint.

## Exact views and evidence

Inside the ZIP, `map-pipeline/reference/photos/delta-kappa-epsilon/builder-review/` contains the five PNGs named below, the camera poses in `frames.json` and the builder's `findings.md`. Adjacent `whole-exterior-research.md` records the source research. Each comparison used the ordinary scene. The local reference images are `%TEMP%/tesla-dke/0.jpg` through `4.jpg`, indexed in view order.

| Matched frame | Attributed photograph | What it resolves |
|---|---|---|
| `delta-kappa-epsilon-v0.png` | [Storeys, leaf-off Lowther view, 2021](https://storeys.com/media-library/eaton.jpg?id=34034388&width=980) | The order of the gables, balcony, blind brick panel, tall eastern sash and green room. The fence screens the base. |
| `delta-kappa-epsilon-v1.png` | [Chapter photograph, 23 April 2019](https://www.deltakappaepsilon.ca/img/house/DekeHouseNew-X2.jpg) | West corner, hipped projection and roof eyebrow. A street pole crosses the rendered west wing. |
| `delta-kappa-epsilon-v2.png` | [Bob Krawczyk, Architectural Conservancy Ontario](https://www.acotoronto.ca/images/buildings/Large/Vbppsy9HRs.jpg) | The north inset, three arched lights, far gable and continuous diagonal escape structure. |
| `delta-kappa-epsilon-v3.png` | [Steven Lee, The Varsity, 2017](https://thevarsity.ca/wp-content/uploads/2017/09/NEWS_Greek_Life_Behaviour-STEVEN_LEETHE_VARSITY-Delta_Kappa_Epsilon_1080by720.jpg) | Summer ivy obscures brick relief. The two gables and central balcony remain legible. |
| `delta-kappa-epsilon-v4.png` | [Ellingson, The Local, 2025](https://thelocal.to/wp-content/uploads/2025/10/DKE_ResizedForWeb_02.jpg) | The opaque basement light west of the steps, stone trim, solid cheek profile, porch shadow and dark balcony ironwork. |

## Wall decisions and map follow-up

| Physical wall and interval | Decision | Evidence, remaining work and map action |
|---|---|---|
| Lowther veranda and southwest gable, (711.25,144.28) to (722.13,145.88). Porch front x716.44–723.43 at z146.62. | Returned for entrance work | v0/v1/v3/v4 support the gable, plaque and run of three basement grilles. In v4 straight coping bridges sawtooth blocks on the approach. The photo shows a solid sloped cheek transitioning to a low stone foot. Connect the cheek, resolve the detached lawn step, and check the landing at the door. Separate the projected sash from the dark doorway, deepen the porch recess and compare the capitals and balcony iron to v4. Keep the stair and veranda off the checked layer. Capture a Lowther frontal and a west oblique that include grade, landing and doorway. |
| Same Lowther wall, beneath west sash, (712.25,144.30) to (713.20,144.30) | Provisional amendment | Only this short v4 interval is proposed in `provisional-coverage.json`. The photograph supports an opaque backing, projecting stone head, jambs and sill. Width, reveal depth and backing finish need a straight eye-level detail. The interval resolves to about 0.090–0.176 on the named model wall. |
| South bow and green room, x722.13–729.75 near z145.88, continuing from (733.66,142.77) to (737.40,139.38) | Provisional | v0 and v3 support the bow, blind panel and corner sash. v0 supports the tall eastern window and green glazed room. The raised opaque panel visible from the south-east needs a view through or past the fence to resolve its framing and grade. Map the east extension separately from the bow once their physical labels are split. |
| St George hipped bay and eyebrow, (710.03,131.25) to (710.05,137.54), stepping via (711.23,137.54) to (711.25,144.28) | Provisional | v1 and v2 support the cap, eyebrow and corner windows. Shrubs screen the lower bay in the sources. Obtain a leaf-off view from the opposite St. George sidewalk and limit any lower-bay map interval to the exposed masonry. |
| North driveway gables and return, (710.03,131.25) past x718.34, inset (718.35,132.24) to (722.29,131.48), then toward (734.35,132.88) | Returned | v2 shows three closely spaced arched lights. Only two shapes separate clearly in the matched render. Check the third against the inset. The lower escape flight starts about 0.96 m above grade and the isolated treads lack the photographed diagonal stringers. Rebuild connected flights and supports, then render v2 and the underside. Split the physical escape wall near x723–731 at z131.48 from the broad diagonal registry label before proposing coverage. A public St. George view looking east-southeast would establish the far landing and lower openings. |
| East rear, (737.39,133.90) to (737.41,139.38), and short connecting returns near x734.35/733.65 | Gap | The independent east view shows a blank brick plane. The model replaces the shell with a solid authored prism here. Record the missing openings and returns as an evidence gap. Obtain a public Lowther view from around (751,161) facing northwest. The photos establish no separate courtyard. |

Three additional 960 × 720 ordinary-scene frames used the archived model and a 68° field of view. Staging paths and camera-to-target coordinates are as follows.

| Frame | Camera → target | Observation |
|---|---|---|
| `game/.renders/independent-deke-191452-east-wall.png` | (744,1.70,136.6) → (737.4,3.2,136.6) | Blank rear plane across the visible height. |
| `game/.renders/independent-deke-191452-north-escape.png` | (729,1.70,126.4) → (730.2,4,131.7) | Daylight between separate treads below the upper landing. |
| `game/.renders/independent-deke-191452-lowther-return.png` | (742,1.70,145.6) → (734.2,3.8,139.5) | Fence screens the lower green-room return. Door position and exposed framing remain unresolved. |

## Saved amendment and checks

The canonical board showed Tesla on Zeta Psi and no active Delta Kappa Epsilon builder before editing. The private revision starts from the exact ZIP model. The amendment folder is `handoff/worker-checkpoints/reviewer-amendments/delta-kappa-epsilon-20261126T191452948396Z/`. It contains `delta-kappa-epsilon.model.ts`, this note, `delta-kappa-epsilon-v4-before.png`, `delta-kappa-epsilon-v4-after.png`, `render-checks.json` and `provisional-coverage.json`.

| Artifact | SHA-256 |
|---|---|
| Original ZIP | `664c9ec0f401636372ccbf7b81aa23e7fceaf003d363450c2931b61f31508a88` |
| Original model | `a1bdf99ae8ca6f1956471913857597830d692d27d3ddaabeb9da2386a11afd43` |
| Revised model | `02219cb483065b7a3e02ec2c5c7e22c61bd86a74503c67832600bfdacea9be77` |

Both private frames use the archived v4 camera (707.6,1.62,154.2) → (716.09,4.41,143.68), 70°, 1700 × 1133. The before frame reproduces the blank plinth and the after frame shows the recessed opaque panel beneath the sash. The replay PNG and the archived PNG have different file hashes. The packet records both replay hashes. The bounded scene scan from (710,0,143) to (718,6,148) returned zero overlaps before and after.

Archived checks in `map-pipeline/reference/photos/delta-kappa-epsilon/scene-check.json` and `walks.json` report four clear City scan regions and walk advances of 1.06 m on Lowther, 1.17 m on St. George and 1.02 m on the driveway. These walks leave stair traversal unverified. Original model check recorded 6,707 triangles, 21 material groups and zero isolated overlap groups. The revised model passed `check-building` with 6,737 triangles, 22 material groups and zero isolated overlap groups. The revised checkpoint passed `tsc --noEmit`. The two Delta Kappa Epsilon diagnostics previously reported belonged to the older Delta Upsilon snapshot.
