"""Clip the photographed roof outlines of Gerstein's overlapping City volumes.

Input polygons and collision walls stay in massing.json. The renderer substitutes
these subdivisions only for matching source rings. See the Gerstein model log.
"""
import json
from pathlib import Path

from shapely import constrained_delaunay_triangles
from shapely.geometry import Polygon, box
from shapely.geometry.polygon import orient

root = Path(__file__).resolve().parents[1]
source = json.loads((root / "game/public/massing.json").read_bytes())
patches = []
# The original flat mean roof crosses the parapet when viewed from the Circle.
# Retreat the high shell inside the west strip. The hidden setback depth is estimated.
zones = [
    (box(971, 1097.5, 985.5, 1111.68), 10.08),
    (box(971, 1111.68, 985.5, 1126.62), 10.12),
    (box(975, 1126.62, 991.8, 1139.1), 8.30),
    (box(973, 1153.50, 985.0, 1166.39), 8.47),
    # The southwest wing has a pitched roof and cross gable in Bahga's view.
    (box(981.8, 1183.75, 1004.30, 1195.12), 11.63),
]
def pack(polygon, height):
    polygon = orient(polygon, sign=1.0)
    def flat(ring):
        return [round(n, 4) for point in list(ring.coords)[:-1] for n in point]
    return {"h": height, "r": [flat(r) for r in [polygon.exterior, *polygon.interiors]],
            "t": [v for tri in constrained_delaunay_triangles(polygon).geoms for v in flat(tri.exterior)]}

# These narrow remainders lost the name during the OSM/Civic footprint split.
# The source vertices and mean height identify them independently of array order.
split_remainders = {(975.10,1122.71,13.28), (977.75,1168.08,13.28), (977.75,1168.08,14.65)}
for part in source["parts"]:
    key = (*part["r"][0][:2],part["h"])
    if part["h"] not in (13.28,14.65) or (part.get("n") != "Gerstein Science Information Centre" and key not in split_remainders):
        continue
    rings = [list(zip(r[::2],r[1::2])) for r in part["r"]]
    footprint = Polygon(rings[0], rings[1:]).buffer(0)
    remaining = footprint
    pieces = []
    for boundary, height in zones:
        clipped = remaining.intersection(boundary)
        for face in getattr(clipped, "geoms", [clipped]):
            if face.geom_type == "Polygon" and face.area > 0.0001:
                pieces.append((face,height))
        remaining = remaining.difference(boundary)
    for face in getattr(remaining,"geoms",[remaining]):
        if face.geom_type == "Polygon" and face.area > 0.0001:
            pieces.insert(0,(face,part["h"]))
    assert abs(sum(poly.area for poly,h in pieces)-footprint.area)<0.001
    patches.append({"name":part.get("n"), "start":part["r"][0][:2], "points":len(part["r"][0]), "h":part["h"],
                    "pieces":[pack(poly,h) for poly,h in pieces]})
assert len(patches)==5
output=root / "game/src/fp/gerstein-roofs.data.json"
output.write_text(json.dumps(patches,separators=(",",":"))+"\n",encoding="utf8")
