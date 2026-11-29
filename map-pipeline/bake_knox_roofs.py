"""Remove the City shell from the photographed sky immediately above the Knox porch.

Run with Python and Shapely >= 2.1. The input remains the game's original massing.
Console output identifies every City solid hit, including anonymous source rings.
"""
import json
from math import hypot
from pathlib import Path

from shapely import STRtree, constrained_delaunay_triangles, union_all
from shapely.geometry import LineString, Polygon
from shapely.geometry.polygon import orient

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "game/public/massing.json"
OUTPUT = ROOT / "game/src/fp/knox-roofs.data.json"

# Game x,z points on the front plane. u,v are Sokolov 960 px image controls
# used by the authored model. v=1151 is the foot of the stair.
SOUTH = (781.79, 1142.51)
NORTH = (781.63, 1133.72)
M_PER_PX = hypot(NORTH[0] - SOUTH[0], NORTH[1] - SOUTH[1]) / 934

# Each segment describes the lower edge of photographed sky on the front plane.
# At a vertical step the two adjoining segments have different end heights.
def skyline():
    yield (13, 219, 14, 219)
    for pier in (14, 714):
        pos = pier
        for dx in (1, 146):
            left = pier + dx
            # 135 is the crest of the pier body. The pointed caps start at 136.
            half = 35
            start = left + half / 45
            apex = left + half
            end = left + 69 - 34 / 45
            yield (pos, 135, start, 135)
            yield (start, 135, apex, 91)
            yield (apex, 91, end, 135)
            pos = end
        yield (pos, 135, pier + 220, 135)
    yield (234, 219, 341, 219)
    yield (341, 165, 617, 165)
    yield (617, 219, 714, 219)
    yield (934, 219, 947, 219)


# The front view establishes the full silhouette. For the oblique views use
# the inner notches and crest. The chapel overlaps the south pier in view 3.
VIEWS = {
    0: ((813, 1.7, 1137.56), (13, 947)),
    1: ((809, 1.7, 1134), (260, 714)),
    3: ((806, 1.7, 1124), (260, 714)),
}
LOW_ROOF = 8.62  # estimated hidden flat roof, below the 8.77 m notch
HEIGHT_BIAS = 0.036  # maximum index-dependent elevation added by buildMassing
EDGE_MARGIN = 0.16  # metres of plan clearance for the renderer's wall offsets


def control(u, v):
    t = (u - 13) / 934
    return (SOUTH[0] + t * (NORTH[0] - SOUTH[0]), (1151 - v) * M_PER_PX,
            SOUTH[1] + t * (NORTH[1] - SOUTH[1]))


def at_height(eye, target, height):
    t = (height - eye[1]) / (target[1] - eye[1])
    return (eye[0] + t * (target[0] - eye[0]), eye[2] + t * (target[2] - eye[2]))


def segments(limits):
    for a, va, b, vb in skyline():
        left, right = max(a, limits[0]), min(b, limits[1])
        if right > left:
            slope = (vb - va) / (b - a)
            yield (left, va + (left - a) * slope, right, va + (right - a) * slope)


def ray_hits(parts, footprints, eye, limits):
    """All ground-to-roof City solids intercepted by sample rays (not just the nearest)."""
    index = STRtree(footprints)
    highest = max(p["h"] for p in parts) + HEIGHT_BIAS
    hits = set()
    for a, va, b, vb in segments(limits):
        # Include a ray on either side of every vertical skyline step.
        count = max(2, int(b - a) + 1)
        for j in range(count):
            t = (j + 0.5) / count
            target = control(a + (b - a) * t, va + (vb - va) * t)
            origin = (eye[0], eye[2])
            ray = LineString([origin, at_height(eye, target, highest)])
            for i in index.query(ray):
                height = parts[i]["h"] + HEIGHT_BIAS
                if i in hits or height <= eye[1]:
                    continue
                # Terminate each ascending ray at this solid's own roof height.
                if footprints[i].intersects(LineString([origin, at_height(eye, target, height)])):
                    hits.add(int(i))
    return hits


def polygon(part):
    rings = [list(zip(r[::2], r[1::2])) for r in part["r"]]
    return Polygon(rings[0], rings[1:])


