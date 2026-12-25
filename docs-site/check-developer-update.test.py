import copy
import hashlib
import importlib.util
import json
from pathlib import Path
import unittest

p=Path(__file__).with_name("check-developer-update.py")
spec=importlib.util.spec_from_file_location("boundary",p)
boundary=importlib.util.module_from_spec(spec)
spec.loader.exec_module(boundary)

class TestProposalBoundary(unittest.TestCase):
    def setUp(self):
        self.contracts=json.dumps({"products":{"data":{"version":"1.9.0"}}}).encode()
        self.files={"docs-site/developer-contracts.json":self.contracts,
                    "docs-site/public/developers/contracts.json":self.contracts,
                    "docs-site/public/index.html":b"<html>new</html>",
                    "docs-site/package-versions.json":b'{"data":"1.9.0"}'}
        self.before={"product":{"repository":"hpoenixf/fundlix-site",
                     "files":{"index.html":"old","developers/contracts.json":"old"}},
                     "article":{"commit":"unchanged"},"pass":{"files":{"a":"unchanged"}}}
        self.after=copy.deepcopy(self.before)
        self.after["product"]["files"]={name:hashlib.sha256(self.files["docs-site/public/"+name]).hexdigest()
                                       for name in self.before["product"]["files"]}
        self.changes=[("M",name) for name in self.files]+[("M","source-lock.json")]

    def check(self):
        boundary.verify(self.before,self.after,self.changes,self.files.__getitem__)

    def test_valid_and_preserve_other_publication_pins(self):
        self.check()
        self.after["article"]["commit"]="changed"
        with self.assertRaisesRegex(ValueError,"Unrelated"):
            self.check()

    def test_new_file_workflow_and_private_paths_rejected(self):
        for path in [".github/workflows/build.yml","pass-site/public/index.html","docs-site/public/unknown.html","private.json"]:
            with self.subTest(path=path):
                self.changes.append(("M",path))
                with self.assertRaisesRegex(ValueError,"Unexpected proposal path"):
                    self.check()
                self.changes.pop()

    def test_exact_hash_and_contract_mismatch_rejected(self):
        self.files["docs-site/public/index.html"]=b"bad"
        with self.assertRaisesRegex(ValueError,"Invalid public output hash"):
            self.check()

    def test_refuse_duplicate_or_no_contract_change(self):
        self.changes=[("M","source-lock.json")]
        with self.assertRaisesRegex(ValueError,"No developer contract change"):
            self.check()

if __name__=="__main__":
    unittest.main()
