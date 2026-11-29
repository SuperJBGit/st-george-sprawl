"""Place lighting and traffic fixtures at individual mapped supports."""
import json
import math
from collections import Counter, defaultdict

from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

from bake_trees import paved_areas, polygon

PED, COMBINED, ROAD, SIGNAL = 6004, 6005, 6006, 6008
# Visible support groups on the 2025 College orthophoto. The association to
# an incoming way is a primary-head estimate for this skewed intersection.
COLLEGE_PRIMARY = {129277: 446790437, 129283: 249842977, 129289: 4652034}


def line_of(row):
    return LineString(list(zip(row["p"][::2], row["p"][1::2])))


def to_line(line, pt):
    nearest = line.interpolate(line.project(pt))
    return math.atan2(nearest.y - pt.y, nearest.x - pt.x)


def signal_approaches(sites, ways, project, controls):
    """Arrivals along current OSM motor ways. Each tangent points WITH incoming traffic."""
    roads = []
    junction_links = defaultdict(set)
    for way in ways:
        t = way.get("tags", {})
        if (way["type"] != "way" or t.get("highway") not in
                ("primary", "secondary", "tertiary", "residential", "unclassified",
                 "living_street", "primary_link", "secondary_link", "tertiary_link")
                or t.get("tunnel") in ("yes", "building_passage") or t.get("bridge") == "yes"
                or t.get("area") == "yes" or t.get("access") == "private"):
            continue
        coords = [(p["lat"], p["lon"]) for p in way["geometry"]]
        line = LineString([project(*ll) for ll in coords])
        for i, ll in enumerate(coords):
            if ll in controls:
                if i:
                    junction_links[ll].add(coords[i-1])
                if i+1 < len(coords):
                    junction_links[ll].add(coords[i+1])
        oneway = t.get("oneway", "yes" if t.get("junction") == "roundabout" else "no")
        signs = (-1,) if oneway == "-1" else (1,) if oneway in ("1", "true", "yes") else (1, -1)
        roads.append((line, signs, way["id"]))
    index = STRtree([r[0] for r in roads])
    junctions = [Point(project(*ll)) for ll, links in junction_links.items() if len(links) >= 3]
    result = defaultdict(list)
    registered = []
    for site, center in sites:
        # Operating-site points can sit several metres along one arm of a
        # skew junction. Use a nearby mapped control shared by >=3 road links.
        if junctions:
            control = min(junctions, key=center.distance)
            if center.distance(control) <= 12:
                center = control
        registered.append((site, center))
        for i in index.query(center, predicate="dwithin", distance=6):
            line, signs, way_id = roads[i]
            station = line.project(center)
            q = line.interpolate(station)
            for sign in signs:
                # The upstream sample must exist on this side of the junction.
                offset = min(line.length, max(0, station - sign * 12))
                upstream = line.interpolate(offset)
                span = q.distance(upstream)
                if span >= 5:
                    result[site].append((q, (q.x-upstream.x)/span, (q.y-upstream.y)/span, way_id))
    return registered, result


def signal_heads(poles, sites, approaches):
    """Select at most one supported far-right primary per incoming direction and site."""
    candidates = defaultdict(list)
    site_index = STRtree([p for _, p in sites])
    for key, kind, pt in poles:
        if kind not in (COMBINED, SIGNAL) or not sites:
            continue
        i = int(site_index.nearest(pt))
        site, center = sites[i]
        if center.distance(pt) > 30:
            continue
        for q, dx, dz, way_id in approaches[site]:
            sx, sz = pt.x-q.x, pt.y-q.y
            forward, right = sx*dx + sz*dz, -sx*dz + sz*dx
            if site == "0827":
                if COLLEGE_PRIMARY.get(key) != way_id or not (-3 <= forward <= 25 and 2 <= right <= 20):
                    continue
            elif not (2 <= forward <= 22 and 2 <= right <= 18):
                continue
            # Far-right primary faces the upstream driver. The arm aims left
            # from the anchor toward the approaching lane, independently of the face.
            arm = math.atan2(-dx, dz)
            reach = min(6.5, max(1.2, right - 2))
            face = math.atan2(-dz, -dx)
            score = abs(right-7) + .4*abs(forward-8) + q.distance(center)
            candidates[site].append((score, key, face, arm, reach, way_id))
    selected = {}
    for site, options in sorted(candidates.items()):
        faces = []
        for _, key, face, arm, reach, way_id in sorted(options):
            if key in selected or any(math.cos(face-f) > math.cos(math.radians(30)) for f in faces):
                continue
            selected[key] = (arm, reach, face, site, way_id)
            faces.append(face)
    return selected


