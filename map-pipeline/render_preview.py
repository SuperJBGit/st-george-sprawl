"""Render OSM campus data to a top-down preview PNG at 1 px = 1 m (scale arg)."""
import json, math, sys, collections
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
PX_PER_M = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
S, W, N, E = 43.6545, -79.4065, 43.6725, -79.3855
lat0 = (S + N) / 2
MX = 111320 * math.cos(math.radians(lat0))  # metres per degree lon
MY = 110540                                  # metres per degree lat
Wm, Hm = (E - W) * MX, (N - S) * MY
img = Image.new("RGB", (int(Wm * PX_PER_M), int(Hm * PX_PER_M)), (226, 222, 210))
d = ImageDraw.Draw(img)

def xy(g):
    return [((p["lon"] - W) * MX * PX_PER_M, (N - p["lat"]) * MY * PX_PER_M) for p in g]

els = json.load(open(src, encoding="utf-8"))["elements"]
ways = [e for e in els if e["type"] == "way" and "geometry" in e]

# green
for e in ways:
    t = e["tags"]
    if t.get("leisure") or t.get("landuse") == "grass":
        col = (120, 160, 90) if t.get("leisure") in ("pitch", "track", "stadium") else (150, 190, 120)
        if len(e["geometry"]) > 2: d.polygon(xy(e["geometry"]), fill=col)

ROAD = {"primary": 16, "primary_link": 10, "secondary": 13, "tertiary": 11, "residential": 9,
        "unclassified": 8, "living_street": 7, "service": 5, "pedestrian": 6}
# sidewalks / paths
for e in ways:
    hw = e["tags"].get("highway")
    if hw in ("footway", "pedestrian", "steps", "cycleway", "path") and e["tags"].get("indoor") != "yes":
        d.line(xy(e["geometry"]), fill=(205, 200, 185), width=max(1, int(2 * PX_PER_M)))
# roads
for hw_order in ["service", "unclassified", "living_street", "residential", "tertiary", "secondary", "primary_link", "primary"]:
    for e in ways:
        if e["tags"].get("highway") == hw_order and e["tags"].get("tunnel") != "yes":
            d.line(xy(e["geometry"]), fill=(70, 72, 78), width=int(ROAD[hw_order] * PX_PER_M), joint="curve")
# streetcar tracks
for e in ways:
    if e["tags"].get("railway") == "tram":
        d.line(xy(e["geometry"]), fill=(200, 60, 60), width=max(1, int(1.5 * PX_PER_M)))

# buildings
uni = 0
labels = []
for e in els:
    t = e.get("tags", {})
    if "building" not in t or t["building"] in ("bridge", "roof"): continue
    is_uni = "University of Toronto" in t.get("operator", "") or t["building"] in ("university", "college") or "college" in t
    fill = (60, 90, 150) if is_uni else (150, 140, 130)
    uni += is_uni
    polys = []
    if e["type"] == "way" and "geometry" in e: polys = [e["geometry"]]
    elif e["type"] == "relation":
        polys = [m["geometry"] for m in e.get("members", []) if m.get("role") == "outer" and "geometry" in m]
    for g in polys:
        if len(g) > 2:
            pts = xy(g); d.polygon(pts, fill=fill, outline=(30, 30, 30))
    if is_uni and t.get("building_code") and polys:
        pts = xy(polys[0]); cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
        labels.append((cx, cy, t["building_code"]))

try: font = ImageFont.truetype("arialbd.ttf", max(9, int(11 * PX_PER_M)))
except OSError: font = ImageFont.load_default()
for cx, cy, code in labels:
    d.text((cx, cy), code, fill=(255, 255, 255), font=font, anchor="mm", stroke_width=2, stroke_fill=(20, 30, 60))

# subway stations
for e in els:
    if e["type"] == "node" and e.get("tags", {}).get("railway") == "station":
        x, y = xy([e])[0]; r = 9 * PX_PER_M
        d.ellipse([x - r, y - r, x + r, y + r], fill=(250, 200, 0), outline=(0, 0, 0), width=2)
        d.text((x + r + 3, y), e["tags"].get("name", ""), fill=(0, 0, 0), font=font, anchor="lm", stroke_width=2, stroke_fill=(255, 255, 255))

d.text((8, img.height - 8), "Map data (c) OpenStreetMap contributors, ODbL", fill=(0, 0, 0), font=font, anchor="ld")
img.save(out)
print(f"{img.width}x{img.height}px, {Wm:.0f}m x {Hm:.0f}m, uni buildings {uni}, coded {len(labels)}")
