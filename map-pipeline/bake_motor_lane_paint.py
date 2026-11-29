"""Bake motor markings without rewriting the world or road deck (Shapely 2.1).

The shipped OSM lanes/oneway/turn tags supply direction and count. The world road
width is the actual *modelled* asphalt width. Numeric OSM widths cap the layout.
Neither lane centres nor the positions of individual dashes are surveyed.
Toronto's pavement markings guidance distinguishes white and yellow traffic lines.
City drawing 421G-2901 documents a 10 cm solid yellow and 10 cm white 3+6 m cycle:
https://www.toronto.ca/legdocs/mmis/2018/te/bgrd/backgroundfile-113319.pdf
Southbound St George left-turn pavement evidence at Bloor and Harbord/Hoskin:
https://www.toronto.ca/legdocs/minutes/council/appa/cc980729/ud9rpt.htm
"""
import json
import math
import argparse
import csv
from collections import defaultdict
from pathlib import Path

import shapely as s
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import substring

from bake_college_cycleways import axis, project

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "game/public"
OUTPUT = ROOT / "game/src/world/motorLanePaint.data.json"
MAJOR = {"primary", "secondary", "tertiary", "primary_link", "secondary_link", "tertiary_link"}


def lines(g):
    if g.geom_type == "LineString" and g.length > .12:
        yield g
    elif hasattr(g, "geoms"):
        for part in g.geoms:
            yield from lines(part)


def flat(coords):
    return [round(v, 2) for pt in coords for v in pt]


def layout(t, r):
    """Order from mapped left to right is backward lanes then forward lanes (+Z south)."""
    total = t.get("lanes", "")
    if not total.isdigit() or int(total) < 1 or t.get("motor_vehicle:lanes"):
        return None
    n = int(total)
    one = t.get("oneway", "no")
    if one in ("yes", "1", "true", "-1"):
        f = 0 if one == "-1" else n
    elif one == "no":
        if "lanes:both_ways" in t:
            return None
        f, b = t.get("lanes:forward"), t.get("lanes:backward")
        if f is not None or b is not None:
            if (f is not None and not f.isdigit()) or (b is not None and not b.isdigit()):
                return None
            f = int(f) if f is not None else n-int(b)
            if b is not None and f+int(b) != n:
                return None
        elif n % 2 == 0:
            f = n//2
        else:
            return None
        if not 0 < f < n:
            return None
    else:
        return None
    try:
        width = min(float(t["width"]), r["w"])
    except (KeyError, ValueError):
        width = r["w"]
    edges = []
    for side in ("left", "right"):
        general = t.get("cycleway") if one == "no" or (side == "left") == (one == "-1") else None
        cycle = t.get("cycleway:"+side, t.get("cycleway:both", general))
        # College's existing buffered tracks extend 2.06 m into the baked deck.
        # Elsewhere a separated track alongside the road is outside the motor carriageway.
        reserve = 2.12 if cycle == "track" and r["n"] == "College Street" else (1.82 if r["n"] == "College Street" else 1.55) if cycle == "lane" else .25
        if t.get("parking:"+side, t.get("parking:both")) == "lane":
            reserve += 2.1
        edges.append(reserve)
    lane = min(3.6, (width-sum(edges))/n)
    lo = (edges[0]-edges[1]-lane*n)/2
    return f, n-f, lo, lane


def track_boundaries(road, width, f, b, lo, lane, rails):
    """At two-metre stations use the mapped pair of streetcar axes as the two
    median lane centres. Fit outer lanes to the remaining deck on their own side.
    The conservative 2.8 m fit threshold is a display decision, not a survey.
    """
    pieces = defaultdict(list)
    current = {}
    def flush(key):
        points = current.pop(key, [])
        if len(points) > 1:
            pieces[key].append(LineString(points).simplify(.018))
    steps = max(1, math.ceil(road.length/2))
    for i in range(steps+1):
        d = road.length*i/steps
        p = road.interpolate(d)
        a = road.interpolate(max(0,d-.4))
        z = road.interpolate(min(road.length,d+.4))
        length = a.distance(z)
        tx,tz = (z.x-a.x)/length,(z.y-a.y)/length
        nx,nz = -tz,tx
        point = lambda off: (p.x+nx*off,p.y+nz*off)
        cut = LineString([point(-width/2),point(width/2)])
        offsets = []
        for j in rails.query(cut, predicate="intersects"):
            rail = rails.geometries[j]
            hit = rail.intersection(cut)
            if hit.geom_type != "Point":
                continue
            along = rail.project(hit)
            a,z = rail.interpolate(max(0,along-.5)),rail.interpolate(min(rail.length,along+.5))
            if abs((z.x-a.x)*tx+(z.y-a.y)*tz) < .92*a.distance(z):
                continue
            off = (hit.x-p.x)*nx+(hit.y-p.y)*nz
            if all(abs(off-other) > .15 for other in offsets):
                offsets.append(off)
        offsets.sort()
        at = {}
        if len(offsets) == 2 and 2.5 <= offsets[1]-offsets[0] <= 4.5:
            mid = sum(offsets)/2
            at[b] = mid
            for count,sign,edge,track in ((b,-1,lo,offsets[0]),(f,1,lo+lane*(f+b),offsets[1])):
                available = sign*(edge-mid)
                if count != 2 or available < 5.6:
                    continue
                stripe = max(available/2, sign*(track-mid)+1.10)
                if available-stripe >= 2.8:
                    at[b+sign] = mid+sign*stripe
        for key in list(current):
            if key not in at:
                flush(key)
        for key,off in at.items():
            current.setdefault(key,[]).append(point(off))
    for key in list(current):
        flush(key)
    return pieces


