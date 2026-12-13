"""Inventory staged project files and durable worker checkpoints against the saved checkout.
Run from either checkout. Outputs coordinator reports under the saved project's handoff folder.
"""
import hashlib
import json
import os
import re
import sqlite3
import tempfile
import zipfile
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path


def long_path(path):
    path = str(Path(path).resolve())
    prefix = chr(92) * 2 + "?" + chr(92)
    return Path(prefix + path if os.name == "nt" and not path.startswith(prefix) else path)


def read_json(path):
    return json.loads(path.read_bytes())


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def atomic(path, data):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        stream.write(data.encode("utf-8"))
    os.replace(stream.name, path)


def query(path, sql):
    with sqlite3.connect(path.as_posix().replace("//?/", "file:") + "?mode=ro", uri=True) as db:
        db.row_factory = sqlite3.Row
        return [dict(r) for r in db.execute(sql)]


def category(path):
    if path.startswith(("game/src/", "game/public/")) or re.fullmatch(r"game/[^/]+", path):
        return "runtime"
    if path.startswith(("map-pipeline/reference/", "game/.renders/")):
        return "evidence"
    if path.startswith("map-pipeline/raw/"):
        return "bake input"
    return "tool, documentation or project input"


def files(folder):
    for parent, dirs, names in os.walk(folder):
        dirs[:] = [d for d in dirs if d not in {".git","node_modules","dist","__pycache__",".cache",".vite"}]
        if Path(parent) == folder:
            dirs[:] = [d for d in dirs if d not in {"handoff",".claude",".codex"}]
        for name in names:
            if not name.endswith((".tmp",".pyc")):
                yield Path(parent) / name


def building_slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def wall_key(row):
    return (row.get("building"), tuple(row.get("a", [])), tuple(row.get("b", [])), row.get("view"))


