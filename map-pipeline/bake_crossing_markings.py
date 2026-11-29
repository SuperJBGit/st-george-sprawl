"""Register paint tags on the same crossing nodes emitted by bake_street.py."""
import json
from pathlib import Path

from extract_tree_points import game_projection

ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT.parent / "game/public"
OUTPUT = ROOT.parent / "game/src/fp/crossing-markings.data.json"


def pattern(tags):
    marking = {p.strip() for p in tags.get("crossing:markings", "").split(";")} - {""}
    if "no" in marking or tags.get("crossing") == "unmarked":
        return "unmarked"
    if "ladder" in marking:
        return "ladder"
    if "zebra" in marking:
        return "zebra"
    if "lines" in marking:
        return "lines"
    if "dots" in marking:
        return "dots"
    if marking == {"surface"}:
        return "surface"
    if marking == {"yes"} or tags.get("crossing") == "marked":
        return "marked"
    return "unspecified"


def bake():
    world = json.loads((PUBLIC / "world.json").read_bytes())
    street = json.loads((PUBLIC / "street.json").read_bytes())
    raw = json.loads((ROOT / "raw/osm_street.json").read_bytes())
    project = game_projection(world)
    positions = {(x, z) for x, z, _, _ in street["crossings"]}
    records = {}
    for node in raw["elements"]:
        t = node.get("tags", {})
        if node["type"] != "node" or t.get("highway") != "crossing":
            continue
        point = tuple(round(value, 2) for value in project(node["lat"], node["lon"]))
        if point not in positions:
            continue
        if point in records:
            raise ValueError(f"Two OSM crossing nodes share the baked position {point}")
        records[point] = [*point, node["id"], pattern(t)]
    missing = positions - records.keys()
    if missing:
        raise ValueError(f"{len(missing)} baked crossings have no source tag record")
    ordered = [records[p] for p in sorted(records)]
    OUTPUT.write_text("[\n" + ",\n".join(json.dumps(r, separators=(",", ":")) for r in ordered)
                      + "\n]\n", encoding="utf-8", newline="\n")
    print(f"{len(ordered)} crossing nodes registered")


if __name__ == "__main__":
    bake()
