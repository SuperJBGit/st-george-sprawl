# Sidney Smith Hall model handoff · 24 November 2026

The entrance is at the base of the recessed link on St. George Street. The office wall is on the right when approaching from the east. Its fins face the lobby. Five pale classroom modules run south from the link. The Huron elevation uses the same construction in a separate, shorter wall frame. [Survey, footprint and source IDs](../details/sidney-smith-hall.md) · [Source photographs and licences](../photos/sidney-smith-hall/credits.md) · [Comparison sheet](../photos/sidney-smith-hall/comparison.jpg)

## Replay batch

Open model.html with the registered building name and the listed view number. All views use a 1.68 m eye. X, Y, Z are game metres. The first two were calibrated together using separated corners and roof edges on both buildings and the mapped stair limits. Nat and SimonP were independently fitted to the visible wings and the City penthouse corners. The image centres, focal lengths and developed photo framing introduce uncertainty. The 2001 photograph's embedded location converts to [682.2,969.5], roughly 5.6 m from the fitted position.

| View | Full reference | Camera | Look | Horizontal FOV |
|---|---|---|---|---:|
| 0 · Mutovkin, main steps | 1280 × 960 | 686.855, 1.680, 966.298 | 651.875, 3.627, 967.480 | 50.909° |
| 1 · Moffatt, southeast street corner | 1280 × 770 | 705.441, 1.680, 1045.929 | 685.514, 6.558, 1017.155 | 52.768° |
| 2 · Nat, classroom and office bays | 1280 × 720 | 714.982, 1.680, 1008.501 | 684.628, 5.800, 991.076 | 49.836° |
| 3 · SimonP, Huron terrace | 1280 × 960 | 570.267, 1.680, 1034.982 | 590.228, 7.219, 1006.231 | 56.956° |

## Ordinary render comparison and revisions

1. **Entrance.** In the first ordinary render, the top of the classroom wall is near image row 96 versus 100 in the photograph. The canopy is near row 250 in both. The platform begins near row 530 versus 520 in the photograph. The bottom rails were near columns 105 and 770 instead of 416 and 1,149. Reprojecting the photographed rail feet at the mapped stair foot gave Z 967.53 and 964.22. Reprojecting their upper posts gave Z 968.34 and 965.19. The revised rails splay slightly between the landings. Smoother risers, darker metal and planted dividers clarify the three flights. [First ordinary entrance render](../photos/sidney-smith-hall/first-v0.jpg)
2. **Door bank and soffit.** The first model’s paired doors sat too far right and merged with the sidelights. The reference door centres near columns 595 and 681 intersect the lobby plane around Z 968.40 and 966.40. The revision gives each pair a recessed jamb, transom, pull and kick rail. The two concrete tubs now frame the approach. The balcony slab and canopy have separate undersides. The white metal and high-contrast concrete noise were reduced. The ordinary image and the source put the balcony flush against the office wing, but the first render ended the roof about 28 pixels short of the photographed right edge.
3. **Southeast oblique.** The first City scene carried several storeys of generic windows above the two-storey classroom wing. A single 18.52 m City polygon covered the office, link and classroom volume. The office’s five ribbons and east return were identifiable; an open seam appeared at their shared corner. The revision closes the corner, adds shaded ground panels and louvres, and follows the three blind upper bays visible in Nat’s photo. The short end remains strongly foreshortened. Traffic signals and foreground trees in the game obscure different portions of the frontage. [First ordinary oblique](../photos/sidney-smith-hall/first-v1.jpg)
4. **Classroom repeat and Huron elevation.** The classroom rhythm resolves to five broad panels on each long face. Each local pitch follows that side’s measured length. The east range has a southern service-door bank. SimonP shows narrow paired intermediate lights, lower glazing, a southern louvre and a distinct west deck edge. The west wall uses the City ring because an OSM-only skin would be hidden inside the existing shell. In the fitted west software view the classroom roof corner and glazed band read separately, and the terrace guard aligns with the raised deck. The shaded western lobby, basement stair and opposite office end need closer references.
## Final ordinary scene, 24 November 2026

All four full-size frames came from the same revised batch with the City roof split active. The [comparison sheet](../photos/sidney-smith-hall/comparison.jpg) pairs each final frame with its registered photograph. The original entrance and southeast renders remain linked above.

