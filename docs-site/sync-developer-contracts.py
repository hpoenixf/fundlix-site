#!/usr/bin/env python3
"""Read only official release evidence; write deterministic candidate pins, never publish.

No product package is installed or executed here. New npm versions must match the
official manifest, tarball integrity, exact tag/source, and documented paths.
"""
import argparse
import base64
import copy
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import tarfile
import urllib.error
import urllib.parse
import urllib.request

HERE = Path(__file__).resolve().parent
CATALOG = HERE / "developer-catalog.json"
CONTRACTS = HERE / "developer-contracts.json"
PACKAGES = HERE / "package-versions.json"
PIN = re.compile(r"[0-9a-f]{40}\Z")
SEMVER = re.compile(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)\Z")
ALPHA = re.compile(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)-alpha\.(0|[1-9]\d*)\Z")
SRI = re.compile(r"sha512-[A-Za-z0-9+/]{86}==\Z")
MAX_DOWNLOAD = 32 * 1024 * 1024


def require(condition, message):
    if not condition:
        raise ValueError(message)


class RejectRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise ValueError("Unexpected redirect from official endpoint")


def request(url, limit=MAX_DOWNLOAD):
    parsed = urllib.parse.urlsplit(url)
    require(parsed.scheme == "https" and parsed.netloc in
            ("registry.npmjs.org", "api.github.com"), "Unexpected source origin")
    headers = {"Accept": "application/json", "User-Agent": "Fundlix-site-public-docs"}
    if parsed.netloc == "api.github.com" and os.environ.get("GH_TOKEN"):
        headers["Authorization"] = "Bearer " + os.environ["GH_TOKEN"]
        headers["X-GitHub-Api-Version"] = "2022-11-28"
    opener = urllib.request.build_opener(RejectRedirect())
    with opener.open(urllib.request.Request(url, headers=headers), timeout=45) as response:
        require(response.status == 200, "Official source did not return HTTP 200")
        payload = response.read(limit + 1)
        require(len(payload) <= limit, "Oversized public source response")
        return payload


def api(repo, path, get=request):
    require(re.fullmatch(r"hpoenixf/fundlix(?:-[a-z]+)?", repo), "Unknown product repository")
    return json.loads(get("https://api.github.com/repos/" + repo + ("/" + path if path else "")))


def version_parts(version):
    require(isinstance(version, str) and SEMVER.fullmatch(version), "Not a stable release")
    return tuple(map(int, version.split(".")))


def forward(before, after):
    require(version_parts(after) >= version_parts(before), "Unexpected release downgrade")


def package_name(key):
    return "@fundlix/" + key


def package_identity(key, cfg, metadata, before):
    version = metadata.get("version")
    forward(before["version"], version)
    name = package_name(key)
    require(metadata.get("name") == name, "Unexpected npm identity")
    origin = metadata.get("repository", {}).get("url", "").removeprefix("git+").removesuffix(".git")
    historical_suite = (key == "suite" and version == before["version"] and
                        origin == "https://github.com/hpoenixf/agent-engineering-suite")
    require(origin == "https://github.com/" + cfg["repository"] or historical_suite,
            "Unexpected npm repository")
    dist = metadata.get("dist", {})
    expected = "https://registry.npmjs.org/" + name + "/-/" + key + "-" + version + ".tgz"
    require(dist.get("tarball") == expected and SRI.fullmatch(dist.get("integrity", "")),
            "Unexpected npm artifact identity")
    return version, expected, dist["integrity"]


def normalized_path(value):
    require(isinstance(value, str), "Invalid package entry path")
    value = value.removeprefix("./")
    path = PurePosixPath(value)
    require(not path.is_absolute() and str(path) == value and
            all(x not in ("..", ".", "") for x in value.split("/")) and
            re.fullmatch(r"[A-Za-z0-9_@./-]+", value), "Unsupported package entry path")
    return value


