# St. George Sprawl

An original open-world walking and driving game set on the University of Toronto St. George campus and the
blocks around it, built with three.js and TypeScript. Buildings are hand-modelled from reference photos and
compared side by side with a render loop; unphotographed sides keep a generic massing shell.

## Run it
```bash
cd game
npm install
npm run dev          # then open http://localhost:5173/fp.html
```
Controls: click to look, WASD move/drive, E get in/out of a car, Space handbrake, Shift sprint, C camera, M mute,
R respawn, H hide help. `npm run typecheck` must pass.

## What is where
- `game/` the game (Vite + three.js): `fp.html` 3D game, `model.html` model-check harness, `coverage.html` progress map.
- `game/src/fp/buildings/` one hand-built model per building; `game/public/` baked map data.
- `map-pipeline/` Python data pipeline and per-building notes, camera views and modelling logs in `reference/`.
- `AGENTS.md` and `game/docs/` the working process (modelling playbook, queues, reviews).

## Not in this repo
- The reference photos (Google Street View and Earth screenshots, web photos) and the side-by-side comparison
  sheets: third-party imagery, used as references only and never as textures. The notes and JSON that describe
  them (camera positions, dates, facades visible) are included.
- The City of Toronto 3D Massing shapefile (about 360 MB). The baked result is `game/public/massing.json`; to
  re-bake, download the 2025 massing data from the City of Toronto Open Data portal into `map-pipeline/raw/massing2025/`.
- Render outputs (`game/.renders/`), which the harness regenerates.

## Data and attribution
- Map data (c) OpenStreetMap contributors, ODbL.
- Contains information licensed under the Open Government Licence - Toronto (3D Massing).
