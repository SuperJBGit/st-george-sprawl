"""Independent plan and mesh controls for the four crossing alignments."""
import json
import math
import os
from pathlib import Path
from shapely.geometry import Point, Polygon, LineString
from shapely.ops import unary_union

root = Path(__file__).resolve().parents[1]
if os.name == "nt" and not str(root).startswith(chr(92)*2):
    root = Path(chr(92)*2+"?"+chr(92)+str(root))
packet = root/"map-pipeline/reference/college-spadina-intersection"
s = json.loads((root/"game/src/fp/collegeSpadina.data.json").read_bytes())
world = json.loads((root/"game/public/world.json").read_bytes())
lines = [LineString(list(zip(l[::2], l[1::2]))) for l in world["rails"]]
clearance = {k:min(Polygon(v).distance(l) for l in lines) for k,v in s["noses"].items()}
assert min(clearance.values()) >= 1.4
vertices = list(zip(*[iter(s["vertices"])]*3))
faces = []
for ia,ib,ic in zip(*[iter(s["indices"])]*3):
    pts = [vertices[i] for i in (ia,ib,ic)]
    ring = Polygon([(x,z) for x,y,z in pts])
    if ring.area > 1e-8: faces.append(ring)
extent = (s["bounds"][2]-s["bounds"][0])*(s["bounds"][3]-s["bounds"][1])
covered = unary_union(faces).area
assert abs(extent-covered) < .02
assert abs(sum(p.area for p in faces)-covered) < .05
rows = {}
for side,w in s["crossings"].items():
    a,b,c,d = w["quad"]
    distances = [Point(p).distance(LineString(pair)) for p,pair in zip(w["mouths"],[(a,d),(b,c)])]
    assert max(distances) < .40
    for k,p in zip(w["ends"],w["mouths"]):
        assert LineString(s["corners"][k]).distance(Point(p)) < .001
    rows[side] = dict(mouths=w["mouths"],gaps=distances,length=math.dist(*w["mouths"]))
report = dict(planArea=extent,surfaceAreaXZ=covered,overlapArea=sum(p.area for p in faces)-covered,
              noseTrackClearances=clearance,crossings=rows)
(packet/"plan-check.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")
print(json.dumps(report))
