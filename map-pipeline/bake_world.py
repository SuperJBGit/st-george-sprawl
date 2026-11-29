"""Bake raw OSM data into the game's world.json.

  python bake_world.py raw/osm_wide.json overrides.json ../game/public/world.json [preview.png]

Steps: project lat/lon to metres -> rotate so the Toronto street grid is screen-aligned ->
crop to the play area (campus + a few blocks) -> apply overrides -> classify buildings/roads ->
pick parked-car spots and the spawn point -> write compact JSON.
"""
import json, math, random, sys
from pathlib import Path
import shapely
from PIL import ImageColor
from shapely.geometry import Polygon, LineString, Point, box, MultiPolygon, GeometryCollection, MultiLineString
from shapely.geometry.polygon import orient
from shapely.ops import unary_union, polygonize, linemerge
from shapely.strtree import STRtree

src, ovr_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
preview_path = sys.argv[4] if len(sys.argv) > 4 else None

LAT0, LON0 = 43.6622, -79.3958          # rough campus centre
MX = 111320 * math.cos(math.radians(LAT0))
MY = 110540
# play-area margins beyond the campus boundary streets, in metres
MARGIN = {"west": 380, "east": 120, "north": 420, "south": 400}

els = json.load(open(src, encoding="utf-8"))["elements"]
ovr = json.load(open(ovr_path, encoding="utf-8"))["buildings"]

def proj(p):
    return ((p["lon"] - LON0) * MX, -(p["lat"] - LAT0) * MY)   # y grows southward (screen-down)

# ---------- 1. find grid rotation from major roads ----------
sx = sy = 0.0
for e in els:
    if e["type"] == "way" and e.get("tags", {}).get("highway") in ("primary", "secondary", "tertiary", "residential"):
        pts = [proj(p) for p in e["geometry"]]
        for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
            L = math.hypot(x2 - x1, y2 - y1)
            a = math.atan2(y2 - y1, x2 - x1)
            sx += L * math.cos(4 * a); sy += L * math.sin(4 * a)
THETA = math.atan2(sy, sx) / 4          # dominant grid angle (mod 90 deg)
c, s = math.cos(-THETA), math.sin(-THETA)

def rot(pt):
    x, y = pt
    return (x * c - y * s, x * s + y * c)

def tr(geom_pts):
    return [rot(proj(p)) for p in geom_pts]

def relation_geom(e):
    """Multipolygon relation -> polygon. Member ways are often pieces of a ring, so stitch them first."""
    def rings(role):
        lines = [LineString(tr(m["geometry"])) for m in e.get("members", [])
                 if m.get("role") == role and len(m.get("geometry", [])) >= 2]
        if not lines: return None
        polys = list(polygonize(unary_union(lines)))
        return unary_union([q.buffer(0) for q in polys]) if polys else None
    outer = rings("outer")
    if outer is None or outer.is_empty: return None
    inner = rings("inner")
    return outer.difference(inner) if inner is not None and not inner.is_empty else outer

