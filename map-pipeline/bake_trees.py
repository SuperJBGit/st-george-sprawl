"""Resolve tree positions and visual scale from individual source records."""
import json
import math
import random
from collections import Counter, defaultdict
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon, box
from shapely.strtree import STRtree


def polygon(rings):
    coords = [list(zip(r[::2], r[1::2])) for r in rings]
    return Polygon(coords[0], coords[1:]).buffer(0)


def paved_areas(world, project, raw):
    """Identify exported street lines which are actually a paved area's perimeter."""
    limits = box(0, 0, world["w"], world["h"])
    outlines, surfaces = set(), []
    for e in json.loads((raw / "osm_wide.json").read_text(encoding="utf8"))["elements"]:
        tags, geometry = e.get("tags", {}), e.get("geometry", [])
        if (e["type"] != "way" or tags.get("area") != "yes" or "highway" not in tags
                or tags.get("indoor") == "yes" or tags.get("level", "0") not in ("0", "")
                or tags.get("tunnel") in ("yes", "building_passage")
                or len(geometry) < 4 or geometry[0] != geometry[-1]):
            continue
        coords = [project(p["lat"], p["lon"]) for p in geometry]
        poly = Polygon(coords).buffer(0)
        if not limits.intersects(poly):
            continue
        surfaces.append(poly)
        boundary = LineString(coords).intersection(limits)
        lines = boundary.geoms if hasattr(boundary, "geoms") else [boundary]
        for line in lines:
            if isinstance(line, LineString) and not line.is_empty:
                # Same coordinate rounding and ordering as bake_world.flat().
                outlines.add(tuple(round(v, 1) for xy in line.coords for v in xy))
    return outlines, surfaces


def exclusion_index(world, massing, project, raw):
    areas, reasons = [], []

    def add(reason, shapes):
        for shape in shapes:
            areas.append(shape)
            reasons.append(reason)

    add("building", (polygon(p["r"]).buffer(.8) for p in massing["parts"]))
    add("building", (polygon(b["r"]) for b in world["buildings"]))
    add("playing_area", (polygon(p["r"]) for p in world["greens"] if p["k"] == "pitch"))
    outlines, surfaces = paved_areas(world, project, raw)
    add("paved_area", surfaces)
    for key in ("roads", "paths"):
        add(key, (LineString(list(zip(r["p"][::2], r["p"][1::2]))).buffer(r["w"]/2)
                  for r in world[key] if tuple(r["p"]) not in outlines))
    index = STRtree(areas)

    def exclusion(point):
        hits = index.query(point, predicate="intersects")
        return reasons[min(hits)] if len(hits) else None

    return exclusion


def bake_trees(els, world, massing, project, raw, audit_path=None):
    def load(name):
        return json.loads((raw / name).read_text(encoding="utf8"))

    styles = {k: (size, variant) for k, size, variant in load("osm-tree-appearance.json")}
    city = load("toronto-tree-points.json")
    foliage = load("tree-foliage-2025.json")
    scores = dict(foliage["green_percent"])
    if (foliage["source_sha256"] != city["archive_sha256"]
            or set(scores) != {r[0] for r in city["points"]}):
        raise ValueError("Resample the dated orthophoto for this City extract")
    review = load("campus-tree-review.json")
    zones, checked, picks = {}, {}, []
    for name, zone in review.items():
        zones[name] = Polygon([project(lat, lon) for lon, lat in zone["polygon_lonlat"]])
        for src in ("osm", "city"):
            for tree_id, size, lon, lat in zone[src]:
                checked[name, src, tree_id] = (size, project(lat, lon))
        for key, lon, lat, size in zone["ortho"]:
            picks.append(("ortho", key, lon, lat, size, False))

    exclude = exclusion_index(world, massing, project, raw)
    nodes = [("osm", e["id"], e["lon"], e["lat"], None,
              e["tags"].get("leaf_type") == "needleleaved") for e in els
             if e["type"] == "node" and e.get("tags", {}).get("natural") == "tree"]
    # Preserve the published OSM coordinates first. A reviewed aerial pick
    # precedes older City candidates. Source ordering is stable under input reordering.
    candidates = sorted(nodes) + sorted(picks) + [
        ("city", k, lon, lat, None, False) for k, lon, lat, _, _ in sorted(city["points"])]
    cells, trees, counts, audit = defaultdict(list), [], Counter(), []
    for src, key, lon, lat, size, conifer in candidates:
        xy = project(lat, lon)
        x, z = (round(v, 2) for v in xy)
        point = Point(x, z)
        zone = next((n for n, area in zones.items() if area.covers(point)), None)
        status = None
        if not (1 <= x <= world["w"]-1 and 1 <= z <= world["h"]-1):
            status = "outside"
        elif zone and src != "ortho":
            match = checked.get((zone, src, key))
            if match is None or math.dist(xy, match[1]) > .25:
                status = "unconfirmed_in_review"
            else:
                size = match[0]
        elif src == "city" and scores[key] < 35:
            status = "weak_foliage"
        if not status:
            status = exclude(point)

        # Do not average coordinates or snap trees out of lanes. Suppress
        # weaker matches within 5 m across sources, 2 m City/City, 0.75 m OSM/OSM.
        cx, cz = math.floor(x/5), math.floor(z/5)
        duplicate = None
        if not status:
            for i in range(cx-1, cx+2):
                for j in range(cz-1, cz+2):
                    for xx, zz, other, other_id in cells.get((i, j), ()):
                        radius = 5 if src != other else (2 if src == "city" else .75)
                        if math.hypot(x-xx, z-zz) < radius:
                            duplicate = (other, other_id)
                            status = "duplicate"
        if not status:
            rng = random.Random(f"{src}/{key}")
            base, variant = (styles[key] if src == "osm" and key in styles
                             else (round(rng.uniform(.75, 1.3), 2), rng.randrange(4)))
            trees.append([x, z, size if size is not None else base, int(conifer), variant])
            cells[cx, cz].append((x, z, src, key))
        counts[src, status or "kept"] += 1
        if audit_path:
            audit.append(dict(source=src, id=key, x=x, z=z, zone=zone, result=status or "kept",
                              matched=duplicate, green_percent=scores[key] if src=="city" else None))
    if audit_path:
        Path(audit_path).write_text("".join(json.dumps(r)+"\n" for r in audit), encoding="utf8")
    for src in ("osm", "city", "ortho"):
        print(src, {why: n for (s, why), n in sorted(counts.items()) if s == src})
    return trees
