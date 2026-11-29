# Jackman Humanities Building photo review

Five full-frame photographs were registered against City 4468–4474. The plan opens to the northwest. The continuous shops face south onto Bloor. The four-column portico faces east onto St. George. The local source handoff is Markdown. The wall audit below covers its street planes, upper and terminal returns, and both walls of the inner L.

## Final photographic comparisons

| View | Review size | Fit RMS per image coordinate | Verdict and limits |
| --- | --- | --- | --- |
| v0 | 960 × 720 | 15.5 px | LEvalyn, April 2022. Four shafts sit in front of the back glazing. The entablature, “170”, transom division and southern shoulder window read in the same order. The second fit lowered the far capitals relative to the source. The tree clips the north end of the inscription in the ordinary scene. Grade below the shrub is unverified. |
| v1 | 800 × 609 | 16.8 px | Boyd, June 2025. The north pair of bases, door surround, plaque side and deep soffit agree. The revised render replaces the pale blue infill with dark glazing and a two-leaf handle group. The model transom is darker and its highlights flatter than the photograph. Source shrub hides the two nearer bases. The simulated tree screens part of the right-hand shoulder. |
| v2 | 1000 × 797 | 13.3 px | Boyd, June 2025. Bloor shop openings, east dental surround, projecting end banks, recessed middle, high panels and the corner coping register. R2 closed the exposed vertical City seam. Canopies, doors and sign widths are estimated between the identifiable stone piers. Traffic furniture and planting cover the low east end. |
| v3 | 828 × 820 | 25.1 px | Krawczyk, elevated southeast. The five-six-five rhythm, two bright upper middle surrounds and setbacks register. R3 covered the exposed generic glass bands on the streetward high block and corrected the shoulder material. The housing at roof level is identifiable in silhouette. The cropped crown, fine rail, pinnacles and interior terrace surfaces have weaker control. |
| v4 | 989 × 820 | 14.2 px | Krawczyk, sidewalk southeast. Bloor's older shop divisions confirm the continuous commercial base. The green awning and newer dental colour follow Boyd. Three north-wing street windows can be picked out to the right of the entrance trees. Corner floor belt is a stronger control than any tenant door. |

The fit uses 8, 9, 10, 10 and 10 image controls respectively. The measured centre of the number 170 was withheld in the entrance fits. Its observed/predicted pixels are (562,388)/(556,390) in v0 and (262,191)/(287,188) in v1. Errors are 6 and 25 px. The southeast corner line below the highest regular row at Y 21.69 was withheld in the obliques. Observed/predicted pixels are (421,196)/(427,194) in v2, (464,388)/(466,400) in v3 and (470,228)/(477,234) in v4. Errors are about 6, 12 and 9 px. The elevated camera's larger aggregate residual bounds any interpretation of recessed depths.

## Source-packet wall audit

- **East street plane, built.** The three upper banks occupy z 366.24–378.71, 378.72–395.28 and 395.27–407.33. Credit applies only to the listed levels. The two close views establish the portal at z 384.02–389.59 and its two visible reveals. The eastern lower dental flank has four lights. The three lower lights in the north wing are provisional around z 369.55–375.10. Planting conceals the remaining north-wing lower wall. v0, v1, v2, v3 and v4.
- **East shoulder returns, partial.** The south-facing shoulder at z 378.71 runs x 680.76–682.52. v2 supports Y 7.77–25.45. The reverse shoulder at z 395.27 is visible obliquely behind the entrance in v0. Its City depth and transition from limestone to brick are represented. The complete copings and low termination there remain provisional.
- **South street plane, built.** Bloor's lower shopfronts sit at z 407.20–407.33. The finish above the mezzanine steps back between x 653.56 and 669.56. v2 and v4 show the western shop openings and eastern corner door. v3 shows the upper axes and supports the centre and flank heights. Vehicles and people cover stretches of the plinth. The estimated tenant partitions are individually revisable.
- **South shoulder returns, partial.** The west shoulder at x 653.55 is exposed in v4, 1.56 m deep above the commercial belt. At x 669.57 the opposite-facing shoulder is behind the projecting east bank. Its surviving outline supports a simple masonry return. Its surface has no independent opening credit.
- **Upper street setbacks and southeast corner, built with provisional details.** The two 15.7–15.9 m centre banks carry medical relief, stone divisions and paired upper lights in v2/v3. The near upper corner, short lateral returns, terminal coping thickness and front of the roof housing follow the City outline. Their depth and ornament profile are provisional. The ACO close-up establishes the motif and finish. The obliques determine the wall. No opening count was assigned to the mechanical block.
- **West terminal sliver, partial.** v3/v4 show the Bloor terminal pier and the westernmost roof edge against the neighbour. The model closes the exposed edge thickness. They do not establish a modern west-facing window bank. For that wall stand at (636,410) on the Bloor sidewalk and face northeast along the lane.
- **North end, gap.** At z 366.25 the wall extends from x 663.82 to 682.37. The St. George terminal pier is visible, but none of the matched views looks squarely at the north-facing openings. From the west St. George sidewalk near (690,361), face southwest and include grade and coping.
- **Inner L, gap.** The west-facing light-well wall near x 663.9 runs z 366.3–389.2. The north-facing inner wall runs toward x 641.57 near z 388.4–389.2. Neighbours and the subject's upper masses screen both. A southeast-facing frame from the public lane mouth would establish the visible portion. Keep the original City shell across this sector.

Fourteen height-qualified rows in coverage.json describe approximately 137.57 m of distinct wall planes, counting setbacks separately and consolidating overlapping height bands on a common frontage. The sum includes the explicitly provisional three-window placement. It is a proposal for coordinator review.

## Four corner inspections

- **from-ne** — East wings and recessed portico are visible. Right-hand terminal wall and backs of the upper tiers retain the generic City finish.
- **from-se** — The two street walls turn the corner continuously, with the shop fascia below the room rows. Pale trim ends at each setback. The road furniture and adjacent buildings belong to the ordinary scene.
- **from-sw** — The west neighbour screens most of the end. Only the Bloor pier and upper silhouette are visible past it. The overview adds no west-facing opening credit.
- **from-nw** — The L-shaped light well, rear City walls and mechanical mass remain visible above neighbouring roofs. Their unobserved fenestration is outside the proposal.

## Verification and reproducible comparisons

The official gallery contains five matched views and four 840 × 580 inspections. All nine PNG dimensions and hashes and the model SHA were checked against frames.json. baseline-v0.jpg through baseline-v4.jpg show the same ordinary City scene and final cameras with the authored overlay hidden. The City profile corrections remain active in these baseline images. first-pass-v1.jpg and first-pass-v3.jpg retain the earlier doorway fit and exposed roof backing.

TypeScript passed. The isolated model contains 12,892 triangles, 32 material groups and zero overlap groups. The ordinary-scene check at minArea 0.02 m² returned zero groups within (640.75,0.035,365.8)–(683.7,41.0,408.8). Six traversal rays passed on the actual pedestrian grid. Centre and offset approaches reach inside the column line, while the closed doors, two columns and southern flank stop the walker. Vehicle collision retains the baked boundary.