def surface(manifest):
    """Return declared keys, bins and type paths; no inferred wildcard or main API."""
    exports = manifest.get("exports")
    names, paths, types = set(), set(), set()

    def walk(value, type_condition=False):
        if value is None:
            return
        if isinstance(value, str):
            path = normalized_path(value)
            paths.add(path)
            if type_condition:
                types.add(path)
            return
        if isinstance(value, list):
            for item in value:
                walk(item, type_condition)
            return
        require(isinstance(value, dict), "Unsupported export map")
        for cond, target in value.items():
            walk(target, type_condition or cond == "types")

    if isinstance(exports, dict) and any(key.startswith(".") for key in exports):
        for key, value in exports.items():
            require(key == "." or (key.startswith("./") and
                    normalized_path(key) == key[2:]), "Unsupported export key")
            if value is not None:
                names.add(key)
            walk(value)
    elif exports is not None:
        names.add(".")
        walk(exports)
    bins = manifest.get("bin", {})
    require(isinstance(bins, dict), "Unsupported CLI bin declaration")
    for name, target in bins.items():
        require(re.fullmatch(r"[A-Za-z0-9_-]+", name), "Unsafe CLI name")
        paths.add(normalized_path(target))
    for key in ("types", "typings"):
        if manifest.get(key):
            types.add(normalized_path(manifest[key]))
            paths.add(normalized_path(manifest[key]))
    return {"exports": sorted(names), "bins": sorted(bins), "declarations": sorted(types)}, paths


def declaration_entries(body):
    """Selected actual named value exports/signatures, not inferred internal APIs."""
    text=body.decode("utf-8")
    values=[]
    for match in re.finditer(r"^export \{([^}]+)\} from ",text,re.M):
        for part in match[1].split(","):
            name=part.strip()
            if name.startswith("type "):continue
            name=name.split(" as ")[-1].strip()
            if re.fullmatch(r"[A-Za-z_$][A-Za-z0-9_$]*",name):values.append(name)
    values.extend(re.findall(r"^export (?:declare )?function ([A-Za-z_$][A-Za-z0-9_$]*)\(",text,re.M))
    return list(dict.fromkeys(values))[:16]


def verify_tar(payload, name, version, integrity, manifest):
    require("sha512-" + base64.b64encode(hashlib.sha512(payload).digest()).decode() == integrity,
            "npm tarball SRI mismatch")
    entries = {}
    total = 0
    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz") as archive:
        for member in archive:
            require(len(entries) < 10000, "Too many package members")
            require(member.name.startswith("package/") and
                    normalized_path(member.name.rstrip("/")) == member.name.rstrip("/"),
                    "Unsafe npm package path")
            if member.isdir():
                continue
            require(member.isfile() and member.name not in entries, "Unexpected tar member")
            total += member.size
            require(total <= 128 * 1024 * 1024, "Expanded package too large")
            entries[member.name] = member
        require("package/package.json" in entries, "Missing archived manifest")
        raw = archive.extractfile(entries["package/package.json"]).read()
        obj = json.loads(raw)
        require(obj.get("name") == name and obj.get("version") == version and
                obj.get("private", False) is False, "Archived package identity mismatch")
        actual, paths = surface(obj)
        public, _ = surface(manifest)
        require(actual == public, "Registry and archived API declarations differ")
        require(all("package/" + p in entries for p in paths), "Declared API entry missing in archive")
        api_declarations=[]
        for path in actual["declarations"]:
            body=archive.extractfile(entries["package/"+path]).read()
            names=declaration_entries(body)
            if names:
                api_declarations.append({"path":path,"sha256":hashlib.sha256(body).hexdigest(),"names":names})
    return {**actual, "apiDeclarations":api_declarations, "evidence": "verified-tarball",
            "sha256": hashlib.sha256(payload).hexdigest(),
            "manifestSha256": hashlib.sha256(raw).hexdigest()}


def npm_metadata(key, version, get):
    return json.loads(get("https://registry.npmjs.org/" +
                         urllib.parse.quote(package_name(key), safe="") + "/" + version))


