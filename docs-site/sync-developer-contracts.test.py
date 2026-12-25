import base64
import copy
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import tarfile
import unittest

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

    def test_preview_no_change_is_idempotent(self):
        before=lock["products"]["pass"]
        def get(url):
            self.assertIn("git/ref/heads/main",url)
            return json.dumps({"object":{"type":"commit","sha":before["commit"]}}).encode()
        self.assertEqual(sync.qualify_preview("pass",catalog["pass"],before,get),before)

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
