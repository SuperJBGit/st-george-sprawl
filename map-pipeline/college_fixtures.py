"""College Street audit from St. George/Beverley to King's College Road.

Extract: python college_fixtures.py WORLD SHELTERS.csv RINGS.csv RACKS.csv TTC.zip OUTPUT
"""
import csv
import hashlib
import io
import json
import math
import sys
import zipfile
from pathlib import Path

from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union

from extract_tree_points import game_projection

SHELTER_ROOF_LONLAT = (-79.396423874, 43.658509000)


def corridor(world):
    def street(name):
        lines = [LineString(list(zip(r["p"][::2], r["p"][1::2])))
                 for r in world["roads"] if r.get("n") == name]
        return unary_union(lines)
    line = street("College Street")
    west = line.intersection(street("St. George Street"))
    east = line.intersection(street("King's College Road"))
    block = line.intersection(box(west.x-40, min(west.y, east.y)-18,
                                  east.x+18, max(west.y, east.y)+18))
    return block, block.buffer(18, cap_style="flat")


def extract(world_path, shelters, rings, racks, ttc, output):
    world = json.loads(world_path.read_text(encoding="utf8"))
    project = game_projection(world)
    _, area = corridor(world)
    data = {"sha256": {}, "shelters": [], "rings": [], "multi_racks": [], "boarding": []}
    for name, path in (("shelters", shelters), ("rings", rings), ("multi_racks", racks), ("boarding", ttc)):
        with path.open("rb") as f:
            data["sha256"][name] = hashlib.file_digest(f, "sha256").hexdigest()
        if name == "boarding":
            with zipfile.ZipFile(path) as archive, archive.open("stops.txt") as f:
                for r in csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig")):
                    lon, lat = float(r["stop_lon"]), float(r["stop_lat"])
                    if area.covers(Point(project(lat, lon))):
                        data[name].append([r["stop_id"], lon, lat, r["stop_name"]])
            continue
        with path.open(encoding="utf-8-sig", newline="") as f:
            for r in csv.DictReader(f):
                geom = json.loads(r["geometry"])
                lon, lat = geom["coordinates"] if geom["type"] == "Point" else geom["coordinates"][0]
                if area.covers(Point(project(lat, lon))):
                    data[name].append([r.get("ID", r["OBJECTID"]), lon, lat, r["STATUS"],
                                       r.get("ASSETTYPE", "rack"), r.get("SITEID", "")])
    for k in ("shelters", "rings", "multi_racks", "boarding"):
        data[k].sort()
    output.write_text(json.dumps(data, indent=1)+"\n", encoding="utf8")


def add_college_furniture(out, world, project, raw):
    data = json.loads((raw/"college-fixture-points.json").read_text(encoding="utf8"))
    line, area = corridor(world)
    audit = []
    for key, target in (("shelters", "shelters"), ("rings", "racks")):
        old = [(i, Point(r[:2])) for i, r in enumerate(out[target]) if area.covers(Point(r[:2]))]
        candidates = {}
        for asset, lon, lat, status, subtype, site in data[key]:
            if status != "Existing" or (key == "rings" and subtype != "Ring"):
                continue
            if asset == "SH-03465":
                # Roof centre on the dated City image. See the registered pixel and bounds in the notes.
                lon, lat = SHELTER_ROOF_LONLAT
            candidates[asset] = (Point(project(lat, lon)), site)
        # Closely spaced rings are separate physical assets. Each OSM record
        # can account for one City record and each City ID is consumed once.
        pairs = sorted((pt.distance(other), asset, i) for asset, (pt, _) in candidates.items()
                       for i, other in old if pt.distance(other) <= 3)
        matched, used = {}, set()
        for _, asset, i in pairs:
            if asset not in matched and i not in used:
                matched[asset] = i
                used.add(i)
        for asset, (pt, site) in candidates.items():
            if asset in matched:
                audit.append(dict(source="college", id=asset, result="existing_"+target,
                                  row=out[target][matched[asset]]))
                continue
            q = line.interpolate(line.project(pt))
            row = [round(pt.x, 2), round(pt.y, 2), round(math.atan2(q.y-pt.y, q.x-pt.x), 2)]
            out[target].append(row)
            audit.append(dict(source="college", id=asset, result=target, row=row, ttc_site=site))
    return audit


if __name__ == "__main__":
    extract(*map(Path, sys.argv[1:]))