def tag_commit(repo, tag, get):
    ref = api(repo, "git/ref/tags/" + urllib.parse.quote(tag, safe=""), get)["object"]
    for _ in range(3):
        require(PIN.fullmatch(ref["sha"]), "Invalid immutable tag object")
        if ref["type"] == "commit":
            return ref["sha"]
        require(ref["type"] == "tag", "Unsupported tag object")
        ref = api(repo, "git/tags/" + ref["sha"], get)["object"]
    raise ValueError("Tag chain too deep")


def commit_tree(repo, sha, get):
    require(PIN.fullmatch(sha), "Invalid immutable source")
    row = api(repo, "git/commits/" + sha, get)
    require(row["sha"] == sha and PIN.fullmatch(row["tree"]["sha"]), "Invalid commit tree")
    return row["tree"]["sha"]


def document(repo, commit, path, get):
    require(normalized_path(path) == path, "Unsafe doc path")
    entry = api(repo, "contents/" + urllib.parse.quote(path, safe="/") + "?ref=" + commit, get)
    require(entry.get("type") == "file" and entry.get("path") == path and
            PIN.fullmatch(entry.get("sha", "")) and entry.get("encoding") == "base64", "Missing exact document")
    body = base64.b64decode(entry["content"])
    digest = hashlib.sha1(b"blob " + str(len(body)).encode() + b"\0" + body).hexdigest()
    require(digest == entry["sha"], "Document blob digest mismatch")
    return entry["sha"], body


def source_docs(cfg, commit, get):
    hashes, contents = {}, {}
    for _, _, path in cfg["docs"]:
        hashes[path], contents[path] = document(cfg["repository"], commit, path, get)
    return hashes, contents


def section_text(text,heading):
    match=re.search(r"^(#{1,6}) "+re.escape(heading)+r"\s*$",text,re.M)
    require(match,"Documented guide section moved: "+heading)
    rest=text[match.end():]
    following=re.search(r"^#{1,"+str(len(match[1]))+r"} ",rest,re.M)
    return rest[:following.start()] if following else rest


def source_guides(cfg,bodies,version):
    groups=[]
    for spec in cfg.get("guides",[]):
        text=bodies[spec["path"]].decode("utf-8")
        if "heading" in spec:text=section_text(text,spec["heading"])
        lines=text.splitlines();commands=[]
        for pattern in spec["patterns"]:
            match=next((i for i,line in enumerate(lines) if re.fullmatch(pattern,line)),None)
            if match is None:
                line=next((part for part in re.findall(r"`([^`\n]+)`",text) if re.fullmatch(pattern,part)),None)
                require(line is not None,"Documented guide command moved: "+spec["path"])
            else:line=lines[match]
            while line.endswith("\\"):
                require(match is not None,"Inline command continuation unsupported")
                match+=1
                require(match<len(lines),"Missing documented command continuation")
                line+="\n"+lines[match]
            if cfg["kind"]=="npm":
                pkg="@fundlix/"+cfg["repository"].split("-")[-1] if cfg["repository"]!="hpoenixf/fundlix" else "@fundlix/cli"
                # Only replace this verified package's version selector, retaining the documented command form.
                line=re.sub(re.escape(pkg)+r"(?:@(?:\$\{cli_version\}|latest|[0-9]+\.[0-9]+\.[0-9]+))?(?=[\s\"']|$)",pkg+"@"+version,line)
            require(0<len(line)<=500 and not re.search(r"[\x00-\x08\x0b-\x1f\x7f]",line),"Unsupported guide command")
            commands.append(line)
        groups.append({"path":spec["path"],"commands":commands})
    return groups


