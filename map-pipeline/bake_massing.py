"""Bake City of Toronto 3D Massing (2025) for the play area into the 3D game's massing.json.

  python bake_massing.py SHAPEFILE_BASE ../game/public/world.json overrides.json ../game/public/massing.json

Each massing polygon is one building part with lidar roof heights. Parts are clipped to the play
area, converted to game coordinates (same frame as world.json), matched to the OSM building they
sit in (for name / type), and given a facade style. Data: Contains information licensed under the
Open Government Licence - Toronto.
"""
import json, math, random, sys
import shapefile
import shapely
from shapely.geometry import Polygon, Point, box, MultiPolygon, GeometryCollection
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
from shapely.strtree import STRtree

shp_base, world_path, ovr_path, out_path = sys.argv[1:5]
world = json.load(open(world_path, encoding="utf-8"))
ovr = json.load(open(ovr_path, encoding="utf-8"))
G = world["geo"]
LAT0, LON0, TH, X0, Y0, MX, MY = G["lat0"], G["lon0"], G["theta"], G["x0"], G["y0"], G["mx"], G["my"]
W, H = world["w"], world["h"]
c, s = math.cos(-TH), math.sin(-TH)
R = 6378137.0

def merc_to_game(x, y):
    lon = math.degrees(x / R)
    lat = math.degrees(2 * math.atan(math.exp(y / R)) - math.pi / 2)
    e, so = (lon - LON0) * MX, -(lat - LAT0) * MY
    return (e * c - so * s - X0, e * s + so * c - Y0)

def game_to_merc(gx, gy):
    xr, yr = gx + X0, gy + Y0
    e = xr * math.cos(TH) - yr * math.sin(TH)
    so = xr * math.sin(TH) + yr * math.cos(TH)
    lon, lat = LON0 + e / MX, LAT0 - so / MY
    return (R * math.radians(lon), R * math.log(math.tan(math.pi / 4 + math.radians(lat) / 2)))

corners = [game_to_merc(x, y) for x, y in [(0, 0), (W, 0), (W, H), (0, H)]]
mb = (min(p[0] for p in corners) - 20, min(p[1] for p in corners) - 20, max(p[0] for p in corners) + 20, max(p[1] for p in corners) + 20)
AREA = box(0, 0, W, H)

# OSM buildings for the name/type join
osm_polys, osm_idx = [], []
for i, b in enumerate(world["buildings"]):
    r = b["r"][0]
    p = Polygon(list(zip(r[0::2], r[1::2])))
    if p.is_valid and p.area > 1:
        osm_polys.append(p); osm_idx.append(i)
otree = STRtree(osm_polys)

def r1(v): return round(v, 2)

def flat(coords):
    out = []
    for x, y in coords: out += [r1(x), r1(y)]
    return out

def polys_of(g):
    if g.is_empty: return []
    if isinstance(g, Polygon): return [g]
    if isinstance(g, (MultiPolygon, GeometryCollection)): return [p for p in g.geoms if isinstance(p, Polygon)]
    return []

def tris(p):
    out = []
    for t in shapely.constrained_delaunay_triangles(p).geoms:
        for x, y in list(t.exterior.coords)[:3]: out += [r1(x), r1(y)]
    return out

# ---- facade style choice ----
FACADES = {k: v for k, v in ovr.get("facades", {}).items() if not k.startswith("_")}   # name -> style or spec
CUSTOM = {}
def style_for(b, h, rng):
    if b is not None and b.get("n") in FACADES:
        f = FACADES[b["n"]]
        if isinstance(f, dict):
            CUSTOM[b["n"]] = f
            return "custom:" + b["n"]
        return f
    k = b["k"] if b is not None else None
    if k == "house": return rng.choice(["house_brick", "house_brick", "house_siding"])
    if k == "uoft": return "tower_concrete" if h > 35 else rng.choice(["brick_institutional", "stone", "brick_institutional", "modern_panel"])
    if k == "worship": return "stone_gothic"
    if k in ("civic", "school"): return "stone" if k == "civic" else "brick_institutional"
    if k == "commercial": return "glass_tower" if h > 30 else "storefront"
    if k == "residential": return "tower_concrete" if h > 28 else "apartment_brick"
    if h > 40: return rng.choice(["glass_tower", "tower_concrete"])
    if h > 14: return rng.choice(["apartment_brick", "tower_concrete", "storefront"])
    return rng.choice(["house_brick", "house_brick", "house_siding"])

