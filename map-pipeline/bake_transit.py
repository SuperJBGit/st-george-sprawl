"""Register TTC boarding places separately from City shelter assets and OSM poles."""
import argparse
import json
import math
import re
from collections import defaultdict
from pathlib import Path
from shapely import STRtree, affinity
from shapely.geometry import LineString, Point, Polygon, box
from bake_bike_share import polygons, pairs
from college_fixtures import SHELTER_ROOF_LONLAT
from extract_tree_points import game_projection

ROOT = Path(__file__).resolve().parents[1]
D = ROOT/"map-pipeline/reference/ttc"
PUBLIC = ROOT/"game/public"
LEGACY_SITES = {"1987":"1464","1979":"8635","2132":"1460","1931":"1456","1930":"1459"}


def load(p):
    return json.loads(p.read_bytes())


def street(s):
    s = s.lower().replace("'","").replace("’","")
    words = {"street":"st","avenue":"ave","road":"rd","crescent":"cres","west":"w","east":"e"}
    return " ".join(words.get(w,w) for w in s.split())


def oriented(x,z,angle,width,depth):
    rect = affinity.rotate(box(-width/2,-depth/2,width/2,depth/2),angle,origin=(0,0),use_radians=True)
    return affinity.translate(rect,xoff=x,yoff=z)