| View | Final comparison and coverage decision |
|---|---|
| [0 · East steps](../photos/sidney-smith-hall/review-v0.jpg) | The sky opens directly above the low bridge. The foreground rail feet land at about columns 424 and 1151, within about 10 pixels of the reference feet. Both pairs of doors sit between the rails and under the sign. The right canopy end is still about 28 pixels short. The landing reads slightly higher in the image of the photograph. The finish and glazing look more uniform in the game. |
| [1 · Southeast corner](../photos/sidney-smith-hall/review-v1.jpg) | The dark set-back screen, the three blind upper office modules and their transition into glazed bays are visible together. The revised office corner is closed. Use this view as the principal replay for both upper intervals. A lamp pole obscures a narrow strip. The retained City shell introduces extra window rows beside the screen and behind the low classroom wing. |
| [2 · Nat’s east oblique](../photos/sidney-smith-hall/review-v2.jpg) | The classroom’s paired slots, lower glazed band and planted stair divisions are visible to the left. A near-camera tree trunk occupies roughly columns 590–805 through the middle of the frame. Nat’s corresponding view is clear there. Use view 1 to check the transition from blind office bays to ribbons; view 2 alone supplies no continuous review behind the trunk. Lower panes under foliage remain open. |
| [3 · Huron terrace](../photos/sidney-smith-hall/review-v3.jpg) | Five pale panels, paired intermediate lights, projecting soffit and the southern service louvre correspond to SimonP’s west elevation. The render’s terrace guard stops near column 870, while the photographed guard continues past the louvre to the right crop. The modeled terrace edge, basement stair and hedge-obscured lower level receive no coverage. A strip of City windows shows above the classroom roof. |

## Shared City roof profile

The saved game includes [sidney-smith-roofs.data.json](../photos/sidney-smith-hall/sidney-smith-roofs.data.json). The shared massing renderer applies the profile to the matching City footprint. This is a render-only split of part 1004. The selector checks its name, 18.52 m mean, 54 coordinate ordinates and [575.43,961.72] start. The four polygons reuse the original ring vertices. The north bar and stepped southern projection retain their 18.52 m City height. The connector and classroom roof use 8.04 m and 9.91 m beneath their respective estimated caps. All four triangle sets reproduce their polygon areas and the four areas sum to the source ring area at the bake’s precision. The other five City records are intact.

## Checks and coverage

* Final model-only checker reported **5,464 triangles, 22 material groups, zero overlap groups**. The game TypeScript check passed. Computed mesh bounds are [584.25, 0, 942.90] to [683.31, 32.53, 1021.21].
* The final [full-scene check](../photos/sidney-smith-hall/scene-check.json) returned **zero overlap groups** at the 0.02 m² threshold within [583, -0.05, 941, 685, 33, 1022]. This box contains the entire authored mesh.
* The [coverage handoff](../photos/sidney-smith-hall/coverage.json) contains eight reviewed intervals on seven registered wall segments. The east low classroom range has separate south and north intervals. The three additions cover the upper office bays, the mechanical screen and the Huron classroom elevation. The Huron guard return, lower stair and west entrance remain open.
* Source gaps include current doorway lettering, the relief sculpture, the return below the office slab, the lowest classroom panes behind trees and railings, the Huron entrance and lower stair, the north/service side and the stepped south rear. A present-day close photograph of each entrance would resolve the most important pedestrian-level uncertainties. A walkable terrace collision surface and a live drive-through were outside the model and reference files assigned here.

## South stairs and pedestrian height

End-on sightlines exposed the inside of the St. George stairs and upper landing at both ends. Both ends of the Huron terrace slab were also open. The repaired model closes those six sightlines, joins the tread edges directly to the risers, and carries the Huron soffit to the ends of the slab. The space below the established Huron slab remains open. These repairs use the existing stair and terrace outlines.

Free City mode samples the same eleven tread heights and two terrace outlines used to draw the model. Run `node game/tools/check-sidney-smith-stairs.mjs` from the project root to check six horizontal sightlines and three walks across the eastern flights. The original mesh missed all six end-on rays. After repair, all six hit front-facing geometry and all 622 sampled walking heights matched their tread or landing. The building-only check found zero overlapping surface groups.
