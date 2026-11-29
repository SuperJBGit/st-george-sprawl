"""Clip Toronto's WGS84 Tree Point shapefile to the game rectangle.

Usage: python extract_tree_points.py tree_wgs84.zip world.json toronto-tree-points.json
Requires pyshp 2.x. The normal street bake reads the small offline extract.
"""
import hashlib
import json
import math
import shutil
import sys
from contextlib import ExitStack
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryFile
from zipfile import ZipFile


def game_projection(world):
    g = world["geo"]
    c, s = math.cos(-g["theta"]), math.sin(-g["theta"])

    def project(lat, lon):
        e = (lon - g["lon0"]) * g["mx"]
        south = (g["lat0"] - lat) * g["my"]
        return e * c - south * s - g["x0"], e * s + south * c - g["y0"]

    return project


def extract(archive, world, output):
    import shapefile

    project = game_projection(world)
    rows = []
    with ExitStack() as stack:
        z = stack.enter_context(ZipFile(archive))
        prefix = "TOPO_TREE_WGS84."
        if b'EPSG",4326' not in z.read(prefix + "prj"):
            raise ValueError("Expected WGS84 longitude/latitude geometry")
        # pyshp seeks to the DBF header for each selected record. Decompress once.
        dbf = stack.enter_context(TemporaryFile())
        with z.open(prefix + "dbf") as source:
            shutil.copyfileobj(source, dbf)
        reader = shapefile.Reader(shp=BytesIO(z.read(prefix + "shp")), dbf=dbf)
        if reader.shapeType != shapefile.POINT:
            raise ValueError("Expected individual point geometry")
        for shape in reader.iterShapes():
            lon, lat = shape.points[0]
            x, y = project(lat, lon)
            if 0 <= x <= world["w"] and 0 <= y <= world["h"]:
                rec = reader.record(shape.oid)
                rows.append([rec.OBJECTID, lon, lat, rec.LAST_GEOME, rec.DERIVED_HE])
    with archive.open("rb") as f:
        sha = hashlib.file_digest(f, "sha256").hexdigest()
    with output.open("w", encoding="utf8", newline="\n") as f:
        f.write('{"archive_sha256":' + json.dumps(sha) + ',\n')
        f.write('"fields":["objectid","longitude","latitude","last_geometry_edit","derived_height_m"],\n"points":[\n')
        f.write(",\n".join(json.dumps(row, separators=(",", ":")) for row in sorted(rows)))
        f.write("\n]}\n")
    print(f"{len(rows)} City points, source SHA-256 {sha}")


if __name__ == "__main__":
    archive, world, output = map(Path, sys.argv[1:])
    extract(archive, json.loads(world.read_text(encoding="utf8")), output)
