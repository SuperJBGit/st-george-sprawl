"""Extract the playable rectangle from TTC GTFS and Toronto shelter GeoJSON."""
import argparse
import csv
import hashlib
import io
import json
import math
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

from shapely.geometry import LineString, Point
from extract_tree_points import game_projection

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "map-pipeline/reference/ttc/inputs.json"


def extract(feed, shelters):
    world = json.loads((ROOT/"game/public/world.json").read_bytes())
    project = game_projection(world)
    def inside(lon, lat):
        x,z = project(float(lat),float(lon))
        return 0 <= x <= world["w"] and 0 <= z <= world["h"]
    with zipfile.ZipFile(feed) as archive:
        def rows(name):
            return csv.DictReader(io.TextIOWrapper(archive.open(name+".txt"),encoding="utf-8-sig"))
        stations = {s["stop_id"]:s for s in rows("stops") if inside(s["stop_lon"],s["stop_lat"])}
        routes = {r["route_id"]:r for r in rows("routes")}
        trips = {r["trip_id"]:(r["route_id"],r["shape_id"],r["trip_headsign"].split(" - ")[0]) for r in rows("trips")}
        variants = defaultdict(Counter)
        times = csv.reader(io.TextIOWrapper(archive.open("stop_times.txt"),encoding="utf-8-sig"))
        header = next(times)
        ti, si, pi, di = [header.index(key) for key in ("trip_id","stop_id","pickup_type","drop_off_type")]
        for row in times:
            if row[si] in stations and (row[pi] != "1" or row[di] != "1"):
                variants[row[si]][trips[row[ti]]] += 1
        shapes = {shape:[] for vv in variants.values() for _,shape,_ in vv}
        for r in rows("shapes"):
            if r["shape_id"] in shapes:
                shapes[r["shape_id"]].append((int(r["shape_pt_sequence"]),project(float(r["shape_pt_lat"]),float(r["shape_pt_lon"]))))
        lines = {k:LineString([pt for _,pt in sorted(v)]) for k,v in shapes.items() if len(v)>=2}
        calendar = list(rows("calendar"))
        stops=[]
        for sid,r in sorted(stations.items()):
            lon,lat = float(r["stop_lon"]),float(r["stop_lat"])
            pt=Point(project(lat,lon))
            services=Counter()
            directions=Counter()
            for (route,shape,heading),count in variants[sid].items():
                services[(routes[route]["route_short_name"],routes[route]["route_type"],heading)] += count
                if shape in lines and routes[route]["route_type"] in ("0","3"):
                    line=lines[shape]
                    v=line.project(pt)
                    a=line.interpolate(max(0,v-5))
                    b=line.interpolate(min(line.length,v+5))
                    directions[round(math.degrees(math.atan2(b.y-a.y,b.x-a.x)))] += count
            stops.append(dict(id=sid,name=r["stop_name"],lon=lon,lat=lat,services=[list(key) for key in sorted(services)],tangents=dict(directions.most_common())))
    assets=[]
    for feat in json.loads(shelters.read_bytes())["features"]:
        g,p=feat["geometry"],feat["properties"]
        lon,lat=g["coordinates"] if g["type"]=="Point" else g["coordinates"][0]
        if inside(lon,lat):
            assets.append(dict(id=p["ID"],site=p["SITEID"],status=p["STATUS"],side=p["SIDE"],street=p["FRONTINGSTREET"],
                               address=p["ADDRESSSTREET"],cross=p["FROMSTREET"],type=p["ASSETTYPE"],style=p["STYLE"],ad=p["POSTERBOARD"],
                               lon=lon,lat=lat))
    result=dict(licence="Contains information licensed under the Open Government Licence - Toronto.",
                gtfsSHA256=hashlib.sha256(feed.read_bytes()).hexdigest(),sheltersSHA256=hashlib.sha256(shelters.read_bytes()).hexdigest(),
                serviceStart=min(r["start_date"] for r in calendar),serviceEnd=max(r["end_date"] for r in calendar),
                stops=stops,assets=sorted(assets,key=lambda a:a["id"]))
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(result,indent=1)+"\n",encoding="utf8")


if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("gtfs",type=Path)
    p.add_argument("shelters",type=Path)
    a=p.parse_args()
    extract(a.gtfs,a.shelters)