def brace_members(text):
    """Static object members; never execute source or approximate nested schemas."""
    require(text.startswith("{"),"Expected source object")
    stack=[];quote=None;escape=False;start=1;parts=[];end=None
    for i,c in enumerate(text):
        if quote:
            if escape:escape=False
            elif c=="\\":escape=True
            elif c==quote:quote=None
            continue
        if c in ("'",'"',"`"):
            quote=c;continue
        if c in "{[(":stack.append(c)
        elif c in "}])":
            require(stack,"Malformed source object")
            stack.pop()
            if not stack:
                parts.append(text[start:i]);end=i+1;break
        elif c=="," and len(stack)==1:
            parts.append(text[start:i]);start=i+1
    require(end,"Unclosed source object")
    members={}
    for part in parts:
        m=re.match(r"\s*([A-Za-z_$][A-Za-z0-9_$]*)\s*:\s*(.*)",part,re.S)
        if m:members[m[1]]=m[2].strip()
    return members,end


def mcp_schema_entries(text):
    values=[]
    for match in re.finditer(r"""^\s*name:\s*['"]([a-z][a-z0-9_]+)['"],""",text,re.M):
        tail=text[match.end():]
        scope=re.search(r"\binputSchema:\s*(\{)",tail)
        next_name=re.search(r"^\s*name:",tail,re.M)
        if not scope or (next_name and next_name.start()<scope.start()):continue
        members,_=brace_members(tail[scope.start(1):])
        properties=brace_members(members["properties"])[0] if "properties" in members else {}
        required=set(re.findall(r"""['"]([A-Za-z0-9_]+)['"]""",members.get("required","")))
        require(required.issubset(properties),"Unresolved MCP required fields")
        values.append(match[1]+"("+", ".join(k+("" if k in required else "?") for k in properties)+")")
    return values


def excerpt_items(spec, body):
    """Deterministic bounded source declarations, not a generated paraphrase."""
    text = body.decode("utf-8")
    kind = spec["kind"]
    if "heading" in spec:
        match = re.search(r"^(#{1,6}) "+re.escape(spec["heading"])+r"\s*$", text, re.M)
        require(match, "Documented interface section moved")
        rest = text[match.end():]
        following = re.search(r"^#{1,"+str(len(match[1]))+r"} ", rest, re.M)
        text = rest[:following.start()] if following else rest
    if kind == "markdown-codes":
        values = [v for v in re.findall(r"(?<!`)\x60([^\x60\n]+)\x60(?!`)", text)
                  if re.fullmatch(r"[a-z][A-Za-z0-9_]*(?:\([^\n]*\))?", v)
                  and (re.search(r"[A-Z_]",v) or "(" in v)]
    elif kind == "markdown-table":
        values = re.findall(r"^\|\s*`([a-z][A-Za-z0-9_]+)`\s*\|", text, re.M)
    elif kind == "markdown-bold-list":
        values = []
        for name,tail in re.findall(r"^- \*\*([^\n*]+)\*\*([^\n]*)", text, re.M):
            inline = re.findall(r"`([^\n`]+)`",tail)
            values.append(name + (": " + inline[0] if inline and len(inline[0]) <= 180 else ""))
    elif kind == "typescript-functions":
        values = [re.sub(r"\s+", " ", v).strip() for v in
                  re.findall(r"^export (?:declare )?function [^\n;]+;[ \t]*(?=\n|$)", text, re.M)]
    elif kind == "javascript-functions":
        values=[re.sub(r"\s+"," ",v).strip() for v in re.findall(r"^export (?:async )?function [A-Za-z_$][A-Za-z0-9_$]*\([^\n]+\)\s*(?=\{)",text,re.M)]
    elif kind == "mcp-schema":
        values=mcp_schema_entries(text)
    elif kind == "eval-routes":
        routes=text.split("const routes = new Map([",1)[1].split("]);",1)[0]
        values=re.findall(r"\['([a-z-]+)',\s*'[a-z-]+'\]",routes)
    elif kind == "suite-help":
        values=re.findall(r"console\.log\('((?:agent-engineering-suite) [^\n'\\]+)",text)
    elif kind == "module-ids":
        values = [m["id"] for m in json.loads(text)["modules"]]
    elif kind == "cli-help":
        values, seen = [], set()
        for line in text.splitlines():
            if re.match(r"^  fundlix [a-z]+", line):
                command = re.split(r"\s{2,}|\s+#", line.strip(),maxsplit=1)[0]
                verb = command.split()[1]
                if verb not in seen:
                    values.append(command)
                    seen.add(verb)
    else:
        raise ValueError("Unsupported excerpt type")
    bounded=[]
    for value in values:
        if isinstance(value,str) and 0<len(value)<=220 and not re.search(r"[\x00-\x1f\x7f]",value) and value not in bounded:
            bounded.append(value)
        if len(bounded)==8:
            break
    require(bounded, "No bounded source declarations in " + spec["path"])
    return bounded


