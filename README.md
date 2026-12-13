# U of T 3D Campus Model

Walk, bike or drive around the University of Toronto’s St. George campus and nearby streets. The game uses TypeScript, Three.js and baked map data. The standard city runs without an API key.

[Play the published version](https://superjbgit.github.io/uoft-3d-campus/) · [Published progress map](https://superjbgit.github.io/uoft-3d-campus/coverage.html) · [Credits](https://superjbgit.github.io/uoft-3d-campus/credits.html)

The [public website](https://github.com/SuperJBGit/uoft-3d-campus) has its own release history. Run this repository locally to see changes that have yet to reach the site.

## Run locally

Use Node.js 26 and npm. From the repository root, run

```sh
npm --prefix game ci
npm --prefix game run dev
```

Open the URL Vite prints. Use `/fp.html?mode=city` to enter the 3D game, `/coverage.html` for the interactive progress map and `/model.html` to inspect individual buildings. The original 2D version is at `/classic.html`.

Click to look around. Use **WASD** to move, **Shift** to sprint, **E** to use a car or bike, **Space** to brake, **C** for the camera and **R** to respawn. **M** toggles sound and **H** toggles help.

## Check a change

```sh
npm --prefix game run build
node --test game/tools/facade-inventory.test.mjs game/tools/launch-progress.test.mjs game/tools/worker-next.test.mjs
node game/tools/check-building.mjs "Newman Centre"
node game/tools/check-coverage.mjs --building "Newman Centre"
node game/tools/check-coverage.mjs
node game/tools/check-college-road-map.mjs
```

The production build includes type checking. Run `npm --prefix game run preview` to test it. The per-building coverage check is read-only. Run the full check before releasing, since it also validates the road network and checks for pending map updates.

## Source and data

- [Building models](game/src/fp/buildings) define the geometry and inspection views. The [modelling guide](game/docs/modelling-playbook.md) explains how to check them against photographs.
- [Baked game data](game/public) lets you run the game without rebuilding the map. [Map preparation](map-pipeline) contains the Python scripts and core inputs. The large City of Toronto 2025 3D Massing shapefile is a separate download.
- The [progress map](game/src/fp/progressMap.ts) distinguishes reviewed façades from provisional work. Its [streetscape layers](game/src/fp/progressStreets.ts) show track beds and wires, bike lanes and stop paving. Some surfaces and buildings are approximations.
- Reference photos, render galleries, local worker databases, personal settings and raw aerial imagery stay outside this source release. Some maintenance scripts require those local inputs. The automated tests above use isolated fixtures.

## Attribution

This independent student project has no affiliation with or endorsement from the University of Toronto or the City of Toronto.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Contains information licensed under the [Open Government Licence – Toronto](https://open.toronto.ca/open-data-licence/). See the [data notices](https://github.com/SuperJBGit/uoft-3d-campus/blob/main/DATA-LICENCE.txt).