def cut_zone(height):
    strips = []
    for eye, limits in VIEWS.values():
        for a, va, b, vb in segments(limits):
            left, right = control(a, va), control(b, vb)
            strips.append(Polygon([(left[0], left[2]), (right[0], right[2]),
                                   at_height(eye, right, height + HEIGHT_BIAS),
                                   at_height(eye, left, height + HEIGHT_BIAS)]))
    swept = union_all(strips).buffer(EDGE_MARGIN, join_style="round", quad_segs=3)
    # Crossing view fans can surround tiny islands. A continuous roof strip
    # should not leave freestanding spikes there. Source courtyards survive
    # the subsequent intersection with the original footprint.
    return union_all([Polygon(p.exterior) for p in faces(swept)])


def faces(shape):
    if shape.geom_type == "Polygon":
        if not shape.is_empty:
            yield shape
    elif hasattr(shape, "geoms"):
        for child in shape.geoms:
            yield from faces(child)


def pack(poly, height):
    def flat(ring):
        return [round(n, 6) for xy in list(ring.coords)[:-1] for n in xy]

    poly = orient(poly, sign=1.0)
    triangles = constrained_delaunay_triangles(poly).geoms
    return {"h": height, "r": [flat(r) for r in (poly.exterior, *poly.interiors)],
            "t": [v for tri in triangles for v in flat(tri.exterior)]}


def check_pieces(original, pieces):
    polygons = [polygon(piece) for piece in pieces]
    combined = union_all(polygons)
    assert combined.symmetric_difference(original).area < 0.001, "footprint changed"
    assert abs(sum(p.area for p in polygons) - combined.area) < 0.001, "pieces overlap"
    for poly, piece in zip(polygons, pieces):
        coords = piece["t"]
        tris = [Polygon(zip(coords[i:i+6:2], coords[i+1:i+6:2])) for i in range(0, len(coords), 6)]
        assert all(t.is_valid and t.area > 0 for t in tris)
        assert poly.symmetric_difference(union_all(tris)).area < 0.001, "roof coverage"
        assert abs(poly.area - sum(t.area for t in tris)) < 0.001, "roof triangles overlap"


def main():
    parts = json.loads(SOURCE.read_bytes())["parts"]
    footprints = [polygon(p) for p in parts]
    discovered = set()
    for view, (eye, limits) in VIEWS.items():
        if view != 0:
            full = ray_hits(parts, footprints, eye, (13, 947))
            print(f"View {view}, including oblique backgrounds: {sorted(full)}")
        hits = ray_hits(parts, footprints, eye, limits)
        print(f"View {view} sky rays: {[(i, parts[i].get('n'), parts[i]['h']) for i in sorted(hits)]}")
        discovered.update(hits)

    # A changed footprint, new sliver or new background building requires review.
    keys = [(parts[i].get("n"), parts[i]["r"][0][:2], len(parts[i]["r"][0]), parts[i]["h"])
            for i in sorted(discovered)]
    assert keys == [("Knox College", [779.57, 1096.81], 160, 10.35)], keys
    idx, = discovered
    part, original = parts[idx], footprints[idx]
    zone = cut_zone(part["h"])
    high = sorted(faces(original.difference(zone)), key=lambda p: p.area, reverse=True)
    low = list(faces(original.intersection(zone)))
    pieces = [pack(p, part["h"]) for p in high] + [pack(p, LOW_ROOF) for p in low]
    check_pieces(original, pieces)
    for view, (eye, limits) in VIEWS.items():
        assert not ray_hits(pieces, [polygon(p) for p in pieces], eye, limits), f"blocked view {view}"

    patch = {"name": part.get("n"), "start": part["r"][0][:2], "points": len(part["r"][0]),
             "h": part["h"], "pieces": pieces}
    output = json.dumps([patch], separators=(",", ":"), allow_nan=False) + "\n"
    OUTPUT.write_text(output, encoding="utf8", newline="\n")
    changed = original.intersection(zone)
    print(f"Source {idx}, {original.area:.6f} m2; lowered {changed.area:.6f} m2 to {LOW_ROOF} m.")
    print(f"Cut bounds {changed.bounds}; {len(high)} retained and {len(low)} lowered pieces.")


if __name__ == "__main__":
    main()
