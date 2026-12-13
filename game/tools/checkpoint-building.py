"""Preserve a staged building handoff under the saved project's handoff folder."""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
import zipfile
from urllib.parse import unquote, urlparse
from datetime import datetime, timezone
from pathlib import Path


def project_path(path):
    resolved = Path(path).resolve()
    if os.name == "nt" and not str(resolved).startswith("\\\\?\\"):
        return Path("\\\\?\\" + str(resolved))
    return resolved


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def review_evidence(source, photos, slug):
    folder = source / photos / "builder-review"
    manifest = json.loads((folder / "frames.json").read_text(encoding="utf-8"))
    if manifest["slug"] != slug or manifest["modelSha256"] != sha(source / "game/src/fp/buildings" / (slug + ".model.ts")):
        raise ValueError("The final renders predate the current model. Recapture them.")
    frames = manifest["frames"]
    ids = {frame["id"] for frame in frames}
    corners = {"from-ne", "from-nw", "from-se", "from-sw"}
    if len(ids) != len(frames) or not corners <= ids or not any(re.fullmatch(r"v\d+", i) for i in ids):
        raise ValueError("Include registered photographic comparisons and all four corner views.")
    if not (folder / "index.html").is_file():
        raise ValueError("The review gallery is missing.")
    findings = (folder / "findings.md").read_text(encoding="utf-8-sig")
    section = re.search(r"(?ims)^#{1,4}\s+Photo comparisons?\b[^\n]*\n(.*?)(?=^#{1,2}\s|\Z)", findings)
    if not section:
        raise ValueError("Add ## Photo comparisons in findings.md with each matched vN, reference, differences, fixes and remaining uncertainty.")
    comparisons = section.group(1)
    extras = []
    for frame in frames:
        name = frame["file"]
        if Path(name).name != name or sha(folder / name) != frame["sha256"]:
            raise ValueError("Missing or changed final frame: " + name)
        if frame["id"] in corners:
            continue
        if not re.search(r"\b" + re.escape(frame["id"]) + r"\b", findings):
            raise ValueError("Record the builder's visual verdict for " + frame["id"] + " in findings.md.")
        ref = frame.get("source")
        if not ref:
            raise ValueError("Missing reference for " + frame["id"])
        identifier = frame["id"]
        source_name = Path(unquote(urlparse(ref).path)).name
        if not re.search(r"\b"+re.escape(identifier)+r"\b", comparisons) or not any(s and s in comparisons for s in (ref, unquote(ref),source_name)):
            raise ValueError("Under ## Photo comparisons, include " + identifier + " and its photo filename or URL: " + ref)
        if urlparse(ref).scheme not in ("http", "https"):
            local = (folder / unquote(ref)).resolve()
            if not local.is_relative_to(source / "map-pipeline/reference") or not local.is_file():
                raise ValueError("Missing project evidence: " + ref)
            extras.append(local.relative_to(source))
    return extras


