"""Rectify one photographed wall plane and export a measured draft-facades plan."""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps


def transform(source, target):
    """Map four corner correspondences with an eight-parameter homography."""
    a, b = [], []
    for (x, y), (u, v) in zip(source, target, strict=True):
        a.extend(([x, y, 1, 0, 0, 0, -u*x, -u*y],
                  [0, 0, 0, x, y, 1, -v*x, -v*y]))
        b.extend((u, v))
    return np.append(np.linalg.solve(a, b), 1).reshape(3, 3)


def measure(spec, source, output):
    image = ImageOps.exif_transpose(Image.open(source)).convert("RGB")
    if list(image.size) != spec["imageSize"]:
        raise ValueError("Photo dimensions differ from the marked source")
    points = np.asarray(spec["corners"], dtype=float)
    if points.shape != (4, 2) or not np.isfinite(points).all():
        raise ValueError("Supply four finite pixel pairs")
    edges = np.roll(points, -1, axis=0) - points
    turns = edges[:, 0]*np.roll(edges[:, 1], -1) - edges[:, 1]*np.roll(edges[:, 0], -1)
    if not (np.all(turns > 1) or np.all(turns < -1)):
        raise ValueError("Calibration corners must form an ordered convex quadrilateral")
    width, height = spec["sizeMetres"]
    bays = spec["bays"]
    if min(width, height) <= 0 or not isinstance(bays, int) or bays < 2:
        raise ValueError("Use positive dimensions and at least two repeated bays")
    plane = np.array([[0,0], [width,0], [width,height], [0,height]], dtype=float)
    matrix = transform(points, plane)

    def position(point):
        x, y, w = matrix @ [*point, 1]
        if abs(w) < 1e-10 or not np.isfinite([x,y,w]).all():
            raise ValueError("Point outside calibration")
        return np.array([x/w, y/w])

    left, right, last = map(position, spec["openingPoints"])
    opening = right - left
    pitch = (last[0]-left[0]) / (bays-1)
    if min(opening) <= 0 or pitch < opening[0] or abs(last[1]-left[1]) > opening[1]/4:
        raise ValueError("Mark the first opening's lower start and opposite upper corner, then the last lower start in the same row")
    wall = dict(spec["wall"])
    first = spec.get("startOffsetMetres", 0) + left[0] + opening[0]/2
    base = spec["baseElevationMetres"]
    sills = sorted(base+y for y in [left[1], *[position(p)[1] for p in spec.get("otherSills", [])]])
    wall.update(bays=bays, pitch=round(pitch, 3), firstCenter=round(first, 3),
                sills=[round(y,3) for y in sills], views=[0])
    plan = dict(name=spec["name"], pattern=dict(width=round(opening[0],3),height=round(opening[1],3)),
                views=[spec["view"]],walls=[wall])
    # Pillow samples input pixels for each output pixel. Keep the image upright
    # even on a wall whose baked edge goes right-to-left in the photograph.
    scale = min(80, 1800/max(width,height))
    w, h = max(2, round(width*scale)), max(2,round(height*scale))
    pixels = [[0,h-1],[w-1,h-1],[w-1,0],[0,0]]
    reverse = transform(pixels, points)
    result = image.transform((w,h), Image.Transform.PERSPECTIVE, reverse.ravel()[:8],
                             Image.Resampling.BICUBIC)
    output.mkdir(parents=True, exist_ok=True)
    result.save(output/"rectified.jpg", quality=93)
    (output/"plan.json").write_text(json.dumps(plan,indent=2)+"\n",encoding="utf8")
    print(json.dumps({"width":plan["pattern"]["width"],"height":plan["pattern"]["height"],
                      "pitch":wall["pitch"],"sills":wall["sills"]}))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for arg in ("spec", "photo", "output"):
        parser.add_argument(arg, type=Path)
    args = parser.parse_args()
    try:
        measure(json.loads(args.spec.read_bytes()), args.photo, args.output)
    except (KeyError, ValueError, np.linalg.LinAlgError) as error:
        parser.error(str(error))
