"""Side-by-side reference photo | game render sheets.

  python tools/compare.py <reference image> <render png> <out png> ["left label"] ["right label"] [crop x0,y0,x1,y1]

Paths may be longer than Windows' 260-character limit (tool-result screenshots are).
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont


def long(p):
    p = os.path.abspath(p)
    return "\\\\?\\" + p if os.name == "nt" and not p.startswith("\\\\?\\") else p


ref, ren, out = sys.argv[1:4]
labels = [sys.argv[4] if len(sys.argv) > 4 else "Reference", sys.argv[5] if len(sys.argv) > 5 else "Game render"]
crop = tuple(int(v) for v in sys.argv[6].split(",")) if len(sys.argv) > 6 else None
a = Image.open(long(ref)).convert("RGB")
b = Image.open(long(ren)).convert("RGB")
if crop: a = a.crop(crop)
W = 760
a = a.resize((W, int(a.height * W / a.width)))
b = b.resize((W, int(b.height * W / b.width)))
H = max(a.height, b.height)
img = Image.new("RGB", (W * 2 + 10, H + 36), (24, 26, 30))
img.paste(a, (0, 36)); img.paste(b, (W + 10, 36))
d = ImageDraw.Draw(img)
try: f = ImageFont.truetype("arialbd.ttf", 20)
except OSError: f = ImageFont.load_default()
d.text((8, 8), labels[0], fill=(255, 255, 255), font=f)
d.text((W + 18, 8), labels[1], fill=(255, 255, 255), font=f)
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
img.save(long(out))
print("wrote", out, img.size)
