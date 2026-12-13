"""Rebuild searchable addresses and source-backed place names without renaming collision or modelling keys.
Run python map-pipeline/build_place_index.py after rebaking world.json. Requires only the standard library.
"""
import json, math, re
from pathlib import Path
from collections import defaultdict
ROOT=Path(__file__).resolve().parent.parent
PUBLIC=ROOT/'game/public'
world=json.loads((PUBLIC/'world.json').read_bytes())
raw=json.loads((ROOT/'map-pipeline/raw/osm_wide.json').read_bytes())
g=world['geo']
c,s=math.cos(-g["theta"]),math.sin(-g["theta"])
def point(p):
    x=(p['lon']-g['lon0'])*g['mx']
    y=(g['lat0']-p['lat'])*g['my']
    return round(c*x-s*y-g['x0'],1),round(s*x+c*y-g['y0'],1)

# Compare the complete exterior vertex set in the baked grid. Reject a changed
# footprint, ambiguous match or clipped outline instead of using a nearby point.
sources=defaultdict(list)
for e in raw['elements']:
    t=e.get('tags',{})
    if e['type']!='way' or 'building' not in t: continue
    ring=e.get('geometry',[])
    if len(ring)<4 or ring[0]!=ring[-1]:continue
    sources[frozenset(map(point,ring))].append(e)
links={}
for i,b in enumerate(world['buildings']):
    r=b['r'][0]
    key=frozenset(zip(r[::2],r[1::2]))
    if len(key)<3 or len(sources[key])!=1:continue
    e=sources[key][0]
    t=e['tags']
    num=t.get('addr:housenumber','').strip()
    street=t.get('addr:street','').strip()
    addr=num+' '+street if re.fullmatch(r'\d+[A-Za-z]?(?:-\d+[A-Za-z]?)?',num) and street else ''
    links[i]={'way':e['id'],'address':addr}

# Each entry has a stable OSM way, display name, verified address, public
# source and optionally a different dispatch name used to attach later walls.
records=json.loads((ROOT/'map-pipeline/reference/place-names.json').read_bytes())
names={row[0]:row[1:] for row in records}
assert len(records)==len(names)
used=set()
results={}
for i,link in links.items():
    b=world['buildings'][i]
    if b.get('n'):continue
    way=link['way']
    item=dict(link)
    if way in names:
        label,addr,url,*model=names[way]
        if link['address'] and addr!=link['address']:raise ValueError(('Check address conflict',way))
        assert url.startswith('https://') and way not in used
        used.add(way)
        item.update(name=label,address=addr,source=url)
        if model:item.update(model=model[0])
    if not item['address']:continue
    # Re-check the complete exterior at load time using a small FNV-1a fingerprint.
    sig=2166136261
    for value in b['r'][0]:
        sig=((sig ^ round(value*10))*16777619) & 0xffffffff
    item['ring']=sig
    results[i]=item
if used!=names.keys():raise ValueError(('Review unmatched or newly named ways',names.keys()-used))
(PUBLIC/'place-index.json').write_text(json.dumps(results,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf8')
print(len(results),'previously unnamed places, including',len(used),'sourced display names')
