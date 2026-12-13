"""Inspect one campus checkpoint without changing the game or its release board."""
import argparse
import hashlib
import json
import posixpath
import re
import subprocess
import zipfile
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[2]
IMPORT = re.compile(r"""(?:from\s*|import\s*(?:\(\s*)?)['"](\.[^'"]+)['"]""")
PROPOSALS = ("proposed-intervals.json", "coverage-proposal.json", "map-intervals.json", "proposed-coverage.json", "candidate.json", "proposal.json")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def safe_name(name):
    path = PurePosixPath(name)
    if not name or path.is_absolute() or ".." in path.parts or ":" in name or "\\" in name:
        raise ValueError(f"Invalid archive path {name!r}")
    return name


def inspect(checkpoint, root, integrated):
    match = re.fullmatch(r"([a-z0-9-]+)-\d{8}T\d+Z\.zip",checkpoint.name)
    if not match:
        raise ValueError("Expected a dated building checkpoint ZIP")
    slug = match[1]
    model = f"game/src/fp/buildings/{slug}.model.ts"
    gallery = f"map-pipeline/reference/photos/{slug}/builder-review/"
    amendment = root/"handoff/worker-checkpoints/reviewer-amendments"/checkpoint.stem
    if amendment.is_dir():
        raise ValueError(f"Review the amended model, its hashes and its own interval proposal in {amendment}. The parent gallery alone cannot approve that release.")
    pending = []
    with zipfile.ZipFile(checkpoint) as archive:
        raw = archive.read
        names = archive.namelist()
        manifest = json.loads(raw("MANIFEST.json"))
        if len(names)!=len(set(names)) or set(names)!=(set(manifest)|{"MANIFEST.json"}):
            raise ValueError("ZIP members disagree with its manifest")
        for name, expected in manifest.items():
            safe_name(name)
            if digest(raw(name)) != expected:
                raise ValueError("Archive checksum failed: "+name)
        frames = json.loads(raw(gallery+"frames.json"))
        if frames["slug"]!=slug or manifest[model]!=frames["modelSha256"] or not frames["frames"]:
            raise ValueError("Gallery and model revision disagree")
        for frame in frames["frames"]:
            if PurePosixPath(frame["file"]).name!=frame["file"] or manifest[gallery+frame["file"]]!=frame["sha256"]:
                raise ValueError("Changed gallery frame "+frame["id"])
        required = {model}
        declaration = gallery+"release-files.json"
        if declaration in manifest:
            declared = json.loads(raw(declaration))["runtime"]
            for name in declared:
                if not safe_name(name).startswith(("game/src/","game/public/")) or name not in manifest:
                    raise ValueError("Declared runtime file missing from archive: "+name)
                required.add(name)

        def imports(owner, text):
            # Type declarations are erased before bundling. Following their
            # imports would incorrectly attribute the entire city to a model.
            text = re.sub(r"(?m)^\s*(?:import|export)\s+type\s+[^;]+;", "", text)
            for item in IMPORT.findall(text):
                relative = posixpath.normpath(posixpath.join(posixpath.dirname(owner),item))
                candidates = [relative,relative+".ts",relative+".json",relative+"/index.ts"]
                dep = next((p for p in candidates if p in manifest),None)
                if dep: yield dep
                elif not any((root/safe_name(p)).is_file() for p in candidates):
                    raise ValueError("Unresolved import "+item+" in "+owner)

        for patch in (n for n in manifest if n.startswith(gallery) and n.endswith(".patch")):
            data = raw(patch).decode("utf-8-sig").replace("\r","")
            owner = None
            for line in data.splitlines():
                if line.startswith("+++ b/"): owner=safe_name(line[6:])
                elif owner and line.startswith("+"): required.update(imports(owner,line[1:]))
            def applies(reverse):
                args=["git","apply","--check","--ignore-space-change"]
                if reverse: args.append("--reverse")
                return subprocess.run(args+["-"],cwd=root,input=data.encode(),capture_output=True).returncode==0
            if applies(True): print("Shared patch already applied:",patch)
            elif applies(False): pending.append("Apply shared patch "+patch)
            else: pending.append("Reconcile shared patch against newer edits: "+patch)

        queue = list(required)
        while queue:
            name = queue.pop()
            if name.endswith(".ts"):
                for dep in imports(name,raw(name).decode("utf-8-sig")):
                    if dep not in required:
                        required.add(dep)
                        queue.append(dep)
        for name in sorted(required):
            dest = root/name
            if not dest.exists() or digest(dest.read_bytes()) != manifest[name]:
                pending.append("Inspect local version of "+name if dest.exists() else "Missing runtime file "+name)
        proposal = next((gallery+n for n in PROPOSALS if gallery+n in manifest),None)
        if not proposal:
            # Some whole-building packets place both lists directly under the
            # building. Never treat a checked-only legacy list as a full proposal.
            fallback = f"map-pipeline/reference/photos/{slug}/coverage.json"
            if fallback in manifest and {"facades", "uncertainFacades"} <= json.loads(raw(fallback)).keys():
                proposal = fallback
        if not proposal: raise ValueError("Missing wall interval proposal")
        proposed = json.loads(raw(proposal))
        saved = json.loads((root/"game/public/coverage-evidence.json").read_bytes())
        # Short interval exports can contain either layer. An existing
        # repair may repeat the same verified marker with an updated note.
        # Preserve explicit provisional decisions and check every row below.
        if proposal in (gallery+"proposed-intervals.json", gallery+"proposal.json"):
            keys=("facades","uncertainFacades")
            if not isinstance(proposed,dict) or not any(proposed.get(k) for k in keys):
                raise ValueError("No wall intervals in short proposal")
            single=any(k not in proposed for k in keys)
            for key in keys:
                if not isinstance(proposed.setdefault(key, []),list):
                    raise ValueError("Invalid wall interval list")
            if single or proposal == gallery+"proposal.json":
                inventory=gallery+"facade-use.json"
                if proposal == gallery+"proposal.json" and inventory not in manifest:
                    raise ValueError("Missing facade-use inventory for short proposal")
                walls=json.loads(raw(inventory))["walls"] if inventory in manifest else []
                uncertain={(w.get("label"),v) for w in walls if w["status"]=="provisional" for v in w["views"]}
                for row in list(proposed["facades"]):
                    if (row.get("note","").strip().lower().startswith("provisional ") or
                            (row["label"],"v"+str(row["view"])) in uncertain):
                        proposed["facades"].remove(row)
                        proposed["uncertainFacades"].append(row)
                    elif not walls and not any(all(r.get(k)==row[k] for k in
                            ("building","label","view","a","b")) for r in saved["facades"]):
                        raise ValueError("New checked interval needs a wall inventory")
        ids = {f["id"] for f in frames["frames"]}
        for kind in ("facades","uncertainFacades"):
            for row in proposed[kind]:
                # Whole-building proposals can carry unchanged, already published
                # rows. New or revised attribution still requires its exact frame.
                retained = row in saved[kind]
                if row["building"]!=frames["name"] or ("v"+str(row["view"]) not in ids and not retained) or not row.get("note","").strip():
                    raise ValueError("Invalid wall attribution: "+row["label"])
                if not all(isinstance(p,list) and len(p)==2 and all(isinstance(v,(float,int)) for v in p) for p in (row["a"],row["b"])) or row["a"]==row["b"]:
                    raise ValueError("Invalid wall endpoints: "+row["label"])
                if not any(all(r.get(k)==row[k] for k in ("building","label","view","a","b")) for r in saved[kind]):
                    pending.append("Reconcile "+kind+" interval: "+row["label"]+" v"+str(row["view"]))
        print(frames["name"],"—",len(frames["frames"]),"verified frames,",len(required),"runtime dependencies")
    for item in pending: print(item)
    if integrated and pending: raise ValueError("Saved game still differs; inspect the listed changes")


if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkpoint",type=Path)
    parser.add_argument("--root",type=Path,default=ROOT,help="Saved destination checkout")
    parser.add_argument("--integrated",action="store_true",help="Exit unsuccessfully if reviewed files, patches or map intervals still differ")
    args=parser.parse_args()
    try: inspect(args.checkpoint,args.root,args.integrated)
    except (ValueError,KeyError,OSError,zipfile.BadZipFile) as error: parser.exit(1,str(error)+"\n")
