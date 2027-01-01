import base64
import copy
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tarfile
import unittest
from unittest.mock import patch

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("sync", HERE / "sync-developer-contracts.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)
lock = json.loads((HERE / "developer-contracts.json").read_text())
catalog = json.loads((HERE / "developer-catalog.json").read_text())


def archive(manifest, members=None):
    output = io.BytesIO()
    items = {"package/package.json": json.dumps(manifest).encode(), **(members or {})}
    with tarfile.open(fileobj=output, mode="w:gz") as tar:
        for path, value in items.items():
            info = tarfile.TarInfo(path)
            info.size = len(value)
            tar.addfile(info, io.BytesIO(value))
    payload = output.getvalue()
    return payload, "sha512-" + base64.b64encode(hashlib.sha512(payload).digest()).decode()


class TestQualification(unittest.TestCase):
    def test_cli_only_advances_after_matching_archive_and_official_consumer(self):
        cfg = catalog["cli"]
        before = copy.deepcopy(lock["products"]["cli"])
        before["version"] = "1.0.0"
        version, tag = "1.0.1", "npm-cli-v1.0.1"
        release, source = "a" * 40, "b" * 40
        manifest = {"name": "@fundlix/cli", "version": version, "bin": {"fundlix": "cli.mjs"}}
        payload, sri = archive(manifest, {"package/cli.mjs": b"fixture"})
        tar = "https://registry.npmjs.org/@fundlix/cli/-/cli-1.0.1.tgz"
        meta = {**manifest, "repository": {"url": "git+https://github.com/hpoenixf/fundlix.git"},
                "dist": {"tarball": tar, "integrity": sri}}
        candidate = {"version": version, "source": source, "artifact": 7,
                     "sha256": hashlib.sha256(payload).hexdigest()}
        run = {"id": 42, "event": "push", "path": ".github/workflows/publish-cli.yml",
               "head_branch": tag, "head_sha": release, "run_attempt": 1,
               "repository": {"id": cfg["repositoryId"]}, "head_repository": {"id": cfg["repositoryId"]},
               "status": "completed", "conclusion": "success"}
        jobs = [{"name": name, "status": "completed", "conclusion": "success", "head_sha": release,
                 "run_id": 42, "run_attempt": 1} for name in ("verify", "publish", "consumer")]
        jobs[-1]["steps"] = [{"name": "Verify registry bytes and install anonymously", "conclusion": "success"}]
        calls = []
        runs = [{**run, "head_branch": "codex/cli-candidate-docs"}, run]
        incomplete = False

        def get(url):
            calls.append(url)
            if url == tar:
                return payload
            if url.startswith("https://registry.npmjs.org/"):
                return json.dumps(meta).encode()
            if url.endswith("/git/ref/tags/" + tag):
                return json.dumps({"object": {"type": "commit", "sha": release}}).encode()
            if url.endswith("/actions/runs?event=push&head_sha=" + release + "&per_page=30"):
                return json.dumps({"total_count": len(runs), "workflow_runs": runs}).encode()
            if url.endswith("/actions/runs/42/attempts/1/jobs?per_page=10"):
                return json.dumps({"total_count": len(jobs) + int(incomplete), "jobs": jobs}).encode()
            self.fail(url)

        def qualify(previous=before):
            bodies = {"packages/cli/version.mjs": b"export const version = '1.0.1';"}
            with patch("builtins.print"), \
                 patch.object(sync, "document", return_value=("f" * 40, json.dumps(candidate).encode())), \
                 patch.object(sync, "source_record", return_value=({"commit": source}, bodies)):
                return sync.qualify_npm("cli", cfg, previous, get, lambda *a: self.fail("duplicate install"))

        row = qualify()
        self.assertEqual(row["version"], version)
        self.assertEqual(row["candidateArtifactSha256"], row["package"]["sha256"])
        self.assertEqual(calls.count(tar), 1)
        self.assertEqual(sum("/actions/" in u for u in calls), 2)
        calls.clear()
        self.assertEqual(qualify(row), row)
        self.assertEqual(len(calls), 2)
        self.assertTrue(all("registry.npmjs.org" in u and not u.endswith(".tgz") for u in calls))
        with self.assertRaisesRegex(ValueError, "CLI pin"):
            qualify({**row, "candidateArtifactSha256": "0" * 64})
        for change in ({"sha256": "0" * 64}, {"artifact": True}):
            with self.subTest(change=change), patch.dict(candidate, change), self.assertRaisesRegex(ValueError, "CLI"):
                qualify()
        for target, change in [(run, {"conclusion": "failure"}), (run, {"status": "in_progress"}),
                               (run, {"head_repository": {"id": 1}}), (run, {"run_attempt": 2}),
                               (jobs[-1], {"conclusion": "skipped"}), (jobs[-1], {"run_id": 41}),
                               (jobs[-1], {"head_sha": source}), (jobs[-1], {"steps": []}),
                               (jobs[-1]["steps"][0], {"conclusion": "failure"})]:
            with self.subTest(change=change), patch.dict(target, change):
                self.assertEqual(qualify(), before)
        steps = jobs[-1].pop("steps")
        self.assertEqual(qualify(), before)
        jobs[-1]["steps"] = steps
        incomplete = True
        self.assertEqual(qualify(), before)
        incomplete = False
        with patch.object(sync, "cli_consumer_ok", side_effect=TimeoutError):
            self.assertEqual(qualify(), before)
        self.assertEqual(qualify(), row)
        jobs.append(dict(jobs[-1]))
        self.assertEqual(qualify(), before)
        jobs.pop()
        runs.append(dict(run))
        self.assertEqual(qualify(), before)
        del runs[1:]
        self.assertEqual(qualify(), before)
        self.assertEqual(before["version"], "1.0.0")

    def test_exact_noop_eval_manifest_never_reads_main_or_downloads_tar(self):
        before = copy.deepcopy(lock["products"]["eval"])
        before["version"]="0.8.0"
        before["package"].update(tarball="https://registry.npmjs.org/@fundlix/eval/-/eval-0.8.0.tgz",
                                 integrity="sha512-boRLrkYPsT4cHSThmf0vNuk2WCzryxK/Sc3/Fke84eYsHDO7P0h1W3Zh5wuGw8C7Pef3ToZFLmyulSR1YABX9w==",
                                 exports=[".","./core"],bins=["fundlix-eval"],declarations=["core.d.ts","index.d.ts"])
        meta = {"name":"@fundlix/eval", "version":before["version"],
                "repository":{"url":"git+https://github.com/hpoenixf/fundlix-eval.git"},
                "dist":{"tarball":before["package"]["tarball"],"integrity":before["package"]["integrity"]},
                "exports":{".":{"types":"./index.d.ts","import":"./index.mjs"},
                 "./core":{"types":"./core.d.ts","import":"./src/evaluate.mjs"}},
                "bin":{"fundlix-eval":"bin/fundlix-eval.mjs"}}
        called = []
        def get(url):
            called.append(url)
            return json.dumps(meta).encode()
        self.assertEqual(sync.qualify_npm("eval",catalog["eval"],before,get),before)
        self.assertEqual(len(called),2)
        self.assertTrue(all("registry.npmjs.org" in u and not u.endswith(".tgz") for u in called))
        # A main-only export at the same version must not be silently accepted.
        meta["exports"]["./ordinary"] = "./integrations/ordinary.mjs"
        with self.assertRaisesRegex(ValueError,"Published version mutated"):
            sync.qualify_npm("eval",catalog["eval"],before,get)

    def test_new_verified_tar_contract_is_derived_from_real_manifest(self):
        manifest={"name":"@fundlix/eval","version":"0.9.0",
                  "exports":{".":{"types":"./index.d.ts","import":"./index.mjs"},
                             "./ordinary":"./ordinary.mjs"},
                  "bin":{"fundlix-eval":"bin/main.mjs"}}
        members={"package/"+p:b"content" for p in
                 ["index.d.ts","index.mjs","ordinary.mjs","bin/main.mjs"]}
        payload,integrity=archive(manifest,members)
        actual=sync.verify_tar(payload,manifest["name"],manifest["version"],integrity,manifest)
        self.assertEqual(actual["exports"],[".","./ordinary"])
        self.assertEqual(actual["bins"],["fundlix-eval"])
        self.assertEqual(actual["declarations"],["index.d.ts"])
        self.assertEqual(actual["evidence"],"verified-tarball")
        for failure in [("bad integrity", payload, "sha512-unknown", manifest),
                        ("changed manifest", payload, integrity, {**manifest,"exports":{".":"./index.mjs"}})]:
            with self.subTest(failure[0]),self.assertRaises(ValueError):
                sync.verify_tar(failure[1],manifest["name"],manifest["version"],failure[2],failure[3])
        missing,misri=archive(manifest,{"package/index.mjs":b"content"})
        with self.assertRaisesRegex(ValueError,"entry missing"):
            sync.verify_tar(missing,manifest["name"],manifest["version"],misri,manifest)

    def test_unsafe_archive_members_and_unsupported_wildcard_fail(self):
        manifest={"name":"@fundlix/eval","version":"0.9.0","exports":"./index.mjs"}
        payload,integrity=archive(manifest,{"package/index.mjs":b"good","package/../escape":b"no"})
        with self.assertRaises(ValueError):
            sync.verify_tar(payload,manifest["name"],manifest["version"],integrity,manifest)
        with self.assertRaises(ValueError):
            sync.surface({"exports":{"./*":"./dist/*.mjs"}})

    def test_bad_registry_identity_or_downgrade_fails_before_tar(self):
        before=copy.deepcopy(lock["products"]["data"])
        before["version"]="1.7.0"
        meta={"name":"@fundlix/data","version":"1.8.0","repository":{"url":"git+https://github.com/hpoenixf/fundlix-data.git"},
              "dist":{"tarball":"https://registry.npmjs.org/@fundlix/data/-/data-1.8.0.tgz","integrity":before["package"]["integrity"]}}
        self.assertEqual(sync.package_identity("data",catalog["data"],meta,before)[0],"1.8.0")
        for patch in [{"version":"1.6.9"},{"version":"1.8.0-beta"},{"name":"@evil/data"},{"repository":{"url":"https://github.com/evil/data"}}]:
            with self.subTest(patch=patch), self.assertRaises(ValueError):
                sync.package_identity("data",catalog["data"],{**meta,**patch},before)

    def test_new_release_uses_exact_tag_docs_and_one_same_byte_example(self):
        before=copy.deepcopy(lock["products"]["eval"])
        before["version"]="0.8.0"
        cfg={**catalog["eval"],"docs":[["API","API","index.d.ts"],["Manifest","Manifest","package.json"]],"excerpts":[],"guides":[]}
        manifest={"name":"@fundlix/eval","version":"0.9.0",
                  "exports":{".":{"types":"./index.d.ts","import":"./index.mjs"},"./ordinary":"./ordinary.mjs"},
                  "bin":{"fundlix-eval":"bin/main.mjs"}}
        members={"package/"+p:b"content" for p in ["index.d.ts","index.mjs","ordinary.mjs","bin/main.mjs"]}
        payload,integrity=archive(manifest,members)
        tar="https://registry.npmjs.org/@fundlix/eval/-/eval-0.9.0.tgz"
        meta={**manifest,"repository":{"url":"git+https://github.com/hpoenixf/fundlix-eval.git"},
              "dist":{"tarball":tar,"integrity":integrity}}
        commit="1"*40
        tree="2"*40
        doc=b"export {};"
        blob=hashlib.sha1(b"blob "+str(len(doc)).encode()+b"\0"+doc).hexdigest()
        requested=[]
        def get(url):
            requested.append(url)
            if url==tar:
                return payload
            if "registry.npmjs.org" in url:
                return json.dumps(meta).encode()
            if "git/ref/tags/v0.9.0" in url:
                return json.dumps({"object":{"type":"commit","sha":commit}}).encode()
            if "contents/index.d.ts?ref="+commit in url or "contents/package.json?ref="+commit in url:
                path="package.json" if "package.json?ref=" in url else "index.d.ts"
                data=json.dumps(manifest).encode() if path=="package.json" else doc
                digest=hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest()
                return json.dumps({"type":"file","path":path,"sha":digest,"encoding":"base64",
                                   "content":base64.b64encode(data).decode()}).encode()
            if url.endswith("git/commits/"+commit):
                return json.dumps({"sha":commit,"tree":{"sha":tree}}).encode()
            raise AssertionError(url)
        ran=[]
        result=sync.qualify_npm("eval",cfg,before,get,
                 lambda key,version,target,sri,body: ran.append((key,version,target,sri,body)))
        self.assertEqual(result["version"],"0.9.0")
        self.assertEqual(result["commit"],commit)
        self.assertEqual(result["tree"],tree)
        self.assertEqual(result["documents"]["index.d.ts"],blob)
        self.assertIn("package.json",result["documents"])
        self.assertEqual(result["package"]["exports"],[".","./ordinary"])
        self.assertEqual(ran,[("eval","0.9.0",tar,integrity,payload)])
        self.assertEqual(requested.count(tar),1)
        self.assertFalse(any("heads/main" in url for url in requested))
        self.assertEqual(before["version"],"0.8.0")
        def fail(*args):
            raise ValueError("cold example failed")
        with self.assertRaisesRegex(ValueError,"cold example failed"):
            sync.qualify_npm("eval",cfg,before,get,fail)

    def test_excerpt_is_exact_bounded_and_no_partial_typescript_signature(self):
        spec={"path":"core.d.ts","kind":"typescript-functions"}
        raw=b"export function evaluate(x: unknown): Evaluation;\nexport function long(\n x: unknown): Promise<{ a: string; b: string }>;\n"
        self.assertEqual(sync.excerpt_items(spec,raw),["export function evaluate(x: unknown): Evaluation;"])
        with self.assertRaisesRegex(ValueError,"section moved"):
            sync.excerpt_items({"path":"API.md","kind":"markdown-codes","heading":"Missing"},b"## Actual header\n")
        self.assertEqual(sync.excerpt_items({"path":"MCP.md","kind":"markdown-table","heading":"Tools"},
                 b"## Tools\n| Tool | Input |\n| `list_data` | anything |\n| `query_data` | anything |\n"),
                 ["list_data","query_data"])

    def test_mcp_input_fields_and_install_pin_are_extracted_without_executing_code(self):
        code="""const tools=[{name:'internal'}];
  name: 'read_context',
  inputSchema: {type:'object',additionalProperties:false}
  name: 'lookup',
  inputSchema: {type:'object',properties:{id:{type:'string'},limit:{type:'int'}},required:['id']}"""
        self.assertEqual(sync.mcp_schema_entries(code),["read_context()","lookup(id, limit?)"])
        cfg={"repository":"hpoenixf/fundlix-eval","kind":"npm","guides":[{"path":"README.md","patterns":[r"^npx @fundlix/eval@.*$"]}]}
        self.assertEqual(sync.source_guides(cfg,{"README.md":b"npx @fundlix/eval@0.7.5\n"},"0.8.0")[0]["commands"],["npx @fundlix/eval@0.8.0"])
        with self.assertRaises(ValueError):
            sync.source_guides(cfg,{"README.md":b"no install command"},"0.8.0")
        self.assertEqual(sync.declaration_entries(b"export { readFund, type FundSource } from './fund.mts';\nexport function query(): string;"),["readFund","query"])

    def test_pass_source_guide_tracks_current_demo_and_fails_closed(self):
        cfg=catalog["pass"]
        source=b"## Try it\n### Try the source demo\n```sh\nnode examples/demo-startup-briefing.mjs\n```\n### Install the published alpha\n"
        self.assertEqual(sync.source_guides(cfg,{"README.md":source},"0.1.0-alpha.2"),
                         [{"path":"README.md","commands":["node examples/demo-startup-briefing.mjs"]}])
        with self.assertRaisesRegex(ValueError,"guide command moved"):
            sync.source_guides(cfg,{"README.md":source.replace(b"demo-startup-briefing",b"unreviewed")},"0.1.0-alpha.2")
        with self.assertRaisesRegex(ValueError,"guide section moved"):
            sync.source_guides(cfg,{"README.md":source.replace(b"Try the source demo",b"Other section")},"0.1.0-alpha.2")

    def test_preview_no_change_is_idempotent(self):
        before=lock["products"]["devops"]
        def get(url):
            self.assertIn("git/ref/heads/main",url)
            return json.dumps({"object":{"type":"commit","sha":before["commit"]}}).encode()
        self.assertEqual(sync.qualify_preview("devops",catalog["devops"],before,get),before)

    def test_pass_next_noop_metadata_only_and_refuses_stable_or_mutated_version(self):
        before=copy.deepcopy(lock["products"]["pass"])
        pkg=before["previewPackage"]
        meta={"name":"@fundlix/pass","version":pkg["version"],"repository":{"url":"git+https://github.com/hpoenixf/fundlix-pass.git"},
              "dist":{"tarball":pkg["tarball"],"integrity":pkg["integrity"]},
              "exports":{n:"./src/example.mjs" for n in pkg["exports"]},
              "bin":{n:"./src/example.mjs" for n in pkg["bins"]}}
        calls=[]
        cfg=catalog["pass"]
        tag_path="/git/ref/tags/v"+pkg["version"]
        def get(u):
            calls.append(u)
            if u.endswith(tag_path):
                return json.dumps({"object":{"type":"commit","sha":before["commit"]}}).encode()
            self.assertTrue(u.endswith("/next") or u.endswith("/"+pkg["version"]),u)
            return json.dumps(meta).encode()
        self.assertEqual(sync.qualify_preview("pass",cfg,before,get),before)
        self.assertTrue(calls[0].endswith("/next") and calls[1].endswith("/"+pkg["version"]))
        if pkg["version"]==cfg["initialPreview"]["version"]:
            self.assertEqual(len(calls),2)
        else:
            self.assertEqual(len(calls),3)
            self.assertTrue(calls[2].endswith(tag_path))
            def moved(u):
                if u.endswith(tag_path):
                    return json.dumps({"object":{"type":"commit","sha":"0"*40}}).encode()
                return get(u)
            with self.assertRaisesRegex(ValueError,"Pass published preview tag moved"):
                sync.qualify_preview("pass",cfg,before,moved)
        for change in ({"version":"1.0.0"},{"dist":{"tarball":pkg["tarball"],"integrity":"unknown"}},
                       {"exports":{".":"./src/example.mjs"}}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                sync.qualify_pass_preview(catalog["pass"],before,lambda _:json.dumps({**meta,**change}).encode())

    def test_pass_initial_bootstrap_cannot_accept_different_artifact(self):
        before={**lock["products"]["pass"]}
        before.pop("previewPackage")
        cfg=catalog["pass"]
        version=cfg["initialPreview"]["version"]
        manifest={"name":"@fundlix/pass","version":version,"private":False,"exports":{".":"./index.mjs"}}
        payload,integrity=archive(manifest,{"package/index.mjs":b"not the approved archive"})
        tar="https://registry.npmjs.org/@fundlix/pass/-/pass-"+version+".tgz"
        meta={**manifest,"repository":{"url":"git+https://github.com/hpoenixf/fundlix-pass.git"},
              "dist":{"tarball":tar,"integrity":integrity}}
        def get(url):
            if url.endswith('/next') or url.endswith('/'+version):return json.dumps(meta).encode()
            if url==tar:return payload
            self.fail("unapproved source lookup "+url)
        with self.assertRaisesRegex(ValueError,"bootstrap artifact changed"):
            sync.qualify_pass_preview(cfg,before,get)

    def pass_future_fixture(self, changed=False):
        before=copy.deepcopy(lock["products"]["pass"])
        cfg={**catalog["pass"],"docs":[["Manifest","Manifest","package.json"]],"excerpts":[],"guides":[]}
        version="99.0.0-alpha.2"
        manifest={"name":"@fundlix/pass","version":version,"private":False,"publishConfig":{"tag":"next"},
                  "files":["src/service/pass.mjs","src/cli.mjs","docs/security.md"],
                  "exports":{".":"./src/service/pass.mjs"},"bin":{"fundlix-pass":"./src/cli.mjs"}}
        src={"package.json":json.dumps(manifest).encode(),"src/service/pass.mjs":b"fixture source",
             "src/cli.mjs":b"fixture cli","docs/security.md":b"fixture bounds",
             "README.md":b"fixture readme","LICENSE":b"fixture license"}
        members={"package/"+path:body for path,body in src.items() if path!="package.json"}
        if changed:members["package/src/service/pass.mjs"]=b"changed actual npm source"
        payload,integrity=archive(manifest,members)
        tar="https://registry.npmjs.org/@fundlix/pass/-/pass-"+version+".tgz"
        meta={**manifest,"repository":{"url":"git+https://github.com/hpoenixf/fundlix-pass.git"},
              "dist":{"tarball":tar,"integrity":integrity}}
        commit="a"*40;tree="b"*40
        calls=[]
        def get(url):
            calls.append(url)
            if url.endswith('/next') or url.endswith('/'+version):return json.dumps(meta).encode()
            if url==tar:return payload
            if '/git/ref/tags/v'+version in url:return json.dumps({"object":{"type":"commit","sha":commit}}).encode()
            if '/git/commits/'+commit in url:return json.dumps({"sha":commit,"tree":{"sha":tree}}).encode()
            if '/contents/' in url and url.endswith('?ref='+commit):
                path=url.split('/contents/',1)[1].split('?',1)[0]
                raw=src[path]
                sha=hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
                return json.dumps({"path":path,"type":"file","encoding":"base64","sha":sha,
                                   "content":base64.b64encode(raw).decode()}).encode()
            self.fail(url)
        return before,cfg,version,commit,tar,payload,meta,calls,get,src

    def test_pass_future_alpha_binds_exact_tag_and_archive_manifest(self):
        before,cfg,version,commit,tar,payload,_,calls,get,src=self.pass_future_fixture()
        qualified=sync.qualify_pass_preview(cfg,before,get)
        self.assertEqual(qualified["commit"],commit)
        self.assertEqual(qualified["kind"],"preview")
        self.assertEqual(qualified["previewPackage"]["version"],version)
        self.assertEqual(qualified["previewPackage"]["sha256"],hashlib.sha256(payload).hexdigest())
        self.assertNotIn("version",qualified)
        self.assertEqual(calls.count(tar),1)
        self.assertEqual(sum('/git/ref/tags/' in u for u in calls),2)
        self.assertEqual({u.split('/contents/',1)[1].split('?',1)[0] for u in calls if '/contents/' in u},set(src))

    def test_pass_future_alpha_refuses_modified_npm_source_with_same_manifest_and_tag(self):
        before,cfg,_,_,_,_,_,_,get,_=self.pass_future_fixture(changed=True)
        with self.assertRaisesRegex(ValueError,"Pass archive source bytes differ"):
            sync.qualify_pass_preview(cfg,before,get)

    def test_pass_future_alpha_same_version_requires_the_original_tag(self):
        before,cfg,version,commit,_,_,meta,_,get,_=self.pass_future_fixture()
        qualified=sync.qualify_pass_preview(cfg,before,get)
        calls=[]
        def read_noop(url):
            calls.append(url)
            if url.endswith('/next') or url.endswith('/'+version):return json.dumps(meta).encode()
            if '/git/ref/tags/v'+version in url:return json.dumps({"object":{"type":"commit","sha":commit}}).encode()
            self.fail(url)
        def moved(url):
            if url.endswith('/next') or url.endswith('/'+version):return json.dumps(meta).encode()
            if '/git/ref/tags/v'+version in url:return json.dumps({"object":{"type":"commit","sha":"c"*40}}).encode()
            self.fail(url)
        with self.assertRaisesRegex(ValueError,"Pass published preview tag moved"):
            sync.qualify_pass_preview(cfg,qualified,moved)
        self.assertEqual(sync.qualify_pass_preview(cfg,qualified,read_noop),qualified)
        self.assertEqual(len(calls),3)

    def test_server_same_version_requires_exact_old_tag(self):
        before=lock["products"]["agent"]
        def get(url):
            if url.endswith("releases/latest"):
                return json.dumps({"tag_name":"v"+before["version"],"draft":False,"prerelease":False}).encode()
            return json.dumps({"object":{"type":"commit","sha":"0"*40}}).encode()
        with self.assertRaisesRegex(ValueError,"tag moved"):
            sync.qualify_release(catalog["agent"],before,get)


if __name__=="__main__":
    unittest.main()