def build(world, raw, street):
    roads = world["roads"]
    axes = [axis(r) for r in roads]
    road_tree = s.STRtree(axes)
    extent = box(0, 0, world["w"], world["h"])
    by_name = defaultdict(list)
    for way in raw["elements"]:
        t = way.get("tags", {})
        if way["type"] == "way" and t.get("name") and "highway" in t and "geometry" in way:
            by_name[t["name"]].append((way, project(way["geometry"],world["geo"])))
    masks = []
    for x,z,a,w in street["crossings"]:
        dx,dz = -math.sin(a)*(w/2+1),math.cos(a)*(w/2+1)
        masks.append(LineString([(x-dx,z-dz),(x+dx,z+dz)]).buffer(2.45))
    # Offset rails are painted 0.72 m from the track axis. Keep both railheads clear.
    rail_axes = [LineString(zip(p[::2],p[1::2])) for p in world["rails"]]
    rail_tree = s.STRtree(rail_axes)
    masks.extend(rail.buffer(1.08) for rail in rail_axes)
    masks_tree = s.STRtree(masks)
    output = []
    for i,(r,road) in enumerate(zip(roads,axes)):
        name = r.get("n")
        if not name or r["k"] == "service" or not road.length:
            continue
        probes = [road.interpolate(p, normalized=True) for p in (0,.25,.5,.75,1)]
        candidates = [(w,g) for w,g in by_name[name] if w["tags"]["highway"] == r["k"]
                      and all(g.distance(p) < .16 for p in probes)]
        if len(candidates) != 1:
            continue
        way,source = candidates[0]
        t = way["tags"]
        cross = layout(t,r)
        if cross is None:
            continue
        f,b,lo,lane = cross
        record = dict(street=name, wayId=way["id"], axis=r["p"], deckWidth=r["w"], forward=f, backward=b,
                      tags={k:v for k,v in t.items() if k in ("highway","width","source:width","oneway","lane_markings",
                            "lanes","embedded_rails:lanes","bus_lanes") or k.startswith(("lanes:", "turn:lanes","cycleway","parking:"))},
                      features=[])
        if t.get("lane_markings") == "no" or (f+b == 1 and (r["k"] in ("residential","unclassified") or t.get("oneway") == "-1")):
            output.append(record)
            continue
        # A two-lane residential count alone does not establish a painted centreline.
        if f+b < 2 or (f and b and f+b == 2 and r["k"] not in MAJOR and t.get("lane_markings") != "yes"):
            continue
        region = road.buffer(r["w"]/2+.3)
        obstacles = [masks[j] for j in masks_tree.query(region, predicate="intersects")]
        junctions = []
        for j in road_tree.query(region.buffer(13)):
            if i == j:
                continue
            other = axes[j]
            if roads[j].get("n") == name:
                # A continuous same-name way split has no junction envelope; a
                # carriageway fork with three incident same-name arms does.
                for end in (road.coords[0],road.coords[-1]):
                    point = Point(end)
                    if other.distance(point) < .15 and sum(roads[k].get("n") == name for k in
                            road_tree.query(point.buffer(.15),predicate="intersects")) > 2:
                        obstacles.append(point.buffer(max(r["w"],roads[j]["w"])/2+.5))
                continue
            gap = other.buffer(roads[j]["w"]/2+.75)
            if gap.intersects(region):
                obstacles.append(gap)
                if roads[j].get("n") and roads[j]["k"] not in ("service","living_street"):
                    junctions.append((roads[j]["n"],other))
        clear = extent.difference(s.union_all(obstacles))
        if source.project(probes[-1]) < source.project(probes[0]):
            road = road.reverse()
        strokes = defaultdict(list)
        tram = (name == "College Street" and f and b and
                t.get("embedded_rails:lanes", "").split("|").count("tram") == 2)
        fitted = track_boundaries(road,r["w"],f,b,lo,lane,rail_tree) if tram else {}
        for boundary in range(1,f+b):
            centre = boundary == b and f and b
            offset = lo+boundary*lane
            if tram:
                stripes = fitted.get(boundary, [])
            elif lane < 2.45 and (not centre or abs(offset) > .4):
                continue
            else:
                stripes = [road.offset_curve(offset,join_style="round") if abs(offset)>1e-7 else road]
            for stripe in stripes:
                if stripe.geom_type != "LineString" or stripe.is_empty:
                    continue
                for run in lines(stripe.intersection(clear)):
                    if tram and not centre and run.length < 6:
                        continue
                    if centre:
                        strokes["centre"].append(flat(run.coords))
                        continue
                    # World phase follows the dominant street axis, with continuous
                    # arc length through curves and no phase reset at a crossing cut.
                    d0,d1 = sorted(stripe.project(Point(pt)) for pt in (run.coords[0],run.coords[-1]))
                    a,z = stripe.coords[0]
                    dx,dz = stripe.coords[-1][0]-a,stripe.coords[-1][1]-z
                    phase = (math.copysign(1,dx)*a if abs(dx)>abs(dz) else math.copysign(1,dz)*z)
                    for k in range(math.floor((d0+phase)/9),math.floor((d1+phase)/9)+1):
                        start = k*9-phase
                        u,v = max(start,d0),min(start+3,d1)
                        if v-u > .12:
                            strokes["divider"].append(flat(substring(stripe,u,v).coords))
        # Only the two City-documented southbound St George approaches and a
        # matching OSM dedicated left-turn tag qualify for a symbolic arrow.
        if name == "St. George Street" and lane >= 2.45:
            for forward,count in ((True,f),(False,b)):
                if count < 2 or t.get("turn:lanes:"+("forward" if forward else "backward"),"").split("|")[0] != "left":
                    continue
                travel = road if forward else road.reverse()
                end = Point(travel.coords[-1])
                if travel.coords[-1][1] <= travel.coords[0][1] or not any(st in
                        ("Bloor Street West","Hoskin Avenue","Harbord Street") and other.distance(end)<1 for st,other in junctions):
                    continue
                off = lo+(b+.5 if forward else b-.5)*lane
                path = travel.offset_curve(off if forward else -off)
                if path.geom_type != "LineString" or path.length < 16:
                    continue
                for back in range(12,min(32,int(path.length)-3)):
                    p = path.interpolate(path.length-back)
                    q = path.interpolate(path.length-back+1)
                    ang = math.atan2(q.y-p.y,q.x-p.x)
                    # Metres along travel, then towards the driver's right.
                    shape = [(-1.7,-.12),(.35,-.12),(.7,-.24),(.87,-.43),(.58,-.43),
                             (1.18,-1.03),(1.72,-.40),(1.35,-.42),(1.02,-.04),(.55,.13),(-1.7,.13)]
                    poly = Polygon([(p.x+u*math.cos(ang)-v*math.sin(ang),p.y+u*math.sin(ang)+v*math.cos(ang)) for u,v in shape])
                    if clear.covers(poly.buffer(.15)):
                        strokes["turn-arrow"].append(flat(poly.exterior.coords))
                        break
        record["features"] = [dict(kind=k,runs=v) for k,v in strokes.items() if v]
        output.append(record)
    return output


