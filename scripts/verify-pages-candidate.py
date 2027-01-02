"""Qualify a public, already-built Pages artifact; no build or deployment."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import zipfile
from datetime import datetime, timezone

REPO = "hpoenixf/fundlix-site"
REPO_ID = 1511357289
WORKFLOW = ".github/workflows/build-candidate.yml"
WORKFLOW_NAME = "Build independent Fundlix Pages candidate"
MAX_TAR = 1024**3
# Deploy-only workflow/readme changes do not invalidate a qualified artifact.
# Every input to the product/article candidate build must still be current.
BUILD_PATHS = (
    "source-lock.json", "docs-site/", "pass-site/", "mount.mjs", "package.json",
    "package-lock.json", WORKFLOW, "test/",
)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def hexstr(value, length):
    return isinstance(value, str) and re.fullmatch(r"[0-9a-f]{%s}" % length, value)


def digest(stream):
    sha = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1024 * 1024), b""):
        sha.update(chunk)
    return sha.hexdigest()


def api(path):
    return json.loads(subprocess.check_output(["gh", "api", f"repos/{REPO}/{path}"]))


def validate_current_build(commit, cwd=None):
    require(hexstr(commit, 40), "Invalid candidate SHA")
    # A successful historical artifact alone is not an authorization to roll
    # back current source, including an updated Article/evidence lock.
    subprocess.run(["git", "merge-base", "--is-ancestor", commit, "HEAD"],
                   cwd=cwd, check=True)
    unchanged = subprocess.run(
        ["git", "diff", "--quiet", "--no-ext-diff", "--no-textconv",
         commit, "HEAD", "--", *BUILD_PATHS], cwd=cwd
    )
    require(unchanged.returncode == 0,
            "Candidate build inputs differ from current HEAD or cannot be verified")


def qualify(target):
    run_id = os.environ["SOURCE_RUN_ID"]
    commit = os.environ["SOURCE_COMMIT"]
    artifact_id = os.environ["ARTIFACT_ID"]
    sha = os.environ["ARTIFACT_SHA256"]
    require(re.fullmatch(r"[1-9][0-9]{0,18}", run_id), "Invalid run ID")
    require(re.fullmatch(r"[1-9][0-9]{0,18}", artifact_id), "Invalid artifact ID")
    require(hexstr(commit, 40) and hexstr(sha, 64), "Invalid immutable source or digest")
    require(os.environ["GITHUB_REPOSITORY"] == REPO and
            os.environ["GITHUB_REF"] == "refs/heads/main", "Wrong deployment repository/ref")
    run = api(f"actions/runs/{run_id}")
    artifact = api(f"actions/artifacts/{artifact_id}")
    workflow = api(f"actions/workflows/{run['workflow_id']}")
    validate_metadata(run, artifact, workflow, int(run_id), commit, int(artifact_id), sha)
    require(subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip() ==
            os.environ["GITHUB_SHA"], "Wrong deployment checkout")
    validate_current_build(commit)
    tree = subprocess.check_output(["git", "rev-parse", f"{commit}^{{tree}}"], text=True).strip()
    lock = json.loads(subprocess.check_output(["git", "show", f"{commit}:source-lock.json"]))
    require(hexstr(tree, 40), "Unverified source tree")
    require(lock["profile"] == "brand" and lock["passPreview"] in ("disabled", "synthetic-public"),
            "Not an approved brand-only source lock")
    data = {"sourceRunId": int(run_id), "sourceCommit": commit, "sourceTree": tree,
            "artifactId": int(artifact_id), "artifactSha256": sha, "sourceLock": lock}
    target.write_text(json.dumps(data))
    print(f"Qualified run {run_id}, artifact {artifact_id}, source {commit}, tree {tree}")


def validate_metadata(run, artifact, workflow, run_id, commit, artifact_id, sha):
    require(run["id"] == run_id and run["status"] == "completed" and
            run["conclusion"] == "success", "Source run was not successful")
    require(run["event"] == "workflow_dispatch" and run["head_branch"] == "main" and
            run["head_sha"] == commit and run["name"] == WORKFLOW_NAME and
            run["path"] in (WORKFLOW, WORKFLOW + "@refs/heads/main"), "Wrong source workflow/ref")
    for key in ("repository", "head_repository"):
        require(run[key]["id"] == REPO_ID and run[key]["full_name"] == REPO,
                "Wrong source repository")
    require(workflow["id"] == run["workflow_id"] and workflow["name"] == WORKFLOW_NAME and
            workflow["path"] == WORKFLOW, "Wrong workflow identity")
    require(artifact["id"] == artifact_id and artifact["name"] == "github-pages" and
            artifact["expired"] is False and artifact["digest"] == f"sha256:{sha}",
            "Wrong or expired artifact identity")
    expiry = datetime.fromisoformat(artifact["expires_at"].replace("Z", "+00:00"))
    require(expiry > datetime.now(timezone.utc), "Artifact expired")
    binding = artifact["workflow_run"]
    require(binding["id"] == run_id and binding["head_sha"] == commit and
            binding["head_branch"] == "main" and binding["repository_id"] == REPO_ID and
            binding["head_repository_id"] == REPO_ID, "Artifact does not belong to the selected run")
    require(0 < artifact["size_in_bytes"] <= MAX_TAR + 1024**2, "Artifact exceeds size limit")


def checked_path(name):
    require(not any(ord(c) < 32 for c in name) and "\\" not in name and
            not name.startswith("/"), "Unsafe archive path")
    if name.startswith("./"):
        name = name[2:]
    name = name.rstrip("/")
    if not name or name == ".":
        return ""
    parts = name.split("/")
    require(all(p not in ("", ".", "..", ".git", ".github", "node_modules") and
                not p.startswith(".env") for p in parts), "Unsafe archive component")
    return name


def verify_tar(tar_path, candidate):
    lock = candidate["sourceLock"]
    require(lock["schemaVersion"] == 1 and lock["profile"] == "brand" and
            lock["passPreview"] in ("disabled", "synthetic-public"), "Wrong source lock")
    require(lock["product"]["repository"] == REPO and
            lock["article"]["repository"] == "hpoenixf/fundlix-article" and
            lock["agentEvidence"]["repository"] == "hpoenixf/fundlix", "Unknown source owner")
    with tarfile.open(tar_path, mode="r:") as archive:
        files, dirs = {}, set()
        total = 0
        for member in archive:
            name = checked_path(member.name)
            require(member.isfile() or member.isdir(), "Nonregular tar member")
            require(name not in files and name not in dirs, "Duplicate tar member")
            if member.isdir():
                dirs.add(name)
                continue
            require(name, "Invalid file included")
            total += member.size
            require(total <= MAX_TAR, "Unpacked artifact exceeds size limit")
            files[name] = member
        def read_json(path):
            member = files[path]
            require(member.size <= 4 * 1024 * 1024, "Oversized receipt")
            with archive.extractfile(member) as stream:
                return json.load(stream)
        def check_hash(path, expected):
            require(hexstr(expected, 64) and path in files, f"Missing or invalid digest: {path}")
            with archive.extractfile(files[path]) as stream:
                require(digest(stream) == expected, f"Body hash mismatch: {path}")
        receipt = read_json("publication-receipt.json")
        commit, tree = candidate["sourceCommit"], candidate["sourceTree"]
        require(receipt["schemaVersion"] == 1 and receipt["profile"] == "brand" and
                receipt["publisherCommit"] == commit and receipt["passPreview"] == lock["passPreview"],
                "Publisher receipt identity mismatch")
        require(receipt["product"]["commit"] == commit and receipt["product"]["tree"] == tree and
                receipt["agentEvidence"] == lock["agentEvidence"], "Product/Agent receipt mismatch")
        expected = lock["product"]["files"]
        observed = receipt["product"]["files"]
        require(len(observed) == len(expected) and {entry["sourcePath"] for entry in observed} ==
                set(expected), "Incomplete product allowlist")
        product_paths = set()
        for entry in observed:
            source = entry["sourcePath"]
            target = "product-sitemap.xml" if source == "sitemap.xml" else source
            require(entry["path"] == target and entry["sourceSha256"] == expected[source],
                    "Product source fingerprint mismatch")
            check_hash(target, entry["sha256"])
            product_paths.add(target)
        pass_paths = set()
        if lock["passPreview"] == "synthetic-public":
            approved_pass = {"assets/architecture-en.svg", "assets/architecture-zh.svg",
                             "assets/icons.svg", "assets/pass-mark.svg", "assets/pass.css",
                             "demo/index.html", "dsh/index.html", "en/dsh/index.html", "en/index.html", "first-share/index.html", "index.html", "sitemap.xml"}
            require(lock["pass"]["repository"] == "hpoenixf/fundlix-pass" and
                    set(lock["pass"]["files"]) == approved_pass, "Unexpected Pass public lock")
            require(receipt["pass"]["repository"] == lock["pass"]["repository"],
                    "Wrong Pass receipt owner")
            observed_pass = receipt["pass"]["files"]
            require(len(observed_pass) == len(approved_pass) and
                    {entry["sourcePath"] for entry in observed_pass} == approved_pass,
                    "Incomplete Pass allowlist")
            for entry in observed_pass:
                source = entry["sourcePath"]
                target = "pass/" + source
                expected = lock["pass"]["files"][source]
                require(entry["path"] == target and entry["sourceSha256"] == expected and
                        entry["sha256"] == expected, "Pass fingerprint mismatch")
                check_hash(target, expected)
                pass_paths.add(target)
        else:
            require("pass" not in lock and "pass" not in receipt, "Unexpected disabled Pass")
        # One intentionally added reader compatibility route, pinned to its
        # exact reviewed static body (no generic blog prefix is admitted).
        legacy_devops_path = "blog/fundlix-devops-intro/index.html"
        legacy_devops_sha256 = "f4e2db384bfd4c80f99f112a87f836b4f247f36634b53f974bc4f376d43fe712"
        roots = {"home/index.html", "robots.txt", "sitemap.xml", legacy_devops_path}
        require(len(receipt["rootFiles"]) == len(roots) and
                {entry["path"] for entry in receipt["rootFiles"]} == roots, "Unexpected root paths")
        for entry in receipt["rootFiles"]:
            check_hash(entry["path"], entry["sha256"])
        check_hash(legacy_devops_path, legacy_devops_sha256)
        article = receipt["article"]
        require(article["sourceCommit"] == lock["article"]["commit"] and
                article["sourceTree"] == lock["article"]["tree"], "Wrong Article source pin")
        check_hash("article/reader-release.json", article["receiptSha256"])
        ar = read_json("article/reader-release.json")
        require(ar["schemaVersion"] == 1 and ar["repository"] == lock["article"]["repository"] and
                ar["profile"] == "brand" and ar["baseUrl"] == "https://fundlix.net/article/" and
                ar["publisherCommit"] == commit and ar["sourceCommit"] == article["sourceCommit"] and
                ar["sourceTree"] == article["sourceTree"], "Article receipt identity mismatch")
        require(len(ar["files"]) == article["editions"] > 0 and
                len({entry["path"] for entry in ar["files"]}) == article["editions"],
                "Incomplete Article editions")
        for entry in ar["files"]:
            require(re.fullmatch(r"(?:en/)?articles/[a-z0-9][a-z0-9-]*\.md", entry["path"]),
                    "Unexpected Article edition")
        require({entry["path"] for entry in ar["homepages"]} == {"index.md", "en/index.md"} and
                len(ar["homepages"]) == 2, "Incomplete Article homes")
        require({entry["path"] for entry in ar["topics"]} == {"fundlix.md", "en/fundlix.md"} and
                len(ar["topics"]) == 2, "Incomplete Article topics")
        for entry in ar["files"] + ar["homepages"] + ar["topics"]:
            require(hexstr(entry["sourceSha256"], 64) and
                    entry["htmlPath"] == entry["path"][:-3] + ".html", "Wrong Article body mapping")
            check_hash("article/" + entry["htmlPath"], entry["htmlSha256"])
        require({entry["path"] for entry in ar["discovery"]} ==
                {"sitemap.xml", "feed.xml", "en/feed.xml", "llms.txt"} and
                len(ar["discovery"]) == 4, "Incomplete Article discovery")
        for entry in ar["discovery"]:
            check_hash("article/" + entry["path"], entry["sha256"])
        require(files["fundlix-article/.nojekyll"].size == 0, "Unexpected alias marker")
        aliases = [name for name in files if name.startswith("fundlix-article/") and
                   name != "fundlix-article/.nojekyll"]
        require(len(aliases) == receipt["aliases"] > 0 and all(name.endswith(".html") for name in aliases),
                "Unexpected legacy alias files")
        for name in aliases:
            member = files[name]
            require(member.size <= 16 * 1024, "Unexpected alias body")
            with archive.extractfile(member) as stream:
                body = stream.read().decode("utf-8")
            require("https://fundlix.net/article/" in body and "noindex,follow" in body and
                    "location.search+location.hash" in body, "Wrong legacy alias target")
        # Only the exact reader editions and six known section routes may
        # also exist without the mount. Require byte-identical redirect pages.
        reader_aliases = {entry["htmlPath"] for entry in ar["files"]} | {
            "fundlix.html", "fintech.html", "en/index.html",
            "financial-research-backlog.html", "panorama.html", "en/catalog.html",
        }
        require(receipt["readerAliases"] == len(reader_aliases), "Incomplete reader aliases")
        for path in reader_aliases:
            alias = "fundlix-article/" + path
            require(alias in aliases and "article/" + path in files, "Missing reader target")
            with archive.extractfile(files[alias]) as stream:
                check_hash(path, digest(stream))
        allowed = product_paths | pass_paths | roots | reader_aliases | {".nojekyll", "publication-receipt.json"}
        require(files[".nojekyll"].size == 0, "Unexpected Pages marker")
        require(all(name in allowed or name.startswith(("article/", "fundlix-article/"))
                    for name in files), "Unexpected root file")
        if not pass_paths:
            require(all(not name.startswith("pass/") and name != "pass" for name in dirs),
                    "Disabled Pass is not included")
        else:
            require({name for name in files if name.startswith("pass/")} == pass_paths,
                    "Unexpected extra Pass files")
        print(f"Verified {len(observed)} product files, {article['editions']} article editions, "
              f"{len(aliases)} legacy aliases, {len(pass_paths)} Pass files; no extraction of site files")


def verify(candidate_path, downloaded, output):
    candidate = json.loads(candidate_path.read_text())
    entries = list(downloaded.iterdir())
    require(len(entries) == 1 and entries[0].is_file() and not entries[0].is_symlink() and
            zipfile.is_zipfile(entries[0]), "Expected one original ZIP")
    with entries[0].open("rb") as stream:
        require(digest(stream) == candidate["artifactSha256"], "Original ZIP digest mismatch")
    output.mkdir(exist_ok=False)
    tar_path = output / "artifact.tar"
    with zipfile.ZipFile(entries[0]) as archive:
        members = archive.infolist()
        require(len(members) == 1 and members[0].filename == "artifact.tar" and
                not members[0].is_dir() and
                stat.S_IFMT(members[0].external_attr >> 16) in (0, stat.S_IFREG) and
                0 < members[0].file_size <= MAX_TAR, "Expected one regular Pages tar")
        with archive.open(members[0]) as source, tar_path.open("xb") as dest:
            shutil.copyfileobj(source, dest, 1024 * 1024)
    verify_tar(tar_path, candidate)
    with tar_path.open("rb") as stream:
        tar_sha = digest(stream)
    (output / "artifact.tar.sha256").write_text(tar_sha + "  artifact.tar\n")
    print(f"Original qualified tar SHA-256: {tar_sha}; no rebuild or repack")


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "qualify":
        qualify(Path(sys.argv[2]))
    elif len(sys.argv) == 5 and sys.argv[1] == "verify":
        verify(*(Path(x) for x in sys.argv[2:]))
    else:
        raise SystemExit("Usage: qualify CANDIDATE_JSON | verify CANDIDATE_JSON DOWNLOADED_DIR OUTPUT_DIR")
