"""Rebake to a temporary directory and verify the shipped street layer."""
import hashlib
import json
import math
import subprocess
import sys
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory

from shapely.geometry import LineString, Point, Polygon, box
from shapely.strtree import STRtree

from extract_tree_points import game_projection
from bake_trees import paved_areas

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"
PUBLIC = HERE.parent / "game" / "public"
# All non-tree fields in the street layer validated by verify_fixture_bake.py.
FURNITURE_SHA = "671c87be5cac5bf2206391d910f2b3c66b175e752ff145adbd54d66417117335"


def load(path):
    return json.loads(path.read_text(encoding="utf8"))


def verify():
    world = load(PUBLIC / "world.json")
    massing = load(PUBLIC / "massing.json")
    project = game_projection(world)
    with TemporaryDirectory() as tmp:
        output, audit = Path(tmp)/"street.json", Path(tmp)/"audit.jsonl"
        subprocess.run([sys.executable, str(HERE/"bake_street.py"), str(RAW/"osm_street.json"),
                        str(PUBLIC/"world.json"), str(PUBLIC/"massing.json"), str(output),
                        "--tree-audit", str(audit)], check=True)
        assert output.read_bytes() == (PUBLIC/"street.json").read_bytes(), "Shipped file differs from rebake"
        data = load(output)
        rows = [json.loads(line) for line in audit.read_text(encoding="utf8").splitlines()]
    kept = [r for r in rows if r["result"] == "kept"]
    trees = data.pop("trees")
    signature = json.dumps(data, sort_keys=True, separators=(",", ":")).encode()
    assert hashlib.sha256(signature).hexdigest() == FURNITURE_SHA, "Non-tree data changed"
    assert len(kept) == len(trees) == len({(v[0], v[1]) for v in trees})

    osm = load(RAW/"osm_street.json")["elements"]
    source = {("osm", e["id"]): (e["lon"], e["lat"]) for e in osm
              if e["type"] == "node" and e.get("tags", {}).get("natural") == "tree"}
    source.update({("city", k): (lon, lat) for k, lon, lat, *_ in load(RAW/"toronto-tree-points.json")["points"]})
    for zone in load(RAW/"campus-tree-review.json").values():
        source.update({("ortho", k): (lon, lat) for k, lon, lat, _ in zone["ortho"]})
    for r, (x, z, scale, conifer, variant) in zip(kept, trees):
        lon, lat = source[r["source"], r["id"]]
        assert (x, z) == tuple(round(v, 2) for v in project(lat, lon)) == (r["x"], r["z"])
        assert (1 <= x <= world["w"]-1 and 1 <= z <= world["h"]-1 and math.isfinite(scale)
                and scale > 0 and conifer in (0, 1) and variant in range(4))
        assert r["source"] != "city" or r["zone"] or r["green_percent"] >= 35

    positions = [Point(v[:2]) for v in trees]
    index = STRtree(positions)
    pairs = index.query(positions, predicate="dwithin", distance=5).T
    for i, j in pairs:
        if i >= j:
            continue
        a, b = kept[i]["source"], kept[j]["source"]
        limit = 5 if a != b else (2 if a == "city" else .75)
        assert positions[i].distance(positions[j]) >= limit

    def rings(obj):
        outer, *holes = [list(zip(r[::2], r[1::2])) for r in obj["r"]]
        return Polygon(outer, holes).buffer(0)

    # Query the output index with each original feature, independently of the bake index.
    outlines, surfaces = paved_areas(world, project, RAW)
    for surface in surfaces:
        assert not len(index.query(surface, predicate="intersects")), "paved area"
    for key in ("roads", "paths"):
        for way in world[key]:
            if tuple(way["p"]) in outlines:
                continue
            line = LineString(list(zip(way["p"][::2], way["p"][1::2])))
            assert not len(index.query(line, predicate="dwithin", distance=way["w"]/2)), key
    for b in massing["parts"]:
        assert not len(index.query(rings(b), predicate="dwithin", distance=.8)), "massing"
    for b in world["buildings"] + [p for p in world["greens"] if p["k"] == "pitch"]:
        assert not len(index.query(rings(b), predicate="intersects")), "building or playing area"
    wide = load(RAW/"osm_wide.json")["elements"]
    field = next(e for e in wide if e["type"] == "way" and e["id"] == 890560465)
    back_turf = Polygon([project(p["lat"], p["lon"]) for p in field["geometry"]])
    front_open_lawn = box(835, 1092, 931, 1182)  # interior checked in the 2025 orthophoto
    for area in (back_turf, front_open_lawn):
        assert not len(index.query(area, predicate="intersects")), "campus turf"
    foreground = next(v for v in trees if v[:2] == [826.55, 1163.07])
    assert foreground[2] == .18 and [811.74, 1164.33] not in [v[:2] for v in trees]
    print("Verified individual source positions:", dict(Counter(r["source"] for r in kept)))
    print("Review areas:", dict(Counter(r["zone"] or "elsewhere" for r in kept)))
    print("No clearance or duplicate conflicts; non-tree signature and complete rebake match.")


if __name__ == "__main__":
    verify()
