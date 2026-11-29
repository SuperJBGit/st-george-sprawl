# Trinity College exterior review

24 November 2026. The named 6 Hoskin Avenue footprint is world building 2391, worklist key `d4d0630663bba68ed82c`. Toronto City parts 753 through 756 register the outer wall, quadrangle and projecting Henderson gateway. Before this pass the game used its generic City shell and an existing Trinity material. The college dates the Hoskin range to 1925. The present chapel, the east and west ranges, and the north quadrangle closure belong to later phases. [College history](https://www.trinity.utoronto.ca/2025/09/10/six-hoskin-at-one-hundred-celebrating-a-century-of-home-community-and-belonging-at-trinity/) / [College courtyard guide](https://oldsite.trinity.utoronto.ca/discover/take-a-tour/visitors-guide/quadrangle/)

The model adds the Hoskin entrance, tower, short returns and adjacent photographed bays. Across the quadrangle it adds the reverse entrance and glazed oriel, Strachan Hall's courtyard windows and terrace, the canted oriel return, and Henderson's gate and adjoining residential bays. The baked City shell supports the overlay. Local image credits include authors, dates, licence links, full-frame preview sizes. Materials are procedural. [Model](../../../game/src/fp/buildings/trinity-college.model.ts) / [Photo credits](../photos/trinity-college/sources.md) / [Full-frame source, baseline and final gallery](../photos/trinity-college/comparison.html)

## Registration

Game coordinates use x eastward, z southward and y upward, in metres. The main measured frontage edge is (948.13, 777.04) to (958.37, 776.98). The photographed face projects beyond this at its shafts, door surround and stair. The game model puts the main copper lantern tip at y 30.05, against a local City maximum of 31.19. Flanking turret tips are at 21.68, the gable masonry apex at 19.00 and the ordinary Hoskin wing eave at 11.21. The City part maxima cover roof components as well as walls. The camera fits combine baked footprint coordinates with photo-estimated heights and ground-level eye priors.

| View | Matching full frame | Size | Camera x, y, z | Horizontal FOV | Fit points | 2D RMS |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | Sokolov, Hoskin axis | 960 x 640 | 952.716, 1.559, 828.406 | 64.032 deg | 8 | 3.69 px |
| 1 | Henderson, from southeast | 960 x 720 | 976.364, 1.600, 801.606 | 68.903 deg | 5 | 5.37 px |
| 2 | Daniel, from southwest | 960 x 723 | 927.572, 1.214, 800.297 | 71.986 deg | 5 | 9.43 px |
| 3 | R Prazeres, courtyard looking south | 960 x 720 | 948.949, 2.050, 716.241 | 57.095 deg | 7 | 5.46 px |
| 4 | Wachowich, Strachan Hall | 960 x 720 | 961.758, 1.788, 727.623 | 59.274 deg | 6 | 7.14 px |
| 5 | Wachowich, Henderson Tower | 960 x 720 | 938.291, 1.610, 721.723 | 62.511 deg | 6 | 4.26 px |
| 6 | Sokolov, main portal | 960 x 1566 | 953.095, 1.572, 815.801 | 26.400 deg | 5 | 3.66 px |

Street controls included the central and flanking tower tips, gate threshold, gable and wing eaves when visible. The courtyard fits used the gate threshold, roof or parapet corners and eave ends. The portrait fit used the copper finial, two flanking turret tips, door threshold and oriel sill. Two landmarks withheld from that pose fit show the size of local errors. The wooden door crown projected to (481.6, 1165.2) against (480, 1174), an error of 9.0 px. The head of the three-light window above the oriel projected to (481.5, 709.5) against (483, 731), an error of 21.6 px. Pixel origins are frame top left. Both errors include estimated feature heights.

## Render feedback and limits

- The first ordinary Hoskin frame showed the tower position and landing clearly. Comparing both obliques and the close portal photograph led to octagonal shaft recesses, revised pinnacle profiles, a taller central gable finial, paired door hardware, a western wicket, stair rails and the small eastern lights. The west shoulder has one tall upper window over its lower group. The east shoulder has two shorter upper tiers. The street render still has a shorter apparent stair flight, flatter carved stonework, and foreground plantings and road edges at different placements from the photographs. [First Hoskin frame](../photos/trinity-college/hoskin-first-v0.jpg) / [Final portrait](../photos/trinity-college/final-v6.jpg)
- The first courtyard render exposed City part 755 in front of the Henderson overlay. The new gateway follows its actual outer edge, (967.43, 721.46) to (967.39, 728.33), including barred arch, upper lights and crenellations. The arch reads dark at normal game exposure. The City infill still closes the passage to Philosopher's Walk. Parapet height and the depth behind the grille remain estimates. [First Henderson comparison](../photos/trinity-college/review-r1-v5.jpg) / [Final Henderson frame](../photos/trinity-college/final-v5.jpg)
- At Strachan the second photograph confirmed the louvred roof lantern, five tall central window stations and a narrower light above the entrance end. The review also exposed City infill behind the quadrangle's south oriel. Its face now clears the measured projection. Strachan's northern oriel still has an oversized upper stone termination. Tall game trees hide three complete window groups. The courtyard paths, sculpture, planting and furniture are outside the building review. [Strachan](../photos/trinity-college/final-v4.jpg) / [South gatehouse](../photos/trinity-college/final-v3.jpg)

## Proposed checked wall intervals

The 21 separate intervals total 14.31 m on Hoskin and 14.21 m around the courtyard. Each interval covers only the features and heights listed. Repeated floors at one position count once. Uncredited work includes the screened sections of the Hoskin pavilions, eastern secondary entrance, much of the residential wings, and the hidden sections of Strachan Hall. The outer north and east elevations, chapel and north Cosgrave range retain City massing. A straight public view from the quadrangle path toward the east gateway, showing the jamb, soffit and opposite opening in a single exposure, would resolve the most consequential remaining entrance-depth question. [Exact interval proposals](../photos/trinity-college/coverage.json)

| Registered facade | View | Start x, z | End x, z | Vertically limited credit |
| --- | --- | --- | --- | --- |
| Hoskin central gabled entrance | 6 | 951.55000, 777.01996 | 954.82000, 777.00080 | Y 1.03 to 5.24 m. Paired entrance doors, nested arch, upper landing and exposed jambs. Stair run and lower treads are short in the portrait and excluded from credit. |
| Hoskin gatehouse west return | 2 | 948.11611, 774.97000 | 948.11906, 775.41000 | Y 6.00–8.45 m. Short shadowed stone strip immediately behind the west octagonal shaft. Excludes both ends, base and openings. |
| Hoskin west gatehouse shoulder | 2 | 944.61000, 774.07989 | 946.27000, 774.07045 | Y 1.60–3.74 and 5.34–9.47 m. Ground window and single tall upper two-light group. Hedge masks the plinth. |
| Hoskin west hall and oriel | 2 | 936.15000, 772.79672 | 936.98000, 772.79090 | Y 6.20–9.35 m. Right-hand exposed upper mullions of the projecting hall bay. Branches and the fabric banner obscure the rest. |
| Hoskin west hall and oriel | 2 | 939.95000, 772.77006 | 941.31000, 772.76052 | Y 1.63–3.64 and 5.37–9.17 m. Rectangular bay between the oriel and gatehouse shoulder. Ground and plinth are screened by planting. |
| Hoskin east gatehouse shoulder | 1 | 960.04000, 774.60010 | 961.67000, 774.59055 | Y 9.54–11.38 m. Upper window and jambs. A game tree crosses the lower window and adjoining wall. |
| Hoskin east residential bays | 1 | 964.66000, 773.14305 | 965.98000, 773.13541 | Y 1.63–3.73 and 5.61–7.30 m. Flat lower bay west of the oriel. Foundation and upper lintel relief excluded. |
| Hoskin east residential bays | 1 | 968.64000, 773.12001 | 970.16000, 773.11121 | Y 1.59–3.72, 5.49–7.16 and 8.58–10.25 m. Central exposed lights and horizontal sills of the canted eastern oriel. |
| Quadrangle south entrance and oriel | 3 | 954.44000, 758.88200 | 951.89000, 758.94811 | Y 0.25–4.06 m at the doorway and Y 5.06–10.57 m on the projecting central glazed bay. No credit for shaded flanks or the rear of the tower. |
| Strachan courtyard porch | 4 | 926.92951, 739.78000 | 926.92544, 738.98000 | Y 0.85–2.85 m. Exposed door leaf, jambs and stair at the southern end of the hall. Upper porch and gable are covered by game foliage. |
| Strachan Hall courtyard windows | 4 | 926.79523, 724.51000 | 926.78609, 723.37000 | Y 4.68–7.90 m. The exposed hall window centred at z 723.94. Other central hall windows sit behind game foliage. |
| Strachan Hall courtyard windows | 4 | 926.76620, 720.89000 | 926.75642, 719.67000 | Y 7.20–7.90 m. Only the head and upper lights above the game tree at the north window. |
| Strachan Hall courtyard windows | 4 | 926.87895, 734.95000 | 926.85209, 731.60000 | Y 0.60–1.47 m. Visible balustrade between foreground tree trunks. Upper windows over this portion are outside the interval. |
| Strachan oriel south return | 4 | 928.52473, 718.42898 | 929.10379, 718.11230 | Y 6.75–8.15 m. Glazing and horizontal transom on the angled courtyard return. Lower portion is behind a game tree. |
| Strachan oriel front | 4 | 929.62000, 717.45000 | 929.62000, 716.35000 | Y 2.70–8.15 m. Central vertical door-height oriel lights and transoms. Roof termination and side slope remain uncertain. |
| Henderson Tower courtyard gateway | 5 | 967.41696, 723.70000 | 967.40933, 725.01000 | Y 0.45 to 3.55 m at the left arch and jamb and Y 8.6 to 10.37 m at the exposed upper window lights. The grille has low contrast. Gate depth and the passage are outside the review. |
| Henderson north residential bays | 5 | 968.64876, 709.05000 | 968.64459, 709.91000 | Y 1.18–2.62 m. Lower paired window exposed below the tree canopy. No upper-floor credit. |
| Henderson south residential bays | 5 | 968.08623, 735.29000 | 968.07825, 736.51000 | Y 1.18–2.62 m. Visible ground-floor grouped window. The upper rows are obscured by a foreground tree. |
| Hoskin central gabled entrance | 6 | 949.56000, 777.03162 | 950.41000, 777.02664 | Y 1.77 to 3.23 m. Exposed timber wicket west of the main portal. The game tree partly screens its head. |
| Hoskin central gabled entrance | 0 | 955.38000, 776.99752 | 956.52000, 776.99084 | Y 13.2 m to the east sloping coping, approximately 16 m. Gable stone and the outline of the coping. Fine carving excluded. |
| Hoskin central gabled entrance | 6 | 956.89000, 776.98867 | 957.18000, 776.98697 | Y 1.98 to 3.40 m. Right narrow light east of the main doors. Excludes its sill behind the stair post. |

## Validation

TypeScript passed. The standalone Trinity model check reported 16,831 triangles, 23 material groups and zero coplanar overlap groups. The staged scene scan at minimum area 0.02 square metres returned zero groups over x 916 to 997, y 0 to 33 and z 703 to 782. All seven source, baseline and final image dimensions agree. The unchanged environment, camera and crop were used for each pair. [Bounded scene result](../photos/trinity-college/scene-paired.json)
