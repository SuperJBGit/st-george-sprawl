"""Clip the two Toronto WGS84 CSV resources documented in fixture-sources.md."""
import csv
import hashlib
import json
import sys
from pathlib import Path

from extract_tree_points import game_projection


def extract(poles, sites, world_path, output):
    world = json.loads(world_path.read_text(encoding="utf8"))
    project = game_projection(world)
    result = {"sha256": {}, "poles": [], "sites": []}
    for name, path, margin in (("poles", poles, 0), ("sites", sites, 30)):
        with path.open("rb") as source:
            result["sha256"][name] = hashlib.file_digest(source, "sha256").hexdigest()
        with path.open(encoding="utf-8-sig", newline="") as source:
            for row in csv.DictReader(source):
                geom = json.loads(row["geometry"])
                if geom["type"] != "MultiPoint" or len(geom["coordinates"]) != 1:
                    raise ValueError(f"Unexpected {name} geometry for {row['_id']}")
                lon, lat = geom["coordinates"][0]
                x, z = project(lat, lon)
                if -margin <= x <= world["w"] + margin and -margin <= z <= world["h"] + margin:
                    if name == "poles":
                        record = [int(row["OBJECTID"]), int(row["SUBTYPE_CODE"]), lon, lat,
                                  row["LAST_GEOMETRY_MAINT"][:10]]
                    else:
                        record = [row["PX"], lon, lat, row["MAIN_STREET"], row["SIDE1_STREET"],
                                  row["ACTIVATIONDATE"][:10]]
                    result[name].append(record)
    with output.open("w", encoding="utf8", newline="\n") as f:
        f.write('{"sha256":' + json.dumps(result["sha256"]) + ',\n')
        for name in ("poles", "sites"):
            f.write(f'"{name}":[\n')
            f.write(",\n".join(json.dumps(r, separators=(",", ":")) for r in sorted(result[name])))
            f.write("\n]," if name == "poles" else "\n]}")
            f.write("\n")
    print(len(result["poles"]), "pole records,", len(result["sites"]), "operating sites")


if __name__ == "__main__":
    extract(*map(Path, sys.argv[1:]))
