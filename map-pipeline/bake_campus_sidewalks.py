"""Bake mapped roadside sidewalk polygons. Usage: python bake_campus_sidewalks.py sidewalks-4326.zip"""
import argparse
import json
import math
from pathlib import Path

import shapefile
import shapely
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import transform

from bake_stgeorge_sidewalks import FRONTAGES, PUBLIC, flat_polygon, load
from extract_tree_points import game_projection

TILE = 212.5
STREETS = {"College Street", "Harbord Street", "Hoskin Avenue", "Huron Street",
           "St. George Street", "Bloor Street West", "Spadina Avenue", "Devonshire Place",
           "Russell Street", "Ursula Franklin Street", "Bancroft Avenue",
           "Willcocks Street", "Sussex Avenue", "Queen's Park", "Queen's Park Crescent East",
           "Queen's Park Crescent West", "University Avenue", "Avenue Road"}
OUT = PUBLIC.parent / "src/fp/campusSidewalks.data.json"
PAINT = OUT.with_name("campusSidewalkPaint.data.json")


def line(flat):
    return LineString(zip(flat[::2], flat[1::2]))


def polygons(geom):
    if geom.geom_type == "Polygon":
        yield geom
    elif hasattr(geom, "geoms"):
        for child in geom.geoms:
            yield from polygons(child)


def geo_bounds(world):
    g = world["geo"]
    c, s = math.cos(-g["theta"]), math.sin(-g["theta"])
    corners = [(x+g["x0"], z+g["y0"]) for x in (0,world["w"]) for z in (0,world["h"])]
    return Polygon([(g["lon0"]+(c*x+s*z)/g["mx"], g["lat0"]-(-s*x+c*z)/g["my"])
                    for x,z in corners]).bounds


def rings(geometry):
    return [[round(n,2) for xy in ring.coords[:-1] for n in xy]
            for poly in polygons(geometry) for ring in [poly.exterior,*poly.interiors]]


def fallback_paths(paths, mask, axis_index, segments):
    replacements = {}
    for path in paths:
        original_line = line(path["p"])
        if path.get("circlePaving") or not original_line.intersects(mask):
            continue
        kept = []
        for a,b in zip(original_line.coords,list(original_line.coords)[1:]):
            ab = LineString([a,b])
            if not ab.length:
                continue
            # Preserve transverse approaches and crossings. Only suppress a
            # parallel stroke where independently mapped pavement is present.
            pieces = [ab]
            if ab.intersects(mask):
                axis = segments[axis_index.nearest(ab.intersection(mask).centroid)]
                u,v = axis.coords
                dot = (b[0]-a[0])*(v[0]-u[0])+(b[1]-a[1])*(v[1]-u[1])
                if abs(dot) > .84*ab.length*axis.length:
                    pieces = shapely.get_parts(ab.difference(mask))
            for part in pieces:
                if part.length > .01:
                    coords = list(part.coords)
                    if kept and kept[-1][-1] == coords[0]:
                        kept[-1].extend(coords[1:])
                    else:
                        kept.append(coords)
        if abs(sum(LineString(p).length for p in kept)-original_line.length) > .02:
            key = ",".join(str(round(v*10)) for v in [*original_line.coords[0],*original_line.coords[-1]]) + "," + str(len(path["p"]))
            value = [[round(v,2) for pt in run for v in pt] for run in kept]
            assert key not in replacements or replacements[key] == value
            replacements[key] = value
    return replacements