reader = shapefile.Reader(shp_base)
fields = [f[0] for f in reader.fields[1:]]
parts_out = []
n_in = 0
n_split = [0]
for sr in reader.iterShapeRecords(bbox=mb):
    rec = dict(zip(fields, sr.record))
    shp = sr.shape
    if not shp.points: continue
    n_in += 1
    idx = list(shp.parts) + [len(shp.points)]
    rings = [[merc_to_game(x, y) for x, y in shp.points[idx[k]:idx[k + 1]]] for k in range(len(idx) - 1)]
    rings = [r for r in rings if len(r) >= 4]
    if not rings: continue
    # ESRI rings: outer clockwise (math sense), holes counter-clockwise. Our transform keeps handedness
    # only up to the y-flip, so classify by containment instead of trusting orientation.
    polys = sorted([Polygon(r).buffer(0) for r in rings], key=lambda p: -p.area)
    geom = None
    for p in polys:
        if p.is_empty: continue
        if geom is not None and geom.contains(p.representative_point()): geom = geom.difference(p)
        else: geom = p if geom is None else geom.union(p)
    if geom is None: continue
    geom = geom.intersection(AREA)
    h = rec["AVG_HEIGHT"] or rec["MAX_HEIGHT"] or 0
    if h < 2.0: continue
    hmax = max(h, rec["MAX_HEIGHT"] or 0)
    # One City polygon can cover several connected buildings (e.g. Galbraith + Sandford Fleming).
    # Split it along the OSM outlines so every piece is labelled with the building it actually belongs to.
    pieces = []   # (polygon, osm building or None)
    for p in polys_of(geom):
        if p.area < 3: continue
        hits = [(j, osm_polys[j].intersection(p).area) for j in otree.query(p) if osm_polys[j].intersects(p)]
        hits = [(j, a) for j, a in hits if a > 15]
        if len(hits) <= 1 or max(a for _, a in hits) > 0.92 * p.area:
            rp = p.representative_point()
            b = None
            for j in otree.query(rp):
                if osm_polys[j].contains(rp): b = world["buildings"][osm_idx[j]]; break
            pieces.append((p, b))
            continue
        covered = None
        for j, _ in hits:
            piece = osm_polys[j].buffer(0.3, join_style="mitre").intersection(p)    # small grow closes slivers between outlines
            if covered is not None: piece = piece.difference(covered)
            for q in polys_of(piece):
                if q.area > 3: pieces.append((q, world["buildings"][osm_idx[j]]))
            covered = piece if covered is None else covered.union(piece)
        rest = p.difference(covered) if covered is not None else p
        for q in polys_of(rest):
            if q.area > 15: pieces.append((q, None))
        n_split[0] += 1
    for p, b in pieces:
        p = orient(p, 1.0)
        rp = p.representative_point()
        rng = random.Random(f"{rp.x:.1f},{rp.y:.1f}")
        out = {"r": [flat(list(p.exterior.coords)[:-1])] + [flat(list(i.coords)[:-1]) for i in p.interiors],
               "h": r1(h), "t": tris(p), "f": style_for(b, h, rng)}
        if hmax - h > 1.5: out["hx"] = r1(hmax)
        # lidar roof range: MIN ~ eave, MAX ~ ridge (used for pitched roofs and hand-built models)
        out["mn"] = r1(rec["MIN_HEIGHT"] or 0)
        out["mx"] = r1(hmax)
        # best-fit rectangle [cx, cy, long side, short side, angle of long side]
        mrr = p.minimum_rotated_rectangle
        cs = list(mrr.exterior.coords)[:4]
        e1 = (cs[1][0] - cs[0][0], cs[1][1] - cs[0][1]); e2 = (cs[2][0] - cs[1][0], cs[2][1] - cs[1][1])
        l1, l2 = math.hypot(*e1), math.hypot(*e2)
        lng, ang = (l1, math.atan2(e1[1], e1[0])) if l1 >= l2 else (l2, math.atan2(e2[1], e2[0]))
        out["rr"] = [r1(mrr.centroid.x), r1(mrr.centroid.y), r1(lng), r1(min(l1, l2)), round(ang, 3)]
        if b is not None and b.get("n"): out["n"] = b["n"]
        if b is not None and b.get("wc") is not None: out["wc"] = b["wc"]
        parts_out.append(out)

from collections import Counter
print(f"split {n_split[0]} City polygons that spanned several buildings")
print(f"massing parts in bbox {n_in}, kept {len(parts_out)}; styles {Counter(p['f'] for p in parts_out).most_common()}")
json.dump({"v": 1, "attribution": "Contains information licensed under the Open Government Licence – Toronto",
           "custom": CUSTOM, "parts": parts_out}, open(out_path, "w", encoding="utf-8"), separators=(",", ":"), ensure_ascii=False)
print("wrote", out_path)
