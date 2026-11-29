# Runtime recovery, 26 November 2026

The 13:18 Toronto release audit identified ten missing runtime files. All ten were installed in the saved checkout. Ramsay Wright, Max Gluskin House, Graduate House, Howard Ferguson Dining Hall and Rosebrugh supplied five model files. Graduate House supplied its roof profile and courtyard geometry/height/collision helper. Kruger and Rosebrugh supplied roof profiles. Sandford Fleming supplied the shoulder stair geometry and walking-height helper. The city loader and materials now consume those dependencies.

| Model | Parent | Published source |
|---|---|---|
| Ramsay Wright Building | ramsay-wright-building-20261126T175229992679Z.zip | 7862f04feb83 → 0b9d62877e2f |
| Max Gluskin House | max-gluskin-house-20261126T174827794364Z.zip | 2e53e373862f → 1e71a3fc8dd8 |
| Graduate House | graduate-house-20261126T181509762252Z.zip | d8d41a1fb2a8 → 319f91bfeb37 |
| Howard Ferguson Dining Hall | howard-ferguson-dining-hall-20261125T173754873039Z.zip | archived model |
| Rosebrugh Building | rosebrugh-building-20261125T175121075709Z.zip | archived model |
| Myhal Centre for Engineering Innovation and Entrepreneurship | myhal-centre-20261125T172733462537Z.zip | archived model |

The coordinator verified both independent amendments against their parent ZIP, camera and before/after image hashes. The Graduate House adjustment closes three below-grade faces around the existing stepped floor perimeter. Three probes intersected the expected planes. The reverse camera at (424, −0.64, 785) facing (425, 3, 817) now shows a continuous base. The closure provides no evidence about exterior doors or windows. [Courtyard reverse after correction](../../map-pipeline/reference/photos/graduate-house/coordinator-south-closure.jpg)

Both Morrison and Ferguson were present for the signed doorway review. Ferguson supplies the doorway mesh and its single bounded coverage record; Morrison supplies the backing wall. The integrated scene returned zero overlap groups around the door. The scoped checks at Rosebrugh’s College porch, the Myhal passage, Graduate House’s south closure and the Medical Sciences entrance also returned zero.

The ordinary game loaded all nine release models. Model-only checks also included Wallberg and Kruger. The coverage map confirmed the released walls and uncertainty markers. Medical Sciences retains provisional entrance depth and terrace relief. Mechanical Engineering’s lane and service recess remain height- and view-limited. Sandford Fleming’s south shoulder door is checked; its pavilion depths remain provisional. The live north shoulder marker retains its earlier approved note. Staging references and older archive bytes may therefore differ from current publication.

The remaining builder corrections to Ramsay Wright, Max Gluskin and Graduate House are separate dated revision packets in the production queue. The released models are usable while those details are refined.
