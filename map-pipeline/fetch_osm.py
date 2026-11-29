"""Fetch raw OSM data around UofT St. George (wide enough to cover the rotated play area).

Usage: python fetch_osm.py out.json
"""
import json, sys, time, urllib.parse, urllib.request

# south, west, north, east: King's College Circle +/- ~1.3 km
BBOX = (43.6500, -79.4120, 43.6750, -79.3790)
b = ",".join(map(str, BBOX))
q = f"""
[out:json][timeout:120];
(
  way["building"]({b});
  relation["building"]({b});
  way["highway"]({b});
  way["leisure"~"park|pitch|garden|stadium|track|playground"]({b});
  way["landuse"~"grass|recreation_ground"]({b});
  relation["leisure"~"park|pitch|garden|stadium"]({b});
  way["railway"~"tram|subway"]({b});
  node["railway"="station"]({b});
);
out geom;
"""
data = urllib.parse.urlencode({"data": q}).encode()
MIRRORS = ["https://overpass-api.de/api/interpreter",
           "https://overpass.kumi.systems/api/interpreter",
           "https://overpass.private.coffee/api/interpreter"]
for attempt in range(3):
    for url in MIRRORS:
        try:
            req = urllib.request.Request(url, data=data, headers={"User-Agent": "campus-game-map/0.1"})
            with urllib.request.urlopen(req, timeout=180) as r:
                out = r.read()
            json.loads(out)  # make sure it's real JSON, not an error page
            open(sys.argv[1], "wb").write(out)
            print("ok", url, len(out), "bytes")
            sys.exit(0)
        except Exception as e:
            print("failed", url, e, file=sys.stderr)
    time.sleep(10)
sys.exit(1)
