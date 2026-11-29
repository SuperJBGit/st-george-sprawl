# Wycliffe College · Hoskin stair amendment · 26 November 2026

**Usable for coordinator integration of the Hoskin stair.** The revised model closes both stair flanks in stone and carries a slim black handrail above each cheek. The source photograph shows the sloped coping above the treads, with planting obscuring part of the right cheek. The render now shows that solid profile from the public approach. The width and colour of the masonry remain provisional.

Parent checkpoint `wycliffe-college-20261126T165438352248Z.zip`, world 2395, City feature 796. The 11:58 Toronto canonical board assigned the three builders to Newman Centre, Enrolment Services and Rotman School of Management. I extracted the parent source into an isolated directory. The staging model matched the base digest when checked. The amendment changes only the stair-flank geometry inside `hoskinPortal`.

| SHA-256 | Digest |
| --- | --- |
| Parent ZIP | `622413a907e3813893ea1bf74e6341eb0c48289bb3461945e2afbfa3f1ce53c7` |
| Base `game/src/fp/buildings/wycliffe-college.model.ts` | `b63cbc2941d300de16b9781a6611cc2d075b89fd3e86439ecbfe3f3d0f6e8927` |
| Amended `wycliffe-college.model.ts` | `5a3954085f7068ffbaf890a5c7eaedc73b9f5b0319c02b8e9e83f6b4e2e45bb8` |

## Comparison

Registered wall **Hoskin · raised terracotta portal**, v1, *College · entrance and projecting balcony*. The camera is (954.5, 1.7, 818.7), aimed at (965.2, 6.34, 839), horizontal FOV 53°, 1200 × 798. Both full-size frames use the ordinary City scene and identical camera. The before replay matches the archived v1 PNG byte for byte. Each renderer-served model matched its corresponding source hash. [College photograph, 30 August 2016](https://wycliffecollege.ca/sites/default/files/Wycliffe_Font_Entrance_edited_3.jpg) · [Before](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/wycliffe-college-20261126T165438352248Z/hoskin-v1-before.png>) · [After](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/wycliffe-college-20261126T165438352248Z/hoskin-v1-after.png>)

The model keeps the 3.04 m tread width. The two cheeks are each approximately 0.39 m wide and rise from 0.48 to 1.65 m above the model datum over a 2.51 m run. Three slim uprights support each rail. These dimensions and post placements are visual estimates. The photograph gives no reliable scale for the coping section. A side-on photograph including the bottom riser, coping, top landing and door jamb would constrain all four. A closer oblique under the arch would resolve the capitals and recessed door plane. The rendered door remains darker than the photographed timber.

## Checks and map proposal

I ran the project TypeScript checker and the model check on the amended isolated source. Both exited 0. The model yielded 18,074 triangles, 16 material groups and zero overlapping-face groups. The ordinary-scene overlap check returned zero groups in both frames across X933–1029, Z832–878, Y0–23 m. These are visual and mesh checks; stair traversal remains untested. Full camera, PNG digests and regional results are in the [render checks](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/wycliffe-college-20261126T165438352248Z/render-checks.json>).

Three proposed `uncertainFacades` records matched the checkpoint’s registered labels, camera references and map interval calculation. V1 marks the 3.82 m porch span at X961.59–965.41 for cheek dimensions and recess depth. V3 and v4 mark the final 2.13 m west and 2.84 m east of the chapel aisles respectively, where neighbouring windows rise above the photographed low link. A southern oblique showing the last buttress, both eaves and the footing would establish the junction. The earlier review’s northeast corner seam and Back Campus roof registration remain open. The coordinator can integrate the markers independently of any larger chapel revision. [Proposed coverage](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/wycliffe-college-20261126T165438352248Z/provisional-coverage.json>)

[Amended model](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/wycliffe-college-20261126T165438352248Z/wycliffe-college.model.ts>) · [Saved amendment directory](<C:/Users/USER/Downloads/UofT Model/handoff/worker-checkpoints/reviewer-amendments/wycliffe-college-20261126T165438352248Z>)
