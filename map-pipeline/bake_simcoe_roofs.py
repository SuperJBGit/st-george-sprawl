"""Prepare the two local Simcoe Hall City roof profiles. Run with Shapely >= 2.1."""
import json
from math import hypot
from pathlib import Path

from shapely import constrained_delaunay_triangles, union_all
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "game/src/fp/simcoe-roofs.data.json"
# Clipped source remnants outside Simcoe's matched ring. The two south
# wedges duplicate the Galbraith Road wall, and the two west pieces fill
# the photographed air beneath the elevated bridge.
REMNANTS = [
    (833, 5.51, [767.46,1192.97], 8),
    (837, 12.78, [774.46,1263.06], 12),
    (844, 15.06, [773.62,1192.91], 10),
    (845, 15.06, [774.46,1263.06], 12),
]
EYES = ((810.030, 1.714, 1178.639), (806.521, 1.515, 1183.744))
LEFT, RIGHT = (799.61, 1207.91), (793.29, 1201.07)
SPAN = hypot(RIGHT[0] - LEFT[0], RIGHT[1] - LEFT[1])
U = ((RIGHT[0] - LEFT[0]) / SPAN, (RIGHT[1] - LEFT[1]) / SPAN)
N = (-U[1], U[0])


def pavilion(t, height, depth):
    return LEFT[0] + t*U[0] + depth*N[0], height, LEFT[1] + t*U[1] + depth*N[1]


def roof_strip(segments, city_height, eyes=EYES):
    """Bound the cut by the registered sightlines to each eave or raking cornice."""
    polygons = []
    for eye in eyes:
        for a, b in segments:
            def far(p):
                # Include the runtime per-part height bias, mitres and a narrow sky clearance.
                scale = max(1, (city_height + .065 - eye[1]) / (p[1] - .08 - eye[1]))
                return eye[0] + scale*(p[0]-eye[0]), eye[2] + scale*(p[2]-eye[2])
            polygons.append(Polygon([(a[0],a[2]), (b[0],b[2]), far(b), far(a)]).buffer(0))
    return union_all(polygons).buffer(.34, join_style="round", quad_segs=3)


def polygons(geometry):
    if geometry.geom_type == "Polygon" and not geometry.is_empty:
        yield geometry
    elif hasattr(geometry, "geoms"):
        for child in geometry.geoms:
            yield from polygons(child)


def unpack(rings):
    loops = [list(zip(r[::2], r[1::2])) for r in rings]
    return Polygon(loops[0], loops[1:])


def pack(polygon, height):
    poly = orient(polygon, sign=1)
    def flat(ring):
        return [round(c, 6) for xy in list(ring.coords)[:-1] for c in xy]
    triangles = constrained_delaunay_triangles(poly).geoms
    assert poly.symmetric_difference(union_all(triangles)).area < .00001
    assert abs(poly.area - sum(t.area for t in triangles)) < .00001
    return {"h": height, "r": [flat(r) for r in (poly.exterior, *poly.interiors)],
            "t": [v for tri in triangles for v in flat(tri.exterior)]}