def bake(archive):
    world = load("world.json")
    project = game_projection(world)
    # Only mapped sidewalk near the selected road. Envelope is a selection
    # limit, never used to generate pavement or edge accents.
    streets = [r for r in world["roads"] if r.get("n") in STREETS and r["k"] != "service"]
    axes = [line(r["p"]) for r in streets]
    segments = [LineString([a,b]) for axis in axes for a,b in zip(axis.coords,list(axis.coords)[1:]) if a!=b]
    axis_index = shapely.STRtree(segments)
    front = shapely.union_all([a.buffer(r["w"]/2+16) for a,r in zip(axes,streets)])
    domain = box(0,0,world["w"],world["h"])
    sidewalks = []
    with shapefile.Reader(str(archive)) as reader:
        for rec in reader.iterShapeRecords(bbox=geo_bounds(world)):
            if rec.record.SUBTYPE3 != "Sidewalk" or str(rec.record.ELEVATI4) != "0":
                continue
            geom = transform(lambda lon,lat: project(lat,lon),shape(rec.shape.__geo_interface__))
            geom = geom.buffer(0).intersection(domain).intersection(front)
            if geom.area > .02:
                sidewalks.append(geom)
    original = shapely.union_all(sidewalks)
    # Remove the service lanes even if this bake's road-deck vintage omits one.
    masks = [line(r["p"]).buffer(r["w"]/2) for r in world["roads"] if r["k"]=="service"]
    masks.extend(window for window,_ in FRONTAGES.values())
    # These enclosing Queen's Park polygons include both turf and paved walks.
    # Older world bakes omit their OSM identifiers. Match the surveyed game
    # envelopes, then defer to City sidewalk boundaries only along the crescents.
    park_bounds = {(1082.8,739.3,1281.5,1038.5),(1102,1219.8,1280.4,1346.6)}
    crescents = shapely.union_all([a.buffer(r["w"]/2+16) for a,r in zip(axes,streets)
                                   if r.get("n","").startswith("Queen's Park Crescent")])
    for record in world["greens"]:
        green = flat_polygon(record["r"])
        if tuple(round(v,1) for v in green.bounds) in park_bounds:
            green = green.difference(crescents)
        masks.append(green)
    masks.extend(flat_polygon(r["r"]) for r in world["buildings"]+load("massing.json")["parts"])
    masks.extend(flat_polygon(r) for r in world.get("circlePaving",[]))
    masks.extend(flat_polygon(r["r"]) for r in world.get("queensParkWalks",[]))
    for tile in load("road-mesh.json")["tiles"]:
        xyz, idx = tile["xyz"], tile["indices"]
        triangles = [Polygon([(xyz[3*j],xyz[3*j+2]) for j in idx[i:i+3]]) for i in range(0,len(idx),3)]
        masks.append(shapely.union_all(triangles))
        masks.extend(line(run).buffer(.44,quad_segs=3) for run in tile["curbs"])
    mask_index = shapely.STRtree(masks)
    # Accent actual exterior/planting boundaries. Remove the artificial ends
    # introduced by the selection envelope and game extent.
    boundary = original.boundary.difference(front.boundary.buffer(.035)).difference(domain.boundary.buffer(.035))
    edge = boundary.buffer(.105,quad_segs=2)
    result = []
    surfaces = []
    area = 0
    count = 0
    holes = sum(len(p.interiors) for p in shapely.get_parts(original) if p.geom_type=="Polygon")
    for x in range(math.ceil(world["w"]/TILE)):
        for z in range(math.ceil(world["h"]/TILE)):
            x0,z0=x*TILE,z*TILE
            cell = box(x0,z0,x0+TILE,z0+TILE)
            part = original.intersection(cell)
            if part.area < .02:
                continue
            mask = shapely.union_all([masks[i].intersection(cell) for i in mask_index.query(cell)])
            walk = part.difference(mask)
            if walk.area < .02:
                continue
            fitted = shapely.set_precision(walk,.01)
            assert fitted.symmetric_difference(walk).area < walk.length*.008+.02
            accent = shapely.set_precision(edge.intersection(cell),.01)
            vertices,indices={},[]
            faces_area = 0
            for tone,zone in enumerate([fitted.difference(accent),fitted.intersection(accent)]):
                for poly in polygons(zone):
                    if poly.area<.003:
                        continue
                    for tri in shapely.constrained_delaunay_triangles(poly).geoms:
                        road=segments[axis_index.nearest(tri.centroid)]
                        a,b=road.coords
                        across=int(abs(b[0]-a[0])>abs(b[1]-a[1]))
                        pts=[(round((px-x0)*100),round((pz-z0)*100)) for px,pz in list(tri.exterior.coords)[:3]]
                        rounded=Polygon(pts)
                        if rounded.area==0:
                            continue
                        if rounded.exterior.is_ccw:
                            pts.reverse()
                        faces_area+=rounded.area/10000
                        indices.extend(vertices.setdefault((px,pz,tone+2*across),len(vertices)) for px,pz in pts)
            assert abs(faces_area-fitted.area) < max(.25,.001*fitted.area), (x,z,faces_area,fitted.area)
            assert walk.intersection(mask).area < .0001
            if indices:
                surfaces.append(fitted)
                result.append([x0,z0,[n for vertex in vertices for n in vertex],indices])
                area+=faces_area
                count+=len(indices)//3
    OUT.write_text(json.dumps(result,separators=(",",":"))+"\n",encoding="ascii")
    physical = shapely.union_all(surfaces)
    # Include the independently finished St George polygons in paint clearance.
    bespoke = original.intersection(shapely.union_all([w for w,_ in FRONTAGES.values()]))
    clearance = physical.union(bespoke).buffer(2.2,quad_segs=2).simplify(.055)
    overview = physical.buffer(-.4,quad_segs=1).simplify(.05)
    tiles = []
    for x in range(math.ceil(world["w"]/425)):
        for z in range(math.ceil(world["h"]/425)):
            cell = box(x*425,z*425,(x+1)*425,(z+1)*425)
            if clearance.intersects(cell):
                tiles.append([425*x,425*z,rings(clearance.intersection(cell)),rings(overview.intersection(cell))])
    replacements = fallback_paths(world["paths"],clearance,axis_index,segments)
    PAINT.write_text(json.dumps({"paths":replacements,"tiles":tiles},separators=(",",":"))+"\n",encoding="ascii")
    for name in ["Queen's Park Crescent East","Queen's Park Crescent West","University Avenue"]:
        near = shapely.union_all([axis.buffer(r["w"]/2+16) for axis,r in zip(axes,streets) if r.get("n")==name])
        print(name,round(physical.intersection(near).area,1),"m2 in corridor")
    print(len(replacements),"partial/full fallback path replacements")
    print(f"{len(sidewalks)} source features, {holes} pre-mask interior rings, {len(result)} batches, {area:.2f} m2, {count} triangles, {OUT.stat().st_size} bytes")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive",type=Path)
    bake(parser.parse_args().archive)