def declared_runtime(source, photos):
    declaration = source / photos / "builder-review/release-files.json"
    if not declaration.exists():
        return []
    names = json.loads(declaration.read_bytes())["runtime"]
    if not isinstance(names, list):
        raise ValueError("release-files.json needs a runtime array")
    files = []
    for name in names:
        if not isinstance(name, str) or not name.startswith(("game/src/", "game/public/")):
            raise ValueError("Expected a project-relative runtime file")
        rel = Path(name)
        if ".." in rel.parts or rel.as_posix() != name or ":" in name:
            raise ValueError("Invalid runtime path: " + name)
        target = (source / rel).resolve()
        if not target.is_relative_to(source.resolve()) or not target.is_file():
            raise ValueError("Missing runtime file: " + name)
        files.append(rel)
    return files


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("slug", help="Building folder name under map-pipeline/reference/photos")
    cli.add_argument("--saved-project", required=True, help="Project that retains worker checkpoints")
    cli.add_argument("--draft", action="store_true", help="Back up unfinished work without a release handoff")
    cli.add_argument("--extra", action="append", default=[], help="Additional project-relative evidence file or directory")
    args = cli.parse_args()
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", args.slug):
        cli.error("Expected a lowercase building folder name.")
    source, saved = project_path("."), project_path(args.saved_project)
    for base in (source, saved):
        if not (base / "game/public/world.json").is_file():
            cli.error("Run from the staging project root and supply the saved project root.")
    refs = Path("map-pipeline/reference")
    model = refs / "models" / (args.slug + ".md")
    photos = refs / "photos" / args.slug
    if not (source / model).is_file() or not (source / photos).is_dir():
        cli.error("The building handoff needs its model log and evidence directory.")
    selections = [model, photos, "game/src", "game/tools", "game/docs/worker-status"]
    reviewed = not args.draft and (saved / "handoff/builder-workspaces.json").is_file()
    gallery_sources = []
    if reviewed:
        try:
            selections.extend(declared_runtime(source, photos))
            gallery_sources = review_evidence(source, photos, args.slug)
            check = subprocess.run(
                ["node", "game/tools/facade-inventory.mjs", "checkpoint", ".", args.saved_project, args.slug],
                capture_output=True, text=True, encoding="utf-8"
            )
            if check.returncode:
                raise ValueError(check.stderr.strip())
            if check.stdout.strip():
                gallery_sources.append(Path(check.stdout.strip()))
            selections.extend(gallery_sources)
        except (OSError, ValueError, KeyError) as error:
            cli.error(f"Review packet incomplete: {error}. Use --draft to preserve work in progress.")
    for extra in args.extra:
        p = Path(extra)
        if p.is_absolute() or p.drive or ".." in p.parts or not (source / p).exists():
            cli.error("Extra evidence must be an existing project-relative path.")
        selections.append(p)
    paths = set()
    for selection in selections:
        start = source / selection
        for f in start.rglob("*") if start.is_dir() else [start]:
            if f.is_file() and "__pycache__" not in f.parts and not f.name.endswith(".tmp"):
                paths.add(f.relative_to(source))

    now = datetime.now(timezone.utc)
    out = saved / "handoff/worker-checkpoints"
    out.mkdir(parents=True, exist_ok=True)
    fd, filename = tempfile.mkstemp(dir=out, prefix=".pending-", suffix=".tmp")
    os.close(fd)
    temp = Path(filename)
    target = out / (("draft." if args.draft else "") + args.slug + "-" + now.strftime("%Y%m%dT%H%M%S%fZ") + ".zip")
    try:
        manifest = {}
        with zipfile.ZipFile(temp, "w", zipfile.ZIP_DEFLATED, compresslevel=1) as archive:
            for rel in sorted(paths):
                data = (source / rel).read_bytes()
                manifest[rel.as_posix()] = hashlib.sha256(data).hexdigest()
                archive.writestr(rel.as_posix(), data)
            archive.writestr("MANIFEST.json", json.dumps(manifest, indent=2))
        with zipfile.ZipFile(temp) as archive:
            for name, digest in json.loads(archive.read("MANIFEST.json")).items():
                with archive.open(name) as entry:
                    if hashlib.file_digest(entry, "sha256").hexdigest() != digest:
                        raise OSError("Archive verification failed for " + name)
            # Another builder may edit unrelated shared source during a snapshot.
            # Require stability for the actual building log and all its submitted photos.
            owned = [p for p in paths if p == model or p.is_relative_to(photos) or
                     p.name == args.slug + ".model.ts"]
            if any(sha(source / p) != manifest[p.as_posix()] for p in owned):
                raise OSError("The handoff changed during capture. Retry when the revision is ready.")
        if reviewed:
            # Present the exact archived frames at their original relative paths.
            # Publish the gallery before the ZIP, which is the queue's ready signal.
            gallery = photos / "builder-review"
            temporary_gallery = Path(tempfile.mkdtemp(prefix=".review-", dir=out))
            try:
                with zipfile.ZipFile(temp) as archive:
                    for p in paths:
                        if p.is_relative_to(gallery) or p in gallery_sources:
                            archive.extract(p.as_posix(), temporary_gallery)
                temporary_gallery.rename(target.with_suffix(""))
            finally:
                if temporary_gallery.exists():
                    shutil.rmtree(temporary_gallery)
        temp.rename(target)
        print(f"Verified {len(paths)} files. Saved handoff/worker-checkpoints/{target.name}")
        if reviewed:
            print("Coordinator gallery:", target.with_suffix("") / gallery / "index.html")
    finally:
        temp.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
