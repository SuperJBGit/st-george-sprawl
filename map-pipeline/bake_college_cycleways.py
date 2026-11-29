"""Bake College Street paint into game/src/fp/collegeCycleways.data.ts (Shapely 2.1).

Uses the local osm_wide, world and street JSON files. Widths of cycle facilities
and stencil spacing are display estimates. Side and facility type are OSM tags.
City context: https://www.toronto.ca/services-payments/streets-parking-transportation/cycling-in-toronto/torontos-cycling-infrastructure/
"""
import json
import math
from pathlib import Path

import shapely as s
from shapely.geometry import LineString, Point, box


ROOT = Path(__file__).resolve().parents[1]
GAME = ROOT / "game"
NAME = "College Street"


def axis(record):
    return LineString(zip(record["p"][::2], record["p"][1::2]))


def project(nodes, geo):
    c, sn = math.cos(-geo["theta"]), math.sin(-geo["theta"])
    points = []
    for node in nodes:
        e = (node["lon"] - geo["lon0"]) * geo["mx"]
        z = (geo["lat0"] - node["lat"]) * geo["my"]
        points.append((e*c-z*sn-geo["x0"], e*sn+z*c-geo["y0"]))
    return LineString(points)


def gaps(world, crossings, region):
    def nearby(records):
        for r in records:
            geom = axis(r)
            if geom.intersects(region):
                yield r, geom

    # MapPainter draws the two rail heads 0.72 m off each rail centreline.
    masks = [g.buffer(1.1) for _, g in nearby({"p": p} for p in world["rails"])]
    for r, g in nearby(world["roads"]):
        if r.get("n") != NAME:
            masks.append(g.buffer(r["w"]/2 + .5))
    for r, g in nearby(world["paths"]):
        masks.append(g.buffer(r["w"]/2 + .2))
    for x, z, a, w in crossings:
        if region.covers(Point(x,z)):
            dx, dz = -math.sin(a)*(w/2+1), math.cos(a)*(w/2+1)
            masks.append(LineString([(x-dx,z-dz),(x+dx,z+dz)]).buffer(2.1))
    return s.union_all(masks)


def lines(geometry):
    if geometry.geom_type == "LineString" and geometry.length > .5:
        yield geometry
    elif hasattr(geometry, "geoms"):
        for part in geometry.geoms:
            yield from lines(part)


def extract(world, raw, street):
    roads = [r for r in world["roads"] if r.get("n") == NAME]
    ways = [(way, project(way["geometry"],world["geo"])) for way in raw["elements"]
            if way["type"] == "way" and way.get("tags",{}).get("name") == NAME
            and "highway" in way["tags"]]
    region = s.union_all([axis(r).envelope for r in roads]).envelope.buffer(30)
    mask = gaps(world,street["crossings"],region)
    extent = box(0,0,world["w"],world["h"])
    paint, symbols = [], []
    stripe_clear = mask.buffer(.15)
    symbol_clear = mask.buffer(1.55)
    for r in roads:
        road = axis(r)
        # A clipped road can be much shorter than its source way. Sample its
        # interior as well as its endpoints to distinguish close parallel ways.
        probes = [road.interpolate(t,normalized=True) for t in (0,.25,.5,.75,1)]
        error, _, way, source = min((max(p.distance(g) for p in probes),w["id"],w,g) for w,g in ways)
        if error > .25:
            raise ValueError(f"Unmatched College Street centreline at {road.coords[0]} ({error:.2f} m)")
        if source.project(probes[0]) > source.project(probes[-1]):
            road = road.reverse()
        tags = way["tags"]
        one = tags.get("oneway", "no")
        for side, sign in (("right",1),("left",-1)):
            default = tags.get("cycleway") if one=="no" or (side=="left")==(one=="-1") else None
            kind = tags.get("cycleway:"+side,tags.get("cycleway:both",default))
            if kind not in ("track","lane"):
                continue
            advisory = tags.get("cycleway:"+side+":lane",tags.get("cycleway:both:lane")) == "advisory"
            style = "advisory" if advisory else kind
            # +Z points south, so GEOS positive offsets are on the mapped right.
            # Track buffer is represented by two narrow painted boundary lines.
            for inset in ([1.72,2.06] if kind=="track" else [1.72]):
                stripe = road.offset_curve(sign*(r["w"]/2-inset),join_style="round")
                for run in lines(stripe.intersection(extent).difference(stripe_clear)):
                    flat = [round(n,2) for p in run.coords for n in p]
                    paint.append([way["id"],side,style,flat])
            centre = road.offset_curve(sign*(r["w"]/2-.90),join_style="round")
            against = one=="-1" or (one=="no" and side=="left")
            if against:
                centre = centre.reverse()
            for run in lines(centre.intersection(extent).difference(symbol_clear)):
                if run.length < 16:
                    continue
                count = max(1, round(run.length / 52))
                for j in range(count):
                    d = run.length*(j+.5)/count
                    p, a, b = (run.interpolate(d+k) for k in (0,-.4,.4))
                    symbols.append([round(p.x,2),round(p.y,2),round(math.atan2(b.y-a.y,b.x-a.x),4)])
    return paint, symbols


if __name__ == "__main__":
    def load(path):
        return json.loads(path.read_bytes())
    paint, symbols = extract(load(GAME/"public/world.json"),load(ROOT/"map-pipeline/raw/osm_wide.json"),
                             load(GAME/"public/street.json"))
    def rows(items):
        return ",\n".join("  "+json.dumps(row,separators=(",",":")) for row in items)
    target = GAME/"src/fp/collegeCycleways.data.ts"
    target.write_text("// Generated by bake_college_cycleways.py. Map data © OpenStreetMap contributors (ODbL).\n"
                      "export const boundaries: [number,'left'|'right','track'|'lane'|'advisory',number[]][] = [\n"
                      + rows(paint) + "\n];\nexport const symbols: [number,number,number][] = [\n"
                      + rows(symbols) + "\n];\n",encoding="utf-8",newline="\n")
    print(f"{len(paint)} boundary runs, {len(symbols)} bicycle stencils")