# ---------- 2. play area from boundary streets ----------
def street_coord(name, axis):
    vals = []
    for e in els:
        t = e.get("tags", {})
        if e["type"] == "way" and t.get("name") == name and "highway" in t:
            vals += [p[axis] for p in tr(e["geometry"])]
    vals.sort()
    return vals[len(vals) // 2]

x_spadina = street_coord("Spadina Avenue", 0)
x_bay = street_coord("Bay Street", 0)
y_bloor = street_coord("Bloor Street West", 1)
y_college = street_coord("College Street", 1)
X0, X1 = x_spadina - MARGIN["west"], x_bay + MARGIN["east"]
Y0, Y1 = y_bloor - MARGIN["north"], y_college + MARGIN["south"]
AREA = box(X0, Y0, X1, Y1)
W, H = X1 - X0, Y1 - Y0
print(f"grid rotation {math.degrees(THETA):.1f} deg; play area {W:.0f} x {H:.0f} m")

def local(pts):
    return [(x - X0, y - Y0) for x, y in pts]

def r1(v):
    return round(v, 1)

def flat(coords):
    out = []
    for x, y in coords:
        out += [r1(x - X0), r1(y - Y0)]
    return out

def polys_of(g):
    if g.is_empty: return []
    if isinstance(g, Polygon): return [g]
    if isinstance(g, (MultiPolygon, GeometryCollection)):
        return [p for p in g.geoms if isinstance(p, Polygon)]
    return []

def lines_of(g):
    if g.is_empty: return []
    if isinstance(g, LineString): return [g]
    if isinstance(g, (MultiLineString, GeometryCollection)):
        return [l for l in g.geoms if isinstance(l, LineString)]
    return []

def ring_list(p):
    rings = [flat(list(p.exterior.coords)[:-1])]
    rings += [flat(list(i.coords)[:-1]) for i in p.interiors]
    return rings

# ---------- 3. buildings ----------
def building_kind(t):
    b = t.get("building", "yes")
    op = t.get("operator", "")
    if "University of Toronto" in op or b in ("university", "college") or "college" in t:
        return "uoft"
    if b == "school" or t.get("amenity") == "school": return "school"
    if b in ("church", "chapel", "cathedral", "synagogue", "mosque", "temple") or t.get("amenity") == "place_of_worship":
        return "worship"
    if b in ("house", "detached", "semidetached_house", "terrace", "residential", "apartments", "dormitory", "garage", "garages", "shed"):
        return "house" if b in ("house", "detached", "semidetached_house", "terrace", "garage", "garages", "shed") else "residential"
    if b in ("commercial", "retail", "office", "hotel", "supermarket"): return "commercial"
    if t.get("tourism") == "museum" or b in ("museum", "civic", "public", "government"): return "civic"
    return "other"

DEFAULT_HT = {"house": 8, "residential": 13, "commercial": 14, "uoft": 16, "school": 13,
              "worship": 14, "civic": 16, "other": 7}

def height_of(t, kind):
    h = t.get("height")
    if h:
        try: return min(120.0, max(3.0, float(h.split(";")[0].replace("m", "").strip())))
        except ValueError: pass
    lv = t.get("building:levels")
    if lv:
        try: return min(120.0, max(3.0, float(lv.split(";")[0]) * 3.3 + 1.0))
        except ValueError: pass
    return DEFAULT_HT[kind]

def colour(v):
    if not v: return None
    try:
        r, g, b = ImageColor.getrgb(v.strip())[:3]
        return (r << 16) | (g << 8) | b
    except ValueError:
        return None

def tris(p):
    """Constrained triangulation (respects holes) -> flat [x1,y1,x2,y2,x3,y3,...] in play-area coords."""
    out = []
    for tri in shapely.constrained_delaunay_triangles(p).geoms:
        for x, y in list(tri.exterior.coords)[:3]:
            out += [r1(x - X0), r1(y - Y0)]
    return out

def roof_detail(rec, p, kind, key):
    rr = random.Random(key)
    if kind == "house":
        mrr = p.minimum_rotated_rectangle
        cs = list(mrr.exterior.coords)[:4]
        e1 = (cs[1][0] - cs[0][0], cs[1][1] - cs[0][1]); e2 = (cs[2][0] - cs[1][0], cs[2][1] - cs[1][1])
        l1, l2 = math.hypot(*e1), math.hypot(*e2)
        long_e, short_l = (e1, l2) if l1 >= l2 else (e2, l1)
        L = max(l1, l2)
        ridge_len = max(0.0, L - short_l * 0.8)
        if ridge_len > 1.0:
            ux, uy = long_e[0] / L, long_e[1] / L
            cx, cy = mrr.centroid.x, mrr.centroid.y
            rec["rg"] = [r1(cx - ux * ridge_len / 2 - X0), r1(cy - uy * ridge_len / 2 - Y0),
                         r1(cx + ux * ridge_len / 2 - X0), r1(cy + uy * ridge_len / 2 - Y0)]
        return
    if p.area < 120: return
    ins = p.buffer(-0.9, join_style="mitre")
    ins_polys = [q for q in polys_of(ins) if q.area > 20]
    if not ins_polys: return
    it = []
    for q in ins_polys: it += tris(orient(q, 1.0))
    rec["it"] = it
    if p.area < 260: return
    zone = unary_union(ins_polys).buffer(-2.5)
    if zone.is_empty: return
    n = min(6, 1 + int(p.area // 700))
    minx, miny, maxx, maxy = zone.bounds
    units = []
    for _ in range(n * 6):
        if len(units) // 4 >= n: break
        x, y = rr.uniform(minx, maxx), rr.uniform(miny, maxy)
        w, h = rr.uniform(2.0, 4.5), rr.uniform(1.8, 3.5)
        if zone.contains(box(x - w / 2, y - h / 2, x + w / 2, y + h / 2)):
            units += [r1(x - X0), r1(y - Y0), r1(w), r1(h)]
    if units: rec["ru"] = units

buildings = []
for e in els:
    t = e.get("tags", {})
    if "building" not in t or e["type"] not in ("way", "relation"): continue
    key = f"{e['type']}/{e['id']}"
    o = ovr.get(key, {})
    b = t["building"]
    if b in ("roof", "carport", "construction_site"): continue
    solid = not (b == "bridge" or t.get("layer", "0").lstrip("-").isdigit() and int(t.get("layer", "0")) > 0
                 or float((t.get("building:min_level") or "0").split(";")[0] or 0) > 0)
    if e["type"] == "way":
        if len(e["geometry"]) < 4: continue
        geom = Polygon(tr(e["geometry"]))
    else:
        geom = relation_geom(e)
        if geom is None: continue
    geom = geom.buffer(0)
    if not geom.intersects(AREA): continue
    geom = geom.intersection(AREA)
    kind = o.get("kind") or building_kind(t)
    name = o.get("name") or t.get("name")
    ht = float(o["ht"]) if "ht" in o else height_of(t, kind)
    wc, rc = colour(t.get("building:colour")), colour(t.get("roof:colour"))
    for p in polys_of(geom):
        if p.area < 4: continue
        p = orient(p, sign=1.0)            # exterior CCW (math sense), holes CW -> normal (dy,-dx) points outward
        rec = {"k": kind, "r": ring_list(p), "ht": r1(ht), "t": tris(p)}
        if not solid: rec["s"] = 0
        if name: rec["n"] = name
        if wc is not None: rec["wc"] = wc
        if rc is not None: rec["rc"] = rc
        if o.get("label") is not None: rec["lb"] = 1 if o["label"] else 0
        roof_detail(rec, p, kind, key)
        rec["_id"] = key
        buildings.append(rec)

# ---------- 4. roads, paths, rail ----------
LANE_W = 3.3
DEFAULT_W = {"motorway": 16, "trunk": 16, "primary": 14, "primary_link": 8, "secondary": 12, "secondary_link": 7,
             "tertiary": 10, "tertiary_link": 6, "residential": 8, "unclassified": 7, "living_street": 6,
             "service": 5, "busway": 7}
PATHS = {"footway", "path", "cycleway", "steps", "pedestrian", "bridleway", "track"}
# The ground renderer registers these mapped parcels in src/fp/campusGround.ts.
CAMPUS_GROUND_WAYS = {6146166, 890559977, 890559978, 1567164497, 1422932041, 890560465}
# Verified paved pedestrian areas around Front Campus. The closed Circle way is a lane axis.
CIRCLE_AXES = {4212296, 1236717389}
CIRCLE_PLAZAS = {1013942076, 1504764421, 1504764422, 1504764423, 1504764425, 1504764430}
stone_paths, planted_rings = [], []
park_relation = next((e for e in els if e["type"] == "relation" and e["id"] == 18262424), None)
park_boundary = relation_geom(park_relation) if park_relation else None
park_review = json.loads((Path(__file__).parent / "raw" / "queens-park-2025.json").read_text(encoding="utf-8"))
park_walks = []
roads, paths, rails, greens = [], [], [], []
for e in els:
    if e["type"] != "way": continue
    t = e.get("tags", {})
    hw = t.get("highway")
    if hw and t.get("tunnel") not in ("yes", "building_passage") and t.get("indoor") != "yes" and t.get("level", "0") in ("0", ""):
        line = LineString(tr(e["geometry"]))
        for seg in lines_of(line.intersection(AREA)):
            pts = flat(list(seg.coords))
            if hw in DEFAULT_W:
                w = DEFAULT_W[hw]
                if hw == "service":
                    w = {"parking_aisle": 5, "driveway": 3.5, "alley": 4}.get(t.get("service"), 5)
                lanes = t.get("lanes")
                if lanes and lanes.isdigit() and hw not in ("service",):
                    w = max(w * 0.6, int(lanes) * LANE_W + 1.0)
                rec = {"k": hw, "w": r1(w), "p": pts}
                if t.get("name"): rec["n"] = t["name"]
                if t.get("oneway") == "yes": rec["o"] = 1
                if lanes and lanes.isdigit(): rec["l"] = int(lanes)
                roads.append(rec)
            elif hw in PATHS:
                w = 4 if hw == "pedestrian" else (2.4 if t.get("footway") == "sidewalk" else 1.7)
                path = {"w": w, "p": pts}
                paths.append(path)
                surface = t.get("surface")
                if (park_boundary is not None and hw in {"footway", "path", "pedestrian"}
                        and surface in {"asphalt", "concrete", "fine_gravel", "paving_stones"}
                        and seg.intersects(park_boundary)):
                    # OSM surface tags locate the material. A numeric width takes precedence
                    # over the same type-based estimate used for other footways.
                    try:
                        width = float(t.get("width", park_review["axisWidths"].get(str(e["id"]), w)))
                        if not 0.4 <= width <= 15:
                            width = w
                    except ValueError:
                        width = w
                    shape = (Polygon(seg.coords).buffer(0) if t.get("area") == "yes" and seg.is_ring
                             else seg.buffer(width / 2))
                    clipped = shape.intersection(park_boundary).intersection(AREA)
                    if clipped.area > 0.1:
                        park_walks.append((surface, e["id"], clipped))
                if t.get("surface") == "paving_stones" and hw in {"footway", "pedestrian", "path"}:
                    stone_paths.append((e["id"], t, path))
    if t.get("railway") == "tram" and t.get("tunnel") != "yes":
        for seg in lines_of(LineString(tr(e["geometry"])).intersection(AREA)):
            rails.append(flat(list(seg.coords)))
    lei, lu = t.get("leisure"), t.get("landuse")
    if (lei or lu) and len(e.get("geometry", [])) >= 4 and e["geometry"][0] == e["geometry"][-1]:
        g = Polygon(tr(e["geometry"])).buffer(0).intersection(AREA)
        kind = "pitch" if lei in ("pitch", "track", "stadium") else "park"
        for p in polys_of(g):
            if p.area <= 20: continue
            green = {"k": kind, "r": ring_list(p)}
            if lu == "grass" and park_boundary is not None and park_boundary.covers(p):
                green["parkLawn"] = True
            if e["id"] in CAMPUS_GROUND_WAYS:
                green["wayId"] = e["id"]
            greens.append(green)
            if lu == "grass" or lei == "garden":
                planted_rings.append(green["r"])
for e in els:
    if e["type"] == "relation" and e.get("tags", {}).get("leisure") in ("park", "pitch", "garden", "stadium"):
        g0 = relation_geom(e)
        if g0 is None: continue
        g = g0.intersection(AREA)
        for p in polys_of(g):
            if p.area > 20: greens.append({"k": "pitch" if e["tags"]["leisure"] != "park" else "park", "r": ring_list(p)})

# Fill only mapped stone areas and buffered path axes. The 12 m margin selects complete
# local connecting walks; it never supplies paving geometry. All operations here use game metres.
def from_rings(rings):
    pts = [list(zip(r[::2], r[1::2])) for r in rings]
    return Polygon(pts[0], pts[1:]).buffer(0)

def circle_paving():
    surfaces, anchors, walks = [], [], []
    for way_id, tags, path in stone_paths:
        pts = path["p"]
        axis = LineString(zip(pts[::2], pts[1::2]))
        if way_id in CIRCLE_PLAZAS and tags.get("area") == "yes" and axis.is_closed:
            shape = Polygon(axis.coords).buffer(0)
        elif way_id in CIRCLE_AXES and tags.get("area") != "yes":
            shape = axis.buffer(path["w"] / 2)
        else:
            if tags.get("area") != "yes" and not tags.get("name") and not tags.get("is_sidepath:of:name"):
                walks.append((axis, path))
            continue
        anchors.append(shape)
        path["circlePaving"] = True
    if not anchors: return []
    locality = unary_union(anchors).buffer(12)
    surfaces.extend(anchors)
    for axis, path in walks:
        if locality.covers(axis):
            surfaces.append(axis.buffer(path["w"] / 2))
            path["circlePaving"] = True
    footprint = unary_union(surfaces)
    exclusions = [from_rings(r) for r in planted_rings]
    exclusions.extend(from_rings(b["r"]) for b in buildings if b.get("s", 1))
    for road in roads:
        pts = road["p"]
        axis = LineString(zip(pts[::2], pts[1::2]))
        if locality.intersects(axis):
            exclusions.append(axis.buffer(road["w"] / 2 + 0.7))  # include the painted curb
    cut = footprint.difference(unary_union([g for g in exclusions if footprint.intersects(g)]))
    # Keep clipped holes and precise shared edges through triangulation in the renderer.
    result = []
    for poly in polys_of(shapely.set_precision(cut, 0.001)):
        result.append([[round(v, 3) for xy in list(r.coords)[:-1] for v in xy]
                       for r in (poly.exterior, *poly.interiors)])
    return result

circle_stone = circle_paving()

def queens_park_surfaces():
    # Polygon booleans use the unrounded projection. Materials meet edge to edge at
    # junctions. Exclude road decks and occupied building footprints before rounding.
    if not park_walks:
        return []
    from shapely.affinity import translate
    area = translate(park_boundary, xoff=-X0, yoff=-Y0)
    excluded = []
    for road in roads:
        p = road["p"]
        axis = LineString(zip(p[::2], p[1::2]))
        if axis.distance(area) < road["w"] / 2 + 1:
            excluded.append(axis.buffer(road["w"] / 2 + 0.2))
    for building in buildings:
        footprint = from_rings(building["r"])
        if building.get("s", 1) and area.intersects(footprint):
            excluded.append(footprint)
    used = translate(unary_union(excluded), xoff=X0, yoff=Y0)
    oval = park_review["northOval"]
    def trace(coords):
        return Polygon(tr([{"lon": lon, "lat": lat} for lon, lat in coords]))
    island = trace(oval["island"])
    used = shapely.set_precision(used.union(island), 0.02)
    plaza = trace(oval["outer"]).intersection(park_boundary)
    out = []
    for surface in ("paving_stones", "concrete", "asphalt", "fine_gravel"):
        sources = [(wid, g) for kind, wid, g in park_walks if kind == surface]
        if surface == oval["surface"]:
            sources.extend((wid, plaza) for wid in oval["ways"])
        patches = shapely.difference(unary_union([g for _, g in sources]), used, grid_size=0.02)
        for patch in polys_of(patches):
            if patch.area <= 0.1:
                continue
            # Keep narrow returns on a two-centimetre grid shared by the map and renderer.
            for clean in polys_of(shapely.set_precision(patch, 0.02)):
                if clean.area > 0.1:
                    rings = [[v for x, y in list(ring.coords)[:-1]
                              for v in (round(x - X0, 2), round(y - Y0, 2))]
                             for ring in [clean.exterior, *clean.interiors]]
                    out.append({"surface": surface, "ways": sorted({wid for wid, g in sources if g.intersection(clean).area > 0.05}),
                                "r": rings})
        # Leave a joint at a material transition. Grid snapping an intersection on
        # an oblique edge can otherwise create a thin, overlapping planar triangle.
        used = unary_union([used, patches.buffer(0.04)])
    return out

def south_forecourt(tagged_walks):
    """Fill measured gaps in the south walks and mask grass to the reviewed lawn."""
    review = park_review["southForecourt"]
    if not park_relation:
        return [], []

    def source_polygon(rings):
        points = [local(tr([{"lon": lon, "lat": lat} for lon, lat in ring])) for ring in rings]
        return Polygon(points[0], points[1:]).buffer(0)

    def output_rings(polygon):
        return [[round(v, 2) for xy in list(ring.coords)[:-1] for v in xy]
                for ring in (polygon.exterior, *polygon.interiors)]

    surveyed = [(record, source_polygon(record["rings"])) for record in review["walks"]]
    boundary_ways = set(review["lawnOuterWays"])
    lawn_edges = [LineString(local(tr(m["geometry"]))) for m in park_relation["members"]
                  if m["role"] == "outer" and m["ref"] in boundary_ways]
    lawn = unary_union(list(polygonize(unary_union(lawn_edges))))
    if lawn.is_empty:
        return [], []
    extent = unary_union([lawn, *(p for _, p in surveyed)]).envelope.buffer(2)
    reserved = [source_polygon([ring]) for ring in review["reserved"]]
    for road in roads:
        axis = LineString(zip(road["p"][::2], road["p"][1::2]))
        if axis.distance(extent) < road["w"] / 2 + 1:
            reserved.append(axis.buffer(road["w"] / 2 + .7))
    for building in buildings:
        footprint = from_rings(building["r"])
        if building.get("s", 1) and footprint.intersects(extent):
            reserved.append(footprint)
    for rings in planted_rings:
        patch = from_rings(rings)
        if extent.intersects(patch):
            reserved.append(patch)
    # Keep the explicitly mapped asphalt entrance apron and other tagged pedestrian
    # areas even when they fall outside the park relation used by the earlier bake.
    for e in els:
        tags = e.get("tags", {})
        if (e["type"] == "way" and tags.get("highway") == "pedestrian" and tags.get("area") == "yes"
                and tags.get("surface") and e["geometry"][0] == e["geometry"][-1]):
            patch = Polygon(local(tr(e["geometry"]))).buffer(0)
            if extent.intersects(patch):
                reserved.append(patch)
    for record in tagged_walks:
        patch = from_rings(record["r"])
        if extent.intersects(patch):
            reserved.append(patch)
    used = unary_union(reserved)
    walks = []
    for record, measured in surveyed:
        # Existing tagged polygons retain every vertex. The small joint gives
        # adjacent surfaces clearance after snapping their edges for triangulation.
        cut = shapely.set_precision(measured.difference(used.buffer(.035, quad_segs=2)), .02)
        for p in polys_of(cut):
            if p.area > .5:
                walks.append({"surface": record["surface"], "ways": record["ways"], "r": output_rings(p)})
        used = used.union(measured)
    # The grass mask is painted at map-tile resolution. Remove sub-pixel bends
    # in the mask while keeping clearance from paving and planted beds.
    turf = shapely.set_precision(lawn.difference(used.buffer(.15, quad_segs=2)).simplify(.07), .02)
    lawns = [{"k": "park", "parkLawn": True, "r": output_rings(p)} for p in polys_of(turf) if p.area > 2]
    return walks, lawns

park_surfaces = queens_park_surfaces()
south_walks, south_lawns = south_forecourt(park_surfaces)
park_surfaces.extend(south_walks)
greens.extend(south_lawns)

stations = []
for e in els:
    if e["type"] == "node" and e.get("tags", {}).get("railway") == "station":
        x, y = rot(proj(e))
        if AREA.contains(Point(x, y)):
            stations.append({"n": e["tags"].get("name", ""), "x": r1(x - X0), "y": r1(y - Y0)})

# ---------- 5. labels ----------
LABEL_KINDS = {"uoft", "school", "civic", "worship"}
labels = {}
for b in buildings:
    n = b.get("n")
    if not n: continue
    want = b.get("lb", 1 if b["k"] in LABEL_KINDS else 0)
    if not want: continue
    ring = b["r"][0]
    poly = Polygon(list(zip(ring[0::2], ring[1::2])))
    if poly.area < 120: continue
    # one label per name: keep the biggest piece
    if n not in labels or poly.area > labels[n]["a"]:
        rp = poly.representative_point()
        labels[n] = {"n": n, "x": r1(rp.x), "y": r1(rp.y), "h": b["ht"], "a": round(poly.area)}
labels = sorted(labels.values(), key=lambda l: -l["a"])

# ---------- 6. spawn + parked cars ----------
def L(rec):
    p = rec["p"]; return LineString(list(zip(p[0::2], p[1::2])))

solid_polys = [Polygon(list(zip(b["r"][0][0::2], b["r"][0][1::2]))) for b in buildings if b.get("s", 1)]
btree = STRtree(solid_polys)
road_lines = [L(r) for r in roads]
rtree = STRtree(road_lines)

def blocked(pt, clearance):
    for i in btree.query(pt.buffer(clearance)):
        if solid_polys[i].distance(pt) < clearance: return True
    return False

sf = next(b for b in buildings if b.get("n") == "Sandford Fleming Building")
sf_poly = Polygon(list(zip(sf["r"][0][0::2], sf["r"][0][1::2])))
kcr = [L(r) for r in roads if r.get("n") == "King's College Road"]
kcr_line = min(kcr, key=lambda l: l.distance(sf_poly))
sp = kcr_line.interpolate(kcr_line.project(sf_poly.centroid))
# spawn on the sidewalk side: step from the road centre toward Sandford Fleming
dx, dy = sf_poly.centroid.x - sp.x, sf_poly.centroid.y - sp.y
dl = math.hypot(dx, dy)
spawn = {"x": r1(sp.x + dx / dl * 6.5), "y": r1(sp.y + dy / dl * 6.5)}

rng = random.Random(7)
cars = []
def add_car(x, y, h):
    cars.append({"x": r1(x), "y": r1(y), "h": round(h, 3), "c": rng.randrange(8)})

def park_along(line, w, every, chance, spawn_guard=True):
    n = int(line.length // every)
    for i in range(1, n):
        if rng.random() > chance: continue
        d = i * every
        if d < 14 or line.length - d < 14: continue
        p1, p2 = line.interpolate(d - 1), line.interpolate(d + 1)
        h = math.atan2(p2.y - p1.y, p2.x - p1.x)
        side = 1 if rng.random() < 0.5 else -1
        off = w / 2 - 1.3
        nx, ny = -math.sin(h) * side, math.cos(h) * side
        x, y = (p1.x + p2.x) / 2 + nx * off, (p1.y + p2.y) / 2 + ny * off
        pt = Point(x, y)
        if blocked(pt, 2.6): continue
        # keep out of other roads (intersections)
        bad = False
        for j in rtree.query(pt.buffer(12)):
            other = road_lines[j]
            if other is line: continue
            if other.distance(pt) < roads[j]["w"] / 2 + 2.5: bad = True; break
        if bad: continue
        if any(math.hypot(c["x"] - x, c["y"] - y) < 6 for c in cars): continue
        if spawn_guard and math.hypot(spawn["x"] - x, spawn["y"] - y) < 5: continue
        add_car(x, y, h if side == 1 else h)   # parked facing traffic direction either way

# three guaranteed cars parked at the curb right by the spawn on King's College Road
kcr_w = min((r for r in roads if r.get("n") == "King's College Road"), key=lambda r: L(r).distance(sp))["w"]
d0 = kcr_line.project(sp)
for off in (0.0, 11.0, -11.0):
    d = min(max(d0 + off, 1.5), kcr_line.length - 1.5)
    p1, p2 = kcr_line.interpolate(d - 1), kcr_line.interpolate(d + 1)
    h = math.atan2(p2.y - p1.y, p2.x - p1.x)
    nx, ny = -math.sin(h), math.cos(h)
    if nx * dx + ny * dy < 0: nx, ny = -nx, -ny          # curb on the Sandford Fleming side
    side_off = kcr_w / 2 - 1.3
    x, y = (p1.x + p2.x) / 2 + nx * side_off, (p1.y + p2.y) / 2 + ny * side_off
    if not blocked(Point(x, y), 1.6):
        add_car(x, y, h)
print("cars at spawn:", len(cars))
if cars:
    # stand on the sidewalk right beside the first parked car (curb side, away from the road centre)
    c0 = cars[0]
    q = kcr_line.interpolate(kcr_line.project(Point(c0["x"], c0["y"])))
    ox, oy = c0["x"] - q.x, c0["y"] - q.y
    ol = math.hypot(ox, oy) or 1.0
    spawn = {"x": r1(c0["x"] + ox / ol * 2.4), "y": r1(c0["y"] + oy / ol * 2.4)}
for r, line in zip(roads, road_lines):
    if r["k"] in ("residential", "tertiary", "secondary", "unclassified") and r["w"] >= 7:
        park_along(line, r["w"], 9, 0.10)
print(f"buildings {len(buildings)}, roads {len(roads)}, paths {len(paths)}, greens {len(greens)}, "
      f"labels {len(labels)}, cars {len(cars)}, stations {len(stations)}")

for b in buildings: b.pop("_id", None)
for l in labels: l.pop("a", None)
world = {
    "v": 1, "w": r1(W), "h": r1(H), "rot": round(math.degrees(THETA), 2),
    # game (gx,gy) -> metres east/south of (lat0,lon0): rotate (gx+x0, gy+y0) by +theta
    "geo": {"lat0": LAT0, "lon0": LON0, "theta": THETA, "x0": X0, "y0": Y0, "mx": MX, "my": MY},
    "attribution": "Map data © OpenStreetMap contributors, ODbL",
    "spawn": spawn, "buildings": buildings, "roads": roads, "paths": paths, "greens": greens,
    "rails": rails, "stations": stations, "labels": labels, "cars": cars, "circlePaving": circle_stone,
    "queensParkWalks": park_surfaces,
}
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(world, f, separators=(",", ":"), ensure_ascii=False)
print("wrote", out_path)

# ---------- 7. optional preview ----------
if preview_path:
    from PIL import Image, ImageDraw
    S = 0.6
    img = Image.new("RGB", (int(W * S), int(H * S)), (205, 200, 188)); d = ImageDraw.Draw(img)
    P = lambda f: [(f[i] * S, f[i + 1] * S) for i in range(0, len(f), 2)]
    for g in greens: d.polygon(P(g["r"][0]), fill=(140, 180, 110))
    for r in roads: d.line(P(r["p"]), fill=(70, 72, 78), width=max(1, int(r["w"] * S)))
    COL = {"uoft": (70, 95, 150), "school": (170, 90, 60)}
    for b in buildings: d.polygon(P(b["r"][0]), fill=COL.get(b["k"], (150, 140, 130)))
    for c in cars: d.ellipse([c["x"] * S - 2, c["y"] * S - 2, c["x"] * S + 2, c["y"] * S + 2], fill=(230, 30, 30))
    d.ellipse([spawn["x"] * S - 5, spawn["y"] * S - 5, spawn["x"] * S + 5, spawn["y"] * S + 5], fill=(255, 220, 0), outline=(0, 0, 0))
    img.save(preview_path)
