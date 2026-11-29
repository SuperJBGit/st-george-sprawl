"""Bake trees and street furniture for the 3D game into street.json.

  python bake_street.py raw/osm_street.json ../game/public/world.json ../game/public/massing.json ../game/public/street.json

Sources: OSM nodes (trees, lamps, signals, crossings, benches, hydrants, bus stops, bike parking,
bins, post boxes), Toronto topographic tree points and the 2025 aerial tree review. Fixture supports use individual OSM lamps and classified Toronto topographic poles.
Everything is in game coordinates (same frame as world.json); angles are game headings (radians).
"""
import argparse, json, math, random
from pathlib import Path

from bake_fixtures import bake_fixtures
from bake_trees import bake_trees
from college_fixtures import add_college_furniture
from extract_tree_points import game_projection
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("src", type=Path)
parser.add_argument("world_path", type=Path)
parser.add_argument("massing_path", type=Path)
parser.add_argument("out_path", type=Path)
parser.add_argument("--tree-audit", type=Path, help="write one source decision per line")
parser.add_argument("--fixture-audit", type=Path, help="write per-source lamp and signal decisions")
args = parser.parse_args()
src, world_path, massing_path, out_path = args.src, args.world_path, args.massing_path, args.out_path
els = json.load(open(src, encoding="utf-8"))["elements"]
world = json.load(open(world_path, encoding="utf-8"))
massing = json.load(open(massing_path, encoding="utf-8"))
to_game = game_projection(world)
W, H = world["w"], world["h"]
# The shipped bake consumed 13,887 MT19937 words before the first furniture
# heading. Keep those headings independent of all present and future tree edits.
rng = random.Random(11)
for _ in range(13887):
    rng.getrandbits(32)

def inside(x, y, m=1.0): return m <= x <= W - m and m <= y <= H - m
def r1(v): return round(v, 2)

roads = [(LineString(list(zip(r["p"][0::2], r["p"][1::2]))), r) for r in world["roads"] if r["k"] != "service"]
rtree = STRtree([l for l, _ in roads])

def nearest_road(pt, maxd=40):
    best, bd = None, maxd
    for i in rtree.query(pt.buffer(maxd)):
        d = roads[i][0].distance(pt)
        if d < bd: best, bd = i, d
    return best, bd

def road_dir(i, pt):
    l = roads[i][0]
    d = l.project(pt)
    a, b = l.interpolate(max(0, d - 1)), l.interpolate(min(l.length, d + 1))
    return math.atan2(b.y - a.y, b.x - a.x)

def facing_road(pt):
    """heading from pt toward the nearest road centreline"""
    i, _ = nearest_road(pt)
    if i is None: return rng.uniform(-math.pi, math.pi)
    q = roads[i][0].interpolate(roads[i][0].project(pt))
    return math.atan2(q.y - pt.y, q.x - pt.x)

out = {"trees": [], "lamps": [], "signals": [], "benches": [], "hydrants": [], "shelters": [], "stops": [],
       "racks": [], "bins": [], "postboxes": [], "crossings": []}

out["trees"] = bake_trees(els, world, massing, to_game,
                          Path(__file__).resolve().parent / "raw", args.tree_audit)

# ---- nodes: furniture ----
for e in els:
    if e["type"] != "node": continue
    t = e.get("tags", {})
    x, y = to_game(e["lat"], e["lon"])
    if not inside(x, y): continue
    p = Point(x, y)
    hw, am = t.get("highway"), t.get("amenity")
    if hw == "street_lamp":
        # Keep the legacy RNG draw for unrelated off-road furniture headings.
        if nearest_road(p)[0] is None:
            rng.random()
    elif hw == "traffic_signals":
        continue
    elif hw == "crossing":
        i, d = nearest_road(p, 6)
        if i is not None:
            out["crossings"].append([r1(x), r1(y), r1(road_dir(i, p)), r1(roads[i][1]["w"])])
    elif hw == "bus_stop":
        key = "shelters" if t.get("shelter") == "yes" else "stops"
        out[key].append([r1(x), r1(y), r1(facing_road(p))])
    elif am == "bench": out["benches"].append([r1(x), r1(y), r1(facing_road(p) + math.pi)])
    elif am == "bicycle_parking": out["racks"].append([r1(x), r1(y), r1(facing_road(p))])
    elif am and am.startswith("waste_basket"): out["bins"].append([r1(x), r1(y)])
    elif am == "post_box": out["postboxes"].append([r1(x), r1(y), r1(facing_road(p))])
    elif t.get("emergency") == "fire_hydrant": out["hydrants"].append([r1(x), r1(y)])

out["lamps"], out["signals"] = bake_fixtures(
    els, world, massing, to_game, Path(__file__).resolve().parent / "raw", args.fixture_audit)
college_audit = add_college_furniture(out, world, to_game, Path(__file__).resolve().parent / "raw")
if args.fixture_audit:
    with args.fixture_audit.open("a", encoding="utf8") as f:
        f.writelines(json.dumps(r)+"\n" for r in college_audit)

print({k: len(v) for k, v in out.items()})
json.dump({"v": 1, **out}, open(out_path, "w", encoding="utf-8"), separators=(",", ":"))
print("wrote", out_path)
