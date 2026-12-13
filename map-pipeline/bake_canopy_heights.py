"""Join Toronto's derived tree heights to the existing landscape study by surveyed base."""
import json
from pathlib import Path

from extract_tree_points import game_projection


ROOT = Path(__file__).resolve().parents[1]


def read_json(path):
    return json.loads(path.read_bytes())


def main():
    project = game_projection(read_json(ROOT / "game/public/world.json"))
    raw = ROOT / "map-pipeline/raw"

    def location(lat, lon):
        return tuple(round(value, 2) for value in project(lat, lon))

    points = {
        location(lat, lon): (object_id, height)
        for object_id, lon, lat, _, height in read_json(raw / "toronto-tree-points.json")["points"]
    }
    # Retain independent, site-specific size decisions for individually reviewed trees.
    reviewed = set()
    for zone in read_json(raw / "campus-tree-review.json").values():
        if isinstance(zone, dict):
            for source in ("osm", "city"):
                for _, size, lon, lat in zone.get(source, []):
                    if size is not None:
                        reviewed.add(location(lat, lon))

    rows = []
    for x, z, _, conifer, _ in read_json(ROOT / "game/public/street.json")["trees"]:
        in_study = 335 < x < 435 or (770 < x < 971 and 815 < z < 1215)
        if conifer or not in_study or (x, z) in reviewed or (x, z) not in points:
            continue
        object_id, height = points[x, z]
        if height is not None and 3 <= height <= 24:
            rows.append([x, z, round(height, 2), object_id])

    output = ROOT / "game/src/fp/canopyHeights.json"
    output.write_text(json.dumps(rows, separators=(",", ":")) + "\n", encoding="utf8")
    print(f"{len(rows)} exact City point heights")


if __name__ == "__main__":
    main()
