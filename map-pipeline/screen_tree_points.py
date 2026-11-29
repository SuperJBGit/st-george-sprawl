"""Sample dated Toronto orthophotography around City tree points.

python screen_tree_points.py raw/toronto-tree-points.json CACHE_DIR raw/tree-foliage-2025.json
The cache holds public City JPEGs and is optional for subsequent street bakes.
"""
import hashlib
import json
import math
import sys
from collections import defaultdict
from io import BytesIO
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import urlopen

from PIL import Image

SERVICE = "https://gis.toronto.ca/arcgis/rest/services/basemap/cot_ortho_2025_color_8cm/MapServer/export"


def sample(source, cache, output):
    points = json.loads(source.read_text(encoding="utf8"))
    tiles = defaultdict(list)
    for tree_id, lon, lat, *_ in points["points"]:
        phi = math.radians(lat)
        x = 6378137 * math.radians(lon)
        y = 6378137 * math.asinh(math.tan(phi))
        tiles[math.floor(x / 512), math.floor(y / 512)].append((tree_id, x, y, phi))

    cache.mkdir(parents=True, exist_ok=True)
    scores, hashes = {}, {}
    for (i, j), rows in sorted(tiles.items()):
        # 8 projected metres of overlap includes a whole sample disk at tile edges.
        left, bottom = 512*i - 8, 512*j - 8
        top = bottom + 528
        params = dict(bbox=f"{left},{bottom},{left+528},{top}", bboxSR=3857,
                      imageSR=3857, size="1056,1056", format="jpg", f="image")
        name = f"cot_ortho_2025_{i}_{j}.jpg"
        path = cache / name
        raw = path.read_bytes() if path.exists() else urlopen(SERVICE + "?" + urlencode(params), timeout=90).read()
        im = Image.open(BytesIO(raw)).convert("RGB")
        if im.size != (1056, 1056):
            raise ValueError(f"Unexpected image dimensions for {name}")
        if not path.exists():
            path.write_bytes(raw)
        hashes[name] = hashlib.sha256(raw).hexdigest()
        pixels = im.load()
        for tree_id, x, y, phi in rows:
            cx, cy = 2*(x-left), 2*(top-y)
            radius = 2 * 2 / math.cos(phi)  # two ground metres, in image pixels
            green = total = 0
            for u in range(math.floor(cx-radius), math.ceil(cx+radius)):
                for v in range(math.floor(cy-radius), math.ceil(cy+radius)):
                    if (u+.5-cx)**2 + (v+.5-cy)**2 <= radius**2:
                        r, g, b = pixels[u, v]
                        green += g > 30 and g-r >= 5 and g-b >= 7
                        total += 1
            scores[tree_id] = round(100*green/total)
    result = dict(source_sha256=points["archive_sha256"], service=SERVICE,
                  image_sha256=hashes, green_percent=sorted(scores.items()))
    output.write_text(json.dumps(result, separators=(",", ":"))+"\n", encoding="utf8")
    print(f"{len(scores)} points sampled in {len(tiles)} dated images")


if __name__ == "__main__":
    sample(*map(Path, sys.argv[1:]))