def source_excerpts(cfg, bodies):
    groups=[]
    for spec in cfg.get("excerpts",[]):
        values=excerpt_items(spec,bodies[spec["path"]])
        if spec.get("codePaths"):
            names=set()
            for path in spec["codePaths"]:
                source=bodies[path].decode("utf-8")
                names.update(re.findall(r"^export (?:async )?function ([A-Za-z_$][A-Za-z0-9_$]*)",source,re.M))
                for match in re.findall(r"^export \{([^}]+)\}",source,re.M):
                    names.update(x.strip().split(" as ")[-1] for x in match.split(","))
            require(all(value.split("(",1)[0] in names for value in values),"Documented application operation missing from exact source exports")
        groups.append({"path":spec["path"],"items":values})
    return groups


def source_record(cfg, commit, get, version=None):
    repo = cfg["repository"]
    docs, bodies = source_docs(cfg, commit, get)
    return {"repository": repo, "repositoryId": cfg["repositoryId"], "kind": cfg["kind"], "commit": commit,
            "tree": commit_tree(repo, commit, get), "documents": docs,
            "excerpts": source_excerpts(cfg,bodies), "guides":source_guides(cfg,bodies,version)}, bodies


def cli_consumer_ok(cfg, tag, release, get):
    """Reuse the publisher's anonymous install for this exact CLI tag, never a branch preview."""
    repo = cfg["repository"]
    result = api(repo, f"actions/runs?event=push&head_sha={release}&per_page=30", get)
    runs = [r for r in result["workflow_runs"] if r["path"] == ".github/workflows/publish-cli.yml"
            and r["event"] == "push" and r["head_branch"] == tag and r["head_sha"] == release]
    if result["total_count"] != len(result["workflow_runs"]) or len(runs) != 1:
        return False
    run = runs[0]
    if not (type(run["id"]) is int and run["id"] > 0
            and run["repository"]["id"] == run["head_repository"]["id"] == cfg["repositoryId"]
            and run["status"] == "completed" and run["conclusion"] == "success" and run["run_attempt"] == 1):
        return False
    result = api(repo, f"actions/runs/{run['id']}/attempts/1/jobs?per_page=10", get)
    jobs = result["jobs"]
    if result["total_count"] != len(jobs):
        return False
    required = ("verify", "publish", "consumer")
    relevant = [j for j in jobs if j["name"] in required]
    if sorted(j["name"] for j in relevant) != sorted(required):
        return False
    for job in relevant:
        if not (job["run_id"] == run["id"] and job["run_attempt"] == 1 and job["head_sha"] == release
                and job["status"] == "completed" and job["conclusion"] == "success"):
            return False
    consumer = next(j for j in relevant if j["name"] == "consumer")
    return [s["conclusion"] for s in consumer["steps"]
            if s["name"] == "Verify registry bytes and install anonymously"] == ["success"]


