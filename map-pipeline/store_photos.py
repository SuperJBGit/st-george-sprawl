"""Copy every photo referenced in reference/walk/log.jsonl into reference/photos/<slug>/ with a descriptive
name, and point the log at the copy (keeping the original path in image_original). Safe to re-run.

  python store_photos.py
"""
import json, os, re, shutil, sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HERE, "reference")
log = os.path.join(REF, "walk", "log.jsonl")
rows = [json.loads(l) for l in open(log, encoding="utf-8") if l.strip()]
n = 0
for r in rows:
    src = r.get("image_original") or r.get("image") or ""
    if os.name == "nt" and src and not src.startswith("\\\\?\\"):
        src = "\\\\?\\" + os.path.abspath(src.replace("/", "\\"))   # long-path prefix (> 260 chars)
    if not os.path.exists(src):
        if r.get("image") and os.path.exists(r["image"]):
            continue
        print("missing:", src[-60:])
        continue
    slug = r.get("slug") or re.sub(r"[^a-z0-9]+", "-", (r.get("building") or "unknown").lower()).strip("-")
    sub = os.path.join("streetscape", slug) if r.get("building") == "streetscape" else slug
    d = os.path.join(REF, "photos", sub)
    long = (lambda q: "\\\\?\\" + os.path.abspath(q)) if os.name == "nt" else (lambda q: q)
    os.makedirs(long(d), exist_ok=True)
    date = re.sub(r"[^0-9A-Za-z]+", "-", str(r.get("date") or "nodate")).strip("-")
    ext = os.path.splitext(src)[1] or ".jpg"
    # short names: this folder's absolute path is already long
    dst = os.path.join(d, f"{r.get('source', 'sv')[:2]}_{date}_h{r.get('heading')}_p{r.get('pitch')}_{n:03d}{ext}")
    shutil.copyfile(src, long(dst))
    r["image_original"] = src
    r["image"] = dst
    n += 1
open(log, "w", encoding="utf-8").write("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows))
print("copied", n, "photos")