def audit():
    config = read_json(Path(__file__).resolve().parents[2] / "handoff/builder-workspaces.json")
    stage, saved = (long_path(config[k]) for k in ("staging","saved"))
    records = saved / "handoff/worker-checkpoints"
    output = saved / "handoff/release-audit"
    output.mkdir(exist_ok=True)
    builds = query(records/"builder-handoffs.sqlite", "select * from builds order by rowid")
    reviews = query(records/"production-board.sqlite", "select * from reviews")
    inspections = query(records/"production-board.sqlite", "select building,checkpoint,finished from visual_reviews")
    claims = {b["packet"].split("/photos/")[-1].split("/")[0]: b for b in builds}
    decisions = {building_slug(r["building"]): r for r in reviews}
    inspections = {r["checkpoint"]: r for r in inspections}
    evidence = read_json(saved/"game/public/coverage-evidence.json")
    checked = {wall_key(r) for r in evidence["facades"]}
    provisional = {wall_key(r) for r in evidence["uncertainFacades"]}
    cache, differences, manifests, gaps, issues = {}, {}, {}, [], []
    cache_path = output / "digests.json"
    previous = read_json(cache_path) if cache_path.exists() else {}
    def hashed(path):
        key = str(path)
        stat = path.stat()
        stamp = [stat.st_size,stat.st_mtime_ns,stat.st_ctime_ns]
        hit = previous.get(key)
        value = hit[-1] if hit and hit[:3] == stamp else digest(path)
        cache[key] = stamp + [value]
        return value
    def compare(rel, value, origin):
        target = saved / rel
        deployed = hashed(target) if target.is_file() else None
        if value == deployed:
            return
        row = differences.setdefault(rel,dict(kind=category(rel),saved=deployed,origins={}))
        row["origins"][origin] = value
    archive_wall_digests = {}
    def coverage(rel, data, origin):
        for r in data.get("facades", []):
            if wall_key(r) not in checked:
                gaps.append(dict(origin=origin,path=rel,label=r.get("label"),view=r.get("view"),
                                 building=r.get("building"),a=r.get("a"),b=r.get("b"),
                                 status="provisional only" if wall_key(r) in provisional else "unreconciled candidate"))
    for file in files(stage):
        rel = file.relative_to(stage).as_posix()
        if file.is_symlink():
            issues.append("Inspect link manually: "+rel)
            continue
        try:
            compare(rel, hashed(file), "staging")
            if "coverage" in file.name.lower() and file.suffix == ".json" and "/photos/" in rel:
                coverage(rel,read_json(file),"staging")
        except (ValueError,OSError) as err:
            issues.append(rel+": "+str(err))
    # A checkpoint contains other workers' snapshots too. Index all runtime hashes,
    # but only add archive-only evidence or geometry to the backlog under its owner.
    model_pattern = re.compile(r"game/src/fp/buildings/([^/]+)\.model\.ts$")
    for archive in sorted(records.glob("*.zip")):
        slug = re.sub(r"-\d{8}T\d+Z$", "", archive.stem.removeprefix("draft."))
        try:
            with zipfile.ZipFile(archive) as z:
                if "MANIFEST.json" in z.namelist():
                    manifest = json.loads(z.read("MANIFEST.json"))
                else:
                    manifest = {i.filename: hashlib.sha256(z.read(i)).hexdigest()
                                for i in z.infolist() if not i.is_dir() and i.filename.startswith(("game/src/","map-pipeline/reference/"))}
                for rel, value in manifest.items():
                    if ".." in Path(rel).parts or Path(rel).is_absolute():
                        raise ValueError("Unexpected archive path: "+rel)
                    model = model_pattern.fullmatch(rel)
                    own = (model and model[1] == slug) or rel.startswith("map-pipeline/reference/photos/"+slug+"/") or rel == "map-pipeline/reference/models/"+slug+".md"
                    if own or (not (stage/rel).exists() and not (saved/rel).exists() and category(rel) == "runtime"):
                        compare(rel,value,archive.name)
                    if own and "/photos/" in rel and "coverage" in Path(rel).name and rel.endswith(".json") and not (stage/rel).is_file():
                        raw = z.read(rel)
                        archive_wall_digests[archive.name, rel] = hashlib.sha256(raw).hexdigest()
                        coverage(rel,json.loads(raw),archive.name)
                    if model and model[1] == slug:
                        manifests[archive.name] = value
        except (ValueError,OSError,zipfile.BadZipFile) as err:
            issues.append(archive.name+": "+str(err))
    # Hold legacy comparisons apart from open requests. Neither the source packet
    # nor the live map is edited. Reopen if the geometry, source or marker changes.
    ledger_file = output / "wall-reconciliations.json"
    wall_reviews = read_json(ledger_file) if ledger_file.is_file() else {}
    reviewed_walls, pending_walls = [], []
    for row in gaps:
        name, rel = row["building"], row["path"]
        record = wall_reviews.get(name)
        if record:
            origin = row["origin"]
            if origin == "staging":
                source = record["sources"].get(rel)
                actual = hashed(stage/rel) if (stage/rel).is_file() else None
            else:
                # A historical packet may carry the same proposal under a different
                # path. Require a separate decision pinned to that exact member.
                source = record.get("archives", {}).get(origin, {}).get(rel)
                actual = archive_wall_digests.get((origin, rel))
            model = "game/src/fp/buildings/" + building_slug(record["slug"]) + ".model.ts"
            rows = [[r for r in evidence[k] if r.get("building") == name]
                    for k in ("facades", "uncertainFacades")]
            if ((stage/model).is_file() and (saved/model).is_file() and source and source == actual
                    and record["staging"] == hashed(stage/model) and record["saved"] == hashed(saved/model)
                    and record["markers"] == hashlib.sha256(json.dumps(rows, sort_keys=True).encode()).hexdigest()):
                reviewed_walls.append(dict(row, reason=record["note"]))
                continue
        pending_walls.append(row)
    gaps = pending_walls
    models=[]
    slugs={m[1] for f in differences if (m:=model_pattern.fullmatch(f))}
    aliases = {building_slug(b["name"]): key for key, b in claims.items()}
    slugs.update(aliases.get(building_slug(r["building"]), building_slug(r["building"])) for r in gaps if r.get("building"))
    for slug in sorted(slugs):
        rel = "game/src/fp/buildings/"+slug+".model.ts"
        deployed = hashed(saved/rel) if (saved/rel).is_file() else None
        claim = claims.get(slug,{})
        review = decisions.get(building_slug(claim.get("name",slug)),{})
        ck = claim.get("checkpoint")
        amended = records/"reviewer-amendments"/str(ck).removesuffix(".zip")/(slug+".model.ts")
        effective = hashed(amended) if amended.is_file() else manifests.get(ck)
        if claim and not ck:
            reason = "Builder owns an active claim; wait for its checkpoint."
        elif ck and deployed and deployed == effective:
            reason = "Released model matches checkpoint or amendment. Reconcile remaining evidence or newer staging edits individually."
        elif ck and review.get("checkpoint")==ck and review.get("stage"):
            reason = review["stage"]+" — "+review["detail"]
        elif ck and inspections.get(ck,{}).get("finished"):
            reason = "Independent review ready. Integrate exact checkpoint and approved amendments."
        elif ck:
            reason = "Checkpoint exists. Integrate from the verified builder gallery, using any assigned review or completed amendment."
        elif review:
            reason = review["stage"]+" — "+review["detail"]
        else:
            reason = "No matching builder receipt. Recover model, camera evidence and review limits before release."
        models.append(dict(slug=slug,checkpoint=ck,reason=reason,modelFileDiff=rel in differences,
                           deployed=deployed,acceptedCheckpointHash=effective))
    dispositions = {m["slug"]:m for m in models}
    # Only the exact saved file and the complete set of reviewed inputs qualify.
    # A changed input or a new checkpoint automatically reopens the comparison.
    ledger_path = output / "reconciliations.json"
    reviewed = read_json(ledger_path) if ledger_path.is_file() else {}
    runtime_rows = []
    for path, row in sorted(differences.items()):
        match = model_pattern.fullmatch(path)
        parts = Path(path).parts
        owner = match[1] if match else parts[3] if parts[:3] == ("map-pipeline","reference","photos") and len(parts)>3 else None
        action = dispositions.get(owner,{}).get("reason")
        if row["kind"] == "runtime" and not match:
            if path.endswith("/coverage-evidence.json"):
                action = "Generated map differs by checkout. Sync accepted packets into the saved map and validate. Keep production-only reviews."
            elif path.endswith(("/main.ts","/massing.ts","/kit/materials.ts")):
                action = "Shared integration file. Attribute each changed import, profile or material to its building. Merge only the owner’s reviewed dependency and validate its city view."
            else:
                action = "Trace the runtime import or roof profile to its model; merge the matching version with its checkpoint. Verify it is used by the ordinary city."
        if not action and row["kind"] == "evidence":
            action = "Compare with source packet, stage or release decision. Keep original references and QA frames with the building; link-only research and superseded renders are evidence."
        if not action:
            action = "Compare purpose and version against saved tooling or bake inputs. Install the scoped change only if the released feature consumes it."
        decision = reviewed.get(path)
        if (row["kind"] == "runtime" and row["saved"] and decision
                and (decision["saved"], decision["origins"]) == (row["saved"], row["origins"])):
            action = "Reconciled · " + decision["note"]
            row["reconciled"] = True
        row["disposition"] = action
        if row["kind"] == "runtime":
            runtime_rows.append((path, "saved file differs" if row["saved"] else "missing in saved game", action))
    counts=Counter(r["kind"] for r in differences.values())
    stamp=datetime.now(timezone.utc).isoformat(timespec="seconds")
    atomic(output/"inventory.json",json.dumps(dict(asOf=stamp,files=differences,buildings=models,
           coverageCandidates=gaps,reconciledCoverage=reviewed_walls,readIssues=issues),indent=2,ensure_ascii=False)+"\n")
    atomic(cache_path,json.dumps(cache))
    lines=["# Campus release audit","",f"Checked {stamp}. {len(differences)} distinct paths have staged or archived bytes absent from the saved copy. Changes in an old checkpoint can be superseded. Each source and destination digest is in [the inventory](inventory.json).","",
           "## Coordinator queue","","| Building | Exact checkpoint or legacy source | Disposition |","|---|---|---|"]
    for m in models:
        lines.append("| "+m["slug"]+" | "+(m["checkpoint"] or "Staging / legacy handoff")+" | "+m["reason"].replace("|","/")+" |")
    lines+=["","## Runtime files","","| Path | Saved state | Next action |","|---|---|---|"]
    for path, state, action in runtime_rows:
        lines.append("| "+path+" | "+state+" | "+action.replace("|","/")+" |")
    lines+=["","## Files and coverage",""]+["- "+k+": "+str(v) for k,v in sorted(counts.items())]
    lines += ["",f"{len(gaps)} source coverage rows need comparison with the checked map. {len(reviewed_walls)} previously compared rows are retained separately under reconciledCoverage. A change to the source, model or map reopens them.",
              "", "Reconcile runtime files by owner and parent revision. Inspect imports and bake dependencies in the originating checkpoint. A shared module or public dataset needs a scoped merge and the relevant scene or street checks. Retain published reviewer amendments. Reconcile candidate walls against the physical plane and photo before marking them. Archive reference photos, tools and notes with their release when needed. Generated distributions, dependencies, session internals and handoff copies are outside the staging file comparison. Checkpoints are scanned separately.",
              "", "## Read issues",""]+(issues or ["None."])
    atomic(output/"README.md","\n".join(lines)+"\n")
    print(f"{len(models)} building dispositions, {dict(counts)}, {len(gaps)} candidate wall rows, {len(issues)} read issues")
    if issues:
        raise SystemExit(1)


if __name__ == "__main__":
    audit()

