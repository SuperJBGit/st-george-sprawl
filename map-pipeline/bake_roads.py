"""Bake the standalone 3D road deck from world.json and street.json (Shapely >= 2.1, GEOS >= 3.10).

Run python map-pipeline/bake_roads.py from any directory. The two inputs and the
output live in game/public. All geometry is in game metres, with map Y becoming Z.
"""
import json
import math
from pathlib import Path

import shapely as s
from shapely.geometry import LineString, Point, box


PUBLIC = Path(__file__).resolve().parents[1] / "game" / "public"
TILE = 425
MM = 0.001
GUTTER, CROWN = 0.025, 0.09
DRIVABLE = {
    "motorway", "trunk", "primary", "secondary", "tertiary",
    "motorway_link", "trunk_link", "primary_link", "secondary_link", "tertiary_link",
    "residential", "living_street", "service", "unclassified", "busway",
}


def line(record):
    flat = record["p"]
    return LineString(zip(flat[::2], flat[1::2]))


def parts(geom, kind):
    if geom.is_empty:
        return
    if geom.geom_type == kind:
        yield geom
    elif hasattr(geom, "geoms"):
        for part in geom.geoms:
            yield from parts(part, kind)


def corridors(roads, fraction):
    strips = [axis.buffer(width * fraction, quad_segs=3) for axis, width in roads]
    merged = s.union_all(strips, grid_size=MM).simplify(0.08)
    return s.set_precision(merged, MM)


def curb_gaps(paths, crossings, perimeter):
    masks = []
    for x, z, heading, width in crossings:
        # Stripe span is 3.8 m along the road. Allow for rounded headings and
        # the crossing node's offset from the road centre (up to 6 m upstream).
        half = width / 2 + 7
        dx, dz = -math.sin(heading) * half, math.cos(heading) * half
        masks.append(LineString([(x-dx, z-dz), (x+dx, z+dz)]).buffer(2.4, cap_style="flat"))

    rings = list(parts(perimeter, "LineString"))
    tree = s.STRtree(rings)
    for path in paths:
        axis = line(path)
        if not axis.length:
            continue
        radius = max(1.5, path["w"] / 2 + 0.5)
        # Catch a snapped path end just short of a gutter. Parallel sidewalks
        # only open the curb at actual crossings or close endpoints.
        for end in (Point(axis.coords[0]), Point(axis.coords[-1])):
            masks.append(end.buffer(radius, quad_segs=3))
        for i in tree.query(axis, predicate="intersects"):
            hit = rings[i].intersection(axis)
            masks.append(hit.buffer(radius, quad_segs=3))
    return s.union_all(masks, grid_size=MM)


def bake(world, street):
    width, height = world["w"], world["h"]
    roads = [(line(r), r["w"]) for r in world["roads"] if r["k"] in DRIVABLE and r["w"] > 0]
    asphalt = corridors(roads, 0.5)
    # A narrow high strip runs along each centreline. Union both strips before
    # triangulating so slip roads and driveways meet at a common elevation.
    crown = corridors(roads, 0.08).intersection(asphalt)
    slope = asphalt.difference(crown)
    boundary = asphalt.boundary
    gutters = s.STRtree(list(parts(boundary, "LineString")))
    ridges = s.STRtree(list(parts(crown.boundary, "LineString")))
    gaps = curb_gaps(world["paths"], street["crossings"], boundary)
    extent = box(0, 0, width, height)
    curb_runs = []
    # Positive signed area is clockwise on the game's +Z-down map.
    for poly in parts(s.orient_polygons(asphalt), "Polygon"):
        for ring in (poly.exterior, *poly.interiors):
            exposed = LineString(ring).difference(gaps).intersection(extent)
            curb_runs.extend(parts(exposed.difference(extent.boundary), "LineString"))
    curb_tree = s.STRtree(curb_runs)
    tiles = []
    for z0 in range(0, math.ceil(height), TILE):
        for x0 in range(0, math.ceil(width), TILE):
            w, h = min(TILE, width-x0), min(TILE, height-z0)
            tile = box(x0, z0, x0+w, z0+h)
            xyz, indices, curbs = [], [], []
            vertices = {}

            def vertex(x, z):
                key = (x, z)
                if key not in vertices:
                    pt = Point(x, z)
                    edge = gutters.geometries[gutters.nearest(pt)].distance(pt)
                    ridge = ridges.geometries[ridges.nearest(pt)].distance(pt)
                    # Tile cuts can introduce a vertex partway down the slope.
                    y = CROWN if crown.covers(pt) else GUTTER + (CROWN-GUTTER)*edge/max(MM, edge+ridge)
                    vertices[key] = len(xyz)//3
                    xyz.extend((x, round(y, 4), z))
                return vertices[key]

            for zone in (slope, crown):
                for poly in parts(zone.intersection(tile), "Polygon"):
                    for tri in s.constrained_delaunay_triangles(poly).geoms:
                        a, b, c = tri.exterior.coords[:3]
                        if (b[0]-a[0])*(c[1]-a[1]) > (b[1]-a[1])*(c[0]-a[0]):
                            b, c = c, b
                        indices.extend(vertex(*p) for p in (a, b, c))
            for i in sorted(curb_tree.query(tile)):
                for run in parts(curb_runs[i].intersection(tile), "LineString"):
                    flat = [round(v, 3) for p in run.coords for v in p]
                    if len(set(zip(flat[::2], flat[1::2]))) > 1:
                        curbs.append(flat)
            if indices:
                tiles.append(dict(x0=x0, z0=z0, w=round(w, 3), h=round(h, 3),
                                  xyz=xyz, indices=indices, curbs=curbs))
    return dict(v=2, tileSize=TILE, tiles=tiles)


if __name__ == "__main__":
    mesh = bake(json.loads((PUBLIC / "world.json").read_bytes()),
                json.loads((PUBLIC / "street.json").read_bytes()))
    data = json.dumps(mesh, separators=(",", ":"), allow_nan=False).encode()
    (PUBLIC / "road-mesh.json").write_bytes(data)
    print(len(mesh["tiles"]), "tiles,", sum(len(t["indices"])//3 for t in mesh["tiles"]),
          "deck triangles,", len(data), "bytes")
