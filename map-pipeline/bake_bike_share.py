"""Bake fixed TPA station information into the playable, rotated City rectangle.

Usage: python map-pipeline/bake_bike_share.py station_information.json
Requires Shapely 2. Output is static; playback never contacts the operator.
"""
import argparse
import gzip
import json
import math
from datetime import datetime, timezone
from pathlib import Path

from shapely import STRtree, affinity, union_all
from shapely.geometry import LineString, Point, Polygon, box
from shapely.prepared import prep

from extract_tree_points import game_projection

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "game/public"
PITCH = .75  # four perpendicular docks per 3 m pavé (TPA reference guide, p10)

# Pixels on a north-up, 600 px, 100 Web Mercator metre City 2025 orthophoto
# centered on the operator point. These register the axis, including visible partial rows.
AXES = {
    "7078": (43.6576, -79.4032, 465, 337, 440, 250),
    "7250": (43.660296, -79.397107, 184, 269, 280, 242),
    "7913": (43.662452744495575, -79.3978384219513, 303, 319, 374, 548),
    "7762": (43.6591529, -79.3947953, 156, 474, 286, 437),
    "7273": (43.668153, -79.38891, 102, 360, 151, 352),
    "7008": (43.663376, -79.392125, 185, 378, 249, 360),
    "7002": (43.66713121831853, -79.3995550638237, 288, 251, 320, 363),
    "7531": (43.670206, -79.402643, 287, 251, 316, 350),
    "7502": (43.65995, -79.38964, 153, 344, 329, 294),
    "7281": (43.668427, -79.38725, 221, 332, 368, 296),
    "7864": (43.665304278965365, -79.39938263802871, 235, 327, 283, 315),
}


def ortho_control(station, project):
    pixels = AXES.get(station["station_id"])
    if not pixels:
        return None
    lat0,lon0,*pixels = pixels
    if math.dist(project(lat0,lon0), project(station["lat"],station["lon"])) > 25:
        return None
    radius = 6378137
    merc_y = math.asinh(math.tan(math.radians(lat0)))
    def pixel(px,py):
        lon = lon0 + math.degrees((px-300)/(6*radius))
        lat = math.degrees(math.atan(math.sinh(merc_y-(py-300)/(6*radius))))
        return project(lat,lon)
    (ax,az),(bx,bz) = pixel(*pixels[:2]),pixel(*pixels[2:])
    return (ax+bx)/2,(az+bz)/2,math.atan2(bz-az,bx-ax)


def load(path):
    data = path.read_bytes()
    return json.loads(gzip.decompress(data) if path.suffix == ".gz" else data)


def pairs(flat):
    return list(zip(flat[::2], flat[1::2]))


def polygons(parts):
    for part in parts:
        rings = [pairs(ring) for ring in part["r"] if len(ring) >= 6]
        if rings:
            yield Polygon(rings[0], rings[1:]).buffer(0)


def scene_indices(world):
    solids = list(polygons(load(PUBLIC / "massing.json")["parts"])) + list(polygons(world["buildings"]))
    mesh = load(PUBLIC / "road-mesh.json")
    curbs = []
    for tile in mesh["tiles"]:
        xyz, indices = tile["xyz"], tile["indices"]
        vertices = list(zip(xyz[::3], xyz[2::3]))
        for i in range(0, len(indices), 3):
            triangle = Polygon([vertices[idx] for idx in indices[i:i+3]])
            if triangle.area > .001:
                solids.append(triangle)
        for run in tile["curbs"]:
            points = pairs(run)
            curbs.extend(LineString([a,b]) for a,b in zip(points, points[1:]) if math.dist(a,b) > 1)
    street = load(PUBLIC / "street.json")
    for kind, radius in {"trees":.45, "racks":.38, "lamps":.25, "signals":.30, "bins":.45,
                         "hydrants":.40, "stops":.2, "benches":1, "shelters":2.1, "postboxes":.5}.items():
        solids.extend(Point(x,z).buffer(radius, quad_segs=3) for x,z,*_ in street[kind])
    for x,z,heading,width in street["crossings"]:
        crossing = affinity.rotate(box(-2,-width/2,2,width/2), heading, origin=(0,0),use_radians=True)
        solids.append(affinity.translate(crossing,xoff=x,yoff=z))
    for car in world["cars"]:
        footprint = affinity.rotate(box(-2.3,-.95,2.3,.95),car["h"],origin=(0,0),use_radians=True)
        solids.append(affinity.translate(footprint,xoff=car["x"],yoff=car["y"]))
    paths = [LineString(pairs(p["p"])).buffer(.48) for p in world["paths"] if len(p["p"]) >= 4]
    return STRtree(solids), STRtree(curbs), STRtree(paths)


def nearby(tree, region):
    return tree.geometries.take(tree.query(region))