def write_ranges(ways, path):
    """Report both geometry registration ends and the outermost actual paint points."""
    with path.open("w",newline="",encoding="utf-8-sig") as file:
        writer = csv.writer(file)
        writer.writerow(["street","osm_way","from_x","from_z","to_x","to_z","model_deck_m",
                         "forward_lanes","backward_lanes","kind","paint_runs","paint_line_m",
                         "marking_area_m2","first_mark_x","first_mark_z","last_mark_x","last_mark_z"])
        for way in sorted(ways,key=lambda w:(w["street"],w["wayId"])):
            road = LineString(zip(way["axis"][::2],way["axis"][1::2]))
            row = [way["street"],way["wayId"],*road.coords[0],*road.coords[-1],
                   way["deckWidth"],way["forward"],way["backward"]]
            if not way["features"]:
                writer.writerow(row+["suppressed",0,0,0,"","","",""])
            for feature in way["features"]:
                runs = [LineString(zip(p[::2],p[1::2])) for p in feature["runs"]]
                pts = sorted((p for run in runs for p in run.coords),key=lambda p:road.project(Point(p)))
                length = sum(run.length for run in runs)
                filled = feature["kind"] == "turn-arrow"
                area = sum(Polygon(run).area for run in runs) if filled else length*.1
                writer.writerow(row+[feature["kind"],len(runs),"" if filled else round(length,2),
                                     round(area,3),*pts[0],*pts[-1]])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ranges",type=Path,help="Also write per-way paint extents to this CSV")
    args = parser.parse_args()
    def read(path):
        return json.loads(path.read_bytes())
    ways = build(read(PUBLIC/"world.json"),read(ROOT/"map-pipeline/raw/osm_wide.json"),read(PUBLIC/"street.json"))
    rows = [json.dumps(r,ensure_ascii=False,separators=(",",":"),allow_nan=False) for r in ways]
    OUTPUT.write_text('{"v":1,"ways":[\n'+",\n".join(rows)+"\n]}\n",encoding="utf-8",newline="\n")
    if args.ranges:
        write_ranges(ways,args.ranges)
    print(f"{len(ways)} registered road sections, {sum(len(f['runs']) for w in ways for f in w['features'])} paint runs")
