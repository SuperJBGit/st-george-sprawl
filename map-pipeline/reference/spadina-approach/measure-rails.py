import json,os,math
from pathlib import Path
from PIL import Image
import numpy as np
d=Path(__file__).resolve().parent
j=json.loads((d/'city-check.json').read_bytes())
view=j['views'][0]
def control(im,rail):
 # At the registered gauge sample the centre pixel and its two immediate horizontal neighbours
 # only when they fall between the projected gauge control and pavement references.
 pts=np.array(rail); cx,cy=pts[2]; row=int(cy)
 left,right=sorted((pts[0,0],pts[-1,0]))
 if not (2<left<right<im.shape[1]-2 and 1<row<im.shape[0]-1):return None
 p=im[row]; a=int(left); b=int(right); mid=int(cx)
 if mid<=a or mid>=b:return None
 flange=p[max(a+1,mid-1):min(b,mid+2)]
 if not len(flange):return None
 return min(p[a],p[b])-flange.min()
allrows={}
for phase in ['before','after']:
 im=np.array(Image.open(d/('college-long-'+phase+'.png')).convert('L'),float)
 rows=[]
 for c in view['controls']:
  samples=[control(im,r) for r in c['pixels']]
  if None in samples: continue
  rows.append(dict(distance=round(c['d'],1),z=c['z'],contrast=[int(x) for x in samples],cleared=bool(min(samples)>=7)))
 allrows[phase]=rows
 print(phase,'at distance [m], contrast [right/left gauge]',[(r['distance'],r['contrast']) for r in rows[::3]])
(d/'rail-readability.json').write_text(json.dumps(allrows,indent=2),encoding='utf8')