def locate(x, z, capacity, world, trees, previous, control):
    if control:
        x,z,_ = control
    point = Point(x,z)
    solids, curbs, paths = trees
    area = point.buffer(53).envelope
    blocked = prep(union_all([*nearby(solids, area), *previous]))
    walk = prep(union_all(nearby(paths, area)))
    bounds = box(.05, .05, world["w"]-.05, world["h"]-.05)
    segments = sorted(nearby(curbs, area), key=point.distance)
    headings = []
    for line in segments:
        (ax,az),(bx,bz) = line.coords
        theta = math.atan2(bz-az,bx-ax)
        if all(abs(math.sin(theta-a))>.30 for a in headings):
            headings.append(theta)
        if len(headings)==2:
            break
    if not headings:
        raise ValueError(f"No mapped curb near {x}, {z}")
    # Fit the operator capacity without crossing kerbs, walls, existing hardware or the map edge.
    # Try the nearest plausible curb axis and a perpendicular return if constrained.
    headings.append(headings[0]+math.pi/2)
    if control:
        headings = [control[2]]
    offsets = sorted(((i,j) for i in range(-20,21) for j in range(-20,21)
                      if i*i+j*j<=400), key=lambda ij: ij[0]**2+ij[1]**2)
    best = None
    for rank, theta in enumerate(headings):
        for rows, depth in [(1,2.38),(2,4.42)]:
            width = 1.00 + math.ceil(capacity/rows)*PITCH
            shape = affinity.rotate(box(-width/2,-depth/2,width/2,depth/2),theta,
                                    origin=(0,0),use_radians=True)
            for dx,dz in offsets:
                score = math.hypot(dx,dz) + rank*1.4 + (rows-1)*(14 if control else 1.8)
                if best and score >= best[0]:
                    break
                rect = affinity.translate(shape,xoff=x+dx,yoff=z+dz)
                if not bounds.covers(rect) or blocked.intersects(rect):
                    continue
                score += 3.0 if walk.intersects(rect) else 0
                if not best or score < best[0]:
                    best = score, x+dx, z+dz, theta, rows, rect
    if not best:
        raise ValueError(f"No clear footprint within 20 m of {x}, {z}")
    return best[1:]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("feed",type=Path)
    parser.add_argument("--check",action="store_true",help="Verify checked-in snapshot and rounded station envelopes")
    args=parser.parse_args()
    feed,world = load(args.feed),load(PUBLIC/"world.json")
    project=game_projection(world)
    trees=scene_indices(world)
    seen, stations, footprints = set(), [], []
    for s in sorted(feed["data"]["stations"],key=lambda s:s["station_id"]):
        x,z=project(s["lat"],s["lon"])
        if not (0<=x<=world["w"] and 0<=z<=world["h"]):
            continue
        if s["station_id"] in seen:
            raise ValueError(f"Duplicate operator ID {s['station_id']}")
        seen.add(s["station_id"])
        if not isinstance(s["capacity"],int) or s["capacity"]<=0:
            raise ValueError(f"Review station without physical dock capacity: {s['station_id']}")
        control = ortho_control(s,project)
        cx,cz,theta,rows,_=locate(x,z,s["capacity"],world,trees,footprints,control)
        # Test the values actually serialized for runtime, including edge stations.
        width = 1.0 + math.ceil(s["capacity"]/rows)*PITCH
        depth = 2.38 if rows == 1 else 4.42
        envelope = affinity.rotate(box(-width/2,-depth/2,width/2,depth/2),round(theta,6),
                                   origin=(0,0),use_radians=True)
        envelope = affinity.translate(envelope,xoff=round(cx,3),yoff=round(cz,3))
        if (not box(0,0,world["w"],world["h"]).covers(envelope)
                or any(obstacle.intersects(envelope) for obstacle in nearby(trees[0],envelope))
                or any(other.intersects(envelope) for other in footprints)):
            raise ValueError(f"Rounded station footprint conflict: {s['station_id']}")
        footprints.append(envelope)
        stations.append(dict(id=s["station_id"],name=s["name"].strip(),lat=s["lat"],lon=s["lon"],
                             capacity=s["capacity"],type=s["physical_configuration"],
                             creditCard="creditcard" in (s.get("rental_methods") or []),
                             alignment="City 2025" if control else "curb estimate",
                             x=round(cx,3),z=round(cz,3),heading=round(theta,6),rows=rows))
    result={"provider":"Toronto Parking Authority / Bike Share Toronto",
            "source":"https://tor.publicbikesystem.net/ube/gbfs/v1/en/station_information",
            "licence":"Contains information licensed under the Open Government Licence – Toronto.",
            "asOf":datetime.fromtimestamp(feed["last_updated"],timezone.utc).isoformat(),
            "stations":stations}
    target=ROOT/"game/src/fp/bikeShareStations.json"
    if args.check:
        if result != load(target):
            raise ValueError("Baked station snapshot differs from the supplied official feed")
        print("Snapshot, bounds, fixture clearances and station separation verified.")
    else:
        target.write_text(json.dumps(result,indent=2,ensure_ascii=False)+"\n", encoding="utf-8")
    print(f"{len(stations)} unique stations, {sum(s['capacity'] for s in stations)} dock positions.")


if __name__ == "__main__":
    main()