def bake():
    data=load(D/"inputs.json")
    controls=load(D/"roof-controls.json")
    w=load(PUBLIC/"world.json")
    project=game_projection(w)
    bounds=box(0,0,w["w"],w["h"])
    def pos(r):
        return project(r["lat"],r["lon"])
    streets=defaultdict(list)
    for r in w["roads"]:
        if r.get("n"): streets[street(r["n"])].append(LineString(pairs(r["p"])))
    blocked=list(polygons(load(PUBLIC/"massing.json")["parts"]))+list(polygons(w["buildings"]))
    street_data=load(PUBLIC/"street.json")
    for key,radius in {"trees":.27,"lamps":.13,"signals":.2,"benches":.55,"racks":.24,"postboxes":.30,"hydrants":.24}.items():
        blocked.extend(Point(r[:2]).buffer(radius) for r in street_data[key])
    for b in load(ROOT/"game/src/fp/bikeShareStations.json")["stations"]:
        blocked.append(oriented(b["x"],b["z"],b["heading"],1+math.ceil(b["capacity"]/b["rows"])*.75,2.38 if b["rows"]==1 else 4.42))
    bins=STRtree([Point(r[:2]).buffer(.29) for r in street_data["bins"]])
    solids=STRtree(blocked)
    tiles=load(PUBLIC/"road-mesh.json")["tiles"]
    pavement=[]
    for tile in tiles:
        v=list(zip(tile["xyz"][::3],tile["xyz"][2::3]))
        ids=tile["indices"]
        for i in range(0,len(ids),3):
            p=Polygon([v[j] for j in ids[i:i+3]])
            if p.area>.001:pavement.append(p)
    asphalt=STRtree(pavement)
    crossings=STRtree([oriented(x,z,h,3.8,width-.6) for x,z,h,width in street_data["crossings"]])
    track_lines=[LineString(pairs(r)) for r in w["rails"] if len(r)>=4]
    track_clearance=STRtree([ln.buffer(1.40,cap_style="flat") for ln in track_lines])
    occupied=[]
    def clear(shape,median=False,binContact=None):
        return (bounds.covers(shape) and not solids.query(shape,predicate="intersects").size
                and (median or not asphalt.query(shape,predicate="intersects").size)
                and not bins.query(shape if binContact is None else binContact,predicate="intersects").size
                and not crossings.query(shape,predicate="intersects").size and not any(shape.intersects(p) for p in occupied))

    osm=[r for r in load(ROOT/"map-pipeline/raw/osm_street.json")["elements"] if r["type"]=="node" and r.get("tags",{}).get("highway")=="bus_stop" and bounds.covers(Point(pos(r)))]
    stops={s["id"]:s for s in data["stops"] if any(v[1] in ("0","3") for v in s["services"])}
    stops_audit={}
    for sid,s in stops.items():
        x,z=pos(s)
        angle=math.radians(int(next(iter(s["tangents"]))))
        name=street(s["name"].split(" at ")[0])
        if name=="gerrard st e":name="gerrard st w"
        lines=streets.get(name,[])
        if not lines and name.endswith((" w"," e")):lines=streets.get(name[:-2],[])
        line=min(lines,key=Point(x,z).distance) if lines else None
        if line:
            t=line.project(Point(x,z));a=line.interpolate(max(0,t-1));b=line.interpolate(min(line.length,t+1))
            axis=math.atan2(b.y-a.y,b.x-a.x)
            if math.cos(axis-angle)<0:axis+=math.pi
        else:axis=angle
        right=math.atan2(math.cos(axis),-math.sin(axis))
        side=["east","south","west","north"][round(right/(math.pi/2))%4]
        stops_audit[sid]=dict(boardingSide=side,boardingPlace="median" if sid in controls else "curb or terminal",name=s["name"],xy=[round(x,2),round(z,2)],services=s["services"],travel=round(angle,5),
                              axis=round(axis,5),street=name,assets=[],osm=[],pole="unresolved")
    matches=[]
    for node in osm:
        ref=node["tags"].get("ref","").lstrip("0")
        for sid,s in stops.items():
            distance=math.dist(pos(s),pos(node))
            if (ref==sid and distance<=25) or distance<=15:
                matches.append((0 if ref==sid else 1,distance,sid,node))
    used=set()
    for rank,dist,sid,node in sorted(matches,key=lambda it:(it[0],it[1])):
        if node["id"] in used or stops_audit[sid]["osm"]:continue
        a=stops_audit[sid];angle=a["axis"];x,z=pos(node);sx,sz=a["xy"]
        # Points several metres across the route can belong to a different carriageway.
        if abs(-(x-sx)*math.sin(angle)+(z-sz)*math.cos(angle))>5.0:continue
        used.add(node["id"]);a["osm"]=[node["id"],round(x,2),round(z,2),node["tags"].get("shelter","unknown"),"ref" if rank==0 else "proximity"]

    assets=[];sets=defaultdict(list);roofs=[];poles=[]
    for a in data["assets"]:
        sid=LEGACY_SITES.get(a["site"],re.sub(r"^T(\d+)[A-Z]?$",r"\1",a["site"]))
        audit=dict(id=a["id"],site=a["site"],stop=sid,type=a["type"],side=a["side"],status=a["status"])
        assets.append(audit)
        if a["status"]!="Existing":
            audit["result"]="excluded by City status";continue
        if sid in stops_audit:stops_audit[sid]["assets"].append(a["id"])
        sets[sid].append((a,audit))
    def roof(sid,x,z,h,length,depth,kind,ad,median=False):
        for correction in ([0,.25,.5,.75,1] if median else [0,.4,.8,1.2,1.6,2,2.5,3]):
            px=x-math.sin(h)*correction;pz=z+math.cos(h)*correction
            outline=oriented(px,pz,h,length,depth)
            # A bin can stand below an island canopy. Test its actual uprights
            # and back glass, rather than rejecting the whole overhead rectangle.
            contact=None
            if median:
                cos,sin=math.cos(h),math.sin(h)
                def pt(u,v):return Point(px+cos*u-sin*v,pz+sin*u+cos*v)
                half,back=length/2-.085,depth/2-.09
                contact=LineString([pt(-half,back),pt(half,back)]).buffer(.045)
                for u in [-half,half]:
                    contact=contact.union(pt(u,-back).buffer(.05))
            if median and track_clearance.query(outline,predicate="intersects").size:
                continue
            if clear(outline.buffer(.015),median,contact):
                occupied.append(outline)
                roofs.append(dict(site=sid,x=round(px,3),z=round(pz,3),angle=round(h,6),length=round(length,2),depth=depth,kind=kind,ad=ad))
                return round(correction,2)
        return None
    for sid,group in sets.items():
        h=stops_audit[sid]["axis"] if sid in stops_audit else math.pi if sid=="814" else math.pi/2
        if sid in controls:
            c=controls[sid];h=math.atan2(c["axis"][1],c["axis"][0])
            ok=[]
            for x,z,length in c["roofs"]:
                correction=roof(sid,x,z,h,length,1.48,"median",False,True)
                if correction is None:
                    correction=roof(sid,x,z,h,length-.4,1.48,"median",False,True)
                ok.append(correction)
            for _,a in group:
                a["result"]=f"2025 roof spans {sum(v is not None for v in ok)}/2 registered"
                a["trackFitMetres"]=ok
            continue
        for a,audit in group:
            x,z=pos(a)
            if a["id"]=="SH-03465":x,z=project(SHELTER_ROOF_LONLAT[1],SHELTER_ROOF_LONLAT[0])
            # A stop pole can sit apart from the roof. Preserve the surveyed College correction.
            length=3.5 if sid=="235" else 3.8
            corr=roof(sid,x,z,h,length,1.55,"curb",a["ad"]=="Yes")
            audit["result"]="footprint conflict or outside map" if corr is None else f"City asset; {corr:g} m outward fit"

    for sid,a in stops_audit.items():
        if a["name"].endswith("Station") and " at " not in a["name"]:
            a["pole"]="station terminal, no street pole assigned";continue
        if sid in controls:
            a["pole"]="median boarding, separate pole unlocated";continue
        if a["assets"] and not a["osm"]:
            a["pole"]="shelter located, sign support unlocated";continue
        if a["assets"] and a["osm"] and a["osm"][3]=="yes":
            a["pole"]="sheltered platform point, no distinct pole evidence";continue
        if a["osm"] and a["osm"][3]=="yes" and not a["assets"]:
            a["shelterNote"]="OSM shelter tag only; no Current City roof confirmed"
        pt=a["osm"][1:3] if a["osm"] else a["xy"]
        h=a["axis"];rx,rz=-math.sin(h),math.cos(h)
        lines=streets.get(a["street"],[])
        if not lines and a["street"].endswith((" w"," e")):lines=streets.get(a["street"][:-2],[])
        if not lines:
            a["pole"]="fronting road unresolved";continue
        line=min(lines,key=Point(*pt).distance);q=line.interpolate(line.project(Point(*pt)))
        for offset in (0,.5,1,1.5,2,2.5,3,4,5,6):
            x=pt[0]+rx*offset;z=pt[1]+rz*offset;disc=Point(x,z).buffer(.11)
            if (x-q.x)*rx+(z-q.y)*rz<.35 or not clear(disc):continue
            occupied.append(disc);poles.append(dict(stop=sid,x=round(x,3),z=round(z,3),angle=h))
            a["pole"]=("OSM platform" if a["osm"] else "GTFS boarding point")+"; estimated sign support"
            a["outwardFit"]=offset;break
        else:a["pole"]="clear boarding-side support unresolved"
    # Validate sidedness independently against mapped fronting roads or tracks.
    for obj in [*poles,*roofs]:
        sid=obj.get("stop",obj.get("site"))
        a=stops_audit.get(sid)
        if not a:continue
        median=obj.get("kind")=="median"
        lines=track_lines if median else streets.get(a["street"],[])
        if not lines:lines=streets.get(a["street"][:-2],[])
        if not lines:raise ValueError(f"Missing side control for {sid}")
        pt=Point(obj["x"],obj["z"]);ln=min(lines,key=pt.distance)
        nearest=ln.interpolate(ln.project(pt));h=obj["angle"]
        delta=-(pt.x-nearest.x)*math.sin(h)+(pt.y-nearest.y)*math.cos(h)
        if delta<=0:raise ValueError(f"Wrong boarding side at {sid}")
        a.setdefault("sideChecksMetres",[]).append(round(delta,2))
    if len({p["stop"] for p in poles})!=len(poles):
        raise ValueError("Duplicate rendered stop")
    removed={asset["stop"] for asset in assets if asset["status"]!="Existing"}
    for sid,a in stops_audit.items():
        a["renderedRoofs"]=sum(r["site"]==sid for r in roofs)
        if a["assets"]:a["shelterEvidence"]="existing City asset"
        elif sid in removed:a["shelterEvidence"]="City temporarily removed"
        elif a["osm"] and a["osm"][3]=="no":a["shelterEvidence"]="OSM no shelter; no existing City asset"
        elif a.get("shelterNote"):a["shelterEvidence"]="OSM yes; no corroborated roof"
        else:a["shelterEvidence"]="no mapped City roof; physical status unresolved"
    out=dict(poles=poles,shelters=roofs)
    audit=dict(stops=stops_audit,assets=assets,unusedOSM=[n["id"] for n in osm if n["id"] not in used],
               excludedSubway=[s["id"] for s in data["stops"] if s["id"] not in stops],
               oldCounts={k:len(street_data[k]) for k in ("stops","shelters")})
    return out,audit


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--check",action="store_true")
    args=p.parse_args()
    out,audit=bake()
    for path,obj in [(ROOT/"game/src/fp/ttcFixtures.json",out),(D/"audit.json",audit)]:
        if args.check:
            if obj!=load(path):raise ValueError(f"Snapshot differs: {path}")
        else:path.write_text(json.dumps(obj,indent=1)+"\n",encoding="utf8")
    print(len(audit["stops"]),"surface stops,",len(out["poles"]),"poles,",len(out["shelters"]),"roof spans")
