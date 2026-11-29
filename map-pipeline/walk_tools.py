"""Helpers for the Street View walk.

  python walk_tools.py route "St. George Street" [step_m]
      -> one line per stop: lat lon heading_along_street heading_left heading_right
  python walk_tools.py identify LAT LON HEADING [max_m]
      -> the first building the view ray hits: name, address, OSM id, type, distance
  python walk_tools.py around LAT LON [radius_m]
      -> every building within radius, with the compass heading to look at its centre

Uses the raw OSM download (raw/osm_wide.json). Headings are compass degrees (0 = north, clockwise).
"""
import json, math, sys, os
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import linemerge, polygonize, unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
els = json.load(open(os.path.join(HERE, "raw", "osm_wide.json"), encoding="utf-8"))["elements"]
LAT0 = 43.6622
MX, MY = 111320 * math.cos(math.radians(LAT0)), 110540

def xy(lat, lon): return ((lon + 79.3958) * MX, (lat - LAT0) * MY)          # east, north metres
def ll(x, y): return (LAT0 + y / MY, -79.3958 + x / MX)
def hd(dx, dy): return (math.degrees(math.atan2(dx, dy)) + 360) % 360       # compass heading of (east, north)

def buildings():
    out = []
    for e in els:
        t = e.get("tags", {})
        if "building" not in t: continue
        try:
            if e["type"] == "way" and len(e.get("geometry", [])) >= 4:
                poly = Polygon([xy(p["lat"], p["lon"]) for p in e["geometry"]]).buffer(0)
            elif e["type"] == "relation":
                lines = [LineString([xy(p["lat"], p["lon"]) for p in m["geometry"]]) for m in e.get("members", []) if m.get("role") == "outer" and len(m.get("geometry", [])) >= 2]
                ps = list(polygonize(unary_union(lines)))
                if not ps: continue
                poly = unary_union(ps)
            else: continue
        except Exception:
            continue
        addr = " ".join(x for x in [t.get("addr:housenumber"), t.get("addr:street")] if x)
        out.append({"poly": poly, "name": t.get("name", ""), "addr": addr, "id": f"{e['type']}/{e['id']}", "type": t.get("building"),
                    "op": t.get("operator", "")})
    return out

cmd = sys.argv[1]
if cmd == "route":
    name, step = sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 20
    lines = [LineString([xy(p["lat"], p["lon"]) for p in e["geometry"]]) for e in els
             if e["type"] == "way" and e.get("tags", {}).get("name") == name and "highway" in e.get("tags", {}) and e["tags"].get("highway") not in ("footway", "cycleway")]
    merged = linemerge(unary_union(lines))
    segs = list(merged.geoms) if hasattr(merged, "geoms") else [merged]
    segs.sort(key=lambda l: -l.length)
    for si, l in enumerate(segs[:3]):
        print(f"# segment {si}: {l.length:.0f} m")
        d = 0.0
        while d <= l.length:
            a, b = l.interpolate(max(0, d - 2)), l.interpolate(min(l.length, d + 2))
            h = hd(b.x - a.x, b.y - a.y)
            q = l.interpolate(d)
            la, lo = ll(q.x, q.y)
            print(f"{la:.6f} {lo:.6f} along={h:.0f} left={(h - 90) % 360:.0f} right={(h + 90) % 360:.0f}")
            d += step
elif cmd == "identify":
    lat, lon, heading = float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4])
    maxd = float(sys.argv[5]) if len(sys.argv) > 5 else 80
    x, y = xy(lat, lon)
    hits = []
    for spread in (0, -6, 6, -12, 12):          # a small fan so narrow gaps don't miss
        a = math.radians(heading + spread)
        hits.append(LineString([(x, y), (x + math.sin(a) * maxd, y + math.cos(a) * maxd)]))
    B = buildings()
    found = {}
    for ray in hits:
        bestd, bestb = None, None
        for b in B:
            if not ray.intersects(b["poly"]): continue
            d = Point(x, y).distance(ray.intersection(b["poly"]))
            if bestd is None or d < bestd: bestd, bestb = d, b
        if bestb is not None and bestb["id"] not in found: found[bestb["id"]] = (bestd, bestb)
    if not found: print("nothing within", maxd, "m")
    for d, b in sorted(found.values(), key=lambda t: t[0]):
        print(f"{d:5.1f} m  {b['name'] or '(no name)'} | {b['addr'] or '-'} | {b['id']} | {b['type']} | {b['op']}")
