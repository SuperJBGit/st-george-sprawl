"""Rebake, verify every fixture anchor, and compare all out-of-scope data."""
import hashlib
import json
import math
import subprocess
import sys
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory

from shapely.geometry import LineString, Point

from college_fixtures import SHELTER_ROOF_LONLAT, corridor
from extract_tree_points import game_projection

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw"
PUBLIC = HERE.parent / "game" / "public"
# Canonical SHA before this patch, excluding only lamps and signals.
BASELINE = "47b45aa1c1e2d174f7634399d60f41c3d3df9c48f77575e0df57d1d2d6f50c7c"


def load(path):
    return json.loads(path.read_text(encoding="utf8"))


def verify():
    world = load(PUBLIC/"world.json")
    project = game_projection(world)
    _, area = corridor(world)
    def xy(lon, lat):
        return [round(v, 2) for v in project(lat, lon)]

    with TemporaryDirectory() as tmp:
        out, audit = Path(tmp)/"street.json", Path(tmp)/"fixtures.jsonl"
        subprocess.run([sys.executable, str(HERE/"bake_street.py"), str(RAW/"osm_street.json"),
                        str(PUBLIC/"world.json"), str(PUBLIC/"massing.json"), str(out),
                        "--fixture-audit", str(audit)], check=True)
        assert out.read_bytes() == (PUBLIC/"street.json").read_bytes(), "Rebake differs from published JSON"
        data = load(out)
        rows = [json.loads(s) for s in audit.read_text(encoding="utf8").splitlines()]
    source = load(RAW/"toronto-fixture-points.json")
    poles = {k: (kind, xy(lon, lat)) for k, kind, lon, lat, _ in source["poles"]}
    sites = {r[0] for r in source["sites"]}
    osm = {e["id"]: e for e in load(RAW/"osm_street.json")["elements"] if e["type"]=="node"}
    college = load(RAW/"college-fixture-points.json")
    heads, lights = [], []
    used = set()
    for r in rows:
        kind = r["result"]
        if kind not in ("lamp", "signal"):
            continue
        row = r["row"]
        assert tuple(row[:2]) not in used
        used.add(tuple(row[:2]))
        if r["source"] == "city":
            code, pos = poles[r["id"]]
            assert code in (6004, 6005, 6006, 6008) and row[:2] == pos
        else:
            e = osm[r["id"]]
            assert kind == "lamp" and e["tags"]["highway"] == "street_lamp"
            assert row[:2] == xy(e["lon"], e["lat"])
        if kind == "signal":
            assert r["source"] == "city" and code in (6005, 6008) and r["site"] in sites
            assert row[5:] == ([True] if code == 6005 else [])
            assert 1.2 <= row[3] <= 6.5 and abs(math.cos(row[2]-row[4])) < .0002
            heads.append(row)
        else:
            assert row[3:] in ([], ["pedestrian"], ["road"])
            assert r["source"] != "city" or code != 6008
            lights.append(row)
    assert heads == data["signals"] and lights == data["lamps"]
    rest = {k: v for k,v in data.items() if k not in ("lamps", "signals")}
    for category, resource in (("racks", "rings"), ("shelters", "shelters")):
        by_id = {r[0]: r for r in college[resource]}
        additions = [r for r in rows if r["source"] == "college" and r["result"] == category]
        for r in additions:
            asset = by_id[r["id"]]
            lonlat = SHELTER_ROOF_LONLAT if r["id"] == "SH-03465" else asset[1:3]
            assert asset[3] == "Existing" and r["row"][:2] == xy(*lonlat)
            assert area.covers(Point(r["row"][:2]))
        if additions:
            assert rest[category][-len(additions):] == [r["row"] for r in additions]
            rest[category] = rest[category][:-len(additions)]
    signature = json.dumps(rest, sort_keys=True, separators=(",", ":")).encode()
    assert hashlib.sha256(signature).hexdigest() == BASELINE, "Unrelated street data changed"
    keys = ("lamps","signals","shelters","stops","racks","crossings")
    print("College block:", {k: sum(area.covers(Point(v[:2])) for v in data[k]) for k in keys})
    rails = [LineString(list(zip(p[::2],p[1::2]))) for p in world["rails"]]
    print("Mapped tram ways touching College audit area:", sum(area.intersects(r) for r in rails))
    print("Lamp kinds:", dict(Counter(r[3] if len(r)==4 else "unknown" for r in lights)))
    print("Physical signals:", len(heads), "combined:", sum(len(s)==6 for s in heads))
    print("PASS: exact rebake, individual source positions, College-only additions and baseline digest")


if __name__ == "__main__":
    verify()