def qualify_npm(key, cfg, before, get, run_example=None):
    latest = npm_metadata(key, "latest", get)
    version, tar, integrity = package_identity(key, cfg, latest, before)
    published = npm_metadata(key, version, get)
    require(package_identity(key, cfg, published, before) == (version, tar, integrity),
            "Version-specific metadata differs from latest")
    fields, _ = surface(published)
    require(surface(latest)[0] == fields, "Version-specific API differs from latest")
    if version == before["version"]:
        pkg = before["package"]
        require(tar == pkg["tarball"] and integrity == pkg["integrity"] and
                all(pkg[k] == v for k, v in fields.items()), "Published version mutated")
        if key == "cli":
            require(pkg["evidence"] == "verified-tarball" and before["candidateArtifactSha256"] == pkg["sha256"],
                    "CLI pin and archive differ")
        # Unchanged pins never download a package or rewrite output.
        return before
    payload = get(tar)
    artifact = verify_tar(payload, package_name(key), version, integrity, published)
    if key in ("data", "eval", "suite") and run_example:
        run_example(key, version, tar, integrity, payload)
    tag = cfg["tagPrefix"] + version
    release = tag_commit(cfg["repository"], tag, get)
    commit = release
    candidate_sha = None
    if key == "cli":
        _, raw = document(cfg["repository"], release, ".github/cli-candidate.json", get)
        candidate = json.loads(raw)
        require(candidate["version"] == version and PIN.fullmatch(candidate["source"]) and
                type(candidate["artifact"]) is int and candidate["artifact"] > 0,
                "CLI release does not name an exact qualified source")
        require(candidate["sha256"] == artifact["sha256"], "CLI candidate and npm archive differ")
        try:
            confirmed = cli_consumer_ok(cfg, tag, release, get)
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, KeyError, TypeError):
            # A missing or incomplete Actions receipt cannot advance this product.
            confirmed = False
        if not confirmed:
            print(f"Keeping CLI {before['version']}: no confirmed anonymous install for {tag}")
            return before
        commit, candidate_sha = candidate["source"], candidate["sha256"]
    row, bodies = source_record(cfg, commit, get,version)
    if key == "cli":
        literal = bodies["packages/cli/version.mjs"].decode().strip()
        require(literal == "export const version = '" + version + "';",
                "CLI candidate source version differs from released package")
    else:
        manifest = json.loads(bodies["package.json"])
        require(manifest.get("name") == package_name(key) and manifest.get("version") == version,
                "Tagged source manifest version differs from npm")
        if key in ("data", "eval"):
            require(surface(manifest)[0] == fields, "Tagged source API differs from archived npm")
    row.update(version=version, tag=tag, releaseCommit=release,
               package={"name": package_name(key), "tarball": tar, "integrity": integrity, **artifact})
    if candidate_sha:
        row["candidateArtifactSha256"] = candidate_sha
    final = npm_metadata(key, "latest", get)
    require(package_identity(key,cfg,final,before) == (version,tar,integrity) and
            surface(final)[0] == fields and tag_commit(cfg["repository"],tag,get) == release,
            "Latest or tag moved while qualifying")
    return row


def qualify_release(cfg, before, get):
    repo = cfg["repository"]
    latest = api(repo, "releases/latest", get)
    tag = latest.get("tag_name", "")
    require(tag.startswith("v") and not latest["draft"] and not latest["prerelease"],
            "Not an official stable server release")
    version = tag[1:]
    forward(before["version"], version)
    commit = tag_commit(repo, tag, get)
    if version == before["version"]:
        require(commit == before["releaseCommit"], "Previously published server tag moved")
        return before
    row, bodies = source_record(cfg, commit, get,version)
    modules = json.loads(bodies["docs/module-status.json"])
    require(modules["reviewedVersion"] == version and isinstance(modules["layers"], list) and modules["layers"],
            "Architecture source does not match the server release")
    row.update(version=version, tag=tag, releaseCommit=commit,
               layers=[layer["title"] for layer in modules["layers"]])
    require(api(repo, "releases/latest", get)["tag_name"] == tag and tag_commit(repo,tag,get) == commit,
            "Server release moved during qualification")
    return row


def alpha_parts(version):
    match = ALPHA.fullmatch(version) if isinstance(version, str) else None
    require(match, "Pass next must be an alpha preview, not a stable release")
    return tuple(map(int, match.groups()))


