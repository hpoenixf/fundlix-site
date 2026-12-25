"""Fail-closed change boundary and seal for read-only developer qualification.

Run from the repository root. Execute the source version read from HEAD,
never from an untrusted generated patch.
"""
import argparse
import hashlib
import json
import os
import re
from pathlib import Path
import subprocess

FIXED = {"docs-site/developer-contracts.json", "docs-site/package-versions.json", "source-lock.json"}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def verify(before, after, changes, read):
    files = after["product"]["files"]
    require(set(files) == set(before["product"]["files"]), "Public allowlist changed")
    require(set(after) == set(before) and
            all(after[k] == before[k] for k in before if k != "product"),
            "Unrelated publication lock changed")
    require(set(after["product"]) == set(before["product"]) and
            all(after["product"][k] == before["product"][k] for k in before["product"] if k != "files"),
            "Product publication identity changed")
    changed_paths = set()
    for status, path in changes:
        require(status == "M" and (path in FIXED or
                (path.startswith("docs-site/public/") and
                 path.removeprefix("docs-site/public/") in files)),
                "Unexpected proposal path: " + path)
        changed_paths.add(path)
    require("docs-site/developer-contracts.json" in changed_paths, "No developer contract change")
    for name, digest in files.items():
        require(hashlib.sha256(read("docs-site/public/" + name)).hexdigest() == digest,
                "Invalid public output hash: " + name)
    contracts = json.loads(read("docs-site/developer-contracts.json"))
    require(json.loads(read("docs-site/public/developers/contracts.json")) == contracts,
            "Public contracts differ from their source")
    pins = json.loads(read("docs-site/package-versions.json"))
    require(all(contracts["products"][key]["version"] == value for key,value in pins.items()),
            "Product install pin does not match qualified developer contract")


def blob_hash(data):
    return hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()


def seal(changes, patch, output):
    def git(*args):
        return subprocess.check_output(["git",*args])
    head=git("rev-parse","HEAD").decode().strip()
    tree=git("rev-parse","HEAD^{tree}").decode().strip()
    require(os.environ.get("GITHUB_REPOSITORY")=="hpoenixf/fundlix-site" and
            os.environ.get("GITHUB_REPOSITORY_ID")=="1511357289" and
            os.environ.get("GITHUB_REF")=="refs/heads/main" and
            os.environ.get("GITHUB_SHA")==head, "Wrong official qualification checkout")
    run=os.environ.get("GITHUB_RUN_ID","")
    attempt=os.environ.get("GITHUB_RUN_ATTEMPT","")
    require(re.fullmatch(r"[1-9][0-9]*",run) and re.fullmatch(r"[1-9][0-9]*",attempt),
            "Missing official run identity")
    payload=patch.read_bytes()
    require(payload==git("diff","--binary"),"Patch does not match qualified working tree")
    entries=[]
    for _,path in sorted(changes):
        data=Path(path).read_bytes()
        previous=git("show","HEAD:"+path)
        entries.append({"path":path,"beforeBlob":blob_hash(previous),"afterBlob":blob_hash(data),
                        "beforeSha256":hashlib.sha256(previous).hexdigest(),
                        "sha256":hashlib.sha256(data).hexdigest(),"bytes":len(data)})
    by_path={entry["path"]:entry for entry in entries}
    contracts=by_path["docs-site/developer-contracts.json"]
    lock=by_path["source-lock.json"]
    manifest={"schemaVersion":1,"repository":"hpoenixf/fundlix-site","repositoryId":1511357289,
              "sourceCommit":head,"sourceTree":tree,"runId":int(run),"runAttempt":int(attempt),
              "patchSha256":hashlib.sha256(payload).hexdigest(),"patchBytes":len(payload),
              "contracts":{"beforeSha256":contracts["beforeSha256"],"afterSha256":contracts["sha256"]},
              "sourceLock":{"beforeSha256":lock["beforeSha256"],"afterSha256":lock["sha256"]},
              "publicFiles":json.loads(Path("source-lock.json").read_text())["product"]["files"],"files":entries}
    output.write_text(json.dumps(manifest,indent=2)+"\n")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--staged", action="store_true")
    parser.add_argument("--patch",type=Path)
    parser.add_argument("--manifest",type=Path)
    args = parser.parse_args()
    before = json.loads(subprocess.check_output(["git","show","HEAD:source-lock.json"]))
    diff = ["git","diff",*(["--cached"] if args.staged else []),"--name-status"]
    changes = [row.split("\t") for row in subprocess.check_output(diff,text=True).splitlines()]
    raw = ["git","diff",*(["--cached"] if args.staged else []),"--raw"]
    for row in subprocess.check_output(raw,text=True).splitlines():
        metadata,path = row.split("\t")
        require(metadata.split()[0:2] == [":100644","100644"] and
                not Path(path).is_symlink() and Path(path).is_file(),
                "Nonregular or changed file mode: " + path)
    verify(before,json.loads(Path("source-lock.json").read_text()),changes,
           lambda path: Path(path).read_bytes())
    require(bool(args.patch)==bool(args.manifest),"Both seal paths required")
    if args.manifest:
        require(not args.staged,"Seal only the exact working-tree patch")
        seal(changes,args.patch,args.manifest)
    print("Qualified developer update scope and exact product hashes verified")

if __name__ == "__main__":
    main()