def main():
    parts = json.loads((ROOT / "game/public/massing.json").read_bytes())["parts"]
    # Front ends and cheek junctions of the two independently windowed wings.
    # Span stops at the Convocation split to the east and the fourth complete arch to the north.
    east_outer, east_inner = (807.29, 12.35, 1211.55), (798.24, 12.35, 1211.72)
    north_inner, north_outer = (790.28, 12.35, 1203.02), (790.28, 12.35, 1189.12)
    l = pavilion(-.28, 11.12, .96)
    apex = pavilion(SPAN/2, 13.10, .96)
    r = pavilion(SPAN+.28, 11.12, .96)
    center = [(l,apex), (apex,r),
              (l,(east_inner[0],11.09,east_inner[2])),
              (r,(north_inner[0],11.09,north_inner[2]))]
    wings = [(east_outer,east_inner),(north_inner,north_outer)]
    # Photo-supported north and west cornices. The rest of the City roof retains
    # its height, including the unphotographed run south of the central range.
    north_sides = [((773.74,12.65,1188.30),(784.92,12.65,1188.18)),
                   ((773.26,12.60,1188.78),(773.23,12.60,1192.91))]
    west_sides = [((773.23,12.60,1192.91),(773.41,12.60,1207.15))]
    central_west = [((774.39,12.55,1207.14),(774.88,12.55,1245.52))]
    stair_recess = [((791.31,12.78,1257.14),(791.28,12.78,1253.11)),
                    ((790.80,12.78,1253.59),(795.20,12.78,1253.67))]
    west_views = [(north_sides,((764.509,1.0,1183.027),)),
                  (west_sides,((767,3.0,1200.077),(767,2.554,1202))),
                  (central_west,((765.902,1.0,1246.463),)),
                  (stair_recess,((797.339,2.401,1276.6),))]

    # The two triangular City spurs also obstruct the inboard windows *below* the roof.
    # Remove only the portion on the street side of the registered cheeks. Both cuts
    # terminate behind the actual cheek planes. At the shallow right-hand angle the
    # mitre must clear both the recessed glazing and the City's outline expansion.
    cheek_cut = Polygon([east_outer[::2],east_inner[::2],
                         pavilion(0,0,.49)[::2], pavilion(SPAN,0,.49)[::2],
                         north_inner[::2],north_outer[::2],
                         (802.5,north_outer[2]), (807.29,1205.0)]).buffer(.38,join_style="mitre")
    patches = []
    for i, part in enumerate(parts):
        if part.get("n") != "Simcoe Hall":
            continue
        height = part["h"]
        assert height in (12.78, 15.06) and part["r"][0][:2] == [807.1,1248.3]
        original = unpack(part["r"])
        remaining, pieces = original, []
        lower = height == 12.78
        known_sides = union_all([roof_strip(run,height,eyes) for run,eyes in west_views])
        landing_clearance = Polygon([(772.76,1189.48),(773.54,1189.48),
                                     (773.54,1192.96),(772.76,1192.96)])
        for zone, new_height in [(cheek_cut,-.17 if lower else -.09),
                                 (landing_clearance,-.15 if lower else -.07),
                                 (roof_strip(center,height),10.38 if lower else 10.72),
                                 (roof_strip(wings,height),11.88 if lower else 12.15),
                                 (known_sides,12.06 if lower else 12.22)]:
            pieces.extend(pack(p,new_height) for p in polygons(remaining.intersection(zone)))
            remaining = remaining.difference(zone)
        retained = sorted(polygons(remaining), key=lambda p: -p.area)
        pieces = [pack(p,height) for p in retained] + pieces
        polygons_out = [unpack(p["r"]) for p in pieces]
        assert abs(sum(p.area for p in polygons_out) - original.area) < .001
        assert union_all(polygons_out).symmetric_difference(original).area < .001
        print(f"City {i}: retained {remaining.area:.2f} of {original.area:.2f} m² at {height} m")
        for level in sorted({p["h"] for p in pieces} - {height}):
            area = sum(g.area for g,p in zip(polygons_out,pieces) if p["h"] == level)
            print(f"  {level:6.2f} m: {area:.2f} m²")
        patches.append({"name":"Simcoe Hall","start":part["r"][0][:2],
                        "points":len(part["r"][0]),"h":height,"pieces":pieces})
    assert len(patches) == 2
    for index, height, start, points in REMNANTS:
        part = parts[index]
        rings = part["r"]
        assert not part.get("n") and part["h"] == height and rings[0][:2] == start
        assert len(rings[0]) == points
        patches.append({"name":None,"start":start,"points":points,"h":height,
                        "pieces":[{"h":-.19 - .012*(index in (844, 845)),"r":rings,"t":part["t"]}]})
    OUTPUT.write_text(json.dumps(patches,separators=(",",":"),allow_nan=False)+"\n",
                      encoding="utf8", newline="\n")


if __name__ == "__main__":
    main()
