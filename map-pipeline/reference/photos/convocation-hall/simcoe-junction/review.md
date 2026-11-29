# Convocation Hall · north infill doorway beside Simcoe

Simcoe's Circle front and cheeks were already reviewed. Boyle's R4 handoff records seven additional Simcoe side intervals, the final scene check and renderer release. The Convocation Hall model owns this new doorway in the game. The designation report calls the continuous historic façade the Simcoe Hall infill wing. The baked model seam at X 807.29 leaves the door, centred at X 810.11, on Convocation's side of that seam. [Simcoe R4 log](../../../models/simcoe-hall.md)

## Evidence and camera

- ERA Architects, 2025, City's designation report, page 99 upper. A 658 × 405 crop of the rendered page at 105 dpi supplies the photographed frame. It shows the paneled doorway, short sash above, the full bays to either side and the continuous wall at the baked seam. The photo stays linked to its publication. [City report, page 99](https://www.toronto.ca/legdocs/mmis/2026/pb/bgrd/backgroundfile-289429.pdf#page=99)
- Jeff Hitchcock, 4 September 2015, CC BY 2.0. The existing 4928 × 3264 frame was resized to 1200 × 795 for control picks, without cropping. The oblique independently projects the door threshold to X 810.27 on the same ring. [Existing photo](../../simcoe-hall/hitchcock-circle.jpg) · [Original and licence](https://commons.wikimedia.org/wiki/File:Simcoe_Hall_(University_of_Toronto).jpg)
- University entrance record. Its closer view confirms the dark double leaf, square limestone surround and short window above. The City's 2025 photo establishes the visible arrangement after the planting changes. [University photo](https://lsm.utoronto.ca/conhall/images/accessible_entrance.jpg)

World 893 and City Convocation parts 836 and 843 register the north attachment. Simcoe 835 and 842 register the adjoining wing. Six photographed sash centres on the three Simcoe-side bays fit the primary camera in plan and height. The walking-height eye is constrained at Y 1.65. The lower sash centres in those control bays reproject within 4 px.

| Sightline | Eye → aim | Horizontal FOV | Render |
| --- | --- | --- | --- |
| Matched view 5 | (808.31, 1.65, 1182.81) → (809.40, 5.16, 1206.52) | 61.57° | [658 × 405](matched-era.png) |
| Ordinary east oblique | (813.90, 1.66, 1196.25) → (810.04, 3.22, 1211.78) | 62° | [960 × 640](ordinary-walk.png) |

The model uses a 1.66 m double door at Y 0.12–2.86, stone architrave, projecting cap and short sash at Y 3.54–4.92. These are image estimates. The three full bays east of the door now have axes X 813.57, 817.06 and 820.53, with heights carried from the calibrated infill elevation. The wall treatment fits from (821.55, 1211.58) to (808.52, 1211.83) and joins the existing Simcoe skin at about (807.30, 1211.63). The former tall lower sash on the doorway axis is replaced by the separate door and short sash. The older coverage files keep their original rows.

The proposed review range is (811.44, 1211.773) to (808.78, 1211.822), at Y 0.12–5.07. The doorway and short sash are visible in both game views. Planting screens the photographed bottoms of the adjacent bays. The upper City backing and roof profile, doorway reveal depth, interior and access collision remain outside the proposed range.

The matched door threshold centre is approximately (319, 315) against (320, 314) in the photo crop. The short sash centre is near (319, 233) in both. The first walking view showed a full-height procedural strip at the building seam. The final view shows continuous brick and a thin material joint. The source and render still differ above the window heads where the existing upper City massing is exposed. The ordinary view uses the normal City scene and near clip. The building check found 28,961 triangles and zero overlap groups. TypeScript and the proposed interval check passed. The [final scene scan](scene-check.json) found zero overlap groups in (807.2, −0.10, 1210.7)–(822.5, 12.5, 1213.2).
