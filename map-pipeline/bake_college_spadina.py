"""Triangulate the surveyed junction, its eight landing mouths and four island tips."""
import json
import math
from pathlib import Path

from shapely.geometry import Point, LineString, Polygon, box
from shapely.ops import triangulate

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "map-pipeline/reference/college-spadina-intersection/survey.json"
DEST = ROOT / "game/src/fp/collegeSpadina.data.json"


def main(source_file=SOURCE, destination=DEST):
    source = json.loads(source_file.read_bytes())
    x0,z0 = source["origin"]
    scale = source["ppm"]

    def world(pixel):
        return [round(x0+pixel[0]/scale,4), round(z0+pixel[1]/scale,4)]

    west,north,east,south = source["box"]
    outer = [(west,north),(east,north),(east,south),(west,south)]
    region = Polygon([world(p) for p in outer])
    corner_keys = ["NW","NE","SE","SW"]
    corners = {k: [world(p) for p in edge] for k,edge in source["corners"].items()}
    noses = {k: [world(p) for p in ring] for k,ring in source["noses"].items()}
    # The photographed west tip and north tip partly enter the baked switch
    # envelope. Keep the registered track and trim concrete at those conflicts.
    rails = json.loads((ROOT / "game/public/world.json").read_bytes())["rails"]
    lines = [LineString(list(zip(line[::2],line[1::2]))) for line in rails]
    for key,ring in noses.items():
        safe = Polygon(ring)
        for line in lines:
            if line.distance(safe) < 1.40:
                safe = safe.difference(line.buffer(1.405))
        noses[key] = [[round(x,4),round(z,4)] for x,z in list(safe.exterior.coords)[:-1]]
    corner_polys = {k: Polygon(corners[k]+[world(outer[i])]) for i,k in enumerate(corner_keys)}
    ports = {k: [] for k in corners}
    crossings = {}
    for side,rec in source["crossings"].items():
        a,b,c,d = list(map(world,rec["quad"]))
        # Order p0,p1,p2,p3 along each of the two long sides of the crosswalk.
        quad = [a,b,c,d] if side in ["north","south"] else [a,d,c,b]
        mid = lambda a,b: [(u+v)/2 for u,v in zip(a,b)]
        line = LineString([mid(quad[0],quad[3]),mid(quad[1],quad[2])])
        mouths=[]
        for origin,k in zip(line.coords,rec["ends"]):
            edge=LineString(corners[k]);toe=edge.interpolate(edge.project(Point(origin)))
            ports[k].append(toe);mouths.append(list(toe.coords[0]))
        crossings[side] = dict(quad=quad,ends=rec["ends"],count=rec["count"],mouths=mouths)

    vertices,indices,cache=[],[],{}
    def put(x,z,y):
        key=(round(x,4),round(y,5),round(z,4))
        if key not in cache:
            cache[key]=len(vertices)//3;vertices.extend(key)
        return cache[key]

    def mesh(poly,height):
        # Densify only the local patch. Split the road and corner meshes at the
        # actual shared curb boundary so a near-vertical face stays narrow.
        xa,za,xb,zb=poly.bounds
        step=1
        for z in range(math.floor(za),math.ceil(zb),step):
            for x in range(math.floor(xa),math.ceil(xb),step):
                piece=poly.intersection(box(x,z,x+step,z+step))
                if piece.area<1e-8:continue
                for tri in triangulate(piece):
                    if tri.area<1e-8 or not piece.covers(tri.representative_point()):continue
                    pts=list(tri.exterior.coords)[:3]
                    if not tri.exterior.is_ccw:pts.reverse()
                    indices.extend(put(a,b,height(Point(a,b))) for a,b in reversed(pts))

    deck=.040
    road=region
    for poly in [*corner_polys.values(),*[Polygon(r) for r in noses.values()]]:
        road=road.difference(poly)
    mesh(road,lambda p:deck)
    for key,coords in {**corners,**noses}.items():
        corner=key in corners
        poly=corner_polys[key] if corner else Polygon(coords)
        edge=LineString(coords if corner else coords+[coords[0]])
        def rise(p):
            if not corner:
                # Taper the raised island at its photographed narrow nose.
                bx,bz=p.x,p.y
                dist={"north": world([461,148])[1]-bz, "south":bz-world([335,495])[1],
                      "west":world([149,300])[0]-bx, "east":bx-world([646,339])[0]}
                if "tips" in source:
                    tip=world(source["tips"][key]); dist[key]=tip[1]-bz if key=="north" else bz-tip[1]
                return .008+.105*min(1,max(0,dist[key]/1.6))
            setback=edge.distance(p); mouth=min(p.distance(t) for t in ports[key])
            # Both marked approaches lower the curb and share a level back landing.
            lip=.003+.117*min(1,max(0,(mouth-2.30)/1.5))
            return min(.12,lip+.071*setback)
        mesh(poly,lambda p:deck+rise(p))
        # Segment walls at short intervals and integer mesh grid intersections.
        for a,b in zip(edge.coords,list(edge.coords)[1:]):
            dx,dz=b[0]-a[0],b[1]-a[1];cuts={0.,1.}
            for j,diff in enumerate([dx,dz]):
                if abs(diff)<1e-8:continue
                for stop in range(math.floor(min(a[j],b[j]))+1,math.ceil(max(a[j],b[j]))):
                    cuts.add((stop-a[j])/diff)
            cuts=sorted(cuts)
            for ta,tb in zip(cuts,cuts[1:]):
                va=Point(a[0]+dx*ta,a[1]+dz*ta);vb=Point(a[0]+dx*tb,a[1]+dz*tb)
                ids=[put(p.x,p.y,deck+h) for p,h in [(va,0),(vb,0),(vb,rise(vb)),(va,rise(va))]]
                indices.extend([ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]])
    result=dict(bounds=[*world(outer[0]),*world(outer[2])],corners=corners,noses=noses,
                crossings=crossings,vertices=vertices,indices=indices)
    destination.write_text(json.dumps(result,separators=(",",":"))+"\n",encoding="utf8")
    print(len(vertices)//3,"vertices",len(indices)//3,"triangles")

if __name__=="__main__":
    main()