def bake_fixtures(els, world, massing, project, raw, audit_path=None):
    data = json.loads((raw/"toronto-fixture-points.json").read_text(encoding="utf8"))
    wide = json.loads((raw/"osm_wide.json").read_text(encoding="utf8"))["elements"]
    def position(lon, lat):
        return Point([round(v, 2) for v in project(lat, lon)])

    outlines, plazas = paved_areas(world, project, raw)
    roads = [(line_of(r), r) for r in world["roads"] if tuple(r["p"]) not in outlines]
    street = [(line, r["w"]) for line, r in roads if r["k"] != "service"]
    road_index = STRtree([line for line, _ in street])
    paths = [line_of(p) for p in world["paths"] if tuple(p["p"]) not in outlines]
    walk_index = STRtree(paths + plazas)
    obstacles = [polygon(b["r"]) for b in world["buildings"] + massing["parts"]]
    obstacles.extend(polygon(g["r"]) for g in world["greens"] if g["k"] == "pitch")
    obstacles.extend(line.buffer(max(.3, r["w"]/2-.75)) for line, r in roads)
    blocked = STRtree(obstacles)
    zones = json.loads((raw/"campus-tree-review.json").read_text(encoding="utf8"))
    rebuilt = [Polygon([project(lat, lon) for lon, lat in zones[k]["polygon_lonlat"]])
               for k in ("front", "hart")]
    field = next(e for e in wide if e["type"] == "way" and e["id"] == 890560465)
    field_lights = Polygon([project(v["lat"], v["lon"]) for v in field["geometry"]]).buffer(8)

    stats, audit = Counter(), []
    lamps, signals = [], []
    def log(src, key, result, **detail):
        stats[src, result] += 1
        if audit_path:
            audit.append(dict(source=src, id=key, result=result, **detail))

    def exclusion(pt):
        if not (1 <= pt.x <= world["w"]-1 and 1 <= pt.y <= world["h"]-1):
            return "outside"
        if any(p.covers(pt) for p in rebuilt):
            return "redevelopment_unverified"
        if field_lights.covers(pt):
            return "sports_lighting_unresolved"
        if len(blocked.query(pt, predicate="intersects")):
            return "building_field_or_carriageway"
        return None

    city = []
    for key, kind, lon, lat, _ in data["poles"]:
        pt = position(lon, lat)
        reason = exclusion(pt) if kind in (PED, ROAD, COMBINED, SIGNAL) else "unclassified_support"
        if reason:
            log("city", key, reason)
        else:
            city.append((key, kind, pt))
    sites = [(site, Point(project(lat, lon))) for site, lon, lat, *_ in data["sites"]]
    controls = {(e["lat"], e["lon"]) for e in els if e["type"] == "node"
                and e.get("tags", {}).get("highway") == "traffic_signals"}
    sites, approaches = signal_approaches(sites, wide, project, controls)
    heads = signal_heads(city, sites, approaches)
    city_index = STRtree([pt for _, _, pt in city])
    directions = {}
    for e in els:
        tags = e.get("tags", {})
        if (e["type"] == "node" and tags.get("highway") == "street_lamp"
                and tags.get("direction", "").replace(".", "", 1).isdigit() and city):
            pt = position(e["lon"], e["lat"])
            key, kind, anchor = city[int(city_index.nearest(pt))]
            if kind != SIGNAL and pt.distance(anchor) <= 4:
                directions[key] = {"direction": tags["direction"], "node": e["id"]}
    occupied = defaultdict(list)

    def existing(pt, radius):
        cx, cz = math.floor(pt.x/4), math.floor(pt.y/4)
        for i in range(cx-1, cx+2):
            for j in range(cz-1, cz+2):
                for prev, key in occupied.get((i, j), ()):
                    limit = 1 if key.startswith("osm/") else radius
                    if pt.distance(prev) <= limit:
                        return key
        return None

    def occupy(pt, key):
        occupied[math.floor(pt.x/4), math.floor(pt.y/4)].append((pt, key))

    def add_lamp(src, key, kind, pt, tags):
        match = existing(pt, 4 if src == "osm" else 1)
        if match is not None:
            log(src, key, "duplicate", matched=match)
            return
        road_i = int(road_index.nearest(pt))
        road, width = street[road_i]
        curb_d = road.distance(pt)-width/2
        walk = walk_index.geometries[int(walk_index.nearest(pt))]
        walk_d = walk.distance(pt)
        # The generic City street-light class also occurs on campus paths.
        if kind == PED:
            fixture, basis = "pedestrian", "city_pedestrian"
        elif curb_d <= 6:
            fixture, basis = "road", "road_edge"
        elif walk_d <= 6:
            fixture, basis = "pedestrian", "walking_route"
        else:
            fixture, basis = None, "unresolved"
        direction = tags.get("direction", "")
        if direction.replace(".", "", 1).isdigit():
            heading = math.radians(float(direction)-90) - world["geo"]["theta"]
            heading = math.atan2(math.sin(heading), math.cos(heading))
            bearing = "osm_compass"
        else:
            target = walk if fixture == "pedestrian" else road
            heading = to_line(target.boundary if isinstance(target, Polygon) else target, pt)
            bearing = "estimated_toward_route"
        row = [pt.x, pt.y, round(heading, 4)]
        if fixture:
            row.append(fixture)
        lamps.append(row)
        occupy(pt, f"{src}/{key}")
        log(src, key, "lamp", row=row, classification=basis, heading=bearing,
            direction_node=tags.get("node", key) if bearing=="osm_compass" else None)

    # A combined pole has one anchor. Reserve actual selected signal masts
    # first. A combined support with an unresolved approach still has a known lamp.
    for key, kind, pt in city:
        if key in heads:
            arm, reach, face, site, way = heads[key]
            match = existing(pt, 1)
            if match is not None:
                log("city", key, "duplicate", matched=match)
                continue
            row = [pt.x, pt.y, round(arm, 4), round(reach, 2), round(face, 4)]
            if kind == COMBINED:
                row.append(True)
            signals.append(row)
            occupy(pt, f"city/{key}")
            log("city", key, "signal", row=row, site=site, incoming_osm_way=way)
    for key, kind, pt in city:
        if key in heads:
            continue
        if kind == SIGNAL:
            log("city", key, "signal_approach_unresolved")
        else:
            add_lamp("city", key, kind, pt, directions.get(key, {}))

    for e in sorted((e for e in els if e["type"] == "node"), key=lambda e: e["id"]):
        tags = e.get("tags", {})
        if tags.get("highway") not in ("street_lamp", "traffic_signals"):
            continue
        pt = position(e["lon"], e["lat"])
        reason = exclusion(pt)
        if reason != "outside" and tags["highway"] == "traffic_signals":
            reason = "traffic_control_node"
        if reason is None and (tags.get("street_lamp") == "field_lighting" or
                               tags.get("lamp_mount") in ("wall", "suspended", "wall_mounted")):
            reason = "unsupported_fixture"
        if reason:
            log("osm", e["id"], reason)
        else:
            add_lamp("osm", e["id"], None, pt, tags)
    if audit_path:
        audit_path.write_text("".join(json.dumps(r)+"\n" for r in audit), encoding="utf8")
    for src in ("city", "osm"):
        print(src, {k: n for (s, k), n in sorted(stats.items()) if s == src})
    return lamps, signals