elif cmd == "sides":
    # one viewpoint per facade: `python walk_tools.py sides "Building Name" [dist_m]`
    name = sys.argv[2]
    dist = float(sys.argv[3]) if len(sys.argv) > 3 else 25
    from shapely.geometry.polygon import orient
    from shapely.ops import unary_union as uu
    bs = [b for b in buildings() if b["name"] == name]
    if not bs: print("no building named", name); sys.exit(1)
    poly = uu([b["poly"] for b in bs]).simplify(1.5)
    polys = list(poly.geoms) if hasattr(poly, "geoms") else [poly]
    big = orient(max(polys, key=lambda p: p.area), 1.0)
    cs = list(big.exterior.coords)
    compass = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
    for (x1, y1), (x2, y2) in zip(cs, cs[1:]):
        L = math.hypot(x2 - x1, y2 - y1)
        if L < 12: continue
        nx, ny = (y2 - y1) / L, -(x2 - x1) / L          # outward for CCW rings
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        vx, vy = mx + nx * dist, my + ny * dist
        face = hd(nx, ny)
        la, lo = ll(vx, vy)
        print(f"{compass[int((face + 22.5) // 45) % 8]:>2} facade {L:5.1f} m | view from {la:.6f} {lo:.6f} heading {(face + 180) % 360:3.0f}")
