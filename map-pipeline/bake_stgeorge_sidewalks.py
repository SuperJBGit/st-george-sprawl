"""Bake the reviewed St. George sidewalks. Usage: python bake_stgeorge_sidewalks.py sidewalks-4326.zip"""
import argparse
import hashlib
import json
from pathlib import Path

import shapefile
import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.geometry.polygon import orient
from shapely.ops import transform

from extract_tree_points import game_projection

GAME = Path(__file__).resolve().parents[1] / "game"
PUBLIC = GAME / "public"
OUT = GAME / "src/fp/stGeorgeSidewalks.data.ts"
# Street frontage windows. The transverse ends are review limits, not joints.
FRONTAGES = {11962: (box(685, 1279, 700, 1341), 1),   # Bahen east, toward street = +X
             11964: (box(706, 1279, 716, 1341), -1)}  # Galbraith west


def flat_polygon(rings):
    outer, *holes = [list(zip(r[::2], r[1::2])) for r in rings]
    return Polygon(outer, holes).buffer(0)


def exclusions(world):
    near = box(684, 1278, 717, 1342)
    masks = []
    for record in world["greens"] + world["buildings"] + load("massing.json")["parts"]:
        poly = flat_polygon(record["r"])
        if poly.intersects(near):
            masks.append(poly.buffer(.06, quad_segs=2))
    for tile in load("road-mesh.json")["tiles"]:
        if not box(tile["x0"], tile["z0"], tile["x0"]+tile["w"], tile["z0"]+tile["h"]).intersects(near):
            continue
        xyz, idx = tile["xyz"], tile["indices"]
        for i in range(0, len(idx), 3):
            tri = Polygon([(xyz[3*j], xyz[3*j+2]) for j in idx[i:i+3]])
            if tri.intersects(near):
                masks.append(tri)
        for flat in tile["curbs"]:
            line = LineString(zip(flat[::2], flat[1::2]))
            if line.intersects(near):
                # Includes the renderer's largest 0.40 m miter and rear bevel.
                masks.append(line.buffer(.43, quad_segs=3))
    return shapely.union_all(masks)


def load(name):
    return json.loads((PUBLIC / name).read_bytes())


def finish_zones(city, window, street_sign, mask):
    city = orient(city, sign=1)
    walk = city.intersection(window).difference(mask)
    # Classify only boundaries from the original polygon. Clipping must not leave
    # a decorative line across a junction, on a building or at a review limit.
    road_edges = []
    for a, b in zip(city.exterior.coords, list(city.exterior.coords)[1:]):
        dx, dz = b[0]-a[0], b[1]-a[1]
        if street_sign*dz > abs(dx) and LineString([a,b]).intersects(window):
            road_edges.append(LineString([a,b]))
    street_edges = shapely.line_merge(shapely.union_all(road_edges))
    road_band = walk.intersection(street_edges.buffer(.18, quad_segs=2))
    back_band = walk.intersection(city.boundary.buffer(.11, quad_segs=2)).difference(road_band)
    body = walk.difference(road_band.union(back_band))
    # City TS 3.70 calls for a longitudinal contraction joint 1.5 m in
    # from the curb on slabs at least 3 m wide. Only the straight frontage
    # runs have a known streetward direction. Stop across planted openings.
    # Fit the through alignment to the mapped edges at the north end. Keep the
    # joint straight past curb bulges, with both ends at transverse slab joints.
    edge_x = 695.8 if street_sign == 1 else 707.4
    joint_x = edge_x - street_sign*1.5
    def station(i):
        dz = (1.5*i - .37 - .014*(joint_x-700)) / (1 + .014**2)
        return joint_x + .014*dz, 1279 + dz
    bays = []
    for i in range(43):
        segment = LineString([station(i), station(i+1)])
        if walk.covers(segment.buffer(1.5, cap_style="flat")):
            bays.append(segment)
    groove = body.intersection(shapely.union_all(bays).buffer(.009, cap_style="flat", quad_segs=1))
    return walk, [body.difference(groove), road_band, back_band, groove]


def bake(archive, output):
    world = load("world.json")
    to_game = game_projection(world)
    masks = exclusions(world)
    vertices, indices = [dict() for _ in range(4)], [[] for _ in range(4)]
    seen = set()
    # City WGS84 envelope around the block, only used by the SHP spatial filter.
    with shapefile.Reader(str(archive)) as reader:
        for record in reader.iterShapeRecords(bbox=(-79.399,43.658,-79.395,43.663)):
            oid = record.record.OBJECTI7
            if oid not in FRONTAGES:
                continue
            assert record.record.SUBTYPE3 == "Sidewalk" and oid not in seen
            seen.add(oid)
            city = transform(lambda lon,lat: to_game(lat,lon), shape(record.shape.__geo_interface__))
            window, street_sign = FRONTAGES[oid]
            walk, zones = finish_zones(city, window, street_sign, masks)
            triangles = []
            for group, zone in enumerate(zones):
                for tri in shapely.constrained_delaunay_triangles(zone).geoms:
                    coords = [(round(x,3),round(z,3)) for x,z in list(tri.exterior.coords)[:3]]
                    face = Polygon(coords)
                    if face.area < 1e-7:
                        continue
                    if face.exterior.is_ccw:
                        coords.reverse()  # +Y in the game
                    for point in coords:
                        indices[group].append(vertices[group].setdefault(point, len(vertices[group])))
                    triangles.append(face)
            surface = shapely.union_all(triangles)
            assert surface.symmetric_difference(walk).area < .12
            assert surface.difference(city.buffer(.001)).area < 1e-7
            assert surface.intersection(masks.buffer(-.001)).area < 1e-7
            assert sum(t.area for t in triangles) - surface.area < .01
            print(f"City {oid}: {surface.area:.2f} m2, {len(triangles)} triangles")
    assert seen == FRONTAGES.keys(), "Missing reviewed City features"
    rows = [{"xz": [v for pt in verts for v in pt], "tri": tris} for verts,tris in zip(vertices,indices)]
    with archive.open("rb") as source:
        digest = hashlib.file_digest(source, "sha256").hexdigest()
    output.write_text("// Generated by bake_stgeorge_sidewalks.py from City archive SHA-256 " + digest
                      + "\nexport const sidewalkZones: { xz: number[]; tri: number[] }[] = "
                      + json.dumps(rows,separators=(",",":")) + ";\n",encoding="utf8",newline="\n")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    parser.add_argument("--out", type=Path, default=OUT)
    args = parser.parse_args()
    bake(args.archive,args.out)