def pass_preview_identity(cfg, meta):
    version = meta.get("version")
    alpha_parts(version)
    require(meta.get("name") == "@fundlix/pass" and
            meta.get("repository", {}).get("url", "").removeprefix("git+").removesuffix(".git") ==
            "https://github.com/" + cfg["repository"], "Unexpected Pass npm identity")
    dist = meta.get("dist", {})
    tar = "https://registry.npmjs.org/@fundlix/pass/-/pass-" + version + ".tgz"
    require(dist.get("tarball") == tar and SRI.fullmatch(dist.get("integrity", "")),
            "Unexpected Pass npm artifact identity")
    return version, tar, dist["integrity"]


def verify_pass_source_bytes(cfg, commit, payload, manifest, bodies, get):
    # Pass packs direct immutable source files, not generated artifacts. The
    # tagged manifest alone cannot prove that the declared API bytes match
    # its source. Reuse already verified document blobs; check every other
    # explicit archived file against that exact commit, never main.
    files = manifest.get("files")
    require(isinstance(files, list) and len(files) == len(set(files)) and
            all(normalized_path(path) == path for path in files),
            "Pass package must declare exact direct source files")
    allowed = set(files) | {"package.json", "README.md", "LICENSE"}
    seen = set()
    with tarfile.open(fileobj=io.BytesIO(payload), mode="r:gz") as archive:
        for member in archive:
            if member.isdir():
                continue
            path = member.name.removeprefix("package/")
            require(member.isfile() and member.name == "package/" + path and path in allowed and
                    path not in seen, "Unexpected Pass archive source member")
            if path in bodies:
                source = bodies[path]
            else:
                _, source = document(cfg["repository"], commit, path, get)
            require(archive.extractfile(member).read() == source, "Pass archive source bytes differ: " + path)
            seen.add(path)
    require(seen == allowed, "Pass archive direct source members differ from manifest")


def qualify_pass_preview(cfg, before, get):
    # Pass is independently published on its alpha-only next channel. The first
    # approved bootstrap has no managed Git tag; later previews must use the
    # normal immutable v<alpha> tag. Never infer stable status from latest.
    require(cfg["previewChannel"] == "next", "Unexpected Pass preview channel")
    initial = cfg["initialPreview"]
    next_meta = npm_metadata("pass", "next", get)
    version, tar, integrity = pass_preview_identity(cfg, next_meta)
    published = npm_metadata("pass", version, get)
    fields, _ = surface(published)
    require(pass_preview_identity(cfg, published) == (version, tar, integrity) and
            surface(next_meta)[0] == fields, "Pass next and exact version disagree")
    older = before.get("previewPackage")
    require(alpha_parts(version) >= alpha_parts(older["version"] if older else initial["version"]),
            "Pass preview downgrade")
    if older and version == older["version"]:
        require(tar == older["tarball"] and integrity == older["integrity"] and
                all(older[k] == v for k, v in fields.items()), "Pass published preview mutated")
        if version == initial["version"]:
            require(before["commit"] == initial["sourceCommit"] and older["sha256"] == initial["sha256"],
                    "Pass bootstrap source or artifact changed")
        else:
            require(tag_commit(cfg["repository"], "v" + version, get) == before["commit"],
                    "Pass published preview tag moved")
        return before
    payload = get(tar)
    artifact = verify_tar(payload, "@fundlix/pass", version, integrity, published)
    if version == initial["version"]:
        require(artifact["sha256"] == initial["sha256"], "Pass bootstrap artifact changed")
        commit = initial["sourceCommit"]
    else:
        commit = tag_commit(cfg["repository"], "v" + version, get)
    row, bodies = source_record(cfg, commit, get)
    manifest = json.loads(bodies["package.json"])
    require(manifest.get("name") == "@fundlix/pass" and manifest.get("version") == version and
            manifest.get("private") is False and manifest.get("publishConfig", {}).get("tag") == "next" and
            surface(manifest)[0] == fields and
            hashlib.sha256(bodies["package.json"]).hexdigest() == artifact["manifestSha256"],
            "Pass preview source and published archive differ")
    verify_pass_source_bytes(cfg, commit, payload, manifest, bodies, get)
    row["previewInterfaces"] = {k: fields[k] for k in ("exports", "bins")}
    row["previewPackage"] = {"name": "@fundlix/pass", "version": version, "channel": "next",
                             "tarball": tar, "integrity": integrity, **artifact}
    final = npm_metadata("pass", "next", get)
    require(pass_preview_identity(cfg, final) == (version, tar, integrity) and
            surface(final)[0] == fields and (version == initial["version"] or
            tag_commit(cfg["repository"], "v" + version, get) == commit),
            "Pass next or tag moved while qualifying")
    return row


