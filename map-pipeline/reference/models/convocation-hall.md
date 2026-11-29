# Convocation Hall · east rotunda entrance

The model covers the two curved porticos and rounded stair bay facing King’s College Circle at **31 King’s College Circle**. Ten freestanding, smooth tapered shafts carry the paired cornices. The 2011 frontal photograph resolves five shafts on each side of the central bay. The close-up resolves the rolled Ionic capitals, folded central leaves, stone shaft finish and recessed soffit. The university identifies the rotunda stair as the main entrance. ERA, the restoration architect, describes the circular auditorium and shallow dome. The university’s masonry restoration account identifies the pale yellow brick. [Entrance survey](https://lsm.utoronto.ca/conhall/images/ch%20entrances.pdf) · [ERA project description](https://www.eraarch.ca/projects/convocation-hall/) · [U of T masonry account](https://www.utoronto.ca/news/more-spring-cleaning-simcoe-hall-and-convocation-hall-undergo-delicate-restoration-work)

### Photographs and licence

Both photographs are by **Carrie Groskopf**, dated 10 March 2011. Each Commons file page names the photographer and offers multiple licences. The copies used here are under **CC BY-SA 4.0**. The local JPEGs are the Commons 960-pixel previews, renamed and otherwise unedited. The review sheet reproduces the frontal photo at preview size with labels and separate game renders. Its photo panel retains the same licence and attribution. All model surfaces use procedural kit materials. [Licence terms](https://creativecommons.org/licenses/by-sa/4.0/)

| Local file under `reference/photos/convocation-hall/` | Evidence |
| --- | --- |
| `east-entrance-groskopf.jpg` | Front elevation, including both porticos, stepped central bay, two stacked windows, pedimented door heads, stairs and upper drum. The photographer identifies this as the east entrance. [Convocation Hall, University of Toronto](https://commons.wikimedia.org/wiki/File:Convocation_Hall,_University_of_Toronto.jpg) |
| `columns-groskopf.jpg` | Upward view beneath the portico for shaft, capital and moulding profiles. The exact bay is unidentified. [Convocation Hall (University of Toronto)](https://commons.wikimedia.org/wiki/File:Convocation_Hall_(University_of_Toronto).jpg) |

### Registration and depth

The shipped OSM record is way **330718925**, named `Convocation Hall`. Six City massing parts carry the same name in both the staging and canonical bakes. The circular plan was registered around game **(828.05, 1235.70)**. Its eastern stair projection reaches **(857.01, 1235.65)**, approximately **43.660839° N, 79.395103° W**. Its outward axis is game +X, about **074° true** after the map rotation. The western rectangular attachment and the separate northern projection provide independent orientation checks. The existing game credits apply to the OpenStreetMap and City of Toronto inputs.

The baked eastern arcs run about 25–26 m from the plan centre. Their solid massing fills the historical portico recess. The overlay therefore puts the visible backing at radius 26.53 m and the shaft axes at 28.55 m, giving roughly 1.3 m clearance behind a shaft. The capital, stair risers, landing, door pediments, window surrounds and cornice returns have separate profiles. Cornice top is 14.76 m, compared with a 14.87 m northeast-part lidar maximum. Stair-bay crown is 17.04 m, below the eastern part’s 17.42 m maximum. Bay widths, riser heights, leaf carvings, glazing divisions and hues are visual estimates.

### Render review

`east-review.jpg` compares the licensed frontage with the current model harness at **960 × 540**. View 0 is the normal walking approach inside the foreground trees. View 1 approximates the photo from farther east. The sheet uses a **42 m near clip for the matched before/after pair only** to remove an intervening obstruction. The walking panel uses the normal scene and 0.2 m near clip.

The first render exposed a break where each cornice meets the stair bay and a low central pavilion. The revised returns join the bay, and the pavilion cap moved from model height 19.88 to 21.88 m. In the final matched view its top edge falls around image row 44, versus row 41 in the photo. The pavement and bay base agree within about 5 px. The curved stair-bay crown still reads roughly 30 px low, and the shallow model recess admits more light than the photograph shows.

The retained dome is centred roughly 10 m northeast of the registered plan centre and is visibly too full on that side. The upper drum facing clears the existing dome rim where it would otherwise obscure the arched lights. Its asymmetric setback is a rendering accommodation. Rear geometry, side entrances, dome reconstruction, interior passage and stair collision remain outside this façade pass.

`node game/tools/check-building.mjs "Convocation Hall"` reported **23,901 triangles, 10 material groups and zero overlap groups**. The staged project passed `tsc --noEmit`. In the full harness, the box `[833,-0.2,1206,860,22.2,1266]` returned one pre-existing scene group (12 intersections, 75.41 m², near `[855.0,3.6,1239.7]`). Removing the new model produced the identical pair, count, area and location.

### Northeast end bay, north return and lower wing

| View | Reference | Eye, aim and horizontal field of view |
| --- | --- | --- |
| 2 | `northeast-pavia.jpg`, Afpavia, March 2011, 960 × 638 from 4288 × 2848. Full frame resized, CC0 1.0. [Photo](https://commons.wikimedia.org/wiki/File:Convocation_Hall,_University_of_Toronto_Northeastern_entrance.jpg) · [Licence](https://creativecommons.org/publicdomain/zero/1.0/) | (869.90, 1.71, 1180.42), (846.07, 9.94, 1211.48), 69.97° |
| 3 | `north-bahga.jpg`, Sarbjit Bahga, June 2018, 960 × 686 from 4254 × 3039. Full frame resized, CC BY-SA 4.0. [Photo](https://commons.wikimedia.org/wiki/File:Convocation_Hall._View_from_north.jpg) · [Licence](https://creativecommons.org/licenses/by-sa/4.0/) | (899.88, 1.71, 1194.40), (864.91, 4.66, 1213.59), 53.23° |
| 4 | `north-lawn-sm108.jpg`, Sm 108, June 2006, 960 × 720 from 1632 × 1224. Full frame resized, public-domain dedication. [Photo](https://commons.wikimedia.org/wiki/File:Convocation_Hall_in_UofT.jpg) | (878.25, 1.70, 1123.00), (858.59, 7.07, 1168.66), 35.65° |

Views 2 and 3 use the photographed column foot and capital centres with the retained shaft radius and heights. View 4 uses the two stair projections and the north sash stack as controls, with the eye constrained to walking height. The Commons coordinate for view 4 converts to (830.60, 1240.93), inside the hall, so it cannot serve as the camera station. Repeated columns alone leave room for rotation error. The stair outlines and lower wall give independent checks.

The northeast portico continues to −84° about (828.05, 1235.70). It uses the existing column and cornice profiles for the visible sixth shaft at −80.88° and its span, with plain square-headed timber doors at −81.65° and −19.05°. The existing five shafts and east coverage remain in place. Part 834 controls the separate convex stair bay, with a centre at (828.37, 1210.97), crown Y 14.20 m, and two photographed sash openings. The facing clears the City facets by increasing its sweep radii by 0.30 m. Parts 836 and 843 control the north wing strip. The lower sash axes at X 819.00, 814.90 and 810.50 m come from the north lawn photo and are corroborated by the university entrance close-up. That image also distinguishes the plain dark door at the Simcoe junction. [University entrance photo](https://lsm.utoronto.ca/conhall/images/accessible_entrance.jpg)

| Final comparison, approximate pixel picks | Source | Render |
| --- | --- | --- |
| View 2, sixth shaft capital and foot | (680, 292), (688, 482) | (679, 295), (688, 481) |
| View 2, heads of the two end doors | (252, 435), (673, 435) | (253, 426), (670, 424) |
| View 3, sixth shaft capital | (786, 252) | (782, 254) |
| View 4, north stair upper and lower sash centres | (677, 402), (677, 469) | (676, 400), (677, 461) |
| View 4, three north wing lower sash centres | (760, 485), (807, 486), (855, 486) | (757, 482), (806, 482), (856, 483) |

The comparison uses ordinary scene views at the registered dimensions and the default near clip. See `game/.renders/convocation-north-final-v2.png` through `v4.png`. The matched Pavia view puts the rounded stair sash stack about 125 px left of the source, even while the new column and both end doors align. View 4 supports the local north-facing sash interval. That oblique discrepancy, the bright exposed City upper backing, the dome and the junction silhouettes remain outside checked coverage. Resolving the discrepancy needs a surveyed tie between the portico’s end pilaster and the north stair projection.

The [local checked records](../photos/convocation-hall/checked-coverage.json) give five plan intervals with elevations and evidence limits. The final building check found 28,747 triangles, ten material groups and zero overlap groups. TypeScript passed. The final scene scan reported zero overlap groups in (807, −0.2, 1204)–(839, 15, 1214).

The north junction door needs a square-on photo showing its threshold against the hall–Simcoe boundary, near X 807–809 and Z 1212. Inverting its lawn-photo centre puts it west of the City break at X 807.29 m. The current accessible route is separately described on Galbraith Road. The 2021 lane frame shows the south colonnade above foliage but gives no threshold or ramp control. A clear walking-height view from Galbraith Road of parts 840/843 near X 822–835, Z 1260–1265 is needed to locate the south stair return and ramp aperture. The west service faces and roof remain at City detail. [University entrance survey](https://lsm.utoronto.ca/conhall/images/ch%20entrances.pdf) · [Current campus venue access](https://campusevents.utoronto.ca/event-spaces/convocation-hall/?tab=1)
