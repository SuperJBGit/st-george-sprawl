# Queen’s Park Crescent West over Wellesley Street West

Toronto structure **040** (layer 3, object 33) is the 1949 road bridge east of Hart House. The City lists it at 43.663069° N, 79.393209° W. U of T identifies this eastern campus entrance and directs garage traffic under the Crescent to 35 Hart House Circle. The modelled route ends at a closed portal after a 27 m downhill approach beside Gerstein. [Exterior ramp registration](../game/docs/maintaining-the-campus.md#underground-parking-audit--25-november-2026). King’s College Circle has no surface vehicle connection to it. [City bridge register](https://gis.toronto.ca/arcgis/rest/services/cot_geospatial24/FeatureServer/3) · [Campus framework](https://updc.utoronto.ca/wp-content/uploads/2016/03/StG-MP-IntroFramework_Apr2015.pdf) · [U of T access directions](https://transportation.utoronto.ca/park-and-power-up-beneath-the-circle/)

## Plan and height evidence

| Level | Registered plan in game metres (X, Z) | Model heights at the crossing |
| --- | --- | --- |
| Upper Crescent | OSM road 4000038 runs from (1075.96, 1019.28) to (1075.64, 1056.84), 37.6 m along the road. West sidewalk 34081801 spans 25.0 m. Both carry `bridge=yes` and `layer=1`. The 2025 City orthophoto gives approximately 14.5 m between deck edges. | Road Y = 4.740 m, west sidewalk Y = 4.870 m. |
| Lower Wellesley passage | From the garage approach (974.15, 1073.77), follow OSM ways 4212294 → 249072316 → 26733596 → 8101705 → 8101706 to the east junction (1104.60, 1044.14). The axes cross near (1075.80, 1039.46). | Road Y = 0.205 m, flanking walks Y = 0.330 m. |

Plan lengths come from the projected OSM centrelines. The deck width is an aerial estimate. The west-facing portal’s shallow arch, concrete jambs, horizontal rails and hazard marker are visible in the photograph taken from the Hart House side. Rail spacing, arch curvature and the opposite face are approximations. [Local OSM extract, © OpenStreetMap contributors](raw/osm_wide.json) · [City of Toronto 2025 orthophoto](https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2025_color_8cm/MapServer) · [U of T Public Space Public Life Study, p. 22](https://updc.utoronto.ca/wp-content/uploads/2026/06/UofT-St-George-Campus-Plan-Appendix-Public-Life-Study-Final-2025.pdf#page=22)

All Y values are estimates relative to game ground. The City’s `VERT_CLEAR` is empty. OSM way 8101705 records a **3.6 m vehicle height limit**. The model gives **4.015 m** from lower pavement to soffit at the centreline. Each upper approach rises 4.65 m over 62 m to meet the flat world. The real longitudinal grades, embankment slopes and soffit elevations remain unverified.

## Maintenance and verification

Keep the prior surface height when sampling wheels or feet at the crossing. The lower level uses the abutments and a camera ceiling at the soffit. The upper level uses the parapets. Update the surface function and the visible mesh together. [Grade and level selection](../game/src/fp/wellesleyGrade.ts) · [Structure, barriers and camera ceiling](../game/src/fp/wellesleyOverpass.ts)

Run `node game/tools/check-wellesley-overpass.mjs` from the project root. With the baked road and vehicle physics, it drove **142.9 m each way below** and **165.6 m southbound above**, returning the road heights in the table. Upper sidewalk sampling, level-specific barrier raycasts and the lower camera ceiling also passed. The canonical game passed a live through-drive in both directions from the public start `/fp.html?mode=city&place=hart-house-passage`. The test’s `west` array gives all 13 lower-route coordinates in driving order. [Regression and centrelines](../game/tools/check-wellesley-overpass.mjs)

Saved game views show the lower road from the garage side and the upper crescent from an oblique camera. [West approach](../game/.renders/review_bridge_west_after.png) · [Upper and lower levels](../game/.renders/review_bridge_oblique_after.png)