def qualify_preview(key, cfg, before, get):
    if key == "pass":
        return qualify_pass_preview(cfg, before, get)
    repo = cfg["repository"]
    current = api(repo, "git/ref/heads/main", get)["object"]
    require(current["type"] == "commit" and PIN.fullmatch(current["sha"]), "Invalid public preview source")
    commit = current["sha"]
    if commit == before["commit"]:
        return before
    row, bodies = source_record(cfg, commit, get)
    # Changes that don't touch any indexed public contract do not generate PRs.
    if row["documents"] == before["documents"]:
        return before
    return row


def verify_example(key, version, tar, integrity, payload):
    # Keep the established no-key product example gate. The exact already
    # verified archive is fed over stdin; no second download and no credentials.
    script = """import { readFileSync } from 'node:fs';
import { verifyExample } from './docs-site/verify-package-example.mjs';
const [key,version,tarball,integrity] = process.argv.slice(1);
const bytes=readFileSync(0);
await verifyExample(key,{name:'@fundlix/'+key,version,dist:{tarball,integrity}},
  async () => new Response(bytes,{status:200}));"""
    subprocess.run(["node", "--input-type=module", "-e", script, key, version, tar, integrity],
                   input=payload, cwd=HERE.parent, check=True, timeout=90,
                   env={k:v for k,v in os.environ.items() if k in ("PATH","HOME","LANG")})


def discover(catalog, current, get=request, run_example=verify_example):
    result = copy.deepcopy(current)
    require(list(catalog) == list(current["products"]), "Product catalog drift")
    checked = set()
    for key, cfg in catalog.items():
        if cfg["repository"] not in checked:
            repo = api(cfg["repository"], "", get)
            require(repo["id"] == cfg["repositoryId"] and repo["full_name"] == cfg["repository"] and
                    repo["private"] is False, "Repository identity or visibility changed")
            checked.add(cfg["repository"])
        before = current["products"][key]
        require(before["repository"] == cfg["repository"] and before["kind"] == cfg["kind"] and
                before["repositoryId"] == cfg["repositoryId"],
                "Product identity changed")
        if cfg["kind"] == "npm":
            row = qualify_npm(key, cfg, before, get, run_example)
        elif cfg["kind"] == "release":
            row = qualify_release(cfg, before, get)
        else:
            require(cfg["kind"] == "preview", "Unknown product kind")
            row = qualify_preview(key, cfg, before, get)
        result["products"][key] = row
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    current = json.loads(CONTRACTS.read_text())
    catalog = json.loads(CATALOG.read_text())
    next_ = discover(catalog,current)
    if current == next_:
        print("No qualified developer contract changes. No candidate write.")
        return
    keys = [k for k in current["products"] if current["products"][k] != next_["products"][k]]
    print("Qualified changed contracts: " + ", ".join(keys))
    if not args.write:
        raise SystemExit(2)
    # All checks above succeed before any write. No remote action is taken here.
    CONTRACTS.write_text(json.dumps(next_, ensure_ascii=False, indent=2) + "\n")
    pins = json.loads(PACKAGES.read_text())
    for key in pins:
        pins[key] = next_["products"][key]["version"]
    PACKAGES.write_text(json.dumps(pins, indent=2) + "\n")

if __name__ == "__main__":
    main()
