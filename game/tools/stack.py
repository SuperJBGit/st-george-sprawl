"""stack.py REF REF_CROP(x0,y0,x1,y1) REN REN_CROP OUT : reference crop above render crop (same size crops)"""
import os, sys
from PIL import Image


def L(p):
    p = os.path.abspath(p)
    return "\\\\?\\" + p if os.name == "nt" and not p.startswith("\\\\?\\") else p


ref, rc, ren, nc, out = sys.argv[1:6]
a = Image.open(L(ref)).convert("RGB").crop(tuple(map(int, rc.split(","))))
b = Image.open(L(ren)).convert("RGB").crop(tuple(map(int, nc.split(","))))
im = Image.new("RGB", (max(a.width, b.width), a.height + b.height + 6), (255, 0, 0))
im.paste(a, (0, 0)); im.paste(b, (0, a.height + 6))
im.save(L(out)); print(im.size)
