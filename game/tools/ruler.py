"""crop an image region with a pixel ruler: ruler.py IMG x0 y0 x1 y1 scale OUT"""
import os, sys
from PIL import Image, ImageDraw


def long(p):
    p = os.path.abspath(p)
    return "\\\\?\\" + p if os.name == "nt" and not p.startswith("\\\\?\\") else p


img, x0, y0, x1, y1, s, out = sys.argv[1], *map(int, sys.argv[2:6]), float(sys.argv[6]), sys.argv[7]
a = Image.open(long(img)).convert("RGB")
c = a.crop((x0, y0, x1, y1)).resize((int((x1 - x0) * s), int((y1 - y0) * s)))
d = ImageDraw.Draw(c)
step = 10 if s >= 2 else 20
for x in range((x0 // step + 1) * step, x1, step):
    X = (x - x0) * s
    big = x % (step * 5) == 0
    d.line([(X, 0), (X, 10 if big else 5)], fill=(255, 0, 0))
    if big: d.text((X + 2, 10), str(x), fill=(255, 0, 0))
for y in range((y0 // step + 1) * step, y1, step):
    Y = (y - y0) * s
    big = y % (step * 5) == 0
    d.line([(0, Y), (10 if big else 5, Y)], fill=(255, 0, 0))
    if big: d.text((12, Y - 5), str(y), fill=(255, 0, 0))
c.save(out)
print(c.size)