elif cmd == "earth":
    # Google Earth web views of a building from every side:
    #   python walk_tools.py earth "Building Name" [height_m]
    # one view square-on to each facade >= 12 m, plus the four diagonals; target = mid-height of the building
    name = sys.argv[2]
    from shapely.geometry.polygon import orient
    from shapely.ops import unary_union as uu
    bs = [b for b in buildings() if b["name"] == name]
    if not bs: print("no building named", name); sys.exit(1)
    poly = uu([b["poly"] for b in bs])
    big = max(poly.geoms, key=lambda q: q.area) if hasattr(poly, "geoms") else poly
    ht = float(sys.argv[3]) if len(sys.argv) > 3 else 25.0
    c = big.centroid
    minx, miny, maxx, maxy = big.bounds
    D = max(maxx - minx, maxy - miny)
    GROUND = 106.7                                   # campus ground, m above sea level (City SURF_ELEV)
    dist = 1.25 * D + 1.6 * ht
    la, lo = ll(c.x, c.y)
    views = []
    ring = list(orient(big.simplify(1.5), 1.0).exterior.coords)
    compass = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
    seen_dirs = set()
    for (x1, y1), (x2, y2) in zip(ring, ring[1:]):
        L = math.hypot(x2 - x1, y2 - y1)
        if L < 12: continue
        face = hd((y2 - y1) / L, -(x2 - x1) / L)
        label = compass[int((face + 22.5) // 45) % 8]
        if label in seen_dirs: continue
        seen_dirs.add(label)
        views.append((f"{label} facade", (face + 180) % 360, 72))
    for h, lab in [(45, "from SW"), (135, "from NW"), (225, "from NE"), (315, "from SE")]:
        views.append((f"diagonal {lab}", h, 60))
    for lab, h, t in views:
        print(f"{lab:18} https://earth.google.com/web/@{la:.6f},{lo:.6f},{GROUND + ht / 2:.1f}a,{dist:.0f}d,35y,{h:.0f}h,{t}t,0r")
elif cmd in ("seen", "annotate"):
    # Which facades a photo actually shows (geometry, not labels).
    #   python walk_tools.py seen LAT LON HEADING FOV        -> table for one photo
    #   python walk_tools.py annotate                         -> adds "facades_seen" to every log row
    from shapely.geometry.polygon import orient
    B = buildings()
    for b in B:
        p = b["poly"]
        p = max(p.geoms, key=lambda q: q.area) if hasattr(p, "geoms") else p
        b["ring"] = list(orient(p.simplify(0.5), 1.0).exterior.coords)
    compass = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]

    def seen(lat, lon, heading, fov, maxd=150):
        x, y = xy(lat, lon)
        cand = [b for b in B if b["poly"].distance(Point(x, y)) < maxd]
        hits = {}
        n = max(8, int(fov))
        for i in range(n + 1):
            a = math.radians(heading - fov / 2 + fov * i / n)
            dx, dy = math.sin(a), math.cos(a)
            best = None
            for b in cand:
                r = b["ring"]
                for k in range(len(r) - 1):
                    (x1, y1), (x2, y2) = r[k], r[k + 1]
                    ex, ey = x2 - x1, y2 - y1
                    den = dx * ey - dy * ex
                    if abs(den) < 1e-9: continue
                    t = ((x1 - x) * ey - (y1 - y) * ex) / den
                    u = ((x1 - x) * dy - (y1 - y) * dx) / den
                    if t > 0.5 and 0 <= u <= 1 and (best is None or t < best[0]):
                        best = (t, b, k, ex, ey)
            if not best: continue
            t, b, k, ex, ey = best
            L = math.hypot(ex, ey)
            nx, ny = ey / L, -ex / L                       # outward normal (CCW rings)
            inc = math.degrees(math.acos(max(-1, min(1, -(dx * nx + dy * ny)))))
            key = (b["id"], k)
            h = hits.setdefault(key, {"b": b, "k": k, "rays": 0, "inc": 0, "d": 0, "face": compass[int((hd(nx, ny) + 22.5) // 45) % 8], "len": L})
            h["rays"] += 1; h["inc"] += inc; h["d"] += t
        out = []
        for h in sorted(hits.values(), key=lambda h: -h["rays"]):
            share = h["rays"] / (n + 1)
            if share < 0.04: continue
            inc = h["inc"] / h["rays"]
            out.append({"building": h["b"]["name"] or h["b"]["addr"] or h["b"]["id"], "osm_id": h["b"]["id"], "facade": h["face"],
                        "edge_m": round(h["len"], 1), "frame_share": round(share, 2), "view": "front-on" if inc < 30 else ("oblique" if inc < 60 else "raking"),
                        "angle_deg": round(inc), "dist_m": round(h["d"] / h["rays"])})
        return out

    if cmd == "seen":
        for r in seen(*map(float, sys.argv[2:6])):
            print(f"{r['frame_share']:4.0%} {r['facade']:>2} facade of {r['building']} ({r['edge_m']} m edge) - {r['view']} {r['angle_deg']} deg, {r['dist_m']} m")
    else:
        log = os.path.join(HERE, "reference", "walk", "log.jsonl")
        rows = [json.loads(l) for l in open(log, encoding="utf-8") if l.strip()]
        for r in rows:
            if r.get("pano_lat") and r.get("heading") is not None:
                r["facades_seen"] = seen(r["pano_lat"], r["pano_lon"], float(r["heading"]), float(r.get("fov") or 75))
                main = r["facades_seen"][0] if r["facades_seen"] else None
                r["label_check"] = ("ok" if main and main["building"] == r.get("building") else
                                    ("streetscape" if r.get("building") == "streetscape" else
                                     f"MISMATCH: centre of frame is {main['building'] if main else 'nothing'}"))
        open(log, "w", encoding="utf-8").write("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows))
        for r in rows:
            fs = "; ".join(f"{f['facade']} {f['building'][:28]} {f['frame_share']:.0%} {f['view']}" for f in r.get("facades_seen", [])[:4])
            print(f"[{r.get('label_check', '?')[:40]:40}] {r.get('building', '')[:30]:30} h{r.get('heading')} | {fs}")
elif cmd == "around":
    lat, lon = float(sys.argv[2]), float(sys.argv[3])
    r = float(sys.argv[4]) if len(sys.argv) > 4 else 60
    x, y = xy(lat, lon)
    for b in sorted(buildings(), key=lambda b: b["poly"].distance(Point(x, y))):
        d = b["poly"].distance(Point(x, y))
        if d > r: break
        c = b["poly"].centroid
        print(f"{d:5.1f} m  look {hd(c.x - x, c.y - y):3.0f}  {b['name'] or '(no name)'} | {b['addr'] or '-'} | {b['id']} | {b['type']}")
